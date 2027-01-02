// 走迷宮 of 認識注音, 簡單 (js/zy-pond.js, js/zy-pond-art.js, js/zy-pond-play.js): TY, 2027-01-02, 「或是走迷宮」.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const P = require("../js/zy-pond.js");
const K = require("../js/zy-look.js");
const Z = require("../js/zhuyin.js");
const art = require("../js/zy-pond-art.js");
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const clips = JSON.parse(read("audio/manifest.json")).byText;
const has = (line) => assert.ok(clips[line] && fs.existsSync(path.join(root, clips[line])), line);
const ALL = Z.SYMBOLS.map((one) => one.sym);

// Every way over stones with the asked symbol, from any stone of the lowest row to any of the far one.
function waysOver(step) {
  const ok = (at) => step.stones[at] === step.sym;
  const out = [];
  const walk = (way) => {
    const here = way[way.length - 1];
    if (P.row(here) === 0) out.push(way);
    for (let to = 0; to < step.stones.length; to += 1) if (ok(to) && P.near(here, to) && !way.includes(to)) walk(way.concat(to));
  };
  for (let col = 0; col < P.COLS; col += 1) { const at = P.COLS * (P.ROWS - 1) + col; if (ok(at)) walk([at]); }
  return out;
}

test("one way only leads across, and on every other stone stands one of two symbols that look alike", () => {
  assert.ok(P.WAYS.length >= 15);
  ALL.forEach((sym) => {
    for (let i = 0; i < 6; i += 1) {
      const step = P.make(sym);
      assert.equal(step.stones.length, P.COLS * P.ROWS);
      assert.deepEqual(waysOver(step), [step.way], `${sym}: ${step.stones.join("")}`);
      assert.ok(step.way.length >= 6 && step.way.length <= 8);
      const others = new Set(step.stones.filter((one) => one !== sym));
      assert.equal(others.size, 2, sym);
      others.forEach((other) => assert.ok(K.NEAR[sym].includes(other) && !P.TOO_CLOSE.some((pair) => pair.includes(sym) && pair.includes(other)), `${sym} ${other}`));
      assert.equal(new Set([...others].map((one) => step.animals[one])).size, 2, "another animal for each");
      Object.values(step.animals).forEach((one) => assert.ok(fs.existsSync(path.join(root, `img/zhuyin/${one}.webp`))));
      // At the first stone and most of the way there is something to choose.
      const choices = step.way.slice(0, -1).filter((at) => step.stones.some((one, k) => P.near(at, k) && one !== sym));
      assert.ok(choices.length >= step.way.length - 2, `${sym}: ${choices.length} of ${step.way.length}`);
    }
  });
});

test("the question says where to begin and where to see the symbol; every line is recorded", () => {
  ALL.forEach((sym) => {
    const step = P.make(sym);
    assert.deepEqual(Z.stepPrompt(step), ["從旗子出發，走到寶箱。", `跟著旗子上的${sym}。`]);
    step.ask.concat(P.rightLines(sym), ...P.othersOf(sym).map((other) => P.wrongLines(sym, other))).forEach(has);
    assert.ok(P.othersOf(sym).length >= 2, sym);
  });
  P.lines().forEach((line) => has(line.text));
  assert.ok(P.lines().some((line) => line.spoken === "跟著旗子上的{~ㄅ}。"));
});

test("it takes its turn after 找一樣的積木 and does not move the level", () => {
  const order = ["twin", "pond"];
  assert.deepEqual(K.KINDS.slice(0, 2), order);
  assert.deepEqual(K.turn({ twin: 9 }).slice(0, 1), ["pond"]);
  assert.equal(Z.roundScore([{ type: "pond", own: true }], 1).total, 0);
});

test("the board: every stone in the water, the pet and the chest in the picture, drawn whole", () => {
  for (let i = 0; i < P.COLS * P.ROWS; i += 1) {
    const [x, y] = art.spot(i);
    assert.ok(x - 41 >= 0 && x + 41 <= art.WIDE && y - 34 >= 46 && y + 34 <= 340, `${i}: ${x} ${y}`);
  }
  P.WAYS.forEach((way) => [art.startSpot(way), art.endSpot(way)].forEach(([x, y]) => assert.ok(x > 30 && x < art.WIDE - 30 && y > 20 && y < art.HIGH - 20)));
  ALL.forEach((sym) => assert.doesNotMatch(art.stone(sym, true) + art.stone(sym, false) + art.flag(sym) + art.back + art.reeds, /NaN|undefined/));
});

test("it is in the page, in the order it needs", () => {
  const html = read("index.html");
  const at = (name) => html.indexOf(`js/${name}.js`);
  assert.ok(at("zy-look") < at("zy-pond") && at("zy-road-art") < at("zy-pond-art") && at("zy-pond-play") > 0 && at("zy-pond-play") < at("app") && at("zy-pond-art") < at("app") && html.includes("css/pond.css"));
});

test("with a game and a tone question in it a 簡單 round still has ten, one of them by the eye", () => {
  const monster = require("../js/zy-monster.js");
  const tone = require("../js/zy-tone.js");
  for (let i = 0; i < 300; i += 1) {
    const round = { syms: Z.shuffle(ALL).slice(0, 4) };
    const plain = Z.randomSteps(round, undefined, 1, [], K.maker({}));
    assert.equal(plain.filter((step) => K.KINDS.includes(step.type)).length, 2);
    const game = monster.into(plain, { type: "monster", sym: "ㄅ" }, false);
    const steps = tone.into(game, 1, {}, undefined, i % 2 === 0);
    const kinds = steps.map((step) => step.type);
    assert.equal(steps.length, 10, kinds.join(" "));
    assert.equal(kinds.filter((kind) => K.KINDS.includes(kind)).length, 1, kinds.join(" "));
    assert.equal(kinds.filter((kind) => ["find", "sym2pic", "tone"].includes(kind)).length, 1, kinds.join(" "));
  }
});
