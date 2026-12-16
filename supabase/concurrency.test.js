import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";
import test from "node:test";

const container = process.env.SANTA_POSTGRES_CONTAINER;
const database = `santa_test_${randomUUID().replaceAll("-", "")}`;
const userId = (index) =>
  `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`;
const literal = (value) => `'${String(value).replaceAll("'", "''")}'`;
const identity = (index) =>
  `begin; set local role authenticated; set local "request.jwt.claim.sub" = '${userId(index)}';`;

function startSql(
  sql,
  {
    db = database,
    application = "santa-verification",
    hold = false,
    onRow,
  } = {},
) {
  const child = spawn(
    "docker",
    [
      "exec",
      "-i",
      "-e",
      `PGAPPNAME=${application}`,
      container,
      "psql",
      "-X",
      "-qAt",
      "-U",
      "postgres",
      "-d",
      db,
      "-v",
      "ON_ERROR_STOP=1",
    ],
    { stdio: ["pipe", "pipe", "pipe"] },
  );
  let output = "";
  let errors = "";
  let pending = "";
  const done = new Promise((resolve, reject) => {
    child.on("error", reject);
    child.stdout.on("data", (chunk) => {
      output += chunk;
      pending += chunk;
      const lines = pending.split(/\r?\n/);
      pending = lines.pop();
      for (const line of lines)
        if (line.trim() && onRow) onRow(JSON.parse(line));
    });
    child.stderr.on("data", (chunk) => {
      errors += chunk;
    });
    child.on("close", (code) => {
      if (code === 0) resolve(output.trim());
      else reject(new Error(`PostgreSQL check failed (${code}): ${errors}`));
    });
    child.stdin.on("error", reject);
  });
  child.stdin.write(`${sql}\n`);
  if (!hold) child.stdin.end();
  return { child, done };
}
const sql = async (statement, options) => startSql(statement, options).done;
const rpc = async (index, name, args) =>
  JSON.parse(
    await sql(
      `${identity(index)} select public.${name}(${args.map(literal).join(",")}); commit;`,
    ),
  );
const assignments = async (id) =>
  JSON.parse(
    await sql(`
  select jsonb_agg(jsonb_build_object('giver',giver_id,'recipient',recipient_id) order by giver_id)
  from public.assignments where exchange_id = ${literal(id)};
`),
  );

test(
  "real PostgreSQL verification using independent connections",
  {
    skip:
      !container &&
      "Set SANTA_POSTGRES_CONTAINER to a disposable PostgreSQL container.",
    timeout: 90_000,
  },
  async (t) => {
    await sql(
      `
    do $$ begin
      if not exists(select 1 from pg_roles where rolname='anon') then create role anon; end if;
      if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;
    end $$;
    create database ${database};
  `,
      { db: "postgres" },
    );
    try {
      await sql(`
      create schema auth;
      create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb,is_anonymous boolean);
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid;
      $$;
      grant usage on schema public,auth to anon,authenticated;
      grant execute on function auth.uid() to anon,authenticated;
      insert into auth.users values ('${userId(0)}','owner@company.test','{"name":"Organizer"}',false);
      insert into auth.users select ('00000000-0000-4000-8000-' || lpad(i::text,12,'0'))::uuid,
        'player' || i || '@company.test','{}',false
        from generate_series(1,9) i;
    `);
      await sql(
        await readFile(new URL("./schema.sql", import.meta.url), "utf8"),
      );
      const create = (count) =>
        rpc(0, "create_exchange", [
          "Concurrency check",
          "$25",
          "2099-12-25",
          "",
          JSON.stringify(
            Array.from({ length: count - 1 }, (_, i) => ({
              name: `Player ${i + 1}`,
              email: `player${i + 1}@company.test`,
            })),
          ),
        ]);

      await t.test(
        "different players overlap: second connection waits, then receives a distinct saved pick",
        async () => {
          const game = await create(5);
          await Promise.all(
            [1, 2].map((i) => rpc(i, "join_exchange", [game.invite])),
          );
          const before = await assignments(game.id);
          let firstReady;
          let secondReady;
          const firstRow = new Promise((resolve) => {
            firstReady = resolve;
          });
          const secondRow = new Promise((resolve) => {
            secondReady = resolve;
          });
          // Keep the first transaction open after revealing, so the second must contend for its row lock.
          const first = startSql(
            `${identity(1)} select jsonb_build_object('pid',pg_backend_pid(),'game',public.reveal_recipient(${literal(game.id)}));`,
            { hold: true, onRow: firstReady },
          );
          let second;
          try {
            const a = await Promise.race([firstRow, first.done]);
            assert(
              a?.game,
              "The first connection must reveal before holding its transaction.",
            );
            const application = `santa-waiter-${randomUUID()}`;
            second = startSql(
              `
          ${identity(2)}
          select jsonb_build_object('pid',pg_backend_pid());
          select public.reveal_recipient(${literal(game.id)});
          commit;
        `,
              { application, onRow: secondReady },
            );
            const b = await Promise.race([secondRow, second.done]);
            assert.notEqual(
              a.pid,
              b.pid,
              "These must be different PostgreSQL connections.",
            );
            let blocked = false;
            for (let attempt = 0; attempt < 20 && !blocked; attempt++) {
              blocked =
                (await sql(`select exists(
            select 1 from pg_stat_activity where application_name=${literal(application)}
            and wait_event_type='Lock' and state='active'
          );`)) === "t";
              if (!blocked) await delay(50);
            }
            assert.equal(
              blocked,
              true,
              "The second player must be observed waiting on the first transaction's lock.",
            );
            first.child.stdin.end("commit;\n");
            await first.done;
            const rows = (await second.done)
              .split(/\r?\n/)
              .map((line) => JSON.parse(line));
            const secondGame = rows.at(-1);
            assert.equal(a.game.me.email, "player1@company.test");
            assert.equal(secondGame.me.email, "player2@company.test");
            assert.notEqual(a.game.recipient.email, secondGame.recipient.email);
            assert.notEqual(a.game.recipient.email, a.game.me.email);
            assert.notEqual(secondGame.recipient.email, secondGame.me.email);
            assert.deepEqual(
              (await rpc(1, "reveal_recipient", [game.id])).recipient,
              a.game.recipient,
            );
            assert.deepEqual(
              (await rpc(2, "reveal_recipient", [game.id])).recipient,
              secondGame.recipient,
            );
            assert.deepEqual(
              await assignments(game.id),
              before,
              "Concurrent reveals must not alter any reserved assignments.",
            );
          } finally {
            if (!first.child.stdin.writableEnded)
              first.child.stdin.end("rollback;\n");
            await Promise.allSettled([
              first.done,
              ...(second ? [second.done] : []),
            ]);
          }
        },
      );

      await t.test(
        "PostgreSQL rejects a deliberately forced duplicate recipient",
        async () => {
          const game = await create(5);
          const before = await assignments(game.id);
          const original = before[0];
          const duplicate = before.find(
            (row) =>
              row.giver !== original.giver && row.recipient !== original.giver,
          );
          await assert.rejects(
            sql(`
        update public.assignments set recipient_id=${literal(duplicate.recipient)}
        where exchange_id=${literal(game.id)} and giver_id=${literal(original.giver)};
      `),
            /duplicate key value violates unique constraint/,
          );
          assert.deepEqual(await assignments(game.id), before);
        },
      );

      await t.test(
        "64 random games include different valid permutations, including the 100-player limit",
        async () => {
          const observed = new Set();
          for (let i = 0; i < 64; i++) {
            const game = await create(i === 63 ? 100 : 10);
            const rows = JSON.parse(
              await sql(`
          select jsonb_agg(jsonb_build_object('giver',g.email,'recipient',r.email) order by g.email)
          from public.assignments a join public.players g on g.id=a.giver_id
          join public.players r on r.id=a.recipient_id where a.exchange_id=${literal(game.id)};
        `),
            );
            assert.equal(rows.length, i === 63 ? 100 : 10);
            assert.equal(
              new Set(rows.map((row) => row.recipient)).size,
              rows.length,
            );
            assert(rows.every((row) => row.giver !== row.recipient));
            if (i < 63) observed.add(JSON.stringify(rows));
          }
          assert(
            observed.size > 1,
            "Random assignments must not use a fixed ordering.",
          );
          t.diagnostic(
            `${observed.size} distinct valid permutations across 63 ten-player games; 100-player game also valid.`,
          );
        },
      );
    } finally {
      await sql(`drop database ${database} with (force);`, { db: "postgres" });
    }
  },
);
