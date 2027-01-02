const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const pt = require("../js/play-time.js");
const art = require("../js/play-time-art.js");
const syncApi = require("../js/sync.js");
const { createStore } = require("../js/store.js");

const T0 = Date.UTC(2026, 11, 26, 2, 0, 0);
const DAY = "2026-12-26";
const MIN = 60000;
// Plays sec seconds in steps of 2, like the app.
function play(state, set, sec, from) {
  let at = from;
  for (let i = 0; i < sec; i += 2) { at += 2000; pt.settle(state, set, at); pt.count(state, 2, DAY, at); }
  return at;
}

test("by default the eyes rest 10 minutes after 30 minutes, and the day ends after 60", () => {
  assert.deepEqual(pt.settings({}), { every: 30, rest: 10, limit: 60 }); // TY, 2026-12-29: 「每天最多玩多久 預設60分鐘」
  assert.equal(pt.settings({ dayLimit: 0 }).limit, 0, "不限制 that a parent chose stays");
  assert.deepEqual(pt.settings({ restEvery: 0, restFor: 5, dayLimit: 60 }), { every: 0, rest: 5, limit: 60 });
  assert.deepEqual(pt.settings({ restEvery: 7, restFor: "x", dayLimit: -1 }), { every: 30, rest: 10, limit: 60 }, "a value that is no choice");
  assert.ok(pt.EVERY.includes(pt.DEFAULTS.every) && pt.REST.includes(pt.DEFAULTS.rest) && pt.LIMIT.includes(pt.DEFAULTS.limit));
});

test("rest after 10, 20 or 30 minutes, or never; picks of the first version become the next shorter one", () => {
  assert.deepEqual(pt.EVERY, [10, 20, 30, 0]);
  assert.equal(pt.settings({ restEvery: 15 }).every, 10);
  assert.equal(pt.settings({ restEvery: 40 }).every, 30);
  // With 10 minutes the notice comes a minute and a half before, with the others two minutes.
  [[10, 510], [20, 1080], [30, 1680]].forEach(([every, at]) => {
    const set = pt.settings({ restEvery: every });
    assert.equal(pt.soon(Object.assign(pt.clean(null), { run: at - 2 }), set, 0, 0, DAY), "", `${every}`);
    assert.equal(pt.soon(Object.assign(pt.clean(null), { run: at }), set, 0, 0, DAY), "rest", `${every}`);
    assert.equal(pt.due(Object.assign(pt.clean(null), { run: every * 60 }), set, 0, 0), "rest");
  });
  assert.equal(pt.soon(Object.assign(pt.clean(null), { run: 9e5 }), pt.settings({ restEvery: 0 }), 0, 0, DAY), "");
});

test("a phone that only got this version saves no settings, so it cannot cover the other phone's pick", () => {
  const bag = {};
  const store = createStore({ getItem: (k) => (k in bag ? bag[k] : null), setItem: (k, v) => { bag[k] = String(v); }, removeItem: (k) => { delete bag[k]; } });
  store.setActive(store.addProfile("安安").id);
  const meta = store.loadMeta();
  ["restEvery", "restFor", "dayLimit", "dayExtra"].forEach((key) => assert.equal(key in meta, false, key));
  store.saveMeta(Object.assign(meta, { restEvery: 20, dayLimit: 60 }));
  assert.deepEqual(pt.settings(store.loadMeta()), { every: 20, rest: 10, limit: 60 }, "a parent's pick is kept");
});

test("30 minutes of play: told once near the end, then a rest of 10 minutes", () => {
  const set = pt.settings({});
  const s = pt.clean(null);
  let at = play(s, set, 27 * 60, T0);
  assert.equal(pt.soon(s, set, 0, 0, DAY), "");
  at = play(s, set, 60, at);
  assert.equal(pt.soon(s, set, 0, 0, DAY), "rest");
  pt.told(s, "rest", set, DAY, 0);
  assert.equal(pt.soon(s, set, 0, 0, DAY), "", "said once");
  assert.equal(pt.due(s, set, 0, 0), "");
  at = play(s, set, 120, at);
  assert.equal(pt.due(s, set, 0, 0), "rest");
  pt.startRest(s, set, at);
  assert.equal(pt.stopped(s, set, DAY, 0, at + 9 * MIN), "rest");
  assert.deepEqual(pt.restLeft(s, at + 5 * MIN), { part: 0.5, minutes: 5 });
  const saved = pt.clean(JSON.parse(JSON.stringify(s)));
  assert.equal(pt.stopped(pt.settle(saved, set, at + 8 * MIN), set, DAY, 0, at + 8 * MIN), "rest", "a reload does not end it");
  pt.settle(s, set, at + 10 * MIN);
  assert.equal(pt.stopped(s, set, DAY, 0, at + 10 * MIN), "");
  assert.equal(pt.due(s, set, 0, 0), "");
  assert.equal(pt.left(s, set, 0, 0).rest, 1800);
});

test("away as long as a rest counts as a rest; a shorter time away does not", () => {
  const set = pt.settings({});
  const s = pt.clean(null);
  const at = play(s, set, 25 * 60, T0);
  pt.settle(s, set, at + 9 * MIN);
  assert.equal(s.run, 1500);
  pt.settle(s, set, at + 10 * MIN);
  assert.equal(s.run, 0);
});

test("a clock that was changed never makes a rest longer, and going back a day does not give the time again", () => {
  const set = pt.settings({ dayLimit: 20 });
  const s = pt.clean(null);
  const at = play(s, set, 1800, T0);
  pt.startRest(s, set, at);
  pt.settle(s, set, at - 3 * 3600000);
  assert.equal(pt.restLeft(s, at - 3 * 3600000).minutes, 10);
  assert.equal(s.last <= at - 3 * 3600000, true);
  pt.endDay(s, set, DAY, 0);
  assert.equal(pt.stopped(s, set, "2026-12-27", 0, at + 86400000), "", "a new day");
  assert.equal(pt.stopped(s, set, DAY, 0, at), "bye", "the same day again");
});

test("the day's end: at the limit, and also instead of a rest that would leave a minute or two", () => {
  const set = pt.settings({ dayLimit: 30 });
  const s = pt.clean(null);
  play(s, set, 1800, T0);
  assert.equal(pt.due(s, set, 1800, 0), "bye");
  assert.equal(pt.due(s, set, 1740, 0), "bye");
  assert.equal(pt.due(s, set, 1200, 0), "rest");
  assert.equal(pt.soon(Object.assign(pt.clean(null), { run: 1690 }), set, 1690, 0, DAY), "bye", "one notice, not two");
  pt.endDay(s, set, DAY, 0);
  assert.equal(pt.stopped(s, set, DAY, 0, T0), "bye");
  const extra = pt.more(set, 1810, 0);
  assert.equal(extra, 11, "ten minutes from now");
  assert.equal(pt.more(set, 600, 0), 10, "or on top of what is left");
  assert.equal(pt.more(set, 600, 10), 20);
  assert.equal(pt.stopped(s, set, DAY, extra, T0), "", "more time opens the day again");
  assert.equal(pt.extraOf({ dayExtra: { day: DAY, min: 10 } }, "2026-12-27"), 0, "only that day");
  assert.equal(pt.stopped(s, pt.settings({ dayLimit: 0 }), DAY, 0, T0), "");
});

test("family sync adds up the minutes of two phones, and forgets days gone by", () => {
  const now = T0;
  let a = syncApi.absorb("rewards", syncApi.emptyDoc(), { coins: 5, playTime: { [DAY]: 600, "2026-12-10": 900 } }, "aaa", now, 0);
  let b = syncApi.absorb("rewards", syncApi.emptyDoc(), { playTime: { [DAY]: 300 } }, "bbb", now, 0);
  const both = syncApi.merge("rewards", a, b, now);
  assert.deepEqual(syncApi.value("rewards", both).playTime, { [DAY]: 900 });
  // Phone a took over the sum, then counted 60 s more; merging again adds nothing twice.
  a = syncApi.absorb("rewards", both, { coins: 5, playTime: { [DAY]: 960 } }, "aaa", now, 0);
  const again = syncApi.merge("rewards", syncApi.merge("rewards", a, both, now), b, now);
  assert.deepEqual(syncApi.value("rewards", again).playTime, { [DAY]: 960 });
  // A phone with the older version knows nothing of it and wipes nothing.
  b = syncApi.absorb("rewards", again, { coins: 9 }, "ccc", now, 0);
  assert.ok(Object.keys(b.c).includes(`playTime:${DAY}`));
});

test("the rest of this phone goes when the child's record goes", () => {
  const bag = {};
  const box = { getItem: (k) => (k in bag ? bag[k] : null), setItem: (k, v) => { bag[k] = String(v); }, removeItem: (k) => { delete bag[k]; } };
  const store = createStore(box);
  const kid = store.addProfile("安安");
  store.setActive(kid.id);
  const key = store.slotKey("pause", kid.id);
  store.writeRaw(key, { run: 5 });
  store.moveProfile(kid.id, "k2");
  assert.equal(key in bag, false);
  assert.ok(store.slotKey("pause", "k2") in bag);
  store.clearAll();
  assert.equal(store.slotKey("pause", "k2") in bag, false);
  store.writeRaw(store.slotKey("pause", "k2"), { run: 5 });
  store.deleteProfile("k2");
  assert.equal(store.slotKey("pause", "k2") in bag, false);
});

test("the grown-ups' question always has a two-digit answer", () => {
  for (let i = 0; i <= 20; i += 1) {
    const g = pt.gate(() => Math.min(0.999, i / 20));
    assert.ok(g.a * g.b >= 36 && g.a * g.b <= 81);
  }
});

test("every line is recorded, and none asks the child to touch the phone", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  pt.allLines().forEach((line) => {
    assert.ok(manifest[line] && fs.existsSync(path.join(__dirname, "..", manifest[line])), line);
    assert.doesNotMatch(line, /[拍打敲摸點按]/);
  });
});

test("every unit asks before its next question, and the pictures stand still", () => {
  const app = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
  ["runZyStep", "runEnStep", "runTwStep", "runMtStep", "runExStep", "() => enterPrompt(true)", "() => startTask(index, speakNow)"].forEach((go) => assert.ok(app.includes(`pauseHere(${go})`), go));
  assert.doesNotMatch(art.scene("rest") + art.scene("bye") + art.HANDOVER + art.clock(0.4), /<animate|class="[^"]*float/);
  assert.match(art.clock(1), /<circle cx="50" cy="50" r="40"/);
  assert.doesNotMatch(art.clock(0), /<path/);
  assert.match(art.clock(0.75), /A40 40 0 1 1/);
  assert.match(art.clock(0.25), /A40 40 0 0 1/);
});

test("家長角落 is opened in one place, after the multiplication", () => {
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "../js/app.js"), "utf8");
  // askParent and the right answer; the others are taps on the parents' own pages: a new child saved, a child
  // taken out, a setting that makes the day's plan again.
  const where = src.split(/\n  (?=(?:async )?function )/).filter((part) => /S\.route = "parent"/.test(part)).map((part) => part.match(/^(?:async )?function (\w+)/)[1]);
  assert.deepEqual(where.sort(), ["askParent", "onClick", "onGateKey", "refreshPlan"]);
  assert.equal(src.split('S.route = "parent"').length - 1, 5);
  assert.ok(!/我是家長|請按住/.test(src), "the old door is gone");
});

test("another length counts for the rest that is going on", () => {
  const set = pt.settings({ restFor: 10 });
  const state = pt.startRest(pt.clean({}), set, 1000);
  const end = state.until;
  assert.equal(pt.relength(state, 5, 1000 + 60000).until, end - 5 * 60000);
  assert.equal(state.len, 5);
  assert.equal(pt.relength(state, 20, 1000 + 60000).until, end + 10 * 60000);
  assert.equal(pt.relength(state, 5, 1000 + 8 * 60000).until, 1000 + 8 * 60000, "already long enough: over");
  assert.equal(pt.relength(pt.clean({ len: 10 }), 5, 5000).until, 0, "no rest: nothing to change");
});

// ---------- a family's devices (TY, 2027-01-02: 「早上玩了2次 剛剛換iPad，時間又重新算」) ----------

const empty = { dev: "pad", e: "0", secs: {}, known: {}, spans: {}, rest: null };
const told = (dev, state, plain = 0) => {
  const mine = pt.share(state, null, DAY, plain);
  return Object.assign({}, empty, { secs: { [DAY]: { [dev]: mine.sec } }, spans: { [dev]: mine.spans }, rest: mine.at ? { t: mine.at, v: mine.rest } : null });
};

test("the run goes on on another device, unless there was a break as long as a rest", () => {
  const set = pt.settings({ restEvery: 20 });
  const phone = pt.clean(null);
  const at = play(phone, set, 900, T0);
  const far = told("phone", phone);
  const pad = pt.settle(pt.clean(null), set, at + MIN, far);
  assert.equal(pt.left(pad, set, 900, 0).rest, 300);
  assert.equal(pt.totalOf(pad, far, DAY, 0), 900, "minutes that are not in rewards yet");
  assert.equal(pt.totalOf(pad, Object.assign({}, far, { known: { [DAY]: { phone: 600 } } }), DAY, 600), 900, "the part that is there already counts once");
  pt.settle(pad, set, at + 10 * MIN, far);
  assert.equal(pt.left(pad, set, 900, 0).rest, 1200);
  // Back on the phone after 10 minutes on the iPad: the child did not rest.
  let now = at + MIN;
  const pad2 = pt.clean(null);
  now = play(pad2, set, 240, now);
  now += 8 * MIN;
  pt.settle(phone, set, now, Object.assign(told("pad", pad2), { dev: "phone" }));
  assert.equal(phone.run + phone.far, 1140);
});

test("a time on two devices at once counts once", () => {
  const set = pt.settings({ restEvery: 20 });
  const [a, b] = [pt.clean(null), pt.clean(null)];
  const at = play(a, set, 600, T0);
  play(b, set, 600, T0);
  const far = Object.assign(told("phone", b), { dev: "pad" });
  pt.settle(a, set, at, far);
  assert.equal(a.run + a.far, 600);
  assert.equal(pt.totalOf(a, far, DAY, 0), 600);
});

test("a rest, its end and the day's end hold on all devices, and the last word wins", () => {
  const set = pt.settings({ restEvery: 20 });
  const phone = pt.clean(null);
  const at = play(phone, set, 1200, T0);
  pt.startRest(phone, set, at);
  const began = told("phone", phone);
  const pad = pt.adopt(pt.clean(null), began, at + MIN);
  assert.equal(pt.stopped(pad, set, DAY, 0, at + MIN), "rest");
  assert.equal(pt.restLeft(pad, at + MIN).minutes, 9);
  pt.endRest(pad, at + 2 * MIN);
  pt.adopt(pad, began, at + 2 * MIN);
  assert.equal(pt.stopped(pad, set, DAY, 0, at + 2 * MIN), "", "it does not come back");
  pt.adopt(phone, told("pad", pad), at + 2 * MIN);
  assert.equal(pt.stopped(phone, set, DAY, 0, at + 2 * MIN), "");
  // The end counts as later also when this clock is behind the one that began the rest.
  const slow = pt.endRest(pt.adopt(pt.clean(null), began, at - 30 * MIN), at - 30 * MIN);
  assert.ok(slow.at > began.rest.t);
  pt.endDay(phone, set, DAY, 0, at + 3 * MIN);
  assert.equal(pt.stopped(pt.adopt(pad, told("phone", phone), at + 3 * MIN), set, DAY, 0, at + 3 * MIN), "bye");
  assert.equal(pt.stopped(pad, set, DAY, 10, at + 3 * MIN), "", "but not after a parent gave more time");
});

test("play before a rest that began elsewhere is behind it, play after it counts", () => {
  const set = pt.settings({ restEvery: 20 });
  const phone = pt.startRest(pt.clean(null), set, T0 + 5 * MIN);
  const pad = pt.clean(null);
  play(pad, set, 600, T0);
  pt.adopt(pad, told("phone", phone), T0 + 10 * MIN);
  assert.equal(pad.run, 300);
});

test("a record that was cleared starts at nothing on every device", () => {
  const state = Object.assign(pt.clean(null), { e: "0", run: 900, sec: 50, at: 5 });
  assert.equal(pt.adopt(state, Object.assign({}, empty, { e: "99phone" }), T0).run, 0);
  assert.equal(state.sec, 0);
});

test("the list of spans stays short", () => {
  const state = pt.clean(null);
  for (let i = 0; i < 300; i += 1) pt.count(state, 2, DAY, T0 + i * 20000 + (i % 7) * 1000);
  assert.ok(state.spans.length <= 40);
  assert.equal(state.spans[0][0], T0 / 1000 - 2);
  assert.equal(state.sec, 600);
});

test("the shared document: nothing twice, old days go, an older version keeps what it does not know", () => {
  const mine = (sec, extra) => Object.assign({ day: DAY, sec, spans: [[T0 / 1000, T0 / 1000 + sec]], at: 0, rest: {} }, extra);
  const a = syncApi.putPlay(null, mine(600, { at: T0, rest: { until: T0 + 1, len: 10, cut: T0, bye: "" } }), "aaa", T0);
  const b = syncApi.putPlay(null, mine(300), "bbb", T0);
  const both = syncApi.merge("play", a, b, T0);
  assert.equal(syncApi.canon(both), syncApi.canon(syncApi.merge("play", syncApi.merge("play", b, a, T0), a, T0)));
  const seen = syncApi.readPlay(both, { c: { [`playTime:${DAY}`]: { aaa: [500, 0] } } }, "bbb");
  assert.deepEqual(seen.secs, { [DAY]: { aaa: 600, bbb: 300 } });
  assert.deepEqual(seen.known, { [DAY]: { aaa: 500 } });
  assert.equal(seen.rest.t, T0);
  assert.equal(syncApi.putPlay(both, mine(200), "aaa", T0).c[`sec:${DAY}`].aaa[0], 600, "a count never goes down");
  const later = syncApi.merge("play", both, null, T0 + 5 * 86400000);
  assert.deepEqual([later.c, Object.keys(later.r)], [{}, ["rest"]]);
});
