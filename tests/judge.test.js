const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const { judgeWord, judgeExpression, normalizeHeard } = require("../js/judge.js");

function word(id) {
  return data.wordsById[id];
}

test("normalizes punctuation, fillers, and simplified characters", () => {
  assert.equal(normalizeHeard("嗯，苹果。"), "蘋果");
  assert.equal(normalizeHeard("  貓！ "), "貓");
});

test("exact and homophone attempts count as got-it", () => {
  const exact = judgeWord(word("apple"), "蘋果", { lexicon: data.lexicon });
  assert.equal(exact.level, "got-it");
  const simplified = judgeWord(word("apple"), "苹果", { lexicon: data.lexicon });
  assert.equal(simplified.level, "got-it");
  const homophone = judgeWord(word("apple"), "平果", { lexicon: data.lexicon });
  assert.equal(homophone.level, "got-it");
  assert.match(homophone.parentHint, /同音/);
});

test("a tone difference is close and tells the child the target tone", () => {
  const result = judgeWord(word("candy"), "燙", { lexicon: data.lexicon });
  assert.equal(result.level, "close");
  assert.match(result.child, /往上揚/);
  assert.match(result.parentHint, /二聲/);
  assert.match(result.parentHint, /ㄊㄤˊ/);
});

test("a close initial pair gives a breath cue without calling it a diagnosis", () => {
  const result = judgeWord(word("dog"), "口", { lexicon: data.lexicon });
  assert.equal(result.level, "close");
  assert.match(result.child, /氣少一點點/);
  assert.match(result.parentHint, /ㄍ/);
  assert.match(result.parentHint, /ㄎ/);
  assert.doesNotMatch(result.child, /障礙|異常|錯誤|失敗/);
  assert.doesNotMatch(result.parentHint, /障礙|異常|遲緩|診斷/);
});

test("a different practice word is named gently", () => {
  const result = judgeWord(word("dog"), "貓", { lexicon: data.lexicon });
  assert.equal(result.level, "try");
  assert.match(result.child, /好像是貓/);
  assert.match(result.child, /狗/);
});

test("empty speech does not invent a score", () => {
  const result = judgeWord(word("cat"), "   ", { lexicon: data.lexicon });
  assert.equal(result.level, "none");
  assert.equal(result.score, 0);
});

test("Taiwan words keep Taiwan readings, including 垃圾", () => {
  const { wordZhuyin } = require("../js/judge.js");
  assert.equal(wordZhuyin(word("bike")), "ㄐㄧㄠˇ　ㄊㄚˋ　ㄔㄜ");
  assert.equal(wordZhuyin(word("pineapple")), "ㄈㄥˋ　ㄌㄧˊ");
  assert.equal(wordZhuyin(word("potato")), "ㄇㄚˇ　ㄌㄧㄥˊ　ㄕㄨˇ");
  assert.equal(wordZhuyin(word("taxi")), "ㄐㄧˋ　ㄔㄥˊ　ㄔㄜ");
  assert.equal(wordZhuyin(word("trash")), "ㄌㄜˋ　ㄙㄜˋ");
  assert.equal(normalizeHeard("脚踏车"), "腳踏車");
  assert.equal(judgeWord(word("bike"), "脚踏车", { lexicon: data.lexicon }).level, "got-it");
  assert.equal(judgeWord(word("trash"), "垃圾", { lexicon: data.lexicon }).level, "got-it");
  assert.equal(judgeWord(word("trash"), "樂色", { lexicon: data.lexicon }).level, "got-it");
  const mainland = judgeWord(word("trash"), "拉基", { lexicon: data.lexicon });
  assert.notEqual(mainland.level, "got-it");
  assert.match(mainland.parentHint, /ㄌㄜˋ/);
});

test("expression accepts a short answer or a sentence", () => {
  const item = data.expressionById["say-banana"];
  assert.equal(judgeExpression(item, "香蕉").level, "got-it");
  assert.equal(judgeExpression(item, "我想吃香蕉").level, "got-it");
  const miss = judgeExpression(item, "汽車");
  assert.equal(miss.level, "try");
  assert.match(miss.parentHint, /汽車/);
  assert.equal(judgeExpression(item, "").level, "none");
});

test("a whole sentence: punctuation and one small slip still count, a slip on the practised sound does not", () => {
  const byText = (text) => data.words.find((item) => item.text === text);
  const pig = byText("小豬在泥巴裡打滾，好開心。");
  assert.ok(pig && pig.sentence && pig.focus === "zh");
  assert.equal(judgeWord(pig, "小豬在泥巴裡打滾，好開心。").level, "got-it");
  assert.equal(judgeWord(pig, "小豬在泥巴裡打滾好開心").level, "got-it");
  // 豬 heard as 租 is the ㄓ the child is practising.
  assert.notEqual(judgeWord(pig, "小租在泥巴裡打滾好開心").level, "got-it");
  // A word left out is not a slip.
  assert.notEqual(judgeWord(pig, "小豬在泥巴裡打滾好心").level, "got-it");
  // Two slips in eleven syllables are too many.
  assert.notEqual(judgeWord(pig, "小豬在你巴裡打滾好開新").level, "got-it");
  // The recognizer writes 他 for 牠 and drops a final 了.
  assert.equal(judgeWord(byText("小雞嘰嘰叫，牠肚子餓了。"), "小雞嘰嘰叫他肚子餓了").level, "got-it");
  assert.equal(judgeWord(byText("綠色的樹葉掉下來了。"), "綠色的樹葉掉下來").level, "got-it");
  // The feedback line ends the sentence once, so it plays from the sentence's own recording.
  const miss = judgeWord(pig, "小租在泥巴裡打滾好開心");
  assert.match(miss.child, /好開心。$/);
  assert.doesNotMatch(miss.child, /。。/);
});
