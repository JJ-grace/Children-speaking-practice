(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./zhuyin.js") : root.BOBO.zhuyin, inNode ? require("./zy-look.js") : root.BOBO.zyLook);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyPond = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (zhuyin, look) {
  // 走迷宮, one kind of question of 認識注音 at 簡單 (TY, 2027-01-02: 「或是走迷宮」): a pond full of stones, each with a symbol.
  // Only the stones with the asked symbol lead across, one next to the other; the others look like it. So the way can only be
  // found by looking at every symbol. (The maze of 學數學, js/math-space.js, has walls; this one has none.)
  // A wrong stone is the back of an animal that swims off with a splash, another one for each of the three other symbols.
  const COLS = 4;
  const ROWS = 5; // row 0 is at the far bank, with the chest; the pet stands on the bank below row 4
  const LONG = [7, 9]; // stones on the way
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
  // Right for 答題正確率 with one wrong stone at most, a coin with two.
  const OWN = 1;
  const COIN = 2;
  const SHOW_AT = 2; // after so many wrong stones at one place the next right one lights up

  const askLine = (sym) => `跟著${sym}走，走到寶箱那裡。`;
  const LINES = {
    how: "用手指一塊一塊滑過去。", // only the first time
    there: "走到了！",
  };
  const wrongLines = (sym, other) => [zhuyin.isThis(other), `再找找${sym}。`];
  const rightLines = (sym) => [LINES.there, zhuyin.keyLine(sym)];

  // stones: the symbol on each of the 20, from the far left of the far bank; way: the right ones in order.
  function make(sym, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const way = WAYS[Math.floor(rand() * WAYS.length)];
    const others = Array.from(look.NEAR[sym]);
    let bag = [];
    const stones = Array.from({ length: COLS * ROWS }, (_, at) => {
      if (way.includes(at)) return sym;
      if (!bag.length) bag = zhuyin.shuffle(others, rng);
      return bag.pop();
    });
    return { type: "pond", sym, stones, way, animals: Object.fromEntries(others.map((one, i) => [one, ANIMALS[i]])), ask: [askLine(sym)] };
  }
  look.add("pond", (round, sym, rng) => make(sym, rng));

  const lines = () => Object.values(LINES).concat(zhuyin.SYMBOLS.map((one) => askLine(one.sym))).map((text) => ({ text, spoken: zhuyin.spoken(text) }));

  return { COLS, ROWS, LONG, WAYS, ANIMALS, OWN, COIN, SHOW_AT, LINES, near, row, askLine, wrongLines, rightLines, make, lines };
});
