(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreArtParts = Object.assign(root.BOBO.exploreArtParts || {}, { wild: factory });
})(typeof globalThis !== "undefined" ? globalThis : this, function (kit) {
  // The pictures for js/explore-parts/wild.js. kit: everything js/explore-art.js draws with.
  const {
    LINE, GOLD, CLAY, RED, YELLOW, pen, at, pic, move, face, arrow, no, question, ground, drops, steam,
    stone, orange, glass, twice, ice, SKIN, label, moonOf, sugar, sugars, sandHeap, cloudOf, BUG, bigLeaf,
    daisyOf, gusts, ink, WHO, headOf, child, heart, ask, bang, loud, dash, openBook, under, wash, lensOf,
    seaAt, zzz, foamTub, bubblesAt, windOf, thermo, bloodDrop, sunRays, heatOf, airOf, scentOf, turnRound, sharpRock, midRock,
    wavesOf, sky, puffy, sunBall, voice, flame, lyingKid, waterLine, room, tick, noteOf,
  } = kit;

  // ---------- 昆蟲 ----------
  const day = (floor, fill) => wash("#dff1fb") + ground(floor, fill);
  const flipX = (x, y, s, inner) => `<g transform="translate(${x},${y}) scale(${-s},${s})">${inner}</g>`;
  const badge = (x, y, r, fill, inner) => `<svg x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" viewBox="${-r} ${-r} ${r * 2} ${r * 2}"><circle r="${r}" fill="${fill}"/>${inner}</svg><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${GOLD}" stroke-width="4"/>`;
  const halo = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e8694a" stroke-width="5"/>`;
  // Soil seen from the side: y is where the grass is.
  const cutSoil = (y) => `<rect x="-400" y="${y}" width="1200" height="600" fill="#c49a6e"/><path d="M-400 ${y} H800" stroke="#7cc06a" stroke-width="9"/>`;
  const rootsAt = (x, y, s) => at(x, y, s, twice("M0 -4 C-2 14 4 24 0 44 M-2 8 C-14 14 -22 22 -26 38 M2 8 C14 14 20 20 30 34", "#e6c79b", 9, 5));
  // A child of the cicada: brown, no wings, strong front legs.
  const nymph = (x, y, s, turn) => at(x, y, s, `<path d="M-10 -8 L-24 -18 L-20 -28 M10 -8 L24 -18 L20 -28 M-12 4 L-26 8 M12 4 L26 8 M-10 14 L-22 24 M10 14 L22 24" ${pen(4)} fill="none"/><ellipse cy="10" rx="15" ry="20" fill="#d9a066" ${pen(2.6)}/><path d="M-13 6 H13 M-14 14 H14 M-10 22 H10" stroke="#b27c46" stroke-width="2.400"/><circle cy="-12" r="12" fill="#e0ad75" ${pen(2.6)}/>${face(0, -12, 0.7)}`, turn);
  // A child of the dragonfly: long, grey-green, lives in water.
  const waterNymph = (x, y, s, turn) => at(x, y, s, `<path d="M-6 -6 L-26 -16 M6 -6 L26 -16 M-7 2 L-28 4 M7 2 L28 4 M-6 10 L-24 24 M6 10 L24 24" ${pen(3.6)} fill="none"/><path d="M-8 6 C-12 22 -7 38 0 46 C7 38 12 22 8 6Z" fill="#9fb878" ${pen(2.6)}/><path d="M-9 18 H9 M-8 27 H8 M-5 36 H5" stroke="#74915a" stroke-width="2.400"/><ellipse cy="2" rx="9" ry="10" fill="#aec487" ${pen(2.4)}/><path d="M-12 -14 C-12 -26 12 -26 12 -14 C12 -6 -12 -6 -12 -14Z" fill="#aec487" ${pen(2.6)}/><circle cx="-9" cy="-17" r="5" fill="#4a3a32"/><circle cx="9" cy="-17" r="5" fill="#4a3a32"/><circle cx="-10" cy="-18" r="1.500" fill="#fff"/><circle cx="8" cy="-18" r="1.500" fill="#fff"/>`, turn);
  const onArm = `<path d="M-120 -24 H150 C176 -26 196 -20 204 -8 C222 -8 224 6 212 8 C216 18 206 24 196 22 C190 34 168 34 150 34 H-120Z" fill="${SKIN}" ${pen(3)}/><path d="M212 8 H190 M196 22 H182" ${pen(2.4)}/><path d="M-120 -30 H-46 Q-38 4 -46 40 H-120Z" fill="#8fc3ea" ${pen(3)}/>`;
  const waterEggs = (x, y, s) => at(x, y, s, `<ellipse rx="52" ry="16" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="2.600"/>${[-21, -14, -7, 0, 7, 14, 21].map((a) => `<ellipse cx="${a}" cy="${-4 - Math.abs(a) * 0.1}" rx="3" ry="7.500" fill="#6d5a4c" ${pen(1.4)}/>`).join("")}`);
  // How many legs: a plain bug with n pairs.
  const legged = (n, x, y, s, extra) => at(x, y, s, `${Array.from({ length: n }, (_, i) => { const v = n === 1 ? 2 : -20 + (i * 40) / (n - 1); return [-1, 1].map((d) => `<path d="M0 ${v} L${d * 26} ${v - 4} L${d * 38} ${v + 10}" fill="none" stroke="#4a3a2e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join(""); }).join("")}<ellipse cy="4" rx="17" ry="30" fill="#f0a04b" ${pen(2.8)}/><circle cy="-32" r="14" fill="#f6b878" ${pen(2.8)}/><path d="M-5 -45 L-12 -56 M5 -45 L12 -56" ${pen(3)}/>${face(0, -33, 0.75)}${extra || ""}`);
  const twigBug = (x, y, s, turn) => at(x, y, s, `<path d="M-30 0 L-44 -20 L-56 -16 M-6 0 L-14 22 L-28 26 M-4 0 L6 -22 L18 -26 M18 0 L30 20 L44 20 M20 0 L34 -16 L46 -14 M-28 0 L-40 18 L-52 20" stroke="${LINE}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${twice("M-48 0 H50", "#a98152", 11, 6.5)}<path d="M-24 -3 V3 M-2 -3 V3 M22 -3 V3" stroke="${LINE}" stroke-width="1.800"/><circle cx="-52" r="7.500" fill="#b98f5e" ${pen(2.2)}/><circle cx="-54" cy="-1" r="1.800" fill="#4a3a32"/><path d="M-57 -5 L-72 -14 M-58 -2 L-74 -4" ${pen(2)}/>`, turn);
  const crownOf = (x, y, s) => at(x, y, s, `<path d="M-16 10 L-19 -10 L-8 -1 L0 -14 L8 -1 L19 -10 L16 10Z" fill="${GOLD}" ${pen(2.4)}/>`);
  const queenBee = (x, y, s) => at(x, y, s, `<ellipse cx="-4" cy="-26" rx="26" ry="13" fill="#dcecf8" ${pen(2.2)} transform="rotate(-24 -4 -26)"/><path d="M-14 -16 C10 -24 52 -12 62 6 C48 20 10 22 -14 16Z" fill="#f6b93c" ${pen(2.8)}/><path d="M8 -17 Q15 0 8 18 M25 -14 Q32 1 25 16 M41 -7 Q46 3 41 12" stroke="#5d4436" stroke-width="7" fill="none"/><circle cx="-24" r="19" fill="#f6c453" ${pen(2.8)}/>${face(-26, 1, 0.9)}<path d="M-34 -17 L-42 -27" ${pen(2.6)}/>`) + crownOf(x - 22 * s, y - 25 * s, 0.86 * s);
  const combWall = (rows) => rows.map(([x, y, fill]) => `<path d="M${x} ${y - 19} l16.500 9.500 v19 l-16.500 9.500 l-16.500 -9.500 v-19Z" fill="${fill || "#fbd98a"}" stroke="#d99a3a" stroke-width="3"/>`).join("");
  const eggIn = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="8" fill="#fff" ${pen(1.6)} transform="rotate(16 ${x} ${y})"/>`;
  const silkScarf = (x, y, s) => at(x, y, s, `<path d="M-40 -30 C-10 -46 14 -14 40 -32 C46 -10 34 4 42 34 C16 44 -6 20 -36 38 C-46 14 -32 -4 -40 -30Z" fill="#f7a1c4" ${pen(2.8)}/><path d="M-32 -20 C-8 -30 12 -4 34 -18 M-31 22 C-8 10 14 30 33 22" stroke="#fff" stroke-width="3.400" fill="none" stroke-linecap="round" opacity=".85"/>${[[-14, -2], [6, 8], [22, -2], [-24, 8]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.600" fill="#fff"/>`).join("")}`);
  // A ladybug on its back, feet pulled in.
  const playsDead = (x, y, s) => at(x, y, s, `<path d="M-38 0 C-38 34 38 34 38 0Z" fill="${RED}" ${pen(3)}/><circle cx="-20" cy="13" r="5" fill="#4a3a32"/><circle cx="4" cy="19" r="5" fill="#4a3a32"/><circle cx="24" cy="10" r="4.500" fill="#4a3a32"/><ellipse rx="38" ry="12" fill="#5d4436" ${pen(3)}/><path d="M-20 -7 q-3 -10 6 -10 M-4 -9 q-2 -11 7 -10 M14 -8 q0 -10 8 -8" ${pen(4)} fill="none"/><path d="M36 -6 A15 15 0 0 1 62 6 C56 18 40 18 34 8Z" fill="#4a3a32" ${pen(2.4)}/><path d="M43 -1 l7 6 M50 -1 l-7 6" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>`);
  const oldSkin = (x, y, w) => pic("caterpillar", x, y, w, 0.28) + `<path d="M${x - w * 0.36} ${y + w * 0.2} q${w * 0.06} ${-w * 0.2} ${w * 0.18} ${-w * 0.14}" stroke="#a9b1a0" stroke-width="2.600" stroke-dasharray="5 5" fill="none"/>`;
  const poopOf = (x, y, s) => at(x, y, s, `<path d="M-34 26 C-44 8 -26 2 -22 4 C-30 -12 -12 -18 -8 -14 C-12 -26 4 -36 8 -34 C4 -24 18 -22 12 -12 C28 -14 28 2 20 4 C36 2 42 18 32 26 C14 34 -18 34 -34 26Z" fill="#9b6a43" ${pen(3)}/><path d="M-20 6 C-6 14 8 12 20 5 M-8 -13 C0 -8 6 -9 12 -12" ${pen(2.2)} fill="none"/>${face(0, 18, 0.9)}`);
  const dungBug = (x, y, s) => at(x, y, s, `<path d="M-14 14 L-26 32 M2 16 L2 34 M18 10 L38 2 M20 2 L36 -10" ${pen(4.6)} fill="none"/><path d="M-32 8 C-34 -20 10 -30 26 -6 C30 8 14 20 -6 20 C-20 20 -31 18 -32 8Z" fill="#4c4650" ${pen(2.8)}/><path d="M-26 -2 C-10 -12 10 -10 22 0" stroke="#7d7684" stroke-width="2.800" fill="none" stroke-linecap="round"/><circle cx="-36" cy="12" r="11" fill="#5d5662" ${pen(2.6)}/><circle cx="-40" cy="11" r="2.200" fill="#fff"/>`);
  const ballOf = (x, y, r, inner) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a87850" ${pen(3)}/><path d="M${x - r * 0.5} ${y - r * 0.3} q${r * 0.4} ${-r * 0.3} ${r * 0.8} 0 M${x - r * 0.3} ${y + r * 0.4} q${r * 0.4} ${r * 0.2} ${r * 0.8} ${-r * 0.1}" stroke="#7f5736" stroke-width="2.600" fill="none" stroke-linecap="round"/>${inner || ""}`;
  // One foot of the butterfly close by, standing on a leaf.
  const feetOn = (x, y, s) => at(x, y, s, `<path d="M-52 34 C-30 22 30 22 54 34 V60 H-52Z" fill="#9fd48d" ${pen(2.6)}/><path d="M-20 -46 L-34 -8 L-22 28 L-34 31 M18 -46 L32 -8 L20 28 L33 31" stroke="${LINE}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-20 -46 L-34 -8 L-22 28 L-34 31 M18 -46 L32 -8 L20 28 L33 31" stroke="#a8745c" stroke-width="4.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  const wingOnly = (x, y, s) => at(x, y, s, `<path d="M-30 30 C-52 -20 -20 -50 20 -44 C48 -38 44 0 14 16 C0 26 -14 32 -30 30Z" fill="#f7a1c4" ${pen(3)}/><circle cx="8" cy="-14" r="13" fill="${YELLOW}" ${pen(2.4)}/><circle cx="8" cy="-14" r="5" fill="#fff"/>`);
  const bugEye = (x, y, s) => at(x, y, s, `<circle r="38" fill="#5d4436" ${pen(3)}/>${[[-16, -16], [2, -20], [18, -12], [-22, 2], [-4, -2], [14, 6], [-12, 18], [6, 22], [24, 18]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="7" fill="#8b6a5a"/>`).join("")}<circle cx="-13" cy="-16" r="6" fill="#fff"/>`);
  const glowBug = (x, y, s, lit) => at(x, y, s, `${lit === false ? "" : '<circle cx="14" cy="10" r="34" fill="#fff08a" opacity=".45"/><circle cx="14" cy="10" r="22" fill="#fff08a" opacity=".7"/>'}<ellipse cx="6" cy="-15" rx="21" ry="9" fill="#cfe3f3" ${pen(2)} transform="rotate(24 6 -15)"/><path d="M-10 -10 C6 -12 30 0 30 12 C24 24 0 16 -12 8Z" fill="#6b5a52" ${pen(2.4)}/><path d="M13 0 C22 2 30 6 30 12 C26 20 16 19 8 16Z" fill="${lit === false ? "#a99a72" : "#ffe14a"}" ${pen(2)}/><circle cx="-18" cy="-2" r="12" fill="#f0a77c" ${pen(2.4)}/>${face(-19, -1, 0.68)}<path d="M-23 -13 L-31 -23 M-16 -14 L-18 -25" ${pen(2.4)}/>`);
  const flakeOf = (x, y, s) => at(x, y, s, `<path d="M-13 0 H13 M-6.500 -11 L6.500 11 M6.500 -11 L-6.500 11" stroke="#6bb3e0" stroke-width="3.600" stroke-linecap="round"/>`);
  const shine = (x, y, s) => at(x, y, s, `<path d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3Z" fill="${YELLOW}" stroke="${GOLD}" stroke-width="1.600"/>`);
  // An insect standing on the water: the surface dips under its feet.
  const strider = (x, y, s) => at(x, y, s, `${[[-62, 14], [-34, 20], [34, 20], [62, 14]].map(([a, b]) => `<ellipse cx="${a}" cy="${b + 1}" rx="13" ry="4" fill="#c4e4f6" stroke="#5aa9dc" stroke-width="2"/>`).join("")}<path d="M-8 -2 L-36 -20 L-62 13 M8 -2 L36 -20 L62 13 M-6 2 L-26 -8 L-34 19 M6 2 L26 -8 L34 19" ${pen(3.4)} fill="none"/><ellipse rx="20" ry="7.500" fill="#6d7f8e" ${pen(2.4)}/><circle cx="-22" cy="-1" r="6.500" fill="#8196a6" ${pen(2.2)}/><circle cx="-24" cy="-2" r="1.700" fill="#fff"/>`);
  const hairyLeg = (x, y, s) => at(x, y, s, `<path d="M-34 -40 L-8 8 L36 22" stroke="${LINE}" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-34 -40 L-8 8 L36 22" stroke="#8196a6" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${[[-33, -26], [-26, -13], [-18, 0], [-8, 14], [4, 18], [16, 22], [28, 26]].map(([a, b]) => `<path d="M${a} ${b} l-9 9 M${a + 13} ${b - 6} l8 -9" ${pen(2.2)}/>`).join("")}`);
  // ---------- 四季, 天氣 ----------
  const treeOf = (x, y, s, fill, inner) => at(x, y, s, `<rect x="-7" y="10" width="14" height="46" rx="4" fill="#c98d5b" ${pen(2.6)}/><path d="M-36 16 a22 22 0 0 1 -2 -40 a34 34 0 0 1 72 -2 a22 22 0 0 1 2 42Z" fill="${fill}" ${pen(2.8)}/>${inner || ""}`);
  const fallen = (list) => list.map(([x, y, t, c]) => at(x, y, 1, `<path d="M-9 0 C-5 -9 6 -9 10 0 C5 8 -5 8 -9 0Z M-13 1 L6 0" fill="${c || "#f0913c"}" ${pen(1.7)}/>`, t)).join("");
  const wraps = (x, y, s) => child("me", x, y, s, { mood: "smile" }) + at(x, y, s, `<path d="M-15 14 Q0 22 15 14 L16 22 Q0 30 -16 22Z" fill="${RED}" ${pen(2)}/><path d="M5 23 L8 42 L16 40 L13 22Z" fill="${RED}" ${pen(2)}/><path d="M-18 -7 C-18 -30 18 -30 18 -7Z" fill="#5b9fe0" ${pen(2.4)}/><rect x="-20" y="-11" width="40" height="8" rx="4" fill="#fff" ${pen(2)}/><circle cy="-28" r="5" fill="#fff" ${pen(2)}/>`);
  const swims = (x, y, s) => at(x, y, s, child("an", 0, -8, 0.95, { mood: "happy", l: [-26, 2], r: [26, 2] }) + `<ellipse cy="27" rx="32" ry="11" fill="none" stroke="${LINE}" stroke-width="15"/><ellipse cy="27" rx="32" ry="11" fill="none" stroke="#f48f9b" stroke-width="10.500"/>`);
  const dishOf = (x, y, s, inner, over) => at(x, y, s, `${inner || ""}<path d="M-44 0 H44 C42 26 24 36 0 36 C-24 36 -42 26 -44 0Z" fill="#8fc3ea" ${pen(2.8)}/>${over || ""}`);
  const snowIn = `<path d="M-42 1 C-40 -20 -22 -22 -16 -30 C-4 -44 16 -36 20 -26 C34 -24 40 -14 42 1Z" fill="#fff" ${pen(2.6)}/>`;
  const waterIn = `<ellipse cy="1" rx="43" ry="8" fill="#dff1fb" ${pen(2.4)}/><ellipse cy="3" rx="33" ry="5" fill="#8fc9ee"/>`;
  const boltOf = (x, y, s) => at(x, y, s, `<path d="M8 -34 L-14 4 H0 L-8 36 L18 -8 H4 L14 -34Z" fill="${YELLOW}" stroke="#e0922c" stroke-width="2.800" stroke-linejoin="round"/>`);
  const stormSky = () => wash("#8e9aab");
  const duskAt = (y, a, b, c) => wash(a) + `<rect x="-400" y="${y - 42}" width="1200" height="60" fill="${b}"/><rect x="-400" y="${y - 18}" width="1200" height="60" fill="${c}"/>`;
  const evening = (a, b, c) => duskAt(52, a, b, c) + sunBall(0, 44, 22) + seaAt(56);
  const vapour = (list) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.400" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="1.200" opacity=".8"/>`).join("");
  const peak = (x, y, s, snowy) => at(x, y, s, `<path d="M-70 50 L-10 -50 Q0 -62 10 -50 L70 50Z" fill="#8fbf86" ${pen(2.8)}/>${snowy === false ? "" : `<path d="M-26 -24 L-10 -50 Q0 -62 10 -50 L26 -24 L14 -30 L4 -20 L-8 -31 L-16 -20Z" fill="#fff" ${pen(2.4)}/>`}`);
  const fogOver = (y) => [[90, 0], [180, 8], [270, -2], [340, 8], [30, 9]].map(([x, d]) => puffy(x, y + d, 0.92)).join("");
  const stormCloud = (x, y, s, inner) => at(x, y, s, `<path d="M-40 52 a16 16 0 0 1 -6 -30 a18 18 0 0 1 4 -30 a20 20 0 0 1 12 -34 a26 26 0 0 1 58 -2 a20 20 0 0 1 12 36 a18 18 0 0 1 4 30 a16 16 0 0 1 -6 30Z" fill="#a7b1c2" ${pen(3)}/>${inner || ""}`);
  const iceBalls = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#eaf6fd" stroke="#6bb3e0" stroke-width="2.600"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="none" stroke="#a9d3ee" stroke-width="1.800"/>`).join("");
  // The rooster on the roof looks to the left; d -1 turns it round.
  const vane = (x, y, s, d) => at(x, y, s, `<path d="M0 50 V-6" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/><path d="M-18 34 H18" ${pen(4)}/><g transform="scale(${d || 1} 1)"><path d="M-52 6 H48 M-52 6 l11 -8 M-52 6 l11 8" ${pen(5)} fill="none"/><path d="M-26 -34 C-14 -36 -12 -20 -2 -18 C12 -16 20 -34 38 -38 C44 -20 34 4 8 4 C-12 4 -20 -8 -19 -18 L-30 -22Z" fill="#6c7a8c" ${pen(2.6)}/><path d="M-26 -34 q-2 -11 5 -9 q3 -8 8 -1 q7 -2 4 7" fill="${RED}" ${pen(2)}/><circle cx="-20" cy="-27" r="2" fill="#fff"/></g>`);
  const roofTop = (y) => `<path d="M-60 ${y + 90} L187 ${y} L434 ${y + 90}Z" fill="#e58a6a" ${pen(3)}/>`;
  const cloudWing = (x, y, s) => at(x, y, s, `<path d="M-34 2 C-60 -28 -74 -6 -62 8 C-66 20 -46 22 -34 12Z M34 2 C60 -28 74 -6 62 8 C66 20 46 22 34 12Z" fill="#fff" ${pen(2.6)}/>`) + puffy(x, y, s * 0.86);

  // ---------- 山和河 ----------
  const SAND = "#f3d596";
  const cliffs = (x, y, s, water) => at(x, y, s, `<path d="M-120 -30 H-6 V70 H-120Z" fill="#b98d62" ${pen(3)}/><path d="M-120 -30 H-6" stroke="#7cc06a" stroke-width="10"/><path d="M-120 -30 H-4" stroke="#8fc9ee" stroke-width="7"/>${water || ""}`);
  const rockBits = (list) => list.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.72}" fill="#b1b7c2" ${pen(1.8)}/>`).join("");
  const sandDots = (list) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#b98a3a"/>`).join("");
  const duneOf = (x, y, s, fill) => at(x, y, s, `<path d="M-110 40 C-70 34 -40 -36 14 -46 C22 -20 60 30 112 40Z" fill="${fill || SAND}" ${pen(2.8)}/><path d="M14 -46 C4 -20 10 14 34 40" stroke="#d9ab5e" stroke-width="3.400" fill="none" stroke-linecap="round"/>`);
  const pondIn = (x, y, s) => at(x, y, s, `<ellipse rx="44" ry="14" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="3"/><path d="M-20 0 q8 -5 16 0 M4 4 q8 -5 16 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  const spikes = (list) => list.map(([x, w, h]) => `<path d="M${x - w} -6 C${x - w * 0.5} ${h * 0.4} ${x - 2} ${h * 0.7} ${x} ${h} C${x + 2} ${h * 0.7} ${x + w * 0.5} ${h * 0.4} ${x + w} -6Z" fill="#d9c3a3" ${pen(2.6)}/>`).join("");
  const caveTop = (y, list) => at(0, y, 1, `<path d="M-400 -300 H800 V0 H-400Z" fill="#a98f78"/>${spikes(list)}<path d="M-400 -300 H800 V-2 H-400Z" fill="#a98f78"/>`);
  const hotDeep = (y) => `<rect x="-400" y="${y}" width="1200" height="500" fill="#c49a6e"/><path d="M-400 ${y} H800" stroke="#7cc06a" stroke-width="8"/>`;
  const magmaAt = (x, y, s) => at(x, y, s, `<path d="M-90 24 C-80 -10 -50 4 -30 -10 C-10 -24 20 -8 36 -12 C64 -18 84 -4 90 24Z" fill="#ea5b3a" ${pen(2.8)}/><path d="M-60 12 C-44 0 -26 8 -12 -2 M10 6 C26 -4 48 4 62 2" stroke="#fbc05e" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  const shellIn = (x, y, s, turn) => at(x, y, s, `<path d="M0 14 C-22 10 -20 -14 0 -16 C20 -14 22 10 0 14Z" fill="#f7b7c8" ${pen(2.4)}/><path d="M0 12 L-9 -10 M0 12 V-14 M0 12 L9 -10" stroke="#d98aa0" stroke-width="2"/>`, turn);
  const rockSlab = (x, y, s, inner) => at(x, y, s, `<path d="M-52 34 L-58 -10 L-30 -38 L22 -42 L56 -14 L50 34Z" fill="#b1a79a" ${pen(3)}/><path d="M-44 -4 L-20 -20 M30 -22 L44 -6 M-30 24 L-10 28" stroke="#8d8377" stroke-width="2.600" stroke-linecap="round"/>${inner || ""}`);
  const bergTop = "M-34 0 L-22 -26 L-8 -20 L4 -42 L20 -18 L30 -22 L38 0Z";
  const bergLow = "M-34 0 L-64 22 L-54 60 L-26 92 L10 104 L44 84 L66 44 L56 16 L38 0Z";
  const berg = (x, y, s, low) => at(x, y, s, `${low ? `<path d="${bergLow}" fill="#bfe0f2" ${pen(2.8)}/><path d="M-40 24 L-20 50 L-30 74 M10 20 L24 54 L8 84" stroke="#8fc3de" stroke-width="3" fill="none"/>` : ""}<path d="${bergTop}" fill="#fff" ${pen(2.8)}/>`);
  // ---------- 遊樂場 ----------
  const STEEL = "#cfd7e0";
  // A slide: h high, w long, its ladder on the left.
  const slideOf = (x, y, h, w, fill, s) => at(x, y, s || 1, `<path d="M-12 ${-h} V0 M4 ${-h} V0" ${pen(6)}/>${Array.from({ length: Math.max(1, Math.floor(h / 22)) }, (_, i) => `<path d="M-12 ${-10 - i * 21} H4" ${pen(4)}/>`).join("")}<path d="M-14 ${-h} H12 L${w} -8 H${w + 14}" stroke="${LINE}" stroke-width="15" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M-14 ${-h} H12 L${w} -8 H${w + 14}" stroke="${fill || CLAY}" stroke-width="9.500" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`);
  const saggySlide = (x, y, s) => at(x, y, s, `<path d="M-30 -56 V40 M-14 -56 V40" ${pen(6)}/><path d="M-32 -56 C0 -62 -8 8 6 2 C20 -4 14 40 26 36 C36 32 40 40 48 38" stroke="${LINE}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M-32 -56 C0 -62 -8 8 6 2 C20 -4 14 40 26 36 C36 32 40 40 48 38" stroke="${STEEL}" stroke-width="11" fill="none" stroke-linecap="round"/>`);
  const swingFrame = (x, y, s) => at(x, y, s, `<path d="M-62 60 L-46 -66 M-30 60 L-46 -66 M62 60 L46 -66 M30 60 L46 -66" ${pen(8)}/><path d="M-62 60 L-46 -66 M-30 60 L-46 -66 M62 60 L46 -66 M30 60 L46 -66" stroke="#f48f9b" stroke-width="4.400" stroke-linecap="round"/><path d="M-52 -66 H52" ${pen(11)}/><path d="M-52 -66 H52" stroke="#8fc3ea" stroke-width="6.600" stroke-linecap="round"/>`);
  // Seen from the side: a child on a swing, the legs out or tucked in. Forward is to the right.
  const swinger = (x, y, s, turn, out, who) => at(x, y, s, `<path d="M0 0 V74" ${pen(4)}/><path d="M-13 76 H15" ${pen(9)}/><path d="M-13 76 H15" stroke="${YELLOW}" stroke-width="5" stroke-linecap="round"/>${out ? twice("M4 70 L24 68 L46 60", SKIN, 11, 6.500) : twice("M4 70 L18 74 L4 92", SKIN, 11, 6.500)}<path d="M-13 72 L-10 40 H9 L11 72Z" fill="${WHO[who || "me"].shirt}" ${pen()}/>${twice("M-2 46 L1 30", SKIN, 9, 5)}${at(-1, 24, 0.94, headOf(who || "me", "happy"))}`, turn);
  // A round platform that turns, from above and from the side.
  const spinTop = (x, y, s, inner) => at(x, y, s, `<circle r="50" fill="#9fd6cd" ${pen(3.4)}/><path d="M-50 0 H50 M0 -50 V50" stroke="#fff" stroke-width="5"/><circle r="50" fill="none" ${pen(3.4)}/><circle r="8" fill="${GOLD}" ${pen(2.6)}/>${inner || ""}`);
  const spinSide = (x, y, s) => at(x, y, s, `<ellipse cy="26" rx="84" ry="24" fill="#6fb0a6" ${pen(3)}/><ellipse cy="18" rx="84" ry="24" fill="#9fd6cd" ${pen(3)}/><path d="M-58 16 V-22 Q-58 -34 -44 -34 H-24 Q-12 -34 -12 -22 V34 M58 16 V-22 Q58 -34 44 -34 H24 Q12 -34 12 -22 V34" ${pen(8)} fill="none"/><path d="M-58 16 V-22 Q-58 -34 -44 -34 H-24 Q-12 -34 -12 -22 V34 M58 16 V-22 Q58 -34 44 -34 H24 Q12 -34 12 -22 V34" stroke="${YELLOW}" stroke-width="4.400" fill="none" stroke-linecap="round"/>`);
  const coil = (x, y, s, gap, turn) => at(x, y, s, `<path d="M0 ${-gap * 3 - 10} V${-gap * 3} ${Array.from({ length: 6 }, (_, i) => `L${i % 2 ? -17 : 17} ${-gap * 3 + gap * (i + 0.5)}`).join(" ")} L0 ${gap * 3} V${gap * 3 + 10}" stroke="${LINE}" stroke-width="8" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M0 ${-gap * 3 - 10} V${-gap * 3} ${Array.from({ length: 6 }, (_, i) => `L${i % 2 ? -17 : 17} ${-gap * 3 + gap * (i + 0.5)}`).join(" ")} L0 ${gap * 3} V${gap * 3 + 10}" stroke="${STEEL}" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`, turn);
  // A trampoline from the side, its mat pressed down by d.
  const jumpMat = (x, y, s, d) => at(x, y, s, `<path d="M-78 0 V34 M78 0 V34" ${pen(8)}/><path d="M-84 0 H-60 M60 0 H84" ${pen(9)}/><path d="M-84 0 H-60 M60 0 H84" stroke="#5b9fe0" stroke-width="5" stroke-linecap="round"/><path d="M-62 0 l5 ${3 + d * 0.1} l3 -5 l4 ${6 + d * 0.1} l3 -5 l4 5 M62 0 l-5 ${3 + d * 0.1} l-3 -5 l-4 ${6 + d * 0.1} l-3 -5 l-4 5" ${pen(3)} fill="none"/><path d="M-43 2 Q0 ${2 + d * 2} 43 2" stroke="${LINE}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-43 2 Q0 ${2 + d * 2} 43 2" stroke="#6b7685" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  const goodCastle = (x, y, s) => at(x, y, s, `<path d="M-44 36 V-2 H-34 V8 H-20 V-8 H-28 V-30 H-20 V-22 H-13 V-30 H-3 V-22 H4 V-30 H14 V-22 H20 V-30 H28 V-8 H20 V8 H34 V-2 H44 V36Z" fill="#e9bd72" ${pen(3)}/><path d="M-9 36 V20 a9 9 0 0 1 18 0 V36Z" fill="#b98a3a" ${pen(2.4)}/><path d="M0 -30 V-52" ${pen(3)}/><path d="M0 -52 L18 -45 L0 -38Z" fill="${RED}" ${pen(2)}/>`);
  const looseSand = (x, y, s) => at(x, y, s, `<path d="M-46 30 C-30 6 -12 -4 0 -4 C12 -4 30 6 46 30Z" fill="${SAND}" ${pen(2.8)}/>${sandDots([[-20, 16], [-6, 6], [10, 12], [24, 20], [-32, 24], [2, 22], [-44, 38], [44, 38], [-56, 34], [56, 34]])}`);
  const mushySand = (x, y, s) => at(x, y, s, `<ellipse cy="26" rx="56" ry="14" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="2.600"/><path d="M-36 26 C-32 4 -18 10 -10 0 C0 -10 12 8 20 6 C32 6 36 18 38 26 C20 34 -20 34 -36 26Z" fill="#c99b58" ${pen(2.8)}/>`);
  const pailOf = (x, y, s) => at(x, y, s, `<path d="M-26 -16 C-24 -46 24 -46 26 -16" ${pen(3.4)} fill="none"/><path d="M-26 -16 H26 L20 30 H-20Z" fill="${RED}" ${pen(2.8)}/><path d="M-30 -14 C-20 -28 20 -28 30 -14Z" fill="${SAND}" ${pen(2.4)}/>`);
  const cart3 = (x, y, s, turn, extra) => at(x, y, s, `${at(-16, -15, 0.62, headOf("mei", "happy"))}${at(14, -15, 0.62, headOf("bro", "happy"))}<path d="M-34 -6 H32 Q36 -6 34 2 L30 16 H-32 Q-36 14 -36 4Z" fill="${RED}" ${pen(2.8)}/><path d="M-32 4 H32" stroke="${YELLOW}" stroke-width="4"/><circle cx="-18" cy="17" r="6" fill="${STEEL}" ${pen(2.4)}/><circle cx="18" cy="17" r="6" fill="${STEEL}" ${pen(2.4)}/>${extra || ""}`, turn);
  const railPath = (d) => `<path d="${d}" stroke="${LINE}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#8fc3ea" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  const cabinOf = (x, y, s, fill, turn, inner) => at(x, y, s, `<path d="M0 -30 V-20" ${pen(5)}/><path d="M-24 -20 H24 L22 24 Q22 28 18 28 H-18 Q-22 28 -22 24Z" fill="${fill}" ${pen(2.8)}/><rect x="-17" y="-13" width="34" height="22" rx="4" fill="#eaf6fd" ${pen(2)}/>${inner || ""}<path d="M-23 9 H23 L22 24 Q22 28 18 28 H-18 Q-22 28 -22 24Z" fill="${fill}" ${pen(2.4)}/>`, turn);
  const riderIn = at(0, 0, 0.58, headOf("an", "smile"));

  const ART = {
    cicada: {
      stage: () => day(268) + pic("tree", 128, 208, 146) + loud(206, 184, 1, 1.5) + noteOf(256, 178, 1.2, "#e8694a") + ask(300, 222, 2.2),
      guess: { cicada: () => pic("cicada", 0, 0, 108), butterfly: () => pic("butterfly", 0, 0, 104), snail: () => pic("snail", 0, 0, 104) },
      reveal: () => day(140) + `<rect x="84" y="-20" width="64" height="200" fill="#b98a5c" ${pen(3)}/>` + pic("cicada", 116, 72, 122) + move("ex-show", loud(170, 60, 1, 1.5) + loud(62, 60, -1, 1.5), 0.3) + move("ex-slide", pic("cicada", 296, 74, 78), 0.8, 70, -40) + move("ex-pop", heart(232, 46, 1.4), 1.4),
    },
    mosqblood: {
      stage: () => wash("#fdf3e2") + at(78, 238, 1.1, onArm) + pic("mosquito", 150, 188, 88) + ask(276, 190, 2.4),
      guess: { blood: () => bloodDrop(0, 6, 1), sweat: () => at(0, 4, 2, headOf("me", "hurt")) + drops([[-38, -22], [38, -22], [-42, 12], [42, 12]]), tears: () => at(0, 0, 2, headOf("bro", "cry")) + drops([[-20, 42], [20, 42]]) },
      reveal: () => wash("#fdf3e2") + at(16, 108, 0.86, onArm) + pic("mosquito", 92, 60, 84) + move("ex-pop", bloodDrop(160, 56, 0.55), 0.4) + arrow(192, 70, 218, 70) + move("ex-pop", waterEggs(288, 84, 1.1), 1),
    },
    butterflystraw: {
      stage: () => day(276) + pic("flower", 104, 222, 112) + pic("butterfly", 220, 192, 98) + ask(306, 210, 2.2),
      guess: { straw: () => pic("straw", 0, 0, 104), spoon: () => pic("spoon", 0, 0, 100), scissors: () => pic("scissors", 0, 0, 100) },
      reveal: () => day(142) + pic("flower", 74, 92, 118) + move("ex-slide", `<path d="M164 58 C140 40 120 62 84 78" ${pen(7)} fill="none"/><path d="M164 58 C140 40 120 62 84 78" stroke="#c98d5b" stroke-width="3" fill="none" stroke-linecap="round"/>` + at(182, 62, 1.5, `<path d="M4 -12 L14 -28 M-4 -13 L-2 -30" ${pen(2)}/><circle r="14" fill="#8b6246" ${pen(2)}/>${face(-1, -1, 0.75)}`), 0.2, 60, 0) + arrow(222, 70, 244, 70) + move("ex-pop", at(306, 62, 1.5, `<path d="M4 -12 L14 -28 M-4 -13 L-2 -30" ${pen(2)}/><circle r="14" fill="#8b6246" ${pen(2)}/>${face(0, -1, 0.75)}`) + `<path d="M296 84 C290 104 270 112 262 100 C256 88 272 80 277 90 C280 98 270 100 269 95" ${pen(6)} fill="none"/><path d="M296 84 C290 104 270 112 262 100 C256 88 272 80 277 90 C280 98 270 100 269 95" stroke="#c98d5b" stroke-width="2.600" fill="none" stroke-linecap="round"/>`, 1),
    },
    cicadababy: {
      stage: () => day(272) + pic("tree", 92, 206, 132) + nymph(206, 214, 1.4) + ask(296, 206, 2.4),
      guess: { soil: () => cutSoil(-34) + nymph(0, 22, 1.05), water: () => waterLine(-34) + nymph(0, 20, 1.05), cloud: () => wash("#dff1fb") + nymph(0, -12, 1) + puffy(0, 30, 1) },
      reveal: () => wash("#dff1fb") + pic("tree", 96, -14, 104) + cutSoil(34) + rootsAt(96, 40, 1.6) + move("ex-pop", nymph(154, 98, 1.05, -30), 0.3) + arrow(208, 104, 252, 62, 7) + `<rect x="288" y="-40" width="34" height="78" fill="#b98a5c" ${pen(3)}/>` + move("ex-rise", nymph(305, 14, 0.7), 1),
    },
    dragonbaby: {
      stage: () => wash("#dff1fb") + pic("dragonfly", 104, 206, 112) + arrow(214, 212, 172, 212, 6) + waterNymph(258, 206, 1.35) + ask(324, 206, 2.2),
      guess: { water: () => waterLine(-34) + waterNymph(0, 12, 1.05), soil: () => cutSoil(-34) + waterNymph(0, 14, 1.05), nest: () => pic("bird-nest", 0, 14, 106) + waterNymph(0, -24, 0.8) },
      reveal: () => wash("#dff1fb") + waterLine(58) + pic("fish", 334, 118, 34) + move("ex-pop", waterNymph(92, 98, 1.1, 80), 0.3) + twice("M218 150 C214 100 222 50 216 6", "#7cc06a", 10, 6) + arrow(150, 98, 196, 66, 6) + move("ex-slide", pic("dragonfly", 274, 22, 82), 1, -60, 30),
    },
    sixlegs: {
      stage: () => day(300) + BUG.ant(76, 216, 0.95) + pic("butterfly", 187, 212, 104) + BUG.ladybug(298, 214, 0.95),
      guess: { six: () => legged(3, 0, 6, 1), two: () => legged(1, 0, 6, 1), ten: () => legged(5, 0, 6, 1) },
      reveal: () => day(170) + legged(3, 106, 74, 1.12) + move("ex-show", [[-1, 1], [1, 2], [-1, 3], [1, 4], [-1, 5], [1, 6]].map(([d, n]) => label(String(n), 106 + d * 60, 50 + Math.floor((n - 1) / 2) * 24 + 12, 20, "#d94a3d")).join(""), 0.4) + `<path d="M196 14 V136" stroke="#fff" stroke-width="5"/>` + move("ex-pop", pic("spider", 262, 72, 106) + label("8", 332, 84, 34, "#6d5aa0"), 1.1),
    },
    stickbug: {
      stage: () => day(286) + `<path d="M20 252 C120 236 220 246 352 222" stroke="${LINE}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M20 252 C120 236 220 246 352 222" stroke="#c98d5b" stroke-width="10" fill="none" stroke-linecap="round"/>` + bigLeaf(312, 190, 0.4) + twigBug(170, 204, 1.36, -6),
      guess: { hidden: () => pic("bird", 0, -26, 66) + ask(36, -44, 1.3) + twigBug(4, 34, 0.68), sing: () => twigBug(4, 24, 0.68) + noteOf(-18, -26, 1.2) + noteOf(18, -34, 1.2, "#e8694a"), glow: () => `<circle cy="4" r="46" fill="#fff08a" opacity=".55"/><circle cy="4" r="32" fill="#fff08a" opacity=".8"/>` + twigBug(4, 4, 0.68) },
      reveal: () => day(136) + `<path d="M10 104 C120 90 230 98 366 76" stroke="${LINE}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M10 104 C120 90 230 98 366 76" stroke="#c98d5b" stroke-width="9" fill="none" stroke-linecap="round"/>` + move("ex-sway", twigBug(124, 68, 1.08, -5), 0) + move("ex-slide", pic("bird", 272, 46, 76), 0.4, 90, -20) + move("ex-pop", ask(322, 26, 1.9), 1.2),
    },
    queenbee: {
      stage: () => day(290) + pic("beehive", 118, 210, 142) + eggIn(228, 214) + eggIn(244, 220) + eggIn(236, 232) + ask(300, 212, 2.3),
      guess: { queen: () => queenBee(-6, 8, 0.8), worker: () => pic("bee", -4, 14, 78) + pic("flower", 30, -30, 44), ant: () => pic("ant", 0, 0, 104) },
      reveal: () => wash("#fdf0cf") + combWall([[40, 28], [73, 28], [40, 86], [73, 86], [56.5, 57], [23.5, 57], [89.5, 57], [23.5, 115], [56.5, 115], [89.5, 115]]) + eggIn(56, 57) + eggIn(40, 86) + eggIn(73, 28) + eggIn(89, 57) + move("ex-pop", queenBee(172, 78, 1.15), 0.3) + move("ex-bob", pic("bee", 290, 40, 52) + pic("bee", 330, 96, 52) + pic("flower", 286, 112, 44), 0.6),
    },
    silkcloth: {
      stage: () => day(286) + pic("silkworm", 122, 212, 142) + `<path d="M186 196 C206 176 214 220 232 200 S260 220 272 196" stroke="${LINE}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M186 196 C206 176 214 220 232 200 S260 220 272 196" stroke="#fff" stroke-width="2.400" fill="none" stroke-linecap="round"/>` + ask(312, 214, 2.2),
      guess: { scarf: () => silkScarf(0, 0, 1), noodle: () => pic("noodles", 0, 0, 104), window: () => pic("window", 0, 0, 104) },
      reveal: () => day(150, "#fdf3e2") + pic("cocoon", 72, 74, 106) + move("ex-long", `<path d="M118 70 C136 40 148 104 166 70 S196 100 210 72" stroke="${LINE}" stroke-width="5.500" fill="none" stroke-linecap="round"/><path d="M118 70 C136 40 148 104 166 70 S196 100 210 72" stroke="#fff" stroke-width="2.800" fill="none" stroke-linecap="round"/>`, 0.3) + move("ex-pop", silkScarf(286, 74, 1.28), 1),
    },
    ladyplay: {
      stage: () => day(286) + pic("ladybug", 112, 224, 100) + pic("bird", 260, 188, 108) + bang(180, 176, 1.1),
      guess: { still: () => playsDead(-8, 14, 0.9), ink: () => `<path d="M-44 6 C-50 -22 -22 -44 2 -36 C28 -50 52 -22 44 2 C52 26 24 44 4 34 C-22 46 -48 32 -44 6Z" fill="#4a4a5a"/>` + BUG.ladybug(0, 4, 0.6), big: () => BUG.ladybug(0, 2, 1.16) + pic("tree", -36, 42, 30) },
      reveal: () => day(118) + bigLeaf(116, 100, 0.94) + move("ex-pop", playsDead(110, 74, 1.12), 0.2) + move("ex-show", drops([[60, 112], [160, 110]]) + `<path d="M84 34 q-8 -8 0 -16 M112 30 q-8 -8 0 -16 M140 34 q-8 -8 0 -16" stroke="#b9a23a" stroke-width="4.600" fill="none" stroke-linecap="round"/>`, 0.8) + move("ex-slide", pic("bird", 284, 56, 90), 1.2, -60, 20) + move("ex-show", no(332, 24, 15), 1.7),
    },
    molt: {
      stage: () => day(276) + pic("caterpillar", 150, 208, 148) + `<path d="M80 172 q14 -12 30 -8 M130 162 q14 -8 28 -2" stroke="#e8694a" stroke-width="4" fill="none" stroke-linecap="round"/>` + ask(292, 210, 2.4),
      guess: { shed: () => oldSkin(-10, 24, 88) + pic("caterpillar", 10, -18, 84), bath: () => pic("caterpillar", 0, -8, 88) + foamTub(0, 18, 1) + bubblesAt([[-34, -28, 7], [-20, -46, 5], [42, -42, 4]]), sew: () => pic("caterpillar", 0, 20, 88) + pic("needle", 16, -30, 58) },
      reveal: () => day(128) + oldSkin(88, 84, 118) + arrow(156, 80, 184, 80) + move("ex-slide", pic("caterpillar", 268, 70, 142), 0.3, -140, 14) + move("ex-show", shine(338, 26, 1) + shine(206, 34, 0.8), 1.2),
    },
    dung: {
      stage: () => day(262, "#e6d3a6") + dungBug(222, 236, 1.3) + ballOf(116, 220, 42) + `<circle cx="116" cy="220" r="24" fill="#fff6e6"/>` + ask(116, 220, 1.7) + dash(292, 236, 1, 1),
      guess: { poop: () => poopOf(0, 4, 1.1), choco: () => pic("chocolate", 0, 0, 100), stone: () => stone(0, 4, 1.5) },
      reveal: () => day(112, "#e6d3a6") + poopOf(52, 86, 0.8) + move("ex-slide", dungBug(196, 90, 1.1) + ballOf(130, 78, 30), 0.2, -20, 0) + arrow(240, 78, 262, 78) + move("ex-pop", ballOf(310, 74, 38, `<ellipse cx="310" cy="76" rx="17" ry="21" fill="#e2c39a" ${pen(2)}/><ellipse cx="310" cy="78" rx="7" ry="11" fill="#fff" ${pen(2)}/>`), 1),
    },
    beetlehorn: {
      stage: () => day(274) + pic("beetle", 166, 212, 150) + halo(118, 172, 30) + ask(296, 200, 2.4),
      guess: { push: () => pic("beetle", 24, 16, 62) + flipX(-24, 16, 1, pic("beetle", 0, 0, 62)) + bang(0, -26, 1), drink: () => pic("beetle", -12, 18, 78) + at(30, -26, 0.62, glass(0, 0, 0.9)), listen: () => pic("beetle", 0, 18, 88) + noteOf(-6, -32, 1.1) + noteOf(26, -28, 1.1, "#e8694a") },
      reveal: () => day(150) + `<path d="M-20 118 H400" stroke="${LINE}" stroke-width="40"/><path d="M-20 118 H400" stroke="#b98a5c" stroke-width="34"/>` + `<ellipse cx="190" cy="108" rx="24" ry="8" fill="#f6b93c" ${pen(2.4)}/>` + pic("beetle", 256, 62, 104) + move("ex-slide", `<g transform="translate(104,44) rotate(-34) scale(-1,1)">${pic("beetle", 0, 0, 92)}</g>`, 0.4, 40, 26) + move("ex-pop", bang(186, 40, 1.4), 0.3),
    },
    cricketear: {
      stage: () => day(286) + pic("cricket", 152, 210, 146) + ask(288, 208, 2.4),
      guess: { leg: () => pic("cricket", 0, 0, 100) + halo(-17, 27, 13), head: () => pic("cricket", 0, 0, 100) + halo(-22, -20, 14), tail: () => pic("cricket", 0, 0, 100) + halo(30, 8, 14) },
      reveal: () => day(150) + pic("cricket", 80, 78, 124) + `<path d="M56 112 L150 26 M56 112 L150 126" stroke="${GOLD}" stroke-width="3"/>` + move("ex-pop", badge(192, 76, 54, "#fff", twice("M-30 -40 L-14 6 L4 40", "#a8693c", 24, 18) + `<ellipse cx="-18" cy="-8" rx="6" ry="11" fill="#fff1d6" ${pen(2.6)} transform="rotate(-18 -18 -8)"/>`), 0.4) + move("ex-show", voice(286, 72, 1.1, -1), 1) + flipX(324, 84, 1, pic("cricket", 0, 0, 74)),
    },
    butterflyfeet: {
      stage: () => day(300) + bigLeaf(158, 246, 1.1) + pic("butterfly", 152, 196, 100) + ask(294, 204, 2.4),
      guess: { feet: () => feetOn(0, 4, 0.96), wing: () => wingOnly(0, 4, 1), eye: () => bugEye(0, 0, 1.06) },
      reveal: () => day(160) + feetOn(94, 76, 1.32) + move("ex-show", `<path d="M44 94 l-13 -6 M44 112 h-14 M142 94 l13 -6 M144 112 h14" stroke="#e8694a" stroke-width="4.600" stroke-linecap="round"/>`, 0.4) + arrow(184, 80, 208, 80) + move("ex-pop", pic("caterpillar", 284, 72, 116) + heart(332, 26, 1.3), 0.9),
    },
    fireflytalk: {
      stage: () => sky([[40, 160], [330, 170], [300, 262], [70, 268]]) + glowBug(170, 214, 1.5) + ask(294, 214, 2.4),
      guess: { friend: () => sky() + glowBug(-20, 20, 0.72) + flipX(20, -16, 0.72, glowBug(0, 0, 1)) + heart(4, -44, 0.9), warm: () => sky() + glowBug(2, -14, 0.8) + flame(0, 36, 1), read: () => sky() + glowBug(4, -14, 0.9) + openBook(-4, 32, 1) },
      reveal: () => sky([[30, 20], [180, 12], [346, 26], [60, 136], [330, 134]]) + ground(138, "#4f7a5a") + glowBug(92, 78, 1.3) + move("ex-wave", `<circle cx="112" cy="92" r="42" fill="#fff08a" opacity=".55"/>`, 0) + move("ex-slide", flipX(276, 72, 1.3, glowBug(0, 0, 1)), 0.4, 60, -30) + move("ex-wave", `<circle cx="256" cy="86" r="42" fill="#fff08a" opacity=".55"/>`, 0.5) + move("ex-pop", heart(184, 44, 1.5), 1.2),
    },
    flyrub: {
      stage: () => wash("#fdf3e2") + `<path d="M-20 272 H400" ${pen(4)}/>` + pic("fly", 156, 206, 136) + `<path d="M82 176 q-8 10 0 20 M232 176 q8 10 0 20" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round"/>` + ask(300, 206, 2.4),
      guess: { clean: () => pic("fly", 0, 8, 88) + shine(-34, -36, 1.1) + shine(34, -40, 0.9) + shine(38, 34, 0.8), sleep: () => pic("fly", -6, 16, 84) + zzz(24, -36, 1.4), clap: () => pic("fly", 0, 16, 80) + bang(0, -40, 1.2) + loud(26, -40, 1, 0.8) + loud(-26, -40, -1, 0.8) },
      reveal: () => wash("#fdf3e2") + pic("fly", 98, 76, 128) + move("ex-bob", at(204, 66, 1, `<path d="M-32 -46 L-8 0 L28 26 M34 -46 L10 0 L-26 26" stroke="${LINE}" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-32 -46 L-8 0 L28 26 M34 -46 L10 0 L-26 26" stroke="#6a6f7c" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`), 0) + move("ex-slide", [[178, 114, 5], [196, 124, 4], [216, 118, 5], [232, 128, 3.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a87850" ${pen(1.6)}/>`).join(""), 0.5, 0, -40) + move("ex-pop", shine(296, 52, 1.8) + shine(326, 96, 1.2), 1.1),
    },
    antennae: {
      stage: () => day(272) + flipX(106, 222, 1, pic("ant", 0, 0, 122)) + pic("ant", 262, 222, 122) + ask(184, 172, 1.8),
      guess: { feeler: () => BUG.ant(0, 14, 0.9) + halo(0, -30, 18), foot: () => BUG.ant(0, 4, 0.9) + halo(-29, 28, 14) + halo(29, 28, 14), mouth: () => BUG.ant(0, 14, 0.86) + loud(24, -12, 1, 0.9) + loud(-24, -12, -1, 0.9) },
      reveal: () => day(138) + move("ex-slide", flipX(114, 78, 1, pic("ant", 0, 0, 122)), 0.2, -50, 0) + move("ex-slide", pic("ant", 260, 78, 122), 0.2, 50, 0) + move("ex-show", scentOf(187, 40, 0.9), 0.9) + move("ex-pop", heart(187, 84, 1.3), 1.4),
    },
    strider: {
      stage: () => wash("#dff1fb") + waterLine(222) + strider(170, 206, 1.4) + ask(306, 182, 2.2),
      guess: { hair: () => hairyLeg(0, 4, 1), boat: () => pic("sailboat", 0, 0, 104), swim: () => pic("swim-ring", 0, 2, 104) },
      reveal: () => wash("#dff1fb") + waterLine(94) + move("ex-bob", strider(108, 78, 1.18), 0) + `<path d="M178 96 L236 34 M178 96 L236 122" stroke="${GOLD}" stroke-width="3"/>` + move("ex-pop", badge(286, 76, 60, "#eaf6fd", hairyLeg(0, 0, 1.1) + [[-30, 30], [-16, 38], [2, 44], [20, 46]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.600" fill="#fff" stroke="#5aa9dc" stroke-width="2"/>`).join("")), 0.6),
    },
    autumn: {
      stage: () => day(272) + treeOf(130, 218, 1.06, "#8fce7c") + windOf(250, 196, 0.7) + ask(300, 236, 2),
      guess: { fall: () => ground(44) + treeOf(0, 0, 0.84, "#f3a748") + fallen([[-34, 34, 20], [30, 26, -30], [-20, 56, 0, "#e8694a"], [24, 56, 14]]), blue: () => ground(44) + treeOf(0, 0, 0.84, "#5b9fe0"), ice: () => ground(44) + `<rect x="-6" y="8" width="12" height="40" rx="4" fill="#c98d5b" ${pen(2.4)}/>` + pic("ice-cubes", 0, -16, 86) },
      reveal: () => day(132) + treeOf(84, 74, 1.02, "#f0913c", `<path d="M-20 -24 h.1 M4 -36 h.1 M20 -10 h.1 M-8 -4 h.1" stroke="#e8694a" stroke-width="15" stroke-linecap="round"/>`) + move("ex-slide", fallen([[34, 100, 20], [132, 96, -30, "#e8694a"], [60, 136, 0, "#f6c453"], [112, 138, 14], [150, 134, -12, "#e8694a"]]), 0.2, 0, -60) + arrow(186, 80, 212, 80) + move("ex-pop", treeOf(286, 74, 1.02, "#a8dc8e", daisyOf(-18, -16, 0.4, "#f7a1c4") + daisyOf(16, -24, 0.4, "#f7a1c4")), 1),
    },
    yearrow: {
      guess: { spring: () => day(38) + daisyOf(-24, 12, 0.9, "#f7a1c4") + daisyOf(22, 18, 0.9, "#fff") + `<path d="M-24 28 V54 M22 34 V54" stroke="#7cc06a" stroke-width="5" stroke-linecap="round"/>` + pic("butterfly", 8, -34, 46), summer: () => wash("#dff1fb") + sunBall(30, -44, 12) + waterLine(26) + swims(-4, 0, 0.9), autumn: () => day(44, "#ecd9a8") + treeOf(0, -2, 0.86, "#f3a748") + fallen([[-32, 32, 20], [30, 28, -30], [-16, 56, 0, "#e8694a"], [26, 56, 14]]), winter: () => wash("#e3edf6") + ground(46, "#fff") + wraps(0, -6, 0.98) + flakeOf(-38, -42, 0.7) + flakeOf(38, -34, 0.7) + flakeOf(-40, 6, 0.6) },
      reveal: () => wash("#eaf5fb") + [[58, "s"], [144, "u"], [230, "a"], [316, "w"]].map(([x], i) => move("ex-pop", badge(x, 62, 38, ["#dff1fb", "#cfeafb", "#fdf0cf", "#e3edf6"][i], [daisyOf(0, 0, 0.9, "#f7a1c4"), sunBall(0, 0, 18), treeOf(0, 0, 0.62, "#f3a748"), wraps(0, -4, 0.6)][i]), i * 0.4)).join("") + arrow(98, 62, 106, 62, 4) + arrow(184, 62, 192, 62, 4) + arrow(270, 62, 278, 62, 4) + move("ex-show", `<path d="M316 108 C316 142 58 142 58 112" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M50 122 L58 110 L67 121" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 1.8),
    },
    longday: {
      stage: () => wash("#cfeafb") + `<path d="M52 262 A140 96 0 0 1 322 262" stroke="${GOLD}" stroke-width="5" fill="none" stroke-dasharray="3 12" stroke-linecap="round"/>` + ground(262) + sunBall(52, 250, 15) + sunBall(187, 172, 18) + sunBall(322, 250, 15) + ask(187, 228, 2),
      guess: { summer: () => wash("#dff1fb") + sunBall(48, -36, 15) + waterLine(34) + swims(-14, 6, 0.96), winter: () => wash("#e3edf6") + ground(46, "#fff") + wraps(-10, -6, 1) + flakeOf(-58, -38, 0.8) + flakeOf(50, -42, 0.8) + flakeOf(48, 8, 0.7) },
      reveal: () => wash("#fdf7e8") + badge(56, 42, 28, "#cfeafb", swims(0, 0, 0.5)) + `<rect x="98" y="24" width="248" height="36" rx="18" fill="#4a5c94" ${pen(2.6)}/>` + move("ex-long", `<rect x="98" y="24" width="176" height="36" rx="18" fill="${YELLOW}" ${pen(2.6)}/>` + sunBall(186, 42, 11), 0.2) + moonOf("thin", 312, 42, 10) + badge(56, 108, 28, "#e3edf6", wraps(0, -3, 0.48)) + `<rect x="98" y="90" width="248" height="36" rx="18" fill="#4a5c94" ${pen(2.6)}/>` + move("ex-long", `<rect x="98" y="90" width="112" height="36" rx="18" fill="${YELLOW}" ${pen(2.6)}/>` + sunBall(154, 108, 11), 0.8) + moonOf("thin", 280, 108, 10),
    },
    snowmelt: {
      stage: () => room(262) + dishOf(120, 216, 1.2, snowIn) + pic("stove-fire", 246, 206, 118) + ask(326, 204, 2.2),
      guess: { water: () => dishOf(0, -4, 1, waterIn), sugar: () => sugars(0, 0, 1.7), cotton: () => pic("cotton", 0, 0, 104) },
      reveal: () => room(126) + dishOf(92, 82, 1.2, move("ex-melt", snowIn, 0)) + move("ex-steam", heatOf(92, 134, 0.7), 0.2) + arrow(162, 78, 190, 78) + move("ex-pop", dishOf(272, 82, 1.2, waterIn), 1),
    },
    thunderin: {
      stage: () => stormSky() + puffy(80, 158, 0.8) + puffy(250, 152, 1) + ground(256, "#a9c99a") + boltOf(266, 208, 1) + pic("swing", 96, 230, 92) + child("mei", 186, 214, 0.9, { mood: "worry", l: [-16, -2], r: [16, -2] }),
      guess: { house: () => pic("house", 0, 0, 104), tree: () => ground(42, "#a9c99a") + treeOf(4, -2, 0.84, "#8fce7c") + child("me", -28, 18, 0.5, { mood: "worry" }), pool: () => pic("swimming-pool", 0, 0, 104) },
      reveal: () => stormSky() + puffy(270, 14, 1.1) + ground(124, "#a9c99a") + `<path d="M30 60 L104 14 L178 60 V130 H30Z" fill="#fff1d6" ${pen(3)}/><path d="M20 62 L104 10 L188 62" stroke="#e58a6a" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="72" y="62" width="64" height="50" rx="6" fill="#ffe9a8" ${pen(2.6)}/>` + move("ex-pop", at(104, 90, 0.86, headOf("mei", "smile")), 0.3) + treeOf(284, 92, 0.8, "#8fce7c") + move("ex-pop", boltOf(288, 38, 0.92), 0.9) + move("ex-show", bang(286, 70, 1.3), 1.1),
    },
    sunset: {
      guess: { orange: () => evening("#f9b36b", "#f58a5c", "#e8694a"), green: () => evening("#a9d99a", "#7cc06a", "#4f9a49"), brown: () => evening("#c9a27c", "#a87850", "#7f5736") },
      reveal: () => duskAt(96, "#fbc27a", "#f79a62", "#ea6b4c") + move("ex-slide", sunBall(187, 86, 26), 0.2, 0, -66) + seaAt(100) + move("ex-show", `<path d="M160 114 H214 M148 126 H226 M166 138 H208" stroke="#ffd98a" stroke-width="5" stroke-linecap="round"/>`, 1.2) + `<path d="M58 34 q8 -9 14 0 q7 -9 14 0 M288 48 q7 -8 12 0 q6 -8 12 0" ${pen(3)} fill="none"/>`,
    },
    dew: {
      stage: () => day(300) + sunBall(320, 172, 13) + bigLeaf(150, 226, 1.14) + drops([[104, 220], [142, 206], [180, 214], [150, 238], [204, 196]].map(([x, y]) => [x, y])) + ask(292, 238, 2.2),
      guess: { air: () => airOf(0, 0, 1.1) + vapour([[-20, -6], [-4, 8], [12, -10], [22, 8], [-8, -18], [4, 22]]), star: () => pic("stars", 0, -6, 88) + drops([[-10, 48], [16, 50]]), ant: () => pic("ant", 0, 14, 88) + drops([[14, -34]]) },
      reveal: () => sky([[40, 20], [320, 18], [220, 10], [130, 26]]) + bigLeaf(130, 96, 1.1) + move("ex-slide", vapour([[80, 60], [106, 48], [134, 54], [162, 40], [186, 56]]), 0.2, 0, -46) + move("ex-pop", drops([[88, 92], [122, 78], [158, 86], [128, 108], [182, 70]]), 1.1) + move("ex-pop", badge(294, 82, 46, "#fff", `<path d="M0 -28 q-22 32 0 46 q22 -14 0 -46z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="3"/><path d="M-6 0 q-2 8 3 12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`), 1.5),
    },
    fog: {
      stage: () => wash("#e3edf0") + peak(110, 206, 1.1, false) + peak(262, 214, 1, false) + fogOver(250) + ask(187, 178, 2.2),
      guess: { cloud: () => wash("#9fd3f3") + puffy(0, 2, 1.12), milk: () => pic("milk", 0, 0, 104), cotton: () => pic("cotton", 0, 0, 104) },
      reveal: () => wash("#cfe6f2") + peak(100, 84, 1.05, false) + puffy(56, 24, 0.7) + puffy(152, 18, 0.6) + move("ex-slide", puffy(46, 122, 0.8) + puffy(108, 128, 0.86) + puffy(168, 122, 0.76), 0.2, -40, 0) + `<path d="M176 24 L232 48 M190 118 L232 104" stroke="${GOLD}" stroke-width="3"/>` + move("ex-pop", badge(288, 76, 56, "#eaf6fd", drops([[-26, -20], [0, -28], [26, -16], [-32, 8], [-8, 2], [16, 10], [36, 14], [-18, 32], [8, 36]])), 0.8),
    },
    hail: {
      stage: () => stormSky() + ground(268, "#a9c99a") + pic("umbrella", 120, 196, 96) + child("bro", 118, 222, 0.86, { mood: "worry", r: [9, 4] }) + iceBalls([[46, 176, 6], [70, 220, 7], [186, 168, 7], [206, 214, 6], [230, 180, 6], [60, 270, 7], [190, 272, 6]]) + ask(300, 216, 2.4),
      guess: { cloud: () => stormCloud(0, 2, 0.94, iceBalls([[-14, 8, 6], [12, -12, 7], [10, 24, 6]])), moon: () => pic("moon", 0, 0, 100), fridge: () => pic("fridge", 0, 0, 104) },
      reveal: () => wash("#8e9aab") + ground(136, "#a9c99a") + stormCloud(118, 66, 1.02) + move("ex-pop", iceBalls([[90, 94, 4]]), 0.2) + move("ex-pop", iceBalls([[106, 66, 7]]), 0.7) + move("ex-pop", iceBalls([[128, 38, 11]]), 1.2) + move("ex-show", arrow(94, 86, 101, 76, 3.4) + arrow(112, 56, 119, 48, 3.4), 1.3) + arrow(184, 74, 210, 74) + stormCloud(286, 36, 0.66) + move("ex-slide", iceBalls([[256, 100, 9], [278, 122, 8], [300, 98, 10], [320, 124, 8]]), 1.5, 0, -50),
    },
    weathercock: {
      stage: () => wash("#dff1fb") + roofTop(252) + vane(150, 202, 1.16, 1) + ask(278, 200, 2.4),
      guess: { wind: () => windOf(2, 0, 1.02), time: () => pic("wall-clock", 0, 0, 106), food: () => pic("rice-bowl", 0, 0, 104) },
      reveal: () => wash("#dff1fb") + roofTop(116) + move("ex-gust", gusts([[34, 38, 62], [24, 66, 58], [40, 92, 46]]), 0) + move("ex-slide", vane(196, 68, 1.16, 1), 0.1, 16, 0) + move("ex-pop", tick(306, 60, 1.6), 1.2),
    },
    cloudfloat: {
      stage: () => wash("#9fd3f3") + puffy(168, 206, 1.9) + drops([[126, 206], [152, 190], [168, 218], [196, 196], [212, 218]]) + ask(306, 218, 2.4),
      guess: { tiny: () => pic("feather", 0, 16, 84) + vapour([[-24, -32], [-8, -42], [10, -34], [26, -42], [0, -22], [-34, -16], [30, -20]]), rope: () => wash("#9fd3f3") + twice("M0 -90 V-8", "#e8c08e", 9, 5) + puffy(0, 14, 0.94), wing: () => wash("#9fd3f3") + cloudWing(0, 4, 0.78) },
      reveal: () => wash("#9fd3f3") + move("ex-bob", puffy(96, 56, 1.2) + vapour([[70, 52], [84, 64], [96, 48], [110, 62], [122, 50], [98, 72]]), 0) + move("ex-show", arrow(74, 126, 74, 100, 5) + arrow(118, 126, 118, 100, 5), 0.5) + `<path d="M187 10 V142" stroke="#fff" stroke-width="5"/>` + cloudOf(280, 46, 1.1, true) + move("ex-slide", drops([[250, 100], [280, 112], [310, 100], [264, 130], [298, 134]]), 1, 0, -50),
    },
    seasky: {
      stage: () => wash("#cfeafb") + sunBall(90, 180, 20) + sunRays(90, 214) + seaAt(246) + ask(250, 200, 2.6),
      guess: { sky: () => wash("#cfeafb") + seaAt(38) + puffy(0, -36, 0.74) + arrow(-24, 28, -24, -4, 5) + arrow(0, 28, 0, -4, 5) + arrow(24, 28, 24, -4, 5), shell: () => pic("shell", 0, 20, 88) + drops([[-28, -44], [28, -44]]) + arrow(0, -56, 0, -24, 6), sun: () => sunBall(0, -14, 26) + drops([[-12, 30], [12, 34], [0, 46]]) },
      reveal: () => wash("#cfeafb") + sunBall(38, 22, 13) + `<path d="M190 150 L262 52 Q272 42 282 52 L400 170Z" fill="#8fbf86" ${pen(2.6)}/>` + `<path d="M-60 104 H214 V200 H-60Z" fill="#8fc9ee"/><path d="M-20 104 ${"q10 -7 20 0 t20 0 ".repeat(5)}" stroke="#5aa9dc" stroke-width="2.600" fill="none"/>` + move("ex-steam", vapour([[80, 88], [100, 76], [120, 90], [92, 60], [112, 54]]), 0.2) + move("ex-show", arrow(140, 92, 158, 46, 6), 0.4) + move("ex-slide", puffy(228, 26, 0.88), 0.7, -50, 0) + move("ex-slide", drops([[244, 70], [266, 80], [290, 72], [310, 86]]), 1.2, 0, -30) + move("ex-show", arrow(236, 122, 202, 134, 6), 1.6),
    },
    riverend: {
      stage: () => day(300, "#b9dea6") + peak(74, 196, 0.8) + `<path d="M84 230 C130 250 96 268 170 270 C240 272 220 238 270 232" stroke="#5aa9dc" stroke-width="27" fill="none" stroke-linecap="round"/><path d="M84 230 C130 250 96 268 170 270 C240 272 220 238 270 232" stroke="#8fc9ee" stroke-width="21" fill="none" stroke-linecap="round"/>` + question(262, 182, 84, 82),
      guess: { sea: () => pic("sea", 0, 0, 106), hilltop: () => pic("mountain", 0, 0, 106), moon: () => pic("moon", 0, 0, 100) },
      reveal: () => day(60, "#b9dea6") + peak(60, 34, 0.7) + peak(128, 40, 0.56, false) + `<path d="M230 170 C224 120 250 92 380 84 V200Z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="3"/>` + move("ex-long", `<path d="M70 66 C100 90 78 112 140 112 C190 112 180 94 248 112" stroke="#5aa9dc" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M70 66 C100 90 78 112 140 112 C190 112 180 94 252 112" stroke="#8fc9ee" stroke-width="14" fill="none" stroke-linecap="round"/>`, 0.2) + move("ex-show", arrow(128, 86, 178, 84, 6), 1) + move("ex-pop", pic("sailboat", 312, 92, 62), 1.2),
    },
    waterfall: {
      stage: () => wash("#dff1fb") + cliffs(182, 214, 1.1) + `<path d="M176 180 q14 0 16 8" stroke="#8fc9ee" stroke-width="8" fill="none" stroke-linecap="round"/>` + `<rect x="176" y="282" width="400" height="100" fill="#8fc9ee"/>` + question(206, 170, 106, 96),
      guess: { fall: () => pic("waterfall", 0, 0, 106), slide: () => pic("slide", 0, 0, 104), tree: () => pic("tree", 0, 0, 104) },
      reveal: () => wash("#dff1fb") + ground(140, "#8fc9ee") + cliffs(176, 62, 1.1, `<path d="M-6 -33 C8 -33 10 -26 10 -14 V72 H-8 V-26Z" fill="#8fc9ee"/>`) + move("ex-rise", `<rect x="168" y="28" width="44" height="116" rx="8" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="2.600"/><path d="M178 38 V138 M190 34 V138 M202 40 V138" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, 0.1) + move("ex-bob", [[164, 138, 13], [184, 142, 15], [206, 138, 13], [224, 142, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#a9d3ee" stroke-width="2"/>`).join(""), 0.6) + move("ex-show", loud(240, 76, 1, 1.7), 0.8) + child("an", 310, 76, 1, { mood: "happy", l: [-24, 2], r: [24, 2] }),
    },
    colder: {
      stage: () => day(276) + peak(196, 218, 1.16) + child("me", 74, 220, 0.84, { mood: "smile", r: [22, 10] }) + arrow(110, 246, 158, 178, 7) + ask(300, 186, 2.4),
      guess: { cold: () => wash("#e3edf6") + wraps(-26, -8, 1.06) + thermo(42, 0, 0.94, 0.12) + flakeOf(-64, -44, 0.8) + flakeOf(6, -48, 0.8), hot: () => wash("#fdeed2") + child("me", -26, -8, 1.06, { mood: "hurt" }) + drops([[-54, -14], [2, -14]]) + thermo(42, 0, 0.94, 0.92) + sunBall(-62, -48, 9) },
      reveal: () => day(140) + peak(180, 78, 1.24) + move("ex-pop", thermo(94, 98, 0.66, 0.8), 0.2) + child("me", 48, 92, 0.72, { mood: "happy" }) + move("ex-show", arrow(118, 78, 146, 40, 6), 0.7) + move("ex-pop", thermo(236, 42, 0.66, 0.14), 1) + move("ex-pop", wraps(292, 46, 0.86), 1.2) + flakeOf(330, 24, 0.8) + flakeOf(264, 16, 0.6),
    },
    sandborn: {
      stage: () => day(228, SAND) + `<rect x="-400" y="212" width="1200" height="20" fill="#8fc9ee"/>` + sandDots([[40, 246], [70, 268], [110, 252], [90, 284], [130, 278]]) + lensOf(180, 236, 1, sandDots([[-20, -10], [-6, 6], [10, -14], [22, 4], [-16, 18], [6, 22], [0, -26], [20, 20]])) + ask(296, 252, 2.4) + sunBall(322, 172, 12),
      guess: { rock: () => midRock(-12, -26, 0.9) + arrow(0, -4, 0, 8, 4) + rockBits([[-24, 26, 8], [-4, 22, 7], [16, 27, 8]]) + sandDots([[-22, 44], [-10, 48], [2, 42], [14, 49], [24, 43], [-2, 54]]), sky: () => wash("#dff1fb") + puffy(0, -26, 0.9) + sandDots([[-26, 10], [-10, 22], [4, 8], [18, 24], [30, 10], [-20, 40], [0, 44], [22, 44]]), sugar: () => sugars(0, 0, 1.7) },
      reveal: () => day(106, "#8fc9ee") + move("ex-pop", sharpRock(56, 66, 1.1), 0.1) + arrow(98, 66, 116, 66, 5) + move("ex-pop", rockBits([[140, 56, 13], [162, 72, 12], [144, 84, 10]]), 0.6) + arrow(184, 66, 202, 66, 5) + move("ex-pop", rockBits([[222, 54, 6], [238, 66, 6], [224, 78, 6], [244, 50, 5], [246, 82, 5]]), 1.1) + arrow(260, 66, 278, 66, 5) + move("ex-pop", sandHeap(320, 68, 1.25), 1.6) + move("ex-wave", wavesOf(180, 114, 330).replace(/#5aa9dc/g, "#fff"), 0),
    },
    oasis: {
      stage: () => wash("#fdeccb") + sunBall(318, 176, 15) + duneOf(90, 236, 0.9) + duneOf(280, 262, 0.7, "#eccb84") + `<rect x="-400" y="270" width="1200" height="200" fill="${SAND}"/>` + pic("camel", 178, 226, 92) + ask(252, 196, 2.2),
      guess: { water: () => wash("#fdeccb") + ground(10, SAND) + pondIn(0, 28, 0.92), dune: () => wash("#fdeccb") + ground(46, SAND) + duneOf(0, 10, 0.44) + arrow(0, -50, 0, -22, 6), bone: () => wash("#fdeccb") + ground(20, SAND) + midRock(-14, 20, 0.8) + rockBits([[22, 32, 13], [4, 44, 9]]) },
      reveal: () => wash("#fdeccb") + duneOf(40, 70, 0.7) + ground(92, SAND) + sunBall(330, 24, 13) + pondIn(190, 112, 1.5) + move("ex-rise", pic("palm-tree", 108, 62, 116), 0.4) + move("ex-rise", pic("palm-tree", 272, 58, 124), 0.7) + move("ex-rise", `<path d="M140 104 l-5 -16 M146 104 V84 M152 104 l5 -16 M232 104 l-5 -16 M238 104 V84 M244 104 l5 -16" stroke="#5fa858" stroke-width="4.600" stroke-linecap="round"/>`, 0.9) + move("ex-show", arrow(166, 144, 166, 128, 5) + arrow(190, 146, 190, 130, 5) + arrow(214, 144, 214, 128, 5), 0.2),
    },
    dune: {
      stage: () => wash("#fdeccb") + sunBall(60, 176, 15) + duneOf(180, 236, 1.24) + `<rect x="-400" y="284" width="1200" height="200" fill="${SAND}"/>` + ask(310, 196, 2.6),
      guess: { wind: () => windOf(0, 0, 1.02), camel: () => pic("camel", 0, 0, 106), digger: () => pic("excavator", 0, 0, 106) },
      reveal: () => wash("#fdeccb") + ground(118, SAND) + move("ex-gust", windOf(74, 46, 1.1), 0) + move("ex-slide", sandDots([[134, 40], [150, 56], [164, 34], [176, 62], [186, 46], [146, 76], [170, 84]]), 0.2, -60, -8) + move("ex-bigger", duneOf(262, 84, 0.96), 0.3) + move("ex-show", arrow(296, 24, 340, 24, 6), 1.5),
    },
    stalactite: {
      stage: () => wash("#5d5048") + caveTop(166, [[60, 14, 40], [104, 20, 72], [150, 12, 34], [196, 22, 84], [240, 14, 46], [330, 18, 58]]) + `<rect x="-400" y="278" width="1200" height="200" fill="#8a7564"/>` + child("me", 292, 242, 0.68, { mood: "happy", l: [-14, 2] }) + ask(148, 246, 2.2),
      guess: { drip: () => wash("#5d5048") + caveTop(-40, [[-26, 11, 34], [0, 15, 56], [28, 10, 28]]) + drops([[0, 34], [0, 54]]), bat: () => pic("bat", 0, 0, 106), glue: () => pic("glue", 0, 0, 104) },
      reveal: () => wash("#5d5048") + caveTop(18, []) + move("ex-show", at(0, 18, 1, spikes([[70, 9, 18]])) + drops([[70, 56]]), 0.1) + arrow(104, 62, 128, 62) + move("ex-show", at(0, 18, 1, spikes([[172, 14, 48]])) + drops([[172, 86]]), 0.8) + arrow(212, 62, 236, 62) + move("ex-show", at(0, 18, 1, spikes([[294, 21, 88]])) + drops([[294, 126]]), 1.5),
    },
    hotspring: {
      stage: () => day(300) + pic("hot-spring", 146, 212, 148) + ask(292, 210, 2.6),
      guess: { under: () => hotDeep(-36) + magmaAt(0, 40, 0.62), sun: () => pic("sun", 0, 0, 104), stove: () => pic("gas-stove", 0, 0, 106) },
      reveal: () => wash("#dff1fb") + hotDeep(48) + `<path d="M140 46 C146 72 228 72 234 46Z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="3"/>` + move("ex-steam", steam(187, 38), 0) + magmaAt(187, 134, 1.6) + move("ex-show", `<path d="M80 62 C84 92 110 104 134 106" stroke="#5b9fe0" stroke-width="9" fill="none" stroke-linecap="round"/>` + arrow(126, 105, 146, 106, 7), 0.4) + move("ex-rise", `<path d="M187 108 V72" stroke="#ee6055" stroke-width="10" stroke-linecap="round"/><path d="M174 84 L187 68 L200 84" stroke="#ee6055" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 1),
    },
    shellmount: {
      stage: () => day(284) + peak(112, 214, 1.26) + `<path d="M124 200 L212 168 M124 214 L212 260" stroke="${GOLD}" stroke-width="3"/>` + badge(262, 214, 60, "#f6efe4", rockSlab(0, 2, 0.94, shellIn(-14, -6, 1) + shellIn(20, 12, 0.8, 30))),
      guess: { sea: () => wash("#dff1fb") + waterLine(-36) + `<path d="M-60 40 Q-20 28 10 40 T80 38 V90 H-60Z" fill="${SAND}" ${pen(2.4)}/>` + shellIn(-20, 44, 0.8) + shellIn(18, 48, 0.8) + pic("fish", 0, -4, 46), crab: () => pic("crab", 0, 0, 106), rain: () => wash("#dff1fb") + puffy(0, -30, 0.9) + shellIn(-26, 14, 0.7, 20) + shellIn(4, 26, 0.7, -20) + shellIn(28, 8, 0.7, 40) + shellIn(-10, 50, 0.6) },
      reveal: () => wash("#dff1fb") + `<rect x="-400" y="34" width="566" height="300" fill="#8fc9ee"/><path d="M-20 34 ${"q10 -8 20 0 t20 0 ".repeat(5)}" stroke="#5aa9dc" stroke-width="3" fill="none"/><path d="M-20 116 Q60 100 166 116 V200 H-20Z" fill="#c9b08c" ${pen(2.6)}/>` + shellIn(52, 116, 0.8) + shellIn(92, 112, 0.8) + shellIn(130, 118, 0.7) + pic("fish", 92, 68, 50) + `<rect x="166" y="-20" width="600" height="300" fill="#dff1fb"/>` + arrow(176, 74, 204, 74) + move("ex-rise", peak(284, 82, 1.12) + shellIn(262, 74, 0.7) + shellIn(300, 66, 0.7) + shellIn(286, 104, 0.7), 0.4) + move("ex-show", arrow(226, 144, 226, 112, 6) + arrow(342, 144, 342, 112, 6), 1.4),
    },
    iceberg: {
      stage: () => wash("#cfe6f5") + waterLine(208) + berg(170, 208, 1.1, false) + question(118, 220, 104, 64) + pic("penguin", 306, 184, 60),
      guess: { below: () => wash("#cfe6f5") + waterLine(-6) + arrow(0, 12, 0, 50, 11), above: () => wash("#cfe6f5") + waterLine(12) + arrow(0, -2, 0, -46, 11) },
      reveal: () => wash("#cfe6f5") + waterLine(38) + move("ex-show", berg(180, 38, 0.98, true), 0.3) + `<path d="M-400 38 H800" stroke="#5aa9dc" stroke-width="2" opacity=".5"/>` + pic("fish", 64, 104, 48) + move("ex-show", arrow(276, 46, 276, 134, 8), 1) + move("ex-show", arrow(276, 32, 276, 6, 6), 0.6),
    },
    steepslide: {
      guess: { steep: () => wash("#dff1fb") + ground(96) + slideOf(-28, 98, 178, 40, RED), gentle: () => wash("#dff1fb") + ground(96) + slideOf(-32, 98, 84, 50, "#8fc3ea"), flat: () => wash("#dff1fb") + ground(96) + slideOf(-34, 98, 34, 56, "#9fd48d") },
      reveal: () => day(136) + slideOf(80, 138, 118, 72, RED) + move("ex-slide", at(142, 90, 0.62, child("bro", 0, 0, 1, { sit: true, mood: "happy", l: [-22, -8], r: [22, -8] })), 0.2, -48, -78) + move("ex-show", dash(98, 58, -1, 1), 0.6) + slideOf(236, 138, 58, 96, "#8fc3ea") + move("ex-slide", at(272, 78, 0.62, child("mei", 0, 0, 1, { sit: true, mood: "happy" })), 0.2, -28, -14),
    },
    hotslide: {
      stage: () => day(280) + sunBall(312, 178, 20) + sunRays(262, 176) + slideOf(110, 282, 112, 120, STEEL) + ask(312, 250, 2.2),
      guess: { hot: () => slideOf(-26, 48, 84, 50, "#f0563f") + heatOf(16, -38, 1), ice: () => slideOf(-26, 48, 84, 50, "#d9f0fd") + pic("ice-cubes", 24, -24, 56) + flakeOf(-38, -48, 0.7), soft: () => saggySlide(0, 6, 1) },
      reveal: () => day(142) + sunBall(48, 28, 15) + slideOf(110, 144, 104, 104, "#f0563f") + move("ex-steam", heatOf(190, 38, 1.1) + heatOf(236, 74, 0.9), 0) + move("ex-slide", pic("dad", 316, 84, 96) + twice("M280 116 L232 126", SKIN, 13, 8), 0.4, 60, 0),
    },
    swingaway: {
      stage: () => day(272) + swingFrame(218, 214, 1.02) + swinger(218, 148, 0.98, -34, true, "bro") + child("mei", 72, 214, 0.94, { mood: "smile", r: [22, 16] }) + ask(112, 172, 1.8),
      guess: { around: () => wash("#d6ecc6") + swingFrame(14, -14, 0.52) + swinger(14, -48, 0.5, 0, false, "bro") + `<path d="M-42 -48 C-52 40 -10 54 34 48" stroke="${GOLD}" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="1 11"/>` + arrow(26, 49, 40, 47, 5) + child("mei", -38, 14, 0.5, { mood: "smile" }), front: () => wash("#d6ecc6") + swingFrame(-4, 4, 0.76) + swinger(-10, -46, 0.72, -36, true, "bro") + child("mei", 40, 12, 0.66, { mood: "worry" }), under: () => wash("#d6ecc6") + swingFrame(0, 0, 0.82) + swinger(0, -54, 0.62, 0, false, "bro") + lyingKid(-4, 34, 0.6) },
      reveal: () => day(140, "#c9e6b5") + `<path d="M86 104 A104 104 0 0 0 280 104 L183 14Z" fill="#f7a08f" opacity=".5"/><path d="M86 104 A104 104 0 0 0 280 104" stroke="#e8694a" stroke-width="4" stroke-dasharray="8 7" fill="none"/>` + swingFrame(183, 82, 0.94) + move("ex-sway", swinger(183, 20, 0.9, -30, true, "bro"), 0) + move("ex-slide", child("mei", 326, 72, 0.9, { mood: "happy", run: true }), 0.3, -40, 66) + move("ex-show", tick(326, 28, 1.2), 1.2),
    },
    swinghigh: {
      stage: () => day(276) + swingFrame(170, 216, 1.1) + swinger(170, 146, 1, 0, false, "me") + `<path d="M196 262 Q246 252 268 212" stroke="${GOLD}" stroke-width="6" fill="none" stroke-linecap="round"/>` + arrow(262, 224, 269, 208, 6) + ask(314, 206, 2.2),
      guess: { out: () => wash("#dff1fb") + swinger(-26, -62, 1.24, -24, true, "me"), in: () => wash("#dff1fb") + swinger(-26, -62, 1.24, -24, false, "me") },
      reveal: () => day(142) + `<path d="M128 6 H250" ${pen(10)}/><path d="M128 6 H250" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>` + move("ex-show", `<g opacity=".32">${swinger(187, 8, 1.05, 34, false, "me")}</g>`, 0.2) + move("ex-slide", swinger(187, 8, 1.05, -44, true, "me"), 0.4, -30, 30) + move("ex-show", arrow(296, 116, 326, 62, 7), 1.2),
    },
    trampoline: {
      stage: () => day(276) + jumpMat(166, 246, 1.2, 1) + child("bro", 166, 176, 0.8, { mood: "happy", l: [-26, 2], r: [26, 2] }) + arrow(226, 226, 226, 178, 6) + ask(302, 206, 2.4),
      guess: { spring: () => coil(0, 0, 1.1, 13), wind: () => windOf(0, 0, 1), hand: () => pic("hand", 0, 0, 100) },
      reveal: () => day(142) + jumpMat(104, 106, 1.02, 16) + move("ex-bob", child("bro", 104, 66, 0.82, { mood: "happy" }), 0) + badge(42, 38, 29, "#fff", coil(0, 0, 0.5, 13, 0)) + arrow(188, 78, 214, 78) + jumpMat(278, 118, 0.94, 0) + move("ex-slide", child("bro", 278, 34, 0.78, { mood: "happy", l: [-26, 0], r: [26, 0] }), 0.6, 0, 60) + move("ex-show", arrow(330, 96, 330, 44, 6), 1.1),
    },
    sandcastle: {
      stage: () => day(244, SAND) + `<rect x="-400" y="222" width="1200" height="24" fill="#8fc9ee"/>` + goodCastle(122, 226, 1.3) + child("mei", 232, 216, 0.96, { mood: "happy", l: [-24, 28] }) + ask(310, 196, 2.2),
      guess: { damp: () => pailOf(0, 14, 1.06) + drops([[0, -44]]), dry: () => pailOf(0, 14, 1.06) + sunBall(0, -46, 11), flood: () => pailOf(0, 14, 1.06) + drops([[-34, -32], [-18, -46], [0, -40], [18, -46], [34, -32], [-26, -12], [27, -12], [-38, 4], [38, 4]]) },
      reveal: () => day(88, SAND) + move("ex-rise", goodCastle(78, 82, 1.16), 0.2) + move("ex-show", tick(126, 28, 1.1), 0.9) + move("ex-show", looseSand(196, 88, 0.86) + sunBall(196, 34, 10), 0.6) + move("ex-show", mushySand(308, 88, 0.84) + drops([[292, 40], [308, 30], [324, 40]]), 1),
    },
    spinedge: {
      stage: () => day(290) + spinSide(168, 212, 1.24) + turnRound(168, 280, 60) + ask(308, 206, 2.4),
      guess: { edge: () => spinTop(0, 0, 1.06, at(34, -28, 0.8, headOf("an", "happy"))), middle: () => spinTop(0, 0, 1.06, at(0, 0, 0.8, headOf("an", "happy"))) },
      reveal: () => day(-20, "#d6ecc6") + spinTop(110, 76, 1.24, `<path d="M-6 -39 A39 39 0 1 1 -39 -4" stroke="#e8694a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-50 -10 L-39 -6 L-32 -16" stroke="#e8694a" stroke-width="6" fill="none" stroke-linecap="round"/><circle r="14" fill="none" stroke="#5b9fe0" stroke-width="5"/>`) + move("ex-show", at(146, 40, 0.72, headOf("bro", "happy")), 0.2) + move("ex-show", at(110, 76, 0.5, headOf("mei", "smile")), 0.2) + move("ex-pop", at(214, 44, 0.8, headOf("bro", "happy")), 0.6) + move("ex-long", `<path d="M238 44 H340" stroke="#e8694a" stroke-width="13" stroke-linecap="round"/>`, 0.8) + move("ex-pop", at(214, 106, 0.8, headOf("mei", "smile")), 0.6) + move("ex-long", `<path d="M238 106 H262" stroke="#5b9fe0" stroke-width="13" stroke-linecap="round"/>`, 0.8),
    },
    coaster: {
      stage: () => day(300) + `<path d="M150 216 V300 M200 216 V300 M100 262 V300 M250 262 V300" stroke="#c9b08c" stroke-width="6"/>` + railPath("M10 296 C70 290 100 206 176 206 C250 206 270 290 372 286") + cart3(176, 178, 1.05, 0) + ask(306, 192, 2.6),
      guess: { roll: () => railPath("M-60 -34 C-20 -34 0 40 60 44") + cart3(4, -4, 0.62, 44) + arrow(28, -38, 46, -8, 6), jet: () => railPath("M-60 34 H60") + cart3(10, 14, 0.74, 0, flame(-50, 6, 1.1).replace("scale(1.1)", "scale(1.1) rotate(-90)")), horse: () => railPath("M-60 44 H60") + cart3(-24, 28, 0.52, 0) + twice("M-6 28 L14 14", "#e8c08e", 5, 2.6) + pic("horse", 28, 14, 58) },
      reveal: () => day(146) + `<path d="M96 40 V160 M140 60 V160 M52 90 V160 M190 110 V160" stroke="#c9b08c" stroke-width="6"/>` + railPath("M-10 130 L78 34 C90 22 108 22 118 36 C150 86 170 128 230 128 H380") + move("ex-slide", cart3(196, 104, 0.86, 24), 0.4, -92, -84) + move("ex-show", arrow(182, 34, 226, 82, 8), 0.9) + pic("earth", 306, 60, 66),
    },
    ferris: {
      stage: () => day(300) + pic("ferris-wheel", 140, 214, 152) + halo(140, 158, 16) + ask(286, 206, 2.6),
      guess: { upright: () => wash("#dff1fb") + `<path d="M-90 -42 Q0 -72 90 -42" ${pen(9)} fill="none"/>` + cabinOf(0, 8, 1.34, "#f7a1c4", 0, riderIn), flipped: () => wash("#dff1fb") + `<path d="M-90 42 Q0 72 90 42" ${pen(9)} fill="none"/>` + cabinOf(0, -8, 1.34, "#f7a1c4", 180, at(0, 0, 0.58, headOf("an", "worry"))) },
      reveal: () => day(150) + `<path d="M130 76 L96 156 M130 76 L164 156" ${pen(8)}/><circle cx="130" cy="72" r="50" fill="none" stroke="${LINE}" stroke-width="9"/><circle cx="130" cy="72" r="50" fill="none" stroke="#f48f9b" stroke-width="5"/>${[0, 60, 120].map((a) => `<path d="M80 72 H180" stroke="#c9ced6" stroke-width="3.400" transform="rotate(${a} 130 72)"/>`).join("")}<circle cx="130" cy="72" r="8" fill="${GOLD}" ${pen(2.4)}/>` + move("ex-show", [0, 60, 120, 180, 240, 300].map((a, i) => { const r = (a - 90) * Math.PI / 180; return cabinOf(130 + 50 * Math.cos(r), 72 + 50 * Math.sin(r) + 13, 0.44, ["#f7a1c4", "#8fc3ea", "#9fd48d", YELLOW, "#c3a9ec", CLAY][i], 0); }).join(""), 0.2) + arrow(202, 74, 226, 74) + move("ex-pop", `<path d="M236 16 Q288 -4 340 16" ${pen(8)} fill="none"/>` + cabinOf(288, 56, 1.46, "#f7a1c4", 0, riderIn), 0.8),
    },
  };
  return ART;
});
