(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreArtParts = Object.assign(root.BOBO.exploreArtParts || {}, { dino: factory });
})(typeof globalThis !== "undefined" ? globalThis : this, function (kit) {
  // The pictures for js/explore-parts/dino.js. kit: everything js/explore-art.js draws with.
  const {
    LINE, GOLD, RED, YELLOW, round, pen, at, pic, move, arrow, no, same, question, ground, drops, steam,
    stone, twice, SOIL, ice, paint, SKIN, night, twinkle, puffs, cloudOf, bigLeaf, child, heart, ask, bang,
    table, wash, closeUp, seaAt, thermo, beatOf, shirtOf, scentOf, ring, earthOf, flyRock, zzz, foamOn,
    barberOf, sideCar, flame, WOOD, room, tick, noteOf,
  } = kit;
  const CREAM = "#fff6e6";

  // ---------- 恐龍 ----------
  // Limbs (a line and how thick) and bodies (an ellipse) that melt into one shape with one outline.
  const whole = (fill, limbs, bodies) => limbs.map(([d, w]) => `<path d="${d}" stroke="${LINE}" stroke-width="${w + 5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("")
    + bodies.map((a) => `<ellipse ${a} fill="${LINE}" stroke="${LINE}" stroke-width="5"/>`).join("")
    + limbs.map(([d, w]) => `<path d="${d}" stroke="${fill}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("")
    + bodies.map((a) => `<ellipse ${a} fill="${fill}"/>`).join("");
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 2.6}" fill="#4a3a32"/>`;
  const cheek = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.6" fill="#f7a8a8"/>`;
  const grin = (x, y, d) => `<path d="M${x} ${y} q${d * 5} 5 ${d * 10} 0" stroke="#4a3a32" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  // The one with the long neck, its head up on the right.
  const longOne = (x, y, s) => at(x, y, s, whole("#8ec7b2", [["M22 8 C40 -8 34 -44 44 -72", 15], ["M-34 12 C-56 12 -64 26 -78 30", 9], ["M-22 26 V50 M-6 28 V50 M14 28 V50 M28 24 V50", 12]], ['cx="-2" cy="14" rx="38" ry="24"', 'cx="50" cy="-76" rx="16" ry="10"'])
    + eye(52, -79) + grin(56, -72, 1) + cheek(50, -71) + `<path d="M-24 2 q6 -8 14 -9 M-2 -4 q8 0 14 5" stroke="#6fae9a" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  // Three horns seen from the front; how many: 3, 1 or 0.
  const horn = (x, y, w, h, turn) => at(x, y, 1, `<path d="M${-w} 4 Q0 ${-h * 0.4} 0 ${-h} Q${w * 0.8} ${-h * 0.5} ${w} 4 Q0 9 ${-w} 4Z" fill="${CREAM}" ${pen(2.6)}/>`, turn);
  const hornFace = (x, y, s, n) => at(x, y, s, `${[-62, -40, -18, 0, 18, 40, 62].map((a) => `<circle cx="${round(46 * Math.sin((a * Math.PI) / 90))}" cy="${round(-6 - 44 * Math.cos((a * Math.PI) / 90))}" r="9" fill="#f6c453" ${pen(2.4)}/>`).join("")}<path d="M-46 10 C-60 -64 60 -64 46 10Z" fill="#f6a96b" ${pen(3)}/>`
    + `<path d="M-32 0 C-34 -26 34 -26 32 0 C32 22 18 26 12 40 Q0 52 -12 40 C-18 26 -32 22 -32 0Z" fill="#fbc58f" ${pen(3)}/>${eye(-15, 4, 3.4)}${eye(15, 4, 3.4)}${cheek(-21, 13)}${cheek(21, 13)}<path d="M-9 33 q9 7 18 0" stroke="#4a3a32" stroke-width="2.2" fill="none" stroke-linecap="round"/>${n === 3 ? horn(-19, -11, 9, 54, -24) + horn(19, -11, 9, 54, 24) : ""}${n > 0 ? horn(0, 18, 7, n === 3 ? 19 : 26, 0) : ""}`);
  // The same one from the side, for the ones who cannot reach.
  const hornSide = (x, y, s) => at(x, y, s, `<path d="M8 -8 C4 -44 24 -52 34 -40 L36 6Z" fill="#f6c453" ${pen(2.8)}/>` + whole("#f6a96b", [["M-36 14 C-50 14 -56 24 -64 28", 9], ["M-24 24 V46 M-8 26 V46 M8 26 V46 M20 22 V46", 11]], ['cx="-6" cy="12" rx="36" ry="22"', 'cx="42" cy="2" rx="19" ry="14"'])
    + horn(40, -8, 5, 24, 28) + horn(55, -4, 4, 13, 30) + eye(42, 0) + cheek(38, 8) + grin(46, 9, 1));
  const plateSide = (x, y, s) => at(x, y, s, [[-34, 0, 12], [-18, -10, 16], [0, -14, 19], [18, -9, 15], [32, 2, 10]].map(([a, b, h]) => `<path d="M${a - 9} ${b + 8} L${a} ${b - h} L${a + 9} ${b + 8}Z" fill="#f48f9b" ${pen(2.4)}/>`).join("")
    + whole("#b79be0", [["M-34 18 C-50 18 -56 12 -66 6", 9], ["M-24 28 V46 M-8 30 V46 M10 30 V46 M24 26 V46", 11]], ['cx="0" cy="16" rx="38" ry="20"', 'cx="47" cy="22" rx="16" ry="10"']) + eye(50, 19) + cheek(46, 27) + grin(53, 25, 1));
  // The big meat eater from the side, looking right: a big head, a big tail, small arms.
  const TEETH = {
    big: [0, 1, 2, 3, 4].map((i) => `<path d="M${15 + i * 9} -43 l4.500 12 l4.500 -12Z" fill="#fff" ${pen(1.4)}/>`).join(""),
  };
  const rex = (x, y, s, o) => at(x, y, s, whole("#8fbf6f", [["M-20 14 C-44 16 -56 4 -78 6", 15], ["M-4 26 L4 40 L-4 54 H8", 13], ["M-20 26 L-26 40 L-20 54 H-10", 13], ["M4 6 C10 -10 10 -24 8 -38", 26]], ['cx="-8" cy="12" rx="28" ry="24"', 'cx="26" cy="-47" rx="34" ry="19"'])
    + `<path d="M12 -43 H60 Q54 -30 14 -33Z" fill="#a8423f" ${pen(2.2)}/>${TEETH.big}` + eye(26, -56, 3.4) + cheek(14, -49)
    + `<path d="M18 4 q11 0 13 6 l5 -3 M31 10 l3 5" stroke="${LINE}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 4 q11 0 13 6 l5 -3 M31 10 l3 5" stroke="#a9d48c" stroke-width="4.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + (o === "sad" ? `<path d="M34 -60 l-10 -4" ${pen(2.6)}/>` : "") + [[-30, 0], [-16, -4], [-24, 14]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="5" ry="4" fill="#6fa352"/>`).join(""));
  const look = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ee7b1c" stroke-width="5.500"/>`;
  // A mouth seen close, by the kind of teeth in it.
  const jaws = (x, y, s, kind) => at(x, y, s, `<path d="M-46 -34 Q0 -52 46 -34 Q56 0 46 34 Q0 50 -46 34 Q-56 0 -46 -34Z" fill="#8fbf6f" ${pen(3)}/><path d="M-37 -22 Q0 -34 37 -22 Q44 0 37 22 Q0 32 -37 22 Q-44 0 -37 -22Z" fill="#a8423f" ${pen(2.4)}/><path d="M-20 20 Q0 4 20 20 Q0 28 -20 20Z" fill="#f2948b"/>`
    + (kind === "none" ? "" : Array.from({ length: kind === "big" ? 4 : 9 }, (_, i) => { const w = kind === "big" ? 8.5 : 2; const a = kind === "big" ? -27 + i * 18 : -32 + i * 8; const h = kind === "big" ? 25 : 8; return `<path d="M${a - w} -26 Q${a - w} ${-26 + h * 0.6} ${a} ${-26 + h} Q${a + w} ${-26 + h * 0.6} ${a + w} -26Z M${a - w} 25 Q${a - w} ${25 - h * 0.5} ${a} ${25 - h * 0.85} Q${a + w} ${25 - h * 0.5} ${a + w} 25Z" fill="#fff" ${pen(kind === "big" ? 2 : 1.2)}/>`; }).join("")));
  const track = (x, y, s, turn) => at(x, y, s, `<path d="M-5 16 Q-10 4 -17 -8 Q-10 -10 -5 -1 Q-5 -14 0 -24 Q5 -14 5 -1 Q10 -10 17 -8 Q10 4 5 16 Q0 21 -5 16Z" fill="#a9855f" ${pen(2)}/>`, turn);
  // An egg with spots, whole or with a small one looking out.
  const spotEgg = (x, y, s) => at(x, y, s, `<path d="M0 -36 C22 -36 32 4 28 20 C24 38 -24 38 -28 20 C-32 4 -22 -36 0 -36Z" fill="#fdf0cf" ${pen(2.8)}/>${[[-9, -12, 6], [11, -4, 5], [-14, 12, 5], [6, 18, 6]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#a8d5b5"/>`).join("")}`);
  const nestOf = (x, y, s) => at(x, y, s, `<path d="M-48 8 Q0 26 48 8 Q44 36 0 36 Q-44 36 -48 8Z" fill="#c98d5b" ${pen(2.8)}/><path d="M-36 20 l22 8 M36 20 l-22 8 M-10 32 l22 -6" stroke="#8b6246" stroke-width="2.600" stroke-linecap="round"/>`);
  // Layers of soil, with something lying in them.
  const deep = (y, inner) => `<rect x="-400" y="${y}" width="1200" height="600" fill="#d9b48c"/><rect x="-400" y="${y + 38}" width="1200" height="600" fill="#c49a6e"/><rect x="-400" y="${y + 84}" width="1200" height="600" fill="#ab8159"/><path d="M-400 ${y} H800" stroke="#7cc06a" stroke-width="7"/>${inner || ""}`;
  // A tree higher than the ones in the garden.
  const highTree = (x, y, h) => `${twice(`M${x} ${y} V${y - h}`, "#c98d5b", 13, 8)}<path d="M${x - 34} ${y - h + 10} a18 18 0 0 1 2 -34 a26 26 0 0 1 48 -4 a19 19 0 0 1 8 38 Z" fill="#7cc06a" ${pen(2.6)}/>`;
  const softBrush = (x, y, s, turn) => at(x, y, s, `<rect x="-7" y="-46" width="14" height="42" rx="7" fill="#e8745a" ${pen(2.6)}/><rect x="-13" y="-8" width="26" height="13" rx="3" fill="#c9d3dd" ${pen(2.4)}/><path d="M-13 5 H13 L10 32 Q0 38 -10 32Z" fill="#f7dfae" ${pen(2.4)}/><path d="M-5 8 V32 M1 8 V33 M7 8 V31" stroke="#d9a877" stroke-width="2"/>`, turn);
  // Its long hair, seen close.
  const longFur = (x, y, s) => closeUp("woolly-mammoth", x, y, 92 * s, 0.62, 0.46, 2.7);
  const people = (x, y, s) => child("me", x - 26 * s, y, 0.62 * s, { mood: "happy" }) + child("mei", x, y, 0.62 * s, { mood: "happy" }) + child("an", x + 26 * s, y, 0.62 * s, { mood: "happy" });
  const oldTree = (x, y, s) => at(x, y, s, `${twice("M0 30 C3 10 -3 -8 2 -24", "#c98d5b", 11, 6.500)}${[-60, -20, 20, 60, 100, -100].map((a) => `<path d="M2 -24 q14 -16 32 -6 q-16 0 -32 6z" fill="#7cc06a" ${pen(2)} transform="rotate(${a} 2 -24)"/>`).join("")}`);
  const longAgo = (y) => `<rect x="-400" y="-300" width="1200" height="${y + 300}" fill="#fdebd0"/>${ground(y)}`;

  // ---------- 古時候 ----------
  // Something that was not there yet: the picture with a red line through it.
  const noneOf = (name, x, y, w) => pic(name, x, y, w, 0.55) + no(x, y, w * 0.44);
  const board = (x, y, s, inner) => at(x, y, s, `<rect x="-26" y="-44" width="52" height="92" rx="5" fill="${WOOD}" ${pen(2.8)}/><rect x="-19" y="-28" width="38" height="66" fill="#f0cb95" ${pen(2)}/>${[-20, -10, 0, 10, 20, 30].map((b) => `<path d="M-17 ${b} q8 6 17 0 t17 0" stroke="#b9803f" stroke-width="3" fill="none"/>`).join("")}${inner || ""}`);
  const rubbed = (x, y, s) => board(x, y, s, `<path d="M-34 -14 Q-10 -26 10 -16 Q32 -22 36 -4 Q30 16 6 12 Q-20 20 -34 2Z" fill="#8fc3ea" ${pen(2.6)}/>`) + at(x, y, s, `${twice("M-52 -34 L-22 -12", "#f6c453", 17, 11)}${twice("M52 -34 L24 -10", "#f6c453", 17, 11)}<circle cx="-19" cy="-9" r="9.500" fill="${SKIN}" ${pen(2.4)}/><circle cx="21" cy="-7" r="9.500" fill="${SKIN}" ${pen(2.4)}/>`) + foamOn(x - 6 * s, y + 24 * s, 0.9 * s);
  const blowsOn = () => child("me", -24, 4, 0.92, { mood: "shout" }) + puffs(-2, 8, 1) + shirtOf(36, 8, 0.52);
  const cartOf = (x, y, s) => at(x, y, s, `<path d="M-44 -18 H34 V8 H-44Z" fill="${WOOD}" ${pen(3)}/><path d="M-44 -5 H34" ${pen(2)}/><path d="M34 0 H84" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/><path d="M34 0 H84" stroke="${WOOD}" stroke-width="3.600" stroke-linecap="round"/>${[-30, -14, 2, 18].map((a) => `<path d="M${a} -18 l-8 -30 M${a + 8} -18 l4 -32" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/><path d="M${a} -18 l-8 -30 M${a + 8} -18 l4 -32" stroke="#8a5a9a" stroke-width="4" stroke-linecap="round"/>`).join("")}<circle cx="-6" cy="14" r="20" fill="#f0cb95" ${pen(3)}/><path d="M-6 -6 V34 M-26 14 H14 M-20 0 L8 28 M8 0 L-20 28" ${pen(2.2)}/><circle cx="-6" cy="14" r="5" fill="${LINE}"/>`);
  // The stove of bricks with a big pan on it; inner: what is in the hole.
  const brickStove = (x, y, s, inner) => at(x, y, s, `<rect x="-52" y="-10" width="104" height="58" rx="4" fill="#d98a66" ${pen(3)}/><path d="M-52 8 H52 M-52 28 H52 M-26 -10 V8 M26 -10 V8 M-40 8 V28 M40 8 V28 M-36 28 V48 M36 28 V48" stroke="#b06a4a" stroke-width="2.400"/><path d="M-22 48 V26 a22 20 0 0 1 44 0 V48Z" fill="#4a3a32" ${pen(2.8)}/>${inner || ""}<path d="M-46 -12 H46 Q38 6 0 6 Q-38 6 -46 -12Z" fill="#59606e" ${pen(2.8)}/><path d="M-36 -14 Q0 -44 36 -14Z" fill="#c98d5b" ${pen(2.8)}/><circle cx="0" cy="-33" r="5" fill="#8b6246" ${pen(2)}/>`);
  const strips = (x, y, s, n) => at(x, y, s, `${Array.from({ length: n || 6 }, (_, i) => `<rect x="${-36 + i * 12}" y="-38" width="11" height="78" rx="2" fill="#dcc77c" ${pen(2)}/>${[-28, -18, -4, 6].map((b, k) => `<path d="M${-34 + i * 12} ${b + (i % 2) * 3} h7 M${-30.5 + i * 12} ${b - 3 + (i % 2) * 3} v${k % 2 ? 8 : 6}" stroke="#4a3a32" stroke-width="1.700" stroke-linecap="round"/>`).join("")}`).join("")}<path d="M-38 -12 H36 M-38 20 H36" stroke="#b5533c" stroke-width="3" stroke-dasharray="7 3"/>`);
  const bareFish = (x, y, s, dry) => at(x, y, s, `<path d="M-30 0 Q0 -26 28 0 L46 -14 V14 L28 0 Q0 26 -30 0Z" fill="${dry ? "#d9b98a" : "#f6a96b"}" ${pen(2.6)}/>${dry ? `<path d="M-19 6 l6 5 M-19 11 l6 -5" ${pen(2)}/>` : eye(-17, -3)}${dry ? [[-6, -8], [4, 2], [-4, 8], [14, -5], [12, 8]].map(([a, b]) => `<rect x="${a}" y="${b}" width="4" height="4" fill="#fff" stroke="#b9a48f" stroke-width="1"/>`).join("") : `<path d="M-4 -8 q6 8 0 16 M8 -6 q5 6 0 12" stroke="#e08a4a" stroke-width="2.200" fill="none"/>`}`);
  const hung = (x, y, s) => at(x, y, s, `<path d="M-50 -30 H50" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/><path d="M-50 -30 H50" stroke="${WOOD}" stroke-width="3" stroke-linecap="round"/>${[-24, 24].map((a) => `<path d="M${a} -30 V-14" ${pen(2)}/>${at(a, 18, 0.72, bareFish(0, 0, 1, true), 90)}`).join("")}`);
  // A stick in the ground on a round of stone, and where its shadow falls (0: left, 1: middle, 2: right).
  // Without the paper that the picture of the word has: the question is about a time before paper.
  const brushAndInk = (x, y, s) => at(x, y, s, `<rect x="-52" y="4" width="58" height="38" rx="7" fill="#5f6678" ${pen(2.8)}/><ellipse cx="-23" cy="23" rx="20" ry="12" fill="#2d2a2e" ${pen(2.4)}/><ellipse cx="-30" cy="19" rx="6" ry="2.600" fill="#8b8b8b"/>`) + at(x + 24 * s, y - 2 * s, s, `<rect x="-6" y="-56" width="12" height="60" rx="5" fill="#e9c987" ${pen(2.6)}/><path d="M-6 -36 H6 M-6 -16 H6" ${pen(1.800)}/><rect x="-9" y="2" width="18" height="11" rx="3" fill="#c79a5b" ${pen(2.4)}/><path d="M-9 13 H9 Q13 26 0 46 Q-13 26 -9 13Z" fill="#fff6e6" ${pen(2.4)}/><path d="M-10 25 Q0 19 10 25 Q8 35 0 46 Q-8 35 -10 25Z" fill="#2d2a2e"/>`, 24);
  // The shadow falls away from the sun, long when the sun is low and short when it is high.
  const stickDial = (x, y, s, when) => at(x, y, s, `<ellipse cx="0" cy="20" rx="46" ry="19" fill="#d5d9df" ${pen(2.8)}/>${[[-36, 20], [-22, 32], [0, 36], [22, 32], [36, 20]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.600" fill="#7d8794"/>`).join("")}<path d="M0 20 L${[-33, 0, 33][when]} ${[21, 34, 21][when]}" stroke="#6d7684" stroke-width="7" stroke-linecap="round"/>${twice("M0 20 V-22", WOOD, 9, 4.600)}`);

  // ---------- 小偵探 ----------
  const lensOn = (x, y, s) => at(x, y, s, `<circle r="26" fill="#d8effa" opacity=".35"/><circle r="26" fill="none" stroke="${LINE}" stroke-width="8"/><circle r="26" fill="none" stroke="#8d99a8" stroke-width="3.600"/><path d="M19 19 L40 40" stroke="${LINE}" stroke-width="13" stroke-linecap="round"/><path d="M19 19 L40 40" stroke="#c98d5b" stroke-width="7.500" stroke-linecap="round"/>`);
  const breath = (x, y, s) => at(x, y, s, [[0, 0, 7], [12, -4, 9], [26, -2, 11]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="#a9c6dc" stroke-width="2"/>`).join(""));
  // Dressed for the cold: a woolly hat and a scarf.
  const wrapped = (who, x, y, s, color) => child(who, x, y, s, { mood: "rest" }) + at(x, y, s, `<path d="M-18 -4 C-20 -32 20 -32 18 -4Z" fill="${color}" ${pen(2.4)}/><rect x="-21" y="-9" width="42" height="9" rx="4.500" fill="#fff" ${pen(2.2)}/><circle cx="0" cy="-29" r="6" fill="#fff" ${pen(2)}/><path d="M-15 13 Q0 22 15 13 L16 22 Q0 31 -16 22Z" fill="${color}" ${pen(2.2)}/><path d="M6 24 h10 v20 h-10z" fill="${color}" ${pen(2.2)}/>`);
  const quill = (x, y, s, turn) => at(x, y, s, `<path d="M0 -44 C22 -26 20 16 0 34 C-20 16 -22 -26 0 -44Z" fill="#8fc3ea" ${pen(2.6)}/><path d="M0 -36 V52" ${pen(2.6)}/><path d="M0 -14 l12 -9 M0 2 l14 -9 M0 18 l11 -8 M0 -14 l-12 -9 M0 2 l-14 -9 M0 18 l-11 -8" stroke="#5a99c8" stroke-width="2.2" stroke-linecap="round"/>`, turn);
  const shadowOf = (name, x, y, w) => `<image href="img/shadow/${name}.webp" x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}" opacity=".55"/>`;
  // A cloth bag that is open at the front, with what is in it.
  const openBag = (x, y, s, inner) => at(x, y, s, `<path d="M-26 -40 C-26 -78 26 -78 26 -40" fill="none" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path d="M-26 -40 C-26 -78 26 -78 26 -40" fill="none" stroke="#f0b429" stroke-width="5" stroke-linecap="round"/><path d="M-66 -40 H66 L58 50 a8 8 0 0 1 -8 7 H-50 a8 8 0 0 1 -8 -7Z" fill="#fde3b0" ${pen(3)}/>${inner}`);
  const rodOf = (x, y, s) => at(x, y, s, `${twice("M-34 46 L30 -52", "#c98d5b", 9, 4.600)}<path d="M30 -52 Q46 -30 40 6" ${pen(2)} fill="none"/><path d="M40 6 v9 a5 5 0 0 1 -9 1" stroke="#8d99a8" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-16" cy="22" r="8" fill="#8d99a8" ${pen(2.4)}/>`);
  // A flower that hangs down in dry soil, or stands up.
  const flowerPot = (x, y, s, dry) => at(x, y, s, `${dry ? `<path d="M0 8 C-2 -26 6 -46 26 -34 C36 -28 34 -14 33 -8" stroke="${LINE}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M0 8 C-2 -26 6 -46 26 -34 C36 -28 34 -14 33 -8" stroke="#b9b774" stroke-width="4" fill="none" stroke-linecap="round"/>${at(33, 2, 0.8, [0, 72, 144, 216, 288].map((a) => `<ellipse cy="-11" rx="6.500" ry="10" fill="#e3a7b4" ${pen(2)} transform="rotate(${a})"/>`).join("") + `<circle r="6" fill="#d9a92e" ${pen(1.800)}/>`)}<path d="M-1 -12 q-16 4 -20 18 q16 0 20 -18z" fill="#c9c98a" ${pen(2)}/>`
    : `${twice("M0 8 V-38", "#7cc06a", 8, 4)}${at(0, -48, 1, [0, 72, 144, 216, 288].map((a) => `<ellipse cy="-13" rx="8" ry="12" fill="#f7a1bd" ${pen(2)} transform="rotate(${a})"/>`).join("") + `<circle r="7.500" fill="#f6c453" ${pen(2)}/>`)}<path d="M0 -8 q-18 -2 -22 -16 q18 0 22 16 M0 -2 q18 -2 22 -16 q-18 0 -22 16" fill="#9fd48d" ${pen(2)}/>`}<path d="M-28 6 H28 L21 44 H-21Z" fill="#e8745a" ${pen(2.8)}/><path d="M-32 0 H32 V12 H-32Z" fill="#f09478" ${pen(2.6)}/>${dry ? `<path d="M-14 6 l6 -3 l5 4 l8 -4" ${pen(1.800)} fill="none"/>` : ""}`);
  const sand = (y) => `<rect x="-400" y="${y}" width="1200" height="500" fill="#f3deb0"/>`;
  // Bare feet in the sand, one after the other.
  const steps = (x, y, s) => [0, 1, 2, 3].map((i) => at(x + i * 46 * s, y + (i % 2 ? -13 : 13) * s, s, `<g transform="rotate(90) scale(${i % 2 ? 1 : -1} 1)"><path d="M-9 0 C-12 -12 8 -16 10 -4 C11 6 6 10 7 20 C6 30 -8 30 -8 20 C-8 12 -7 8 -9 0Z" fill="#d3b27c" stroke="#a9855f" stroke-width="2"/>${[[-9, -14, 3.4], [-3, -18, 3], [3, -18, 2.600], [8, -15, 2.400], [12, -11, 2]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#d3b27c" stroke="#a9855f" stroke-width="1.600"/>`).join("")}</g>`)).join("");
  // Leaf with a line that shines, or with holes bitten in it.
  const slimeLeaf = (x, y, s, extra) => at(x, y, s, `${bigLeaf(0, 0, 1)}<path d="M-62 22 C-44 -6 -24 26 -4 2 S36 -30 52 -12" stroke="#eaf8ff" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-62 20 C-44 -8 -24 24 -4 0 S36 -32 52 -14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>${[[-48, 0], [-18, 18], [14, -22], [44, -28]].map(([a, b]) => `<path d="M${a} ${b - 7} l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fff" stroke="${GOLD}" stroke-width="1.200"/>`).join("")}${extra || ""}`);
  const bitLeaf = (x, y, s, fill) => at(x, y, s, bigLeaf(0, 0, 1) + [[-52, 12, 11], [-18, -12, 13], [14, 14, 10], [30, -20, 12], [60, -14, 9], [-22, 26, 8]].map(([a, b, r]) => `<path d="M${a - r} ${b} q0 ${-r} ${r * 0.9} ${-r} q${r} ${-r * 0.2} ${r * 1.1} ${r * 0.8} q${r * 0.1} ${r} ${-r * 0.9} ${r * 1.1} q${-r} 0 ${-r * 1.1} ${-r * 0.9}z" fill="${fill || CREAM}" ${pen(2)}/>`).join(""));
  const paw = (x, y, s, turn) => at(x, y, s, `<path d="M0 -2 C9 -2 15 6 13 12 C11 18 4 15 0 15 C-4 15 -11 18 -13 12 C-15 6 -9 -2 0 -2Z" fill="#8b6246"/>${[[-14, -6, 4.600, 6], [-5.500, -14, 5, 6.600], [5.500, -14, 5, 6.600], [14, -6, 4.600, 6]].map(([a, b, c, d]) => `<ellipse cx="${a}" cy="${b}" rx="${c}" ry="${d}" fill="#8b6246"/>`).join("")}`, turn);
  const fallenVase = (x, y, s) => at(x, y, s, `<path d="M-60 26 q30 -14 70 -4 q34 2 34 12 q-52 14 -104 -8z" fill="#bfe3f7" stroke="#8fc9ee" stroke-width="2"/>`) + at(x, y, s, pic("vase", 0, 0, 92), 84);
  const teaOn = (x, y, s, hot) => at(x, y, s, `<ellipse cx="0" cy="26" rx="38" ry="8" fill="#fff" ${pen(2.4)}/><path d="M-28 -14 H28 C28 14 16 24 0 24 C-16 24 -28 14 -28 -14Z" fill="#8fc3ea" ${pen(2.8)}/><path d="M28 -8 q16 0 14 12 q-2 10 -18 9" fill="none" ${pen(4)}/><ellipse cy="-14" rx="28" ry="7" fill="#c9803f" ${pen(2.4)}/>${hot ? steam(0, -26) : ""}`);
  const pouring = () => at(6, -26, 0.62, pic("teapot", 0, 0, 100), 28) + `<path d="M-19 -20 Q-24 0 -20 22" stroke="#c9803f" stroke-width="6" fill="none" stroke-linecap="round"/>` + teaOn(-10, 36, 0.76, false);
  // One board on two blocks with a box on it; how: it bends or stays flat.
  const boardBox = (x, y, s, how) => { const d = how === "bent" ? 22 : 0; return at(x, y, s, `<rect x="-66" y="8" width="16" height="42" fill="#c9d3dd" ${pen(2.6)}/><rect x="50" y="8" width="16" height="42" fill="#c9d3dd" ${pen(2.6)}/><path d="M-70 4 Q0 ${4 + d * 2} 70 4" stroke="${LINE}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M-70 4 Q0 ${4 + d * 2} 70 4" stroke="${WOOD}" stroke-width="7.500" fill="none" stroke-linecap="round"/>${pic("cardboard-box", 0, -26 + d, 66)}`); };
  const waxOf = (x, y, s, h, lit) => at(x, y, s, `<path d="M-13 ${40 - h} H13 V40 H-13Z" fill="#f7a1bd" ${pen(2.6)}/><path d="M-13 ${46 - h} q4 12 8 2 q4 14 9 0 q4 8 9 -2" fill="#fbd3df" ${pen(1.800)}/><path d="M0 ${40 - h} v-8" ${pen(2.6)}/>${lit ? flame(0, 20 - h, 0.84) : ""}<ellipse cx="0" cy="42" rx="26" ry="7" fill="#f6c453" ${pen(2.6)}/>`);
  const stumpOf = (x, y, s, n) => at(x, y, s, `<path d="M-58 -10 V34 Q0 58 58 34 V-10Z" fill="#a9754a" ${pen(3)}/><ellipse cy="-10" rx="58" ry="30" fill="#f0cb95" ${pen(3)}/>${Array.from({ length: n || 5 }, (_, i) => `<ellipse cy="-10" rx="${round(50 - i * (46 / (n || 5)))}" ry="${round(25.5 - i * (23.5 / (n || 5)))}" fill="none" stroke="#b9803f" stroke-width="2.600"/>`).join("")}<circle cy="-10" r="2.400" fill="#b9803f"/>`);
  // Two kinds of finger lines.
  const LINES = {
    ring: [6, 12, 18, 24].map((r) => `<ellipse rx="${r}" ry="${r * 1.25}" fill="none" stroke="#b5533c" stroke-width="2.800"/>`).join(""),
    arch: [-24, -15, -6, 3, 12, 21].map((b) => `<path d="M-23 ${b + 9} Q0 ${b - 15} 23 ${b + 9}" fill="none" stroke="#b5533c" stroke-width="2.800" stroke-linecap="round"/>`).join(""),
  };
  const printOf = (x, y, s, kind) => at(x, y, s, `<ellipse rx="30" ry="37" fill="#fdeedd" ${pen(2.6)}/>${LINES[kind]}`);
  const unlike = (x, y, s) => at(x, y, s, `<path d="M-14 -6 H14 M-14 6 H14 M8 -15 L-8 15" stroke="${GOLD}" stroke-width="5.500" stroke-linecap="round"/>`);
  const darkRoom = () => wash("#4b5270");
  const deadLamp = (x, y, s) => at(x, y, s, `<path d="M0 -40 V-16" ${pen(3)}/><path d="M-26 8 Q-22 -18 0 -18 Q22 -18 26 8Z" fill="#8d99a8" ${pen(2.8)}/><circle cy="13" r="9" fill="#6d7684" ${pen(2.4)}/>`);
  const deadTv = (x, y, s) => at(x, y, s, `<rect x="-38" y="-28" width="76" height="52" rx="6" fill="#59606e" ${pen(3)}/><rect x="-30" y="-21" width="60" height="38" rx="3" fill="#2d3140"/><path d="M-14 24 L-20 36 M14 24 L20 36" ${pen(3.4)}/>`);
  const deadFridge = (x, y, s) => at(x, y, s, `<rect x="-26" y="-48" width="52" height="96" rx="6" fill="#aeb9c6" ${pen(3)}/><path d="M-26 -14 H26 M-17 -34 V-22 M-17 -4 V14" ${pen(3)}/>`);
  const wetGround = (y) => `<rect x="-400" y="${y}" width="1200" height="400" fill="#76808f"/>${[[40, 16, 60], [310, 22, 74], [110, 34, 60], [250, 40, 70]].map(([a, b, w]) => `<ellipse cx="${a}" cy="${y + b}" rx="${w / 2}" ry="6" fill="#8fc9ee" opacity=".7"/>`).join("")}`;
  const dryPatch = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${round(w * 0.12)}" fill="#cfd3d8" stroke="#e9ecef" stroke-width="2.400"/>`;
  const rainCloud = (x, y, s) => cloudOf(x, y, s, true) + drops([[x - 22 * s, y + 36 * s], [x, y + 42 * s], [x + 22 * s, y + 36 * s]]);
  const flourHands = (x, y, s) => pic("dad", x, y, 118 * s) + [-1, 1].map((d) => at(x + d * 46 * s, y + 44 * s, s, `<g transform="scale(${d} 1)">${pic("hand", 0, 0, 58)}</g>${[[-12, -8, 5], [4, -14, 4], [8, 4, 6], [-8, 10, 5], [-2, -2, 6]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="#d9d4c8" stroke-width="1.200"/>`).join("")}`)).join("");

  // ---------- 工作 ----------
  const highHouse = (x, y, s, inner) => at(x, y, s, `<rect x="-30" y="-64" width="60" height="128" fill="#fbd9b8" ${pen(3)}/>${[-52, -22, 8].map((b) => [-20, 4].map((a) => `<rect x="${a}" y="${b}" width="16" height="18" rx="2" fill="#bfe3f7" ${pen(2)}/>`).join("")).join("")}<rect x="-8" y="40" width="16" height="24" fill="#b8683f" ${pen(2.2)}/>${inner || ""}`);
  const ladderOf = (x1, y1, x2, y2, n) => { const dx = 6; return twice(`M${x1 - dx} ${y1} L${x2 - dx} ${y2} M${x1 + dx} ${y1} L${x2 + dx} ${y2} ${Array.from({ length: n }, (_, i) => { const k = (i + 0.5) / n; const a = x1 + (x2 - x1) * k; const b = y1 + (y2 - y1) * k; return `M${round(a - dx)} ${round(b)} H${round(a + dx)}`; }).join(" ")}`, "#c9d3dd", 5.5, 2.200); };
  const toothache = (x, y, s) => child("me", x, y, s, { mood: "cry", r: [15, 6] }) + at(x, y, s, `<circle cx="13" cy="6" r="8" fill="#f27a7a" opacity=".55"/>`) + bang(x + 30 * s, y - 14 * s, 0.7 * s);
  const dentistOf = (x, y, s) => at(x, y, s, pic("doctor", 0, 0, 92) + pic("tooth", 32, 28, 48));
  const stethoOn = (x, y, s) => at(x, y, s, `<path d="M-40 -28 C-44 10 -12 12 -8 -6 C-4 -26 14 -20 20 6" stroke="${LINE}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-40 -28 C-44 10 -12 12 -8 -6 C-4 -26 14 -20 20 6" stroke="#5f7ba6" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="21" cy="12" r="9" fill="#c9d3dd" ${pen(2.6)}/>`);
  const deadLight = (x, y, s) => at(x, y, s, `<path d="M0 34 V66" ${pen(7)}/><rect x="-17" y="-42" width="34" height="78" rx="8" fill="#4a4f5c" ${pen(3)}/>${[-27, -3, 21].map((b) => `<circle cy="${b}" r="8.500" fill="#767d8a" ${pen(1.800)}/>`).join("")}`);
  const keeperOf = (x, y, s) => at(x, y, s, child("an", -14, -10, 1, { mood: "happy", r: [24, 32] }) + `<path d="M-33 -16 C-33 -40 5 -40 5 -16Z" fill="#7cc06a" ${pen(2.4)}/><path d="M-2 -18 Q18 -20 20 -12 L4 -13Z" fill="#5fa352" ${pen(2)}/><path d="M12 24 a11 11 0 0 1 22 0" fill="none" ${pen(2.4)}/><path d="M9 24 H37 L33 48 H13Z" fill="#8fc3ea" ${pen(2.4)}/><path d="M14 24 q3 -12 9 -2 q4 -14 9 2" fill="#f9d04b" ${pen(2)}/>`);
  const doughOven = () => pic("oven", 0, 4, 100);
  const watcher = () => `<rect x="-400" y="20" width="1200" height="400" fill="#8fc9ee"/><path d="M-400 20 ${"q10 -7 20 0 t20 0 ".repeat(30)}" stroke="#5aa9dc" stroke-width="2.6" fill="none"/>` + child("me", -22, -30, 0.8, { mood: "smile", r: [15, -12] }) + `<path d="M-10 -34 L34 26 L2 34Z" fill="#ffe27a" opacity=".6"/>` + at(24, 30, 0.62, `<circle r="17" fill="${SKIN}" ${pen(2.6)}/><path d="M-17 -1 C-19 -24 19 -24 17 -1 C10 -9 -10 -9 -17 -1Z" fill="${RED}" ${pen(2.400)}/>${eye(-6, 1, 2)}${eye(6, 1, 2)}<path d="M-4 7 q4 4 8 0" ${pen(2)} fill="none"/><path d="M-44 18 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0" stroke="#fff" stroke-width="4" fill="none"/>`);
  const mapBoard = (x, y, s) => at(x, y, s, `<rect x="-46" y="-34" width="92" height="66" rx="6" fill="#d8effa" ${pen(3)}/>${pic("sun", -24, -14, 34)}${cloudOf(18, -8, 0.42, true)}${drops([[10, 14], [20, 18], [30, 14]])}<path d="M-38 18 q12 -10 24 0" stroke="#5b9fe0" stroke-width="3.400" fill="none"/>`);
  const weatherMan = (x, y, s) => at(x, y, s, mapBoard(4, -24, 1) + child("mei", -24, 18, 0.82, { mood: "happy", r: [28, 4] }));
  const plan = (x, y, s) => at(x, y, s, `<rect x="-46" y="-38" width="92" height="76" rx="4" fill="#3f6fb0" ${pen(3)}/><path d="M-34 -26 V26 M-20 -26 V26 M-34 26 H34 M-34 12 H34 M-34 -4 H34" stroke="#6b93cc" stroke-width="1.200"/><path d="M-26 6 L0 -20 L26 6 M-20 2 V26 H20 V2 M-6 26 V10 H6 V26 M10 6 h7 v7 h-7z" stroke="#fff" stroke-width="3.200" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`);
  const drawsPlan = (x, y, s) => plan(x, y, s) + at(x + 34 * s, y + 24 * s, s, pic("pencil", 0, 0, 58));
  const leader = (x, y, s) => child("an", x, y, s, { mood: "happy", l: [-34, 2], r: [32, -6] }) + at(x, y, s, `<path d="M32 -6 L52 -34" stroke="${LINE}" stroke-width="5.500" stroke-linecap="round"/><path d="M32 -6 L52 -34" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><path d="M-6 17 l6 4 l6 -4 v8 l-6 -4 l-6 4z" fill="${RED}" ${pen(1.600)}/>`);
  const band = (x, y, s) => pic("violin", x - 44 * s, y, 56 * s) + pic("drum", x, y + 6 * s, 56 * s) + pic("trumpet", x + 46 * s, y, 58 * s);
  const radioTower = (x, y, s) => at(x, y, s, `<path d="M-14 -20 L-9 60 H9 L14 -20Z" fill="#e6ebf0" ${pen(3)}/><path d="M-32 -48 H32 L24 -18 H-24Z" fill="#bfe3f7" ${pen(3)}/><path d="M-10 -48 L-8 -18 M10 -48 L8 -18" ${pen(2)}/><rect x="-34" y="-56" width="68" height="9" rx="3" fill="${RED}" ${pen(2.6)}/><path d="M0 -56 V-74" ${pen(3)}/><circle cy="-76" r="4" fill="${YELLOW}" ${pen(2)}/>`);
  const callsOut = (x, y, d, s) => at(x, y, s, [8, 17, 26].map((r) => `<path d="M${d * r * 0.7} ${-r * 0.7} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${d * r * 0.7} ${r * 0.7}" stroke="#e8694a" stroke-width="4" fill="none" stroke-linecap="round"/>`).join(""));
  const nightSea = (y) => wash("#2f3a63") + `<rect x="-400" y="${y}" width="1200" height="500" fill="#3f6fa8"/><path d="M-400 ${y} ${"q10 -7 20 0 t20 0 ".repeat(30)}" stroke="#8fc9ee" stroke-width="2.600" fill="none"/>`;
  const boatLit = (x, y, s, lit) => at(x, y, s, `${lit ? `<path d="M-46 -24 L-120 60 H120 L46 -24Z" fill="#ffe99a" opacity=".45"/>` : ""}<path d="M-58 0 H58 L44 26 H-44Z" fill="#e8745a" ${pen(3)}/><rect x="-14" y="-24" width="36" height="24" fill="#fff6e6" ${pen(2.6)}/><rect x="-6" y="-17" width="10" height="10" fill="#bfe3f7" ${pen(1.800)}/><path d="M-52 0 V-34 H52 V0" ${pen(2.6)} fill="none"/>${[-40, -20, 0, 20, 40].map((a) => `<circle cx="${a}" cy="-32" r="7" fill="${lit ? "#fff3a0" : "#8d99a8"}" ${pen(2)}/>`).join("")}`);
  const swims = (x, y, s, d) => at(x, y, s, `<g transform="scale(${d} 1)">${bareFish(0, 0, 0.7)}</g>`);
  const ART = {
    dinobone: {
      stage: () => deep(160, at(150, 236, 1.2, pic("bone", 0, 0, 62), -20)) + arrow(204, 232, 234, 232) + question(256, 190, 76, 78) + `<path d="M40 176 q8 10 0 20 t0 20" stroke="#fff3d6" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>`,
      guess: { fossil: () => pic("fossil", 0, 0, 104), candy: () => pic("candy", 0, 0, 100), soap: () => pic("soap", 0, 0, 98) },
      reveal: () => deep(26, at(92, 96, 1, pic("bone", 0, 0, 66), -20)) + move("ex-show", arrow(140, 92, 176, 92), 0.6) + move("ex-pop", pic("fossil", 256, 82, 118), 1.1),
    },
    dinoegg: {
      stage: () => longAgo(238) + pic("dino", 128, 214, 118) + arrow(212, 214, 188, 214) + question(232, 176, 78, 76),
      guess: { egg: () => spotEgg(0, -4, 1.02) + nestOf(0, 14, 0.96), flower: () => pic("flower", 0, 0, 104), cloud: () => cloudOf(1, 4, 0.92) },
      reveal: () => longAgo(112) + spotEgg(96, 66, 1.1) + nestOf(96, 92, 1) + move("ex-show", arrow(154, 76, 184, 76), 0.4) + move("ex-pop", pic("dino", 262, 62, 92), 0.8) + at(262, 106, 1, `<path d="M-32 -10 l10 9 9 -11 11 12 11 -12 9 11 9 -9 C34 20 18 30 -2 30 C-22 30 -32 18 -32 -10Z" fill="#fdf0cf" ${pen(2.8)}/><circle cx="-12" cy="12" r="5" fill="#a8d5b5"/><circle cx="12" cy="10" r="5" fill="#a8d5b5"/>`),
    },
    longneck: {
      guess: {
        neck: () => ground(60) + at(4, 26, 0.72, longOne(0, 0, 1)),
        horn: () => ground(60) + hornSide(-2, 26, 0.7),
        plate: () => ground(60) + plateSide(-2, 26, 0.7),
      },
      reveal: () => longAgo(126) + highTree(252, 132, 84) + move("ex-slide", longOne(150, 84, 0.98), 0.3, -60) + move("ex-show", `<path d="M214 14 q12 -9 20 2 q-10 8 -20 -2z" fill="#9fd48d" ${pen(2)}/>`, 1.3) + hornSide(322, 108, 0.42),
    },
    trihorn: {
      guess: { three: () => hornFace(0, 14, 0.94, 3), one: () => hornFace(0, 14, 0.94, 1), none: () => hornFace(0, 14, 0.94, 0) },
      reveal: () => longAgo(136) + hornFace(188, 92, 1.1, 3) + [[132, 22, "1"], [244, 22, "2"], [188, 122, "3"]].map(([a, b, t], i) => move("ex-pop", `<circle cx="${a}" cy="${b}" r="13" fill="${GOLD}" ${pen(2.4)}/><text x="${a}" y="${b + 6}" font-size="17" font-weight="800" text-anchor="middle" fill="#4a3a2e">${t}</text>`, 0.4 + i * 0.5)).join(""),
    },
    mammoth: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#dcecf8"/>${ground(248, "#fff")}${pic("woolly-mammoth", 187, 212, 142)}` + [[60, 168], [102, 206], [290, 172], [326, 214], [252, 154], [44, 232]].map(([a, b]) => `<path d="M${a} ${b - 7} v14 M${a - 6} ${b - 3.5} l12 7 M${a - 6} ${b + 3.5} l12 -7" stroke="#8fc3ea" stroke-width="2.600" stroke-linecap="round"/>`).join(""),
      guess: { fur: () => longFur(0, -2, 1), coat: () => pic("coat", 0, 0, 100), heater: () => pic("space-heater", 0, 0, 100) },
      reveal: () => `<rect x="-400" y="-100" width="1200" height="400" fill="#dcecf8"/>${ground(116, "#fff")}${pic("woolly-mammoth", 104, 76, 134)}${move("ex-show", arrow(182, 76, 208, 76), 0.4)}${move("ex-pop", longFur(278, 72, 1.12), 0.8)}`,
    },
    digbrush: {
      stage: () => deep(166) + at(187, 226, 1.16, pic("fossil", 0, 0, 100)) + [[140, 200], [160, 262], [226, 188], [236, 252], [150, 232], [204, 270]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="13" ry="8" fill="#c49a6e" stroke="#8b6246" stroke-width="1.600"/>`).join(""),
      guess: { brush: () => softBrush(0, 6, 1.25, 28), digger: () => pic("excavator", 0, 0, 104), hammer: () => pic("hammer", 0, 0, 100) },
      reveal: () => deep(16) + pic("fossil", 160, 82, 128) + move("ex-wave", softBrush(238, 50, 1, 40)) + move("ex-gust", [[252, 98], [268, 110], [284, 96]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.500" fill="#e9cda6"/>`).join(""), 0.2),
    },
    rexteeth: {
      stage: () => longAgo(256) + rex(176, 222, 0.98) + pic("meat", 292, 230, 62),
      guess: { big: () => jaws(0, 0, 0.98, "big"), thin: () => jaws(0, 0, 0.98, "thin"), none: () => jaws(0, 0, 0.98, "none") },
      reveal: () => longAgo(130) + rex(108, 84, 0.92) + move("ex-show", arrow(180, 62, 206, 62), 0.5) + move("ex-pop", jaws(280, 72, 1.24, "big"), 0.8),
    },
    rexarm: {
      stage: () => longAgo(258) + rex(196, 216, 1.12),
      guess: { arm: () => rex(6, 6, 0.62) + look(26, 11, 15), mouth: () => rex(6, 6, 0.62) + look(30, -17, 20), tail: () => rex(6, 6, 0.62) + look(-31, 10, 18) },
      reveal: () => longAgo(134) + rex(196, 84, 1.02) + move("ex-pop", look(229, 93, 22), 0.4) + move("ex-show", arrow(290, 93, 262, 93), 0.8),
    },
    nopeople: {
      stage: () => longAgo(254) + oldTree(56, 226, 1) + rex(168, 216, 1.02) + question(272, 184, 70, 74),
      guess: { no: () => longAgo(42) + oldTree(54, 18, 0.7) + rex(-18, 8, 0.68), yes: () => longAgo(42) + rex(-34, 8, 0.62) + people(42, 12, 0.86) },
      reveal: () => longAgo(116) + rex(78, 76, 0.7) + move("ex-show", arrow(130, 78, 232, 78), 0.5) + move("ex-show", [152, 176, 200].map((a) => `<circle cx="${a}" cy="56" r="4.500" fill="${GOLD}"/>`).join(""), 0.9) + move("ex-pop", people(292, 80, 1.1), 1.4),
    },
    bigrock: {
      stage: () => longAgo(250) + longOne(90, 218, 0.62) + rex(196, 224, 0.66) + question(270, 174, 74, 78),
      guess: { rock: () => earthOf(-6, 22, 34) + flyRock(20, -34, 0.72), sleep: () => pic("dino", -4, 14, 92) + zzz(34, -36, 1.2), song: () => pic("dino", -10, 12, 88) + noteOf(26, -36, 1.05, "#b79be0") + noteOf(36, -2, 0.8) },
      reveal: () => wash("#6d6673") + earthOf(98, 78, 46) + move("ex-slide", flyRock(142, 34, 0.86), 0.3, 60, -40) + move("ex-pop", bang(128, 50, 1.5), 1.1) + move("ex-show", `<rect x="208" y="14" width="142" height="124" rx="16" fill="#8d8590"/><path d="M208 112 H350 V122 a16 16 0 0 1 -16 16 H224 a16 16 0 0 1 -16 -16Z" fill="#a39a86"/>${at(238, 96, 0.6, `<path d="M0 30 V-14 M0 0 L16 -14 M0 6 L-14 -8" stroke="#6b5646" stroke-width="6" stroke-linecap="round" fill="none"/>`)}${rex(288, 84, 0.62, "sad")}`, 1.5),
    },
    birdkin: {
      guess: { bird: () => pic("bird", 0, 0, 100), dog: () => pic("dog", 0, 0, 100), fish: () => pic("goldfish", 0, 0, 100) },
      reveal: () => longAgo(124) + at(96, 78, 1, whole("#d9915f", [["M-14 8 C-34 8 -44 -2 -60 -2", 9], ["M-4 18 L2 32 L-4 46 H6 M-12 18 L-16 32 L-12 46 H-4", 7], ["M8 0 C16 -10 18 -20 20 -28", 13]], ['cx="-2" cy="8" rx="21" ry="16"', 'cx="30" cy="-32" rx="18" ry="10"']) + eye(32, -35) + grin(36, -28, 1)
        + `<path d="M6 4 q-4 20 -22 20 q3 -5 4 -8 q-7 1 -12 -1 q8 -6 12 -14Z" fill="#8fc3ea" ${pen(2.2)}/><path d="M-60 -2 l-12 -9 l4 9 l-6 7Z M20 -41 l2 -11 l5 8 l6 -8 l1 11Z" fill="#8fc3ea" ${pen(2)}/>`) + move("ex-show", arrow(154, 76, 186, 76), 0.6) + move("ex-pop", pic("bird", 262, 72, 122), 1),
    },
    dinotrack: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#eed7ae"/>` + [[62, 236], [118, 196], [176, 236], [234, 196], [292, 236]].map(([a, b]) => track(a, b, 1.25, 90)).join(""),
      guess: { walk: () => rex(-2, -14, 0.62) + [-34, -4, 26].map((a) => track(a, 48, 0.5, 90)).join("") + arrow(18, 28, 40, 28, 4), song: () => pic("dino", -12, 12, 84) + pic("microphone", 30, 14, 46) + noteOf(26, -36, 1.1, "#b79be0"), name: () => pic("dino", 0, 18, 84) + `<rect x="-38" y="-56" width="76" height="30" rx="6" fill="#fff" ${pen(2.6)}/>` + ask(0, -41, 0.95) },
      reveal: () => `<rect x="-400" y="-100" width="1200" height="400" fill="#eed7ae"/>` + [[54, 124], [112, 112], [170, 124], [228, 112]].map(([a, b], i) => move("ex-pop", track(a, b, 0.92, 90), 0.2 + i * 0.4)).join("") + move("ex-slide", rex(268, 70, 0.92), 0.4, -170),
    },
    oldlamp: {
      stage: () => night() + twinkle([[60, 160], [330, 158], [300, 180]]) + child("me", 150, 206, 0.98, { mood: "worry" }) + noneOf("light-bulb", 262, 206, 84),
      guess: { lamp: () => pic("oil-lamp", 0, 0, 106), fan: () => pic("electric-fan", 0, 0, 104), pillow: () => pic("pillow", 0, 0, 100) },
      reveal: () => night() + move("ex-show", `<circle cx="170" cy="78" r="66" fill="#ffe27a" opacity=".4"/>`, 0.4) + pic("oil-lamp", 170, 78, 110) + child("me", 258, 66, 0.98, { mood: "smile" }),
    },
    oldwell: {
      stage: () => ground(246) + pic("bucket", 122, 214, 98) + noneOf("faucet", 252, 210, 92),
      guess: { well: () => pic("well", 0, 0, 106), oven: () => pic("oven", 0, 0, 102), shelf: () => pic("bookshelf", 0, 0, 104) },
      reveal: () => ground(116) + at(180, 78, 1, `<path d="M-52 6 H52 L44 58 H-44Z" fill="#c3c9d2" ${pen(3)}/><path d="M-50 24 H50 M-47 41 H47 M-26 6 V24 M18 6 V24 M-36 24 V41 M0 24 V41 M32 24 V41 M-20 41 V58 M16 41 V58" stroke="#8d99a8" stroke-width="2.400"/><ellipse cy="6" rx="52" ry="12" fill="#3f5f86" ${pen(3)}/>`) + `<path d="M180 2 V44" ${pen(3)}/>` + move("ex-slide", pic("bucket", 180, 56, 56), 0.3, 0, 26) + move("ex-show", arrow(252, 78, 252, 34), 0.5) + child("mei", 306, 66, 0.98, { mood: "happy", l: [-20, 10] }),
    },
    oldwash: {
      stage: () => shirtOf(124, 214, 1.12) + `<path d="M108 226 q8 -9 16 0 t14 2 M116 240 q6 6 12 0" stroke="#a9855f" stroke-width="6" fill="none" stroke-linecap="round"/>` + noneOf("washing-machine", 256, 212, 100),
      guess: { rub: () => rubbed(0, 6, 1), blow: blowsOn, bury: () => ground(12, SOIL) + shirtOf(0, 2, 0.74) + `<path d="M-400 14 H-34 Q0 -6 34 14 H400 V200 H-400Z" fill="${SOIL}" ${pen(2.4)}/>` },
      reveal: () => ground(118) + `<path d="M-400 124 q20 -8 40 0 ${"t40 0 ".repeat(28)} V200 H-400Z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="2.600"/>` + move("ex-wave", rubbed(142, 70, 1.12)) + move("ex-show", arrow(212, 74, 238, 74), 0.6) + move("ex-pop", shirtOf(294, 74, 1.06), 1),
    },
    oldcart: {
      stage: () => ground(248) + cartOf(112, 226, 1.12) + question(236, 172, 84, 84),
      guess: { cow: () => pic("water-buffalo", 0, 0, 106), hen: () => pic("chicken", 0, 0, 98), snail: () => pic("snail", 0, 0, 100) },
      reveal: () => ground(114) + move("ex-slide", pic("ox-cart", 160, 76, 146), 0.3, 70) + move("ex-show", arrow(74, 76, 46, 76), 1.2) + move("ex-pop", pic("sugarcane", 296, 78, 92), 0.9),
    },
    oldstove: {
      stage: () => room(262) + brickStove(140, 216, 1.12, `<path d="M-5 32 q0 -7 6 -7 q6 0 6 5 q0 4 -6 6 v2" stroke="#ffd98a" stroke-width="4" fill="none" stroke-linecap="round"/>`) + noneOf("gas-stove", 278, 214, 88),
      guess: { wood: () => pic("wood-logs", 0, 0, 104), ice: () => pic("ice-cubes", 0, 0, 104), stone: () => pic("rock", 0, 0, 100) },
      reveal: () => room(128) + brickStove(168, 84, 1.12, `<path d="M-16 45 L16 38 M-16 38 L16 45" stroke="#c98d5b" stroke-width="7" stroke-linecap="round"/>`) + move("ex-wave", flame(168, 114, 1.1) + flame(154, 118, 0.7) + flame(182, 118, 0.7)) + move("ex-steam", steam(168, 34)) + move("ex-pop", pic("rice-bowl", 292, 86, 86), 0.8),
    },
    bamboobook: {
      stage: () => brushAndInk(116, 214, 1) + arrow(182, 214, 208, 214) + question(230, 174, 84, 82),
      guess: { bamboo: () => strips(0, 0, 1), screen: () => pic("tv", 0, 0, 102), water: () => pic("water", 0, 0, 98) },
      reveal: () => pic("bamboo", 74, 76, 104) + move("ex-show", arrow(130, 76, 156, 76), 0.4) + move("ex-pop", strips(212, 76, 1.2, 6), 0.8) + move("ex-show", at(308, 76, 1, `<ellipse cx="0" cy="-34" rx="20" ry="9" fill="#dcc77c" ${pen(2.6)}/><path d="M-20 -34 V34 a20 9 0 0 0 40 0 V-34" fill="#dcc77c" ${pen(2.6)}/><path d="M-10 -26 V41 M0 -25 V43 M10 -26 V41" ${pen(1.800)}/><path d="M-20 -10 a20 9 0 0 0 40 0 M-20 14 a20 9 0 0 0 40 0" stroke="#b5533c" stroke-width="3.400" fill="none"/><ellipse cx="0" cy="-34" rx="10" ry="4" fill="none" ${pen(1.800)}/>`), 1.3),
    },
    saltfish: {
      stage: () => bareFish(120, 214, 1.32) + noneOf("fridge", 256, 212, 104),
      guess: { salt: () => pic("sun", 32, -42, 46) + pic("salt", -8, -42, 40) + hung(0, 18, 0.9), warm: () => pic("bed", 0, 6, 104) + bareFish(6, -2, 0.62), rain: () => cloudOf(0, -36, 0.78, true) + drops([[-26, -2], [0, 2], [26, -2], [-14, 52], [20, 54]]) + bareFish(-4, 30, 0.9) },
      reveal: () => pic("salt", 60, 62, 78) + move("ex-show", arrow(102, 74, 128, 74), 0.4) + move("ex-pop", hung(204, 74, 1.2), 0.8) + pic("sun", 312, 46, 78),
    },
    sundial: {
      stage: () => ground(230) + pic("sun", 92, 186, 74) + noneOf("wall-clock", 250, 208, 100),
      guess: { shadow: () => pic("sun", 30, -26, 42) + stickDial(-4, 28, 0.9, 0), shoe: () => pic("sneakers", 0, 0, 100), rice: () => pic("rice-bowl", 0, 0, 100) },
      reveal: () => ground(104) + [[42, 68, 98, 2], [188, 28, 188, 1], [334, 68, 278, 0]].map(([a, b, dial, w], i) => move("ex-show", pic("sun", a, b, 46) + stickDial(dial, 104, 0.8, w), 0.2 + i * 0.7)).join(""),
    },
    // 小偵探
    wetboots: {
      stage: () => room(256) + pic("umbrella", 118, 206, 112) + pic("rain-boots", 250, 222, 98) + `<ellipse cx="118" cy="266" rx="42" ry="7" fill="#8fc9ee"/>` + drops([[96, 248], [140, 250], [214, 250]]),
      guess: { rain: () => pic("rain", 0, 0, 102), sun: () => pic("sun", 0, 0, 104), stars: () => wash("#3f4d7d") + pic("stars", 0, 0, 100) },
      reveal: () => wash("#dfe9f3") + rainCloud(110, 40, 0.86) + rainCloud(262, 38, 0.86) + ground(126) + move("ex-slide", child("me", 187, 92, 0.86, { mood: "smile", r: [14, 6] }) + `<path d="M199 98 V40" ${pen(3)}/><path d="M154 48 Q158 12 199 12 Q240 12 244 48 Q229 40 214 48 Q199 40 184 48 Q169 40 154 48Z" fill="#5b9fe0" ${pen(2.6)}/>`, 0.3, -70),
    },
    coldbreath: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#eef4f9"/>` + ground(258, "#fff") + wrapped("me", 100, 206, 1.06, "#ee6055") + breath(126, 212, 0.7) + wrapped("mei", 196, 206, 1.06, "#5b9fe0") + breath(222, 212, 0.7) + wrapped("an", 292, 206, 1.06, "#7cc06a") + breath(318, 212, 0.7),
      guess: { cold: () => pic("snowflake", 38, -6, 74) + thermo(-32, 0, 0.92, 0.12), hot: () => pic("sun", 38, -6, 82) + thermo(-32, 0, 0.92, 0.94) },
      reveal: () => `<rect x="-400" y="-100" width="1200" height="400" fill="#e3eef7"/>` + ground(122, "#fff") + wrapped("me", 84, 70, 1.06, "#ee6055") + move("ex-gust", breath(112, 76, 0.86), 0, -10) + pic("snowman", 194, 78, 104) + move("ex-pop", thermo(296, 72, 1.05, 0.1), 0.6),
    },
    featherclue: {
      stage: () => ground(196) + quill(172, 220, 0.74, 62) + lensOn(180, 216, 1.3),
      guess: { bird: () => pic("bird", 0, 0, 102), fish: () => pic("fish", 0, 0, 100), cat: () => pic("cat", 0, 0, 100) },
      reveal: () => ground(116) + pic("bird", 110, 70, 122) + move("ex-sink", quill(212, 96, 0.62, 50), 0.4) + pic("fish", 280, 46, 58, 0.8) + pic("cat", 324, 98, 58, 0.8) + no(280, 46, 26) + no(324, 98, 26),
    },
    earshadow: {
      stage: () => `<rect x="60" y="146" width="254" height="136" rx="10" fill="#fdeed2" stroke="#e2cfa8" stroke-width="3"/>` + shadowOf("rabbit", 187, 214, 132),
      guess: { rabbit: () => pic("rabbit", 0, 0, 104), pig: () => pic("pig", 0, 0, 100), chick: () => pic("chick", 0, 0, 100) },
      reveal: () => `<rect x="206" y="8" width="134" height="134" rx="10" fill="#fdeed2" stroke="#e2cfa8" stroke-width="3"/><path d="M40 76 L206 12 V138Z" fill="#fff3b8" opacity=".6"/>` + shadowOf("rabbit", 273, 76, 118) + pic("flashlight", 46, 76, 62) + move("ex-pop", pic("rabbit", 134, 88, 84), 0.4),
    },
    flourhands: {
      stage: () => room(268) + flourHands(140, 202, 1) + scentOf(288, 178, 1.1) + pic("flour", 292, 238, 78),
      guess: { bread: () => pic("dough", 0, 0, 104), car: () => pic("car", 0, 8, 98) + kit.bubble("round", -34, -30, 12) + kit.bubble("round", 6, -42, 15) + kit.bubble("round", 38, -28, 10), read: () => pic("newspaper", 0, 0, 98) },
      reveal: () => pic("flour", 62, 78, 86) + kit.plus(116, 78) + scentOf(156, 82, 1) + move("ex-show", arrow(192, 78, 216, 78), 0.5) + move("ex-pop", pic("bread", 288, 76, 120), 0.9),
    },
    rodclue: {
      stage: () => ground(256) + pic("grandpa", 128, 206, 116) + rodOf(212, 214, 1.1) + at(296, 236, 1, `<path d="M-22 -14 a22 22 0 0 1 44 0" fill="none" ${pen(2.6)}/><path d="M-26 -14 H26 L19 30 H-19Z" fill="#8fc3ea" ${pen(3)}/><ellipse cy="-14" rx="26" ry="6" fill="#5f8fb8" ${pen(2.4)}/>`),
      guess: { fish: () => seaAt(18) + pic("fishing-rod", 0, -8, 104), swim: () => pic("swimming-pool", 0, 0, 104), ball: () => pic("basketball", 0, 0, 96) },
      reveal: () => seaAt(100) + `<path d="M16 98 H140 V160 H16Z" fill="#d6ecc6"/>` + pic("grandpa", 82, 60, 92) + `${twice("M122 78 L206 22", "#c98d5b", 9, 4.600)}<path d="M206 22 V84" ${pen(2)}/>` + move("ex-slide", pic("fish", 210, 74, 62), 0.6, 0, 50) + move("ex-pop", tick(300, 50, 1.500), 1.300),
    },
    swimbag: {
      stage: () => openBag(187, 226, 0.96, pic("swimsuit", -38, 6, 50) + pic("goggles", 0, 26, 44) + pic("towel", 38, 4, 50)),
      guess: { pool: () => pic("swimming-pool", 0, 0, 106), library: () => pic("library", 0, 0, 106), cinema: () => pic("cinema", 0, 0, 104) },
      reveal: () => pic("swimsuit", 56, 48, 66) + pic("goggles", 122, 36, 62) + pic("towel", 92, 108, 66) + move("ex-show", arrow(162, 76, 190, 76), 0.4) + move("ex-pop", pic("swimming-pool", 270, 76, 136), 0.8),
    },
    thirsty: {
      stage: () => room(262) + flowerPot(187, 222, 1.24, true),
      guess: { water: () => pic("water", 0, 0, 102), candy: () => pic("candy", 0, 0, 100), quilt: () => pic("quilt", 0, 0, 100) },
      reveal: () => room(136) + flowerPot(88, 88, 1.04, true) + pic("water", 128, 34, 42) + move("ex-show", arrow(148, 84, 176, 84), 0.5) + move("ex-pop", flowerPot(252, 90, 1.06, false), 1),
    },
    beachfeet: {
      stage: () => sand(100) + `<path d="M-400 100 H800 V168 ${"q-12 9 -24 0 t-24 0 ".repeat(26)} H-400Z" fill="#8fc9ee"/>` + steps(76, 206, 1.36) + steps(92, 260, 0.74),
      guess: { family: () => sand(44) + child("an", -18, -22, 1.22, { mood: "smile", r: [22, 34] }) + child("me", 28, 22, 0.66, { mood: "happy", l: [-20, 6] }), adult: () => sand(44) + child("an", 0, -22, 1.22, { mood: "smile" }), crabs: () => pic("crab", -4, -28, 66) + pic("crab", 6, 32, 66) },
      reveal: () => sand(-50) + steps(40, 44, 1.2) + steps(50, 112, 0.66) + move("ex-pop", child("an", 270, 50, 1.16, { mood: "smile", r: [20, 34] }), 0.4) + move("ex-pop", child("me", 316, 90, 0.64, { mood: "happy", l: [-18, 8] }), 0.8),
    },
    snailtrail: {
      stage: () => slimeLeaf(187, 214, 1.32),
      guess: { snail: () => pic("snail", 0, 0, 104), ant: () => pic("ant", 0, 0, 102), ladybug: () => pic("ladybug", 0, 0, 100) },
      reveal: () => at(178, 86, 1.22, `${bigLeaf(0, 0, 1)}${move("ex-show", `<path d="M-66 24 C-46 -4 -24 26 -4 6 S20 -10 30 -8" stroke="#eaf8ff" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-66 22 C-46 -6 -24 24 -4 4 S20 -12 30 -10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`, 0.5)}`) + move("ex-slide", `<g transform="translate(248,54) scale(-1 1)">${pic("snail", 0, 0, 82)}</g>`, 0.2, -110, 24),
    },
    leafholes: {
      stage: () => bitLeaf(187, 214, 1.32),
      guess: { caterpillar: () => pic("caterpillar", 0, 0, 104), dragonfly: () => pic("dragonfly", 0, 0, 102), spider: () => pic("spider", 0, 0, 100) },
      reveal: () => bitLeaf(136, 80, 1.1) + move("ex-slide", pic("caterpillar", 190, 40, 78), 0.3, 60, -10) + pic("dragonfly", 304, 40, 62) + pic("spider", 304, 108, 62) + no(304, 40, 26) + no(304, 108, 26),
    },
    pawclue: {
      stage: () => room(196) + fallenVase(112, 238, 1.02) + [[212, 262, 60], [246, 238, 52], [286, 246, 60], [322, 220, 52]].map(([a, b, t]) => paw(a, b, 0.86, t)).join(""),
      guess: { cat: () => pic("cat", 0, 0, 104), bird: () => pic("bird", 0, 0, 102), duck: () => pic("duck", 0, 0, 100) },
      reveal: () => pic("cat", 86, 74, 118) + move("ex-show", arrow(148, 76, 174, 76), 0.4) + `<rect x="190" y="14" width="150" height="122" rx="16" fill="#fdf3e2" ${pen(2.4)}/>` + move("ex-pop", paw(266, 82, 2.300), 0.8),
    },
    hotsoup: {
      stage: () => table(187, 246, 280) + teaOn(187, 212, 1.24, true),
      guess: { now: pouring, yesterday: () => pic("moon", 40, -34, 56) + pic("calendar", -36, -26, 56) + teaOn(0, 32, 0.8, false) },
      reveal: () => teaOn(92, 92, 1.06, false) + move("ex-steam", steam(92, 58)) + move("ex-show", arrow(154, 88, 220, 88), 0.8) + move("ex-show", pic("wall-clock", 187, 38, 60), 0.8) + move("ex-pop", teaOn(284, 92, 1.06, false), 1.300) + move("ex-pop", pic("snowflake", 284, 34, 34), 1.500),
    },
    pawway: {
      stage: () => sand(100) + pic("tree", 62, 208, 84) + pic("house", 316, 208, 84) + [[262, 206], [232, 234], [202, 206], [172, 234], [142, 206]].map(([a, b]) => paw(a, b, 0.92, -90)).join(""),
      guess: { tree: () => pic("tree", -24, 0, 104) + arrow(68, 0, 36, 0, 6), house: () => pic("house", 24, 0, 100) + arrow(-68, 0, -36, 0, 6) },
      reveal: () => sand(-50) + pic("tree", 66, 74, 104) + [[334, 92], [302, 62], [270, 92], [238, 62]].map(([a, b], i) => move("ex-pop", paw(a, b, 0.92, -90), 0.2 + i * 0.300)).join("") + move("ex-slide", pic("dog", 166, 76, 92), 0.4, 150),
    },
    bentboard: {
      stage: () => room(268) + pic("cardboard-box", 116, 214, 92) + pic("cardboard-box", 258, 214, 92) + ask(187, 212, 2.200),
      guess: { bent: () => boardBox(0, 4, 1, "bent"), flat: () => boardBox(0, 4, 1, "flat") },
      reveal: () => boardBox(102, 82, 1, "bent") + boardBox(272, 82, 1, "flat") + move("ex-pop", pic("rock", 102, 40, 44), 0.6) + move("ex-pop", quill(272, 24, 0.42, 60), 1),
    },
    candles: {
      stage: () => table(187, 256, 280) + waxOf(130, 212, 1, 28, true) + waxOf(246, 212, 1, 66, true),
      guess: { short: () => waxOf(0, 10, 1, 26, true), long: () => waxOf(0, 10, 1, 68, true) },
      reveal: () => waxOf(58, 92, 1, 76) + waxOf(112, 92, 1, 76) + move("ex-show", arrow(146, 84, 172, 84), 0.4) + move("ex-show", waxOf(216, 92, 1, 50, true), 0.7) + move("ex-show", arrow(248, 84, 274, 84), 1.200) + move("ex-pop", waxOf(312, 92, 1, 20, true), 1.500),
    },
    treerings: {
      stage: () => ground(250) + stumpOf(178, 220, 1.260, 6) + lensOn(252, 196, 0.9),
      guess: { age: () => pic("tree", 0, -14, 92) + pic("cake", 18, 40, 52), name: () => pic("tree", 0, -14, 92) + `<rect x="-36" y="26" width="72" height="28" rx="6" fill="#fff" ${pen(2.6)}/>` + ask(0, 40, 0.9), food: () => pic("tree", -4, -14, 92) + pic("hamburger", 20, 38, 50) },
      reveal: () => ground(120) + [[70, 92, 0.44, 2], [168, 88, 0.74, 4], [286, 84, 1.040, 7]].map(([a, b, s, n], i) => move("ex-pop", stumpOf(a, b, s, n), 0.2 + i * 0.6)).join("") + move("ex-show", arrow(100, 34, 134, 34, 5) + arrow(210, 34, 244, 34, 5), 1.800),
    },
    fingerprint: {
      stage: () => pic("hand", 138, 214, 132) + lensOn(232, 204, 1.500) + at(232, 204, 0.62, LINES.ring),
      guess: { differ: () => printOf(-40, -8, 0.98, "ring") + printOf(40, -8, 0.98, "arch") + unlike(0, 50, 0.9), same: () => printOf(-40, -8, 0.98, "ring") + printOf(40, -8, 0.98, "ring") + same(0, 50, 0.9) },
      reveal: () => child("mei", 76, 62, 0.98, { mood: "smile" }) + child("mei", 298, 62, 0.98, { mood: "smile" }) + move("ex-pop", printOf(144, 62, 1.060, "ring"), 0.5) + move("ex-pop", printOf(230, 62, 1.060, "arch"), 0.9) + move("ex-show", unlike(187, 128, 0.9), 1.300),
    },
    allout: {
      stage: () => darkRoom() + `<rect x="-400" y="262" width="1200" height="200" fill="#3d435c"/>` + deadLamp(92, 184, 1.150) + deadFridge(196, 214, 1.060) + deadTv(296, 224, 1.060),
      guess: { out: () => wash("#3f4d7d") + at(-4, 22, 1, `<path d="M-40 -8 L0 -40 L40 -8Z" fill="#6d7684" ${pen(2.8)}/><rect x="-32" y="-8" width="64" height="46" fill="#8d99a8" ${pen(2.8)}/><rect x="-24" y="0" width="17" height="16" fill="#2d3140" ${pen(2)}/><rect x="8" y="0" width="17" height="16" fill="#2d3140" ${pen(2)}/><rect x="-8" y="18" width="15" height="20" fill="#59606e" ${pen(2)}/>`) + `<path d="M22 -58 L8 -36 H20 L14 -18 L36 -42 H24 L32 -58Z" fill="${YELLOW}" ${pen(2)}/>` + no(22, -38, 21), bulb: () => pic("light-bulb", 0, 0, 96) + `<path d="M-14 -30 l8 12 l-9 8 l10 10" stroke="#4a3a32" stroke-width="3.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, sleep: () => pic("sleeping", 0, 0, 104) },
      reveal: () => darkRoom() + deadLamp(72, 58, 1.050) + deadFridge(152, 80, 0.980) + deadTv(238, 90, 0.980) + [[72, 62], [152, 80], [238, 84]].map(([a, b], i) => move("ex-pop", no(a, b, 30), 0.3 + i * 0.400)).join("") + move("ex-pop", pic("flashlight", 316, 76, 70), 1.500),
    },
    drycar: {
      stage: () => wash("#dfe5ec") + wetGround(214) + dryPatch(187, 250, 150) + sideCar(187, 218, 1.150),
      guess: { car: () => sideCar(-46, 10, 0.52) + arrow(-6, 6, 10, 6, 5) + rainCloud(47, -4, 0.66), rain: () => rainCloud(-46, -4, 0.66) + arrow(-10, 6, 6, 6, 5) + sideCar(46, 10, 0.52) },
      reveal: () => wash("#dfe5ec") + wetGround(82) + dryPatch(120, 118, 130) + move("ex-slide", sideCar(262, 88, 1), 1, -142) + move("ex-sink", drops([[40, 40], [92, 26], [150, 36], [206, 24], [300, 30], [338, 48]]), 0.200),
    },

    // 工作
    ladder: {
      stage: () => ground(256) + pic("fire-truck", 187, 212, 156),
      guess: { rescue: () => highHouse(24, 6, 0.92, child("bro", 10, -46, 0.46, { mood: "worry" })) + ladderOf(-34, 62, 14, -36, 9) + child("me", -14, 2, 0.42, { mood: "smile", r: [14, 8] }), fruit: () => pic("apple", 26, -38, 34) + pic("tree", 14, -6, 96) + pic("apple", 0, -26, 26) + pic("apple", 28, -14, 26) + ladderOf(-38, 60, -14, -22, 7), slide: () => pic("slide", 0, 0, 104) },
      reveal: () => ground(126) + highHouse(276, 70, 1.060, child("bro", 10, -46, 0.5, { mood: "worry" })) + pic("fire-truck", 94, 94, 112) + move("ex-show", ladderOf(116, 82, 262, 24, 11), 0.300) + move("ex-slide", pic("firefighter", 206, 32, 62), 0.700, -66, 26),
    },
    dentist: {
      stage: () => toothache(150, 206, 1.200) + pic("tooth", 262, 214, 92) + `<path d="M252 196 l8 10 l-7 7 l9 9" stroke="#4a3a32" stroke-width="3.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
      guess: { dentist: () => dentistOf(-4, 0, 1), chef: () => pic("chef", 0, 0, 100), driver: () => pic("driver", 0, 0, 100) },
      reveal: () => dentistOf(98, 74, 1.240) + move("ex-show", arrow(172, 76, 198, 76), 0.4) + move("ex-pop", child("me", 258, 62, 1.060, { mood: "happy" }) + pic("toothbrush", 316, 84, 62), 0.800),
    },
    vet: {
      stage: () => pic("dog", 160, 214, 128) + at(212, 182, 0.500, thermo(0, 0, 1, 0.9)) + drops([[112, 180], [104, 206]]) + pic("bandage", 268, 236, 56),
      guess: { vet: () => pic("vet", 0, 0, 106), barber: () => barberOf(0, 0, 0.96), carrier: () => pic("mail-carrier", 0, 0, 102) },
      reveal: () => pic("vet", 118, 76, 138) + move("ex-show", arrow(200, 78, 226, 78), 0.500) + move("ex-pop", pic("dog", 288, 82, 100) + heart(330, 34, 1.200), 0.900),
    },
    pilot: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#d8effa"/>` + cloudOf(76, 176, 0.600) + cloudOf(306, 254, 0.600) + pic("plane", 187, 212, 150),
      guess: { pilot: () => pic("pilot", 0, 0, 102), captain: () => pic("ship-captain", 0, 0, 102), driver: () => pic("bus", 24, 38, 56) + pic("driver", -8, -14, 82) },
      reveal: () => `<rect x="-400" y="-100" width="1200" height="400" fill="#d8effa"/>` + pic("pilot", 96, 76, 126) + move("ex-show", arrow(166, 76, 192, 76), 0.4) + move("ex-slide", pic("plane", 272, 72, 128), 0.600, -40, 30),
    },
    stetho: {
      stage: () => pic("doctor", 112, 210, 128) + child("me", 256, 200, 1.200, { mood: "smile" }) + stethoOn(218, 220, 1.200),
      guess: { heart: () => pic("heart", 0, -8, 82) + beatOf(0, 46, 0.900, 2), music: () => pic("music-note", 0, 0, 100), phone: () => pic("telephone", 0, 0, 100) },
      reveal: () => child("me", 90, 60, 1.260, { mood: "smile" }) + move("ex-wave", heart(90, 92, 1.300)) + move("ex-show", arrow(146, 76, 172, 76), 0.400) + move("ex-pop", pic("heart", 234, 56, 84) + beatOf(276, 116, 1.300, 3), 0.800),
    },
    trafficcop: {
      stage: () => ground(230, "#8f99a8") + deadLight(187, 206, 1.040) + sideCar(86, 226, 0.780) + `<g transform="translate(292,226) scale(-1 1)">${pic("car", 0, 0, 92)}</g>`,
      guess: { police: () => pic("police-officer", 0, 0, 102), chef: () => pic("chef", 0, 0, 100), singer: () => pic("singer", 0, 0, 102) },
      reveal: () => ground(104, "#8f99a8") + pic("police-officer", 187, 66, 122) + move("ex-slide", pic("car", 74, 98, 84), 0.500, 0, 0) + move("ex-show", arrow(262, 98, 336, 98, 6), 0.900) + callsOut(246, 44, 1, 0.800),
    },
    keeper: {
      stage: () => ground(258) + pic("zoo", 130, 208, 134) + pic("lion", 240, 222, 82) + pic("monkey", 316, 224, 76),
      guess: { keeper: () => keeperOf(0, 0, 1), carrier: () => pic("mail-carrier", 0, 0, 102), barber: () => barberOf(0, 0, 0.96) },
      reveal: () => ground(118) + keeperOf(96, 74, 1.200) + move("ex-show", arrow(154, 84, 178, 84), 0.400) + move("ex-pop", pic("monkey", 236, 80, 98), 0.700) + move("ex-pop", pic("elephant", 318, 80, 88), 1.100),
    },
    baker: {
      stage: () => night() + twinkle([[40, 158], [140, 152], [330, 206], [220, 160]]) + pic("moon", 310, 172, 50) + pic("alarm-clock", 96, 220, 100) + pic("shop-sign", 218, 216, 118),
      guess: { bake: () => pic("bread", 0, 28, 74) + pic("oven", 0, -28, 76), star: () => wash("#3f4d7d") + pic("telescope", -8, 12, 92) + pic("stars", 28, -40, 42), tv: () => pic("tv", 0, 0, 104) },
      reveal: () => [["dough", 66], ["oven", 187], ["bread", 306]].map(([name, a], i) => move("ex-pop", pic(name, a, 80, 96), 0.200 + i * 0.700)).join("") + move("ex-show", arrow(120, 80, 136, 80, 5), 0.700) + move("ex-show", arrow(240, 80, 256, 80, 5), 1.400),
    },
    chefhat: {
      stage: () => room(268) + pic("chef", 140, 210, 126) + pic("pot", 266, 226, 104),
      guess: { hair: () => [-26, -4, 18].map((a) => `<path d="M${a} -44 q-13 22 2 44 t2 44" stroke="#5d4436" stroke-width="4" fill="none" stroke-linecap="round"/>`).join(""), star: () => pic("one-star", 0, 0, 100), pencil: () => pic("pencil", 0, 0, 100) },
      reveal: () => pic("chef", 96, 76, 126) + move("ex-show", arrow(160, 76, 186, 76), 0.400) + move("ex-pop", pic("pot", 252, 84, 106) + tick(322, 50, 1.300), 0.800),
    },
    lifeguard: {
      stage: () => pic("lifeguard", 187, 212, 150),
      guess: { watch: watcher, bus: () => pic("bus-stop", -26, 2, 84) + pic("bus", 26, 22, 62), paint: () => pic("painter", 0, 0, 104) },
      reveal: () => pic("lifeguard", 104, 74, 136) + move("ex-show", arrow(180, 74, 206, 74), 0.400) + move("ex-pop", pic("swimming-pool", 276, 76, 110) + at(276, 74, 0.560, `<circle r="17" fill="${SKIN}" ${pen(2.800)}/><path d="M-17 -1 C-19 -24 19 -24 17 -1 C10 -9 -10 -9 -17 -1Z" fill="${RED}" ${pen(2.600)}/>${eye(-6, 1, 2)}${eye(6, 1, 2)}<path d="M-4 7 q4 4 8 0" ${pen(2)} fill="none"/>`) + tick(330, 32, 1.200), 0.800),
    },
    forecast: {
      stage: () => pic("calendar", 96, 214, 108) + question(170, 176, 72, 76) + rainCloud(300, 176, 0.600) + pic("sun", 300, 252, 60),
      guess: { weather: () => weatherMan(0, -4, 0.880), driver: () => pic("bus", 24, 38, 56) + pic("driver", -8, -14, 82), baker: () => pic("chef", -4, -8, 92) + pic("bread", 26, 38, 48) },
      reveal: () => pic("satellite", 66, 74, 100) + move("ex-show", arrow(122, 76, 142, 76), 0.400) + move("ex-pop", pic("computer", 194, 80, 84), 0.700) + move("ex-show", arrow(246, 76, 264, 76), 1.100) + move("ex-pop", mapBoard(314, 78, 0.840), 1.400),
    },
    blueprint: {
      stage: () => ground(250) + pic("worker", 104, 212, 116) + `<path d="M176 250 V176 L242 146 L308 176 V250Z" fill="#fff" fill-opacity=".5" stroke="${GOLD}" stroke-width="4" stroke-dasharray="9 7" stroke-linejoin="round"/>` + ask(242, 212, 2),
      guess: { draw: () => drawsPlan(0, -4, 0.960), sofa: () => pic("sofa", 0, 0, 104), curtain: () => pic("curtains", 0, 0, 104) },
      reveal: () => ground(120) + drawsPlan(76, 70, 1.060) + move("ex-show", arrow(140, 74, 160, 74), 0.400) + move("ex-pop", pic("construction-crane", 210, 72, 96), 0.700) + move("ex-show", arrow(262, 74, 278, 74), 1.200) + move("ex-pop", pic("house", 318, 74, 84), 1.500),
    },
    conductor: {
      stage: () => leader(96, 200, 1.140) + band(248, 214, 1.260),
      guess: { lead: () => leader(0, -20, 0.800) + band(0, 44, 0.620), fly: () => pic("mosquito", 22, -26, 62) + child("an", -14, 6, 0.900, { mood: "angry", r: [30, -4] }) + `<path d="M12 2 L32 -20" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, stir: () => pic("juice", 2, 10, 94) + `<path d="M20 -56 L4 14" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/><path d="M20 -56 L4 14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` },
      reveal: () => move("ex-wave", leader(84, 62, 1.120)) + band(248, 82, 1.200) + move("ex-gust", noteOf(196, 34, 0.9, "#b79be0") + noteOf(248, 32, 0.9) + noteOf(298, 34, 0.9, "#e8745a"), 0.200),
    },
    towerjob: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#d8effa"/>` + ground(258) + radioTower(130, 222, 0.920) + question(222, 178, 74, 74),
      guess: { guide: () => pic("plane", 12, -22, 80) + radioTower(-30, 26, 0.560) + callsOut(-10, 0, 1, 0.620), kite: () => pic("kite", 0, 0, 102), ticket: () => at(0, 0, 1, `<rect x="-44" y="-26" width="88" height="52" rx="6" fill="#f9b25e" ${pen(3)}/><path d="M22 -26 V26" ${pen(2.400)} stroke-dasharray="5 5"/><path d="M-30 -8 L-4 -18 M-32 -4 H4 V16 H-32Z" fill="#fff" ${pen(2.600)}/><path d="M-22 -4 l5 7 M-10 -4 l5 7" ${pen(2)}/>`, -8) },
      reveal: () => `<rect x="-400" y="-100" width="1200" height="400" fill="#d8effa"/>` + ground(124) + `<rect x="150" y="124" width="400" height="60" fill="#8f99a8"/><path d="M160 136 H400" stroke="#fff" stroke-width="4" stroke-dasharray="16 12"/>` + radioTower(84, 82, 0.900) + move("ex-show", callsOut(124, 52, 1, 1.100), 0.300) + move("ex-slide", pic("plane", 270, 66, 122), 0.700, 40, -34),
    },
    squidlight: {
      stage: () => nightSea(222) + twinkle([[50, 158], [150, 150], [330, 160], [262, 152]]) + boatLit(187, 210, 1.100, true),
      guess: { lure: () => nightSea(-12) + boatLit(0, -26, 0.560, true) + swims(-28, 26, 0.700, 1) + swims(30, 40, 0.700, -1), dance: () => pic("light-bulb", 32, -38, 44) + pic("dancer", -8, 10, 96), dry: () => pic("sun", 26, -44, 42) + hung(2, 12, 0.920) },
      reveal: () => nightSea(66) + boatLit(187, 52, 0.920, true) + move("ex-slide", swims(130, 106, 0.900, 1), 0.400, -80, 20) + move("ex-slide", swims(188, 124, 0.700, 1), 0.700, -20, 30) + move("ex-slide", swims(246, 108, 0.900, -1), 0.500, 80, 20),
    },
  };
  return ART;
});
