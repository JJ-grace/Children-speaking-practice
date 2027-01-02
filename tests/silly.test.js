const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const silly = require("../js/silly.js");
const art = require("../js/silly-art.js");
const scene = require("../js/silly-scene.js");
const daily = require("../js/daily.js");
const data = require("../js/data.js");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const manifest = JSON.parse(read("audio/manifest.json")).byText;

test("64 sentences and their reverses, every line with its recording", () => {
  assert.equal(silly.IDS.length, 64);
  assert.equal(new Set(silly.lines()).size, silly.lines().length);
  assert.deepEqual([silly.line("ama-ride-dino"), silly.line(silly.turned("ama-ride-dino"))], ["阿嬤騎恐龍！", "恐龍騎阿嬤！"]);
  silly.lines().forEach((line) => {
    assert.ok(manifest[line], line);
    assert.ok(fs.existsSync(path.join(__dirname, "..", manifest[line])), line);
  });
});

test("a round: three sentences with no picture twice, what was not seen yet first", () => {
  for (let i = 0; i < 200; i += 1) {
    const ids = silly.pick([]);
    assert.equal(ids.length, silly.TURNS);
    [0, 1, 2].forEach((at) => assert.equal(new Set(ids.map((id) => silly.parts(id)[at])).size, silly.TURNS, ids.join(" ")));
  }
  // The whole album is full after not many more rounds than it has to take.
  let seen = [];
  let rounds = 0;
  while (seen.length < 64) {
    seen = [...new Set(seen.concat(silly.pick(seen)))];
    rounds += 1;
    assert.ok(rounds < 60);
  }
  assert.equal(silly.pick(silly.IDS).length, silly.TURNS, "and it goes on when the album is full");
});

test("every sentence can be acted out, both ways, from the first moment to the last", () => {
  silly.IDS.flatMap((id) => [id, silly.turned(id)]).forEach((id) => {
    for (let t = 0; t < 5.7; t += 0.35) {
      const drawn = scene.scene(...silly.parts(id), t, 357, 370);
      assert.doesNotMatch(drawn, /NaN|undefined|Infinity/, `${id} at ${t}`);
      assert.equal((drawn.match(/<g[ >]/g) || []).length, (drawn.match(/<\/g>/g) || []).length, `${id} at ${t}`);
    }
  });
  Object.keys(silly.NAME).forEach((part) => assert.doesNotMatch(scene.item(part), /NaN|undefined/, part));
  silly.IDS.forEach((id) => assert.doesNotMatch(scene.photo(...silly.parts(id)), /NaN|undefined/, id));
  assert.deepEqual(Object.keys(art.ACTORS).sort(), Object.keys(silly.WHO).concat(Object.keys(silly.THING)).sort());
});

test("who has not seen it gets it in the next new round, later about every third round, and no speaking task makes room for it", () => {
  const gameOf = (plan) => plan.tasks.find((task) => task.kind === "game").itemIds[0];
  let times = 0;
  let all = 0;
  for (let child = 0; child < 20; child += 1) {
    for (let day = 1; day <= 20; day += 1) {
      const date = `2027-01-${String(day).padStart(2, "0")}`;
      const options = { profileId: `kid${child}` };
      const plan = daily.makePractice(date, data, options);
      assert.equal(gameOf(daily.makePractice(date, data, { ...options, sillyNew: true })), "silly");
      assert.deepEqual(plan.tasks.map((task) => task.kind).filter((kind) => kind !== "game").sort(), ["articulation", "articulation", "comprehension", "expression", "story"]);
      times += gameOf(plan) === "silly" ? 1 : 0;
      all += 1;
    }
  }
  assert.ok(times / all > 0.27 && times / all < 0.4, `${times} of ${all}`);
  const first = daily.makePractice("2027-01-05", data, { profileId: "a" });
  first.usedIds = [];
  assert.equal(gameOf(daily.nextRound(first, data, { profileId: "a", sillyNew: true })), "silly");
});

test("the album is kept and goes to the other phones of the family; nothing of the game counts as an answer", () => {
  assert.match(read("js/store.js"), /sillySeen: Array\.isArray/);
  assert.match(read("js/sync.js"), /META_LISTS = \[[^\]]*"sillySeen"/);
  const sync = require("../js/sync.js");
  const a = sync.absorb("meta", null, { sillySeen: ["ama-ride-dino"] }, "A", 1000);
  const b = sync.absorb("meta", null, { sillySeen: ["king-wear-sock"] }, "B", 2000);
  assert.deepEqual(sync.value("meta", sync.merge("meta", a, b, 3000)).sillySeen.sort(), ["ama-ride-dino", "king-wear-sock"]);
  assert.doesNotMatch(read("js/silly-play.js"), /countAnswer|countSpoken|upsertRecord/);
});

test("the microphone opens only through the shared way, and a play begins only when it has closed", () => {
  const play = read("js/silly-play.js");
  assert.doesNotMatch(play, /speech\.listen\(/);
  assert.equal((play.match(/app\.openMic\(/g) || []).length, 1);
  assert.equal((play.match(/app\.askThenListen\(/g) || []).length, 1);
  assert.equal((play.match(/app\.micSlot\("silly"\)/g) || []).length, 1);
});
