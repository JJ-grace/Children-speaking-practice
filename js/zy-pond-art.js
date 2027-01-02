(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./zy-look.js") : root.BOBO.zyLook, inNode ? require("./zy-road-art.js") : root.BOBO.zyRoadArt);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyPondArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (look, roadArt) {
  // What 走迷宮 of 認識注音 (js/zy-pond.js) looks like, on a board 340 by 400: a bank on both sides and the stones between.
  const WIDE = 340;
  const HIGH = 400;
  const COLS = 4;
  const TOP = 50; // where the water begins, and how high a row of stones is
  const ROW = 57;
  const SIDE = 7;
  const COL = (WIDE - 2 * SIDE) / COLS;
  const INK = "#7a5a48";
  const { at } = roadArt;
  const svg = (w, h, inner, cls = "") => `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${inner}</svg>`;

  // The middle of a stone; -1: the bank below column col; 20 and more: the far bank.
  const spot = (stone) => [SIDE + COL * (stone % COLS + 0.5), TOP + ROW * (Math.floor(stone / COLS) + 0.5)];
  const startSpot = (way) => [spot(way[0])[0], HIGH - 30];
  const endSpot = (way) => [spot(way[way.length - 1])[0], 25];

  const wave = (x, y) => `<path d="M${x} ${y}q7-6 14 0t14 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
  const reed = (x, y) => `<g stroke="${INK}" stroke-width="3" stroke-linecap="round"><path d="M${x} ${y}q-3-18 1-30M${x + 9} ${y}q2-12 0-22" fill="none" stroke="#5f9a5c" stroke-width="4"/><path d="M${x + 1} ${y - 30}v-10M${x + 9} ${y - 22}v-9" stroke="${INK}" stroke-width="10"/><path d="M${x + 1} ${y - 30}v-10M${x + 9} ${y - 22}v-9" stroke="#b07a4c" stroke-width="5"/></g>`;
  const back = svg(WIDE, HIGH, `<rect width="340" height="400" fill="#a9dcf0"/>
    <path d="M0 46Q46 60 88 48T176 50T262 47T340 52V344Q300 330 250 341T160 338T74 342T0 336Z" fill="#8ecfe9"/>
    ${[[20, 108], [140, 104], [300, 166], [84, 222], [226, 218], [12, 280], [170, 278], [296, 278]].map(([x, y]) => wave(x, y)).join("")}
    <path d="M0 0H340V46Q300 56 262 45T176 48T88 46T0 44Z" fill="#a6d48c" stroke="${INK}" stroke-width="4"/>
    <path d="M0 400V340Q40 332 74 344T160 341T250 344T340 340V400Z" fill="#a6d48c" stroke="${INK}" stroke-width="4"/>
    <path d="M20 20h10M96 30h9M210 14h10M296 30h9M28 384h10M130 390h9M232 386h10M312 380h9" stroke="#7fb56a" stroke-width="4" stroke-linecap="round"/>`, "pd-back");
  const reeds = svg(WIDE, HIGH, `${reed(6, 50)}${reed(322, 352)}`, "pd-back");

  // A stone with its symbol. done: the pet was on it, it blooms.
  const sign = (sym, colour) => `<g transform="translate(18.5 4) scale(.128)">${look.line(sym, colour, 44)}</g>`;
  function stone(sym, done) {
    return done
      ? svg(82, 57, `<path d="M41 52C14 52 5 42 5 29S17 7 41 7 77 16 77 29 68 52 41 52Z" fill="#7cc47a" stroke="${INK}" stroke-width="3.5"/><path d="M41 47C20 47 11 39 11 29" fill="none" stroke="#a9e0a0" stroke-width="3" stroke-linecap="round"/>${sign(sym, "#fff")}<g class="pd-flower" transform="translate(68 12)">${[0, 72, 144, 216, 288].map((turn) => `<ellipse cx="0" cy="-6" rx="4.4" ry="6" fill="#ff9ec0" stroke="${INK}" stroke-width="1.6" transform="rotate(${turn})"/>`).join("")}<circle r="4" fill="#ffd95e" stroke="${INK}" stroke-width="1.6"/></g>`)
      : svg(82, 57, `<path d="M41 54C14 54 4 45 4 33S15 12 41 12 78 21 78 33 68 54 41 54Z" fill="#8fa3ad" stroke="${INK}" stroke-width="3.5"/><path d="M41 47C16 47 6 39 6 27S17 6 41 6 76 15 76 27 66 47 41 47Z" fill="#f1ede4" stroke="${INK}" stroke-width="3.5"/>${sign(sym, "#4a3a2e")}`);
  }
  const ring = svg(82, 57, `<ellipse cx="41" cy="33" rx="26" ry="13" fill="none" stroke="#fff" stroke-width="3.5"/><ellipse cx="41" cy="33" rx="37" ry="20" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7"/>`);
  const drops = svg(82, 57, [[20, 22], [32, 10], [50, 9], [63, 21], [41, 4]].map(([x, y]) => `<path d="M${x} ${y}q-5 7 0 10t0-10Z" fill="#fff" stroke="#5fb2d6" stroke-width="2"/>`).join(""));

  // The flag beside the pet: what it follows.
  const flag = (sym) => svg(92, 66, `<path d="M8 4V64" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M8 4V64" stroke="#d9a066" stroke-width="3" stroke-linecap="round"/><path d="M10 5H86Q80 28 86 52H10Z" fill="#fff6d8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><g transform="translate(22 4) scale(.138)">${look.line(sym, "#d4552f", 46)}</g>`);

  return { WIDE, HIGH, COLS, ROW, COL, at, spot, startSpot, endSpot, back, reeds, stone, ring, drops, flag, chest: roadArt.chest, HAND: roadArt.HAND };
});
