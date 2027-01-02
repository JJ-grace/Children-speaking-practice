const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const data = require("../js/data.js");
const judge = require("../js/judge.js");
const talk = require("../js/story-talk.js");
const flow = require("../js/flow.js");

// TY, 2027-01-02: 「說話練習 講故事 常常因為判斷不准 小朋友已經講得很好 但還是判斷錯」.
// story-answers.json: made-up answers for one picture of each of the 68 stories (no recordings of children):
// five good ones in different words, two that the phone misheard, three that must not count. They were written
// without seeing the word lists. Before the change 302 of the 476 good ones counted, and 1 of the 204 bad ones.
judge.absorbWords(data.words);
const answers = JSON.parse(fs.readFileSync(path.join(__dirname, "story-answers.json"), "utf8"));
const stories = Object.assign({}, data.listenStoriesById, data.pictureStoriesById);
const optsOf = (story, more) => Object.assign({ phones: judge.SOUNDS, normalize: judge.normalizeHeard, story }, more);
const find = (id) => { const [, name, n] = id.match(/^(.*)-(\d)$/); return { story: stories[name], panel: stories[name].panels[n - 1] }; };
const levelOf = (id, kind, said, more) => {
  const { story, panel } = find(id);
  return (kind === "quiz" ? talk.judgeQuiz : talk.judgeTell)(panel, said, optsOf(story, more)).level;
};

test("good answers count in whatever words, also misheard ones", () => {
  const missed = answers.flatMap((one) => one.good.concat(one.misheard).filter((said) => levelOf(one.id, one.kind, said) !== "got-it").map((said) => `${one.id} ${said}`));
  // 桶 and 飽 as quite different sounds, and a half-heard 菜.
  assert.deepEqual(missed, ["beach-3 小貓拿水捅來", "dumpling-4 大家都吃跑了", "lift-1 提著塞"]);
});

test("wrong, off topic, 不知道, one word for a picture, noise: none of them is praised", () => {
  const passed = answers.flatMap((one) => one.bad.filter((said) => levelOf(one.id, one.kind, said) === "got-it").map((said) => `${one.id} ${said}`));
  assert.deepEqual(passed, []);
});

test("what a child says about himself is not about the picture", () => {
  const aside = ["我要去尿尿", "媽媽我想看電視", "我肚子餓了", "我昨天去動物園", "我的車車壞掉了", "手機沒電了", "我不會", "不知道", "嗯", "啊啊啊"];
  let passed = 0;
  Object.values(stories).forEach((story) => story.panels.forEach((_, i) => aside.forEach((said) => {
    if (levelOf(`${story.id}-${i + 1}`, story.kind === "picture" ? "tell" : "quiz", said) === "got-it") passed += 1;
  })));
  assert.ok(passed <= 1, `${passed} of ${272 * aside.length}`); // 「我肚子餓了」 at the hungry rabbit
});

test("the answers of the question review of 2027-01-02", () => {
  [["doctor-1", "他生病了"], ["doctor-2", "不敢去"], ["doctor-2", "不要去"], ["doctor-3", "陪他去看醫生"], ["doctor-3", "跟他一起去"]]
    .forEach(([id, said]) => assert.equal(levelOf(id, "quiz", said), "got-it", said));
  // 看圖說故事 asks the picture's question after a miss: from then on an answer to it is enough.
  [["pic-moustache-2", "有牛奶"], ["pic-moustache-3", "他很開心"], ["pic-moustache-4", "洗臉"], ["pic-hotpot-4", "很舒服"]]
    .forEach(([id, said]) => assert.equal(levelOf(id, "tell", said, { asked: true }), "got-it", said));
  assert.notEqual(levelOf("pic-hotpot-4", "tell", "很舒服"), "got-it", "the first time a whole sentence is wanted");
});

test("the opposite is not the answer, and the question given back is none", () => {
  assert.notEqual(levelOf("pic-hotpot-4", "quiz", "他們沒有飽"), "got-it");
  assert.equal(levelOf("balloon-4", "quiz", "不會"), "got-it");
  assert.equal(levelOf("cake-2", "quiz", "小狗撞到桌子"), "try");
  assert.equal(levelOf("balloon-3", "quiz", "氣球"), "got-it", "the answer is a word of the question");
  assert.equal(levelOf("balloon-3", "quiz", "氣球飛走了"), "try");
});

test("any of the phone's guesses may be the right one; the first is the one shown", () => {
  const { story, panel } = find("kite-2");
  const judged = talk.judgeQuiz(panel, "卡車", optsOf(story, { also: ["卡在樹上"] }));
  assert.deepEqual([judged.level, judged.heard], ["got-it", "卡車"]);
});

test("the child spoke, but the phone did not make it out: never called wrong, one more try, then on", () => {
  const limit = { canListen: true, retryAfter: flow.STORY_RETRY_AFTER };
  [["quiz", "cake", 1], ["quiz", "doorbell", 0], ["tell", "pic-camp", 2]].forEach(([type, id, at]) => {
    const story = stories[id];
    const step = { type, panel: at };
    const judged = (type === "quiz" ? talk.judgeQuiz : talk.judgeTell)(story.panels[at], "歐拉拉比布吧", optsOf(story));
    assert.equal(judged.level, "unsure");
    const first = talk.respond(story, step, judged, 1, flow.selfPacedStep(judged.level, 1, limit));
    const second = talk.respond(story, step, judged, 2, flow.selfPacedStep(judged.level, 2, limit));
    assert.equal(first.then, "listen");
    assert.equal(first.line, `${type === "quiz" ? talk.LINES.moreLead : ""}${story.panels[at].hint}`);
    assert.deepEqual([second.then, second.line], ["next", `${talk.LINES.shareThanks}${story.panels[at].text}`]);
    [first, second].forEach((reply) => assert.doesNotMatch(reply.line, /錯|再想|沒關係/));
  });
  assert.equal(levelOf("kite-2", "quiz", ""), "none", "nothing heard stays as it was");
});

test("every picture lists other ways to say it, none of them from its keys", () => {
  Object.values(stories).forEach((story) => story.panels.forEach((panel, i) => {
    const name = `${story.id}-${i + 1}`;
    assert.ok(panel.also.length >= 3, name);
    assert.equal(new Set(panel.also).size, panel.also.length, name);
    panel.also.forEach((word) => assert.ok(word && !panel.keys.some((group) => group.includes(word)), `${name} ${word}`));
    (panel.even || []).forEach((word) => assert.ok(panel.hint.includes(word), `${name} ${word}`));
  }));
});
