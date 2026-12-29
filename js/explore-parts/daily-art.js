(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreArtParts = Object.assign(root.BOBO.exploreArtParts || {}, { daily: factory });
})(typeof globalThis !== "undefined" ? globalThis : this, function (kit) {
  // The pictures for js/explore-parts/daily.js. kit: everything js/explore-art.js draws with.
  const {
    LINE, GOLD, RED, YELLOW, pen, at, pic, move, face, arrow, no, question, ground, drops, steam, stone,
    coin, glass, shadeTree, twice, rootArt, ice, paint, HAIR, SKIN, label, night, twinkle, sandHeap,
    balloonOf, germ, gusts, WHO, headOf, child, says, heart, ask, bang, loud, dash, openBook, runner, wash,
    seaAt, windOf, thermo, shirtOf, heatOf, starOf, flameOf, wavesOf, sky, puffy, sunBall, taiwanOf,
    strongKid, flame, waterLine, room, tick, glassCup, paperOf, tumbler,
  } = kit;

  // ---------- 玩具 ----------
  const day = (floor, fill) => wash("#dff1fb") + ground(floor, fill);
  const badge = (x, y, r, fill, inner) => `<svg x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" viewBox="${-r} ${-r} ${r * 2} ${r * 2}"><circle r="${r}" fill="${fill}"/>${inner}</svg><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${GOLD}" stroke-width="4"/>`;
  const halo = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e8694a" stroke-width="5"/>`;
  const shine = (x, y, s) => at(x, y, s, `<path d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3Z" fill="${YELLOW}" stroke="${GOLD}" stroke-width="1.600"/>`);
  // Not clear to see: the same drawing a few times, a little beside itself.
  const blurry = (inner) => [[-5, -2], [5, 1], [-2, 4], [2, -4]].map(([a, b]) => `<g transform="translate(${a},${b})" opacity=".3">${inner}</g>`).join("");
  const spinTop = (x, y, s, turn, fast) => at(x, y, s, `<path d="M0 -44 V-26" ${pen(7)}/><path d="M-36 -20 C-34 -34 34 -34 36 -20 C32 8 12 22 0 38 C-12 22 -32 8 -36 -20Z" fill="${YELLOW}" ${pen(3)}/><path d="M-35 -13 C-14 -4 14 -4 35 -13 L30 1 C12 9 -12 9 -30 1Z" fill="${RED}" ${pen(2)}/><path d="M-20 14 Q0 20 20 14" stroke="#5b9fe0" stroke-width="5" fill="none"/>`, turn) + (fast ? at(x, y, s, `<path d="M-50 -30 q-9 18 2 36 M50 -30 q9 18 -2 36 M-61 -20 q-5 12 1 22 M61 -20 q5 12 -1 22" stroke="#6bb3e0" stroke-width="4" fill="none" stroke-linecap="round"/>`) : "");
  const tileOf = (x, y, s, turn, n) => at(x, y, s, `<g transform="rotate(${turn || 0})"><rect x="-8" y="-56" width="16" height="56" rx="4" fill="#fff" ${pen(2.6)}/><path d="M-8 -28 H8" ${pen(1.8)}/>${(n % 2 ? [[0, -42], [0, -14]] : [[0, -47], [0, -37], [0, -14]]).map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.600" fill="${LINE}"/>`).join("")}</g>`);
  const sandGlass = (x, y, s, up, turn) => at(x, y, s, `<path d="M-26 -46 H26 C26 -16 5 -10 5 0 C5 10 26 16 26 46 H-26 C-26 16 -5 10 -5 0 C-5 -10 -26 -16 -26 -46Z" fill="#eaf6fd" ${pen(2.8)}/>${up ? `<path d="M-23 -28 H23 C18 -12 4 -10 3 0 H-3 C-4 -10 -18 -12 -23 -28Z" fill="#f2c14e"/><path d="M0 0 V38" stroke="#f2c14e" stroke-width="3"/><path d="M-20 44 Q0 26 20 44Z" fill="#f2c14e"/>` : `<path d="M-24 44 C-24 22 -8 14 0 12 C8 14 24 22 24 44Z" fill="#f2c14e"/>`}<rect x="-34" y="-55" width="68" height="10" rx="4" fill="#c98d5b" ${pen(2.6)}/><rect x="-34" y="45" width="68" height="10" rx="4" fill="#c98d5b" ${pen(2.6)}/>`, turn);
  const roundArrow = (x, y, r) => `<path d="M${x - r} ${y + r * 0.3} A${r} ${r} 0 1 1 ${x + r * 0.7} ${y + r * 0.7}" stroke="${GOLD}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${x + r * 0.7 + 12} ${y + r * 0.7 - 4} l-13 5 l-2 -14" stroke="${GOLD}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const kiteAt = (x, y, w, hx, hy) => `<path d="M${x - w * 0.02} ${y + w * 0.12} Q${(x + hx) / 2 - 8} ${(y + hy) / 2 + 20} ${hx} ${hy}" ${pen(1.8)} fill="none"/>${pic("kite", x, y, w)}`;
  // Two palms that rub the stick of the bamboo copter.
  const rubbing = (x, y, s) => at(x, y, s, `<path d="M-4 -56 V50" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M-4 -56 V50" stroke="#d9b46a" stroke-width="4.600" stroke-linecap="round"/><path d="M-50 -60 C-34 -72 -14 -64 -4 -57 C8 -50 28 -44 44 -56 C32 -66 14 -62 -4 -57 C-20 -52 -38 -50 -50 -60Z" fill="#e8c27a" ${pen(2.6)}/><path d="M-60 34 C-52 18 -36 -14 -16 -16 C-8 -16 -8 -6 -12 2 L-10 26 C-18 40 -34 48 -46 52Z" fill="${SKIN}" ${pen(2.8)}/><path d="M52 34 C44 18 28 -14 8 -16 C0 -16 0 -6 4 2 L2 26 C10 40 26 48 38 52Z" fill="${SKIN}" ${pen(2.8)}/>`) + arrow(x - 30 * s, y - 26 * s, x - 30 * s, y - 46 * s, 4) + arrow(x + 24 * s, y - 40 * s, x + 24 * s, y - 20 * s, 4);
  const marbleOf = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${pen(2.8)}/><path d="M${x - r * 0.5} ${y + r * 0.3} q${r * 0.5} ${-r * 0.9} ${r} ${-r * 0.4}" stroke="#fff" stroke-width="${r * 0.22}" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.45}" r="${r * 0.15}" fill="#fff"/>`;
  const doughOf = (x, y, s, how) => at(x, y, s, `<path d="M-38 24 C-46 0 -24 -22 0 -22 C24 -22 46 0 38 24 Q0 34 -38 24Z" fill="${YELLOW}" ${pen(2.8)}/>${how || face(0, 2, 1.1)}`);
  const cracked = `<path d="M-22 -10 L-12 0 L-18 12 L-8 22 M6 -20 L2 -6 L14 4 L8 18 M28 -4 L20 6 L26 16" ${pen(2.4)} fill="none"/>`;
  const tubOf = (x, y, s, lid) => at(x, y, s, `<path d="M-28 -8 H28 L24 34 H-24Z" fill="#5b9fe0" ${pen(2.8)}/><rect x="-16" y="4" width="32" height="18" rx="4" fill="#fff"/>${lid ? `<rect x="-33" y="-20" width="66" height="14" rx="5" fill="${RED}" ${pen(2.8)}/>` : `<ellipse cy="-8" rx="28" ry="8" fill="${YELLOW}" ${pen(2.6)}/>`}`);
  // A roly-poly doll. heavy: what lies at the bottom, seen through the red.
  const dollOf = (x, y, s, heavy, turn) => at(x, y, s, `<path d="M-32 6 l-13 8 M32 6 l13 8" ${pen(10)}/><path d="M-32 6 l-13 8 M32 6 l13 8" stroke="${SKIN}" stroke-width="5.500" stroke-linecap="round"/><path d="M0 -14 C40 -14 48 46 0 50 C-48 46 -40 -14 0 -14Z" fill="${RED}" ${pen(3)}/>${heavy ? `<path d="M-34 28 C-28 46 -10 49 0 49 C10 49 28 46 34 28 Q0 38 -34 28Z" fill="#6b7685" ${pen(2.4)}/>` : `<path d="M-14 12 h28 v18 h-28z" fill="${YELLOW}" ${pen(2)}/>`}<circle cy="-26" r="22" fill="${SKIN}" ${pen(2.8)}/><path d="M-22 -28 C-22 -56 22 -56 22 -28 C12 -40 -12 -40 -22 -28Z" fill="#4a3a32" ${pen(2)}/>${face(0, -22, 1)}`, turn);
  const paperBall = (x, y, s) => at(x, y, s, `<path d="M-22 -8 L-14 -22 L4 -26 L20 -18 L26 0 L20 18 L4 26 L-14 22 L-26 8Z" fill="#fff" ${pen(2.8)}/><path d="M-14 -22 L-4 -6 L-22 -8 M-4 -6 L20 -18 M-4 -6 L6 10 L26 0 M6 10 L4 26 M6 10 L-14 22" ${pen(1.8)} fill="none"/>`);
  const sheetFlat = (x, y, s, turn) => at(x, y, s, `<path d="M-46 -6 Q-20 -22 2 -8 T48 -10 L42 14 Q20 2 -2 14 T-52 16Z" fill="#fff" ${pen(2.8)}/><path d="M-36 2 Q-18 -8 0 2 T36 0" stroke="#c9d3dd" stroke-width="2.400" fill="none"/>`, turn);
  const wavesOut = (x, y, s, d) => at(x, y, s, [0, 1, 2].map((i) => `<path d="M${d * (8 + i * 13)} ${-10 - i * 6} q${d * 9} ${10 + i * 6} 0 ${20 + i * 12}" stroke="#7a6be0" stroke-width="4.600" fill="none" stroke-linecap="round"/>`).join(""));
  // ---------- 日用品 ----------
  const brolly = (x, y, s) => at(x, y, s, `<path d="M0 -40 V46 q0 10 -9 10 q-8 0 -8 -8" ${pen(6)} fill="none"/><path d="M0 -40 V46 q0 10 -9 10 q-8 0 -8 -8" stroke="#c98d5b" stroke-width="2.800" fill="none"/><path d="M-58 2 C-54 -56 54 -56 58 2 Q44 -8 30 2 Q15 -8 0 2 Q-15 -8 -30 2 Q-44 -8 -58 2Z" fill="#5b9fe0" ${pen(3)}/><path d="M-30 2 C-28 -26 -12 -40 0 -42 C12 -40 28 -26 30 2 Q15 -8 0 2 Q-15 -8 -30 2Z" fill="${YELLOW}" ${pen(2)}/><path d="M0 -42 V-50" ${pen(4)}/>`);
  // A big face with a nose, for the mask. where: how high the mask sits.
  const maskFace = (x, y, s, where) => at(x, y, s, `<path d="M-30 52 C-32 30 -18 22 0 22 C18 22 32 30 30 52Z" fill="#9fd48d" ${pen(3)}/><circle r="32" fill="${SKIN}" ${pen(3)}/><circle cx="-12" cy="-4" r="3.600" fill="#4a3a32"/><circle cx="12" cy="-4" r="3.600" fill="#4a3a32"/><path d="M0 0 q-5 8 1 8" ${pen(2.4)} fill="none"/><path d="M-7 15 q7 7 14 0" ${pen(2.6)} fill="none"/><path d="M-32 -4 C-34 -44 34 -44 32 -4 C20 -20 -20 -20 -32 -4Z" fill="${HAIR}" ${pen(2.4)}/><path d="M-20 ${where - 9} L-32 ${where - 14} M20 ${where - 9} L32 ${where - 14} M-19 ${where + 9} L-30 ${where + 2} M19 ${where + 9} L30 ${where + 2}" stroke="#fff" stroke-width="2.600"/><path d="M-20 ${where - 11} Q0 ${where - 18} 20 ${where - 11} V${where + 7} Q0 ${where + 17} -20 ${where + 7}Z" fill="#bfe0f2" ${pen(2.6)}/><path d="M-15 ${where - 5} Q0 ${where - 9} 15 ${where - 5} M-15 ${where + 3} Q0 ${where} 15 ${where + 3}" stroke="#7fb6d8" stroke-width="2" fill="none"/>`);
  // The teeth of a zipper: open at the top, hooked into each other below the slider.
  const zipRow = (x, y, s, how) => at(x, y, s, [-1, 1].map((d) => { const gap = how === "shut" ? 6 : 24; return `<path d="M${d * (gap + 30)} -56 H${d * (gap + 6)} V56 H${d * (gap + 30)}Z" fill="#8fc3ea" ${pen(2.6)}/>${[-46, -30, -14, 2, 18, 34].map((v) => `<rect x="${d > 0 ? gap - 9 : -gap - 7}" y="${v + (d > 0 ? 8 : 0)}" width="16" height="9" rx="3" fill="${GOLD}" ${pen(1.8)}/>`).join("")}`; }).join(""));
  const slider = (x, y, s) => at(x, y, s, `<path d="M-15 -16 H15 L10 14 H-10Z" fill="#d99a1a" ${pen(2.8)}/><rect x="-5" y="10" width="10" height="26" rx="4" fill="${YELLOW}" ${pen(2.4)}/>`);
  const palmOf = (x, y, s, oil) => at(x, y, s, pic("hand", 0, 0, 96) + (oil ? `<path d="M-14 6 C-22 -6 -6 -14 2 -8 C14 -14 22 0 14 8 C10 18 -8 18 -14 6Z" fill="#f3b63f" opacity=".85" stroke="#d99a1a" stroke-width="2.400"/><path d="M-6 -1 q5 -5 10 -2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>` : ""));
  const bubblesAt = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4fbff" stroke="#8fc9ee" stroke-width="2.200"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="#8fc9ee"/>`).join("");
  const brushOf = (x, y, s, old, turn) => at(x, y, s, `<rect x="-62" y="2" width="92" height="12" rx="6" fill="${old ? "#c9b3a2" : "#4fb58a"}" ${pen(2.8)}/><rect x="24" y="0" width="42" height="14" rx="6" fill="${old ? "#c9b3a2" : "#4fb58a"}" ${pen(2.8)}/>${(old ? [[30, 14, -22], [35, 26, -24], [41, 36, -20], [46, 38, -26], [51, 58, -22], [56, 70, -18], [61, 78, -10], [33, 20, -12]] : [30, 36, 42, 48, 54, 60].map((a) => [a, a, -26])).map(([a, b, c]) => `<path d="M${a} 0 Q${a} ${c * 0.6} ${b} ${c}" stroke="${old ? "#8f7a68" : "#5b9fe0"}" stroke-width="4.200" fill="none" stroke-linecap="round"/>`).join("")}`, turn);
  // A clock with one of its hands bright.
  const clockHand = (x, y, s, which) => at(x, y, s, `<circle r="44" fill="#fff" ${pen(4)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -38 V${i % 3 ? -34 : -31}" ${pen(i % 3 ? 2 : 3.400)} transform="rotate(${i * 30})"/>`).join("")}${[["hour", 20, 8, "#e8694a", 300], ["minute", 32, 6, "#5b9fe0", 60], ["second", 35, 2.400, "#2f9e6e", 170]].map(([k, h, w, c, a]) => { const on = which === "all" || k === which; return `<path d="M0 ${k === "second" ? 9 : 0} V${-h}" stroke="${on ? c : "#dcd6cd"}" stroke-width="${w}" stroke-linecap="round" transform="rotate(${a})"/>`; }).join("")}<circle r="4" fill="${LINE}"/>`);
  const glueOn = (x, y, s, fill, clear) => at(x, y, s, `<rect x="-42" y="-34" width="84" height="68" rx="4" fill="#f7b7c8" ${pen(2.6)}/><circle cx="-20" cy="-14" r="7" fill="#fff"/><circle cx="20" cy="16" r="7" fill="#fff"/><path d="M-26 6 C-34 -14 -8 -24 2 -16 C18 -26 34 -8 24 6 C22 22 -18 24 -26 6Z" fill="${fill}" ${clear ? `fill-opacity=".28" stroke="#fff" stroke-width="3" stroke-dasharray="7 5"` : pen(2.4)}/><path d="M-12 -6 q6 -7 14 -4" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  // A paper towel that hangs into a dish of blue water, wet up to h.
  const towelIn = (x, y, s, h) => at(x, y, s, `<path d="M-24 -56 H24 V34 H-24Z" fill="#fff" ${pen(2.6)}/><path d="M-24 ${34 - h} Q-12 ${28 - h} 0 ${34 - h} T24 ${34 - h} V34 H-24Z" fill="#8fc9ee"/><path d="M-24 -56 H24 V34 H-24Z" fill="none" ${pen(2.6)}/><path d="M-12 -46 v5 M0 -46 v5 M12 -46 v5 M-12 -30 v5 M0 -30 v5 M12 -30 v5" stroke="#c9d3dd" stroke-width="2.400" stroke-linecap="round"/><path d="M-50 22 H50 L42 48 H-42Z" fill="#5aa9dc" opacity=".75"/><path d="M-54 18 L-44 50 H44 L54 18" fill="none" ${pen(3)}/>`);
  const liftBox = (x, y, s, inner) => at(x, y, s, `<rect x="-28" y="-30" width="56" height="62" rx="4" fill="#dfe7ee" ${pen(3)}/><path d="M0 -30 V32" ${pen(2.4)}/><path d="M-10 -12 V12 M10 -12 V12" ${pen(2)}/>${inner || ""}`);
  const wheelUp = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8d99a8" ${pen(3)}/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="#fff" ${pen(2)}/>`;
  const dustOf = (list) => list.map(([x, y, s]) => at(x, y, s || 1, `<path d="M-8 2 C-10 -8 0 -10 3 -6 C10 -8 12 2 7 6 C2 10 -8 8 -8 2Z" fill="#b8aea3" ${pen(1.4)}/>`)).join("");
  const nozzle = (x, y, s) => at(x, y, s, `<path d="M52 -52 L14 0" stroke="${LINE}" stroke-width="17" stroke-linecap="round"/><path d="M52 -52 L14 0" stroke="#8d99a8" stroke-width="11" stroke-linecap="round"/><path d="M-26 22 L-18 -4 H26 L34 22Z" fill="#4fb58a" ${pen(3)}/>`);

  const pencilLine = `<path d="M-44 10 q8 -26 16 0 t16 0 t16 0 t16 0 t16 0" stroke="#4a4a55" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const crumbs = (list) => list.map(([x, y, t]) => `<path d="M${x - 7} ${y} q4 -5 8 -1 t7 -1" stroke="#5b5b66" stroke-width="4.600" fill="none" stroke-linecap="round" transform="rotate(${t || 0} ${x} ${y})"/>`).join("");
  const glassesOn = (x, y, s) => at(x, y, s, `<circle cx="-7.500" cy="0" r="6.500" fill="#fff" fill-opacity=".35" ${pen(2.4)}/><circle cx="7.500" cy="0" r="6.500" fill="#fff" fill-opacity=".35" ${pen(2.4)}/><path d="M-1 0 H1 M-14 -1 L-17 -3 M14 -1 L17 -3" ${pen(2.2)}/>`);
  const farView = `<path d="M-60 24 L-28 -22 L0 14 L22 -14 L60 24Z" fill="#8fbf86" ${pen(2.6)}/>${at(24, 8, 0.6, `<rect x="-7" y="10" width="14" height="30" rx="4" fill="#c98d5b" ${pen(2.6)}/><path d="M-30 14 a20 20 0 0 1 0 -36 a30 30 0 0 1 60 0 a20 20 0 0 1 0 36Z" fill="#9fd48d" ${pen(2.8)}/>`)}`;
  const nearBook = openBook(0, 0, 1.3);
  // Scissors, open, their screw at 0,0, cutting to the left.
  const shears = (x, y, s) => at(x, y, s, `<path d="M-78 -26 L4 4 L14 -8 L-6 -16Z" fill="#dfe5ec" ${pen(2.8)}/><path d="M-78 26 L4 -4 L14 8 L-6 16Z" fill="#cfd7e0" ${pen(2.8)}/><path d="M8 -4 L34 16 M8 4 L34 -16" stroke="${LINE}" stroke-width="11" stroke-linecap="round"/><path d="M8 -4 L34 16 M8 4 L34 -16" stroke="${RED}" stroke-width="6" stroke-linecap="round"/><ellipse cx="48" cy="24" rx="19" ry="13" fill="none" stroke="${LINE}" stroke-width="12"/><ellipse cx="48" cy="24" rx="19" ry="13" fill="none" stroke="${RED}" stroke-width="7"/><ellipse cx="48" cy="-24" rx="19" ry="13" fill="none" stroke="${LINE}" stroke-width="12"/><ellipse cx="48" cy="-24" rx="19" ry="13" fill="none" stroke="${RED}" stroke-width="7"/><circle r="5" fill="${GOLD}" ${pen(2)}/>`);
  const thickCard = (x, y, w) => `<rect x="${x - w}" y="${y - 8}" width="${w}" height="16" rx="3" fill="#f7b7c8" ${pen(2.6)}/><path d="M${x - w + 4} ${y - 2} H${x - 4} M${x - w + 4} ${y + 3} H${x - 4}" stroke="#d98aa0" stroke-width="1.800"/>`;
  const bowlWith = (x, y, s, fill, extra) => at(x, y, s, `<path d="M-40 -14 H40 C38 22 20 30 0 30 C-20 30 -38 22 -40 -14Z" fill="${fill}" ${pen(3)}/><ellipse cy="-14" rx="40" ry="10" fill="#fff" fill-opacity=".55" ${pen(2.8)}/>${extra || ""}`);
  const METAL = `<path d="M-26 0 q4 16 14 20" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M20 2 q-2 12 -9 17" stroke="#8d99a8" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const CHINA = `<path d="M-30 4 q7 -9 14 0 t14 0 t14 0 t14 0" stroke="#3f74c4" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-20 18 q7 6 20 6 q13 0 20 -6" stroke="#3f74c4" stroke-width="3" fill="none"/>`;
  const GLASSY = `<path d="M-27 -2 q3 16 13 21" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  // A key that lies flat; bits: how deep each tooth goes.
  const keyOf = (x, y, s, fill, bits, inner, turn) => at(x, y, s, `<path d="M-6 -8 H54 V${8} ${bits.map((d, i) => `H${50 - i * 11} V${8 + d} H${43 - i * 11} V8`).join(" ")} H-6Z" fill="${fill}" ${pen(2.8)}/><circle cx="-26" r="24" fill="${fill}" ${pen(3)}/>${inner || `<circle cx="-34" r="7" fill="#fff" ${pen(2.4)}/>`}`, turn);
  const snowDots = (list) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#a9d3ee" stroke-width="1.800"/>`).join("");
  const inCoat = (x, y, s, mood) => child("me", x, y, s, { mood: mood || "smile" }) + at(x, y, s, `<path d="M-15 17 C-19 26 -20 40 -19 49 H19 C20 40 19 26 15 17 Q0 24 -15 17Z" fill="#e8694a" ${pen(2.6)}/><path d="M0 21 V49" ${pen(2)}/><path d="M-16 20 Q0 28 16 20" stroke="#fff6e6" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-16 24 L-24 40 M16 24 L24 40" stroke="${LINE}" stroke-width="13" stroke-linecap="round"/><path d="M-16 24 L-24 40 M16 24 L24 40" stroke="#e8694a" stroke-width="8" stroke-linecap="round"/>`);
  const pipeOf = (d, fill) => `<path d="${d}" stroke="${LINE}" stroke-width="19" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${fill || "#b98d62"}" stroke-width="13" fill="none" stroke-linejoin="round"/>`;
  const waterWorks = (x, y, s) => at(x, y, s, `<rect x="-46" y="-20" width="40" height="52" fill="#fff6e6" ${pen(2.8)}/><path d="M-52 -18 L-26 -40 L0 -18Z" fill="#5b9fe0" ${pen(2.8)}/><rect x="-36" y="2" width="20" height="30" fill="#8fc3ea" ${pen(2.2)}/><path d="M4 2 V32 H52 V2" fill="#8fc9ee" ${pen(2.8)}/><path d="M4 8 q8 -7 16 0 t16 0 t16 0" stroke="#fff" stroke-width="3" fill="none"/>`) + drops([[x + 28 * s, y - 14 * s]]) + shine(x + 46 * s, y - 24 * s, 0.7 * s);
  const mudLump = (x, y, s) => at(x, y, s, `<path d="M-42 24 C-46 2 -30 -4 -22 -12 C-10 -28 12 -26 20 -14 C36 -12 46 4 42 24 Q0 34 -42 24Z" fill="#b98a68" ${pen(3)}/><path d="M-24 2 q10 -10 22 -4 M4 10 q12 -6 22 0" stroke="#946b4c" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  const potterBowl = (x, y, s, fill) => at(x, y, s, `<path d="M-34 -16 H34 C33 14 18 22 10 24 V30 H-10 V24 C-18 22 -33 14 -34 -16Z" fill="${fill}" ${pen(2.8)}/><ellipse cy="-16" rx="34" ry="8" fill="${fill}" ${pen(2.6)}/>`);
  const kilnOf = (x, y, s) => at(x, y, s, `<path d="M-46 44 V-4 C-46 -54 46 -54 46 -4 V44Z" fill="#c9784f" ${pen(3.2)}/><path d="M-46 14 H46 M-40 -18 H40 M-18 -40 V-18 M18 -40 V-18 M-34 -18 V14 M34 -18 V14" stroke="#a25c39" stroke-width="2.600"/><path d="M-26 44 V10 C-26 -16 26 -16 26 10 V44Z" fill="#4a3a32" ${pen(2.8)}/>`) + flame(x, y + 24 * s, 1.15 * s);
  const milkTree = (x, y, s) => at(x, y, s, `<path d="M-22 -70 C-18 -20 -20 30 -28 62 H28 C20 30 18 -20 22 -70Z" fill="#b99a7a" ${pen(3)}/><path d="M-19 -22 L18 -2" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M-19 -22 L18 -2" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M18 0 V12" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M18 8 q-6 9 0 12 q6 -3 0 -12z" fill="#fff" ${pen(1.6)}/><path d="M2 26 H38 L33 48 H7Z" fill="#8d6a4a" ${pen(2.6)}/><ellipse cx="20" cy="26" rx="18" ry="5" fill="#fff" ${pen(2.2)}/>`);
  const bandsOf = (list) => list.map(([x, y, r, c, t]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="none" stroke="${LINE}" stroke-width="7.500" transform="rotate(${t} ${x} ${y})"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="none" stroke="${c}" stroke-width="4" transform="rotate(${t} ${x} ${y})"/>`).join("");
  // ---------- 台灣走走 ----------
  const stallOf = (x, y, s, lit) => at(x, y, s, `<path d="M-40 -12 V36 M40 -12 V36" ${pen(5)}/><rect x="-46" y="8" width="92" height="30" rx="3" fill="${lit ? "#e0a86c" : "#c4ab8c"}" ${pen(2.8)}/><path d="M-52 -12 L-42 -34 H42 L52 -12Z" fill="${lit ? RED : "#b9b1a6"}" ${pen(2.8)}/><path d="M-26 -34 L-30 -12 M0 -34 V-12 M26 -34 L30 -12" stroke="#fff" stroke-width="7"/>${lit ? `<circle cx="-22" cy="-2" r="8" fill="#ffe27a" ${pen(2)}/><circle cx="22" cy="-2" r="8" fill="#ffe27a" ${pen(2)}/>${pic("ice-cream", 0, 2, 26)}` : `<rect x="-36" y="-10" width="72" height="20" fill="#d9d0c4" ${pen(2)}/><path d="M-36 -3 H36 M-36 4 H36" stroke="#b9b1a6" stroke-width="2"/>`}`);
  const carInside = (y) => `<rect x="-400" y="-300" width="1200" height="900" fill="#e9eef4"/><rect x="-400" y="${y}" width="1200" height="400" fill="#c9d3dd"/><path d="M-400 ${y} H800" ${pen(2.4)}/>`;
  const trainWin = (x, y, w) => `<rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="34" rx="7" fill="#bfe0f2" ${pen(2.6)}/>`;
  const highPeak = (x, y, s, snowy) => at(x, y, s, `<path d="M-104 58 L-58 -6 L-40 6 L0 -56 L34 -10 L54 -24 L106 58Z" fill="#7fb07a" ${pen(3)}/>${snowy ? `<path d="M-73 15 L-58 -6 L-40 6 L0 -56 L34 -10 L54 -24 L78 13 L60 6 L48 16 L32 4 L18 18 L2 2 L-16 18 L-32 8 L-46 22 L-58 10Z" fill="#fff" ${pen(2.6)}/>` : ""}`);
  // A glove puppet; hand: the arm that goes in from below.
  const puppetOf = (x, y, s, hand, turn) => at(x, y, s, `${hand ? twice("M0 74 V30", SKIN, 26, 20) : ""}<path d="M-14 -6 C-30 0 -44 8 -46 18 L-32 24 C-28 18 -24 16 -20 16 L-26 48 H26 L20 16 C24 16 28 18 32 24 L46 18 C44 8 30 0 14 -6Z" fill="#7a5bc4" ${pen(2.8)}/><path d="M0 -4 L-9 48 H9Z" fill="${GOLD}" ${pen(2)}/><circle cx="-41" cy="22" r="6" fill="${SKIN}" ${pen(2)}/><circle cx="41" cy="22" r="6" fill="${SKIN}" ${pen(2)}/><circle cy="-22" r="18" fill="${SKIN}" ${pen(2.6)}/>${face(0, -20, 0.86)}<path d="M-20 -28 C-18 -48 18 -48 20 -28 Q0 -36 -20 -28Z" fill="${RED}" ${pen(2.4)}/><circle cy="-46" r="5" fill="${GOLD}" ${pen(2)}/>`, turn);
  const teaBush = (x, y, s) => at(x, y, s, `<path d="M0 50 V22 M0 34 L-16 20 M0 34 L16 20" ${pen(8)}/><path d="M0 50 V22 M0 34 L-16 20 M0 34 L16 20" stroke="#a9744a" stroke-width="4" stroke-linecap="round"/><path d="M-46 24 C-60 0 -36 -22 -22 -20 C-14 -40 18 -40 24 -20 C42 -22 58 2 44 24 C20 34 -22 34 -46 24Z" fill="#6fae5c" ${pen(2.8)}/>${[[-26, 0, -30], [-6, -18, 0], [16, -4, 24], [32, 8, 40], [-10, 10, -10]].map(([a, b, t]) => `<path d="M${a} ${b + 9} C${a - 9} ${b} ${a - 5} ${b - 10} ${a} ${b - 14} C${a + 5} ${b - 10} ${a + 9} ${b} ${a} ${b + 9}Z" fill="#a9d98a" ${pen(1.6)} transform="rotate(${t} ${a} ${b})"/>`).join("")}`);
  const STONE = "#c3c8d0";
  const stoneStep = `<rect x="-38" y="40" width="76" height="16" rx="3" fill="#aab1bc" ${pen(2.6)}/>`;
  const stoneLion = (x, y, s, extra) => at(x, y, s, `${stoneStep}<path d="M-24 40 C-30 14 -18 0 0 0 C18 0 30 14 24 40Z" fill="${STONE}" ${pen(2.8)}/><path d="M-12 40 V24 M12 40 V24" ${pen(2.4)}/>${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `<circle cx="${(Math.cos(a) * 23).toFixed(1)}" cy="${(-18 + Math.sin(a) * 21).toFixed(1)}" r="9" fill="#aeb5c0" ${pen(2)}/>`; }).join("")}<circle cy="-18" r="21" fill="${STONE}" ${pen(2.6)}/><circle cx="-8" cy="-23" r="3" fill="#4a3a32"/><circle cx="8" cy="-23" r="3" fill="#4a3a32"/><path d="M-5 -14 h10 l-5 5Z" fill="#7f8896"/><path d="M-10 -6 Q0 4 10 -6" ${pen(2.4)} fill="none"/>${extra || ""}`);
  const stoneRabbit = (x, y, s) => at(x, y, s, `${stoneStep}<path d="M-10 -26 C-20 -62 -4 -62 -3 -28 M10 -26 C20 -62 4 -62 3 -28" fill="${STONE}" ${pen(2.8)}/><path d="M-22 40 C-28 14 -16 2 0 2 C16 2 28 14 22 40Z" fill="${STONE}" ${pen(2.8)}/><circle cy="-12" r="20" fill="${STONE}" ${pen(2.8)}/><circle cx="-7" cy="-15" r="2.800" fill="#4a3a32"/><circle cx="7" cy="-15" r="2.800" fill="#4a3a32"/><path d="M-4 -6 q4 4 8 0" ${pen(2.2)} fill="none"/>`);
  const stoneFish = (x, y, s) => at(x, y, s, `${stoneStep}<path d="M-34 10 C-22 -22 16 -22 26 4 L42 -12 V30 L26 14 C14 38 -22 36 -34 10Z" fill="${STONE}" ${pen(2.8)}/><circle cx="-18" cy="4" r="3.200" fill="#4a3a32"/><path d="M-4 -8 q8 14 0 30 M10 -8 q7 14 0 28" ${pen(2)} fill="none"/>`);
  // The lake: round on one side, a crescent on the other. mark: what is asked.
  const lakeOf = (x, y, s, parted) => at(x, y, s, `<path d="M-104 0 C-104 -44 -44 -58 -8 -34 C10 -22 22 -30 40 -46 C84 -64 112 -20 104 14 C98 42 66 50 48 40 C74 34 78 -4 52 -10 C34 -14 20 14 2 28 C-34 56 -104 44 -104 0Z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="3.400"/>${parted || ""}`);
  const crescent = (x, y, s, fill) => at(x, y, s, `<path d="M8 -40 A40 40 0 1 0 38 20 A34 34 0 1 1 8 -40Z" fill="${fill || "#ffe27a"}" ${pen(2.8)}/>`);
  const queenRock = (x, y, s) => at(x, y, s, `<path d="M-20 62 C-10 40 -10 26 -8 12 C-22 14 -30 8 -30 0 L-38 -6 L-30 -12 C-32 -26 -22 -34 -8 -36 C10 -54 40 -58 54 -48 C48 -34 36 -26 26 -20 C28 -4 18 8 12 12 C14 28 18 44 30 62Z" fill="#d9a866" ${pen(3)}/><path d="M-6 -30 C8 -40 28 -46 42 -44 M-2 36 Q6 32 14 36 M-6 48 Q6 44 20 48 M2 -14 Q12 -18 20 -26" stroke="#b9823f" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  const cassava = (x, y, s, turn) => at(x, y, s, `<path d="M-50 -4 C-40 -22 -6 -20 20 -14 C36 -10 48 -4 58 2 C44 12 20 18 -10 18 C-34 18 -54 10 -50 -4Z" fill="#a4724a" ${pen(3)}/><path d="M-50 -4 C-46 -14 -38 -16 -32 -16 C-26 -6 -28 10 -34 17 C-46 14 -52 6 -50 -4Z" fill="#fffaf0" ${pen(2.4)}/><path d="M-14 -10 q6 4 12 0 M2 6 q8 4 14 0 M20 -6 q5 3 9 0" stroke="#7f5433" stroke-width="2.600" fill="none" stroke-linecap="round"/>`, turn);
  const pearlsAt = (list, r) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4a332a" ${pen(1.6)}/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.25}" fill="#fff"/>`).join("");
  // A boat of Lanyu: both ends high, red, white and black.
  const lanyuBoat = (x, y, s, crew) => at(x, y, s, `${crew || ""}<path d="M-78 -46 C-62 -20 -50 -6 -34 -4 H34 C50 -6 62 -20 78 -46 C76 -4 58 30 34 32 H-34 C-58 30 -76 -4 -78 -46Z" fill="#fff" ${pen(3)}/><path d="M-73 -20 C-62 4 -50 10 -34 10 H34 C50 10 62 4 73 -20 C70 -6 66 6 60 14 H-60 C-66 6 -70 -6 -73 -20Z" fill="#d1483a" ${pen(1.8)}/><path d="M-52 22 l8 -7 8 7 8 -7 8 7 8 -7 8 7 8 -7 8 7 8 -7 8 7 8 -7 8 7" ${pen(2.6)} fill="none"/>${[-56, 56].map((a) => `<circle cx="${a}" cy="-2" r="8" fill="#fff" ${pen(2)}/><circle cx="${a}" cy="-2" r="3" fill="#3d3d46"/>`).join("")}`);
  const grindBowl = (x, y, s, how) => at(x, y, s, `${how === "whole" ? `<path d="M-24 -14 C-20 -26 -6 -24 -8 -12Z M2 -16 C8 -28 20 -24 16 -12Z" fill="#7cc06a" ${pen(1.8)}/><ellipse cx="-4" cy="-18" rx="8" ry="5" fill="#e8c08e" ${pen(1.8)}/><ellipse cx="24" cy="-15" rx="7" ry="5" fill="#e8c08e" ${pen(1.8)}/>` : ""}<path d="M-46 -14 H46 C42 24 24 34 0 34 C-24 34 -42 24 -46 -14Z" fill="#a4694a" ${pen(3)}/><ellipse cy="-14" rx="46" ry="11" fill="${how === "soup" ? "#b7cf8e" : "#c98d68"}" ${pen(2.8)}/>${how === "fine" ? `${[[-26, -14], [-16, -10], [-6, -16], [4, -9], [14, -15], [24, -11], [30, -16], [-12, -18], [8, -19]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="2.800" fill="${i % 2 ? "#7cc06a" : "#e8c08e"}"/>`).join("")}` : ""}${how === "whole" ? `<path d="M-26 -10 C-22 -20 -10 -18 -12 -8Z M6 -10 C12 -20 22 -17 18 -7Z" fill="#7cc06a" ${pen(1.6)}/><ellipse cx="-3" cy="-11" rx="7" ry="4.500" fill="#e8c08e" ${pen(1.6)}/>` : ""}`);
  const pestle = (x, y, s, turn) => at(x, y, s, twice("M0 0 V-62", "#c98d5b", 15, 9.500), turn);
  // The flower of the tung tree: five white petals, red in the middle.
  const tungOf = (x, y, s, turn) => at(x, y, s, `${[0, 72, 144, 216, 288].map((a) => `<path d="M0 -4 C-17 -14 -15 -38 0 -42 C15 -38 17 -14 0 -4Z" fill="#fff" ${pen(2.4)} transform="rotate(${a})"/><path d="M0 -6 V-18" stroke="#e8694a" stroke-width="3" stroke-linecap="round" transform="rotate(${a})"/>`).join("")}<circle r="6" fill="${YELLOW}" ${pen(2)}/>`, turn);
  const forestRoad = (y) => day(y, "#9fd48d") + `<path d="M${120} 400 C120 ${y + 40} 150 ${y + 20} 170 ${y} H206 C226 ${y + 20} 256 ${y + 40} 256 400Z" fill="#d9c3a3"/>`;
  const rideCard = (x, y, s, inner, turn) => at(x, y, s, `<rect x="-44" y="-28" width="88" height="56" rx="8" fill="#5b9fe0" ${pen(3)}/><path d="M-44 12 H44" stroke="#fff" stroke-width="5"/>${inner || pic("mrt-train", 0, -8, 34)}`, turn);
  const chipIn = `<rect x="-13" y="-17" width="26" height="22" rx="4" fill="${GOLD}" ${pen(2.2)}/><path d="M-13 -10 H-4 V-2 H-13 M13 -10 H4 V-2 H13 M-4 -10 H4 M-4 -2 H4" ${pen(1.6)} fill="none"/>`;
  const passGate = (x, y, s, open) => at(x, y, s, `<rect x="-60" y="-22" width="30" height="66" rx="5" fill="#dfe5ec" ${pen(3)}/><rect x="30" y="-22" width="30" height="66" rx="5" fill="#dfe5ec" ${pen(3)}/><rect x="-56" y="-16" width="22" height="12" rx="3" fill="#7fd0a0" ${pen(2)}/>${open ? `<path d="M-30 4 H-22 V30 H-30Z M30 4 H22 V30 H30Z" fill="${RED}" ${pen(2.2)}/>` : `<path d="M-30 4 H-2 V30 H-30Z M30 4 H2 V30 H30Z" fill="${RED}" ${pen(2.4)}/>`}`);
  const TRACK = "#6b5a50";
  const trackOn = (d) => `<path d="${d}" stroke="${TRACK}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#f1dfbb" stroke-width="5" fill="none" stroke-dasharray="3 6"/>`;
  const greenHill = (x, y, s, d) => at(x, y, s, `<path d="M-62 54 C-44 20 -26 -40 0 -52 C26 -40 44 20 62 54Z" fill="#8fc77f" ${pen(3)}/>${d ? trackOn(d) : ""}`);
  const LOOPS = "M-52 46 C-20 56 30 54 46 34 C50 22 -8 34 -34 18 C-40 6 10 14 28 2 C32 -10 -8 -2 -20 -14 C-20 -26 4 -20 10 -32";
  // Two hearts of stones in the sea, seen from above. full: the water stands above them.
  const heartWall = (x, y, s, full) => at(x, y, s, `${[[-4, 6, 1], [2, -30, 0.62]].map(([a, b, k]) => { const d = `M${a} ${b + 34 * k} C${a - 56 * k} ${b - 2} ${a - 30 * k} ${b - 42 * k} ${a} ${b - 14 * k} C${a + 30 * k} ${b - 42 * k} ${a + 56 * k} ${b - 2} ${a} ${b + 34 * k}Z`; return `<path d="${d}" fill="${full ? "#7cc0ea" : "#c9e6f6"}" stroke="${full ? "#7d8b99" : "#5d6672"}" stroke-width="10" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${full ? "#a9bccb" : "#a3abb7"}" stroke-width="5.500" stroke-dasharray="6 3" stroke-linejoin="round"/>`; }).join("")}<path d="M-30 34 C-60 40 -66 60 -84 62 M26 34 C50 40 58 58 78 62" stroke="#5d6672" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-30 34 C-60 40 -66 60 -84 62 M26 34 C50 40 58 58 78 62" stroke="#a3abb7" stroke-width="5.500" stroke-dasharray="6 3" fill="none"/>`);
  const oysterLine = (x, y, h, n) => `<path d="M${x} ${y} V${y + h}" ${pen(2.6)}/>${Array.from({ length: n }, (_, i) => `<path d="M${x - 11} ${y + (h * (i + 0.7)) / n} q-3 -11 11 -11 q13 1 11 12 q-10 9 -22 -1z" fill="${i % 2 ? "#8d99a8" : "#aab4c0"}" ${pen(2)}/>`).join("")}`;
  const rackOf = (x, y, s, n) => at(x, y, s, `${[-60, -20, 20, 60].map((a) => twice(`M${a} -34 V52`, "#d9b46a", 9, 5)).join("")}${twice("M-74 -22 H74", "#d9b46a", 9, 5)}${twice("M-74 -4 H74", "#d9b46a", 9, 5)}${n || ""}`);

  const ART = {
    // --- 玩具
    spintop: {
      stage: () => room(262) + spinTop(140, 220, 1.3, 14) + ask(276, 204, 2.6),
      guess: { fast: () => spinTop(0, -2, 0.94, 0, true), stop: () => `<path d="M-46 36 H46" ${pen(3)}/>` + spinTop(-2, 12, 0.9, 78), wet: () => spinTop(0, -2, 0.86, 24) + `<path d="M-44 0 H44 L38 46 H-38Z" fill="#8fc9ee" opacity=".7"/><path d="M-48 -10 L-39 48 H39 L48 -10" fill="none" ${pen(3)}/>` },
      reveal: () => room(122) + move("ex-bob", spinTop(76, 82, 0.96, 0, true), 0) + move("ex-show", arrow(136, 80, 160, 80, 6) + spinTop(206, 84, 0.86, 22), 0.9) + move("ex-show", arrow(252, 80, 274, 80, 6) + spinTop(312, 98, 0.8, 78), 1.8),
    },
    domino: {
      stage: () => room(250) + [96, 134, 172, 210, 248, 286].map((x, i) => tileOf(x, 252, 1.15, 0, i)).join("") + pic("hand", 52, 206, 62) + arrow(62, 172, 92, 172, 6) + ask(322, 176, 1.7),
      guess: { all: () => `<path d="M-50 32 H50" ${pen(3)}/>` + [[-34, 62], [-14, 58], [6, 52], [24, 40]].map(([x, t], i) => tileOf(x, 32, 0.92, t, i)).join(""), stand: () => `<path d="M-50 32 H50" ${pen(3)}/>` + [-33, -11, 11, 33].map((x, i) => tileOf(x, 31, 1, 0, i)).join(""), fly: () => puffy(-22, 40, 0.5) + puffy(24, 44, 0.44) + [[-26, 6, -20], [4, -2, 14], [32, 14, -8]].map(([x, y, t], i) => tileOf(x, y, 0.8, t, i)).join("") },
      reveal: () => room(120) + [70, 112, 154, 196, 238, 280].map((x, i) => move("ex-gone", tileOf(x, 122, 1.1, 0, i), 0.3 + i * 0.3) + move("ex-show", tileOf(x, 122, 1.1, i === 5 ? 88 : 56, i), 0.3 + i * 0.3)).join("") + arrow(70, 30, 280, 30, 7),
    },
    hourglass: {
      stage: () => room(268) + sandGlass(140, 212, 1.06) + ask(276, 206, 2.6),
      guess: { flip: () => sandGlass(0, 6, 0.6, true) + roundArrow(0, 4, 45), water: () => sandGlass(4, 22, 0.62) + pic("faucet", -12, -36, 56) + drops([[10, -14]]), blow: () => child("me", -28, 8, 0.86, { mood: "rest" }) + sandGlass(28, 12, 0.56) + gusts([[-10, 0, 14], [-8, 12, 12]]) },
      reveal: () => room(136) + sandGlass(82, 74, 0.98) + arrow(134, 74, 172, 74, 7) + move("ex-pop", sandGlass(226, 74, 0.98, true), 0.5) + move("ex-pop", pic("wall-clock", 314, 74, 92), 1.2),
    },
    kiterun: {
      stage: () => day(256) + kiteAt(208, 234, 76, 108, 218) + child("me", 86, 214, 1.1, { mood: "worry", r: [22, 8] }) + gusts([[150, 164, 22]]) + ask(306, 194, 2.4),
      guess: { run: () => kiteAt(-26, -38, 48, 8, 10) + runner(20, 22, 0.76), sit: () => ground(36) + kiteAt(28, 24, 40, -10, 16) + child("me", -24, 12, 0.84, { mood: "calm", sit: true }), cut: () => `<path d="M-44 44 Q-20 16 -10 10 M10 -8 Q20 -18 24 -24" ${pen(2.4)} fill="none"/>` + pic("kite", 28, -38, 50) + pic("scissors", 0, 6, 46) },
      reveal: () => day(132) + move("ex-slide", kiteAt(104, 42, 72, 176, 84), 0.3, 30, 60) + move("ex-slide", runner(196, 88, 1.04), 0.3, -60, 0) + move("ex-show", arrow(76, 116, 88, 88, 5) + arrow(108, 120, 112, 92, 5), 1.2) + move("ex-pop", pic("utility-pole", 312, 80, 100) + no(312, 74, 38), 1.7),
    },
    copter: {
      stage: () => day(272) + pic("bamboo-copter", 140, 214, 140) + ask(276, 206, 2.6),
      guess: { twist: () => rubbing(2, 10, 0.86), water: () => pic("bamboo-copter", 4, 22, 72) + pic("watering-can", -16, -30, 62), shout: () => child("me", -26, 10, 0.9, { mood: "shout" }) + loud(0, -8, 1, 0.8) + pic("bamboo-copter", 28, 4, 50) },
      reveal: () => day(140) + rubbing(82, 78, 0.84) + arrow(140, 78, 174, 78, 7) + move("ex-slide", pic("bamboo-copter", 238, 50, 92), 0.7, 0, 60) + move("ex-show", arrow(214, 92, 208, 122, 5) + arrow(238, 98, 238, 128, 5) + arrow(262, 92, 268, 122, 5), 1.5) + move("ex-show", arrow(318, 96, 318, 40, 8), 1.7),
    },
    pullback: {
      stage: () => room(250) + pic("race-car", 170, 216, 138) + pic("hand", 262, 196, 62) + arrow(226, 158, 292, 158, 7) + ask(320, 214, 2.2),
      guess: { forward: () => pic("race-car", 10, 8, 80) + arrow(-14, -28, -46, -28, 6) + dash(52, 10, -1, 0.5), still: () => pic("race-car", 0, 6, 88) + no(0, -40, 13), back: () => pic("race-car", -8, 8, 80) + arrow(10, -28, 44, -28, 6) },
      reveal: () => room(118) + move("ex-slide", pic("race-car", 88, 82, 118), 1.1, 130, 0) + move("ex-show", dash(166, 82, 1, 1.5), 1.7) + badge(292, 70, 50, "#fff", `<path d="M0 0 C6 -4 10 4 4 9 C-4 15 -15 8 -14 -3 C-12 -17 6 -21 17 -12 C29 -2 25 20 9 26 C-10 32 -29 20 -29 0 C-29 -22 -8 -34 12 -31" stroke="${LINE}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M0 0 C6 -4 10 4 4 9 C-4 15 -15 8 -14 -3 C-12 -17 6 -21 17 -12 C29 -2 25 20 9 26 C-10 32 -29 20 -29 0 C-29 -22 -8 -34 12 -31" stroke="#cfd7e0" stroke-width="3.400" fill="none" stroke-linecap="round"/>`),
    },
    marble: {
      stage: () => room(248) + marbleOf(92, 220, 27, "#5b9fe0") + arrow(130, 220, 172, 220, 7) + marbleOf(222, 220, 27, RED) + ask(304, 202, 2.4),
      guess: { roll: () => marbleOf(-32, 12, 17, "#5b9fe0") + marbleOf(12, 12, 17, RED) + arrow(18, -20, 46, -20, 6) + dash(-12, 12, 1, 0.4), glue: () => marbleOf(-18, 8, 20, "#5b9fe0") + marbleOf(18, 8, 20, RED) + `<path d="M-10 -4 C-8 -14 8 -14 10 -4 C12 12 8 28 0 28 C-8 28 -12 12 -10 -4Z" fill="#fff" ${pen(2.2)}/>`, grow: () => marbleOf(0, 0, 46, RED) + marbleOf(-42, 46, 9, "#5b9fe0") },
      reveal: () => room(118) + move("ex-slide", marbleOf(168, 90, 26, "#5b9fe0"), 0.2, -120, 0) + move("ex-pop", bang(196, 50, 1.7), 1.1) + move("ex-slide", marbleOf(296, 90, 26, RED), 1.2, -76, 0) + move("ex-show", arrow(222, 44, 300, 44, 7), 1.6),
    },
    doughdry: {
      stage: () => room(250) + tubOf(92, 212, 1.1) + doughOf(196, 220, 0.96) + pic("wall-clock", 280, 180, 74) + ask(330, 216, 2),
      guess: { hard: () => doughOf(0, 10, 1.1, cracked) + loud(34, -28, 1, 0.8), melt: () => `<path d="M-44 20 C-40 4 -16 10 0 4 C18 -2 44 8 44 22 C30 36 -30 36 -44 20Z" fill="${YELLOW}" ${pen(2.8)}/>` + drops([[-10, -14], [12, -24]]), grow: () => doughOf(0, 20, 0.94) + pic("leaf", -14, -22, 44) + pic("leaf", 18, -28, 40) },
      reveal: () => room(126) + doughOf(80, 90, 0.98) + move("ex-steam", drops([[52, 46], [80, 34], [108, 46]]), 0.2) + arrow(136, 84, 164, 84, 6) + move("ex-pop", doughOf(214, 90, 0.96, cracked), 0.8) + move("ex-pop", tubOf(312, 90, 0.94, true) + tick(336, 48, 1.4), 1.7),
    },
    tumbler: {
      stage: () => room(262) + pic("hand", 78, 194, 66) + arrow(92, 158, 124, 158, 6) + dollOf(180, 214, 1.08, false, 16) + ask(296, 206, 2.6),
      guess: { bottom: () => dollOf(0, 4, 0.84) + halo(0, 34, 26), head: () => dollOf(0, 4, 0.84) + halo(0, -20, 28), hand: () => dollOf(0, 4, 0.84) + halo(-36, 14, 15) + halo(36, 14, 15) },
      reveal: () => room(130) + move("ex-sway", dollOf(98, 80, 1.02, true, 0), 0) + move("ex-show", arrow(166, 40, 116, 108, 5), 0.8) + dollOf(218, 82, 0.8, true, 34) + arrow(262, 82, 282, 82, 5) + move("ex-pop", dollOf(322, 82, 0.72, true, 0), 1.4),
    },
    kaleido: {
      stage: () => wash("#efe9fb") + pic("kaleidoscope", 142, 214, 142) + ask(276, 206, 2.6),
      guess: { mirror: () => pic("mirror", 0, 0, 98), seed: () => pic("tulip", 0, 0, 100), paint: () => pic("palette", 0, 12, 82) + drops([[-12, -36], [12, -30]]).replace(/#8fc9ee/g, "#f48f9b") },
      reveal: () => { const bits = `<circle cx="0" cy="-26" r="7" fill="${RED}"/><path d="M-8 -12 L8 -12 L0 -2Z" fill="#5b9fe0"/><rect x="6" y="-22" width="8" height="8" fill="${YELLOW}"/>`; return wash("#efe9fb") + at(82, 78, 1.3, `<path d="M0 -40 L38 26 H-38Z" fill="#eaf6fd" ${pen(6)}/><path d="M0 -40 L38 26 H-38Z" fill="none" stroke="#b9d6ec" stroke-width="3"/>${at(0, 14, 1, bits)}`) + arrow(146, 76, 176, 76, 7) + move("ex-pop", at(262, 75, 1.6, `<circle r="42" fill="#fff" ${pen(2.4)}/>${[0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a})">${bits}</g>`).join("")}<path d="M0 -42 V42 M-36 -21 L36 21 M-36 21 L36 -21" stroke="#d9d0f0" stroke-width="1.600"/>`), 0.7); },
    },
    paperfall: {
      stage: () => wash("#e9f3fb") + child("me", 187, 226, 1.1, { mood: "smile", l: [-30, -6], r: [30, -6] }) + sheetFlat(94, 196, 0.98) + paperBall(280, 198, 0.86) + arrow(94, 230, 94, 268, 5) + arrow(280, 232, 280, 268, 5),
      guess: { flat: () => sheetFlat(0, 0, 1.36), ball: () => paperBall(0, 0, 1.36) },
      reveal: () => wash("#e9f3fb") + ground(134, "#d6ecc6") + move("ex-slide", sheetFlat(112, 52, 1.1, -5), 0.2, 0, -30) + move("ex-show", arrow(82, 112, 82, 84, 5) + arrow(112, 116, 112, 86, 5) + arrow(142, 112, 142, 84, 5), 1) + move("ex-sink", paperBall(268, 112, 0.92), 0.2) + move("ex-show", dash(246, 50, 1, 0.1) + `<path d="M256 22 V66 M268 14 V62 M280 22 V66" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round"/>`, 1.2),
    },
    remote: {
      stage: () => room(256) + pic("remote-control", 92, 212, 118) + pic("race-car", 214, 220, 104) + `<path d="M156 178 q28 -26 58 -2" stroke="${GOLD}" stroke-width="6" fill="none" stroke-dasharray="9 9" stroke-linecap="round"/>` + ask(316, 200, 2.2),
      guess: { wave: () => pic("race-car", 14, 16, 74) + wavesOut(-6, -24, 1, -1), look: () => pic("race-car", 0, 24, 70) + pic("eyes", -24, -30, 46) + pic("hand", 26, -30, 44), hear: () => pic("race-car", 0, 24, 70) + pic("mouth", -26, -30, 42) + pic("ear", 26, -30, 42) },
      reveal: () => room(124) + pic("remote-control", 76, 78, 112) + move("ex-wave", wavesOut(116, 56, 1.4, 1), 0) + move("ex-slide", pic("race-car", 262, 86, 112), 0.8, 60, 0) + move("ex-show", `<path d="M318 122 q26 -30 -4 -62" stroke="${GOLD}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M328 72 l-15 -13 l-2 19" stroke="${GOLD}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 1.4),
    },
    // --- 日用品
    umbrella: {
      stage: () => wash("#d9e6f0") + ground(270, "#c5d4c0") + child("me", 140, 236, 0.86, { mood: "smile", r: [14, 12] }) + brolly(150, 206, 1.05) + drops([[80, 164], [112, 152], [196, 154], [226, 170], [60, 200], [242, 206]]) + ask(306, 208, 2.4),
      guess: { slide: () => brolly(0, 0, 0.74) + drops([[-48, 12], [48, 12], [-50, 30], [50, 30]]) + arrow(-26, -40, -46, -16, 4) + arrow(26, -40, 46, -16, 4), through: () => brolly(0, -12, 0.74) + drops([[-26, 6], [-12, 22], [16, 12], [28, 28], [-30, 34], [10, 38]]), stay: () => brolly(0, 8, 0.74) + stone(-22, -28, 0.5) + stone(20, -30, 0.5) + stone(0, -44, 0.46) },
      reveal: () => wash("#d9e6f0") + brolly(118, 92, 1.36) + move("ex-slide", drops([[34, 104], [32, 126], [202, 104], [204, 126]]), 0.3, 0, -26) + move("ex-show", arrow(74, 44, 44, 82, 6) + arrow(162, 44, 192, 82, 6), 0.7) + badge(292, 74, 48, "#5b9fe0", `<path d="M-60 -10 H60 M-60 10 H60 M-20 -60 V60 M0 -60 V60 M20 -60 V60 M-40 -60 V60 M40 -60 V60 M-60 -30 H60 M-60 30 H60" stroke="#4b86c0" stroke-width="3"/>${at(0, 2, 3.200, `<path d="M-10 4 C-10 -8 10 -8 10 4 Q0 7 -10 4Z" fill="#cfeafb" stroke="#5aa9dc" stroke-width="1.200"/><path d="M-4 -1 q2 -3 5 -3" stroke="#fff" stroke-width="1.600" fill="none" stroke-linecap="round"/>`)}`),
    },
    mask: {
      guess: { both: () => maskFace(0, -4, 1.3, 11), chin: () => maskFace(0, -4, 1.3, 30), eyes: () => maskFace(0, -4, 1.3, -6) },
      reveal: () => wash("#e9f5ee") + maskFace(120, 66, 1.4, 11) + move("ex-slide", germ(262, 44, 1, "#9fd48d") + germ(300, 82, 1.1, "#b79be0") + germ(252, 104, 0.9, "#f48f9b"), 0.4, 60, 0) + move("ex-show", no(212, 76, 20), 1.4) + move("ex-pop", tick(52, 36, 1.8), 1),
    },
    fever: {
      stage: () => wash("#fdeee4") + pic("feel-sick", 142, 214, 146) + heatOf(224, 172, 0.9) + ask(288, 206, 2.6),
      guess: { thermo: () => pic("thermometer", 0, 0, 104), ruler: () => pic("ruler", 0, 0, 100), scale: () => pic("bathroom-scale", 0, 0, 100) },
      reveal: () => wash("#fdeee4") + move("ex-pop", pic("thermometer", 74, 74, 128), 0.1) + child("me", 186, 72, 1.14, { mood: "hurt", r: [28, 4] }) + move("ex-pop", says(236, 24, 58, 34, heatOf(0, 2, 0.62), -1), 0.9) + move("ex-slide", pic("mom", 306, 84, 106), 1.4, 50, 0),
    },
    zipper: {
      stage: () => wash("#f1edf9") + pic("zipper", 142, 214, 146) + arrow(214, 250, 214, 178, 7) + ask(288, 206, 2.6),
      guess: { hook: () => zipRow(0, 0, 0.94, "shut"), drop: () => zipRow(0, -22, 0.56, "open").replace(/<rect[^>]*>/g, "") + [[-26, 40, 20], [-8, 48, -30], [12, 40, 50], [30, 48, 10], [0, 26, 80]].map(([x, y, t]) => at(x, y, 1, `<rect x="-8" y="-4" width="16" height="9" rx="3" fill="${GOLD}" ${pen(1.8)}/>`, t)).join(""), melt: () => `<path d="M-42 14 C-36 -6 -14 6 -2 -6 C14 -14 42 0 42 18 C30 38 -32 38 -42 14Z" fill="${GOLD}" ${pen(2.8)}/><path d="M-18 -22 V-12 M8 -34 V-22" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/>` },
      reveal: () => wash("#f1edf9") + zipRow(86, 75, 1.04, "open") + arrow(152, 75, 180, 75, 7) + move("ex-pop", zipRow(234, 75, 1.04, "shut"), 0.7) + move("ex-slide", slider(234, 22, 0.9), 1.2, 0, 66) + move("ex-show", arrow(310, 112, 310, 40, 7), 1.4),
    },
    soapoil: {
      stage: () => room(280) + palmOf(142, 212, 1.46, true) + ask(276, 206, 2.6),
      guess: { soap: () => pic("soap", 0, -20, 74) + pic("faucet", 0, 36, 56), water: () => pic("faucet", 0, 0, 98), shirt: () => shirtOf(0, 0, 1.02) + `<path d="M-14 20 C-20 8 -4 4 2 10 C12 6 16 20 8 26 C0 32 -12 30 -14 20Z" fill="#f3b63f" stroke="#d99a1a" stroke-width="2"/>` },
      reveal: () => wash("#e4f3fb") + palmOf(82, 76, 1.18, true) + move("ex-pop", bubblesAt([[54, 40, 13], [112, 48, 11], [104, 104, 14], [58, 106, 10], [82, 28, 9]]), 0.4) + arrow(142, 76, 172, 76, 7) + move("ex-pop", at(232, 74, 1.5, `<path d="M-14 4 C-18 -10 0 -16 6 -10 C18 -12 20 6 10 12 C2 18 -12 16 -14 4Z" fill="#f3b63f" stroke="#d99a1a" stroke-width="2"/>${bubblesAt([[-19, -10, 6], [20, -12, 7], [22, 10, 6], [-20, 12, 7], [2, -22, 6], [2, 23, 6]])}`), 0.9) + move("ex-slide", at(320, 74, 1, wavesOf(0, -14, 56)), 1.5, 40, 0),
    },
    toothbrush: {
      stage: () => wash("#e9f5ee") + brushOf(150, 222, 1.7, true, -8) + ask(300, 194, 2.4),
      guess: { new: () => brushOf(0, 8, 0.76, false, -14) + shine(-26, -30, 1) + shine(32, -36, 0.8), comb: () => child("mei", 0, 14, 1, { mood: "smile", r: [22, -14] }) + brushOf(16, -34, 0.44, true, -20), share: () => child("me", -28, 14, 0.8, { mood: "smile", r: [18, 8] }) + child("bro", 30, 14, 0.8, { mood: "sad" }) + brushOf(0, -26, 0.5, false, -10) + germ(28, -44, 0.6, "#9fd48d") },
      reveal: () => wash("#e9f5ee") + brushOf(88, 70, 0.94, true) + move("ex-show", no(88, 70, 40), 0.4) + arrow(158, 72, 186, 72, 7) + move("ex-pop", brushOf(268, 50, 0.96, false) + shine(326, 14, 0.9), 0.8) + move("ex-pop", [232, 268, 304].map((x, i) => `<rect x="${x - 15}" y="88" width="30" height="34" rx="4" fill="#fff" ${pen(2.4)}/><path d="M${x - 15} 98 H${x + 15}" stroke="${RED}" stroke-width="7"/>` + label(String(i + 1), x, 117, 16)).join(""), 1.4),
    },
    clocksec: {
      guess: { second: () => clockHand(0, -6, 1.08, "second"), minute: () => clockHand(0, -6, 1.08, "minute"), hour: () => clockHand(0, -6, 1.08, "hour") },
      reveal: () => wash("#fdf3e2") + clockHand(118, 75, 1.46, "all") + move("ex-show", `<path d="M118 -3 A78 78 0 0 1 188 41" stroke="#2f9e6e" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M190 22 l0 22 l-20 -6" stroke="#2f9e6e" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 0.5) + move("ex-pop", clockHand(284, 75, 1.06, "second") + `<path d="M284 14 A61 61 0 1 1 266 17" stroke="#2f9e6e" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="1 11"/>`, 1.2),
    },
    glueclear: {
      guess: { clear: () => glueOn(0, -4, 1.1, "#fff", true), blue: () => glueOn(0, -4, 1.1, "#5b9fe0"), black: () => glueOn(0, -4, 1.1, "#3d3d46") },
      reveal: () => wash("#eaf4fb") + pic("glue", 58, 76, 84) + glueOn(152, 76, 0.9, "#fff") + move("ex-steam", drops([[132, 26], [154, 18], [176, 26]]), 0.2) + arrow(204, 76, 232, 76, 7) + move("ex-pop", glueOn(292, 76, 1.06, "#fff", true), 0.9),
    },
    wickpaper: {
      stage: () => room(276) + towelIn(142, 218, 1.1, 14) + ask(276, 206, 2.6),
      guess: { climb: () => towelIn(0, 2, 0.88, 62) + arrow(-40, 4, -40, -36, 5), stop: () => towelIn(0, 2, 0.88, 14), jump: () => towelIn(0, 16, 0.7, 12) + drops([[-36, -34], [-12, -48], [16, -44], [38, -28]]) },
      reveal: () => room(140) + towelIn(92, 72, 1.12, 14) + move("ex-rise", `<path d="M65.500 24 H118.500 V96 H65.500Z" fill="#8fc9ee" opacity=".85"/>`, 0.4) + move("ex-show", arrow(146, 92, 146, 28, 6), 0.8) + badge(276, 72, 56, "#fff", `${[[-34, -50, 20], [-8, -40, -14], [18, -54, 10], [38, -30, -20], [-44, -6, -10], [-16, 4, 24], [12, -8, -16], [40, 10, 18], [-30, 36, 12], [0, 40, -20], [28, 44, 8]].map(([a, b, t]) => `<rect x="${a - 8}" y="${b - 14}" width="16" height="28" rx="7" fill="#f3e6cf" ${pen(1.8)} transform="rotate(${t} ${a} ${b})"/>`).join("")}<path d="M-6 58 C-14 34 10 28 -2 14 C-14 2 8 -6 2 -22 C-2 -32 6 -36 4 -44" stroke="#5aa9dc" stroke-width="8" fill="none" stroke-linecap="round"/>`),
    },
    elevator: {
      stage: () => wash("#dff1fb") + ground(276, "#cfd7e0") + `<rect x="92" y="146" width="100" height="132" fill="#fff6e6" ${pen(3)}/><path d="M92 179 H124 M160 179 H192 M92 212 H124 M160 212 H192 M92 245 H124 M160 245 H192" ${pen(2.2)}/><rect x="124" y="146" width="36" height="132" fill="#c9d3dd" ${pen(2.6)}/>` + liftBox(142, 214, 0.56) + arrow(216, 250, 216, 176, 7) + ask(290, 206, 2.6),
      guess: { cable: () => `<path d="M-10 -58 V-8 M0 -58 V-8 M10 -58 V-8" ${pen(5)}/><path d="M-10 -58 V-8 M0 -58 V-8 M10 -58 V-8" stroke="#aeb9c6" stroke-width="2.400"/>` + liftBox(0, 20, 0.94), man: () => strongKid(0, 26, 0.9) + liftBox(0, -34, 0.6), balloon: () => balloonOf(-26, -34, 0.56, -12) + balloonOf(0, -40, 0.6) + balloonOf(26, -34, 0.56, 12) + `<path d="M-22 -12 L-6 14 M0 -14 V14 M22 -12 L6 14" ${pen(2)}/>` + liftBox(0, 32, 0.6) },
      reveal: () => wash("#eef2f6") + `<rect x="60" y="0" width="118" height="150" fill="#fff" ${pen(3)}/>` + wheelUp(119, 24, 19) + `<path d="M100 24 V66 M107 30 V66 M138 24 V96 M131 30 V96" ${pen(4)}/>` + move("ex-slide", liftBox(100, 92, 0.86), 0.4, 0, 36) + `<rect x="136" y="94" width="26" height="42" rx="3" fill="#6b7685" ${pen(2.6)}/>` + move("ex-show", arrow(32, 120, 32, 46, 7), 0.8) + move("ex-pop", badge(268, 75, 54, "#fff", `${[-22, 0, 22].map((x) => `<path d="M${x} -70 V70" stroke="${LINE}" stroke-width="17"/><path d="M${x} -70 V70" stroke="#aeb9c6" stroke-width="12"/>${[-46, -30, -14, 2, 18, 34, 50].map((v) => `<path d="M${x - 6} ${v + 7} L${x + 6} ${v - 5}" stroke="#7f8a99" stroke-width="3"/>`).join("")}`).join("")}`), 1.2),
    },
    vacuum: {
      stage: () => room(262, "#f0d9b5") + pic("vacuum-cleaner", 142, 208, 140) + dustOf([[44, 270, 1.1], [64, 256, 0.9], [72, 276, 1]]) + ask(290, 206, 2.6),
      guess: { suck: () => nozzle(2, 2, 0.9) + dustOf([[-38, 46], [-20, 52, 0.8], [30, 50]]) + arrow(-40, 34, -18, 26, 4) + arrow(46, 38, 28, 28, 4) + arrow(4, 56, 4, 36, 4), hand: () => pic("fist", 0, -14, 78) + dustOf([[-28, 42], [0, 46, 1.2], [28, 42]]), water: () => pic("hose", 0, -8, 90) + drops([[-20, 48], [0, 52], [20, 48]]) },
      reveal: () => room(130) + nozzle(82, 92, 1.04) + move("ex-slide", dustOf([[60, 126], [86, 132, 0.9], [112, 126]]), 0.3, -46, 0) + move("ex-show", arrow(34, 96, 56, 104, 5) + arrow(146, 118, 122, 112, 5), 0.6) + badge(256, 75, 58, "#eaf6fd", [0, 72, 144, 216, 288].map((a) => `<path d="M0 0 C10 -16 26 -36 8 -46 C-10 -44 -12 -18 0 0Z" fill="#5b9fe0" ${pen(2.4)} transform="rotate(${a})"/>`).join("") + `<circle r="9" fill="${YELLOW}" ${pen(2.4)}/>`) + move("ex-show", roundArrow(256, 75, 40), 0.9),
    },
    eraser: {
      stage: () => room(276) + paperOf(142, 214, 176, 112, at(-14, 10, 1.2, pencilLine)) + pic("eraser", 208, 190, 84) + ask(300, 206, 2.6),
      guess: { stick: () => pic("eraser", 4, -20, 84) + crumbs([[-26, 30, 10], [-4, 40, -20], [20, 30, 16], [34, 44, 0], [-36, 46, -10]]), paint: () => paperOf(0, 14, 84, 62, at(0, 0, 0.8, pencilLine)) + `<path d="M-32 6 H16 V22 H-32Z" fill="#fff" stroke="#c9d3dd" stroke-width="1.600"/>` + at(20, -8, 1, twice("M-2 0 L22 -40", "#c98d5b", 11, 6.500) + `<path d="M-14 18 C-16 4 -8 -4 0 -6 L8 0 C8 10 2 18 -14 18Z" fill="#fff" ${pen(2.4)}/>`), cut: () => paperOf(0, -12, 84, 62, `<path d="M8 -31 V31" stroke="${RED}" stroke-width="3" stroke-dasharray="6 6"/>` + at(-4, 0, 0.7, pencilLine)) + pic("scissors", 10, 32, 56) },
      reveal: () => room(138) + paperOf(104, 72, 150, 96, at(-22, 6, 1.05, pencilLine)) + move("ex-slide", `<rect x="112" y="44" width="60" height="52" fill="#fff"/>` + pic("eraser", 146, 58, 78), 0.3, -46, 0) + move("ex-show", crumbs([[126, 104, 10], [150, 110, -14], [170, 100, 20]]), 1) + arrow(196, 74, 224, 74, 7) + move("ex-pop", badge(286, 75, 52, "#fff", at(0, 2, 2.300, crumbs([[-10, -10, 10], [8, -4, -20], [-6, 8, 16], [12, 12, 0]]))), 1.3),
    },
    nearsight: {
      stage: () => wash("#e9f3fb") + child("me", 142, 208, 1.6, { mood: "worry" }) + pic("glasses", 246, 252, 62) + ask(300, 194, 2.6),
      guess: { far: () => ground(34) + blurry(at(20, -22, 0.9, farView)) + at(-42, 40, 0.8, nearBook), near: () => ground(34) + at(20, -22, 0.9, farView) + blurry(at(-42, 40, 0.8, nearBook)) },
      reveal: () => day(128) + at(76, 60, 1, blurry(farView)) + arrow(150, 62, 178, 62, 7) + move("ex-pop", at(252, 60, 1.04, farView), 0.8) + move("ex-pop", at(178, 112, 1, headOf("me", "smile")) + glassesOn(178, 112, 1), 0.4) + move("ex-pop", sunBall(326, 30, 16) + pic("rubber-ball", 322, 110, 42), 1.4),
    },
    scissors: {
      stage: () => room(280) + pic("scissors", 104, 210, 122) + arrow(166, 214, 192, 214, 6) + thickCard(274, 214, 70) + ask(320, 206, 2.2),
      guess: { inner: () => thickCard(-6, 0, 74) + shears(4, 0, 0.86), tip: () => thickCard(-44, 0, 40) + shears(16, 0, 0.8) },
      reveal: () => wash("#fdf3e2") + thickCard(168, 75, 110) + shears(178, 75, 1.4) + move("ex-pop", halo(176, 75, 18), 0.4) + move("ex-show", arrow(262, 8, 262, 28, 6) + arrow(262, 144, 262, 124, 6), 0.9) + move("ex-pop", bang(136, 75, 1.5), 1.3),
    },
    microwave: {
      guess: { metal: () => bowlWith(0, -4, 1.14, "#b4bdc8", METAL), glass: () => bowlWith(0, -4, 1.14, "#d9f0fb", GLASSY), china: () => bowlWith(0, -4, 1.14, "#fff", CHINA) },
      reveal: () => room(136) + at(128, 76, 1, `<rect x="-92" y="-52" width="184" height="104" rx="10" fill="#dfe5ec" ${pen(3.2)}/><rect x="-80" y="-40" width="122" height="80" rx="6" fill="#5b6470" ${pen(2.8)}/><rect x="52" y="-38" width="30" height="16" rx="3" fill="#7fd0a0" ${pen(2)}/><circle cx="67" cy="0" r="9" fill="#fff" ${pen(2.4)}/><circle cx="67" cy="26" r="9" fill="#fff" ${pen(2.4)}/>`) + bowlWith(108, 90, 0.7, "#b4bdc8", METAL) + move("ex-wave", bang(76, 60, 1.2) + bang(144, 58, 1.3) + bang(110, 50, 0.9), 0) + move("ex-show", no(108, 78, 42), 0.9) + move("ex-slide", pic("mom", 296, 82, 112), 1.4, 50, 0),
    },
    keyteeth: {
      stage: () => wash("#fdf3e2") + keyOf(98, 214, 1.1, GOLD, [10, 4, 12, 6]) + arrow(176, 214, 204, 214, 6) + pic("lock", 252, 212, 98) + ask(328, 206, 2.2),
      guess: { teeth: () => keyOf(4, -26, 0.8, GOLD, [12, 3, 13, 6]) + keyOf(4, 26, 0.8, GOLD, [4, 13, 5, 12]), color: () => keyOf(4, -26, 0.8, RED, [8, 8, 8, 8]) + keyOf(4, 26, 0.8, "#5b9fe0", [8, 8, 8, 8]), tired: () => keyOf(4, 6, 0.9, GOLD, [8, 4, 10, 6], `<path d="M-36 -2 q4 4 8 0 M-22 -2 q4 4 8 0 M-29 10 h8" ${pen(2.4)} fill="none"/>`) + label("Z", 22, -28, 26, "#5b9fe0") + label("z", 38, -42, 18, "#5b9fe0") },
      reveal: () => { const lockCut = (x, list, open) => at(x, 72, 1, `<rect x="-62" y="-40" width="124" height="76" rx="8" fill="#e9c15a" ${pen(3)}/><rect x="-62" y="-6" width="124" height="22" fill="#fff6e6" ${pen(2.4)}/>${list.map((d, i) => `<rect x="${31 - i * 11 + 7}" y="${-32 + d}" width="7" height="26" rx="3" fill="#5b9fe0" ${pen(1.6)}/>`).join("")}`) + (open ? tick(x + 44, 126, 1.4) : no(x + 44, 126, 13)); return wash("#fdf3e2") + lockCut(98, [2, 8, 0, 6], true) + move("ex-slide", at(82, 78, 1, `<g transform="scale(1 -1)">${keyOf(0, 0, 0.9, GOLD, [10, 4, 12, 6])}</g>`), 0.3, -50, 0) + lockCut(276, [8, 0, 7, 1], false) + move("ex-slide", at(252, 78, 1, `<g transform="scale(1 -1)">${keyOf(0, 0, 0.9, "#c9d3dd", [10, 4, 12, 6])}</g>`), 1, -40, 0); },
    },
    coatwarm: {
      stage: () => wash("#cfe4f3") + ground(268, "#fff") + inCoat(142, 210, 1.36) + snowDots([[50, 160], [82, 196], [206, 168], [232, 206], [62, 236], [250, 154]]) + ask(300, 206, 2.6),
      guess: { keep: () => inCoat(0, 0, 1.14) + heatOf(0, 34, 0.7).replace(/#e8694a/g, "#fff3b8") + arrow(-50, 16, -36, 30, 4) + arrow(50, 16, 36, 30, 4), fire: () => pic("coat", 0, 0, 104) + flame(0, 20, 1.3), sun: () => pic("coat", 0, 0, 104) + sunBall(0, 18, 17) },
      reveal: () => wash("#cfe4f3") + ground(134, "#fff") + inCoat(112, 64, 1.62, "happy") + move("ex-wave", heatOf(102, 118, 0.62).replace(/#e8694a/g, "#ffe27a") + heatOf(124, 118, 0.62).replace(/#e8694a/g, "#ffe27a"), 0) + move("ex-show", `<path d="M58 34 C30 60 32 104 56 128 M166 34 C194 60 192 104 168 128" stroke="${GOLD}" stroke-width="6" fill="none" stroke-dasharray="11 9" stroke-linecap="round"/>`, 0.6) + move("ex-pop", pic("snowflake", 296, 46, 62) + pic("snowflake", 322, 108, 48), 0.4) + move("ex-show", arrow(264, 78, 214, 78, 7) + `<path d="M202 58 V98" stroke="#d94a3d" stroke-width="7" stroke-linecap="round"/>`, 1.2),
    },
    toiletgo: {
      stage: () => wash("#e9f3fb") + `<rect x="-400" y="244" width="1200" height="200" fill="#c49a6e"/><path d="M-400 244 H800" ${pen(2.6)}/>` + pipeOf("M110 232 V268 H246") + pic("toilet", 110, 188, 104) + arrow(164, 268, 230, 268, 6) + ask(300, 212, 2.6),
      guess: { plant: () => waterWorks(0, 2, 1), tap: () => pic("faucet", 0, 0, 100), sky: () => wash("#dff1fb") + puffy(0, 0, 1) },
      reveal: () => day(80, "#d6ecc6") + `<rect x="-400" y="98" width="1200" height="200" fill="#c49a6e"/>` + pipeOf("M58 74 V122 H156 V96") + pic("toilet", 58, 46, 74) + move("ex-show", arrow(76, 122, 140, 122, 5), 0.3) + waterWorks(168, 56, 0.94) + move("ex-show", pipeOf("M212 84 H254", "#8fc9ee") + arrow(214, 84, 246, 84, 4), 0.9) + move("ex-show", `<path d="M250 78 C290 70 310 96 420 92 V200 H250Z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="3"/>` + pic("fish", 314, 122, 48), 1.3),
    },
    glasssand: {
      stage: () => wash("#efe9fb") + glassCup(104, 214, 1.5) + pic("glass-pane", 196, 212, 112) + ask(302, 206, 2.6),
      guess: { sand: () => sandHeap(0, 10, 1.7), ice: () => pic("ice-cubes", 0, 0, 100), paper: () => paperOf(6, 6, 74, 92) + paperOf(-4, -4, 74, 92) },
      reveal: () => wash("#efe9fb") + sandHeap(72, 82, 1.5).replace(/#edcf92/g, "#f8edd2") + arrow(122, 76, 144, 76, 6) + move("ex-pop", at(190, 66, 1, `<path d="M-30 4 C-26 -16 -8 -8 0 -16 C10 -24 28 -10 30 6 C22 20 -20 22 -30 4Z" fill="#ffb648" ${pen(2.8)}/>`) + flameOf(190, 118, 1.2), 0.5) + arrow(236, 76, 258, 76, 6) + move("ex-pop", glassCup(306, 78, 1.4) + shine(338, 30, 1), 1.2),
    },
    claybowl: {
      stage: () => room(256) + bowlWith(142, 222, 1.36, "#fff", CHINA) + pic("chopsticks", 226, 210, 74) + ask(302, 206, 2.6),
      guess: { clay: () => mudLump(0, 2, 1.08), wood: () => pic("wood-logs", 0, 0, 102), salt: () => pic("salt", 0, 0, 100) },
      reveal: () => room(128) + mudLump(62, 92, 0.84) + arrow(104, 84, 122, 84, 5) + move("ex-pop", potterBowl(156, 92, 0.86, "#b98a68"), 0.4) + arrow(190, 84, 206, 84, 5) + move("ex-pop", kilnOf(250, 80, 0.86), 0.9) + move("ex-pop", bowlWith(324, 92, 0.7, "#fff", CHINA), 1.5),
    },
    rubbertree: {
      stage: () => wash("#e9f5ee") + bandsOf([[104, 196, 40, RED, -14], [160, 226, 42, "#5b9fe0", 10], [120, 246, 36, YELLOW, 4], [186, 186, 34, "#4fb58a", -30]]) + ask(296, 206, 2.6),
      guess: { sap: () => milkTree(-4, 2, 0.94), cow: () => pic("milk", 0, 0, 100), sea: () => pic("sea", 0, 0, 100) },
      reveal: () => day(140, "#9fd48d") + milkTree(86, 78, 1.1) + move("ex-slide", drops([[106, 92]]).replace(/#8fc9ee/, "#fff"), 0.4, 0, -12) + arrow(150, 78, 182, 78, 7) + move("ex-pop", bandsOf([[236, 56, 28, RED, -14], [288, 78, 30, "#5b9fe0", 10], [238, 104, 26, YELLOW, 4], [320, 42, 22, "#4fb58a", -30]]), 0.9),
    },
    // --- 台灣走走
    nightmarket: {
      stage: () => wash("#f1e6f6") + ground(272, "#d9c9e0") + stallOf(142, 222, 1.24, true) + pic("wall-clock", 246, 200, 96) + ask(320, 206, 2.4),
      guess: { night: () => night() + twinkle([[-64, -46], [-20, -54], [20, -40], [66, -12], [-70, -10]]) + crescent(48, -34, 0.42) + ground(40, "#4b4668") + stallOf(-8, 16, 0.86, true), morning: () => wash("#fde7c3") + sunBall(48, -32, 17) + ground(40, "#e6d3b3") + stallOf(-8, 16, 0.86, false) },
      reveal: () => night() + twinkle([[40, 20], [120, 12], [200, 26], [300, 14], [250, 40]]) + ground(124, "#4b4668") + crescent(326, 34, 0.5) + move("ex-pop", stallOf(76, 92, 0.92, true), 0.2) + move("ex-pop", stallOf(186, 92, 0.92, true), 0.7) + move("ex-pop", child("mei", 268, 88, 0.96, { mood: "happy" }) + child("me", 316, 88, 0.96, { mood: "happy" }) + pic("balloons", 292, 34, 44), 1.2),
    },
    mrtfood: {
      stage: () => carInside(258) + trainWin(84, 172, 110) + trainWin(210, 172, 110) + child("me", 146, 218, 1.2, { mood: "hurt" }) + says(204, 186, 62, 42, pic("bento", 0, 0, 38), -1, true) + ask(308, 210, 2.4),
      guess: { after: () => day(40) + `<rect x="-52" y="-56" width="54" height="24" rx="4" fill="#4fb58a" ${pen(2.4)}/>` + arrow(-40, -44, -12, -44, 5) + `<path d="M-46 -32 V44" ${pen(4)}/>` + child("me", 8, 14, 0.94, { mood: "happy", r: [18, 6] }) + pic("bento", 36, 28, 34), eat: () => carInside(38) + trainWin(0, -42, 92) + child("me", -10, 12, 0.92, { mood: "happy", r: [18, 10] }) + pic("bento", 26, 28, 40), drink: () => carInside(38) + trainWin(0, -42, 92) + child("me", -10, 12, 0.92, { mood: "happy", r: [18, 6] }) + pic("juice", 28, 16, 46) },
      reveal: () => day(128) + pic("mrt-train", 92, 66, 134) + move("ex-pop", badge(178, 32, 24, "#fff", pic("bento", 0, 0, 30)) + no(178, 32, 24) + badge(178, 94, 24, "#fff", pic("juice", 0, 0, 32)) + no(178, 94, 24), 0.4) + arrow(214, 76, 242, 76, 7) + move("ex-slide", child("me", 284, 82, 1.1, { mood: "happy", r: [22, 8] }) + pic("bento", 326, 92, 44), 1, -50, 0),
    },
    yushan: {
      stage: () => day(276) + highPeak(144, 222, 1.12) + puffy(76, 186, 0.44) + puffy(204, 178, 0.4) + `<rect x="106" y="146" width="74" height="28" rx="14" fill="#fff" stroke="${GOLD}" stroke-width="3" stroke-dasharray="7 6"/>` + ask(300, 206, 2.6),
      guess: { snow: () => wash("#cfe4f3") + highPeak(0, 12, 0.62, true) + snowDots([[-34, -44], [-8, -50], [26, -46], [42, -20], [-46, -14]]), whale: () => pic("whale", 0, 0, 104), beach: () => pic("beach", 0, 0, 104) },
      reveal: () => wash("#cfe4f3") + ground(136, "#e6f0e0") + highPeak(150, 84, 1.24) + move("ex-show", highPeak(150, 84, 1.24, true), 0.6) + move("ex-slide", snowDots([[60, 22], [104, 14], [186, 16], [232, 28], [36, 58], [262, 62]]), 0.1, 0, -30) + move("ex-pop", taiwanOf(322, 74, 1.6) + starOf(328, 78, 0.34), 1.2),
    },
    puppet: {
      stage: () => wash("#fdf0cf") + pic("glove-puppet-show", 142, 214, 146) + ask(280, 206, 2.6),
      guess: { hand: () => puppetOf(0, -10, 0.98, true), foot: () => puppetOf(12, -20, 0.74, false, 16) + at(-24, 34, 1, `<path d="M-26 10 L4 -4 C14 -8 26 -4 26 4 C26 14 12 16 2 16 L-22 26Z" fill="#5b9fe0" ${pen(2.8)}/>`, -20) + bang(8, 18, 0.9), wind: () => puppetOf(24, 4, 0.72, false, 18) + windOf(-26, -14, 0.62) },
      reveal: () => wash("#fdf0cf") + move("ex-sway", puppetOf(108, 64, 1.24, true), 0) + arrow(176, 72, 204, 72, 7) + move("ex-pop", at(284, 82, 1.1, `<path d="M-16 66 V20 C-34 14 -48 4 -52 -4 C-54 -12 -44 -16 -38 -10 L-14 2 V-50 C-14 -62 4 -62 4 -50 V-2 L30 -14 C38 -18 46 -10 40 -4 C32 6 22 14 18 20 V66Z" fill="${SKIN}" ${pen(3)}/>`) + at(278, 22, 0.8, `<circle r="18" fill="none" stroke="${RED}" stroke-width="5" stroke-dasharray="7 6"/>`) + `<circle cx="233" cy="74" r="13" fill="none" stroke="#7a5bc4" stroke-width="5" stroke-dasharray="6 5"/><circle cx="326" cy="70" r="13" fill="none" stroke="#7a5bc4" stroke-width="5" stroke-dasharray="6 5"/>`, 0.8),
    },
    tealeaf: {
      stage: () => day(272) + teaBush(98, 214, 1.16) + arrow(160, 214, 184, 214, 6) + pic("teapot", 232, 212, 92) + ask(320, 206, 2.2),
      guess: { leaf: () => pic("tea-leaves", 0, 0, 104), root: () => rootArt(0, -4, 1.5), trunk: () => at(0, 0, 1, `<path d="M-20 -60 C-16 -20 -18 20 -26 60 H26 C18 20 16 -20 20 -60Z" fill="#a9744a" ${pen(3)}/><path d="M-6 -40 q4 20 0 40 M8 -10 q-4 20 2 40" stroke="#7f5433" stroke-width="3" fill="none" stroke-linecap="round"/>`) },
      reveal: () => day(138) + teaBush(72, 80, 0.98) + move("ex-pop", pic("hand", 104, 44, 46), 0.3) + arrow(128, 78, 150, 78, 6) + move("ex-pop", at(186, 90, 1, `<ellipse rx="32" ry="12" fill="#e8c08e" ${pen(2.6)}/>${[[-16, -4, 20], [-4, -8, -30], [8, -3, 40], [18, -6, -10], [2, -14, 10]].map(([a, b, t]) => `<path d="M${a - 7} ${b} q7 -7 14 0" ${pen(4)} fill="none" transform="rotate(${t} ${a} ${b})"/>`).join("")}`) + sunBall(186, 36, 13), 0.8) + arrow(226, 78, 248, 78, 6) + move("ex-pop", pic("teacup", 302, 82, 92), 1.4) + move("ex-steam", steam(302, 38), 1.6),
    },
    mazu: {
      stage: () => wash("#fdeee4") + ground(268, "#e6d3b3") + pic("temple", 128, 206, 138) + arrow(200, 236, 246, 236, 7) + ask(300, 200, 2.6),
      guess: { sedan: () => pic("sedan-chair", 0, 0, 106), plane: () => pic("plane", 0, 0, 104), tub: () => pic("bathtub", 0, 0, 104) },
      reveal: () => wash("#fdeee4") + ground(126, "#e6d3b3") + move("ex-slide", pic("sedan-chair", 98, 72, 132), 0.2, 90, 0) + move("ex-slide", child("granny" in WHO ? "granny" : "mei", 194, 84, 1, { mood: "happy" }) + child("me", 238, 84, 1, { mood: "happy" }) + child("an", 282, 84, 1, { mood: "happy" }), 0.5, 70, 0) + move("ex-pop", pic("steamed-bun", 330, 96, 44), 1.4),
    },
    stonelions: {
      stage: () => wash("#fdeee4") + ground(266, "#e6d3b3") + pic("temple", 187, 200, 134) + [66, 308].map((x) => question(x - 34, 182, 68, 84).replace(/<path[^>]*>|<circle[^>]*>/g, "") + ask(x, 222, 1.7)).join(""),
      guess: { lion: () => stoneLion(0, 0, 0.96), rabbit: () => stoneRabbit(0, 4, 0.96), fish: () => stoneFish(0, -4, 0.96) },
      reveal: () => wash("#fdeee4") + ground(128, "#e6d3b3") + pic("temple", 187, 66, 116) + move("ex-pop", stoneLion(74, 72, 1.04, `<circle cx="24" cy="32" r="11" fill="#e3c26a" ${pen(2.4)}/><path d="M15 27 q9 6 18 0 M24 21 V43" ${pen(1.6)} fill="none"/>`), 0.3) + move("ex-pop", stoneLion(300, 72, 1.04, at(-27, 31, 0.42, `<path d="M-20 22 C-24 0 -12 -8 0 -8 C12 -8 24 0 20 22Z" fill="${STONE}" ${pen(5)}/><circle cy="-16" r="19" fill="#aeb5c0" ${pen(5)}/><circle cy="-16" r="13" fill="${STONE}"/><circle cx="-5" cy="-19" r="3" fill="#4a3a32"/><circle cx="5" cy="-19" r="3" fill="#4a3a32"/>`)), 0.9),
    },
    sunmoon: {
      stage: () => day(130, "#a9d79a") + lakeOf(142, 216, 1.02) + sunBall(82, 214, 24) + ask(300, 206, 2.6) + `<circle cx="214" cy="196" r="26" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="8 7"/>`,
      guess: { moon: () => crescent(-4, 0, 1.06), star: () => starOf(0, 0, 1.7), heart: () => pic("heart", 0, 0, 96) },
      reveal: () => wash("#a9d79a") + lakeOf(187, 78, 1.26) + move("ex-pop", sunBall(112, 78, 30) + face(112, 78, 1.1), 0.3) + move("ex-pop", `<path d="M237 20 C293 -2 328 53 318 96 C310 130 270 141 247 128 C280 121 285 73 252 66 C243 62 233 62 226 68 C222 52 226 34 237 20Z" fill="#ffe27a" ${pen(2.8)}/>`, 1),
    },
    queenhead: {
      stage: () => wash("#dff1fb") + seaAt(248) + ground(270, "#e3c792") + queenRock(140, 206, 1) + ask(290, 200, 2.6),
      guess: { sea: () => windOf(0, -30, 0.86) + at(0, 24, 1, wavesOf(0, -8, 84)), man: () => child("bro", -20, 10, 1, { mood: "smile", r: [22, 0] }) + pic("chisel", 22, -10, 38) + pic("hammer", 34, 28, 40), bird: () => pic("bird", 0, 0, 98) },
      reveal: () => wash("#dff1fb") + seaAt(108) + ground(134, "#e3c792") + at(76, 84, 1, `<path d="M-34 52 C-38 0 -36 -34 0 -38 C36 -34 38 0 34 52Z" fill="#d9a866" ${pen(3)}/><path d="M-26 -8 Q0 -14 26 -8 M-30 18 Q0 12 30 18" stroke="#b9823f" stroke-width="3" fill="none"/>`) + move("ex-gust", windOf(150, 38, 0.7), 0) + move("ex-wave", at(150, 84, 0.8, wavesOf(0, 0, 70).replace(/#5aa9dc/g, "#fff")), 0.2) + arrow(186, 72, 212, 72, 7) + move("ex-pop", queenRock(262, 76, 0.96), 0.9) + move("ex-pop", badge(334, 40, 22, "#fff", pic("hand", 0, 0, 32)) + no(334, 40, 22), 1.5),
    },
    boba: {
      stage: () => wash("#f7ece0") + pic("bubble-tea", 142, 214, 146) + halo(142, 258, 26) + ask(280, 206, 2.6),
      guess: { root: () => cassava(-2, -20, 0.78, -12) + at(0, 34, 1.1, `<path d="M-34 14 Q-14 -18 0 -18 Q14 -18 34 14Z" fill="#fff" ${pen(2.6)}/>`), shell: () => pic("shell", 0, 0, 96) + `<circle cy="16" r="11" fill="#fff" ${pen(2.4)}/><circle cx="-3" cy="12" r="3" fill="#dbe7f2"/>`, grape: () => pic("grapes", 0, 0, 102) },
      reveal: () => wash("#f7ece0") + cassava(70, 74, 0.86, -14) + arrow(124, 74, 140, 74, 5) + move("ex-pop", at(172, 88, 0.86, `<path d="M-34 14 Q-14 -22 0 -22 Q14 -22 34 14Z" fill="#fff" ${pen(2.6)}/>`), 0.5) + arrow(206, 74, 222, 74, 5) + move("ex-pop", pearlsAt([[244, 86], [262, 88], [253, 70], [235, 70], [270, 72]], 9), 1) + move("ex-pop", pic("bubble-tea", 322, 76, 100), 1.6),
    },
    taoboat: {
      stage: () => wash("#dff1fb") + sunBall(316, 164, 15) + lanyuBoat(142, 218, 1.1, child("bro", -20, -20, 0.72, { mood: "happy", r: [22, 8] }) + child("me", 20, -20, 0.72, { mood: "happy", l: [-22, 8] })) + waterLine(244) + ask(290, 214, 2.4),
      guess: { fish: () => pic("flying-fish", 0, 0, 106), sell: () => pic("ice-cream", 0, 0, 104), race: () => pic("plane", 0, 0, 104) },
      reveal: () => wash("#dff1fb") + lanyuBoat(118, 82, 1.06, child("bro", 14, -20, 0.74, { mood: "happy", r: [24, 0] })) + waterLine(108) + move("ex-slide", pic("flying-fish", 262, 48, 74), 0.4, 30, 50) + move("ex-slide", pic("flying-fish", 324, 74, 62), 0.8, 30, 50) + move("ex-show", `<path d="M160 40 L196 26" ${pen(5)}/><path d="M196 26 C204 2 238 10 232 34 C226 50 200 46 196 26Z" fill="#fff" fill-opacity=".6" ${pen(2.6)}/><path d="M204 14 L228 42 M224 12 L204 42" stroke="${LINE}" stroke-width="1.600"/>`, 1.2),
    },
    leicha: {
      stage: () => room(256) + grindBowl(142, 226, 1.3, "whole") + pestle(196, 214, 1.1, 34) + ask(296, 206, 2.6),
      guess: { grind: () => pestle(8, 2, 0.92, 20) + grindBowl(0, 18, 0.92, "fine"), freeze: () => pic("fridge", 0, 0, 106), paint: () => pic("palette", 0, 0, 100) },
      reveal: () => room(130) + grindBowl(76, 96, 0.96, "fine") + move("ex-sway", pestle(80, 84, 1, 16), 0) + arrow(134, 78, 156, 78, 6) + move("ex-pop", grindBowl(212, 100, 0.92, "fine") + at(236, 34, 1, `<g transform="scale(-1 1)">${pic("kettle", 0, 0, 62)}</g>`) + `<path d="M210 46 V84" stroke="#8fc9ee" stroke-width="6" stroke-linecap="round"/>`, 0.6) + arrow(262, 78, 280, 78, 5) + move("ex-pop", at(322, 96, 0.66, grindBowl(0, 0, 1, "soup")), 1.3) + move("ex-steam", steam(322, 68), 1.5),
    },
    tungflower: {
      stage: () => forestRoad(206) + [[158, 232], [180, 246], [206, 236], [150, 262], [186, 270], [218, 262], [196, 220], [168, 218], [232, 278], [140, 282]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${8 + (i % 3)}" ry="5" fill="#fff" ${pen(1.6)}/>`).join("") + shadeTree(76, 230) + at(278, 236, 1, shadeTree(0, 0)) + ask(322, 196, 2.2),
      guess: { flower: () => tungOf(0, 4, 1.1), snow: () => pic("snowflake", 0, 0, 100), salt: () => pic("salt", 0, 0, 100) },
      reveal: () => forestRoad(76) + at(64, 96, 1.5, shadeTree(0, 0)) + at(310, 96, 1.5, shadeTree(0, 0)) + tungOf(50, 30, 0.24) + tungOf(76, 40, 0.24, 30) + tungOf(298, 32, 0.24) + tungOf(322, 44, 0.24, 20) + move("ex-slide", tungOf(140, 50, 0.4, 12) + tungOf(226, 40, 0.42, 40) + tungOf(184, 30, 0.38, 60), 0.3, 0, -50) + move("ex-show", [[166, 100, 0.34, 10], [200, 106, 0.36, 50], [150, 126, 0.4, 30], [188, 132, 0.4, 0], [228, 126, 0.38, 66]].map((a) => tungOf(...a)).join(""), 1),
    },
    easycard: {
      stage: () => wash("#eef2f6") + ground(262, "#c9d3dd") + passGate(136, 218, 1.16) + rideCard(80, 164, 0.62) + ask(280, 206, 2.6),
      guess: { chip: () => rideCard(0, 0, 1.06, chipIn), coin: () => rideCard(0, 0, 1.06, coin(-18, -8, 0.5) + coin(16, -10, 0.5) + coin(0, 4, 0.5)), photo: () => rideCard(0, 0, 1.06, `<rect x="-17" y="-24" width="34" height="34" rx="3" fill="#fff" ${pen(2)}/>` + at(0, -4, 0.7, headOf("me", "smile"))) },
      reveal: () => wash("#eef2f6") + ground(134, "#c9d3dd") + rideCard(82, 60, 1.16, chipIn, -8) + move("ex-wave", wavesOut(142, 62, 1.3, 1), 0) + passGate(280, 78, 1.1) + move("ex-show", `<rect x="246" y="78" width="68" height="36" fill="#eef2f6"/>` + passGate(280, 78, 1.1, true), 0.9) + move("ex-pop", child("me", 280, 66, 0.98, { mood: "happy" }) + tick(332, 28, 1.6), 1.3),
    },
    alishan: {
      stage: () => day(276) + greenHill(212, 220, 1.1) + pic("train", 92, 226, 104) + ask(312, 178, 2.2),
      guess: { loop: () => greenHill(0, 2, 0.8, LOOPS), straight: () => greenHill(0, 2, 0.8, "M-52 48 L-2 -40"), lift: () => pic("elevator", 0, 0, 100) },
      reveal: () => day(140) + at(140, 82, 1, greenHill(0, 0, 1.24, LOOPS).replace("scale(1.24)", "scale(1.9 1.24)")) + move("ex-walk", at(150, 38, 1, pic("train", 0, 0, 40)), 0.2, -78, 84) + move("ex-show", arrow(306, 126, 306, 32, 8), 1.2),
    },
    shihu: {
      stage: () => wash("#8fc9ee") + ground(278, "#f3d596") + heartWall(140, 212, 1.04) + ask(290, 200, 2.6),
      guess: { fish: () => pic("fish", 0, 0, 104), car: () => pic("car", 0, 0, 104), flower: () => pic("daisy", 0, 0, 98) },
      reveal: () => wash("#5fb0e0") + `<rect x="187" y="-300" width="700" height="900" fill="#bfe3f5"/>` + heartWall(100, 70, 0.9, true) + move("ex-slide", pic("fish", 92, 74, 40) + pic("fish", 122, 56, 32), 0.3, -60, 30) + `<path d="M187 -20 V200" stroke="#fff" stroke-width="7"/>` + heartWall(274, 70, 0.9, false) + move("ex-pop", pic("fish", 266, 74, 40) + pic("fish", 280, 46, 28), 1) + move("ex-show", arrow(28, 40, 28, 16, 5) + arrow(344, 16, 344, 40, 5), 1.3),
    },
    oyster: {
      stage: () => wash("#dff1fb") + waterLine(224) + rackOf(142, 214, 1.2) + ask(300, 196, 2.6),
      guess: { oyster: () => pic("oyster", 0, 0, 104), chicken: () => pic("chicken", 0, 0, 104), bee: () => pic("bee", 0, 0, 102) },
      reveal: () => wash("#dff1fb") + rackOf(120, 62, 1.1) + `<rect x="-400" y="70" width="1200" height="300" fill="#8fc9ee" opacity=".72"/><path d="M-400 70 ${"q10 -8 20 0 t20 0 ".repeat(30)}" stroke="#5aa9dc" stroke-width="3" fill="none"/>` + move("ex-show", oysterLine(98, 58, 74, 4) + oysterLine(142, 58, 74, 4) + oysterLine(54, 58, 60, 3) + oysterLine(186, 58, 60, 3), 0.4) + move("ex-pop", pic("oyster", 290, 84, 116), 1.1),
    },
  };
  return ART;
});
