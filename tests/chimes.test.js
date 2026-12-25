// The sounds for a picked answer (TY, 2026-12-25: 「選答案類型 答對答錯的時候音效區別」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const chimes = require("../js/chimes.js");

const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
const body = (name) => {
  const at = src.indexOf(`\n  function ${name}(`);
  assert.ok(at > 0, `${name} is in app.js`);
  return src.slice(at, src.indexOf("\n  }\n", at));
};
const loud = (notes) => notes.reduce((sum, note) => Math.max(sum, notes.filter((one) => one[0] === note[0]).reduce((all, one) => all + one[4], 0)), 0);

test("right goes up; wrong is 叭叭, the same low note twice, shorter", () => {
  const starts = (notes) => [...new Set(notes.map((note) => note[0]))];
  const tune = starts(chimes.RIGHT).map((at) => chimes.RIGHT.find((note) => note[0] === at)[2]);
  assert.ok(tune.length >= 3 && tune.every((hz, i) => !i || hz > tune[i - 1]), "right rises");
  assert.ok(chimes.WRONGS[chimes.WRONG], "the chosen wrong sound is there");
  Object.keys(chimes.WRONGS).forEach((name) => {
    const wrong = chimes.WRONGS[name];
    const beeps = starts(wrong).map((at) => wrong.filter((note) => note[0] === at).map((note) => note.slice(1)));
    assert.equal(beeps.length, 2, `${name}: two beeps`);
    assert.deepEqual(beeps[0], beeps[1], `${name}: both the same`);
    assert.ok(wrong[0][2] < tune[0], `${name}: lower than the xylophone`);
    assert.ok(wrong.some((note) => note[2] > 600 && note[4] > 0.02), `${name}: overtones a phone's speaker can play`);
    assert.ok(chimes.lengthOf(wrong) < chimes.lengthOf(chimes.RIGHT), `${name}: shorter`);
    assert.ok(loud(wrong) <= 0.6, `${name}: soft`);
  });
});

test("the voice starts soon after, and not over the sound", () => {
  ["right", "wrong"].forEach((kind) => {
    const wait = chimes.voiceAfter(kind) / 1000;
    assert.ok(wait >= 0 && wait <= 0.4, `${kind}: ${wait}`);
    assert.ok(wait + 0.2 >= chimes.lengthOf(chimes.notesOf(kind)) - 0.001, kind);
  });
});

test("every tap on an answer has a right and a wrong sound, and never the ones for speech", () => {
  // Each place where a child picks. A new one belongs here too, and in tests/sound-walk.cjs.
  const picks = ["lsPlace", "zyPick", "enPick", "twPick", "mtReveal", "exReveal", "pickHeard"];
  picks.forEach((name) => {
    const text = body(name);
    assert.match(text, /chime\([^)]*"right"/, `${name}: right`);
    assert.match(text, /chime\([^)]*"wrong"/, `${name}: wrong`);
    assert.doesNotMatch(text, /"got"|chime\([^)]*"try"/, `${name}: not the sounds for speech`);
  });
  [["hsRight", "hsWrong"], ["moleDone", "moleMiss"]].forEach(([right, wrong]) => {
    assert.match(body(right), /chime\("right"\)/);
    assert.match(body(wrong), /chime\("wrong"\)/);
  });
  assert.match(body("onChoose"), /chime\("wrong"\)/);
  assert.match(body("showFeedback"), /"comprehension"\) chime\(ok \? "right" : "wrong"\)/);
});

test("what the phone heard the child say keeps its own soft sounds", () => {
  const spoken = src.match(/chime\(judged\.level === "got-it" \? "got" : "try"\)/g) || [];
  assert.equal(spoken.length, 4, "故事, 注音, 英文, 台語");
  assert.match(body("showFeedback"), /else chime\(ok \? "got" : "try"\)/);
  assert.ok(!chimes.has("got") && !chimes.has("try"));
});

test("the page loads the sounds before the app", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.ok(html.indexOf("js/chimes.js") > 0 && html.indexOf("js/chimes.js") < html.indexOf("js/app.js"));
});
