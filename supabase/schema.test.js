import { before, after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

let db;
const users = Array.from({ length: 10 }, (_, i) => ({
  id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
  name: i === 2 ? "Teammate 1" : `Teammate ${i}`,
  email: `person${i}@company.test`,
}));
const call = async (name, args = []) => {
  const { rows } = await db.query(
    `select public.${name}(${args.map((_, i) => `$${i + 1}`).join(",")}) as result`,
    args,
  );
  return rows[0].result;
};
async function asUser(index) {
  await db.exec("reset role; set role authenticated;");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [
    users[index].id,
  ]);
}
async function create(count = 3) {
  await asUser(0);
  return call("create_exchange", [
    "Team Christmas",
    "₹1,000",
    "2099-12-25",
    "Something thoughtful.",
    JSON.stringify(
      users.slice(1, count).map(({ name, email }) => ({ name, email })),
    ),
  ]);
}
async function ready(count = 3) {
  const game = await create(count);
  for (let i = 1; i < count; i++) {
    await asUser(i);
    await call("join_exchange", [game.invite]);
  }
  await asUser(0);
  return game;
}

before(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
    $$;
    grant usage on schema public, auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  for (const user of users) {
    await db.query("insert into auth.users values ($1,$2,$3)", [
      user.id,
      user.email,
      JSON.stringify({ name: user.name }),
    ]);
  }
  await db.exec(
    await readFile(new URL("./schema.sql", import.meta.url), "utf8"),
  );
});
beforeEach(async () => {
  await asUser(0);
});
after(async () => {
  await db?.close();
});

test("invites expose only event details; joining requires the invited email", async () => {
  const game = await create();
  await asUser(9);
  await assert.rejects(
    call("join_exchange", [game.invite]),
    /not on the guest list/,
  );
  await assert.rejects(call("exchange_details", [game.id]), /not a member/);
  await db.exec("reset role; set role anon;");
  const invitation = await call("invitation_details", [game.invite]);
  assert.deepEqual(Object.keys(invitation).sort(), [
    "budget",
    "date",
    "started",
    "title",
  ]);
  await assert.rejects(
    call("exchange_details", [game.id]),
    /permission denied/,
  );
  await assert.rejects(
    call("invitation_details", ["invalid"]),
    /Invitation not found/,
  );
});

test("invalid and duplicate guest lists roll back the entire exchange", async () => {
  const initial = await call("exchange_list");
  await assert.rejects(
    call("create_exchange", [
      "Test",
      "$25",
      "2099-12-25",
      "",
      JSON.stringify([
        { name: "Me again", email: "PERSON0@COMPANY.TEST" },
        users[1],
      ]),
    ]),
    /unique/,
  );
  await assert.rejects(
    call("create_exchange", [
      "Test",
      "$25",
      "2099-12-25",
      "",
      JSON.stringify([{ name: "Invalid", email: "not-an-email" }, users[1]]),
    ]),
    /valid email/,
  );
  await assert.rejects(
    call("create_exchange", ["Test", "$25", "2099-12-25", "", "[]"]),
    /2-99/,
  );
  assert.equal((await call("exchange_list")).length, initial.length);
});

test("only the organizer starts; everyone must join; picks stay private", async () => {
  const game = await create();
  await assert.rejects(call("start_exchange", [game.id]), /everyone must join/);
  await assert.rejects(call("reveal_recipient", [game.id]), /not opened/);
  for (const i of [1, 2]) {
    await asUser(i);
    const joined = await call("join_exchange", [game.invite]);
    assert.equal(joined.invite, null);
    assert(joined.players.every((p) => p.email === null));
  }
  await assert.rejects(call("start_exchange", [game.id]), /Only the organizer/);
  await asUser(0);
  const started = await call("start_exchange", [game.id]);
  assert.equal(started.recipient, null);
  assert.equal(started.started, true);
  await assert.rejects(
    db.query("select * from public.assignments"),
    /permission denied/,
  );
  await assert.rejects(
    db.query("select * from public.players"),
    /permission denied/,
  );
  await assert.rejects(
    db.query("update public.exchanges set started=false where id=$1", [
      game.id,
    ]),
    /permission denied/,
  );
  await assert.rejects(call("start_exchange", [game.id]), /already locked/);
  const first = await call("reveal_recipient", [game.id]);
  assert.notEqual(first.recipient.email, users[0].email);
  const repeated = await call("reveal_recipient", [game.id]);
  assert.deepEqual(repeated.recipient, first.recipient);
  assert.deepEqual(
    (await call("exchange_details", [game.id])).recipient,
    first.recipient,
  );
  await asUser(9);
  await assert.rejects(call("reveal_recipient", [game.id]), /not a member/);
  await assert.rejects(
    call("save_wishlist", [game.id, "Sneaky"]),
    /not a member/,
  );
});

test("draws across different team sizes never repeat recipients or pick themselves", async () => {
  for (const count of [3, 4, 5, 6, 8, 10]) {
    const game = await ready(count);
    await call("start_exchange", [game.id]);
    const recipients = [];
    for (let i = 0; i < count; i++) {
      await asUser(i);
      const details = await call("reveal_recipient", [game.id]);
      assert.notEqual(details.recipient.email, users[i].email);
      recipients.push(details.recipient.email);
    }
    assert.equal(new Set(recipients).size, count);
    assert.deepEqual(
      [...recipients].sort(),
      users
        .slice(0, count)
        .map((u) => u.email)
        .sort(),
    );
  }
});

test("overlapping start requests produce one locked assignment, not two draws", async () => {
  const game = await ready(5);
  const results = await Promise.allSettled([
    call("start_exchange", [game.id]),
    call("start_exchange", [game.id]),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.match(
    results.find((r) => r.status === "rejected").reason.message,
    /already locked/,
  );
  assert.equal((await call("exchange_details", [game.id])).started, true);
});

test("only the assigned Santa receives the recipient wishlist, including later updates", async () => {
  const game = await ready();
  await call("save_wishlist", [game.id, "Coffee & books"]);
  await assert.rejects(
    call("save_wishlist", [game.id, "a".repeat(1001)]),
    /1,000/,
  );
  await call("start_exchange", [game.id]);
  let ownerCount = 0;
  for (const i of [1, 2]) {
    await asUser(i);
    const details = await call("reveal_recipient", [game.id]);
    assert.equal(
      details.players.some((p) => "wishlist" in p),
      false,
    );
    if (details.recipient.email === users[0].email) {
      assert.equal(details.recipient.wishlist, "Coffee & books");
      ownerCount++;
    }
  }
  assert.equal(ownerCount, 1);
});
