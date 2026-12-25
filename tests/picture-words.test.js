// 說話練習 with the 認識注音 picture words (TY, 2026-12-22: 說話練習也可以用注音的圖片 增加說話練習的詞彙).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const data = require("../js/data.js");
const zhuyin = require("../js/zhuyin.js");
const slow = require("../js/slow.js");
const { makePractice, nextRound } = require("../js/daily.js");

const ROOT = path.join(__dirname, "..");
const pictureWords = data.words.filter((word) => word.picture);
const naming = data.expression.filter((item) => item.picture);

test("picture words come from 認識注音, drawn, spelled as there, and not twice", () => {
  assert.ok(pictureWords.length > 1000, String(pictureWords.length));
  assert.ok(naming.length > 1000, String(naming.length));
  const texts = data.words.map((word) => word.text);
  assert.equal(new Set(texts).size, texts.length, "one entry per word");
  pictureWords.concat(naming).forEach((item) => {
    const file = path.join(ROOT, "img", `${item.pic}.webp`);
    assert.ok(fs.existsSync(file), `${item.id} needs ${item.pic}.webp`);
    const entry = zhuyin.WORDS_BY_KEY[item.pic.replace("zhuyin/", "")];
    const text = item.text || item.keyword;
    assert.equal(entry.word, text);
    const spelled = item.syllables.map((s) => (s.t === 5 ? `${s.i}${s.f}˙` : `${s.i}${s.f}${["", "", "ˊ", "ˇ", "ˋ"][s.t]}`));
    const want = entry.spell.split(" ").map((part) => (part.startsWith("˙") ? `${part.slice(1)}˙` : part));
    assert.deepEqual(spelled, want, text);
  });
  // Words the hand-made bank already has keep their bank entry (and its emoji).
  assert.ok(!data.wordsById["pw-tiger"]);
  assert.equal(data.words.find((word) => word.text === "老虎").id, "tiger");
});

test("colour swatches, number cards, 喔喔, 兒子 and the family portrait stay in 認識注音; people and actions are not named", () => {
  ["color-red", "two", "seven", "rooster", "son", "family-mom", "family-grandma"].forEach((key) => {
    assert.ok(!data.wordsById[`pw-${key}`], key);
    assert.ok(!data.expressionById[`pn-${key}`], key);
  });
  ["dad", "granny", "hiking", "sleeping", "shadow"].forEach((key) => {
    assert.ok(!data.expressionById[`pn-${key}`], key);
  });
  assert.ok(data.wordsById["pw-hiking"], "爬山 is still a word to say after 波波");
  const zebra = data.expressionById["pn-zebra"];
  assert.equal(zebra.speak, "這是什麼？");
  assert.equal(zebra.model, "斑馬");
});

test("a round has one picture word in each 跟波波說 task, after a bank word, and one picture to name", () => {
  [1, 2, 3].forEach((level) => {
    for (let day = 1; day <= 14; day += 1) {
      const date = `2027-01-${String(day).padStart(2, "0")}`;
      const plan = makePractice(date, data, { profileId: `kid${level}`, level });
      const say = plan.tasks.filter((task) => task.kind === "articulation");
      say.forEach((task) => {
        assert.equal(task.itemIds.length, 2);
        assert.ok(!data.wordsById[task.itemIds[0]].picture, task.itemIds[0]);
        assert.ok(data.wordsById[task.itemIds[1]].picture, task.itemIds[1]);
      });
      const tell = plan.tasks.find((task) => task.id === "tell");
      assert.equal(tell.itemIds.length, 2);
      assert.ok(!data.expressionById[tell.itemIds[0]].picture);
      assert.ok(data.expressionById[tell.itemIds[1]].picture);
      const said = say.flatMap((task) => task.itemIds).map((id) => data.wordsById[id].text);
      assert.ok(!said.includes(data.expressionById[tell.itemIds[1]].keyword), "the picture to name is not a word said today");
      const extra = nextRound(plan, data, { profileId: `kid${level}`, level });
      const again = extra.tasks.flatMap((task) => task.itemIds);
      plan.tasks.filter((task) => task.kind !== "game").flatMap((task) => task.itemIds)
        .forEach((id) => assert.ok(!again.includes(id), id));
    }
  });
});

test("a parent-picked level picks picture words at that level, and none at 困難 (whole sentences)", () => {
  const ids = (speakLevel) => {
    const plan = makePractice("2027-02-03", data, { profileId: "p", level: 1, speakLevel });
    return plan.tasks.filter((task) => task.kind === "articulation" || task.id === "tell").flatMap((task) => task.itemIds);
  };
  const pics = (speakLevel) => ids(speakLevel).map((id) => data.wordsById[id] || data.expressionById[id]).filter((item) => item.picture);
  assert.equal(pics(1).length, 3);
  pics(1).forEach((item) => assert.equal(item.difficulty, 1, item.id));
  assert.equal(pics(2).length, 3);
  pics(2).forEach((item) => assert.equal(item.difficulty, 2, item.id));
  assert.equal(pics(3).length, 0);
});

test("focus sounds pick picture words with those sounds", () => {
  const plan = makePractice("2027-03-04", data, { profileId: "f", level: 1, focus: ["zh"] });
  const pics = plan.tasks.filter((task) => task.kind === "articulation").flatMap((task) => task.itemIds)
    .map((id) => data.wordsById[id]).filter((word) => word.picture);
  assert.equal(pics.length, 2);
  pics.forEach((word) => assert.equal(word.focus, "zh", word.text));
});

test("every picture word and picture to name is recorded", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "audio", "manifest.json"), "utf8")).byText;
  const need = new Set(["這是什麼？", "我說一次，你跟著說："]);
  pictureWords.forEach((word) => {
    need.add(word.text);
    need.add(`跟我說：${word.text}`);
    slow.parts(word).forEach((part) => need.add(part));
  });
  naming.forEach((item) => need.add(item.model));
  const missing = Array.from(need).filter((text) => !manifest[text] || !fs.existsSync(path.join(ROOT, manifest[text])));
  assert.deepEqual(missing.slice(0, 10), [], `${missing.length} lines have no recording`);
});
