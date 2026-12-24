(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Pictures of 小小探險家 (js/explore.js has the questions): for each question the scene that is
  // asked about, a picture for every guess, and the reveal, which plays once as a small
  // animation (css .ex-a …). The things that no picture of 認識注音 shows are drawn here in the
  // same look: soft fills, a warm brown line.
  //
  // Everything is SVG with numbers in the units of the question's mockup: the scene is 343 x 152
  // (from 16,138), the reveal 343 x 150 (from 16,0), a guess is drawn around 0,0.
  const LINE = "#7b5a45";
  const GOLD = "#f0b429";
  const CLAY = "#f3a27c";
  const RED = "#ee6055";
  const YELLOW = "#f9d04b";
  const BLUE = "#5b9fe0";

  const round = (n) => Math.round(n * 100) / 100;
  const pen = (width) => `stroke="${LINE}" stroke-width="${width || 2.4}" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (x, y, scale, inner, turn) => `<g transform="translate(${round(x)},${round(y)}) scale(${scale})${turn ? ` rotate(${turn})` : ""}">${inner}</g>`;
  // A picture of the app, centred on x,y.
  const pic = (name, x, y, w, opacity) => `<image href="img/${name.includes("/") ? name : `zhuyin/${name}`}.webp" x="${round(x - w / 2)}" y="${round(y - w / 2)}" width="${w}" height="${w}"${opacity ? ` opacity="${opacity}"` : ""}/>`;
  // Something that moves in the reveal: how (css .ex-a.<how>), when it starts, and where it comes
  // from (dx, dy in drawing units).
  const move = (how, inner, delay, dx, dy) => `<g class="ex-a ${how}" style="animation-delay:${delay || 0}s${dx || dy ? `;--dx:${dx || 0}px;--dy:${dy || 0}px` : ""}">${inner}</g>`;

  // ---------- small parts ----------
  const face = (x, y, s) => at(x, y, s || 1, '<circle cx="-7" cy="0" r="2.2" fill="#4a3a32"/><circle cx="7" cy="0" r="2.2" fill="#4a3a32"/><path d="M-3.5 4 q3.5 4 7 0" stroke="#4a3a32" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="-13" cy="5" rx="3.2" ry="2" fill="#f7a8a8"/><ellipse cx="13" cy="5" rx="3.2" ry="2" fill="#f7a8a8"/>');
  function arrow(x1, y1, x2, y2, width) {
    const w = width || 5;
    const a = Math.atan2(y2 - y1, x2 - x1);
    const tip = (side) => `${round(x2 - w * 2 * Math.cos(a + side * 0.7))} ${round(y2 - w * 2 * Math.sin(a + side * 0.7))}`;
    return `<path d="M${x1} ${y1} L${x2} ${y2} M${tip(1)} L${x2} ${y2} L${tip(-1)}" stroke="${GOLD}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const plus = (x, y) => `<path d="M${x - 7} ${y} h14 M${x} ${y - 7} v14" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`;
  const no = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#d94a3d" stroke-width="4"/><path d="M${x - r * 0.6} ${y - r * 0.6} L${x + r * 0.6} ${y + r * 0.6}" stroke="#d94a3d" stroke-width="4"/>`;
  const same = (x, y, s) => `<path d="M${x - 14 * s} ${y - 6 * s} H${x + 14 * s} M${x - 14 * s} ${y + 6 * s} H${x + 14 * s}" stroke="${GOLD}" stroke-width="${6 * s}" stroke-linecap="round"/>`;
  const question = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fff6e6" stroke="${GOLD}" stroke-width="3" stroke-dasharray="7 6"/><path d="M${x + w / 2 - 10} ${y + h / 2 - 7} q0 -13 11 -13 q11 0 11 10 q0 8 -11 12 v5" fill="none" stroke="#d9921a" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x + w / 2 + 1}" cy="${y + h / 2 + 18}" r="4" fill="#d9921a"/>`;
  // Grass or soil from y down. It goes far past the drawing on both sides and below, so it fills a
  // card of any shape (the card cuts it off).
  const ground = (y, fill) => `<rect x="-400" y="${y}" width="1200" height="500" fill="${fill || "#d6ecc6"}"/>`;
  const drops = (list) => list.map(([x, y]) => `<path d="M${x} ${y - 7} q-6 9 0 12 q6 -3 0 -12z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="1.6"/>`).join("");
  const steam = (x, y) => [-18, 0, 18].map((d) => `<path d="M${x + d} ${y} q-6 -8 0 -15 t0 -15" stroke="#6bb3e0" stroke-width="3.4" fill="none" stroke-linecap="round"/>`).join("");

  // ---------- 浮沉 ----------
  function tank(x, y, w, h, level, inner) {
    const top = y + h * level;
    const n = Math.max(2, Math.floor(w / 28));
    const half = (w / n - 6 / n) / 4;
    const wave = `M${x + 3} ${round(top)}${` q${round(half)} ${round(-Math.min(6, h * 0.05))} ${round(half * 2)} 0 t${round(half * 2)} 0`.repeat(n)}`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#fbfdff"/>${inner || ""}`
      + `<path d="${wave} V${y + h - 12} a10 10 0 0 1 -10 10 H${x + 13} a10 10 0 0 1 -10 -10Z" fill="#8fc9ee" opacity=".55"/><path d="${wave}" stroke="#5aa9dc" stroke-width="2.4" fill="none"/>`
      + `<path d="M${x} ${y} V${y + h - 14} a14 14 0 0 0 14 14 H${x + w - 14} a14 14 0 0 0 14 -14 V${y}" fill="none" stroke="${LINE}" stroke-width="3" stroke-linecap="round"/>`;
  }
  function melon(x, y, s) {
    const stripes = [-28, -12, 12, 28].map((a) => {
      const high = 34 * Math.sqrt(1 - (a / 44) ** 2);
      return `<path d="M${a} ${round(2 - high)} q${a * 0.45} 14 0 24 q${a * 0.5} 16 0 ${round(high * 2 - 28)}" stroke="#4d9450" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    }).join("");
    return at(x, y, s, `<ellipse rx="44" ry="34" fill="#7cc06a" ${pen(2.6)}/>${stripes}<path d="M2 -34 q2 -8 9 -9" fill="none" ${pen(3)}/><rect x="-19" y="-7" width="38" height="18" rx="9" fill="#a5d893"/>${face(0, 0)}`);
  }
  const stone = (x, y, s) => at(x, y, s, `<path d="M-24 14 C-28 -2 -14 -16 0 -16 C16 -17 27 -4 24 14 Q0 20 -24 14Z" fill="#b9bec8" ${pen(2.6)}/>${face(0, 0, 0.9)}`);
  const inWater = (melonSinks, stoneSinks) => tank(-45, -50, 90, 100, 0.42, melon(-17, melonSinks ? 27 : -12, 0.5) + stone(26, stoneSinks ? 33 : -9, 0.6));
  function orange(x, y, r, peeled) {
    if (!peeled) return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f6964b" ${pen(2.6)}/><path d="M${x} ${y - r} q3 -8 11 -8 q-1 8 -11 8z" fill="#9fd48d" ${pen(2)}/>${face(x, y, r / 24)}`;
    return `<circle cx="${x}" cy="${y}" r="${r * 0.88}" fill="#ffc27a" ${pen(2.6)}/>${[-1.1, -0.4, 0.4, 1.1].map((k) => `<path d="M${x} ${round(y - r * 0.86)} Q${round(x + k * r * 0.9)} ${y} ${x} ${round(y + r * 0.86)}" stroke="#e8964a" stroke-width="2" fill="none"/>`).join("")}${face(x, y, r / 24)}`;
  }
  const peeledIn = (sinks) => tank(-56, -52, 112, 104, 0.4, orange(0, sinks ? 31 : -12, 20, true));
  const clayBowl = (x, y, s) => at(x, y, s, `<path d="M-38 -16 H38 C36 22 18 26 0 26 C-18 26 -36 22 -38 -16Z" fill="${CLAY}" ${pen(2.6)}/><ellipse cy="-16" rx="38" ry="9" fill="#d98560" ${pen(2.6)}/>`);

  // ---------- 磁鐵 ----------
  const CLIP = "M-20 -9 H16 a9 9 0 0 1 0 18 H-18 a6 6 0 0 1 0 -12 H14";
  const clip = (x, y, s, turn) => at(x, y, s, `<path d="${CLIP}" fill="none" stroke="${LINE}" stroke-width="6.5" stroke-linecap="round"/><path d="${CLIP}" fill="none" stroke="#b9c3d0" stroke-width="3.4" stroke-linecap="round"/>`, turn);
  const coin = (x, y, s) => at(x, y, s, `<circle r="25" fill="#cfd6de" ${pen(2.6)}/><circle r="19" fill="none" stroke="#aab4bf" stroke-width="2.5"/><path d="M-10 -5 l5 -4 V9" fill="none" stroke="#6d7884" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6" cy="0" rx="5.5" ry="8.5" fill="none" stroke="#6d7884" stroke-width="4"/>`);
  const foil = (x, y, s) => at(x, y, s, `<path d="M-28 -14 L-12 -22 L4 -17 L22 -23 L29 -4 L24 16 L8 22 L-9 18 L-25 21 L-31 3Z" fill="#dfe5ec" ${pen(2.6)}/><path d="M-12 -22 L-5 -2 L-31 3 M-5 -2 L8 22 M-5 -2 L22 -23 M-5 -2 L24 16" stroke="#aab4bf" stroke-width="2.2" fill="none"/>`);
  const magnet = (x, y, s, turn) => at(x, y, s, `<path d="M-26 26 V-4 a26 26 0 0 1 52 0 V26 H11 V-4 a11 11 0 0 0 -22 0 V26Z" fill="${RED}" ${pen(2.8)}/><path d="M-26 14 H-11 V26 H-26Z M11 14 H26 V26 H11Z" fill="#dfe5ec" ${pen(2.8)}/>`, turn);
  function bar(x, y, w, h, flip) {
    const [left, right] = flip ? [RED, "#8fc3ea"] : ["#8fc3ea", RED];
    return `<rect x="${x}" y="${y - h / 2}" width="${w / 2}" height="${h}" rx="4" fill="${left}" ${pen()}/><rect x="${x + w / 2}" y="${y - h / 2}" width="${w / 2}" height="${h}" rx="4" fill="${right}" ${pen()}/>`;
  }
  const glass = (x, y, s, inner) => at(x, y, s, `<path d="M-34 -14 H34 L29 46 a6 6 0 0 1 -6 5 H-23 a6 6 0 0 1 -6 -5Z" fill="#8fc9ee" opacity=".5"/>${inner || ""}<path d="M-40 -50 L-30 46 a8 8 0 0 0 8 7 H22 a8 8 0 0 0 8 -7 L40 -50" fill="none" ${pen(3)}/><path d="M-35 -14 H35" stroke="#5aa9dc" stroke-width="2.4"/>`);

  // ---------- 影子 ----------
  const shade = (x, y, long) => `<ellipse cx="${round(x + long / 2)}" cy="${round(y)}" rx="${round(Math.abs(long) / 2 + 6)}" ry="7" fill="#7d9b6b" opacity=".65"/>`;
  const treeShade = (x, y, long) => `<ellipse cx="${x + long / 2}" cy="${y + 3}" rx="${Math.abs(long) / 2 + 9}" ry="6.5" fill="#7d9b6b" opacity=".65"/>`
    + (Math.abs(long) > 20 ? `<ellipse cx="${round(x + long * 0.86)}" cy="${y + 3}" rx="${round(Math.abs(long) * 0.26)}" ry="11" fill="#7d9b6b" opacity=".65"/>` : `<ellipse cx="${x}" cy="${y + 4}" rx="21" ry="8" fill="#7d9b6b" opacity=".65"/>`);
  const shadeTree = (x, y) => `<rect x="${x - 5}" y="${y - 34}" width="10" height="36" rx="4" fill="#c98d5b" ${pen(2.2)}/><path d="M${x - 20} ${y - 34} a15 15 0 0 1 -1 -27 a21 21 0 0 1 42 0 a15 15 0 0 1 -1 27z" fill="#9fd48d" ${pen(2.2)}/>${face(x, y - 50, 0.8)}`;
  // The same tree in the morning, at noon or in the afternoon, on a wide low card.
  const dayTree = (x, long) => ground(15) + at(x, 25, 0.8, treeShade(0, 0, long) + shadeTree(0, 0));
  const boyAt = (side) => ground(24) + shade(0, 44, side * 57) + pic("boy", 0, 3, 96);
  const wallBear = (w) => `<rect x="-47" y="-57" width="94" height="114" rx="10" fill="#fdeed2"/>${pic("explore/bear-shadow", 0, 48 - w * 0.47, w, 0.45)}`;
  const WALL = "#fdeed2";

  // ---------- 泡泡, 風 ----------
  function bubble(kind, x, y, r) {
    const shape = {
      round: `<circle cx="${x}" cy="${y}" r="${r}"`,
      three: `<path d="M${x} ${y - r} L${round(x + r * 1.05)} ${round(y + r * 0.8)} H${round(x - r * 1.05)}Z" stroke-linejoin="round"`,
      four: `<rect x="${round(x - r * 0.85)}" y="${round(y - r * 0.85)}" width="${round(r * 1.7)}" height="${round(r * 1.7)}" rx="6"`,
    }[kind];
    return `${shape} fill="#d9f0fd" stroke="#6bb3e0" stroke-width="3"/><path d="M${round(x - r * 0.38)} ${round(y + (kind === "three" ? 0.2 : -0.1) * r)} q${round(r * 0.05)} ${round(-r * 0.3)} ${round(r * 0.3)} ${round(-r * 0.35)}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${round(x + r * 0.3)}" cy="${round(y + r * 0.35)}" r="${round(r * 0.1)}" fill="#f7c4e0"/>`;
  }
  // The three-cornered wand; x is its middle, top and foot its height.
  const wand = (x, top, foot, end) => `<path d="M${x} ${foot} V${end}" stroke="#e8745a" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="M${x} ${top} L${x + 46} ${foot} H${x - 46}Z" fill="#d9f0fd" stroke="${LINE}" stroke-width="13" stroke-linejoin="round"/><path d="M${x} ${top} L${x + 46} ${foot} H${x - 46}Z" fill="none" stroke="#f48f9b" stroke-width="8" stroke-linejoin="round"/>`;
  function flag(x, y, flying) {
    const pole = `<path d="M${x - 22} ${y} V${y - 104}" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/><path d="M${x - 22} ${y} V${y - 104}" stroke="#d9b48c" stroke-width="4" stroke-linecap="round"/><circle cx="${x - 22}" cy="${y - 107}" r="5" fill="#f6c453" ${pen(2)}/>`;
    return pole + (flying
      ? `<path d="M${x - 18} ${y - 100} q14 -9 28 0 t28 0 V${y - 62} q-14 9 -28 0 t-28 0Z" fill="#f48f9b" ${pen()}/>`
      : `<path d="M${x - 18} ${y - 100} C${x - 2} ${y - 96} ${x - 4} ${y - 80} ${x - 2} ${y - 62} C${x} ${y - 46} ${x - 8} ${y - 34} ${x - 10} ${y - 38} C${x - 14} ${y - 48} ${x - 12} ${y - 54} ${x - 18} ${y - 56}Z" fill="#f48f9b" ${pen()}/>`);
  }
  const storm = (x, y, s) => at(x, y, s, `<path d="M-24 52 C-22 20 -14 -2 10 -22" stroke="${LINE}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M-24 52 C-22 20 -14 -2 10 -22" stroke="#c98d5b" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-6 -20 C-14 -46 14 -64 28 -48 C48 -50 58 -26 40 -16 C34 -2 4 -4 -6 -20Z" fill="#9fd48d" ${pen(2.6)}/>`
    + `<path d="M34 22 L18 54" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/><path d="M12 12 Q18 26 34 22 Q46 24 50 4 L38 10 L31 0 L23 11Z" fill="#8fc3ea" ${pen()}/>${[[-52, -36, 26], [-56, -16, 30], [-54, 8, 20]].map(([a, b, w]) => `<path d="M${a} ${b} h${w} q9 0 7 -8" stroke="#6bb3e0" stroke-width="3.4" fill="none" stroke-linecap="round"/>`).join("")}`);

  // ---------- 種子 ----------
  function tomato(x, y, s, cut) {
    if (!cut) return at(x, y, s, `<ellipse rx="33" ry="29" fill="${RED}" ${pen(2.6)}/><path d="M0 -28 l-13 -5 7 9 -11 8 16 -3 7 9 3 -11 13 -1 -11 -5 3 -8z" fill="#7cc06a" ${pen(2)}/>${face(0, 6)}`);
    return at(x, y, s, `<circle r="30" fill="${RED}" ${pen(2.6)}/><circle r="23" fill="#f7a08f"/>${[0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a})"><ellipse cx="0" cy="-13" rx="7" ry="8" fill="#f9c86b"/><circle cx="-2" cy="-14" r="1.8" fill="#fff3c4" stroke="${LINE}" stroke-width=".8"/><circle cx="3" cy="-11" r="1.8" fill="#fff3c4" stroke="${LINE}" stroke-width=".8"/></g>`).join("")}`);
  }
  function cucumber(x, y, s, cut) {
    if (!cut) return at(x, y, s, `<rect x="-15" y="-46" width="30" height="92" rx="15" fill="#6fbb66" ${pen(2.6)}/><path d="M-6 -34 V34 M7 -34 V34" stroke="#4d9450" stroke-width="2.6" stroke-dasharray="8 7"/>${face(0, 0, 0.8)}`, 24);
    return at(x, y, s, `<circle r="28" fill="#5fae5b" ${pen(2.6)}/><circle r="22" fill="#dff2c4"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="0" cy="-10" rx="2.4" ry="5" fill="#fffbe6" stroke="#9cbf6d" stroke-width="1.3" transform="rotate(${a})"/>`).join("")}`);
  }
  function carrot(x, y, s, cut) {
    if (!cut) return pic("carrot", x, y, round(92 * s));
    return at(x, y, s, `<circle r="27" fill="#f6964b" ${pen(2.6)}/><circle r="14" fill="#fbb873"/><circle r="14" fill="none" stroke="#e8843a" stroke-width="2"/>${[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => `<path d="M0 -15 V-23" stroke="#e8843a" stroke-width="2" transform="rotate(${a})"/>`).join("")}`);
  }
  const twice = (d, inner, outerW, innerW) => `<path d="${d}" stroke="${LINE}" stroke-width="${outerW}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${inner}" stroke-width="${innerW}" fill="none" stroke-linecap="round"/>`;
  const rootArt = (x, y, s) => at(x, y, s, twice("M0 -9 C-2 10 4 20 -2 42 M-1 12 q-12 5 -17 17 M1 18 q12 4 16 15", "#fff6e6", 8, 4));
  const SOIL = "#d9b48c";
  // y is the line of the soil. stage 0: the seed, 1: with a root, 2: with a root and two leaves.
  function seedling(x, y, s, stage) {
    let out = `<ellipse cx="0" cy="24" rx="15" ry="10" fill="#c98d5b" ${pen()}/>`;
    if (stage > 0) out = twice("M0 33 C-2 44 3 48 0 60", "#fff6e6", 7, 3.6) + out;
    if (stage > 1) out = `${twice("M0 16 V-26", "#9fd48d", 7, 3.6)}<path d="M0 -26 q-6 -20 -26 -18 q2 18 26 18z M0 -26 q6 -20 26 -18 q-2 18 -26 18z" fill="#9fd48d" ${pen(2.2)}/>${out}`;
    return at(x, y, s, out);
  }
  const sprout = (a) => `${twice(`M${a} -4 C${a - 4} -16 ${a + 5} -22 ${a} -34`, "#eaf5d6", 6, 3)}<path d="M${a} -34 q-3 -10 -11 -9 q1 9 11 9z M${a} -34 q3 -10 11 -9 q-1 9 -11 9z" fill="#9fd48d" ${pen(1.6)}/>`;
  function beans(x, y, s, water, sprouts) {
    let out = `<path d="M-34 -4 H34 L28 34 a6 6 0 0 1 -6 5 H-22 a6 6 0 0 1 -6 -5Z" fill="#fff" ${pen(2.6)}/>`;
    if (water) out += '<path d="M-32 12 H32 L28 33 a5 5 0 0 1 -5 4 H-23 a5 5 0 0 1 -5 -4Z" fill="#8fc9ee" opacity=".7"/>';
    out += '<path d="M-32 4 q8 -8 16 0 t16 0 t16 0 t16 0 V14 H-31Z" fill="#fffdf8" stroke="#d9cbb9" stroke-width="1.6"/>';
    out += sprouts ? move("ex-rise", [-19, 0, 19].map(sprout).join(""), 0.7) : [-19, 0, 19].map((a) => `<ellipse cx="${a}" cy="-3" rx="7" ry="5.5" fill="#8fbf5f" ${pen(1.8)}/>`).join("");
    return at(x, y, s, out);
  }
  const darkBox = (x, y, s, inner) => at(x, y, s, `<rect x="-46" y="-52" width="92" height="98" rx="8" fill="#6b5a50" ${pen(3)}/><path d="M-46 -52 L-58 -66 H34 L46 -52Z M46 -52 L58 -66" fill="#e0b98a" ${pen(3)}/>${inner}`);
  // 大花咸豐草: a white flower, and beside it the ball of black hooked seeds.
  const bidens = (x, y, s) => at(x, y, s, `${twice("M0 -8 C2 10 -3 30 0 50 M0 24 C12 18 22 10 25 -6", "#7cc06a", 7, 3.6)}${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-15" rx="7.5" ry="11" fill="#fff" ${pen(2)} transform="translate(-8,-22) rotate(${a})"/>`).join("")}<circle cx="-8" cy="-22" r="8.5" fill="#f6c453" ${pen(2)}/>`
    + Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6).map((a) => `<path d="M26 -12 l${round(17 * Math.cos(a))} ${round(17 * Math.sin(a))}" stroke="#4a3a2e" stroke-width="3" stroke-linecap="round"/>`).join("")
    + `<path d="M-2 30 q-16 -10 -26 2 q12 10 26 -2z" fill="#9fd48d" ${pen(2)}/>`);
  const hookSeed = (x, y, s, turn) => at(x, y, s, '<path d="M0 26 V-18 M0 -16 L-8 -32 M0 -16 L8 -32" stroke="#4a3a2e" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M-6 -26 l-6 5 M-4 -21 l-6 5 M6 -26 l6 5 M4 -21 l6 5" stroke="#4a3a2e" stroke-width="2.6" stroke-linecap="round"/>', turn);

  // ---------- 小動物 ----------
  const leafEggs = (x, y, s) => at(x, y, s, `<path d="M-34 18 C-36 -18 0 -32 36 -24 C36 10 6 34 -34 18Z" fill="#9fd48d" ${pen(2.6)}/><path d="M-34 18 C-10 4 10 -8 28 -18" ${pen(2)} fill="none"/>${[[-6, -9], [7, -15], [4, 9], [17, 2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5.5" fill="#fff4c7" ${pen(1.8)}/>`).join("")}`);
  const BUTTERFLY = {
    eggs: (x, y, s) => leafEggs(x, y, s),
    caterpillar: (x, y, s) => pic("caterpillar", x, y, round(84 * s)),
    pupa: (x, y, s) => pic("pupa", x, y, round(84 * s)),
    butterfly: (x, y, s) => pic("butterfly", x, y, round(84 * s)),
  };
  function tadpole(x, y, s, front, back, tailLong) {
    const tail = tailLong || 1;
    const leg = (dir, x0, k) => `<path d="M${x0} ${round(k * 13)} l${dir * 9} ${round(k * 13)} l${-dir * 9} ${round(k * 8)} m0 0 l${dir * 2} ${round(k * 7)} m${-dir * 2} ${round(-k * 7)} l${-dir * 8} ${round(k * 3)}" stroke="#4a4f45" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    let out = `<path d="M-16 0 C-34 -14 ${-50 * tail} 10 ${-66 * tail} -4 C${-52 * tail} 20 -34 16 -16 9Z" fill="#7d857a" ${pen()}/>`;
    if (back) out = leg(1, -14, 1) + leg(1, -14, -1) + out;
    if (front) out += leg(1, 13, 0.85) + leg(1, 13, -0.85);
    return at(x, y, s, `${out}<ellipse cx="4" cy="0" rx="25" ry="18" fill="#7d857a" ${pen(2.6)}/>${[-7, 7].map((b) => `<circle cx="16" cy="${b}" r="4.6" fill="#fff" ${pen(1.6)}/><circle cx="17" cy="${b}" r="2" fill="#4a3a32"/>`).join("")}`);
  }
  const webFoot = (x, y, s, turn, color) => at(x, y, s, `<path d="M0 20 L-24 -16 Q-13 -10 -2 -24 Q0 -26 2 -24 Q13 -10 24 -16Z" fill="${color || "#8b6246"}" opacity=".55"/><path d="M0 20 L-24 -16 M0 20 V-25 M0 20 L24 -16" stroke="${color || "#8b6246"}" stroke-width="6" stroke-linecap="round"/>`, turn);

  // ---------- 水, 冷和熱, 顏色, 聲音 ----------
  const puddle = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${round(w * 0.17)}" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="2.6"/><path d="M${round(x - w * 0.22)} ${y - 3} q8 -5 16 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const dryMark = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${round(w * 0.17)}" fill="none" stroke="#b9a48f" stroke-width="2.6" stroke-dasharray="6 5"/>`;
  const bigTree = (x, y, s) => at(x, y, s, `<rect x="-6" y="-38" width="12" height="40" rx="4" fill="#c98d5b" ${pen(2.2)}/><path d="M-26 -36 a19 19 0 0 1 -1 -34 a27 27 0 0 1 54 0 a19 19 0 0 1 -1 34z" fill="#9fd48d" ${pen()}/>`);
  const wad = (x, y, s, drip) => at(x, y, s, `<path d="M-32 14 C-42 -4 -28 -24 -10 -20 C-2 -32 22 -28 26 -13 C42 -8 38 18 24 22 C6 30 -20 28 -32 14Z" fill="#9ccdf2" ${pen(2.6)}/><path d="M-18 4 q8 -14 20 -6 M2 14 q10 -14 22 -6 M-6 -18 q4 8 14 6" stroke="#5a99c8" stroke-width="2.8" fill="none" stroke-linecap="round"/>${drip ? drops([[-16, 34], [8, 40], [24, 32]]) : ""}`);
  const ice = (x, y, s) => at(x, y, s, `<path d="M0 -28 L27 -15 L27 15 L0 29 L-27 15 L-27 -15Z" fill="#d9f0fd" ${pen(2.6)}/><path d="M-27 -15 L0 -1 L27 -15 M0 -1 V29" stroke="${LINE}" stroke-width="2.2" fill="none"/>${face(-13, 9, 0.55)}`);
  const scarfIce = (x, y, s) => at(x, y, s, `<path d="M0 -28 L27 -15 L0 -1 L-27 -15Z" fill="#d9f0fd" ${pen(2.6)}/><path d="M-33 -12 Q0 8 33 -12 L34 14 Q0 38 -34 14Z" fill="#f48f9b" ${pen(2.8)}/><path d="M-20 -5 L-22 22 M-4 1 L-5 29 M13 -1 L14 26" stroke="#fff" stroke-width="6"/><path d="M14 18 L32 20 L36 44 L18 46Z" fill="#f48f9b" ${pen(2.6)}/><path d="M19 32 l15 -2" stroke="#fff" stroke-width="5"/>`);
  const paint = (x, y, color, r) => `<path d="M${x - r} ${y} C${x - r} ${y - r * 1.3} ${x + r * 0.4} ${y - r * 1.2} ${x + r} ${y - r * 0.3} C${x + r * 1.4} ${y + r * 0.7} ${x + r * 0.2} ${y + r * 1.2} ${x - r * 0.4} ${y + r} C${x - r} ${y + r * 0.9} ${x - r} ${y + r * 0.4} ${x - r} ${y}Z" fill="${color}" ${pen()}/><path d="M${x - r * 0.5} ${y - r * 0.3} q${r * 0.2} ${-r * 0.4} ${r * 0.6} ${-r * 0.4}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`;
  const paints = (one, two) => paint(-28, -8, one, 18) + plus(0, -4) + paint(26, -8, two, 18);
  const paperTree = (x, y, color) => at(x, y, 1, `<rect x="-7" y="6" width="14" height="42" rx="4" fill="#c98d5b" ${pen()}/><path d="M-32 8 a23 23 0 0 1 -1 -40 a33 33 0 0 1 66 0 a23 23 0 0 1 -1 40z" fill="${color}" ${pen(2.6)}${color === "#fff" ? ' stroke-dasharray="7 5"' : ""}/>`);
  const paperCup = (x, y, turn) => at(x, y, 0.8, `<path d="M-13 -16 L-9 17 H9 L13 -16Z" fill="#fff6e6" ${pen(2.6)}/><path d="M-12 -4 H12" stroke="#f48f9b" stroke-width="6"/><ellipse cy="-16" rx="13" ry="4.5" fill="#fff" ${pen(2.2)}/>`, turn);
  const cupPhone = (tight, x, y) => `${pic("boy", x - 122, y + 6, 112)}${pic("girl", x + 122, y + 6, 112)}<path d="${tight ? `M${x - 78} ${y - 4} H${x + 78}` : `M${x - 78} ${y - 4} C${x - 50} ${y + 66} ${x + 50} ${y + 66} ${x + 78} ${y - 4}`}" stroke="${LINE}" stroke-width="3.6" fill="none"/>${paperCup(x - 86, y - 4, 90)}${paperCup(x + 86, y - 4, -90)}`;

  // ---------- the questions ----------
  // pet: the child's own pet, who blows the bubbles.
  const ART = {
    melon: {
      stage: () => tank(70, 206, 235, 68, 0.3) + melon(140, 176, 0.78) + stone(240, 180, 0.9) + arrow(140, 212, 140, 228, 4) + arrow(240, 212, 240, 228, 4),
      guess: { melon: () => inWater(false, true), stone: () => inWater(true, false), none: () => inWater(true, true) },
      reveal: () => tank(70, 10, 235, 132, 0.32, move("ex-float", melon(140, 42, 0.78), 0.2) + move("ex-sink", stone(246, 122, 0.8), 0.5)),
    },
    orange: {
      stage: () => tank(40, 164, 130, 112, 0.38, orange(105, 206, 24)) + arrow(186, 214, 212, 214) + tank(228, 206, 112, 70, 0.3) + orange(284, 176, 24, true) + arrow(284, 204, 284, 224),
      guess: { float: () => peeledIn(false), sink: () => peeledIn(true) },
      reveal: () => tank(60, 10, 255, 132, 0.34, move("ex-bob", orange(128, 52, 28)) + move("ex-sink", orange(250, 118, 26, true), 0.4)),
    },
    clay: {
      stage: () => `${tank(80, 154, 215, 124, 0.26, `<circle cx="187" cy="252" r="21" fill="#e79a7c" ${pen(2.6)}/>${face(187, 250, 0.9)}`)}`,
      guess: {
        long: () => `<rect x="-42" y="-9" width="84" height="20" rx="10" fill="${CLAY}" ${pen(2.6)}/>`,
        bowl: () => clayBowl(0, 0, 1),
        balls: () => [[0, -16], [-19, 15], [19, 15]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="16" fill="${CLAY}" ${pen(2.6)}/>`).join(""),
      },
      reveal: () => tank(48, 10, 279, 132, 0.34, move("ex-float", clayBowl(188, 50, 0.85), 0.4)
        + move("ex-sink", `<rect x="70" y="122" width="70" height="15" rx="7.5" fill="#e79a7c" ${pen()}/>`)
        + move("ex-sink", [[258, 127], [283, 127], [308, 127]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="12" fill="#e79a7c" ${pen()}/>`).join(""), 0.2)),
    },
    shiny: {
      stage: () => magnet(187, 214, 1.7, 180),
      guess: { clip: () => clip(0, 0, 1.5, -35), coin: () => coin(0, 0, 1.25), foil: () => foil(0, 0, 1.25) },
      reveal: () => magnet(187, 48, 1.1) + move("ex-slide", clip(176, 88, 0.95, 8), 0.5, -6, 50) + move("ex-slide", clip(203, 96, 0.95, -24), 0.8, 8, 44) + coin(76, 112, 0.9) + foil(300, 112, 0.9),
    },
    rescue: {
      stage: () => glass(187, 216, 1.22, clip(0, 38, 0.7)),
      guess: { straw: () => pic("straw", 0, 0, 92), magnet: () => magnet(0, 0, 1.35), sticker: () => pic("stickers", 0, 0, 92) },
      reveal: () => glass(170, 82, 1.2, move("ex-slide", clip(24, -6, 0.7, -80), 0.6, -2, 36)) + move("ex-slide", magnet(252, 72, 1, -90), 0.6, 0, 42) + move("ex-show", arrow(302, 104, 302, 48), 0.4),
    },
    redred: {
      stage: () => bar(40, 214, 100, 40) + bar(235, 214, 100, 40, true) + arrow(152, 214, 174, 214, 6) + arrow(223, 214, 201, 214, 6),
      guess: {
        stick: () => bar(-66, 0, 66, 30) + bar(0, 0, 66, 30, true),
        push: () => bar(-74, 0, 58, 28) + bar(16, 0, 58, 28, true) + arrow(-28, 32, -62, 32) + arrow(28, 32, 62, 32),
      },
      reveal: () => move("ex-slide", bar(66, 38, 90, 30), 0.4, 30) + move("ex-slide", bar(219, 38, 90, 30, true), 0.4, -30) + move("ex-show", arrow(182, 38, 162, 38) + arrow(193, 38, 213, 38), 1)
        + move("ex-slide", bar(98, 108, 90, 30), 1.6, -40) + move("ex-slide", bar(188, 108, 90, 30), 1.6, 40),
    },
    side: {
      stage: () => ground(238) + pic("sun", 72, 186, 68) + pic("boy", 187, 204, 112),
      guess: { left: () => boyAt(-1), right: () => boyAt(1) },
      reveal: () => ground(100) + move("ex-slide", pic("sun", 66, 46, 62), 0, -40, 20) + move("ex-long", shade(187, 120, 110), 0.7) + pic("boy", 187, 72, 112),
    },
    noon: {
      guess: { morning: () => dayTree(99.5, -190), noon: () => dayTree(0, 0), evening: () => dayTree(-99.5, 190) },
      reveal: () => `${ground(104)}<path d="M64 74 Q187 -36 310 74" stroke="${GOLD}" stroke-width="3" stroke-dasharray="3 8" fill="none" stroke-linecap="round"/>${pic("sun", 58, 84, 30, 0.5)}${pic("sun", 316, 84, 30, 0.5)}${move("ex-shorter", treeShade(187, 120, 95), 0.4)}${move("ex-show", treeShade(187, 120, 0), 1.5)}${shadeTree(187, 120)}${move("ex-noon", pic("sun", 187, 24, 42), 0.4)}`,
    },
    torch: {
      stage: () => `<rect x="262" y="146" width="88" height="136" rx="8" fill="${WALL}" stroke="#e2cfa8" stroke-width="2.5"/>${pic("explore/bear-shadow", 306, 240, 58, 0.45)}<path d="M92 214 L262 150 V278Z" fill="#fff3b8" opacity=".6"/>${pic("flashlight", 58, 214, 78)}${pic("bear", 204, 226, 60)}${arrow(168, 262, 124, 262)}`,
      guess: { bigger: () => wallBear(98), smaller: () => wallBear(30), same: () => wallBear(56) },
      reveal: () => `<rect x="250" y="6" width="100" height="138" rx="8" fill="${WALL}" stroke="#e2cfa8" stroke-width="2.5"/><path d="M92 76 L250 6 V144Z" fill="#fff3b8" opacity=".6"/>${move("ex-bigger", pic("explore/bear-shadow", 300, 78, 118, 0.45), 0.4)}${pic("flashlight", 58, 76, 78)}${move("ex-slide", pic("bear", 134, 84, 56), 0.4, 74, 8)}`,
    },
    bubble: {
      stage: (pet) => wand(176, 154, 236, 280) + pic(pet, 71, 203, 86) + [[196, 20], [208, 26], [220, 18]].map(([y, w]) => `<path d="M104 ${y} h${w}" stroke="#8fc9ee" stroke-width="4" stroke-linecap="round"/>`).join("") + arrow(238, 206, 262, 206) + question(276, 170, 66, 70),
      guess: { three: () => bubble("three", 0, 0, 38), four: () => bubble("four", 0, 0, 38), round: () => bubble("round", 0, 0, 38) },
      reveal: () => at(24, 0, 1, `${wand(92, 32, 104, 142)}`) + move("ex-blow", bubble("round", 214, 78, 30), 0.3, -98, 4) + move("ex-blow", bubble("round", 286, 46, 23), 0.9, -170, 36) + move("ex-blow", bubble("round", 300, 110, 18), 1.4, -184, -28),
    },
    wind: {
      guess: { still: () => flag(14, 56, false), flying: () => flag(8, 56, true), storm: () => storm(3, 4, 0.88) },
      reveal: () => move("ex-sway", storm(180, 74, 1.12)) + move("ex-gust", '<path d="M270 50 h40 q12 0 9 -11 M262 78 h58 q12 0 9 11 M272 106 h34 q12 0 9 11" stroke="#6bb3e0" stroke-width="4" fill="none" stroke-linecap="round"/>', 0.2, -30),
    },
    inside: {
      guess: { tomato: () => tomato(0, 0, 1.3), carrot: () => carrot(0, 0, 1.12), cucumber: () => cucumber(0, 0, 1.15) },
      reveal: () => [tomato, carrot, cucumber].map((thing, i) => move("ex-gone", thing(76 + i * 111, 76, 1.1), 0.5 + i * 0.4) + move("ex-pop", thing(76 + i * 111, 76, 1.35, true), 0.8 + i * 0.4)).join(""),
    },
    first: {
      stage: () => ground(210, SOIL) + seedling(187, 214, 1.15, 0) + question(262, 154, 62, 54),
      guess: { leaf: () => pic("leaf", 0, 0, 88), root: () => rootArt(0, -24, 1.5), flower: () => pic("flower", 0, 0, 96) },
      reveal: () => ground(76, SOIL) + seedling(76, 72, 0.95, 0) + move("ex-show", arrow(116, 100, 142, 100) + seedling(187, 72, 0.95, 1), 0.7) + move("ex-show", arrow(228, 100, 254, 100) + seedling(300, 72, 0.95, 2), 1.6),
    },
    beans: {
      guess: {
        sun: () => beans(0, 34, 1.12, true) + pic("sun", -22, -62, 52) + pic("water", 26, -62, 46),
        dark: () => darkBox(0, 28, 0.84, beans(0, 8, 1.05, true)) + pic("water", 0, -82, 44),
        dry: () => beans(0, 34, 1.12, false) + pic("sun", -22, -62, 52) + pic("water", 26, -62, 46, 0.7) + no(26, -60, 19),
      },
      reveal: () => beans(76, 92, 1.05, true, true) + pic("sun", 36, 24, 34) + darkBox(187, 86, 0.98, beans(0, 12, 0.9, true, true)) + beans(298, 92, 1.05, false) + pic("water", 330, 32, 40, 0.7) + no(330, 34, 16),
    },
    hooks: {
      stage: () => ground(248) + pic("dog", 187, 214, 134) + [[158, 244, 40], [180, 258, -20], [204, 246, 25], [222, 262, -35], [168, 264, 80]].map(([x, y, turn]) => hookSeed(x, y, 0.42, turn)).join(""),
      guess: { dandelion: () => pic("dandelion", 0, 0, 100), bidens: () => bidens(-4, 0, 1), lotus: () => pic("lotus", 0, 0, 98) },
      reveal: () => `${bidens(84, 72, 1.15)}${arrow(132, 76, 160, 76)}<path d="M190 146 Q196 86 262 84 Q336 84 344 146Z" fill="#fde7c8" ${pen(2.6)}/>${[[206, 118], [232, 102], [262, 98], [292, 102], [320, 120]].map(([a, b]) => `<path d="M${a} ${b} q5 -12 13 -15" stroke="#d9a877" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("")}${move("ex-slide", hookSeed(248, 66, 1.15, 170), 0.4, -90, -40)}${move("ex-slide", hookSeed(300, 72, 1.05, 195), 0.8, -120, -50)}`,
    },
    butterfly: {
      guess: { eggs: () => BUTTERFLY.eggs(0, 0, 1.25), caterpillar: () => BUTTERFLY.caterpillar(0, 0, 1.25), pupa: () => BUTTERFLY.pupa(0, 0, 1.25), butterfly: () => BUTTERFLY.butterfly(0, 0, 1.25) },
      reveal: () => ["eggs", "caterpillar", "pupa", "butterfly"].map((name, i) => move("ex-pop", BUTTERFLY[name](58 + i * 86, 76, 0.95), i * 0.6) + (i < 3 ? move("ex-show", arrow(92 + i * 86, 76, 106 + i * 86, 76, 4), 0.4 + i * 0.6) : "")).join(""),
    },
    tadpole: {
      stage: () => `<rect x="26" y="148" width="323" height="132" rx="22" fill="#d6eefb"/>${tadpole(150, 214, 1.3)}${arrow(206, 214, 232, 214)}${pic("frog", 284, 212, 98)}`,
      guess: { front: () => tadpole(12, 0, 0.82, true, false), back: () => tadpole(12, 0, 0.82, false, true), both: () => tadpole(12, 0, 0.82, true, true) },
      reveal: () => `<rect x="22" y="8" width="331" height="134" rx="20" fill="#d6eefb"/>${tadpole(80, 76, 0.72)}${move("ex-show", arrow(104, 76, 116, 76, 4) + tadpole(170, 76, 0.72, false, true), 0.6)}${move("ex-show", arrow(196, 76, 208, 76, 4) + tadpole(254, 76, 0.72, true, true, 0.7), 1.3)}${move("ex-show", arrow(277, 76, 287, 76, 4) + pic("frog", 318, 74, 60), 2)}`,
    },
    foot: {
      stage: () => `<rect x="-400" y="-100" width="1200" height="700" fill="#e6c9a8"/>${[[66, 192], [120, 236], [176, 192], [232, 236], [288, 192]].map(([a, b]) => webFoot(a, b, 0.95, 72)).join("")}`,
      guess: { chicken: () => pic("chicken", 0, 0, 98), duck: () => pic("duck", 0, 0, 100), dog: () => pic("dog", 0, 0, 98) },
      reveal: () => move("ex-slide", pic("duck", 108, 72, 132), 0, -110) + move("ex-show", arrow(178, 78, 206, 78), 0.8) + move("ex-pop", webFoot(272, 84, 2, 0, "#e8944a"), 1.1),
    },
    puddles: {
      guess: {
        sun: () => ground(44) + pic("sun", 0, -64, 92) + puddle(0, 92, 118),
        tree: () => ground(44) + bigTree(0, 72, 1.35) + puddle(0, 92, 118),
      },
      reveal: () => `${ground(96)}${pic("sun", 93, 43, 55)}${bigTree(270, 102, 0.82)}${move("ex-show", dryMark(106, 117, 101), 1)}${move("ex-dry", puddle(106, 117, 101), 0.6)}${puddle(270, 117, 101)}${move("ex-steam", steam(106, 100), 0.6)}`,
    },
    towel: {
      stage: () => pic("towel", 104, 206, 112) + drops([[83.8, 262], [109.6, 267.6], [130.9, 262]]) + wad(262, 206, 1.1, true),
      guess: {
        open: () => pic("towel", 0, 0, 100),
        wad: () => wad(0, 0, 1),
        same: () => pic("towel", -27, -10, 54) + wad(27, -6, 0.52) + same(0, 38, 1),
      },
      reveal: () => pic("towel", 104, 78, 126) + move("ex-steam", steam(104, 38), 0.3) + wad(262, 62, 1.2, true),
    },
    scarf: {
      guess: { scarf: () => scarfIce(-3, 0, 2), bare: () => ice(0, 0, 2) },
      reveal: () => scarfIce(108, 70, 1.35) + move("ex-spread", puddle(262, 104, 130), 0.6) + move("ex-melt", ice(262, 82, 0.5), 0.6),
    },
    green: {
      stage: () => paperTree(118, 218, "#fff") + arrow(180, 214, 208, 214) + paperTree(266, 218, "#7cc06a"),
      guess: { redyellow: () => paints(RED, YELLOW), yellowblue: () => paints(YELLOW, BLUE), redblue: () => paints(RED, BLUE) },
      reveal: () => paint(66, 72, YELLOW, 28) + move("ex-show", plus(114, 74), 0.3) + move("ex-pop", paint(158, 72, BLUE, 28), 0.5) + move("ex-show", arrow(204, 74, 230, 74), 1.1) + paperTree(290, 80, "#fff") + move("ex-show", paperTree(290, 80, "#7cc06a"), 1.5),
    },
    phone: {
      guess: { tight: () => cupPhone(true, 0, 0), loose: () => cupPhone(false, 0, 0) },
      reveal: () => cupPhone(true, 187.5, 80) + [160, 178, 196, 214].map((a, i) => move("ex-wave", `<path d="M${a} 58 q7 18 0 36" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round"/>`, i * 0.25)).join(""),
    },
  };

  const PET = "pets/bobo-happy";
  const svg = (box, inner, cls) => `<svg class="ex-art${cls ? ` ${cls}` : ""}" viewBox="${box}" aria-hidden="true">${inner}</svg>`;
  // How big a guess is drawn: [width, height] of its card, by how the cards are laid out.
  const SIZES = { three: [107, 134], two: [166, 134], tall: [107, 250], tall2: [166, 288], rows3: [343, 94], rows2: [343, 146], order: [107, 134] };

  function stage(id, pet, flip) {
    const row = ART[id];
    return row && row.stage ? svg("16 138 343 152", row.stage(pet || PET), flip ? "flip" : "") : "";
  }
  function guess(id, name, layout) {
    const [w, h] = SIZES[layout] || SIZES.three;
    return svg(`${-w / 2} ${-h / 2} ${w} ${h}`, ART[id].guess[name](), "");
  }
  function reveal(id, pet, flip) {
    return svg("16 0 343 150", ART[id].reveal(pet || PET), flip ? "flip" : "");
  }
  // The pictures of the app that the drawings use (a test looks for each file).
  function pictures() {
    const out = new Set();
    Object.keys(ART).forEach((id) => {
      const row = ART[id];
      const all = [row.stage ? row.stage(PET) : "", row.reveal(PET)].concat(Object.keys(row.guess).map((name) => row.guess[name]()));
      all.join("").replace(/href="([^"]+)"/g, (_, file) => out.add(file));
    });
    return Array.from(out);
  }

  return { ART, SIZES, stage, guess, reveal, pictures };
});
