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
  assert.equal(calls[0].body.p_speech + calls[0].body.p_story + calls[0].body.p_zhuyin + calls[0].body.p_minigame, 0);
  assert.equal(JSON.stringify(calls[0].body).includes("child-local"), false);
  await analytics.flush();
  assert.equal(calls.length, 1, "nothing new, nothing sent");
});

test("counts per kind, a repeat of the same item counts once, and no question id leaves the phone", async () => {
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
