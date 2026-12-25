const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const data = require("../js/data.js");

// Harder ㄘ and ㄙ words from a speech-therapy card list (2026-12).
const HARD = {
  c: ["磁鐵", "村子", "餐具", "彩色", "煙囪", "切菜", "水彩", "早餐", "炒菜", "買菜", "種菜",
    "板擦", "橡皮擦", "青蔥", "魚刺", "猜拳", "捉迷藏", "操場"],
  s: ["賽車", "送信", "比賽", "繩索", "吐司", "打掃", "垃圾桶",
    "司機", "寺廟", "灑水", "桑葚", "塑膠袋", "筍子", "竹筍", "咳嗽", "瓦斯", "瓦斯爐", "鳳梨酥"],
};
const INITIAL = { c: "ㄘ", s: "ㄙ" };

test("harder ㄘ and ㄙ words sit at the middle level with the sound where the position says", () => {
  Object.keys(HARD).forEach((focus) => {
    HARD[focus].forEach((text) => {
      const word = data.words.find((item) => item.text === text);
      assert.ok(word, text);
      assert.equal(word.focus, focus, text);
      assert.equal(word.difficulty, 2, text);
      assert.ok(word.emoji || word.pic, text);
      const at = word.syllables.map((syl) => syl.i).lastIndexOf(INITIAL[focus]);
      assert.ok(at >= 0, `${text} has ${INITIAL[focus]}`);
      if (word.position === "initial") assert.equal(word.syllables[0].i, INITIAL[focus], text);
      else assert.ok(at > 0, `${text} has ${INITIAL[focus]} after the first sound`);
      word.syllables.forEach((syl) => assert.ok(syl.f || syl.i, `${text} ${syl.ch} has a reading`));
    });
  });
});

test("吐司 and 種菜 keep their Taiwan readings", () => {
  const toast = data.words.find((item) => item.text === "吐司");
  assert.equal(toast.syllables[0].t, 3);
  const farm = data.words.find((item) => item.text === "種菜");
  assert.equal(farm.syllables[0].t, 4);
});

test("every drawn word picture is in img/words", () => {
  const drawn = data.words.filter((word) => word.pic && !word.picture && !word.pic.startsWith("zhuyin/"));
  assert.ok(drawn.length >= 18);
  drawn.forEach((word) => {
    assert.equal(word.emoji, "", word.text);
    const file = path.join(__dirname, "..", "img", "words", `${word.pic}.webp`);
    assert.ok(fs.existsSync(file), `${word.text} needs ${word.pic}.webp`);
    assert.ok(fs.statSync(file).size > 1000, word.text);
  });
});
