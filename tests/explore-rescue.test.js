// 寵物救援隊 (TY, 2027-01-02: 「三個都畫」, 「123」): a game among the questions of 小小探險家.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const explore = require("../js/explore.js");
const art = require("../js/explore-art.js");
const part = require("../js/explore-parts/rescue.js");
const rows = part.QUESTIONS;
const sources = JSON.parse(fs.readFileSync(path.join(__dirname, "../scripts/question-table/sources.json"), "utf8")).questions;

function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// TY: 「魔法畫筆沒什麼變化」.
test("every tool has an ending of its own, in words and in the drawing", () => {
  assert.equal(rows.length, 10);
  const said = rows.flatMap((row) => Object.values(row.ends).concat(row.now));
  assert.equal(new Set(said).size, 29); // the two oily ducks share one
  rows.forEach((row) => {
    assert.equal(row.guesses.length, 3, row.id);
    assert.deepEqual(Object.keys(row.ends).sort(), row.guesses.filter((name) => name !== row.right).sort(), row.id);
    Object.values(row.ends).forEach((line) => assert.ok(line.length <= 26 && /！$/.test(line), line));
    const drawn = [art.stage(row.id), art.reveal(row.id)].concat(Object.keys(row.ends).map((end) => art.reveal(row.id, "", null, end)));
    assert.equal(new Set(drawn).size, 4, row.id);
    drawn.forEach((svg) => assert.doesNotMatch(svg, /NaN|undefined/, row.id));
  });
});

test("the child's own pet helps, with the fire helmet on, whichever pet it is", () => {
  fs.readdirSync(path.join(__dirname, "../img/pets")).filter((file) => /-happy\.webp$/.test(file)).forEach((file) => {
    const svg = art.reveal("resring", `pets/${file.replace(".webp", "")}`);
    assert.ok(svg.includes(`img/pets/${file.replace("-happy", "-jump")}`) && svg.includes("wear-front"), file);
  });
});

test("the same three tools in 簡單 and 中等, pairs of them in 困難, and every tool is the right one somewhere", () => {
  rows.forEach((row) => assert.equal(row.guesses.every((name) => ["soap", "fan", "magnet"].includes(name)), row.level < 3, row.id));
  const right = rows.filter((row) => row.level < 3).map((row) => row.right);
  assert.deepEqual([...new Set(right)].sort(), ["fan", "magnet", "soap"]);
  assert.deepEqual([1, 2, 3].map((level) => rows.filter((row) => row.level === level).length), [4, 3, 3]);
  // All the cards at every level: the other endings are the fun of it.
  explore.LEVELS.forEach((level) => assert.equal(explore.makeStep("resring", level, seeded(1)).cards.length, 3));
});

test("what could hurt a child says so, and nothing is told that is only sometimes true", () => {
  const text = (id) => { const row = explore.byId(id); return Object.values(row.ends).concat(row.now, row.why).join(); };
  assert.match(text("resnails"), /真的釘子要請大人撿/);
  assert.match(text("reswell"), /井很危險，不要自己靠近/);
  rows.forEach((row) => assert.doesNotMatch(text(row.id), /只(會|能)?吸鐵|一定|都不會/, row.id));
  rows.forEach((row) => assert.ok(new Set(sources[row.id].sources.map((one) => one.url)).size >= 2, row.id));
});

test("never two in a round; the first round has one, every second round a new one, then about every fourth", () => {
  explore.LEVELS.forEach((level) => {
    const mine = rows.filter((row) => level.slots.includes(row.level)).length;
    for (let seed = 1; seed <= 12; seed += 1) {
      const rng = seeded(seed);
      const state = { met: [], known: [], times: {} };
      const asked = [];
      const came = [];
      for (let round = 0; round < 44; round += 1) {
        const ids = explore.makeRound(level.id, state, rng).steps.map((step) => step.id);
        const games = ids.filter(explore.isRescue);
        assert.ok(games.length <= 1, `${ids}`);
        if (round === 0) assert.equal(ids[0], games[0], "a child who never played it finds it at once");
        games.forEach((id) => {
          if (asked.includes(id)) assert.ok(asked.length - asked.lastIndexOf(id) > 100, `${id} again too soon`);
          came.push([round, id]);
        });
        ids.forEach((id) => { asked.push(id); state.times[id] = asked.length; });
        state.met = Array.from(new Set(state.met.concat(ids)));
        state.known = state.met.slice();
      }
      const fresh = came.slice(0, mine);
      assert.deepEqual(fresh.map(([round]) => round), fresh.map((_, i) => i * 2), `level ${level.id}`);
      assert.equal(new Set(fresh.map(([, id]) => id)).size, mine);
      const gaps = came.slice(mine).map(([round], i) => round - came[mine + i - 1][0]);
      assert.ok(gaps.length >= 3 && gaps.every((gap) => gap >= 4), `${gaps}`);
    }
  });
});
