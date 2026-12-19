const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { list } = require("../scripts/inventory.js");
const speech = require("../js/speech.js");

const ROOT = path.join(__dirname, "..");
const BLANK = /[_＿]+/;
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "audio/manifest.json"), "utf8"));

// generate_audio.py names a line with a blank from "blank-pause:" + text. A clip named from
// the plain text was recorded before the fix, with the voice reading 「底線底線」.
function blankClip(text) {
  const digest = crypto.createHash("sha1").update(`blank-pause:${text}`, "utf8").digest("hex").slice(0, 12);
  return `audio/clips/${digest}.mp3`;
}

test("every fill-in line is recorded with a pause, not the blank read aloud", () => {
  const lines = list.map((row) => row.text).filter((text) => BLANK.test(text));
  assert.ok(lines.length >= 10, "the 把句子說完 lines are in the inventory");
  lines.forEach((text) => {
    assert.equal(manifest.byText[text], blankClip(text), text);
    const file = path.join(ROOT, manifest.byText[text]);
    assert.ok(fs.existsSync(file) && fs.statSync(file).size > 400, `${text} has a clip`);
  });
});

test("the phone voice never gets an underscore", () => {
  assert.equal(speech.sayable("把句子說完：晚安，____。"), "把句子說完：晚安。");
  assert.equal(speech.sayable("把句子說完：我們去____玩。"), "把句子說完：我們去，玩。");
  assert.equal(speech.sayable("把句子說完：下雨了，我要＿＿＿。"), "把句子說完：下雨了，我要。");
  assert.equal(speech.sayable("你好，我是波波。"), "你好，我是波波。");
  list.forEach((row) => assert.doesNotMatch(speech.sayable(row.text), /[_＿]/, row.text));
});

test("with no recording, an iPhone voice reads the line without the blank", async () => {
  const said = [];
  const meijia = { name: "Mei-Jia", lang: "zh-TW", localService: true, default: false };
  const engine = {
    speaking: false,
    pending: false,
    getVoices: () => [meijia],
    resume() {},
    cancel() {},
    speak(utter) {
      said.push(utter.text);
      setTimeout(() => utter.onend && utter.onend(), 0);
    },
    addEventListener() {},
  };
  const hadWindow = "window" in globalThis;
  const oldWindow = globalThis.window;
  const oldUtterance = globalThis.SpeechSynthesisUtterance;
  globalThis.window = { speechSynthesis: engine };
  globalThis.SpeechSynthesisUtterance = function Utterance(text) { this.text = text; };
  try {
    await speech.speak("把句子說完：晚安，____。");
  } finally {
    if (hadWindow) globalThis.window = oldWindow;
    else delete globalThis.window;
    globalThis.SpeechSynthesisUtterance = oldUtterance;
  }
  assert.deepEqual(said, ["把句子說完：晚安。"]);
});
