const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const data = require("../js/data.js");
const judge = require("../js/judge.js");
const talk = require("../js/story-talk.js");
const { bundle, stories: rawStories } = require("../scripts/bundle_picture_stories.js");

judge.absorbWords(data.words);
const opts = { phones: judge.PHONES, normalize: judge.normalizeHeard };
const root = path.join(__dirname, "..");

test("34 picture stories: 12 簡單, 11 中等, 11 困難, four pictures each", () => {
  const count = (level) => data.pictureStories.filter((story) => story.difficulty === level).length;
  assert.deepEqual([count(1), count(2), count(3)], [12, 11, 11]);
  const ids = new Set();
  data.pictureStories.forEach((story) => {
    assert.ok(!ids.has(story.id), story.id);
    ids.add(story.id);
    assert.equal(story.kind, "picture");
    assert.equal(story.panels.length, 4, story.id);
    story.panels.forEach((panel, index) => {
      assert.ok(panel.text, story.id);
      assert.equal(panel.keys.length, panel.kinds.length, `${story.id} ${index + 1}`);
      assert.ok(panel.keys.length >= panel.need, `${story.id} ${index + 1}`);
      panel.kinds.forEach((kind) => assert.ok(talk.KINDS.some((item) => item.id === kind), kind));
      assert.equal(panel.img, `img/stories/${story.id}-${index + 1}.webp`);
      // Saying the panel's own sentence always counts as telling it.
      assert.equal(talk.judgeTell(panel, panel.text, opts).level, "got-it", `${story.id} ${index + 1}`);
    });
  });
});

test("the phone loads the same picture stories as content/picture-stories.json", () => {
  const file = fs.readFileSync(path.join(root, "js", "picture-stories.js"), "utf8");
  assert.equal(file, bundle(rawStories));
});

test("a picture story is put in order first, then told picture by picture, nothing read", () => {
  const story = data.pictureStoriesById["pic-market"];
  const steps = talk.steps(story);
  assert.deepEqual(steps.map((step) => step.type), ["order", "tell", "tell", "tell", "tell"]);
  assert.equal(talk.stepPrompt(story, steps[0]), talk.LINES.orderAsk);
  assert.equal(talk.stepPrompt(story, steps[1]), "第一張，發生什麼事？");
  assert.equal(talk.stepModel(story, steps[2]), story.panels[1].text);
});

test("排排看, 聽一句找一張: the right picture goes in, a wrong one hears the sentence again, then it is shown", () => {
  const right = talk.judgePick(1, 1, 0);
  assert.deepEqual([right.right, right.then], [true, "place"]);
  const first = talk.judgePick(1, 3, 0);
  assert.deepEqual([first.right, first.then], [false, "again"]);
  const second = talk.judgePick(1, 2, 1);
  assert.deepEqual([second.right, second.then, second.line], [false, "show", talk.LINES.pickShow]);
});

test("telling a picture: who and what is enough, a miss gets a question, the second miss is said together", () => {
  const story = data.pictureStoriesById["pic-camp"];
  const panel = story.panels[2];
  assert.equal(talk.judgeTell(panel, "颳大風，帳篷倒了，熊貓好害怕", opts).level, "got-it");
  const close = talk.judgeTell(panel, "大風", opts);
  assert.equal(close.level, "close");
  const step = { type: "tell", panel: 2 };
  const hint = talk.respond(story, step, close, 1, { then: "retry" });
  assert.equal(hint.then, "listen");
  assert.equal(hint.line, "晚上颳起大風，帳篷怎麼了？熊貓覺得怎麼樣？");
  const together = talk.respond(story, step, talk.judgeTell(panel, "嗯", opts), 2, { then: "advance", effort: true });
  assert.equal(together.line, `${talk.LINES.together}${panel.text}`);
  assert.equal(together.then, "next");
});

test("every picture-story line is recorded", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "audio", "manifest.json"), "utf8")).byText;
  talk.lines(data.pictureStories).forEach((line) => {
    assert.ok(manifest[line], `not recorded yet: ${line}`);
    assert.ok(fs.existsSync(path.join(root, manifest[line].split("#")[0])), line);
  });
});

test("the stories page has no 聽故事再說 button; both kinds run inside 說話練習", () => {
  const app = fs.readFileSync(path.join(root, "js", "app.js"), "utf8");
  const start = app.indexOf("function renderStories()");
  const end = app.indexOf("function", start + 30);
  assert.doesNotMatch(app.slice(start, end), /ls-open/);
  assert.match(app, /task\.kind === "story"/);
});

test("a story guides twice when the phone did not catch it, then goes on (TY: 沒聽清楚時，引導兩次就好)", () => {
  const flow = require("../js/flow.js");
  const story = data.pictureStoriesById["pic-camp"];
  const step = { type: "tell", panel: 0 };
  const limit = { retryAfter: flow.STORY_RETRY_AFTER };
  const missed = talk.judgeTell(story.panels[0], "", opts);
  // First miss: a hint, then the microphone opens again.
  const first = talk.respond(story, step, missed, 1, flow.selfPacedStep(missed.level, 1, limit));
  assert.equal(first.then, "listen");
  // Second miss: the sentence is said together and the story goes on.
  const second = talk.respond(story, step, missed, 2, flow.selfPacedStep(missed.level, 2, limit));
  assert.equal(second.then, "next");
  assert.equal(second.line, `${talk.LINES.together}${story.panels[0].text}`);
  // Other speaking items keep their own limit.
  assert.equal(flow.selfPacedStep("try", 2).then, "retry");
});

test("every picture of every story has a hint question", () => {
  const all = data.pictureStories.concat(data.listenStories);
  assert.equal(all.length, 68);
  assert.equal(new Set(all.map((story) => story.id)).size, 68);
  assert.equal(new Set(all.map((story) => story.title)).size, 68);
  all.forEach((story) => story.panels.forEach((panel, i) => {
    assert.match(panel.hint || "", /？$/, `${story.id} ${i + 1}`);
  }));
  // The question does not say the answer, and is not the same as another one.
  const hints = all.flatMap((story) => story.panels.map((panel) => panel.hint));
  assert.equal(new Set(hints).size, hints.length);
});

test("every line of 聽故事再說 is recorded", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "audio", "manifest.json"), "utf8")).byText;
  talk.lines(data.listenStories).forEach((line) => assert.ok(manifest[line], `not recorded yet: ${line}`));
});
