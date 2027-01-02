(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreArtParts = Object.assign(root.BOBO.exploreArtParts || {}, { grow: factory });
})(typeof globalThis !== "undefined" ? globalThis : this, function (kit) {
  // The pictures for js/explore-parts/grow.js. kit: everything js/explore-art.js draws with.
  const {
    LINE, GOLD, RED, YELLOW, round, pen, at, pic, move, arrow, no, same, question, ground, drops, steam,
    stone, twice, sprout, HAIR, SKIN, zebra, label, NIGHT, night, twinkle, sandHeap, gusts, ink, tear,
    child, ask, bang, loud, dash, wash, seaAt, oilBottle, zzz, sunBall, flame, waterLine, room, tower, noteOf,
  } = kit;

  // ---------- 水果, 蔬菜 ----------
  const LEAF = "#7cc06a";
  const day = (floor, fill) => wash("#dff1fb") + ground(floor, fill);
  const field = (y) => wash("#dff1fb") + `<rect x="-400" y="${y}" width="1200" height="600" fill="#c49a6e"/><path d="M-400 ${y} H800" stroke="#7cc06a" stroke-width="8"/>`;
  // A hand of bananas in any colour.
  const bunch = (x, y, s, fill) => at(x + 8 * s, y, s, [[-20, 26], [-4, 6], [12, -14]].map(([dx, turn]) => `<path d="M8 -34 C22 -4 14 26 -14 34 C-20 34 -20 28 -15 25 C0 16 4 -8 0 -32Z" fill="${fill}" ${pen(2.6)} transform="translate(${dx},4) rotate(${turn})"/>`).join("") + `<path d="M-2 -34 L4 -44 H16 L16 -32Z" fill="#8b6246" ${pen(2.2)}/>`);
  const wholeMelon = (x, y, s) => at(x, y, s, `<ellipse rx="34" ry="28" fill="#6fb35c" ${pen(3)}/><path d="M-20 -22 q-8 22 0 44 M-6 -27 q-5 27 0 54 M9 -27 q6 27 0 54 M22 -21 q8 21 0 42" stroke="#3f7f45" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 -28 q2 -8 9 -9" ${pen(3)} fill="none"/>`);
  const vineLeaf = (x, y, s, turn) => at(x, y, s, `<path d="M0 14 C-18 12 -22 -4 -12 -10 C-10 -20 10 -20 12 -10 C22 -4 18 12 0 14Z" fill="${LEAF}" ${pen(2.4)}/><path d="M0 12 V-8" stroke="#4f9a49" stroke-width="2.200"/>`, turn);
  const vineOf = (d) => twice(d, LEAF, 8, 4.4);
  const fruitTree = (x, y, s, inner) => at(x, y, s, `<rect x="-7" y="10" width="14" height="46" rx="4" fill="#c98d5b" ${pen(2.6)}/><path d="M-36 16 a22 22 0 0 1 -2 -40 a34 34 0 0 1 72 -2 a22 22 0 0 1 2 42Z" fill="#8fce7c" ${pen(2.8)}/>${inner || ""}`);
  const mangoOne = (x, y, s) => at(x, y, s, `<path d="M0 -12 C10 -12 13 0 8 9 C2 16 -9 12 -9 2 C-9 -6 -6 -12 0 -12Z" fill="#f6b13c" ${pen(2.4)}/><path d="M0 -12 V-18" ${pen(2.2)}/>`);
  const paperBag = (x, y, s) => at(x, y, s, `<path d="M-10 -14 H10 L13 18 H-13Z" fill="#e9cfa2" ${pen(2.4)}/><path d="M-6 -14 V-20 H6 V-14 M-6 -4 H6" ${pen(2)} fill="none"/>`);
  const inSoil = (inner) => `<rect x="-90" y="-8" width="180" height="140" fill="#c49a6e"/><path d="M-90 -8 H90" stroke="#7cc06a" stroke-width="7"/><ellipse cy="30" rx="38" ry="30" fill="#8b6246"/>${inner}`;
  const inPond = (inner) => waterLine(-10) + inner;
  // A big face that tastes something.
  const taster = (x, y, s, how) => at(x, y, s, `<circle r="34" fill="${{ hot: "#f7b3a0", cold: "#cfe6f7" }[how] || SKIN}" ${pen(3)}/><path d="M-34 -4 C-38 -46 38 -46 34 -4 C22 -18 -22 -18 -34 -4Z" fill="${HAIR}" ${pen(2.6)}/>${{
    sour: ink("M-20 -4 L-9 1 L-20 6 M20 -4 L9 1 L20 6", 3) + `<path d="M-6 17 q3 -5 6 0 t6 0" ${pen(3)} fill="none"/>${tear(-24, 8)}${tear(24, 8)}`,
    salty: ink("M-18 0 H-8 M8 0 H18", 3) + `<path d="M-10 12 H10 V16 C10 28 -10 28 -10 16Z" fill="#e27a72" ${pen(2.2)}/>`,
    hot: `<circle cx="-13" cy="0" r="3" fill="#4a3a32"/><circle cx="13" cy="0" r="3" fill="#4a3a32"/><ellipse cy="17" rx="9" ry="8" fill="#c9593a" ${pen(2)}/><path d="M-5 20 h10 v5 a5 5 0 0 1 -10 0Z" fill="#f48f9b"/>${tear(-28, 4)}${tear(28, 4)}`,
    cold: ink("M-19 0 H-8 M8 0 H19", 3) + `<path d="M-10 17 l4 -4 l4 4 l4 -4 l4 4 l4 -4" ${pen(2.6)} fill="none"/>`,
    sweet: ink("M-20 2 q6 -8 11 0 M9 2 q5 -8 11 0", 3) + `<path d="M-9 11 q9 10 18 0" ${pen(3)} fill="none"/><ellipse cx="-22" cy="10" rx="5" ry="3.400" fill="#f7a8a8"/><ellipse cx="22" cy="10" rx="5" ry="3.400" fill="#f7a8a8"/>`,
    none: `<circle cx="-13" cy="0" r="3" fill="#4a3a32"/><circle cx="13" cy="0" r="3" fill="#4a3a32"/><ellipse cy="16" rx="9" ry="7" fill="#c9593a" ${pen(2)}/>` }[how]}`);
  const saltPot = (x, y, s) => at(x, y, s, `<path d="M-10 -8 H10 L13 18 H-13Z" fill="#fff" ${pen(2.4)}/><path d="M-10 -8 A10 9 0 0 1 10 -8Z" fill="#a9b3bf" ${pen(2.4)}/><path d="M-4 -11 h.1 M0 -13 h.1 M4 -11 h.1" ${pen(2.4)}/>`);
  const flakesAt = (list) => list.map(([x, y]) => `<path d="M${x - 6} ${y} h12 M${x} ${y - 6} v12 M${x - 4} ${y - 4} l8 8 M${x + 4} ${y - 4} l-8 8" stroke="#7fb8e4" stroke-width="2.200" stroke-linecap="round"/>`).join("");
  // An orange opened: a ring of peel and what lies in it.
  const opened = (x, y, s, how) => at(x, y, s, `<circle r="40" fill="#f6a03c" ${pen(3)}/><circle r="33" fill="#fff1d6" stroke="#f3d29a" stroke-width="2"/>${{
    seg: [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -5 C-9 -12 -10 -28 0 -29 C10 -28 9 -12 0 -5Z" fill="#f9b04a" ${pen(2)} transform="rotate(${a})"/>`).join(""),
    hollow: `<circle r="27" fill="#fdf8ec" stroke="#e5cfa4" stroke-width="2.600" stroke-dasharray="5 5"/>`,
    stone: `<path d="M-22 10 C-26 -8 -10 -22 4 -20 C20 -20 26 -2 20 12 C10 22 -14 22 -22 10Z" fill="#b9bec8" ${pen(2.6)}/>` }[how]}`);
  // One segment close by, its little bags of juice showing.
  const juicy = (x, y, s) => at(x, y, s, `<path d="M-46 -10 C-30 34 30 34 46 -10 C20 -20 -20 -20 -46 -10Z" fill="#fbc05e" ${pen(3)}/>${[[-28, -4, 40], [-14, -6, 20], [0, -7, 0], [14, -6, -20], [28, -4, -40], [-18, 10, 24], [-4, 10, 6], [10, 10, -12], [22, 7, -30]].map(([a, b, t]) => `<path d="M0 -8 C6 0 5 9 0 10 C-5 9 -6 0 0 -8Z" fill="#f6932c" stroke="#fff1d6" stroke-width="1.600" transform="translate(${a},${b}) rotate(${t})"/>`).join("")}`);
  // A pineapple plant from the side; the fruit stands in the middle of its leaves.
  const pineBush = (x, y, s, fruit) => at(x, y, s, `${fruit ? at(0, -30, 1, `<path d="M0 -26 L-6 -48 L-1 -40 L0 -54 L2 -40 L8 -48 L4 -26Z" fill="${LEAF}" ${pen(2.2)}/><ellipse rx="17" ry="24" fill="#f6b73c" ${pen(2.8)}/><path d="M-14 -12 L12 14 M-16 2 L2 20 M-2 -22 L16 -2 M14 -12 L-12 14 M16 2 L-2 20 M2 -22 L-16 -2" stroke="#c98d2e" stroke-width="2"/>`) : ""}${[-74, -50, -26, 26, 50, 74].map((a) => `<path d="M-7 2 C-8 -24 -4 -44 0 -56 C4 -44 8 -24 7 2Z" fill="${LEAF}" ${pen(2.4)} transform="translate(0,14) rotate(${a})"/>`).join("")}${[-12, 12].map((a) => `<path d="M-8 4 C-8 -8 -4 -22 0 -30 C4 -22 8 -8 8 4Z" fill="#8fce7c" ${pen(2.4)} transform="translate(${a},16) rotate(${a})"/>`).join("")}`);
  const pineOne = (x, y, w) => pic("pineapple", x, y, w);
  // The dragon fruit's cactus hangs down over a post.
  const dragonBush = (x, y, s, how) => at(x, y, s, `<rect x="-7" y="-24" width="14" height="82" fill="#c98d5b" ${pen(2.6)}/>${["M0 -26 C-20 -52 -50 -40 -50 -4", "M0 -26 C20 -52 50 -40 50 -4", "M0 -26 C-10 -44 -28 -34 -28 26", "M0 -26 C10 -44 28 -34 28 26", "M0 -24 C-4 -36 -14 -30 -13 34", "M0 -24 C4 -36 14 -30 13 34"].map((d) => twice(d, LEAF, 13, 8.4) + `<path d="${d}" stroke="#4f9a49" stroke-width="2" fill="none"/><path d="${d}" stroke="#fff" stroke-width="11" fill="none" stroke-dasharray="1.800 9" opacity=".9"/>`).join("")}${how === "fruit" ? [[-50, 6], [50, 6], [-28, 38], [28, 38]].map(([a, b]) => at(a, b, 0.72, `<ellipse rx="13" ry="15" fill="#e8568c" ${pen(2.8)}/><path d="M-12 -4 L-19 -9 M12 -4 L19 -9 M-9 9 L-16 13 M9 9 L16 13 M-4 14 L-7 22 M4 14 L7 22" stroke="#8fce7c" stroke-width="4" stroke-linecap="round"/>`)).join("") : ""}`);
  const nightFlower = (x, y, s) => at(x, y, s, `${[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => `<path d="M0 0 C-10 -12 -7 -32 0 -38 C7 -32 10 -12 0 0Z" fill="#fff" ${pen(2)} transform="rotate(${a})"/>`).join("")}${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<path d="M0 0 V-15" stroke="#e8b52e" stroke-width="2.400" transform="rotate(${a})"/><circle cy="-16" r="2.600" fill="${YELLOW}" transform="rotate(${a})"/>`).join("")}<circle r="6" fill="#cfe8a8" ${pen(1.8)}/>`);
  // A banana plant: big leaves on a soft stem.
  const bananaPlant = (x, y, s, fruit) => at(x, y, s, `<path d="M-12 62 C-9 30 -8 0 -6 -12 H7 C9 0 10 30 13 62Z" fill="#c9dd95" ${pen(2.8)}/><path d="M-4 60 C-3 30 -2 8 0 -10 M5 60 C5 36 4 16 3 0" stroke="#9cba62" stroke-width="2.400" fill="none"/>${[[-64, 1], [-26, 1.04], [24, 1.04], [62, 1]].map(([a, k]) => `<path d="M0 0 C-16 -18 -15 -48 0 -66 C15 -48 16 -18 0 0Z" fill="${LEAF}" ${pen(2.6)} transform="translate(0,-8) rotate(${a}) scale(${k})"/><path d="M0 -4 V-58" stroke="#4f9a49" stroke-width="2.200" transform="translate(0,-8) rotate(${a})"/>`).join("")}${fruit ? at(24, 14, 0.42, bunch(0, 0, 1, YELLOW)) : ""}`);
  const bagWith = (x, y, s, inner) => at(x, y, s, `<path d="M-52 -38 H52 L46 48 a8 8 0 0 1 -8 6 H-38 a8 8 0 0 1 -8 -6Z" fill="#e6f1f8" ${pen(3)}/>${inner}<path d="M-52 -38 Q-26 -46 0 -38 T52 -38" ${pen(3)} fill="none"/>`);
  const pufflets = (list) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.500" fill="#fff" stroke="#b79be0" stroke-width="2.400"/>`).join("");
  const cabbageLeaf = (x, y, s) => at(x, y, s, `<path d="M0 44 C-12 30 -44 26 -42 -4 C-42 -30 -20 -44 0 -42 C20 -44 42 -30 42 -4 C44 26 12 30 0 44Z" fill="#b5dd95" ${pen(2.8)}/><path d="M0 42 V-30 M0 16 L-24 0 M0 16 L24 0 M0 -4 L-18 -20 M0 -4 L18 -20" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`);
  const seedsOf = (x, y, s, fill) => at(x, y, s, [[-16, -8, 20], [4, -16, -30], [20, -2, 10], [-6, 6, 60], [12, 16, -15], [-20, 16, 0]].map(([a, b, t]) => `<ellipse cx="${a}" cy="${b}" rx="8" ry="5.400" fill="${fill || "#c98d5b"}" ${pen(2)} transform="rotate(${t} ${a} ${b})"/>`).join(""));
  const rootsOnly = (x, y, s) => at(x, y, s, `<path d="M-26 -30 H26" stroke="#7cc06a" stroke-width="7" stroke-linecap="round"/>${twice("M0 -28 C-2 -4 4 16 -2 44 M-1 -8 C-12 0 -22 6 -26 22 M1 0 C12 6 20 14 24 30 M-2 18 C-8 24 -12 30 -14 40", "#fff6e6", 9, 5)}`);
  // An old loofah: a net of dry threads.
  const dryLoofah = (x, y, s, turn) => at(x, y, s, `<rect x="-20" y="-44" width="40" height="88" rx="19" fill="#e9cf98" ${pen(3)}/><path d="M-19 -28 L19 -8 M-19 -8 L19 12 M-19 12 L19 32 M19 -28 L-19 -8 M19 -8 L-19 12 M19 12 L-19 32 M-7 -42 V42 M7 -42 V42" stroke="#b98d49" stroke-width="2.600" stroke-linecap="round"/>`, turn);
  const bubblesAt = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#8fc9ee" stroke-width="2.200"/>`).join("");
  const dishOf = (x, y, s) => at(x, y, s, `<path d="M-38 -12 H38 C36 14 20 24 0 24 C-20 24 -36 14 -38 -12Z" fill="#8fc3ea" ${pen(2.8)}/><ellipse cy="-12" rx="38" ry="9" fill="#d8effa" ${pen(2.4)}/>`);
  const pepperOf = (x, y, s, fill) => at(x, y, s, `<path d="M-6 -30 C-26 -38 -42 -20 -36 6 C-34 26 -20 38 -10 32 C-4 38 6 38 10 32 C22 38 34 24 36 4 C42 -22 24 -38 6 -30 C2 -26 -2 -26 -6 -30Z" fill="${fill}" ${pen(3)}/><path d="M-12 -22 C-18 -4 -16 14 -10 26 M12 -22 C18 -4 16 14 10 26" stroke="${LINE}" stroke-width="2" fill="none" opacity=".45"/><path d="M0 -28 C0 -38 4 -44 12 -46" stroke="${LINE}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M0 -28 C0 -38 4 -44 12 -46" stroke="#5fa84f" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-26 -14 q2 -8 9 -10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`);
  // A tomato stalk with what hangs on it.
  const stalkOf = (inner) => vineOf("M-30 -60 C-10 -52 6 -40 2 -18") + vineLeaf(-24, -40, 0.7, -20) + vineLeaf(24, -40, 0.7, 30) + inner;
  const tomOf = (x, y, s, fill, two) => at(x, y, s, `<circle r="26" fill="${fill}" ${pen(3)}/>${two ? `<path d="M-25 -5 C-12 4 10 -6 25 6 A26 26 0 0 1 -24 9Z" fill="${two}"/><circle r="26" fill="none" ${pen(3)}/>` : ""}<path d="M0 -25 L-14 -20 L-5 -17 L-7 -7 L0 -15 L7 -7 L5 -17 L14 -20Z" fill="#5fa84f" ${pen(1.8)}/><path d="M-15 2 q0 -8 6 -11" stroke="#fff" stroke-width="3.600" fill="none" stroke-linecap="round" opacity=".8"/>`);
  const yellowBloom = (x, y, s) => at(x, y, s, `${[0, 72, 144, 216, 288].map((a) => `<path d="M0 0 C-10 -8 -8 -24 0 -30 C8 -24 10 -8 0 0Z" fill="${YELLOW}" ${pen(2.2)} transform="rotate(${a})"/>`).join("")}<circle r="6" fill="#f0a04b" ${pen(2)}/>`);
  // Sweet potato: leaves over the ground, roots under it.
  const yam = (x, y, s, turn) => at(x, y, s, `<path d="M-28 0 C-24 -14 10 -16 22 -8 C32 -4 36 2 40 4 C32 8 26 14 10 14 C-10 16 -30 12 -28 0Z" fill="#c4567a" ${pen(2.8)}/><path d="M-14 -5 h7 M4 -8 h7 M-4 7 h8 M14 4 h6" stroke="#8f3455" stroke-width="2.200" stroke-linecap="round"/>`, turn);
  const yamTop = (x, y, s) => at(x, y, s, `${vineOf("M0 6 C-16 -4 -34 -4 -52 2")}${vineOf("M0 6 C16 -6 34 -6 54 0")}${vineLeaf(-46, -8, 0.8, -18)}${vineLeaf(-22, -14, 0.9, -8)}${vineLeaf(2, -18, 1, 0)}${vineLeaf(26, -15, 0.9, 10)}${vineLeaf(48, -10, 0.8, 20)}`);
  const broccoliOf = (x, y, s, how) => at(x, y, s, `<path d="M-13 44 C-10 26 -12 16 -26 6 H26 C12 16 10 26 13 44Z" fill="#c9e2a4" ${pen(2.8)}/>${[[-26, -4, 17], [26, -4, 17], [-12, -20, 19], [13, -20, 19], [0, -2, 18]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#5fa84f" ${pen(2.6)}/>`).join("")}${[[-30, -8], [-22, 0], [-14, -26], [-6, -18], [8, -26], [18, -18], [28, -8], [22, 2], [-4, -4], [6, 4], [0, -10], [-18, -14], [12, -12]].map(([a, b]) => (how === "bloom" ? at(a, b - 2, 0.32, yellowBloom(0, 0, 1)) : `<circle cx="${a}" cy="${b}" r="3" fill="#8fce7c"/>`)).join("")}`);
  const budBall = (x, y, s) => at(x, y, s, [[0, 0], [22, 0], [-22, 0], [11, -19], [-11, -19], [11, 19], [-11, 19]].map(([a, b]) => `<path d="M${a} ${b + 11} C${a - 12} ${b + 8} ${a - 11} ${b - 9} ${a} ${b - 12} C${a + 11} ${b - 9} ${a + 12} ${b + 8} ${a} ${b + 11}Z" fill="#6fb35c" ${pen(2.2)}/><path d="M${a} ${b - 11} L${a - 4} ${b - 2} M${a} ${b - 11} L${a + 4} ${b - 2}" stroke="${YELLOW}" stroke-width="3" stroke-linecap="round"/>`).join(""));
  const spudOf = (x, y, s, how) => at(x, y, s, `${{ wing: [-1, 1].map((d) => `<path d="M${d * 26} -8 C${d * 34} -30 ${d * 58} -34 ${d * 60} -22 C${d * 58} -12 ${d * 54} -8 ${d * 48} -2 C${d * 42} 4 ${d * 34} 4 ${d * 26} 2Z" fill="#fff" ${pen(2.6)}/>`).join(""), hair: `<path d="M-24 -14 C-42 0 -42 26 -36 42 M-18 -22 C-46 -16 -50 14 -48 38 M24 -14 C42 0 42 26 36 42 M18 -22 C46 -16 50 14 48 38" stroke="#5d4436" stroke-width="7" fill="none" stroke-linecap="round"/>` }[how] || ""}<path d="M-34 4 C-36 -18 -16 -28 6 -26 C28 -24 38 -8 34 8 C30 26 8 28 -8 26 C-24 26 -34 18 -34 4Z" fill="${how === "green" ? "#b9c47c" : "#d9b27a"}" ${pen(3)}/><path d="M-16 -6 q3 -3 6 0 M12 -10 q3 -3 6 0 M-2 12 q3 -3 6 0 M18 8 q3 -3 6 0" stroke="#a37a45" stroke-width="2.600" fill="none" stroke-linecap="round"/>${how === "hair" ? `<path d="M-30 -10 C-22 -34 22 -34 30 -10 C14 -22 -14 -22 -30 -10Z" fill="#5d4436" ${pen(2.4)}/>` : ""}${how === "sprout" || how === "green" ? [[-14, -22, -14], [4, -26, 4], [20, -20, 16]].map(([a, b, t]) => at(a, b, 1, `${twice("M0 4 V-16", "#dff0c0", 8, 4.4)}<path d="M0 -14 q-3 -9 -10 -8 q1 9 10 8 q3 -9 10 -8 q-1 9 -10 8" fill="${LEAF}" ${pen(1.8)}/>`, t)).join("") : ""}`);

  // ---------- 比一比 ----------
  // A log, a pot plant: how high things stand. Everybody on one floor.
  const onFloor = (list) => list.map(([name, x, foot, w]) => pic(name, x, foot - w * 0.44, w)).join("");
  const twoFloors = (x, y, s) => at(x, y, s, `<rect x="-34" y="-62" width="68" height="122" fill="#fff1dc" ${pen(3)}/><path d="M-42 -62 L0 -92 L42 -62Z" fill="#e8745a" ${pen(3)}/><path d="M-34 0 H34" ${pen(3)}/><rect x="-24" y="-46" width="18" height="24" fill="#cdeafa" ${pen(2.2)}/><rect x="6" y="-46" width="18" height="24" fill="#cdeafa" ${pen(2.2)}/><rect x="-24" y="16" width="18" height="22" fill="#cdeafa" ${pen(2.2)}/><path d="M6 60 V20 H24 V60" fill="#c98d5b" ${pen(2.2)}/>`);
  // Scales: tilt below 0 goes down on the left.
  const scaleAt = (x, y, s, tilt, left, right) => at(x, y, s, `<path d="M0 -44 V46 M-24 48 H24" ${pen(6)}/><g transform="rotate(${tilt} 0 -44)"><path d="M-54 -44 H54" ${pen(6)}/></g>${[[-1, left], [1, right]].map(([d, inner]) => { const dy = d * 54 * Math.sin((tilt * Math.PI) / 180); return at(d * 54, round(-44 + dy), 1, `<path d="M0 0 L-20 40 H20Z" ${pen(2)} fill="none"/>${inner}<path d="M-27 40 H27 C24 52 -24 52 -27 40Z" fill="${GOLD}" ${pen(2.6)}/>`); }).join("")}`);
  const slime = (x, y, s) => at(x, y, s, `<path d="M-90 0 H30" stroke="#e9f5fa" stroke-width="8" fill="none" stroke-linecap="round"/>`);
  // The picture of the koala with its eyes shut.
  const dozing = (x, y, w) => pic("koala", x, y, w) + [0.305, 0.575].map((k) => at(x + (k - 0.5) * w, y - 0.161 * w, w / 100, `<circle r="4" fill="#b8b8c5"/>${ink("M-3.4 0 q3.4 3 6.8 0", 1.5)}`)).join("");
  const boulder = (x, y, s) => at(x, y, s, `<path d="M-36 22 C-42 -2 -24 -28 2 -28 C28 -28 42 -4 36 22Z" fill="#b9bec8" ${pen(3)}/><path d="M-14 -10 q8 -8 18 -6 M8 6 h10" stroke="#8d99a8" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  // An ant from the side, plain; carrying or pushing.
  const antOf = (x, y, s, how) => at(x, y, s, `<path d="M-18 8 L-28 28 M-6 10 L-8 30 M6 10 L14 30" ${pen(3.4)}/><ellipse cx="-26" cy="0" rx="17" ry="12" fill="#7b5a4a" ${pen(2.8)}/><circle cx="0" cy="2" r="9" fill="#7b5a4a" ${pen(2.8)}/><circle cx="20" cy="-6" r="13" fill="#7b5a4a" ${pen(2.8)}/><path d="M26 -18 q4 -10 12 -10 M16 -18 q0 -11 7 -15" ${pen(2.6)} fill="none"/><circle cx="24" cy="-8" r="4" fill="#fff"/><circle cx="25" cy="-8" r="2" fill="#4a3a32"/>${how === "worry" ? `<ellipse cx="25" cy="2" rx="3" ry="2.400" fill="#f7b3a0"/>` : `<path d="M20 1 q4 4 8 0" stroke="#fff" stroke-width="2.200" fill="none" stroke-linecap="round"/>`}`);
  const hopArc = (d) => `<path d="${d}" stroke="${GOLD}" stroke-width="4.500" stroke-dasharray="8 7" fill="none" stroke-linecap="round"/>`;
  // The tallest tree: a long red stem with small branches.
  const redwood = (x, foot, h) => at(x, foot, 1, `<path d="M-9 0 C-6 ${-h * 0.4} -4 ${-h * 0.8} 0 ${-h} C4 ${-h * 0.8} 6 ${-h * 0.4} 9 0Z" fill="#b5613c" ${pen(2.6)}/>${[0.42, 0.52, 0.62, 0.72, 0.82, 0.92].map((k, i) => `<path d="M0 ${round(-h * k - 14)} C${-26 + i * 3} ${round(-h * k - 4)} ${-26 + i * 3} ${round(-h * k + 8)} ${-20 + i * 2} ${round(-h * k + 9)} C-8 ${round(-h * k + 5)} 8 ${round(-h * k + 5)} ${20 - i * 2} ${round(-h * k + 9)} C${26 - i * 3} ${round(-h * k + 8)} ${26 - i * 3} ${round(-h * k - 4)} 0 ${round(-h * k - 14)}Z" fill="#5fa84f" ${pen(2)}/>`).join("")}`);
  const skyTower = (x, foot, h, w) => `<rect x="${x - w / 2}" y="${foot - h}" width="${w}" height="${h}" rx="3" fill="#a9c7e4" ${pen(2.6)}/>${Array.from({ length: Math.floor((h - 12) / 9) }, (_, i) => `<path d="M${x - w / 2 + 6} ${foot - h + 9 + i * 9} H${x + w / 2 - 6}" stroke="#fff" stroke-width="4" stroke-dasharray="6 4"/>`).join("")}`;
  const ballOf = (x, y, r, kind) => at(x, y, 1, `<circle r="${r}" fill="${{ iron: "#7d8896", wood: "#d9a066", foam: "#fff" }[kind]}" ${pen(3)}/>${{
    iron: `<path d="M${-r * 0.6} ${-r * 0.3} q${r * 0.2} ${-r * 0.4} ${r * 0.6} ${-r * 0.45}" stroke="#e6ecf2" stroke-width="${round(r * 0.16)}" fill="none" stroke-linecap="round"/>`,
    wood: `<path d="M${-r * 0.9} ${-r * 0.2} Q0 ${-r * 0.7} ${r * 0.9} ${-r * 0.2} M${-r * 0.95} ${r * 0.2} Q0 ${-r * 0.2} ${r * 0.95} ${r * 0.2} M${-r * 0.75} ${r * 0.6} Q0 ${r * 0.3} ${r * 0.75} ${r * 0.6}" stroke="#a86f3c" stroke-width="2.600" fill="none"/>`,
    foam: [[-0.5, -0.3], [0, -0.55], [0.45, -0.3], [-0.25, 0.05], [0.25, 0], [-0.55, 0.3], [0, 0.4], [0.5, 0.35], [-0.2, 0.7], [0.3, 0.7]].map(([a, b]) => `<circle cx="${round(a * r)}" cy="${round(b * r)}" r="${round(r * 0.17)}" fill="none" stroke="#d5dce4" stroke-width="2"/>`).join("") }[kind]}`);
  const tortoiseOf = (x, y, s) => at(x, y, s, `<path d="M-30 20 V44 H-14 V24 M16 24 V44 H32 V18" fill="#8a9a6a" ${pen(2.8)}/><path d="M36 6 C50 4 48 -18 58 -24 C70 -30 80 -18 74 -8 C68 0 64 14 42 22Z" fill="#8a9a6a" ${pen(2.8)}/><circle cx="66" cy="-17" r="2.600" fill="#4a3a32"/><path d="M66 -7 q5 1 8 -2" ${pen(2)} fill="none"/><path d="M-46 22 C-48 -22 -24 -44 2 -44 C28 -44 48 -22 46 22 C20 30 -20 30 -46 22Z" fill="#a8885a" ${pen(3)}/><path d="M-20 -14 L0 -28 L20 -14 L16 8 H-16Z M-20 -14 L-40 -8 M20 -14 L40 -8 M0 -28 V-43 M-16 8 L-22 25 M16 8 L22 25" ${pen(2.4)} fill="none"/>`);
  const chalkStick = (x, y, s) => at(x, y, s, `<g transform="rotate(-40)"><rect x="-38" y="-10" width="76" height="20" rx="4" fill="#fff" ${pen(3)}/><ellipse cx="38" cy="0" rx="5" ry="10" fill="#eef1f5" ${pen(2.4)}/></g>`);
  const crayonStick = (x, y, s) => at(x, y, s, `<g transform="rotate(-40)"><path d="M26 -9 L44 -3 V3 L26 9Z" fill="#ee6055" ${pen(2.6)}/><rect x="-42" y="-11" width="68" height="22" rx="3" fill="#ee6055" ${pen(3)}/><path d="M-30 -11 V11 M14 -11 V11" stroke="#fff" stroke-width="4"/></g>`);
  const lightRay = (x, y, s) => at(x, y, s, `${sunBall(0, 0, 20)}${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -32 V-46" stroke="${GOLD}" stroke-width="6" stroke-linecap="round" transform="rotate(${a})"/>`).join("")}`);
  // A falcon that dives with its wings folded.
  const diver = (x, y, s, turn) => at(x, y, s, `<path d="M-6 -44 L0 -62 L6 -44Z" fill="#5b6b80" ${pen(2.4)}/><path d="M0 48 C-10 44 -14 34 -13 24 C-30 6 -24 -22 -8 -48 H8 C24 -22 30 6 13 24 C14 34 10 44 0 48Z" fill="#5b6b80" ${pen(2.8)}/><path d="M0 24 C-9 12 -9 -10 0 -34 C9 -10 9 12 0 24Z" fill="#fff6e6" ${pen(1.8)}/><path d="M-5 0 h3 M2 -6 h3 M-4 -14 h3 M1 10 h3" stroke="#5b6b80" stroke-width="2.200"/><path d="M-5 40 L0 54 L5 40Z" fill="${YELLOW}" ${pen(2)}/><circle cx="-6" cy="33" r="2.400" fill="#fff"/><circle cx="6" cy="33" r="2.400" fill="#fff"/><path d="M-10 28 l5 3 M10 28 l-5 3" ${pen(2)}/>`, turn);
  // The biggest flower: five thick spotted petals and a bowl.
  const rafflesia = (x, y, s) => at(x, y, s, `${[0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a})"><path d="M-14 -12 C-36 -24 -28 -52 0 -52 C28 -52 36 -24 14 -12Z" fill="#c8483c" ${pen(2.8)}/><circle cx="-12" cy="-36" r="3.600" fill="#f7cdb8"/><circle cx="4" cy="-42" r="4.200" fill="#f7cdb8"/><circle cx="14" cy="-30" r="3.400" fill="#f7cdb8"/><circle cx="-2" cy="-27" r="3" fill="#f7cdb8"/></g>`).join("")}<circle r="19" fill="#e07a5c" ${pen(2.8)}/><circle r="11" fill="#7a2a24" ${pen(2)}/>`);
  const flyOf = (x, y, s) => at(x, y, s, `<ellipse cx="-7" cy="-7" rx="8" ry="5" fill="#e2f3fb" ${pen(1.6)} transform="rotate(-30 -7 -7)"/><ellipse cx="7" cy="-7" rx="8" ry="5" fill="#e2f3fb" ${pen(1.6)} transform="rotate(30 7 -7)"/><ellipse rx="7" ry="5.500" fill="#4a4a55"/><circle cx="-4" cy="-1" r="2" fill="#ee6055"/><circle cx="4" cy="-1" r="2" fill="#ee6055"/>`);
  // Seven neck bones one on another, long or short.
  const boneRow = (x, top, h, w) => Array.from({ length: 7 }, (_, i) => at(x, round(top + h * (i + 0.5)), 1, `<path d="M${-w} ${round(-h * 0.4)} C${round(-w * 0.5)} ${round(-h * 0.2)} ${round(-w * 0.5)} ${round(h * 0.2)} ${-w} ${round(h * 0.4)} H${w} C${round(w * 0.5)} ${round(h * 0.2)} ${round(w * 0.5)} ${round(-h * 0.2)} ${w} ${round(-h * 0.4)}Z" fill="#fffaf0" ${pen(2)}/>`)).join("");
  const cottonBag = (x, y, s) => at(x, y, s, `<path d="M-40 28 C-52 0 -40 -26 -18 -28 C-8 -40 12 -40 20 -28 C44 -26 50 2 40 28 C20 36 -20 36 -40 28Z" fill="#fff" ${pen(3)}/><path d="M-20 -8 q8 -10 18 -2 M6 6 q9 -9 18 0 M-14 16 q8 -8 16 0" stroke="#d5dce4" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  const ironBlock = (x, y, s) => at(x, y, s, `<path d="M-20 12 L-14 -12 H14 L20 12Z" fill="#7d8896" ${pen(2.8)}/><path d="M-9 -6 H4" stroke="#e6ecf2" stroke-width="3" stroke-linecap="round"/>`);
  // The giant squid's eye.
  const bigEye = (x, y, r) => at(x, y, 1, `<circle r="${r}" fill="#fff" ${pen(3)}/><circle r="${round(r * 0.74)}" fill="#f3a65a" ${pen(2)}/><circle r="${round(r * 0.46)}" fill="#2f2a33"/><circle cx="${round(r * 0.18)}" cy="${round(-r * 0.18)}" r="${round(r * 0.14)}" fill="#fff"/>`);
  const iceLand = (y) => wash("#d8e8f6") + `<path d="M-90 ${y + 90} V${y + 26} L-52 ${y - 8} L-26 ${y + 10} L6 ${y - 26} L36 ${y + 4} L56 ${y - 10} L90 ${y + 22} V${y + 90}Z" fill="#fff" ${pen(2.6)}/>`;
  const iceSea = (y) => wash("#d8e8f6") + `<rect x="-400" y="${y}" width="1200" height="400" fill="#6db4e0"/><path d="M-400 ${y} ${"q7 -7 14 0 t14 0 ".repeat(40)}" stroke="#5aa9dc" stroke-width="3.400" fill="none"/>`;
  const poleBall = (x, y, r, end) => pic("earth", x, y, r * 2.4) + `<path d="M${x} ${y - r - 14} V${y - r + 2} M${x} ${y + r + 14} V${y + r - 2}" ${pen(4)}/>${end === "both" ? ask(x + r * 0.9, y - r - 2, 1.3) + ask(x + r * 0.9, y + r + 8, 1.3) : ""}`;
  const coldStick = (x, y, s, level) => at(x, y, s, `<rect x="-7" y="-40" width="14" height="66" rx="7" fill="#fff" ${pen(2.6)}/><circle cy="30" r="12" fill="#5b9fe0" ${pen(2.6)}/><path d="M0 28 V${26 - level}" stroke="#5b9fe0" stroke-width="7" stroke-linecap="round"/><path d="M12 -30 h7 M12 -16 h7 M12 -2 h7 M12 12 h7" ${pen(2)}/>`);
  const iceBear = (x, y, w) => pic("polar-bear", x, y, w);

  // ---------- 樂器 ----------
  const violinOf = (x, y, s, turn) => at(x, y, s, `<path d="M-4 -58 H4 V-20 H-4Z" fill="#6b4a3a" ${pen(2.4)}/><path d="M-6 -66 C-12 -74 12 -74 6 -66 L5 -56 H-5Z" fill="#8b5a3c" ${pen(2.4)}/><path d="M-10 -61 h6 M4 -61 h6" ${pen(3)}/><path d="M0 -22 C22 -24 24 -4 14 4 C12 10 30 14 26 32 C22 50 -22 50 -26 32 C-30 14 -12 10 -14 4 C-24 -4 -22 -24 0 -22Z" fill="#c9743f" ${pen(3)}/><path d="M-10 6 q-3 7 0 14 M10 6 q3 7 0 14" ${pen(2.4)} fill="none"/><path d="M-8 22 H8 M-4 40 H4" ${pen(3)}/><path d="M-3 -56 V38 M0 -56 V38 M3 -56 V38" stroke="#fff6e6" stroke-width="1.200"/>`, turn);
  const bowFor = (x, y, s, turn) => at(x, y, s, `<path d="M-52 -5 C-20 -14 20 -14 52 -6" stroke="${LINE}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-52 -5 C-20 -14 20 -14 52 -6" stroke="#a85c35" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-50 5 H50" stroke="#c3b9ab" stroke-width="7"/><path d="M-50 5 H50" stroke="#fffaf0" stroke-width="4"/><path d="M-54 -7 H-40 V8 H-54Z" fill="#4a3a32"/><path d="M48 -8 L56 -2 L50 7Z" fill="#a85c35" ${pen(2)}/>`, turn);
  const buzzes = (x, y, s) => at(x, y, s, `<path d="M-8 -10 q-7 10 0 20 M-16 -15 q-11 15 0 30 M8 -10 q7 10 0 20 M16 -15 q11 15 0 30" stroke="#e8694a" stroke-width="3.600" fill="none" stroke-linecap="round"/>`);
  const drumHead = (x, y, s, hard) => at(x, y, s, `<path d="M-46 0 V34 A46 13 0 0 0 46 34 V0Z" fill="${RED}" ${pen(3)}/><path d="M-46 32 L-30 8 L-15 42 L0 12 L15 42 L30 8 L46 32" stroke="#fff6e6" stroke-width="3.400" fill="none"/><ellipse rx="46" ry="13" fill="#fff6e6" ${pen(3)}/>${hard ? `<path d="M-30 -2 Q0 12 30 -2" stroke="#d9b48c" stroke-width="3" fill="none"/>` : ""}`);
  const fistStick = (x, y, s, turn) => at(x, y, s, `${twice("M0 0 L0 -52", "#e0b98a", 9, 5)}<circle cy="2" r="7" fill="#e0b98a" ${pen(2.6)}/><circle cy="-52" r="11" fill="${SKIN}" ${pen(2.8)}/><path d="M-8 -54 h15 M-8 -49 h15" ${pen(1.600)}/>`, turn);
  // Strings close by: how many run down a neck.
  const stringsOf = (x, y, s, list) => at(x, y, s, `<rect x="-34" y="-54" width="68" height="108" rx="12" fill="#a85c35" ${pen(3)}/><rect x="-26" y="-46" width="52" height="92" rx="8" fill="#c9834f"/>${list.map((a) => `<path d="M${a} -52 V52" stroke="#fff6e6" stroke-width="${list.length > 4 ? 2.2 : 4}"/>`).join("")}`);
  // One string that shakes, thick or thin; slow is wide and low.
  const shakes = (x, y, s, thick) => at(x, y, s, `<rect x="-70" y="-26" width="140" height="52" rx="10" fill="#d99a5e" ${pen(3)}/><path d="M-62 0 H62" stroke="${LINE}" stroke-width="${thick ? 16 : 6.500}" stroke-linecap="round"/><path d="M-62 0 H62" stroke="#e9d9a8" stroke-width="${thick ? 11 : 2.600}" stroke-linecap="round"/>${thick ? '<path d="M-54 -4 l8 8 M-38 -4 l8 8 M-22 -4 l8 8 M-6 -4 l8 8 M10 -4 l8 8 M26 -4 l8 8 M42 -4 l8 8" stroke="#a88d4a" stroke-width="2.400"/>' : ""}`);
  const swing = (x, y, w, h, n, color) => `<path d="M${x} ${y} ${Array.from({ length: n }, (_, i) => `q${round(w / n / 2)} ${i % 2 ? h : -h} ${round(w / n)} 0`).join(" ")}" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const guitarTop = (x, y, s, inner) => at(x, y, s, `<path d="M-8 -62 H8 V-30 H-8Z" fill="#6b4a3a" ${pen(2.6)}/><path d="M0 -38 C30 -40 34 -16 24 -4 C22 4 44 10 40 32 C36 56 -36 56 -40 32 C-44 10 -22 4 -24 -4 C-34 -16 -30 -40 0 -38Z" fill="#e9a94e" ${pen(3)}/><circle cy="8" r="15" fill="#5b4033" ${pen(2.6)}/>${inner || ""}`);
  const guitarStrings = '<path d="M-4 -60 V36 M0 -60 V36 M4 -60 V36" stroke="#fff6e6" stroke-width="1.600"/><path d="M-14 37 H14" stroke="#7b5a45" stroke-width="7" stroke-linecap="round"/>';
  // A recorder from the front, its holes open or shut by finger tips.
  const pipe = (x, y, s, shut, turn) => at(x, y, s, `<path d="M-7 -66 H7 L10 -50 H-10Z" fill="#fff6e6" ${pen(2.6)}/><rect x="-11" y="-50" width="22" height="98" rx="5" fill="#fff6e6" ${pen(3)}/><path d="M-13 48 H13 L16 64 H-16Z" fill="#fff6e6" ${pen(3)}/><path d="M-11 -34 H11" ${pen(2.4)}/><rect x="-4" y="-46" width="8" height="7" fill="#4a3a32"/>${[-22, -8, 6, 20, 34].map((b) => (shut ? `<ellipse cx="0" cy="${b}" rx="9" ry="6" fill="${SKIN}" ${pen(2)}/>` : `<circle cy="${b}" r="3.800" fill="#4a3a32"/>`)).join("")}`, turn);

  const ART = {
    greenbanana: {
      guess: { green: () => bunch(0, 0, 0.98, "#8fce5c"), blue: () => bunch(0, 0, 0.98, "#7fb1ea"), purple: () => bunch(0, 0, 0.98, "#b48be0") },
      reveal: () => day(128) + move("ex-show", bunch(74, 74, 1.24, "#8fce5c"), 0.1) + arrow(120, 78, 142, 78) + move("ex-show", bunch(186, 74, 1.24, "#cbd957"), 0.6) + arrow(232, 78, 254, 78) + move("ex-pop", bunch(302, 74, 1.24, YELLOW), 1.1),
    },
    melonvine: {
      stage: () => wash("#fdf3e2") + wholeMelon(150, 214, 1.7) + ask(262, 214, 2.2),
      guess: { vine: () => ground(20) + vineOf("M-70 30 C-40 14 -20 26 10 14 C24 8 44 14 70 4") + vineLeaf(-32, 8, 0.9, -10) + vineLeaf(28, -4, 0.9, 14) + wholeMelon(0, 34, 0.74), tree: () => ground(52) + fruitTree(0, 2, 0.88, wholeMelon(-14, -14, 0.38) + wholeMelon(16, -4, 0.38)), soil: () => inSoil(wholeMelon(0, 30, 0.72)) },
      reveal: () => day(76) + move("ex-show", vineOf("M-10 92 C40 70 70 104 120 88 C170 72 210 108 260 90 C300 76 330 92 380 84"), 0.1) + vineLeaf(52, 66, 1.1, -10) + vineLeaf(150, 66, 1.1, 8) + vineLeaf(214, 74, 1, -6) + vineLeaf(318, 64, 1.1, 10) + move("ex-pop", wholeMelon(100, 114, 0.94), 0.6) + move("ex-pop", wholeMelon(260, 114, 0.94), 1),
    },
    mangotree: {
      stage: () => wash("#fdf3e2") + pic("mango", 150, 214, 124) + ask(262, 212, 2.2),
      guess: { tree: () => ground(52) + fruitTree(0, 2, 0.88, mangoOne(-20, -8, 0.9) + mangoOne(2, -22, 0.9) + mangoOne(22, -4, 0.9)), soil: () => inSoil(pic("mango", 0, 30, 56)), water: () => inPond(pic("mango", 0, 26, 62)) },
      reveal: () => day(126) + fruitTree(104, 78, 1.14, mangoOne(-20, -8, 0.9) + mangoOne(4, -22, 0.9) + mangoOne(22, -2, 0.9)) + arrow(166, 74, 192, 74) + `<path d="M216 22 H350" stroke="${LINE}" stroke-width="13" stroke-linecap="round"/><path d="M216 22 H350" stroke="#c98d5b" stroke-width="8" stroke-linecap="round"/>` + mangoOne(246, 54, 1.4) + move("ex-slide", paperBag(312, 56, 1.8), 0.7, 0, 60) + move("ex-show", arrow(268, 56, 284, 56, 4), 1),
    },
    sourlemon: {
      stage: () => wash("#fdf3e2") + taster(138, 214, 1.44, "none") + pic("lemon", 236, 226, 84) + ask(312, 184, 1.9),
      guess: { sour: () => taster(0, 0, 1.18, "sour"), salty: () => taster(-8, 8, 1, "salty") + at(30, -40, 1.1, saltPot(0, 0, 1), 200), hot: () => taster(0, 12, 1.02, "hot") + steam(0, -34) },
      reveal: () => wash("#fdf3e2") + move("ex-pop", taster(88, 78, 1.5, "sour"), 0.1) + pic("lemon", 208, 80, 116) + move("ex-show", [[276, 40], [306, 66], [282, 96], [328, 32], [334, 104]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="12" fill="#fff6b8" stroke="${GOLD}" stroke-width="2.600"/><path d="M${a - 5} ${b - 4} L${a + 5} ${b + 4} M${a + 5} ${b - 4} L${a - 5} ${b + 4}" stroke="${GOLD}" stroke-width="2.600" stroke-linecap="round"/>`).join(""), 0.7),
    },
    segments: {
      stage: () => wash("#fdf3e2") + pic("mandarin", 150, 216, 124) + ask(264, 214, 2.2),
      guess: { seg: () => opened(0, 0, 1.08, "seg"), hollow: () => opened(0, 0, 1.08, "hollow"), stone: () => opened(0, 0, 1.08, "stone") },
      reveal: () => wash("#fdf3e2") + opened(92, 76, 1.4, "seg") + arrow(164, 76, 188, 76) + move("ex-bigger", juicy(276, 72, 1.44), 0.5) + move("ex-show", drops([[214, 122], [276, 134], [338, 120]]), 1.2),
    },
    pineplant: {
      stage: () => wash("#fdf3e2") + pineOne(150, 214, 132) + ask(262, 214, 2.2),
      guess: { leaf: () => ground(34) + pineBush(0, 24, 0.94, true), tree: () => ground(52) + fruitTree(0, 2, 0.88, pic("pineapple", -14, -12, 34) + pic("pineapple", 16, -6, 34)), sea: () => wash("#dff1fb") + seaAt(-34) + ground(50, "#edcf92") + pic("pineapple", 0, 20, 74) + bubblesAt([[-34, 4, 6], [-28, -12, 4], [36, 12, 5], [32, -8, 7]]) },
      reveal: () => day(112, "#d9b48c") + move("ex-show", pineBush(78, 104, 0.9, false), 0.1) + arrow(138, 78, 162, 78) + move("ex-rise", pineBush(252, 104, 1.02, true), 0.6),
    },
    canesugar: {
      guess: { cane: () => pic("sugarcane", 0, 0, 116), pepper: () => pic("green-pepper", 0, 0, 98), garlic: () => pic("garlic", 0, 0, 98) },
      reveal: () => day(130) + pic("sugarcane", 66, 74, 112) + arrow(118, 76, 140, 76) + move("ex-pop", at(182, 76, 1, `<path d="M-26 -30 H26 L21 34 H-21Z" fill="#fff" ${pen(3)}/><path d="M-24 -10 H24 L20 31 H-20Z" fill="#d9c25e"/><path d="M-26 -30 H26 L21 34 H-21Z" fill="none" ${pen(3)}/>`), 0.5) + arrow(222, 76, 244, 76) + move("ex-pop", at(300, 86, 1, `<path d="M-46 30 Q-20 -30 0 -30 Q20 -30 46 30Z" fill="#fff" ${pen(3)}/>${[[-16, 6], [0, -12], [14, 4], [-4, 16], [24, 18], [-28, 20]].map(([a, b]) => `<rect x="${a - 3}" y="${b - 3}" width="7" height="7" fill="#fdf1d2" stroke="#d9b48c" stroke-width="1.400"/>`).join("")}`), 1),
    },
    pitaya: {
      stage: () => wash("#fdf3e2") + pic("dragon-fruit", 150, 214, 130) + ask(264, 212, 2.2),
      guess: { cactus: () => ground(50) + dragonBush(0, 6, 0.8, "fruit"), pine: () => pic("pine-tree", 0, 0, 104), grass: () => pic("grass", 0, 0, 100) },
      reveal: () => night() + twinkle([[36, 22], [120, 16], [210, 30], [340, 20], [270, 14]]) + ground(132, "#33406b") + dragonBush(92, 76, 1.14, "fruit") + move("ex-bigger", nightFlower(248, 78, 1.5), 0.4) + `<path d="M326 22 A18 18 0 1 0 344 48 A15 15 0 0 1 326 22Z" fill="#fff3b8"/>`,
    },
    bananagrass: {
      stage: () => day(276) + bananaPlant(150, 220, 0.98, true) + ask(272, 206, 2.2),
      guess: { herb: () => ground(46) + at(0, 44, 1.24, [[-34, 0.9], [-16, 1.1], [0, 1.26], [16, 1.1], [34, 0.9]].map(([a, k]) => `<path d="M-6 0 C-8 -28 -4 -52 0 -62 C4 -52 8 -28 6 0Z" fill="${LEAF}" ${pen(2.4)} transform="rotate(${a}) scale(${k})"/>`).join("")), mushroom: () => pic("mushroom", 0, 0, 102), cactus: () => pic("cactus", 0, 0, 102) },
      reveal: () => day(132) + bananaPlant(92, 74, 0.94, true) + arrow(158, 74, 182, 74) + move("ex-pop", `<circle cx="262" cy="74" r="58" fill="#dcebb2" ${pen(3)}/>${[46, 34, 22, 10].map((r) => `<circle cx="${262 + (46 - r) * 0.16}" cy="74" r="${r}" fill="none" stroke="#9cba62" stroke-width="5"/>`).join("")}<path d="M262 16 q8 14 0 24" stroke="#9cba62" stroke-width="5" fill="none"/>`, 0.6),
    },
    ripen: {
      stage: () => room(264) + bagWith(176, 212, 1.24, bunch(-20, 8, 0.8, "#8fce5c") + pic("apple", 26, 14, 52)) + ask(296, 196, 2),
      guess: { yellow: () => bunch(0, 0, 0.98, YELLOW), apple: () => pic("apple", 0, 0, 100), small: () => bunch(0, 6, 0.4, "#8fce5c") },
      reveal: () => room(136) + bagWith(94, 76, 1.12, bunch(-24, 8, 0.78, "#8fce5c") + pic("apple", 24, 14, 52) + move("ex-show", pufflets([[8, -14], [-2, -2], [-14, -20], [36, -18]]), 0.5)) + arrow(170, 78, 196, 78) + move("ex-pop", bunch(270, 78, 1.4, YELLOW), 1.1),
    },
    chili: {
      stage: () => wash("#fdf3e2") + taster(138, 214, 1.44, "none") + pic("chili", 238, 224, 84) + ask(314, 184, 1.9),
      guess: { hot: () => taster(0, 14, 1.04, "hot") + flame(0, -36, 0.7), cold: () => taster(0, 4, 1.04, "cold") + flakesAt([[-40, -46], [0, -54], [40, -46]]), sweet: () => taster(0, 12, 1.04, "sweet") + pic("candy", 0, -44, 42) },
      reveal: () => wash("#fdf3e2") + move("ex-pop", taster(82, 84, 1.4, "hot"), 0.1) + move("ex-show", flame(82, 16, 0.7), 0.5) + arrow(142, 80, 166, 80) + move("ex-pop", pic("milk", 212, 76, 88), 0.7) + arrow(256, 80, 274, 80) + move("ex-show", taster(316, 84, 0.98, "sweet"), 1.2),
    },
    shoot: {
      stage: () => day(262) + pic("bamboo-shoot", 140, 210, 126) + arrow(206, 214, 234, 214) + ask(284, 212, 2.2),
      guess: { bamboo: () => pic("bamboo", 0, 0, 108), corn: () => pic("corn", 0, 0, 102), radish: () => pic("daikon", 0, 0, 104) },
      reveal: () => day(134) + pic("bamboo-shoot", 60, 104, 66) + arrow(102, 98, 124, 98) + move("ex-rise", at(168, 90, 1, `<path d="M-9 44 V-20 L0 -36 L9 -20 V44Z" fill="#b9d98a" ${pen(2.6)}/><path d="M-9 20 H9 M-9 -4 H9" ${pen(2.4)}/>`), 0.4) + arrow(202, 98, 224, 98) + move("ex-long", at(288, 72, 1, [-26, 0, 26].map((a) => `<path d="M${a - 8} 62 V-68 H${a + 8} V62Z" fill="#8fce7c" ${pen(2.6)}/><path d="M${a - 8} 34 H${a + 8} M${a - 8} 4 H${a + 8} M${a - 8} -26 H${a + 8}" ${pen(2.6)}/>`).join("") + vineLeaf(-44, -30, 0.7, -60) + vineLeaf(46, -6, 0.7, 60)), 0.9),
    },
    cabbageleaf: {
      stage: () => wash("#fdf3e2") + pic("cabbage", 150, 214, 128) + ask(262, 214, 2.2),
      guess: { leaf: () => cabbageLeaf(0, 2, 1.06), root: () => rootsOnly(0, -4, 1.04), seed: () => seedsOf(0, 0, 1.3) },
      reveal: () => day(118, "#d9b48c") + move("ex-slide", cabbageLeaf(64, 74, 0.8), 0.6, 60, 0) + move("ex-slide", cabbageLeaf(312, 74, 0.8), 0.6, -60, 0) + pic("cabbage", 188, 72, 138) + move("ex-show", arrow(112, 74, 130, 74, 5) + arrow(264, 74, 246, 74, 5), 1.1),
    },
    loofah: {
      stage: () => wash("#fdf3e2") + pic("loofah", 92, 212, 112) + arrow(154, 214, 180, 214) + dryLoofah(228, 214, 1.24, 16) + ask(310, 200, 2),
      guess: { wash: () => dishOf(0, 26, 1.1) + dryLoofah(6, -14, 0.7, 60) + bubblesAt([[-34, -8, 6], [-24, -24, 8], [40, -26, 7], [32, 4, 5]]), light: () => dryLoofah(-20, 20, 0.8, 0) + pic("light-bulb", 14, -16, 66), write: () => at(0, 0, 1, `<rect x="-40" y="-8" width="80" height="60" rx="4" fill="#fff" ${pen(2.6)}/>${ink("M-26 12 q8 -10 16 0 t16 0 t16 0 M-26 32 q8 -10 16 0 t16 0", 3)}`) + dryLoofah(16, -26, 0.66, 34) },
      reveal: () => wash("#e6f3fa") + move("ex-pop", `<circle cx="84" cy="74" r="58" fill="#f3dfb2" ${pen(3)}/><path d="M34 46 L130 112 M28 74 L112 126 M52 26 L140 86 M134 44 L38 110 M140 70 L56 126 M116 24 L28 86" stroke="#b98d49" stroke-width="5" stroke-linecap="round"/><circle cx="84" cy="74" r="58" fill="none" ${pen(3)}/>`, 0.2) + arrow(154, 76, 178, 76) + dishOf(270, 96, 1.7) + move("ex-bob", dryLoofah(278, 48, 0.94, 60), 0) + move("ex-show", bubblesAt([[212, 60, 9], [228, 36, 6], [334, 40, 9], [348, 68, 6], [318, 20, 6]]), 0.8),
    },
    watery: {
      guess: { water: () => at(0, 0, 1.06, `<path d="M-28 -40 H28 L22 42 H-22Z" fill="#fff" ${pen(3)}/><path d="M-25 -18 H25 L21 39 H-21Z" fill="#8fc9ee"/><path d="M-28 -40 H28 L22 42 H-22Z" fill="none" ${pen(3)}/>`), oil: () => oilBottle(0, 0, 1), sand: () => sandHeap(0, 0, 1.6) },
      reveal: () => day(132) + pic("cucumber", 84, 74, 122) + arrow(154, 76, 178, 76) + move("ex-pop", `<circle cx="258" cy="74" r="56" fill="#cdeea8" ${pen(3)}/><circle cx="258" cy="74" r="44" fill="#e9f8d8"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="258" cy="54" rx="4" ry="8" fill="#fff6d0" stroke="#b9cf83" stroke-width="1.800" transform="rotate(${a} 258 74)"/>`).join("")}`, 0.5) + move("ex-show", drops([[204, 116], [232, 136], [286, 136], [314, 114], [330, 84]]), 1.1),
    },
    redpepper: {
      guess: { red: () => pepperOf(0, 0, 1.08, "#ee6055"), blue: () => pepperOf(0, 0, 1.08, "#7fb1ea"), white: () => pepperOf(0, 0, 1.08, "#fff") },
      reveal: () => day(132) + pepperOf(72, 80, 1.12, "#7cc06a") + arrow(122, 82, 144, 82) + move("ex-show", pepperOf(192, 80, 1.12, "#7cc06a") + at(192, 80, 1.12, `<path d="M-36 2 C-20 -8 20 12 36 0 C34 26 22 38 10 32 C6 38 -4 38 -10 32 C-22 38 -34 24 -36 2Z" fill="#ee6055"/>`), 0.5) + arrow(242, 82, 264, 82) + move("ex-pop", pepperOf(312, 80, 1.12, "#ee6055"), 1),
    },
    tomatorow: {
      guess: { flower: () => stalkOf(yellowBloom(4, 12, 1.1)), green: () => stalkOf(tomOf(4, 12, 1.1, "#9fd48d")), turn: () => stalkOf(tomOf(4, 12, 1.1, "#9fd48d", "#f0a04b")), red: () => stalkOf(tomOf(4, 12, 1.1, RED)) },
      reveal: () => day(136) + yellowBloom(50, 72, 1) + arrow(84, 74, 102, 74) + move("ex-pop", tomOf(136, 74, 0.9, "#9fd48d"), 0.4) + arrow(168, 74, 186, 74) + move("ex-pop", tomOf(222, 74, 0.98, "#9fd48d", "#f0a04b"), 0.8) + arrow(256, 74, 274, 74) + move("ex-pop", tomOf(314, 74, 1.14, RED), 1.2),
    },
    yamroot: {
      stage: () => wash("#fdf3e2") + pic("sweet-potato", 150, 214, 128) + ask(262, 212, 2.2),
      guess: { root: () => field(-18) + yamTop(0, -30, 0.7) + vineOf("M0 -18 C0 -4 0 0 0 6") + yam(-6, 20, 0.9, 70) + yam(22, 26, 0.7, 50), flower: () => pic("flower", 0, 0, 102), seed: () => seedsOf(0, 0, 1.3) },
      reveal: () => field(58) + yamTop(188, 50, 1.4) + twice("M188 54 C186 70 150 76 128 84 M188 54 C190 74 206 84 214 92 M188 54 C200 66 250 72 276 80", "#fff1d6", 8, 4.4) + move("ex-bigger", yam(112, 100, 1.16, 160) + yam(212, 116, 1.2, 60) + yam(292, 96, 1.16, 16), 0.5),
    },
    broccoli: {
      stage: () => wash("#fdf3e2") + broccoliOf(150, 214, 1.44) + ask(262, 212, 2.2),
      guess: { bud: () => budBall(0, 0, 1.12), egg: () => vineLeaf(0, 6, 2.6, 0) + [[-10, -6], [2, -12], [12, -4], [-4, 6], [9, 8]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5.500" fill="#fff" ${pen(1.8)}/>`).join(""), sand: () => at(0, 8, 1.6, `<path d="M-28 10 Q-12 -18 0 -18 Q12 -18 28 10Z" fill="#8fce7c" ${pen(2)}/>${[[-10, 2], [0, -8], [9, 3], [-2, 5], [16, 7], [-18, 7], [4, -2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.800" fill="#4f9a49"/>`).join("")}`) },
      reveal: () => day(134) + broccoliOf(84, 78, 1.34) + arrow(150, 76, 174, 76) + move("ex-bigger", broccoliOf(258, 80, 1.44, "bloom"), 0.6),
    },
    spud: {
      stage: () => room(256) + spudOf(156, 222, 1.44) + pic("alarm-clock", 262, 184, 62) + ask(320, 214, 1.9),
      guess: { sprout: () => spudOf(0, 12, 1.12, "sprout"), hair: () => spudOf(0, 0, 0.98, "hair"), wing: () => spudOf(0, 4, 0.82, "wing") },
      reveal: () => room(122) + move("ex-pop", spudOf(92, 90, 1.34, "green"), 0.2) + move("ex-show", no(92, 78, 58), 0.8) + arrow(166, 84, 190, 84) + move("ex-slide", at(224, 34, 0.5, spudOf(0, 0, 1, "green")), 1.2, -60, 20) + at(236, 94, 1, `<path d="M-32 -34 H32 L26 40 a6 6 0 0 1 -6 5 H-20 a6 6 0 0 1 -6 -5Z" fill="#8fc3ea" ${pen(3)}/><path d="M-38 -34 H38" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M-12 -18 L-9 30 M12 -18 L9 30" ${pen(2.2)}/>`) + pic("mom", 318, 86, 88),
    },
    tallest: {
      guess: { giraffe: () => ground(62) + pic("giraffe", 0, 4, 124), elephant: () => ground(62) + pic("elephant", 0, 22, 92), horse: () => ground(62) + pic("horse", 0, 30, 78) },
      reveal: () => day(134) + twoFloors(292, 86, 0.8) + pic("giraffe", 176, 70, 140) + pic("elephant", 92, 98, 80) + pic("horse", 40, 106, 64) + move("ex-long", hopArc("M196 14 H350"), 0.8),
    },
    heavyland: {
      guess: { elephant: () => pic("elephant", 0, 0, 112), lion: () => pic("lion", 0, 12, 78), zebra: () => pic("zebra", 0, 10, 84) },
      reveal: () => day(136) + `<path d="M188 34 V134 M150 136 H226" ${pen(7)}/><path d="M78 44 H298" ${pen(7)}/><path d="M78 44 L46 98 H110Z M298 44 L256 98 H340Z" ${pen(2.4)} fill="none"/>` + move("ex-show", pic("elephant", 78, 66, 82), 0.2) + move("ex-pop", pic("car", 276, 86, 44) + pic("car", 320, 86, 44) + pic("car", 276, 60, 44) + pic("car", 320, 60, 44), 0.7) + `<path d="M34 100 H122 C116 116 40 116 34 100Z M246 100 H350 C342 116 254 116 246 100Z" fill="${GOLD}" ${pen(2.8)}/>`,
    },
    slowest: {
      guess: { snail: () => pic("snail", 0, 0, 98), rabbit: () => pic("rabbit", 0, 0, 98), horse: () => pic("horse", 0, 0, 104) },
      reveal: () => day(112) + slime(96, 112, 1.1) + move("ex-slide", pic("snail", 128, 72, 104), 0.2, -60, 0) + pic("horse", 316, 82, 74) + pic("rabbit", 256, 90, 54),
    },
    antlift: {
      stage: () => day(258) + antOf(118, 226, 1.3) + boulder(250, 232, 1.3) + ask(184, 172, 1.9),
      guess: { yes: () => day(46) + boulder(-4, -28, 1.12) + antOf(0, 18, 0.94), no: () => day(46) + antOf(-34, 18, 0.94, "worry") + boulder(36, 22, 1.12) + drops([[-6, -24], [-22, -30]]) },
      reveal: () => day(128) + move("ex-slide", vineLeaf(112, 40, 2.3, 90) + antOf(104, 98, 0.94), 0.2, -50, 0) + arrow(182, 88, 206, 88) + move("ex-pop", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => antOf(238 + (i % 5) * 24, 74 - Math.floor(i / 5) * 24, 0.3)).join("") + antOf(284, 112, 0.42), 0.8) + `<path d="M224 88 H346" ${pen(4)}/>`,
    },
    farjump: {
      guess: { roo: () => pic("kangaroo", 0, 0, 116), frog: () => pic("frog", 0, 24, 58), rabbit: () => pic("rabbit", 0, 20, 68) },
      reveal: () => day(126) + pic("car", 148, 104, 74) + pic("car", 216, 104, 74) + hopArc("M50 96 Q180 -44 304 90") + pic("kangaroo", 50, 92, 74, 0.45) + move("ex-walk", pic("kangaroo", 310, 86, 84), 0.3, -250, 0),
    },
    sleepiest: {
      guess: { koala: () => pic("koala", 0, 0, 102), giraffe: () => pic("giraffe", 0, 0, 110), horse: () => pic("horse", 0, 0, 102) },
      reveal: () => `<rect x="-400" y="-300" width="588" height="900" fill="#dff1fb"/><rect x="188" y="-300" width="600" height="900" fill="${NIGHT}"/>` + sunBall(48, 34, 15) + `<path d="M318 18 A18 18 0 1 0 336 44 A15 15 0 0 1 318 18Z" fill="#fff3b8"/>` + twinkle([[230, 24], [280, 60], [350, 90]]) + dozing(188, 84, 126) + move("ex-show", zzz(238, 48, 1.3), 0.5) + pic("leaf", 90, 104, 50),
    },
    sizeline: {
      guess: { ant: () => pic("ant", 0, 30, 54), mouse: () => pic("mouse", 0, 20, 78), dog: () => pic("dog", 0, 10, 102), elephant: () => pic("elephant", 0, 0, 132) },
      reveal: () => day(128) + pic("ant", 36, 118, 24) + arrow(56, 112, 70, 112, 4) + move("ex-pop", pic("mouse", 96, 108, 42), 0.3) + arrow(122, 104, 138, 104, 5) + move("ex-pop", pic("dog", 172, 96, 66), 0.6) + arrow(210, 92, 228, 92) + move("ex-pop", pic("elephant", 292, 70, 124), 0.9),
    },
    speedline: {
      guess: { walk: () => child("me", 0, -14, 1.26, { mood: "smile", legs: "M-7 44 L-14 60 M7 44 L16 58" }), bike: () => pic("bike", 0, 0, 100), train: () => pic("bullet-train", 0, 0, 104), plane: () => pic("plane", 0, 0, 104) },
      reveal: () => day(118, "#c9d3dd") + child("me", 34, 82, 0.62, { mood: "smile", legs: "M-7 44 L-14 60 M7 44 L16 58" }) + move("ex-slide", pic("bike", 92, 96, 60), 0.3, -20, 0) + move("ex-slide", pic("bullet-train", 178, 86, 88), 0.6, -60, 0) + move("ex-slide", pic("plane", 292, 54, 112), 0.9, -150, 0) + move("ex-show", dash(216, 54, 1, 1.3), 1.3),
    },
    tallesttree: {
      stage: () => day(270) + redwood(150, 272, 124) + child("mei", 216, 252, 0.34, { mood: "happy" }) + ask(284, 204, 2.2),
      guess: { tower: () => ground(56) + skyTower(0, 58, 114, 46), house: () => ground(56) + pic("house", 0, 32, 58), lamp: () => ground(56) + `<path d="M0 58 V4 H18" ${pen(6)} fill="none"/><path d="M10 4 H28 L24 14 H14Z" fill="${YELLOW}" ${pen(2.4)}/>` },
      reveal: () => day(138) + move("ex-long", redwood(118, 140, 128), 0.2) + move("ex-pop", skyTower(224, 140, 126, 46), 0.6) + pic("house", 304, 124, 34) + child("mei", 170, 132, 0.14, { mood: "happy" }) + move("ex-show", hopArc("M100 12 H252"), 1.1),
    },
    tinybird: {
      stage: () => day(290) + pic("flower", 118, 218, 124) + question(196, 176, 76, 66),
      guess: { thumb: () => pic("thumb", 0, 0, 98), ball: () => pic("basketball", 0, 0, 98), shoe: () => pic("shoes", 0, 0, 98) },
      reveal: () => wash("#dff1fb") + pic("thumb", 110, 84, 120) + same(188, 78, 0.8) + move("ex-pop", pic("hummingbird", 266, 70, 104), 0.5) + move("ex-show", gusts([[196, 30, 20], [190, 46, 14]]), 1),
    },
    ironball: {
      guess: { iron: () => ballOf(0, 0, 36, "iron"), wood: () => ballOf(0, 0, 36, "wood"), foam: () => ballOf(0, 0, 36, "foam") },
      reveal: () => room(140) + scaleAt(110, 84, 1.1, -14, ballOf(0, 22, 18, "iron"), ballOf(0, 22, 18, "foam")) + move("ex-show", arrow(28, 84, 28, 118, 6), 0.6) + ballOf(232, 98, 21, "iron") + ballOf(282, 98, 21, "wood") + ballOf(332, 98, 21, "foam") + `<path d="M206 74 H358 M206 122 H358" stroke="${GOLD}" stroke-width="3.400" stroke-dasharray="7 6"/>`,
    },
    oldest: {
      guess: { tortoise: () => tortoiseOf(-10, 0, 0.62), dog: () => pic("dog", 0, 0, 92), rabbit: () => pic("rabbit", 0, 0, 92) },
      reveal: () => day(124) + tortoiseOf(108, 78, 1.14) + move("ex-pop", pic("cake", 278, 74, 116), 0.4) + move("ex-show", label("100", 278, 30, 26, "#d94a3d"), 0.9),
    },
    diamond: {
      guess: { diamond: () => pic("diamond", 0, 0, 98), chalk: () => chalkStick(0, 0, 1), crayon: () => crayonStick(0, 0, 1) },
      reveal: () => room(136) + pic("diamond", 72, 70, 104) + arrow(130, 74, 154, 74) + at(252, 100, 1, `<path d="M-78 -4 H78 V34 H-78Z" fill="#b9bec8" ${pen(3)}/><path d="M0 -4 V22" stroke="#5b6472" stroke-width="6"/>`) + move("ex-bob", `<circle cx="252" cy="62" r="44" fill="#dfe6ee" ${pen(3)}/><circle cx="252" cy="62" r="10" fill="#8d99a8" ${pen(2.4)}/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M-5 -44 L0 -50 L5 -44 L0 -36Z" fill="#8fd3f4" ${pen(1.600)} transform="translate(252,62) rotate(${a})"/>`).join("")}`, 0) + move("ex-show", bang(300, 92, 0.8) + bang(206, 92, 0.6), 0.7),
    },
    lightfast: {
      guess: { light: () => lightRay(0, 0, 0.98), train: () => pic("bullet-train", 0, 0, 100), plane: () => pic("plane", 0, 0, 100) },
      reveal: () => night() + twinkle([[40, 24], [96, 120], [330, 30], [344, 118], [60, 70], [300, 80]]) + pic("earth", 188, 76, 118) + move("ex-spread", [0, 26, 52, 78, 104, 130, 154].map((a) => `<ellipse rx="66" ry="20" fill="none" stroke="${YELLOW}" stroke-width="3.400" transform="translate(188,76) rotate(${a})"/>`).join(""), 0.4) + lightRay(42, 116, 0.34),
    },
    falcon: {
      guess: { falcon: () => diver(0, 0, 1.1, 24), hen: () => pic("chicken", 0, 0, 98), pigeon: () => pic("pigeon", 0, 0, 102) },
      reveal: () => day(126) + move("ex-slide", diver(126, 74, 1.1, -38) + at(74, 24, 1, `<path d="M0 -4 l-22 -16 M10 -16 l-18 -14 M-12 10 l-20 -14" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>`), 0.2, -70, -56) + pic("bullet-train", 280, 92, 104),
    },
    bigflower: {
      stage: () => day(268) + child("mei", 108, 210, 1.1, { mood: "happy", l: [-30, 0], r: [30, 0] }) + question(182, 168, 104, 90),
      guess: { umbrella: () => pic("umbrella", 0, 0, 112), plate: () => pic("plate", 0, 10, 66), button: () => pic("button", 0, 14, 34) },
      reveal: () => day(118, "#a9cf8f") + move("ex-bigger", rafflesia(122, 78, 1.3), 0.1) + same(212, 78, 0.7) + pic("umbrella", 286, 78, 112) + move("ex-bob", flyOf(56, 28, 1) + flyOf(190, 32, 0.9) + flyOf(124, 72, 0.8), 0.6),
    },
    neckbones: {
      stage: () => day(266) + pic("giraffe", 112, 214, 126) + child("me", 216, 222, 0.86, { mood: "smile" }) + ask(300, 200, 2),
      guess: { same: () => boneRow(-24, -56, 16, 11) + boneRow(26, -24, 7, 8) + same(2, 44, 0.5), giraffe: () => pic("giraffe", 0, 0, 112), human: () => child("me", 0, -8, 1.1, { mood: "happy" }) },
      reveal: () => day(142) + pic("giraffe", 62, 80, 124) + move("ex-show", boneRow(152, 6, 19.400, 15), 0.4) + same(196, 76, 0.7) + move("ex-show", boneRow(240, 46, 8.600, 10), 0.8) + child("me", 304, 84, 0.94, { mood: "happy" }) + label("7", 178, 24, 24, "#d94a3d") + label("7", 266, 58, 24, "#d94a3d"),
    },
    kilo: {
      stage: () => room(262) + cottonBag(110, 212, 1.34) + ironBlock(230, 234, 1.24) + ask(304, 196, 2),
      guess: { same: () => scaleAt(0, 6, 0.62, 0, cottonBag(0, 12, 0.56), ironBlock(0, 28, 0.9)), iron: () => scaleAt(0, 6, 0.62, 16, cottonBag(0, 12, 0.56), ironBlock(0, 28, 0.9)), cotton: () => scaleAt(0, 6, 0.62, -16, cottonBag(0, 12, 0.56), ironBlock(0, 28, 0.9)) },
      reveal: () => room(140) + `<path d="M188 34 V136 M154 138 H222" ${pen(7)}/><path d="M86 40 H290" ${pen(7)}/><path d="M86 40 L46 104 H126Z M290 40 L254 104 H326Z" ${pen(2.4)} fill="none"/>` + move("ex-pop", cottonBag(86, 72, 1), 0.2) + move("ex-pop", ironBlock(290, 90, 1.1), 0.6) + `<path d="M36 106 H136 C130 122 42 122 36 106Z M244 106 H336 C330 122 250 122 244 106Z" fill="${GOLD}" ${pen(2.8)}/>`,
    },
    squideye: {
      stage: () => wash("#39517f") + pic("squid", 130, 214, 138) + question(214, 170, 92, 84),
      guess: { ball: () => pic("basketball", 0, 0, 108), marble: () => pic("marbles", 0, 12, 48), button: () => pic("button", 0, 12, 48) },
      reveal: () => wash("#2f4470") + pic("squid", 66, 78, 124) + arrow(120, 78, 142, 78) + move("ex-bigger", bigEye(196, 76, 42), 0.4) + same(258, 76, 0.6) + pic("basketball", 316, 78, 98) + twinkle([[150, 20], [250, 126], [24, 132]]),
    },
    poles: {
      stage: () => wash("#d8e8f6") + poleBall(176, 214, 50, "both"),
      guess: { south: () => iceLand(8) + pic("penguin", 0, 26, 76), north: () => iceSea(24) + iceBear(0, 10, 110) },
      reveal: () => `<rect x="-400" y="-300" width="588" height="900" fill="#cfe0f3"/><rect x="188" y="-300" width="600" height="900" fill="#dff1fb"/>` + `<path d="M-60 170 V76 L22 34 L62 58 L100 22 L142 60 L188 82 V170Z" fill="#fff" ${pen(2.6)}/><path d="M-60 170 V116 L188 116 V170Z" fill="#b98d62"/><path d="M-60 116 H188" ${pen(2.4)}/>` + pic("penguin", 92, 86, 58) + move("ex-show", coldStick(152, 44, 0.8, 6), 0.5) + `<rect x="188" y="100" width="400" height="200" fill="#6db4e0"/><path d="M188 88 H400 V106 H188Z" fill="#fff" ${pen(2.6)}/>` + iceBear(262, 66, 84) + move("ex-show", coldStick(332, 44, 0.8, 34), 0.5) + `<path d="M188 -10 V160" stroke="#fff" stroke-width="5"/>`,
    },
    blowflute: {
      guess: { flute: () => pic("flute", 0, 0, 102), drum: () => pic("drum", 0, 0, 100), piano: () => pic("piano", 0, 0, 100) },
      reveal: () => room(134) + child("mei", 88, 58, 1.2, { mood: "calm", l: [16, 12], r: [30, 6] }) + at(116, 60, 0.9, `<rect x="-16" y="-6" width="86" height="12" rx="5" fill="#dca765" ${pen(2.6)}/><path d="M10 0 h.1 M22 0 h.1 M34 0 h.1 M46 0 h.1 M58 0 h.1" ${pen(5)}/>`) + move("ex-show", swing(196, 58, 70, 14, 6, "#6bb3e0"), 0.4) + move("ex-float", noteOf(286, 40, 1.3) + noteOf(326, 66, 1.3, "#ee6055") + noteOf(290, 100, 1.1, "#7cc06a"), 0.8),
    },
    drumhard: {
      stage: () => room(268) + drumHead(168, 206, 1.24) + ask(280, 198, 2.2),
      guess: { hard: () => drumHead(0, 14, 0.86, true) + fistStick(12, -4, 0.94, 34) + bang(4, 0, 1.1) + loud(-44, -24, -1, 1) + arrow(66, -46, 40, -26, 5), soft: () => drumHead(0, 14, 0.86) + fistStick(10, 6, 0.6, 60) },
      reveal: () => room(140) + drumHead(130, 78, 1.24, true) + move("ex-bob", fistStick(150, 60, 1, 34), 0) + move("ex-show", buzzes(130, 34, 1.5), 0.4) + loud(60, 60, -1, 1.4) + child("bro", 296, 66, 1.14, { mood: "worry", l: [-17, -8], r: [17, -8] }) + move("ex-show", loud(232, 58, 1, 1.4), 0.7),
    },
    violinbow: {
      stage: () => room(280) + violinOf(140, 220, 0.96, 24) + question(206, 166, 96, 72),
      guess: { bow: () => bowFor(0, 0, 0.94, -52), chopsticks: () => pic("chopsticks", 0, 0, 98), ruler: () => pic("ruler", 0, 0, 100) },
      reveal: () => room(150) + violinOf(92, 82, 0.94, 20) + move("ex-bob", bowFor(98, 92, 0.98, -16), 0) + arrow(176, 78, 200, 78) + pic("horse", 280, 74, 124) + move("ex-show", `<circle cx="318" cy="72" r="25" fill="none" stroke="${GOLD}" stroke-width="4.500" stroke-dasharray="7 6"/>`, 0.7),
    },
    hitxylo: {
      guess: { xylo: () => pic("xylophone", 0, 0, 106), trumpet: () => pic("trumpet", 0, 0, 100), violin: () => pic("violin", 0, 0, 102) },
      reveal: () => room(146) + [[60, 108, "#ee6055"], [100, 94, "#f0a04b"], [140, 80, YELLOW], [180, 66, "#7cc06a"], [220, 52, "#5b9fe0"]].map(([a, h, c]) => `<rect x="${a - 16}" y="${76 - h / 2}" width="32" height="${h}" rx="7" fill="${c}" ${pen(2.8)}/><path d="M${a} ${76 - h / 2 + 9} h.1 M${a} ${76 + h / 2 - 9} h.1" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`).join("") + move("ex-bob", at(238, 66, 1, fistStick(0, 0, 0.94, 50)), 0) + move("ex-show", noteOf(300, 44, 1.2) + arrow(342, 64, 342, 22, 6), 0.7),
    },
    erhu: {
      stage: () => room(280) + pic("erhu", 142, 214, 144) + ask(258, 212, 2.2),
      guess: { two: () => stringsOf(0, 0, 0.94, [-10, 10]), none: () => stringsOf(0, 0, 0.94, []), ten: () => stringsOf(0, 0, 0.94, [-22.5, -17.5, -12.5, -7.5, -2.5, 2.5, 7.5, 12.5, 17.5, 22.5]) },
      reveal: () => room(150) + pic("erhu", 84, 76, 142) + arrow(156, 76, 180, 76) + move("ex-pop", stringsOf(262, 76, 1.2, [-10, 10]) + `<path d="M196 92 H330" stroke="${LINE}" stroke-width="10"/><path d="M196 92 H330" stroke="#fffaf0" stroke-width="5.500"/><path d="M274 40 V130" stroke="#fff6e6" stroke-width="4.800"/>`, 0.5) + move("ex-float", noteOf(336, 34, 0.8), 1),
    },
    thickstring: {
      stage: () => room(280) + pic("guitar", 150, 214, 140) + ask(270, 212, 2.2),
      guess: { thick: () => shakes(0, 0, 1, true), thin: () => shakes(0, 0, 1, false) },
      reveal: () => room(150) + shakes(82, 40, 0.86, true) + move("ex-show", swing(160, 40, 128, 34, 3, "#e8694a"), 0.3) + move("ex-show", noteOf(304, 46, 1.1) + arrow(345, 22, 345, 60, 6), 0.8) + shakes(82, 108, 0.86, false) + move("ex-show", swing(160, 108, 128, 24, 12, "#6bb3e0"), 0.3) + move("ex-show", noteOf(304, 114, 0.9) + arrow(345, 126, 345, 90, 6), 0.8),
    },
    guitarbox: {
      stage: () => room(280) + guitarTop(160, 218, 1.18, guitarStrings) + arrow(262, 226, 192, 228, 6) + ask(296, 196, 2),
      guess: { loud: () => guitarTop(0, 8, 0.86, guitarStrings) + loud(32, -24, 1, 0.9) + loud(-32, -24, -1, 0.9), cookie: () => guitarTop(0, 8, 0.98, pic("cookie", 0, 8, 38)), bird: () => guitarTop(0, 8, 0.98, pic("bird", 0, 6, 40)) },
      reveal: () => room(150) + guitarTop(136, 82, 1.2, guitarStrings) + move("ex-show", buzzes(136, 92, 1.1), 0.3) + move("ex-spread", `<path d="M196 58 q18 26 0 56 M216 44 q28 40 0 84 M236 32 q38 52 0 108 M76 58 q-18 26 0 56 M56 44 q-28 40 0 84" stroke="#e8694a" stroke-width="5" fill="none" stroke-linecap="round"/>`, 0.6) + move("ex-float", noteOf(300, 46, 1.4) + noteOf(330, 96, 1.4, "#ee6055"), 1),
    },
    recorder: {
      stage: () => room(280) + pipe(120, 214, 0.98, false, 18) + arrow(164, 214, 188, 214) + pipe(230, 214, 0.98, true, 18) + ask(306, 206, 2.1),
      guess: { low: () => at(-32, 6, 1.8, noteOf(0, 0, 1, "#e8694a")) + arrow(36, -44, 36, 40, 9), high: () => at(-32, 6, 1.8, noteOf(0, 0, 1, "#5b9fe0")) + arrow(36, 40, 36, -44, 9) },
      reveal: () => room(150) + pipe(66, 78, 0.98, true, 0) + move("ex-long", `<path d="M66 40 V132" stroke="#6bb3e0" stroke-width="7" stroke-linecap="round" opacity=".9"/>`, 0.4) + move("ex-show", swing(108, 78, 110, 34, 3, "#e8694a"), 0.6) + move("ex-show", at(256, 82, 1.7, noteOf(0, 0, 1, "#e8694a")) + arrow(328, 36, 328, 116, 9), 1),
    },
  };
  return ART;
});
