(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./zy-look.js") : root.BOBO.zyLook, inNode ? require("./zy-road-art.js") : root.BOBO.zyRoadArt, inNode ? require("./trace.js") : root.BOBO.trace);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.linkArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (look, roadArt, trace) {
  // What 連連看 (js/link.js) looks like, on a board 340 by 400: balloons in the sky, and what belongs to them on the grass.
  const WIDE = 340;
  const HIGH = 400;
  const INK = "#7a5a48";
  const { at } = roadArt;
  const svg = (w, h, inner, cls = "") => `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${inner}</svg>`;

  // n: how many pairs. Where a balloon, its ring, a thing on the grass and a thing on its balloon stand (all: the middle).
  const colX = (i, n) => WIDE * (i + 0.5) / n;
  const size = (n) => (n > 3 ? 1 : 1.16);
  const BALLOON = [80, 128]; // with its string
  const THING = [78, 88]; // with its ring on top
  const topSpot = (i, n) => [colX(i, n), 6 + BALLOON[1] * size(n) / 2];
  const ringSpot = (i, n) => [colX(i, n), 4 + BALLOON[1] * size(n)];
  const lowSpot = (i, n) => [colX(i, n), 372 - THING[1] * size(n) / 2];
  const hookSpot = (i, n) => [colX(i, n), 376 - THING[1] * size(n)];
  const hungSpot = (i, n) => [colX(i, n), ringSpot(i, n)[1] - 5 + THING[1] * size(n) / 2];
  const SKY = 176; // above it a finger is on a balloon
  const GRASS = 250; // below it on a thing

  const cloud = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-34 12c-14 0-16-18-3-20 0-14 20-18 27-7 8-9 25-4 24 8 15-1 17 19 2 19Z" fill="#fff" opacity=".8"/>`;
  const tuft = (x, y) => `<path d="M${x} ${y}q1-8-3-11M${x + 4} ${y}q0-9 3-13M${x + 8} ${y}q1-6 6-8" fill="none" stroke="#7fb56a" stroke-width="3.4" stroke-linecap="round"/>`;
  const flower = (x, y, colour) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((turn) => `<ellipse cx="0" cy="-4.4" rx="3.2" ry="4.4" fill="${colour}" transform="rotate(${turn})"/>`).join("")}<circle r="2.8" fill="#ffd95e"/></g>`;
  const back = svg(WIDE, HIGH, `<rect width="340" height="400" fill="#c9eafb"/>
    ${cloud(52, 232, 1)}${cloud(276, 208, 0.9)}${cloud(164, 250, 0.7)}
    <path d="M0 312Q90 276 176 304T340 296V400H0Z" fill="#bfe3a4"/>
    <path d="M0 400V336Q84 314 170 332T340 326V400Z" fill="#a6d48c" stroke="${INK}" stroke-width="4"/>
    ${tuft(14, 386)}${tuft(120, 392)}${tuft(222, 391)}${tuft(312, 385)}${flower(92, 388, "#ff9ec0")}${flower(260, 389, "#fff")}${flower(176, 391, "#ffb26b")}`, "lk-back");

  // ---------- balloons ----------
  const COLOURS = [["#ffc2b5", "#ff9f86"], ["#ffe08a", "#f5c04a"], ["#b9e6c9", "#86cba0"], ["#c5d8fb", "#93b3ee"]];
  // sign: what stands on it, drawn in 72 by 72.
  const balloon = (sign, i) => {
    const [main, edge] = COLOURS[i % COLOURS.length];
    return svg(80, 128, `<path d="M40 97q-5 9 0 16t0 10" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M40 86l-7 11h14Z" fill="${edge}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M40 3C64 3 77 22 77 44S58 88 40 88 3 66 3 44 16 3 40 3Z" fill="${main}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M14 36Q17 18 31 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>
      <g transform="translate(10 11)">${sign}</g>
      <circle cx="40" cy="123" r="3.6" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`);
  };
  const SIGN = 'transform="translate(1 1) scale(.168)"';
  const symbol = (sym) => `<g ${SIGN}>${look.line(sym, "#4a3a2e", 42)}</g>`;

  // ---------- what hangs on them ----------
  const ring = `<path d="M39 15V9" stroke="${INK}" stroke-width="3"/><circle cx="39" cy="5.5" r="4" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`;
  const plate = (href) => svg(78, 88, `${ring}<circle cx="39" cy="50" r="35.5" fill="#fffdf6" stroke="${INK}" stroke-width="3.5"/><image href="${href}" x="8" y="19" width="62" height="62"/>`);

  // A basket for a small letter: with its balloon it is a hot-air balloon.
  const basket = (sign) => svg(78, 88, `${ring}<path d="M39 14L12 34M39 14L66 34M39 14V34" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M6 34H72L67 79Q66 87 58 87H20Q12 87 11 79Z" fill="#fbe6bf" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M10 48h7M10 60h8M11 72h8M61 48h7M60 60h8M59 72h8M22 82h34" stroke="#dcae6f" stroke-width="4" stroke-linecap="round"/>
    <rect x="3" y="28" width="72" height="8" rx="4" fill="#e0a566" stroke="${INK}" stroke-width="3"/>
    <g transform="translate(39 61)">${sign}</g>`);
  // In the middle of its label, all in one size: an a is as small beside a d as it is written.
  const small = (sym) => {
    const all = trace.strokesOf(sym).map((one) => one.d).join("").match(/-?[\d.]+/g).map(Number);
    const mid = (from) => { const one = all.filter((_, i) => i % 2 === from); return (Math.min(...one) + Math.max(...one)) / 2; };
    return basket(`<g transform="scale(.145) translate(${-mid(0)} ${-mid(1)})">${look.line(sym, "#4a3a2e", 42)}</g>`);
  };

  // ---------- the line ----------
  // It sags a little; loose: one that holds nothing.
  const curve = ([x1, y1], [x2, y2], loose) => `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${((x1 + x2) / 2).toFixed(1)} ${((y1 + y2) / 2 + (loose ? 26 : 10)).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;

  return { WIDE, HIGH, SKY, GRASS, BALLOON, THING, at, size, colX, topSpot, ringSpot, lowSpot, hookSpot, hungSpot, back, COLOURS, balloon, symbol, plate, small, curve, HAND: roadArt.HAND };
});
