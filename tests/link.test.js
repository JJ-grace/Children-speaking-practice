// 連連看 (js/link.js, js/link-art.js, js/link-play.js): TY, 2027-01-02, 「或是連連看」.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
require("../js/zy-pond.js");
const L = require("../js/link.js");
const K = require("../js/zy-look.js");
const Z = require("../js/zhuyin.js");
const art = require("../js/link-art.js");
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const clips = JSON.parse(read("audio/manifest.json")).byText;
const has = (line) => assert.ok(clips[line] && fs.existsSync(path.join(root, clips[line])), line);
const ALL = Z.SYMBOLS.map((one) => one.sym);
const word = (sym) => Z.BY_SYM[sym].word;

test("認識注音: no symbol stands anywhere in the word of another picture, so there is one way only", () => {
  let none = 0;
  for (let i = 0; i < 1500; i += 1) {
    const syms = Z.shuffle(ALL).slice(0, 4);
    const step = L.symbols(syms, syms[0]);
    if (!step) { none += 1; continue; }
    assert.ok(step.tops.length >= 3 && step.tops.length <= 4 && step.tops.includes(syms[0]) && step.tops.every((sym) => syms.includes(sym)));
    assert.deepEqual(step.tops.slice().sort(), step.lows.slice().sort());
    assert.ok(step.tops.filter((sym, at) => step.lows[at] === sym).length <= 1, "not every thing right under its balloon");
    step.tops.forEach((a) => step.tops.forEach((b) => { if (a !== b) assert.ok(!Z.SPELL[word(a)].includes(b), `${word(a)} has ${b}`); }));
  }
  assert.ok(none < 400, `${none} of 1500 rounds have no three that go together`);
});

test("whole words count, not only how they begin", () => {
  ["ㄖㄍ", "ㄋㄞ", "ㄅㄗ", "ㄅㄧ", "ㄕㄡ"].forEach(([a, b]) => assert.ok(L.clash(a, b) && L.clash(b, a), `${a} ${b}`));
  assert.ok(!L.clash("ㄅ", "ㄊ"));
  assert.equal(L.symbols(["ㄋ", "ㄞ", "ㄧ", "ㄅ"], "ㄧ"), null);
});

test("the question never says a symbol; every line is recorded", () => {
  const step = L.symbols(["ㄅ", "ㄊ", "ㄍ", "ㄕ"], "ㄅ");
  assert.deepEqual(Z.stepPrompt(step), ["注音和圖片，連連看！"]);
  L.lines().forEach((line) => { has(line.text); assert.doesNotMatch(line.text, /[ㄅ-ㄩ]/); });
  ALL.forEach((sym) => has(Z.keyLine(sym)));
});

test("it takes its turn with the other two and counts for the level", () => {
  assert.deepEqual(K.KINDS, ["twin", "pond", "link"]);
  assert.deepEqual(K.turn({ twin: 9, pond: 8 }), ["link", "pond", "twin"]);
  assert.equal(Z.roundScore([{ type: "link", own: true }], 1).total, 1);
});

test("a 簡單 round still has ten questions, with two different ones of these", () => {
  for (let i = 0; i < 200; i += 1) {
    const round = { syms: Z.shuffle(ALL).slice(0, 4) };
    const steps = Z.randomSteps(round, undefined, 1, [], K.maker({ twin: 5, pond: 6 }));
    assert.equal(steps.length, 10);
    const looks = steps.filter((step) => K.KINDS.includes(step.type)).map((step) => step.type);
    assert.equal(looks.length, 2);
    assert.notEqual(looks[0], looks[1]);
  }
});

test("the board: everything in the picture, also when it hangs on its balloon", () => {
  [3, 4].forEach((n) => {
    for (let i = 0; i < n; i += 1) {
      const half = art.THING[0] * art.size(n) / 2;
      [art.topSpot(i, n), art.lowSpot(i, n), art.hungSpot(i, n)].forEach(([x]) => assert.ok(x - half >= 0 && x + half <= art.WIDE, `${i} of ${n}`));
      assert.ok(art.ringSpot(i, n)[1] < art.SKY && art.hookSpot(i, n)[1] > art.GRASS);
      assert.ok(art.hungSpot(i, n)[1] + art.THING[1] * art.size(n) / 2 < 300, "the pet has room under it");
    }
  });
  ALL.forEach((sym, i) => assert.doesNotMatch(art.balloon(art.symbol(sym), i) + art.back + art.plate("x") + art.curve([1, 2], [3, 4], true), /NaN|undefined/));
});

test("it is in the page, in the order it needs", () => {
  const html = read("index.html");
  const at = (name) => html.indexOf(`js/${name}.js`);
  assert.ok(at("zy-pond") < at("link") && at("zy-road-art") < at("link-art") && at("link-play") > 0 && at("link-play") < at("app") && at("link-art") < at("app") && html.includes("css/link.css"));
});
