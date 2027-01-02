const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const data = require("../js/data.js");
const find = require("../js/find.js");
const judge = require("../js/judge.js");
const sayAlso = require("../js/say-also.js");

// TY, 2027-01-02: 「一起做」, the stories' new judging for all of 說一說 and 找出來 as well.
// say-answers.json: made-up answers (no recordings of children) for 144 說一說 and 64 找出來 questions: four good
// ones, two that the phone misheard, three that must not count. They were written without seeing the word lists.
// Before the change 849 of the 1248 good ones counted and 20 of the 624 bad ones; on the first run after it 1168.
judge.absorbWords(data.words);
const answers = JSON.parse(fs.readFileSync(path.join(__dirname, "say-answers.json"), "utf8"));
const byId = Object.fromEntries(find.items.map((item) => [item.id, item]));
const right = (kind, id, said, more) => (kind === "find"
  ? find.judge(byId[id], said, 0, more)
  : judge.judgeExpression(data.expressionById[id], said, more)).level === "got-it";

test("good answers count in whatever words, also misheard ones", () => {
  const missed = answers.flatMap((one) => one.good.concat(one.misheard).filter((said) => !right(one.kind, one.id, said)).map((said) => `${one.id} ${said}`));
  assert.ok(missed.length <= 19, missed.join("\n"));
});

test("few wrong answers pass, and no more than before", () => {
  const passed = answers.flatMap((one) => one.bad.filter((said) => right(one.kind, one.id, said)).map((said) => `${one.kind} ${one.id} ${said}`));
  assert.ok(passed.length <= 16, passed.join("\n"));
  assert.deepEqual(passed.filter((line) => line.startsWith("name")), [], "「這是什麼？」");
});

test("the four questions of 2027-01-02's check", () => {
  [["find", "b4-snow", ["鞋子", "褲子", "厚厚的衣服", "襪子"]], ["find", "f-icecream", ["甜筒", "冰棒", "冰冰"]],
    ["tell", "b1-finish-bed", ["回家", "開燈", "洗澡", "睡覺覺"]], ["tell", "b3-tell-seeds", ["會長高", "長出小樹", "變成大樹"]]]
    .forEach(([kind, id, list]) => list.forEach((said) => assert.ok(right(kind, id, said), `${id}: ${said}`)));
  assert.ok(!right("find", "b4-snow", "泳衣"));
  assert.ok(!right("find", "f-icecream", "蘋果"));
});

test("「這是什麼？」: baby words, short names, the kind of thing; not a thing that only looks like it", () => {
  const word = (name) => data.expression.find((item) => item.picture && item.keyword === name).id;
  [["玫瑰", "一朵紅色的花"], ["救護車", "喔伊喔伊"], ["番茄", "蕃茄"], ["帽子", "草帽"], ["兔子", "兔兔"], ["鼓", "打古"], ["蝴蝶", "胡蝶"], ["摩托車", "機車"]]
    .forEach(([name, said]) => assert.ok(right("tell", word(name), said), `${name}: ${said}`));
  [["驢子", "馬"], ["箱子", "冰箱"], ["壁虎", "洗衣機"], ["玫瑰", "花生"], ["帽子", "不是帽子"], ["椅子", "為什麼一直問"], ["帽子", "毛毛蟲"], ["兔子", "我的車車壞掉了"]]
    .forEach(([name, said]) => assert.ok(!right("tell", word(name), said), `${name}: ${said}`));
});

test("the phone's other guesses count, and 跟波波說 does not use them", () => {
  assert.ok(right("find", "b4-snow", "歪掉", ["外套"]));
  assert.ok(right("tell", "say-dog", "夠了", ["狗狗"]));
  const app = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  assert.match(app, /judgeTranscript\(result\.transcript, result\.path, result\.alternatives\)/);
  assert.match(app, /judgeWord\(item, transcript, \{ lexicon/);
});

test("「才不會感冒」 is a reason; the question given back and 不知道 are not", () => {
  assert.ok(right("tell", "b1-why-coat", "才不會感冒"));
  assert.ok(right("find", "b1-why-coat", "這樣才不會感冒"));
  ["為什麼要穿外套", "不知道", "我不知道啦", "不會"].forEach((said) => assert.ok(!right("tell", "b1-why-coat", said), said));
  assert.ok(!right("tell", "b1-desc-weather", "今天天氣"));
  assert.ok(!right("tell", "b1-desc-food", "裡面"), "面 is not 麵 there");
});

test("every list belongs to a question", () => {
  const names = new Set(data.expression.filter((item) => item.picture).map((item) => item.keyword));
  assert.deepEqual(Object.keys(sayAlso.names).filter((name) => !names.has(name)), []);
  assert.deepEqual(Object.keys(sayAlso.tell).filter((id) => !data.expressionById[id] || data.expressionById[id].picture), []);
  assert.deepEqual(Object.keys(sayAlso.find).filter((id) => !byId[id]), []);
  assert.deepEqual(data.expression.filter((item) => !item.picture && !item.also.length).map((item) => item.id), [], "a 說一說 question without other ways to say it");
  assert.deepEqual(find.items.filter((item) => !item.also.length).map((item) => item.id), []);
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.ok(html.indexOf("js/say-also.js") < html.indexOf("js/find.js") && html.indexOf("js/say-also.js") < html.indexOf("js/data.js"));
});
