const test = require("node:test");
const assert = require("node:assert/strict");
const {
  isTaiwanMandarinVoice,
  pickTaiwanVoice,
  recognitionAttempts,
} = require("../js/speech.js");

function voice(name, lang, extra) {
  return Object.assign({ name, lang, localService: false, default: false }, extra || {});
}

test("picks Meijia over other Taiwan voices and never a mainland voice", () => {
  const meijia = voice("Mei-Jia", "zh-TW");
  const google = voice("Google 國語（台灣）", "zh-TW");
  const ting = voice("Ting-Ting", "zh-CN");
  const sinji = voice("Sinji", "zh-HK");
  assert.equal(pickTaiwanVoice([ting, sinji, google, meijia]), meijia);
});

test("does not fall back to zh-CN or Cantonese when no zh-TW voice exists", () => {
  assert.equal(pickTaiwanVoice([
    voice("Ting-Ting", "zh-CN"),
    voice("Xiaoxiao", "zh-Hans-CN"),
    voice("Sinji", "zh_HK"),
    voice("Chinese", "zh"),
  ]), null);
});

test("accepts Taiwan lang tags, including underscores and cmn-Hant-TW", () => {
  assert.equal(isTaiwanMandarinVoice(voice("美佳", "zh_TW")), true);
  assert.equal(isTaiwanMandarinVoice(voice("Mei-Jia (Premium)", "zh-Hant-TW")), true);
  assert.equal(isTaiwanMandarinVoice(voice("Hanhan", "cmn-Hant-TW")), true);
  assert.equal(isTaiwanMandarinVoice(voice("Ting-Ting", "zh-CN")), false);
  assert.equal(isTaiwanMandarinVoice(voice("Chinese", "zh")), false);
  assert.equal(pickTaiwanVoice([
    voice("Microsoft Hanhan Online", "zh-TW", { localService: true }),
    voice("Meijia", "zh-TW"),
  ]).name, "Meijia");
});

test("recognition stays on zh-TW", () => {
  assert.deepEqual(
    recognitionAttempts(true).map((item) => item.lang),
    ["zh-TW", "zh-TW"],
  );
  assert.deepEqual(
    recognitionAttempts(false).map((item) => `${item.lang}:${item.local}`),
    ["zh-TW:false"],
  );
});
