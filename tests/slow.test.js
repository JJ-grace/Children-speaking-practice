const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const data = require("../js/data.js");
const slow = require("../js/slow.js");
const repo = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
// What the recording of each character says when it stands alone: reading -> characters. Measured
// 2026-12-25 by pitch and by comparing it with other characters of that reading.
const solo = require("./solo-readings.json");
// No character of the voice says ㄧㄞˊ (崖 睚 are ㄧㄚˊ, 捱 is ㄞˊ), so 山崖 keeps ㄧㄚˊ.
const CANNOT = { 崖: "ㄧㄞˊ" };
const TONES = { "ˊ": 2, "ˇ": 3, "ˋ": 4 };
const toneOf = (zhuyin) => (zhuyin[0] === "˙" ? 5 : TONES[zhuyin[zhuyin.length - 1]] || 1);
const baseOf = (zhuyin) => zhuyin.replace(/[˙ˊˇˋ]/g, "");
const wordOf = (text) => data.words.find((word) => word.text === text);

test("慢慢說 plays every character with the reading on the screen", () => {
  const wrong = new Set();
  let checked = 0;
  data.words.forEach((word) => {
    const chars = Array.from(word.text).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
    const parts = slow.parts(word);
    assert.equal(parts.length, word.syllables.length, word.text);
    parts.forEach((part, at) => {
      const zhuyin = slow.zhuyinOf(word.syllables[at]);
      assert.equal(word.syllables[at].ch, chars[at], word.text);
      checked += 1;
      if (CANNOT[part] === zhuyin) return;
      if (slow.MADE[part] ? part !== zhuyin : !(solo[zhuyin] || "").includes(part)) wrong.add(`${word.text}: ${chars[at]} ${zhuyin}, plays ${part}`);
    });
  });
  assert.ok(checked > 5000);
  assert.deepEqual([...wrong], [], "record the character alone and compare it with one of the same reading in tests/solo-readings.json: the same sound goes into that file, another sound needs a stand-in in js/slow.js");
});

test("a made reading comes from a character with the same sound, and has the tone it shows", () => {
  Object.entries(slow.MADE).forEach(([zhuyin, made]) => {
    const [from, tone] = Array.from(made);
    assert.equal(Number(tone), toneOf(zhuyin), zhuyin);
    assert.ok(Object.keys(solo).some((reading) => baseOf(reading) === baseOf(zhuyin) && solo[reading].includes(from)), zhuyin);
  });
});

test("every part of 慢慢說 has its own recording, made from what the table says", () => {
  const { list } = require("../scripts/inventory.js");
  const spoken = new Map(list.map((row) => [row.text, row.spoken]));
  const files = new Map();
  data.words.forEach((word) => slow.lines(word).forEach((part) => {
    assert.ok(manifest.byText[part], part);
    assert.ok(fs.statSync(path.join(repo, manifest.byText[part])).size > 400, part);
    if (part !== word.text) files.set(part, manifest.byText[part]);
  }));
  assert.equal(new Set(files.values()).size, files.size, "no two readings share a file");
  Object.keys(slow.MADE).forEach((zhuyin) => assert.equal(spoken.get(zhuyin), `{=${slow.MADE[zhuyin]}}`, zhuyin));
});

test("the ones TY was told about, light tones and 多音字", () => {
  const said = (text) => slow.parts(wordOf(text)).join(" ");
  assert.equal(said("掃地"), "掃 弟");
  assert.equal(said("掃把"), "ㄙㄠˋ 把");
  assert.equal(said("媽媽"), "媽 ˙ㄇㄚ");
  assert.equal(said("石頭"), "石 ˙ㄊㄡ");
  assert.equal(said("頭髮"), "頭 法");
  assert.equal(said("彈珠"), "彈 珠");
  const guitar = data.words.find((word) => word.text.includes("彈吉他，教我"));
  assert.ok(slow.parts(guitar).includes("談") && slow.parts(guitar).includes("交"));
  assert.ok(!slow.parts(guitar).includes("，"), "commas are not said");
  assert.equal(slow.lines(guitar).at(-1), guitar.text, "the whole sentence comes last");
});

test("the 慢慢說 button uses it, and the page loads it before the app", () => {
  const app = fs.readFileSync(path.join(repo, "js/app.js"), "utf8");
  assert.match(app, /act === "slow"[\s\S]{0,260}slowApi\.lines\(item\)/);
  const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
  assert.ok(html.indexOf("js/slow.js") > 0 && html.indexOf("js/slow.js") < html.indexOf("js/app.js"));
});
