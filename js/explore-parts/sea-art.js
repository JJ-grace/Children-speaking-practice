(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreArtParts = Object.assign(root.BOBO.exploreArtParts || {}, { sea: factory });
})(typeof globalThis !== "undefined" ? globalThis : this, function (kit) {
  // The pictures for js/explore-parts/sea.js. kit: everything js/explore-art.js draws with.
  const {
    LINE, GOLD, RED, YELLOW, BLUE, HAIR, SKIN, round, pen, at, pic, move, face, arrow, plus, no, question, ground, drops, steam,
    twice, puddle, bigTree, headOf, child, says, heart, ask, bang, night, twinkle, label, germ, table, wash, seaAt, closeUp,
    boughOf, soupOf, sunRays, breeze, flameOf, scentOf, wavesOf, taiwanOf, noteOf, zzz, room, tick, oilBottle, cloudOf, tear,
    cupOf, asksWhat, lawn, earthOf, skyDay, eyeOf, strip,
  } = kit;
  const OUT = (d, fill, w) => `<path d="${d}" fill="${fill}" ${pen(w || 2.6)}/>`;
  const line = (d, color, w) => `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const eyes = (x, y, gap, r) => `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="#4a3a32"/><circle cx="${x + gap}" cy="${y}" r="${r}" fill="#4a3a32"/>`;
  const smile = (x, y, w) => line(`M${x - w} ${y} q${w} ${w} ${w * 2} 0`, "#4a3a32", 2);
  const flipX = (x, y, inner) => `<g transform="translate(${x},${y}) scale(-1 1)">${inner}</g>`;

  // ---------- 大海 ----------
  const SEA = "#bfe3f7";
  const DEEP = "#22365c";
  const bubbles = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="2.4"/>`).join("");
  const inSea = (floor) => wash(SEA) + `<path d="M-400 ${floor} q60 -14 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 V900 H-400Z" fill="#f3dfb4"/>`;
  // A little orange fish with white bands; it looks to the right.
  const bandFish = (x, y, s, d) => at(x, y, s, `<g transform="scale(${d || 1} 1)">${OUT("M-24 0 L-42 -13 Q-37 0 -42 13Z", "#f6964b")}${OUT("M-12 -16 Q0 -29 16 -17Z M-8 16 Q0 27 10 17Z", "#f6964b", 2.2)}${OUT("M-28 0 C-20 -23 18 -24 30 0 C18 24 -20 23 -28 0Z", "#f6964b")}<path d="M10 -17.500 Q16 0 10 17.500 L1 19 Q7 0 1 -19Z M-12 -15 Q-7 0 -12 15 L-19 11 Q-15 0 -19 -11Z" fill="#fff"/><circle cx="20" cy="-4" r="2.600" fill="#4a3a32"/>${line("M22 6 q3 2 6 -1", "#4a3a32", 2)}</g>`);
  // The front half of the anemone is drawn over whoever hides in it.
  const TENTACLES = [[-40, -8], [-30, -24], [-19, -34], [-7, -40], [6, -40], [18, -34], [30, -24], [40, -8]];
  function anemone(x, y, s, inner) {
    const arm = (a, b, bend, w) => twice(`M${round(a * 0.62)} 20 Q${round(a * 0.7 + bend)} ${round(b * 0.4)} ${a} ${b}`, "#f7a1bd", w, w - 4.4) + `<circle cx="${a}" cy="${b}" r="${(w - 3.6) / 2}" fill="#fff0f5"/>`;
    const back = TENTACLES.map(([a, b], i) => arm(round(a * 1.16), round(b * 1.16 - 2), i % 2 ? 5 : -5, 11)).join("");
    const front = [[-31, 0], [-19, 2], [19, 2], [31, 0]].map(([a, b], i) => arm(a, b, i % 2 ? 3 : -3, 11)).join("");
    return at(x, y, s, `${back}${inner || arm(-7, -8, 4, 11) + arm(7, -8, -4, 11)}${front}${OUT("M-29 18 Q0 8 29 18 L24 40 Q30 46 32 50 H-32 Q-30 46 -24 40Z", "#e8799c")}${line("M-13 20 L-11 42 M0 18 V42 M13 20 L11 42", "#f7a1bd", 3)}`);
  }
  // An octopus with as many legs as asked, spread out so they can be counted.
  function octo(x, y, s, n, long) {
    const legs = Array.from({ length: n }, (_, i) => {
      const k = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
      const end = long || 62;
      const drop = end - Math.abs(k) * end * 0.42;
      return twice(`M${round(k * 19)} 8 C${round(k * 26)} ${round(drop * 0.5)} ${round(k * 40)} ${round(drop * 0.55)} ${round(k * 41)} ${round(drop)} q${k < 0 ? -1 : 1} 8 ${k < 0 ? -7 : 7} 6`, "#f28b8b", n > 4 ? 10.5 : 13, n > 4 ? 6 : 8.500);
    }).join("");
    return at(x, y, s, legs + OUT("M-25 12 C-38 -10 -32 -44 0 -44 C32 -44 38 -10 25 12 Q0 22 -25 12Z", "#f28b8b") + `${eyes(0, -10, 10, 3)}${smile(0, -2, 5)}<ellipse cx="-19" cy="-3" rx="4.500" ry="2.800" fill="#e8694a" opacity=".45"/><ellipse cx="19" cy="-3" rx="4.500" ry="2.800" fill="#e8694a" opacity=".45"/>`);
  }
  const goes = (x1, y1, x2, y2) => arrow(x1, y1, x2, y2, 6);
  // The puffer: its everyday self, a round ball with its spines out, flat like a pancake, or long like a noodle.
  function puffer(x, y, s, how) {
    const spots = '<circle cx="-12" cy="-10" r="3" fill="#c98d3f"/><circle cx="2" cy="-14" r="2.600" fill="#c98d3f"/><circle cx="-20" cy="-2" r="2.400" fill="#c98d3f"/>';
    if (how === "round") {
      const spines = Array.from({ length: 16 }, (_, i) => `<path d="M-4 -40 L0 -51 L4 -40Z" transform="rotate(${i * 22.5 + 11})" fill="#fff" ${pen(1.8)}/>`).join("");
      return at(x, y, s, `${OUT("M-36 0 L-56 -12 V12Z", "#f9c86b")}${spines}<circle r="41" fill="#f9d98a" ${pen(3)}/><path d="M-38 12 A41 41 0 0 0 38 12 Q0 30 -38 12Z" fill="#fff"/>${at(-2, -12, 1.2, spots)}<circle cx="21" cy="-8" r="6.500" fill="#fff" ${pen(2)}/><circle cx="22" cy="-8" r="2.800" fill="#4a3a32"/><ellipse cx="35" cy="5" rx="4.500" ry="6" fill="#e8799c" ${pen(2)}/>${OUT("M-6 6 q-12 3 -12 12 q10 0 15 -7Z", "#f9c86b", 2)}`);
    }
    if (how === "flat") return at(x, y, s, `${OUT("M-38 0 L-52 -8 V8Z", "#f9c86b")}<ellipse rx="42" ry="8" fill="#f9d98a" ${pen(2.8)}/><circle cx="27" cy="-2" r="2.600" fill="#4a3a32"/>${line("M36 2 h4", "#4a3a32", 2)}`);
    if (how === "thin") return at(x, y, s, `<path d="M-44 8 q11 -18 22 0 t22 0 t22 0 t20 -4" stroke="${LINE}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M-44 8 q11 -18 22 0 t22 0 t22 0 t20 -4" stroke="#f9d98a" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="41" cy="2.500" r="2.200" fill="#4a3a32"/>`);
    return at(x, y, s, `${OUT("M-30 0 L-48 -12 Q-43 0 -48 12Z", "#f9c86b")}${OUT("M-34 0 C-24 -21 16 -26 34 -3 Q39 1 34 6 C16 21 -24 19 -34 0Z", "#f9d98a")}<path d="M-26 6 C-10 18 16 18 31 7 Q4 10 -26 6Z" fill="#fff"/>${spots}<circle cx="19" cy="-6" r="5" fill="#fff" ${pen(1.8)}/><circle cx="20" cy="-6" r="2.200" fill="#4a3a32"/>`);
  }
  // Black clouds in the water.
  const inkCloud = (x, y, s) => at(x, y, s, `<g fill="#3b3a4a"><circle cx="-18" cy="4" r="17"/><circle cx="4" cy="-9" r="20"/><circle cx="22" cy="7" r="15"/><circle cx="2" cy="13" r="16"/></g><g fill="#6a6880"><circle cx="-6" cy="-14" r="6"/><circle cx="-22" cy="-2" r="4.500"/><circle cx="12" cy="-2" r="4"/></g>`);
  // The shark of the app without the water under it: here it is in the water already. It looks to the left.
  const sharkIn = (x, y, w) => at(x, y, w / 100, `<svg x="-50" y="-50" width="100" height="76" viewBox="0 0 100 76"><image href="img/zhuyin/shark.webp" x="0" y="0" width="100" height="100"/></svg>`);
  const bagFloat = (x, y, s) => at(x, y, s, `<path d="M-24 -10 C-26 -34 -12 -38 -12 -26 L-8 -14 H8 L12 -26 C12 -38 26 -34 24 -10 L28 28 Q14 22 9 32 Q0 24 -9 32 Q-14 22 -28 28Z" fill="#fff" opacity=".86" stroke="${LINE}" stroke-width="2.600" stroke-linejoin="round"/><path d="M-13 -4 L-15 18 M0 -2 V20 M13 -4 L15 18" stroke="#c9d6df" stroke-width="2.600" stroke-linecap="round"/>`);
  // Turtle eggs in a hole in the sand.
  const eggsIn = (x, y, s) => at(x, y, s, `<ellipse rx="40" ry="16" fill="#c99f5f" ${pen(2.4)}/>${[[-20, 0], [-5, 4], [11, 2], [-12, -7], [3, -6], [19, -5]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="8.500" fill="#fff" ${pen(2)}/>`).join("")}`);
  const beachOf = (y) => wash(skyDay) + `<rect x="-400" y="${y - 40}" width="1200" height="60" fill="#8fc9ee"/><path d="M-400 ${y} q50 -14 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 V900 H-400Z" fill="#f3dfb4"/>`;
  // Coral seen from close by: every knob is a little animal with its arms out.
  const polyp = (x, y, s, fill) => at(x, y, s, `${[-60, -30, 0, 30, 60].map((a) => `<path d="M0 -6 V-19" stroke="${LINE}" stroke-width="7" stroke-linecap="round" transform="rotate(${a})"/>`).join("")}${[-60, -30, 0, 30, 60].map((a) => `<path d="M0 -6 V-19" stroke="${fill}" stroke-width="3.600" stroke-linecap="round" transform="rotate(${a})"/>`).join("")}${OUT("M-10 16 V-2 a10 9 0 0 1 20 0 V16Z", fill, 2.2)}${eyes(0, 0, 3.6, 1.5)}${smile(0, 4, 2.4)}`);
  const polyps = polyp(-26, -14, 1, "#f7a1bd") + polyp(4, -22, 1, "#f9c86b") + polyp(31, -8, 1, "#9fd48d") + polyp(-15, 18, 1, "#8fc3ea") + polyp(17, 20, 1, "#f7a08f");
  // The fish of the deep sea with a lamp on its head; on: what is there instead of the lamp.
  function angler(x, y, s, on) {
    const top = {
      lamp: `${line("M-2 -26 C0 -58 22 -62 34 -46", LINE, 4)}<circle cx="36" cy="-40" r="19" fill="#ffe27a" opacity=".45"/><circle cx="36" cy="-40" r="9.500" fill="${YELLOW}" ${pen(2.4)}/>`,
      hat: OUT("M-20 -24 C-18 -50 16 -52 20 -26Z", RED) + `<path d="M-26 -24 Q0 -36 27 -25" stroke="${LINE}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M-26 -24 Q0 -36 27 -25" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`,
      flower: [0, 72, 144, 216, 288].map((a) => `<ellipse cx="2" cy="-51" rx="7" ry="9" fill="#f7a1bd" ${pen(2)} transform="rotate(${a} 2 -39)"/>`).join("") + `<circle cx="2" cy="-39" r="6" fill="${YELLOW}" ${pen(2)}/>`,
      ask: "",
    }[on];
    return at(x, y, s, `${OUT("M-34 2 L-54 -14 Q-48 2 -54 18Z", "#8a6f8f")}${OUT("M-38 2 C-30 -30 20 -38 38 -8 L30 4 L40 14 C20 38 -28 34 -38 2Z", "#a98bb0")}<path d="M38 -8 L18 4 L40 14Z" fill="#5a3d52" ${pen(2.4)}/><path d="M34 -5 l-3 6 l-5 -2 M36 12 l-4 -5 l-5 2" stroke="#fff" stroke-width="2.600" fill="none" stroke-linejoin="round"/><circle cx="14" cy="-12" r="6" fill="#fff" ${pen(2)}/><circle cx="15" cy="-12" r="2.600" fill="#4a3a32"/>${OUT("M-12 6 q-14 4 -13 15 q13 0 18 -9Z", "#8a6f8f", 2)}${top}`);
  }
  const deepSea = () => wash(DEEP) + `<g fill="#fff" opacity=".35">${[[40, 170], [90, 250], [150, 160], [230, 270], [320, 165], [300, 230], [60, 30], [140, 110], [250, 24], [330, 90]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2"/>`).join("")}</g>`;

  // ---------- 台灣動物 ----------
  // 台灣黑熊 sitting up, with the pale bow on its chest. mark: false leaves the chest black.
  const blackBear = (x, y, s) => at(x, y, s, `<circle cx="-23" cy="-52" r="10" fill="#4a4650" ${pen(2.4)}/><circle cx="23" cy="-52" r="10" fill="#4a4650" ${pen(2.4)}/>${OUT("M-36 48 C-46 10 -34 -14 0 -14 C34 -14 46 10 36 48 Q0 58 -36 48Z", "#4a4650")}${OUT("M-30 -34 C-30 -62 30 -62 30 -34 C30 -12 16 -5 0 -5 C-16 -5 -30 -12 -30 -34Z", "#4a4650")}<ellipse cy="-21" rx="13" ry="9.500" fill="#d9c3a5" ${pen(2)}/><ellipse cy="-26" rx="4.600" ry="3.200" fill="#2c2a31"/>${smile(0, -19, 3.4)}<circle cx="-12" cy="-38" r="3" fill="#fff"/><circle cx="12" cy="-38" r="3" fill="#fff"/><circle cx="-12" cy="-38" r="1.700" fill="#2c2a31"/><circle cx="12" cy="-38" r="1.700" fill="#2c2a31"/><path d="M-23 2 Q0 34 23 2 Q19 26 0 28 Q-19 26 -23 2Z" fill="#fff4d6" stroke="#fff4d6" stroke-width="3" stroke-linejoin="round"/>${OUT("M-34 20 q-12 12 -6 24 q10 2 14 -10Z M34 20 q12 12 6 24 q-10 2 -14 -10Z", "#4a4650", 2.2)}`);
  // 台灣藍鵲 on a branch, seen from the side. tail: long, short or none.
  function magpie(x, y, s, tail) {
    const t = {
      long: OUT("M-20 12 C-26 40 -34 74 -38 106 Q-32 114 -26 106 C-20 74 -12 42 -4 18Z", "#4f86d6") + '<path d="M-37 104 Q-32 112 -26.500 104 L-25 94 L-35.500 92Z" fill="#fff"/><path d="M-28 50 l12 3 M-31 72 l11 3" stroke="#fff" stroke-width="4"/>',
      short: OUT("M-20 12 L-32 30 Q-24 36 -17 32 L-4 18Z", "#4f86d6"), none: "",
    }[tail];
    return at(x, y, s, `${t}${line("M2 24 V36 M10 23 V36", "#e8554a", 4)}${OUT("M-22 16 C-26 -8 -2 -22 14 -22 C28 -22 34 -8 26 8 C18 24 -6 30 -22 16Z", "#5f97e3")}<path d="M-12 14 C-4 26 16 20 24 8 Q10 4 -12 14Z" fill="#cfe0f7"/>${OUT("M-16 12 C-12 -4 4 -10 14 -6 C12 8 0 18 -16 12Z", "#3f74c9", 2.2)}${OUT("M4 -14 C2 -36 34 -38 34 -20 C34 -8 26 0 18 2 C10 0 5 -6 4 -14Z", "#2f2d38")}${OUT("M33 -26 L52 -20 L33 -15Z", "#e8554a", 2.2)}<circle cx="23" cy="-22" r="4.200" fill="${YELLOW}"/><circle cx="23.500" cy="-22" r="2" fill="#2c2a31"/>`);
  }
  // A deer from the side; mark: what is on its coat.
  function deerOf(x, y, s, mark) {
    const spots = [[-26, -4], [-14, -10], [-2, -6], [10, -11], [-20, 7], [-7, 5], [6, 5], [18, -1], [-31, 5]];
    const on = {
      dots: spots.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.700" fill="#fff"/>`).join(""),
      stripes: [-28, -16, -4, 8].map((a) => line(`M${a} -12 q-4 12 0 24`, BLUE, 5)).join(""),
      stars: [[-25, -3], [-9, -8], [8, -6], [-16, 9], [2, 8]].map(([a, b]) => `<path d="M0 -7 L2 -2 L7 -2 L3 2 L5 7 L0 4 L-5 7 L-3 2 L-7 -2 L-2 -2Z" transform="translate(${a},${b})" fill="${YELLOW}" stroke="#c9922b" stroke-width="1.200"/>`).join(""),
      none: "",
    }[mark];
    return at(x, y, s, `${twice("M-26 14 V46 M-14 16 V46 M12 16 V46 M22 14 V46", "#c98b52", 10, 5.4)}${OUT("M-38 -2 q-10 0 -9 9 q7 3 11 -2Z", "#fff", 2.2)}${OUT("M-38 4 C-40 -18 -14 -18 6 -17 C14 -20 18 -30 22 -38 L38 -34 C38 -20 34 0 26 14 C14 22 -22 22 -34 16Z", "#d49a5f")}${line("M26 -50 q-10 -8 -8 -22 M20 -60 l-9 -4 M36 -50 q8 -8 6 -22 M41 -61 l9 -4", LINE, 7)}${line("M26 -50 q-10 -8 -8 -22 M20 -60 l-9 -4 M36 -50 q8 -8 6 -22 M41 -61 l9 -4", "#e6c79a", 3)}${OUT("M20 -46 l-13 -5 q2 11 12 11Z M42 -47 l11 -6 q0 11 -9 12Z", "#d49a5f", 2.2)}${OUT("M20 -46 C24 -56 40 -56 43 -46 L45 -34 Q45 -24 36 -24 Q28 -24 25 -30Z", "#d49a5f")}${eyes(34, -41, 5.6, 2)}<ellipse cx="37.500" cy="-29" rx="4" ry="2.800" fill="#4a3a32"/>${on}`);
  }
  // A little tree frog climbing, seen from above, with round pads on its toes.
  function treeFrog(x, y, s, turn) {
    const leg = (d) => twice(d, "#7cc95f", 10, 5.6);
    const feet = [[-34, -24], [34, -24], [-36, 40], [36, 40]];
    const pads = feet.map(([a, b]) => [-1, 0, 1].map((k) => `<path d="M${a} ${b} L${round(a + Math.sign(a) * (Math.abs(k) ? 5 : 9))} ${b + (b < 0 ? -1 : 1) * 1 + k * 8}" stroke="${LINE}" stroke-width="4"/><circle cx="${round(a + Math.sign(a) * (Math.abs(k) ? 7 : 11))}" cy="${b + k * 9}" r="4.400" fill="#ffd9a0" ${pen(1.6)}/>`).join("")).join("");
    return at(x, y, s, `${leg("M-13 -8 L-26 -6 L-34 -24 M13 -8 L26 -6 L34 -24 M-14 20 L-32 14 L-24 32 L-36 40 M14 20 L32 14 L24 32 L36 40")}${pads}${OUT("M0 -34 C20 -34 21 -14 17 0 C20 16 12 32 0 32 C-12 32 -20 16 -17 0 C-21 -14 -20 -34 0 -34Z", "#7cc95f")}<circle cx="-12" cy="-27" r="7" fill="#fff" ${pen(2)}/><circle cx="12" cy="-27" r="7" fill="#fff" ${pen(2)}/><circle cx="-12" cy="-28" r="3" fill="#4a3a32"/><circle cx="12" cy="-28" r="3" fill="#4a3a32"/><path d="M-4 -6 q4 10 0 24 M5 -6 q-4 10 0 24" stroke="#5aa844" stroke-width="2.400" fill="none" stroke-linecap="round"/>`, turn);
  }
  // One foot from close by: three toes, each with a round pad.
  const padFoot = (x, y, s) => at(x, y, s, `${twice("M0 40 V8 M0 10 L-24 -14 M0 10 V-24 M0 10 L24 -14", "#7cc95f", 17, 11)}${[[-27, -18], [0, -30], [27, -18]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="13" fill="#ffd9a0" ${pen(2.6)}/><circle cx="${a}" cy="${b}" r="6.500" fill="none" stroke="#e0a45a" stroke-width="2.200"/>`).join("")}`);
  // 石虎: a small cat with spots and two white lines on its forehead.
  const leopardCat = (x, y, s) => at(x, y, s, `${twice("M30 38 C54 40 56 12 46 0", "#d9a866", 13, 8.4)}${line("M49 30 l6 4 M51 18 l7 1 M47 6 l6 -4", "#5d4436", 3.4)}${OUT("M-26 46 C-34 12 -20 -8 0 -8 C20 -8 34 12 26 46Z", "#d9a866")}<path d="M-12 44 C-15 20 -8 8 0 8 C8 8 15 20 12 44Z" fill="#fff6e6"/>${OUT("M-29 -40 L-25 -60 L-9 -50Z M29 -40 L25 -60 L9 -50Z", "#d9a866", 2.4)}${OUT("M-30 -30 C-30 -56 30 -56 30 -30 C30 -9 16 -3 0 -3 C-16 -3 -30 -9 -30 -30Z", "#d9a866")}<path d="M-7 -49 L-8 -34 M7 -49 L8 -34" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M0 -49 V-37" stroke="#5d4436" stroke-width="3.400" stroke-linecap="round"/><ellipse cy="-15" rx="12" ry="8" fill="#fff6e6"/>${eyes(0, -27, 13, 3.2)}<path d="M-3.500 -19 h7 l-3.500 4z" fill="#e8799c"/>${smile(0, -13, 3)}${line("M-17 -14 h-15 M-17 -10 l-13 4 M17 -14 h15 M17 -10 l13 4", LINE, 1.6)}${[[-23, 8], [-25, 22], [-24, 36], [23, 8], [25, 22], [24, 36], [-17, -3], [17, -3]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="3.600" ry="4.600" fill="#5d4436"/>`).join("")}`);
  // The pangolin rolled up: only scales to be seen.
  const rolled = (x, y, s) => at(x, y, s, `<circle r="38" fill="#b98a5a" ${pen(3)}/>${[[-24, -16], [-8, -22], [9, -22], [24, -14], [-30, 1], [-15, -5], [1, -7], [17, -4], [30, 2], [-24, 16], [-8, 12], [8, 11], [23, 17], [-13, 28], [3, 27], [16, 28]].map(([a, b]) => `<path d="M${a - 8} ${b - 4} q8 -6 16 0 q-1 10 -8 13 q-7 -3 -8 -13Z" fill="#d3a873" ${pen(1.8)}/>`).join("")}${OUT("M-6 34 C10 20 30 16 39 -4 C46 14 34 36 10 40 Q-2 42 -6 34Z", "#c49765", 2.4)}`);
  const spoonHead = (x, y, s) => at(x, y, s, `${OUT("M-6 30 C-12 6 -6 -8 8 -14 L18 4 C8 10 12 22 14 34Z", "#fff")}<circle cx="10" cy="-10" r="17" fill="#fff" ${pen(2.6)}/>${OUT("M4 -18 C14 -26 28 -16 27 -6 L70 14 C84 16 88 32 76 36 C64 38 60 28 60 22 L22 4 C12 4 2 -6 4 -18Z", "#3a3842")}<circle cx="15" cy="-12" r="3" fill="#fff"/><circle cx="15.500" cy="-12" r="1.600" fill="#e8554a"/>`);
  const flyBill = (x, y, s) => at(x, y, s, `${OUT("M-6 -2 C-26 -30 -46 -30 -58 -18 C-40 -14 -24 -2 -10 8Z", "#fff")}${OUT("M-2 -4 C2 -34 -10 -48 -24 -52 C-22 -34 -22 -16 -12 4Z", "#fff")}${OUT("M-34 6 C-20 -8 12 -10 30 -2 L30 5 C10 14 -20 16 -34 6Z", "#fff")}${line("M-34 8 L-54 14 M-34 10 L-53 20", "#3a3842", 3)}<circle cx="31" cy="1" r="6" fill="#3a3842"/>${line("M34 2 L52 6", "#3a3842", 4)}<ellipse cx="55" cy="7" rx="6" ry="4.200" fill="#3a3842"/>`);
  // The trout of the cold mountain streams, with dark marks along its side.
  const troutOf = (x, y, s, d) => at(x, y, s, `<g transform="scale(${d || 1} 1)">${OUT("M-34 0 L-54 -14 Q-48 0 -54 14Z", "#9db98a")}${OUT("M-6 -15 q8 -13 18 -10 l-2 11Z", "#9db98a", 2.2)}${OUT("M-38 0 C-24 -20 24 -22 42 2 C24 20 -24 18 -38 0Z", "#b9cf9f")}<path d="M-32 4 C-20 15 22 17 38 5 Q4 10 -32 4Z" fill="#fff6e6"/>${[-24, -13, -2, 9, 20].map((a) => `<ellipse cx="${a}" cy="0" rx="3.600" ry="7.500" fill="#6c8a63"/>`).join("")}${[[-18, -9], [-6, -11], [6, -11]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.700" fill="#4a3a32"/>`).join("")}<circle cx="31" cy="-4" r="2.800" fill="#4a3a32"/>${line("M35 6 q3 1 5 -2", "#4a3a32", 2)}</g>`);
  const streamAt = (y, h) => `<path d="M-400 ${y} ${"q20 -8 40 0 t40 0 ".repeat(15)} V${y + h} H-400Z" fill="#8fd0ea"/>${[0, 1, 2, 3, 4, 5].map((i) => line(`M${i * 70 - 30} ${y + 16 + (i % 2) * 14} q9 -6 18 0 t18 0`, "#fff", 3)).join("")}`;
  const rockAt = (x, y, s) => at(x, y, s, OUT("M-24 14 C-26 -4 -12 -14 2 -14 C18 -14 26 0 24 14Z", "#b9bec8"));

  // ---------- 廚房 ----------
  const counter = (y) => wash("#fdf3e2") + `<g opacity=".5">${[0, 1, 2, 3, 4, 5].map((i) => line(`M${i * 70 - 20} -300 V900`, "#f0dcc0", 3)).join("")}</g><rect x="-400" y="${y}" width="1200" height="500" fill="#e9c79c"/><path d="M-400 ${y} H900" ${pen(2.6)}/>`;
  // A pot on the flames; inner is drawn inside its glass front.
  const glassPot = (x, y, s, inner, water) => at(x, y, s, `${flameOf(0, 60, 0.9)}<path d="M-44 -18 V34 Q-44 46 -32 46 H32 Q44 46 44 34 V-18Z" fill="#f4fafd"/>${water ? `<path d="M-44 -4 q11 -6 22 0 t22 0 t22 0 t22 0 V34 Q44 46 32 46 H-32 Q-44 46 -44 34Z" fill="#a9d8f0"/>` : ""}${inner || ""}<path d="M-44 -18 V34 Q-44 46 -32 46 H32 Q44 46 44 34 V-18" fill="none" ${pen(3.4)}/>${line("M-44 -4 h-13 v12 h13 M44 -4 h13 v12 h-13", LINE, 4)}`);
  const boils = '<circle cx="-24" cy="20" r="4" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="2" cy="30" r="5" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="25" cy="16" r="4" fill="none" stroke="#fff" stroke-width="2.4"/>';
  // Half a boiled egg; white: the colour of the white.
  const eggHalf = (x, y, s, white) => at(x, y, s, `<path d="M0 -42 C24 -42 34 -10 34 8 C34 28 20 40 0 40 C-20 40 -34 28 -34 8 C-34 -10 -24 -42 0 -42Z" fill="${white}" ${pen(3)}/><circle cy="9" r="17" fill="#f9b93f" ${pen(2.2)}/><path d="M-8 3 q3 -6 9 -6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  // An egg broken into a bowl: the raw white can be seen through.
  const rawBowl = (x, y, s) => at(x, y, s, `<ellipse cy="0" rx="50" ry="19" fill="#8fc3ea" ${pen(3)}/><ellipse cy="2" rx="40" ry="13" fill="#bfe0f5"/><path d="M-32 2 C-34 -10 28 -13 33 1 C34 13 -28 15 -32 2Z" fill="#fff" opacity=".45" stroke="#fff" stroke-width="2"/><circle cx="2" cy="-1" r="10" fill="#f9b93f" ${pen(2)}/><path d="M-50 0 A50 19 0 0 0 50 0 C48 34 24 44 0 44 C-24 44 -48 34 -50 0Z" fill="#8fc3ea" ${pen(3)}/>`);
  const kernel = (a, b, t) => `<path d="M0 -7 C6 -6 7 4 4 7 H-4 C-7 4 -6 -6 0 -7Z" transform="translate(${a},${b}) rotate(${t || 0})" fill="#f6c140" ${pen(1.6)}/>`;
  const popped = (a, b, s) => at(a, b, s || 1, `<circle cx="-7" cy="2" r="7.500" fill="#fffdf4" ${pen(1.8)}/><circle cx="7" cy="2" r="7.500" fill="#fffdf4" ${pen(1.8)}/><circle cx="0" cy="-7" r="8" fill="#fffdf4" ${pen(1.8)}/><circle cx="0" cy="2" r="6" fill="#fffdf4"/><path d="M-3 3 q3 4 6 0" stroke="#e0a83c" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  const panOf = (x, y, s, inner) => at(x, y, s, `<path d="M46 -4 H92" stroke="${LINE}" stroke-width="13" stroke-linecap="round"/><path d="M46 -4 H92" stroke="#c98d5b" stroke-width="7.500" stroke-linecap="round"/><ellipse rx="52" ry="20" fill="#59606e" ${pen(3)}/><ellipse cy="-2" rx="43" ry="14" fill="#7b8496"/>${inner || ""}`);
  const lolly = (x, y, s) => at(x, y, s, `${twice("M0 10 V52", "#fff", 8, 4)}<circle cy="-14" r="27" fill="#f7a1bd" ${pen(3)}/><path d="M0 -14 q8 -7 9 2 q0 11 -12 10 q-14 -3 -12 -16 q4 -15 20 -13 q17 5 15 21" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  // Noodles held up by chopsticks: straight and stiff, or hanging soft.
  const stiff = (x, y, s) => at(x, y, s, `${[-20, -12, -4, 4, 12, 20].map((a) => twice(`M${a} -44 V44`, "#f6d27a", 8, 4.4)).join("")}<rect x="-28" y="-9" width="56" height="17" rx="5" fill="${RED}" ${pen(2.4)}/>`);
  const softOnes = (x, y, s) => at(x, y, s, `${line("M-46 -40 L44 -30 M-46 -30 L44 -26", LINE, 8)}${line("M-46 -40 L44 -30 M-46 -30 L44 -26", "#c98d5b", 4)}${[-16, -6, 4, 14].map((a, i) => twice(`M${a} -35 C${a - 9} -14 ${a + 11} 4 ${a - 2} 22 C${a - 8} 34 ${a + (i - 1.5) * 9} 42 ${a + (i - 1.5) * 13} 40`, "#f6d27a", 8, 4.6)).join("")}`);
  const ricePile = (list) => list.map(([a, b, t]) => `<ellipse cx="${a}" cy="${b}" rx="5.500" ry="2.800" transform="rotate(${t || 0} ${a} ${b})" fill="#fffef9" stroke="#a08c74" stroke-width="1.500"/>`).join("");
  const RICES = [[-26, 38, 10], [-14, 40, -20], [-2, 38, 15], [10, 40, -8], [22, 38, 20], [30, 36, -30], [-20, 32, -15], [-8, 32, 25], [4, 32, -20], [16, 32, 8], [-33, 35, 30], [-12, 26, 5], [6, 26, 20], [22, 30, -10]];
  const pop = (x, y, s, fill, shine) => at(x, y, s, `${twice("M0 26 V54", "#e6c79a", 13, 8)}<path d="M-25 26 V-20 C-25 -52 25 -52 25 -20 V26 Q25 32 19 32 H-19 Q-25 32 -25 26Z" fill="${fill}" ${pen(3)}/><path d="M-10 -26 V18 M10 -26 V18" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>${shine ? '<path d="M-38 -30 l-8 -5 M-38 -10 h-9 M38 -30 l8 -5 M38 -10 h9" stroke="#8fc9ee" stroke-width="4" stroke-linecap="round"/>' : ""}`);
  // Raisins: small, dark and wrinkled.
  const raisin = (a, b, s, t) => at(a, b, s, `<path d="M-15 2 C-18 -8 -8 -13 0 -11 C9 -14 18 -7 15 2 C16 10 6 13 0 11 C-8 13 -16 10 -15 2Z" fill="#6d3b56" ${pen(2)}/><path d="M-9 -4 q4 4 1 9 M0 -6 q3 5 0 11 M8 -5 q3 4 0 9" stroke="#a3708c" stroke-width="2" fill="none" stroke-linecap="round"/>`, t);
  const raisins = (x, y, s) => at(x, y, s, raisin(-18, -12, 1, 12) + raisin(16, -14, 1, -18) + raisin(-2, 6, 1.050, 30) + raisin(-28, 14, 0.95, -20) + raisin(26, 12, 1, 14) + raisin(4, 27, 0.95, -8));
  const grape = (a, b, s) => at(a, b, s, `<circle r="13" fill="#a07fd6" ${pen(2)}/><path d="M-6 -5 q3 -4 7 -3" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round"/>`);
  // A slice of bread: fill, and lines for golden, drooping for wet.
  function slice(x, y, s, how) {
    const top = { white: ["#e8c48c", "#fffaf0"], crisp: ["#a8672f", "#e8a24c"], wet: ["#d9c3a0", "#f3ead8"], pink: ["#d9688c", "#f9b4cb"] }[how];
    const lines = how === "crisp" ? line("M-18 -14 L14 18 M-4 -20 L20 4 M-20 0 L0 20", "#b8743a", 3.6) + line("M-34 -44 q-5 -7 0 -14 M0 -48 q-5 -7 0 -14 M34 -44 q-5 -7 0 -14", "#c9a27a", 3.4) : how === "wet" ? drops([[-24, 34], [2, 42], [24, 36], [36, 8], [-38, 6]]) : "";
    const d = how === "wet" ? ["M-34 30 C-44 34 -36 -6 -34 -8 C-48 -14 -44 -34 -22 -30 C-6 -26 8 -34 22 -28 C44 -24 48 -4 34 -2 C34 10 46 30 32 32 C16 24 -12 40 -34 30Z", "M-26 24 V-12 C-36 -16 -32 -26 -18 -22 C-4 -20 8 -26 18 -21 C34 -18 36 -8 26 -6 V24 C10 20 -8 30 -26 24Z"] : ["M-34 36 V-8 C-48 -14 -44 -40 -24 -40 H24 C44 -40 48 -14 34 -8 V36Z", "M-27 29 V-12 C-37 -17 -35 -33 -21 -33 H21 C35 -33 37 -17 27 -12 V29Z"];
    return at(x, y, s, `<path d="${d[0]}" fill="${top[0]}" ${pen(3)}/><path d="${d[1]}" fill="${top[1]}"/>${lines}`);
  }
  // A toaster; the bread in it is still white.
  const toaster = (x, y, s) => at(x, y, s, `${[-17, 17].map((a) => `<path d="M${a - 14} -6 V-30 C${a - 20} -34 ${a - 17} -46 ${a - 9} -46 H${a + 9} C${a + 17} -46 ${a + 20} -34 ${a + 14} -30 V-6Z" fill="#fffaf0" ${pen(2.6)}/>`).join("")}<path d="M-44 40 V4 Q-44 -12 -28 -12 H28 Q44 -12 44 4 V40Z" fill="#8fc3ea" ${pen(3)}/><path d="M-34 -4 H34" ${pen(4)}/><rect x="44" y="4" width="11" height="8" rx="3" fill="#59606e" ${pen(2)}/><circle cy="20" r="10" fill="#fff" ${pen(2.4)}/><path d="M0 20 L5 14" stroke="${RED}" stroke-width="3" stroke-linecap="round"/><path d="M-34 40 v6 M34 40 v6" ${pen(5)}/>`);
  // Half an apple, its flesh in some colour.
  const appleHalf = (x, y, s, flesh, edge) => at(x, y, s, `${OUT("M2 -36 q-2 -10 6 -14", "none", 4)}${OUT("M0 -32 C-12 -44 -42 -36 -40 -4 C-38 24 -18 42 -4 38 Q0 36 4 38 C18 42 38 24 40 -4 C42 -36 12 -44 0 -32Z", RED, 3)}<path d="M0 -26 C-10 -35 -34 -29 -33 -4 C-31 19 -15 34 -4 31 Q0 29 4 31 C15 34 31 19 33 -4 C34 -29 10 -35 0 -26Z" fill="${flesh}"/><path d="M0 -20 C-10 -10 -10 14 0 22 C10 14 10 -10 0 -20Z" fill="none" stroke="${edge}" stroke-width="2.600"/><path d="M-4 -3 q-3 6 1 10 q3 -5 -1 -10Z M4 -3 q3 6 -1 10 q-3 -5 1 -10Z" fill="#6b4a33"/>`);
  const clockAt = (x, y, s, h, m) => at(x, y, s, `<circle r="24" fill="#fff" ${pen(3)}/>${[0, 90, 180, 270].map((a) => `<path d="M0 -19 V-16" stroke="${LINE}" stroke-width="3" stroke-linecap="round" transform="rotate(${a})"/>`).join("")}<path d="M0 0 V-10" stroke="${LINE}" stroke-width="4.400" stroke-linecap="round" transform="rotate(${h * 30 + m * 0.5})"/><path d="M0 0 V-16" stroke="#e8694a" stroke-width="3" stroke-linecap="round" transform="rotate(${m * 6})"/><circle r="2.600" fill="${LINE}"/>`);
  // Dough in a bowl; big: 1 is as it was put in.
  const doughBowl = (x, y, s, big, holes) => at(x, y, s, `<g transform="translate(0 6) scale(${big})"><path d="M-34 6 C-36 -22 -18 -30 0 -30 C18 -30 36 -22 34 6Z" fill="#fbe9c8" ${pen(2.8 / big)}/>${holes ? '<g fill="#fff" stroke="#d9b98a" stroke-width="1.600"><circle cx="-14" cy="-10" r="4"/><circle cx="2" cy="-18" r="5"/><circle cx="16" cy="-8" r="4.400"/><circle cx="0" cy="-4" r="3.400"/></g>' : ""}${eyes(0, -16, 8, 2.2)}${smile(0, -12, 3.4)}</g><path d="M-52 4 H52 C50 32 28 42 0 42 C-28 42 -50 32 -52 4Z" fill="#8cc7bd" ${pen(3)}/><path d="M-36 16 C-32 28 -20 33 -10 34" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`);
  const glassOf = (x, y, s, fill, inner) => at(x, y, s, `<path d="M-24 -18 H24 L20 40 a6 6 0 0 1 -6 5 H-14 a6 6 0 0 1 -6 -5Z" fill="${fill}"/>${inner || ""}<path d="M-28 -44 L-21 40 a8 8 0 0 0 8 7 H13 a8 8 0 0 0 8 -7 L28 -44" fill="none" ${pen(3.2)}/><path d="M-19 -8 L-16 26" stroke="#fff" stroke-width="4.400" stroke-linecap="round" opacity=".75"/>`);
  // An onion cut in half; gas: what rises from it. sad and sleepy have faces instead.
  const onionOf = (x, y, s, how) => at(x, y, s, `${how === "gas" ? [-26, 0, 26].map((a) => line(`M${a} -26 q-9 -9 0 -18 t0 -18`, "#7cc06a", 5)).join("") : ""}${OUT("M0 -34 C-8 -22 -40 -20 -38 8 C-36 32 -14 38 0 38 C14 38 36 32 38 8 C40 -20 8 -22 0 -34Z", how === "gas" || how === "cut" ? "#fff6e6" : "#e8b26a", 3)}${how === "gas" || how === "cut" ? line("M0 -20 C-10 -12 -28 -8 -27 9 C-26 25 -10 29 0 29 C10 29 26 25 27 9 C28 -8 10 -12 0 -20 M0 -6 C-6 -2 -15 0 -15 10 C-14 19 -6 20 0 20 C6 20 14 19 15 10 C15 0 6 -2 0 -6", "#d9b06a", 3) : ""}${line("M-8 38 q-2 6 -5 8 M0 39 v8 M8 38 q2 6 5 8", LINE, 2.6)}${how === "sad" ? `${eyes(0, 4, 12, 3)}${line("M-7 19 q7 -8 14 0", "#4a3a32", 2.6)}${drops([[-16, 16], [16, 16]])}` : how === "sleepy" ? `${line("M-17 5 q5 5 10 0 M7 5 q5 5 10 0", "#4a3a32", 2.6)}<ellipse cy="19" rx="5" ry="6" fill="#c9593a"/>${zzz(30, -30, 0.8)}` : ""}`);
  const whisk = (x, y, s, turn) => at(x, y, s, `${twice("M0 -52 V-18", "#c98d5b", 10, 6)}<path d="M0 -20 C-20 -4 -18 26 0 30 C18 26 20 -4 0 -20 M0 -20 C-8 0 -8 20 0 30 C8 20 8 0 0 -20" fill="none" stroke="${LINE}" stroke-width="5"/><path d="M0 -20 C-20 -4 -18 26 0 30 C18 26 20 -4 0 -20 M0 -20 C-8 0 -8 20 0 30 C8 20 8 0 0 -20" fill="none" stroke="#dfe5ec" stroke-width="2.200"/>`, turn);
  // A bowl with something in it, seen from the side and a little from above.
  function bowlWith(x, y, s, what) {
    const inside = {
      egg: '<ellipse cy="1" rx="38" ry="10" fill="#f3efcf"/><path d="M-22 -1 q8 -4 16 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
      foam: '<path d="M-41 4 C-46 -10 -34 -20 -26 -16 C-26 -30 -10 -34 -4 -26 C0 -40 14 -46 12 -34 C24 -36 30 -24 26 -16 C40 -20 46 -8 41 4Z" fill="#fff" stroke="#b9c3d0" stroke-width="2.600"/><path d="M-22 -8 q6 -8 13 0 M2 -16 q7 -8 14 0 M14 0 q6 -7 12 0" stroke="#cfd9e3" stroke-width="3" fill="none" stroke-linecap="round"/>',
      oil: '<ellipse cy="1" rx="39" ry="11" fill="#f6c93f"/><ellipse cx="-10" cy="-1" rx="10" ry="3" fill="#fbe6a0"/>',
      sand: `<path d="M-40 4 Q-10 -30 4 -30 Q18 -26 40 4Z" fill="#edcf92" ${pen(2.2)}/>${[[-16, -4], [0, -16], [12, -6], [-4, -6], [22, -2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.800" fill="#b98a3a"/>`).join("")}`,
    }[what];
    return at(x, y, s, `<ellipse rx="46" ry="14" fill="#e4ebf2" ${pen(3)}/>${inside}<path d="M-46 0 A46 14 0 0 0 46 0 C44 34 22 42 0 42 C-22 42 -44 34 -46 0Z" fill="#f48f9b" ${pen(3)}/>`);
  }
  const soySauce = (x, y, s) => pic("soy-sauce", x, y, 100 * s) + at(x, y, s, `<rect x="-20" y="-6" width="26" height="24" rx="3" fill="#fff6e6" ${pen(2)}/>${at(-7, 6, 0.8, '<path d="M0 -9 q-8 10 0 15 q8 -5 0 -15z" fill="#59382a"/>')}`);
  const soyBean = (a, b) => `<ellipse cx="${a}" cy="${b}" rx="9.500" ry="8.500" fill="#f3d27a" ${pen(2)}/><path d="M${a + 4} ${b - 3} q3 3 0 6" stroke="#a87a35" stroke-width="2.200" fill="none" stroke-linecap="round"/>`;
  const soyBeans = (x, y, s) => at(x, y, s, [[-26, 18], [-9, 20], [9, 19], [26, 18], [-18, 4], [0, 5], [18, 4], [-9, -10], [9, -10], [0, -23]].map(([a, b]) => soyBean(a, b)).join(""));
  // The good kind of germ, the one that makes yogurt: round and smiling, no spikes.
  const goodGerm = (x, y, s, fill) => at(x, y, s, `<rect x="-15" y="-10" width="30" height="20" rx="10" fill="${fill}" ${pen(2)}/>${eyes(0, -2, 5, 1.800)}${smile(0, 2, 3)}`, -12);
  const milkGlass = (x, y, s, inner) => glassOf(x, y, s, "#fffef8", inner);
  // Purple cabbage cut in half.
  const redCabbage = (x, y, s) => at(x, y, s, `<circle r="36" fill="#9a5fb0" ${pen(3)}/><circle r="29" fill="#efe0f5"/>${line("M0 26 C-4 6 -20 0 -18 -14 M0 26 C4 6 20 0 18 -14 M0 26 V-20 M-24 10 C-16 6 -10 12 -4 22 M24 10 C16 6 10 12 4 22 M-10 -22 C-4 -14 -6 -6 0 0 M10 -22 C4 -14 6 -6 0 0", "#9a5fb0", 4)}`);

  // ---------- 世界 ----------
  // Houses along a street of water.
  const houseRow = (x, y, s) => at(x, y, s, [["#f7c6a0", 0, 74], ["#f9dd9a", 46, 92], ["#f2a99a", 92, 66]].map(([fill, a, h]) => `<rect x="${a}" y="${-h}" width="46" height="${h}" fill="${fill}" ${pen(2.4)}/><path d="M${a - 3} ${-h} H${a + 49} L${a + 42} ${-h - 11} H${a + 4}Z" fill="#c9694a" ${pen(2.2)}/>${[[9, 16], [27, 16], [9, 40], [27, 40]].filter(([, b]) => b < h - 24).map(([b, c]) => `<rect x="${a + b}" y="${-h + c}" width="10" height="15" rx="5" fill="#8fc3ea" ${pen(1.600)}/>`).join("")}<path d="M${a + 17} 0 v-16 a6 6 0 0 1 12 0 V0Z" fill="#7d5a45"/>`).join(""));
  // The long black boat of Venice with somebody rowing it.
  const gondola = (x, y, s, rider) => at(x, y, s, `${at(-34, -36, 0.68, `${twice("M-7 44 V62 M7 44 V62", "#4a4650", 11, 7)}<path d="M-14 47 L-11 16 H11 L14 47Z" fill="#fff" ${pen()}/><path d="M-12 24 H12 M-13 32 H13 M-13.500 40 H13.500" stroke="${BLUE}" stroke-width="4"/>${twice("M10 22 L26 30", "#fff", 9, 5)}${headOf("me", "smile")}<ellipse cy="-13" rx="25" ry="5" fill="#f6d27a" ${pen(2)}/><path d="M-12 -14 V-23 H12 V-14Z" fill="#f6d27a" ${pen(2)}/><path d="M-12 -16 H12" stroke="${RED}" stroke-width="4"/>`)}${line("M-17 -30 L6 28", LINE, 7)}${line("M-17 -30 L6 28", "#c98d5b", 3.4)}${rider ? at(24, -22, 0.62, headOf("mei", "happy") + `<path d="M-14 46 L-11 16 H11 L14 46Z" fill="#f7a1bd" ${pen()}/>`) : ""}${OUT("M-62 -22 C-60 0 -40 14 0 14 C40 14 60 2 66 -26 L58 -26 C54 -10 40 -4 0 -4 C-36 -4 -52 -8 -56 -22Z", "#3f3d49", 2.8)}`);
  const canal = (y) => `<rect x="-400" y="${y}" width="1200" height="400" fill="#8fd0ea"/>${line(`M-400 ${y + 14} ${"q16 -7 32 0 t32 0 ".repeat(18)}`, "#fff", 3)}${line(`M-380 ${y + 32} ${"q16 -7 32 0 t32 0 ".repeat(18)}`, "#c9ecfa", 3)}`;
  const tent = (x, y, s) => pic("yurt", x, y, 100 * s);
  // The frame of the yurt standing without its cover, and lying packed on a cart.
  const yurtFrame = (x, y, s) => at(x, y, s, `${line("M-44 -8 C-30 -34 -10 -42 0 -44 C10 -42 30 -34 44 -8 M-22 -8 C-16 -28 -6 -38 0 -44 M22 -8 C16 -28 6 -38 0 -44", LINE, 5.6)}${line("M-44 -8 C-30 -34 -10 -42 0 -44 C10 -42 30 -34 44 -8 M-22 -8 C-16 -28 -6 -38 0 -44 M22 -8 C16 -28 6 -38 0 -44", "#e0a86c", 2.6)}${[-44, -33, -22, -11, 11, 22, 33].map((a) => line(`M${a} -8 L${a + 11} 34 M${a + 11} -8 L${a} 34`, "#c98d5b", 3)).join("")}<path d="M-44 -8 H44 M-44 34 H44" ${pen(3)}/><rect x="-10" y="-6" width="20" height="40" rx="2" fill="${RED}" ${pen(2.4)}/>`);
  const yurtPacked = (x, y, s) => at(x, y, s, `<path d="M-46 18 H54" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/><path d="M-46 18 H54" stroke="#c98d5b" stroke-width="4" stroke-linecap="round"/>${twice("M-36 4 H36 M-34 -8 H34", "#e0a86c", 12, 7)}<path d="M-30 -14 C-32 -34 32 -34 30 -14Z" fill="#fff6e6" ${pen(2.4)}/><path d="M-18 -28 V14 M18 -28 V14" stroke="${RED}" stroke-width="4"/><circle cx="-22" cy="28" r="14" fill="#fff6e6" ${pen(3)}/><circle cx="22" cy="28" r="14" fill="#fff6e6" ${pen(3)}/><path d="M-22 15 V41 M-35 28 H-9 M22 15 V41 M9 28 H35" ${pen(2.2)}/>`);
  const inCoat = (x, y, s) => at(x, y, s, `${headOf("bro", "smile")}<path d="M-19 -9 C-19 -30 19 -30 19 -9 Q0 -15 -19 -9Z" fill="${RED}" ${pen(2.2)}/><circle cy="-27" r="5" fill="#fff" ${pen(1.8)}/><path d="M-16 48 L-14 18 H14 L16 48Z" fill="${BLUE}" ${pen()}/>${twice("M-12 24 L-21 38 M12 24 L21 38", BLUE, 11, 7)}<path d="M-15 14 Q0 24 15 14 L14 23 Q0 31 -14 23Z" fill="${YELLOW}" ${pen(2)}/><path d="M7 24 l3 15 h-8 l-1 -13Z" fill="${YELLOW}" ${pen(1.8)}/>${twice("M-7 48 V60 M7 48 V60", "#6b7685", 11, 7)}`);
  const bareTree = (x, y, s) => at(x, y, s, `${line("M0 30 V-8 M0 6 L-18 -14 M0 -2 L16 -22 M-10 -5 L-12 -24 M9 -13 L22 -12", LINE, 9)}${line("M0 30 V-8 M0 6 L-18 -14 M0 -2 L16 -22 M-10 -5 L-12 -24 M9 -13 L22 -12", "#b98a5a", 4.6)}`);
  // The globe with Taiwan above the equator and Australia below it.
  const halfGlobe = (x, y, r) => at(x, y, 1, `<circle r="${r}" fill="#9fd4f2" ${pen(3)}/>${at(-r * 0.02, r * 0.5, r / 66, OUT("M-26 0 C-24 -14 -12 -12 -8 -18 L0 -13 L4 -21 C10 -10 24 -8 26 4 C24 16 10 17 4 12 C-6 8 -20 16 -26 0Z", "#f0b45f", 2.4))}${at(-r * 0.1, -r * 0.42, r / 100, OUT("M-46 -26 C-30 -40 10 -38 26 -24 C20 -8 6 -4 0 8 C-6 14 -12 2 -22 0 C-34 -4 -44 -10 -46 -26Z", "#a5d893", 3))}${at(r * 0.36, -r * 0.24, r / 190, taiwanOf(0, 0, 1.6))}<path d="M${-r} 0 Q0 ${r * 0.16} ${r} 0" stroke="${RED}" stroke-width="3" stroke-dasharray="7 6" fill="none"/><path d="M${-r * 0.74} ${-r * 0.44} q${r * 0.12} ${-r * 0.26} ${r * 0.4} ${-r * 0.36}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`);
  // Tall buildings of a big city, by day or lit at night.
  const cityOf = (x, y, s, dark, plain) => at(x, y, s, [[-50, 46, 26], [-24, 72, 24], [0, 96, 26], [26, 58, 26]].map(([a, h, w], i) => `${i === 2 ? line(`M${a + w / 2} ${-h} v-16`, LINE, 4) : ""}<rect x="${a}" y="${-h}" width="${w}" height="${h}" fill="${plain ? "#dfe5ec" : dark ? ["#4d5a86", "#3f4b75", "#56649a", "#46528a"][i] : ["#f7c6a0", "#bcd9ee", "#f9dd9a", "#c9e5b8"][i]}" ${pen(2.4)}/>${Array.from({ length: Math.floor((h - 8) / 15) }, (_, k) => [5, w - 11].map((b) => `<rect x="${a + b}" y="${-h + 8 + k * 15}" width="6" height="8" fill="${dark ? "#ffe27a" : "#fff"}"/>`).join("")).join("")}`).join(""));
  // Mountains: the snowy giant, 玉山 with its green slopes, and Fuji, one even cone.
  const PEAKS = {
    everest: (x, y, s) => at(x, y, s, `${OUT("M-52 48 L-34 6 L-22 16 L0 -52 L14 -22 L24 -30 L52 48Z", "#8ea3bf", 3)}<path d="M-17 0 L0 -52 L14 -22 L24 -30 L33 -5 L22 2 L14 -8 L4 6 L-6 -6Z" fill="#fff" ${pen(2)}/><path d="M-34 6 L-28 11 L-32 24 L-41 23Z" fill="#fff" ${pen(1.8)}/>`),
    yushan: (x, y, s) => at(x, y, s, `${OUT("M-52 48 L-26 0 L-14 10 L2 -34 L20 2 L30 -8 L52 48Z", "#6fb07a", 3)}<path d="M-8 -6 L2 -34 L14 -10 L7 -13 L1 -5 L-3 -11Z" fill="#a9a196" ${pen(1.8)}/>${[[-28, 34], [-8, 38], [14, 34], [32, 38], [2, 20]].map(([a, b]) => `<path d="M${a} ${b - 15} l8 16 h-16Z" fill="#3f8a55" ${pen(1.6)}/>`).join("")}`),
    fuji: (x, y, s) => at(x, y, s, `${OUT("M-54 48 C-30 30 -20 -8 -12 -34 Q0 -39 12 -34 C20 -8 30 30 54 48Z", "#6f8fd0", 3)}<path d="M-12 -34 Q0 -39 12 -34 L20 -10 L12 -16 L6 -6 L0 -15 L-6 -6 L-12 -16 L-20 -10Z" fill="#fff" ${pen(2)}/>`),
  };
  const guardOn = (x, y, s) => at(x, y, s, `${twice("M-7 46 V60 M7 46 V60", "#6b4a33", 11, 7)}<path d="M-16 48 L-13 16 H13 L16 48Z" fill="#b5443a" ${pen()}/><path d="M-14 26 H14 M-15 36 H15" stroke="${YELLOW}" stroke-width="3"/>${headOf("me", "smile")}<path d="M-19 -6 C-20 -28 20 -28 19 -6 Q0 -12 -19 -6Z" fill="#8d99a8" ${pen(2.2)}/><path d="M0 -24 V-34" stroke="${RED}" stroke-width="6" stroke-linecap="round"/>${twice("M13 22 L25 28", SKIN, 9, 5)}${line("M25 -30 V58", LINE, 6)}${line("M25 -30 V58", "#c98d5b", 2.8)}<path d="M25 -46 l6 14 h-12Z" fill="#dfe5ec" ${pen(2)}/>`);
  const longWall = (x, y, s) => at(x, y, s, `<path d="M-90 34 V-14 h14 v9 h14 v-9 h14 v9 h14 v-9 h14 v9 h14 v-9 h14 v9 h14 v-9 h14 v9 h14 v-9 h14 v9 h14 v-9 h12 V34Z" fill="#cfd0cc" ${pen(2.8)}/><path d="M-90 8 H90 M-90 21 H90 M-66 8 v13 M-36 8 v13 M-6 8 v13 M24 8 v13 M54 8 v13 M-80 21 v13 M-50 21 v13 M-20 21 v13 M10 21 v13 M40 21 v13 M70 21 v13" ${pen(1.600)}/>`);
  const knocksAt = (x, y) => line(`M${x} ${y} h9 M${x - 2} ${y + 12} l8 5 M${x - 2} ${y - 12} l8 -5`, GOLD, 4.4);
  // A bowl of warm juice for jelly.
  const bowlAt = (x, y, fill) => at(x, y, 1, `${steam(0, -24)}<ellipse rx="46" ry="13" fill="${fill}" ${pen(3)}/><path d="M-22 -2 q9 -5 18 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-46 0 A46 13 0 0 0 46 0 C44 34 22 42 0 42 C-22 42 -44 34 -46 0Z" fill="#fffdf8" ${pen(3)}/>`);
  // The emperor penguin: tall, with a yellow patch by its ear.
  const bigPenguin = (x, y, s) => at(x, y, s, `${OUT("M-14 50 q-8 8 -14 8 h22Z M14 50 q8 8 14 8 h-22Z", "#f0b429", 2.2)}${OUT("M-26 -8 C-42 8 -44 28 -38 38 Q-28 30 -24 14Z M26 -8 C42 8 44 28 38 38 Q28 30 24 14Z", "#39445c")}${OUT("M0 -56 C22 -56 22 -34 22 -24 C36 0 34 54 0 54 C-34 54 -36 0 -22 -24 C-22 -34 -22 -56 0 -56Z", "#39445c")}<path d="M0 -20 C22 -20 26 46 0 47 C-26 46 -22 -20 0 -20Z" fill="#fff"/><path d="M-20 -30 q-3 14 9 15 q3 -9 -2 -16Z M20 -30 q3 14 -9 15 q-3 -9 2 -16Z" fill="${YELLOW}"/><path d="M-10 -15 Q0 -9 10 -15 Q6 -6 0 -6 Q-6 -6 -10 -15Z" fill="#fbe08a"/><circle cx="-8" cy="-38" r="3" fill="#fff"/><circle cx="8" cy="-38" r="3" fill="#fff"/><circle cx="-7.500" cy="-37.500" r="2" fill="#2c2a31"/><circle cx="7.500" cy="-37.500" r="2" fill="#2c2a31"/><path d="M-5 -32 H5 L0 -23Z" fill="#f0a04b" ${pen(1.800)}/>`);
  const brickHouse = (x, y, s) => at(x, y, s, `<rect x="-36" y="-14" width="72" height="56" fill="#e08a6a" ${pen(3)}/>${[[-36, 0, 72], [-36, 14, 72], [-36, 28, 72]].map(([a, b, w]) => `<path d="M${a} ${b} h${w}" stroke="#f7d9cb" stroke-width="2"/>`).join("")}${[[-20, -14], [2, -14], [24, -14], [-28, 0], [-8, 0], [14, 0], [-20, 14], [24, 14], [-28, 28], [28, 28]].map(([a, b]) => `<path d="M${a} ${b} v14" stroke="#f7d9cb" stroke-width="2"/>`).join("")}<rect x="-36" y="-14" width="72" height="56" fill="none" ${pen(3)}/><path d="M-46 -12 L0 -50 L46 -12Z" fill="#8a5a33" ${pen(3)}/><rect x="-9" y="14" width="18" height="28" rx="2" fill="#7d5a45" ${pen(2.4)}/><rect x="-29" y="-4" width="14" height="14" fill="#8fc3ea" ${pen(2)}/><rect x="15" y="-4" width="14" height="14" fill="#8fc3ea" ${pen(2)}/>`);
  // Somebody riding towards the wall.
  const horseMan = flipX(0, 0, pic("horse", 0, 10, 82) + at(-2, -30, 0.7, `<path d="M-13 40 L-11 14 H11 L13 40Z" fill="#6d5a86" ${pen()}/>${headOf("bro", "angry")}`));

  const DESERT = "#f4d49a";
  // One hump: the camels of Egypt are dromedaries. x, y: between the front feet and the back feet.
  const camelAt = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#7a5638" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">`
    + `<path d="M34 -44 q9 6 7 19" fill="none"/><path d="M38 -27 l6 0 l-2 8 l-4 -1 z" fill="#8a6242"/>`
    + `<path d="M-12 -30 L-10 0 L-3 0 L-3 -28 Z M22 -30 L24 0 L31 0 L31 -28 Z" fill="#c99a63"/>`
    + `<path d="M-44 -72 C-52 -72 -58 -68 -57 -63 C-56 -58 -48 -58 -43 -58 C-42 -44 -36 -30 -24 -26 L-23 0 L-15 0 L-14 -24 C-4 -20 6 -20 14 -23 L15 0 L23 0 L25 -26 C36 -30 37 -44 30 -50 C24 -54 20 -56 16 -66 C11 -80 -3 -80 -8 -66 C-11 -57 -17 -52 -24 -52 C-29 -53 -30 -60 -31 -66 C-32 -72 -38 -74 -44 -72 Z" fill="#e0b47c"/>`
    + `<path d="M-36 -72 l1 -7 l5 5 z" fill="#e0b47c"/><path d="M-54 -61 q4 1 6 -1" fill="none" stroke-width="2"/><circle cx="-43" cy="-67" r="2.3" fill="#4a3426" stroke="none"/></g>`;

  return {
    // 大海
    clownfish: {
      stage: () => inSea(272) + bandFish(178, 212, 1.5) + ask(276, 206, 2.4) + bubbles([[250, 172, 5], [104, 178, 6], [92, 160, 4]]),
      guess: { anemone: () => wash(SEA) + anemone(0, 2, 1), shark: () => wash(SEA) + pic("shark", 0, -2, 104), turtle: () => wash(SEA) + pic("sea-turtle", 0, 0, 104) },
      reveal: () => inSea(128) + anemone(150, 72, 1.4, move("ex-slide", bandFish(3, -10, 0.86), 0.5, 70, -8)) + move("ex-show", pic("fish", 300, 62, 60) + drops([[272, 40]]) + bang(262, 74, 0.9), 1.6) + heart(70, 40, 1.4) + bubbles([[230, 24, 5], [246, 12, 3.6]]),
    },
    eightarms: {
      guess: { eight: () => wash(SEA) + octo(0, -8, 0.94, 8, 70), four: () => wash(SEA) + octo(0, -8, 0.94, 4, 70), two: () => wash(SEA) + octo(0, -8, 0.94, 2, 70) },
      reveal: () => inSea(138) + octo(128, 60, 1.16, 8, 62) + move("ex-pop", at(270, 74, 1, `<circle r="46" fill="#fff" ${pen(3)}/><path d="M-34 20 C-20 0 12 -12 34 -20" stroke="${LINE}" stroke-width="27" fill="none"/><path d="M-34 20 C-20 0 12 -12 34 -20" stroke="#f28b8b" stroke-width="21" fill="none"/>${[[-26, 14], [-11, 3], [6, -6], [24, -14]].map(([a, b]) => `<circle cx="${a}" cy="${b + 3}" r="6" fill="#ffd9d3" ${pen(2)}/><circle cx="${a}" cy="${b + 3}" r="2" fill="#c9593a"/>`).join("")}<circle r="46" fill="none" ${pen(3)}/>`), 0.7),
    },
    crabwalk: {
      stage: () => beachOf(236) + pic("crab", 187, 216, 120) + ask(290, 200, 2.4),
      guess: { side: () => ground(34, "#f3dfb4") + pic("crab", 0, 2, 92) + goes(46, 48, 74, 48) + goes(-46, 48, -74, 48), ahead: () => ground(34, "#f3dfb4") + pic("crab", 0, -10, 86) + goes(0, 34, 0, 62) },
      reveal: () => beachOf(84) + [70, 100, 130, 160].map((a) => `<path d="M${a} 128 v8 M${a + 9} 128 v8" stroke="#c99f5f" stroke-width="4" stroke-linecap="round"/>`).join("") + move("ex-slide", pic("crab", 244, 84, 112), 0.3, -150) + move("ex-show", goes(302, 128, 336, 128), 1.2),
    },
    puffer: {
      stage: () => inSea(276) + puffer(104, 214, 1.3) + sharkIn(290, 218, 128) + ask(192, 178, 2),
      guess: { round: () => wash(SEA) + puffer(2, 0, 0.92, "round"), flat: () => wash(SEA) + puffer(4, 0, 0.94, "flat"), thin: () => wash(SEA) + puffer(0, 0, 0.98, "thin") },
      reveal: () => inSea(136) + puffer(64, 74, 0.86) + move("ex-show", goes(116, 74, 140, 74), 0.3) + move("ex-bigger", puffer(212, 74, 1.12, "round"), 0.5) + move("ex-show", sharkIn(318, 88, 80) + ask(312, 30, 1.3), 1.6) + bubbles([[34, 28, 5], [46, 14, 3.6]]),
    },
    bluewhale: {
      guess: { whale: () => pic("whale", 0, 0, 104), elephant: () => pic("elephant", 0, 0, 104), giraffe: () => pic("giraffe", 0, 0, 106) },
      reveal: () => wash(skyDay) + `<rect x="-400" y="62" width="1200" height="400" fill="#8fc9ee"/>` + pic("bus", 104, 32, 78) + pic("bus", 196, 32, 78) + move("ex-slide", at(178, 98, 1, `${OUT("M-140 6 C-120 -34 40 -40 120 -8 C132 -16 138 -28 154 -30 C156 -16 150 -6 142 0 C152 6 158 14 156 26 C140 22 128 12 118 8 C60 40 -100 44 -140 6Z", "#6f9fdc", 3)}<path d="M-136 12 C-100 40 -10 38 40 28 C-20 24 -90 22 -136 12Z" fill="#dcebf9"/><path d="M-118 20 q40 14 90 12 M-108 15 q50 12 110 12" stroke="#a9c4e6" stroke-width="2" fill="none"/>${OUT("M-40 20 q-14 10 -12 20 q18 -2 26 -18Z", "#5b8bcb", 2.4)}<circle cx="-92" cy="-4" r="3.600" fill="#2c2a31"/>${line("M-130 4 q18 8 34 4", "#2c2a31", 2.6)}`), 0.3, -60),
    },
    ink: {
      stage: () => inSea(276) + pic("octopus", 118, 210, 122) + sharkIn(296, 218, 124) + bang(202, 172, 1.1) + ask(208, 226, 1.9),
      guess: { ink: () => wash(SEA) + inkCloud(-2, 0, 1.12), juice: () => pic("juice", 0, 0, 104), fire: () => pic("fire", 0, 0, 104) },
      reveal: () => inSea(138) + sharkIn(312, 82, 92) + move("ex-spread", inkCloud(212, 74, 1.7), 0.3) + move("ex-slide", pic("octopus", 62, 76, 92) + `<path d="M116 58 h22 M120 76 h26 M116 94 h20" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, 0.6, 90) + move("ex-show", ask(292, 24, 1.4), 1.4),
    },
    plasticsea: {
      stage: () => inSea(278) + pic("sea-turtle", 108, 214, 120) + bagFloat(256, 214, 1.25) + ask(320, 184, 1.9),
      guess: { jelly: () => wash(SEA) + pic("jellyfish", 0, 0, 104), stone: () => pic("rock", 0, 0, 104), shoe: () => pic("shoes", 0, 0, 104) },
      reveal: () => inSea(140) + bagFloat(70, 74, 1.1) + move("ex-show", at(122, 74, 1, '<path d="M-12 -5 q6 -6 12 0 t12 0 M-12 6 q6 -6 12 0 t12 0" stroke="#f0b429" stroke-width="5" fill="none" stroke-linecap="round"/>'), 0.4) + move("ex-pop", pic("jellyfish", 178, 74, 92), 0.6) + move("ex-pop", pic("trash-can", 292, 78, 84) + tick(334, 36, 1), 1.4) + move("ex-show", goes(228, 78, 246, 78), 1.2),
    },
    turtleegg: {
      stage: () => inSea(278) + pic("sea-turtle", 150, 212, 126) + at(262, 196, 1, `<circle cx="0" cy="0" r="14" fill="#fff" ${pen(2.4)}/><circle cx="24" cy="8" r="14" fill="#fff" ${pen(2.4)}/>`) + ask(320, 206, 2),
      guess: { sand: () => pic("beach", 0, 0, 106), sea: () => wash("#5fb0e6") + wavesOf(0, -44, 112) + pic("fish", 14, 6, 44) + bubbles([[-22, 18, 5], [-16, 2, 3.6]]) + line("M-34 66 q-8 -12 0 -22 M-22 66 q8 -10 0 -20", "#4d9450", 5), tree: () => pic("tree", 0, 0, 106) },
      reveal: () => beachOf(46) + eggsIn(104, 100, 1.3) + move("ex-slide", at(236, 84, 1, `${OUT("M-32 22 q-16 4 -20 18 q18 2 32 -10Z M34 20 q18 2 24 16 q-18 4 -34 -8Z", "#8fc06a", 2.4)}${OUT("M-44 2 q-24 -10 -30 2 q0 14 28 12Z", "#8fc06a", 2.6)}<circle cx="-62" cy="4" r="2.600" fill="#4a3a32"/>${OUT("M-46 16 C-44 -20 42 -26 50 14 Q2 30 -46 16Z", "#a5834f", 3)}${line("M-22 -8 L-14 18 M4 -13 L4 22 M28 -8 L22 18 M-36 4 Q4 14 44 2", "#7d6136", 3)}`), 0.3, 80) + move("ex-show", `<path d="M150 112 q-12 -10 -24 -6 M164 124 q-20 4 -34 -4" stroke="#e0c07f" stroke-width="7" fill="none" stroke-linecap="round"/>`, 1.3),
    },
    coral: {
      stage: () => inSea(272) + pic("coral", 187, 210, 138) + ask(300, 196, 2.4),
      guess: { animals: () => wash(SEA) + at(0, 0, 1.12, polyps), flowers: () => pic("daisy", 0, 0, 104), branch: () => pic("branch", 0, 0, 104) },
      reveal: () => inSea(138) + pic("coral", 78, 72, 118) + `<circle cx="80" cy="38" r="13" fill="none" stroke="${GOLD}" stroke-width="4"/>` + line("M94 34 L176 24 M92 46 L176 122", GOLD, 3) + move("ex-pop", at(244, 74, 1, `<circle r="62" fill="#dff1fb" ${pen(3.4)}/>${at(0, 0, 1.25, polyps)}`), 0.5),
    },
    deeplight: {
      stage: () => deepSea() + angler(178, 232, 1.3, "ask") + ask(200, 172, 1.7),
      guess: { lamp: () => wash(DEEP) + angler(-3, 20, 0.86, "lamp"), hat: () => wash(DEEP) + angler(-1, 20, 0.86, "hat"), flower: () => wash(DEEP) + angler(-1, 20, 0.86, "flower") },
      reveal: () => deepSea() + angler(112, 92, 1.34, "lamp") + move("ex-slide", flipX(236, 44, pic("fish", 0, 0, 58)), 0.4, 80, 20) + move("ex-show", line("M296 30 q-12 -8 -22 0 M300 62 q-12 8 -22 2", "#fff", 3), 1.2),
    },

    // 台灣動物
    blackbear: {
      stage: () => wash("#e6f2dc") + ground(258) + pic("forest", 74, 214, 104, 0.6) + pic("forest", 312, 214, 104, 0.6) + blackBear(187, 226, 1.12),
      guess: { moon: () => pic("moon", 0, 0, 104), sun: () => pic("sun", 0, 0, 104), star: () => pic("stars", 0, 0, 104) },
      reveal: () => wash("#e6f2dc") + ground(124) + blackBear(104, 82, 1.04) + move("ex-show", line("M132 92 q30 -26 58 -20", GOLD, 5), 0.4) + move("ex-pop", at(256, 74, 1, `<circle r="54" fill="${kit.NIGHT}" ${pen(3)}/><path d="M-32 -10 Q0 40 32 -10 Q26 28 0 32 Q-26 28 -32 -10Z" fill="#fff4d6" stroke="#fff4d6" stroke-width="4" stroke-linejoin="round"/>`), 0.7),
    },
    bluemagpie: {
      guess: { long: () => wash("#eaf5fb") + magpie(4, -26, 0.92, "long") + boughOf(-60, 70, 14), short: () => wash("#eaf5fb") + magpie(4, -14, 0.92, "short") + boughOf(-60, 70, 26), none: () => wash("#eaf5fb") + magpie(4, -14, 0.92, "none") + boughOf(-60, 70, 26) },
      reveal: () => wash("#eaf5fb") + boughOf(-60, 230, 74) + move("ex-slide", magpie(118, 38, 1, "long"), 0.2, 60, -40) + move("ex-show", arrow(66, 60, 66, 138, 5), 1) + move("ex-pop", taiwanOf(280, 78, 1.9) + heart(318, 34, 1.2), 1.2),
    },
    sikadeer: {
      stage: () => wash("#e9f5df") + ground(256) + pic("sun", 324, 172, 58) + deerOf(160, 232, 0.98, "none") + ask(250, 216, 2.4),
      guess: { dots: () => ground(44) + deerOf(-1, 14, 0.92, "dots"), stripes: () => ground(44) + deerOf(-1, 14, 0.92, "stripes"), stars: () => ground(44) + deerOf(-1, 14, 0.92, "stars") },
      reveal: () => wash("#e9f5df") + ground(118) + deerOf(100, 92, 1, "none") + move("ex-pop", at(100, 92, 1, [[-26, -4], [-14, -10], [-2, -6], [10, -11], [-20, 7], [-7, 5], [6, 5], [18, -1], [-31, 5]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.900" fill="#fff"/>`).join("")), 0.5) + move("ex-show", goes(186, 74, 212, 74), 0.9) + move("ex-pop", pic("plum-blossom", 280, 72, 112), 1.1),
    },
    treefrog: {
      stage: () => wash("#e6f3da") + `<rect x="150" y="100" width="74" height="260" fill="#c98d5b" ${pen(3)}/>` + line("M170 150 V200 M204 170 V230 M176 232 V280", "#a8713f", 4) + treeFrog(187, 212, 1.15, 8) + ask(300, 206, 2.4),
      guess: { pads: () => wash("#eef7e4") + padFoot(0, -2, 1.16), shoes: () => pic("shoes", 0, 0, 104), glue: () => pic("glue", 0, 0, 104) },
      reveal: () => wash("#e6f3da") + OUT("M-20 150 C10 10 150 -10 216 18 C210 100 120 170 -20 168Z", "#8fcf74", 3) + line("M0 146 C50 90 120 40 206 22", "#5aa844", 4) + move("ex-slide", treeFrog(112, 78, 1.15, 48), 0.2, -40, 50) + move("ex-pop", at(284, 74, 1, `<circle r="56" fill="#fff" ${pen(3.4)}/>${padFoot(0, 2, 1.1)}<circle r="56" fill="none" ${pen(3.4)}/>`), 0.9),
    },
    spoonbill: {
      stage: () => wash("#e3f3fd") + ground(262, "#a9d8f0") + pic("black-faced-spoonbill", 176, 212, 138) + arrow(70, 176, 104, 200, 5) + ask(292, 200, 2.4),
      guess: { spoon: () => pic("spoon", 0, 0, 104), needle: () => pic("needle", 0, 0, 104), hook: () => pic("hook", 0, 0, 104) },
      reveal: () => wash("#e3f3fd") + pic("spoon", 64, 52, 84) + move("ex-show", kit.same(130, 54, 1), 0.3) + `<path d="M-400 108 ${"q12 -6 24 0 t24 0 ".repeat(24)} V400 H-400Z" fill="#8fc9ee"/>` + move("ex-sway", spoonHead(210, 66, 0.98), 0) + move("ex-show", pic("fish", 318, 118, 46) + line("M236 122 q18 8 34 2 M296 92 q12 -8 22 -2", "#fff", 3.4), 0.8),
    },
    leopardcat: {
      stage: () => wash("#e6f2dc") + ground(262) + pic("forest", 72, 212, 104, 0.6) + leopardCat(187, 222, 1.12) + ask(300, 200, 2.4),
      guess: { cat: () => pic("cat", 0, 0, 104), rabbit: () => pic("rabbit", 0, 0, 104), pig: () => pic("pig", 0, 0, 104) },
      reveal: () => wash("#e6f2dc") + `<rect x="-400" y="104" width="1200" height="100" fill="#8f99a8"/><path d="M-400 128 H800" stroke="#fff" stroke-width="5" stroke-dasharray="24 18"/>` + leopardCat(72, 60, 0.92) + move("ex-pop", pic("cat", 156, 62, 82), 0.4) + move("ex-slide", flipX(290, 96, pic("car", 0, 0, 96)), 0.9, 80) + move("ex-show", at(230, 46, 0.62, '<path d="M0 -44 L46 36 H-46Z" fill="#fff" stroke="#d94a3d" stroke-width="10" stroke-linejoin="round"/><path d="M0 -12 V9" stroke="#333" stroke-width="8" stroke-linecap="round"/><circle cy="22" r="4.500" fill="#333"/>'), 1.5),
    },
    pangolin: {
      stage: () => wash("#efe7d6") + ground(256) + pic("pangolin", 122, 216, 124) + pic("dog", 296, 214, 104) + bang(208, 170, 1.1) + ask(206, 218, 1.8),
      guess: { ball: () => ground(42) + rolled(0, 6, 1.05), fly: () => wash(skyDay) + pic("wings", 0, -10, 104) + pic("pangolin", 0, 8, 80), sing: () => pic("pangolin", -4, 14, 96) + noteOf(-30, -34, 0.9) + noteOf(2, -40, 0.9, RED) + noteOf(32, -32, 0.9) },
      reveal: () => wash("#efe7d6") + ground(122) + pic("pangolin", 64, 82, 92) + move("ex-show", goes(116, 84, 138, 84), 0.3) + move("ex-pop", rolled(196, 84, 1.16), 0.6) + move("ex-show", pic("dog", 306, 78, 92) + ask(262, 34, 1.4), 1.3),
    },
    birdwinter: {
      stage: () => wash(skyDay) + `<rect x="-400" y="244" width="1200" height="100" fill="#8fc9ee"/>` + at(74, 214, 1, `<path d="M-120 60 V20 q30 -26 60 -8 q30 -20 60 2 q30 0 40 46Z" fill="#fff" ${pen(2.6)}/>`) + pic("snowflake", 52, 168, 34) + pic("snowflake", 108, 178, 26) + taiwanOf(312, 224, 1.7) + flyBill(204, 200, 0.92) + ask(212, 262, 1.8),
      guess: { fish: () => wash("#a9d8f0") + pic("fish", -8, -22, 58) + pic("fish", 12, 12, 58) + wavesOf(0, 40, 112), snow: () => pic("snowman", 0, 0, 104), shop: () => pic("clothes-pin", 0, -22, 62) + pic("shirt", 0, 28, 66) },
      reveal: () => wash(skyDay) + `<rect x="-400" y="108" width="1200" height="100" fill="#8fc9ee"/>` + pic("snowflake", 40, 36, 40) + pic("snowflake", 72, 76, 28) + move("ex-slide", flyBill(126, 54, 0.9), 0.2, -80, 6) + move("ex-show", goes(178, 56, 206, 56), 0.7) + taiwanOf(262, 74, 1.7) + move("ex-pop", pic("black-faced-spoonbill", 320, 66, 70) + pic("fish", 318, 122, 48), 1),
    },
    glide: {
      stage: () => wash("#e6f3da") + ground(262) + bigTree(70, 270, 1.5) + bigTree(318, 270, 1.3) + pic("squirrel", 118, 178, 58) + `<path d="M150 190 Q222 196 280 226" stroke="${GOLD}" stroke-width="5" stroke-dasharray="4 11" fill="none" stroke-linecap="round"/>` + ask(226, 176, 1.8),
      guess: { skin: () => pic("flying-squirrel", 0, 0, 106), wings: () => pic("wings", 0, -8, 106) + pic("squirrel", 0, 10, 72), umbrella: () => pic("umbrella", 10, -24, 74) + pic("squirrel", -2, 26, 72) },
      reveal: () => wash("#e6f3da") + ground(134) + bigTree(34, 142, 1.5) + bigTree(334, 142, 1.3) + move("ex-slide", at(190, 70, 1, `${OUT("M-54 -30 Q0 -14 54 -30 Q40 4 52 38 Q0 24 -52 38 Q-40 4 -54 -30Z", "#d9b48c", 2.8)}<path d="M-34 -14 Q0 -4 34 -14 Q26 4 32 22 Q0 14 -32 22 Q-26 4 -34 -14Z" fill="#fff6e6"/>${line("M0 30 q-4 22 8 34", LINE, 15)}${line("M0 30 q-4 22 8 34", "#a8713f", 9.6)}<ellipse cy="6" rx="16" ry="26" fill="#b9804c" ${pen(2.4)}/><circle cy="-30" r="16" fill="#b9804c" ${pen(2.4)}/><circle cx="-12" cy="-44" r="5" fill="#b9804c" ${pen(2)}/><circle cx="12" cy="-44" r="5" fill="#b9804c" ${pen(2)}/>${eyes(0, -31, 6, 3)}${smile(0, -24, 3)}`), 0.2, -100, -30) + `<path d="M76 34 q30 -8 52 4" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    },
    coldsalmon: {
      stage: () => wash("#dcecf3") + troutOf(140, 216, 1.9) + ask(286, 218, 2.6),
      guess: { stream: () => wash("#dcecf3") + pic("forest", 0, -36, 96) + streamAt(4, 200) + rockAt(-34, 50, 0.7) + rockAt(32, 28, 0.6) + pic("snowflake", 0, 34, 28), spring: () => pic("hot-spring", 0, 0, 106), sea: () => pic("sea", 0, 0, 106) },
      reveal: () => wash("#dcecf3") + pic("mountain", 64, 38, 84) + pic("forest", 166, 38, 76) + pic("mountain", 282, 38, 84) + streamAt(76, 200) + move("ex-pop", troutOf(66, 104, 0.8), 0.2) + move("ex-pop", troutOf(158, 122, 0.8), 0.9) + move("ex-pop", troutOf(214, 92, 0.8), 1.3) + move("ex-pop", troutOf(304, 116, 0.8), 1.7) + heart(336, 78, 1.2),
    },

    // 廚房
    boiledegg: {
      stage: () => counter(262) + rawBowl(92, 226, 1) + goes(150, 222, 172, 222) + glassPot(236, 200, 0.92, pic("one-egg", 0, 18, 46) + boils, true) + ask(326, 206, 2.2),
      guess: { white: () => eggHalf(0, 2, 1.06, "#fff"), blue: () => eggHalf(0, 2, 1.06, "#8fc3ea"), green: () => eggHalf(0, 2, 1.06, "#9fd48d") },
      reveal: () => counter(128) + rawBowl(76, 84, 1) + move("ex-show", steam(156, 58) + goes(142, 84, 172, 84), 0.4) + move("ex-pop", eggHalf(252, 76, 1.32, "#fff"), 0.7),
    },
    popcorn: {
      stage: () => counter(268) + pic("corn", 68, 212, 92) + goes(116, 218, 138, 218) + panOf(214, 214, 1.1, kernel(-20, 0, 10) + kernel(-6, 4, -20) + kernel(8, 0, 30) + kernel(20, 3, 0) + kernel(2, -8, 12)) + flameOf(214, 256, 1) + ask(330, 176, 2),
      guess: { popcorn: () => pic("popcorn", 0, 0, 104), lolly: () => lolly(0, -2, 1.1), noodles: () => softOnes(0, 0, 1.12) },
      reveal: () => counter(136) + panOf(110, 98, 1.05, kernel(-18, 0, 10) + kernel(4, 3, 30) + kernel(22, 0, -10)) + move("ex-pop", popped(84, 50, 1.1), 0.4) + move("ex-pop", popped(130, 36, 1.2), 0.8) + move("ex-pop", popped(164, 60, 1), 1.2) + move("ex-show", bang(108, 66, 0.9), 0.5) + move("ex-pop", at(276, 72, 1, `<circle r="52" fill="#fff" ${pen(3.2)}/><path d="M0 -34 C28 -30 32 18 18 32 H-18 C-32 18 -28 -30 0 -34Z" fill="#f6c140" ${pen(3)}/>${line("M-9 22 q-5 -7 0 -14 t0 -14 M9 22 q-5 -7 0 -14 t0 -14", "#fff", 4)}${line("M-4 -34 l5 9 l-6 6 M20 -12 l-7 5 l6 8", LINE, 3)}${goes(-28, 0, -44, 0)}${goes(28, 0, 44, 0)}`), 1.5),
    },
    noodles: {
      stage: () => counter(268) + stiff(86, 214, 1.05) + goes(130, 214, 154, 214) + glassPot(228, 200, 1, boils, true) + ask(322, 206, 2.2),
      guess: { soft: () => softOnes(0, 0, 1.18), hard: () => stiff(0, 0, 1.12) + knocksAt(44, -26) },
      reveal: () => counter(136) + stiff(56, 74, 0.94) + move("ex-show", goes(96, 76, 118, 76), 0.3) + glassPot(184, 62, 0.94, move("ex-show", [-20, -4, 12, 26].map((a) => twice(`M${a - 4} 2 q10 10 0 18 t2 18`, "#f6d27a", 7, 4)).join(""), 0.8) + boils, true) + move("ex-show", goes(248, 76, 268, 76), 1.1) + move("ex-pop", softOnes(312, 72, 0.86), 1.3),
    },
    ricewater: {
      stage: () => counter(262) + glassPot(150, 204, 1, ricePile(RICES), false) + plus(228, 210) + question(256, 172, 74, 78),
      guess: { water: () => cupOf(0, 0, 1.3, "#a9d8f0"), mud: () => pic("mud", 0, 0, 104), sand: () => pic("sand", 0, 0, 104) },
      reveal: () => counter(134) + glassPot(74, 58, 0.92, ricePile(RICES), true) + move("ex-show", goes(142, 74, 168, 74), 0.4) + move("ex-pop", pic("rice-bowl", 232, 70, 108), 0.7) + move("ex-pop", at(320, 74, 1, `<ellipse cy="-28" rx="10" ry="5" fill="#fffef9" ${pen(2)}/>${arrow(0, -16, 0, 0, 4)}<ellipse cy="20" rx="20" ry="12" fill="#fffef9" ${pen(2.4)}/>`), 1.2),
    },
    icepop: {
      stage: () => counter(274) + pic("juice", 92, 212, 112) + goes(150, 214, 178, 214) + pic("fridge", 240, 210, 126) + pic("snowflake", 236, 178, 26) + ask(320, 206, 2.2),
      guess: { ice: () => pop(0, 0, 1.1, "#f9a94b", true), soup: () => pic("hot-sour-soup", 0, 0, 104), cookie: () => pic("cookie", 0, 0, 104) },
      reveal: () => counter(136) + pic("juice", 60, 76, 98) + move("ex-show", pic("snowflake", 140, 40, 38) + pic("snowflake", 170, 72, 30) + goes(122, 96, 178, 96), 0.4) + move("ex-pop", pop(240, 74, 1.18, "#f9a94b", true), 0.8) + move("ex-pop", child("mei", 322, 74, 0.94, { mood: "happy" }), 1.3),
    },
    raisin: {
      stage: () => wash("#fff3d6") + ground(268, "#f0d9b5") + pic("sun", 298, 178, 74) + pic("grapes", 122, 214, 128) + sunRays(218, 178) + ask(300, 244, 2),
      guess: { raisin: () => raisins(0, -4, 1.18), cherry: () => pic("cherries", 0, 0, 104), melon: () => pic("watermelon", 0, 0, 104) },
      reveal: () => wash("#fff3d6") + pic("sun", 188, 34, 62) + grape(56, 76, 2.1) + move("ex-steam", drops([[40, 34], [58, 26], [76, 36]]), 0) + move("ex-show", goes(100, 84, 126, 84), 0.4) + move("ex-pop", raisin(158, 86, 1.7, 8), 0.7) + move("ex-pop", raisins(278, 78, 1.3), 1.2),
    },
    toast: {
      stage: () => counter(268) + slice(84, 208, 1.1, "white") + goes(136, 212, 162, 212) + toaster(228, 216, 1.12) + ask(322, 206, 2.2),
      guess: { crisp: () => slice(0, 8, 1.02, "crisp"), wet: () => slice(0, 0, 1.08, "wet"), pink: () => slice(0, 4, 1.08, "pink") },
      reveal: () => counter(136) + slice(60, 78, 0.98, "white") + move("ex-show", goes(108, 80, 130, 80), 0.3) + toaster(182, 84, 0.92) + move("ex-show", goes(234, 80, 252, 80), 0.8) + move("ex-pop", slice(306, 84, 1, "crisp"), 1.1),
    },
    applebrown: {
      stage: () => counter(268) + appleHalf(108, 214, 1.2, "#fff8e2", "#e0c890") + goes(168, 214, 194, 214) + clockAt(238, 214, 1.3, 3, 0) + ask(312, 212, 2.4),
      guess: { brown: () => appleHalf(0, 4, 1.1, "#c08a54", "#8a5a33"), blue: () => appleHalf(0, 4, 1.1, "#8fc3ea", "#5b8bcb"), purple: () => appleHalf(0, 4, 1.1, "#b79be0", "#8a6bbf") },
      reveal: () => counter(136) + appleHalf(110, 76, 1.06, "#fff8e2", "#e0c890") + move("ex-gust", [[42, 40], [40, 78], [42, 114]].map(([a, b]) => `<g transform="translate(${a},${b})">${breeze}</g>`).join(""), 0) + move("ex-show", goes(164, 78, 190, 78), 0.5) + move("ex-pop", appleHalf(264, 76, 1.3, "#c08a54", "#8a5a33"), 0.9),
    },
    dough: {
      stage: () => counter(268) + doughBowl(114, 214, 1.12, 0.86) + goes(182, 212, 206, 212) + clockAt(246, 212, 1.2, 4, 0) + ask(316, 210, 2.4),
      guess: { big: () => doughBowl(0, 14, 1, 1.36), small: () => doughBowl(0, 14, 1, 0.52) },
      reveal: () => counter(136) + doughBowl(76, 88, 0.92, 0.84) + move("ex-show", goes(134, 88, 156, 88), 0.3) + at(226, 86, 1.02, move("ex-bigger", `<g transform="translate(0 6) scale(1.36)"><path d="M-34 6 C-36 -22 -18 -30 0 -30 C18 -30 36 -22 34 6Z" fill="#fbe9c8" ${pen(2.1)}/>${eyes(0, -16, 8, 2.2)}${smile(0, -12, 3.4)}</g>`, 0.5) + `<path d="M-52 4 H52 C50 32 28 42 0 42 C-28 42 -50 32 -52 4Z" fill="#8cc7bd" ${pen(3)}/>`) + move("ex-pop", at(316, 74, 1, `<circle r="34" fill="#fbe9c8" ${pen(3)}/><g fill="#fff" stroke="#d9b98a" stroke-width="2"><circle cx="-12" cy="-10" r="8"/><circle cx="11" cy="-14" r="6"/><circle cx="8" cy="8" r="10"/><circle cx="-14" cy="12" r="6"/></g>`), 1.4),
    },
    jelly: {
      stage: () => counter(276) + bowlAt(92, 216, "#f9a94b") + goes(154, 212, 180, 212) + pic("fridge", 242, 210, 126) + ask(320, 206, 2.2),
      guess: { jelly: () => pic("jelly", 0, 0, 106), soup: () => pic("hot-sour-soup", 0, 0, 104), stone: () => pic("rock", 0, 0, 104) },
      reveal: () => counter(136) + bowlAt(66, 80, "#f9a94b") + move("ex-show", pic("snowflake", 146, 44, 36) + goes(128, 82, 164, 82), 0.4) + move("ex-sway", pic("jelly", 244, 74, 124), 0),
    },
    onion: {
      stage: () => counter(262) + pic("mom", 128, 200, 128) + drops([[108, 210], [150, 210]]) + at(258, 238, 1, `<rect x="-60" y="6" width="120" height="16" rx="6" fill="#e0a86c" ${pen(2.6)}/>`) + onionOf(238, 214, 0.74, "cut") + at(292, 214, 0.9, `<path d="M-8 -34 H10 V16 Q-6 12 -8 -4Z" fill="#dfe5ec" ${pen(2.4)}/><rect x="-6" y="-58" width="14" height="26" rx="5" fill="#8a5a33" ${pen(2.4)}/>`) + ask(334, 206, 1.9),
      guess: { gas: () => onionOf(0, 18, 0.96, "gas"), sorry: () => onionOf(0, 2, 1.1, "sad"), sleepy: () => onionOf(-2, 4, 1.04, "sleepy") },
      reveal: () => counter(136) + onionOf(78, 92, 0.96, "gas") + move("ex-gust", [[136, 30], [140, 62], [136, 94]].map(([a, b]) => line(`M${a} ${b} q12 -9 24 0 t24 0`, "#7cc06a", 5)).join(""), 0) + move("ex-pop", at(268, 72, 1, `<path d="M-58 0 Q0 -52 58 0 Q0 46 -58 0Z" fill="#fff" ${pen(3.4)}/><circle r="21" fill="#8a5a33"/><circle r="10" fill="#2c2a31"/><circle cx="-6" cy="-7" r="4" fill="#fff"/>${line("M-40 -28 l-8 -10 M-14 -38 l-3 -12 M14 -38 l3 -12 M40 -28 l8 -10", LINE, 4)}`), 0.5) + move("ex-sink", drops([[234, 122], [262, 134], [292, 124]]), 1),
    },
    eggfoam: {
      stage: () => counter(268) + bowlWith(146, 222, 1.2, "egg") + whisk(172, 194, 0.78, 24) + ask(288, 206, 2.6),
      guess: { foam: () => bowlWith(0, 8, 1, "foam"), oil: () => bowlWith(0, 8, 1, "oil"), sand: () => bowlWith(0, 8, 1, "sand") },
      reveal: () => counter(136) + bowlWith(66, 82, 0.96, "egg") + move("ex-sway", whisk(84, 54, 0.8, 20), 0) + move("ex-show", goes(124, 88, 148, 88), 0.4) + move("ex-pop", bowlWith(206, 86, 1.02, "foam"), 0.8) + move("ex-show", goes(262, 88, 280, 88), 1.3) + move("ex-pop", pic("cake", 322, 76, 74), 1.6),
    },
    soysauce: {
      stage: () => counter(268) + soySauce(156, 208, 1.36) + ask(280, 206, 2.8),
      guess: { soy: () => soyBeans(0, 0, 1.2), cola: () => pic("cola", 0, 0, 104), ink: () => pic("ink", 0, 0, 104) },
      reveal: () => counter(136) + soyBeans(46, 74, 0.86) + plus(86, 78) + at(116, 76, 0.9, pic("wheat-ear", 0, 0, 62)) + plus(146, 78) + cupOf(174, 78, 0.68, "#cfe8f6") + move("ex-show", goes(200, 78, 216, 78), 0.4) + move("ex-pop", at(252, 78, 0.94, `<path d="M-24 -30 C-40 -8 -34 34 -20 38 H20 C34 34 40 -8 24 -30Z" fill="#b8683f" ${pen(3)}/><path d="M-28 -34 H28 V-24 H-28Z" fill="#8a4a2a" ${pen(2.6)}/>${kit.page(0, 8, 1)}`), 0.7) + move("ex-show", goes(288, 78, 300, 78), 1.2) + move("ex-pop", soySauce(332, 74, 0.72), 1.4),
    },
    yogurt: {
      stage: () => counter(270) + pic("milk", 98, 210, 118) + plus(166, 212) + goodGerm(208, 196, 1.2, "#9fd48d") + goodGerm(222, 228, 1.2, "#f7a1bd") + goes(254, 212, 278, 212) + ask(316, 208, 2.4),
      guess: { yogurt: () => pic("yogurt", 0, 0, 106), juice: () => pic("juice", 0, 0, 104), oil: () => oilBottle(0, 2, 1.1, 180) },
      reveal: () => counter(136) + milkGlass(66, 80, 1.1, move("ex-pop", goodGerm(-6, 8, 0.72, "#9fd48d") + goodGerm(5, 28, 0.72, "#f7a1bd") + goodGerm(7, -8, 0.72, "#8fc3ea"), 0.3)) + move("ex-show", clockAt(150, 46, 0.72, 8, 0) + goes(128, 92, 170, 92), 0.6) + move("ex-pop", pic("yogurt", 244, 74, 124), 1),
    },
    redcabbage: {
      stage: () => counter(268) + redCabbage(64, 224, 0.86) + glassOf(150, 212, 1.2, "#7d4fa8") + pic("lemon", 238, 196, 92) + drops([[196, 190], [190, 206]]) + ask(318, 214, 2.4),
      guess: { pink: () => glassOf(0, 0, 1.22, "#ef6fa0"), green: () => glassOf(0, 0, 1.22, "#7cc06a"), black: () => glassOf(0, 0, 1.22, "#3b3a4a") },
      reveal: () => counter(136) + glassOf(62, 78, 1.18, "#7d4fa8") + plus(112, 78) + pic("lemon", 158, 72, 78) + move("ex-show", goes(204, 78, 226, 78), 0.4) + move("ex-pop", glassOf(278, 76, 1.3, "#ef6fa0"), 0.8) + move("ex-show", bang(332, 34, 0.8), 1.3),
    },

    // 世界
    seaaround: {
      stage: () => wash("#fff6e6") + `<rect x="52" y="150" width="270" height="128" rx="22" fill="#fff" stroke="${GOLD}" stroke-width="3" stroke-dasharray="7 6"/>` + taiwanOf(187, 214, 1.7) + ask(98, 212, 2.2) + ask(276, 212, 2.2),
      guess: { sea: () => pic("sea", 0, 0, 106), desert: () => pic("desert", 0, 0, 104), snow: () => pic("snowfield", 0, 0, 104) },
      reveal: () => wash("#8fc9ee") + [[24, 30], [40, 110], [262, 24], [280, 124]].map(([a, b]) => line(`M${a} ${b} q9 -7 18 0 t18 0 t18 0`, "#fff", 3.4)).join("") + taiwanOf(178, 75, 2) + move("ex-show", arrow(146, 74, 118, 74, 5) + arrow(204, 74, 236, 74, 5), 0.5) + move("ex-slide", pic("ship", 312, 74, 66), 0.6, 40) + move("ex-slide", pic("sailboat", 70, 74, 56), 0.9, -30),
    },
    farplane: {
      stage: () => wash("#eaf5fb") + earthOf(214, 214, 50) + child("mei", 74, 188, 1.1, { mood: "happy" }) + pic("suitcase", 118, 246, 52) + ask(318, 208, 2.4),
      guess: { plane: () => pic("plane", 0, 0, 106), ship: () => pic("ship", 0, 0, 104), bike: () => pic("bicycle", 0, 0, 104) },
      reveal: () => wash(skyDay) + `<rect x="-400" y="92" width="1200" height="200" fill="#8fc9ee"/>` + line("M-400 92 " + "q16 -7 32 0 t32 0 ".repeat(18), "#fff", 3) + pic("ship", 86, 82, 72) + kit.page(132, 122, 0.8) + kit.page(158, 122, 0.8) + kit.page(184, 122, 0.8) + move("ex-slide", pic("plane", 280, 40, 88) + line("M206 58 h-26 M204 44 h-34 M210 30 h-20", "#fff", 4), 0.2, -190) + move("ex-pop", kit.page(306, 118, 1), 1.2),
    },
    icehome: {
      stage: () => wash("#eaf5fb") + bigPenguin(150, 214, 1.12) + ask(262, 206, 2.8),
      guess: { ice: () => wash("#dff1fb") + pic("iceberg", 0, 0, 106), desert: () => pic("desert", 0, 0, 104), forest: () => pic("forest", 0, 0, 104) },
      reveal: () => wash("#dff1fb") + `<path d="M-400 104 C0 84 200 98 800 96 V400 H-400Z" fill="#fff"/>` + pic("iceberg", 60, 62, 92) + pic("iceberg", 322, 58, 78) + move("ex-pop", bigPenguin(168, 78, 1), 0.3) + move("ex-pop", bigPenguin(232, 88, 0.8), 0.8) + pic("snowflake", 122, 24, 26) + pic("snowflake", 268, 22, 24),
    },
    watercity: {
      stage: () => wash(skyDay) + houseRow(8, 244, 0.86) + houseRow(222, 244, 0.86) + canal(244) + ask(180, 206, 2.6),
      guess: { boat: () => wash(skyDay) + canal(14) + gondola(-2, 12, 0.8), bus: () => pic("bus", 0, 0, 104), train: () => pic("train", 0, 0, 104) },
      reveal: () => wash(skyDay) + houseRow(10, 88, 0.74) + houseRow(244, 88, 0.74) + canal(88) + move("ex-slide", gondola(190, 104, 1.14, true), 0.2, -120),
    },
    pyramid: {
      stage: () => wash("#fdebc4") + pic("sun", 322, 170, 54) + ground(246, DESERT) + camelAt(122, 270, 1.15) + ask(236, 206, 2.8),
      guess: { pyramid: () => pic("pyramid", 0, 0, 106), wheel: () => pic("ferris-wheel", 0, 0, 104), snowman: () => pic("snowman", 0, 0, 104) },
      reveal: () => wash("#fdebc4") + ground(118, DESERT) + move("ex-rise", at(150, 122, 1, `${OUT("M-104 0 L0 -104 L104 0Z", "#edc06f", 3)}<path d="M0 -104 L30 0 H104Z" fill="#d9a650" ${pen(2.6)}/>${line("M-86 -17 H86 M-69 -35 H69 M-52 -52 H52 M-35 -69 H35 M-60 -17 v17 M-20 -17 v17 M50 -17 v17 M-40 -35 v18 M0 -35 v18 M36 -35 v18 M-22 -52 v17 M18 -52 v17", "#b98a3a", 2.4)}`), 0.2) + move("ex-pop", child("me", 316, 74, 0.86, {}) + at(316, 74, 0.86, `<path d="M-22 14 C-26 -30 26 -30 22 14 L15 12 C15 -10 8 -14 0 -14 C-8 -14 -15 -10 -15 12Z" fill="${YELLOW}" ${pen(2.4)}/><path d="M-21 0 h6 M-20 8 h5 M21 0 h-6 M20 8 h-5 M-12 -20 v6 M12 -20 v6 M0 -24 v8" stroke="${BLUE}" stroke-width="3.400"/>`), 0.9),
    },
    yurt: {
      guess: { yurt: () => tent(0, 0, 1.04), brick: () => brickHouse(0, 0, 1), tower: () => pic("building", 0, 0, 104) },
      reveal: () => wash(skyDay) + ground(112, "#c5e3ad") + tent(58, 74, 0.88) + move("ex-show", goes(108, 82, 124, 82), 0.3) + move("ex-pop", yurtFrame(172, 80, 0.86), 0.5) + move("ex-show", goes(218, 82, 234, 82), 1) + move("ex-pop", yurtPacked(280, 84, 0.72), 1.2) + pic("sheep", 332, 104, 44) + pic("sheep", 104, 126, 34),
    },
    aussie: {
      stage: () => wash("#eaf5fb") + halfGlobe(176, 214, 68) + pic("sun", 266, 172, 54) + line("M206 190 L240 178", GOLD, 4) + arrow(238, 250, 204, 248, 5) + ask(264, 250, 2) + pic("shaved-ice", 320, 178, 50),
      guess: { winter: () => wash("#e8f2fa") + inCoat(12, -4, 1) + bareTree(-34, 22, 0.8) + pic("snowflake", -30, -44, 26), summer: () => pic("beach", 0, 0, 106), spring: () => pic("cherry-blossom", 0, 0, 104) },
      reveal: () => wash("#eaf5fb") + halfGlobe(186, 76, 64) + pic("sun", 46, 34, 52) + pic("watermelon", 88, 62, 42) + line("M74 34 L204 58", GOLD, 4) + move("ex-show", line("M218 112 L256 108", GOLD, 4), 0.5) + move("ex-pop", inCoat(284, 86, 0.86) + bareTree(326, 112, 0.8) + pic("snowflake", 322, 56, 28), 0.7),
    },
    farnight: {
      stage: () => `<rect x="-400" y="100" width="588" height="300" fill="${skyDay}"/><rect x="188" y="100" width="600" height="300" fill="#fff6e6"/><path d="M188 100 V300" ${pen(3)}/>` + pic("sun", 52, 174, 52) + taiwanOf(78, 238, 1.2) + clockAt(142, 212, 1.2, 9, 0) + cityOf(258, 282, 0.86, false, true) + ask(324, 206, 2.4),
      guess: { night: () => wash("#2f3a63") + twinkle([[-50, -48], [40, -52], [-20, -58]]) + pic("moon", 48, -30, 38) + cityOf(-6, 62, 0.94, true), day: () => wash(skyDay) + pic("sun", 50, -34, 44) + cityOf(-6, 62, 0.94) },
      reveal: () => night() + twinkle([[322, 24], [338, 104], [262, 20], [300, 134]]) + pic("sun", 40, 76, 78) + [48, 76, 104].map((b) => arrow(88, b, 116, b, 4)).join("") + at(180, 76, 1, `<circle r="56" fill="#8fc9ee"/><path d="M0 -56 A56 56 0 0 1 0 56Z" fill="#24305a"/>${taiwanOf(-28, 0, 0.95)}${cityOf(28, 22, 0.42, true)}<circle r="56" fill="none" ${pen(3.4)}/>`) + move("ex-pop", pic("moon", 290, 70, 62), 0.8),
    },
    everest: {
      stage: () => wash(skyDay) + ground(268) + pic("mountain", 112, 214, 118) + child("bro", 216, 196, 1, { r: [28, -4] }) + ask(294, 204, 2.6),
      guess: { everest: () => wash(skyDay) + PEAKS.everest(0, 8, 0.96), yushan: () => wash(skyDay) + PEAKS.yushan(0, 8, 0.96), fuji: () => wash(skyDay) + PEAKS.fuji(0, 8, 0.94) },
      reveal: () => wash(skyDay) + `<rect x="-400" y="136" width="1200" height="200" fill="#d6ecc6"/>` + move("ex-rise", PEAKS.everest(122, 74, 1.3), 0.2) + move("ex-rise", at(246, 104, 0.62, PEAKS.yushan(0, 0, 1.16)), 0.5) + move("ex-rise", at(322, 106, 0.6, PEAKS.fuji(0, 0, 1)), 0.7) + move("ex-pop", at(192, 34, 1, `<circle r="17" fill="${YELLOW}" ${pen(2.4)}/>${label("1", 0, 8, 22)}`), 1.2),
    },
    longwall: {
      stage: () => wash(skyDay) + pic("great-wall", 156, 212, 144) + ask(282, 206, 2.8),
      guess: { enemy: () => wash(skyDay) + guardOn(0, -14, 0.8) + longWall(0, 38, 0.72), laundry: () => wash(skyDay) + longWall(0, 38, 0.72) + line("M-50 -36 H50", LINE, 3) + pic("shirt", -22, -16, 44) + pic("pants", 24, -14, 42), slide: () => pic("slide", 0, 0, 104) },
      reveal: () => wash(skyDay) + ground(128, "#b9d9a0") + guardOn(76, 54, 0.86) + longWall(120, 100, 1.2) + at(150, 74, 1, `<rect x="-20" y="-14" width="40" height="22" fill="#b9bec8" ${pen(2.6)}/>`) + move("ex-show", flameOf(150, 54, 0.9), 0.3) + move("ex-steam", `<g fill="#8d95a3" opacity=".8"><circle cx="150" cy="30" r="9"/><circle cx="160" cy="16" r="12"/></g>`, 0) + move("ex-slide", at(312, 92, 1, horseMan), 0.8, 60) + move("ex-show", bang(248, 48, 1), 1.2),
    },
  };
});
