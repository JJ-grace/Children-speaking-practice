const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const { judgeWord } = require("../js/judge.js");
const { makePractice, focusFromHistory } = require("../js/daily.js");

const KEYS = ["zh", "ch", "sh", "r", "z", "c", "s", "j", "q", "x", "g", "k", "f", "h", "l", "n", "nasal", "tone"];

test("each later-developing focus has at least eight everyday words", () => {
  KEYS.forEach((focus) => {
    const words = data.words.filter((word) => word.focus === focus);
    assert.ok(words.length >= 8, `${focus} has ${words.length}`);
    words.forEach((word) => {
      assert.ok(word.syllables && word.syllables.length, word.id);
      assert.ok(word.emoji || word.pic, word.id);
    });
  });
});

test("a retroflex miss can name the expected Taiwan pattern kindly", () => {
  const pig = data.wordsById.pig;
  const result = judgeWord(pig, "租", { lexicon: data.lexicon });
  assert.equal(result.level, "close");
  assert.match(result.child, /ㄗ/);
  assert.match(result.child, /捲/);
  assert.match(result.child, /ㄓ/);
  assert.doesNotMatch(result.child, /障礙|異常|錯誤|失敗|診斷/);
  assert.match(result.parentHint, /ㄓ/);
});

test("a chosen focus draws the four spoken words from those sounds", () => {
  const plan = makePractice("2026-12-16", data, { focus: ["zh", "r"] });
  const ids = plan.tasks.filter((task) => task.kind === "articulation").flatMap((task) => task.itemIds);
  assert.equal(ids.length, 4);
  ids.forEach((id) => {
    assert.ok(["zh", "r"].includes(data.wordsById[id].focus), id);
  });
  const again = makePractice("2026-12-17", data, { focus: ["zh", "r"] });
  const next = again.tasks.filter((task) => task.kind === "articulation").flatMap((task) => task.itemIds);
  next.forEach((id) => assert.ok(["zh", "r"].includes(data.wordsById[id].focus), id));
  assert.notDeepEqual(ids, next);
});

test("history misses suggest the sounds to practice next", () => {
  const pig = data.words.find((word) => word.focus === "zh");
  const focus = focusFromHistory([
    { area: "articulation", level: "close", itemId: pig.id },
    { area: "articulation", level: "try", itemId: pig.id },
    { area: "articulation", level: "got-it", itemId: pig.id },
  ], data);
  assert.deepEqual(focus, ["zh"]);
});
