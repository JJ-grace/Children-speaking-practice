(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./zhuyin.js") : root.BOBO.zhuyin, inNode ? require("./zy-look.js") : root.BOBO.zyLook);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.link = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (zhuyin, look) {
  // 連連看: a line is drawn from each balloon to what belongs to it, which then hangs from the balloon.
  //   認識注音, 簡單  a symbol and the picture it was met with a moment ago (TY, 2027-01-02: 「或是連連看」)
  // js/link-play.js runs the board, js/link-art.js draws it.
  const SHOW_AT = 2; // after so many misses with one balloon what belongs to it lights up
  // Right for 答題正確率 with one miss at most, a coin with two.
  const OWN = 1;
  const COIN = 2;
  const FEW = 3; // pairs; with fewer there is nothing to look for

  const LINES = {
    zhuyin: "注音和圖片，連連看！",
    how: "從氣球畫一條線下來。", // only the first time
    again: "再看一看。",
  };

  // ---------- 認識注音 ----------
  // The pictures are the ones of 聽一聽，跟我說, so the child has seen each pair in this round. No symbol stands anywhere in the word
  // of another one's picture (熱狗 has a ㄍ, 牛奶 a ㄞ), so there is one way only: the question review of 2027-01-02 asked for the whole word.
  const spelled = (sym) => zhuyin.SPELL[zhuyin.BY_SYM[sym].word] || "";
  const clash = (a, b) => spelled(a).includes(b) || spelled(b).includes(a);
  // As many of the round's symbols as go together, with the asked one among them.
  function together(syms, sym) {
    const others = syms.filter((one) => one !== sym);
    let best = [];
    for (let bits = 0; bits < 1 << others.length; bits += 1) {
      const set = [sym].concat(others.filter((_, i) => bits >> i & 1));
      if (set.length > best.length && set.every((a, i) => set.slice(i + 1).every((b) => !clash(a, b)))) best = set;
    }
    return best;
  }
  // At most one stands right under its own balloon.
  function below(tops, rng) {
    let out = zhuyin.shuffle(tops, rng);
    for (let i = 0; i < 20 && out.filter((one, at) => one === tops[at]).length > 1; i += 1) out = zhuyin.shuffle(tops, rng);
    return out;
  }
  function symbols(syms, sym, rng) {
    const set = together(syms, sym);
    if (set.length < FEW) return null;
    const tops = zhuyin.shuffle(set, rng);
    return { type: "link", sym, tops, lows: below(tops, rng), ask: [LINES.zhuyin] };
  }
  look.add("link", (round, sym, rng) => symbols(round.syms, sym, rng));

  const lines = () => Object.values(LINES).map((text) => ({ text, spoken: zhuyin.spoken(text) }));

  return { SHOW_AT, OWN, COIN, FEW, LINES, clash, together, below, symbols, lines };
});
