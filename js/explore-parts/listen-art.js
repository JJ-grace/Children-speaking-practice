(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreArtParts = Object.assign(root.BOBO.exploreArtParts || {}, { listen: factory });
})(typeof globalThis !== "undefined" ? globalThis : this, function (kit) {
  // The pictures for js/explore-parts/listen.js. kit: everything js/explore-art.js draws with.
  const {
    LINE, GOLD, RED, round, pen, at, pic, move, face, arrow, plus, no, same, ground, drops, twice, wash, night, twinkle,
    child, spray, handUp, doorOf, noteOf, loud, tick, ask, cloudOf, rainOn, windOf, boughOf, sharpRock, midRock, cupOf, oilBottle,
    drawnSheet, balloonOf, webOf, starOf, heart, heatOf, worm, WOOD,
  } = kit;
  const ring = (deg, n) => Array.from({ length: n }, (_, i) => (i * deg));
  const xy = (r, a) => [round(r * Math.cos((a * Math.PI) / 180)), round(r * Math.sin((a * Math.PI) / 180))];
  const flat = (x, y, w, h, fill, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx || 0}" fill="${fill}"/>`;

  // ---------- 聽聲音 ----------
  // The scene is the play button (js/app.js ex-sound): a big triangle, waves while it sounds, an ear.
  const arcs = (x, y, s, color) => at(x, y, s, [0, 16, 32].map((r) => `<path d="M${r} ${-14 - r * 0.7} q${round(12 + r * 0.25)} ${round(14 + r * 0.7)} 0 ${round(28 + r * 1.4)}" stroke="${color || GOLD}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join(""));
  const player = (behind) => () => `${behind || wash("#fff3d9")}<g class="ex-tri"><circle cx="122" cy="214" r="54" fill="#ee7b1c" ${pen(4)}/><path d="M104 184 L154 214 L104 244Z" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/></g>`
    + `<g opacity=".28">${arcs(198, 214, 1, "#a07a4a")}</g><g class="ex-waves">${arcs(198, 214, 1, "#ee7b1c")}</g><circle cx="298" cy="214" r="46" fill="#fff" opacity=".9"/>${pic("ear", 298, 214, 80)}`;
  const DUSK = night() + twinkle([[40, 156, 3], [90, 148], [180, 150, 3], [230, 162], [330, 152, 3], [348, 268], [30, 262]]);
  const falling = (x, y) => drops([[x - 40, y], [x - 14, y + 6], [x + 14, y], [x + 40, y + 6], [x - 27, y + 22], [x, y + 26], [x + 27, y + 22]]);
  const waves = (x, y, s) => move("ex-wave", arcs(x, y, s), 0);
  const back = (x, y, s) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${arcs(x, y, s)}</g>`;
  const TRI = "M-32 30 H40 L0 -40 L-38 24";
  const swing = (x, y, s, held) => at(x, y, s, `${held ? "" : `<path d="M0 -42 V-66" stroke="#d9552b" stroke-width="4" stroke-linecap="round"/>`}<path d="${TRI}" fill="none" stroke="${LINE}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><path d="${TRI}" fill="none" stroke="#cfd6de" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round"/>`);
  const beater = (x, y, s) => at(x, y, s, twice("M0 0 L40 26", "#cfd6de", 9, 5) + twice("M30 19 L40 26", "#e0564b", 12, 8));
  const sneezes = (x, y, s) => child("me", x, y, s, { mood: "hurt", l: [-16, 38], r: [15, 38] }) + at(x, y, s, '<ellipse cy="9" rx="4.6" ry="4" fill="#c9593a" stroke="#4a3a32" stroke-width="1.2"/>');
  const rattler = (x, y, s) => at(x, y, s, twice("M-44 34 C-44 12 28 14 28 32 C28 48 -34 48 -34 32 C-34 16 6 8 6 -8 C6 -22 -20 -20 -22 -34", "#d9b877", 21, 16)
    + `<path d="M-30 24 l8 6 M-8 20 l6 7 M14 22 l2 8 M-22 42 l6 -6 M4 44 l4 -7 M-2 4 l8 4" stroke="#a5763f" stroke-width="5" stroke-linecap="round"/><path d="M-20 33 a17 4 0 0 0 34 0 a17 4 0 0 0 -34 0" fill="#a5763f" opacity=".6"/><ellipse cx="-24" cy="-38" rx="17" ry="12" fill="#d9b877" ${pen(2.6)}/><circle cx="-30" cy="-41" r="2.6" fill="#4a3a32"/><path d="M-41 -36 l-10 2 l-5 -4 M-51 -34 l-5 4" stroke="#d94a3d" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  const rattleTail = (x, y, s) => at(x, y, s, `${twice("M-14 34 C2 28 2 14 2 6", "#d9b877", 14, 9)}${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${2 + i * 0.6}" cy="${4 - i * 9}" rx="${9 - i * 1.2}" ry="5.6" fill="#f3dfae" ${pen(2.2)}/>`).join("")}`);
  const hills = `<path d="M-400 150 V116 Q40 60 110 100 T230 92 T380 104 V150Z" fill="#59688f"/>`;
  const frogAt = (x, y, w, sac) => pic("frog", x, y, w) + (sac ? `<ellipse cx="${x}" cy="${round(y + w * 0.2)}" rx="${round(w * 0.2)}" ry="${round(w * 0.15)}" fill="#dff3b8" ${pen(2.4)}/>` : "");
  const pondIn = '<ellipse cx="187" cy="150" rx="230" ry="46" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="3"/>';

  // ---------- 放大看 ----------
  // A round glass with a patch in it. The patch is drawn from -60 to 60 and cut to a square; a frame in the
  // colour of the card (bg) covers its corners, so no clip path with an id is needed.
  const lens = (x, y, r, patch, bg) => `<svg x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" viewBox="-60 -60 120 120">${patch}</svg>`
    + `<path d="M${x - r - 1} ${y - r - 1} h${2 * r + 2} v${2 * r + 2} h${-2 * r - 2}Z M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z" fill="${bg || "#fffdf8"}" fill-rule="evenodd"/>`
    + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${LINE}" stroke-width="10"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#f0b429" stroke-width="5"/>`;
  const big = (patch) => () => lens(187, 213, 66, patch) + twice("M243 266 L262 283", "#5b9fe0", 21, 14) + ask(312, 214, 2.4) + ask(62, 214, 2.4);
  // The whole thing, a small ring where the glass is, and the patch beside it.
  const whole = (picture, patch, rx, ry) => () => `${picture}<circle cx="${rx}" cy="${ry}" r="13" fill="none" stroke="${GOLD}" stroke-width="5"/>`
    + move("ex-show", `<path d="M${rx + 12} ${ry - 8} L212 22 M${rx + 12} ${ry + 8} L212 128" stroke="${GOLD}" stroke-width="3" stroke-dasharray="7 6" fill="none"/>`, 0.4) + move("ex-pop", lens(272, 75, 62, patch), 0.7);
  const grid = (list, one) => list.map(one).join("");
  const BERRY = flat(-60, -60, 120, 120, "#ee5a50") + grid([-48, -24, 0, 24, 48].flatMap((y, i) => [-60, -30, 0, 30, 60].map((x) => [x + (i % 2 ? 15 : 0), y])), ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="9.5" fill="#cf3f38"/><path d="M${x} ${y - 6} q-6 9 0 12 q6 -3 0 -12z" fill="#fbdc7a" stroke="#b98a2c" stroke-width="1.6"/>`);
  const ZEBRA = flat(-60, -60, 120, 120, "#fff") + [-62, -36, -10, 16, 42].map((x, i) => `<path d="M${x} -64 C${x + 14} -34 ${x - 8} -8 ${x + 8} 18 S${x + 4} 48 ${x + 10} 64 H${x + 22 + (i % 2) * 2} C${x + 24} 40 ${x + 14} 30 ${x + 21} 12 S${x + 24} -30 ${x + 12} -64Z" fill="#3c3533"/>`).join("");
  const LADY = flat(-60, -60, 120, 120, "#ea4f45") + `<path d="M-22 -64 V64" stroke="#3c3533" stroke-width="5"/>` + grid([[16, -26, 17], [40, 22, 15], [-46, 6, 16], [2, 44, 12], [-44, -48, 10]], ([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3c3533"/>`) + '<path d="M22 -50 q24 4 28 26" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/>';
  const CORN = flat(-60, -60, 120, 120, "#dba02a") + grid([-54, -27, 0, 27, 54].flatMap((x, i) => [-58, -32, -6, 20, 46, 72].map((y) => [x, y + (i % 2 ? 13 : 0)])), ([x, y]) => `<rect x="${x - 12.5}" y="${y - 12}" width="25" height="24" rx="9" fill="#fbd250" stroke="#d09324" stroke-width="2"/><path d="M${x - 6} ${y - 5} q5 -4 10 -2" stroke="#fff3bf" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
  const hex = (x, y, r, fill, line, w, turn) => `<path d="M${[0, 60, 120, 180, 240, 300].map((a) => { const [p, q] = xy(r, a + (turn || 0)); return `${round(x + p)} ${round(y + q)}`; }).join(" L")}Z" fill="${fill}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const comb = (r) => [-2, -1, 0, 1, 2].flatMap((i) => [-2, -1, 0, 1, 2].map((j) => [round(i * r * 1.5), round((j + (i % 2 ? 0.5 : 0)) * r * 1.732)]));
  const TURTLE = flat(-60, -60, 120, 120, "#4f8d4c") + grid(comb(33), ([x, y]) => hex(x, y, 29, "#7cbb62", "#3f7440", 3.4) + hex(x, y, 18, "#9ad07c", "#5e9c50", 2.4) + hex(x, y, 8, "#b7e09a", "#7cbb62", 1.8));
  const PINE = flat(-60, -60, 120, 120, "#e9a93a") + grid([-80, -40, 0, 40, 80].flatMap((x) => [-80, -40, 0, 40, 80].map((y) => [x, y])).concat([-60, -20, 20, 60].flatMap((x) => [-60, -20, 20, 60].map((y) => [x, y]))), ([x, y]) => `<path d="M${x} ${y - 19} L${x + 19} ${y} L${x} ${y + 19} L${x - 19} ${y}Z" fill="#f8c95a" stroke="#b9772a" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 6} ${y + 5} L${x} ${y - 9} L${x + 6} ${y + 5}Z" fill="#8a9a4a" stroke="#6d6a34" stroke-width="1.6" stroke-linejoin="round"/>`);
  const FISH = flat(-60, -60, 120, 120, "#f3994a") + grid([60, 40, 20, 0, -20, -40, -60].flatMap((y, i) => [-72, -36, 0, 36, 72].map((x) => [x + (i % 2 ? 18 : 0), y])), ([x, y]) => `<path d="M${x - 18} ${y - 14} V${y} a18 18 0 0 0 36 0 V${y - 14}Z" fill="#fbb066" stroke="#d3732c" stroke-width="2.6"/><path d="M${x - 10} ${y + 4} q3 8 10 9" stroke="#ffe9c9" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  const COMB = flat(-60, -60, 120, 120, "#d08a1e") + grid(comb(20), ([x, y], i) => hex(x, y, 17.5, (i || 0) % 3 === 0 ? "#fbd250" : "#f3ab33", "#b8741a", 2.6));
  const LEAF = flat(-60, -60, 120, 120, "#8cc96d") + '<path d="M-64 52 C-20 26 20 -10 62 -58" stroke="#d6f0b8" stroke-width="8" fill="none"/><path d="M-34 34 C-38 8 -40 -20 -56 -46 M-6 14 C-10 -14 -12 -36 -22 -64 M22 -14 C18 -34 20 -48 14 -64 M-34 34 C-8 40 14 48 26 66 M-4 12 C22 18 42 26 62 40 M22 -14 C38 -8 50 -6 64 -2" stroke="#d6f0b8" stroke-width="4.4" fill="none"/><path d="M-39 2 l-19 6 M-46 -22 l-14 2 M-11 -20 l-20 -4 M-38 4 l16 -12 M-10 -18 l18 -14 M4 42 l-10 20 M8 43 l22 4 M34 22 l-8 22 M40 -7 l0 -20 M36 23 l24 -6 M-20 38 l-16 18" stroke="#c4e6a2" stroke-width="2.6" fill="none"/>';
  const SUN = flat(-60, -60, 120, 120, "#fbd250") + ring(24, 15).map((a) => `<ellipse cx="0" cy="-56" rx="11" ry="16" fill="#f9c22e" stroke="#d99a1c" stroke-width="2" transform="rotate(${a})"/>`).join("") + '<circle r="48" fill="#6b4530"/>'
    + Array.from({ length: 95 }, (_, i) => [...xy(4.75 * Math.sqrt(i + 0.6), i * 137.508), i]).map(([x, y, i]) => `<circle cx="${x}" cy="${y}" r="${i > 60 ? 4.4 : 3.6}" fill="${i > 60 ? "#e0a03a" : "#a8743f"}" stroke="#51301e" stroke-width="1.2"/>`).join("");
  const WING_COLORS = ["#f58bb0", "#f58bb0", "#f9a9c4", "#fbd250", "#f6b23f", "#7db7ea", "#5b9fe0", "#5b9fe0"];
  const WING = flat(-60, -60, 120, 120, "#7a4a5e") + grid(WING_COLORS.map((c, i) => [c, 52 - i * 16, i]).flatMap(([c, y, i]) => [-66, -44, -22, 0, 22, 44, 66].map((x) => [x + (i % 2 ? 11 : 0), y, c])), ([x, y, c]) => `<path d="M${x - 9.5} ${y - 16} H${x + 9.5} V${y + 6} l-3.2 5 l-3.2 -4 l-3.1 5 l-3.1 -5 l-3.2 4 l-3.2 -5Z" fill="${c}" stroke="#7a4a5e" stroke-width="1.5" stroke-linejoin="round"/>`);
  const cube = (x, y, s, turn) => at(x, y, s, '<path d="M0 -22 L22 -11 V13 L0 25 L-22 13 V-11Z" fill="#eaf5fc" stroke="#7fa6c4" stroke-width="2.6" stroke-linejoin="round"/><path d="M-22 -11 L0 1 L22 -11 M0 1 V25" stroke="#7fa6c4" stroke-width="2.4" fill="none"/><path d="M-22 -11 L0 -22 L22 -11 L0 1Z" fill="#fff" stroke="#7fa6c4" stroke-width="2.4" stroke-linejoin="round"/>', turn);
  const SALT = flat(-60, -60, 120, 120, "#4b6a8c") + cube(-30, -26, 1, -8) + cube(24, -32, 0.82, 12) + cube(4, 14, 1.16, 4) + cube(-38, 32, 0.8, 18) + cube(44, 22, 0.86, -14) + cube(-4, -52, 0.6, 30) + cube(26, 52, 0.7, 8) + cube(-12, 56, 0.5, -20);
  const arm = '<path d="M0 0 V-50 M0 -16 l-11 -10 M0 -16 l11 -10 M0 -30 l-13 -12 M0 -30 l13 -12 M0 -43 l-7 -7 M0 -43 l7 -7"/>';
  const SNOW = flat(-60, -60, 120, 120, "#4f77b0") + `<g stroke="#eef8ff" stroke-width="5" stroke-linecap="round" fill="none">${ring(60, 6).map((a) => `<g transform="rotate(${a})">${arm}</g>`).join("")}</g>` + hex(0, 0, 11, "#d5ecfb", "#fff", 3, 30);
  const EYE = flat(-60, -60, 120, 120, "#2f7f86") + grid(comb(13).concat(comb(13).map(([x, y]) => [x, y + 13 * 1.732 * 3]), comb(13).map(([x, y]) => [x, y - 13 * 1.732 * 3])), ([x, y]) => hex(x, y, 12, "#49b3ad", "#246a70", 2) + `<circle cx="${x - 3}" cy="${y - 3}" r="3.4" fill="#c7f3e6"/>`);
  const CLOTH = flat(-60, -60, 120, 120, "#7a4038") + grid([0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1, 2, 3, 4, 5].map((j) => [i, j])), ([i, j]) => {
    const [x, y] = [-60 + i * 24, -60 + j * 24];
    return (i + j) % 2
      ? `<rect x="${x + 1}" y="${y - 5}" width="22" height="34" rx="9" fill="#ee6f63" stroke="#a8443c" stroke-width="2"/><path d="M${x + 8} ${y + 2} v20" stroke="#f9a59c" stroke-width="3" stroke-linecap="round"/>`
      : "";
  }) + grid([0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1, 2, 3, 4, 5].map((j) => [i, j])), ([i, j]) => {
    const [x, y] = [-60 + i * 24, -60 + j * 24];
    return (i + j) % 2 ? "" : `<rect x="${x - 5}" y="${y + 1}" width="34" height="22" rx="9" fill="#fff3e2" stroke="#c9a88a" stroke-width="2"/><path d="M${x + 2} ${y + 8} h20" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
  });
  const bigStrip = (d) => `<path d="${d}" fill="none" stroke="#a8443c" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ee6f63" stroke-width="8.5" stroke-linecap="round"/>`;

  // ---------- 裡面有什麼 ----------
  const mountain = (x, y, s, inner) => at(x, y, s, `<path d="M-86 52 L-22 -40 H22 L86 52Z" fill="#b57e5c" ${pen(3)}/><path d="M-22 -40 q6 14 12 2 q6 14 11 1 q6 13 10 1 q5 8 11 -4" fill="#e8694a" ${pen(2.4)}/>${inner || ""}`);
  const lava = (d) => `<path d="${d}" fill="#f2702e" stroke="#c9472a" stroke-width="3" stroke-linejoin="round"/>`;
  const magma = at(0, 0, 1, `<path d="M-46 -4 C-46 -34 -18 -44 4 -40 C34 -42 48 -18 46 6 C46 36 18 44 -6 42 C-34 44 -48 24 -46 -4Z" fill="#6d4a3c" ${pen(3)}/>${lava("M-33 -2 C-34 -22 -12 -30 4 -27 C24 -30 34 -12 33 4 C34 24 12 31 -6 29 C-24 31 -34 18 -33 -2Z")}<path d="M-20 -8 q10 -10 20 0 t20 0 M-16 12 q8 -8 16 0 t16 0" stroke="#fbd250" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  const redSoup = (x, y, s) => at(x, y, s, `<path d="M-42 -8 H42 C40 26 18 34 0 34 C-18 34 -40 26 -42 -8Z" fill="#fff" ${pen(2.8)}/><ellipse cy="-8" rx="42" ry="12" fill="#e8543f" ${pen(2.8)}/><path d="M-40 6 Q0 24 40 6" stroke="#5b9fe0" stroke-width="4" fill="none"/>${pic("tomato", 0, -26, 40)}`);
  const antRooms = (x, y, s) => at(x, y, s, `<path d="M0 -66 C-4 -50 6 -46 0 -34 C-8 -20 -26 -26 -28 -14 M0 -34 C10 -20 26 -18 27 -4 M-28 -14 C-34 8 -6 12 -8 30 M27 -4 C30 16 24 22 27 34" stroke="#5c3d2a" stroke-width="9" fill="none" stroke-linecap="round"/>${[[-28, -14, 21, 12], [27, -4, 21, 12], [-10, 32, 25, 13], [30, 38, 17, 11]].map(([a, b, p, q]) => `<ellipse cx="${a}" cy="${b}" rx="${p}" ry="${q}" fill="#7a5238" stroke="#5c3d2a" stroke-width="3"/>`).join("")}`
    + `${[[-36, -12], [-28, -15], [-20, -12]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="4.6" ry="3.4" fill="#fff6e0"/>`).join("")}<path d="M18 -2 q6 -9 15 -5 q-4 9 -15 5z" fill="#8cc96d"/><circle cx="36" cy="-1" r="3.4" fill="#f6c453"/>${pic("ant", -10, 30, 26)}${[[25, 39], [33, 40]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="4.6" ry="3.4" fill="#fff6e0"/>`).join("")}`);
  const soil = (y) => ground(y, "#b98a62") + `<path d="M-400 ${y} H800" stroke="#7cc06a" stroke-width="9"/>`;
  const mound = (x, y) => `<path d="M${x - 30} ${y} Q${x - 10} ${y - 24} ${x} ${y - 24} Q${x + 10} ${y - 24} ${x + 30} ${y}Z" fill="#a5754f" ${pen(2.4)}/><ellipse cx="${x}" cy="${y - 21}" rx="8" ry="4" fill="#5c3d2a"/>`;
  const halfShell = (x, y, s, turn) => at(x, y, s, `<path d="M-27 0 l7 -8 7 8 7 -8 7 8 7 -8 7 8 7 -7 5 7 C27 22 14 32 0 32 C-14 32 -27 22 -27 0Z" fill="#fbe6cf" ${pen(2.6)}/>`, turn);
  const yolkIn = (x, y, s) => at(x, y, s, `<path d="M-46 8 C-52 -14 -26 -20 -14 -16 C0 -30 36 -22 40 -4 C54 4 44 24 24 22 C4 32 -40 28 -46 8Z" fill="#f1f7fb" stroke="#c4d3de" stroke-width="2.6"/><circle cx="0" cy="2" r="17" fill="#fbc02d" ${pen(2.6)}/><path d="M-8 -4 q3 -6 9 -6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  const podShut = (x, y, s, turn) => at(x, y, s, `<path d="M-58 4 C-44 -24 40 -26 60 -2 C44 24 -40 28 -58 4Z" fill="#7cc06a" ${pen(3)}/><path d="M-50 4 C-30 -6 30 -8 52 -2" stroke="#5a9d4c" stroke-width="3" fill="none"/><path d="M-58 4 q-10 -2 -12 -12 M-58 4 q-6 8 -14 8" stroke="#5a9d4c" stroke-width="4.4" fill="none" stroke-linecap="round"/>${[-28, 0, 28].map((a) => `<path d="M${a - 9} 8 q9 7 18 0" stroke="#a5d893" stroke-width="3.4" fill="none" stroke-linecap="round"/>`).join("")}`, turn);
  const coco = (x, y, s) => at(x, y, s, `<circle r="40" fill="#8d5f3c" ${pen(3)}/><path d="M-26 -18 q8 10 0 22 M-8 -30 q10 14 2 30 M14 -28 q10 12 4 26 M28 -10 q6 10 0 22 M-18 14 q6 8 2 16 M6 12 q8 10 2 18" stroke="#6d4629" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-6" cy="-6" r="4" fill="#4a3020"/><circle cx="8" cy="-8" r="4" fill="#4a3020"/><circle cx="2" cy="5" r="4" fill="#4a3020"/>`);
  const cocoHalf = (x, y, s) => at(x, y, s, `<path d="M-44 -8 C-44 26 -22 42 0 42 C22 42 44 26 44 -8Z" fill="#8d5f3c" ${pen(3)}/><ellipse cy="-8" rx="44" ry="17" fill="#fff" ${pen(3)}/><ellipse cy="-5" rx="33" ry="11" fill="#cfeaf7" stroke="#8fc9ee" stroke-width="2.4"/><path d="M-18 -7 q8 -4 16 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  const appleCut = (x, y, s) => at(x, y, s, `<circle r="50" fill="${RED}" ${pen(3)}/><circle r="43" fill="#fff6dc"/>${ring(72, 5).map((a) => `<g transform="rotate(${a})"><path d="M0 -3 C-9 -12 -8 -24 0 -31 C8 -24 9 -12 0 -3Z" fill="#f3dfae" stroke="#cda560" stroke-width="2.6" stroke-linejoin="round"/><path d="M0 -23 q-5 8 0 11 q5 -3 0 -11z" fill="#6b4530"/></g>`).join("")}`);
  const starLine = `<path d="M${ring(36, 10).map((a) => xy(a % 72 ? 11 : 36, a - 90).join(" ")).join(" L")}Z" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linejoin="round"/>`;
  // A piece of bamboo seen from a little above: what its cut end shows.
  const caneOf = (inner) => `<path d="M-32 -26 V46 a32 11 0 0 0 64 0 V-26Z" fill="#7cc06a" ${pen(3)}/><path d="M-32 26 a32 11 0 0 0 64 0" stroke="#5a9d4c" stroke-width="5" fill="none"/><ellipse cy="-26" rx="32" ry="17" fill="#dff0b8" ${pen(3)}/>${inner}`;
  const caneHalf = (x, y, s) => at(x, y, s, `<rect x="-128" y="-28" width="256" height="56" rx="6" fill="#7cc06a" ${pen(3)}/>${[-124, -39, 46].map((a) => `<rect x="${a}" y="-18" width="78" height="36" rx="10" fill="#fdfbe6" stroke="#b7d58c" stroke-width="3"/>`).join("")}${[-42.5, 42.5].map((a) => `<path d="M${a} -34 V34" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M${a} -33 V33" stroke="#a5d893" stroke-width="4.6" stroke-linecap="round"/>`).join("")}`);
  const onionCut = (x, y, s, inner) => at(x, y, s, `<path d="M0 -52 C4 -40 44 -30 44 6 C44 34 22 44 0 44 C-22 44 -44 34 -44 6 C-44 -30 -4 -40 0 -52Z" fill="#e0a04a" ${pen(3)}/><path d="M0 -40 C4 -31 37 -24 37 6 C37 30 19 38 0 38 C-19 38 -37 30 -37 6 C-37 -24 -4 -31 0 -40Z" fill="#fffaf0"/>${inner}<path d="M-8 44 l-3 9 M0 45 v10 M8 44 l3 9" ${pen(2.6)}/>`);
  // Whole and shut: the picture word of 洋蔥 shows a cut half, which would give the answer away.
  const onionShut = (x, y, s) => at(x, y, s, `<path d="M-3 -46 q-4 -8 -9 -10 M2 -46 q3 -8 9 -9" ${pen(2.6)}/><path d="M0 -52 C4 -40 44 -30 44 6 C44 34 22 44 0 44 C-22 44 -44 34 -44 6 C-44 -30 -4 -40 0 -52Z" fill="#e6ac5c" ${pen(3)}/><path d="M0 -44 C-10 -26 -26 -18 -26 8 C-26 26 -16 36 -6 42 M0 -44 V42 M0 -44 C10 -26 26 -18 26 8 C26 26 16 36 6 42" stroke="#c98a3c" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-34 -2 C-32 -14 -24 -20 -18 -24" stroke="#f7d9a4" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-8 44 l-3 9 M0 45 v10 M8 44 l3 9" ${pen(2.6)}/>`);
  const skins = [29, 21, 13, 5].map((r) => `<path d="M0 ${-r - 6} C3 ${-r} ${r} ${round(-r * 0.7)} ${r} 7 C${r} ${round(7 + r * 0.7)} ${round(r * 0.5)} ${7 + r * 0.92} 0 ${7 + r * 0.92} C${round(-r * 0.5)} ${7 + r * 0.92} ${-r} ${round(7 + r * 0.7)} ${-r} 7 C${-r} ${round(-r * 0.7)} -3 ${-r} 0 ${-r - 6}Z" fill="none" stroke="#c9b06a" stroke-width="3"/>`).join("");
  const felt = (x, y, s, turn) => at(x, y, s, `${twice("M6 34 L-2 -18", WOOD, 11, 6.5)}<path d="M-24 -40 H14 C24 -40 24 -16 14 -16 H-18 C-26 -20 -28 -34 -24 -40Z" fill="#fff" ${pen(2.8)}/><path d="M-10 -38 V-18" stroke="#c9d3dd" stroke-width="3"/>`, turn);
  // One that grows in the sand, not in a pot.
  const cactusWhole = (x, y, s) => at(x, y, s, `${twice("M-18 12 H-36 V-14 M18 0 H36 V-30", "#7cc06a", 22, 16)}<path d="M-20 52 V-34 a20 20 0 0 1 40 0 V52Z" fill="#7cc06a" ${pen(3)}/><path d="M-10 48 V-34 M0 48 V-44 M10 48 V-34" stroke="#5a9d4c" stroke-width="2.4" stroke-linecap="round"/><path d="M-20 -20 l-7 -3 M-20 34 l-7 2 M20 -16 l7 -3 M20 24 l7 2 M20 42 l7 3 M-44 -6 l-7 -3 M44 -16 l7 -3 M0 -54 v-8" ${pen(2.2)}/>`);
  const cactusCut = (x, y, s) => at(x, y, s, `<path d="M-26 52 V-24 a26 26 0 0 1 52 0 V52Z" fill="#7cc06a" ${pen(3)}/><path d="M-15 52 V-22 a15 15 0 0 1 30 0 V52Z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="3"/>${[[-7, -14], [6, -2], [-5, 14], [7, 30], [-7, 38]].map(([a, b]) => `<path d="M${a} ${b - 7} q-6 9 0 12 q6 -3 0 -12z" fill="#e2f3fb" stroke="#5aa9dc" stroke-width="1.6"/>`).join("")}<path d="M-26 -10 l-10 -4 M-26 10 l-10 0 M-26 30 l-10 4 M26 -10 l10 -4 M26 10 l10 0 M26 30 l10 4 M0 -50 v-9" ${pen(2.6)}/>`);
  const leadRock = (x, y, s) => at(x, y, s, `<path d="M-30 18 L-34 -4 L-14 -24 L14 -22 L34 -4 L28 20 L-4 28Z" fill="#59616c" ${pen(2.8)}/><path d="M-34 -4 L-8 2 L14 -22 M-8 2 L-4 28 M-8 2 L34 -4" stroke="#8b95a1" stroke-width="2.8" fill="none"/><path d="M-20 -8 l8 -8" stroke="#dbe2e9" stroke-width="4" stroke-linecap="round"/>`);
  const clayLump = (x, y, s) => at(x, y, s, `<path d="M-30 14 C-36 -10 -12 -24 6 -20 C30 -20 38 4 28 18 Q-2 30 -30 14Z" fill="#d9a07c" ${pen(2.8)}/><path d="M-14 -4 q10 -8 20 -4" stroke="#f0c8ac" stroke-width="4.4" fill="none" stroke-linecap="round"/>`);
  const ball = (fill, inner) => `<circle r="42" fill="${fill}" ${pen(3)}/>${inner || ""}`;
  const earthCut = (x, y, s) => at(x, y, s, `${pic("earth", 0, 0, 176)}<path d="M0 0 L0 -71 A71 71 0 0 1 71 0Z" fill="#d98a5a" ${pen(3)}/><path d="M0 0 L0 -58 A58 58 0 0 1 58 0Z" fill="#ee9a4c"/><path d="M0 0 L0 -36 A36 36 0 0 1 36 0Z" fill="#f9c04a"/><path d="M0 0 L0 -19 A19 19 0 0 1 19 0Z" fill="#fff0a8"/>`);
  const cog = (x, y, r, fill, n) => at(x, y, 1, `${ring(360 / n, n).map((a) => `<rect x="${round(-r * 0.17)}" y="${round(-r * 1.24)}" width="${round(r * 0.34)}" height="${round(r * 0.5)}" rx="2" fill="${fill}" ${pen(2.4)} transform="rotate(${a})"/>`).join("")}<circle r="${r}" fill="${fill}" ${pen(2.6)}/><circle r="${round(r * 0.34)}" fill="#fff6e6" ${pen(2.2)}/>`);
  // A flask cut open: an outer and an inner wall, and what is in the gap between them.
  const flask = (x, y, s, gap) => at(x, y, s, `<path d="M-36 -40 V44 a14 14 0 0 0 14 14 H22 a14 14 0 0 0 14 -14 V-40Z" fill="#cfd8e2" ${pen(3)}/><path d="M-29 -40 V42 a9 9 0 0 0 9 9 H20 a9 9 0 0 0 9 -9 V-40Z" fill="${gap.fill}"/>${gap.inner || ""}<path d="M-17 -40 V32 a8 8 0 0 0 8 8 H9 a8 8 0 0 0 8 -8 V-40Z" fill="#cfd8e2" ${pen(2.6)}/><path d="M-12 -26 V30 a5 5 0 0 0 5 5 H7 a5 5 0 0 0 5 -5 V-26Z" fill="#f0b46a"/><rect x="-40" y="-56" width="80" height="18" rx="6" fill="${RED}" ${pen(3)}/>`);
  const fluff = [-22, 22].flatMap((x) => [-30, -16, -2, 12, 26, 40].map((y) => [x, y])).concat([[-8, 46], [8, 46]]).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.4" fill="#fff" stroke="#c9bfae" stroke-width="1.6"/>`).join("");
  const shine = (x, y, s) => at(x, y, s, `<path d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" fill="${GOLD}"/>`);
  const pearlBall = (x, y, r) => at(x, y, 1, `<circle r="${r}" fill="#fbf3f7" ${pen(2.8)}/><path d="M${round(-r * 0.55)} ${round(-r * 0.2)} q${round(r * 0.14)} ${round(-r * 0.36)} ${round(r * 0.46)} ${round(-r * 0.42)}" stroke="#fff" stroke-width="${round(r * 0.2)}" fill="none" stroke-linecap="round"/><path d="M${round(-r * 0.3)} ${round(r * 0.62)} q${round(r * 0.6)} ${round(r * 0.1)} ${round(r * 0.86)} ${round(-r * 0.5)}" stroke="#f3cfe0" stroke-width="${round(r * 0.16)}" fill="none" stroke-linecap="round"/>`);

  const pics = (list, w) => Object.fromEntries(list.map(([name, file, size]) => [name, () => pic(file || name, 0, 0, size || w || 102)]));

  return {
    hearrooster: {
      stage: player(),
      guess: pics([["rooster"], ["frog"], ["sheep"]]),
      reveal: () => wash("#ffe9c7") + move("ex-rise", `<circle cx="256" cy="116" r="34" fill="#f9a03f"/>`, 0.2) + ground(116) + pic("rooster", 128, 74, 120) + back(64, 52, 0.7) + pic("farm", 324, 92, 62) + waves(196, 52, 0.7),
    },
    heardog: {
      stage: player(),
      guess: pics([["dog"], ["bird"], ["cow"]]),
      reveal: () => pic("dog", 84, 80, 112) + waves(144, 72, 0.7) + move("ex-pop", doorOf(290, 76, 1.02), 0.7) + move("ex-slide", pic("rubber-ball", 216, 116, 42), 0.4, 60),
    },
    hearrain: {
      stage: player(),
      guess: { rain: () => cloudOf(0, -32, 0.9, true) + drops([[-26, 10], [-8, 22], [10, 8], [26, 22], [-18, 40], [2, 46], [20, 44]]), knock: () => doorOf(6, 2, 0.94) + pic("fist", -30, 0, 50) + loud(-2, -30, 1, 0.8), train: () => pic("train", 0, 0, 106) },
      reveal: () => wash("#d5e3ee") + cloudOf(96, 38, 1, true) + cloudOf(262, 36, 1, true) + move("ex-sink", falling(96, 74) + falling(262, 74), 0.2) + ground(126) + pic("leaf", 262, 112, 66) + move("ex-show", loud(120, 112, 1, 0.9) + loud(72, 112, -1, 0.9), 0.8),
    },
    hearclock: {
      stage: player(),
      guess: { clock: () => pic("alarm-clock", 0, 0, 106), piano: () => pic("piano", 0, 0, 106), phone: () => pic("telephone", 0, 0, 104) },
      reveal: () => pic("alarm-clock", 92, 76, 128) + waves(168, 66, 0.6) + move("ex-show", cog(250, 86, 30, "#f6c453", 10) + cog(306, 52, 20, "#8fc3ea", 8), 0.6),
    },
    hearsneeze: {
      stage: player(),
      guess: { sneeze: () => sneezes(-14, -12, 1.12) + spray(6, -1, 1, 1.1), sing: () => child("me", -8, -8, 1.1, { mood: "shout", r: [15, 12] }) + pic("microphone", 12, 12, 36) + noteOf(36, -34, 1) + noteOf(-42, -36, 0.8, "#f58bb0"), brush: () => child("me", -8, -8, 1.1, { mood: "happy", r: [22, 16] }) + pic("toothbrush", 18, 0, 50) },
      reveal: () => sneezes(80, 56, 1.3) + move("ex-gust", spray(104, 68, 1, 1.2) + `<g fill="#b9a48f">${[[158, 52], [166, 70], [156, 86], [176, 60], [178, 82]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4"/>`).join("")}</g>`, 0.2) + move("ex-show", arrow(204, 78, 226, 78), 0.7) + move("ex-pop", handUp(280, 58, 1.28) + tick(332, 30, 1), 0.9),
    },
    hearowl: {
      stage: player(DUSK),
      guess: pics([["owl"], ["rooster"], ["pig"]]),
      reveal: () => night() + twinkle([[60, 20, 3], [180, 26], [240, 14, 3], [340, 40]]) + pic("owl", 98, 78, 122) + move("ex-wave", arcs(166, 62, 0.8, "#fbd97a"), 0) + move("ex-show", boughOf(262, 420, 104) + at(308, 78, 0.62, pic("owl", 0, 0, 122)), 0.7),
    },
    hearfrog: {
      stage: player(),
      guess: pics([["frog"], ["dog"], ["cat"]]),
      reveal: () => wash("#e8f4e0") + pondIn + frogAt(98, 82, 104, true) + waves(156, 76, 0.7) + move("ex-slide", frogAt(296, 92, 74), 0.7, 40) + move("ex-pop", heart(240, 48, 1.5), 1.2),
    },
    hearheli: {
      stage: player(),
      guess: pics([["helicopter"], ["bird"], ["kite"]]),
      reveal: () => wash("#e3f3fd") + pic("helicopter", 160, 84, 140) + move("ex-wave", `<ellipse cx="152" cy="42" rx="92" ry="12" fill="#8fc3ea" opacity=".55"/><ellipse cx="152" cy="42" rx="92" ry="12" fill="none" stroke="#5b9fe0" stroke-width="3" stroke-dasharray="26 12"/>`, 0) + move("ex-gust", [[64, 92], [276, 80], [316, 80]].map(([x, y]) => arrow(x, y - 12, x, y + 20, 5)).join(""), 0.4),
    },
    hearwaves: {
      stage: player(),
      guess: { sea: () => pic("beach", 0, 0, 108), library: () => pic("library", 0, 0, 108), farm: () => at(0, 0, 1, `${ground(26)}${pic("chicken", -20, 4, 70)}${pic("chicken", 26, 14, 54)}`) },
      reveal: () => wash("#e3f3fd") + move("ex-gust", windOf(66, 40, 0.8), 0) + `<path d="M-400 84 H236 C260 96 280 118 300 150 V400 H-400Z" fill="#8fc9ee"/><path d="M236 84 C262 100 284 122 296 150 V400 H800 V96Z" fill="#f3dfae"/>` + move("ex-slide", `<path d="M76 92 C96 58 138 58 148 84 C138 78 126 82 126 92 C150 98 190 92 206 100 C216 110 222 118 232 122 H52 C66 116 70 104 76 92Z" fill="#5b9fe0"/><path d="M52 122 C66 116 70 104 76 92 C96 58 138 58 148 84 C138 78 126 82 126 92 C150 98 190 92 206 100 C216 110 222 118 232 122" fill="none" ${pen(2.6)}/><path d="M104 84 q14 -14 30 -4" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`, 0.4, -70) + pic("shell", 330, 116, 38),
    },
    heartri: {
      stage: player(),
      guess: { triangle: () => swing(-6, 14, 0.94) + beater(12, 8, 0.86), drum: () => pic("drum", 0, 0, 106), flute: () => pic("flute", 0, 0, 104) },
      reveal: () => swing(92, 90, 1.12) + beater(116, 78, 1) + waves(162, 48, 0.7) + move("ex-pop", tick(58, 34, 1.2), 0.5) + move("ex-show", swing(284, 88, 1, true) + pic("fist", 262, 72, 62) + no(332, 40, 15), 0.9),
    },
    hearcricket: {
      stage: player(DUSK),
      guess: pics([["cricket"], ["rooster"], ["sheep"]]),
      reveal: () => night() + ground(122, "#5f8f5a") + pic("cricket", 104, 74, 128) + move("ex-show", `<circle cx="276" cy="74" r="58" fill="#fff6e6" ${pen(4)}/>${at(268, 78, 1, `<path d="M-34 24 C-30 -10 0 -30 26 -26 C30 0 4 26 -34 24Z" fill="#c98d5b" ${pen(2.6)}/><path d="M-26 20 L20 -20 M-16 22 L16 2" stroke="#8b5c37" stroke-width="2.6"/>`)}`, 0.5) + move("ex-gust", at(288, 70, 1, `<path d="M-34 24 C-30 -10 0 -30 26 -26 C30 0 4 26 -34 24Z" fill="#e0ad7c" ${pen(2.6)}/><path d="M-26 20 L20 -20 M-16 22 L16 2" stroke="#a5764a" stroke-width="2.6"/>`), 0.8),
    },
    hearrattle: {
      stage: player(),
      guess: { snake: () => rattler(-1, 4, 0.8) + rattleTail(35, 5, 0.72), frog: () => pic("frog", 0, 0, 96), bird: () => pic("bird", 0, 0, 98) },
      reveal: () => wash("#fbeecb") + ground(124, "#efd79a") + rattler(92, 82, 1.16) + `<g class="ex-shake">${rattleTail(144, 78, 1.1)}</g>` + waves(170, 44, 0.6) + move("ex-show", child("me", 292, 62, 1.12, { mood: "worry", l: [-16, 38], r: [16, 38] }), 0.6) + move("ex-slide", arrow(332, 88, 354, 88, 5), 1.2, -16),
    },
    hearharmonica: {
      stage: player(),
      guess: { harmonica: () => pic("harmonica", 0, 0, 106), drum: () => pic("drum", 0, 0, 106), triangle: () => swing(-6, 14, 0.94) + beater(12, 8, 0.86) },
      reveal: () => pic("harmonica", 84, 76, 122) + move("ex-show", `<rect x="176" y="24" width="168" height="102" rx="14" fill="#fff6e6" ${pen(3)}/>${[0, 1, 2].map((i) => `<rect x="${190 + i * 50}" y="60" width="40" height="54" rx="4" fill="#8fc3ea" ${pen(2.4)}/>`).join("")}`, 0.4) + [0, 1, 2].map((i) => `<g class="ex-shake"><path d="M${196 + i * 50} 98 H${222 + i * 50}" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M${196 + i * 50} 98 H${222 + i * 50}" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/></g>`).join("") + move("ex-gust", [0, 1, 2].map((i) => arrow(210 + i * 50, 32, 210 + i * 50, 80, 5)).join(""), 0.8),
    },
    hearcrow: {
      stage: player(),
      guess: pics([["crow"], ["owl"], ["rooster"]]),
      reveal: () => `<rect x="262" y="-20" width="76" height="200" fill="#c98d5b" ${pen(3)}/><path d="M276 -10 q8 40 0 80 M324 0 q-8 50 2 100" stroke="#a5703f" stroke-width="3" fill="none"/><ellipse cx="292" cy="66" rx="17" ry="13" fill="#5c3d2a" ${pen(2.6)}/>` + worm(296, 66, 0.42) + `<g transform="translate(224 0) scale(-1 1)">${pic("crow", 112, 74, 128)}</g>` + move("ex-slide", twice("M170 56 L284 66 l-5 9", WOOD, 8, 4.4), 0.5, -26),
    },
    hearwolf: {
      stage: player(DUSK),
      guess: pics([["wolf"], ["cat"], ["frog"]]),
      reveal: () => night() + twinkle([[40, 24, 3], [150, 18], [220, 30, 3], [262, 12]]) + hills + `` + ground(126, "#47598a") + pic("wolf", 88, 78, 122) + move("ex-wave", arcs(150, 46, 0.8, "#fbd97a"), 0) + move("ex-show", at(306, 74, 0.5, pic("wolf", 0, 0, 122)) + at(342, 86, 0.36, pic("wolf", 0, 0, 122)), 0.7),
    },

    zberry: { stage: big(BERRY), guess: { strawberry: () => pic("strawberry", 0, 0, 104), tomato: () => pic("tomato", 0, 0, 106), chili: () => pic("chili", 0, 0, 104) }, reveal: whole(pic("strawberry", 96, 76, 132), BERRY, 106, 86) },
    zzebra: { stage: big(ZEBRA), guess: pics([["zebra"], ["elephant"], ["pig"]]), reveal: whole(pic("zebra", 96, 76, 136), ZEBRA, 96, 78) },
    zladybug: { stage: big(LADY), guess: pics([["ladybug"], ["ant"], ["bee"]]), reveal: whole(pic("ladybug", 96, 76, 132), LADY, 108, 84) },
    zcorn: { stage: big(CORN), guess: pics([["corn"], ["banana"], ["lemon"]]), reveal: () => whole(pic("corn", 96, 78, 126), CORN, 96, 66)() + move("ex-show", [-12, -5, 3, 10].map((d) => `<path d="M${96 + d * 0.5} 24 q${d * 0.6} -10 ${d * 1.4} -18" stroke="#d99a5e" stroke-width="3" fill="none" stroke-linecap="round"/>`).join(""), 1.2) },
    zturtle: { stage: big(TURTLE), guess: pics([["turtle"], ["snail"], ["crab"]]), reveal: whole(pic("turtle", 96, 76, 138), TURTLE, 88, 58) },
    zpine: { stage: big(PINE), guess: pics([["pineapple"], ["banana"], ["watermelon"]]), reveal: whole(pic("pineapple", 96, 74, 138), PINE, 98, 92) },
    zfish: { stage: big(FISH), guess: pics([["fish"], ["frog"], ["dog"]]), reveal: whole(pic("fish", 96, 76, 138), FISH, 100, 76) },
    zcomb: { stage: big(COMB), guess: { comb: () => pic("beehive", 0, 0, 108), nest: () => pic("bird-nest", 0, 0, 106), web: () => webOf(0, 0, 48) + pic("spider", 0, 0, 34) }, reveal: () => whole(pic("beehive", 96, 76, 138), COMB, 96, 80)() + move("ex-pop", pic("bee", 318, 28, 44), 1.2) },
    zleaf: { stage: big(LEAF), guess: { leaf: () => pic("leaf", 0, 0, 106), balloon: () => at(0, -4, 1.1, balloonOf(0, 0, 1).replace(new RegExp(RED, "g"), "#8cc96d").replace("#e0564b", "#6fae54")), pepper: () => pic("green-pepper", 0, 0, 104) }, reveal: () => whole(pic("leaf", 96, 76, 136), LEAF, 100, 70)() + move("ex-rise", drops([[52, 116], [70, 98], [88, 84]]), 1) },
    zsun: { stage: big(SUN), guess: pics([["sunflower"], ["tulip"], ["cactus"]]), reveal: () => whole(pic("sunflower", 96, 76, 138), SUN, 94, 50)() + move("ex-pop", [[332, 122], [346, 108], [350, 128]].map(([x, y]) => at(x, y, 1, `<path d="M0 -10 q-8 13 0 18 q8 -5 0 -18z" fill="#4a3a32" stroke="#fff6e6" stroke-width="2"/>`, 20)).join(""), 1.2) },
    zwing: { stage: big(WING), guess: { butterfly: () => pic("butterfly", 0, 0, 106), glass: () => pic("glass-pane", 0, 0, 106), stone: () => pic("rock", 0, 0, 104) }, reveal: whole(pic("butterfly", 96, 76, 138), WING, 64, 60) },
    zsalt: { stage: big(SALT), guess: { salt: () => pic("salt", 0, 0, 106), flour: () => pic("flour", 0, 0, 106), oil: () => oilBottle(0, 0, 1.1) }, reveal: whole(pic("salt", 96, 74, 134), SALT, 56, 120) },
    zsnow: { stage: big(SNOW), guess: pics([["snow", "snowflake"], ["cotton"], ["milk"]]), reveal: () => wash("#fffdf8") + at(92, 44, 1, cloudOf(0, 0, 0.9)) + move("ex-sink", [[58, 96], [92, 112], [126, 94]].map(([x, y]) => pic("snowflake", x, y, 34)).join(""), 0.2) + `<circle cx="92" cy="112" r="20" fill="none" stroke="${GOLD}" stroke-width="4"/>` + move("ex-show", `<path d="M112 106 L212 22 M112 118 L212 128" stroke="${GOLD}" stroke-width="3" stroke-dasharray="7 6" fill="none"/>`, 0.5) + move("ex-pop", lens(272, 75, 62, SNOW), 0.8) },
    zeye: { stage: big(EYE), guess: pics([["dragonfly"], ["cat"], ["owl"]]), reveal: whole(pic("dragonfly", 96, 80, 138), EYE, 76, 44) },
    zcloth: {
      stage: big(CLOTH),
      guess: { cloth: () => at(0, 4, 1, `<path d="M-46 -34 Q0 -44 46 -34 L42 36 Q22 28 0 36 T-42 36Z" fill="#fff3e2" ${pen(2.8)}/>${[-30, -14, 2, 18, 34].map((x) => `<path d="M${x} -38 V34" stroke="#ee6f63" stroke-width="7"/>`).join("")}${[-22, -6, 10, 26].map((y) => `<path d="M-43 ${y} H43" stroke="#ee6f63" stroke-width="7" opacity=".5"/>`).join("")}`), paper: () => drawnSheet(0, 0, 1.08), plate: () => pic("plate", 0, 0, 106) },
      reveal: () => lens(92, 75, 60, CLOTH) + move("ex-show", arrow(162, 75, 184, 75), 0.3) + [214, 246, 278, 310].map((x) => `<path d="M${x} 16 V134" stroke="#c9a88a" stroke-width="15"/><path d="M${x} 16 V134" stroke="#fff3e2" stroke-width="10.5"/>`).join("") + [[44, 0], [76, 1], [108, 0]].map(([y, odd], i) => move("ex-long", `<path d="M196 ${y} H330" stroke="#a8443c" stroke-width="15" stroke-linecap="round"/><path d="M196 ${y} H330" stroke="#ee6f63" stroke-width="10.5" stroke-linecap="round"/>` + [214, 246, 278, 310].filter((_, k) => k % 2 === odd).map((x) => `<path d="M${x} ${y - 11} V${y + 11}" stroke="#c9a88a" stroke-width="15"/><path d="M${x} ${y - 12} V${y + 12}" stroke="#fff3e2" stroke-width="10.5"/>`).join(""), 0.4 + i * 0.5)).join(""),
    },

    volcano: {
      stage: () => mountain(187, 226, 1.12) + ask(187, 244, 2.4),
      guess: { magma: () => magma, soup: () => redSoup(0, 8, 1.04), choco: () => pic("cocoa", 0, 0, 106) },
      reveal: () => wash("#e3f3fd") + ground(118, "#a5754f") + mountain(187, 66, 1) + move("ex-rise", lava("M120 146 C120 122 160 116 176 112 C182 80 178 50 172 30 L202 30 C196 54 194 84 200 112 C216 116 256 122 254 146 C240 160 136 160 120 146Z") + `<path d="M144 138 q10 -9 20 0 t20 0 t20 0 t20 0 M188 96 q-7 -12 0 -24" stroke="#fbd250" stroke-width="5" fill="none" stroke-linecap="round"/>`, 0.4) + move("ex-show", heatOf(92, 128, 0.9) + heatOf(284, 128, 0.9), 1.2),
    },
    antnest: {
      stage: () => wash("#e8f4fb") + soil(214) + mound(187, 212) + pic("ant", 108, 186, 58) + pic("ant", 268, 186, 58) + ask(187, 258, 2.4),
      guess: { rooms: () => flat(-60, -70, 120, 140, "#b98a62") + antRooms(0, 4, 1), bed: () => pic("bed", 0, 0, 106), pool: () => pic("swimming-pool", 0, 0, 106) },
      reveal: () => wash("#e8f4fb") + soil(26) + mound(170, 24) + pic("ant", 100, 10, 42) + move("ex-show", '<path d="M170 14 C168 40 176 44 170 58 C150 66 120 52 98 66 M170 58 C200 76 230 54 262 62 M98 66 C96 96 126 98 148 108 M262 62 C284 84 268 96 268 110" stroke="#5c3d2a" stroke-width="13" fill="none" stroke-linecap="round"/>', 0.2)
        + move("ex-pop", `<ellipse cx="94" cy="68" rx="42" ry="21" fill="#7a5238" stroke="#5c3d2a" stroke-width="4"/><path d="M66 72 q12 -18 30 -10 q-8 18 -30 10z" fill="#8cc96d"/><circle cx="106" cy="74" r="6" fill="#f6c453"/><circle cx="120" cy="66" r="6" fill="#ee6055"/>`, 0.6) + move("ex-pop", `<ellipse cx="264" cy="64" rx="44" ry="21" fill="#7a5238" stroke="#5c3d2a" stroke-width="4"/>${[[238, 64], [254, 58], [256, 72], [272, 64], [288, 60], [286, 72]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5.6" fill="#fff6e0"/>`).join("")}`, 0.9) + move("ex-pop", `<ellipse cx="170" cy="114" rx="50" ry="22" fill="#7a5238" stroke="#5c3d2a" stroke-width="4"/>${pic("ant", 150, 110, 40)}${pic("ant", 190, 112, 40)}`, 1.2),
    },
    eggopen: {
      stage: () => pic("one-egg", 187, 212, 126) + ask(286, 208, 2.4),
      guess: { yolk: () => halfShell(-22, -34, 0.8, 160) + halfShell(26, -30, 0.8, -160) + yolkIn(0, 26, 0.98), milk: () => pic("milk", 0, 0, 106), stones: () => midRock(-20, 22, 0.8) + sharpRock(22, 24, 0.7) + midRock(4, -10, 0.66) },
      reveal: () => pic("one-egg", 72, 74, 108) + move("ex-show", arrow(124, 76, 146, 76), 0.3) + move("ex-pop", halfShell(170, 30, 0.7, 160) + halfShell(222, 30, 0.7, -160) + yolkIn(198, 88, 1), 0.5) + move("ex-show", arrow(256, 76, 276, 76), 0.9) + move("ex-pop", pic("chick", 318, 76, 84), 1.1),
    },
    peapod: {
      stage: () => podShut(170, 214, 1.7, -6) + ask(314, 214, 2.4),
      guess: { peas: () => at(0, 0, 1, `<path d="M-50 4 C-36 -26 36 -28 50 -2 C36 30 -36 32 -50 4Z" fill="#7cc06a" ${pen(3)}/><path d="M-42 4 C-30 -15 30 -17 42 0 C30 20 -30 22 -42 4Z" fill="#cdeab0"/>${[-24, -8, 8, 24].map((a) => `<circle cx="${a}" cy="2" r="8.6" fill="#9bd36f" ${pen(2)}/>`).join("")}`), worm: () => pic("socks", 0, 0, 104), flower: () => pic("flower", 0, 0, 104) },
      reveal: () => pic("peas", 110, 76, 150) + move("ex-pop", [[204, 98], [226, 110], [210, 122]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9.500" fill="#9bd36f" ${pen(2.2)}/>`).join(""), 0.4) + move("ex-show", arrow(246, 90, 266, 90), 0.8) + move("ex-rise", pic("seeds", 310, 76, 88), 1),
    },
    coconut: {
      stage: () => coco(172, 212, 1.5) + ask(286, 210, 2.4),
      guess: { water: () => cocoHalf(0, 16, 1.02) + drops([[-14, -26], [0, -38], [14, -26]]), sand: () => pic("sand", 0, 0, 106), ice: () => pic("ice-cubes", 0, 0, 106) },
      reveal: () => coco(76, 76, 1.04) + move("ex-show", arrow(130, 76, 152, 76), 0.2) + move("ex-pop", cocoHalf(216, 82, 1.2), 0.4) + move("ex-pop", cupOf(318, 82, 1.1, "#d9eef8") + drops([[318, 26], [306, 14]]), 1),
    },
    applestar: {
      stage: () => pic("apple", 178, 210, 128) + `<path d="M92 214 H264" stroke="${GOLD}" stroke-width="6" stroke-dasharray="13 10" stroke-linecap="round"/>` + ask(312, 210, 2.4),
      guess: { star: () => starOf(0, 0, 1.6), moon: () => pic("moon", 0, 0, 104), fish: () => pic("fish", 0, 0, 104) },
      reveal: () => at(76, 74, 1, `${pic("apple", 0, 0, 104)}<path d="M-54 2 H54" stroke="${GOLD}" stroke-width="5" stroke-dasharray="11 8" stroke-linecap="round"/>`) + move("ex-show", arrow(134, 76, 156, 76), 0.2) + move("ex-pop", appleCut(236, 75, 1.26), 0.4) + move("ex-show", at(236, 75, 1.28, starLine), 1.1),
    },
    bambooin: {
      stage: () => pic("bamboo", 164, 214, 136) + ask(286, 210, 2.4),
      guess: {
        hollow: () => caneOf(`<ellipse cy="-26" rx="22" ry="10.500" fill="#4d6b3a" stroke="#5a9d4c" stroke-width="2.6"/>`),
        full: () => caneOf(`<ellipse cy="-26" rx="26" ry="13" fill="#d9a066"/><ellipse cy="-26" rx="16" ry="8" fill="none" stroke="#a5703f" stroke-width="2.6"/><ellipse cy="-26" rx="6" ry="3" fill="#a5703f"/>`),
        seeds: () => caneOf(`<ellipse cy="-26" rx="26" ry="13" fill="#fff6e6"/>${[[-14, -26], [-4, -31], [8, -29], [-6, -21], [5, -21], [16, -25], [-18, -21]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="4.600" ry="3.200" fill="#5c3d2a"/>`).join("")}`),
      },
      reveal: () => pic("bamboo", 68, 74, 116) + move("ex-show", arrow(118, 76, 138, 76), 0.2) + move("ex-long", caneHalf(250, 76, 0.82), 0.4) + move("ex-show", [[180, 76], [250, 76], [320, 76]].map(([x, y]) => shine(x, y, 0.9)).join(""), 1.4),
    },
    onionin: {
      stage: () => onionShut(172, 214, 1.18) + ask(290, 210, 2.4),
      guess: { layers: () => onionCut(0, 2, 1.1, skins), pit: () => onionCut(0, 2, 1.1, `<ellipse cy="8" rx="17" ry="21" fill="#8d5f3c" ${pen(2.6)}/>`), empty: () => onionCut(0, 2, 1.1, `<ellipse cy="8" rx="26" ry="24" fill="#5c4a3c"/>`) },
      reveal: () => pic("onion", 74, 74, 112) + move("ex-show", arrow(128, 76, 148, 76), 0.2) + move("ex-pop", onionCut(212, 78, 1.18, skins), 0.4) + move("ex-show", [0, 1, 2].map((i) => `<path d="M${288 + i * 20} 118 C${268 + i * 20} 92 ${270 + i * 20} 52 ${294 + i * 20} 34" stroke="#c9b06a" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M${288 + i * 20} 118 C${268 + i * 20} 92 ${270 + i * 20} 52 ${294 + i * 20} 34" stroke="#fffaf0" stroke-width="8" fill="none" stroke-linecap="round"/>`).join(""), 1),
    },
    pianoin: {
      stage: () => pic("piano", 172, 212, 138) + pic("hand", 232, 246, 50) + ask(312, 206, 2.4),
      guess: { hammer: () => felt(4, 6, 1.4), bird: () => pic("bird", 0, 0, 104), spoon: () => pic("spoon", 0, 0, 104) },
      reveal: () => `<rect x="26" y="98" width="128" height="24" rx="4" fill="#fff" ${pen(3)}/><rect x="78" y="92" width="76" height="13" rx="3" fill="#4a3a32"/>` + pic("hand", 52, 70, 54) + move("ex-show", arrow(100, 40, 100, 74, 5), 0.2) + `<path d="M154 110 H206 V96" stroke="${LINE}" stroke-width="7" fill="none" stroke-linejoin="round"/>` + move("ex-rise", felt(206, 74, 1.1, 0), 0.6) + `<path d="M172 18 H352" stroke="#8b95a1" stroke-width="5" stroke-linecap="round"/><circle cx="352" cy="18" r="6" fill="${GOLD}" ${pen(2)}/>` + move("ex-wave", `<path d="M232 18 q8 -9 16 0 t16 0 t16 0 t16 0" stroke="${GOLD}" stroke-width="4.500" fill="none" stroke-linecap="round"/>`, 0.8) + move("ex-pop", noteOf(278, 70, 1.6) + noteOf(322, 90, 1.3, "#f58bb0"), 1.1),
    },
    cactusin: {
      stage: () => wash("#fdf0cc") + ground(256, "#efd79a") + `<circle cx="78" cy="180" r="24" fill="#f9b233"/>` + cactusWhole(186, 210, 1) + ask(290, 206, 2.4),
      guess: { water: () => pic("water", 0, 0, 104), candy: () => pic("candy", 0, 0, 104), sand: () => pic("sand", 0, 0, 106) },
      reveal: () => wash("#fdf0cc") + ground(126, "#efd79a") + cloudOf(82, 34, 0.8, true) + move("ex-sink", falling(82, 70), 0.1) + move("ex-show", arrow(136, 78, 158, 78), 0.6) + move("ex-pop", cactusCut(236, 80, 1.16), 0.7) + `<circle cx="326" cy="38" r="20" fill="#f9b233"/>`,
    },
    pencilin: {
      stage: () => pic("pencil", 172, 212, 132) + ask(290, 210, 2.4),
      guess: { graphite: () => leadRock(-2, -26, 0.96) + clayLump(4, 32, 0.92) + plus(-2, 4), choco: () => pic("chocolate", 0, 0, 104), hair: () => pic("hair", 0, 0, 104) },
      reveal: () => leadRock(58, 72, 0.96) + plus(106, 74) + clayLump(150, 74, 0.92) + move("ex-show", same(202, 74, 0.8), 0.3) + move("ex-show", `<path d="M228 128 H352" stroke="#d9cbb9" stroke-width="4"/>`, 0.4) + move("ex-long", `<path d="M238 120 q14 -16 26 0 t26 0 t16 -4" stroke="#59616c" stroke-width="6" fill="none" stroke-linecap="round"/>`, 0.8) + move("ex-pop", `<g transform="rotate(180 326 88)">${pic("pencil", 326, 88, 78)}</g>`, 0.5),
    },
    earthin: {
      stage: () => pic("earth", 172, 212, 140) + ask(290, 210, 2.4),
      guess: { core: () => ball("#f2702e", '<circle r="30" fill="#f9a33c"/><circle r="17" fill="#fff0a8"/>') + heatOf(0, -54, 0.7), water: () => ball("#e2f3fb", '<path d="M-41 -8 q10 -8 20 0 t20 0 t20 0 t21 0 A42 42 0 0 1 -41 -8Z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="2.600"/>'), hole: () => ball("#c98d5b", '<circle r="29" fill="#3a2c26"/>') },
      reveal: () => earthCut(136, 78, 1) + move("ex-show", arrow(226, 42, 172, 62, 5), 0.5) + move("ex-pop", at(290, 76, 0.94, ball("#f2702e", '<circle r="30" fill="#f9a33c"/><circle r="17" fill="#fff0a8"/>')) + heatOf(290, 18, 0.8), 0.8),
    },
    pearl: {
      stage: () => pearlBall(172, 212, 40) + shine(222, 172, 1.5) + shine(124, 246, 1.1) + ask(290, 210, 2.4),
      guess: { shell: () => pic("clam", 0, 0, 106), crab: () => pic("crab", 0, 0, 104), fish: () => pic("fish", 0, 0, 104) },
      reveal: () => pic("pearl", 94, 76, 134) + move("ex-show", arrow(162, 76, 184, 76), 0.4) + [[8, 206], [15, 244], [26, 304]].map(([r, x], i) => move("ex-pop", pearlBall(x, 78, r) + (i ? `<circle cx="${x}" cy="78" r="${r - 6}" fill="none" stroke="#f3cfe0" stroke-width="2.4"/>` : ""), 0.6 + i * 0.4)).join(""),
    },
    clockin: {
      stage: () => pic("wall-clock", 172, 212, 138) + ask(276, 210, 2.4),
      guess: { gear: () => cog(-14, 12, 25, "#8fc3ea", 10) + cog(22, -26, 16, "#f6c453", 8), wheel: () => pic("tire", 0, 0, 104), fan: () => pic("electric-fan", 0, 0, 106) },
      reveal: () => pic("wall-clock", 74, 76, 130) + move("ex-show", `<circle cx="232" cy="76" r="66" fill="#fff6e6" ${pen(4)}/>`, 0.3) + move("ex-pop", cog(212, 90, 25, "#8fc3ea", 10), 0.5) + move("ex-pop", cog(253, 58, 17, "#f6c453", 8), 0.8) + move("ex-pop", cog(263, 100, 12, "#f58bb0", 7), 1.1) + move("ex-show", `<path d="M318 40 a40 40 0 0 1 14 60" stroke="${GOLD}" stroke-width="6" fill="none" stroke-linecap="round"/>` + arrow(334, 92, 330, 106, 5), 1.3),
    },
    thermosin: {
      stage: () => pic("thermos", 96, 212, 122) + arrow(154, 214, 176, 214) + flask(238, 216, 1.1, { fill: "#fff6e6" }) + ask(312, 214, 2.4) + arrow(300, 238, 270, 240, 4),
      guess: { none: () => flask(0, 4, 1.02, { fill: "#fff" }), cotton: () => flask(0, 4, 1.02, { fill: "#f1e6d2", inner: fluff }), water: () => flask(0, 4, 1.02, { fill: "#5b9fe0" }) },
      reveal: () => flask(110, 80, 1.1, { fill: "#fff" }) + move("ex-show", [[62, 66], [62, 100]].map(([x, y]) => `<path d="M88 ${y} H${x + 18}" stroke="#e8694a" stroke-width="5" stroke-linecap="round"/>` + no(x - 4, y, 9)).join("") + [[162, 66], [162, 100]].map(([x, y]) => no(x + 2, y, 9)).join(""), 0.5) + move("ex-show", arrow(196, 78, 218, 78), 0.8) + move("ex-pop", redSoup(290, 92, 0.96), 1) + move("ex-steam", heatOf(290, 36, 0.9), 1.2),
    },
  };
});
