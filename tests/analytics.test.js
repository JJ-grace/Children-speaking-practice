const test = require("node:test");
const assert = require("node:assert/strict");
const { createAnalytics, KEYS, toRow } = require("../js/analytics.js");
const { record, setDeliver } = require("../js/events.js");

function memory() {
  const bag = {};
  return {
    getItem(key) { return Object.prototype.hasOwnProperty.call(bag, key) ? bag[key] : null; },
    setItem(key, value) { bag[key] = String(value); },
    removeItem(key) { delete bag[key]; },
  };
}

function client(fetchImpl) {
  const calls = [];
  const analytics = createAnalytics({
    storage: memory(),
    now: () => new Date("2026-12-17T02:00:00Z"),
    random: () => 0.25,
    fetch: fetchImpl || ((url, options) => {
      calls.push({ url, options });
      return Promise.resolve({ ok: true });
    }),
  });
  analytics.noteProfile("child-local");
  return { analytics, calls };
}

const sample = {
  itemId: "pic-market",
  category: "expression",
  focus: "zh",
  attempt: 1,
  level: "got-it",
  date: "2026-12-17",
  round: 0,
};

test("nothing is sent until a parent turns sharing on", async () => {
  const { analytics, calls } = client();
  analytics.enqueue(sample);
  await analytics.flush();
  assert.equal(calls.length, 0);
  analytics.setConsent(true);
  analytics.enqueue(sample);
  await analytics.flush();
  assert.equal(calls.length >= 1, true);
  const body = JSON.parse(calls[calls.length - 1].options.body);
  const row = Array.isArray(body) ? body[0] : body;
  assert.deepEqual(Object.keys(row), KEYS);
  assert.equal(row.item_id, "pic-market");
  assert.equal(row.target_sound, "ㄓ");
  assert.equal(row.correct, true);
  assert.equal(row.round_type, "daily");
  assert.equal(calls[calls.length - 1].options.headers.Prefer, "return=minimal");
  assert.equal(JSON.stringify(row).includes("安安"), false);
  assert.equal(Object.values(row).includes("小兔和媽媽去夜市"), false);
});

test("a failed send stays queued and a later try can leave", async () => {
  let fail = true;
  const { analytics, calls } = client(() => Promise.reject(new Error("offline")));
  analytics.setConsent(true);
  analytics.enqueue(Object.assign({}, sample, { itemId: "pic-park", level: "try" }));
  await analytics.flush();
  assert.equal(analytics.queue().length, 1);
  fail = false;
  const again = createAnalytics({
    storage: {
      getItem() { return JSON.stringify({ consented: true, deviceId: analytics.deviceId(), profiles: { "child-local": "11111111-1111-4111-8111-111111111111" }, queue: [{ row: analytics.queue()[0], queuedAt: "2026-12-17" }], sentHour: "", sentCount: 0 }); },
      setItem() {},
      removeItem() {},
    },
    now: () => new Date("2026-12-17T02:00:00Z"),
    fetch: (url, options) => {
      calls.push({ url, options });
      return Promise.resolve({ ok: !fail });
    },
  });
  again.noteProfile("child-local");
  const ok = await again.flush();
  assert.equal(ok, true);
  assert.equal(again.queue().length, 0);
});

test("names and transcripts are not part of a row, and old dates are dropped", () => {
  const row = toRow({
    itemId: "小朋友安安",
    category: "expression",
    level: "got-it",
    date: "2026-12-17",
    focus: "",
  }, { deviceId: "d", profileId: "p", today: "2026-12-17" });
  assert.equal(row, null);
  const stale = toRow(Object.assign({}, sample, { date: "2026-01-01" }), {
    deviceId: "d", profileId: "p", today: "2026-12-17",
  });
  assert.equal(stale, null);
});

test("the practice hook can deliver into the queue only after consent", async () => {
  const { analytics, calls } = client();
  analytics.install({ setDeliver });
  record(sample);
  await analytics.flush();
  assert.equal(calls.length, 0);
  analytics.setConsent(true);
  analytics.noteProfile("child-local");
  record(Object.assign({}, sample, { round: 2, level: "close" }));
  await analytics.flush();
  const body = JSON.parse(calls[calls.length - 1].options.body);
  const row = Array.isArray(body) ? body[0] : body;
  assert.equal(row.round_type, "extra");
  assert.equal(row.result, "close");
  assert.equal(row.correct, false);
});
