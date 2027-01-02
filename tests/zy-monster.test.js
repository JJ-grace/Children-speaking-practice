// 挑食怪獸 of 認識注音 (js/zy-monster.js, js/zy-monster-art.js, js/zy-monster-play.js): TY, 2027-01-02, 「四個都畫」, then 「123」.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const M = require("../js/zy-monster.js");
const art = require("../js/zy-monster-art.js");
const zhuyin = require("../js/zhuyin.js");
const house = require("../js/zy-house.js");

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
function games(fn, times = 400) {
  const rng = seeded(9);
  [1, 2, 3].forEach((level) => { for (let i = 0; i < times; i += 1) fn(M.make(level, zhuyin.pickRound(level, rng).syms, {}, rng, i % 2 === 0), level, i % 2 === 0); });
}

test("everything the belt brings begins with its symbol, is a picture word of 認識注音 and there only once", () => {
  assert.equal(new Set(M.THINGS.map((one) => one.word)).size, M.THINGS.length);
  M.THINGS.forEach((one) => {
    assert.ok(one.pic && one.spell, one.word);
    assert.equal(one.spell[0], one.sym, `${one.word} ${one.spell}`);
    assert.ok(fs.existsSync(path.join(root, "img/zhuyin", `${one.pic}.webp`)), one.pic);
    // The same word in 拼注音蓋房子 was read in 簡編本 too.
    const row = house.BY_WORD[one.word];
    if (row) assert.deepEqual([row.spell, row.pic], [one.spell, one.pic]);
  });
  M.SYMS.forEach((sym) => assert.ok(M.thingsOf(sym).length >= 8, sym));
});

test("nothing a child should not put in its mouth, no animal and nobody", () => {
  const bad = /電池|彈珠|珠子|硬幣|錢|鈕扣|扣子|磁鐵|藥|剪刀|刀|針$|打火|火柴|肥皂|洗衣粉|膠|氣球$|貼紙|黏土|蠟筆|塑膠袋/;
  M.THINGS.forEach((one) => assert.ok(!bad.test(one.word) || ["指南針", "熱氣球"].includes(one.word), one.word));
  ["貓", "狗", "爸爸", "醫生", "鳥籠", "狗屋", "馬車"].forEach((word) => assert.ok(!M.THINGS.some((one) => one.word === word), word));
});

test("a game: as many as its level says, enough to tap and enough to leave, and the asked sound in no other word", () => {
  const seen = new Set();
  games((step, level, fresh) => {
    const rule = M.RULES[level];
    assert.equal(step.things.length, rule.good + rule.other);
    assert.equal(new Set(step.things.map((one) => one.pic)).size, step.things.length);
    assert.equal(step.syms.length, level === 3 ? 2 : 1);
    step.syms.forEach((sym) => seen.add(`${level}${sym}`));
    const mine = step.things.filter((one) => one.sym === step.sym);
    assert.equal(mine.length, rule.good);
    if (level === 3) {
      step.things.forEach((one) => assert.ok(M.wants(step, one) >= 0, "everything is for one of the two"));
      const [a, b] = step.syms;
      assert.ok(!M.together(M.TOO_CLOSE, a, b), `${a}${b}`);
      step.things.forEach((one) => assert.ok(!one.spell.includes(one.sym === a ? b : a), `${one.word} ${a}${b}`));
    } else {
      step.things.filter((one) => one.sym !== step.sym).forEach((one) => {
        assert.equal(M.wants(step, one), -1);
        assert.ok(!one.spell.includes(step.sym) && !M.together(M.TOO_CLOSE, one.sym, step.sym), `${one.word} beside ${step.sym}`);
        if (level === 1) assert.ok(!M.together(M.PAIRS, one.sym, step.sym), `${one.word} beside ${step.sym}`);
      });
    }
    if (fresh) assert.equal(step.things[0].sym, step.sym, "the very first one can be eaten");
    step.things.forEach((_, i) => { if (i > 1) assert.ok(new Set([i - 2, i - 1, i].map((k) => step.things[k].sym === step.sym)).size > 1, "never three of a kind in a row"); });
  });
  [1, 2, 3].forEach((level) => M.SYMS.forEach((sym) => assert.ok(seen.has(`${level}${sym}`), `${level}${sym}`)));
});

test("whoever taps everything, nothing, or anything gets no coin, or hardly ever; a child with a slip or two does", () => {
  const rng = seeded(4);
  const tries = 4000;
  [1, 2, 3].forEach((level) => {
    const { good, other } = M.RULES[level];
    if (level < 3) {
      assert.ok(other > M.COIN, "everything tapped");
      assert.ok(good > M.COIN, "nothing tapped");
    }
    let paid = 0;
    let own = 0;
    for (let i = 0; i < tries; i += 1) {
      let slips = 0;
      for (let k = 0; k < good + other; k += 1) slips += rng() < 0.5 ? 1 : 0;
      paid += slips <= M.COIN ? 1 : 0;
      own += slips <= M.OWN ? 1 : 0;
    }
    assert.ok(paid / tries < 0.17 && own / tries < 0.05, `${level}: ${paid / tries} ${own / tries}`);
  });
});

test("the symbol and the words that were there last wait", () => {
  const rng = seeded(2);
  const times = {};
  const asked = [];
  for (let i = 1; i <= 60; i += 1) {
    const step = M.make(2, [], times, rng);
    asked.push(step.sym);
    step.syms.concat(step.things.map((one) => one.word)).forEach((key) => { times[key] = i; });
  }
  asked.forEach((sym, i) => assert.ok(!asked.slice(Math.max(0, i - 8), i).includes(sym), `${sym} again after ${i}`));
  const step = M.make(1, ["ㄚ", "ㄍ"], {}, rng);
  assert.equal(step.sym, "ㄍ", "one of the round's own symbols when there are words for it");
});

test("it takes the place of two questions of the round and comes first when it is new", () => {
  const rng = seeded(6);
  [1, 2, 3].forEach((level) => {
    for (let i = 0; i < 60; i += 1) {
      const round = zhuyin.pickRound(level, rng);
      const plain = zhuyin.randomSteps(round, rng, level, []);
      const step = M.make(level, round.syms, {}, rng);
      const fresh = M.into(plain, step, true, rng);
      const later = M.into(plain, step, false, rng);
      [fresh, later].forEach((steps) => {
        assert.equal(steps.length, plain.length - 1);
        assert.equal(steps.filter((one) => one.type === "monster").length, 1);
        ["meet", "say", "trace"].forEach((type) => assert.equal(steps.filter((one) => one.type === type).length, plain.filter((one) => one.type === type).length, type));
      });
      assert.equal(fresh.find((one) => one.type !== "meet").type, "monster");
      assert.ok(later.findIndex((one) => one.type === "monster") < later.findIndex((one) => one.type === "say"));
    }
  });
  assert.ok(!M.ready({ zhuyinWords: [] }) && !M.ready(null) && M.ready({ zhuyinWords: ["a", "b", "c", "d"] }));
});

test("every line is recorded, the symbol the way TY chose; 中等 and 困難 do not say it", () => {
  const clips = JSON.parse(read("audio/manifest.json")).byText;
  M.lines().forEach(({ text }) => assert.ok(clips[text] && fs.existsSync(path.join(root, clips[text])), text));
  M.THINGS.forEach((one) => assert.ok(clips[one.word], one.word));
  assert.equal(M.lines().find((line) => line.text === "開頭是ㄅ。").spoken, "開頭是{~ㄅ}。");
  const known = new Set(M.lines().map((line) => line.text));
  games((step, level) => [true, false].forEach((first) => {
    const said = M.askLines(step, level, first);
    said.forEach((line) => assert.ok(known.has(line), line));
    assert.equal(said.length, first ? 2 : 1, "the rules only the first time");
    assert.equal(/[ㄅ-ㄩ]/.test(said.join("")), level === 1);
  }), 20);
});

test("the drawings: every face, and the mouth is where the things fly to", () => {
  ["grin", "open", "yum", "yuck", "full", "burp"].forEach((face) => {
    const html = art.figure({ face, sym: "ㄅ", color: 1, up: true });
    assert.ok(!/NaN|undefined/.test(html) && html.includes(">ㄅ</text>"), face);
  });
  [1, 2].forEach((count) => art.PLACES[count].forEach((_, i) => {
    const { x, y } = art.mouthOf(count, i);
    assert.ok(x > 40 && x < art.WIDE - 40 && y > 80 && y < art.FLOOR);
  }));
});

test("the app: a new child's next round has it, also when a house would be due, and its files are loaded", () => {
  const src = read("js/app.js");
  assert.match(src, /const fresh = monster && !hsKnows\("monster"\);\s+if \(hsTurn\(\) && !fresh\)/);
  const html = read("index.html");
  const at = (name) => html.indexOf(`js/${name}.js`);
  assert.ok(at("zhuyin") < at("zy-monster") && at("stack-zoo") < at("zy-monster-art") && at("zy-monster-play") > 0 && at("zy-monster-play") < at("app"));
  assert.ok(html.includes("css/monster.css"));
  assert.ok(require("../js/played.js").LISTS.includes("monster"));
});
