(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreArtParts = Object.assign(root.BOBO.exploreArtParts || {}, { ride: factory });
})(typeof globalThis !== "undefined" ? globalThis : this, function (kit) {
  // The pictures for js/explore-parts/ride.js. kit: everything js/explore-art.js draws with.
  const {
    LINE, GOLD, RED, YELLOW, round, pen, at, pic, move, arrow, no, same, question, ground, drops, twice,
    ice, paint, SKIN, night, twinkle, sandHeap, cloudOf, gusts, headOf, child, says, heart, ask, bang, loud,
    dash, runner, wash, seaAt, breeze, airOf, wavesOf, zzz, puffy, sunBall, strongKid, zap, foamTub, bubblesAt, lane, rail,
    flame, waterLine, room, tick, powerOf, hill, noteOf,
  } = kit;

  // ---------- 交通工具 ----------
  const STEEL = "#c9d3dd";
  const DARK = "#5b6472";
  const sky = (floor, fill) => wash("#dff1fb") + ground(floor, fill);
  const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${DARK}" ${pen(2.6)}/><circle cx="${x}" cy="${y}" r="${round(r * 0.42)}" fill="${STEEL}" ${pen(1.6)}/>`;
  // A helicopter without what carries it: that is what is asked.
  const chopper = (x, y, s) => at(x, y, s, `<path d="M22 -4 L58 -10 L62 -22 L70 -20 L68 2 L24 12Z" fill="${YELLOW}" ${pen(2.6)}/><path d="M-34 2 C-34 -20 -12 -22 4 -22 C24 -22 30 -6 28 6 C26 20 -34 22 -34 2Z" fill="${YELLOW}" ${pen(2.8)}/><path d="M-29 -2 C-28 -15 -14 -17 -4 -17 V0 H-29Z" fill="#cdeafa" ${pen(2.2)}/><path d="M-22 19 V27 M12 19 V27 M-34 27 H24" ${pen(3)} fill="none"/>`);
  const blades = (x, y, s) => at(x, y, s, `<path d="M0 0 V-13" ${pen(4)}/><ellipse cx="0" cy="-14" rx="56" ry="6" fill="#dbe6ef" opacity=".7"/><path d="M-56 -14 Q-28 -20 0 -14 Q28 -8 56 -14" stroke="${DARK}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cy="-14" r="4" fill="${RED}" ${pen(1.8)}/>`);
  const flapWing = (x, y, d, s) => at(x, y, s, `<path d="M0 0 C${d * 10} -26 ${d * 34} -30 ${d * 44} -20 C${d * 38} -16 ${d * 40} -10 ${d * 36} -8 C${d * 32} -4 ${d * 30} 0 ${d * 26} 0 C${d * 18} 6 ${d * 8} 6 0 0Z" fill="#fff" ${pen(2.4)}/>`);
  const loonies = (x, y, s) => at(x, y, s, [["#ee6055", -20, -36], ["#5b9fe0", 0, -44], ["#7cc06a", 20, -36], ["#f7a1bd", -9, -26], ["#f6c453", 11, -26]].map(([c, a, b]) => `<path d="M${a} ${b + 12} L0 14" stroke="${LINE}" stroke-width="1.6"/><ellipse cx="${a}" cy="${b}" rx="10" ry="12" fill="${c}" ${pen(2)}/>`).join(""));
  // A big plane from the side, its nose to the right; wheels: down or folded in.
  const liner = (x, y, s, wheels, turn) => at(x, y, s, `${wheels ? [[-10, 18], [2, 18], [44, 16]].map(([a, b]) => `<path d="M${a} ${b - 6} V${b + 8}" ${pen(3)}/>${wheel(a, b + 11, 5)}`).join("") : ""}<path d="M-70 -6 L-84 -36 H-70 L-50 -8Z" fill="${RED}" ${pen(2.6)}/><path d="M-72 -4 C-50 -16 40 -16 62 -8 C76 -2 74 8 60 12 C40 18 -40 18 -60 8Z" fill="#fff" ${pen(2.8)}/><path d="M52 -10 L68 -4 H54Z" fill="#8fc9ee" ${pen(1.8)}/>${[-36, -22, -8, 6, 20, 34].map((a) => `<rect x="${a}" y="-8" width="6" height="7" rx="2.500" fill="#8fc9ee" ${pen(1.4)}/>`).join("")}<path d="M-14 6 H16 L-22 26 H-36Z" fill="#8fc3ea" ${pen(2.6)}/>`, turn);
  // The same plane from behind, for the way its wings lie.
  const linerBack = (x, y, s, turn) => at(x, y, s, `<path d="M-72 -2 L-8 -6 H8 L72 -2 L72 4 L8 10 H-8 L-72 4Z" fill="#8fc3ea" ${pen(2.6)}/><ellipse cx="-36" cy="9" rx="7" ry="8" fill="${STEEL}" ${pen(2.2)}/><ellipse cx="36" cy="9" rx="7" ry="8" fill="${STEEL}" ${pen(2.2)}/><path d="M-26 -14 H26 V-9 H-26Z" fill="${RED}" ${pen(2.2)}/><path d="M-3 -34 H3 V-10 H-3Z" fill="${RED}" ${pen(2.2)}/><circle cy="2" r="16" fill="#fff" ${pen(2.8)}/><circle cy="3" r="5" fill="${STEEL}" ${pen(1.8)}/>`, turn);
  const strip2 = (y) => `<rect x="-400" y="${y}" width="1200" height="400" fill="#8f99a8"/><path d="M-400 ${y + 24} H800" stroke="#fff" stroke-width="5" stroke-dasharray="24 16"/>`;
  // Going away from us to the skyline, as wide as the card.
  const runwayUp = (x, y, s) => at(x, y, s, `<rect x="-60" y="-50" width="120" height="100" rx="8" fill="#bfe0a9"/><path d="M-13 -44 H13 L40 48 H-40Z" fill="#8f99a8" ${pen(2.6)}/><path d="M0 -38 V-26 M0 -16 V0 M0 12 V34" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-30 42 L-27 32 M30 42 L27 32" stroke="#fff" stroke-width="4"/>`);
  // Handlebar of a bike: brake, bell or light picked out in colour.
  const handle = (x, y, s, part) => at(x, y, s, `<path d="M-46 0 H46" stroke="${LINE}" stroke-width="15" stroke-linecap="round"/><path d="M-46 0 H46" stroke="${STEEL}" stroke-width="9" stroke-linecap="round"/><path d="M-46 0 H-20 M20 0 H46" stroke="${DARK}" stroke-width="13" stroke-linecap="round"/><path d="M0 0 V34" stroke="${LINE}" stroke-width="15"/><path d="M0 2 V34" stroke="${STEEL}" stroke-width="9"/>`
    + ({ brake: `<path d="M12 7 C22 24 36 22 48 24" stroke="${LINE}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M12 7 C22 24 36 22 48 24" stroke="${RED}" stroke-width="5.500" fill="none" stroke-linecap="round"/><path d="M-12 7 C-22 24 -36 22 -48 24" stroke="${LINE}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-12 7 C-22 24 -36 22 -48 24" stroke="${RED}" stroke-width="5.500" fill="none" stroke-linecap="round"/>`,
      bell: `<path d="M-2 -6 a17 15 0 0 1 34 0Z" fill="${GOLD}" ${pen(2.6)}/><circle cx="15" cy="-23" r="4" fill="${GOLD}" ${pen(2)}/>${loud(38, -18, 1, 0.8)}${loud(-8, -18, -1, 0.8)}`,
      light: `<path d="M-13 -22 H13 L9 -3 H-9Z" fill="${DARK}" ${pen(2.6)}/><ellipse cy="-22" rx="14" ry="6" fill="#fff3b8" ${pen(2.4)}/><path d="M-20 -34 L-26 -44 M0 -34 V-46 M20 -34 L26 -44" stroke="${GOLD}" stroke-width="4.500" stroke-linecap="round"/>` }[part] || ""));
  const spokes = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${pen(3)}/><circle cx="${x}" cy="${y}" r="${r - 5}" fill="none" stroke="${STEEL}" stroke-width="4"/>${[0, 30, 60, 90, 120, 150].map((a) => `<path d="M${round(x - (r - 7) * Math.cos((a * Math.PI) / 180))} ${round(y - (r - 7) * Math.sin((a * Math.PI) / 180))} L${round(x + (r - 7) * Math.cos((a * Math.PI) / 180))} ${round(y + (r - 7) * Math.sin((a * Math.PI) / 180))}" stroke="#a9b3bf" stroke-width="1.800"/>`).join("")}<circle cx="${x}" cy="${y}" r="5" fill="${DARK}"/>`;
  const airBall = (x, y, s) => pic("hot-air-balloon", x, y, 100 * s);
  const heatUp = (x, y, s) => at(x, y, s, [-14, 0, 14].map((d) => `<path d="M${d} 12 q-6 -7 0 -13 t0 -13" stroke="#e8694a" stroke-width="4.500" fill="none" stroke-linecap="round"/>`).join(""));
  // The balloon cut open: warm air inside.
  const openBall = (x, y, s) => at(x, y, s, `<path d="M-9 38 L-30 6 C-48 -28 -24 -52 0 -52 C24 -52 48 -28 30 6 L9 38Z" fill="#fde3cf" ${pen(2.8)}/>${heatUp(0, -8, 1.1)}<path d="M-9 38 L-7 52 M9 38 L7 52" ${pen(2)}/>${flame(0, 44, 0.42)}<rect x="-10" y="52" width="20" height="14" rx="3" fill="#c98d5b" ${pen(2.4)}/>`);
  const rope = (x1, y1, x2, y2, w) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${LINE}" stroke-width="${w + 4}"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${STEEL}" stroke-width="${w}"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${DARK}" stroke-width="${w * 0.7}" stroke-dasharray="3 8"/>`;
  const gondola = (x, y, s) => at(x, y, s, `<path d="M0 -44 V-24 M-16 -24 H16" ${pen(4)} fill="none"/><rect x="-26" y="-24" width="52" height="46" rx="10" fill="${RED}" ${pen(2.8)}/><rect x="-19" y="-16" width="38" height="20" rx="5" fill="#d8effa" ${pen(2.2)}/>`);
  const riders = child("me", -8, -4, 0.34, { mood: "happy" }) + child("mei", 9, -4, 0.34, { mood: "happy" });
  const evCar = (x, y, s, plugged) => at(x, y, s, `<path d="M-52 16 V2 C-52 -6 -42 -8 -34 -9 L-20 -28 H16 L34 -9 C48 -7 54 -2 54 6 V16Z" fill="#7fc7b5" ${pen(3)}/><path d="M-17 -23 H-3 V-9 H-27Z M3 -23 H14 L26 -9 H3Z" fill="#d8effa" ${pen(2)}/>${zap(4, 5, 0.6)}${wheel(-30, 18, 11)}${wheel(32, 18, 11)}${plugged ? `<path d="M-52 4 C-72 4 -64 30 -84 30" ${pen(4)} fill="none"/>` : ""}`);
  const tiredFace = (x, y, s) => at(x, y, s, `<path d="M-10 -1 q3 3 6 0 M4 -1 q3 3 6 0" stroke="#4a3a32" stroke-width="2.400" fill="none" stroke-linecap="round"/><path d="M-4 9 q4 -5 8 0" stroke="#4a3a32" stroke-width="2.200" fill="none" stroke-linecap="round"/>`);
  const charger = (x, y, s) => at(x, y, s, `<rect x="-15" y="-34" width="30" height="66" rx="6" fill="#fff" ${pen(2.8)}/><rect x="-9" y="-27" width="18" height="16" rx="3" fill="#bfe9d5" ${pen(2)}/>${zap(0, 8, 0.8)}`);
  // The mixer truck; the drum and its stripes stand apart, so it can turn.
  const DRUM = `<path d="M-46 -8 L-34 -30 L10 -34 L26 -22 L26 4 L10 14 L-34 10 L-46 0Z" fill="#fff6e6" ${pen(3)}/><path d="M-30 -30 L-20 11 M-10 -32 L2 13 M12 -32 L20 9" stroke="#ee8a3c" stroke-width="8"/><path d="M-46 -8 L-34 -30 L10 -34 L26 -22 L26 4 L10 14 L-34 10 L-46 0Z" fill="none" ${pen(3)}/>`;
  const mixerTruck = (x, y, s, turning) => at(x, y, s, `<path d="M-52 16 H64 V26 H-52Z" fill="${DARK}" ${pen(2.6)}/><path d="M-44 0 L-56 14" ${pen(5)}/>${DRUM}<path d="M34 22 V-20 H52 C60 -20 66 -4 68 6 V22Z" fill="#5b9fe0" ${pen(2.8)}/><path d="M41 -13 H51 C56 -13 59 -4 60 2 H41Z" fill="#d8effa" ${pen(2)}/>${wheel(-34, 28, 11)}${wheel(-8, 28, 11)}${wheel(50, 28, 11)}${turning ? `<path d="M-38 -44 Q-8 -60 20 -44" stroke="${GOLD}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M12 -56 L22 -43 L6 -42" stroke="${GOLD}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ""}`);
  const drumOnly = (x, y, s) => at(x, y, s, `<g transform="translate(10,10)">${DRUM}</g>`);
  const hardLump = (x, y, s) => at(x, y, s, `<path d="M-30 18 L-24 -10 L-4 -20 L18 -14 L30 4 L26 18Z" fill="#b9bec8" ${pen(2.8)}/><path d="M-8 -18 L-2 -4 L-12 6 M14 -12 L10 4" ${pen(2)} fill="none"/>`);
  const softMud = (x, y, s) => at(x, y, s, `<path d="M-34 18 C-36 4 -18 6 -14 -6 C-8 -18 10 -16 12 -4 C16 6 36 4 34 18Z" fill="#c3c8d0" ${pen(2.8)}/><path d="M-12 8 q8 -8 18 0" stroke="#fff" stroke-width="3.400" fill="none" stroke-linecap="round"/>`);
  // A submarine seen through: how high the water stands in it, 0 to 1.
  const subIn = (x, y, s, level) => at(x, y, s, `<path d="M-8 -26 V-42 H12 V-26" fill="${YELLOW}" ${pen(2.8)}/><path d="M2 -42 V-54 H12" ${pen(3.4)} fill="none"/><path d="M-62 0 L-78 -16 V16Z" fill="${RED}" ${pen(2.6)}/><rect x="-62" y="-26" width="124" height="52" rx="26" fill="${YELLOW}" ${pen(3)}/><path d="M-44 6 H44 V12 C44 17 40 20 34 20 H-34 C-40 20 -44 17 -44 12Z" fill="#fff" ${pen(2.4)}/>${level ? `<path d="M-43 ${round(19 - 12 * level)} H43 V12 C43 16 40 19 34 19 H-34 C-40 19 -43 16 -43 12Z" fill="#5aa9dc"/>` : ""}${[-24, 0, 24].map((a) => `<circle cx="${a}" cy="-9" r="8" fill="#d8effa" ${pen(2.4)}/>`).join("")}`);
  // Under water from y down, with a light sea.
  const deepSea = (y) => seaAt(y) + `<rect x="-400" y="${y + 60}" width="1200" height="400" fill="#6db4e0"/>`;
  // Two diggers: on belts, on wheels.
  const digger = (x, y, s, on) => at(x, y, s, `<path d="M20 -22 L48 -50 L64 -22" stroke="${LINE}" stroke-width="13" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M20 -22 L48 -50 L64 -22" stroke="${YELLOW}" stroke-width="7.500" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M54 -22 H74 C74 -8 64 -4 56 -8Z" fill="${STEEL}" ${pen(2.6)}/><path d="M-36 4 V-22 H-8 V-42 H18 L26 -14 V4Z" fill="${YELLOW}" ${pen(3)}/><path d="M-2 -36 H14 L20 -16 H-2Z" fill="#d8effa" ${pen(2.2)}/>${on === "belt" ? `<rect x="-46" y="6" width="84" height="24" rx="12" fill="${DARK}" ${pen(3)}/>${[-32, -14, 4, 24].map((a) => `<circle cx="${a}" cy="18" r="6" fill="${STEEL}" ${pen(1.6)}/>`).join("")}` : wheel(-28, 16, 15) + wheel(20, 16, 15)}`);
  const mudFrom = (y) => `<rect x="-400" y="${y}" width="1200" height="400" fill="#a87a55"/><path d="M-400 ${y} ${"q12 -6 24 0 t24 0 ".repeat(26)}" stroke="#8b6246" stroke-width="3" fill="none"/>`;
  // A tyre close by, with its grooves; what is in them.
  const tyre = (x, y, s, inner) => at(x, y, s, `<path d="M-42 -46 H42 V46 H-42Z" fill="${DARK}" ${pen(3)}/><path d="M-22 -46 V46 M0 -46 V46 M22 -46 V46" stroke="#2f3640" stroke-width="7"/><path d="M-42 -30 L-26 -22 M-42 -6 L-26 2 M-42 18 L-26 26 M42 -30 L26 -22 M42 -6 L26 2 M42 18 L26 26" stroke="#2f3640" stroke-width="6"/>${inner || ""}`);
  const FLOWS = `<path d="M-22 -44 V44 M0 -44 V44 M22 -44 V44" stroke="#6bb3e0" stroke-width="6"/>${drops([[-22, 58], [0, 62], [22, 58]])}`;
  const bug = (x, y, s) => at(x, y, s, `<circle cx="-8" r="5" fill="#f39a6b" ${pen(1.6)}/><circle r="4" fill="#f39a6b" ${pen(1.6)}/><circle cx="8" r="5.500" fill="#f39a6b" ${pen(1.6)}/><path d="M-4 5 l-3 6 M1 5 v6 M6 5 l3 6 M11 -4 l5 -5" ${pen(1.8)}/>`);
  const sweet = (x, y, s, c) => at(x, y, s, `<path d="M-9 0 L-17 -6 V6Z M9 0 L17 -6 V6Z" fill="${c}" ${pen(1.8)}/><circle r="9" fill="${c}" ${pen(2)}/><path d="M-4 -4 q4 -3 8 1" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  // The back of a ship, half under water; what drives it.
  const screw = (x, y, s) => at(x, y, s, `${[0, 90, 180, 270].map((a) => `<path d="M0 0 C-14 -10 -14 -34 0 -38 C14 -34 10 -12 0 0Z" fill="${GOLD}" ${pen(2.6)} transform="rotate(${a})"/>`).join("")}<circle r="8" fill="#d9921a" ${pen(2.4)}/>`);
  const hullBack = (x, y, s, inner) => at(x, y, s, `<path d="M-92 -44 H90 L80 -8 H-78Z" fill="#fff" ${pen(3)}/><rect x="8" y="-74" width="56" height="30" rx="4" fill="#fff6e6" ${pen(2.8)}/><path d="M16 -64 H56" stroke="#8fc9ee" stroke-width="8"/><path d="M-78 -8 H80 L66 30 H-40 C-50 20 -66 14 -78 10Z" fill="${RED}" ${pen(3)}/>${inner || ""}`);
  const duckLegs = (x, y, s) => at(x, y, s, [-13, 13].map((d) => `<path d="M${d} -34 V6" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M${d} -34 V6" stroke="#f0a04b" stroke-width="4.500" stroke-linecap="round"/><path d="M${d} 4 L${d - 13} 20 H${d + 13}Z" fill="#f0a04b" ${pen(2.4)}/>`).join(""));
  const pedals = (x, y, s) => at(x, y, s, `${spokes(44, 0, 30)}<circle cx="-26" cy="0" r="16" fill="${YELLOW}" ${pen(2.8)}/><path d="M-26 -16 L44 -8 M-26 16 L44 8" stroke="${DARK}" stroke-width="4" stroke-dasharray="5 3"/><path d="M-26 0 L-40 26 M-50 27 H-30" ${pen(5)}/>`);
  const heapOfSoil = (x, y, s) => at(x, y, s, `<path d="M-32 0 C-26 -16 -14 -30 0 -32 C16 -30 26 -14 32 0Z" fill="#a87a55" ${pen(2.6)}/><path d="M-10 -14 h6 M6 -20 h5 M4 -8 h7" stroke="#8b6246" stroke-width="3" stroke-linecap="round"/>`);
  const sharpRocks = (x, y, s) => at(x, y, s, `<path d="M-34 6 L-22 -16 L-12 -4 L0 -26 L12 -6 L22 -14 L34 6Z" fill="#8d99a8" ${pen(2.6)}/>`);
  const headTiny = (i) => at(0, -9, 0.4, headOf(["me", "mei", "an"][i], "happy"));
  const waves3 = (x, y, s) => at(x, y, s, `<rect x="-44" y="-12" width="88" height="48" rx="12" fill="#8fc9ee" ${pen(2.6)}/>${wavesOf(0, 0, 84)}`);
  const puddles = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="30" ry="7" fill="#8b6246"/>`;
  const gustsLeft = (x, y) => `<path d="M${x} ${y} h-34 q-9 0 -8 8" stroke="#fff" stroke-width="4.500" fill="none" stroke-linecap="round"/>`;

  // ---------- 動物的家, 動物寶寶 ----------
  const under2 = (y) => `<rect x="-400" y="${y}" width="1200" height="600" fill="#c49a6e"/><path d="M-400 ${y} H800" stroke="#7cc06a" stroke-width="8"/>`;
  const den2 = (x, y, w, h) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#8b6246"/>`;
  const trunk2 = (x, y, w, h, hole) => `<path d="M${x - w} ${y + h} C${x - w * 0.7} ${y} ${x - w * 0.7} ${y} ${x - w * 0.8} ${y - h} H${x + w * 0.8} C${x + w * 0.7} ${y} ${x + w * 0.7} ${y} ${x + w} ${y + h}Z" fill="#c98d5b" ${pen(3)}/><path d="M${x - w * 0.45} ${y - h * 0.8} V${y - h * 0.5} M${x + w * 0.4} ${y + h * 0.4} V${y + h * 0.8} M${x - w * 0.4} ${y + h * 0.5} V${y + h * 0.75}" stroke="#a06a43" stroke-width="3" stroke-linecap="round"/>${hole ? `<ellipse cx="${x}" cy="${y}" rx="${w * 0.52}" ry="${w * 0.62}" fill="#6b4a34" ${pen(2.6)}/>` : ""}`;
  const peck = (x, y, s) => at(x, y, s, `<path d="M-30 -8 L22 -4 L-30 10Z" fill="#8d99a8" ${pen(2.8)}/><path d="M-32 1 H14" ${pen(1.8)}/><path d="M-30 -24 C-52 -22 -52 24 -30 24Z" fill="#ee6055" ${pen(2.6)}/><circle cx="-37" cy="-6" r="2.600" fill="#4a3a32"/>`);
  const tailOf = (x, y, s) => at(x, y, s, `<path d="M-6 -34 H6 L16 30 L6 22 L0 36 L-6 22 L-16 30Z" fill="#4a4a55" ${pen(2.6)}/><path d="M-9 -4 H9 M-11 10 H11" stroke="#fff" stroke-width="4"/>`);
  // Sticks and mud with a room inside, its door under the water.
  const lodgeOf = (x, y, s, cut) => at(x, y, s, `<path d="M-70 26 C-54 -14 -26 -42 0 -42 C26 -42 54 -14 70 26Z" fill="#a87a55" ${pen(3)}/>${[[-46, 10, 30], [-28, -14, 24], [-6, -30, -14], [18, -22, -34], [38, 0, -28], [52, 16, -30], [-56, 20, 20]].map(([a, b, t]) => `<path d="M${a - 15} ${b} H${a + 15}" stroke="${LINE}" stroke-width="7.500" stroke-linecap="round" transform="rotate(${t} ${a} ${b})"/><path d="M${a - 15} ${b} H${a + 15}" stroke="#d99a5e" stroke-width="4" stroke-linecap="round" transform="rotate(${t} ${a} ${b})"/>`).join("")}${cut ? `<path d="M-32 14 C-26 -16 26 -16 32 14Z" fill="#6b4a34" ${pen(2.4)}/>` : ""}`);
  const mudOf = (x, y, s) => at(x, y, s, `<path d="M-34 12 C-36 -2 -18 -4 -12 -14 C-4 -24 16 -20 18 -8 C24 0 36 2 34 12 C20 22 -20 22 -34 12Z" fill="#a87a55" ${pen(2.8)}/><path d="M-14 -2 q8 -7 16 -2 M-4 9 q10 -5 18 0" stroke="#8b6246" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="6" cy="-10" rx="4" ry="2.400" fill="#d9b48c"/>`);
  const mudCup = (x, y, s, empty) => at(x, y, s, `${empty ? "" : [-16, 0, 16].map((a) => `<circle cx="${a}" cy="-15" r="10" fill="#33415f" ${pen(2)}/><path d="M${a - 5} -13 H${a + 5} L${a} -6Z" fill="${YELLOW}" ${pen(1.4)}/><circle cx="${a - 4}" cy="-18" r="1.600" fill="#fff"/><circle cx="${a + 4}" cy="-18" r="1.600" fill="#fff"/>`).join("")}<path d="M-34 -10 H34 C32 14 16 26 0 26 C-16 26 -32 14 -34 -10Z" fill="#a87a55" ${pen(2.8)}/>${[[-22, -2], [-8, 0], [6, -2], [20, 0], [-14, 10], [0, 11], [14, 10], [0, 20]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.600" fill="#c49a6e" stroke="#8b6246" stroke-width="1.600"/>`).join("")}`);
  const roofEdge = (x, y, w) => `<path d="M${x - w} ${y} L${x - w * 0.7} ${y - 30} H400 V${y}Z" fill="#e8745a" ${pen(3)}/><rect x="${x - w * 0.5}" y="${y}" width="600" height="400" fill="#fff1dc"/><path d="M${x - w * 0.5} ${y} V500" ${pen(2.6)}/>`;
  const sleepBear = (x, y, s) => at(x, y, s, `<path d="M-50 22 C-54 -14 -22 -30 8 -26 C40 -22 52 0 50 22Z" fill="#b07b4f" ${pen(3)}/><circle cx="-34" cy="6" r="19" fill="#b07b4f" ${pen(3)}/><circle cx="-47" cy="-10" r="6" fill="#b07b4f" ${pen(2.4)}/><circle cx="-24" cy="-13" r="6" fill="#b07b4f" ${pen(2.4)}/><ellipse cx="-38" cy="12" rx="9" ry="6.500" fill="#f0d9b5"/><ellipse cx="-39" cy="9" rx="3" ry="2.200" fill="#4a3a32"/><path d="M-45 2 q3 3 6 0 M-31 2 q3 3 6 0" stroke="#4a3a32" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  const EGG = (x, y, s, fill, spots) => at(x, y, s, `<path d="M0 -15 C9 -15 13 0 12 6 C10 15 -10 15 -12 6 C-13 0 -9 -15 0 -15Z" fill="${fill}" ${pen(2.2)}/>${spots ? `<circle cx="-4" cy="-3" r="2" fill="#8b6246"/><circle cx="4" cy="3" r="2" fill="#8b6246"/><circle cx="3" cy="-7" r="1.600" fill="#8b6246"/>` : ""}`);
  const cupNest = (x, y, s, inner) => at(x, y, s, `<ellipse cy="-4" rx="42" ry="10" fill="#8b6246" ${pen(2.4)}/>${inner || ""}<path d="M-46 -6 C-44 24 -22 32 0 32 C22 32 44 24 46 -6 C30 6 -30 6 -46 -6Z" fill="#c98d5b" ${pen(2.8)}/><path d="M-34 8 l18 8 M34 8 l-18 8 M-12 22 l22 -6 M-24 20 l10 6" stroke="#8b6246" stroke-width="2.800" stroke-linecap="round"/>`);
  // A hat with an egg in it.
  const eggHat = (x, y, s) => at(x, y, s, EGG(0, -16, 1.1, "#cfe3f7", true) + `<path d="M-30 -10 H30 L24 26 H-24Z" fill="#5b6472" ${pen(2.8)}/><path d="M-28 0 H28 L27 8 H-27Z" fill="${RED}"/><ellipse cy="28" rx="42" ry="7" fill="#5b6472" ${pen(2.8)}/>`);
  const cuckooBaby = (x, y, s) => at(x, y, s, `<ellipse cy="10" rx="24" ry="22" fill="#a9b3bf" ${pen(2.6)}/><circle cy="-16" r="17" fill="#a9b3bf" ${pen(2.6)}/><path d="M-9 -16 L0 -8 L9 -16 L0 -26Z" fill="#f6a03c" ${pen(2)}/><path d="M-5 -16 H5" ${pen(1.6)}/><circle cx="-9" cy="-22" r="2.200" fill="#4a3a32"/><circle cx="9" cy="-22" r="2.200" fill="#4a3a32"/>`);
  const antHill = (x, y, s) => at(x, y, s, `<path d="M-40 66 C-34 40 -30 30 -26 4 C-24 -12 -18 -20 -16 -40 C-14 -56 -4 -62 0 -66 C6 -60 10 -52 12 -36 C16 -22 24 -14 26 6 C30 32 36 44 42 66Z" fill="#d08a56" ${pen(3)}/><path d="M-10 -38 V-10 M8 -20 V12 M-16 18 V46 M14 30 V54" stroke="#a8683c" stroke-width="3.400" stroke-linecap="round"/>`);
  const termite = (x, y, s) => at(x, y, s, `<path d="M-6 6 l-6 9 M2 7 v10 M9 6 l6 9" ${pen(2.2)}/><ellipse cx="14" cy="0" rx="16" ry="10" fill="#f7e6c4" ${pen(2.4)}/><path d="M8 -9 V9 M16 -10 V10" stroke="#d9b48c" stroke-width="2"/><ellipse cx="-5" rx="8" ry="7" fill="#f7e6c4" ${pen(2.2)}/><circle cx="-18" r="9" fill="#f0b46a" ${pen(2.4)}/><path d="M-22 -8 q-4 -8 -11 -8 M-16 -9 q0 -8 -5 -12" ${pen(2)} fill="none"/><circle cx="-21" cy="-1" r="1.800" fill="#4a3a32"/>`);
  const duckling = (x, y, s) => pic("duck", x, y, 46 * s);
  // A koala from the side on a branch, and its small one.
  const koalaOf = (x, y, s, baby) => at(x, y, s, `<path d="M-6 -14 C22 -20 40 -2 36 26 C32 40 -6 40 -16 28Z" fill="#a9b3bf" ${pen(2.8)}/><path d="M-4 30 C-18 30 -28 34 -36 30 M18 36 C6 42 -10 42 -20 40" stroke="${LINE}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M-4 30 C-18 30 -28 34 -36 30 M18 36 C6 42 -10 42 -20 40" stroke="#a9b3bf" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="-34" cy="-38" r="10" fill="#c3cad3" ${pen(2.6)}/><circle cx="4" cy="-40" r="11" fill="#c3cad3" ${pen(2.6)}/><circle cx="-14" cy="-22" r="22" fill="#a9b3bf" ${pen(2.8)}/><ellipse cx="-20" cy="-16" rx="5" ry="8" fill="#4a3a32"/><circle cx="-27" cy="-24" r="2.400" fill="#4a3a32"/><circle cx="-9" cy="-25" r="2.400" fill="#4a3a32"/>${baby || ""}`);
  const koalaKid = (x, y, s) => at(x, y, s, `<ellipse cx="6" cy="20" rx="17" ry="14" fill="#c3cad3" ${pen(3.4)}/><circle cx="-15" cy="-13" r="8" fill="#dde3ea" ${pen(3)}/><circle cx="15" cy="-13" r="8" fill="#dde3ea" ${pen(3)}/><circle r="17" fill="#c3cad3" ${pen(3.4)}/><ellipse cy="4" rx="4" ry="6" fill="#4a3a32"/><circle cx="-8" cy="-2" r="2.400" fill="#4a3a32"/><circle cx="8" cy="-2" r="2.400" fill="#4a3a32"/>`);
  const hen = (x, y, w) => pic("chicken", x, y, w);
  const strawBed = (x, y, s, inner) => at(x, y, s, `${inner || ""}<path d="M-48 2 C-30 12 30 12 48 2 C46 24 26 28 0 28 C-26 28 -46 24 -48 2Z" fill="#f0c96b" ${pen(2.8)}/><path d="M-34 12 l14 9 M-12 14 l12 10 M12 13 l12 8 M34 10 l-10 12" stroke="#c98d2e" stroke-width="2.600" stroke-linecap="round"/>`);
  // Swans: a small fluffy one and a big one, in any colour.
  const swanBig = (x, y, s, fill) => at(x, y, s, `<path d="M20 14 C34 4 36 -14 31 -28 C28 -42 14 -44 10 -35" stroke="${LINE}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M-46 8 C-40 -18 -2 -22 14 2 C26 10 32 14 34 22 C24 38 -28 38 -46 8Z" fill="${fill}" ${pen(2.8)}/><path d="M20 14 C34 4 36 -14 31 -28 C28 -42 14 -44 10 -35" stroke="${fill}" stroke-width="11.500" fill="none" stroke-linecap="round"/><path d="M6 -40 L-8 -31 L8 -28Z" fill="#f0a04b" ${pen(2)}/><circle cx="16" cy="-37" r="2.200" fill="#4a3a32"/><path d="M-28 8 C-16 -4 0 0 6 10 C-4 20 -20 20 -28 8Z" fill="${fill}" stroke="${LINE}" stroke-width="1.800"/>`);
  const swanKid = (x, y, s) => at(x, y, s, `<ellipse cx="0" cy="14" rx="28" ry="18" fill="#b5aea6" ${pen(3)}/><path d="M-26 10 l-10 -8 l4 14Z" fill="#b5aea6" ${pen(2.4)}/><path d="M16 6 C22 -4 20 -12 18 -18" stroke="${LINE}" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M16 8 C22 -4 20 -12 18 -18" stroke="#b5aea6" stroke-width="10.500" stroke-linecap="round" fill="none"/><circle cx="18" cy="-20" r="12" fill="#b5aea6" ${pen(2.8)}/><path d="M28 -22 L41 -17 L28 -13Z" fill="#6b7280" ${pen(2)}/><circle cx="21" cy="-23" r="2.200" fill="#4a3a32"/><path d="M-12 12 q10 8 20 0" stroke="#948d85" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  const pinkCub = (x, y, s) => at(x, y, s, `<path d="M30 6 C40 4 44 10 40 14 C36 16 32 14 30 12" fill="#f9c3bd" ${pen(2.4)}/><ellipse cx="6" cy="6" rx="28" ry="15" fill="#f9c3bd" ${pen(2.8)}/><circle cx="-24" cy="2" r="15" fill="#f9c3bd" ${pen(2.8)}/><circle cx="-30" cy="-11" r="4" fill="#f9c3bd" ${pen(2)}/><circle cx="-16" cy="-11" r="4" fill="#f9c3bd" ${pen(2)}/><path d="M-33 1 h6 M-22 1 h6" stroke="#4a3a32" stroke-width="2.200" stroke-linecap="round"/><ellipse cx="-26" cy="7" rx="2.600" ry="1.800" fill="#d9776b"/><path d="M-4 18 v7 M18 18 v7" ${pen(4)}/><path d="M6 -7 l2 -5 M16 -5 l3 -5" stroke="#e8a49c" stroke-width="2"/>`);
  const JELLY = [[0, 0], [22, -6], [-22, -4], [11, -23], [-12, -22], [12, 16], [-12, 17], [34, 13], [-34, 14]];
  const spawn = (x, y, s) => at(x, y, s, JELLY.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="13" fill="#eaf6fd" stroke="#8fc9ee" stroke-width="2.400" opacity=".92"/><circle cx="${a}" cy="${b}" r="4.600" fill="#3f3a3a"/>`).join(""));
  // Penguin chicks: grey fluff, white face.
  const pengKid = (x, y, s, mood) => at(x, y, s, `<path d="M-9 34 h-8 M9 34 h8" stroke="#f0a04b" stroke-width="6" stroke-linecap="round"/><path d="M0 -34 C22 -34 26 -6 26 10 C26 30 14 36 0 36 C-14 36 -26 30 -26 10 C-26 -6 -22 -34 0 -34Z" fill="#a9b3bf" ${pen(2.8)}/><path d="M-22 4 C-32 8 -32 18 -27 22 M22 4 C32 8 32 18 27 22" ${pen(2.6)} fill="none"/><path d="M-15 -14 C-15 -27 15 -27 15 -14 C15 -4 8 0 0 0 C-8 0 -15 -4 -15 -14Z" fill="#fff" ${pen(1.8)}/><path d="M-16 -18 C-14 -32 14 -32 16 -18 C8 -24 4 -22 0 -16 C-4 -22 -8 -24 -16 -18Z" fill="#3f4654"/>${mood === "cold" ? '<path d="M-9 -12 h5 M4 -12 h5" stroke="#4a3a32" stroke-width="2.200" stroke-linecap="round"/>' : '<circle cx="-6" cy="-12" r="2" fill="#4a3a32"/><circle cx="6" cy="-12" r="2" fill="#4a3a32"/>'}<path d="M-4 -8 H4 L0 -3Z" fill="#3f4654"/>`);
  const crowd = (x, y, s) => at(x, y, s, [[-26, -14, 0.62], [0, -18, 0.62], [26, -14, 0.62], [-34, 10, 0.74], [0, 8, 0.78], [34, 10, 0.74]].map(([a, b, k]) => pengKid(a, b, k)).join(""));
  const snowAt = (y) => wash("#d8e8f6") + ground(y, "#fff") + `<path d="M-400 ${y} H800" stroke="#b9d3e8" stroke-width="3"/>`;
  const flakes = (list) => list.map(([x, y]) => `<path d="M${x - 5} ${y} h10 M${x} ${y - 5} v10 M${x - 3.500} ${y - 3.500} l7 7 M${x + 3.500} ${y - 3.500} l-7 7" stroke="#8fc3ea" stroke-width="1.800" stroke-linecap="round"/>`).join("");
  const sweatered = (x, y, s) => at(x, y, s, `${pengKid(0, 0, 1)}<path d="M-27 4 C-14 8 14 8 27 4 L27 26 C14 32 -14 32 -27 26Z" fill="#b79be0" ${pen(2.6)}/><path d="M-26 14 l7 5 l7 -5 l6 5 l6 -5 l7 5 l7 -5 l6 5 l6 -5" stroke="#fff" stroke-width="2.600" fill="none"/>`);
  const highLine = (y, x1, x2) => `<path d="M${x1} ${y} H${x2}" stroke="${GOLD}" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round"/>`;
  const oneSweet = (x, y, s) => at(x, y, s, `<path d="M-16 4 C-22 -10 -6 -20 4 -12 C10 -8 16 -14 20 -6 C24 4 12 16 2 12 C-6 10 -12 12 -16 4Z" fill="#ee7f8b" ${pen(2.8)}/><path d="M-8 -4 q4 -6 10 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  const palmUp = (x, y, s, inner) => at(x, y, s, `<path d="M-60 20 C-40 4 -20 6 -4 8 H22 C34 6 46 2 50 8 C52 14 36 20 24 24 C6 30 -20 34 -60 38Z" fill="${SKIN}" ${pen(2.8)}/><path d="M22 14 C32 14 44 12 50 12" ${pen(2)} fill="none"/>${inner || ""}`);
  const pinkJoey = (x, y, s) => at(x, y, s, `<path d="M-12 -8 C-4 -18 14 -14 16 0 C18 12 4 18 -4 12 C-10 8 -8 2 -12 -8Z" fill="#f9b7b0" ${pen(2.4)}/><circle cx="-9" cy="-8" r="8" fill="#f9b7b0" ${pen(2.4)}/><path d="M-13 -8 h4" stroke="#4a3a32" stroke-width="1.800" stroke-linecap="round"/><path d="M2 4 l-7 5" ${pen(2.2)}/>`);
  const crocKid = (x, y, s) => at(x, y, s, `<path d="M12 4 C26 2 32 8 40 14 C28 18 18 14 10 12Z" fill="#9fd48d" ${pen(2.2)}/><ellipse cx="2" cy="6" rx="16" ry="9" fill="#9fd48d" ${pen(2.4)}/><path d="M-10 -2 C-18 -6 -36 0 -38 6 C-34 12 -20 12 -10 10Z" fill="#9fd48d" ${pen(2.4)}/><circle cx="-16" cy="-4" r="5" fill="#9fd48d" ${pen(2)}/><circle cx="-16" cy="-4" r="1.800" fill="#4a3a32"/><path d="M-4 14 v6 M10 14 v6" ${pen(4)}/>`);
  // The mother's head from the side with her mouth open; who lies in it.
  const crocHead = (x, y, s, inner) => at(x, y, s, `<path d="M8 6 C-20 22 -50 26 -74 22 C-80 28 -74 36 -64 36 C-30 42 14 40 34 30Z" fill="#6fae5c" ${pen(3)}/><path d="M-66 24 C-40 26 -14 20 6 10" stroke="#f2948b" stroke-width="6" fill="none" stroke-linecap="round"/>${inner || ""}<path d="M10 4 C-16 -10 -48 -20 -70 -22 C-80 -26 -78 -36 -66 -36 C-46 -38 -14 -34 6 -26 C20 -40 40 -34 42 -20 C60 -16 74 -10 88 0 V40 C60 46 34 42 26 28 C20 20 20 10 10 4Z" fill="#6fae5c" ${pen(3)}/><circle cx="25" cy="-24" r="7" fill="#fff" ${pen(2.2)}/><circle cx="24" cy="-24" r="3" fill="#4a3a32"/><path d="M-60 -20 l4 8 l5 -7 M-44 -16 l4 8 l5 -6 M-28 -10 l4 8 l5 -5 M-54 27 l3 -8 l5 7 M-34 25 l3 -8 l5 6" fill="#fff" ${pen(1.6)}/><ellipse cx="34" cy="2" rx="6" ry="3.600" fill="#f7a8a8"/>`);

  // ---------- 運動 ----------
  const sandBag = (x, y, s) => at(x, y, s, `<path d="M-26 -18 C-10 -24 10 -24 26 -18 C32 -4 32 12 26 22 C10 28 -10 28 -26 22 C-32 12 -32 -4 -26 -18Z" fill="#7cc4b4" ${pen(2.8)}/><path d="M-20 -13 C-8 -18 8 -18 20 -13 M-20 17 C-8 22 8 22 20 17" stroke="#fff" stroke-width="2.600" stroke-dasharray="5 4" fill="none"/>`);
  const hops = (d) => `<path d="${d}" stroke="${GOLD}" stroke-width="4" stroke-dasharray="7 6" fill="none" stroke-linecap="round"/>`;
  const softBall = (x, y, s) => at(x, y, s, `<path d="M-36 14 C-38 -10 -24 -24 -8 -20 C0 -14 8 -26 20 -20 C36 -12 38 4 34 16 C22 28 -26 28 -36 14Z" fill="#f08a3c" ${pen(2.8)}/><path d="M-6 -19 C-2 -4 -2 12 -6 25 M-37 4 C-18 -2 18 -2 37 6 M-24 -18 C-16 -6 -18 12 -24 22 M22 -19 C14 -6 16 14 24 21" ${pen(2)} fill="none"/>`);
  const medalOf = (x, y, s, fill, n) => at(x, y, s, `<path d="M-24 -62 L-6 -18 H8 L-8 -62Z" fill="#5b9fe0" ${pen(2.4)}/><path d="M24 -62 L6 -18 H-8 L8 -62Z" fill="#ee6055" ${pen(2.4)}/><circle cy="12" r="32" fill="${fill}" ${pen(3)}/><circle cy="12" r="24" fill="none" stroke="#fff" stroke-width="2.600" opacity=".8"/>${{ 1: `<path d="M-6 4 L1 -2 V26 M-7 26 H9" ${pen(5)} fill="none"/>`, 2: `<path d="M-9 4 C-8 -6 10 -6 9 4 C8 12 -8 18 -9 26 H10" ${pen(5)} fill="none"/>`, 3: `<path d="M-9 1 C-4 -6 9 -4 8 4 C7 10 0 11 -2 11 C4 11 10 14 9 20 C8 28 -5 29 -10 22" ${pen(5)} fill="none"/>` }[n] || ""}`);
  const tugger = (x, y, s, lean) => at(x, y, s, `<path d="M6 18 H70" stroke="${LINE}" stroke-width="9"/><path d="M6 18 H70" stroke="#e0b98a" stroke-width="5" stroke-dasharray="7 3"/>` + { back: child("me", -18, -4, 1, { mood: "shout", l: [26, 16], r: [34, 10], tilt: -26, legs: "M-7 44 L6 60 M7 44 L24 56" }), front: child("me", 0, -8, 1, { mood: "worry", l: [20, 34], r: [30, 30], tilt: 28 }), jump: child("me", 0, -22, 0.94, { mood: "happy", l: [16, 38], r: [26, 40], run: true }) + `<path d="M-14 48 q6 -5 12 0 M8 50 q6 -5 12 0" stroke="${GOLD}" stroke-width="3.400" fill="none" stroke-linecap="round"/>` }[lean]);
  // A face half in the water, seen from the side of the pool.
  const swimFace = (x, y, s, how) => at(x, y, s, `<circle r="26" fill="${SKIN}" ${pen(2.8)}/><path d="M-27 -4 C-30 -40 30 -40 27 -4Z" fill="${RED}" ${pen(2.8)}/><path d="M-18 -2 H18 V9 C10 13 4 11 0 6 C-4 11 -10 13 -18 9Z" fill="#cdeafa" ${pen(2.4)}/>${{ out: `<ellipse cy="17" rx="4" ry="3.400" fill="#c9593a" ${pen(1.4)}/>${[[16, 24, 5], [28, 12, 6], [36, -4, 7], [22, 38, 4], [38, 26, 5]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="#5aa9dc" stroke-width="2.200"/>`).join("")}`, in: `<ellipse cy="17" rx="7" ry="6" fill="#c9593a" ${pen(1.4)}/>${arrow(42, 40, 16, 23, 5)}${arrow(-42, 40, -16, 23, 5)}`, drink: `<path d="M-9 14 H9 C9 26 -9 26 -9 14Z" fill="#6bb3e0" ${pen(1.8)}/><path d="M-24 34 C-10 26 -8 24 -3 20 M24 34 C10 26 8 24 3 20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`, none: "" }[how] || ""}`);
  const birdie = (x, y, s, turn) => at(x, y, s, `<path d="M-14 -4 L-26 -46 H26 L14 -4Z" fill="#fff" ${pen(2.6)}/><path d="M-6 -6 L-10 -46 M6 -6 L10 -46 M-22 -32 H22 M-18 -18 H18" stroke="#a9b3bf" stroke-width="2.200"/><path d="M-15 -5 H15 V2 A15 15 0 0 1 -15 2Z" fill="${GOLD}" ${pen(2.8)}/>`, turn);
  const racketOf = (x, y, s, turn) => at(x, y, s, `<path d="M0 22 V58" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path d="M0 22 V58" stroke="#5b9fe0" stroke-width="5.500" stroke-linecap="round"/><ellipse cy="-6" rx="22" ry="28" fill="#fff" stroke="${LINE}" stroke-width="8"/><ellipse cy="-6" rx="22" ry="28" fill="none" stroke="#5b9fe0" stroke-width="4"/><path d="M-10 -29 V17 M0 -33 V21 M10 -29 V17 M-20 -16 H20 M-21 -5 H21 M-20 6 H20" stroke="#c3cad3" stroke-width="1.800"/>`, turn);
  const sandPit = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="80" rx="6" fill="#f5dfb0" ${pen(2.4)}/>`;
  const hogKid = (x, y, s) => at(x, y, s, `<ellipse cy="10" rx="17" ry="16" fill="#b07b4f" ${pen(2.6)}/><circle cx="-10" cy="-18" r="5" fill="#b07b4f" ${pen(2.2)}/><circle cx="10" cy="-18" r="5" fill="#b07b4f" ${pen(2.2)}/><circle cy="-8" r="14" fill="#b07b4f" ${pen(2.6)}/><ellipse cy="-3" rx="7" ry="5" fill="#f0d9b5"/><ellipse cy="-6" rx="2.600" ry="2" fill="#4a3a32"/><circle cx="-6" cy="-11" r="1.800" fill="#4a3a32"/><circle cx="6" cy="-11" r="1.800" fill="#4a3a32"/>`);
  const cuckooBird = (x, y, s) => at(x, y, s, `<path d="M-30 14 L-66 34 L-34 30Z" fill="#7b8794" ${pen(2.6)}/><path d="M-36 20 C-34 -10 -6 -22 10 -26 C24 -44 48 -34 44 -14 C42 14 20 36 -8 34 C-22 34 -34 30 -36 20Z" fill="#9aa6b3" ${pen(2.8)}/><path d="M0 32 C20 30 36 10 40 -4 C24 0 8 12 0 32Z" fill="#fff"/><path d="M12 26 l14 -4 M20 16 l14 -5 M28 6 l11 -4" stroke="#7b8794" stroke-width="3" stroke-linecap="round"/><path d="M43 -22 L58 -18 L43 -13Z" fill="${GOLD}" ${pen(2)}/><circle cx="32" cy="-22" r="4" fill="${YELLOW}" ${pen(1.6)}/><circle cx="32" cy="-22" r="1.800" fill="#4a3a32"/><path d="M-26 8 C-14 -4 6 0 10 10 C-2 20 -18 20 -26 8Z" fill="#7b8794" ${pen(2)}/><path d="M0 34 V46 M10 32 V46" ${pen(3)}/>`);
  const worm2 = '<path d="M-10 6 q5 -10 10 -2 t10 -3" stroke="#7b5a45" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-10 6 q5 -10 10 -2 t10 -3" stroke="#f2948b" stroke-width="4" fill="none" stroke-linecap="round"/>';
  const motherDuck = (x, y, s) => at(x, y, s, `<path d="M40 6 L58 -10 L52 16Z" fill="#c08a55" ${pen(2.6)}/><path d="M-26 -6 C-10 -10 30 -14 46 4 C48 26 24 34 2 34 C-20 34 -34 20 -26 -6Z" fill="#d6a06a" ${pen(2.8)}/><path d="M-16 6 C-20 -10 -14 -16 -12 -24" stroke="${LINE}" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M-16 8 C-20 -10 -14 -16 -12 -24" stroke="#d6a06a" stroke-width="16" stroke-linecap="round" fill="none"/><circle cx="-14" cy="-30" r="15" fill="#d6a06a" ${pen(2.8)}/><path d="M-26 -32 C-38 -34 -44 -28 -44 -24 C-38 -20 -30 -22 -25 -24Z" fill="#f0a04b" ${pen(2.2)}/><circle cx="-18" cy="-34" r="2.400" fill="#4a3a32"/><path d="M4 8 C16 0 32 4 36 14 C24 24 10 22 4 8Z" fill="#c08a55" ${pen(2)}/><path d="M-2 34 V44 M14 34 V44" stroke="#f0a04b" stroke-width="5" stroke-linecap="round"/>`);
  const grassTuft = (x, y) => `<path d="M${x} ${y} q-4 -22 -14 -30 M${x} ${y} V${y - 38} M${x} ${y} q4 -22 14 -30" stroke="#5fa84f" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const heldBall = (x, y, s) => at(x, y, s, `<circle r="36" fill="#fbd3ad" ${pen(3)}/><circle r="29" fill="#eaf6fd" stroke="#8fc9ee" stroke-width="2.600" stroke-dasharray="6 5"/>${breeze}`);
  const bowlBall = (x, y, s) => at(x, y, s, `<circle r="42" fill="#5b7fd1" ${pen(3)}/><path d="M-28 -14 q6 -16 22 -19" stroke="#a9c0f0" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="4" cy="-12" r="4.600" fill="#2f3f6e"/><circle cx="18" cy="-8" r="4.600" fill="#2f3f6e"/><circle cx="10" cy="5" r="4.600" fill="#2f3f6e"/>`);
  // Scales that lean to the left.
  const scaleOf = (x, y, left, right) => at(x, y, 1, `<path d="M0 -40 V34 M-26 36 H26" ${pen(6)}/><path d="M-54 -22 L54 -52" ${pen(6)}/><path d="M-54 -22 L-74 16 H-34Z M54 -52 L36 -24 H72Z" ${pen(2)} fill="none"/>${left}${right}<path d="M-80 16 H-28 C-32 28 -76 28 -80 16Z M30 -24 H78 C74 -12 34 -12 30 -24Z" fill="${GOLD}" ${pen(2.6)}/>`);
  const glassSmall = (x, y, s) => at(x, y, s, `<path d="M-16 -22 H16 L12 24 H-12Z" fill="#8fc9ee" ${pen(4)}/>`);
  const goal = (x, y, s) => at(x, y, s, `<path d="M-58 44 V-40 H58 V44" fill="#eef4f8" ${pen(5)}/><path d="M-40 -38 V44 M-20 -38 V44 M0 -38 V44 M20 -38 V44 M40 -38 V44 M-56 -20 H56 M-56 0 H56 M-56 20 H56" stroke="#c3cad3" stroke-width="1.800"/><path d="M-58 44 V-40 H58 V44" fill="none" stroke="#fff" stroke-width="4"/>`);
  const mittAt = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#f6803c" ${pen(2.4)}/>`;
  const mitts = (x, y, s) => mittAt(x - 30 * s, y - 8 * s) + mittAt(x + 30 * s, y - 8 * s);
  const numeral = (n) => ({ 1: `<path d="M-7 -10 L1 -16 V16 M-8 16 H10" ${pen(6)} fill="none"/>`, 2: `<path d="M-10 -7 C-9 -20 12 -19 10 -6 C9 3 -9 8 -10 16 H11" ${pen(6)} fill="none"/>`, 3: `<path d="M-10 -12 C-4 -20 11 -17 9 -8 C8 -2 1 0 -2 0 C5 0 12 4 10 10 C8 18 -6 19 -11 12" ${pen(6)} fill="none"/>` }[n]);
  // A dolphin all by itself, no water round it.
  const dolph = (x, y, s, turn) => at(x, y, s, `<path d="M40 2 C50 -6 58 -8 72 -4 C68 2 64 4 58 6 C64 10 66 14 66 20 C54 20 46 16 40 10Z" fill="#7db4e0" ${pen(2.6)}/><path d="M-2 -20 C4 -30 12 -36 24 -36 C18 -30 18 -22 22 -15Z" fill="#7db4e0" ${pen(2.6)}/><path d="M-66 6 C-68 0 -58 -2 -46 -2 C-46 -12 -38 -20 -22 -22 C8 -26 34 -14 48 4 C28 20 -18 26 -40 13 C-48 14 -64 14 -66 6Z" fill="#7db4e0" ${pen(2.8)}/><path d="M-38 12 C-18 22 14 18 34 10 C10 10 -16 10 -38 12Z" fill="#fff"/><path d="M-10 14 L-2 30 L10 14Z" fill="#6aa3d3" ${pen(2.4)}/><circle cx="-32" cy="-4" r="2.800" fill="#4a3a32"/><path d="M-65 6 Q-48 8 -38 2" ${pen(1.8)} fill="none"/>`, turn);
  const weed = (x, y, s) => at(x, y, s, `<path d="M-10 30 C-22 14 0 4 -12 -12 C-18 -22 -8 -28 -10 -36 M10 30 C22 16 2 6 12 -8 C16 -16 10 -20 12 -26" stroke="${LINE}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M-10 30 C-22 14 0 4 -12 -12 C-18 -22 -8 -28 -10 -36 M10 30 C22 16 2 6 12 -8 C16 -16 10 -20 12 -26" stroke="#5fa84f" stroke-width="6.500" fill="none" stroke-linecap="round"/>`);
  // A grown-up, all of them.
  const grown = (x, y, s) => at(x, y, s, `<path d="M-8 14 V56 M8 14 V56" stroke="${LINE}" stroke-width="15" stroke-linecap="round"/><path d="M-8 14 V56 M8 14 V56" stroke="#5b6472" stroke-width="10" stroke-linecap="round"/><path d="M-16 -22 L-26 12 M16 -22 L26 12" stroke="${LINE}" stroke-width="11" stroke-linecap="round"/><path d="M-16 -22 L-26 12 M16 -22 L26 12" stroke="#8fc3ea" stroke-width="6.500" stroke-linecap="round"/><path d="M-18 -30 H18 V20 H-18Z" fill="#8fc3ea" ${pen(2.8)}/><path d="M-4 -30 H4 L6 -4 L0 4 L-6 -4Z" fill="${RED}"/><circle cy="-46" r="17" fill="${SKIN}" ${pen(2.8)}/><path d="M-17 -46 C-20 -70 20 -70 17 -46 C10 -52 4 -54 -2 -56 C-8 -52 -12 -50 -17 -46Z" fill="#6b4a3a" ${pen(2)}/><circle cx="-6" cy="-43" r="2" fill="#4a3a32"/><circle cx="6" cy="-43" r="2" fill="#4a3a32"/><path d="M-4 -37 q4 4 8 0" ${pen(1.8)} fill="none"/><path d="M-8 60 h-7 M8 60 h7" ${pen(7)}/>`);

  const ART = {
    digger: {
      guess: { digger: () => pic("excavator", 0, 0, 104), bus: () => pic("bus", 0, 0, 100), taxi: () => pic("taxi", 0, 0, 98) },
      reveal: () => sky(102, "#d9b48c") + `<path d="M206 102 Q246 150 300 102Z" fill="#8b6246" ${pen(2.6)}/>` + digger(150, 74, 1.12, "belt") + move("ex-pop", heapOfSoil(332, 104, 0.8), 0.7),
    },
    siren: {
      stage: () => wash("#fdf3e2") + lane(232) + pic("fire-truck", 122, 210, 116) + loud(188, 176, 1, 1.5) + pic("car", 274, 236, 66) + ask(330, 172, 1.7),
      guess: {
        way: () => pic("car", -20, -34, 50) + arrow(6, -34, 30, -50, 5) + pic("fire-truck", 2, 28, 74),
        sing: () => pic("fire-truck", 0, 18, 88) + noteOf(-26, -42, 1.1) + noteOf(14, -48, 1.2, "#e8745a"),
        wake: () => pic("bed", 0, 24, 88) + pic("alarm-clock", 0, -36, 52),
      },
      reveal: () => wash("#fdf3e2") + lane(72) + move("ex-slide", pic("car", 240, 62, 66), 0.2, 0, 40) + move("ex-slide", pic("car", 312, 62, 66), 0.4, 0, 40) + move("ex-slide", pic("fire-truck", 190, 112, 108), 0.8, -150, 0) + move("ex-show", arrow(254, 126, 312, 126, 7), 1.5),
    },
    rails: {
      stage: () => sky(232) + pic("train", 180, 188, 116) + question(98, 238, 164, 46),
      guess: { rail: () => pic("railway", 0, 0, 98), river: () => `<rect x="-60" y="-70" width="120" height="140" fill="#d6ecc6"/><path d="M-16 -70 C20 -40 -34 -4 10 26 C24 40 10 56 12 70 H58 C58 40 44 28 34 8 C20 -20 48 -44 30 -70Z" fill="#8fc9ee" ${pen(2.4)}/>`, sand: () => seaAt(-20) + `<path d="M-60 6 Q0 -8 60 6 V70 H-60Z" fill="#f5dfb0" ${pen(2.4)}/>` + pic("shell", -18, 34, 34) + pic("starfish", 22, 40, 30) },
      reveal: () => sky(108) + `<path d="M-20 122 H400" ${pen(5)}/><path d="M-20 134 H400" ${pen(5)}/>${Array.from({ length: 14 }, (_, i) => `<path d="M${22 + i * 27} 116 V140" stroke="#b8683f" stroke-width="7"/>`).join("")}` + move("ex-slide", pic("train", 118, 70, 120), 0.2, -120, 0) + move("ex-show", `<circle cx="282" cy="66" r="48" fill="#fff" ${pen(3)}/>` + `<path d="M262 76 H296 V86 H286 V96 H300 V104 H258 V96 H272 V86 H262Z" fill="${DARK}" ${pen(2.4)}/><path d="M258 34 H298 V74 H258Z" fill="${STEEL}" ${pen(2.8)}/><path d="M298 34 H310 V88 Q304 94 299 86 L298 74Z" fill="${RED}" ${pen(2.8)}/>`, 1),
    },
    rotor: {
      stage: () => wash("#dff1fb") + puffy(72, 172, 0.6) + chopper(186, 232, 1.4) + question(126, 144, 116, 48),
      guess: { rotor: () => chopper(-3, 20, 0.76) + blades(-5, 4, 0.74), balloons: () => chopper(-8, 32, 0.8) + loonies(-9, 6, 0.96), wings: () => chopper(-8, 24, 0.8) + flapWing(-6, 6, 1, 0.92) + flapWing(-10, 6, -1, 0.86) },
      reveal: () => sky(132) + move("ex-slide", chopper(180, 72, 1.1) + blades(178, 49, 1.3), 0.3, 0, 46) + move("ex-show", arrow(120, 74, 120, 116, 6) + arrow(240, 74, 240, 116, 6), 1) + move("ex-show", arrow(312, 92, 312, 34, 7), 1.4),
    },
    subdive: {
      guess: { sub: () => pic("submarine", 0, 0, 98), sail: () => pic("sailboat", 0, 0, 98), ferry: () => pic("ferry", 0, 0, 98) },
      reveal: () => wash("#dff1fb") + deepSea(26) + pic("fish", 62, 108, 40) + pic("sailboat", 306, 12, 52) + move("ex-slide", subIn(192, 90, 1.12, 0) + at(192, 80, 1.12, [-24, 0, 24].map((a, i) => `<g transform="translate(${a},0)">${headTiny(i)}</g>`).join("")), 0.3, 0, -52),
    },
    pedal: {
      guess: { bike: () => pic("bike", 0, 0, 100), bus: () => pic("bus", 0, 0, 98), moto: () => pic("scooter", 0, 0, 96) },
      reveal: () => sky(118) + pic("bike", 92, 78, 118) + arrow(160, 78, 182, 78) + move("ex-pop", pedals(256, 82, 1.1), 0.6) + move("ex-show", `<path d="M286 36 A44 44 0 0 1 338 50" stroke="${GOLD}" stroke-width="6" fill="none" stroke-linecap="round"/>` + arrow(334, 42, 341, 57, 5), 1.2),
    },
    handbrake: {
      stage: () => sky(262, "#c9d3dd") + pic("bike", 122, 214, 128) + `<rect x="222" y="164" width="106" height="78" rx="14" fill="#fff" ${pen(2.6)}/>` + at(275, 196, 0.86, handle(0, 0, 1, "none")) + ask(206, 170, 1.4),
      guess: { brake: () => handle(0, -6, 1, "brake"), bell: () => handle(0, 4, 1, "bell"), light: () => handle(0, 6, 1, "light") },
      reveal: () => sky(128, "#c9d3dd") + handle(98, 66, 1.4, "brake") + arrow(176, 72, 198, 72) + spokes(280, 78, 48) + move("ex-slide", `<rect x="256" y="16" width="17" height="24" rx="4" fill="${RED}" ${pen(2.6)}/>`, 0.6, -20, 0) + move("ex-slide", `<rect x="287" y="16" width="17" height="24" rx="4" fill="${RED}" ${pen(2.6)}/>`, 0.6, 20, 0),
    },
    runway: {
      stage: () => sky(230) + puffy(82, 172, 0.56) + liner(180, 222, 1.3, true) + ask(318, 184, 1.8),
      guess: { runway: () => runwayUp(0, 0, 0.88), pool: () => pic("swimming-pool", 0, 0, 98), park: () => pic("parking-lot", 0, 0, 98) },
      reveal: () => sky(106) + strip2(110) + puffy(270, 26, 0.5) + move("ex-walk", liner(218, 48, 1.02, true, -14), 0.2, -140, 48) + move("ex-show", arrow(292, 66, 330, 44, 7), 1.6),
    },
    gearup: {
      stage: () => wash("#dff1fb") + puffy(66, 176, 0.56) + puffy(322, 262, 0.5) + liner(184, 208, 1.42, true) + `<ellipse cx="178" cy="248" rx="26" ry="20" fill="none" stroke="${GOLD}" stroke-width="4.500" stroke-dasharray="7 6"/>`,
      guess: { fold: () => wash("#dff1fb") + liner(0, 0, 0.88, false), left: () => sky(30) + strip2(30) + liner(0, -22, 0.84, false) + wheel(-30, 40, 8) + wheel(-8, 46, 8) + wheel(26, 40, 8) },
      reveal: () => wash("#dff1fb") + puffy(60, 116, 0.5) + puffy(310, 30, 0.5) + move("ex-gone", liner(186, 70, 1.3, true), 0.9) + move("ex-show", liner(186, 70, 1.3, false), 0.9) + move("ex-gust", gusts([[306, 78, 26], [300, 100, 26]]), 1.3),
    },
    hotair: {
      stage: () => sky(268) + puffy(76, 182, 0.56) + puffy(310, 214, 0.5) + airBall(186, 204, 1.26) + ask(262, 176, 1.8),
      guess: { hot: () => openBall(0, -4, 1.02), push: () => airBall(0, -20, 0.86) + child("me", -20, 32, 0.52, { l: [-12, 4], r: [16, 0] }) + child("mei", 20, 32, 0.52, { l: [-16, 0], r: [12, 4] }), wings: () => flapWing(15, -4, 1, 0.8) + flapWing(-15, -4, -1, 0.8) + airBall(0, 0, 0.72) },
      reveal: () => sky(138) + move("ex-slide", openBall(130, 74, 1.02), 0.4, 0, 40) + move("ex-show", arrow(190, 104, 190, 40, 7), 1.2) + pic("mountain", 288, 100, 96),
    },
    beacon: {
      stage: () => night() + twinkle([[60, 160], [150, 156], [250, 166], [330, 158]]) + `<path d="M108 190 L368 158 V240Z" fill="#fff3b8" opacity=".5"/>` + `<rect x="-400" y="256" width="1200" height="200" fill="#4c78a8"/>` + pic("lighthouse", 92, 220, 128) + ask(286, 200, 2),
      guess: { ship: () => seaAt(26) + pic("ship", 0, 0, 94), fish: () => wash("#8fc9ee") + pic("fish", 0, 0, 90), moon: () => night() + pic("moon", 0, 0, 86) },
      reveal: () => night() + twinkle([[70, 20], [250, 16], [330, 30]]) + `<rect x="-400" y="110" width="1200" height="200" fill="#4c78a8"/>` + sharpRocks(176, 112, 1) + pic("lighthouse", 78, 70, 124) + move("ex-show", `<path d="M96 40 L372 18 V120Z" fill="#fff3b8" opacity=".55"/>`, 0.3) + move("ex-slide", pic("ship", 296, 84, 88), 0.8, -34, 20),
    },
    cableway: {
      stage: () => sky(276) + hill(70, 262, 0.9) + hill(300, 256, 1) + gondola(186, 248, 1.2) + at(186, 241, 1.2, riders) + question(112, 142, 148, 50),
      guess: { cable: () => rope(-60, 26, 60, -26, 13), cloud: () => cloudOf(0, 4, 0.78), branch: () => pic("branch", 0, 0, 100) },
      reveal: () => sky(134) + hill(58, 116, 0.8) + rope(-10, 40, 200, 14, 5) + move("ex-slide", gondola(126, 72, 1.05) + at(126, 66, 1.05, riders), 0.2, -70, 9) + `<circle cx="284" cy="74" r="58" fill="#fff" ${pen(3)}/><svg x="228" y="18" width="112" height="112" viewBox="-56 -56 112 112">${rope(-60, 20, 26, -10, 24)}${[-16, -5, 6, 17].map((d) => `<path d="M24 ${-10 + d * 0.5} Q38 ${-14 + d} 52 ${-20 + d * 2.2}" stroke="${LINE}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M24 ${-10 + d * 0.5} Q38 ${-14 + d} 52 ${-20 + d * 2.2}" stroke="${STEEL}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join("")}</svg><circle cx="284" cy="74" r="58" fill="none" stroke="${GOLD}" stroke-width="4"/>`,
    },
    shipanchor: {
      stage: () => wash("#dff1fb") + seaAt(222) + pic("ship", 170, 204, 124) + gusts([[262, 190, 44], [272, 210, 34]]) + ask(326, 164, 1.7),
      guess: { anchor: () => pic("anchor", 0, 0, 96), pillow: () => pic("pillow", 0, 0, 96), ball: () => pic("ball", 0, 0, 90) },
      reveal: () => wash("#dff1fb") + seaAt(42) + `<rect x="-400" y="124" width="1200" height="100" fill="#e6cf9e"/>` + pic("ship", 108, 26, 96) + move("ex-show", `<path d="M140 46 Q170 100 236 110" fill="none" stroke="${LINE}" stroke-width="6" stroke-dasharray="7 4"/>`, 0.8) + move("ex-slide", at(262, 106, 1, pic("anchor", 0, 0, 62), -58), 0.3, -110, -66) + `<path d="M236 132 Q264 112 300 132Z" fill="#d9b97c" ${pen(2.2)}/>`,
    },
    evcharge: {
      stage: () => sky(254, "#c9d3dd") + evCar(180, 226, 1.42) + tiredFace(222, 220, 1) + zzz(270, 176, 1) + ask(320, 172, 1.7),
      guess: { power: () => charger(-14, 0, 1.2) + pic("plug", 28, 22, 46), juice: () => pic("juice", 0, 0, 96), sand: () => sandHeap(0, 14, 1.6) },
      reveal: () => sky(118, "#c9d3dd") + charger(60, 82, 1.3) + move("ex-show", `<path d="M78 92 C104 124 110 82 142 92" ${pen(5)} fill="none"/>`, 0.3) + evCar(210, 90, 1.3) + move("ex-pop", powerOf(322, 70, 0.94, 3), 1) + move("ex-show", zap(120, 60, 1.1), 0.7),
    },
    mixer: {
      stage: () => sky(262, "#c9d3dd") + mixerTruck(172, 224, 1.42, true) + ask(328, 178, 1.8),
      guess: { soft: () => softMud(0, -26, 1.2) + tick(38, -46, 0.7) + hardLump(0, 34, 0.94) + no(0, 34, 25), wash: () => drumOnly(0, -20, 0.86) + pic("shirt", -22, 34, 48) + pic("socks", 26, 36, 44), music: () => drumOnly(0, 18, 0.86) + noteOf(-24, -34, 1.1) + noteOf(18, -40, 1.2, "#e8745a") },
      reveal: () => sky(124, "#c9d3dd") + mixerTruck(114, 84, 1.14, true) + move("ex-pop", softMud(250, 100, 1.12), 0.8) + move("ex-show", arrow(190, 86, 212, 90, 5), 0.6) + move("ex-pop", pic("worker", 318, 76, 88), 1.2),
    },
    planebank: {
      stage: () => wash("#dff1fb") + puffy(66, 170, 0.5) + linerBack(150, 214, 1.12) + move("ex-show", `<path d="M236 236 Q300 236 312 178" stroke="${GOLD}" stroke-width="7" fill="none" stroke-linecap="round"/>` + arrow(311, 188, 313, 170, 7), 0) + ask(340, 250, 1.6),
      guess: { tilt: () => wash("#dff1fb") + linerBack(0, 0, 0.92, 28), flat: () => wash("#dff1fb") + linerBack(0, 0, 0.92, 0) },
      reveal: () => wash("#dff1fb") + puffy(60, 116, 0.5) + puffy(318, 122, 0.46) + move("ex-slide", linerBack(182, 68, 1.24, 24), 0.2, -70, 24) + move("ex-show", arrow(238, 44, 300, 26, 8), 1.1),
    },
    subtank: {
      stage: () => wash("#dff1fb") + deepSea(172) + subIn(184, 224, 1.2, 0) + arrow(302, 200, 302, 262, 7) + ask(74, 214, 1.7),
      guess: { water: () => waves3(0, 16, 1) + drops([[-20, -28], [0, -40], [20, -28]]), air: () => airOf(0, 0, 1.12), feather: () => pic("feather", 0, 0, 96) },
      reveal: () => wash("#dff1fb") + deepSea(22) + move("ex-slide", subIn(140, 96, 1.02, 1), 0.5, 0, -44) + move("ex-show", arrow(110, 138, 110, 122, 4) + arrow(170, 138, 170, 122, 4), 0.2) + move("ex-show", arrow(228, 58, 228, 112, 7), 1) + subIn(300, 52, 0.6, 0) + move("ex-show", arrow(300, 112, 300, 80, 5), 1.5),
    },
    tracksoft: {
      stage: () => wash("#fdf3e2") + child("bro", 100, 174, 1.1, { mood: "smile", l: [-24, 6], r: [24, 6] }) + mudFrom(222) + puddles(180, 262) + puddles(306, 254) + ask(236, 188, 2),
      guess: { belt: () => mudFrom(30) + digger(-10, 0, 0.92, "belt"), wheel: () => mudFrom(30) + digger(-10, 0, 0.92, "wheel") },
      reveal: () => wash("#fdf3e2") + digger(84, 76, 0.94, "belt") + move("ex-slide", digger(262, 94, 0.94, "wheel"), 0.4, 0, -14) + mudFrom(104) + move("ex-show", [46, 64, 82, 100, 118].map((a) => arrow(a, 112, a, 130, 3.4)).join("") + arrow(236, 118, 236, 144, 6) + arrow(282, 118, 282, 144, 6), 1),
    },
    treads: {
      stage: () => wash("#fdf3e2") + tyre(130, 214, 1.32) + pic("car", 272, 214, 104) + ask(206, 176, 1.7),
      guess: { water: () => tyre(0, -14, 0.88, FLOWS), ants: () => tyre(0, 0, 1, bug(-14, -22, 1.5) + bug(14, 2, 1.5) + bug(-12, 27, 1.5)), candy: () => tyre(0, 0, 1, sweet(-22, -18, 0.9, "#f7a1bd") + sweet(0, 12, 0.9, "#8fc3ea") + sweet(22, -12, 0.9, "#9fd48d")) },
      reveal: () => wash("#dfe9f3") + lane(112) + drops([[40, 20], [96, 34], [160, 16], [300, 22], [340, 44]]) + move("ex-slide", pic("car", 96, 84, 104), 0.2, -110, 0) + move("ex-show", drops([[36, 122], [28, 106], [24, 128]]), 1) + move("ex-pop", tyre(270, 66, 0.92, FLOWS), 0.7),
    },
    shipscrew: {
      stage: () => wash("#dff1fb") + seaAt(222) + hullBack(210, 226, 1.12) + `<rect x="66" y="230" width="52" height="48" rx="14" fill="#fff6e6" stroke="${GOLD}" stroke-width="3" stroke-dasharray="7 6"/>` + ask(92, 254, 1.4),
      guess: { prop: () => screw(0, 0, 1.12), wheel: () => wheel(0, 0, 40), legs: () => duckLegs(0, 6, 1.4) },
      reveal: () => wash("#dff1fb") + seaAt(62) + move("ex-slide", hullBack(218, 84, 0.98) + screw(122, 108, 0.66), 0.4, -34, 0) + move("ex-gust", gustsLeft(90, 96) + gustsLeft(84, 116), 0.6) + move("ex-show", arrow(296, 124, 340, 124, 7), 1.2),
    },
    makenest: {
      stage: () => wash("#dff1fb") + twice("M-20 262 C120 250 240 268 400 244", "#c98d5b", 17, 11) + pic("bird", 130, 206, 104) + says(258, 188, 88, 58, EGG(-16, 0, 1.1, "#cfe3f7") + EGG(14, 0, 1.1, "#cfe3f7"), -1, true) + ask(336, 236, 1.5),
      guess: { nest: () => pic("bird-nest", 0, 0, 102), ladder: () => pic("ladder", 0, 0, 98), cake: () => pic("cake", 0, 0, 96) },
      reveal: () => wash("#dff1fb") + twice("M-20 126 C120 112 240 132 400 108", "#c98d5b", 17, 11) + move("ex-slide", pic("bird", 88, 66, 92), 0.2, -60, 0) + move("ex-rise", cupNest(230, 90, 1.24), 0.5) + move("ex-pop", EGG(210, 78, 1.1, "#cfe3f7") + EGG(232, 76, 1.1, "#cfe3f7") + EGG(254, 78, 1.1, "#cfe3f7") + `<path d="M173 83 C176 121 203 130 230 130 C257 130 284 121 287 83 C267 98 193 98 173 83Z" fill="#c98d5b" ${pen(2.8)}/>`, 1.2),
    },
    burrow: {
      stage: () => sky(232) + pic("groundhog", 180, 198, 112) + ask(280, 186, 2),
      guess: { hole: () => under2(-26) + `<path d="M-6 -28 C-8 -4 4 4 10 14" stroke="#8b6246" stroke-width="19" fill="none" stroke-linecap="round"/>` + den2(8, 28, 32, 21), nest: () => pic("bird-nest", 0, 0, 100), sea: () => pic("sea", 0, 0, 96) },
      reveal: () => sky(40) + under2(38) + `<path d="M74 34 C78 66 112 70 128 86 M148 92 C184 92 206 80 236 80 M272 60 C284 50 292 44 296 34" stroke="#8b6246" stroke-width="21" fill="none" stroke-linecap="round"/>` + den2(136, 98, 46, 32) + den2(256, 88, 48, 36) + move("ex-slide", hogKid(136, 98, 1.24), 0.3, -56, -40) + move("ex-pop", hogKid(240, 96, 0.8) + hogKid(272, 96, 0.8), 1),
    },
    treehole: {
      guess: { squirrel: () => pic("squirrel", 0, 0, 100), whale: () => pic("whale", 0, 0, 100), elephant: () => pic("elephant", 0, 0, 100) },
      reveal: () => sky(118) + trunk2(130, 70, 62, 90, true) + move("ex-pop", pic("squirrel", 130, 68, 58), 0.5) + pic("tree", 300, 70, 96) + move("ex-show", zzz(178, 34, 1), 1.2),
    },
    pecker: {
      stage: () => sky(268) + trunk2(262, 214, 60, 100, true) + pic("woodpecker", 128, 210, 126) + ask(60, 176, 1.8),
      guess: { beak: () => peck(6, 0, 1.2), tail: () => tailOf(0, 0, 1.2), wing: () => at(0, 0, 1.1, `<path d="M-34 -14 C-10 -30 22 -22 38 -4 L26 0 L34 12 L18 10 L22 24 L4 16 L2 28 C-18 22 -32 6 -34 -14Z" fill="#4a4a55" ${pen(2.8)}/><path d="M-14 -8 h6 M2 -8 h6 M-10 4 h6 M6 4 h6" stroke="#fff" stroke-width="4.600" stroke-linecap="round"/>`) },
      reveal: () => sky(132) + pic("woodpecker", 104, 72, 126) + move("ex-show", loud(158, 40, 1, 1) + bang(150, 62, 0.8), 0.4) + arrow(182, 76, 204, 76) + trunk2(284, 72, 58, 92, true) + move("ex-pop", at(280, 76, 1, `<path d="M-22 -2 L-46 5 L-22 10Z" fill="#8d99a8" ${pen(2.4)}/><circle cy="2" r="19" fill="#fff" ${pen(2.6)}/><path d="M-18 -4 C-16 -26 16 -26 19 2 C8 -8 -6 -8 -18 -4Z" fill="#ee6055" ${pen(2.4)}/><circle cx="-7" cy="2" r="2.800" fill="#4a3a32"/>`), 1),
    },
    lodge: {
      stage: () => sky(210) + waterLine(228) + pic("beaver", 118, 204, 104) + question(212, 162, 118, 72),
      guess: { sticks: () => pic("wood-logs", 0, -26, 72) + mudOf(0, 34, 1.04), brick: () => pic("brick", 0, 0, 98), ice: () => pic("ice-cubes", 0, 0, 98) },
      reveal: () => sky(60) + waterLine(84) + move("ex-rise", lodgeOf(196, 78, 1.3, true), 0.2) + `<path d="M214 94 C216 116 246 122 262 126" stroke="#6b4a34" stroke-width="17" fill="none" stroke-linecap="round"/>` + move("ex-pop", pic("beaver", 196, 76, 46), 0.9) + move("ex-show", arrow(318, 130, 278, 128, 6), 1.3) + pic("beaver", 62, 60, 62),
    },
    mudnest: {
      stage: () => wash("#dff1fb") + roofEdge(250, 182, 90) + pic("swallow", 94, 224, 104) + question(214, 188, 74, 56),
      guess: { mud: () => mudOf(0, 0, 1.4), sock: () => pic("socks", 0, 0, 98), cookie: () => pic("cookie", 0, 0, 96) },
      reveal: () => wash("#dff1fb") + roofEdge(236, 34, 96) + move("ex-rise", mudCup(232, 66, 1.3), 0.4) + move("ex-slide", pic("swallow", 110, 72, 84) + mudOf(66, 74, 0.34), 0.2, -40, 40) + move("ex-show", arrow(154, 66, 178, 64, 5), 1.1) + mudOf(56, 128, 0.7),
    },
    winterden: {
      stage: () => snowAt(246) + flakes([[60, 164], [120, 186], [300, 160], [336, 204], [220, 170]]) + pic("brown-bear", 186, 206, 122) + ask(292, 230, 1.8),
      guess: { den: () => pic("cave", 0, 0, 100), sea: () => pic("sea", 0, 0, 96), cloud: () => cloudOf(0, 6, 0.78) },
      reveal: () => snowAt(118) + `<path d="M40 126 C50 40 110 4 190 6 C270 4 320 48 334 126Z" fill="#a49c93" ${pen(3)}/><path d="M86 126 C92 66 136 34 190 34 C244 34 284 66 290 126Z" fill="#5c5048" ${pen(2.6)}/>` + move("ex-bob", sleepBear(190, 102, 1.3), 0) + move("ex-show", zzz(150, 58, 1.2), 0.6) + flakes([[36, 30], [340, 24], [348, 70], [28, 78]]),
    },
    cuckoo: {
      stage: () => sky(276) + twice("M-20 268 H400", "#c98d5b", 15, 10) + cuckooBird(120, 214, 1.1) + says(252, 184, 84, 52, EGG(0, 0, 1.3, "#d9c7a8", true), -1, true) + ask(326, 234, 1.6),
      guess: { other: () => cupNest(0, 12, 1.02, EGG(-20, -8, 0.94, "#a9d4f0") + EGG(20, -8, 0.94, "#a9d4f0") + EGG(0, -12, 1.24, "#d9c7a8", true)), water: () => waterLine(-2) + EGG(0, 28, 1.3, "#d9c7a8", true), hat: () => eggHat(0, 6, 1.04) },
      reveal: () => wash("#dff1fb") + twice("M-20 134 H400", "#c98d5b", 15, 10) + cupNest(92, 92, 1.06, EGG(-20, -8, 0.94, "#a9d4f0") + EGG(20, -8, 0.94, "#a9d4f0") + EGG(0, -12, 1.24, "#d9c7a8", true)) + arrow(152, 90, 176, 90) + move("ex-pop", cupNest(244, 98, 1.06, cuckooBaby(0, -24, 1.04)), 0.7) + move("ex-slide", at(322, 50, 0.72, pic("bird", 0, 0, 92)) + at(286, 54, 0.6, worm2), 1.1, 40, -20),
    },
    mound: {
      stage: () => wash("#fdebd0") + ground(262, "#e3cf8f") + antHill(196, 212, 0.98) + child("me", 96, 216, 0.84, { mood: "happy", r: [22, 4] }) + ask(294, 192, 2),
      guess: { termite: () => termite(0, 0, 1.36), rabbit: () => pic("rabbit", 0, 0, 98), giraffe: () => pic("giraffe", 0, 0, 100) },
      reveal: () => wash("#fdebd0") + ground(134, "#e3cf8f") + `<svg x="60" y="0" width="150" height="150" viewBox="60 0 150 150">${antHill(134, 76, 1.02)}<path d="M136 26 C130 52 142 70 134 96 M134 60 C146 66 150 78 148 92 M134 74 C122 80 118 92 120 104" stroke="#8b5432" stroke-width="7" fill="none" stroke-linecap="round"/></svg>` + move("ex-steam", `<path d="M136 14 q-6 -7 0 -12" stroke="#6bb3e0" stroke-width="4" fill="none" stroke-linecap="round"/>`, 0.4) + move("ex-slide", termite(236, 118, 0.7) + termite(284, 122, 0.7) + termite(330, 116, 0.7), 0.3, 60, 0) + termite(280, 66, 1.24),
    },
    ducklings: {
      stage: () => sky(200) + waterLine(228) + [0, 1, 2].map((i) => duckling(156 + i * 62, 240 + (i % 2) * 6, 1.2)).join("") + question(36, 174, 78, 84),
      guess: { mom: () => motherDuck(-4, 0, 0.88), cat: () => pic("cat", 0, 0, 96), car: () => pic("car", 0, 0, 98) },
      reveal: () => sky(70) + `<rect x="-400" y="98" width="1200" height="300" fill="#8fc9ee"/>` + move("ex-slide", motherDuck(96, 66, 1.1), 0.2, 70, 0) + waterLine(102) + move("ex-slide", [0, 1, 2].map((i) => duckling(188 + i * 62, 104 + (i % 2) * 8, 1.3)).join(""), 0.4, 70, 0) + move("ex-pop", heart(148, 34, 1.4), 1.1),
    },
    koalaback: {
      stage: () => sky(284) + twice("M-20 268 C120 256 240 276 400 262", "#c98d5b", 19, 13) + koalaOf(170, 224, 1.12) + koalaKid(300, 226, 0.94) + ask(254, 176, 1.8),
      guess: { back: () => koalaOf(-2, 14, 0.94, koalaKid(38, -20, 0.8)), foot: () => koalaOf(-2, -18, 0.84, koalaKid(-14, 62, 0.66)), nose: () => koalaOf(12, 12, 0.88, koalaKid(-38, -20, 0.6)) },
      reveal: () => sky(142) + twice("M-20 132 C120 120 240 138 400 126", "#c98d5b", 19, 13) + koalaOf(170, 80, 1.16) + move("ex-walk", koalaKid(214, 52, 0.92), 0.4, -30, 60) + move("ex-pop", heart(284, 40, 1.6), 1.5),
    },
    brood: {
      stage: () => room(262) + strawBed(170, 244, 1.24, EGG(-28, -4, 1, "#fff6e6") + EGG(28, -4, 1, "#fff6e6") + hen(0, -35, 88)) + ask(284, 184, 2),
      guess: { warm: () => strawBed(0, 36, 0.94, EGG(-22, -2, 1, "#fff6e6") + EGG(0, -4, 1, "#fff6e6") + EGG(22, -2, 1, "#fff6e6")) + heatUp(0, -10, 1) + heart(0, -44, 1.3), wash: () => hen(-30, -28, 58) + EGG(16, -8, 1.9, "#fff6e6") + at(16, -28, 1, [[-10, 1, 7], [0, -4, 9], [10, 1, 7]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="#a9c6dc" stroke-width="2"/>`).join("")) + foamTub(6, 24, 0.94) + bubblesAt([[42, -46, 6], [48, -26, 4]]), ball: () => hen(-20, 10, 68) + EGG(30, -14, 1.3, "#fff6e6") + hops("M8 34 Q18 0 28 4") },
      reveal: () => room(124) + strawBed(98, 98, 1.08, EGG(-26, -4, 1, "#fff6e6") + EGG(26, -4, 1, "#fff6e6") + hen(0, -40, 92)) + move("ex-show", heatUp(42, 60, 0.9) + heatUp(154, 60, 0.9), 0.4) + arrow(178, 78, 202, 78) + move("ex-pop", pic("chick", 248, 84, 66) + pic("chick", 312, 88, 60), 0.9),
    },
    cygnet: {
      stage: () => sky(210) + waterLine(244) + swanKid(110, 222, 1.24) + swanKid(200, 226, 1.1) + ask(300, 196, 2),
      guess: { white: () => swanBig(2, 8, 1.06, "#fff"), green: () => swanBig(2, 8, 1.06, "#9fd48d"), purple: () => swanBig(2, 8, 1.06, "#c4a8ea") },
      reveal: () => sky(80) + waterLine(112) + swanKid(80, 92, 1.1) + arrow(138, 78, 170, 78) + move("ex-pop", swanBig(262, 78, 1.42, "#fff"), 0.7),
    },
    pandababy: {
      stage: () => sky(258) + pic("panda", 118, 212, 118) + pic("bamboo", 304, 200, 86) + question(184, 206, 68, 56),
      guess: { phone: () => pic("phone", 0, 0, 92), chair: () => pic("chair", 0, 0, 98), fridge: () => pic("fridge", 0, 0, 100) },
      reveal: () => sky(120) + pic("panda", 82, 74, 124) + move("ex-pop", pinkCub(196, 96, 0.86), 0.4) + same(256, 92, 0.7) + move("ex-pop", pic("phone", 308, 90, 70), 0.9),
    },
    frogspawn: {
      stage: () => sky(180) + waterLine(196) + spawn(180, 248, 1.12) + grassTuft(66, 206) + grassTuft(306, 210) + ask(262, 172, 1.7),
      guess: { frog: () => pic("frog", 0, 0, 98), hen: () => hen(0, 0, 98), ostrich: () => pic("ostrich", 0, 0, 100) },
      reveal: () => wash("#8fc9ee") + spawn(76, 72, 0.98) + arrow(130, 74, 152, 74) + move("ex-pop", pic("tadpole", 196, 76, 66), 0.6) + move("ex-show", arrow(236, 74, 258, 74), 0.9) + move("ex-pop", pic("frog", 308, 76, 86), 1.1),
    },
    huddle: {
      stage: () => snowAt(250) + flakes([[60, 164], [124, 176], [222, 160], [300, 180], [338, 218], [36, 214]]) + pengKid(96, 226, 0.86, "cold") + pengKid(182, 230, 0.86, "cold") + pengKid(266, 226, 0.86, "cold") + ask(330, 254, 1.4),
      guess: { hug: () => snowAt(44) + crowd(0, 12, 0.92), fire: () => snowAt(36) + pengKid(-24, 10, 0.78) + pic("campfire", 22, 18, 60), sweater: () => snowAt(42) + sweatered(0, 6, 1.2) },
      reveal: () => snowAt(126) + flakes([[36, 24], [110, 18], [260, 22], [340, 40]]) + move("ex-slide", pengKid(72, 98, 0.8) + pengKid(116, 84, 0.72), 0.2, -40, 0) + crowd(188, 84, 1.24) + move("ex-slide", pengKid(262, 84, 0.72) + pengKid(306, 98, 0.8), 0.2, 40, 0) + move("ex-pop", heart(188, 22, 1.6), 1.1),
    },
    giraffecalf: {
      stage: () => sky(262) + pic("giraffe", 132, 214, 126) + question(224, 164, 80, 100),
      guess: { adult: () => grown(0, 2, 0.94), cat: () => pic("cat", 0, 32, 52), house: () => pic("building", 0, 0, 122) },
      reveal: () => sky(136) + pic("giraffe", 88, 76, 138) + move("ex-rise", pic("giraffe", 210, 94, 92), 0.4) + grown(300, 94, 0.72) + move("ex-long", highLine(44, 176, 338), 1.1),
    },
    joey: {
      stage: () => sky(262) + pic("kangaroo", 128, 210, 130) + question(216, 190, 90, 66),
      guess: { bean: () => palmUp(4, 6, 0.96, oneSweet(8, -8, 0.8)), ball: () => pic("basketball", 0, 0, 92), dog: () => pic("dog", 0, 0, 98) },
      reveal: () => sky(134) + palmUp(120, 78, 1.5, pinkJoey(-8, -8, 0.78) + move("ex-pop", oneSweet(26, -6, 0.6), 0.6)) + arrow(206, 74, 228, 74) + move("ex-pop", pic("kangaroo", 292, 72, 122), 1),
    },
    crocmom: {
      stage: () => `${ground(200, "#ecd9a0")}<rect x="-400" y="-300" width="1200" height="500" fill="#dff1fb"/>` + `<path d="M268 206 C290 230 330 226 400 232 V400 H240 C250 330 240 240 268 206Z" fill="#8fc9ee" ${pen(2.4)}/>` + pic("crocodile", 104, 200, 128) + crocKid(196, 250, 0.9) + crocKid(118, 266, 0.9) + ask(232, 186, 1.7),
      guess: { mouth: () => crocHead(4, 0, 0.62, crocKid(-24, 8, 0.7)), basket: () => crocKid(0, -20, 0.86) + pic("basket", 0, 14, 92), cart: () => crocKid(4, -12, 0.94) + `<path d="M-40 -34 L-30 6 H34 L40 -8" ${pen(4.4)} fill="none"/><path d="M-30 6 H34 V18 H-26Z" fill="${RED}" ${pen(2.8)}/>` + wheel(-16, 30, 11) + wheel(22, 30, 11) },
      reveal: () => `${ground(116, "#ecd9a0")}<rect x="-400" y="-300" width="1200" height="416" fill="#dff1fb"/><path d="M-60 104 C30 104 96 112 110 160 H-60Z" fill="#8fc9ee" ${pen(2.4)}/>` + move("ex-slide", crocHead(222, 66, 1.36, crocKid(-26, 6, 0.8) + crocKid(-50, 12, 0.56)), 0.3, 70, 0) + move("ex-show", arrow(120, 96, 84, 116, 7), 1.2),
    },
    firstbreath: {
      stage: () => wash("#dff1fb") + deepSea(166) + dolph(112, 214, 1.1) + dolph(232, 246, 0.62) + ask(310, 218, 2),
      guess: { up: () => wash("#dff1fb") + waterLine(6) + arrow(0, 52, 0, -26, 8), deep: () => wash("#4c88b8") + `<path d="M-70 40 Q0 24 70 40 V90 H-70Z" fill="#c4ad7c" ${pen(2.4)}/>` + weed(-22, 14, 1) + pic("starfish", 26, 36, 32) + arrow(18, -56, 18, -16, 7), beach: () => seaAt(-20) + `<path d="M-60 6 Q0 -8 60 6 V70 H-60Z" fill="#f5dfb0" ${pen(2.4)}/>` + pic("shell", -18, 34, 34) + pic("starfish", 22, 40, 30) },
      reveal: () => wash("#dff1fb") + move("ex-walk", dolph(196, 62, 0.72, 24), 0.3, -10, 74) + `${deepSea(78)}` + dolph(92, 108, 0.94) + move("ex-show", airOf(96, 34, 0.6) + arrow(124, 34, 146, 38, 4), 1.5) + move("ex-show", arrow(196, 138, 196, 100, 6), 0.8),
    },
    bounce: {
      guess: { ball: () => pic("basketball", 0, 0, 122), bag: () => sandBag(0, 0, 1.7) },
      reveal: () => room(120) + hops("M40 30 Q60 120 62 122 Q84 20 104 20 Q124 20 142 122 Q152 60 164 52") + move("ex-float", pic("basketball", 104, 34, 58), 0) + sandBag(252, 102, 0.9) + move("ex-pop", heldBall(322, 62, 0.86), 0.9),
    },
    heavyball: {
      guess: { bowling: () => bowlBall(0, 0, 1.12), tennis: () => at(0, 0, 1, `<circle r="26" fill="#d6e85a" ${pen(3)}/><path d="M-22 -13 C-8 -6 -8 8 -21 15 M22 -13 C8 -6 8 8 21 15" stroke="#fff" stroke-width="3.400" fill="none"/>`), pingpong: () => at(0, 0, 1, `<circle r="17" fill="#fff" ${pen(3)}/><path d="M-9 -4 q3 -6 9 -7" stroke="#d5dce4" stroke-width="3" fill="none" stroke-linecap="round"/>`) },
      reveal: () => room(136) + scaleOf(120, 92, bowlBall(-54, -4, 0.62), `<circle cx="54" cy="-37" r="10" fill="#fff" ${pen(2.4)}/>`) + `<circle cx="284" cy="66" r="40" fill="#fff" ${pen(3)}/><circle cx="284" cy="66" r="33" fill="#eaf6fd" stroke="#8fc9ee" stroke-width="2.600" stroke-dasharray="6 5"/>` + move("ex-show", at(284, 66, 0.62, breeze), 0.7),
    },
    warmup: {
      stage: () => sky(226) + pic("running-track", 266, 210, 116) + child("me", 86, 192, 1.16, { mood: "smile" }) + ask(154, 186, 1.8),
      guess: { stretch: () => child("me", 0, -14, 1.02, { mood: "happy", l: [-34, 2], r: [34, 2], legs: "M-8 44 L-20 58 M8 44 L20 58" }), eat: () => child("me", 0, -26, 0.86, { mood: "happy", l: [-20, 34], r: [20, 34] }) + pic("hamburger", -24, 32, 48) + pic("cake", 24, 32, 48), sleep: () => pic("bed", 0, 4, 104) + zzz(20, -38, 1) },
      reveal: () => sky(112) + move("ex-bob", child("me", 80, 50, 1.1, { mood: "happy", l: [-34, 2], r: [34, 2], legs: "M-8 44 L-20 58 M8 44 L20 58" }), 0) + move("ex-show", heatUp(132, 62, 0.8), 0.6) + arrow(160, 74, 184, 74) + move("ex-slide", runner(268, 78, 1.1), 0.9, -40, 0),
    },
    sipwater: {
      stage: () => sky(250) + sunBall(66, 172, 14) + child("me", 180, 192, 1.3, { mood: "sleepy" }) + drops([[150, 176], [212, 172], [144, 204], [220, 206], [156, 230]]) + ask(292, 190, 2),
      guess: { water: () => at(0, 0, 1, `<path d="M-24 -38 H24 L19 40 H-19Z" fill="#fff" ${pen(3)}/><path d="M-21 -14 H21 L18 37 H-18Z" fill="#8fc9ee"/><path d="M-24 -38 H24 L19 40 H-19Z" fill="none" ${pen(3)}/>`), soysauce: () => pic("soy-sauce", 0, 0, 98), paint: () => at(0, 0, 1, `<path d="M-13 -46 H13 V-32 H-13Z" fill="#7cc06a" ${pen(2.8)}/><path d="M-12 -32 H12 C24 -22 24 -14 24 -6 V42 H-24 V-6 C-24 -14 -24 -22 -12 -32Z" fill="${RED}" ${pen(3)}/><rect x="-19" y="-4" width="38" height="34" rx="4" fill="#fff6e6" ${pen(2)}/>${pic("chili", 0, 13, 32)}`) },
      reveal: () => sky(126) + child("me", 96, 52, 1.12, { mood: "happy", r: [24, 8] }) + glassSmall(128, 56, 0.6) + move("ex-show", drops([[60, 40], [56, 70], [132, 100]]), 0.2) + arrow(166, 74, 190, 74) + move("ex-pop", strongKid(270, 62, 1.1), 0.8),
    },
    baton: {
      stage: () => `${wash("#dff1fb")}<rect x="-400" y="232" width="1200" height="200" fill="#e8896b"/><path d="M-400 252 H800 M-400 274 H800" stroke="#fff" stroke-width="3"/>` + runner(104, 208, 1) + child("mei", 268, 196, 1.02, { mood: "happy", l: [-34, 18], run: true }) + question(156, 180, 60, 50),
      guess: { baton: () => at(0, 0, 1, `<g transform="rotate(-32)"><rect x="-44" y="-10" width="88" height="20" rx="8" fill="${YELLOW}" ${pen(3)}/><path d="M-18 -10 V10 M18 -10 V10" stroke="${RED}" stroke-width="7"/></g>`), shoe: () => pic("shoes", 0, 0, 98), cap: () => pic("baseball-cap", 0, 0, 98) },
      reveal: () => `${wash("#dff1fb")}<rect x="-400" y="106" width="1200" height="200" fill="#e8896b"/><path d="M-400 122 H800 M-400 140 H800" stroke="#fff" stroke-width="3"/>` + pic("relay-baton", 96, 62, 124) + arrow(166, 70, 188, 70) + move("ex-slide", child("mei", 270, 56, 1.1, { mood: "happy", run: true, l: [-26, 26], r: [28, 20], tilt: 10 }) + at(300, 78, 0.5, `<rect x="-30" y="-9" width="60" height="18" rx="7" fill="${YELLOW}" ${pen(4)}/>`, -34) + dash(212, 78, 1, 1), 0.7, -50, 0),
    },
    flatball: {
      stage: () => room(250) + softBall(176, 228, 1.2) + `<path d="M176 160 V186" stroke="${GOLD}" stroke-width="7" stroke-linecap="round"/>` + arrow(176, 160, 176, 192, 7) + ask(272, 190, 2),
      guess: { low: () => room(46) + softBall(0, 26, 0.92) + hops("M-52 44 Q-44 22 -36 24"), high: () => room(50) + softBall(8, -34, 0.8) + hops("M-46 48 Q-40 -30 -28 -40") + arrow(56, 30, 56, -40, 6) },
      reveal: () => room(122) + softBall(74, 102, 0.94) + arrow(130, 90, 152, 90) + move("ex-pop", pic("air-pump", 196, 84, 84), 0.5) + move("ex-show", arrow(244, 90, 262, 90), 0.8) + move("ex-float", pic("basketball", 310, 72, 62), 0.9),
    },
    goalie: {
      stage: () => sky(208, "#a9d68f") + goal(186, 206, 1.2) + pic("soccer-ball", 186, 210, 52) + ask(312, 188, 2),
      guess: { keeper: () => goal(0, -8, 0.94) + child("me", 0, -14, 1, { mood: "happy", l: [-30, -6], r: [30, -6] }) + mitts(0, -14, 1), player: () => ground(46, "#a9d68f") + child("an", -14, -16, 1.04, { mood: "happy", legs: "M-7 44 V60 M7 44 L26 52" }) + pic("soccer-ball", 40, 40, 34) },
      reveal: () => sky(92, "#a9d68f") + `<path d="M40 142 L70 98 H300 L330 142" stroke="#fff" stroke-width="5" fill="${YELLOW}" fill-opacity=".45"/>` + goal(186, 62, 1.2) + move("ex-slide", child("me", 176, 50, 0.94, { mood: "happy", l: [-10, -20], r: [30, -14] }) + mittAt(186, 28) + mittAt(204, 37), 0.4, -50, 0) + move("ex-blow", pic("soccer-ball", 198, 22, 32), 0.2, 130, 100),
    },
    medal: {
      guess: { gold: () => medalOf(0, 0, 1, "#f6c945"), silver: () => medalOf(0, 0, 1, "#d5dbe3"), bronze: () => medalOf(0, 0, 1, "#cf8a55") },
      reveal: () => wash("#fdf3e2") + `<path d="M130 84 H226 V160 H130Z" fill="#fff" ${pen(3)}/><path d="M36 106 H130 V160 H36Z" fill="#fff" ${pen(3)}/><path d="M226 118 H320 V160 H226Z" fill="#fff" ${pen(3)}/>` + at(178, 116, 1, numeral(1)) + at(83, 127, 0.8, numeral(2)) + at(273, 134, 0.62, numeral(3)) + child("mei", 83, 58, 0.74, { mood: "happy" }) + child("bro", 273, 70, 0.74, { mood: "happy" }) + move("ex-slide", child("me", 178, 32, 0.8, { mood: "happy", l: [-28, 0], r: [28, 0] }), 0.3, 0, 40) + move("ex-pop", medalOf(178, 60, 0.24, "#f6c945") + medalOf(83, 84, 0.22, "#d5dbe3") + medalOf(273, 96, 0.22, "#cf8a55"), 1),
    },
    tug: {
      stage: () => sky(232) + pic("tug-of-war", 180, 210, 152) + ask(316, 182, 1.9),
      guess: { back: () => tugger(-8, 0, 0.84, "back"), front: () => tugger(-20, 2, 0.84, "front"), jump: () => tugger(-20, 6, 0.84, "jump") },
      reveal: () => sky(118) + move("ex-slide", tugger(110, 66, 1.1, "back") + `<path d="M186 86 H400" stroke="${LINE}" stroke-width="10"/><path d="M186 86 H400" stroke="#e0b98a" stroke-width="5.500" stroke-dasharray="8 3"/>`, 0.2, 40, 0) + move("ex-show", arrow(330, 40, 262, 40, 8) + arrow(134, 128, 162, 136, 5), 1),
    },
    blowout: {
      stage: () => wash("#dff1fb") + waterLine(178) + swimFace(176, 224, 1.3, "none") + ask(270, 226, 2),
      guess: { out: () => wash("#8fc9ee") + swimFace(-10, -4, 0.98, "out"), in: () => wash("#8fc9ee") + swimFace(0, -8, 0.98, "in"), drink: () => wash("#8fc9ee") + swimFace(0, -8, 0.98, "drink") },
      reveal: () => wash("#dff1fb") + waterLine(70) + move("ex-show", swimFace(94, 104, 0.96, "out"), 0.1) + arrow(160, 84, 186, 62) + move("ex-slide", child("me", 232, 40, 0.94, { mood: "happy" }), 0.6, 0, 40) + `<svg x="196" y="70" width="80" height="90" viewBox="196 70 80 90">${waterLine(70)}</svg>` + move("ex-show", airOf(184, 24, 0.36), 1) + pic("mom", 318, 62, 86) + `<svg x="276" y="78" width="90" height="80" viewBox="276 78 90 80">${waterLine(84)}</svg>`,
    },
    shuttle: {
      stage: () => sky(262) + racketOf(92, 208, 1.06, 24) + birdie(206, 216, 0.9, 0) + `<path d="M146 236 Q170 252 190 250" stroke="#8fc3ea" stroke-width="4" fill="none" stroke-linecap="round"/>` + arrow(252, 214, 318, 196, 7) + ask(320, 246, 1.6),
      guess: { cork: () => birdie(6, 0, 1.06, -90) + arrow(34, 40, 66, 40, 6), skirt: () => birdie(-6, 0, 1.06, 90) + arrow(34, 40, 66, 40, 6) },
      reveal: () => sky(134) + racketOf(56, 84, 0.86, 24) + move("ex-show", birdie(108, 74, 0.6, 90), 0.1) + move("ex-show", birdie(166, 58, 0.6, 180), 0.5) + move("ex-show", birdie(226, 54, 0.6, -90), 0.9) + hops("M112 40 Q170 6 226 26") + move("ex-slide", birdie(300, 72, 0.9, -78), 1.2, -40, -14),
    },
    runup: {
      stage: () => sky(232, "#e8896b") + sandPit(212, 246, 200) + child("me", 92, 190, 1, { mood: "smile" }) + child("mei", 156, 190, 1, { mood: "smile" }) + ask(282, 196, 2),
      guess: { run: () => dash(-74, 8, 1, 1.1) + runner(-14, 12, 0.9) + hops("M20 -28 Q46 -58 70 -20") + arrow(66, -28, 72, -14, 5), stand: () => child("mei", -18, -10, 0.98, { mood: "smile" }) + hops("M10 -34 Q30 -58 46 -20") + arrow(42, -28, 48, -14, 5) },
      reveal: () => sky(74, "#e8896b") + `<rect x="150" y="94" width="400" height="22" fill="#f5dfb0" ${pen(2)}/><rect x="150" y="122" width="400" height="22" fill="#f5dfb0" ${pen(2)}/>` + hops("M152 96 Q220 10 318 88") + hops("M152 128 Q180 92 212 122") + move("ex-walk", child("me", 316, 60, 0.7, { mood: "happy", l: [-28, 0], r: [28, 0] }), 0.3, -280, 0) + move("ex-slide", child("mei", 214, 92, 0.7, { mood: "smile" }), 0.6, -60, 0) + dash(48, 74, 1, 1.2),
    },
  };
  return ART;
});
