const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const { planUtterance, pickTaiwanVoice } = require("../js/speech.js");

function table() {
  const map = {};
  const add = (text) => {
    if (text) map[text] = "audio/clips/x.mp3";
  };
  data.words.forEach((word) => {
    add(word.text);
    add(`跟我說：${word.text}`);
    Array.from(word.text).forEach(add);
  });
  [
    "好接近！",
    "聽一次：",
    "。",
    "你說的好像是",
    "。我們再聽一次：",
    "你有說，好勇敢！我們再聽一次：",
  ].forEach(add);
  const cues = (globalThis.BOBO.patterns && globalThis.BOBO.patterns.cues) || {};
  Object.values(cues).forEach((cue) => add(cue.child));
  return map;
}

test("dynamic feedback splits into bundled clips and never needs a mainland voice", () => {
  const map = table();
  const child = "好接近！剛剛聽起來像「ㄗ」，舌頭再捲起來試試「ㄓ」。聽一次：豬。";
  const plan = planUtterance(child, map);
  assert.deepEqual(plan.missing, []);
  assert.ok(plan.clips.every((clip) => clip.src));
  const named = planUtterance("你說的好像是貓。我們再聽一次：狗。", map);
  assert.deepEqual(named.missing, []);
  assert.equal(pickTaiwanVoice([{ name: "Xiaoxiao", lang: "zh-CN" }]), null);
});
