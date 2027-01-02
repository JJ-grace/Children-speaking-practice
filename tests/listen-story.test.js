const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const data = require("../js/data.js");
const judge = require("../js/judge.js");
const flow = require("../js/flow.js");
const talk = require("../js/story-talk.js");
const { bundle, stories: rawStories } = require("../scripts/bundle_listen_stories.js");

judge.absorbWords(data.words);
const opts = { phones: judge.SOUNDS, normalize: judge.normalizeHeard };
const root = path.join(__dirname, "..");
const kite = data.listenStoriesById.kite;

// The first twenty also have the older steps (接下去, three questions, 說說你自己), which are no longer used.
const older = data.listenStories.filter((story) => story.questions || story.fills || story.share);

test("34 stories, each with four drawn pictures and a difficulty", () => {
  const count = (level) => data.listenStories.filter((story) => story.difficulty === level).length;
  assert.deepEqual([count(1), count(2), count(3)], [13, 11, 10]);
  assert.equal(older.length, 20);
  data.listenStories.forEach((story) => {
    assert.equal(story.panels.length, 4, story.id);
    story.panels.forEach((panel) => {
      assert.ok(fs.existsSync(path.join(root, panel.img)), panel.img);
      assert.ok(panel.need <= panel.keys.length, `${story.id}: ${panel.text}`);
    });
    assert.ok([1, 2, 3].includes(story.difficulty), `${story.id}: difficulty`);
  });
  const ids = data.listenStories.map((story) => story.id);
  assert.equal(new Set(ids).size, ids.length, "story ids are unique");
  older.forEach((story) => {
    assert.equal(story.questions.length, 3, story.id);
    story.questions.forEach((q) => assert.ok(q.panel >= 0 && q.panel < story.panels.length, q.ask));
  });
});

test("the bundled script for the phone matches content/listen-stories.json", () => {
  const onDisk = fs.readFileSync(path.join(root, "js", "listen-stories.js"), "utf8");
  assert.equal(onDisk, bundle(rawStories));
});

test("Bobo's own model sentences pass, so repeating after Bobo always counts", () => {
  data.listenStories.forEach((story) => {
    story.panels.forEach((panel) => {
      assert.equal(talk.judgeTell(panel, panel.text, opts).level, "got-it", panel.text);
    });
    (story.questions || []).forEach((q) => {
      assert.equal(talk.judgeAnswer(q, q.answer, opts).level, "got-it", q.answer);
    });
  });
});

test("one word is not a whole picture; a sentence with two ideas is", () => {
  const panel = kite.panels[0];
  assert.equal(talk.judgeTell(panel, "風箏", opts).level, "close");
  assert.equal(talk.judgeTell(panel, "小狗在公園放風箏", opts).level, "got-it");
  assert.equal(talk.judgeTell(panel, "我不知道", opts).level, "try");
  assert.equal(talk.judgeTell(panel, "", opts).level, "none");
});

test("a sound-alike word heard by the phone still counts", () => {
  // 風箏 is often heard as 蜂箏; 小貓 as 小毛.
  assert.equal(talk.hasWord("我看到蜂箏", "風箏", judge.SOUNDS), true);
  assert.equal(talk.hasWord("小毛走出學校", "小貓", judge.SOUNDS), true);
  // A single character sounds like too many words to look for it anywhere in a sentence.
  assert.equal(talk.hasWord("蜜蜂飛過來", "風", judge.SOUNDS), false);
  assert.equal(talk.hasWord("吃得好保", "飽", judge.SOUNDS), true);
});

test("questions are judged by the accepted words", () => {
  const q = kite.questions[0];
  assert.equal(talk.judgeAnswer(q, "是小狗", opts).level, "got-it");
  assert.equal(talk.judgeAnswer(q, "熊貓", opts).level, "try");
  assert.equal(talk.judgeAnswer(q, "", opts).level, "none");
});

test("listen to a picture, answer one question about it, next picture: 8 steps (TY picked 聽完回答問題)", () => {
  const steps = talk.steps(kite);
  assert.deepEqual(steps.map((step) => step.type), ["listen", "quiz", "listen", "quiz", "listen", "quiz", "listen", "quiz"]);
  assert.deepEqual(steps.filter((step) => step.type === "quiz").map((step) => step.panel), [0, 1, 2, 3]);
  assert.equal(talk.stepPrompt(kite, steps[1]), kite.panels[0].hint);
});

test("a picture's question is answered by something from the picture that the question did not say", () => {
  const cake = data.listenStoriesById.cake;
  const panel = cake.panels[1]; // 小狗不小心撞到桌子，蛋糕怎麼樣了？
  assert.equal(panel.hint, "小狗不小心撞到桌子，蛋糕怎麼樣了？");
  assert.equal(talk.judgeQuiz(panel, "蛋糕歪掉了", opts).level, "got-it");
  assert.equal(talk.judgeQuiz(panel, "小狗撞到桌子", opts).level, "try");
  assert.equal(talk.judgeQuiz(panel, "", opts).level, "none");
  const step = { type: "quiz", panel: 1 };
  const right = talk.respond(cake, step, { level: "got-it" }, 0, flow.selfPacedStep("got-it", 0));
  assert.equal(right.line, `${talk.LINES.gotAnswer}${panel.text}`);
  const limit = { canListen: true, retryAfter: flow.STORY_RETRY_AFTER };
  const first = talk.respond(cake, step, { level: "try" }, 1, flow.selfPacedStep("try", 1, limit));
  assert.equal(first.then, "listen");
  assert.ok(first.line.endsWith(panel.hint));
  const second = talk.respond(cake, step, { level: "try" }, 2, flow.selfPacedStep("try", 2, limit));
  assert.deepEqual([second.then, second.line], ["next", `${talk.LINES.together}${panel.text}`]);
});

test("every picture's question can be answered by its own sentence", () => {
  data.listenStories.forEach((story) => story.panels.forEach((panel, i) => {
    assert.equal(talk.judgeQuiz(panel, panel.text, opts).level, "got-it", `${story.id} ${i + 1}: ${panel.hint}`);
  }));
});

test("the older stories have two sentences to finish and one question about the child", () => {
  older.forEach((story) => {
    assert.equal(story.fills.length, 2, story.id);
    story.fills.forEach((fill) => {
      const panel = story.panels[fill.panel];
      assert.ok(panel, `${story.id}: ${fill.prompt}`);
      assert.ok(fill.prompt.endsWith("……"), fill.prompt);
      // The blank is said in the picture just heard, so the child has the word in mind.
      assert.ok(fill.accept.some((word) => panel.text.includes(word)), fill.prompt);
      assert.equal(talk.judgeAnswer(fill, fill.full, opts).level, "got-it", fill.full);
    });
    assert.ok(story.share && story.share.ask && story.share.reply, story.id);
  });
  data.listenStories.forEach((story) => {
    story.panels.forEach((panel) => {
      assert.equal(panel.kinds.length, panel.keys.length, panel.text);
      panel.kinds.forEach((kind) => assert.ok(talk.KINDS.some((item) => item.id === kind), kind));
    });
  });
});

test("a right answer is said back as a whole sentence", () => {
  const ask = talk.respond(kite, { type: "ask", index: 0, panel: 0 }, { level: "got-it" }, 0, flow.selfPacedStep("got-it", 0));
  assert.equal(ask.line, `你答對了！${kite.questions[0].answer}`);
  const fill = talk.respond(kite, { type: "fill", index: 0, panel: 1 }, { level: "got-it" }, 0, flow.selfPacedStep("got-it", 0));
  assert.equal(fill.line, `對！${kite.fills[0].full}`);
  assert.equal(fill.own, true);
});

test("finishing a sentence: one model to repeat, then together and on", () => {
  const step = { type: "fill", index: 0, panel: 1 };
  const run = (attempts) => talk.respond(kite, step, { level: "try" }, attempts,
    flow.selfPacedStep("try", attempts, { canListen: true }));
  const first = run(1);
  assert.deepEqual([first.then, first.modeled], ["listen", true]);
  assert.ok(first.line.endsWith(kite.fills[0].full));
  const second = run(2);
  assert.equal(second.then, "next");
  assert.ok(second.line.startsWith(talk.LINES.together));
});

test("sharing has no wrong answer: anything heard is thanked, silence gets one more invitation", () => {
  const step = { type: "share", panel: 3 };
  assert.equal(talk.judgeShare("我放過", opts).level, "got-it");
  assert.equal(talk.judgeShare("", opts).level, "none");
  const said = talk.respond(kite, step, { level: "got-it" }, 0, flow.selfPacedStep("got-it", 0));
  assert.equal(said.line, `謝謝你告訴我！${kite.share.reply}`);
  const quiet = talk.respond(kite, step, { level: "none" }, 1, flow.selfPacedStep("none", 1, { reason: "no-speech", canListen: true }));
  assert.equal(quiet.then, "listen");
  const again = talk.respond(kite, step, { level: "none" }, 2, flow.selfPacedStep("none", 2, { reason: "no-speech", canListen: true }));
  assert.deepEqual([again.line, again.then], [kite.share.reply, "next"]);
  // Sharing is not scored, so it never costs a star.
  assert.deepEqual(talk.stars([{ type: "share", own: false }, { type: "fill", own: true }]), { own: 1, total: 1, coins: 4 });
});

test("telling back: the idea cards light up, and the hint is a question about the picture", () => {
  const panel = kite.panels[0]; // who, who, what, where
  const judged = talk.judgeTell(panel, "風箏", opts);
  assert.equal(judged.level, "close");
  const cards = talk.kindCards(panel, judged.hit);
  assert.deepEqual(cards.map((card) => [card.label, card.on]), [["誰", false], ["在哪裡", false], ["發生什麼", true]]);
  assert.equal(talk.missingAsk(panel, judged), "這張圖裡有誰？");
  const reply = talk.respond(kite, { type: "tell", panel: 0 }, judged, 1, flow.selfPacedStep("close", 1, { canListen: true }));
  assert.equal(reply.line, kite.panels[0].hint);
  assert.match(reply.line, /？$/);
});

test("a child alone is carried on: a question, then said together and next (TY: 挑戰兩次就往下)", () => {
  const step = { type: "tell", panel: 1 };
  const miss = { level: "close" };
  const run = (attempts, reason) => talk.respond(kite, step, miss, attempts,
    flow.selfPacedStep(miss.level, attempts, { reason, canListen: true, retryAfter: flow.STORY_RETRY_AFTER }));

  const first = run(1);
  assert.equal(first.then, "listen");
  assert.equal(first.line, kite.panels[1].hint);

  const second = run(2);
  assert.equal(second.then, "next");
  assert.equal(second.line, `${talk.LINES.together}${kite.panels[1].text}`);

  // A question in 聽故事再說 also goes on after two tries.
  const ask = { type: "ask", index: 0, panel: 0 };
  const asked = talk.respond(kite, ask, { level: "try" }, 2,
    flow.selfPacedStep("try", 2, { canListen: true, retryAfter: flow.STORY_RETRY_AFTER }));
  assert.equal(asked.then, "next");

  const right = talk.respond(kite, step, { level: "got-it" }, 0, flow.selfPacedStep("got-it", 0));
  assert.deepEqual([right.then, right.own], ["next", true]);
});

test("when the microphone cannot be used, Bobo says the sentence and a big 下一個 waits", () => {
  const step = { type: "ask", index: 0, panel: 0 };
  const self = flow.selfPacedStep("none", 1, { reason: "not-allowed", canListen: false });
  const reply = talk.respond(kite, step, { level: "none" }, 1, self);
  assert.equal(reply.then, "wait");
  assert.ok(reply.line.endsWith(kite.questions[0].answer));
});

test("stars count what the child said before Bobo had to say it", () => {
  const res = talk.stars([
    { type: "ask", own: true },
    { type: "ask", own: false },
    { type: "tell", own: true },
  ]);
  assert.deepEqual(res, { own: 2, total: 3, coins: 5 });
});

test("every story line is in the recording list", () => {
  const { list } = require("../scripts/inventory.js");
  const have = new Set(list.map((row) => row.text));
  talk.lines(data.listenStories).forEach((line) => assert.ok(have.has(line), line));
});

test("the story screen has no grown-up button", () => {
  const app = fs.readFileSync(path.join(root, "js", "app.js"), "utf8");
  const start = app.indexOf("// ---------- 聽故事再說・看圖說故事 ----------");
  const end = app.indexOf("function renderStory()");
  assert.ok(start > 0 && end > start);
  const part = app.slice(start, end);
  assert.doesNotMatch(part, /data-act="parent/);
  assert.doesNotMatch(part, /做到了/);
});
