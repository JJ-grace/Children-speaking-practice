const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const { scoreTell, scoreOrder, shuffle } = require("../js/narrative.js");

test("a picture story notices who, where, what, and a missing panel", () => {
  const story = data.pictureStories.find((item) => item.id === "pic-market");
  assert.ok(story);
  assert.ok(story.panels.length >= 3 && story.panels.length <= 4);
  const full = scoreTell(story, "晚上小兔和媽媽去夜市，有好多燈，然後媽媽買水餃，最後回家說謝謝。");
  assert.equal(full.level, "got-it");
  assert.equal(full.missingIndex, -1);
  assert.ok(full.included.includes("誰"));
  assert.ok(full.included.includes("連接詞"));
  const partial = scoreTell(story, "小兔去夜市。");
  assert.equal(partial.level, "try");
  assert.ok(partial.missingIndex >= 0);
  assert.match(partial.prompt, /誰|哪裡|什麼|後來|為什麼/);
  assert.match(partial.praise, /好棒|願意說/);
});

test("ordering panels accepts only the original sequence", () => {
  const story = data.pictureStories[0];
  const indexes = story.panels.map((_, index) => index);
  assert.equal(scoreOrder(indexes).correct, true);
  const mixed = indexes.slice().reverse();
  const wrong = scoreOrder(mixed);
  assert.equal(wrong.correct, false);
  assert.equal(wrong.firstWrong, 0);
  const shuffled = shuffle(indexes, () => 0.9);
  assert.equal(shuffled.length, indexes.length);
  assert.equal(new Set(shuffled).size, indexes.length);
});
