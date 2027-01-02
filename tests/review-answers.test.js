const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const data = require("../js/data.js");
const find = require("../js/find.js");
const judge = require("../js/judge.js");
const talk = require("../js/story-talk.js");
const wide = require("../js/math-wide.js");
const moves = require("../js/math-moves.js");
const taigi = require("../js/taigi.js");

// TY, 2027-01-02: 「一起改」, the 98 findings of the question review of the units other than 小小探險家, and two stories
// about safety. review-answers.json: made-up answers (no recordings of children) for the 86 questions that got more
// answers, and for the four stories whose question changed: good ones, also in other words or misheard, and wrong
// ones. Of the 352 good ones of the 86, 27 counted before and 347 after; of their 260 wrong ones 6 and 5.
judge.absorbWords(data.words);
const answers = JSON.parse(fs.readFileSync(path.join(__dirname, "review-answers.json"), "utf8"));
const stories = Object.assign({}, data.listenStoriesById, data.pictureStoriesById);
function right(one, said) {
  if (one.kind === "find") return find.judge(find.items.find((item) => item.id === one.id), said, 0).level === "got-it";
  if (one.kind === "tell") return judge.judgeExpression(data.expressionById[one.id], said).level === "got-it";
  const story = stories[one.id];
  const opts = { normalize: judge.normalizeHeard, phones: judge.SOUNDS, story, asked: true };
  return (story.kind === "picture" ? talk.judgeTell : talk.judgeQuiz)(story.panels[one.panel - 1], said, opts).level === "got-it";
}
const named = (one, said) => `${one.kind} ${one.id}${one.panel ? ` ${one.panel}` : ""} ${said}`;

test("what a child may well say to them counts", () => {
  const missed = answers.flatMap((one) => one.good.filter((said) => !right(one, said)).map((said) => named(one, said)));
  assert.ok(missed.length <= 5, missed.join("\n"));
});

test("no more wrong answers than before", () => {
  const passed = answers.flatMap((one) => one.bad.filter((said) => right(one, said)).map((said) => named(one, said)));
  assert.ok(passed.length <= 5, passed.join("\n"));
});

test("「=回家」: only as the whole answer", () => {
  const tidy = { kind: "find", id: "b2-find-tidy" };
  ["回家", "回家啊", "送玩具回家"].forEach((said) => assert.ok(right(tidy, said), said));
  ["我要回家", "爸爸回家了"].forEach((said) => assert.ok(!right(tidy, said), said));
  const snail = { kind: "story", id: "snail", panel: 4 };
  assert.ok(right(snail, "草"));
  assert.ok(!right(snail, "在草地上"), "the question's own words");
});

test("a grown-up opens the door; whom a child calls one of them counts, and the child's own family does not", () => {
  const door = stories.doorbell.panels[1];
  assert.equal(door.text, "波波先看是誰，再請大人來開門。");
  const one = { kind: "story", id: "doorbell", panel: 2 };
  ["大人", "請媽媽來開門", "叫爸爸", "阿嬤"].forEach((said) => assert.ok(right(one, said), said));
  ["小兔", "自己開", "我媽媽在上班", "媽媽我要喝水"].forEach((said) => assert.ok(!right(one, said), said));
});

test("兩個圈: the explanation calls each hoop what the question calls it", () => {
  const said = (zone) => wide.answer({ type: "hoops", key: "hoops", zone }).join("");
  assert.equal(said("first"), "只有這一圈可以放。");
  assert.equal(said("second"), "只有那一圈可以放。");
});

test("車子出去: at 困難 it asks for the first car", () => {
  assert.match(moves.ask({ type: "park", key: "park", hard: true }).join(""), /第一個開走/);
  assert.match(moves.ask({ type: "park", key: "park" }).join(""), /要先開走/);
});

test("學台語: no 飛船, and goldfish are not 海裡的動物", () => {
  assert.equal(taigi.DECKS.sea.name, "水裡的動物");
  assert.ok(!JSON.stringify(taigi.DECKS).includes("飛船"));
});
