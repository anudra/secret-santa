import { before, after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

let db;
let schema;
const users = Array.from({ length: 11 }, (_, i) => ({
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
function creationArgs(players) {
  return [
    "Team Christmas",
    "₹1,000",
    "2099-12-25",
    "Something thoughtful.",
    JSON.stringify(players),
  ];
}
async function create(count = 3) {
  await asUser(0);
  return call(
    "create_exchange",
    creationArgs(
      users.slice(1, count).map(({ name, email }) => ({ name, email })),
    ),
  );
}
async function join(game, index) {
  await asUser(index);
  return call("join_exchange", [game.invite]);
}

before(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb, is_anonymous boolean);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
    $$;
    grant usage on schema public, auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  for (const [index, user] of users.entries()) {
    const permanent = index !== 10;
    await db.query("insert into auth.users values ($1,$2,$3,$4)", [
      user.id,
      permanent ? (index === 1 ? user.email.toUpperCase() : user.email) : null,
      JSON.stringify(
        permanent
          ? {
              name: index === 0 || index === 8 ? user.name : `Account ${index}`,
            }
          : {},
      ),
      !permanent,
    ]);
  }
  schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
  await db.exec(schema);
});
beforeEach(async () => {
  await asUser(0);
});
after(async () => {
  await db?.close();
});

test("the first participant draws immediately, without anybody else joining", async () => {
  const game = await create();
  assert.equal(game.started, true);
  assert.equal(game.players.filter((p) => p.joined).length, 1);
  assert.equal(game.recipient, null);
  const entered = await join(game, 1);
  assert.deepEqual(entered.me, { name: users[1].name, email: users[1].email });
  assert.deepEqual(entered.players, []);
  const revealed = await call("reveal_recipient", [game.id]);
  assert(revealed.recipient.name);
  assert.notEqual(revealed.recipient.email, users[1].email);
  assert.deepEqual(revealed.players, []);
});

test("uninvited accounts are rejected and invite previews do not disclose the roster", async () => {
  const game = await create();
  await asUser(9);
  await assert.rejects(
    call("join_exchange", [game.invite]),
    /not on the guest list/,
  );
  await assert.rejects(
    call("join_exchange", [game.invite, users[1].email]),
    /does not exist/,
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
    call("join_exchange", [game.invite]),
    /permission denied/,
  );
  await assert.rejects(
    call("invitation_details", ["invalid"]),
    /Invitation not found/,
  );
});

test("only portal accounts create games, using their account identity", async () => {
  await asUser(10);
  const initial = await call("exchange_list");
  await assert.rejects(
    call("create_exchange", creationArgs(users.slice(2, 4))),
    /sign up or log in/,
  );
  assert.equal((await call("exchange_list")).length, initial.length);
  await asUser(8);
  const game = await call("create_exchange", creationArgs(users.slice(1, 3)));
  assert.deepEqual(game.me, { name: users[8].name, email: users[8].email });
  assert.equal(game.organizer, true);
  await asUser(0);
  await assert.rejects(call("exchange_details", [game.id]), /not a member/);
  await asUser(8);
  assert(
    (await call("exchange_list")).some((g) => g.id === game.id && g.organizer),
  );
});

test("invalid guest lists roll back the entire exchange", async () => {
  const initial = await call("exchange_list");
  await assert.rejects(
    call(
      "create_exchange",
      creationArgs([
        { name: "Me again", email: "PERSON0@COMPANY.TEST" },
        users[1],
      ]),
    ),
    /unique/,
  );
  await assert.rejects(
    call(
      "create_exchange",
      creationArgs([{ name: "Invalid", email: "not-an-email" }, users[1]]),
    ),
    /valid email/,
  );
  await assert.rejects(call("create_exchange", creationArgs([])), /2-99/);
  assert.equal((await call("exchange_list")).length, initial.length);
});

test("client sessions cannot read tables, assign again, or reveal another player's pick", async () => {
  const game = await create();
  assert(game.invite);
  const entered = await join(game, 1);
  assert.equal(entered.invite, null);
  assert.deepEqual(entered.players, []);
  assert.equal(entered.recipient, null);
  for (const table of ["assignments", "players", "player_sessions"]) {
    await assert.rejects(
      db.query(`select * from public.${table}`),
      /permission denied/,
    );
  }
  await assert.rejects(call("assign_exchange", [game.id]), /permission denied/);
  await assert.rejects(call("account_player", [game.id]), /permission denied/);
  await assert.rejects(
    db.query("update public.exchanges set started=false where id=$1", [
      game.id,
    ]),
    /permission denied/,
  );
  await asUser(9);
  await assert.rejects(call("reveal_recipient", [game.id]), /not a member/);
  await assert.rejects(
    call("save_wishlist", [game.id, "Sneaky"]),
    /not a member/,
  );
});

test("only the organizer can delete an exchange and all its associated data", async () => {
  const game = await create();
  const other = await create();
  await join(game, 1);
  await call("reveal_recipient", [game.id]);
  await call("save_wishlist", [game.id, "Books"]);
  await assert.rejects(call("delete_exchange", [game.id]), /not its organizer/);
  await asUser(9);
  await assert.rejects(call("delete_exchange", [game.id]), /not its organizer/);
  await db.exec("reset role; set role anon;");
  await assert.rejects(call("delete_exchange", [game.id]), /permission denied/);
  await asUser(0);
  assert.equal((await call("exchange_details", [game.id])).id, game.id);
  await call("delete_exchange", [game.id]);
  await assert.rejects(call("delete_exchange", [game.id]), /not its organizer/);
  assert(!(await call("exchange_list")).some((item) => item.id === game.id));
  assert.equal((await call("exchange_details", [other.id])).id, other.id);
  await assert.rejects(call("invitation_details", [game.invite]), /not found/);
  await asUser(1);
  assert(!(await call("exchange_list")).some((item) => item.id === game.id));
  await assert.rejects(call("exchange_details", [game.id]), /not a member/);
  await db.exec("reset role;");
  for (const table of [
    "exchanges",
    "players",
    "assignments",
    "player_sessions",
  ]) {
    const column = table === "exchanges" ? "id" : "exchange_id";
    const { rows } = await db.query(
      `select count(*)::int as count from public.${table} where ${column} = $1`,
      [game.id],
    );
    assert.equal(rows[0].count, 0, table);
  }
});

test("only the organizer receives the guest roster in any exchange response", async () => {
  const game = await create();
  assert.equal(game.players.length, 3);
  assert(game.players.some((player) => player.email === users[1].email));
  const entered = await join(game, 1);
  assert.deepEqual(entered.players, []);
  assert.deepEqual((await call("exchange_details", [game.id])).players, []);
  assert.deepEqual(
    (await call("exchange_list")).find((item) => item.id === game.id).players,
    [],
  );
  assert.deepEqual((await call("reveal_recipient", [game.id])).players, []);
  assert.deepEqual(
    (await call("save_wishlist", [game.id, "Books"])).players,
    [],
  );
  await asUser(0);
  assert.equal((await call("exchange_details", [game.id])).players.length, 3);
});

test("independent draws in different team sizes never repeat recipients or pick themselves", async () => {
  for (const count of [3, 4, 5, 6, 8, 10]) {
    const game = await create(count);
    const recipients = [];
    for (let i = 0; i < count; i++) {
      if (i > 0) await join(game, i);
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

test("repeat reveals and reopening from another browser preserve the same person", async () => {
  const game = await create();
  await join(game, 1);
  const first = await call("reveal_recipient", [game.id]);
  const repeated = await call("reveal_recipient", [game.id]);
  assert.deepEqual(repeated.recipient, first.recipient);
  await asUser(2);
  await call("join_exchange", [game.invite]);
  const otherBrowser = await join(game, 1);
  assert.equal(otherBrowser.revealed, true);
  assert.deepEqual(otherBrowser.recipient, first.recipient);
  assert.deepEqual(otherBrowser.players, []);
  await asUser(1);
  assert.deepEqual(
    (await call("exchange_details", [game.id])).recipient,
    first.recipient,
  );
  await asUser(9);
  await assert.rejects(
    call("join_exchange", [game.invite, users[0].email]),
    /does not exist/,
  );
  await assert.rejects(
    call("join_exchange", [game.invite]),
    /not on the guest list/,
  );
  await asUser(0);
  const portalView = await call("exchange_details", [game.id]);
  assert.deepEqual(portalView.me, {
    name: users[0].name,
    email: users[0].email,
  });
  assert.equal(portalView.organizer, true);
  assert.equal(portalView.invite, game.invite);
});

test("one signed-in account cannot switch to another player's email", async () => {
  const game = await create();
  await join(game, 1);
  const first = await call("reveal_recipient", [game.id]);
  await assert.rejects(
    call("join_exchange", [game.invite, users[2].email]),
    /does not exist/,
  );
  const own = await call("join_exchange", [game.invite]);
  assert.equal(own.me.email, users[1].email);
  assert.deepEqual(own.recipient, first.recipient);
  await join(game, 2);
  const other = await call("reveal_recipient", [game.id]);
  assert.equal(other.me.email, users[2].email);
  assert.notEqual(other.recipient.email, first.recipient.email);
});

test("legacy anonymous or mismatched memberships cannot read or modify another draw", async () => {
  const game = await create();
  await join(game, 1);
  const original = await call("reveal_recipient", [game.id]);
  await db.exec("reset role;");
  const {
    rows: [player],
  } = await db.query(
    "select id from public.players where exchange_id=$1 and email=$2",
    [game.id, users[1].email],
  );
  for (const index of [9, 10]) {
    await db.query("insert into public.player_sessions values($1,$2,$3)", [
      game.id,
      users[index].id,
      player.id,
    ]);
    await asUser(index);
    const denied = index === 10 ? /sign up or log in/ : /not a member/;
    await assert.rejects(call("exchange_details", [game.id]), denied);
    await assert.rejects(call("reveal_recipient", [game.id]), denied);
    await assert.rejects(call("save_wishlist", [game.id, "Not mine"]), denied);
    assert.equal(
      (await call("exchange_list")).some((g) => g.id === game.id),
      false,
    );
    if (index === 10)
      await assert.rejects(
        call("join_exchange", [game.invite]),
        /sign up or log in/,
      );
    await db.exec("reset role;");
  }
  await db.exec(schema);
  const { rows } = await db.query(
    "select user_id from public.player_sessions where exchange_id=$1 and user_id=any($2::uuid[])",
    [game.id, [users[9].id, users[10].id]],
  );
  assert.equal(rows.length, 0);
  await asUser(1);
  assert.deepEqual(
    (await call("exchange_details", [game.id])).recipient,
    original.recipient,
  );
});

test("overlapping reveal requests always return one stable assignment", async () => {
  const game = await create(5);
  await join(game, 1);
  const results = await Promise.all([
    call("reveal_recipient", [game.id]),
    call("reveal_recipient", [game.id]),
  ]);
  assert.deepEqual(results[0].recipient, results[1].recipient);
  assert.equal(results[0].revealed, true);
});

test("the assigned Santa receives wishlist updates, without exposing other wishlists", async () => {
  const game = await create();
  await call("save_wishlist", [game.id, "Coffee & books"]);
  await assert.rejects(
    call("save_wishlist", [game.id, "a".repeat(1001)]),
    /1,000/,
  );
  let ownerCount = 0;
  for (const i of [1, 2]) {
    await join(game, i);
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

test("rerunning the upgrade preserves existing draws and enables old pending games", async () => {
  const current = await create();
  const currentPick = await call("reveal_recipient", [current.id]);
  await db.exec("reset role;");
  const {
    rows: [legacy],
  } = await db.query(
    `insert into public.exchanges(organizer_id,title,budget,exchange_date,note)
     values($1,'Old pending game','$20','2099-12-25','Keep me') returning id, invite_token`,
    [users[0].id],
  );
  for (const [i, player] of users.slice(0, 3).entries()) {
    await db.query(
      "insert into public.players(exchange_id,user_id,name,email) values($1,$2,$3,$4)",
      [legacy.id, i === 0 ? player.id : null, player.name, player.email],
    );
  }
  await db.exec(schema);
  await asUser(0);
  assert.deepEqual(
    (await call("exchange_details", [current.id])).recipient,
    currentPick.recipient,
  );
  assert.equal((await call("exchange_details", [legacy.id])).note, "Keep me");
  const revealed = await call("reveal_recipient", [legacy.id]);
  assert.equal(revealed.started, true);
  assert(revealed.recipient);
  assert.equal(revealed.players.filter((p) => p.joined).length, 1);
  await join({ invite: legacy.invite_token }, 1);
  assert((await call("reveal_recipient", [legacy.id])).recipient);
  await db.exec("reset role;");
  await db.exec(schema);
  await asUser(0);
  assert.deepEqual(
    (await call("exchange_details", [legacy.id])).recipient,
    revealed.recipient,
  );
});
