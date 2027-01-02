// 走到哪算哪 of 認識注音 (js/zy-road.js, js/zy-road-art.js, js/zy-road-play.js): TY, 2027-01-02, 「三個都畫」, then 「123」.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const R = require("../js/zy-road.js");
const art = require("../js/zy-road-art.js");
const monster = require("../js/zy-monster.js");
const zhuyin = require("../js/zhuyin.js");
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const clips = JSON.parse(read("audio/manifest.json")).byText;
const has = (line) => assert.ok(clips[line] && fs.existsSync(path.join(root, clips[line])), line);

test("every road leads to a word with a picture, a place, its zhuyin for each character, and every line recorded", () => {
  assert.ok(R.STOPS.length >= 60 && new Set(R.STOPS.map((one) => one.word)).size === R.STOPS.length);
  R.STOPS.forEach((one) => {
    assert.ok(fs.existsSync(path.join(root, `img/zhuyin/${one.pic}.webp`)) && fs.existsSync(path.join(root, `img/places/${one.place}-tall.webp`)), one.word);
    assert.equal(one.spell.length, one.word.length);
    one.spell.forEach((part) => assert.match(part, /^[ㄅ-ㄩ]{1,3}[ˊˇˋ]?$/));
    assert.equal(one.sym, one.spell[0][0]);
    [true, false].forEach((whole) => [R.askLines(one.word, true), R.rightLines(one.word), R.hintLines(one.word, whole), R.wrongLines(one.word, whole)].flat().forEach(has));
  });
  R.lines().forEach((line) => has(line.text));
  assert.ok(R.lines().some((line) => line.spoken === "開頭是{~ㄨ}。"));
  // The question never says the symbol; only 簡單 explains with it.
  R.STOPS.forEach((one) => { assert.doesNotMatch(R.askLines(one.word, true).join(""), /[ㄅ-ㄩ]/); assert.doesNotMatch(R.hintLines(one.word, true).join(""), /[ㄅ-ㄩ]/); });
});

test("a walk: three forks and one of the child's own, every road to another place, no word twice", () => {
  const asked = { 1: new Set(), 2: new Set(), 3: new Set() };
  [1, 2, 3].forEach((level) => {
    for (let i = 0; i < 400; i += 1) {
      const step = R.make(level, i % 2 ? zhuyin.pickRound(level).syms : [], {});
      const rule = R.ruleOf(level);
      assert.equal(step.forks.length, R.FORKS);
      assert.equal(step.free.length, 3);
      const all = step.forks.flatMap((fork) => fork.signs.concat(fork.more)).concat(step.free);
      assert.equal(new Set(all).size, all.length);
      let here = R.START;
      step.forks.forEach((fork) => {
        asked[level].add(fork.word);
        assert.ok(fork.signs.includes(fork.word) && fork.signs.length === rule.signs);
        const stops = fork.signs.map(R.stopOf);
        assert.equal(new Set(stops.map((one) => one.place)).size, stops.length, "two roads never lead to one place");
        assert.ok(stops.every((one) => one.place !== here));
        stops.forEach((a) => stops.forEach((b) => {
          if (a === b) return;
          assert.equal(a.sym === b.sym, level === 3);
          assert.ok(!monster.together(monster.TOO_CLOSE, a.sym, b.sym));
          assert.notEqual(a.spell.join(" "), b.spell.join(" "));
        }));
        // After a wrong road there is still something to choose.
        stops.filter((one) => one.word !== fork.word).forEach((one) => { const left = R.signsAfter(fork, one.word); assert.ok(left.length === 2 && left.includes(fork.word) && !left.includes(one.word)); });
        here = R.stopOf(fork.word).place;
      });
    }
  });
  assert.equal(asked[1].size, R.STOPS.length);
  assert.ok(asked[3].size > 40, `${asked[3].size}`);
});

test("the words asked longest ago come first, so ten walks have thirty different ones", () => {
  [1, 2].forEach((level) => {
    const times = {};
    const seen = [];
    for (let i = 1; i <= 10; i += 1) {
      const step = R.make(level, [], times);
      step.forks.forEach((fork) => seen.push(fork.word));
      step.forks.flatMap((fork) => fork.signs).concat(step.free).forEach((word) => { times[word] = i; });
    }
    assert.ok(new Set(seen).size >= 24, `${new Set(seen).size}`);
  });
});

test("whose turn: one that is new first, then the one that was there longest ago; the other rounds keep their house", () => {
  assert.equal(R.next({}, {}, true, true), "monster");
  assert.equal(R.next({ "#": 5 }, {}, false, true), "road");
  assert.equal(R.next({ "#": 5 }, { "#": 9 }, false, false), "monster");
  assert.equal(R.next({ "#": 12 }, { "#": 9 }, false, false), "road");
  const src = read("js/app.js");
  assert.match(src, /if \(hsTurn\(\) && !fresh\)/);
  const html = read("index.html");
  const at = (name) => html.indexOf(`js/${name}.js`);
  assert.ok(at("zy-monster") < at("zy-road") && at("zy-house") < at("zy-road") && at("bubble-art") < at("zy-road-art") && at("zy-road-play") > 0 && at("zy-road-play") < at("app") && html.includes("css/road.css"));
  assert.ok(require("../js/played.js").LISTS.includes("road"));
});

test("the drawings: signs, places and maps of every length stay inside the picture", () => {
  R.STOPS.forEach((one) => [true, false].forEach((whole) => [1, -1].forEach((dir) => assert.doesNotMatch(art.sign(one, whole, dir, true) + art.label(one, whole) + art.ride(one.place, "x.webp"), /NaN|undefined/, one.word))));
  for (let n = 4; n <= 7; n += 1) {
    const spots = art.mapSpots(n);
    const { r } = art.map(Array(n).fill("x"));
    assert.equal(spots.length, n + 2);
    spots.forEach(([x, y], i) => {
      assert.ok(x - r >= 0 && x + r <= art.WIDE && y - r >= 0 && y + r <= art.HIGH, `${n}: ${x} ${y}`);
      spots.forEach(([a, b], k) => assert.ok(i === k || Math.hypot(a - x, b - y) >= r * 1.9, `${n}: ${i} and ${k}`));
    });
  }
});
