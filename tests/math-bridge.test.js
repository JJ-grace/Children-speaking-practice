// 幫寵物搭橋 of 學數學 (js/math-bridge.js, js/math-bridge-art.js): TY, 2027-01-02, 「四個都畫」, then 「123」.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const game = require("../js/math-rules.js");
const art = require("../js/math-bridge-art.js");
const show = require("../js/math-show.js");

const B = game.BRIDGE;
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
const every = (fn) => [1, 2, 3].forEach((level) => B.listOf(level).forEach((river) => fn(river, level)));
const sum = (list) => list.reduce((all, n) => all + n, 0);
function many(fn, times = 150) {
  const rng = seeded(7);
  math.LEVELS.forEach((level) => { for (let i = 0; i < times; i += 1) fn(game.make("bridge", math.maker(rng, {}), level), level.id); });
}

test("every river can be filled with the planks that are there, with as many as its level asks for", () => {
  every((river, level) => {
    const ways = B.waysOf(river);
    assert.ok(ways.length >= 1);
    ways.forEach((way) => assert.equal(B.stateOf(river, way), "fits"));
    assert.equal(ways[0].length, level, JSON.stringify(river));
    assert.deepEqual([river.laid.length, river.planks.length], { 1: [1, 3], 2: [0, 4], 3: [0, 5] }[level]);
    // Not every plank is right: at least one way to go wrong.
    assert.ok(river.planks.some((_, i) => !ways.some((way) => way.includes(i))) || ways[0].length < river.planks.length);
  });
  [1, 2, 3].forEach((level) => assert.ok(B.listOf(level).length >= 12, `${level}: ${B.listOf(level).length}`));
});

test("no try gets stuck: whatever lies there, it can be sent over, or one more plank is left to tap", () => {
  every((river) => {
    for (let bits = 1; bits < 1 << river.planks.length; bits += 1) {
      const on = river.planks.map((_, i) => i).filter((i) => (bits >> i) & 1);
      const open = B.openOf(river, on);
      assert.equal(B.stateOf(river, on), open > 0 ? "short" : open < 0 ? "long" : "fits");
      // Short: the go button is there, the pet falls in, and the line says what is missing. Long: it goes by itself.
      if (open) assert.ok(game.lines().includes(B.missLine(river, on)) || !(open < 0 && on.slice(0, -1).every(() => B.openOf(river, on.slice(0, -1)) > 0)), `${JSON.stringify(river)} ${on}`);
    }
  });
});

test("everything that can happen has its line, and it is recorded", () => {
  const clips = JSON.parse(read("audio/manifest.json")).byText;
  const known = new Set(game.lines());
  const said = new Set(Object.values(B.LINES));
  // Every order in which planks can be put down, until the river is full or one is too long.
  const walk = (river, on) => {
    const how = B.stateOf(river, on);
    if (on.length) (how === "fits" ? B.sumLines(river, on) : [B.missLine(river, on)]).forEach((line) => said.add(line));
    if (how !== "short") return;
    river.planks.forEach((_, i) => { if (!on.includes(i)) walk(river, on.concat(i)); });
  };
  every((river) => { walk(river, []); B.riverLines({ rivers: [river] }, 0).forEach((line) => said.add(line)); });
  said.forEach((line) => assert.ok(known.has(line) && clips[line] && fs.existsSync(path.join(root, clips[line])), line));
  known.forEach((line) => assert.ok(clips[line], line));
});

test("the words: how wide the river is, what is missing, and the sum", () => {
  const river = { gap: 7, laid: [], planks: [5, 2, 3, 5] };
  const step = { type: "bridge", key: "bridge", rivers: [river], friend: "dog", right: "yes" };
  assert.equal(game.ask(step).join(""), "幫寵物搭一座橋，木板要剛剛好。這條河有七格。");
  assert.equal(B.missLine(river, [0]), "太短了，還差兩格。");
  assert.equal(B.missLine(river, [0, 2]), "太長了，多了一格。");
  assert.equal(B.sumLines(river, [0, 1]).join(""), "五格，再兩格，剛好七格。");
  assert.equal(B.text(step, { at: 0, stage: "over", on: [0, 1] }), "5 + 2 = 7");
  assert.equal(math.answerLines(step).join(""), B.LINES.done);
  ["play", "splash", "down", "over"].forEach((stage) => assert.ok(B.text({ rivers: [{ gap: 10, laid: [], planks: [3, 3, 4] }] }, { at: 0, stage, on: [0, 1, 2] }).length <= 16));
});

test("three rivers a question, all of another width where there are that many, and never the same planks twice", () => {
  const widths = { 1: 3, 2: 3, 3: 2 };
  many((step, level) => {
    assert.equal(step.rivers.length, B.RIVERS);
    assert.equal(new Set(step.rivers.map((river) => river.gap)).size, widths[level]);
    assert.equal(new Set(step.rivers.map((river) => `${river.gap}:${river.planks.slice().sort()}`)).size, B.RIVERS);
    assert.equal(step.fog, level === 3);
  });
});

test("the planks fit beside the go button, wide enough for a finger, and are as long in the tray as on the river", () => {
  every((river) => {
    const unit = B.unitOf(river.gap);
    const { rows, wide } = B.rowsOf(river.planks, river.gap);
    assert.ok(wide <= B.TRAY && rows.length === 2 && rows.flat().length === river.planks.length);
    river.planks.forEach((n) => assert.ok(B.tileWide(n, unit) >= B.FINGER && B.tileWide(n, unit) >= n * unit));
    assert.ok(B.WIDE - 2 * B.BANK >= river.gap * unit - 0.01);
  });
  // The smallest phone (iPhone SE in Safari, 548 high): the board is 312 wide there.
  assert.ok((B.FINGER * 312) / B.WIDE >= 42);
});

test("what is drawn: the open squares, the numbers in the mist only, and a button for every plank and the way over", () => {
  many((step) => {
    const river = step.rivers[0];
    const html = art.bridgeBoard(step, { at: 0, stage: "play", on: [], pet: "cat" });
    assert.equal((html.match(/class="br-tile"/g) || []).length, river.planks.length);
    assert.equal((html.match(/data-act="mt-go"/g) || []).length, 1);
    assert.ok(!/br-go ready/.test(html), "nothing to walk on yet");
    const open = html.match(/<g class="br-open">(.*?)<\/g>/)[1];
    assert.equal((open.match(/<rect/g) || []).length, step.fog ? 0 : river.gap - sum(river.laid));
    const laid = art.bridgeBoard(step, { at: 0, stage: "play", on: [1], pet: "cat" });
    assert.ok(/br-go ready/.test(laid) && /class="br-take" data-act="mt-plank" data-value="1"/.test(laid) && /br-tile used" data-act="mt-plank" data-value="1"/.test(laid));
    // After a miss the mist is gone and the squares can be counted.
    const clear = art.bridgeBoard(step, { at: 0, stage: "play", on: [], clear: true, pet: "cat" });
    assert.equal((clear.match(/<g class="br-open">(.*?)<\/g>/)[1].match(/<rect/g) || []).length, river.gap - sum(river.laid));
    ["walk", "splash", "up", "down", "tell", "over", "joy"].forEach((stage) => {
      const long = ["up", "down"].includes(stage);
      const on = [0];
      for (let i = 1; long && B.openOf(river, on) >= 0 && i < river.planks.length; i += 1) on.push(i);
      const drawn = art.bridgeBoard(step, { at: 0, stage, on, clear: true, pet: step.friend });
      assert.ok(!/NaN|undefined/.test(drawn), stage);
      assert.ok(!/br-go ready|class="br-take"/.test(drawn), "nothing to tap while the pet is on its way");
    });
    assert.ok(!/NaN|undefined/.test(art.bridgeParty(step, "cat")));
  }, 40);
  B.FRIENDS.concat("owl", "duck", "capybara", "frog").forEach((pet) => assert.ok(fs.existsSync(path.join(root, "img/pets", `${pet}-jump.webp`)), pet));
});

test("the pet stays on the board wherever it goes", () => {
  every((river) => {
    const step = { rivers: [river], friend: "dog" };
    river.planks.forEach((_, i) => {
      const how = B.stateOf(river, [i]);
      (how === "long" ? ["up", "down"] : how === "short" ? ["walk", "splash"] : ["over", "joy"]).forEach((stage) => {
        const at = art.petAt(step, { at: 0, stage, on: [i] });
        assert.ok(at.x >= 10 && at.x <= B.WIDE - 20 && at.y >= 70 && at.y <= 250 && at.ms <= 3000, `${stage} ${JSON.stringify(at)} ${JSON.stringify(river)}`);
      });
    });
  });
});

test("whoever taps anything hardly ever gets the coin for free, and one slip still gets it", () => {
  assert.equal(B.SLIPS, 1);
  const rng = seeded(3);
  const int = (n) => Math.floor(rng() * n);
  [1, 2, 3].forEach((level) => {
    let paid = 0;
    let own = 0;
    for (let i = 0; i < 3000; i += 1) {
      const step = game.make("bridge", math.maker(rng, {}), math.levelOf(level));
      let slips = 0;
      step.rivers.forEach((river) => {
        for (let tries = 0; tries < B.TRIES; tries += 1) {
          const on = [];
          while (B.openOf(river, on) > 0 && on.length < river.planks.length && (!on.length || rng() < 0.6)) { const left = river.planks.map((_, k) => k).filter((k) => !on.includes(k)); on.push(left[int(left.length)]); }
          if (B.stateOf(river, on) === "fits") break;
          slips += 1;
        }
      });
      paid += slips <= B.SLIPS ? 1 : 0;
      own += slips ? 0 : 1;
    }
    assert.ok(paid / 3000 < 0.3 && own / 3000 < 0.07, `level ${level}: ${paid / 3000}, ${own / 3000}`);
  });
});

test("the games with a turn of their own come first, then each in about one round of six, never beside another game, at every level", () => {
  math.LEVELS.forEach((level) => {
    const met = math.KEYS.filter((key) => key !== "bridge");
    for (let seed = 1; seed < 40; seed += 1) assert.equal(math.makeRound(level.id, { met, deck: math.DECKS[seed % math.DECKS.length] }, seeded(seed)).steps.filter((step) => step.key === "bridge").length, 1);
    const rng = seeded(11);
    let had = 0;
    for (let i = 0; i < 1200; i += 1) {
      const round = math.makeRound(level.id, { met: math.KEYS, deck: math.DECKS[i % math.DECKS.length] }, rng);
      const here = round.steps.filter((step) => step.key === "bridge").length;
      assert.ok(round.steps.filter((step) => game.ONCE.includes(step.key)).length <= 1);
      if (level.id > 1) assert.equal(round.steps.length, 8);
      had += here;
    }
    assert.ok(had / 1200 > 0.12 && had / 1200 < 0.22, `${level.id}: ${had / 1200}`);
  });
});

test("the end page only tells the end, and its card opens in 學數學", () => {
  const step = game.make("bridge", math.maker(seeded(1), {}), math.levelOf(2));
  const says = { ask: math.stepPrompt(step), answer: math.answerLines(step) };
  assert.ok(show.lasts(step, says, false) < 4000);
  const look = math.look("bridge");
  assert.ok(look.step.rivers.length === B.RIVERS && look.lines.length);
  assert.match(art.idea("bridge"), /^<svg/);
});

test("the app: rules only the first time, the second miss at a river is shown, and it starts the river again after the app was away", () => {
  const src = read("js/app.js");
  assert.match(src, /includes\("bridge"\)\);\s+mt\.bridge = \{ at: 0, stage: "play"/);
  assert.match(src, /bridge\.riverLines\(step, 0\)\.concat\(fresh \? bridge\.LINES\.how : \[\]\)/);
  assert.match(src, /mtReveal\(mt, step, step\.right, !mt\.slips\.length, mt\.slips\.length <= bridge\.SLIPS\)/);
  const html = read("index.html");
  const at = (name) => html.indexOf(`js/${name}.js`);
  assert.ok(at("math-memory") < at("math-bridge") && at("math-bridge") < at("math-show") && at("math-memory-art") < at("math-bridge-art") && at("math-bridge-art") < at("app"));
  assert.match(read("css/app.css"), /\.mt-bridge \{[^}]*touch-action: manipulation/);
});
