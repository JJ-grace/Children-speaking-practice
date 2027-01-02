// The games of 學數學 in js/math-memory.js: 聽指令做 and 幫忙買東西 (TY, 2026-12-31: 「1 和 2」), beside 亮燈順序 of js/math-games.js.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const memory = require("../js/math-memory.js");
const art = require("../js/math-memory-art.js");
const show = require("../js/math-show.js");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function many(key, fn, times = 80) {
  const rng = seeded(31);
  math.LEVELS.forEach((level) => { for (let i = 0; i < times; i += 1) fn(memory.make(key, math.maker(rng, {}), level, i % 20 === 0), i % 20 === 0 ? 1 : level.id); });
}
const both = (fn, times) => ["follow", "shop"].forEach((key) => many(key, fn, times));

test("more to remember at each level, every thing has a name of its own, and nothing is asked twice", () => {
  const seen = new Set();
  both((step, level) => {
    assert.deepEqual([step.n, step.things.length], { follow: { 1: [2, 6], 2: [3, 9], 3: [4, 9] }, shop: { 1: [2, 6], 2: [3, 9], 3: [4, 12] } }[step.key][level]);
    assert.equal(new Set(step.things.map(memory.thingName)).size, step.things.length);
    assert.equal(new Set(step.order).size, step.n);
    assert.ok(step.order.length === step.n && step.order.every((at) => step.things[at]));
    seen.add(JSON.stringify([step.things, step.order]));
  });
  assert.ok(seen.size > 400, String(seen.size));
});

test("聽指令做: an animal and a toy are always among the steps, and the color of the toy has to be remembered", () => {
  many("follow", (step) => {
    const asked = step.order.map((at) => step.things[at]);
    assert.ok(asked.some((one) => one.toy) && asked.some((one) => one.pic));
    asked.filter((one) => one.toy).forEach((one) => assert.ok(step.things.some((other) => other.toy === one.toy && other.color !== one.color), "the same toy in another color is there"));
  });
});

test("the words: 先, 再, 然後, 最後, and a list with 和 before the last", () => {
  const things = [{ pic: "dog" }, { toy: "ball", color: "red" }, { pic: "frog" }, { toy: "car", color: "blue" }];
  const said = (n) => memory.ask({ key: "follow", type: "follow", things, order: [0, 1, 2, 3].slice(0, n), n }).join("");
  assert.equal(said(2), "先點小狗，再點紅色的球。");
  assert.equal(said(3), "先點小狗，再點紅色的球，最後點青蛙。");
  assert.equal(said(4), "先點小狗，再點紅色的球，然後點青蛙，最後點藍色的車子。");
  const buy = { key: "shop", type: "shop", things: [{ pic: "apple" }, { pic: "fish" }, { pic: "milk" }], order: [0, 1, 2], n: 3 };
  assert.equal(memory.ask(buy).join(""), "記住要買什麼，先拿哪一個都可以。請幫我買蘋果，魚，和牛奶。");
});

test("the order counts in 聽指令做 and not in 幫忙買東西", () => {
  both((step) => {
    const [first, second] = step.order;
    assert.ok(memory.fits(step, [], first) && memory.fits(step, [first], second));
    assert.equal(memory.fits(step, [], second), step.key === "shop");
    assert.ok(!memory.fits(step, [], step.things.findIndex((_, i) => !step.order.includes(i))));
  }, 20);
});

test("while the child remembers, neither the words nor a mark on the screen tell what it was", () => {
  both((step) => {
    const names = step.order.map((at) => memory.thingName(step.things[at]));
    [memory.askText(step), memory.turnLine(step)].forEach((line) => assert.ok(!names.some((name) => line.includes(name)) && line.length <= 16, line));
    const blank = (html) => html.replace(/data-value="\d+"/g, "");
    ["look", "turn"].forEach((stage) => {
      const drawn = art.recallBoard(step, { stage, on: [] });
      assert.ok(!/ex-no|mm-tick|mm-tile on|mm-tile ok|wk-put"><(img|svg)/.test(drawn));
      // Drawn the same whatever was asked for.
      const other = Object.assign({}, step, { order: step.things.map((_, i) => i).filter((i) => !step.order.includes(i)).slice(0, step.n) });
      if (other.order.length === step.n) assert.equal(blank(art.recallBoard(other, { stage, on: [] })), blank(drawn));
    });
  }, 20);
  // The door of the shop hides the shelves until all was said.
  assert.match(read("css/app.css"), /\.mt-shop-game:not\(\.look\) \.sh-door \{ transform: translateY\(-101%\); \}/);
});

test("large enough for a finger at iPhone SE", () => {
  both((step) => {
    const sizes = [...art.recallBoard(step, { stage: "turn", on: [] }).matchAll(/width:([\d.]+)%;height:([\d.]+)%/g)];
    assert.equal(sizes.length, step.things.length);
    sizes.forEach(([, w, h]) => assert.ok((w / 100) * 337 >= 44 && (h / 100) * 327 >= 44, `${w} ${h}`));
  }, 10);
});

test("a miss says all of it again, part by part, and marks each thing as it is said", () => {
  both((step) => {
    const says = { answer: memory.answer(step), show: memory.show(step) };
    const scenes = show.movie(step, says, true);
    assert.deepEqual(scenes.flatMap((scene) => scene.say || []), [...memory.parts(step), ...memory.answer(step)]);
    scenes.filter((scene) => scene.set.count).forEach((scene, i) => assert.ok(scene.set.count === i + 1 && scene.say[0].includes(memory.thingName(step.things[step.order[i]]))));
    const last = art.scene(step, show.last(step, says));
    step.order.forEach((at, i) => {
      const tile = last.match(new RegExp(`<button[^>]*data-value="${at}"[^]*?</button>`))[0];
      assert.ok(tile.includes("mm-tile on ok") && tile.includes(step.key === "shop" ? "mm-tick" : `<b class="ex-no">${i + 1}</b>`));
    });
    assert.equal((last.match(/mm-tile on ok/g) || []).length, step.n);
    assert.ok(show.lasts(step, says, false) < 3000, "a right answer is not told slowly");
  }, 10);
});

test("after the first miss the lights or the words come once more, and the words tell nothing that was not said before", () => {
  many("wake", (step) => assert.deepEqual(memory.againLines(step), ["再看一次燈亮的順序。"]), 10);
  both((step) => assert.deepEqual(memory.againLines(step), ["再聽一次。", ...memory.parts(step)]), 10);
  // For a moment the child sees what was tapped: the shop is still open, and the one tapped wrongly is marked.
  both((step) => {
    const other = step.things.findIndex((_, i) => !step.order.includes(i));
    const drawn = art.recallBoard(step, { stage: "miss", on: [step.order[0]], missed: other });
    assert.ok(drawn.includes(`-game miss`) && (drawn.match(/mm-tile missed/g) || []).length === 1 && (drawn.match(/mm-tile on/g) || []).length === 1);
    assert.ok(!/ex-no|mm-tick|mm-tile ok/.test(drawn), "nothing tells which ones are right");
  }, 10);
  // The first miss never goes to the page that explains it, and it does not count as right at the first try.
  const app = read("js/app.js");
  assert.match(app, /if \(mt\.wrongs\) \{ mtReveal\(mt, step, "no", false\); return; \}\n\s+mt\.wrongs = 1;/);
  assert.match(app, /!mt\.wrongs && recall\.peeks <= mathGames\.PEEKS, true\)/);
});

test("the three memory games take turns, at most one a round, about every third round at 簡單 and every second one later", () => {
  [1, 2, 3].forEach((level) => {
    const rng = seeded(level);
    const st = { met: math.KEYS.slice(), known: ["add-ok1", "add-ok2"], times: {}, deck: "count" };
    const at = {};
    const rounds = 150;
    for (let i = 0; i < rounds; i += 1) {
      const round = math.makeRound(level, st, rng);
      const games = round.steps.filter(memory.isMemory);
      assert.ok(games.length <= 1);
      games.forEach((step) => { at[step.key] = (at[step.key] || 0) + 1; });
      round.steps.forEach((step) => { st.times[step.key] = 1000 + i; });
      if (round.deck !== "mixed") st.deck = math.nextDeck(round.deck, st.known, st.met);
    }
    const counts = memory.MEMORY_KEYS.map((key) => at[key] || 0);
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 4, counts.join());
    const share = counts.reduce((a, b) => a + b, 0) / rounds;
    assert.ok(level === 1 ? share > 0.25 && share < 0.45 : share > 0.4 && share < 0.7, `level ${level}: ${share}`);
  });
});

test("every line is recorded, and every picture is there", () => {
  const clips = JSON.parse(read("audio/manifest.json")).byText;
  const known = new Set(math.lines());
  both((step) => {
    [memory.prompt(step), memory.answer(step), memory.miss(step), memory.show(step), memory.turnLine(step), memory.againLines(step)].flat().forEach((line) => assert.ok(known.has(line) && clips[line] && fs.existsSync(path.join(root, clips[line])), line));
  }, 60);
  Object.keys(Object.assign({}, memory.ANIMALS, memory.FOODS)).forEach((pic) => assert.ok(fs.existsSync(path.join(root, "img/zhuyin", `${pic}.webp`)), pic));
  ["follow", "shop"].forEach((key) => assert.ok(art.idea(key).startsWith("<svg") && art.board(math.look(key).step).includes("mt-game")));
});
