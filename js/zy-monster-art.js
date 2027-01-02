(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./stack-zoo.js") : root.BOBO.stackZoo);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyMonsterArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (zoo) {
  // The drawings of 挑食怪獸 (js/zy-monster.js), as in the sketches TY said yes to on 2027-01-02. Everything stands in parts of the
  // board, WIDE by HIGH; css/monster.css moves it. The monster is our own: round and woolly, two small horns, a very big
  // mouth and a bib. 0,0 is the middle of its body.
  const { INK, S, E, e, P, clip } = zoo;
  const WIDE = 340;
  const HIGH = 400;
  const FLOOR = 268;
  const BELT = 346; // the top of the belt: a thing stands with its foot here
  const THING = 96; // how large a thing in the middle is
  const FONT = 'font-family="PingFang TC, Heiti TC, Microsoft JhengHei, sans-serif" font-weight="700"';
  const COLORS = [["#ff9f86", "#f0785c"], ["#8fd9bd", "#55b391"]];
  const part = (v, of) => `${Math.round((v / of) * 10000) / 100}%`;
  const spot = (x, y, w, h) => `left:${part(x, WIDE)};top:${part(y, HIGH)};width:${part(w, WIDE)};height:${part(h, HIGH)}`;
  const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");

  // ---------- the monster ----------
  const RX = 94;
  const RY = 84;
  const line = (d, color, w) => P(d, "none", `stroke="${color}" stroke-width="${w}" stroke-linecap="round"`);
  const WOOL = (() => {
    const p = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 2 * Math.PI - Math.PI / 2; return `${(Math.cos(a) * RX).toFixed(1)} ${(Math.sin(a) * RY).toFixed(1)}`; });
    return `M${p[0]}${p.map((_, i) => `A22 22 0 0 1 ${p[(i + 1) % 18]}`).join("")}Z`;
  })();
  const BROWN = "#4a342a";
  const eye = (x, y, r, face) => E(x, y, r, r, "#fff") + (["yum", "burp", "full"].includes(face) ? line(`M${x - r * 0.52} ${y + 4}q${r * 0.52}-${r * 0.8} ${r * 1.04} 0`, BROWN, 5.5)
    : face === "yuck" ? line(`M${x - Math.sign(x) * -r * 0.42} ${y - r * 0.36}l${Math.sign(x) * -r * 0.8} ${r * 0.36}l${Math.sign(x) * r * 0.8} ${r * 0.36}`, BROWN, 5)
      : `<g class="zm-look">${e(x + 1, y + r * 0.22, r * 0.5, r * 0.54, BROWN)}${e(x - r * 0.14, y, r * 0.18, r * 0.18, "#fff")}</g>`);
  const teeth = (w, y) => [-0.5, 0.02, 0.5].map((t) => P(`M${t * w - 9} ${y}h18l-9 14Z`, "#fff", `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"`)).join("");
  const MY = -RY * 0.2;
  const MOUTH = {
    grin() { const d = `M-46 ${MY}Q0 ${MY + 12} 46 ${MY}Q42 ${MY + 42} 0 ${MY + 42}T-46 ${MY}Z`; return P(d, "#a63f3b") + clip(d, e(0, MY + 42, 26, 15, "#ff9d9d") + teeth(64, MY + 3)) + P(d, "none"); },
    open() { const d = `M-56 ${MY - 6}Q0 ${MY - 18} 56 ${MY - 6}Q66 ${MY + 74} 0 ${MY + 76}T-56 ${MY - 6}Z`; return P(d, "#8e332f") + clip(d, e(0, MY + 74, 38, 24, "#ff9d9d") + teeth(84, MY - 9)) + P(d, "none"); },
    yum: () => `<g class="zm-chew">${line(`M-34 ${MY + 12}Q0 ${MY + 32} 34 ${MY + 12}`, INK, 5.5)}${P(`M8 ${MY + 22}q6 20 20 12q5-7-3-17Z`, "#ff8f8f", `stroke="${INK}" stroke-width="3.5"`)}</g>`,
    full: () => line(`M-16 ${MY + 10}Q0 ${MY + 24} 16 ${MY + 10}`, INK, 5.5),
    yuck() { const d = `M-30 ${MY + 14}Q0 ${MY - 8} 30 ${MY + 14}Q30 ${MY + 34} 0 ${MY + 32}T-30 ${MY + 14}Z`; return P(d, "#8e332f") + P(`M-14 ${MY + 24}Q-18 ${MY + 58} 2 ${MY + 58}T16 ${MY + 24}Z`, "#ff8f8f", `stroke="${INK}" stroke-width="3.6"`) + line(`M1 ${MY + 30}v14`, "#d96a6a", 3); },
    burp: () => E(0, MY + 24, 27, 28, "#8e332f") + e(0, MY + 40, 15, 9, "#ff9d9d"),
  };
  // face: grin, open, yum, yuck, full or burp. color: 0 or 1. up: its arms in the air.
  function monster({ face = "grin", color = 0, sym = "", up = false }) {
    const [a, b] = COLORS[color];
    const feet = [-1, 1].map((s) => E(s * RX * 0.46, RY + 8, 27, 14, b)).join("");
    const horns = [-1, 1].map((s) => P(`M${s * RX * 0.42} ${-RY * 0.86}Q${s * RX * 0.5} ${-RY - 38} ${s * (RX * 0.5 + 20)} ${-RY - 34}Q${s * (RX * 0.5 + 22)} ${-RY - 10} ${s * RX * 0.72} ${-RY * 0.66}Z`, "#ffe9b0")).join("");
    const arms = [-1, 1].map((s) => `<g transform="translate(${s * (RX - 2)} ${up ? -8 : 16}) rotate(${s * (up ? -38 : 24)})">${E(s * 22, 0, 30, 15, a)}${[-7, 2, 11].map((y) => E(s * 48, y - 2, 7, 6, b, 0, `stroke="${INK}" stroke-width="3"`)).join("")}</g>`).join("");
    const fur = [[-0.62, -0.3], [0.62, -0.32], [-0.72, 0.25], [0.7, 0.28]].map(([x, y]) => line(`M${x * RX - 8} ${y * RY}q8 9 16 0`, b, 4)).join("");
    const eyes = eye(-25, -RY * 0.56, 24, face) + eye(25, -RY * 0.56 - 3, 21, face) + e(-RX * 0.62, -RY * 0.16, 13, 8, "#ff7f79") + e(RX * 0.62, -RY * 0.16, 13, 8, "#ff7f79");
    const y = RY * (face === "open" ? 1 : face === "yuck" ? 0.66 : 0.5);
    const bib = P(`M-36 ${y - 26}Q0 ${y - 12} 36 ${y - 26}V${y + 14}Q36 ${y + 34} 0 ${y + 34}T-36 ${y + 14}Z`, "#fffdf6") + `<text x="0" y="${y + 23}" text-anchor="middle" ${FONT} font-size="48" fill="${BROWN}">${sym}</text>`;
    return feet + horns + arms + P(WOOL, a) + fur + eyes + bib + MOUTH[face]();
  }
  // Around it enough room for horns, arms and feet.
  const BOX = [-152, -128, 304, 250];
  const figure = (look) => `<svg viewBox="${BOX.join(" ")}" aria-hidden="true" focusable="false">${monster(look)}</svg>`;
  // Where the monsters stand, as the middle of their bodies: one, or two side by side.
  const PLACES = { 1: [{ x: 205, y: 146, k: 0.98 }], 2: [{ x: 88, y: 150, k: 0.72 }, { x: 252, y: 150, k: 0.72 }] };
  const mouthOf = (count, i) => { const { x, y, k } = PLACES[count][i]; return { x, y: y + 8 * k }; };
  const placeOf = (count, i) => { const { x, y, k } = PLACES[count][i]; return spot(x + BOX[0] * k, y + BOX[1] * k, BOX[2] * k, BOX[3] * k); };

  // ---------- the room ----------
  const svg = (cls, inner, high = HIGH) => `<svg class="${cls}" viewBox="0 0 ${WIDE} ${high}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${inner}</svg>`;
  const room = svg("zm-back", `<rect width="${WIDE}" height="${HIGH}" fill="#fcead0"/>${many(6, (i) => `<rect x="${(i * WIDE) / 6}" width="${WIDE / 12}" height="${FLOOR}" fill="#fff" opacity=".32"/>`)}<path d="M0 ${FLOOR}H${WIDE}V${HIGH}H0Z" fill="#e7b98b"/><path d="M0 ${FLOOR}H${WIDE}" stroke="${INK}" stroke-width="4"/>`);
  const STEP = 44; // from one arrow on the belt to the next
  const belt = `<div class="zm-belt" style="${spot(0, BELT, WIDE, 38)}"><svg viewBox="0 0 ${WIDE + STEP} 38" aria-hidden="true" focusable="false">${many(9, (i) => `<path d="M${i * STEP + 18} 11l-9 8 9 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`)}</svg></div>`;
  const cloud = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><ellipse cx="55" cy="44" rx="50" ry="17"/><circle cx="38" cy="32" r="19"/><circle cx="68" cy="27" r="24"/></g>`;
  const houses = [[42, "#ff9db4"], [104, "#ffd95f"], [268, "#8fd0f5"]].map(([x, c]) => `<g transform="translate(${x} 368)"><rect x="-11" y="-4" width="22" height="18" fill="#fffaf0" stroke="${INK}" stroke-width="3"/><path d="M-16-3L0-18 16-3Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`).join("");
  const sky = svg("zm-back", `<rect width="${WIDE}" height="${HIGH}" fill="#a9d8f5"/><rect y="150" width="${WIDE}" height="250" fill="#cdeafa"/>${cloud(-10, 30, 0.9)}${cloud(244, 70, 1)}${cloud(6, 236, 0.9)}${cloud(238, 262, 0.9)}<path d="M0 374Q100 346 187 374T${WIDE} 364V${HIGH}H0Z" fill="#a9dd8c"/>${houses}`);
  // Six things come out again, each in a bubble: [x, y, half its width].
  const BUBBLES = [[56, 62, 44], [170, 46, 46], [284, 62, 44], [48, 164, 41], [170, 142, 41], [292, 164, 41]];
  const bubble = (i, inner) => { const [x, y, r] = BUBBLES[i]; return `<span class="zm-bubble" style="${spot(x - r, y - r, 2 * r, 2 * r)};--i:${i}"><span>${inner}</span></span>`; };
  const spit = `<svg viewBox="-80 -40 90 60" aria-hidden="true" focusable="false">${[[-20, -16, 6], [-42, -6, 8], [-30, 10, 5], [-60, -24, 6], [-66, 2, 5]].map(([x, y, r]) => E(x, y, r, r, "#d9f2fb", 0, 'stroke="#6fb9dd" stroke-width="3"')).join("")}</svg>`;
  const HAND = `<svg viewBox="0 0 48 60" aria-hidden="true" focusable="false"><path d="M17 4c5 0 7 4 7 8v15c2-3 8-3 9 1 3-2 8-1 8 4 3-1 6 1 6 5v8c0 8-5 13-13 13h-7c-6 0-9-3-12-8L4 37c-3-5 3-9 7-5l-1-20c0-4 2-8 7-8Z" fill="#fff" ${S}/></svg>`;

  return { WIDE, HIGH, FLOOR, BELT, THING, PLACES, BUBBLES, monster, figure, mouthOf, placeOf, room, belt, sky, bubble, spit, HAND, spot, part };
});
