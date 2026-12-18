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
const opts = { phones: judge.PHONES, normalize: judge.normalizeHeard };
const root = path.join(__dirname, "..");
const kite = data.listenStoriesById.kite;

test("six stories, each with four drawn pictures and three questions", () => {
  assert.equal(data.listenStories.length, 6);
  data.listenStories.forEach((story) => {
    assert.equal(story.panels.length, 4, story.id);
    assert.equal(story.questions.length, 3, story.id);
    story.panels.forEach((panel) => {
      assert.ok(fs.existsSync(path.join(root, panel.img)), panel.img);
      assert.ok(panel.need <= panel.keys.length, `${story.id}: ${panel.text}`);
    });
    story.questions.forEach((q) => {
      assert.ok(q.panel >= 0 && q.panel < story.panels.length, q.ask);
    });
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
    story.questions.forEach((q) => {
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
  assert.equal(talk.hasWord("我看到蜂箏", "風箏", judge.PHONES), true);
  assert.equal(talk.hasWord("小毛走出學校", "小貓", judge.PHONES), true);
  // A single character must be heard exactly.
  assert.equal(talk.hasWord("蜂", "風", judge.PHONES), false);
});

test("questions are judged by the accepted words", () => {
  const q = kite.questions[0];
  assert.equal(talk.judgeAnswer(q, "是小狗", opts).level, "got-it");
  assert.equal(talk.judgeAnswer(q, "熊貓", opts).level, "try");
  assert.equal(talk.judgeAnswer(q, "", opts).level, "none");
});

test("listen to every picture, then three questions, then tell every picture", () => {
  const types = talk.steps(kite).map((step) => step.type);
  assert.deepEqual(types, [
    "listen", "listen", "listen", "listen",
    "ask", "ask", "ask",
    "tell", "tell", "tell", "tell",
  ]);
});

test("a child alone is carried on: hint, then Bobo's model, then praise and next", () => {
  const step = { type: "tell", panel: 1 };
  const miss = { level: "close" };
  const run = (attempts, reason) => talk.respond(kite, step, miss, attempts,
    flow.selfPacedStep(miss.level, attempts, { reason, canListen: true }));

  const first = run(1);
  assert.equal(first.then, "listen");
  assert.match(first.line, /說多一點點/);

  const second = run(2);
  assert.equal(second.then, "listen");
  assert.equal(second.modeled, true);
  assert.ok(second.line.endsWith(kite.panels[1].text));

  const third = run(3);
  assert.equal(third.then, "next");
  assert.ok(third.line.endsWith(kite.panels[1].text));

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
  const start = app.indexOf("// ---------- 聽故事再說 ----------");
  const end = app.indexOf("function storyLockText");
  assert.ok(start > 0 && end > start);
  const part = app.slice(start, end);
  assert.doesNotMatch(part, /data-act="parent/);
  assert.doesNotMatch(part, /做到了/);
});
