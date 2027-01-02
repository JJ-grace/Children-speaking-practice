// 選聲調 of 認識注音 (js/zy-tone.js, js/zy-tone-play.js): TY, 2027-01-02, 「獅子的獅 ㄕˉㄕˊㄕˇㄕˋ4個選項這種」.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const T = require("../js/zy-tone.js");
const house = require("../js/zy-house.js");
const zhuyin = require("../js/zhuyin.js");
const monster = require("../js/zy-monster.js");
const look = require("../js/zy-look.js");
const played = require("../js/played.js");
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const clips = JSON.parse(read("audio/manifest.json")).byText;
const has = (line) => assert.ok(clips[line] && fs.existsSync(path.join(root, clips[line])), line);

test("every word: a picture, one character that is asked, spelled as the app spells it, and nothing whose tone changes in the word", () => {
  assert.ok(T.ASKED.length >= 170);
  assert.equal(new Set(T.ASKED.map((row) => row.word)).size, T.ASKED.length);
  assert.equal(new Set(T.ASKED.map((row) => row.ch)).size, T.ASKED.length);
  T.ASKED.forEach((row) => {
    assert.ok(fs.existsSync(path.join(root, `img/zhuyin/${row.pic}.webp`)), row.word);
    const parts = row.spell.split(" ");
    assert.equal(row.spell, zhuyin.SPELL[row.word] || row.spell);
    assert.equal(parts.length, Array.from(row.word).length, row.word);
    assert.equal(parts[row.at], row.base + row.tone, row.word);
    assert.equal(Array.from(row.word).filter((ch) => ch === row.ch).length, 1, row.word);
    assert.match(row.base, /^[ㄅ-ㄩ]{1,3}$/);
    assert.doesNotMatch(row.word, /[一不]/);
    parts.forEach((part, i) => assert.ok(!(part.endsWith("ˇ") && (parts[i + 1] || "").endsWith("ˇ")), `${row.word}: two third tones`));
  });
  assert.equal(T.WORDS["獅子"].ch, "獅");
});

test("the four choices are four different real characters, none made by moving the pitch, in the order of the tones", () => {
  T.ASKED.forEach((row) => {
    assert.equal(new Set(T.FOUR[row.base]).size, 4, row.base);
    assert.ok(T.FOUR[row.base].every((ch) => ch !== "~"), row.base);
    assert.ok(!(house.TONE_CHARS[row.base] || "").includes("~"), `${row.base} is shared with 蓋房子`);
    const four = T.fourLines(row);
    assert.equal(new Set(four.map((line) => clips[line])).size, 4, row.base);
    assert.equal(four.indexOf(T.toneLine(row.base, row.tone)), T.TONES.indexOf(row.tone));
  });
  assert.deepEqual(T.fourLines(T.WORDS["獅子"]), ["ㄕˉ", "ㄕˊ", "ㄕˇ", "ㄕˋ"]);
  assert.notEqual(clips["ㄕˉ"], clips["ㄕ"], "the long ㄕ of 認識注音 would stand out by its length");
  assert.ok(Object.keys(T.FOUR).every((base) => T.ASKED.some((row) => row.base === base)));
});

test("every line is recorded; the question never says the symbols", () => {
  T.lines().forEach((line) => has(line.text));
  T.ASKED.forEach((row) => [1, 3].forEach((level) => {
    const { lines, lit } = T.askLines(row, level, true);
    lines.concat(T.rightLines(row), T.showLines(row)).forEach(has);
    assert.equal(lines.length, lit.length);
    assert.equal(lines[0], `${row.word}的${row.ch}，是哪一個聲音？`);
    assert.deepEqual(lit.filter((i) => i >= 0), level === 3 ? [] : [0, 1, 2, 3]);
    assert.doesNotMatch(lines[0], /[ㄅ-ㄩ]/);
  }));
});

test("the levels: 簡單 first characters of two symbols at most, 困難 ㄧㄨㄩ or the last character; every tone at every level", () => {
  assert.ok(T.wordsOf(1).every((row) => row.at === 0 && row.base.length <= 2));
  assert.ok(T.wordsOf(2).every((row) => row.base.length <= 2) && T.wordsOf(2).length > T.wordsOf(1).length);
  assert.ok(T.wordsOf(3).every((row) => row.at > 0 || row.base.length === 3));
  [1, 2, 3].forEach((level) => T.TONES.forEach((tone) => assert.ok(T.wordsOf(level).filter((row) => row.tone === tone).length >= 15, `${level} ${tone}`)));
});

test("a round of ten has one or two, never two in a row, a new one first, and the same word only after all the others waited", () => {
  [1, 2, 3].forEach((level) => {
    let book = {};
    const seen = [];
    for (let i = 1; i <= 30; i += 1) {
      const fresh = i === 1;
      const plain = zhuyin.randomSteps(zhuyin.pickRound(level), undefined, level, [], look.maker({}));
      const game = monster.into(plain, { type: "monster", sym: "ㄅ" }, false);
      const dice = i % 2 ? Math.random : () => 0; // 簡單 throws for it
      const steps = T.into(game, level, played.times(book, "tone"), dice, fresh);
      const tones = steps.filter((step) => step.type === "tone");
      assert.equal(steps.length, 10);
      if (level === 1 && !fresh && i % 2) assert.ok(tones.length <= 1);
      else assert.equal(tones.length, T.MANY[level]);
      if (level === 1) assert.ok(steps.some((step) => step.type === "twin") && (tones.length || steps.some((step) => ["find", "sym2pic"].includes(step.type))));
      if (!fresh) assert.ok(tones.every((step) => steps.indexOf(step) > steps.findIndex((one) => one.type !== "meet")));
      assert.equal(new Set(tones.map((step) => step.tone)).size, tones.length);
      assert.ok(steps.every((step, k) => k === 0 || step.type !== "tone" || steps[k - 1].type !== "tone"));
      assert.ok(steps.some((step) => step.type === "trace") && steps.slice(-2).every((step) => step.type === "say"));
      if (fresh) assert.equal(steps.findIndex((step) => step.type !== "meet"), steps.findIndex((step) => step.type === "tone"));
      tones.forEach((step) => { if (seen.length < T.wordsOf(level).length / 3) assert.ok(!seen.includes(step.word), step.word); seen.push(step.word); });
      book = played.note(book, "tone", tones.map((step) => step.word), i * 1000);
    }
    const house2 = zhuyin.houseRound(zhuyin.pickRound(level), undefined, level, []).before;
    assert.equal(T.beforeHouse(house2, level, {}, undefined, false).filter((step) => step.type === "tone").length, level === 1 ? 0 : 1);
    assert.equal(T.beforeHouse(house2, level, {}, undefined, true).filter((step) => step.type === "tone").length, 1);
  });
});

test("it is on the page, and remembered", () => {
  const html = read("index.html");
  const at = (name) => html.indexOf(`js/${name}.js`);
  assert.ok(at("zy-house") < at("zy-tone") && at("zy-tone") > 0 && at("zy-tone-play") > 0 && at("zy-tone-play") < at("app") && html.includes("css/tone.css"));
  assert.ok(played.LISTS.includes("tone"));
});
