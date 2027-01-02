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

// TY 2026-12-25: 「英文和中文中間的停頓有點長」.
test("學英文: Chinese and English inside one sentence run on; a comma or a new sentence keeps its pause", () => {
  const manifest = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "..", "audio", "manifest.json"), "utf8")).byText;
  const english = require("../js/english.js");
  // Between clip i and the next: "on" (one sentence) or "pause".
  const joins = (lines) => {
    const { clips, missing } = planUtterance(lines, manifest);
    assert.deepEqual(missing, []);
    return clips.slice(1).map((clip, i) => {
      const tail = speech.joinAt(clips, i);
      const head = speech.joinAt(clips, i + 1);
      assert.ok(tail.tail && head.head);
      assert.equal(Boolean(tail.runTail), Boolean(head.runHead), `${clips[i].text} | ${clip.text}`);
      return tail.runTail ? "on" : "pause";
    });
  };
  ["apple", "A", "3"].forEach((sym) => {
    assert.deepEqual(joins(english.stepPrompt({ type: "meet", sym })), ["on", "pause", "on"], "蘋果是 apple，跟我說 apple");
    assert.deepEqual(joins(english.stepPrompt({ type: "find", sym })), ["on"], "apple 在哪裡？");
    assert.deepEqual(joins(english.pick({ sym }, "banana", 0, 1).lines), ["on", "pause", "on"], "香蕉是 banana。apple 在哪裡？");
    assert.deepEqual(joins(english.pick({ sym }, "banana", 1, 1).lines), sym === "A" ? ["on"] : ["on", "pause", "on"], "apple 在這裡。蘋果是 apple");
    assert.deepEqual(joins(english.pick({ sym }, sym, 0, 1).lines), ["pause"], "你答對了！apple");
  });
  assert.deepEqual(joins(english.stepPrompt({ type: "case", sym: "G" })), ["on", "pause"], "這是大寫的 G，小寫的在哪裡？");
  // Chinese beside Chinese is as it was.
  assert.deepEqual(joins(["這是", "在哪裡？"]), ["pause"]);
  const rate = 1000;
  const wave = new Float32Array(2000);
  for (let i = 220; i < 1000; i += 1) wave[i] = 0.2;
  const buffer = { duration: 2, sampleRate: rate, getChannelData: () => wave };
  const one = speech.clipSpan(buffer, { head: false, tail: true, runTail: true });
  const two = speech.clipSpan(buffer, { head: true, tail: false, runHead: true });
  const gap = one.from + one.length - 0.999 + (0.22 - two.from);
  assert.ok(gap > 0.06 && gap < 0.12, `${gap} s between the two`);
});

// TY, 2026-12-26: 「題目說完有馬上跳到錄音頁面嗎 小朋友常常提早講沒錄到」. The quiet second at the end of
// the last clip is not played when the microphone comes next.
test("a question answered aloud ends right after its last word", () => {
  const clips = [{ text: "跟我說：", src: "audio/clips/a.mp3" }, { text: "蘋果", src: "audio/clips/b.mp3" }];
  assert.equal(speech.joinAt(clips, 1, { listen: true }).listen, true);
  assert.equal(speech.joinAt(clips, 0, { listen: true }).listen, undefined, "only the last clip");
  assert.equal(speech.joinAt(clips, 1, {}).tail, false, "any other line keeps its end");
  assert.ok(!speech.joinAt([{ text: "tw:x", src: "audio/taigi/x.mp3" }], 0, { listen: true }).tail, "台語 is played whole");
  const wave = new Float32Array(2000).fill(0.2, 200, 1000);
  const span = speech.clipSpan({ duration: 2, sampleRate: 1000, getChannelData: () => wave }, { tail: true, listen: true });
  assert.ok(Math.abs(span.from + span.length - 1.1) < 0.01, "0.1 s after the last sound");
});
