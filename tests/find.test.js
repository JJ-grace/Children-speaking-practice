const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const find = require("../js/find.js");
const data = require("../js/data.js");
const judge = require("../js/judge.js");
const flow = require("../js/flow.js");
const manifest = require("../audio/manifest.json");

judge.absorbWords(data.words); // as js/app.js does when it starts
const root = path.join(__dirname, "..");
const byId = (id) => find.items.find((item) => item.id === id);

test("every question has a place, a drawn picture and its recordings", () => {
  assert.equal(new Set(find.items.map((item) => item.id)).size, find.items.length);
  find.items.forEach((item) => {
    assert.ok([1, 2, 3].includes(item.difficulty), item.id);
    assert.equal(item.choices.filter((one) => one.ok).length, 1, item.id);
    assert.equal(item.look, item.choices.length > 1, item.id);
    item.choices.forEach((one) => assert.ok(one.emoji || fs.existsSync(path.join(root, one.img)), `${item.id}: ${one.img}`));
    assert.equal(new Set(item.choices.map((one) => one.img || one.emoji)).size, item.choices.length, item.id);
  });
  find.allLines().forEach((line) => assert.ok(manifest.byText[line] && fs.existsSync(path.join(root, manifest.byText[line])), line));
});

test("a question answered without pictures is asked once, and never says its own answer", () => {
  const open = find.items.filter((item) => !item.look);
  assert.equal(new Set(open.map((item) => item.speak)).size, open.length);
  find.items.forEach((item) => {
    assert.ok(!find.right(item, item.speak), `${item.id}: saying the question again is not an answer`);
    assert.doesNotMatch(item.speak, /找出|指出|選出/, item.id);
    if (!item.look) assert.doesNotMatch(item.speak, /哪一個/, `${item.id}: nothing to choose from`);
  });
});

test("the answer is right alone and in a sentence, and the other pictures are not", () => {
  find.items.forEach((item) => {
    item.accept.concat(item.say, `是${item.answer}`, `我覺得是${item.answer}啊`).forEach((line) => assert.ok(find.right(item, line) || (line.length === 1 && line !== item.answer), `${item.id}: ${line}`));
    item.choices.filter((one) => !one.ok).forEach((one) => assert.ok(!find.right(item, one.name), `${item.id}: ${one.name}`));
    if (item.look) assert.ok(!find.right(item, item.choices.map((one) => one.name).join("")), `${item.id}: every picture said aloud`);
    assert.ok(!find.right(item, "我不知道"), item.id);
  });
});

test("what the phone writes for the same sound counts, a 不 in front does not", () => {
  [["find-rain", "散"], ["find-rain", "用雨傘"], ["b1-who-doctor", "一森"], ["b1-who-doctor", "醫師"], ["b1-what-clock", "中"], ["b2-seq-hen", "變成大公雞"], ["b4-feel-drop", "不開心"], ["b1-who-mom", "爸爸"]]
    .forEach(([id, said]) => assert.ok(find.right(byId(id), said), `${id}: ${said}`));
  [["b1-why-hungry", "不餓"], ["b4-feel-gift", "不開心"], ["b2-seq-hen", "小雞"], ["b1-who-doctor", "老師"], ["b4-not-wear", "衣服"], ["f-icecream", "冰冰甜甜的"], ["find-rain", ""]]
    .forEach(([id, said]) => assert.ok(!find.right(byId(id), said), `${id}: ${said}`));
});

test("the picture comes after the first miss, or a silence, and then the child says it after the friend", () => {
  const open = byId("b1-who-doctor");
  const look = byId("b4-not-fruit");
  assert.deepEqual([0, 1, 2].map((n) => find.shows(open, n, false)), ["question", "answer", "answer"]);
  assert.deepEqual([0, 1, 2].map((n) => find.shows(look, n, false)), ["all", "all", "answer"]);
  assert.equal(find.shows(open, 0, true), "answer", "said right: there it is");
  assert.deepEqual([0, 1, 2].map((n) => find.judge(open, "恐龍", n).child), [find.LINES.look, find.LINES.together, find.LINES.followed]);
  assert.equal(find.judge(open, "", 0).child, find.LINES.quiet);
  assert.deepEqual([0, 1, 2].map((n) => Boolean(find.judge(open, "恐龍", n).over)), [false, false, true], "said after the friend is enough");
  assert.equal(find.judge(open, "", 2).over, undefined, "silence is not");
  assert.equal(find.judge(open, "醫生", 2).level, "got-it");
  assert.deepEqual([0, 1, 2].map((n) => flow.promptPlan("comprehension", open, n).lines), [open.speak, open.speak, find.followLine(open)]);
  find.items.forEach((item) => assert.doesNotMatch(find.judge(item, "恐龍", 0).child, /錯/, "the phone mishears"));
});

test("a tap on a picture chooses nothing and does not stop the microphone", () => {
  const app = fs.readFileSync(path.join(root, "js/app.js"), "utf8");
  const scene = app.slice(app.indexOf("function findScene"), app.indexOf("function renderFind"));
  assert.doesNotMatch(scene, /<button/);
  const click = app.slice(app.indexOf("function onClick(event)"), app.indexOf("if (act === \"family\")"));
  assert.ok(click.indexOf('"find-nudge"') < click.indexOf("ensureAudio()") && click.indexOf('"find-nudge"') < click.indexOf("cancelAutoListen()"));
});
