const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const speech = require("../js/speech.js");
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
    "快要說對了！",
    "聽我說：",
    "。",
    "你說的好像是",
    "。我們再聽一次：",
    "你很勇敢喔，我們再聽一次：",
  ].forEach(add);
  const cues = (globalThis.BOBO.patterns && globalThis.BOBO.patterns.cues) || {};
  Object.values(cues).forEach((cue) => add(cue.child));
  return map;
}

test("dynamic feedback splits into bundled clips and never needs a mainland voice", () => {
  const map = table();
  const child = "快要說對了！剛剛聽起來像「ㄗ」，舌頭再捲起來試試「ㄓ」。聽我說：豬。";
  const plan = planUtterance(child, map);
  assert.deepEqual(plan.missing, []);
  assert.ok(plan.clips.every((clip) => clip.src));
  const named = planUtterance("你說的好像是貓。我們再聽一次：狗。", map);
  assert.deepEqual(named.missing, []);
  assert.equal(pickTaiwanVoice([{ name: "Xiaoxiao", lang: "zh-CN" }]), null);
});

test("between two clips of one line only a short pause is left; the ends and 台語 stay whole", () => {
  const rate = 1000;
  const wave = new Float32Array(2000);
  for (let i = 220; i < 1000; i += 1) wave[i] = 0.2;
  const buffer = { duration: 2, sampleRate: rate, getChannelData: () => wave };
  const near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} ~ ${b}`);
  const clips = [{ src: "audio/clips/a.mp3" }, { src: "audio/clips/b.mp3" }, { src: "audio/taigi/1.mp3" }, { src: "audio/clips/c.mp3" }];
  assert.deepEqual(speech.joinAt(clips, 0), { head: false, tail: true });
  assert.deepEqual(speech.joinAt(clips, 1), { head: true, tail: true });
  assert.deepEqual(speech.joinAt(clips, 2), { head: false, tail: false });
  assert.deepEqual(speech.joinAt(clips, 3), { head: false, tail: false });
  assert.deepEqual(speech.joinAt([clips[0]], 0), { head: false, tail: false });
  assert.deepEqual(speech.joinAt([clips[0]], 0, { more: true }), { head: false, tail: true }, "another line follows");
  assert.deepEqual(speech.joinAt([clips[0]], 0, { after: true, tight: true }), { head: true, tail: false, tight: true }, "one was just said, and this is counting");
  const first = speech.clipSpan(buffer, { head: false, tail: true });
  near(first.from, 0); near(first.length, 1.35);
  const middle = speech.clipSpan(buffer, { head: true, tail: true });
  near(middle.from, 0.17); near(middle.length, 1.18);
  assert.equal(speech.clipSpan(buffer, { head: false, tail: false }).length, 2);
  assert.equal(speech.clipSpan({ duration: 2, sampleRate: rate, getChannelData: () => new Float32Array(2000) }, { head: true, tail: true }).length, 2, "a silent file is played as it is");
});
