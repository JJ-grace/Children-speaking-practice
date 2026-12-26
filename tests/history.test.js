const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const data = require("../js/data.js");
const daily = require("../js/daily.js");
const judge = require("../js/judge.js");
const flow = require("../js/flow.js");
const find = require("../js/find.js");
const history = require("../js/history.js");
const syncApi = require("../js/sync.js");
const { createStore } = require("../js/store.js");

const tools = { data, judge, flow, find };
const DAY = 86400000;
const NOW = Date.UTC(2027, 0, 20, 4, 0, 0); // 12:00 on 2027-01-20 in Taipei
const taipei = (ms) => new Date(ms + 8 * 3600000).toISOString().slice(0, 10);

function rows(count, everyMs, endMs, fields) {
  return Array.from({ length: count }, (_, i) => {
    const at = (endMs === undefined ? NOW : endMs) - i * everyMs;
    const word = data.words[(i * 37) % data.words.length];
    return Object.assign({ id: `r${String(9999 - i)}`, at: new Date(at).toISOString(), date: taipei(at), itemId: word.id, area: "articulation", level: i % 5 ? "got-it" : "try", difficulty: word.difficulty || 1 }, fields && fields(i));
  });
}

test("7 days stay, today included, and a day goes when midnight in Taipei passes", () => {
  const list = rows(200, DAY / 20, NOW, () => ({ difficulty: 3 })); // twenty a day for 10 days
  const dates = new Set(history.keep(list, NOW).map((row) => row.date));
  assert.deepEqual([...dates].sort(), ["14", "15", "16", "17", "18", "19", "20"].map((d) => `2027-01-${d}`));
  const lateNight = Date.UTC(2027, 0, 20, 15, 59, 59);
  assert.ok(history.keep(list, lateNight).some((row) => row.date === "2027-01-14"));
  assert.ok(!history.keep(list, lateNight + 1000).some((row) => row.date === "2027-01-14"));
});

test("a child who has not played for weeks keeps the last 60", () => {
  const list = rows(200, DAY / 8, NOW - 40 * DAY);
  const left = history.keep(list, NOW);
  assert.ok(left.length >= 60 && left.length <= 60 + 16, String(left.length));
  assert.deepEqual(left.slice(0, 60), list.slice(0, 60));
  assert.deepEqual(history.keep(rows(30, DAY, NOW - 90 * DAY), NOW).length, 30, "fewer than 60: all of them");
});

test("a lot in one week is still at most 200, and a phone with a wrong clock leaves 60", () => {
  assert.equal(history.keep(rows(260, 60000), NOW).length, 200);
  assert.ok(history.keep(rows(200, 60000), NOW + 4000 * DAY).length >= 60);
  assert.equal(history.keep(rows(260, 60000)).length, 200, "no time given: only the 200 counts");
});

test("自動 difficulty and the items asked lately work out the same as with every record", () => {
  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let round = 0; round < 300; round += 1) {
    const few = rnd() < 0.3 ? 12 : data.words.length; // some children meet the same few words
    const good = rnd();
    const hard = rnd();
    const list = rows(20 + Math.floor(rnd() * 180), DAY / (1 + Math.floor(rnd() * 30)), NOW - Math.floor(rnd() * 30) * DAY, () => {
      const pool = rnd() < hard ? data.words.filter((word) => word.difficulty === 3) : data.words;
      const word = pool[Math.floor(rnd() * Math.min(few, pool.length))];
      return { itemId: word.id, difficulty: word.difficulty || 1, level: rnd() < good ? "got-it" : "try", skipped: rnd() < 0.1 };
    });
    const left = history.keep(list, NOW).map((row) => history.shorten(row, tools)).map((row) => JSON.parse(JSON.stringify(row)));
    assert.equal(daily.practiceLevel(left, data), daily.practiceLevel(list, data));
    assert.deepEqual(daily.recentIds(left), daily.recentIds(list));
  }
});

test("a short record shows the same sentences on the parent's page, and is much smaller", () => {
  const saved = [];
  const add = (row, said) => saved.push(Object.assign({ at: "2027-01-20T04:00:00.000Z", date: "2027-01-20", mode: "daily", taskId: "say1", prompt: "跟我說", parentMark: null, recognitionPath: "vendor-service", attempts: 0, skipped: false, focus: "", difficulty: 1, round: 0, childFeedback: said.child, parentHint: said.parentHint }, row));
  data.words.forEach((word, i) => {
    [word.text, data.words[(i * 7 + 3) % data.words.length].text, "", word.text.slice(0, 1)].forEach((spoken) => {
      const result = judge.judgeWord(word, spoken, { lexicon: data.lexicon });
      add({ area: "articulation", itemId: word.id, target: word.text, recognized: result.heard, level: result.level }, result);
    });
  });
  data.expression.forEach((item) => [item.keyword, "不知道", ""].forEach((spoken) => {
    const result = judge.judgeExpression(item, spoken);
    add({ area: "expression", itemId: item.id, target: item.keyword, recognized: result.heard, level: result.level }, result);
  }));
  data.comprehension.forEach((item) => [item.answer, "恐龍", ""].forEach((spoken) => [0, 1, 2].forEach((attempts) => {
    const result = find.judge(item, spoken, attempts);
    add({ area: "comprehension", itemId: item.id, target: item.answer, recognized: result.heard, level: result.level, attempts, recognitionPath: "vendor-service" }, result);
  })));
  // Answered by tapping, before 2026-12-26: the pictures were the answer. A question that is gone too.
  add({ area: "comprehension", itemId: "find-eat", target: "蘋果", recognized: "蘋果", level: "got-it", recognitionPath: null }, { child: "你答對了，就是這個。", parentHint: "孩子找出了對的圖片。" });
  add({ area: "comprehension", itemId: "find-cat", target: "哪一個是貓？", recognized: "狗", level: "try", attempts: 1, recognitionPath: null }, { child: "再看一看。", parentHint: "點了別的圖，還可以再聽再找。" });
  add({ area: "comprehension", itemId: "find-cat", target: "哪一個是貓？", recognized: "貓", level: "try", attempts: 3, recognitionPath: null }, { child: flow.EFFORT, parentHint: "找了三次，一起看了圖片。願意找就很棒。" });
  add({ area: "articulation", itemId: data.words[0].id, target: data.words[0].text, recognized: "", level: null, skipped: true }, { child: "", parentHint: "這次沒有留下口語紀錄。" });
  const short = saved.map((row) => JSON.parse(JSON.stringify(history.shorten(row, tools))));
  short.forEach((row, i) => {
    assert.equal(row.childFeedback, undefined, saved[i].target);
    const page = history.whole(row, tools);
    ["childFeedback", "parentHint", "target", "recognized", "level"].forEach((key) => assert.equal(page[key], saved[i][key]));
  });
  assert.ok(JSON.stringify(short).length < JSON.stringify(saved).length * 0.6);
});

test("a sentence that cannot be worked out again is written down, and an earlier try leaves nothing behind", () => {
  const word = data.words[0];
  const base = { area: "articulation", itemId: word.id, target: word.text, attempts: 0, skipped: false, parentMark: null };
  const noNet = Object.assign({}, base, { level: "none", recognized: "", childFeedback: "現在沒有網路。", parentHint: "語音轉文字需要網路。" });
  assert.equal(history.shorten(noNet, tools).parentHint, "語音轉文字需要網路。");
  assert.deepEqual(history.whole(noNet, tools), noNet);
  const good = judge.judgeWord(word, word.text, { lexicon: data.lexicon });
  const second = history.shorten(Object.assign({}, base, { level: good.level, recognized: good.heard, childFeedback: good.child, parentHint: good.parentHint }), tools);
  const merged = JSON.parse(JSON.stringify(Object.assign({}, history.shorten(noNet, tools), second)));
  assert.equal(history.whole(merged, tools).parentHint, good.parentHint);
  const gone = { area: "articulation", itemId: "no-such-word", level: "try", recognized: "x", target: "x" };
  assert.deepEqual(history.whole(gone, tools), gone, "a word that is no longer in the bank");
});

test("the sentence of a skipped question is the one js/app.js says", () => {
  const app = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
  assert.ok(app.includes(`parentHint: "${history.sentences({ skipped: true }, tools).parentHint}"`));
});

test("the store lets old records go when a new one is saved", () => {
  const bag = {};
  const store = createStore({ getItem: (k) => (k in bag ? bag[k] : null), setItem: (k, v) => { bag[k] = String(v); }, removeItem: (k) => { delete bag[k]; } });
  store.ensureProfiles();
  store.setActive(store.addProfile("安安").id);
  const today = Date.now();
  store.writeRaw(store.slotKey("history"), rows(200, DAY / 8, today));
  store.addHistory({ at: new Date(today).toISOString(), date: taipei(today), itemId: "x", level: "got-it" });
  const left = store.loadHistory();
  assert.equal(left[0].itemId, "x");
  assert.ok(left.length < 80, String(left.length));
  assert.ok(left.slice(60).every((row) => row.date >= history.firstDate(today) || row.difficulty <= 2));
});

test("records an older app still has do not come back, and its new ones are kept", () => {
  const old = rows(200, DAY / 8);
  const asDoc = (list) => syncApi.absorb("history", syncApi.emptyDoc(), list, "phone", NOW);
  const mine = asDoc(old);
  // The older app holds all 200 and one that is new.
  const theirs = syncApi.emptyDoc();
  theirs.h.rec = {};
  old.concat({ id: "zz", at: new Date(NOW + 1000).toISOString(), date: "2027-01-20", itemId: "new", level: "got-it" }).forEach((row) => {
    const body = Object.assign({}, row);
    delete body.id;
    theirs.h.rec[row.id] = { v: body, t: NOW, d: "older" };
  });
  const both = syncApi.value("history", syncApi.merge("history", mine, theirs, NOW));
  const kept = syncApi.value("history", mine);
  assert.ok(kept.length < 80);
  assert.equal(both[0].itemId, "new");
  assert.equal(both.length, kept.length);
  // Same answer on every phone, whichever way round they are put together.
  assert.deepEqual(syncApi.value("history", syncApi.merge("history", theirs, mine, NOW)), both);
});
