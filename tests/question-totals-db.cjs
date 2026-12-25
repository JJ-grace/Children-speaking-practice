// 每題累計 on a real Postgres: the phone's own code (js/analytics.js) talks to the real functions of
// supabase/migrations, as anon, through psql. An older app, a phone that opens before the database is
// updated, reports sent twice, two phones of one child, and what a full question bank weighs.
// Needs a Postgres to play with (never the live one): PGURL=postgres://user:pass@localhost:5432/postgres
// Run: PGURL=… node tests/question-totals-db.cjs
const { execFileSync, spawnSync } = require("child_process");
const { webcrypto } = require("node:crypto");
const fs = require("fs");
const path = require("path");
const repo = path.join(__dirname, "..");
const from = (name) => require(path.join(repo, "js", `${name}.js`));
const { createAnalytics } = from("analytics");
const { makeCrypto } = from("sync");
const bankApi = from("question-bank");
const deps = { data: from("data"), zhuyin: from("zhuyin"), house: from("zy-house"), english: from("english"), taigi: from("taigi"), math: from("math"), explore: from("explore"), moles: from("moles") };
const bank = bankApi.make(deps);

const base = process.env.PGURL;
if (!base || !/@(localhost|127\.0\.0\.1)[:/]/.test(base)) { console.log("PGURL must be a Postgres on this computer"); process.exit(1); }
const db = "bobo_question_totals";
const url = base.replace(/\/[^/]*$/, `/${db}`);
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }
const run = (target, text) => execFileSync("psql", [target, "-X", "-q", "-v", "ON_ERROR_STOP=1", "-At"], { input: text, encoding: "utf8" }).trim();
const sql = (text) => run(url, text);
const rowsOf = (text) => JSON.parse(sql(`select coalesce(json_agg(t), '[]') from (${text}) t`));

const NEW = "20261225100000_usage_items.sql";
const dir = path.join(repo, "supabase/migrations");
const migrate = (file) => sql(fs.readFileSync(path.join(dir, file), "utf8"));
run(base, `drop database if exists ${db};`);
run(base, `create database ${db};`);
run(base, "do $$ begin create role anon nologin; exception when duplicate_object then null; end $$; do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;");
// What stood there before the migrations of this folder.
sql(`create schema analytics; grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
  create table public.practice_events (id bigserial primary key, device_id uuid, profile_id uuid, app_version text, item_id text, category text, target_sound text, attempt int, result text, correct boolean, round_type text, practice_date date);`);
fs.readdirSync(dir).sort().filter((file) => file !== NEW).forEach(migrate);

// PostgREST: a call by name, as anon. 404: no function that takes these arguments.
function rpc(address, options) {
  const name = String(address).split("/rpc/")[1];
  const body = JSON.parse(options.body);
  const args = Object.keys(body).map((key) => {
    const value = body[key];
    return `${key} => ${value === null ? "null" : typeof value === "number" ? value : `'${(typeof value === "object" ? JSON.stringify(value) : String(value)).replace(/'/g, "''")}'`}`;
  });
  const done = spawnSync("psql", [url, "-X", "-q", "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=verbose"], { input: `set role anon; select public.${name}(${args.join(", ")});`, encoding: "utf8" });
  if (done.status === 0) return { ok: true, status: 204 };
  return { ok: false, status: /42883/.test(done.stderr) ? 404 : /42501/.test(done.stderr) ? 401 : 400, why: done.stderr };
}

const crypto = makeCrypto(webcrypto);
function memory() {
  const bag = {};
  return { bag, getItem: (key) => (key in bag ? bag[key] : null), setItem: (key, value) => { bag[key] = String(value); }, removeItem: (key) => { delete bag[key]; } };
}
function phone(opts) {
  const box = Object.assign({ code: "", kid: "kid-1", calls: [], twice: false, make: createAnalytics, storage: memory() }, opts);
  box.open = () => {
    box.app = box.make({
      storage: box.storage,
      bank,
      fetch: async (address, options) => {
        const size = options.body.length;
        const got = rpc(address, options);
        if (box.twice) rpc(address, options);
        box.calls.push({ name: String(address).split("/rpc/")[1], status: got.status, size, why: got.why });
        return got;
      },
      family: () => (box.code ? crypto.usageId(box.code).then((family) => ({ family, child: (id) => crypto.usageId(box.code, id) })) : null),
    });
    box.app.noteProfile(box.kid);
    return box.app;
  };
  box.open();
  return box;
}

(async () => {
  // ---------- the app is live before the database is updated ----------
  const early = phone({ kid: "early" });
  early.app.enqueue({ itemId: "explore-melon", category: "explore" });
  early.app.tally("explore", "melon", true);
  early.app.tally("explore", "melon", false);
  await early.app.flush();
  check(early.calls.map((call) => `${call.name} ${call.status}`).join(", ") === "usage_report 204, usage_items_report 404", "before the update: the daily row goes out, the totals get 404");
  early.app.tally("explore", "orange", false);
  early.app.enqueue({ itemId: "explore-orange", category: "explore" });
  await early.app.flush();
  check(early.calls.filter((call) => call.name === "usage_items_report").length === 1, "and are not tried again until the app reopens");

  const before = sql("select md5(string_agg(d::text, '|' order by d::text)) from public.daily_usage d");
  migrate(NEW);
  migrate(NEW);
  check(sql("select md5(string_agg(d::text, '|' order by d::text)) from public.daily_usage d") === before, "the migration changes no old row, and can run twice");
  early.open();
  await early.app.flush();
  check(sql("select items::text from public.usage_items") === '{"melon": [2, 1, "1.nature"], "orange": [1, 0, "2.nature"]}', "after the update the kept totals arrive");

  // ---------- an older app ----------
  const old = path.join(require("os").tmpdir(), "bobo-old-analytics.js");
  fs.writeFileSync(old, execFileSync("git", ["-C", repo, "show", "37d2a903:js/analytics.js"], { encoding: "utf8" }));
  const older = phone({ make: require(old).createAnalytics, kid: "older", code: "ABCDEFGHJK23" });
  older.app.enqueue({ itemId: "x", category: "math" });
  await older.app.flush();
  check(older.calls.length === 1 && older.calls[0].status === 204, "an older app still sends its daily row");
  check(sql("select math from public.daily_usage where family_id is not null") === "1", "and it is written as before");

  // ---------- two phones of one child ----------
  const code = "ABCD-EFGH-JK24";
  const a = phone({ code, twice: true });
  const b = phone({ code });
  a.app.met({ explore: ["melon", "clay"], taigi: [deps.taigi.DECKS.fruits.items[0].key] });
  b.app.met({ explore: ["melon", "clay"] });
  [true, false, true].forEach((right) => a.app.tally("explore", "melon", right));
  a.app.tally("english", "apple/find", true);
  [false, false].forEach((right) => b.app.tally("explore", "melon", right));
  b.app.tally("english", "apple/say", false);
  await a.app.flush(); await b.app.flush(); await a.app.flush();
  a.open(); await a.app.flush();
  const kid = await crypto.usageId(code, "kid-1");
  const totals = () => rowsOf(`select unit, question, answered, was_right from analytics.question_totals where child_key = '${kid}' order by unit, question`);
  check(JSON.stringify(totals()) === JSON.stringify([
    { unit: "english", question: "apple/find", answered: 1, was_right: 1 },
    { unit: "english", question: "apple/say", answered: 1, was_right: 0 },
    { unit: "explore", question: "clay", answered: 0, was_right: 0 },
    { unit: "explore", question: "melon", answered: 5, was_right: 2 },
    { unit: "taigi", question: deps.taigi.DECKS.fruits.items[0].key, answered: 0, was_right: 0 },
  ]), "two phones add up (3 + 2), a report that goes out twice counts once");
  a.app.tally("explore", "melon", true);
  await a.app.flush();
  check(totals().find((row) => row.question === "melon").answered === 6, "one more on one phone: 6");
  const cover = rowsOf(`select unit, level, topic, met, cards, pct from analytics.coverage_by_child where child_key = '${kid}' and topic is null order by unit, level nulls first`);
  const whole = (unit) => cover.find((row) => row.unit === unit && row.level === null);
  check(whole("explore").met === 2 && whole("explore").cards === deps.explore.KEYS.length, `coverage 探險家: ${whole("explore").met} / ${whole("explore").cards} = ${whole("explore").pct}%`);
  check(whole("english").met === 1 && whole("english").cards === bank.cards("english").length, "apple asked two ways is one card");
  const oldPhone = phone({ kid: "new-bank" });
  oldPhone.app.tally("explore", "melon", true);
  await oldPhone.app.flush();
  check(rowsOf("select children, cards, met_by_anyone from analytics.coverage where unit = 'explore' and level is null")[0].children === 3, "coverage: three children in 探險家");
  const missed = rowsOf("select question, answered, was_right, right_pct, spoken from analytics.missed_questions");
  check(missed[0].right_pct === 0 && missed.find((row) => row.question === "apple/say").spoken === true && missed.find((row) => row.question === "melon").spoken === false, "常答錯: the lowest first, spoken ones marked");

  // ---------- what the public may not do ----------
  const asAnon = (text) => spawnSync("psql", [url, "-X", "-q", "-v", "ON_ERROR_STOP=1"], { input: `set role anon; ${text}`, encoding: "utf8" });
  ["select * from public.usage_items", "insert into public.usage_items values (gen_random_uuid(), gen_random_uuid(), 'math', '{}', '{}', now())", "delete from public.usage_items",
    "select * from analytics.question_totals", "select * from analytics.coverage"].forEach((text) => check(/permission denied/.test(asAnon(text).stderr), `anon: no ${text.slice(0, 44)}`));
  const send = (body) => rpc("/rpc/usage_items_report", { body: JSON.stringify(body) });
  const ids = rowsOf("select device_id, profile_id from public.daily_usage limit 1")[0];
  const mine = { p_device: ids.device_id, p_profile: ids.profile_id };
  check(send({ p_device: "11111111-1111-4111-8111-111111111111", p_profile: ids.profile_id, p_items: { math: { 1: [1, 1, "1.count"] } } }).status === 400, "a phone without a daily row is turned away");
  check(send(Object.assign({ p_items: { "MATH; drop": {} } }, mine)).status === 400, "a strange unit is turned away");
  check(send(Object.assign({ p_items: { math: Object.fromEntries(Array.from({ length: 9000 }, (_, i) => [`q${i}`, [1, 1, "1.count"]])) } }, mine)).status === 400, "a huge report is turned away");
  check(send(Object.assign({ p_items: { junk: { ["x".repeat(61)]: [1, 1, "1.a"], a: "text", b: [-5, 99, "<b>"], c: [3, 9, "1.a"] } } }, mine)).status === 204
    && sql("select items::text from public.usage_items where unit = 'junk'") === '{"b": [0, 0, "-"], "c": [3, 3, "1.a"]}', "odd values are cut down to what they may be");
  let turned = 0;
  for (let i = 0; i < 24; i += 1) if (send(Object.assign({ p_items: { [`unit${String.fromCharCode(97 + i)}`]: { a: [1, 1, "1.a"] } } }, mine)).status !== 204) turned += 1;
  check(turned > 0 && Number(sql(`select max(n) from (select count(*) n from public.usage_items group by device_id, profile_id) t`)) <= 20, "at most 20 units a child");
  sql("delete from public.usage_items where unit like 'unit%' or unit = 'junk'");

  // ---------- how big ----------
  sql("vacuum full public.usage_items");
  const empty = Number(sql("select pg_total_relation_size('public.usage_items')"));
  const WAYS = { zhuyin: ["/say", "/find", "/spell", "/sym2pic", "/pic2sym"], english: ["/find", "/say"], taigi: ["/find", "/say"] };
  const kids = 20;
  let bytes = 0;
  let requests = 0;
  let cards = 0;
  const full = phone({ kid: "full-0" });
  bank.units().forEach((unit) => bank.cards(unit).forEach((card) => {
    cards += 1;
    const ways = unit === "story" ? (deps.data.pictureStories.some((story) => story.id === card) ? ["/order", "/tell-1", "/tell-2", "/tell-3", "/tell-4"] : ["/quiz-1", "/quiz-2", "/quiz-3", "/quiz-4"]) : WAYS[unit] || [""];
    ways.forEach((way, i) => full.app.tally(unit, card + way, i % 2 === 0));
  }));
  const kept = Object.keys(full.storage.bag).find((key) => key.startsWith("bobo.tally.v1."));
  // Every number two digits long, as after months.
  const months = JSON.parse(full.storage.bag[kept]);
  Object.values(months.u).forEach((unit) => Object.values(unit).forEach((row) => { row[0] = 10 + row[0]; row[1] = 10; }));
  full.storage.bag[kept] = JSON.stringify(months);
  full.open();
  await full.app.flush();
  full.calls.forEach((call) => { if (call.name === "usage_items_report") { bytes += call.size; requests += 1; } });
  check(full.calls.every((call) => call.status === 204), "a child who did every question: all reports taken");
  sql(`insert into public.usage_items select gen_random_uuid(), gen_random_uuid(), unit, items, bank, updated_on from public.usage_items u, generate_series(1, ${kids - 1}) where u.device_id = (select device_id from public.usage_items group by device_id order by sum(octet_length(items::text)) desc limit 1); vacuum full public.usage_items;`);
  const each = (Number(sql("select pg_total_relation_size('public.usage_items')")) - empty) / kids;
  const text = sql("select round(sum(octet_length(items::text)) / 1024.0) from public.usage_items where device_id = (select device_id from public.usage_items group by device_id order by sum(octet_length(items::text)) desc limit 1)");
  console.log(`SIZE whole bank (${cards} cards, ${requests} reports, ${Math.round(bytes / 1024)} KB sent once): ${(each / 1024).toFixed(0)} KB a child in the database (as text ${text} KB, on the phone ${Math.round(full.storage.bag[kept].length / 1024)} K characters); biggest row ${sql("select unit || ' ' || octet_length(items::text) / 1024 || ' KB' from public.usage_items order by octet_length(items::text) desc limit 1")}`);
  check(each < 100 * 1024, "under the 100 KB a child that TY was told");

  // ---------- old and new questions ----------
  const moving = phone({ kid: "moving" });
  moving.app.tally("explore", "melon", true);
  moving.app.tally("explore", "orange", true);
  await moving.app.flush();
  const changed = { part: (unit, id) => (id === "melon" ? "3.space" : id === "orange" ? "" : bank.part(unit, id)), sizes: () => ({ "3.space": 7 }) };
  const newer = createAnalytics({ storage: moving.storage, bank: changed, fetch: async (address, options) => rpc(address, options) });
  newer.noteProfile("moving");
  newer.enqueue({ itemId: "y", category: "explore" });
  await newer.flush();
  check(sql("select items::text from public.usage_items u where device_id = (select device_id from public.daily_usage where explore = 1 order by profile_id = '" + JSON.parse(moving.storage.bag["bobo.analytics.v1"]).profiles.moving + "' desc limit 1) and unit = 'explore'") === '{"melon": [1, 1, "3.space"], "orange": [1, 1, "-"]}', "a question that changed level moves, one taken out is marked and no longer counts");
  run(base, `drop database ${db};`);
})().catch((error) => { console.log("FAIL", error); process.exitCode = 1; });
