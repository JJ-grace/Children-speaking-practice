const test = require("node:test");
const assert = require("node:assert/strict");
const { createAnalytics, ENDPOINT } = require("../js/analytics.js");
const { record, setDeliver } = require("../js/events.js");

function memory(seed) {
  const bag = Object.assign({}, seed || {});
  return {
    bag,
    getItem(key) { return Object.prototype.hasOwnProperty.call(bag, key) ? bag[key] : null; },
    setItem(key, value) { bag[key] = String(value); },
    removeItem(key) { delete bag[key]; },
  };
}

function client(opts) {
  const o = opts || {};
  const calls = [];
  let clock = o.at || "2026-12-17T02:00:00Z";
  let seed = 0;
  const storage = o.storage || memory();
  const make = () => createAnalytics({
    storage,
    now: () => new Date(clock),
    random: () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; },
    fetch: o.fetch || ((url, options) => {
      calls.push({ url, body: JSON.parse(options.body), options });
      return Promise.resolve({ ok: true });
    }),
  });
  const analytics = make();
  analytics.noteProfile("child-local");
  return { analytics, calls, storage, make, setClock: (value) => { clock = value; } };
}

const KEYS = ["p_device", "p_profile", "p_date", "p_version", "p_speech", "p_story", "p_zhuyin", "p_minigame", "p_english", "p_taigi", "p_math", "p_explore"];

test("on by default: opening the app sends one summary row for the child, with no names", async () => {
  const { analytics, calls } = client();
  assert.equal(analytics.consented(), true);
  assert.equal(analytics.choice(), "");
  await analytics.flush();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, ENDPOINT);
  assert.equal(calls[0].options.headers.Prefer, "return=minimal");
  assert.deepEqual(Object.keys(calls[0].body), KEYS);
  assert.equal(calls[0].body.p_date, "2026-12-17");
  assert.equal(calls[0].body.p_device, analytics.deviceId());
  assert.equal(calls[0].body.p_version, null, "the version is not sent (TY, 2026-12-29: 「可以，不要傳」)");
  assert.equal(calls[0].body.p_speech + calls[0].body.p_story + calls[0].body.p_zhuyin + calls[0].body.p_minigame, 0);
  assert.equal(JSON.stringify(calls[0].body).includes("child-local"), false);
  await analytics.flush();
  assert.equal(calls.length, 1, "nothing new, nothing sent");
});

test("counts per kind, a repeat of the same item counts once, and the daily row has no question id", async () => {
  const { analytics, calls } = client();
  analytics.install({ setDeliver });
  record({ itemId: "b1-zh-001", category: "articulation", level: "try", attempt: 1 });
  record({ itemId: "b1-zh-001", category: "articulation", level: "got-it", attempt: 2 });
  record({ itemId: "b1-zh-002", category: "expression", level: "got-it" });
  record({ itemId: "pic-park-tell-1", category: "story", level: "got-it" });
  record({ itemId: "zy-1-find-ㄅ", category: "zhuyin", level: "got-it" });
  record({ itemId: "game-jump", category: "minigame", level: "got-it" });
  record({ itemId: "secret", category: "who-knows", level: "got-it" });
  await analytics.flush();
  const last = calls[calls.length - 1].body;
  assert.equal(last.p_speech, 2);
  assert.equal(last.p_story, 1);
  assert.equal(last.p_zhuyin, 1);
  assert.equal(last.p_minigame, 1);
  const sent = JSON.stringify(calls.map((call) => call.body));
  ["b1-zh", "pic-park", "ㄅ", "game-jump", "got-it", "try"].forEach((bit) => assert.equal(sent.includes(bit), false, bit));
});

test("offline rows stay and go out later; an earlier day is sent too", async () => {
  let online = false;
  const calls = [];
  const box = client({
    fetch: (url, options) => {
      if (!online) return Promise.reject(new Error("offline"));
      calls.push(JSON.parse(options.body));
      return Promise.resolve({ ok: true });
    },
  });
  box.analytics.enqueue({ itemId: "a", category: "story" });
  assert.equal(await box.analytics.flush(), false);
  box.setClock("2026-12-18T02:00:00Z");
  const next = box.make();
  next.noteProfile("child-local");
  next.enqueue({ itemId: "b", category: "zhuyin" });
  online = true;
  assert.equal(await next.flush(), true);
  assert.deepEqual(calls.map((row) => [row.p_date, row.p_story, row.p_zhuyin]), [["2026-12-17", 1, 0], ["2026-12-18", 0, 1]]);
  assert.equal(await next.flush(), false);
});

test("a parent's 關掉 stops sending and is kept; an old save with the old default (off) reads as on", async () => {
  const storage = memory({ "bobo.analytics.v1": JSON.stringify({ consented: false, deviceId: "11111111-1111-4111-8111-111111111111", profiles: {}, queue: [{ row: { item_id: "x" } }], sentHour: "", sentCount: 0 }) });
  const { analytics, calls, make } = client({ storage });
  assert.equal(analytics.consented(), true);
  assert.equal(JSON.parse(storage.bag["bobo.analytics.v1"]).queue, undefined, "the old per-question queue is gone");
  analytics.setConsent(false);
  assert.equal(analytics.enqueue({ itemId: "a", category: "story" }), null);
  await analytics.flush();
  assert.equal(calls.length, 0);
  const later = make();
  later.noteProfile("child-local");
  assert.equal(later.consented(), false);
  assert.equal(later.choice(), "off");
  later.setConsent(true);
  assert.equal(make().choice(), "on");
  const yes = client({ storage: memory({ "bobo.analytics.v1": JSON.stringify({ consented: true, deviceId: "11111111-1111-4111-8111-111111111111" }) }) });
  assert.equal(yes.analytics.choice(), "on");
});

test("each child on the phone has a row of their own", async () => {
  const { analytics, calls } = client();
  analytics.noteProfile("child-two");
  await analytics.flush();
  assert.equal(calls.length, 2);
  assert.notEqual(calls[0].body.p_profile, calls[1].body.p_profile);
  assert.equal(calls[0].body.p_device, calls[1].body.p_device);
});

test("學英文, 學台語, 學數學 and 小小探險家 are counted too (TY 2026-12-24: 要算進去, 一起加)", async () => {
  const { analytics, calls } = client();
  analytics.enqueue({ itemId: "letters-meet-A", category: "english" });
  analytics.enqueue({ itemId: "letters-meet-A", category: "english" });
  analytics.enqueue({ itemId: "fruits-蘋果", category: "taigi" });
  analytics.enqueue({ itemId: "count-3", category: "math" });
  analytics.enqueue({ itemId: "blocks-blocks", category: "math" });
  analytics.enqueue({ itemId: "explore-melon", category: "explore" });
  await analytics.flush();
  const last = calls[calls.length - 1].body;
  assert.equal(last.p_english, 1);
  assert.equal(last.p_taigi, 1);
  assert.equal(last.p_math, 2);
  assert.equal(last.p_explore, 1);
});

test("a server without the new counts yet still gets the row", async () => {
  const calls = [];
  const { analytics } = client({
    fetch: (url, options) => {
      const body = JSON.parse(options.body);
      calls.push(body);
      return Promise.resolve("p_english" in body ? { ok: false, status: 404 } : { ok: true, status: 204 });
    },
  });
  analytics.enqueue({ itemId: "a", category: "english" });
  assert.equal(await analytics.flush(), true);
  assert.equal("p_english" in calls[calls.length - 1], false);
  assert.equal("p_math" in calls[calls.length - 1], false);
  assert.equal("p_explore" in calls[calls.length - 1], false);
  assert.equal(calls[calls.length - 1].p_zhuyin, 0);
});

// ---------- families (TY 2026-12-25: 同一個家庭碼的算同一個家庭) ----------

const { webcrypto } = require("node:crypto");
const { makeCrypto } = require("../js/sync.js");

const CODE = "ABCD-EFGH-JK23";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// One phone. `box.code` is its family code now ("" = none); reopen() opens the app again.
function phone(opts) {
  const o = opts || {};
  const crypto = makeCrypto(webcrypto);
  const box = { code: o.code || "", calls: [], at: "2026-12-17T02:00:00Z", online: true, knows: o.knows || (() => true), storage: memory() };
  box.reopen = () => {
    box.analytics = createAnalytics({
      storage: box.storage,
      now: () => new Date(box.at),
      fetch: (url, options) => {
        if (!box.online) return Promise.reject(new Error("offline"));
        const body = JSON.parse(options.body);
        box.calls.push(body);
        return Promise.resolve(box.knows(body) ? { ok: true, status: 204 } : { ok: false, status: 404 });
      },
      family: () => {
        const code = box.code;
        return code ? crypto.usageId(code).then((family) => ({ family, child: (id) => crypto.usageId(code, id) })) : null;
      },
    });
    return box.analytics;
  };
  box.reopen().noteProfile(o.child || "kid-1");
  return box;
}

test("two phones with the same family code send the same family and child numbers, and never the code", async () => {
  const a = phone({ code: CODE });
  const b = phone({ code: "abcdefghjk23" });
  const c = phone({ code: "ABCD-EFGH-JK24" });
  await Promise.all([a, b, c].map((box) => box.analytics.flush()));
  const [x, y, z] = [a, b, c].map((box) => box.calls[0]);
  assert.match(x.p_family, UUID);
  assert.match(x.p_child, UUID);
  assert.equal(x.p_family, y.p_family);
  assert.equal(x.p_child, y.p_child);
  assert.notEqual(x.p_device, y.p_device);
  assert.notEqual(x.p_family, z.p_family);
  assert.notEqual(x.p_child, z.p_child);
  assert.notEqual(x.p_family, x.p_child);
  const sent = JSON.stringify([x, y]);
  ["ABCD", "abcd-efgh", "abcdefghjk23", "kid-1"].forEach((bit) => assert.equal(sent.includes(bit), false, bit));
  const syncKey = await makeCrypto(webcrypto).familyId(CODE);
  assert.equal(syncKey.startsWith(x.p_family.replace(/-/g, "")), false, "not the key of the synced data");
});

test("a phone without a family code sends exactly what it sent before", async () => {
  const box = phone();
  await box.analytics.flush();
  assert.deepEqual(Object.keys(box.calls[0]), KEYS);
});

test("joining a family sends the kept days again with the family number, once; leaving sends nothing more", async () => {
  const box = phone();
  await box.analytics.flush();
  box.at = "2026-12-18T02:00:00Z";
  await box.analytics.flush();
  assert.equal(box.calls.length, 2);
  box.code = CODE;
  await box.analytics.flush();
  assert.deepEqual(box.calls.slice(2).map((row) => [row.p_date, UUID.test(row.p_family)]), [["2026-12-17", true], ["2026-12-18", true]]);
  await box.analytics.flush();
  box.reopen().noteProfile("kid-1");
  await box.analytics.flush();
  assert.equal(box.calls.length, 4, "not again after reopening");
  box.code = "";
  await box.analytics.flush();
  assert.equal(box.calls.length, 4);
});

test("a child who takes the family's child id on joining keeps the same row", async () => {
  const box = phone();
  await box.analytics.flush();
  box.analytics.moveProfile("kid-1", "family-kid");
  box.analytics.noteProfile("family-kid");
  box.code = CODE;
  await box.analytics.flush();
  assert.equal(box.calls.length, 2);
  assert.equal(box.calls[1].p_profile, box.calls[0].p_profile);
  assert.equal(box.calls[1].p_child, await makeCrypto(webcrypto).usageId(CODE, "family-kid"));
});

test("a server without the family numbers yet still gets every count; tried again when the app reopens", async () => {
  const box = phone({ code: CODE, knows: (body) => !("p_family" in body) && !("p_child" in body) });
  box.analytics.enqueue({ itemId: "a", category: "math" });
  assert.equal(await box.analytics.flush(), true);
  assert.equal(box.calls.length, 2);
  assert.deepEqual(Object.keys(box.calls[1]), KEYS);
  assert.equal(box.calls[1].p_math, 1);
  await box.analytics.flush();
  assert.equal(box.calls.length, 2, "nothing new, nothing sent");
  box.analytics.enqueue({ itemId: "b", category: "math" });
  await box.analytics.flush();
  assert.deepEqual(Object.keys(box.calls[2]), KEYS);
  box.knows = () => true;
  box.reopen().noteProfile("kid-1");
  await box.analytics.flush();
  assert.equal(box.calls.length, 4);
  assert.match(box.calls[3].p_family, UUID);
  assert.equal(box.calls[3].p_math, 2);
});

test("offline with a family code: the row waits, then goes out with the family number", async () => {
  const box = phone({ code: CODE });
  box.online = false;
  assert.equal(await box.analytics.flush(), false);
  box.online = true;
  assert.equal(await box.analytics.flush(), true);
  assert.match(box.calls[0].p_family, UUID);
});

test("when the family number cannot be made, the counts still go out", async () => {
  const calls = [];
  const analytics = createAnalytics({
    storage: memory(),
    fetch: (url, options) => { calls.push(JSON.parse(options.body)); return Promise.resolve({ ok: true, status: 204 }); },
    family: () => Promise.reject(new Error("no crypto")),
  });
  analytics.noteProfile("kid-1");
  assert.equal(await analytics.flush(), true);
  assert.deepEqual(Object.keys(calls[0]), KEYS);
});

// ---------- 每題累計 (TY 2026-12-25: each question's times answered and times right at once) ----------

const { ITEMS_ENDPOINT } = require("../js/analytics.js");

// A small bank: melon and clay are questions, apple is a card asked in two ways.
const BANK = { melon: "1.nature", clay: "3.nature", apple: "0.words" };
const bankOf = (parts) => ({
  part: (unit, id) => parts[String(id).split("/")[0]] || "",
  sizes: () => Object.values(parts).reduce((sum, part) => Object.assign(sum, { [part]: (sum[part] || 0) + 1 }), {}),
});

function counter(opts) {
  const box = Object.assign({ storage: memory(), calls: [], status: () => 204, parts: BANK, at: "2026-12-25T02:00:00Z" }, opts);
  box.open = (child) => {
    box.app = createAnalytics({
      storage: box.storage,
      bank: bankOf(box.parts),
      now: () => new Date(box.at),
      fetch: (url, options) => {
        const call = { url, body: JSON.parse(options.body) };
        const status = box.status(call);
        if (status === 0) return Promise.reject(new Error("offline"));
        box.calls.push(call);
        return Promise.resolve({ ok: status < 300, status });
      },
    });
    box.app.noteProfile(child || "kid-1");
    return box.app;
  };
  box.items = () => box.calls.filter((call) => call.url === ITEMS_ENDPOINT).map((call) => call.body);
  box.open();
  return box;
}

test("each question keeps two totals; only what changed is sent, as totals", async () => {
  const box = counter();
  assert.deepEqual(box.app.tally("explore", "melon", true), [1, 1]);
  assert.deepEqual(box.app.tally("explore", "melon", false), [2, 1]);
  box.app.tally("english", "apple/find", false);
  assert.equal(box.app.tally("explore", "no-such-question", true), null);
  await box.app.flush();
  assert.deepEqual(box.calls.map((call) => call.url), [ENDPOINT, ITEMS_ENDPOINT], "the daily row goes first");
  assert.deepEqual(Object.keys(box.items()[0]), ["p_device", "p_profile", "p_items", "p_bank"]);
  assert.deepEqual(box.items()[0].p_items, { explore: { melon: [2, 1, "1.nature"] }, english: { "apple/find": [1, 0, "0.words"] } });
  assert.deepEqual(box.items()[0].p_bank.explore, { "1.nature": 1, "3.nature": 1, "0.words": 1 });
  await box.app.flush();
  assert.equal(box.items().length, 1, "nothing new, nothing sent");
  box.app.tally("explore", "melon", true);
  await box.app.flush();
  assert.deepEqual(box.items()[1].p_items, { explore: { melon: [3, 2, "1.nature"] } });
  box.open();
  await box.app.flush();
  assert.equal(box.items().length, 2, "not again after reopening");
});

test("met before the counting began: there, without a count, and it never lowers one", async () => {
  const box = counter();
  box.app.tally("explore", "melon", true);
  assert.equal(box.app.met({ explore: ["melon", "clay", "gone"], english: [] }), 2);
  await box.app.flush();
  assert.deepEqual(box.items()[0].p_items, { explore: { melon: [1, 1, "1.nature"], clay: [0, 0, "3.nature"] } });
  box.app.met({ explore: ["melon", "clay"] });
  await box.app.flush();
  assert.equal(box.items().length, 1);
});

test("the switch covers it: off counts nothing and sends nothing", async () => {
  const box = counter();
  box.app.tally("explore", "melon", true);
  box.app.setConsent(false);
  assert.equal(box.app.tally("explore", "melon", true), null);
  assert.equal(box.app.met({ explore: ["clay"] }), 0);
  await box.app.flush();
  assert.equal(box.calls.length, 0);
  box.app.setConsent(true);
  box.app.tally("explore", "melon", false);
  await new Promise((resolve) => setTimeout(resolve, 20)); // turning it on sends by itself
  await box.app.flush();
  assert.deepEqual(box.items().at(-1).p_items.explore.melon, [2, 1, "1.nature"]);
});

test("a server without the totals yet: the daily row goes out, the totals wait and are not lost", async () => {
  let ready = false;
  const box = counter({ status: (call) => (call.url === ITEMS_ENDPOINT && !ready ? 404 : 204) });
  box.app.tally("explore", "melon", true);
  box.app.enqueue({ itemId: "explore-melon", category: "explore" });
  assert.equal(await box.app.flush(), true);
  box.app.tally("explore", "melon", true);
  box.app.enqueue({ itemId: "explore-clay", category: "explore" });
  assert.equal(await box.app.flush(), true);
  assert.equal(box.items().length, 1, "asked once until the app reopens");
  ready = true;
  box.open();
  await box.app.flush();
  assert.deepEqual(box.items()[1].p_items, { explore: { melon: [2, 2, "1.nature"] } });
});

test("offline: the totals wait; answered again while a report is on its way goes out once more", async () => {
  let net = 0;
  const box = counter({ status: () => net });
  box.app.tally("explore", "melon", true);
  await box.app.flush();
  assert.equal(box.calls.length, 0);
  net = 204;
  box.status = (call) => {
    if (call.url === ITEMS_ENDPOINT && box.items().length === 0) box.app.tally("explore", "melon", false);
    return 204;
  };
  await box.app.flush();
  assert.deepEqual(box.items().map((body) => body.p_items.explore.melon), [[1, 1, "1.nature"], [2, 1, "1.nature"]]);
});

test("two children on one phone have totals of their own, and both go out", async () => {
  const box = counter();
  box.app.tally("explore", "melon", true);
  box.app.noteProfile("kid-2");
  box.app.tally("explore", "melon", false);
  await box.app.flush();
  assert.equal(box.items().length, 2);
  assert.notEqual(box.items()[0].p_profile, box.items()[1].p_profile);
  assert.deepEqual(box.items().map((body) => body.p_items.explore.melon.join()).sort(), ["1,0,1.nature", "1,1,1.nature"]);
  assert.equal(JSON.stringify(box.calls).includes("kid-"), false);
});

test("a child who takes the family's child id on joining keeps the totals", async () => {
  const box = counter();
  box.app.tally("explore", "melon", true);
  await box.app.flush();
  box.app.moveProfile("kid-1", "family-kid");
  box.app.noteProfile("family-kid");
  box.app.tally("explore", "melon", true);
  await box.app.flush();
  assert.equal(box.items()[1].p_profile, box.items()[0].p_profile);
  assert.deepEqual(box.items()[1].p_items.explore.melon, [2, 2, "1.nature"]);
});

test("a question that got another level or was taken out is told once; a bigger bank too", async () => {
  const box = counter();
  box.app.tally("explore", "melon", true);
  box.app.tally("explore", "clay", true);
  await box.app.flush();
  box.parts = { melon: "2.nature", rock: "2.nature" };
  box.open();
  await box.app.flush();
  assert.deepEqual(box.items()[1].p_items, { explore: { melon: [1, 1, "2.nature"], clay: [1, 1, "-"] } });
  assert.deepEqual(box.items()[1].p_bank, { explore: { "2.nature": 2 } });
  box.parts = { melon: "2.nature", rock: "2.nature", sand: "2.nature" };
  box.open();
  await box.app.flush();
  assert.deepEqual([box.items()[2].p_items, box.items()[2].p_bank], [{ explore: {} }, { explore: { "2.nature": 3 } }]);
  await box.app.flush();
  assert.equal(box.items().length, 3);
});

test("many questions go out in parts, all of them", async () => {
  const parts = Object.fromEntries(Array.from({ length: 1200 }, (_, i) => [`q${i}`, "1.a"]));
  const box = counter({ parts });
  box.app.met({ say: Object.keys(parts) });
  await box.app.flush();
  assert.deepEqual(box.items().map((body) => Object.keys(body.p_items.say).length), [500, 500, 200]);
});
