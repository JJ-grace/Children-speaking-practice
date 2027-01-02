(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./zhuyin.js") : root.BOBO.zhuyin, inNode ? require("./zy-look.js") : root.BOBO.zyLook);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyPond = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (zhuyin, look) {
  // 走迷宮, one kind of question of 認識注音 at 簡單 (TY, 2027-01-02: 「或是走迷宮」): a pond full of stones, each with a symbol.
  // Only the stones with the asked symbol lead across, one next to the other; on the others stand two that look like it. So the way can
  // only be found by looking at every symbol. (The maze of 學數學, js/math-space.js, has walls; this one has none.)
  // A wrong stone is the back of an animal that swims off with a splash, another one for each of the two other symbols.
  // Sixteen stones and two other symbols: twenty and three were too many for a child of four (question review of that evening).
  const COLS = 4;
  const ROWS = 4; // row 0 is at the far bank, with the chest; the pet stands on the bank below the last row
  const LONG = [6, 8]; // stones on the way
  const row = (at) => Math.floor(at / COLS);
  const near = (a, b) => Math.abs(a % COLS - b % COLS) + Math.abs(row(a) - row(b)) === 1;

  // Every way from the near bank to the far one that is on the first and the last row only once and never runs beside itself:
  // there is one way only, and no short cut.
  const WAYS = [];
  function walk(way) {
    const here = way[way.length - 1];
    if (row(here) === 0) { if (way.length >= LONG[0]) WAYS.push(way); return; }
    if (way.length >= LONG[1]) return;
    for (let to = 0; to < COLS * (ROWS - 1); to += 1) {
      if (near(here, to) && !way.some((old) => old === to || (old !== here && near(old, to)))) walk(way.concat(to));
    }
  }
  for (let col = 0; col < COLS; col += 1) walk([COLS * (ROWS - 1) + col]);

  const ANIMALS = ["turtle", "frog", "duck"];
  // Too close for a stone, which is smaller than a block: ㄅ and ㄣ, ㄛ and ㄜ.
  const TOO_CLOSE = ["ㄅㄣ", "ㄛㄜ"];
  const othersOf = (sym) => Array.from(look.NEAR[sym]).filter((one) => !TOO_CLOSE.some((pair) => pair.includes(sym) && pair.includes(one)));
  // Right for 答題正確率 with one wrong stone at most, a coin with two.
  const OWN = 1;
  const COIN = 2;
  const SHOW_AT = 2; // after so many wrong stones at one place the next right one lights up

  // Where to begin and where to see the symbol: the child does not know yet what ㄅ looks like.
  // (A symbol can only be recorded with its own sound at the end of a line: scripts/generate_audio.py.)
  const askLine = (sym) => `跟著旗子上的${sym}。`;
  const LINES = {
    way: "從旗子出發，走到寶箱。",
    how: "用手指一塊一塊滑過去。", // only the first time
    there: "走到了！",
  };
  const wrongLines = (sym, other) => [zhuyin.isThis(other), `再找找${sym}。`];
  const rightLines = (sym) => [LINES.there, zhuyin.keyLine(sym)];

  // stones: the symbol on each, from the far left of the far bank; way: the right ones in order.
  function make(sym, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const way = WAYS[Math.floor(rand() * WAYS.length)];
    const others = zhuyin.shuffle(othersOf(sym), rng).slice(0, 2);
    const animals = zhuyin.shuffle(ANIMALS, rng);
    let bag = [];
    const stones = Array.from({ length: COLS * ROWS }, (_, at) => {
      if (way.includes(at)) return sym;
      if (!bag.length) bag = zhuyin.shuffle(others, rng);
      return bag.pop();
    });
    return { type: "pond", sym, stones, way, animals: Object.fromEntries(others.map((one, i) => [one, animals[i]])), ask: [LINES.way, askLine(sym)] };
  }
  look.add("pond", (round, sym, rng) => make(sym, rng));

  const lines = () => Object.values(LINES).concat(zhuyin.SYMBOLS.map((one) => askLine(one.sym))).map((text) => ({ text, spoken: zhuyin.spoken(text) }));

  return { COLS, ROWS, LONG, WAYS, ANIMALS, TOO_CLOSE, othersOf, OWN, COIN, SHOW_AT, LINES, near, row, askLine, wrongLines, rightLines, make, lines };
});
