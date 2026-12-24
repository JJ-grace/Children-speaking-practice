// TY, 2026-12-24: 「為什麼練習說話中 找圖片 兔子 書包 湯會持續重複出題」「台語水果也會重複 香蕉 芒果 橘子
// 才剛玩完沒多久 又重複出題」: what was just asked waits, and the ones asked longest ago come first.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const data = require("../js/data.js");
const daily = require("../js/daily.js");
const played = require("../js/played.js");
const games = require("../js/word-games.js");
const moles = require("../js/moles.js");
const taigi = require("../js/taigi.js");
const english = require("../js/english.js");
const zhuyin = require("../js/zhuyin.js");
const { createStore } = require("../js/store.js");
const manifest = require("../audio/manifest.json").byText;
const repo = path.join(__dirname, "..");

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Play `rounds` rounds and give the fewest rounds between two times of the same key.
// next(state, times, rng) returns the round's keys; state is the unit's own.
function smallestGap(list, rounds, seed, next) {
  const rng = seeded(seed);
  const last = {};
  let book = {};
  let gap = Infinity;
  const state = {};
  for (let r = 0; r < rounds; r += 1) {
    const keys = next(state, played.times(book, list), rng);
    keys.forEach((key, k) => {
      if (last[key] !== undefined) gap = Math.min(gap, r - last[key]);
      last[key] = r;
      book = played.note(book, list, [key], (1000 + r * 60 + k) * 1000);
    });
  }
  return gap;
}

test("order: never asked and long ago first, at random; the half asked most recently waits, oldest first", () => {
  const box = { a: 10, b: 20, c: 30 };
  for (let seed = 1; seed < 40; seed += 1) {
    const out = played.order(["a", "b", "c", "d", "e", "f"], box, seeded(seed));
    assert.deepEqual(out.slice(0, 3).sort(), ["d", "e", "f"]);
    assert.deepEqual(out.slice(3), ["a", "b", "c"]);
  }
  assert.deepEqual(played.order(["a", "b"], { a: 5, b: 9 }, seeded(1)), ["a", "b"]);
  assert.deepEqual(played.times(null, "game"), {});
  assert.deepEqual(played.times({ game: ["x"] }, "game"), {});
  assert.deepEqual(played.note(undefined, "game", ["湯"], 5000), { game: { 湯: 5 } });
  assert.equal(played.note({ game: { 湯: 9 } }, "game", ["湯"], 5000).game.湯, 9, "a slow clock never makes a word older");
});

test("聽聽看找圖 and 翻牌配對 draw from over a thousand recorded picture words", () => {
  assert.ok(data.gameWords.length > 1000);
  const easy = data.gameWords.filter((word) => word.everyday);
  assert.ok(easy.length > 380 && easy.length < 500);
  ["兔子", "書包", "蘋果"].forEach((text) => assert.ok(easy.some((word) => word.text === text), text));
  ["雉雞", "銼刀", "鱉"].forEach((text) => assert.ok(!easy.some((word) => word.text === text), text));
  data.gameWords.forEach((word) => {
    assert.ok(manifest[word.text] && fs.existsSync(path.join(repo, manifest[word.text])), `${word.text} is recorded`);
    assert.ok(fs.existsSync(path.join(repo, "img", `${word.pic}.webp`)), `${word.text} has a picture`);
  });
});

test("聽聽看找圖: three words, three different pictures each, none of which could also be the answer", () => {
  for (let seed = 1; seed <= 150; seed += 1) {
    const level = 1 + (seed % 3);
    const rounds = games.listenRounds(data.gameWords, { rng: seeded(seed), level, alike: zhuyin.lookAlike });
    assert.equal(rounds.length, 3);
    const shown = rounds.flatMap((round) => round.cards.map((item) => item.text));
    assert.equal(new Set(shown).size, 9, shown.join(" "));
    rounds.forEach((round) => {
      assert.ok(round.cards.some((item) => item.text === round.say));
      if (level < 3) round.cards.forEach((item) => assert.ok(data.gameWords.find((word) => word.text === item.text).everyday, item.text));
      if (level === 1) round.cards.forEach((item) => assert.ok(Array.from(item.text).length <= 2, item.text));
      round.cards.forEach((a) => round.cards.forEach((b) => {
        if (a === b) return;
        assert.ok(!zhuyin.lookAlike(a.pic.replace("zhuyin/", ""), b.pic.replace("zhuyin/", "")), `${a.text} ${b.text}`);
        assert.ok(!Array.from(a.text).some((ch) => ch !== "子" && b.text.includes(ch)), `${a.text} ${b.text}`);
      }));
    });
  }
});

test("the small games: a word played does not come back for a very long time, and today's other answers stay out", () => {
  const opts = (times, rng) => ({ times, rng, level: 1, alike: zhuyin.lookAlike });
  assert.ok(smallestGap("game", 200, 1, (s, times, rng) => games.listenRounds(data.gameWords, opts(times, rng)).map((r) => r.say)) >= 50);
  assert.ok(smallestGap("game", 200, 2, (s, times, rng) => games.matchWords(data.gameWords, opts(times, rng)).map((w) => w.text)) >= 80);
  assert.ok(smallestGap("game", 200, 3, (s, times, rng) => [games.jumpWord(data.words, opts(times, rng))]) === Infinity);
  assert.ok(smallestGap("game", 60, 4, (s, times, rng) => moles.makeRounds(data.words, { times, rng }).map((r) => r.target.text)) >= 4, "打地鼠: 45 groups, 5 a game");
  const avoid = data.gameWords.filter((word) => word.everyday).slice(0, 300).map((word) => word.text);
  games.listenRounds(data.gameWords, { rng: seeded(3), avoid }).forEach((round) => assert.ok(!avoid.includes(round.say)));
  assert.equal(daily.answerKey(data, data.wordsById.apple), "蘋果");
});

const everyDeck = () => taigi.DECK_ORDER.reduce((p, deck) => Object.assign(p, { [deck]: taigi.DECKS[deck].items.map((e) => e.key) }), { next: "fruits" });

test("學台語 簡單: a round left halfway does not bring the same words back (香蕉、芒果、橘子)", () => {
  // Every 水果 card met, and each round left before its end, so `next` never moves.
  const progress = everyDeck();
  let book = {};
  const first = taigi.pickRound(progress, seeded(1), played.times(book, "taigi"));
  assert.equal(first.deck, "fruits");
  book = played.note(book, "taigi", first.keys, 1000e3);
  const seen = new Set(first.keys);
  for (let r = 1; r < taigi.DECK_ORDER.length; r += 1) {
    const round = taigi.pickRound(progress, seeded(r), played.times(book, "taigi"));
    round.keys.forEach((key) => assert.ok(!seen.has(key), `${key} again in round ${r}`));
    book = played.note(book, "taigi", round.keys, (1000 + r * 60) * 1000);
    round.keys.forEach((key) => seen.add(key));
  }
  // New cards still come first, in order, in the deck whose turn it is.
  const some = taigi.cleanProgress({ next: "fruits", fruits: ["弓蕉", "蘋果"] });
  assert.deepEqual(taigi.pickRound(some, seeded(1), { 弓蕉: 5, 蘋果: 6 }).keys, ["西瓜", "王梨", "葡萄"]);
});

test("學台語 中等/困難: a card met does not come back within five rounds", () => {
  [2, 3].forEach((level) => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const gap = smallestGap("taigi", 60, seed, (s, times, rng) => {
        const round = taigi.pickMixed(s.p, level, rng, s.last, times);
        s.p = taigi.finishRound(taigi.cleanProgress(s.p), round);
        s.last = round.keys;
        return round.keys;
      });
      assert.ok(gap >= 5, `level ${level} seed ${seed}: ${gap}`);
    }
    const all = everyDeck();
    assert.ok(smallestGap("taigi", 120, level, (s, times, rng) => taigi.pickMixed(all, level, rng, null, times).keys) >= 40, "all 305 met");
  });
});

test("認識注音: a symbol waits four rounds, one the child cannot say yet too", () => {
  const syms = zhuyin.SYMBOLS.map((row) => row.sym);
  [[], syms, syms.filter((sym) => !"ㄖㄓㄔ".includes(sym))].forEach((known, k) => {
    [1, 2, 3].forEach((level) => {
      const gap = smallestGap("zhuyin", 80, 10 * k + level, (s, times, rng) => zhuyin.pickRound(level, rng, known, times).syms);
      assert.ok(gap >= 4, `known ${known.length} level ${level}: ${gap}`);
    });
  });
});

test("學英文: 26 letters and 10 numbers; letters wait four of their rounds, numbers one", () => {
  const all = english.LETTERS.concat(english.NUMBER_SYMS);
  const known = all.filter((sym) => !"QXZ".includes(sym));
  assert.ok(smallestGap("english", 80, 1, (s, times, rng) => english.pickRound("letters", all, known, rng, times).syms) >= 4);
  assert.ok(smallestGap("english", 80, 2, (s, times, rng) => english.pickRound("numbers", all, known, rng, times).syms) >= 2);
  [2, 3].forEach((level) => {
    const gap = smallestGap("english", 80, level, (s, times, rng) => {
      const round = english.pickMixed(level, all, rng, s.last, times);
      s.last = round.syms;
      return round.syms;
    });
    assert.ok(gap >= 3, `level ${level}: ${gap}`);
  });
});

test("the app saves a word when it is asked, and the record survives a reload", () => {
  const app = fs.readFileSync(path.join(repo, "js", "app.js"), "utf8");
  ["zhuyin", "english", "taigi"].forEach((list) => {
    assert.match(app, new RegExp(`noteStep\\(\\w+, "${list}"`), list);
    assert.match(app, new RegExp(`playedTimes\\("${list}"\\)`), list);
  });
  const bag = {};
  const box = { getItem: (k) => (k in bag ? bag[k] : null), setItem: (k, v) => { bag[k] = String(v); }, removeItem: (k) => { delete bag[k]; } };
  const store = createStore(box);
  store.ensureProfiles();
  store.setActive(store.addProfile("小明", "🍊").id);
  assert.deepEqual(store.loadMeta().played, {});
  store.saveMeta(Object.assign(store.loadMeta(), { played: { taigi: { 弓蕉: 7 } } }));
  assert.deepEqual(store.loadMeta().played, { taigi: { 弓蕉: 7 } });
});
