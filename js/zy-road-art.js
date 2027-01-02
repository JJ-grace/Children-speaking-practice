(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./bubble-art.js") : root.BOBO.bubbleArt);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyRoadArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (bubbleArt) {
  // What 走到哪算哪 (js/zy-road.js) looks like: the fork with its signs, the place a road leads to, and the map at the end.
  // The places are the ones of 寵物家 (img/places). The board is 340 by 400.
  const WIDE = 340;
  const HIGH = 400;
  const INK = "#7a5a48";
  const LINE = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const FONT = 'font-weight="700" fill="#4a3a2e" text-anchor="middle"';
  const r1 = (n) => Math.round(n * 10) / 10;
  const at = (x, y, w, h) => `left:${r1((x / WIDE) * 100)}%;top:${r1((y / HIGH) * 100)}%;width:${r1((w / WIDE) * 100)}%;height:${r1((h / HIGH) * 100)}%`;
  const svg = (w, h, inner, cls = "") => `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${inner}</svg>`;

  // The horizon of every place is at the same height of its picture.
  const back = (place) => `<img class="rd-back" src="img/places/${place}-tall.webp" alt="" draggable="false">`;

  // ---------- zhuyin ----------
  // One character: its symbols from top to bottom, the tone beside the last ones. k: the size of a symbol.
  function column(spell, x, y, k) {
    const tone = /[ˊˇˋ]$/.test(spell) ? spell.slice(-1) : "";
    const symbols = Array.from(tone ? spell.slice(0, -1) : spell);
    const high = symbols.length * k * 1.02;
    return symbols.map((symbol, i) => `<text x="${r1(x)}" y="${r1(y - high / 2 + k * 0.86 + i * k * 1.02)}" font-size="${k}" ${FONT}>${symbol}</text>`).join("")
      + (tone ? `<text x="${r1(x + k * 0.76)}" y="${r1(y + high / 2 - k * 0.42)}" font-size="${r1(k * 0.95)}" ${FONT}>${tone}</text>` : "");
  }

  // ---------- the signs ----------
  // dir: where the board points to, -1 left, 1 right. One box holds the board, and for a symbol its post.
  const board = (w, h, dir) => { const [tip, x0, x1] = [h * 0.32, 3, w - 3]; return dir < 0 ? `M${x0} ${h / 2}L${r1(x0 + tip)} 3H${x1}V${h - 3}H${r1(x0 + tip)}Z` : `M${x1} ${h / 2}L${r1(x1 - tip)} 3H${x0}V${h - 3}H${r1(x1 - tip)}Z`; };
  const face = (w, h, dir, gold) => `<path d="${board(w, h, dir)}" fill="${gold ? "#ffe49a" : "#f6dcb0"}" ${LINE}/>${gold ? `<path d="${board(w, h, dir)}" fill="none" stroke="#f5bd3c" stroke-width="4" transform="translate(${w * 0.04} ${h * 0.06}) scale(.92 .88)"/>` : ""}`;
  const symbolSign = (symbol, dir, gold) => svg(108, 148, `<rect x="47" y="70" width="14" height="76" rx="5" fill="#c08a55" ${LINE}/>${face(108, 92, dir, gold)}<text x="${54 - dir * 7}" y="70" font-size="62" ${FONT}>${symbol}</text>`);
  const wordSign = (spell, dir, gold) => svg(250, 92, `${face(250, 92, dir, gold)}${spell.map((part, i) => column(part, 125 - dir * 6 + (i - 0.5) * 98 - 7, 46, 27.5)).join("")}`);
  // Where they stand, [x, y, w, h, direction], and where the pet walks to.
  const SPOTS = {
    symbol2: [[14, 92, 124, 170, -1], [202, 92, 124, 170, 1]],
    symbol3: [[4, 120, 104, 142, -1], [118, 96, 104, 142, 1], [232, 120, 104, 142, 1]],
    word3: [[30, 8, 250, 92, -1], [60, 103, 250, 92, 1], [30, 198, 250, 92, -1]],
    word2: [[30, 48, 250, 92, -1], [60, 146, 250, 92, 1]],
  };
  const spotsOf = (whole, n) => SPOTS[`${whole ? "word" : "symbol"}${n}`];
  const sign = (stop, whole, dir, gold) => (whole ? wordSign(stop.spell, dir, gold) : symbolSign(stop.sym, dir, gold));
  const post = `<svg class="rd-post" viewBox="0 0 340 400" aria-hidden="true" focusable="false"><rect x="161" y="6" width="18" height="316" rx="7" fill="#c08a55" ${LINE}/></svg>`;

  // The roads from the front of the picture to the signs.
  function roads(whole, n) {
    const ends = whole ? (n > 2 ? [[24, 296], [170, 280], [316, 296]] : [[40, 290], [300, 290]]) : spotsOf(false, n).map(([x, y, w, h]) => [x + w / 2, y + h - 4]);
    return svg(WIDE, HIGH, ends.map(([x, y]) => { const d = `M170 420C170 340 ${x} 350 ${x} ${y}`; return `<path d="${d}" fill="none" stroke="#e9cf9c" stroke-width="44" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d6b57a" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round"/>`; }).join(""), "rd-roads");
  }

  // Over the signs of the last fork: nobody knows what is there.
  const fog = svg(120, 70, `<path d="M18 62C0 62-2 40 16 38 14 18 40 12 48 24 58 4 92 8 92 32 112 28 122 58 100 62Z" fill="#fff" opacity=".96"/><text x="58" y="56" font-size="34" font-weight="700" fill="#b9a7d8" text-anchor="middle">?</text>`);

  // ---------- where a road leads ----------
  // How the pet comes there. in: the pet sits in it, [left, top, size of the pet, from where the front covers it] in parts of
  // the picture; on: the pet is before it.
  const RIDES = {
    beach: { pic: "sailboat", in: [0.06, 0.2, 0.46, 0.6] },
    snow: { pic: "sled", in: [0.16, -0.08, 0.6, 0.5] },
    valley: { pic: "bike", in: [0.14, -0.06, 0.5, 0.4] },
    fair: { pic: "hot-air-balloon", in: [0.31, 0.5, 0.36, 0.78] },
    candy: { pic: "train", in: [0.1, -0.02, 0.46, 0.42] },
    space: { pic: "rocket", on: [-0.06, 0.46, 0.54] },
    sea: { pic: "submarine", on: [-0.04, 0.52, 0.5] },
    castle: { pic: "horse-carriage", on: [-0.06, 0.52, 0.5] },
  };
  const files = (place) => [`img/places/${place}-tall.webp`].concat(RIDES[place] ? `img/zhuyin/${RIDES[place].pic}.webp` : []);
  const pct = (n) => `${r1(n * 100)}%`;
  function ride(place, pet) {
    const one = RIDES[place];
    const box = at(8, 166, 164, 164);
    if (!one) return `<span class="rd-ride walk" style="${box}"><span><img src="${pet}" alt="" draggable="false"></span></span>`;
    const [x, y, size, cut] = one.in || one.on;
    const pic = `img/zhuyin/${one.pic}.webp`;
    return `<span class="rd-ride" style="${box}"><span><img src="${pic}" alt="" draggable="false"><img src="${pet}" alt="" draggable="false" style="left:${pct(x)};top:${pct(y)};width:${pct(size)};height:${pct(size)}">${one.in ? `<img src="${pic}" alt="" draggable="false" style="clip-path:inset(${pct(cut)} 0 0 0)">` : ""}</span></span>`;
  }
  // The word of a place: each character with its zhuyin beside it, as in a schoolbook.
  function label(stop, symbolOnly) {
    const chars = Array.from(stop.word);
    const wide = symbolOnly ? 36 : 58;
    const w = chars.length * wide + (symbolOnly ? 52 : 0);
    const first = symbolOnly ? `<text x="24" y="39" font-size="36" font-weight="700" fill="#e0602f" text-anchor="middle">${stop.sym}</text>` : "";
    return svg(w, 52, first + chars.map((char, i) => `<text x="${(symbolOnly ? 48 : 0) + i * wide + 20}" y="38" font-size="32" ${FONT}>${char}</text>${symbolOnly ? "" : column(stop.spell[i], i * wide + 43, 26, 14)}`).join(""));
  }

  // ---------- the map ----------
  // start, every stop, and the chest, along a line that goes to and fro.
  function mapSpots(stops) {
    const cells = stops + 2;
    const cols = cells > 6 ? 3 : 2;
    const rows = Math.ceil(cells / cols);
    return Array.from({ length: cells }, (_, i) => {
      const row = Math.floor(i / cols);
      const k = row % 2 ? cols - 1 - (i % cols) : i % cols;
      return [WIDE * ((k + 0.5) / cols) * 0.92 + WIDE * 0.04, 20 + ((row + 0.5) * (HIGH - 40)) / rows + (k % 2 ? 10 : -10)];
    });
  }
  function map(places) {
    const spots = mapSpots(places.length);
    const r = spots.length > 6 ? 46 : 54;
    const way = spots.map(([x, y], i) => `${i ? "L" : "M"}${r1(x)} ${r1(y)}`).join("");
    const paper = svg(WIDE, HIGH, `<rect width="340" height="400" fill="#fbe9c4"/><path d="M85 0V400M170 0V400M255 0V400M0 100H340M0 200H340M0 300H340" stroke="#f1dbaa" stroke-width="3"/><path d="${way}" fill="none" stroke="#e0602f" stroke-width="7" stroke-dasharray="1 15" stroke-linecap="round" stroke-linejoin="round"/>`, "rd-paper");
    return { paper, r, spots: spots.map(([x, y]) => at(x - r, y - r, r * 2, r * 2)) };
  }
  const coin = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd84d" stroke="#c98f1c" stroke-width="3"/>`;
  const body = `<path d="M14 62H106V100Q106 106 100 106H20Q14 106 14 100Z" fill="#c98243" ${LINE}/><path d="M32 62V106M88 62V106" stroke="#f5bd3c" stroke-width="7"/><rect x="50" y="56" width="20" height="24" rx="5" fill="#f5bd3c" ${LINE}/>`;
  const chest = {
    shut: svg(120, 120, `<path d="M14 62V46Q14 22 38 22H82Q106 22 106 46V62Z" fill="#dd9a55" ${LINE}/><path d="M32 24V62M88 24V62" stroke="#f5bd3c" stroke-width="7"/>${body}`),
    open: svg(120, 120, `<path d="M60 52L30-6M60 52L60-14M60 52L92-6M60 52L8 18M60 52L112 18" stroke="#ffe27a" stroke-width="9" stroke-linecap="round"/><path d="M16 46Q14 18 38 16H82Q106 18 104 46Z" fill="#a9652f" ${LINE}/>${coin(34, 56)}${coin(56, 50)}${coin(80, 54)}${coin(46, 62)}${coin(68, 62)}${body}`),
  };

  return { WIDE, HIGH, RIDES, at, back, column, sign, spotsOf, post, roads, fog, files, ride, label, map, mapSpots, chest, SPEAKER: bubbleArt.SPEAKER, HAND: bubbleArt.HAND };
});
