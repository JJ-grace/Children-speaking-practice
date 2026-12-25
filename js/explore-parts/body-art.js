(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreArtParts = Object.assign(root.BOBO.exploreArtParts || {}, { body: factory });
})(typeof globalThis !== "undefined" ? globalThis : this, function (kit) {
  // The pictures for js/explore-parts/body.js. kit: everything js/explore-art.js draws with.
  const { RED, YELLOW, GOLD, SKIN, round, pen, at, pic, move, face, arrow, plus, no, ground, drops, twice, NIGHT, night, twinkle, cloudOf, child, says, heart, ask, dash, seaAt, wash, tick, sunBall, scentOf, bagOf, redApple, petals, bigTree, smoke, mold, stone } = kit;
  const line = (d, w, color) => `<path d="${d}" stroke="${color || "#7b5a45"}" stroke-width="${w || 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const many = (list, fn) => list.map((row, i) => fn(...row, i)).join("");
  // Something that is not there: its place, dashed.
  const gone = (x, y, w, h, inner) => `<g opacity=".32">${inner}</g><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="14" fill="none" stroke="#d94a3d" stroke-width="3" stroke-dasharray="7 6"/>`;
  const smell = (x, y, s) => at(x, y, s, [-14, 0, 14].map((a) => line(`M${a} 12 q-7 -7 0 -13 t0 -13`, 4.4, "#9db86a")).join(""));
  const spark = (x, y, s) => at(x, y, s || 1, line("M0 -9 V-4 M0 9 V4 M-9 0 H-4 M9 0 H4", 3, GOLD));

  // ---------- 身體 ----------
  // A child from the front, large, with one place of the body lit: spot [y] and what is drawn there.
  const bodyKid = (x, y, s, inner) => at(x, y, s, `${child("me", 0, -14, 1, { mood: "smile", l: [-22, 34], r: [22, 34] })}${inner || ""}`);
  const lit = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3c4" stroke="${GOLD}" stroke-width="2"/>`;
  const redHeart = (x, y, s) => at(x, y, s, `<path d="M0 12 C-22 -3 -13 -18 0 -7 C13 -18 22 -3 0 12Z" fill="${RED}" ${pen(2.2)}/>`);
  const brainOf = (x, y, s) => at(x, y, s, `<path d="M-22 6 C-32 0 -28 -14 -18 -14 C-16 -24 -2 -24 0 -18 C4 -25 18 -23 18 -13 C28 -12 30 1 21 6 C18 15 4 14 0 10 C-6 15 -19 14 -22 6Z" fill="#f7a8b8" ${pen(2.4)}/>${line("M0 -17 V9 M-19 -4 q6 -4 9 1 M-13 -13 q4 3 9 0 M-10 7 q3 -5 8 -3 M9 -13 q2 5 8 3 M8 -1 q5 -4 11 0 M7 7 q3 -3 7 0", 2, "#d4708a")}`);
  // A pale body from the neck to the hips, to show what is inside.
  const torso = (x, y, s, inner) => at(x, y, s, `<path d="M-9 -58 V-46 C-34 -44 -44 -34 -44 -14 L-40 44 H40 L44 -14 C44 -34 34 -44 9 -46 V-58Z" fill="${SKIN}" ${pen(2.6)}/>${inner}`);
  const lungsOf = (x, y, s) => at(x, y, s, `${twice("M0 -34 V-14 M0 -16 L-9 -6 M0 -16 L9 -6", "#fbd9df", 8, 4)}<path d="M-5 -14 C-14 -26 -32 -4 -33 18 C-33 30 -14 26 -6 18Z M5 -14 C14 -26 32 -4 33 18 C33 30 14 26 6 18Z" fill="#f7a8b8" ${pen(2.4)}/>${line("M-13 -4 q-8 8 -11 18 M13 -4 q8 8 11 18", 2, "#d4708a")}`);
  // The belly with bubbles of gas in it.
  const bubblesIn = (list) => many(list, (a, b, r) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" fill-opacity=".85" stroke="#8fc9ee" stroke-width="2"/>`);
  const gasPuff = (x, y, s) => at(x, y, s, `<path d="M-26 12 a13 13 0 0 1 1 -24 a17 17 0 0 1 29 -8 a15 15 0 0 1 23 14 a12 12 0 0 1 -4 20 q-25 7 -49 -2z" fill="#eef3c8" stroke="#b7c26a" stroke-width="2.6"/>${line("M-13 -4 H3 a5 5 0 1 0 -5 -5 M-9 6 H12", 2.6, "#b7c26a")}`);
  // A large face from the front, with the ears, the eyebrows and the lips to be seen.
  function bigFace(x, y, s, mark) {
    const drop = (a, b) => drops([[a, b]]);
    return at(x, y, s, `<circle cx="-47" cy="4" r="10" fill="${SKIN}" ${pen(2.4)}/><circle cx="47" cy="4" r="10" fill="${SKIN}" ${pen(2.4)}/><circle r="46" fill="${SKIN}" ${pen(2.6)}/><path d="M-46 -8 C-48 -58 48 -58 46 -8 C32 -44 -32 -44 -46 -8Z" fill="#5d4436" ${pen(2.4)}/>
      <path d="M-30 -6 Q-18 -15 -7 -8 M30 -6 Q18 -15 7 -8" stroke="#5d4436" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="-17" cy="6" r="4.4" fill="#4a3a32"/><circle cx="17" cy="6" r="4.4" fill="#4a3a32"/><ellipse cx="-29" cy="17" rx="7" ry="4" fill="#f7a8a8"/><ellipse cx="29" cy="17" rx="7" ry="4" fill="#f7a8a8"/><path d="M-9 25 Q0 33 9 25" stroke="#c9593a" stroke-width="4" fill="none" stroke-linecap="round"/>${mark ? mark(drop) : ""}`);
  }
  const browsOnly = (x, y, s) => at(x, y, s, `<path d="M-46 8 Q-28 -16 -7 0 M46 8 Q28 -16 7 0" stroke="#5d4436" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M-34 24 q8 -6 16 0 M18 24 q8 -6 16 0" stroke="#4a3a32" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  const kidneys = (x, y, s) => at(x, y, s, [-1, 1].map((d) => `<path d="M${d * 8} -16 C${d * 34} -26 ${d * 38} 22 ${d * 12} 18 C${d * 4} 14 ${d * 16} 2 ${d * 8} -16Z" fill="#c9694f" ${pen(2.4)}/>${line(`M${d * 11} 4 Q${d * 4} 14 ${d * 4} 34`, 4, "#f0c75e")}`).join(""));
  const yellowDrops = (list) => list.map(([x, y]) => `<path d="M${x} ${y - 8} q-7 10 0 14 q7 -4 0 -14z" fill="#f9dc6a" stroke="#d9a92e" stroke-width="1.8"/>`).join("");
  // A forearm; how: bumps, leaves or gold.
  function armOf(x, y, s, how) {
    const fill = how === "gold" ? "#f9d04b" : SKIN;
    const spots = [[-34, -6], [-22, 7], [-12, -8], [0, 5], [11, -7], [22, 6], [33, -5]];
    const on = how === "bump" ? many(spots, (a, b) => `<circle cx="${a}" cy="${b}" r="3.6" fill="#f3b9a0" stroke="#c98468" stroke-width="1.4"/>${line(`M${a} ${b - 3} v-11`, 1.8, "#5d4436")}`)
      : how === "leaf" ? many([[-30, -14, -20], [-12, -16, 14], [8, -16, -10], [28, -13, 24]], (a, b, t) => at(a, b, 1, `<path d="M0 2 q-13 -11 0 -30 q13 19 0 30z" fill="#7cc06a" ${pen(2)}/><path d="M0 2 V-18" ${pen(1.6)}/>`, t))
        : how === "gold" ? spark(-26, -4, 0.9) + spark(4, 5, 0.8) + spark(30, -6, 0.9) : "";
    return at(x, y, s, `<path d="M-50 -17 H40 a17 17 0 0 1 0 34 H-50Z" fill="${fill}"/><path d="M-50 -17 H40 a17 17 0 0 1 0 34 H-50" fill="none" ${pen(2.8)}/>${on}`);
  }
  // A nose from the front, one side open to look in.
  const noseIn = (x, y, s, inner) => at(x, y, s, `<path d="M-14 -46 C-12 -20 -44 -4 -42 18 C-40 38 -14 36 0 30 C14 36 40 38 42 18 C44 -4 12 -20 14 -46Z" fill="${SKIN}" ${pen(2.8)}/><ellipse cx="-19" cy="20" rx="13" ry="10" fill="#c98468"/><ellipse cx="19" cy="20" rx="13" ry="10" fill="#c98468"/>${inner || ""}`);
  const dustDots = (list) => many(list, (a, b) => `<circle cx="${a}" cy="${b}" r="3.2" fill="#8d8f98" stroke="#5f616a" stroke-width="1"/>`);
  const snot = (x, y, s) => at(x, y, s, `<path d="M-13 2 C-14 -9 13 -10 13 1 C13 9 6 6 5 13 C3 18 -2 15 -2 9 C-6 13 -13 10 -13 2Z" fill="#c9dd86" stroke="#8fa84e" stroke-width="2.2"/>${dustDots([[-6, 0], [2, -3], [7, 2], [-1, 5]])}`);
  // An eye; how: open (wet) or closed.
  const eyeBig = (x, y, s, iris, wet) => at(x, y, s, `<path d="M-46 0 Q0 -42 46 0 Q0 42 -46 0Z" fill="${iris === "all" ? "#8fd08a" : "#fff"}" ${pen(3)}/><circle r="19" fill="${iris === "all" ? "#3f9a4c" : "#b5794a"}" ${pen(2)}/><circle r="9" fill="#1f1a18"/><circle cx="-6" cy="-7" r="4" fill="#fff"/>${line("M-36 -17 l-7 -9 M-15 -27 l-3 -10 M15 -27 l3 -10 M36 -17 l7 -9", 3)}${wet ? drops([[-26, 24], [27, 23]]) + `<path d="M-31 8 Q0 32 31 8" stroke="#8fc9ee" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>` : ""}`);
  const eyeShut = (x, y, s) => at(x, y, s, `<path d="M-46 0 Q0 34 46 0 Q0 -14 -46 0Z" fill="${SKIN}" ${pen(3)}/>${line("M-33 14 l-6 9 M-13 21 l-2 10 M13 21 l2 10 M33 14 l6 9", 3)}`);
  const spin = (x, y, r) => line(`M${x - r} ${y} a${r} ${round(r * 0.38)} 0 1 0 ${r} ${round(-r * 0.38)}`, 5, GOLD) + `<path d="M${x - 6} ${round(y - r * 0.38 - 9)} l13 9 l-12 9" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  // The three small loops of the inner ear, with water in them.
  const earLoops = (x, y, s) => at(x, y, s, `${twice("M-6 14 C-40 6 -34 -34 -8 -26 C8 -20 4 2 -2 14", "#8fc9ee", 14, 9)}${twice("M2 14 C6 -14 34 -36 40 -12 C44 8 22 18 6 18", "#8fc9ee", 14, 9)}${twice("M4 20 C24 26 26 46 6 42 C-4 40 -4 28 0 20", "#8fc9ee", 14, 9)}<circle cx="0" cy="17" r="11" fill="#8fc9ee" ${pen(2.4)}/>${line("M-26 -14 q5 -5 10 0 M24 -14 q5 -5 10 0 M8 34 q4 -4 8 0", 2.4, "#fff")}`);
  const boneBit = (x, y, l, turn) => at(x, y, 1, `<path d="M${-l} -3 a4 4 0 1 0 -4 3 a4 4 0 1 0 4 3 H${l} a4 4 0 1 0 4 -3 a4 4 0 1 0 -4 -3Z" fill="#fffaf0" ${pen(1.8)}/>`, turn);
  const stomachOf = (x, y, s, inner) => at(x, y, s, `<path d="M-6 -40 V-22 C-8 -14 -4 -8 6 -14 C30 -26 44 6 24 28 C8 44 -22 40 -34 26 L-28 16 C-18 24 -4 22 -2 8 C-4 -4 -20 -8 -18 -24 V-40Z" fill="#f39a8c" ${pen(2.8)}/>${inner || ""}`);
  const smallGut = (x, y, s) => at(x, y, s, twice("M-26 -26 H22 a8 8 0 0 1 0 16 H-22 a8 8 0 0 0 0 16 H22 a8 8 0 0 1 0 16 H-20 a8 8 0 0 0 0 14 H8", "#f7b2a4", 14, 9));
  const largeGut = (x, y, s) => at(x, y, s, `${twice("M-30 34 V-22 a8 8 0 0 1 8 -8 H22 a8 8 0 0 1 8 8 V20 a8 8 0 0 1 -8 8 H4 V42", "#d98a78", 22, 16)}${line("M-37 -8 h13 M-37 8 h13 M-37 22 h13 M-12 -37 v13 M4 -37 v13 M24 -6 h13 M24 8 h13", 2, "#b5644f")}`);
  // A tongue; where the sweet is tasted lights up.
  const tongueOf = (x, y, s, where) => at(x, y, s, `<path d="M-32 -44 C-40 -10 -34 46 0 48 C34 46 40 -10 32 -44 Q0 -56 -32 -44Z" fill="#f48f9b" ${pen(2.8)}/>${line("M0 -34 V22", 2.6, "#d4708a")}${many({
    all: [[0, 36], [-15, 30], [15, 30], [-25, 12], [25, 12], [-28, -8], [28, -8], [-22, -32], [22, -32], [-8, -38], [8, -38]], tip: [[0, 38], [-13, 33], [13, 33], [-6, 26], [7, 26]], back: [[-22, -34], [-8, -39], [8, -39], [22, -34], [0, -28]], none: [],
  }[where], (a, b) => `<circle cx="${a}" cy="${b}" r="5.4" fill="${YELLOW}" stroke="#d9921a" stroke-width="2"/>`)}`);

  // ---------- 動物 ----------
  // An elephant from the side; the part that is asked about is in red.
  function elephantOf(x, y, s, mark, holds) {
    const c = (name) => (name && mark === name ? "#ee7f73" : mark ? "#cfd5df" : "#aab5c8");
    return at(x, y, s, `${twice("M54 -12 q14 10 10 30", c("tail"), 9, 4.5)}<path d="M61 16 l-3 12 h10z" fill="${mark === "tail" ? RED : "#59606e"}" ${pen(1.8)}/>
      <path d="M-24 18 C-26 -28 6 -38 28 -36 C52 -34 60 -14 56 14 V44 H38 V26 H4 V44 H-14 V24Z" fill="${c()}" ${pen(2.8)}/><path d="M-30 4 C-54 2 -58 -36 -30 -40 C-6 -42 2 -10 -14 4Z" fill="${c()}" ${pen(2.8)}/>
      ${holds ? twice("M-44 -8 C-58 2 -66 -8 -62 -26", c("trunk"), 17, 11) : twice("M-44 -8 C-54 8 -48 26 -58 38", c("trunk"), 17, 11)}
      <path d="M-14 -36 C12 -42 18 -8 0 4 C-12 6 -22 -8 -20 -24Z" fill="${mark === "ear" ? "#ee7f73" : mark ? "#dfe3ea" : "#c3ccdb"}" ${pen(2.6)}/><circle cx="-36" cy="-18" r="3" fill="#4a3a32"/>`);
  }
  const twig = (x, y, s, turn) => at(x, y, s, `${line("M0 0 V-34", 4)}${many([[-6, 1], [-16, -1], [-26, 1], [-34, -1]], (b, d) => `<path d="M0 ${b} q${d * 5} -13 ${d * 19} -10 q${-d * 3} 13 ${-d * 19} 10z" fill="#7cc06a" ${pen(1.8)}/>`)}`, turn);
  const flyBug = (x, y, s) => at(x, y, s, `<ellipse cx="-6" cy="-7" rx="8" ry="5" fill="#dff1fb" ${pen(1.6)} transform="rotate(-30 -6 -7)"/><ellipse cx="6" cy="-7" rx="8" ry="5" fill="#dff1fb" ${pen(1.6)} transform="rotate(30 6 -7)"/><ellipse rx="9" ry="6.5" fill="#59606e" ${pen(1.8)}/><circle cx="-7" cy="-1" r="2.6" fill="${RED}"/>`);
  const frogTongue = (x1, y1, x2, y2) => twice(`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 4} ${x2} ${y2}`, "#f48f9b", 10, 6);
  function chamOf(x, y, s, color, dark) {
    return at(x, y, s, `${line("M-52 28 H54", 8, "#7b5a45")}${line("M-52 28 H54", 4.4, "#c98d5b")}${twice("M34 10 C58 14 56 -12 42 -8 C34 -5 40 6 46 2", color, 10, 5.4)}${twice("M-12 14 l-4 12 M18 14 l4 12", color, 9, 5)}<path d="M-26 12 C-32 -20 24 -26 38 10 C26 20 -10 20 -26 12Z" fill="${color}" ${pen(2.6)}/>${line("M-10 -8 V12 M4 -11 V14 M18 -8 V13", 4.4, dark)}<path d="M-20 14 C-46 18 -52 2 -44 -6 C-38 -18 -22 -22 -18 -8Z" fill="${color}" ${pen(2.6)}/><circle cx="-33" cy="-4" r="6.4" fill="#fff" ${pen(1.8)}/><circle cx="-34" cy="-4" r="2.8" fill="#4a3a32"/>${line("M-46 7 q8 3 14 1", 2)}`);
  }
  // The smelly spray: drops that fly apart, in a cloud.
  const spray = (x, y, s) => at(x, y, s, `<path d="M-6 6 C4 -22 34 -38 60 -34 C78 -30 82 -8 74 8 C78 28 56 38 40 30 C20 30 0 20 -6 6Z" fill="#eef3c8" opacity=".9"/>${line("M2 2 L18 -10 M6 8 H26 M2 14 L18 22", 3, "#a9b84e")}${many([[30, -18], [46, -26], [36, -2], [54, -8], [68, -18], [40, 14], [58, 12], [72, 2], [50, 26]], (a, b) => `<path d="M${a + 5} ${b - 6} c5 6 6 12 0 13 c-6 -1 -5 -7 0 -13z" fill="#c5d35a" stroke="#8fa03a" stroke-width="1.4"/>`)}`);
  function cheetahOf(x, y, s) {
    const spots = [[-20, -10], [-8, -14], [4, -10], [16, -14], [28, -9], [-14, 0], [-2, 0], [10, 1], [22, 1], [34, -1], [46, 14], [-30, 16]];
    return at(x, y, s, `${twice("M42 -8 C62 -16 66 -34 78 -30", "#f6cf7f", 9, 5)}${line("M72 -31 l6 1", 8)}${twice("M-24 2 L-46 22 L-56 18 M-16 4 L-30 28 L-40 28 M34 0 L52 18 L66 14 M40 -2 L60 6 L70 0", "#f6cf7f", 11, 6.6)}
      <path d="M-34 -8 C-20 -22 24 -24 44 -12 C48 0 40 8 28 6 C10 2 -8 8 -26 10Z" fill="#f6cf7f" ${pen(2.6)}/>${many(spots.slice(0, 10), (a, b) => `<circle cx="${a}" cy="${b}" r="2.7" fill="#4a3a32"/>`)}
      <circle cx="-44" cy="-32" r="5" fill="#f6cf7f" ${pen(2)}/><circle cx="-30" cy="-34" r="5" fill="#f6cf7f" ${pen(2)}/><circle cx="-40" cy="-19" r="16" fill="#f6cf7f" ${pen(2.6)}/><ellipse cx="-46" cy="-12" rx="8" ry="6" fill="#fff6e6"/><circle cx="-46" cy="-21" r="2.4" fill="#4a3a32"/><circle cx="-34" cy="-21" r="2.4" fill="#4a3a32"/>${line("M-47 -18 q-3 6 0 10 M-34 -18 q2 6 -1 9", 2.2, "#4a3a32")}<path d="M-44 -14 h5 l-2.5 3z" fill="#4a3a32"/>`);
  }
  // A gecko seen from above, head up; mark: the part in red; tail: 1 whole, 0 lost, 0.4 growing again.
  function geckoOf(x, y, s, mark, tail, turn) {
    const c = (name) => (name && mark === name ? RED : mark ? "#dcebc6" : "#a5cf8a");
    const long = tail === undefined ? 1 : tail;
    const leg = (a, b, d) => `${twice(`M${d * 8} ${a} L${d * 24} ${b}`, c(), 9, 5)}${many([[d * 24, b]], (u, v) => [-5, 0, 5].map((k) => `<circle cx="${u + d * 4}" cy="${v + k}" r="2.8" fill="${c()}" ${pen(1.4)}/>`).join(""))}`;
    return at(x, y, s, `${long ? `<path d="M-6 26 Q-2 ${26 + 24 * long} ${8 * long} ${28 + 38 * long} Q8 ${26 + 22 * long} 6 26Z" fill="${c("tail")}" ${pen(2.2)}/>` : ""}${leg(-8, -18, -1)}${leg(-8, -18, 1)}${leg(18, 28, -1)}${leg(18, 28, 1)}<ellipse cy="6" rx="12" ry="23" fill="${c()}" ${pen(2.4)}/><path d="M-13 -22 C-14 -44 14 -44 13 -22 C10 -13 -10 -13 -13 -22Z" fill="${c("head")}" ${pen(2.4)}/>${[-8, 8].map((a) => `<circle cx="${a}" cy="-30" r="${mark === "eye" ? 7 : 5}" fill="${mark === "eye" ? RED : "#fff"}" ${pen(1.8)}/><circle cx="${a}" cy="-30" r="2.4" fill="#4a3a32"/>`).join("")}`, turn);
  }
  const lostTail = (x, y, s, turn) => at(x, y, s, `<path d="M-6 -20 Q-2 4 8 22 Q8 0 6 -20Z" fill="#a5cf8a" ${pen(2.2)}/>${line("M-16 -4 q-5 6 0 12 M18 -8 q5 6 0 12", 2.6, GOLD)}`, turn);
  // An owl sitting with its chest to us; its head to us, or turned right round.
  function owlOf(x, y, s, back) {
    const head = back
      ? `<path d="M-26 -22 L-30 -46 L-12 -38 H12 L30 -46 L26 -22 C24 -4 -24 -4 -26 -22Z" fill="#a5774e" ${pen(2.6)}/>${line("M-12 -28 q4 4 8 0 M4 -28 q4 4 8 0 M-16 -18 q4 4 8 0 M-4 -18 q4 4 8 0 M8 -18 q4 4 8 0", 2.2, "#7d573d")}`
      : `<path d="M-26 -22 L-30 -46 L-12 -38 H12 L30 -46 L26 -22 C24 -4 -24 -4 -26 -22Z" fill="#a5774e" ${pen(2.6)}/><circle cx="-11" cy="-24" r="10" fill="#fff" ${pen(2.2)}/><circle cx="11" cy="-24" r="10" fill="#fff" ${pen(2.2)}/><circle cx="-10" cy="-24" r="4.6" fill="#4a3a32"/><circle cx="10" cy="-24" r="4.6" fill="#4a3a32"/><path d="M-4 -17 h8 l-4 8z" fill="#f6b04b" ${pen(1.6)}/>`;
    return at(x, y, s, `<path d="M-24 -8 C-34 26 -18 42 0 42 C18 42 34 26 24 -8Z" fill="#b98a62" ${pen(2.6)}/><path d="M-14 -4 C-18 22 -10 34 0 34 C10 34 18 22 14 -4Z" fill="#f6e2c4"/>${line("M-8 8 q4 4 8 0 M2 8 q4 4 8 0 M-4 18 q4 4 8 0", 2.2, "#c98d5b")}${head}<path d="M-9 42 v5 M-4 42 v5 M4 42 v5 M9 42 v5" stroke="#f0a04b" stroke-width="3.6" stroke-linecap="round"/>`);
  }
  const branchOf = (x, y, w) => `${line(`M${x - w / 2} ${y} H${x + w / 2}`, 11)}${line(`M${x - w / 2} ${y} H${x + w / 2}`, 6.4, "#c98d5b")}`;
  const turnBack = (x, y, r) => line(`M${x - r} ${y + 4} A${r} ${round(r * 0.42)} 0 1 1 ${x + r * 0.5} ${round(y + r * 0.36)}`, 5, GOLD) + `<path d="M${round(x + r * 0.5 + 12)} ${round(y + r * 0.36 - 11)} l-13 11 l14 7" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  // A cat's face with long whiskers.
  const catFace = (x, y, s, whisker) => at(x, y, s, `<path d="M-30 -8 L-32 -38 L-14 -28 H14 L32 -38 L30 -8 C34 26 -34 26 -30 -8Z" fill="#f4ede4" ${pen(2.6)}/><path d="M-27 -30 l2 14 l8 -8z M27 -30 l-2 14 l-8 -8z" fill="#f7a8b8"/><circle cx="-12" cy="-8" r="3.6" fill="#4a3a32"/><circle cx="12" cy="-8" r="3.6" fill="#4a3a32"/><path d="M-4 1 h8 l-4 5z" fill="#ee8a94" ${pen(1.4)}/>${line("M0 6 q-5 6 -9 2 M0 6 q5 6 9 2", 2)}${line("M-16 2 L-52 -5 M-16 6 L-54 7 M-16 10 L-50 18 M16 2 L52 -5 M16 6 L54 7 M16 10 L50 18", whisker ? 3.6 : 2.6, whisker || "#7b5a45")}`);
  const post = (x, y, h) => `<rect x="${x - 9}" y="${y - h / 2}" width="18" height="${h}" rx="4" fill="#c98d5b" ${pen(2.4)}/>`;
  // An emperor penguin and its egg: on the feet, on the head or on the ice; flap: the skin that covers the egg.
  function emperor(x, y, s, where, flap) {
    const egg = (a, b, k) => at(a, b, k, `<path d="M0 -15 C9 -15 12 -3 12 2 C12 11 6 14 0 14 C-6 14 -12 11 -12 2 C-12 -3 -9 -15 0 -15Z" fill="#fff" ${pen(2.4)}/>`);
    return at(x, y, s, `<ellipse cx="-11" cy="49" rx="13" ry="5" fill="#59606e" ${pen(2)}/><ellipse cx="11" cy="49" rx="13" ry="5" fill="#59606e" ${pen(2)}/><path d="M-20 -14 C-46 2 -44 30 -34 34 C-26 34 -24 20 -22 8Z M20 -14 C46 2 44 30 34 34 C26 34 24 20 22 8Z" fill="#33405a" ${pen(2.6)}/><path d="M-27 44 C-34 -8 -22 -50 0 -50 C22 -50 34 -8 27 44 Q0 52 -27 44Z" fill="#33405a" ${pen(2.8)}/><path d="M-18 44 C-24 6 -14 -18 0 -18 C14 -18 24 6 18 44 Q0 50 -18 44Z" fill="#fff"/><path d="M-20 -16 C-20 -28 -13 -29 -11 -20 C-7 -10 7 -10 11 -20 C13 -29 20 -28 20 -16 C14 -4 -14 -4 -20 -16Z" fill="#f9c846"/><circle cx="-7" cy="-34" r="2.6" fill="#fff"/><circle cx="7" cy="-34" r="2.6" fill="#fff"/><path d="M-4 -29 h8 l-4 8z" fill="#f6964b" ${pen(1.4)}/>${where === "feet" ? egg(0, 36, 1) : where === "head" ? egg(0, -61, 1) : where === "ice" ? egg(43, 42, 1) : ""}${flap ? `<path d="M-19 10 C-22 34 -14 41 0 41 C14 41 22 34 19 10 Q0 2 -19 10Z" fill="#fff"/><path d="M-19 14 C-22 34 -14 41 0 41 C14 41 22 34 19 14" fill="none" ${pen(2.4)}/>` : ""}`);
  }
  const iceFloor = (y) => `<rect x="-400" y="${y}" width="1200" height="400" fill="#e6f4fc"/>${line(`M-400 ${y} H800`, 3, "#a9d6f2")}`;
  const batOf = (x, y, w, inner) => pic("bat", x, y, w) + (inner || "");
  const arcs = (x, y, d, color, n) => Array.from({ length: n || 3 }, (_, i) => line(`M${x + d * i * 13} ${y - 10 - i * 4} q${d * 9} ${10 + i * 4} 0 ${20 + i * 8}`, 4, color)).join("");
  // A cow's stomach as a bag with n rooms.
  function rooms(x, y, s, n) {
    const split = { 1: "", 4: "M0 -34 C-4 -10 4 10 0 34 M-46 2 H44", 10: "M-28 -30 V30 M-10 -34 V34 M10 -34 V34 M28 -28 V28 M-46 0 H45" }[n];
    return at(x, y, s, `<path d="M-46 4 C-50 -26 -22 -36 0 -34 C24 -37 48 -24 46 4 C46 28 22 36 0 34 C-24 36 -44 28 -46 4Z" fill="#f7b2a4" ${pen(2.8)}/>${split ? line(split, 3.4) : ""}`);
  }
  function flamingoOf(x, y, s, color, dark, down) {
    return at(x, y, s, `${line("M-4 20 V54 M8 20 L18 36 L8 46", 3.6, dark)}${twice(down ? "M-20 0 C-44 -20 -46 14 -40 34" : "M-20 2 C-46 -6 -14 -28 -30 -46", color, 12, 7)}<path d="M-26 6 C-22 -16 20 -20 34 0 C24 26 -20 28 -26 6Z" fill="${color}" ${pen(2.6)}/>${line("M2 2 q10 10 24 0", 2.6, dark)}${down ? `<circle cx="-40" cy="36" r="9" fill="${color}" ${pen(2.4)}/><path d="M-46 41 q-8 6 -6 14 q8 -2 13 -10z" fill="#4a3a32"/><circle cx="-41" cy="34" r="1.9" fill="#4a3a32"/>` : `<circle cx="-32" cy="-48" r="9" fill="${color}" ${pen(2.4)}/><path d="M-39 -46 q-12 0 -13 11 q9 1 17 -5z" fill="#4a3a32"/><circle cx="-34" cy="-50" r="1.9" fill="#4a3a32"/>`}`);
  }
  const algae = (x, y, s) => at(x, y, s, [-14, 0, 14].map((a) => line(`M${a} 16 q-7 -9 0 -18 t0 -16`, 5, "#4d9b6a")).join(""));
  const combBack = (x, y, w, h) => {
    const cells = [];
    for (let j = 0; j * 21 < h; j += 1) for (let i = 0; i * 24 < w; i += 1) cells.push(`<path d="M0 -13 L11.5 -6.5 V6.5 L0 13 L-11.5 6.5 V-6.500Z" transform="translate(${x + i * 24 + (j % 2 ? 12 : 0)},${y + j * 21})" fill="#f6c453" stroke="#d99a2b" stroke-width="2.4"/>`);
    return cells.join("");
  };
  const eightPath = (x, y, s) => at(x, y, s, `<path d="M-4 0 C-46 -34 -46 34 -4 0 H18 C58 -34 58 34 18 0" fill="none" stroke="#e8694a" stroke-width="4" stroke-dasharray="8 7" stroke-linecap="round"/>`);

  // ---------- 如果沒有 ----------
  const snowOn = (x, y, w) => pic("snowflake", x, y, w);
  const iceEarth = (x, y, w) => `<circle cx="${x}" cy="${y}" r="${round(w * 0.42)}" fill="#d9f0fd" stroke="#8fc9ee" stroke-width="4"/>${pic("earth", x, y, round(w * 0.86), 0.32)}${at(x, y, round(w / 100), line("M-20 -10 l9 9 l-4 12 M12 -22 l-4 11 l10 8 M4 14 l12 8", 2.6, "#8fc9ee"))}`;
  const gums = (x, y, s) => at(x, y, s, `<path d="M-44 -10 Q0 -36 44 -10 Q40 34 0 36 Q-40 34 -44 -10Z" fill="#a8423f" ${pen(2.8)}/><path d="M-38 -10 Q0 -31 38 -10 Q0 -17 -38 -10Z M-30 22 Q0 14 30 22 Q18 33 0 33 Q-18 33 -30 22Z" fill="#f7a8a8"/><ellipse cy="14" rx="18" ry="8" fill="#f48f9b"/>`);
  const biteMouth = (x, y, s) => at(x, y, s, `<path d="M-44 -10 Q0 -36 44 -10 Q40 34 0 36 Q-40 34 -44 -10Z" fill="#a8423f" ${pen(2.8)}/><path d="M-34 -13 Q0 -30 34 -13 L30 -2 Q0 -13 -30 -2Z M-26 24 Q0 15 26 24 L18 31 Q0 35 -18 31Z" fill="#fff" ${pen(1.8)}/>${line("M-17 -20 V-7 M0 -23 V-9 M17 -20 V-7", 1.8)}`);
  // A reservoir behind its dam, cut open: level 0 to 1.
  const lakeOf = (x, y, s, level) => at(x, y, s, `<path d="M-50 -30 L-34 34 H24 V-34 Z" fill="#f3e2c4"/><path d="M${round(-50 + 16 * (1 - level))} ${round(-26 + 56 * (1 - level))} L-34 34 H24 V${round(-26 + 56 * (1 - level))}Z" fill="#6bb3e0"/>${line(`M${round(-44 + 14 * (1 - level))} ${round(-24 + 56 * (1 - level))} q6 -4 12 0 t12 0 t12 0`, 2.4, "#fff")}<path d="M-60 -30 H-50 L-34 34 H24 V46 H-60Z" fill="#8fc48a" ${pen(2.4)}/><path d="M22 -36 H36 L48 46 H22Z" fill="#cfd4dc" ${pen(2.6)}/>`);
  const trashPile = (x, y, n) => many([[-30, 26], [2, 28], [33, 26], [-15, -2], [19, 0], [2, -28]].slice(0, n), (a, b, i) => at(x + a, y + b, 1, bagOf(0, 0, 0.66) + (i % 2 ? `<path d="M-8 6 h13" stroke="#8d99a8" stroke-width="3" stroke-linecap="round"/>` : "")));
  const milkOf = (x, y, s, bad) => at(x, y, s, `<path d="M-20 -22 L-10 -40 H12 L22 -22 V40 H-20Z" fill="${bad ? "#e6ecc2" : "#fff"}" ${pen(2.8)}/><path d="M-20 -22 H22" ${pen(2.4)}/><path d="M-10 -40 L-1 -22 L12 -40" fill="none" ${pen(2)}/><rect x="-20" y="-4" width="42" height="24" fill="${bad ? "#a9b84e" : "#8fc3ea"}"/>${bad ? '<path d="M-10 6 q3 3 6 0 M6 6 q3 3 6 0 M-5 15 q6 -5 12 0" stroke="#4a3a32" stroke-width="2.4" fill="none" stroke-linecap="round"/>' : face(1, 6, 0.8)}`);
  const appleTree = (x, y, s, n) => at(x, y, s, `<rect x="-7" y="12" width="14" height="36" rx="4" fill="#c98d5b" ${pen(2.4)}/><path d="M-34 18 a24 24 0 0 1 -4 -44 a34 32 0 0 1 64 -10 a26 26 0 0 1 10 54z" fill="#8fce82" ${pen(2.6)}/>${many([[-2, -10], [-24, -20], [18, -26], [-18, 4], [16, 2], [-4, -36], [28, -6], [-34, -6]].slice(0, n), (a, b) => redApple(a, b, 0.62))}`);
  const flowerTree = (x, y, s) => at(x, y, s, `<rect x="-7" y="12" width="14" height="36" rx="4" fill="#c98d5b" ${pen(2.4)}/><path d="M-34 18 a24 24 0 0 1 -4 -44 a34 32 0 0 1 64 -10 a26 26 0 0 1 10 54z" fill="#b9e0a5" ${pen(2.6)}/>${many([[-2, -10], [-24, -20], [18, -24], [-18, 4], [16, 2], [-2, -34]], (a, b) => petals(a, b, 0.9))}`);
  // A slope from the left top down to the right. how: bare, mud (sliding down) or trees with their roots.
  function slope(x, y, s, how) {
    const trees = how === "trees" ? many([[-34, -30], [-6, -8], [22, 12]], (a, b) => `${bigTree(a, b, 0.62)}${line(`M${a} ${b} v14 M${a} ${b + 2} l-10 14 M${a} ${b + 2} l10 14 M${a} ${b + 6} l-5 16 M${a} ${b + 6} l6 15`, 2.6, "#fff0d6")}`) : "";
    const mud = how === "mud" ? `<path d="M-22 -22 C-4 -14 0 8 20 14 C34 18 46 30 52 46 H18 C6 30 -18 14 -30 -6Z" fill="#8a5f3c" ${pen(2.4)}/>${line("M-8 -4 q12 8 18 20 M12 12 q14 8 22 24", 2.6, "#c98d5b")}` : "";
    return at(x, y, s, `<path d="M-56 46 V-42 C-34 -40 -20 -20 0 0 C20 18 34 26 56 34 V46Z" fill="#c99a6c" ${pen(2.6)}/><path d="M-56 -42 C-34 -40 -20 -20 0 0 C20 18 34 26 56 34" fill="none" stroke="${how === "trees" ? "#7cc06a" : "#dbb78e"}" stroke-width="6" stroke-linecap="round"/>${trees}${mud}`);
  }
  const rainLines = (x, y, w, n) => Array.from({ length: n }, (_, i) => line(`M${round(x - w / 2 + (i * w) / (n - 1))} ${y + (i % 2) * 9} l-4 13`, 3.4, "#6bb3e0")).join("");
  const aphid = (x, y, s) => at(x, y, s, `${line("M-5 5 l-5 5 M0 6 v6 M5 5 l5 5 M-7 -4 l-6 -5", 1.8)}<ellipse rx="9" ry="6.5" fill="#d3e87c" ${pen(1.9)}/><circle cx="-4" cy="-1" r="1.7" fill="#4a3a32"/>`);
  const APHIDS = [[-44, 12], [-24, -2], [-4, 14], [16, -6], [36, 6], [-28, 24], [2, -20], [26, -24], [52, -10], [-10, 32], [16, 22], [-42, -8]];
  const bugLeaf = (x, y, s, n, first) => at(x, y, s, `<path d="M-70 24 C-64 -40 10 -56 76 -30 C68 36 0 56 -70 24Z" fill="#9fd48d" ${pen(2.6)}/><path d="M-70 24 C-24 16 26 -4 64 -24" fill="none" ${pen(2)}/>${many(APHIDS.slice(first || 0, (first || 0) + n), (a, b) => aphid(a, b, 0.92))}`);
  // A hand from the back; thumb: true or folded away (dashed).
  const handOf = (x, y, s, thumb) => at(x, y, s, `${many([[-19, -40], [-7, -48], [6, -46], [18, -36]], (a, b) => twice(`M${a} 0 V${b}`, SKIN, 15, 10.4))}<path d="M-27 -6 C-28 24 -20 38 0 38 C20 38 28 22 26 -6Z" fill="${SKIN}" ${pen(2.6)}/><rect x="-24" y="-12" width="47" height="14" fill="${SKIN}"/>${thumb ? twice("M22 18 Q38 8 44 -10", SKIN, 16, 11) : `<path d="M24 22 Q34 16 38 4 Q42 -14 50 -10 Q56 -4 48 10 Q40 28 25 32" fill="none" stroke="#d94a3d" stroke-width="2.8" stroke-dasharray="5 5"/>`}`);
  const pencilOf = (x, y, s, turn) => at(x, y, s, `<rect x="-6" y="-46" width="12" height="70" fill="${YELLOW}" ${pen(2.2)}/><path d="M-6 24 H6 L0 40Z" fill="#f6dfbf" ${pen(2.2)}/><path d="M-2 34 H2 L0 40Z" fill="#4a3a32"/><rect x="-6" y="-54" width="12" height="9" rx="3" fill="#f48f9b" ${pen(2)}/>`, turn);
  // Fingers and thumb holding a pencil.
  const holdsPencil = (x, y, s) => at(x, y, s, `${pencilOf(-10, 2, 1.06, 24)}<path d="M14 2 C40 -10 60 4 58 28 C56 50 30 52 14 42Z" fill="${SKIN}" ${pen(2.6)}/>${twice("M44 6 Q20 -14 -6 8", SKIN, 15, 10.4)}${twice("M40 40 Q14 44 -10 22", SKIN, 16, 11)}`);
  const littleEarth = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8fc9ee" ${pen(2.6)}/>${at(x, y, r / 40, '<path d="M-30 -14 C-20 -34 4 -34 6 -22 C2 -12 -8 -14 -10 -2 C-18 4 -30 0 -30 -14Z M10 4 C22 -8 34 -2 32 10 C26 22 14 22 10 4Z M-18 18 q8 -4 14 4 q-2 10 -10 8z" fill="#8fce82"/>')}`;
  const jumper = (x, y, s, mood) => child("me", x, y, s, { mood: mood || "happy", l: [-26, 2], r: [26, 2], legs: "M-7 44 L-14 56 M7 44 L14 56" });
  // The sea at a post with marks: between low and high.
  const tide = (x, y, s, high, low, sweet) => at(x, y, s, `<rect x="-50" y="${low}" width="100" height="${64 - low}" fill="#6bb3e0"/><rect x="-50" y="${high}" width="100" height="${low - high}" fill="#bfe0f5"/>${line(`M-50 ${high} q8 -5 16 0 t17 0 t17 0 t17 0 t17 0 t16 0`, 3, "#5aa9dc")}${line(`M-50 ${low} H50`, 2.4, "#5aa9dc")}${sweet ? pic("candy", -20, low + 6, 40) + pic("candy", 24, low + 18, 36) : arrow(0, (high + low) / 2, 0, high + 2, low - high < 26 ? 2.4 : 4) + arrow(0, (high + low) / 2, 0, low - 2, low - high < 26 ? 2.4 : 4)}`);
  const leafBit = (x, y, turn, fill, s) => at(x, y, s || 1, `<path d="M-14 0 Q0 -13 14 0 Q0 13 -14 0Z" fill="${fill}" ${pen(1.9)}/><path d="M-14 0 H9" ${pen(1.4)}/>`, turn);
  const FALL = ["#e8a044", "#d9743c", "#f2c14e", "#c98d5b"];
  const leafHeap = (x, y, s, layers) => at(x, y, s, Array.from({ length: layers }, (_, j) => Array.from({ length: layers - j + 1 }, (_, i) => leafBit((i - (layers - j) / 2) * 20 + (j % 2) * 3, 40 - j * 13, (i * 47 + j * 31) % 60 - 30, FALL[(i + j * 2) % 4])).join("")).join(""));
  const bareTree = (x, y, s) => at(x, y, s, `${line("M0 48 V-10 M0 14 L-24 -14 M0 4 L22 -20 M0 -8 L-10 -36 M0 -8 L10 -38 M-14 -2 L-32 -4 M13 -10 L32 -12", 7)}${line("M0 48 V-10 M0 14 L-24 -14 M0 4 L22 -20 M0 -8 L-10 -36 M0 -8 L10 -38 M-14 -2 L-32 -4 M13 -10 L32 -12", 3.4, "#c98d5b")}`);
  const kelpOf = (x, y, h, s) => at(x, y, s || 1, `${line(`M0 0 ${Array.from({ length: Math.round(h / 16) }, (_, i) => `q${i % 2 ? 7 : -7} -8 0 -16`).join(" ")}`, 5, "#3f8a52")}${Array.from({ length: Math.round(h / 16) }, (_, i) => `<path d="M0 ${-8 - i * 16} q${i % 2 ? 9 : -9} -10 ${i % 2 ? 20 : -20} -8 q${i % 2 ? -5 : 5} 10 ${i % 2 ? -20 : 20} 8z" fill="#5fae5c" ${pen(1.7)}/>`).join("")}`);
  const urchin = (x, y, s) => at(x, y, s, `${Array.from({ length: 14 }, (_, i) => `<path d="M0 -8 V-19" stroke="#6b3fa0" stroke-width="2.8" stroke-linecap="round" transform="rotate(${round(i * 25.7)})"/>`).join("")}<circle r="11" fill="#9b6fd0" stroke="#6b3fa0" stroke-width="2.2"/><circle cx="-4" cy="-1" r="1.6" fill="#2f2a27"/><circle cx="4" cy="-1" r="1.6" fill="#2f2a27"/>`);
  // An otter floating on its back, a sea urchin on its belly.
  const otterOf = (x, y, s, eats) => at(x, y, s, `<path d="M44 2 C60 -8 72 -2 78 6 C66 8 58 14 46 12Z" fill="#8a5f3c" ${pen(2.4)}/><path d="M-22 -4 C-6 -16 34 -16 50 0 C46 16 -10 20 -24 10Z" fill="#a5774e" ${pen(2.6)}/><path d="M-10 -5 C6 -12 28 -10 40 -1 C30 4 2 6 -10 -5Z" fill="#dcb98c"/><circle cx="-42" cy="-14" r="5" fill="#8a5f3c" ${pen(2)}/><circle cx="-24" cy="-20" r="5" fill="#8a5f3c" ${pen(2)}/><circle cx="-31" cy="-4" r="16" fill="#a5774e" ${pen(2.6)}/><ellipse cx="-32" cy="2" rx="10" ry="7" fill="#f3e0c4"/><ellipse cx="-32" cy="-2" rx="3.4" ry="2.4" fill="#4a3a32"/><circle cx="-38" cy="-8" r="2.2" fill="#4a3a32"/><circle cx="-25" cy="-8" r="2.2" fill="#4a3a32"/>${line("M-35 4 q3 3 6 0", 1.7, "#4a3a32")}${eats || ""}${twice("M-10 2 Q0 -12 8 -14 M24 2 Q20 -10 14 -14", "#8a5f3c", 8, 4.4)}`);
  // The sea with its surface at top and the sand at y.
  const seaUnder = (top, y) => `<rect x="-400" y="-300" width="1200" height="${300 + top}" fill="#f3fafe"/><rect x="-400" y="${top}" width="1200" height="900" fill="#cdeaf8"/>${line(`M-400 ${top} ${"q10 -7 20 0 t20 0 ".repeat(30)}`, 3, "#5aa9dc")}<rect x="-400" y="${y}" width="1200" height="400" fill="#edcf92"/>`;
  const underSea = (y) => `<rect x="-400" y="-300" width="1200" height="900" fill="#cdeaf8"/><rect x="-400" y="${y}" width="1200" height="400" fill="#edcf92"/>`;
  // Soil cut open; tunnels: what the worms dug.
  const soilCut = (x, y, w, h, holes) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="#a87650" ${pen(2.6)}/><rect x="${x - w / 2}" y="${y - h / 2 - 5}" width="${w}" height="12" rx="5" fill="#7cc06a" ${pen(2.2)}/>${holes ? holes.map((d) => line(d, 13, "#6e4a30") + line(d, 8, "#f0dcc0")).join("") : ""}`;
  const wormOf = (x, y, s, turn) => at(x, y, s, `${twice("M-24 4 q8 -12 16 0 t16 0 t14 -4", "#f48f9b", 12, 7.6)}<circle cx="22" cy="-3" r="1.7" fill="#4a3a32"/>`, turn);
  const bearIce = (x, y, w) => pic("polar-bear", x, y, w);
  const sealOf = (x, y, s) => at(x, y, s, `<path d="M-22 22 C-22 -8 -14 -24 0 -24 C14 -24 22 -8 22 22Z" fill="#9aa5b3" ${pen(2.6)}/><circle cx="-7" cy="-8" r="2.6" fill="#2f2a27"/><circle cx="7" cy="-8" r="2.6" fill="#2f2a27"/><ellipse cy="1" rx="8" ry="5.5" fill="#dfe5ec"/><ellipse cy="-2" rx="3" ry="2" fill="#2f2a27"/>${line("M-8 2 l-11 -2 M-8 4 l-10 3 M8 2 l11 -2 M8 4 l10 3", 1.5)}`);
  const seaIce = (x, y, w) => `<path d="M${x - w / 2} ${y} L${x - w / 2 + 10} ${y - 10} H${x + w / 2 - 8} L${x + w / 2} ${y} L${x + w / 2 - 12} ${y + 14} H${x - w / 2 + 12}Z" fill="#f4fbff" stroke="#8fc9ee" stroke-width="2.6" stroke-linejoin="round"/>`;

  return {
    // ---------- 身體 ----------
    fart: {
      stage: () => child("me", 150, 196, 1.36, { mood: "worry" }) + move("ex-wave", gasPuff(222, 252, 0.9), 0) + ask(290, 218, 2.6),
      guess: { air: () => torso(0, 2, 0.95, `<ellipse cy="12" rx="30" ry="24" fill="#fff3c4" stroke="${GOLD}" stroke-width="2.4"/>${bubblesIn([[-14, 12, 8], [4, 4, 6], [14, 18, 9], [-2, 24, 6]])}`), smoke: () => pic("fire", 0, 26, 74) + smoke(0, -28, 1.05), cloud: () => cloudOf(0, 0, 1.05) + face(0, 0, 1) },
      reveal: () => pic("rice-bowl", 62, 78, 84) + move("ex-show", arrow(106, 78, 128, 78), 0.3) + torso(182, 82, 1, `<ellipse cy="12" rx="30" ry="24" fill="#fff3c4" stroke="${GOLD}" stroke-width="2.4"/>${move("ex-pop", bubblesIn([[-14, 12, 8], [4, 4, 6], [14, 18, 9], [-2, 24, 6]]), 0.6)}`) + move("ex-blow", gasPuff(272, 112, 0.8) + gasPuff(320, 94, 0.9), 1.1, -70, 0),
    },
    heartspot: {
      guess: { chest: () => bodyKid(0, -14, 1.88, lit(2, 16, 12) + redHeart(2, 17, 0.6)), head: () => bodyKid(0, -14, 1.88, lit(0, -28, 12) + redHeart(0, -27, 0.6)), foot: () => bodyKid(0, -14, 1.88, lit(8, 46, 12) + redHeart(8, 47, 0.6)) },
      reveal: () => torso(118, 82, 1.12, `${lungsOf(0, -6, 0.9).replace(/#f7a8b8/g, "#fbdce2")}${move("ex-wave", lit(5, -6, 21), 0)}${redHeart(5, -5, 1.2)}`) + move("ex-show", arrow(182, 62, 214, 40, 6) + arrow(182, 104, 214, 126, 6), 0.6) + move("ex-show", child("mei", 280, 66, 1.24, { mood: "happy", l: [-24, 8], r: [24, 8] }), 0.9),
    },
    brain: {
      guess: { brain: () => bodyKid(0, -14, 1.88, lit(0, -29, 14) + brainOf(0, -28, 0.44)), tummy: () => bodyKid(0, -14, 1.88, lit(0, 22, 12) + line("M-5 22 q5 5 10 0", 2)), knee: () => bodyKid(0, -14, 1.88, lit(8, 40, 10) + line("M3 39 q5 -5 10 0", 2)) },
      reveal: () => bigFace(92, 96, 1.02, () => brainOf(0, -26, 0.92)) + move("ex-show", arrow(150, 76, 174, 76), 0.4) + move("ex-pop", says(224, 46, 76, 52, `${plus(0, 0)}${redApple(-22, 0, 0.7)}${redApple(22, 0, 0.7)}`, -1, true), 0.6) + move("ex-pop", child("me", 316, 74, 0.94, { mood: "happy", run: true, l: [-26, 14], r: [26, 14] }) + dash(270, 104, 1, 0.8), 1.1),
    },
    eyebrow: {
      stage: () => bigFace(166, 220, 1.28, () => drops([[-20, -21], [0, -25], [20, -21]])) + ask(288, 210, 2.6),
      guess: { brow: () => browsOnly(0, -6, 0.98), ear: () => pic("ear", 0, 0, 100), lip: () => pic("mouth", 0, 0, 104) },
      reveal: () => `<rect x="60" y="8" width="256" height="134" rx="22" fill="${SKIN}" ${pen(2.6)}/>` + `<path d="M78 66 Q122 28 174 58 M298 66 Q254 28 202 58" stroke="#5d4436" stroke-width="16" fill="none" stroke-linecap="round"/>` + [126, 250].map((x) => `<ellipse cx="${x}" cy="102" rx="27" ry="19" fill="#fff" ${pen(2.6)}/><circle cx="${x}" cy="102" r="12" fill="#5d4436"/>`).join("") + move("ex-slide", drops([[142, 28], [110, 32]]) + drops([[234, 28], [266, 32]]), 0, 0, -20) + move("ex-show", line("M150 30 Q96 24 70 80", 5, "#5aa9dc") + line("M226 30 Q280 24 306 80", 5, "#5aa9dc") + `<path d="M60 70 l10 12 l10 -9 M296 73 l10 9 l10 -12" stroke="#5aa9dc" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 0.6),
    },
    pee: {
      stage: () => child("me", 116, 198, 1.3, { mood: "happy", r: [24, 14] }) + pic("opp-full", 164, 214, 66) + pic("opp-full", 218, 226, 60) + pic("opp-full", 262, 226, 60) + ask(322, 212, 2.4),
      guess: { pee: () => pic("toilet", 0, 6, 100) + yellowDrops([[-8, 8], [4, 0], [14, 10]]), hair: () => pic("hair", 0, 0, 104), tooth: () => pic("tooth", 0, 0, 102) },
      reveal: () => pic("opp-full", 52, 78, 72) + move("ex-show", arrow(92, 78, 114, 78), 0.3) + torso(174, 82, 1.08, kidneys(0, 0, 0.9)) + move("ex-show", arrow(232, 78, 254, 78), 0.8) + move("ex-pop", pic("toilet", 308, 78, 100) + yellowDrops([[300, 80], [312, 72], [322, 82]]), 1.1),
    },
    lungs: {
      stage: () => child("me", 168, 196, 1.36, { mood: "calm", l: [-24, 20], r: [24, 20] }) + move("ex-gust", at(96, 196, 0.86, line("M-40 -8 H14 a8 8 0 1 0 -8 -8 M-46 6 H22 M-34 20 H10", 5, "#6bb3e0")) + arrow(120, 202, 140, 202, 5), 0) + ask(284, 214, 2.6),
      guess: { lung: () => lungsOf(0, 6, 1.4), bone: () => pic("bone", 0, 0, 104), toe: () => pic("toes", 0, 0, 104) },
      reveal: () => torso(104, 82, 1.1, move("ex-bigger", lungsOf(0, 2, 1.12), 0.2)) + move("ex-show", arrow(104, 0, 104, 22, 5), 0) + line("M187 20 V130", 3, "#e3d3bd") + torso(268, 82, 1.1, lungsOf(0, -2, 0.78)) + move("ex-show", arrow(268, 24, 268, 2, 5), 0.8),
    },
    burp: {
      stage: () => pic("soda", 92, 208, 124) + child("me", 196, 200, 1.32, { mood: "shout" }) + move("ex-wave", ask(276, 180, 2.4), 0) + line("M226 196 q12 -6 22 -10", 4, GOLD),
      guess: { gas: () => bubblesIn([[-22, 14, 15], [12, 20, 12], [-6, -14, 17], [24, -10, 13], [4, -42, 10], [-28, -34, 9], [30, -38, 8]]), juice: () => pic("juice", 0, 0, 106), bird: () => pic("bird", 0, 0, 106) },
      reveal: () => pic("soda", 56, 78, 108) + move("ex-show", arrow(100, 82, 122, 82), 0.3) + torso(182, 96, 0.96, `<ellipse cy="12" rx="30" ry="24" fill="#fff3c4" stroke="${GOLD}" stroke-width="2.4"/>${bubblesIn([[-14, 14, 8], [6, 6, 7], [15, 20, 8], [-4, 26, 6]])}`) + move("ex-show", arrow(182, 62, 182, 38, 5), 0.6) + move("ex-show", arrow(222, 78, 244, 78), 0.8) + child("me", 292, 80, 1.1, { mood: "shout" }) + move("ex-blow", bubblesIn([[324, 70, 7], [336, 54, 9], [326, 34, 11], [348, 28, 8]]), 1, -30, 14),
    },
    goosebump: {
      stage: () => snowOn(56, 178, 58) + snowOn(318, 172, 52) + snowOn(292, 256, 40) + child("me", 160, 196, 1.36, { mood: "worry", l: [8, 24], r: [-8, 28] }) + line("M118 200 q-7 7 0 14 M114 222 q-7 7 0 14 M204 200 q7 7 0 14 M208 222 q7 7 0 14", 3.6, "#6bb3e0") + ask(250, 212, 2.4),
      guess: { bump: () => armOf(-2, 6, 1.02, "bump"), leaf: () => armOf(-2, 14, 1.02, "leaf"), gold: () => armOf(-2, 6, 1.02, "gold") },
      reveal: () => armOf(80, 80, 1.12, "bump") + snowOn(44, 30, 34) + move("ex-show", arrow(150, 80, 172, 80), 0.4) + move("ex-pop", `<circle cx="258" cy="76" r="68" fill="#fff6e6" ${pen(3)}/><path d="M192 92 Q214 92 222 74 Q232 60 242 74 Q252 92 262 92 Q272 92 280 74 Q290 60 300 74 Q308 92 324 92 A68 68 0 0 1 192 92Z" fill="${SKIN}" ${pen(2.6)}/>${line("M232 66 V26 M290 66 V26", 4.4, "#5d4436")}${line("M216 116 L230 88 M306 116 L292 88", 6, "#ee7f73")}`, 0.7),
    },
    booger: {
      stage: () => noseIn(158, 218, 1.42, snot(20, 21, 0.86)) + ask(276, 214, 2.8),
      guess: { dust: () => noseIn(0, 4, 1.02, snot(19, 20, 0.8)) + dustDots([[30, -34], [40, -22], [36, -48], [22, -46]]), rice: () => noseIn(0, -16, 0.86) + pic("rice-bowl", 0, 50, 48) + many([[-14, 18, 20], [14, 20, -20], [0, 26, 0]], (a, b, t) => `<ellipse cx="${a}" cy="${b}" rx="5" ry="3" fill="#fffef9" ${pen(1.6)} transform="rotate(${t} ${a} ${b})"/>`), ear: () => pic("ear", -4, -14, 90) + snot(-6, 48, 0.8) + arrow(24, 30, 24, 52, 4) },
      reveal: () => noseIn(98, 78, 1.18, move("ex-pop", snot(19, 20, 0.86), 0.7)) + move("ex-blow", dustDots([[126, 102], [116, 106], [130, 110]]), 0, 40, 22) + move("ex-show", arrow(160, 78, 184, 78), 0.9) + move("ex-pop", pic("toilet-paper", 228, 78, 80), 1.1) + move("ex-pop", pic("washing-hands", 312, 78, 86), 1.5),
    },
    blink: {
      stage: () => eyeBig(88, 214, 1.1) + arrow(148, 206, 170, 206, 5) + arrow(170, 226, 148, 226, 5) + eyeShut(230, 212, 1.1) + ask(322, 214, 2.4),
      guess: { wet: () => eyeBig(0, 0, 0.98, "", true), big: () => eyeBig(0, 0, 1.6), green: () => eyeBig(0, 0, 0.98, "all") },
      reveal: () => eyeBig(76, 80, 1) + dustDots([[52, 64], [92, 66], [100, 90]]) + move("ex-show", arrow(130, 80, 146, 80), 0.3) + move("ex-show", eyeShut(196, 78, 0.94), 0.5) + move("ex-show", arrow(246, 80, 262, 80), 0.9) + move("ex-pop", eyeBig(310, 78, 0.92, "", true) + spark(340, 38, 1), 1.1),
    },
    dizzy: {
      stage: () => child("me", 168, 196, 1.32, { mood: "hurt", l: [-26, 16], r: [26, 16] }) + spin(168, 174, 42) + ask(282, 214, 2.6),
      guess: { ear: () => pic("ear", 0, 0, 112) + `<circle cx="6" cy="4" r="21" fill="#fff6e6" ${pen(2.4)}/><path d="M-13 8 q5 -8 10 0 t10 0 t10 0 t8 -2 A19 19 0 0 1 -13 8Z" fill="#8fc9ee"/>${line("M-13 8 q5 -8 10 0 t10 0 t10 0 t8 -2", 2.6, "#5aa9dc")}` + line("M-22 -36 q28 -18 52 4", 4.4, GOLD) + `<path d="M31 -44 l0 13 l-13 -1" fill="none" stroke="${GOLD}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`, floor: () => `<ellipse cy="20" rx="44" ry="20" fill="#e9b984" ${pen(2.6)}/>${line("M-40 14 H40 M-42 24 H42 M-14 2 L-20 39 M14 2 L20 39", 2.4)}` + spin(0, -14, 34), shoe: () => at(-20, 6, 1, pic("shoes", 0, 0, 84)) + line("M12 -34 a22 16 0 0 1 28 26", 5, GOLD) + `<path d="M46 -18 l-6 12 l-12 -4" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` },
      reveal: () => child("me", 60, 62, 1.12, { mood: "hurt" }) + pic("ear", 134, 74, 68) + move("ex-show", arrow(168, 76, 188, 76), 0.3) + move("ex-pop", `<circle cx="264" cy="75" r="68" fill="#fff6e6" ${pen(3)}/>${earLoops(260, 68, 1.18)}`, 0.5) + move("ex-gust", arrow(222, 30, 252, 22, 4) + arrow(302, 122, 274, 130, 4), 1),
    },
    babybones: {
      guess: { baby: () => pic("baby", 0, 0, 150), adult: () => pic("dad", 0, 0, 150) },
      reveal: () => pic("baby", 62, 76, 96) + move("ex-pop", many([[126, 26, 7, 80], [146, 28, 6, 20], [130, 52, 8, 10], [154, 50, 7, 70], [124, 78, 7, 60], [146, 76, 8, -10], [132, 104, 8, 0], [156, 100, 6, 80], [140, 126, 7, 20]], (a, b, l, t) => boneBit(a, b, l, t)), 0.3) + move("ex-show", arrow(178, 76, 202, 76), 0.7) + move("ex-pop", many([[222, 36, 13, 80], [246, 62, 14, 10], [226, 92, 14, 80], [248, 118, 13, 0]], (a, b, l, t) => at(a, b, 1.2, boneBit(0, 0, l, t))), 0.9) + pic("dad", 316, 76, 98),
    },
    foodtrip: {
      guess: { mouth: () => pic("mouth", 0, 6, 100) + redApple(0, -34, 0.9), stomach: () => stomachOf(0, 4, 1.08, redApple(10, 6, 0.6)), small: () => smallGut(0, 0, 1.2), large: () => largeGut(0, 0, 1.16) },
      reveal: () => pic("mouth", 52, 76, 70) + move("ex-show", arrow(88, 76, 104, 76, 4), 0.3) + move("ex-pop", stomachOf(138, 76, 0.74), 0.5) + move("ex-show", arrow(164, 76, 180, 76, 4), 0.9) + move("ex-pop", smallGut(216, 78, 0.78), 1.1) + move("ex-show", arrow(252, 76, 268, 76, 4), 1.5) + move("ex-pop", largeGut(310, 72, 0.82), 1.7),
    },
    tonguemap: {
      stage: () => pic("tongue", 146, 212, 140) + pic("candy", 236, 224, 78) + ask(312, 212, 2.4),
      guess: { all: () => tongueOf(0, 2, 1, "all"), tip: () => tongueOf(0, 2, 1, "tip"), back: () => tongueOf(0, 2, 1, "back") },
      reveal: () => tongueOf(100, 74, 1.26, "none") + move("ex-pop", tongueOf(100, 74, 1.26, "all"), 0.4) + move("ex-pop", pic("candy", 206, 76, 66), 0.8) + move("ex-pop", pic("salt", 264, 76, 66), 1.1) + move("ex-pop", pic("lemon", 324, 76, 66), 1.4),
    },
    stuffy: {
      stage: () => child("me", 118, 196, 1.34, { mood: "sad" }) + `<circle cx="118" cy="199" r="5" fill="${RED}"/>` + drops([[113, 212]]) + pic("miso-soup", 212, 218, 106) + ask(312, 212, 2.6),
      guess: { weak: () => pic("miso-soup", 0, 18, 92, 0.38) + `<path d="M-14 -20 q-6 -7 0 -13 t0 -13 M14 -20 q-6 -7 0 -13 t0 -13" stroke="#c9bfb4" stroke-width="3.4" fill="none" stroke-dasharray="4 7" stroke-linecap="round"/>`, sweet: () => pic("candy", -16, -18, 66) + pic("candy", 16, 16, 70) + heart(28, -36, 1) + heart(-32, 30, 1), spicy: () => pic("chili", -8, 8, 92) + pic("fire", 28, -30, 46) },
      reveal: () => pic("miso-soup", 62, 88, 86) + move("ex-steam", scentOf(62, 34, 1), 0) + child("mei", 142, 64, 1.06, { mood: "happy" }) + tick(108, 30, 0.8) + line("M187 16 V136", 3, "#e3d3bd") + pic("miso-soup", 236, 88, 86, 0.38) + child("me", 318, 64, 1.06, { mood: "sad" }) + `<circle cx="318" cy="66" r="4.4" fill="${RED}"/>` + move("ex-pop", no(286, 44, 13), 0.7),
    },
    // ---------- 動物 ----------
    trunk: {
      stage: () => ground(262) + elephantOf(196, 216, 1.16) + twig(78, 196, 1.3, -20) + line("M20 158 L80 198", 8) + ask(306, 206, 2.4),
      guess: { trunk: () => elephantOf(-2, 4, 0.72, "trunk"), ear: () => elephantOf(-2, 4, 0.72, "ear"), tail: () => elephantOf(-2, 4, 0.72, "tail") },
      reveal: () => ground(126) + elephantOf(130, 84, 1.06, "", true) + move("ex-slide", twig(64, 58, 1, -10), 0.2, -34, -20) + move("ex-show", elephantOf(282, 84, 0.96), 0.8) + move("ex-pop", drops([[214, 128], [226, 134], [204, 136]]), 1.1),
    },
    frogtongue: {
      stage: () => pic("frog", 122, 222, 120) + flyBug(252, 176, 1.6) + line("M270 190 q14 10 24 0", 2.6, "#b8b0a6") + ask(308, 232, 2.4),
      guess: { tongue: () => pic("frog", -16, 24, 78) + frogTongue(-16, 26, 34, -34) + flyBug(38, -40, 0.9), tummy: () => pic("frog", 0, 0, 104) + `<ellipse cy="26" rx="21" ry="18" fill="#fff3c4" stroke="${GOLD}" stroke-width="3"/>`, leaf: () => pic("leaf", 0, 0, 104) },
      reveal: () => ground(130, "#cfe8f5") + pic("frog", 86, 86, 116) + move("ex-long", frogTongue(88, 96, 280, 44), 0.3) + flyBug(290, 40, 1.3) + move("ex-pop", spark(318, 26, 1.2), 1.2),
    },
    chameleon: {
      stage: () => chamOf(150, 216, 1.7, "#8fce82", "#5fae5c") + ask(302, 210, 2.8),
      guess: { color: () => chamOf(0, -30, 0.8, "#8fce82", "#5fae5c") + chamOf(0, 26, 0.8, "#f6a04b", "#d9743c"), shoe: () => pic("shoes", 0, 0, 104), hat: () => pic("hat", 0, 0, 104) },
      reveal: () => chamOf(72, 82, 0.88, "#8fce82", "#5fae5c") + move("ex-show", arrow(124, 82, 140, 82), 0.3) + move("ex-show", chamOf(190, 82, 0.88, "#f9d04b", "#e59a3c"), 0.5) + move("ex-show", arrow(242, 82, 258, 82), 1) + move("ex-show", chamOf(306, 82, 0.84, "#ee7f73", "#7a4f9a"), 1.2),
    },
    skunk: {
      stage: () => ground(262) + pic("skunk", 148, 214, 116) + pic("fox", 300, 212, 104) + ask(218, 184, 2),
      guess: { stink: () => spray(-44, 14, 1.16) + smell(4, -44, 0.9), petal: () => many([[-22, -24, 2.2], [20, -30, 1.9], [0, 4, 2.4], [-26, 32, 1.9], [26, 30, 2.1]], (a, b, s) => petals(a, b, s)).replace(/fill="#fff"/g, 'fill="#f7a1bd"'), bubble: () => pic("bubbles", 0, 0, 106) },
      reveal: () => ground(130) + pic("skunk", 74, 82, 108) + move("ex-blow", spray(126, 66, 1.3) + smell(176, 24, 0.55), 0.2, -50, 6) + move("ex-slide", pic("fox", 312, 84, 90) + dash(252, 92, 1, 1), 0.7, -70),
    },
    cheetah: {
      guess: { cheetah: () => cheetahOf(-6, 6, 0.72), elephant: () => elephantOf(-2, 2, 0.74), turtle: () => pic("turtle", 0, 0, 104) },
      reveal: () => ground(122) + pic("turtle", 336, 104, 46) + elephantOf(262, 88, 0.62) + move("ex-slide", cheetahOf(98, 92, 1.02) + dash(204, 60, -1, 1.2) + line("M200 98 h22 M196 110 h16", 3.6, "#8fc3ea"), 0.2, 190),
    },
    geckotail: {
      stage: () => `<rect x="-400" y="100" width="1200" height="240" fill="#f8ecd8"/>${line("M-400 176 H800 M-400 238 H800 M60 100 V176 M190 100 V176 M320 100 V176 M120 176 V238 M260 176 V238", 2, "#e5d2b3")}` + geckoOf(146, 208, 1.14, "", 1, 90) + pic("cat", 268, 216, 118) + ask(48, 208, 2.2),
      guess: { tail: () => geckoOf(0, -12, 1.12, "tail"), eye: () => geckoOf(0, -12, 1.12, "eye"), head: () => geckoOf(0, -12, 1.12, "head") },
      reveal: () => pic("cat", 316, 76, 90) + move("ex-bob", lostTail(248, 92, 1, 84), 0) + move("ex-slide", geckoOf(152, 62, 0.9, "", 0, -90), 0.2, 60) + dash(190, 62, 1, 0.8) + move("ex-show", arrow(100, 76, 82, 76), 0.9) + move("ex-pop", geckoOf(50, 70, 1, "", 0.5), 1.2),
    },
    owlneck: {
      stage: () => night() + twinkle([[40, 160, 2], [92, 150, 1.6], [330, 156, 2], [270, 148, 1.5]]) + branchOf(160, 272, 260) + owlOf(156, 218, 1.12) + ask(280, 212, 2.6),
      guess: { turn: () => owlOf(0, 8, 1.1, true) + turnBack(0, -50, 24), mirror: () => owlOf(-16, 12, 0.92) + pic("mirror", 32, -14, 50), tail: () => owlOf(4, -4, 0.94) + `<path d="M22 30 L46 52 L28 58 L14 40Z" fill="#a5774e" ${pen(2.4)}/><circle cx="34" cy="48" r="9" fill="#fff" ${pen(2.2)}/><circle cx="35" cy="49" r="4" fill="#4a3a32"/>` },
      reveal: () => `<rect x="-400" y="-100" width="1200" height="400" fill="${NIGHT}"/>` + twinkle([[40, 20, 2], [188, 26, 1.6], [336, 30, 2]]) + branchOf(98, 134, 130) + owlOf(98, 84, 1) + move("ex-show", arrow(168, 80, 204, 80, 6), 0.4) + branchOf(278, 134, 130) + move("ex-show", owlOf(278, 84, 1, true), 0.6) + move("ex-show", turnBack(278, 28, 30), 0.9),
    },
    hummer: {
      guess: { hummer: () => pic("hummingbird", 0, 0, 106), hen: () => pic("chicken", 0, 0, 106), penguin: () => pic("penguin", 0, 0, 106) },
      reveal: () => pic("flower", 316, 88, 92) + move("ex-slide", pic("hummingbird", 176, 76, 134), 0.2, 60) + move("ex-show", arrow(96, 74, 56, 74, 7), 0.9) + move("ex-wave", dash(112, 40, -1, 1) + dash(112, 108, -1, 1), 0.4),
    },
    whisker: {
      stage: () => catFace(166, 220, 1.62, "#e8694a") + ask(298, 214, 2.6),
      guess: { feel: () => post(-46, 0, 128) + post(46, 0, 128) + catFace(0, 6, 0.64, "#e8694a") + spark(-32, -26, 0.8) + spark(32, -26, 0.8), sweep: () => catFace(-8, -22, 0.72) + pic("broom", 26, 24, 64) + dustDots([[-26, 46], [-14, 52], [-34, 54], [-6, 46]]), paint: () => catFace(-6, -20, 0.74) + pic("watercolors", 6, 36, 66) },
      reveal: () => `<rect x="-400" y="-100" width="1200" height="400" fill="${NIGHT}"/>` + post(116, 76, 160) + post(260, 76, 160) + catFace(188, 78, 1.16, "#ffd98a") + move("ex-wave", spark(130, 62, 1.3) + spark(246, 62, 1.3) + spark(130, 94, 1.1) + spark(246, 94, 1.1), 0) + move("ex-pop", tick(320, 76, 1.3), 0.8),
    },
    eggfeet: {
      stage: () => iceFloor(262) + snowOn(56, 180, 40) + snowOn(320, 170, 34) + emperor(134, 216, 1.04) + at(228, 244, 1.5, `<path d="M0 -15 C9 -15 12 -3 12 2 C12 11 6 14 0 14 C-6 14 -12 11 -12 2 C-12 -3 -9 -15 0 -15Z" fill="#fff" ${pen(2)}/>`) + ask(292, 220, 2.4),
      guess: { feet: () => iceFloor(46) + emperor(0, 0, 0.96, "feet"), head: () => iceFloor(52) + emperor(0, 12, 0.82, "head"), ice: () => iceFloor(46) + emperor(-14, 0, 0.94, "ice") },
      reveal: () => iceFloor(132) + emperor(92, 82, 1.06, "feet") + move("ex-show", arrow(152, 84, 180, 84, 6), 0.3) + move("ex-show", emperor(252, 82, 1.06, "feet", true), 0.6) + move("ex-pop", heart(306, 44, 1.6), 1) + snowOn(334, 96, 30),
    },
    threehearts: {
      stage: () => pic("octopus", 152, 214, 144) + redHeart(248, 200, 1.1) + ask(302, 212, 2.6),
      guess: { three: () => redHeart(0, -28, 1.5) + redHeart(-26, 22, 1.5) + redHeart(26, 22, 1.5), one: () => redHeart(0, 0, 1.6), ten: () => many([[-33, -40], [0, -40], [33, -40], [-33, -10], [0, -10], [33, -10], [-33, 20], [0, 20], [33, 20], [0, 48]], (a, b) => redHeart(a, b, 0.82)) },
      reveal: () => pic("octopus", 110, 76, 146) + move("ex-pop", redHeart(110, 28, 0.8), 0.3) + move("ex-pop", redHeart(92, 82, 0.8), 0.6) + move("ex-pop", redHeart(128, 82, 0.8), 0.9) + line("M204 16 V136", 3, "#e3d3bd") + child("me", 282, 60, 1.24, { mood: "smile" }) + redHeart(284, 98, 0.62),
    },
    batsound: {
      stage: () => night() + twinkle([[36, 158, 2], [176, 150, 1.6], [336, 166, 2]]) + batOf(114, 210, 128) + flyBug(268, 186, 1.5) + ask(308, 244, 2.4),
      guess: { echo: () => wash(NIGHT) + batOf(0, 34, 84) + at(-20, 4, 1, arcs(0, 0, 1, "#ffd98a", 3), -90) + flyBug(4, -52, 1.1) + at(24, -36, 0.9, arcs(0, 0, 1, "#8fd4f5", 3), 90), torch: () => wash(NIGHT) + batOf(0, -22, 84) + pic("flashlight", 2, 36, 64), phone: () => wash(NIGHT) + batOf(0, -22, 84) + pic("phone", 2, 34, 58) },
      reveal: () => `<rect x="-400" y="-100" width="1200" height="400" fill="${NIGHT}"/>` + batOf(78, 76, 124) + move("ex-gust", arcs(148, 50, 1, "#ffd98a", 4), 0) + flyBug(310, 60, 1.8) + move("ex-gust", arcs(272, 104, -1, "#8fd4f5", 4), 0.6) + line("M226 130 H156 M166 121 L156 130 L166 139", 5, "#8fd4f5"),
    },
    cowstomach: {
      stage: () => ground(266) + pic("dairy-cow", 130, 210, 132) + pic("grass", 232, 236, 70) + ask(312, 210, 2.6),
      guess: { four: () => rooms(0, 0, 1, 4), one: () => rooms(0, 0, 1, 1), ten: () => rooms(0, 0, 1, 10) },
      reveal: () => pic("grass", 48, 96, 64) + move("ex-show", arrow(84, 82, 106, 82), 0.2) + pic("dairy-cow", 160, 78, 104) + move("ex-show", arrow(214, 82, 234, 82), 0.5) + move("ex-pop", rooms(296, 78, 1.18, 4), 0.7) + move("ex-show", `<g transform="translate(0 0)">${[["1", 272, 68], ["2", 322, 68], ["3", 272, 104], ["4", 322, 104]].map(([t, a, b]) => `<text x="${a}" y="${b}" font-size="20" font-weight="800" text-anchor="middle" fill="#7b5a45">${t}</text>`).join("")}</g>`, 1.1),
    },
    flamingo: {
      stage: () => `<rect x="-400" y="258" width="1200" height="80" fill="#bfe0f5"/>` + flamingoOf(106, 210, 1.02, "#e9e4e2", "#a59a96") + arrow(160, 212, 184, 212, 6) + flamingoOf(240, 210, 1.02, "#f7a1bd", "#d4708a") + ask(318, 208, 2.4),
      guess: { food: () => pic("shrimp", 0, -26, 72) + algae(-20, 34, 1) + algae(20, 34, 1), paint: () => pic("watercolors", 0, 0, 104), sun: () => pic("sun", 0, 0, 104) },
      reveal: () => `<rect x="-400" y="112" width="1200" height="100" fill="#bfe0f5"/>` + flamingoOf(92, 62, 1.02, "#e9e4e2", "#a59a96", true) + pic("shrimp", 34, 124, 40) + algae(66, 128, 0.7) + move("ex-show", arrow(152, 70, 178, 70, 6), 0.4) + move("ex-show", flamingoOf(222, 70, 1.02, "#f8cbd8", "#c98a9c"), 0.6) + move("ex-show", flamingoOf(312, 70, 1.02, "#f58fb0", "#c95a80"), 1.1),
    },
    beedance: {
      stage: () => ground(266) + pic("beehive", 82, 206, 116) + pic("bee", 178, 206, 64) + pic("flower", 316, 226, 84) + ask(242, 188, 2.2),
      guess: { dance: () => eightPath(-7, -26, 0.92) + pic("bee", 0, 26, 66) + line("M34 14 q6 7 0 14 M42 10 q8 11 0 22", 3.4, "#e8694a"), letter: () => pic("envelope", 0, -22, 78) + pic("bee", 2, 34, 58), drum: () => pic("drum", 0, 24, 78) + pic("bee", 0, -36, 58) },
      reveal: () => combBack(30, 10, 330, 150) + `<g opacity=".95">${eightPath(150, 74, 1.7)}</g>` + move("ex-bob", pic("bee", 162, 74, 74), 0) + move("ex-pop", pic("bee", 72, 38, 48) + pic("bee", 74, 116, 48), 0.5) + move("ex-pop", says(296, 74, 88, 88, pic("flower", 0, 0, 70), -1, true), 0.9),
    },
    // ---------- 如果沒有 ----------
    nosunny: {
      stage: () => gone(92, 212, 124, 124, pic("sun", 92, 212, 112)) + pic("earth", 224, 214, 112) + ask(314, 212, 2.6),
      guess: { cold: () => iceEarth(0, 0, 118) + snowOn(-46, -40, 38) + snowOn(48, 38, 34) + snowOn(50, -42, 28), hot: () => pic("earth", 0, 8, 92) + pic("fire", -46, 28, 50) + pic("fire", 46, 28, 50) + pic("fire", 0, -44, 44) },
      reveal: () => iceEarth(80, 78, 108) + snowOn(36, 34, 30) + snowOn(128, 116, 28) + line("M160 16 V136", 3, "#e3d3bd") + pic("sun", 206, 62, 78) + move("ex-show", arrow(242, 74, 262, 82, 5), 0.4) + move("ex-pop", pic("earth", 304, 88, 92), 0.6) + move("ex-pop", pic("flower", 336, 34, 46), 1),
    },
    noteethy: {
      stage: () => gums(148, 216, 1.5) + ask(272, 214, 2.8),
      guess: { apple: () => pic("apple", 0, 0, 104), pudding: () => pic("pudding", 0, 0, 104), soup: () => pic("corn-soup", 0, 0, 106) },
      reveal: () => gums(74, 78, 0.98) + pic("apple", 138, 78, 60) + move("ex-pop", no(138, 78, 26), 0.4) + line("M180 16 V136", 3, "#e3d3bd") + biteMouth(238, 78, 0.98) + move("ex-pop", pic("toothbrush", 322, 78, 78), 0.8),
    },
    norain: {
      stage: () => sunBall(300, 176, 20) + lakeOf(140, 220, 1.3, 0.8) + ask(300, 240, 2.4),
      guess: { low: () => lakeOf(6, 8, 1.3, 0.16) + sunBall(-52, -46, 12), high: () => lakeOf(6, 8, 1.3, 1) + arrow(-10, -52, -10, -32, 4) },
      reveal: () => cloudOf(66, 26, 0.72, true) + move("ex-wave", rainLines(66, 48, 52, 5), 0) + lakeOf(82, 102, 0.92, 0.9) + line("M187 16 V136", 3, "#e3d3bd") + sunBall(234, 30, 15) + move("ex-show", lakeOf(262, 102, 0.92, 0.14), 0.5) + move("ex-show", arrow(330, 58, 330, 112, 6), 0.8),
    },
    nogarbage: {
      stage: () => gone(100, 212, 146, 118, pic("garbage-truck", 100, 212, 118)) + bagOf(218, 240, 0.9) + bagOf(262, 240, 0.9) + ask(322, 206, 2.4),
      guess: { pile: () => trashPile(0, 18, 6) + smell(-34, -30, 0.8) + smell(36, -30, 0.8), gold: () => pic("gold-bars", 0, 0, 106), walk: () => line("M-10 34 L-18 54 M10 34 L20 52 M-22 54 h-3 M20 52 h8", 6) + bagOf(0, 0, 1.2) + face(0, 8, 1.1) + line("M24 4 l14 -8", 5) },
      reveal: () => ground(128, "#dfe3ea") + move("ex-rise", trashPile(92, 88, 6), 0) + smell(46, 42, 0.8) + smell(140, 42, 0.8) + move("ex-slide", pic("cockroach", 184, 110, 40) + pic("mouse", 222, 100, 58), 0.5, 40) + move("ex-slide", pic("garbage-truck", 308, 84, 92), 1.2, 90),
    },
    nofridge: {
      stage: () => gone(100, 212, 104, 128, pic("fridge", 100, 212, 122)) + milkOf(210, 222, 1.2) + ask(300, 212, 2.8),
      guess: { spoil: () => milkOf(-2, 10, 1.1, true) + smell(-42, -20, 0.9) + smell(40, -20, 0.9), fresh: () => milkOf(-28, 8, 1.06) + pic("calendar", 42, 4, 66) + spark(-58, -36, 1) },
      reveal: () => milkOf(62, 88, 0.96, true) + move("ex-wave", smell(62, 26, 0.9), 0) + move("ex-pop", pic("germs", 126, 78, 64), 0.4) + line("M180 16 V136", 3, "#e3d3bd") + pic("fridge", 240, 76, 122) + move("ex-pop", milkOf(316, 86, 0.96), 0.7),
    },
    nobee: {
      stage: () => ground(266) + flowerTree(92, 220, 1.06) + gone(196, 204, 92, 80, pic("bee", 196, 204, 72)) + ask(300, 212, 2.8),
      guess: { few: () => appleTree(0, 4, 1.1, 1), many: () => appleTree(0, 4, 1.1, 8) },
      reveal: () => ground(130) + flowerTree(68, 84, 0.86) + move("ex-slide", pic("bee", 128, 40, 52), 0.1, -50, 30) + `<path d="M150 36 Q164 24 178 42" fill="none" stroke="#e8a53a" stroke-width="4" stroke-dasharray="3 8" stroke-linecap="round"/>` + flowerTree(196, 84, 0.86) + move("ex-show", arrow(244, 84, 266, 84, 5), 0.8) + move("ex-pop", appleTree(314, 88, 0.78, 7), 1),
    },
    notree: {
      stage: () => cloudOf(154, 162, 0.8, true) + rainLines(154, 188, 90, 7) + slope(154, 232, 1.18, "bare") + ask(296, 214, 2.8),
      guess: { mud: () => rainLines(8, -58, 64, 5) + slope(-1, 14, 0.92, "mud"), tall: () => pic("mountain", 0, 10, 104) + arrow(0, -28, 0, -58, 6), candy: () => cloudOf(0, -36, 0.8, true) + pic("candy", -26, 8, 42) + pic("candy", 22, 14, 42) + pic("candy", -4, 44, 42) },
      reveal: () => rainLines(110, 4, 70, 6) + move("ex-show", slope(86, 88, 1.04, "mud"), 0.3) + line("M187 16 V136", 3, "#e3d3bd") + rainLines(312, 4, 50, 5) + slope(278, 88, 1.04, "trees"),
    },
    noladybug: {
      stage: () => bugLeaf(126, 222, 1.1, 4) + gone(252, 200, 92, 84, pic("ladybug", 252, 200, 76)) + ask(326, 230, 2),
      guess: { many: () => bugLeaf(-2, 0, 0.94, 12), gone: () => bugLeaf(-2, 0, 0.94, 0) },
      reveal: () => move("ex-pop", bugLeaf(92, 78, 0.92, 12), 0.1) + line("M178 16 V136", 3, "#e3d3bd") + bugLeaf(272, 78, 0.92, 2, 4) + move("ex-slide", pic("ladybug", 246, 84, 60), 0.6, -30, 20),
    },
    nothumb: {
      stage: () => handOf(150, 224, 1.24, false) + ask(276, 214, 2.8),
      guess: { pencil: () => pencilOf(18, -8, 1, 34) + line("M-40 40 q8 -14 16 0 t16 0 t14 -2", 4, "#5b9fe0"), look: () => cloudOf(0, -30, 0.8) + child("me", 0, 30, 0.8, { mood: "smile" }) + arrow(24, 8, 30, -8, 3.4), listen: () => pic("headphones", 0, 0, 104) },
      reveal: () => pencilOf(60, 96, 0.9, 80) + handOf(98, 72, 0.9, false) + move("ex-pop", no(158, 118, 15), 0.4) + line("M187 16 V136", 3, "#e3d3bd") + move("ex-show", holdsPencil(258, 70, 1.14), 0.6) + move("ex-long", line("M216 128 q8 -12 16 0 t16 0 t16 0", 4, "#5b9fe0"), 1),
    },
    nogravity: {
      stage: () => littleEarth(166, 330, 84) + jumper(166, 186, 1.02) + arrow(118, 226, 118, 192, 5) + ask(288, 212, 2.8),
      guess: { away: () => littleEarth(0, 92, 46) + jumper(0, -28, 0.8, "worry") + arrow(-34, 20, -34, -14, 5) + arrow(34, 20, 34, -14, 5), down: () => littleEarth(0, 92, 46) + child("me", 0, -2, 0.8, { mood: "smile" }) + arrow(-34, -14, -34, 22, 5) + arrow(34, -14, 34, 22, 5), stuck: () => littleEarth(0, 92, 46) + child("me", 0, -4, 0.8, { mood: "worry" }) + `<path d="M-26 46 Q-22 36 -8 38 Q6 32 14 38 Q28 38 26 48 Q0 56 -26 46Z" fill="#f7a1bd" ${pen(2)}/>` },
      reveal: () => littleEarth(90, 176, 62) + move("ex-slide", jumper(90, 40, 0.86, "worry"), 0.1, 0, 46) + move("ex-show", arrow(46, 92, 46, 48, 5) + arrow(134, 92, 134, 48, 5), 0.5) + line("M187 16 V136", 3, "#e3d3bd") + littleEarth(270, 176, 62) + move("ex-slide", pic("rubber-ball", 270, 92, 46), 0.8, 0, -70) + arrow(226, 40, 226, 84, 5) + arrow(314, 40, 314, 84, 5),
    },
    nomoon: {
      stage: () => `<rect x="-400" y="100" width="1200" height="240" fill="#e4eefc"/>` + gone(84, 204, 104, 104, pic("moon", 84, 204, 88)) + `<g>${tide(206, 218, 1.12, -28, 18)}</g>` + ask(312, 212, 2.6),
      guess: { small: () => tide(0, 4, 1, -6, 14), big: () => tide(0, 4, 1, -56, 40), sweet: () => tide(0, 4, 1, -10, 10, true) },
      reveal: () => `<rect x="-400" y="-60" width="1200" height="300" fill="#e4eefc"/>` + pic("moon", 48, 40, 58) + move("ex-rise", tide(126, 78, 0.96, -40, 30), 0.1) + line("M187 0 V150", 3, "#c9bfd8") + pic("sun", 328, 38, 54) + move("ex-rise", tide(248, 78, 0.96, -11, 11), 0.7),
    },
    nofungi: {
      stage: () => ground(258, "#d9b48c") + bareTree(72, 212, 1.02) + many([[108, 260, 10, 0], [136, 266, -20, 1], [164, 260, 24, 2], [84, 270, -8, 3]], (a, b, t, c) => leafBit(a, b, t, FALL[c], 1.1)) + gone(222, 206, 84, 80, pic("germs", 222, 206, 72)) + ask(312, 212, 2.6),
      guess: { pile: () => leafHeap(0, 10, 1, 6), fly: () => bareTree(-18, 8, 1) + leafBit(26, 34, 20, FALL[0]) + leafBit(34, 0, -30, FALL[1]) + leafBit(16, -34, 10, FALL[2]) + arrow(46, 34, 46, -16, 5), candy: () => pic("candy", -18, -24, 60) + pic("candy", 20, 4, 60) + pic("candy", -12, 36, 60) },
      reveal: () => move("ex-rise", leafHeap(76, 80, 0.94, 6), 0) + line("M146 16 V136", 3, "#e3d3bd") + leafHeap(192, 96, 0.72, 3) + move("ex-pop", mold([[180, 108, 9], [204, 104, 10], [192, 122, 8]]), 0.4) + move("ex-show", arrow(232, 96, 254, 96), 0.8) + move("ex-pop", soilCut(308, 118, 84, 44) + at(308, 92, 1.2, `${twice("M0 4 V-24", "#7cc06a", 7, 3.6)}<path d="M0 -22 q-4 -14 -20 -13 q2 14 20 13z M0 -22 q4 -14 20 -13 q-2 14 -20 13z" fill="#9fd48d" ${pen(2)}/>`), 1),
    },
    nootter: {
      stage: () => seaUnder(180, 262) + gone(94, 182, 134, 62, otterOf(84, 184, 0.92, urchin(10, -20, 0.62))) + urchin(66, 258, 0.9) + urchin(112, 262, 0.9) + kelpOf(196, 270, 80) + kelpOf(230, 270, 80) + ask(304, 208, 2.8),
      guess: { few: () => underSea(38) + kelpOf(-44, 46, 32) + kelpOf(36, 46, 24) + urchin(-14, 42, 1) + urchin(12, 50, 1) + urchin(58, 48, 1), many: () => underSea(38) + many([[-62, 96], [-34, 104], [-6, 92], [22, 106], [50, 98]], (a, h) => kelpOf(a, 50, h)) },
      reveal: () => seaUnder(36, 122) + move("ex-show", kelpOf(32, 130, 96) + kelpOf(58, 130, 82), 0) + move("ex-bob", otterOf(110, 38, 0.9, urchin(10, -20, 0.62)), 0) + urchin(116, 112, 0.8) + arrow(116, 92, 116, 64, 4) + kelpOf(168, 130, 90) + line("M194 0 V150", 3, "#a9c7d6") + many([[222, 124], [250, 130], [280, 122], [312, 130], [338, 122], [264, 106], [322, 104]], (a, b) => urchin(a, b, 0.92)) + kelpOf(236, 122, 30) + kelpOf(296, 122, 26),
    },
    noworm: {
      stage: () => soilCut(142, 226, 200, 92) + gone(142, 228, 98, 56, wormOf(142, 230, 1.5)) + ask(300, 214, 2.8),
      guess: { hole: () => soilCut(0, 6, 104, 96, ["M-34 -42 C-36 -14 -6 -20 -10 4 C-12 28 -34 22 -34 38", "M30 -42 C26 -20 40 -6 22 8 C8 18 24 28 18 44"]), stone: () => stone(0, 4, 1.6), star: () => pic("stars", 0, 0, 104) },
      reveal: () => soilCut(187, 86, 320, 104, ["M80 36 C76 64 116 58 108 86 C102 112 70 100 64 124", "M206 36 C200 62 238 74 222 96 C208 112 232 118 226 134", "M296 36 C292 58 316 74 302 98"]) + move("ex-slide", wormOf(152, 104, 1.2), 0.2, 50) + move("ex-slide", drops([[80, 26], [206, 26]]), 0.4, 0, -24) + move("ex-show", arrow(296, 2, 296, 28, 5) + arrow(122, 2, 122, 26, 5).replace(new RegExp(GOLD, "g"), "#8fc9ee"), 0.8) + move("ex-show", drops([[106, 74], [222, 88]]), 1.1),
    },
    noseaice: {
      stage: () => seaAt(232) + bearIce(140, 206, 118) + seaIce(256, 254, 46) + ask(306, 194, 2.4),
      guess: { hungry: () => pic("polar-bear", 0, 28, 88) + says(6, -32, 74, 48, sealOf(-8, 4, 0.72) + ask(24, 0, 1.1), -1, true), swim: () => pic("polar-bear", 0, -20, 88) + pic("swimsuit", 0, 36, 62), fly: () => pic("wings", 0, -26, 78) + pic("polar-bear", 0, 14, 92) },
      reveal: () => seaAt(108) + `<path d="M16 100 H112 L118 114 H16Z M148 114 L154 100 H214 L206 116Z" fill="#f4fbff" stroke="#8fc9ee" stroke-width="2.6"/>` + pic("polar-bear", 66, 66, 98) + move("ex-pop", sealOf(130, 96, 0.8), 0.4) + line("M230 0 V150", 3, "#a9c7d6") + `<rect x="231.5" y="-20" width="300" height="200" fill="#fff6e6"/>` + move("ex-pop", pic("light-switch", 296, 76, 108), 0.8),
    },
  };
});
