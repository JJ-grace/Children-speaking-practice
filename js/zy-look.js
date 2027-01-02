(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./played.js") : root.BOBO.played, inNode ? require("./zhuyin.js") : root.BOBO.zhuyin, inNode ? require("./trace.js") : root.BOBO.trace);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyLook = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played, zhuyin, trace) {
  // 簡單 of 認識注音, for a child who does not know the symbols yet: first see exactly what each one looks like (TY, 2027-01-02:
  // 「簡單的注音可以出找出一樣的 把長得像的注音排在一起選，或是走迷宮 或是連連看」).
  //   twin  找一樣的積木  the block that goes through the hole, among blocks that look like it
  //   pond  走迷宮        the stones with one symbol lead across a pond (js/zy-pond.js, which puts itself in with add)
  //
  // The symbols are drawn with the strokes of 描注音 (js/trace.js), not with the phone's font, so each looks the same on
  // every phone and how much two of them differ is known.
  const KINDS = ["twin"];
  const MAKE = { twin: (round, sym, rng) => twin(sym, rng) };
  // make(round, sym, rng): the question, or null when it cannot be made for this round.
  function add(id, make) {
    KINDS.push(id);
    MAKE[id] = make;
  }

  // What each symbol LOOKS like, the closest first. All 37 were put side by side on 2027-01-02 as they are drawn here.
  // zhuyin.ALIKE also has the ones that only sound alike, which is no help to an eye.
  const NEAR = {
    ㄅ: "ㄣㄋㄎ", ㄆ: "ㄡㄨㄉ", ㄇ: "ㄈㄖㄩ", ㄈ: "ㄇㄏㄩ", ㄉ: "ㄌㄅㄞ", ㄊ: "ㄙㄠㄤ", ㄋ: "ㄎㄅㄢ", ㄌ: "ㄉㄞㄅ",
    ㄍ: "ㄑㄠㄥ", ㄎ: "ㄋㄅㄘ", ㄏ: "ㄈㄕㄒ", ㄐ: "ㄩㄓㄦ", ㄑ: "ㄍㄥㄟ", ㄒ: "ㄗㄚㄏ", ㄓ: "ㄝㄐㄩ", ㄔ: "ㄚㄏㄒ",
    ㄕ: "ㄗㄏㄖ", ㄖ: "ㄇㄕㄗ", ㄗ: "ㄕㄒㄖ", ㄘ: "ㄎㄜㄤ", ㄙ: "ㄥㄊㄠ", ㄧ: "ㄟㄒㄏ", ㄨ: "ㄡㄆㄚ", ㄩ: "ㄇㄐㄈ",
    ㄚ: "ㄒㄨㄔ", ㄛ: "ㄜㄘㄎ", ㄜ: "ㄛㄝㄘ", ㄝ: "ㄓㄜㄩ", ㄞ: "ㄌㄉㄢ", ㄟ: "ㄑㄥㄧ", ㄠ: "ㄙㄊㄍ", ㄡ: "ㄆㄨㄋ",
    ㄢ: "ㄋㄞㄣ", ㄣ: "ㄅㄋㄥ", ㄤ: "ㄊㄦㄘ", ㄥ: "ㄙㄣㄑ", ㄦ: "ㄤㄐㄏ",
  };

  const LINES = {
    // The symbol is not said: a child who knows its sound could find it without looking.
    twin: "哪一塊積木和洞一樣？放進去。",
    twinNo: "不一樣，看看紅色的地方。",
    twinHere: "是這一塊，一模一樣。",
  };

  // ---------- which kind comes ----------
  // times: when each kind was last asked (played.js, list "look"). The ones never asked come first, in the order of KINDS,
  // then the one left longest.
  function turn(times) {
    return KINDS.map((id, at) => ({ id, at, when: played.when(times, id) })).sort((a, b) => a.when - b.when || a.at - b.at).map((one) => one.id);
  }

  function twin(sym, rng) {
    return { type: "twin", sym, ask: [LINES.twin], cards: zhuyin.shuffle([sym].concat(Array.from(NEAR[sym])), rng) };
  }

  // For zhuyin.randomSteps: what its places for these kinds hold. n: the first or the second such place of the round; null:
  // nothing for it, one of the other questions stands there.
  function maker(times) {
    const left = turn(times);
    return (n, sym, round, rng) => {
      while (left.length) {
        const step = MAKE[left.shift()](round, sym, rng);
        if (step) return step;
      }
      return null;
    };
  }

  // A tap on a block, like zhuyin.pick.
  function pick(step, tapped, wrongs) {
    if (tapped === step.sym) return { ok: true, lines: [zhuyin.LINES.right, zhuyin.keyLine(step.sym)], say: zhuyin.keyLine(step.sym), coin: wrongs === 0, then: "next" };
    if (wrongs + 1 >= zhuyin.levelOf(1).showAt) return { ok: false, lines: [LINES.twinHere], hint: true, then: "wait" };
    return { ok: false, lines: [LINES.twinNo], hint: false, then: "wait" };
  }

  // ---------- pictures ----------
  const INK = "#7a5a48";
  // The dot of an i is one point: a line of no length is not drawn everywhere, so it gets a little one.
  const paths = (sym) => trace.strokesOf(sym).map((one) => (one.long ? one.d : `${one.d}h.1`)).join("");
  const line = (sym, colour, wide, more = "") => `<path d="${paths(sym)}" fill="none" stroke="${colour}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
  // A colour says nothing about the answer: it goes with the place on the tray.
  const COLOURS = [["#f3b53a", "#ffe19a"], ["#4fb097", "#b5ead9"], ["#5b95d8", "#bfdcfa"], ["#b27fcb", "#e7cdf3"]];
  const block = (sym, [main, shine]) => `${line(sym, INK, 54)}${line(sym, main, 42)}${line(sym, shine, 9, ' transform="translate(-5 -8)" opacity=".85"')}`;
  const card = (sym, i) => `<svg viewBox="8 8 344 344" aria-hidden="true" focusable="false">${block(sym, COLOURS[i % COLOURS.length])}</svg>`;

  // The box with the hole. state: "" waiting, "try" a wrong block on the hole, "in" the right one falls through it.
  // On a wrong one, what lies on the wood and what stays empty both turn red: ㄙ would even fall through the hole of ㄊ.
  // Where the two nearly meet (less than 7 of 360) nothing turns red.
  const HOLE = 'transform="translate(98 92) scale(.4)"';
  function box(step, state, tapped, pic) {
    const { sym } = step;
    const colours = COLOURS[step.cards.indexOf(tapped) % COLOURS.length] || COLOURS[0];
    const over = state === "try" ? `<g class="tw-off"><g ${HOLE}>${line(sym, "#f2666d", 40)}</g></g><g class="tw-try"><g ${HOLE}>${block(tapped, colours)}<g class="tw-off" mask="url(#tw-wood)">${line(tapped, "#fff", 54)}${line(tapped, "#e23b43", 42)}</g></g></g>` : "";
    const fall = state === "in" ? `<g class="tw-in"><g ${HOLE}><g class="tw-fall">${block(sym, colours)}</g></g></g>` : "";
    return `<div class="tw-box ${state}" data-sym="${sym}"><svg viewBox="0 -24 340 286" aria-hidden="true" focusable="false">
      <defs><mask id="tw-wood" maskUnits="userSpaceOnUse" x="-40" y="-40" width="440" height="440"><rect x="-40" y="-40" width="440" height="440" fill="#fff"/>${line(sym, "#000", 68)}</mask></defs>
      <g stroke="${INK}" stroke-width="5" stroke-linejoin="round">
        <path class="tw-lid" d="M62 78 78 58H262L278 78Z" fill="#e0a566"/>
      </g>
      ${state === "in" ? `<image class="tw-out" href="img/zhuyin/${pic}.webp" x="112" y="-22" width="116" height="116"/>` : ""}
      <g stroke="${INK}" stroke-width="5" stroke-linejoin="round">
        <rect x="58" y="76" width="224" height="178" rx="16" fill="#f0c48a"/>
        <rect x="80" y="86" width="180" height="156" rx="20" fill="#fbe3bd"/>
      </g>
      <path d="M67 120v92M273 120v92" stroke="#d79c5e" stroke-width="5" stroke-linecap="round" opacity=".7"/>
      <g ${HOLE}>${line(sym, "#c99a62", 64)}${line(sym, "#4b3326", 54)}${line(sym, "#2f1f17", 36, ' transform="translate(3 6)"')}</g>
      ${over}${fall}
    </svg></div>`;
  }

  function lines() {
    return Object.values(LINES).map((text) => ({ text, spoken: zhuyin.spoken(text) }));
  }

  return { KINDS, add, NEAR, LINES, turn, twin, maker, pick, card, box, line, block, lines };
});
