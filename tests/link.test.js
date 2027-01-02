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

const E = require("../js/english.js");
const ABC = E.LETTERS;
const low = (sym) => sym.toLowerCase();

test("學英文: capitals and small letters, three pairs at 簡單 and four later, none that look the same in both sizes", () => {
  [1, 2, 3].forEach((level) => {
    for (let i = 0; i < 400; i += 1) {
      const own = Z.shuffle(ABC).slice(0, 3);
      const step = L.letters(level, own, ABC, {});
      assert.equal(step.tops.length, L.PAIRS[level]);
      assert.deepEqual(step.tops.slice().sort(), step.lows.slice().sort());
      assert.equal(new Set(step.tops).size, step.tops.length);
      assert.ok(step.tops.every((sym) => !"COSVWXZ".includes(sym)), step.tops.join(""));
      assert.ok(step.tops.filter((sym) => "KPUY".includes(sym)).length <= 1, step.tops.join(""));
      assert.ok(!(step.tops.includes("I") && step.tops.includes("L")), step.tops.join(""));
      const alike = step.tops.some((a) => step.tops.some((b) => a !== b && L.mixed(a, b)));
      if (level < 3) assert.ok(!alike, step.tops.join(""));
      else assert.ok(["BD", "PQ", "HN", "MN", "AD"].some((pair) => Array.from(pair).every((sym) => step.tops.includes(sym))), step.tops.join(""));
    }
  });
});

test("學英文: only letters the child has met, the ones of this round first, and nothing when too few go together", () => {
  assert.equal(L.letters(1, ["A", "B", "C"], [], {}), null);
  assert.equal(L.letters(1, ["apple", "1", "banana"], ["2", "cat"], {}), null);
  assert.equal(L.letters(3, ["E", "G", "R"], ["T"], {}), null, "困難 without two that look alike");
  const step = L.letters(1, ["D", "E", "F"], ["A", "B", "C", "D", "E", "F", "apple", "10"], {});
  assert.deepEqual(step.tops.slice().sort(), ["D", "E", "F"]);
  // What was paired lately waits.
  const times = Object.fromEntries("ABDEFGH".split("").map((sym, i) => [L.key(sym), 100 + i]));
  assert.ok(L.letters(1, [], "ABDEFGHMRT".split(""), times).tops.every((sym) => "ABMRT".includes(sym)));
});

test("學英文: it takes the place of one tapped question, every second round or so, and at once the first time", () => {
  let came = 0;
  for (let i = 0; i < 600; i += 1) {
    const level = (i % 3) + 1;
    const round = E.nextRound(level, "letters", ABC, [], null, [], {});
    const plain = E.steps(round, level);
    const step = L.letters(level, round.syms, ABC, {});
    const first = L.into(plain, step, undefined, true);
    assert.equal(first.length, plain.length);
    const kinds = first.map((one) => one.type);
    assert.equal(kinds.filter((kind) => kind === "link").length, 1, kinds.join(" "));
    assert.ok(kinds.includes("trace") && kinds.some((kind) => ["find", "case", "count"].includes(kind)), kinds.join(" "));
    if (L.into(plain, step) !== plain) came += 1;
    assert.equal(L.into(plain, null, undefined, true), plain);
  }
  assert.ok(came > 200 && came < 400, `${came} of 600`);
});

test("學英文: every small letter is drawn in the middle of its basket; its lines are recorded", () => {
  ABC.forEach((sym) => {
    assert.doesNotMatch(art.small(low(sym)) + art.symbol(sym), /NaN|undefined/);
  });
  ["i", "j"].forEach((sym) => assert.match(art.small(sym), /M\d+ \d+h\.1/, "its dot"));
  assert.deepEqual(L.letters(1, [], ABC, {}).ask, ["大寫和小寫，連連看！"]);
  assert.equal(E.roundScore([{ type: "link", own: true }], 1).total, 1);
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
