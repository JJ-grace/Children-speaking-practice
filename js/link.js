(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./zhuyin.js") : root.BOBO.zhuyin, inNode ? require("./zy-look.js") : root.BOBO.zyLook, inNode ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.link = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (zhuyin, look, played) {
  // 連連看: a line is drawn from each balloon to what belongs to it, which then hangs from the balloon.
  //   認識注音, 簡單  a symbol and the picture it was met with a moment ago (TY, 2027-01-02: 「或是連連看」)
  //   學英文          a capital and its small letter (TY, 2027-01-02: 「英文大小寫可以考連連看配對」)
  // js/link-play.js runs the board, js/link-art.js draws it.
  const SHOW_AT = 2; // after so many misses with one balloon what belongs to it lights up
  // Right for 答題正確率 with one miss at most, a coin with two.
  const OWN = 1;
  const COIN = 2;
  const FEW = 3; // pairs; with fewer there is nothing to look for

  const LINES = {
    zhuyin: "注音和圖片，連連看！",
    letters: "大寫和小寫，連連看！",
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

  // ---------- 學英文 ----------
  // Not asked: C O S V W X Z look the same in both sizes. At most one of K P U Y, which nearly do.
  const CLEAR = "ABDEFGHIJLMNQRT";
  const NEARLY = "KPUY";
  // A capital I and a small l are one and the same stroke, so these two never meet.
  const NEVER = ["IL"];
  // Small letters that are easily mixed up: not together at 簡單 and 中等. At 困難 two that really look alike are always there.
  const MIXED = ["bdpq", "adqg", "ijl", "hn", "mn", "nr", "nu", "ft", "ae"];
  const TWINS = ["BD", "PQ", "HN", "MN", "AD"];
  const PAIRS = { 1: 3, 2: 4, 3: 4 };
  const mixed = (a, b) => MIXED.some((group) => group.includes(a.toLowerCase()) && group.includes(b.toLowerCase()));
  const key = (sym) => `case-${sym}`; // how played.js remembers a pair (list "english")
  // own: the letters of this round, which come first; met: the ones the child has met. null: too few go together.
  function letters(level, own, met, times, rng) {
    const n = PAIRS[level] || 3;
    const pool = Array.from(new Set((own || []).concat(met || []))).filter((sym) => CLEAR.includes(sym) || NEARLY.includes(sym));
    const waits = played.order(pool.map(key), times, rng).map((one) => one.slice(key("").length));
    const out = [];
    const fits = (sym) => !out.includes(sym) && !NEVER.some((pair) => pair.includes(sym) && out.some((have) => pair.includes(have)))
      && !(NEARLY.includes(sym) && out.some((have) => NEARLY.includes(have))) && (level === 3 || !out.some((have) => mixed(have, sym)));
    if (level === 3) {
      const twins = zhuyin.shuffle(TWINS.filter((pair) => Array.from(pair).every((sym) => pool.includes(sym))), rng)
        .sort((a, b) => Math.min(...Array.from(a).map((sym) => waits.indexOf(sym))) - Math.min(...Array.from(b).map((sym) => waits.indexOf(sym))))[0];
      if (!twins) return null;
      out.push(...twins);
    }
    waits.filter((sym) => (own || []).includes(sym)).concat(waits).forEach((sym) => { if (out.length < n && fits(sym)) out.push(sym); });
    if (out.length < FEW) return null;
    const tops = zhuyin.shuffle(out, rng);
    return { type: "link", sym: tops[0], tops, lows: below(tops, rng), ask: [LINES.letters] };
  }
  // It comes in the place of one tapped question: 找小寫 if there is one, else any other. Every second round or so (OFTEN, Claude's
  // number), and at once when the child has never had it.
  const OFTEN = 0.5;
  function into(steps, step, rng, fresh) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const taps = steps.map((_, at) => at).filter((at) => ["find", "case", "count"].includes(steps[at].type));
    if (!step || taps.length < 2 || (!fresh && rand() >= OFTEN)) return steps;
    const same = taps.filter((at) => steps[at].type === "case");
    const gone = zhuyin.shuffle(same.length ? same : taps, rng)[0];
    return steps.map((one, at) => (at === gone ? step : one));
  }

  const lines = () => Object.values(LINES).map((text) => ({ text, spoken: zhuyin.spoken(text) }));

  return { SHOW_AT, OWN, COIN, FEW, LINES, clash, together, below, symbols, CLEAR, NEARLY, NEVER, TWINS, PAIRS, mixed, key, letters, OFTEN, into, lines };
});
