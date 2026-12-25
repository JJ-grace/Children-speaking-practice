// 小小探險家, js/explore-parts/listen.js: 聽聲音猜猜看 (a real sound), 放大看是什麼, 裡面有什麼.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const explore = require("../js/explore.js");
const speech = require("../js/speech.js");
const part = require("../js/explore-parts/listen.js");
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const manifest = JSON.parse(read("audio/manifest.json")).byText;
const heard = part.QUESTIONS.filter((row) => row.sound);

test("45 questions: 15 of each kind, 5 at every level", () => {
  ["聽聲音", "放大看", "裡面有什麼"].forEach((theme) => [1, 2, 3].forEach((level) => assert.equal(part.QUESTIONS.filter((row) => row.theme === theme && row.level === level).length, 5, `${theme} ${level}`)));
  assert.equal(heard.length, 15);
  assert.ok(heard.every((row) => row.theme === "聽聲音"));
});

test("every sound is a file of its own, in the manifest, and in docs/sounds.md with its author and licence", () => {
  const doc = read("docs/sounds.md");
  assert.equal(new Set(heard.map((row) => row.sound)).size, heard.length);
  assert.deepEqual(explore.soundClips().map((clip) => clip.text), heard.map((row) => `sound:${row.sound}`));
  heard.forEach((row) => {
    assert.equal(manifest[`sound:${row.sound}`], `audio/sounds/${row.sound}.mp3`);
    assert.ok(fs.statSync(path.join(__dirname, "..", `audio/sounds/${row.sound}.mp3`)).size > 5000, row.sound);
    const line = doc.split("\n").find((text) => text.startsWith(`| ${row.sound} |`));
    assert.ok(line && /CC0|公眾領域/.test(line.split("|")[5]) && line.split("|")[4].trim(), row.sound);
  });
  assert.equal(fs.readdirSync(path.join(__dirname, "../audio/sounds")).length, heard.length, "no file is left over");
  assert.match(explore.CREDIT, /K\. J\. Piczak，CC BY 3\.0/);
  assert.match(read("js/app.js"), /esc\(exploreApi\.CREDIT\)/);
});

test("the sound comes right after the question, before the cards, and once more after the answer", () => {
  heard.forEach((row) => explore.LEVELS.forEach((level) => {
    const step = explore.makeStep(row.id, level, () => 0.4);
    const parts = explore.askParts(step);
    assert.deepEqual(parts.slice(0, 2), [{ text: row.say }, { text: `sound:${row.sound}`, sound: true }]);
    assert.ok(parts.slice(2).every((one) => one.card));
    assert.deepEqual(explore.revealLines(step, false), [row.now, row.why, `sound:${row.sound}`]);
  }));
  const quiet = explore.makeStep("zberry", explore.LEVELS[2], () => 0.4);
  assert.ok(!explore.askParts(quiet).some((one) => one.sound));
  assert.equal(explore.revealLines(quiet, false).length, 2);
});

test("a sound is one clip for the player, never spoken by the phone's own voice", () => {
  const plan = speech.planUtterance("sound:dog", manifest);
  assert.deepEqual(plan.clips.map((clip) => clip.src), ["audio/sounds/dog.mp3"]);
  assert.match(read("js/speech.js"), /startsWith\("sound:"\)\) return rest\(\)/);
});

test("no question or card gives the sound away by imitating it", () => {
  heard.forEach((row) => assert.doesNotMatch([row.say, row.ask, ...Object.values(part.SAYS[row.id])].join(), /汪|喵|咕|呱|嗚|哞|咩|滴答|哈啾|轟|叮/, row.id));
});
