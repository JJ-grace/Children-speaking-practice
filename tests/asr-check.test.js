const test = require("node:test");
const assert = require("node:assert/strict");

const data = require("../js/data.js");
const judge = require("../js/judge.js");
require("../js/patterns.js");
const check = require("../js/asr-check.js");
const { parentTab } = require("../js/flow.js");

const cues = globalThis.BOBO.patterns.cues;
judge.absorbWords(data.words);

test("twenty test words, one per practised sound pair first, each with a way to say it wrong", () => {
  const words = check.pickWords(data.words, 20, cues);
  assert.equal(words.length, 20);
  assert.equal(new Set(words.map((w) => w.id)).size, 20);
  const patterns = new Set(words.map((w) => w.pattern));
  ["zh-z", "ch-c", "sh-s", "r-l", "z-d", "c-s", "s-d", "j-z", "q-j", "x-j", "g-d", "k-t", "f-b", "h-k", "n-l", "l-n", "eng-en"]
    .forEach((p) => assert.ok(patterns.has(p), p));
  words.forEach((w) => assert.ok(check.errorHint(w, cues), w.text));
});

test("the wrong-on-purpose hint swaps only the practised sound", () => {
  const zhangyu = data.words.find((w) => w.text === "章魚");
  assert.equal(check.errorHint(zhangyu, cues), "ㄗㄤ ㄩ");
  const mifeng = data.words.find((w) => w.text === "蜜蜂");
  assert.equal(check.errorHint(mifeng, cues), "ㄇㄧ ㄈㄣ");
});

test("the app's judge on a few of those words (what a test row records)", () => {
  const word = data.words.find((w) => w.text === "章魚");
  assert.equal(judge.judgeWord(word, "章魚", { lexicon: data.lexicon }).level, "got-it");
  assert.notEqual(judge.judgeWord(word, "髒魚", { lexicon: data.lexicon }).level, "got-it");
});

test("false accept and false reject are counted from the grown-up's marks; silence is left out", () => {
  const rows = [];
  for (let i = 0; i < 10; i += 1) rows.push({ truth: "right", app: i < 8 ? "got-it" : "close" });
  for (let i = 0; i < 10; i += 1) rows.push({ truth: "wrong", app: i < 6 ? "got-it" : "try" });
  rows.push({ truth: "wrong", app: "none" });
  const s = check.summarize(rows);
  assert.deepEqual(
    [s.right, s.rightAccepted, s.rightRejected, s.wrong, s.wrongAccepted, s.wrongRejected, s.skipped],
    [10, 8, 2, 10, 6, 4, 1],
  );
  assert.equal(s.falseAccept, 0.6);
  assert.equal(s.falseReject, 0.2);
  assert.equal(s.verdict.id, "untrusted");
});

test("verdicts: too few tries, usable, strict, partly", () => {
  const make = (rightOk, rightN, wrongOk, wrongN) => {
    const rows = [];
    for (let i = 0; i < rightN; i += 1) rows.push({ truth: "right", app: i < rightOk ? "got-it" : "try" });
    for (let i = 0; i < wrongN; i += 1) rows.push({ truth: "wrong", app: i < wrongOk ? "got-it" : "try" });
    return check.summarize(rows).verdict.id;
  };
  assert.equal(make(5, 5, 0, 12), "need-more");
  assert.equal(make(9, 10, 2, 10), "usable");
  assert.equal(make(5, 10, 1, 10), "strict");
  assert.equal(make(10, 10, 3, 10), "partly");
});

test("the copied text starts with the counts, then one line per try", () => {
  const rows = [{ text: "章魚", truth: "wrong", heard: "章魚", app: "got-it" }];
  const text = check.exportText(rows);
  assert.match(text, /說錯的 1 次：算對 1/);
  assert.match(text, /章魚｜說錯｜章魚｜算對/);
});

test("the parent corner has a 辨識測試 tab, stored apart from practice history", () => {
  assert.equal(parentTab("check"), "check");
  const store = require("../js/store.js");
  const bag = {};
  const box = store.createStore({
    getItem: (k) => (k in bag ? bag[k] : null),
    setItem: (k, v) => { bag[k] = String(v); },
    removeItem: (k) => { delete bag[k]; },
  });
  box.ensureProfiles();
  const kid = box.addProfile("小安");
  box.setActive(kid.id);
  box.saveCheck([{ truth: "right", app: "got-it" }]);
  assert.equal(box.loadCheck().length, 1);
  assert.equal(box.loadHistory().length, 0);
  box.saveMeta({ parentTab: "check" });
  assert.equal(box.loadMeta().parentTab, "check");
});
