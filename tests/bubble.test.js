const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const bubble = require("../js/bubble.js");
const english = require("../js/english.js");
const stack = require("../js/stack.js");
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const manifest = JSON.parse(read("audio/manifest.json")).byText;
const app = read("js/app.js");

test("every word is a card of 學英文, changes one thing, has a picture and every line that is said", () => {
  assert.equal(new Set(bubble.WORDS).size, 24);
  const said = (line) => assert.ok(manifest[line] && fs.existsSync(path.join(__dirname, "..", manifest[line])), line);
  bubble.WORDS.forEach((word) => {
    assert.ok(english.isWord(word) && bubble.kindOf(word), word);
    assert.ok(fs.existsSync(path.join(__dirname, "..", `img/zhuyin/${stack.picOf(word)}.webp`)), word);
    [bubble.askLines([word], true), bubble.hintLines(word), bubble.wrongLines(word), bubble.popLines([word], true), bubble.rightLines(word, ["star"])].flat().forEach(said);
  });
  bubble.lines().forEach(said);
  // The question has no Chinese name in it, the explanation has.
  assert.deepEqual(bubble.askLines(["banana", "star"]), ["我要", "en:banana", "還有", "en:star"]);
  assert.deepEqual(bubble.wrongLines("banana"), ["香蕉是", "en:banana"]);
});

test("every word is drawn", () => {
  globalThis.BOBO = globalThis.BOBO || {};
  require("../js/wear-art.js");
  const art = require("../js/bubble-art.js");
  bubble.PARTS.forEach((part) => bubble.FURS.forEach((fur) => bubble.MOVES.concat("").forEach((move) => {
    const html = art.pet("cat", "x.webp", { part, fur, move });
    assert.doesNotMatch(html, /NaN|undefined/, `${part} ${fur} ${move}`);
    assert.notEqual(html, art.pet("cat", "x.webp", { part: "", fur, move }), part);
    if (move) assert.notEqual(html, art.pet("cat", "x.webp", { part, fur, move: "" }), move);
  })));
  assert.equal(new Set(bubble.FURS.map(art.svgText)).size, bubble.FURS.length);
});

test("an order: new words are met first, one or two a kind; the cards can be told apart; the pet is not turned into what it is", () => {
  [1, 2, 3].forEach((level) => ["cat", "frog", "elephant", "crab", "snake", "horse"].forEach((pet) => {
    for (let i = 0; i < 60; i += 1) {
      const met = bubble.WORDS.filter(() => Math.random() < (i % 7) / 6);
      const { words, steps, say } = bubble.round(level, met, {}, [], null, pet);
      const rule = bubble.ruleOf(level);
      const fresh = steps.filter((step) => step.type === "meet").map((step) => step.sym);
      const game = steps.find((step) => step.type === "bubble");
      assert.ok(fresh.length <= 2 * rule.kinds.length);
      assert.ok(words.every((word) => word !== pet && (met.includes(word) || fresh.includes(word))));
      assert.equal(game.orders.length, bubble.ORDERS);
      game.orders.forEach(({ words: wanted, asks }) => {
        assert.deepEqual(wanted.map(bubble.kindOf), rule.kinds);
        assert.deepEqual(asks.flatMap((ask) => ask.want), wanted);
        assert.equal(asks.length, level === 1 ? 2 : 1);
        asks.forEach(({ want, cards }) => {
          assert.equal(new Set(cards).size, rule.cards);
          assert.ok(want.every((word) => cards.includes(word)) && !cards.includes(pet));
          cards.forEach((a) => cards.forEach((b) => assert.ok(a === b || english.besides(a, b), `${a} beside ${b}`)));
        });
      });
      assert.equal(game.free.flat().length, 6);
      assert.ok(!game.free.flat().includes(pet));
      assert.ok(say.length === bubble.SAY && say.every((word) => words.includes(word)));
    }
  }));
});

test("who knows the words gets three different ones of a kind, those wanted longest ago, and pets it has not had", () => {
  [1, 2, 3].forEach((level) => {
    const times = {};
    const seen = [];
    const used = new Set();
    for (let game = 1; game <= 30; game += 1) {
      const { words, steps } = bubble.round(level, bubble.WORDS, times, seen, null, "cat");
      assert.equal(new Set(words).size, words.length);
      words.forEach((word) => { used.add(word); times[bubble.playKey(word)] = game; });
      steps.find((step) => step.type === "bubble").orders.forEach((order) => { const id = bubble.pairOf(order.words); assert.ok(bubble.isPair(id)); if (!seen.includes(id)) seen.push(id); });
    }
    assert.equal(used.size, level === 3 ? 24 : 16);
    assert.ok(seen.length >= 50, `${seen.length} of 64 in 30 games`);
  });
});

test("it is every fifth game of 學英文, the first time the next one, and comes again when it was not played to the end", () => {
  assert.equal(bubble.turn(undefined), true);
  assert.equal(bubble.turn({ count: 7 }), true);
  const turns = [];
  let saved = { count: 0 };
  for (let i = 0; i < 20; i += 1) {
    const mine = bubble.turn(saved);
    turns.push(mine ? "bubble" : stack.TURNS[saved.count % stack.TURNS.length]);
    saved = mine ? { count: saved.count, bubble: { at: saved.count } } : { count: saved.count + 1, bubble: saved.bubble };
  }
  assert.deepEqual(turns.slice(0, 11), ["bubble", "burger", "animal", "flavor", "monster", "bubble", "burger", "animal", "color", "monster", "bubble"]);
  assert.match(app, /if \(bubbleApi\.turn\(stBox\(\)\)\) bbOpen\(level\); else stOpen\(level\);/);
});

test("the album: every pair has its place, is kept, and goes to the other phones of the family", () => {
  const all = Array.from({ length: bubble.pages() }, (_, n) => bubble.page(n)).flatMap(({ parts, furs }, n) => parts.flatMap((part) => furs.map((fur) => { assert.equal(bubble.pageOf(`${part}+${fur}`), n); return `${part}+${fur}`; })));
  assert.equal(new Set(all).size, 64);
  ["banana", "star+banana", "banana+star+car", "", "x+y"].forEach((id) => assert.ok(!bubble.isPair(id), id));
  assert.match(read("js/store.js"), /bubbleSeen: Array\.isArray/);
  const sync = require("../js/sync.js");
  const a = sync.absorb("meta", null, { bubbleSeen: ["banana+star"] }, "A", 1000);
  const b = sync.absorb("meta", null, { bubbleSeen: ["tree+zebra"] }, "B", 2000);
  assert.deepEqual(sync.value("meta", sync.merge("meta", a, b, 3000)).bubbleSeen.sort(), ["banana+star", "tree+zebra"]);
});
