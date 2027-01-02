(function (root, factory) {
  const names = ["dino", "sea", "listen", "body", "ride", "grow", "wild", "feel", "daily", "roam", "rescue"];
  const parts = names.map((name) => (typeof require === "function" ? require(`./explore-parts/${name}-art.js`) : root.BOBO.exploreArtParts[name]));
  const api = factory(parts);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (parts) {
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
    // What is in the water keeps its colour: most of the blue is behind it.
    const water = (opacity) => `<path d="${wave} V${y + h - 12} a10 10 0 0 1 -10 10 H${x + 13} a10 10 0 0 1 -10 -10Z" fill="#8fc9ee" opacity="${opacity}"/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#fbfdff"/>${water(0.5)}${inner || ""}${water(0.18)}`
      + `<path d="${wave}" stroke="#5aa9dc" stroke-width="2.4" fill="none"/>`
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
  // A roll of kitchen foil with the end pulled out.
  const foil = (x, y, s) => at(x, y, s, `<path d="M-22 -8 H24 L31 26 L22 22 L13 27 L3 22 L-7 27 L-16 22 L-25 26Z" fill="#e9eef4" ${pen(2.4)}/><path d="M-12 -2 L-15 16 M2 0 L4 15 M15 -2 L20 14" stroke="#b4bfcb" stroke-width="2.6" stroke-linecap="round"/><rect x="-28" y="-26" width="56" height="20" rx="10" fill="#cfd8e2" ${pen(2.4)}/><path d="M-16 -20 H14" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="23" cy="-16" rx="6" ry="10" fill="#e0b98a" ${pen(2.2)}/><ellipse cx="23" cy="-16" rx="2" ry="4" fill="#8b6246"/>`);
  const magnet = (x, y, s, turn) => at(x, y, s, `<path d="M-26 26 V-4 a26 26 0 0 1 52 0 V26 H11 V-4 a11 11 0 0 0 -22 0 V26Z" fill="${RED}" ${pen(2.8)}/><path d="M-26 14 H-11 V26 H-26Z M11 14 H26 V26 H11Z" fill="#dfe5ec" ${pen(2.8)}/>`, turn);
  function bar(x, y, w, h, flip) {
    const [left, right] = flip ? [RED, "#8fc3ea"] : ["#8fc3ea", RED];
    return `<rect x="${x}" y="${y - h / 2}" width="${w / 2}" height="${h}" rx="4" fill="${left}" ${pen()}/><rect x="${x + w / 2}" y="${y - h / 2}" width="${w / 2}" height="${h}" rx="4" fill="${right}" ${pen()}/>`;
  }
  const glass = (x, y, s, inner) => at(x, y, s, `<path d="M-34 -14 H34 L29 46 a6 6 0 0 1 -6 5 H-23 a6 6 0 0 1 -6 -5Z" fill="#8fc9ee" opacity=".5"/>${inner || ""}<path d="M-40 -50 L-30 46 a8 8 0 0 0 8 7 H22 a8 8 0 0 0 8 -7 L40 -50" fill="none" ${pen(3)}/><path d="M-35 -14 H35" stroke="#5aa9dc" stroke-width="2.4"/>`);

  // A clear bottle with its cap on: nothing gets in, and what is in it can be seen.
  const bottle = (x, y, s, inner) => at(x, y, s, `<path d="M-13 -40 V-32 C-13 -24 -32 -22 -32 -8 V44 a9 9 0 0 0 9 9 H23 a9 9 0 0 0 9 -9 V-8 C32 -22 13 -24 13 -32 V-40Z" fill="#e6f4fb" ${pen(3)}/><path d="M-24 -4 V30" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${inner || ""}<rect x="-18" y="-56" width="36" height="17" rx="4" fill="#4f86c6" ${pen(3)}/><path d="M-9 -52 V-43 M0 -52 V-43 M9 -52 V-43" stroke="#2f5f98" stroke-width="2" stroke-linecap="round"/>`);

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
    // Green and thick, so a child sees at once which legs are there.
    const legPath = (dir, x0, k) => `M${x0} ${round(k * 13)} l${dir * 11} ${round(k * 15)} l${-dir * 11} ${round(k * 10)} l${dir * 3} ${round(k * 8)} m${-dir * 3} ${round(-k * 8)} l${-dir * 10} ${round(k * 3)}`;
    const leg = (dir, x0, k) => `<path d="${legPath(dir, x0, k)}" stroke="${LINE}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${legPath(dir, x0, k)}" stroke="#7fcf5f" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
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

  // ---------- 社會: people ----------
  const HAIR = "#5d4436";
  const SKIN = "#fde0c4";
  const kidHead = (mouth) => `<circle r="17" fill="${SKIN}" ${pen()}/><path d="M-17 -1 C-19 -24 19 -24 17 -1 C10 -9 -10 -9 -17 -1Z" fill="${HAIR}" ${pen(2)}/><circle cx="-6" cy="0" r="1.9" fill="#4a3a32"/><circle cx="6" cy="0" r="1.9" fill="#4a3a32"/>${mouth}`;
  const SMILE = '<path d="M-4 6 q4 4 8 0" stroke="#4a3a32" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  const WORRY = '<ellipse cx="0" cy="6" rx="2.6" ry="3.2" fill="#c9593a"/>';
  // how: stand, crouch (one hand out, holding on) or sit.
  function kid(x, y, s, how, mouth) {
    const body = {
      stand: `${twice("M-8 44 V60 M8 44 V60", SKIN, 9, 5)}<path d="M-15 46 L-12 16 H12 L15 46Z" fill="#f6c453" ${pen()}/>`,
      crouch: `<path d="M-19 31 C-22 12 20 10 28 31Z" fill="#f6c453" ${pen()}/>${twice("M12 17 L31 8", SKIN, 9, 5)}`,
      sit: `${twice("M-2 38 H30", SKIN, 13, 8)}<path d="M-15 44 C-17 18 -10 16 0 16 C12 16 16 24 14 44Z" fill="#f6c453" ${pen()}/>`,
    }[how];
    return at(x, y, s, body + kidHead(mouth || SMILE));
  }
  const underTable = (x, y, s) => at(x, y, s, `${kid(-6, 10, 0.92, "crouch", WORRY)}${twice("M-40 -18 V41 M38 -18 V41", "#e0a86c", 10, 5.5)}<rect x="-49" y="-32" width="98" height="15" rx="5" fill="#e0a86c" ${pen(2.6)}/><circle cx="33" cy="18" r="4.5" fill="${SKIN}" ${pen(1.8)}/>`);
  const dizzyKid = (x, y, s) => kid(x, y, s, "stand", WORRY) + at(x, y, s, `<circle r="17" fill="#f7a08f" opacity=".45"/><path d="M-10 -30 q10 -9 20 0 t18 -2" stroke="${GOLD}" stroke-width="3.4" fill="none" stroke-linecap="round"/>${drops([[-24, 2], [24, -4], [-22, 18]])}`);
  // 阿公 on the floor with a plaster on his knee, his stick beside him.
  const grandpa = (x, y, s) => at(x, y, s, `${twice("M-78 40 L-34 48", "#c98d5b", 9, 4.5)}<path d="M-80 41 q-10 -4 -6 -14" stroke="${LINE}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-4 38 L26 18 L52 44" stroke="${LINE}" stroke-width="21" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4 38 L26 18 L52 44" stroke="#7d9cc4" stroke-width="15.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="58" cy="46" rx="11" ry="7" fill="#6b4a38" ${pen(2.2)}/><path d="M-24 46 C-26 8 -14 0 0 0 C16 0 18 20 14 46Z" fill="#c98d5b" ${pen(2.6)}/>${twice("M8 14 L25 20", SKIN, 10, 5.5)}`
    + `<path d="M20 10 l10 14 M31 10 l-11 14" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M20 10 l10 14 M31 10 l-11 14" stroke="${RED}" stroke-width="2.6" stroke-linecap="round"/><circle cx="-3" cy="-20" r="22" fill="${SKIN}" ${pen(2.5)}/><path d="M-25 -17 q-7 -12 2 -20 q6 2 5 10z M19 -17 q7 -12 -2 -20 q-6 2 -5 10z" fill="#fff" ${pen(2)}/><circle cx="-11" cy="-20" r="6" fill="none" ${pen(1.8)}/><circle cx="6" cy="-20" r="6" fill="none" ${pen(1.8)}/><path d="M-5 -20 h5" ${pen(1.8)}/><path d="M-14 -21 l5 2 M9 -21 l-5 2" ${pen(2)}/><path d="M-13 -10 q10 -6 20 0 q-10 4 -20 0z" fill="#fff" ${pen(1.8)}/><path d="M-8 -4 q5 -4 10 0" ${pen(2)} fill="none"/><path d="M34 -30 l6 -10 M42 -20 l12 -5 M42 -8 l12 2" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>`);
  // A grown-up the child does not know.
  const stranger = (x, y, s) => at(x, y, s, `${twice("M-9 34 V61 M9 34 V61", "#6b7685", 12, 7.5)}<path d="M-20 38 C-22 0 -14 -6 0 -6 C14 -6 22 0 20 38Z" fill="#8a93a5" ${pen(2.5)}/>${twice("M17 6 L30 27", "#8a93a5", 10, 6)}<circle cy="-24" r="17" fill="${SKIN}" ${pen()}/><path d="M-19 -28 C-17 -48 17 -48 19 -28Z" fill="#5a6373" ${pen(2.2)}/><path d="M-23 -28 H26" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/><circle cx="-5" cy="-21" r="1.9" fill="#4a3a32"/><circle cx="7" cy="-21" r="1.9" fill="#4a3a32"/><path d="M-3 -14 q4 3 8 0" ${pen(1.8)} fill="none"/>`);

  // ---------- 社會: the street ----------
  const GO = "#4fd08a";
  const STOP = "#ff6b5e";
  function lightMan(x, y, s, color, walks, blinks) {
    const man = walks
      ? `<circle cx="0" cy="-13" r="4.6" fill="${color}"/><path d="M0 -7 V4 M0 -5 l-7 6 M0 -5 l7 5 M0 4 l-6 11 M0 4 l7 10" stroke="${color}" stroke-width="4" stroke-linecap="round" fill="none"/>`
      : `<circle cx="0" cy="-13" r="4.6" fill="${color}"/><path d="M0 -7 V4 M-6 -6 V3 M6 -6 V3 M-3 4 V15 M3 4 V15" stroke="${color}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
    const rays = blinks ? [[-24, -20, -7, -5], [24, -20, 7, -5], [-25, 2, -8, 0], [25, 2, 8, 0], [-24, 22, -6, 5], [24, 22, 6, 5]].map(([a, b, d, e]) => `<path d="M${a} ${b} l${d} ${e}" stroke="${color}" stroke-width="3.4" stroke-linecap="round"/>`).join("") : "";
    return at(x, y, s, `<rect x="-18" y="-25" width="36" height="48" rx="7" fill="#3d4450" ${pen()}/><g${blinks ? ' class="ex-blink"' : ""}>${man}${rays}</g>`);
  }
  function zebra(x, y, w, h, n) {
    const k = w / (2 * n + 1);
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#8f99a8"/>${Array.from({ length: n }, (_, i) => `<rect x="${round(x + k * (2 * i + 1))}" y="${round(y + h * 0.12)}" width="${round(k)}" height="${round(h * 0.76)}" rx="2" fill="#fff"/>`).join("")}`;
  }
  // The whole road, with the child at who's place; the little green man blinks on the other side.
  const road = (child) => `<rect x="-161.5" y="8" width="88" height="28" rx="7" fill="#e6d3b3"/><rect x="62.5" y="8" width="99" height="28" rx="7" fill="#e6d3b3"/>${zebra(-83.5, 8, 152, 28, 5)}<path d="M134.5 26 V0" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/>${lightMan(134.5, -13, 0.85, GO, true, true)}${child}`;
  const SIGN = {
    way: (x, y, s) => at(x, y, s, `<circle r="45" fill="#3f7fd0" stroke="#fff" stroke-width="3"/><circle r="47" fill="none" stroke="${LINE}" stroke-width="1.5"/><path d="M0 24 V-20 M-15 -7 L0 -23 L15 -7" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    no: (x, y, s) => at(x, y, s, '<circle r="42" fill="#fff" stroke="#d94a3d" stroke-width="10"/><path d="M-4 22 V-4 q0 -14 14 -14 M3 -26 l10 8 -10 8" stroke="#333" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-28 -28 L28 28" stroke="#d94a3d" stroke-width="8"/>'),
    care: (x, y, s) => at(x, y, s, '<path d="M0 -44 L46 36 H-46Z" fill="#fff" stroke="#d94a3d" stroke-width="10" stroke-linejoin="round"/><path d="M0 -14 V9" stroke="#333" stroke-width="8" stroke-linecap="round"/><circle cy="22" r="4.5" fill="#333"/>'),
  };
  const post = `<rect x="-4" y="0" width="8" height="82" rx="3" fill="#c9ced6" ${pen(2)}/>`;
  // The map: home at the bottom, the park in the middle, and a building to the left, ahead and
  // to the right of it (places, in that order).
  const BUILDING = { school: "school", post: "post-office", library: "library" };
  const MAP_AT = [[55, 235], [187, 166], [320, 235]];
  const townMap = (places) => `<rect x="-400" y="-100" width="1200" height="800" fill="#dff0d2"/>${[["#d8c7ae", 34], ["#fbf3e4", 29]].map(([c, w]) => `<path d="M187 308 V170 M52 236 H322" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join("")}`
    + `${pic("house", 187, 309, 58)}${pic("park", 187, 235, 62)}${places.map((name, i) => pic(BUILDING[name], MAP_AT[i][0], MAP_AT[i][1], 64)).join("")}`;

  // ---------- 社會: food, festivals, things ----------
  const BOWL = { bean: "#8fc3ea", rice: "#f7a8a8", husk: "#c9a27c" };
  function bowlOf(kind, x, y, s) {
    let out = "";
    [[-6, 6], [-16, 5], [-26, 3]].forEach(([high, n], row) => {
      for (let i = 0; i < n; i += 1) {
        const a = (i - (n - 1) / 2) * 13;
        const turn = ((row * 37 + i * 53) % 100) - 50;
        if (kind === "bean") out += `<circle cx="${a}" cy="${high}" r="8" fill="#f3d27a" ${pen(1.8)}/><path d="M${a - 2.5} ${high + 1} h5" stroke="#b98a3a" stroke-width="1.8" stroke-linecap="round"/>`;
        else {
          const [rx, ry, fill, edge] = kind === "rice" ? [6.5, 3.2, "#fffef9", "#b9a48f"] : [7, 3.8, "#e6b85c", LINE];
          out += [[-3, 3, 0], [4, -2, 70]].map(([u, v, w]) => `<ellipse cx="${a + u}" cy="${high + v}" rx="${rx}" ry="${ry}" transform="rotate(${turn + w} ${a + u} ${high + v})" fill="${fill}" stroke="${edge}" stroke-width="1.4"/>`).join("");
        }
      }
    });
    return at(x, y, s, `${out}<path d="M-44 -4 H44 C42 24 26 34 0 34 C-26 34 -42 24 -44 -4Z" fill="${BOWL[kind]}" ${pen(2.6)}/>`);
  }
  const RICE = {
    plant: (x, y, s) => pic("rice-plant", x, y, round(84 * s)),
    husk: (x, y, s) => bowlOf("husk", x, y, round(0.8 * s)),
    rice: (x, y, s) => bowlOf("rice", x, y, round(0.8 * s)),
    bowl: (x, y, s) => pic("rice-bowl", x, y, round(84 * s)),
  };
  const YEAR = { newyear: "red-envelope", dragon: "dragon-boat", moon: "mooncake" };
  const mugwort = (x, y, s) => at(x, y, s, `${[[-38, "#7cc06a"], [38, "#7cc06a"], [-19, "#9fd48d"], [19, "#9fd48d"], [0, "#7cc06a"]].map(([a, c]) => `<path d="M0 24 C-9 6 -8 -20 0 -40 C8 -20 9 6 0 24Z" fill="${c}" ${pen(2)} transform="rotate(${a} 0 24)"/><path d="M0 20 V-26" stroke="#5b9c4e" stroke-width="1.8" transform="rotate(${a} 0 24)"/>`).join("")}<path d="M0 24 L-10 46 M0 24 L10 46 M0 24 V48" ${pen(3)}/><rect x="-10" y="18" width="20" height="9" rx="4" fill="${RED}" ${pen(2)}/>`);
  const frontDoor = (x, y, s) => at(x, y, s, `<rect x="-46" y="-62" width="92" height="124" rx="6" fill="#c0564b" ${pen(3)}/><rect x="-38" y="-54" width="35" height="116" rx="3" fill="#e08a6d" ${pen(2.2)}/><rect x="3" y="-54" width="35" height="116" rx="3" fill="#e08a6d" ${pen(2.2)}/><circle cx="-8" cy="10" r="3.4" fill="#f6c453" ${pen(1.6)}/><circle cx="8" cy="10" r="3.4" fill="#f6c453" ${pen(1.6)}/>`) + mugwort(x, y - 22 * s, round(0.95 * s));
  // 年獸: the lion with horns and teeth.
  const yearBeast = (x, y, w, scared) => pic("lion", x, y, w) + at(x, y, round(w / 110), `<path d="M-24 -44 C-34 -60 -30 -70 -22 -76 C-22 -64 -14 -58 -12 -50Z M24 -44 C34 -60 30 -70 22 -76 C22 -64 14 -58 12 -50Z" fill="#f6c453" ${pen()}/><path d="M-12 21 l4 9 4 -9 M4 21 l4 9 4 -9" fill="#fff" ${pen(1.8)}/>${scared ? drops([[-52, -26], [54, -30], [-58, 2]]) : ""}`);
  // A used paper tissue: creased, with stains.
  const usedTissue = (x, y, s) => at(x, y, s, `<path d="M-30 -24 Q-20 -31 -10 -25 T10 -26 T31 -24 Q26 -12 31 -2 T30 24 Q20 30 9 25 T-11 27 T-31 23 Q-26 11 -31 1 T-30 -24Z" fill="#fff" ${pen()}/><path d="M31 24 L12 25 Q18 14 30 8Z" fill="#efe7db" ${pen(2)}/>${[-24, -16, -8, 0, 8, 16, 24].map((a) => [-18, -10, -2, 6, 14].map((b) => (a > 10 && b > 8 ? "" : `<circle cx="${a}" cy="${b}" r="1.3" fill="#d8cdbd"/>`)).join("")).join("")}`
    + '<path d="M-24 -4 Q-10 -10 2 -3 M-4 14 Q8 6 24 -4" stroke="#d8cdbd" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-16 -8 q5 -10 15 -5 q11 -2 10 8 q-3 9 -13 6 q-13 3 -12 -9z" fill="#c99a5b" opacity=".75"/><circle cx="-15" cy="12" r="4" fill="#c99a5b" opacity=".6"/><circle cx="17" cy="-13" r="3" fill="#c99a5b" opacity=".6"/>', -8);
  // Three bags a child tells apart by what they are made of (TY: 「這個題目看不出哪一個是布袋」): soft
  // blue cloth with flowers and long hanging straps, stiff brown paper with a zigzag edge, and
  // thin see-through plastic with knotted ears.
  const redApple = (x, y, s) => at(x, y, s, `<circle r="13" fill="${RED}" ${pen(2.4)}/><path d="M0 -12 q1 -7 6 -9" ${pen(2.6)} fill="none"/><path d="M-6 -5 q2 -4 5 -4" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
  const petals = (x, y, s) => at(x, y, s, `${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-5" r="4" fill="#fff" transform="rotate(${a})"/>`).join("")}<circle r="3" fill="#f6c453"/>`);
  const BAG = {
    tote: (x, y, s) => at(x, y, s, `<path d="M-20 -14 C-22 -56 22 -58 20 -14" fill="none" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path d="M-20 -14 C-22 -56 22 -58 20 -14" fill="none" stroke="#3f7cc4" stroke-width="5.5" stroke-linecap="round"/>${redApple(-9, -16, 0.85)}${redApple(11, -17, 0.85)}`
      + `<path d="M-33 -12 Q-16 -3 0 -9 Q17 -3 33 -12 C36 4 45 20 40 36 Q34 48 16 45 Q0 50 -17 45 Q-36 48 -41 35 C-45 18 -36 4 -33 -12Z" fill="#6aa8e8" ${pen(2.8)}/><path d="M-24 -4 q-4 14 1 24 M23 -3 q5 12 0 25 M8 26 l-3 12" stroke="#3f7cc4" stroke-width="2.6" fill="none" stroke-linecap="round"/>${petals(-22, 26, 1)}${petals(4, 10, 1.15)}${petals(25, 30, 0.95)}`
      + [-20, 20].map((a) => `<rect x="${a - 5}" y="-14" width="10" height="20" rx="3" fill="#3f7cc4" ${pen(2.2)}/>`).join("")),
    paper: (x, y, s) => at(x, y, s, `${redApple(-10, -30, 0.85)}${redApple(11, -31, 0.85)}<path d="M-30 -30 l6 6 6 -6 6 6 6 -6 6 6 6 -6 6 6 6 -6 6 6 6 -6 V46 H-30Z" fill="#d3a068" ${pen(2.8)}/><path d="M18 -18 V46 M18 24 L30 46 M18 24 L30 8" stroke="#a87542" stroke-width="2.4" fill="none"/><path d="M-22 -8 l8 5 -6 7 M-4 10 l8 -5 5 8 M-20 30 l9 -6 7 8" stroke="#b9854f" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`),
    plastic: (x, y, s) => at(x, y, s, `${redApple(-12, 26, 0.95)}${redApple(13, 27, 0.95)}${redApple(0, 7, 0.95)}<path d="M-8 -18 C-38 -4 -40 44 -22 45 Q0 50 22 45 C40 44 38 -4 8 -18Z" fill="#e8f6fd" opacity=".55"/><path d="M-8 -18 C-38 -4 -40 44 -22 45 Q0 50 22 45 C40 44 38 -4 8 -18Z" fill="none" stroke="#7fb4d6" stroke-width="3" stroke-linejoin="round"/><path d="M-5 -18 C-12 -44 -30 -44 -28 -30 C-26 -22 -14 -18 -5 -18Z M5 -18 C12 -44 30 -44 28 -30 C26 -22 14 -18 5 -18Z" fill="#f4fbfe" stroke="#7fb4d6" stroke-width="3" stroke-linejoin="round"/><rect x="-9" y="-24" width="18" height="11" rx="5" fill="#d3ecf8" stroke="#7fb4d6" stroke-width="3"/><path d="M-24 6 q-5 14 -1 26 M20 -2 q5 8 6 16" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  };
  const lawn = '<rect x="-50" y="30" width="100" height="24" rx="8" fill="#d6ecc6"/>';
  const wetPot = (x, y, s) => at(x, y, s, `<path d="M-46 42 H46 L38 58 H-38Z" fill="#c9784f" ${pen(2.6)}/><ellipse cy="42" rx="46" ry="10" fill="#8fc9ee" ${pen()}/>${pic("potted-plant", 0, -6, 94)}<path d="M-46 42 A46 10 0 0 0 46 42" fill="#8fc9ee" opacity=".8"/><path d="M-46 42 A46 10 0 0 0 46 42" fill="none" ${pen()}/>`);
  const larvae = (x, y) => [[-34, 2], [-8, 6], [16, 2]].map(([a, b]) => `<path d="M${x + a} ${y + b} q5 -6 9 0 t9 0" stroke="#4a3a2e" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="${x + a}" cy="${y + b}" r="3" fill="#4a3a2e"/>`).join("");
  const label = (text, x, y, size, color) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${color || "#4a3a2e"}">${text}</text>`;
  const shaking = (x, dir) => `<path d="M${x} 172 q${dir * 12} 11 0 22 q${-dir * 12} 11 0 22 q${dir * 12} 11 0 22" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x + dir * 14} 182 q${dir * 9} 9 0 18 q${-dir * 9} 9 0 18" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`;
  // Where the buildings of the map stand: left, ahead, right of the park.
  const placesOf = (step) => (step && step.places) || ["post", "school", "library"];

  // ---------- the second 39 (TY, 2026-12-24: 「自然社會要增加一倍的題目」) ----------
  const NIGHT = "#3f4d7d";
  const night = () => `<rect x="-400" y="-300" width="1200" height="900" fill="${NIGHT}"/>`;
  const twinkle = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r || 2}" fill="#fff3b8"/>`).join("");
  // The moon: full, half (the right side) or thin.
  function moonOf(kind, x, y, r) {
    const d = {
      full: `M0 ${-r} A${r} ${r} 0 1 1 0 ${r} A${r} ${r} 0 1 1 0 ${-r}Z`,
      half: `M0 ${-r} A${r} ${r} 0 0 1 0 ${r}Z`,
      thin: `M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${round(r * 1.25)} ${round(r * 1.25)} 0 0 0 0 ${-r}Z`,
    }[kind];
    return at(x, y, 1, `<circle r="${r}" fill="#54639a"/><path d="${d}" fill="#ffe27a" stroke="#e8b93a" stroke-width="2.4" stroke-linejoin="round"/>${kind === "full" ? `<circle cx="${-r * 0.35}" cy="${-r * 0.3}" r="${round(r * 0.16)}" fill="#f3cd58"/><circle cx="${r * 0.35}" cy="${r * 0.15}" r="${round(r * 0.22)}" fill="#f3cd58"/><circle cx="${-r * 0.2}" cy="${r * 0.45}" r="${round(r * 0.12)}" fill="#f3cd58"/>` : ""}`);
  }
  const sugar = (x, y, s) => at(x, y, s, `<path d="M0 -13 L13 -7 L13 8 L0 14 L-13 8 L-13 -7Z" fill="#fff" ${pen(2.2)}/><path d="M-13 -7 L0 -1 L13 -7 M0 -1 V14" fill="none" stroke="#c9b9a6" stroke-width="2"/>`);
  const sugars = (x, y, s) => at(x, y, s, sugar(-14, 12, 1) + sugar(14, 12, 1) + sugar(0, -11, 1));
  const sandHeap = (x, y, s) => at(x, y, s, `<path d="M-28 10 Q-12 -14 0 -14 Q12 -14 28 10Z" fill="#edcf92" ${pen(2)}/>${[[-10, 2], [0, -6], [9, 3], [-2, 5], [16, 7]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.4" fill="#b98a3a"/>`).join("")}`);
  const beadPile = (x, y, s) => at(x, y, s, [[-15, 2, "#8fc3ea"], [0, 2, "#f48f9b"], [15, 2, "#9fd48d"]].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="7.5" fill="${c}" ${pen(1.8)}/><circle cx="${a - 2}" cy="${b - 2}" r="2" fill="#fff"/>`).join(""));
  // Ice in a glass of water; beads: the water on the outside.
  const iceIn = `${[[-13, -8, 12], [10, -11, -14], [0, 12, 30]].map(([a, b, t]) => `<rect x="${a - 9}" y="${b - 9}" width="18" height="18" rx="4" fill="#eef8fe" stroke="#7fbfe6" stroke-width="2" transform="rotate(${t} ${a} ${b})"/>`).join("")}`;
  const beadsOut = [[-44, -8], [-41, 16], [-36, 40], [44, -12], [41, 12], [37, 36]].map(([a, b]) => at(a, b, 1.5, drops([[0, 0]]))).join("");
  const icyGlass = (x, y, s, wet) => glass(x, y, s, iceIn) + (wet ? at(x, y, s, beadsOut + `<ellipse cy="55" rx="40" ry="5" fill="#8fc9ee" opacity=".7"/>`) : "");
  // A cup upside down with a paper in it; wet: the water got in.
  function cupDown(x, y, s, wet) {
    return at(x, y, s, `<path d="M-27 28 L-20 -26 H20 L27 28Z" fill="${wet ? "#8fc9ee" : "#fff"}"/><path d="M-15 -20 Q-6 -26 2 -21 Q13 -26 16 -14 Q18 -3 9 0 Q-2 6 -11 1 Q-20 -6 -15 -20Z" fill="${wet ? "#9db7cc" : "#fff6d8"}" ${pen(2)}/><path d="M-9 -12 q7 5 15 -2 M-6 -4 q7 -5 13 0" fill="none" stroke="#a08c74" stroke-width="1.6" stroke-linecap="round"/>${wet ? drops([[-8, 12], [8, 14]]) : ""}<path d="M-27 28 L-20 -26 H20 L27 28" fill="none" ${pen(3)}/>`);
  }
  const balloonOf = (x, y, s, turn) => at(x, y, s, `<path d="M-6 40 H6 L4 30 H-4Z" fill="#e0564b" ${pen(2)}/><path d="M0 32 C-34 22 -36 -34 0 -36 C36 -34 34 22 0 32Z" fill="${RED}" ${pen(2.6)}/><path d="M-16 -14 q2 -10 10 -13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>${face(0, 0, 0.9)}`, turn);
  const puffs = (x, y, dir) => [[0, -12], [6, 0], [0, 12]].map(([a, b]) => `<path d="M${x + dir * a} ${y + b} h${dir * 18}" stroke="#8fc9ee" stroke-width="4" stroke-linecap="round"/>`).join("");
  const cubeOf = (x, y, s, turn) => at(x, y, s, `<rect x="-30" y="-18" width="44" height="44" rx="4" fill="#8fc3ea" ${pen(2.6)}/><path d="M-30 -18 L-16 -32 H28 L14 -18Z" fill="#b9dbf3" ${pen(2.6)}/><path d="M14 -18 L28 -32 V12 L14 26Z" fill="#6fa9d6" ${pen(2.6)}/>${face(-8, 4, 0.8)}`, turn);
  const slopeOf = (x1, y1, x2, y2) => `<path d="M${x1} ${y2} L${x2} ${y1} V${y2}Z" fill="#e0b98a" ${pen(3)}/>`;
  // The seesaw; dad: how far to the right he sits, tilt: degrees.
  const saw = (x, y, s, dad, tilt) => at(x, y, s, `<g transform="rotate(${tilt || 0})">${pic("girl", -100, -40, 74)}${pic("dad", dad, -40, 74)}<rect x="-132" y="-6" width="264" height="12" rx="6" fill="#f6c453" ${pen(2.6)}/></g><path d="M0 4 L20 40 H-20Z" fill="${RED}" ${pen(2.6)}/><path d="M-120 41 H120" stroke="#9fd48d" stroke-width="7" stroke-linecap="round"/>`);
  const pane = (x, y, w, h) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="5" fill="#bfe6f7" opacity=".5"/><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="5" fill="none" stroke="#6bb3e0" stroke-width="4"/><path d="M${x - w * 0.3} ${y - h * 0.1} l${w * 0.25} ${-h * 0.25} M${x - w * 0.28} ${y + h * 0.1} l${w * 0.4} ${-h * 0.4}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
  const cloudOf = (x, y, s, dark) => at(x, y, s, `<path d="M-40 20 a19 19 0 0 1 -3 -37 a25 25 0 0 1 40 -16 a23 23 0 0 1 38 13 a20 20 0 0 1 4 40Z" fill="${dark ? "#7b8496" : "#fff"}" ${pen(2.6)}/>${face(-2, 0, 1)}`);
  // Six legs or eight, seen from above.
  const bugLegs = (pairs, wide) => pairs.map(([y, dy]) => [-1, 1].map((d) => `<path d="M0 ${y} L${d * wide * 0.6} ${y + dy * 0.45} L${d * wide} ${y + dy}" fill="none" stroke="#4a3a2e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).join("")).join("");
  const BUG = {
    ant: (x, y, s) => at(x, y, s, `${bugLegs([[-6, -20], [0, 4], [6, 24]], 36)}<path d="M-5 -38 L-14 -52 M5 -38 L14 -52" stroke="#4a3a2e" stroke-width="3.4" stroke-linecap="round"/><ellipse cy="26" rx="15" ry="19" fill="#8b5e4a" ${pen(2.4)}/><ellipse cy="0" rx="8" ry="10" fill="#8b5e4a" ${pen(2.2)}/><circle cy="-26" r="15" fill="#a8745c" ${pen(2.4)}/>${face(0, -28, 0.75)}`),
    ladybug: (x, y, s) => at(x, y, s, `${bugLegs([[-10, -16], [4, 2], [18, 18]], 42)}<path d="M-5 -36 L-12 -48 M5 -36 L12 -48" stroke="#4a3a2e" stroke-width="3.2" stroke-linecap="round"/><path d="M-19 -20 a19 17 0 0 1 38 0Z" fill="#5d4436" ${pen(2.4)}/><circle cx="-7" cy="-27" r="3" fill="#fff"/><circle cx="7" cy="-27" r="3" fill="#fff"/><ellipse cy="8" rx="29" ry="30" fill="${RED}" ${pen(2.6)}/><path d="M0 -22 V38" ${pen(2.4)}/>${[[-14, -4], [14, -4], [-15, 16], [15, 16]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5" fill="#5d4436"/>`).join("")}`),
    spider: (x, y, s) => at(x, y, s, `${bugLegs([[-10, -30], [-4, -10], [4, 12], [10, 32]], 46)}<ellipse cy="18" rx="20" ry="22" fill="#b79be0" ${pen(2.6)}/><circle cy="-14" r="16" fill="#cbb5ee" ${pen(2.6)}/>${face(0, -15, 0.8)}`),
  };
  const bigLeaf = (x, y, s) => at(x, y, s, `<path d="M-88 34 C-80 -48 10 -66 92 -36 C80 42 0 66 -88 34Z" fill="#9fd48d" ${pen(2.6)}/><path d="M-88 34 C-30 22 30 -4 74 -28 M-40 20 L-34 -16 M-4 10 L4 -28 M-20 14 L0 38 M20 -2 L44 16" fill="none" stroke="#7cba6b" stroke-width="3" stroke-linecap="round"/>`);
  const crackEgg = (x, y, w) => pic("one-egg", x, y, w) + at(x, y, round(w / 100), `<path d="M-30 6 l10 -9 9 11 11 -12 10 12 10 -10 10 8" fill="none" ${pen(3)}/>`);
  // A plant in a pot that leans dx to the side.
  const pottedLean = (x, y, s, dx) => at(x, y, s, `${twice(`M0 14 C0 -10 ${dx * 0.3} -20 ${dx} -36`, "#9fd48d", 8, 4)}${[[0.12, -6, -1], [0.3, -16, 1], [1, -36, -1], [1, -36, 1]].map(([k, b, d]) => `<path d="M${round(dx * k)} ${b} q${d * 8} -14 ${d * 24} -10 q${-d * 4} 15 ${-d * 24} 10z" fill="#9fd48d" ${pen(2)}/>`).join("")}<path d="M-22 12 H22 L16 44 H-16Z" fill="#e08a5f" ${pen(2.6)}/><path d="M-25 12 H25" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/><path d="M-25 12 H25" stroke="#e08a5f" stroke-width="4" stroke-linecap="round"/>`);
  const daisyOf = (x, y, s, color) => at(x, y, s, `${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cy="-19" rx="8.5" ry="14" fill="${color}" ${pen(2)} transform="rotate(${a})"/>`).join("")}<circle r="10" fill="#f6c453" ${pen(2.2)}/>`);
  const inkGlass = (x, y, s, color) => at(x, y, s, `${twice("M0 -40 V34", "#7cc06a", 8, 4)}<path d="M-24 -6 H24 L20 40 a5 5 0 0 1 -5 4 H-15 a5 5 0 0 1 -5 -4Z" fill="#4f86d9" opacity=".6"/><path d="M-28 -20 L-21 40 a6 6 0 0 0 6 5 H15 a6 6 0 0 0 6 -5 L28 -20" fill="none" ${pen(2.8)}/>`) + daisyOf(x, y - 58 * s, round(0.95 * s), color);
  const drumOf = (x, y, s) => at(x, y, s, `<path d="M-52 -14 V28 A52 15 0 0 0 52 28 V-14Z" fill="${RED}" ${pen(2.8)}/><path d="M-52 26 L-36 -2 L-18 38 L0 2 L18 38 L36 -2 L52 26" fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"/><ellipse cy="-14" rx="52" ry="15" fill="#fff6e6" ${pen(2.8)}/>`);
  const grains = (list) => list.map(([a, b, t]) => `<ellipse cx="${a}" cy="${b}" rx="6" ry="3.2" transform="rotate(${t || 0} ${a} ${b})" fill="#fffef9" stroke="#a08c74" stroke-width="1.8"/>`).join("");
  const stickOf = (x, y, s, turn) => at(x, y, s, `<path d="M0 0 L46 -46" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M0 0 L46 -46" stroke="#e0b98a" stroke-width="4.5" stroke-linecap="round"/><circle r="8" fill="#fff6e6" ${pen(2.4)}/>`, turn);
  const blindKid = (x, y, s) => at(x, y, s, kidHead("") + `<path d="M-17.5 -7 Q0 -3 17.5 -7 V3 Q0 7 -17.5 3Z" fill="#8fc3ea" ${pen(1.6)}/><path d="M17 -2 l10 -6 M17 -2 l10 6" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round"/><path d="M-4 10 q4 3 8 0" stroke="#4a3a32" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);
  // A smile seen close, with one tooth gone; fresh: how much of the new one is there (0 to 1).
  const smileOf = (x, y, s, fresh) => at(x, y, s, `<path d="M-62 -22 Q0 -40 62 -22 Q56 42 0 42 Q-56 42 -62 -22Z" fill="#a8423f" stroke="#e27a72" stroke-width="9" stroke-linejoin="round"/><path d="M-26 34 Q0 14 26 34 Q0 44 -26 34Z" fill="#f2948b"/>`
    + `${[-46, -23, 23, 46].map((a) => `<rect x="${a - 11}" y="-26" width="21" height="${Math.abs(a) > 30 ? 21 : 27}" rx="6" fill="#fff" ${pen(1.8)}/>`).join("")}<path d="M-60 -24 Q0 -42 60 -24" fill="none" stroke="#f2948b" stroke-width="9" stroke-linecap="round"/>${fresh || ""}`);
  // A child who has lost a milk tooth.
  const toothlessKid = (x, y, s) => at(x, y, s, kidHead(`<path d="M-9 4 Q0 2 9 4 Q8 13 0 13 Q-8 13 -9 4Z" fill="#a8423f" stroke="#e27a72" stroke-width="1.4" stroke-linejoin="round"/>${[-7.6, -4.4, 2, 5.2].map((a) => `<rect x="${a}" y="3.6" width="2.8" height="3.8" rx=".9" fill="#fff" stroke="${LINE}" stroke-width=".4"/>`).join("")}`));
  const newTooth = (h) => `<rect x="-10.5" y="-28" width="21" height="${h}" rx="5" fill="#fff" ${pen(1.8)}/><path d="M-10 -31 H10" stroke="#f2948b" stroke-width="8" stroke-linecap="round"/>`;

  const smoke = (x, y, s) => at(x, y, s, `<path d="M-30 20 a16 16 0 0 1 -2 -31 a21 21 0 0 1 34 -13 a19 19 0 0 1 31 11 a17 17 0 0 1 3 33Z" fill="#a7abb3" stroke="#868b95" stroke-width="2.4"/><path d="M-14 2 q8 -10 17 -2 M8 8 q7 -9 14 -2" fill="none" stroke="#868b95" stroke-width="2.6" stroke-linecap="round"/>`);
  const bagOf = (x, y, s) => at(x, y, s, `<path d="M-6 -20 C-34 -8 -32 30 0 30 C32 30 34 -8 6 -20 L12 -32 H-12Z" fill="#6b7685" ${pen(2.6)}/><path d="M-9 -20 H9" stroke="#f48f9b" stroke-width="6" stroke-linecap="round"/><path d="M-14 0 q2 -8 9 -11" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`);
  const peelOf = (x, y, s) => at(x, y, s, `<path d="M-4 -30 C-6 -8 -34 -2 -44 18 C-26 20 -10 14 0 2 C4 20 2 30 -6 40 C14 38 22 20 12 0 C24 10 34 12 46 8 C36 -8 12 -6 6 -30Z" fill="#fbe18a" ${pen(2.6)}/><path d="M-6 -30 h13 v-9 h-13z" fill="#8b6246" ${pen(2)}/><path d="M0 -20 C0 -6 -20 4 -32 14 M4 -4 C10 12 10 22 4 32" stroke="#d9b03e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  // The bin for food scraps: an apple core, a peel and a fish bone on it, for a child who cannot read.
  const scrapsBin = (x, y, s) => at(x, y, s, `${at(-16, -34, 0.42, `<path d="M-14 -24 Q0 -16 14 -24 Q4 0 14 26 Q0 18 -14 26 Q-4 0 -14 -24Z" fill="#fff4cf" ${pen(4)}/>`, -15)}${peelOf(14, -34, 0.45)}<path d="M-34 -22 H34 L28 38 a6 6 0 0 1 -6 6 H-22 a6 6 0 0 1 -6 -6Z" fill="#c98d5b" ${pen(2.8)}/><path d="M-38 -22 H38" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M-38 -22 H38" stroke="#e0b98a" stroke-width="4.5" stroke-linecap="round"/><path d="M-14 12 H12 M-6 4 V20 M2 5 V19 M12 12 l9 -7 v14z" stroke="#fff" stroke-width="3" fill="#fff" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-17" cy="12" r="5" fill="#fff"/>`);
  // The other bin: a tissue and a torn wrapper, no food.
  const dustbin = (x, y, s) => at(x, y, s, `${usedTissue(-12, -34, 0.5)}<path d="M8 -44 l20 6 -4 20 -20 -4z" fill="#b79be0" ${pen(2.2)}/><path d="M-32 -22 H32 L26 40 a6 6 0 0 1 -6 5 H-20 a6 6 0 0 1 -6 -5Z" fill="#9aa5b3" ${pen(2.8)}/><path d="M-12 -8 L-9 32 M12 -8 L9 32 M0 -8 V32" stroke="#7f8a99" stroke-width="3" stroke-linecap="round"/><path d="M-36 -22 H36" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M-36 -22 H36" stroke="#c3cbd5" stroke-width="4.5" stroke-linecap="round"/>`);
  // The open door of the train: the inside is dark; people walk out (dir 1) or in (-1).
  const trainDoor = (x, y) => at(x, y, 1, `<rect x="-172" y="-64" width="206" height="128" fill="#dfe7ee" ${pen(2.6)}/><path d="M-172 40 H34" stroke="#5b9fe0" stroke-width="8"/><rect x="-160" y="-46" width="46" height="46" rx="8" fill="#bfe3f7" ${pen(2.2)}/><rect x="-98" y="-54" width="104" height="116" rx="4" fill="#59606e" ${pen(2.8)}/><path d="M-90 -54 V62 M-2 -54 V62" stroke="#c4cfd9" stroke-width="9"/>`);
  const truckRoad = (inner) => `<rect x="-400" y="42" width="1200" height="300" fill="#a9b1bd"/><path d="M-400 42 H800" stroke="#fff" stroke-width="5"/>${inner}`;
  // The truck from above, turning: its back wheels cut the corner.
  const turningTruck = () => `<rect x="-400" y="-300" width="1200" height="900" fill="#a9b1bd"/><path d="M-400 96 H96 Q124 96 124 68 V-300 H-400Z" fill="#d6ecc6" stroke="#fff" stroke-width="5"/>`
    + `<path d="M130 146 Q176 118 180 6" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="9 8"/><path d="M96 96 Q124 96 124 68 V8 Q168 60 128 128 L70 120 Z" fill="#ff8a7a" opacity=".55"/>`
    + at(218, 72, 1, `<rect x="-22" y="-8" width="46" height="80" rx="5" fill="#f6c453" ${pen(2.8)}/><rect x="-20" y="-44" width="42" height="33" rx="8" fill="#5b9fe0" ${pen(2.8)}/><path d="M-13 -36 H15" stroke="#d6eefb" stroke-width="8" stroke-linecap="round"/><path d="M1 2 V62" stroke="#d9a02e" stroke-width="3"/>`, -28);
  const envelope = (x, y, w) => pic("envelope", x, y, w);
  const drawnSheet = (x, y, s) => at(x, y, s, `<path d="M-36 -44 H24 L38 -30 V44 H-36Z" fill="#fff" ${pen(2.6)}/><path d="M24 -44 V-30 H38" fill="#efe7db" ${pen(2.2)}/><circle cx="-18" cy="-24" r="8" fill="#f9d04b"/><path d="M-22 22 L0 -2 L22 22 V36 H-22Z" fill="#f48f9b" ${pen(2)}/><path d="M-5 36 V22 H6 V36" fill="#fff6e6" ${pen(1.8)}/>`);
  const saltHeap = (x, y, s) => at(x, y, s, `<path d="M-40 16 Q-18 -26 0 -26 Q18 -26 40 16Z" fill="#fff" ${pen(2.6)}/><path d="M-16 4 l4 -4 M2 -8 l4 -4 M12 6 l4 -4 M-4 8 l3 -3" stroke="#b9c3d0" stroke-width="2.4" stroke-linecap="round"/>`);
  const saltPan = (x, y, s) => at(x, y, s, `<path d="M-52 24 L-34 -14 H34 L52 24Z" fill="#8fc9ee" ${pen(2.8)}/><path d="M0 -14 V24 M-43 5 H43" ${pen(2.4)}/>`);
  // A finger on the lips.
  const hush = (x, y, s) => at(x, y, s, `<path d="M-15 46 C-17 22 -10 16 0 16 C12 16 17 24 14 46Z" fill="#f6c453" ${pen()}/>${kidHead('<circle cx="0" cy="8" r="2.4" fill="#c9593a"/>')}${twice("M15 34 L5 20", SKIN, 9, 5)}${twice("M4 20 L1 5", SKIN, 6.5, 3)}`);
  const cleanHand = (x, y, w) => pic("hand", x, y, w);
  const germ = (x, y, s, color) => at(x, y, s, `${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -9 V-15" stroke="${color}" stroke-width="3.4" stroke-linecap="round" transform="rotate(${a})"/>`).join("")}<circle r="10" fill="${color}" ${pen(1.6)}/><circle cx="-3.4" cy="-1" r="1.7" fill="#4a3a32"/><circle cx="3.4" cy="-1" r="1.7" fill="#4a3a32"/><path d="M-3 5 q3 -3 6 0" stroke="#4a3a32" stroke-width="1.4" fill="none"/>`);
  const germsOn = (x, y, s) => at(x, y, s, germ(-6, -28, 0.8, "#9fd48d") + germ(12, -22, 0.62, "#f48f9b") + germ(0, 2, 0.85, "#b79be0") + germ(18, 8, 0.7, "#9fd48d") + germ(-16, -4, 0.6, "#f6c453") + germ(6, 24, 0.62, "#f48f9b"));
  const gusts = (list) => list.map(([x, y, w]) => `<path d="M${x} ${y} h${w} q11 0 9 -10" stroke="#6bb3e0" stroke-width="4" fill="none" stroke-linecap="round"/>`).join("");
  const balcony = (x, y, w) => `<path d="M${x - w / 2} ${y} H${x + w / 2} M${x - w / 2} ${y + 34} H${x + w / 2}" stroke="#7f8a99" stroke-width="7" stroke-linecap="round"/>${Array.from({ length: Math.floor(w / 16) }, (_, i) => `<path d="M${round(x - w / 2 + 8 + i * 16)} ${y} v34" stroke="#7f8a99" stroke-width="4"/>`).join("")}`;
  const roomOf = (x, y, s, inner) => at(x, y, s, `<path d="M-46 -8 L0 -48 L46 -8 V46 H-46Z" fill="#fff6e6" ${pen(3)}/><path d="M-54 -4 L0 -50 L54 -4" fill="none" stroke="${LINE}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M-54 -4 L0 -50 L54 -4" fill="none" stroke="${RED}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${inner}`);

  // ---------- the questions ----------
  // pet: the child's own pet, who blows the bubbles.
  // ---------- 心情, 上學, 朋友: the children ----------
  // The same few children in every question, told apart by hair and shirt: me (yellow, the one who
  // plays), 小美 (mei), 小安 and other classmates (an), 弟弟 (bro).
  const DOTS = '<circle cx="-6" cy="0" r="1.9" fill="#4a3a32"/><circle cx="6" cy="0" r="1.9" fill="#4a3a32"/>';
  const ink = (d, w) => `<path d="${d}" stroke="#4a3a32" stroke-width="${w || 1.8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const PINK = '<ellipse cx="-10.5" cy="5" rx="2.8" ry="1.8" fill="#f7a8a8"/><ellipse cx="10.5" cy="5" rx="2.8" ry="1.8" fill="#f7a8a8"/>';
  const tear = (x, y) => `<path d="M${x} ${y} q-3.4 5 0 6.6 q3.4 -1.6 0 -6.6z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="1"/>`;
  const MOOD = {
    smile: PINK + DOTS + SMILE,
    happy: PINK + ink("M-9 1 q3 -4 6 0 M3 1 q3 -4 6 0") + `<path d="M-5 5 h10 q-1 7 -5 7 t-5 -7z" fill="#c9593a" stroke="#4a3a32" stroke-width="1.4" stroke-linejoin="round"/>`,
    calm: PINK + DOTS + ink("M-3 7 h6"),
    sad: DOTS + ink("M-10 -4 l5 -2 M10 -4 l-5 -2 M-4 9 q4 -4 8 0") + tear(9, 3),
    cry: ink("M-9 0 q3 3 6 0 M3 0 q3 3 6 0") + `<ellipse cx="0" cy="8" rx="3.6" ry="3.2" fill="#c9593a"/>` + tear(-9, 3) + tear(9, 3),
    worry: DOTS + ink("M-10 -5 l5 -2 M10 -5 l-5 -2") + WORRY,
    angry: DOTS + ink("M-10 -6 l6 3 M10 -6 l-6 3 M-4 8 q4 -3 8 0", 2),
    shout: DOTS + ink("M-10 -6 l5 2 M10 -6 l-5 2") + '<ellipse cx="0" cy="7.5" rx="5" ry="4.8" fill="#c9593a" stroke="#4a3a32" stroke-width="1.2"/>',
    sleepy: PINK + ink("M-9 1 q3 3 6 0 M3 1 q3 3 6 0") + '<ellipse cx="0" cy="8" rx="2.4" ry="2" fill="#c9593a"/>',
    hurt: ink("M-9 -3 l5 3 l-5 3 M9 -3 l-5 3 l5 3 M-5 9 q2.5 -3 5 0 t5 0"),
    rest: PINK + ink("M-9 1 q3 3 6 0 M3 1 q3 3 6 0") + SMILE,
  };
  const WHO = {
    me: { shirt: "#f6c453", hair: HAIR, cut: "M-17 -1 C-19 -24 19 -24 17 -1 C10 -9 -10 -9 -17 -1Z" },
    mei: { shirt: "#f7a1bd", hair: "#4c3a34", cut: "M-17 0 C-20 -25 20 -25 17 0 C13 -8 6 -10 0 -9 C-6 -10 -13 -8 -17 0Z", tails: true },
    an: { shirt: "#8fc3ea", hair: "#9a6440", cut: "M-18 6 C-22 -27 22 -27 18 6 L13 -3 C6 -7 -6 -7 -13 -3Z" },
    bro: { shirt: "#9fd48d", hair: HAIR, cut: "M-16 -5 C-16 -23 -4 -20 1 -27 C1 -21 16 -22 16 -5 C8 -10 -8 -10 -16 -5Z" },
  };
  function headOf(who, mood) {
    const { hair, cut, tails } = WHO[who];
    const tail = tails ? [-1, 1].map((d) => `<path d="M${d * 15} -6 C${d * 28} -14 ${d * 30} 8 ${d * 22} 14 C${d * 18} 8 ${d * 17} 2 ${d * 15} -6Z" fill="${hair}" ${pen(2)}/><circle cx="${d * 16}" cy="-6" r="3.2" fill="${RED}" ${pen(1.4)}/>`).join("") : "";
    return `${tail}<circle r="17" fill="${SKIN}" ${pen()}/>${MOOD[mood || "smile"]}<path d="${cut}" fill="${hair}" ${pen(2)}/>`;
  }
  // how: mood; l, r: where the hands are (from the middle of the head); sit; back (seen from behind);
  // tilt: leaning.
  function child(who, x, y, s, how) {
    const o = how || {};
    const { shirt, hair } = WHO[who];
    const arm = (side, hand) => {
      const [hx, hy] = hand || [side * 19, 37];
      return `<path d="M${side * 10} 22 L${hx} ${hy}" stroke="${LINE}" stroke-width="9.5" fill="none" stroke-linecap="round"/><path d="M${side * 10} 22 L${round(side * 10 + (hx - side * 10) * 0.5)} ${round(22 + (hy - 22) * 0.5)}" stroke="${shirt}" stroke-width="5.6" fill="none" stroke-linecap="round"/><path d="M${round(side * 10 + (hx - side * 10) * 0.6)} ${round(22 + (hy - 22) * 0.6)} L${hx} ${hy}" stroke="${SKIN}" stroke-width="5.6" fill="none" stroke-linecap="round"/>`;
    };
    const legs = o.sit ? twice("M-6 45 H20 M4 48 H28", SKIN, 11, 6.5) : o.run ? twice("M-6 44 L-17 55 M6 44 L17 57", SKIN, 9, 5) : twice(o.legs || "M-7 44 V60 M7 44 V60", SKIN, 9, 5);
    const body = `<path d="M-14 47 L-11 16 H11 L14 47Z" fill="${shirt}" ${pen()}/>`;
    const head = o.back ? `${WHO[who].tails ? headOf(who, "smile") : ""}<circle r="17.5" fill="${hair}" ${pen()}/><path d="M-6 13 q6 4 12 0" stroke="${SKIN}" stroke-width="4" fill="none"/>` : headOf(who, o.mood);
    return at(x, y, s, `${legs}${o.behind ? arm(-1, o.l) + arm(1, o.r) + body : body + arm(-1, o.l) + arm(1, o.r)}${head}`, o.tilt);
  }
  // What somebody says or thinks, as a picture. side: where the mouth is (-1 left below, 1 right below).
  function says(x, y, w, h, inner, side, thinks) {
    const d = side || -1;
    const tail = thinks
      ? `<circle cx="${d * w * 0.34}" cy="${h / 2 + 5}" r="3.6" fill="#fff" ${pen(1.8)}/><circle cx="${d * w * 0.46}" cy="${h / 2 + 12}" r="2.2" fill="#fff" ${pen(1.6)}/>`
      : `<path d="M${d * w * 0.12} ${h / 2 - 1.5} L${d * w * 0.42} ${h / 2 + 11} L${d * w * 0.36} ${h / 2 - 1.5}" fill="#fff" ${pen(2)}/>`;
    return at(x, y, 1, `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.32}" fill="#fff" ${pen(2)}/>${tail}${inner}`);
  }
  const heart = (x, y, s) => at(x, y, s, `<path d="M0 9 C-16 -2 -9 -13 0 -5 C9 -13 16 -2 0 9Z" fill="#f48f9b" ${pen(2)}/>`);
  const ask = (x, y, s) => at(x, y, s, '<path d="M-6 -5 q0 -8 6.5 -8 q6.5 0 6.5 6 q0 5 -6.5 7 v3" fill="none" stroke="#d9921a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx=".4" cy="9" r="2.6" fill="#d9921a"/>');
  const bang = (x, y, s) => at(x, y, s, `<path d="M0 -15 L4 -5 L14 -9 L8 0 L15 7 L5 6 L1 16 L-4 6 L-14 9 L-8 0 L-14 -8 L-4 -5Z" fill="${YELLOW}" stroke="#e8894a" stroke-width="2.2" stroke-linejoin="round"/>`);
  // Lines of a loud voice (d: 1 to the right), and lines behind something fast.
  const loud = (x, y, d, s) => at(x, y, s || 1, `<path d="M0 -9 L${d * 13} -15 M2 0 H${d * 17} M0 9 L${d * 13} 15" stroke="#e8694a" stroke-width="4" stroke-linecap="round" fill="none"/>`);
  const dash = (x, y, d, s) => at(x, y, s || 1, `<path d="M0 -10 h${d * 16} M${d * 3} 0 h${d * 18} M0 10 h${d * 14}" stroke="#8fc3ea" stroke-width="3.6" stroke-linecap="round"/>`);
  const block = (x, y, w, fill, turn) => at(x, y, 1, `<rect x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" rx="3" fill="${fill}" ${pen(2.2)}/><circle r="${w * 0.2}" fill="#fff" opacity=".75"/>`, turn);
  const blockTower = (x, y, w) => block(x - w * 0.54, y, w, RED) + block(x + w * 0.54, y, w, "#8fc3ea") + block(x, y - w, w, "#9fd48d");
  const toyCar = (x, y, w) => pic("car", x, y, w);
  const football = (x, y, w) => pic("rubber-ball", x, y, w);
  // A notebook lying open, nothing written in it and no pencil by it (the picture "notebook" has a pencil on it).
  const openBook = (x, y, s) => at(x, y, s, `<path d="M0 -9 Q-14 -16 -28 -10 V9 Q-14 4 0 10 Q14 4 28 9 V-10 Q14 -16 0 -9Z" fill="#fff" ${pen(2.4)}/><path d="M0 -9 V10" ${pen(2)}/><path d="M-22 -5 q8 -3 16 0 M-22 1 q8 -3 16 0 M6 -5 q8 -3 16 0 M6 1 q8 -3 16 0" stroke="#bcd9ee" stroke-width="1.8" fill="none" stroke-linecap="round"/>`);
  const deskOf = (x, y, w) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="8" rx="3" fill="#e0a86c" ${pen(2.2)}/><path d="M${x - w / 2 + 6} ${y + 8} v20 M${x + w / 2 - 6} ${y + 8} v20" ${pen(3.4)}/>`;
  // Shards of the pot, with the plant lying beside them.
  const brokenPot = (x, y, s) => at(x, y, s, `<ellipse cx="0" cy="17" rx="40" ry="7" fill="#b98a62"/><g transform="translate(16,-2) rotate(72)"><path d="M0 12 C-2 0 -14 -6 -20 -18 C-6 -16 0 -8 2 0 C2 -14 6 -24 14 -28 C16 -14 10 -2 4 6 C12 0 20 0 26 4 C20 12 12 14 4 13Z" fill="#7cc06a" ${pen(2.2)}/></g><path d="M-36 16 L-32 -4 L-20 2 L-14 16Z M-10 17 L-4 6 L6 17Z M22 17 L26 6 L38 10 L36 17Z" fill="${CLAY}" ${pen(2.2)}/>`);
  const table = (x, y, w) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="9" rx="4" fill="#e0a86c" ${pen(2.4)}/><path d="M${x - w / 2 + 9} ${y + 9} v34 M${x + w / 2 - 9} ${y + 9} v34" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/><path d="M${x - w / 2 + 9} ${y + 9} v34 M${x + w / 2 - 9} ${y + 9} v34" stroke="#e0a86c" stroke-width="4" stroke-linecap="round"/>`;
  // The quilt somebody hides under.
  const under = (x, y, s, inner) => at(x, y, s, `${inner || ""}<path d="M-56 40 C-60 -4 -30 -26 2 -26 C36 -26 60 -2 56 40Z" fill="#f7b7c8" ${pen(2.8)}/><path d="M-40 6 q10 10 20 0 t20 0 t20 0 t18 0 M-50 26 q12 9 24 0 t24 0 t24 0 t24 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`);
  // What more than one question has as a guess. They are small scenes for a card of 107 x 134.
  const pushes = (who) => child("me", -24, -14, 0.92, { mood: "angry", l: [12, 26], r: [30, 22], tilt: 6 }) + child(who || "an", 27, -8, 0.88, { mood: "worry", tilt: 16 }) + dash(-46, 24, 1, 0.01) + `<path d="M10 -40 l5 -8 M20 -44 l0 -9 M2 -33 l-1 -9" stroke="#e8694a" stroke-width="3.4" stroke-linecap="round"/>`;
  const shouts = (who) => child("me", -28, -10, 0.92, { mood: "shout" }) + loud(-6, -8, 1, 0.8) + child(who || "an", 31, -8, 0.84, { mood: "worry", l: [-16, 6], r: [16, 6] });
  const pulls = (who) => child("me", -29, -8, 0.88, { mood: "calm", r: [31, 26], l: [22, 34], tilt: -8 }) + child(who || "an", 29, -8, 0.88, { mood: "worry", l: [-33, 26], tilt: -10 }) + arrow(8, 56, -14, 56, 4);
  const runner = (x, y, s) => at(x, y, s, dash(-48, 4, 1, 1) + child("me", 8, -18, 1.02, { mood: "calm", run: true, l: [-24, 28], r: [24, 24], tilt: 10 }));
  const runsOff = () => runner(0, 0, 1);
  const asks = (inner) => child("me", -28, 10, 0.86, { r: [22, 24] }) + child("an", 30, 10, 0.86) + says(-6, -44, 66, 34, inner, -1);
  const teacherAnd = (inner) => pic("teacher", 18, 14, 92) + child("me", -33, 18, 0.72, { r: [20, 8] }) + says(-20, -42, 58, 34, inner, -1);
  // Somebody laughing at another child.
  const haha = (x, y) => `<path d="M${x - 9} ${y - 8} q5 4 0 8 M${x} ${y - 11} q6 5 0 11 M${x + 10} ${y - 13} q7 6 0 13" stroke="#e8694a" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  const PLAYS = () => child("an", -10, -8, 1.02, { mood: "happy", l: [-24, 8], r: [24, 8] }) + football(31, 36, 38);

  // A doll, not a live animal: a bow under the chin.
  const plush = (animal, x, y, s) => animal + at(x, y, s, `<path d="M0 0 L-14 -8 Q-17 0 -14 8Z M0 0 L14 -8 Q17 0 14 8Z" fill="${RED}" ${pen(2.2)}/><circle r="4.5" fill="${RED}" ${pen(2.2)}/>`);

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
      stage: () => bottle(187, 217, 1.25, clip(0, 40, 0.7)),
      guess: { straw: () => pic("straw", 0, 0, 92), magnet: () => magnet(0, 0, 1.35), sticker: () => pic("stickers", 0, 0, 92) },
      reveal: () => bottle(160, 78, 1.25, move("ex-slide", clip(22, 4, 0.7, -80), 0.6, 0, 28)) + move("ex-slide", magnet(230, 80, 1, 90), 0.6, 0, 35) + move("ex-show", arrow(302, 104, 302, 48), 0.4),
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
    // ---------- 自然, the second half ----------
    choco: {
      stage: () => `<rect x="-400" y="-100" width="1200" height="700" fill="#fff6d8"/>${pic("sun", 187, 198, 118)}<path d="M60 276 H314" stroke="#e0b98a" stroke-width="12" stroke-linecap="round"/>`,
      guess: { chocolate: () => pic("chocolate", 0, 0, 100), stone: () => stone(0, 0, 1.6), marbles: () => pic("marbles", 0, 0, 100) },
      reveal: () => pic("sun", 62, 42, 66) + move("ex-spread", `<path d="M44 112 Q36 94 62 92 Q84 74 112 86 Q142 84 144 104 Q160 124 126 128 Q84 138 56 130 Q34 128 44 112Z" fill="#8a5a3c" ${pen(2.8)}/><path d="M66 104 q14 -9 28 -4" stroke="#c49272" stroke-width="5" fill="none" stroke-linecap="round"/>${face(100, 110, 0.9)}`, 0.3)
        + move("ex-show", arrow(168, 84, 192, 84), 1.5) + move("ex-show", pic("fridge", 234, 78, 84), 1.7) + move("ex-show", arrow(270, 84, 284, 84, 4), 2.3) + move("ex-pop", pic("chocolate", 322, 80, 70), 2.5),
    },
    icecup: {
      stage: () => pic("ice-cubes", 84, 218, 104) + arrow(140, 214, 166, 214) + icyGlass(244, 214, 1.12),
      guess: { dry: () => icyGlass(0, -2, 1), drops: () => icyGlass(0, -2, 1, true) },
      reveal: () => icyGlass(187, 74, 1.12) + [[70, 40], [92, 78], [66, 110], [306, 38], [284, 76], [310, 112]].map(([a, b], i) => move("ex-gone", `<circle cx="${a}" cy="${b}" r="4" fill="#b9dff5"/>`, 0.9 + i * 0.1)).join("")
        + move("ex-show", arrow(92, 74, 122, 74) + arrow(282, 74, 252, 74), 0.4) + move("ex-pop", at(187, 74, 1.12, beadsOut), 1.3),
    },
    sugar: {
      stage: () => glass(166, 216, 1.2) + pic("spoon", 214, 178, 78) + `<path d="M140 226 q26 16 52 0 M188 218 l5 8 -10 2" stroke="#5aa9dc" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
      guess: { sugar: () => sugars(0, 0, 1.5), sand: () => sandHeap(0, 2, 1.5), marbles: () => beadPile(0, 0, 1.7) },
      reveal: () => [[76, move("ex-gone", sugars(0, 28, 0.8), 0.9)], [187, sandHeap(0, 37, 0.95)], [298, beadPile(0, 38, 0.9)]].map(([a, thing]) => glass(a, 76, 1.05, thing)).join("") + move("ex-pop", [[52, 24], [102, 20], [78, 12]].map(([a, b]) => `<path d="M${a} ${b - 7} l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#f6c453"/>`).join(""), 1.4),
    },
    dive: {
      stage: () => cupDown(104, 196, 0.95) + arrow(152, 214, 180, 214) + tank(206, 176, 136, 100, 0.3) + arrow(274, 152, 274, 196),
      guess: { wet: () => tank(-62, -56, 124, 112, 0.24) + cupDown(0, 12, 1, true), dry: () => tank(-62, -56, 124, 112, 0.24) + cupDown(0, 12, 1) },
      reveal: () => tank(96, 10, 182, 132, 0.26) + move("ex-slide", cupDown(187, 88, 1.25), 0.3, 0, -56) + move("ex-show", [[172, 110], [198, 106], [186, 116]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.4" fill="none" stroke="#8fc9ee" stroke-width="2"/>`).join("") + arrow(118, 96, 146, 96, 4) + arrow(256, 96, 228, 96, 4), 1.4),
    },
    balloon: {
      stage: () => pic("boy", 118, 224, 112) + balloonOf(174, 192, 1.2, 30),
      guess: {
        fly: () => `<path d="M-42 44 C-34 14 -14 40 -6 18" fill="none" stroke="#8fc9ee" stroke-width="4" stroke-dasharray="3 8" stroke-linecap="round"/>${balloonOf(14, -16, 0.82, 40)}${puffs(-18, 28, -1)}`,
        fall: () => `<path d="M-46 44 H46" stroke="#9fd48d" stroke-width="7" stroke-linecap="round"/>${balloonOf(0, -2, 0.98)}${arrow(-38, -34, -38, -4, 4)}`,
        pop: () => `<path d="M0 -44 L10 -18 L36 -28 L24 -2 L44 16 L16 16 L12 42 L-6 20 L-32 32 L-22 6 L-44 -10 L-16 -14Z" fill="#fff0c4" stroke="${GOLD}" stroke-width="4" stroke-linejoin="round"/><path d="M-12 -8 q10 -10 18 2 q-6 8 -18 -2z M2 12 q12 -4 12 8 q-10 4 -12 -8z" fill="${RED}" ${pen(1.8)}/>`,
      },
      reveal: () => pic("boy", 66, 92, 92) + `<path d="M112 108 C150 60 170 130 206 92 C224 74 240 72 262 66" fill="none" stroke="#8fc9ee" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>${move("ex-slide", balloonOf(300, 48, 0.95, 62) + puffs(258, 72, -1), 0.3, -170, 50)}`,
    },
    ramp: {
      stage: () => slopeOf(66, 166, 312, 278) + arrow(214, 176, 128, 214, 6),
      guess: { ball: () => pic("ball", 0, 0, 92), block: () => cubeOf(2, 2, 1.1), book: () => pic("book", 0, 0, 96) },
      reveal: () => slopeOf(100, 56, 330, 140) + cubeOf(298, 48, 0.62, -20) + at(238, 71, 1, `<g transform="rotate(-20)">${pic("book", 0, 0, 54)}</g>`) + move("ex-slide", pic("ball", 62, 112, 58), 0.4, 126, -56) + move("ex-show", `<path d="M96 92 h18 M100 106 h22" stroke="#8fc9ee" stroke-width="4" stroke-linecap="round"/>`, 1.3),
    },
    seesaw: {
      guess: { end: () => saw(0, 22, 0.95, 106), near: () => saw(0, 22, 0.95, 46) },
      reveal: () => saw(98, 90, 0.6, 106, 13) + move("ex-show", arrow(182, 76, 200, 76), 0.7) + move("ex-pop", saw(278, 90, 0.6, 46), 1) + move("ex-show", arrow(342, 34, 316, 34, 4), 1.6),
    },
    through: {
      stage: () => pic("boy", 76, 216, 108) + `<path d="M116 200 H142" stroke="${GOLD}" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/>` + question(152, 162, 78, 102) + pic("cat", 290, 218, 108),
      guess: { glass: () => pane(0, 0, 78, 92), door: () => pic("opp-closed", 0, 0, 108), box: () => pic("cardboard-box", 0, 0, 98) },
      reveal: () => pic("cat", 76, 82, 88) + move("ex-show", pane(76, 78, 94, 118), 0.2) + pic("cat", 194, 88, 74) + move("ex-show", pic("opp-closed", 187, 78, 128), 0.2) + pic("cat", 306, 82, 74) + move("ex-show", pic("cardboard-box", 298, 80, 116), 0.2) + move("ex-pop", `<circle cx="116" cy="22" r="13" fill="#7cc06a" ${pen(2)}/><path d="M110 22 l4 5 8 -9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`, 1),
    },
    moon: {
      guess: {
        same: () => night() + [-104, 0, 104].map((a) => moonOf("full", a, 0, 38)).join(""),
        change: () => night() + moonOf("thin", -104, 0, 38) + moonOf("half", 0, 0, 38) + moonOf("full", 104, 0, 38),
      },
      reveal: () => night() + twinkle([[40, 20], [120, 132], [214, 14], [330, 128], [260, 134], [28, 118]]) + ["thin", "half", "full"].map((kind, i) => move("ex-pop", moonOf(kind, 56 + i * 66, 74, 26), i * 0.6)).join("")
        + move("ex-pop", at(254, 74, 1, `<g transform="scale(-1 1)">${moonOf("half", 0, 0, 26)}</g>`), 1.8) + move("ex-pop", at(320, 74, 1, `<g transform="scale(-1 1)">${moonOf("thin", 0, 0, 26)}</g>`), 2.4),
    },
    rainbow: {
      stage: () => `<rect x="-400" y="-100" width="1200" height="700" fill="#e3f3fd"/>${ground(254)}${pic("sun", 84, 196, 88)}${cloudOf(272, 196, 0.9)}${puddle(190, 270, 110)}`,
      guess: { rainbow: () => pic("rainbow", 0, 0, 104), snowflake: () => pic("snowflake", 0, 0, 100), stars: () => pic("stars", 0, 0, 100) },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#e3f3fd"/>${ground(118)}${pic("sun", 62, 46, 66)}${move("ex-show", drops([[150, 26], [176, 42], [212, 24], [250, 38], [288, 24], [318, 46]]), 0.2)}${move("ex-rise", pic("rainbow", 232, 82, 150), 0.7)}`,
    },
    thunder: {
      stage: () => `<rect x="-400" y="-100" width="1200" height="700" fill="#e6e9f3"/>${ground(256)}${pic("mountain", 186, 228, 66)}${pic("thunder", 292, 206, 112)}${roomOf(84, 222, 1.05, pic("boy", 0, 14, 66))}`,
      guess: {
        see: () => pic("eyes", 0, 26, 96) + `<path d="M6 -60 L-14 -30 H0 L-8 -8 L18 -40 H4 L14 -60Z" fill="#f9d04b" ${pen(2.4)}/>`,
        hear: () => cloudOf(32, -34, 0.62, true) + pic("ear", -34, 14, 82) + [0, 13, 26].map((a) => `<path d="M${2 + a} ${8 - a * 0.5} q${7 + a * 0.2} ${12 + a * 0.5} 0 ${24 + a}" stroke="${GOLD}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`).join(""),
      },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#e6e9f3"/>${ground(124)}${roomOf(62, 86, 0.95, pic("boy", 0, 14, 66))}${pic("thunder", 312, 70, 96)}`
        + move("ex-show", arrow(262, 40, 122, 40, 6) + `<path d="M190 8 L176 28 H186 L180 42 L200 22 H190 L196 8Z" fill="#f9d04b" ${pen(2)}/>`, 0.4)
        + [252, 222, 192, 162, 132].map((a, i) => move("ex-show", `<path d="M${a} 76 q-9 14 0 28" stroke="#7b8496" stroke-width="4.5" fill="none" stroke-linecap="round"/>`, 1.2 + i * 0.4)).join(""),
    },
    clouds: {
      guess: {
        white: () => `<rect x="-300" y="-300" width="600" height="600" fill="#cfeafb"/>${cloudOf(3, -10, 1.35)}`,
        dark: () => `<rect x="-300" y="-300" width="600" height="600" fill="#c3c9d6"/>${cloudOf(3, -10, 1.35, true)}`,
      },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#d5dae5"/>${cloudOf(187, 46, 1.15, true)}${move("ex-slide", drops([[150, 92], [174, 104], [198, 92], [222, 104], [160, 124], [186, 130], [210, 124]]), 0.5, 0, -40)}${move("ex-slide", pic("umbrella", 62, 96, 88), 0.9, -80)}${pic("rain-boots", 312, 100, 82)}`,
    },
    legs: {
      guess: { ant: () => BUG.ant(0, 0, 1.15), ladybug: () => BUG.ladybug(0, 0, 1.1), spider: () => BUG.spider(0, 0, 1.08) },
      reveal: () => [["ant", 6], ["ladybug", 6], ["spider", 8]].map(([name, n], i) => BUG[name](62 + i * 114, 78, 0.92) + move("ex-pop", `<circle cx="${110 + i * 114}" cy="24" r="17" fill="${n === 8 ? GOLD : "#fff"}" ${pen(2.4)}/>${label(n, 110 + i * 114, 32, 24)}`, 0.4 + i * 0.6)).join(""),
    },
    hide: {
      stage: () => bigLeaf(212, 216, 1.25) + pic("sparrow", 68, 206, 100) + question(186, 184, 62, 62),
      guess: { mantis: () => pic("mantis", 0, 0, 100), ladybug: () => BUG.ladybug(0, 0, 0.95), bee: () => pic("bee", 0, 0, 98) },
      reveal: () => pic("sparrow", 60, 74, 96) + bigLeaf(232, 76, 1.28) + move("ex-show", pic("mantis", 176, 70, 78), 0.2) + move("ex-show", BUG.ladybug(246, 74, 0.52), 0.6) + move("ex-show", pic("bee", 304, 62, 56), 0.9) + move("ex-pop", `<circle cx="176" cy="72" r="42" fill="none" stroke="${GOLD}" stroke-width="5" stroke-dasharray="9 7"/>`, 1.6),
    },
    night: {
      stage: () => night() + twinkle([[40, 160], [120, 152, 3], [190, 170], [330, 200], [250, 150, 3], [160, 200]]) + moonOf("full", 304, 176, 22) + ground(252, "#6d8f6a") + pic("house", 110, 222, 108) + bigTree(238, 262, 1.2),
      guess: { owl: () => pic("pets/owl-happy", 0, 0, 104), rooster: () => pic("rooster", 0, 0, 100), butterfly: () => pic("butterfly", 0, 0, 100) },
      reveal: () => night() + twinkle([[40, 24], [92, 14, 3], [150, 40], [230, 18], [344, 60, 3]]) + moonOf("full", 308, 34, 22) + ground(118, "#6d8f6a") + move("ex-slide", pic("pets/owl-happy", 176, 68, 118), 0.3, -110, -30) + move("ex-show", pic("mouse", 298, 104, 62), 1.2),
    },
    hatch: {
      stage: () => `<ellipse cx="187" cy="268" rx="104" ry="14" fill="#e8c57e" ${pen(2.4)}/>${crackEgg(187, 210, 138)}${pic("question-mark", 288, 198, 62)}${pic("question-mark", 86, 198, 62)}`,
      guess: { dog: () => pic("dog", 0, 0, 100), turtle: () => pic("turtle", 0, 0, 100), rabbit: () => pic("rabbit", 0, 0, 102) },
      reveal: () => crackEgg(84, 74, 104) + move("ex-show", arrow(140, 76, 166, 76), 0.5) + move("ex-pop", pic("turtle", 238, 74, 126), 0.8),
    },
    whale: {
      guess: { shark: () => pic("shark", 0, 0, 104), whale: () => pic("whale", 0, 0, 106), fish: () => pic("tropical-fish", 0, 0, 100) },
      reveal: () => `<path d="M-400 84 H800 V600 H-400Z" fill="#a9d8f3"/>${move("ex-slide", pic("whale", 150, 66, 138), 0.2, 0, 40)}${move("ex-slide", pic("whale", 268, 92, 72), 0.8, 40, 20)}`,
    },
    soil: {
      guess: { corn: () => pic("corn", 0, 0, 106), peanut: () => pic("peanut", 0, 0, 106), tomato: () => tomato(0, 0, 1.35) },
      reveal: () => `${ground(68, SOIL)}${twice("M110 70 C108 90 88 92 80 102 M110 70 C114 94 112 100 112 112 M110 70 C114 90 134 90 144 100", "#eaf5d6", 6, 3)}${[[78, 108, 30], [112, 122, 0], [147, 107, -30]].map(([a, b, t]) => at(a, b, 0.62, `<path d="M-22 0 C-22 -15 -6 -14 0 -8 C6 -14 22 -15 22 0 C22 15 6 14 0 8 C-6 14 -22 15 -22 0Z" fill="#e8c88f" ${pen(3)}/><path d="M-12 -5 v10 M12 -5 v10 M-17 0 h9 M8 0 h9" stroke="#b98a5a" stroke-width="2"/>`, t)).join("")}`
        + `${twice("M110 70 V34 M110 60 L84 40 M110 60 L136 40", "#7cc06a", 7, 3.6)}${[[84, 36], [136, 36], [110, 26], [98, 42], [122, 42]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="13" ry="9" fill="#9fd48d" ${pen(2)}/>`).join("")}<circle cx="110" cy="14" r="6" fill="#f9d04b" ${pen(2)}/>${move("ex-show", arrow(186, 92, 214, 78), 0.5)}${move("ex-pop", pic("peanut", 280, 78, 118), 0.8)}`,
    },
    lean: {
      stage: () => pic("window", 104, 212, 136) + pottedLean(250, 226, 1.25, 0),
      guess: { toward: () => pic("window", -40, -10, 78) + pottedLean(36, 18, 0.86, -26), away: () => pic("window", -40, -10, 78) + pottedLean(30, 18, 0.86, 26) },
      reveal: () => pic("window", 84, 72, 128) + pic("sun", 40, 28, 40) + move("ex-gone", pottedLean(240, 94, 1.15, 0), 0.8) + move("ex-show", pottedLean(240, 94, 1.15, -34), 1) + move("ex-show", arrow(196, 30, 160, 30), 1.2),
    },
    dye: {
      stage: () => inkGlass(140, 238, 1, "#fff") + arrow(194, 216, 220, 216) + question(244, 180, 70, 74),
      guess: { white: () => daisyOf(0, 0, 1.4, "#fff"), blue: () => daisyOf(0, 0, 1.4, "#8db8f2"), red: () => daisyOf(0, 0, 1.4, "#f0857d") },
      reveal: () => inkGlass(92, 98, 0.96, "#fff") + move("ex-show", arrow(150, 76, 180, 76), 0.6) + move("ex-show", inkGlass(250, 98, 0.96, "#fff"), 0.8) + move("ex-show", daisyOf(250, 98 - 58 * 0.96, 0.912, "#8db8f2"), 1.8) + move("ex-show", arrow(302, 104, 302, 48), 1.2),
    },
    drum: {
      stage: () => drumOf(187, 232, 1.2) + grains([[150, 214, 10], [176, 220, -20], [204, 212, 30], [226, 218, 0]]) + stickOf(258, 190, 0.95),
      guess: {
        jump: () => drumOf(0, 26, 0.9) + grains([[-30, -20, 30], [-8, -36, -20], [16, -24, 40], [34, -42, 0]]) + [[-30, -8], [-8, -22], [16, -10], [34, -26]].map(([a, b]) => `<path d="M${a} ${b} v9" stroke="#8fc9ee" stroke-width="3" stroke-linecap="round"/>`).join(""),
        still: () => drumOf(0, 26, 0.9) + grains([[-28, 14, 10], [-8, 18, -20], [14, 12, 30], [30, 16, 0]]),
      },
      reveal: () => `<g class="ex-shake">${drumOf(187, 98, 1.05)}</g>${move("ex-slide", grains([[146, 46, 30], [172, 26, -20], [200, 40, 40], [226, 22, 0]]), 0.3, 0, 44)}${stickOf(246, 78, 0.9)}${[[-1, 104], [1, 270]].map(([d, a]) => [0, 14].map((k) => move("ex-wave", `<path d="M${a + d * k} 84 q${d * 10} 16 0 32" stroke="${GOLD}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`, k / 28)).join("")).join("")}`,
    },
    nose: {
      stage: () => blindKid(124, 212, 2.7) + pic("banana", 262, 218, 112),
      guess: { nose: () => pic("nose", 0, 0, 100), ear: () => pic("ear", 0, 0, 98), eyes: () => pic("eyes", 0, 0, 98) },
      reveal: () => pic("nose", 92, 74, 128) + pic("banana", 284, 78, 112) + [0, 1, 2].map((i) => move("ex-wave", `<path d="M${228 - i * 26} 56 q-9 9 0 18 t0 18" stroke="${GOLD}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`, i * 0.3)).join(""),
    },
    tooth: {
      stage: () => toothlessKid(134, 214, 3.3) + arrow(206, 236, 236, 236) + pic("tooth", 286, 228, 74),
      guess: { grow: () => smileOf(0, 0, 0.98, newTooth(18) + `<path d="M0 26 V6 M-9 14 L0 4 L9 14" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`), gap: () => smileOf(0, 0, 0.98) },
      reveal: () => at(140, 72, 1.45, smileOf(0, 0, 1)) + move("ex-slide", at(140, 72, 1.45, newTooth(29)), 0.7, 0, -24) + at(140, 72, 1.45, '<path d="M-60 -24 Q0 -42 60 -24" fill="none" stroke="#f2948b" stroke-width="9" stroke-linecap="round"/><path d="M-50 -44 Q0 -56 50 -44 V-34 Q0 -48 -50 -34Z" fill="#fffdf8"/><path d="M-62 -22 Q0 -40 62 -22" fill="none" stroke="#e27a72" stroke-width="9" stroke-linecap="round"/>') + move("ex-slide", pic("toothbrush", 292, 80, 104), 1.6, 60),
    },
    // ---------- 社會 ----------
    quake: {
      stage: () => `<g class="ex-shake"><g transform="rotate(-3 187 208)"><rect x="106" y="156" width="162" height="70" rx="6" fill="#6fa58d" ${pen(3)}/><path d="M122 176 h60 M122 190 h38" stroke="#fff" stroke-width="4" opacity=".7" stroke-linecap="round"/>${[80, 222].map((x) => `<rect x="${x}" y="244" width="70" height="9" rx="3" fill="#e0a86c" ${pen(2.2)}/><path d="M${x + 8} 253 v14 M${x + 62} 253 v14" ${pen(3)}/>`).join("")}</g></g>${shaking(50, -1)}${shaking(326, 1)}`,
      guess: { run: () => pic("running-fast", 0, 0, 92), table: () => underTable(0, 0, 1), window: () => pic("window", 21, -23, 58) + kid(-22, -6, 0.82, "stand", WORRY) },
      reveal: () => `<g class="ex-shake">${underTable(187, 74, 1.35)}</g>${[[66, -1], [308, 1]].map(([x, d]) => `<path d="M${x} 44 q${d * 11} 10 0 20 q${-d * 11} 10 0 20 q${d * 11} 10 0 20" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join("")}`,
    },
    hurt: {
      stage: () => ground(240) + grandpa(196, 204, 1.06),
      guess: { police: () => pic("police-car", 0, -22, 88) + label("110", 0, 52, 40), ambulance: () => pic("ambulance", 0, -22, 88) + label("119", 0, 52, 40) },
      reveal: () => pic("telephone", 70, 58, 84) + label("119", 70, 132, 32) + move("ex-show", arrow(122, 74, 152, 74), 0.4) + move("ex-slide", pic("ambulance", 210, 74, 96), 0.4, 190) + move("ex-slide", pic("fire-truck", 304, 74, 96), 0.9, 100),
    },
    light: {
      guess: { run: () => road(pic("running-fast", -37.5, -8, 82)), wait: () => road(pic("boy", -121.5, -8, 78)), mid: () => road(pic("boy", -7.5, -8, 78)) },
      reveal: () => lightMan(66, 74, 1.35, GO, true, true) + move("ex-show", arrow(112, 76, 136, 76) + lightMan(180, 74, 1.35, STOP, false), 1) + move("ex-show", arrow(224, 76, 248, 76) + lightMan(300, 74, 1.35, GO, true), 2.2),
    },
    sign: {
      guess: { way: () => at(0, -30, 0.95, post) + SIGN.way(0, -30, 0.95), no: () => at(0, -30, 0.95, post) + SIGN.no(0, -30, 0.95), care: () => at(0, -30, 0.95, post) + SIGN.care(0, -30, 0.9) },
      reveal: () => move("ex-pop", SIGN.care(76, 62, 1.05), 0.2) + label("小心！", 76, 132, 20, "#d94a3d") + SIGN.no(187, 62, 0.9) + label("不可以", 187, 132, 18) + SIGN.way(298, 62, 0.86) + label("要這樣走", 298, 132, 18),
    },
    lost: {
      stage: () => pic("department-store", 98, 212, 136) + pic("crying", 214, 226, 96) + `<path d="M262 186 a34 26 0 1 1 30 22 l-14 12 2 -14 a30 26 0 0 1 -18 -20z" fill="#fff" ${pen(2.2)}/>` + pic("mom", 292, 178, 44),
      // What the child does has to be plain: asks the clerk, runs off alone, goes away with a stranger
      // (TY: 「這題的三個選項 看不出來哪個是站在原地」).
      guess: {
        escalator: () => pic("escalator", 8, 10, 104) + pic("running-fast", 6, -18, 62) + arrow(-40, 4, -22, -26, 4),
        clerk: () => `${pic("shop-clerk", 14, 12, 84)}${kid(-32, 18, 0.72, "stand")}${twice("M-26 32 L-12 24", SKIN, 8, 4.4)}${at(8, 0, 0.92, `<path d="M-46 -64 h40 a8 8 0 0 1 8 8 v22 a8 8 0 0 1 -8 8 h-14 l-10 12 0 -12 h-16 a8 8 0 0 1 -8 -8 v-22 a8 8 0 0 1 8 -8z" fill="#fff" ${pen(2.2)}/>${pic("mom", -26, -45, 32)}`)}`,
        stranger: () => stranger(12, -8, 0.86) + kid(-28, 14, 0.72, "stand", WORRY) + twice("M-20 28 L-3 14", SKIN, 8, 4.4) + twice("M-3 -4 L-3 14", "#8a93a5", 9, 5) + arrow(36, 40, 50, 40, 4),
      },
      reveal: () => kid(76, 74, 1.1, "stand") + twice("M86 94 L104 84", SKIN, 10, 5.5) + at(112, 26, 1, `<path d="M-30 -22 h40 a8 8 0 0 1 8 8 v20 a8 8 0 0 1 -8 8 h-24 l-10 9 1 -9 h-7 a8 8 0 0 1 -8 -8 v-20 a8 8 0 0 1 8 -8z" fill="#fff" ${pen(2.2)}/>${pic("mom", -10, -4, 32)}`) + pic("shop-clerk", 190, 82, 110) + move("ex-show", arrow(296, 80, 250, 80), 0.6) + move("ex-slide", pic("mom", 322, 76, 60), 0.6, 60),
    },
    rice: {
      guess: { plant: () => RICE.plant(0, 0, 1.25), husk: () => RICE.husk(0, 0, 1.25), rice: () => RICE.rice(0, 0, 1.25), bowl: () => RICE.bowl(0, 0, 1.25) },
      reveal: () => ["plant", "husk", "rice", "bowl"].map((name, i) => move("ex-pop", RICE[name](56 + i * 88, 76, 0.9), i * 0.6) + (i < 3 ? move("ex-show", arrow(94 + i * 88, 76, 106 + i * 88, 76, 4), 0.4 + i * 0.6) : "")).join(""),
    },
    notrice: {
      guess: { niangao: () => pic("nian-gao", 0, 0, 106), bun: () => pic("steamed-bun", 0, 0, 106), tangyuan: () => pic("tangyuan", 0, 0, 104) },
      reveal: () => pic("wheat-ear", 78, 42, 62) + arrow(120, 42, 138, 42, 4) + move("ex-show", pic("flour", 178, 42, 62) + arrow(218, 42, 236, 42, 4), 0.5) + move("ex-pop", pic("steamed-bun", 286, 38, 72), 1)
        + move("ex-show", bowlOf("rice", 78, 104, 0.62) + arrow(126, 108, 144, 108, 4), 1.8) + move("ex-pop", pic("nian-gao", 200, 108, 66) + pic("tangyuan", 286, 108, 66), 2.3),
    },
    tofu: {
      stage: () => question(52, 172, 78, 82) + arrow(146, 212, 176, 212, 6) + pic("tofu", 261, 213, 134),
      guess: { milk: () => pic("milk", 0, 0, 94), bean: () => bowlOf("bean", 0, 0, 1), rice: () => bowlOf("rice", 0, 0, 1) },
      reveal: () => bowlOf("bean", 72, 78, 0.95) + move("ex-show", arrow(124, 76, 146, 76) + pic("soy-milk", 190, 72, 92), 0.7) + move("ex-show", arrow(236, 76, 258, 76), 1.4) + move("ex-pop", pic("tofu", 306, 74, 92), 1.6),
    },
    boats: {
      stage: () => frontDoor(92, 214, 1.02) + pic("dragon-boat", 248, 216, 156),
      guess: { mooncake: () => pic("mooncake", 0, 0, 100), zongzi: () => pic("zongzi", 0, 0, 100), tangyuan: () => pic("tangyuan", 0, 0, 98) },
      reveal: () => mugwort(76, 72, 1.35) + move("ex-pop", pic("zongzi", 187, 74, 126), 0.8) + move("ex-slide", pic("dragon-boat", 298, 76, 104), 0, 90),
    },
    year: {
      guess: Object.assign({}, ...Object.keys(YEAR).map((name) => ({ [name]: () => pic(YEAR[name], 0, 0, 104) }))),
      reveal: () => [["newyear", "過年"], ["dragon", "端午節"], ["moon", "中秋節"]].map(([name, text], i) => move("ex-pop", pic(YEAR[name], 76 + i * 111, 62, 86) + label(text, 76 + i * 111, 132, 18), i * 0.9) + (i ? move("ex-show", arrow(11 + i * 111, 64, 31 + i * 111, 64), i * 0.9 - 0.3) : "")).join(""),
    },
    beast: {
      stage: () => yearBeast(150, 232, 98) + pic("house", 284, 226, 92) + arrow(212, 222, 234, 222),
      guess: { candy: () => pic("candy", 0, 0, 100), flower: () => pic("flower", 0, 0, 98), firecrackers: () => pic("firecrackers", 0, 0, 108) },
      reveal: () => `<g class="ex-shake">${pic("firecrackers", 72, 74, 120)}</g>${pic("couplets", 150, 74, 70)}${move("ex-show", arrow(196, 78, 222, 78), 0.5)}${move("ex-slide", yearBeast(280, 88, 86, true), 0.5, -40)}${move("ex-show", [[204, 50], [200, 106]].map(([a, b]) => `<path d="M${a} ${b} h20" stroke="#8fc9ee" stroke-width="4" stroke-linecap="round"/>`).join(""), 0.8)}`,
    },
    paper: {
      guess: { newspaper: () => pic("newspaper", 0, 0, 98), tissue: () => usedTissue(0, 0, 1.35), box: () => pic("cardboard-box", 0, 0, 100) },
      reveal: () => pic("recycling", 206, 78, 92) + move("ex-slide", pic("newspaper", 52, 46, 64), 0.2, -50) + move("ex-slide", pic("cardboard-box", 108, 52, 62), 0.2, -50) + move("ex-show", arrow(144, 74, 162, 74, 4), 1) + pic("trash-can", 326, 106, 64) + move("ex-slide", usedTissue(282, 40, 0.72), 1.2, 0, -50) + move("ex-show", arrow(300, 62, 310, 76, 4), 2),
    },
    bags: {
      stage: () => pic("market", 104, 214, 140) + arrow(182, 214, 206, 214) + pic("apple", 244, 226, 62) + pic("apple", 304, 226, 62) + pic("apple", 274, 186, 62),
      guess: { plastic: () => BAG.plastic(0, 0, 1.08), tote: () => BAG.tote(0, 3, 1.08), paper: () => BAG.paper(0, -2, 1.12) },
      reveal: () => pic("house", 62, 84, 84) + pic("market", 312, 82, 92) + move("ex-pop", BAG.tote(187, 80, 1.15), 0.2) + move("ex-show", `<path d="M92 34 Q187 -14 276 30" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round"/>${arrow(272, 27, 280, 33)}`, 0.8) + move("ex-show", `<path d="M276 134 Q187 156 98 134" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round"/>${arrow(103, 136, 94, 132)}`, 1.6),
    },
    hot: {
      stage: () => ground(248) + pic("sun", 86, 192, 100) + dizzyKid(214, 204, 1.16),
      guess: {
        sun: () => lawn + pic("sun", -26, -34, 48) + kid(2, -8, 0.9, "sit"),
        play: () => lawn + pic("sun", -28, -36, 44) + kid(-12, -4, 0.8, "stand") + pic("soccer-ball", 28, 32, 34),
        shade: () => lawn + bigTree(20, 42, 0.84) + kid(-22, 3, 0.8, "sit"),
      },
      reveal: () => ground(108) + bigTree(206, 122, 1.12) + move("ex-slide", kid(142, 78, 1, "sit"), 0.2, -60) + move("ex-gust", '<path d="M36 52 h40 q12 0 9 -11 M28 78 h52 q12 0 9 11" stroke="#6bb3e0" stroke-width="4" fill="none" stroke-linecap="round"/>', 0.4, -30) + move("ex-pop", pic("water-bottle", 296, 86, 80), 1.3),
    },
    mosquito: {
      stage: () => pic("dark-cloud", 84, 206, 100) + pic("mosquito", 194, 214, 116) + arrow(262, 214, 282, 214) + question(290, 180, 56, 62),
      guess: { leaf: () => pic("leaf", 0, 0, 96), pot: () => wetPot(0, -6, 0.98), sand: () => pic("sandcastle", 0, 0, 100) },
      reveal: () => `<ellipse cx="98" cy="86" rx="70" ry="24" fill="#8fc9ee" ${pen(2.8)}/>${move("ex-show", larvae(100, 84), 0.9)}${move("ex-slide", pic("mosquito", 98, 36, 54), 0, 80, -30)}${move("ex-show", arrow(180, 86, 206, 86), 1.6)}${move("ex-show", at(278, 62, 1, `<path d="M-46 0 H46 L38 18 H-38Z" fill="#c9784f" ${pen(2.6)}/>`, 38) + drops([[306, 112], [322, 124], [300, 134], [330, 104]]) + '<ellipse cx="312" cy="138" rx="26" ry="5" fill="#8fc9ee"/>', 1.9)}`,
    },
    // ---------- 社會, the second half ----------
    smoke: {
      stage: () => pic("opp-closed", 187, 212, 140) + pic("fire", 88, 236, 76) + smoke(86, 176, 0.95) + smoke(286, 180, 1.05) + smoke(300, 244, 0.85) + smoke(132, 206, 0.6),
      guess: { run: () => smoke(20, -34, 0.9) + pic("running-fast", -8, 8, 82) + smoke(32, 30, 0.7), shut: () => pic("opp-closed", 18, -6, 90) + kid(-28, 2, 0.85, "stand") + twice("M-20 20 L-2 14", SKIN, 8, 4.4), wardrobe: () => pic("wardrobe", 0, 0, 102) },
      reveal: () => pic("fire", 52, 98, 70) + smoke(60, 40, 0.95) + move("ex-slide", smoke(104, 92, 0.8), 0.2, -30) + pic("opp-closed", 172, 74, 138) + kid(238, 66, 1.05, "stand") + twice("M222 90 L206 84", SKIN, 9, 5) + move("ex-pop", pic("telephone", 312, 56, 78) + label("119", 312, 124, 28), 0.9),
    },
    stairs: {
      stage: () => pic("building", 187, 214, 142) + pic("fire", 122, 176, 54) + pic("fire", 246, 214, 46) + smoke(92, 158, 0.7) + smoke(276, 172, 0.75),
      guess: { elevator: () => pic("elevator", 0, 0, 108), stairs: () => pic("stairs", 0, 0, 116) },
      reveal: () => pic("stairs", 120, 78, 136) + move("ex-slide", `<g transform="translate(228,0) scale(-1,1)">${pic("running-fast", 152, 58, 66)}</g>`, 0.3, 62, -48) + move("ex-show", arrow(138, 14, 104, 36, 5), 0.8) + move("ex-show", pic("elevator", 284, 74, 104) + no(284, 74, 40), 1.2),
    },
    carseat: {
      stage: () => pic("car", 187, 220, 156) + pic("mom", 78, 190, 72) + pic("boy", 300, 214, 92),
      guess: { lap: () => pic("mom", 0, -14, 92) + kid(2, 18, 0.7, "sit"), front: () => pic("steering-wheel", -20, 18, 66) + pic("boy", 26, -10, 78), back: () => pic("car-seat", 0, 0, 104) },
      reveal: () => pic("car", 84, 82, 126) + move("ex-show", arrow(152, 78, 182, 78), 0.4) + move("ex-pop", pic("car-seat", 268, 74, 142), 0.6),
    },
    metro: {
      guess: {
        in: () => trainDoor(-10, 2) + pic("girl", -78, 6, 84) + `<g transform="scale(-1 1)">${pic("running-fast", -14, 6, 92)}</g>` + arrow(136, -34, 84, -34, 7),
        out: () => trainDoor(-10, 2) + pic("girl", 56, 6, 92) + arrow(-46, 0, 14, 0, 7) + pic("boy", 134, 8, 88),
      },
      reveal: () => trainDoor(190, 76) + move("ex-slide", pic("girl", 262, 86, 88), 0.3, -120) + move("ex-show", arrow(192, 62, 224, 62, 5), 0.5) + pic("boy", 326, 88, 82) + move("ex-show", `<circle cx="262" cy="22" r="13" fill="${GOLD}" ${pen(2)}/>${label(1, 262, 28, 18, "#fff")}<circle cx="326" cy="22" r="13" fill="${GOLD}" ${pen(2)}/>${label(2, 326, 28, 18, "#fff")}`, 1.2),
    },
    truck: {
      guess: {
        near: () => truckRoad(pic("truck", -62, 4, 132) + pic("boy", 26, 18, 80)),
        far: () => truckRoad(pic("truck", -62, 4, 132) + pic("boy", 132, 18, 80) + arrow(52, 4, 96, 4, 6)),
      },
      reveal: () => turningTruck() + move("ex-slide", pic("boy", 52, 60, 66), 0.6, 50, 24) + move("ex-show", arrow(106, 44, 82, 44, 5), 0.6),
    },
    peel: {
      stage: () => pic("banana", 92, 210, 108) + arrow(152, 214, 180, 214) + peelOf(262, 212, 1.35),
      guess: { recycle: () => pic("recycling", 0, 0, 104), food: () => scrapsBin(0, 8, 1.15), trash: () => dustbin(0, 6, 1.1) },
      reveal: () => scrapsBin(86, 90, 1.05) + move("ex-slide", peelOf(86, 24, 0.7), 0.2, -20, -30) + move("ex-show", arrow(142, 80, 168, 80), 0.9) + move("ex-pop", pic("vegetable-garden", 266, 76, 150), 1.2),
    },
    garbage: {
      stage: () => pic("music-note", 74, 182, 72) + pic("music-note", 132, 168, 48) + pic("mom", 196, 206, 104) + bagOf(252, 246, 0.95) + pic("dad", 306, 206, 100) + bagOf(146, 252, 0.8),
      guess: { garbage: () => at(0, 4, 1, `<rect x="-46" y="-26" width="56" height="50" rx="6" fill="#f6c453" ${pen(2.6)}/><path d="M-46 -26 L-34 -36 H2 L10 -26" fill="#e0a92e" ${pen(2.6)}/><rect x="-46" y="-8" width="20" height="32" rx="3" fill="#6b7685" ${pen(2.2)}/><path d="M10 -14 H30 L42 4 V24 H10Z" fill="#8fc3ea" ${pen(2.6)}/><path d="M17 -8 H28 L36 4 H17Z" fill="#fff" ${pen(2)}/>${bagOf(-37, 2, 0.42)}<circle cx="-22" cy="26" r="9" fill="#5a5f6b" ${pen(2.4)}/><circle cx="24" cy="26" r="9" fill="#5a5f6b" ${pen(2.4)}/>`), ambulance: () => pic("ambulance", 0, 0, 104), fire: () => pic("fire-truck", 0, 0, 104) },
      reveal: () => move("ex-slide", pic("garbage-truck", 230, 74, 142), 0.2, 120) + pic("mom", 62, 80, 96) + move("ex-slide", bagOf(130, 92, 0.95), 1, -40, 10) + move("ex-bob", pic("music-note", 330, 30, 44)),
    },
    letter: {
      guess: { write: () => pic("writing", 0, 0, 104), post: () => pic("mailing-letter", 0, 0, 104), carrier: () => pic("mail-carrier", 0, 0, 104), granny: () => pic("granny", 0, -12, 90) + envelope(20, 40, 46) },
      reveal: () => [["writing", 78], ["mailing-letter", 80], ["mail-carrier", 80]].map(([name, w], i) => move("ex-pop", pic(name, 58 + i * 86, 76, w), i * 0.6) + move("ex-show", arrow(97 + i * 86, 128, 111 + i * 86, 128, 4), 0.4 + i * 0.6)).join("") + move("ex-pop", pic("granny", 318, 70, 76) + envelope(330, 114, 40), 1.8),
    },
    cheese: {
      stage: () => question(52, 172, 78, 82) + arrow(146, 212, 176, 212, 6) + pic("cheese", 261, 213, 126),
      guess: { milk: () => pic("milk", 0, 0, 100), corn: () => pic("corn", 0, 0, 100), egg: () => pic("egg", 0, 0, 98) },
      reveal: () => pic("dairy-cow", 70, 76, 100) + move("ex-show", arrow(126, 78, 150, 78) + pic("milk", 192, 74, 84), 0.6) + move("ex-show", arrow(236, 78, 260, 78), 1.3) + move("ex-pop", pic("cheese", 310, 76, 90), 1.5),
    },
    sheet: {
      stage: () => question(52, 172, 78, 82) + arrow(146, 212, 176, 212, 6) + drawnSheet(256, 212, 1.4),
      guess: { tree: () => pic("tree", 0, 0, 104), sheep: () => pic("sheep", 0, 0, 100), sand: () => pic("sand", 0, 0, 100) },
      reveal: () => pic("tree", 62, 74, 98) + move("ex-show", arrow(112, 78, 134, 78) + pic("wood-logs", 184, 76, 88), 0.6) + move("ex-show", arrow(236, 78, 258, 78), 1.3) + move("ex-pop", drawnSheet(308, 76, 1.1), 1.5),
    },
    salt: {
      stage: () => question(52, 172, 78, 82) + arrow(146, 212, 176, 212, 6) + pic("salt", 262, 212, 130),
      guess: { sea: () => pic("sea", 0, 0, 102), cow: () => pic("dairy-cow", 0, 0, 102), tree: () => pic("tree", 0, 0, 102) },
      reveal: () => pic("sea", 66, 76, 98) + move("ex-show", arrow(120, 78, 142, 78), 0.4) + move("ex-show", pic("sun", 200, 36, 52) + saltPan(200, 104, 0.95), 0.6) + move("ex-steam", steam(200, 88), 1) + move("ex-show", arrow(256, 78, 278, 78), 1.6) + move("ex-pop", saltHeap(318, 88, 0.86), 1.8),
    },
    guide: {
      stage: () => `${zebra(24, 252, 326, 32, 9)}${pic("guide-dog", 187, 206, 134)}`,
      guess: { pet: () => pic("guide-dog", 0, 16, 96) + at(-24, -40, 1, `<g transform="rotate(180)">${pic("hand", 0, 0, 52)}</g>`), feed: () => pic("guide-dog", 4, 18, 92) + pic("bone", -26, -38, 52), quiet: () => hush(0, -10, 1.7) },
      reveal: () => zebra(24, 116, 326, 28, 9) + move("ex-slide", pic("guide-dog", 228, 72, 132), 0.2, -90) + hush(74, 52, 1.35),
    },
    fullmoon: {
      stage: () => night() + twinkle([[40, 160], [120, 152, 3], [190, 176], [330, 230], [250, 158, 3]]) + pic("mooncake", 118, 226, 104) + pic("pomelo", 268, 224, 98),
      guess: Object.assign({}, ...["full", "half", "thin"].map((kind) => ({ [kind]: () => night() + twinkle([[-38, -48], [36, -52, 3], [40, 46], [-34, 52]]) + moonOf(kind, 0, 0, 36) }))),
      reveal: () => night() + twinkle([[40, 24], [92, 60, 3], [270, 20], [330, 70, 3]]) + move("ex-bigger", moonOf("full", 187, 66, 48), 0.2) + pic("mooncake", 72, 104, 78) + pic("pomelo", 304, 104, 76),
    },
    lantern: {
      stage: () => night() + twinkle([[40, 160], [200, 152, 3], [340, 176]]) + pic("lantern", 74, 206, 100) + pic("carousel-lamp", 298, 208, 104) + pic("girl", 187, 224, 112),
      guess: { tangyuan: () => pic("tangyuan", 0, 0, 100), zongzi: () => pic("zongzi", 0, 0, 100), mooncake: () => pic("mooncake", 0, 0, 100) },
      reveal: () => night() + twinkle([[130, 18], [250, 24, 3], [340, 130]]) + move("ex-bob", pic("lantern", 66, 72, 92)) + move("ex-pop", pic("tangyuan", 187, 80, 122), 0.4) + move("ex-bob", pic("carousel-lamp", 308, 72, 94), 0.5),
    },
    germs: {
      stage: () => pic("toys", 100, 214, 124) + arrow(170, 214, 198, 214) + cleanHand(268, 214, 124),
      guess: { none: () => cleanHand(0, 0, 118), germs: () => cleanHand(0, 0, 118) + germsOn(3, 0, 1) },
      reveal: () => cleanHand(74, 76, 116) + move("ex-pop", germsOn(77, 76, 0.98), 0.3) + move("ex-show", arrow(130, 78, 154, 78), 1) + move("ex-pop", pic("washing-hands", 212, 76, 108), 1.2) + move("ex-show", arrow(266, 78, 286, 78), 1.8) + move("ex-pop", cleanHand(324, 78, 70), 2),
    },
    typhoon: {
      stage: () => `<rect x="-400" y="-100" width="1200" height="700" fill="#dfe6ee"/>${pic("typhoon", 92, 200, 112)}${balcony(262, 244, 150)}${pic("potted-plant", 232, 212, 66)}${pic("potted-plant", 292, 212, 66)}`,
      guess: { leave: () => balcony(0, 20, 92) + pic("potted-plant", 0, -14, 66) + gusts([[-48, -40, 22], [18, -46, 18]]), inside: () => roomOf(0, 4, 0.9, pic("mom", -19, 16, 50) + pic("potted-plant", 20, 18, 48)), umbrella: () => pic("umbrella", 2, -26, 76) + pic("potted-plant", 0, 28, 62) },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#dfe6ee"/>${pic("typhoon", 74, 60, 104)}${move("ex-gust", gusts([[116, 40, 40], [104, 78, 44], [118, 116, 34]]), 0, -30)}${roomOf(262, 86, 1.2, pic("mom", -24, 18, 50))}${move("ex-slide", pic("potted-plant", 270, 112, 44) + pic("potted-plant", 298, 112, 44), 0.4, -90)}`,
    },
    map: {
      box: "16 138 343 200",
      stage: (pet, step) => townMap(placesOf(step)) + arrow(187, 286, 187, 268, 6),
      guess: Object.assign({}, ...Object.keys(BUILDING).map((name) => ({ [name]: () => pic(BUILDING[name], 0, 0, 84) }))),
      reveal(pet, step) {
        const places = placesOf(step);
        const [x, y] = MAP_AT[places.indexOf((step && step.right) || "library")];
        const up = y < 200;
        return at(56, -91, 0.7, townMap(places) + move("ex-pop", `<circle cx="${x}" cy="${y}" r="40" fill="none" stroke="${GOLD}" stroke-width="7"/>`, 2.4)
          + `<g class="ex-a ex-walk" style="--dx:${187 - x + (up ? 34 : 0)}px;--dy:${309 - y}px;--px:${187 - x + (up ? 34 : 0)}px;--py:${235 - y}px">${pic("boy", up ? x - 34 : x, y + (up ? 6 : 8), 52)}</g>`);
      },
    },
    // 心情
    dropped: {
      stage: () => ground(246) + child("mei", 128, 192, 1.35, { mood: "worry", r: [26, 30] }) + at(238, 250, 1, pic("ice-cream", 0, 0, 78), 118) + `<ellipse cx="206" cy="268" rx="22" ry="6" fill="#f7a1bd"/>` + `<path d="M178 226 q22 0 34 14" stroke="${GOLD}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round" fill="none"/>`,
      guess: { sad: () => at(0, 0, 1.62, headOf("mei", "sad")), happy: () => at(0, 0, 1.62, headOf("mei", "happy")), sleepy: () => at(0, 0, 1.62, headOf("mei", "sleepy")) + `<path d="M24 -48 h11 l-11 11 h11" ${pen(3)} fill="none"/>` },
      reveal: () => ground(118) + at(246, 116, 1, pic("ice-cream", 0, 0, 70), 118) + child("mei", 140, 56, 1.35, { mood: "sad" }) + move("ex-slide", tear(153, 62) + tear(129, 62), 0.4, 0, -10),
    },
    boom: {
      stage: () => `<rect x="-400" y="-100" width="1200" height="700" fill="#dfe3f0"/>` + pic("thunder", 92, 206, 118) + loud(158, 196, 1, 1.2) + under(268, 236, 1.15) + `<ellipse cx="262" cy="268" rx="24" ry="13" fill="#5a4a55"/><ellipse cx="254" cy="267" rx="5" ry="6" fill="#fff"/><ellipse cx="270" cy="267" rx="5" ry="6" fill="#fff"/><circle cx="254" cy="268" r="2.4" fill="#4a3a32"/><circle cx="270" cy="268" r="2.4" fill="#4a3a32"/>`,
      guess: { scared: () => pic("feel-scared", 0, 0, 104), happy: () => pic("feel-happy", 0, 0, 104), hungry: () => pic("feel-hungry", 0, 0, 104) },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#dfe3f0"/>` + pic("thunder", 70, 62, 92) + child("bro", 190, 60, 1.1, { mood: "worry" }) + under(190, 106, 1) + move("ex-slide", child("me", 286, 62, 1.2, { l: [-24, 32] }), 0.6, 80) + move("ex-pop", heart(240, 30, 1.1), 1.4),
    },
    blocks: {
      stage: () => child("bro", 116, 196, 1.3, { mood: "cry" }) + block(196, 262, 24, RED, 24) + block(232, 266, 24, "#8fc3ea", -12) + block(266, 260, 24, "#9fd48d", 40) + block(222, 232, 22, YELLOW, 58) + dash(296, 246, 1, 0.9),
      guess: {
        help: () => child("me", -33, 2, 0.78, { r: [24, 26] }) + child("bro", 34, 6, 0.72, { l: [-24, 26] }) + blockTower(0, 46, 17),
        tv: () => pic("tv", 14, -18, 72) + child("me", -22, 24, 0.78, { back: true }),
        snack: () => child("me", -6, -12, 1.12, { mood: "happy", r: [14, 14] }) + pic("cookie", 24, 6, 32),
      },
      reveal: () => child("me", 104, 52, 1.2, { mood: "smile", r: [34, 26] }) + child("bro", 268, 56, 1.12, { mood: "happy", l: [-34, 26] }) + move("ex-pop", block(172, 116, 28, RED), 0.2) + move("ex-pop", block(202, 116, 28, "#8fc3ea"), 0.6) + move("ex-pop", block(187, 88, 28, "#9fd48d"), 1) + move("ex-pop", block(187, 60, 28, YELLOW), 1.4),
    },
    carry: {
      stage: () => pic("granny", 150, 206, 126) + pic("canvas-tote", 76, 240, 72) + pic("plastic-bag", 224, 240, 72) + pic("shopping-basket", 284, 238, 76) + drops([[104, 166], [198, 164], [210, 182]]),
      guess: {
        help: () => pic("granny", 20, -8, 78) + child("me", -26, 2, 0.86, { r: [-4, 44], l: [-24, 38] }) + pic("canvas-tote", -34, 46, 36),
        hug: () => pic("granny", 22, -6, 80) + pic("plastic-bag", 38, 44, 34) + child("me", -28, 4, 0.86, { mood: "worry", l: [-18, -20], r: [18, -20] }) + arrow(-28, -24, -28, -46, 5),
        run: () => runsOff(),
      },
      reveal: () => pic("granny", 128, 72, 118) + pic("plastic-bag", 62, 104, 62) + child("me", 246, 52, 1.2, { mood: "happy", l: [-20, 40], r: [24, 36] }) + move("ex-slide", pic("canvas-tote", 278, 108, 58), 0.5, -90) + move("ex-pop", heart(188, 34, 1.2), 1.3),
    },
    nohug: {
      stage: () => child("me", 106, 194, 1.35, { mood: "happy", l: [-32, 14], r: [34, 14] }) + child("an", 258, 194, 1.35, { mood: "worry", l: [-22, 6], r: [22, 6] }) + `<path d="M218 176 q-8 7 0 14 M298 176 q8 7 0 14" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      guess: {
        wave: () => child("me", -30, -2, 0.88, { r: [22, 0] }) + child("an", 32, -2, 0.88, { r: [22, 2] }) + `<path d="M-4 -14 q6 6 2 13 M-10 -18 q3 0 4 2" stroke="${GOLD}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
        hug: () => child("an", 15, -12, 1.12, { mood: "worry" }) + child("me", -16, -12, 1.12, { mood: "happy", l: [22, 34], r: [40, 26] }),
        pull: () => pulls("an"),
      },
      reveal: () => child("me", 98, 54, 1.3, { mood: "happy", r: [26, -2] }) + child("an", 272, 54, 1.3, { mood: "smile" }) + move("ex-wave", `<path d="M142 34 q9 9 2 20 M152 28 q12 14 3 30" stroke="${GOLD}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`, 0.2) + move("ex-show", child("an", 272, 54, 1.3, { mood: "smile", l: [-26, -2] }), 1),
    },
    likes: {
      stage: () => child("me", 62, 212, 1.12) + says(112, 172, 62, 50, pic("dino", 0, 0, 44), -1, true) + child("mei", 312, 212, 1.12) + says(262, 172, 62, 50, pic("rabbit", 0, 0, 44), 1, true) + pic("gift", 187, 246, 66) + ask(187, 192, 1.4),
      guess: { rabbit: () => plush(pic("rabbit", 0, 0, 100), 0, 19, 1), dino: () => pic("dino", 0, 0, 100), car: () => toyCar(0, 0, 100) },
      reveal: () => child("me", 86, 52, 1.25, { r: [28, 24] }) + child("mei", 290, 52, 1.25, { mood: "happy", l: [-28, 24], r: [26, 8] }) + move("ex-slide", plush(pic("rabbit", 200, 88, 78), 200, 103, 0.78), 0.4, -64) + move("ex-pop", heart(236, 28, 1.2), 1.4),
    },
    miss: {
      stage: () => child("an", 142, 196, 1.35, { mood: "cry" }) + says(238, 186, 84, 70, pic("mom", 0, 0, 62), -1, true),
      guess: {
        sit: () => `<rect x="-50" y="34" width="100" height="9" rx="4" fill="#e0a86c" ${pen(2.2)}/>` + child("an", -22, -10, 0.92, { mood: "sad", legs: "M-6 46 V58 M6 46 V58" }) + child("me", 22, -10, 0.92, { l: [-22, 26], legs: "M-6 46 V58 M6 46 V58" }),
        laugh: () => child("me", -28, -8, 0.96, { mood: "happy", l: [2, 40], r: [33, 12], tilt: 6 }) + haha(-6, -44) + child("an", 33, 2, 0.8, { mood: "cry" }),
        leave: () => child("an", -32, 14, 0.78, { mood: "cry" }) + runner(20, -22, 0.78),
      },
      reveal: () => `<rect x="80" y="112" width="214" height="13" rx="6" fill="#e0a86c" ${pen(2.6)}/>` + child("an", 144, 50, 1.3, { mood: "sad", legs: "M-6 46 V58 M6 46 V58" }) + move("ex-slide", child("me", 226, 50, 1.3, { l: [-24, 28], legs: "M-6 46 V58 M6 46 V58" }), 0.3, 90) + move("ex-pop", heart(186, 24, 1.3), 1.3),
    },
    ears: {
      stage: () => child("bro", 187, 194, 1.45, { mood: "hurt", l: [-17, 3], r: [17, 3] }) + question(62, 178, 62, 74) + question(250, 178, 62, 74),
      guess: { loud: () => pic("speaker", 0, 0, 98), hungry: () => pic("feel-hungry", 0, 0, 104), thirsty: () => pic("feel-thirsty", 0, 0, 104) },
      reveal: () => pic("speaker", 68, 74, 92) + move("ex-wave", loud(120, 74, 1, 1.3), 0) + child("bro", 176, 54, 1.2, { mood: "hurt", l: [-17, 3], r: [17, 3] }) + move("ex-show", arrow(216, 76, 240, 76), 0.8) + move("ex-pop", pic("tree", 322, 62, 90) + child("bro", 278, 60, 1.12, { mood: "smile" }), 1.2),
    },
    tired: {
      stage: () => pic("sofa", 150, 226, 148) + at(150, 200, 1, pic("mom", 0, 0, 84), -10) + `<path d="M206 176 h12 l-12 12 h12 M228 156 h9 l-9 9 h9" ${pen(3)} fill="none"/>` + child("me", 290, 204, 1.2, { mood: "calm" }),
      guess: {
        read: () => child("me", -4, -14, 1.1, { sit: true, mood: "calm", l: [2, 32], r: [20, 30] }) + pic("book", 14, 24, 46),
        drum: () => child("me", 0, -18, 1.02, { mood: "happy", l: [-22, 6], r: [22, 6] }) + pic("drum", 0, 34, 62) + loud(36, 12, 1, 0.8) + loud(-36, 12, -1, 0.8),
        play: () => at(26, 8, 1, pic("mom", 0, 0, 66), -10) + `<path d="M40 -28 h8 l-8 8 h8" ${pen(2.6)} fill="none"/>` + child("me", -28, 6, 0.88, { mood: "shout", r: [18, 6], l: [-20, 6] }) + says(-6, -46, 44, 32, football(0, 0, 24), -1),
      },
      reveal: () => pic("sofa", 112, 84, 138) + at(112, 60, 1, pic("mom", 0, 0, 78), -10) + move("ex-show", `<path d="M166 38 h12 l-12 12 h12 M186 20 h9 l-9 9 h9" ${pen(3)} fill="none"/>`, 0.3) + move("ex-slide", child("me", 266, 46, 1.25, { sit: true, mood: "calm", l: [2, 32], r: [20, 30] }) + pic("book", 288, 90, 54), 0.4, 80),
    },
    wait: {
      stage: () => child("me", 86, 200, 1.25, { mood: "smile" }) + child("an", 284, 210, 1.15, { mood: "worry", l: [-6, 34] }) + pic("mom", 244, 216, 136),
      guess: {
        smile: () => child("me", -10, -10, 1.12, { mood: "happy", r: [24, -2] }) + `<path d="M26 -28 q8 8 2 18 M35 -33 q11 13 3 28" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round"/>` + pic("hourglass", 34, 36, 34),
        ask: () => child("me", -28, 12, 0.86, { mood: "shout" }) + child("an", 32, 14, 0.8, { mood: "worry" }) + says(-24, -46, 34, 30, ask(0, 0, 0.95), -1) + says(12, -50, 30, 26, ask(0, 0, 0.85), -1) + says(36, -26, 26, 24, ask(0, 0, 0.75), -1),
        pull: () => pulls("an"),
      },
      reveal: () => child("me", 86, 52, 1.28, { mood: "happy", r: [25, -2] }) + move("ex-wave", `<path d="M130 30 q9 9 2 20 M140 24 q12 14 3 30" stroke="${GOLD}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`, 0) + move("ex-slide", child("an", 226, 56, 1.2, { mood: "smile", l: [-24, 0] }), 1, 44) + pic("mom", 300, 80, 124),
    },
    splash: {
      stage: () => `<rect x="-400" y="-100" width="1200" height="700" fill="#dbe7f0"/>` + ground(254) + drops([[60, 160], [92, 190], [44, 214], [300, 164], [330, 196], [282, 206], [200, 158], [168, 184]]) + puddle(262, 268, 104) + child("mei", 134, 198, 1.25, { mood: "calm" }) + pic("rain-boots", 134, 272, 34) + says(212, 188, 74, 50, `<ellipse cx="-10" cy="8" rx="20" ry="7" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="2"/>${heart(16, -6, 1)}`, -1, true),
      guess: { happy: () => at(0, 0, 1.62, headOf("mei", "happy")), sad: () => at(0, 0, 1.62, headOf("mei", "sad")), angry: () => at(0, 0, 1.62, headOf("mei", "angry")) + `<path d="M-30 -48 q-6 -6 0 -11 M30 -48 q6 -6 0 -11" stroke="#e8694a" stroke-width="4" fill="none" stroke-linecap="round"/>` },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#dbe7f0"/>` + ground(110) + puddle(187, 124, 150) + move("ex-bob", child("mei", 187, 44, 1.25, { mood: "happy", l: [-26, 2], r: [26, 2] }), 0) + move("ex-slide", drops([[126, 96], [108, 78], [142, 80], [234, 80], [250, 96], [268, 78]]), 0.4, 0, 28) + drops([[60, 26], [88, 54], [300, 28], [326, 60]]),
    },
    // 上學
    hand: {
      stage: () => pic("teacher", 96, 210, 142) + child("me", 226, 206, 1.15, { mood: "calm" }) + deskOf(226, 246, 70) + child("an", 312, 206, 1.15) + deskOf(312, 246, 70) + says(254, 160, 44, 28, '<circle cx="-10" r="3" fill="#7b5a45"/><circle r="3" fill="#7b5a45"/><circle cx="10" r="3" fill="#7b5a45"/>', -1, true),
      guess: {
        raise: () => child("me", 0, -4, 1.15, { mood: "smile", r: [20, -32] }) + deskOf(0, 38, 84),
        shout: () => child("me", 0, -4, 1.15, { mood: "shout" }) + deskOf(0, 38, 84) + loud(27, -2, 1, 1) + loud(-27, -2, -1, 1),
        run: () => runsOff(),
      },
      reveal: () => pic("teacher", 98, 74, 140) + move("ex-show", arrow(170, 60, 196, 60), 0.9) + move("ex-slide", child("me", 262, 60, 1.25, { mood: "happy", r: [20, -32] }), 0.3, 0, 14) + deskOf(262, 104, 88) + move("ex-pop", says(318, 34, 44, 30, '<circle cx="-10" r="3" fill="#7b5a45"/><circle r="3" fill="#7b5a45"/><circle cx="10" r="3" fill="#7b5a45"/>', -1), 1.4),
    },
    line: {
      stage: () => ground(262) + pic("slide", 300, 212, 128) + child("an", 226, 212, 1) + child("mei", 184, 212, 1) + child("bro", 142, 214, 0.96) + child("me", 62, 196, 1.2, { mood: "calm" }) + ask(94, 168, 1.3),
      guess: {
        end: () => pic("slide", 32, -34, 52) + child("an", 24, 14, 0.62) + child("mei", -6, 14, 0.62) + child("me", -38, 14, 0.62, { mood: "happy" }) + arrow(-38, -34, -38, -8, 5),
        cut: () => pic("slide", 32, -34, 52) + child("mei", -38, 14, 0.62, { mood: "worry" }) + child("an", -12, 14, 0.62, { mood: "worry" }) + child("me", 22, 14, 0.62, { mood: "calm", l: [-24, 24], tilt: -8 }) + arrow(22, -34, 22, -8, 5),
        climb: () => pic("slide", -4, 0, 104) + at(20, 8, 0.62, child("me", 0, 0, 1, { back: true, l: [-18, 2], r: [18, 2] }), -28) + arrow(44, 26, 18, -22, 5),
      },
      reveal: () => ground(122) + pic("slide", 298, 68, 128) + child("an", 226, 72, 0.98) + child("mei", 184, 72, 0.98) + child("bro", 142, 74, 0.94) + move("ex-slide", child("me", 98, 72, 0.98, { mood: "happy" }), 0.4, -80) + move("ex-show", arrow(98, 18, 98, 42, 6), 1.3),
    },
    bell: {
      stage: () => pic("bell", 187, 212, 120) + loud(252, 206, 1, 1.5) + loud(122, 206, -1, 1.5) + pic("school", 312, 236, 78) + child("me", 58, 212, 1.05, { mood: "worry" }),
      guess: { classroom: () => pic("classroom", 0, 0, 106), playground: () => pic("slide", 0, 0, 104), home: () => pic("house", 0, 0, 104) },
      reveal: () => pic("bell", 66, 56, 78) + move("ex-wave", loud(108, 54, 1, 1.1), 0) + pic("classroom", 280, 74, 136) + move("ex-slide", child("me", 176, 66, 1.05, { run: true, mood: "happy", r: [22, 20] }), 0.4, -60),
    },
    toilet: {
      stage: () => child("me", 142, 202, 1.3, { mood: "worry", l: [-8, 38], r: [8, 38] }) + deskOf(142, 252, 104) + says(248, 192, 88, 74, pic("toilet", 0, 0, 64), -1, true),
      guess: {
        tell: () => teacherAnd(pic("toilet", 0, 0, 30)),
        hold: () => child("me", 0, -12, 1.15, { mood: "hurt", l: [-5, 40], r: [5, 40], legs: "M-7 44 L4 60 M7 44 L-4 60" }) + drops([[-32, -30], [32, -26], [-36, 0], [36, 4]]),
        run: () => pic("opp-open", 24, -10, 74) + runner(-12, 20, 0.78),
      },
      reveal: () => child("me", 70, 60, 1.12, { r: [20, -20] }) + move("ex-pop", says(122, 28, 60, 42, pic("toilet", 0, 0, 34), -1), 0.2) + pic("teacher", 200, 82, 108) + move("ex-show", arrow(256, 78, 276, 78), 1) + move("ex-pop", pic("restroom", 316, 78, 78), 1.3),
    },
    knee: {
      stage: () => ground(252) + pic("playground", 292, 206, 116) + child("me", 142, 196, 1.45, { sit: true, mood: "hurt", l: [6, 34], r: [22, 34] }) + `<circle cx="180" cy="263" r="6" fill="${RED}" stroke="#c0392b" stroke-width="1.600"/><path d="M182 268 v7" stroke="${RED}" stroke-width="3.4" stroke-linecap="round"/>`,
      guess: { nurse: () => pic("nurse", 0, 0, 106), library: () => pic("library", 0, 0, 104), swing: () => pic("swing", 0, 0, 104) },
      reveal: () => pic("nurse", 116, 74, 132) + child("me", 240, 44, 1.35, { sit: true, mood: "smile" }) + move("ex-pop", `<rect x="264" y="98" width="24" height="12" rx="6" fill="#f6d3a8" ${pen(2)}/><rect x="272" y="100" width="8" height="8" fill="#fff"/>`, 0.8),
    },
    pencil: {
      stage: () => child("me", 118, 200, 1.25, { mood: "worry" }) + deskOf(118, 248, 100) + openBook(118, 238, 1) + says(196, 182, 66, 50, at(0, 0, 1, pic("pencil", -6, 0, 46) + no(17, 6, 9)), -1, true) + child("an", 294, 206, 1.1) + deskOf(294, 248, 76) + pic("pencil-case", 294, 236, 42),
      guess: {
        ask: () => asks(pic("pencil", -12, 0, 30) + ask(16, 0, 0.95)),
        take: () => child("an", 24, -26, 0.8, { back: true }) + deskOf(8, 24, 88) + pic("pencil-case", 24, 12, 44) + child("me", -32, -8, 0.8, { mood: "calm", r: [44, 10] }) + pic("pencil", 8, -8, 26),
        play: () => runner(6, 0, 1.04) + football(-26, 48, 28),
      },
      reveal: () => child("me", 92, 58, 1.2, { mood: "happy", r: [28, 22] }) + child("an", 280, 58, 1.2, { l: [-28, 22] }) + move("ex-pop", says(140, 24, 74, 36, pic("pencil", -14, 0, 30) + ask(18, 0, 0.95), -1), 0.2) + move("ex-slide", pic("pencil", 176, 92, 58), 1, 60),
    },
    broke: {
      stage: () => brokenPot(232, 250, 1.35) + child("me", 116, 196, 1.3, { mood: "worry", l: [-14, 4], r: [14, 4] }),
      guess: {
        tell: () => teacherAnd(pic("potted-plant", 0, 0, 30)),
        hide: () => pic("rug", 0, 34, 104) + `<path d="M-30 30 C-28 4 28 4 30 30Z" fill="#c95b52" ${pen(2.4)}/>` + brokenPot(30, 40, 0.42) + child("me", -20, -34, 0.74, { mood: "worry", r: [18, 34] }),
        blame: () => brokenPot(-2, 50, 0.5) + child("me", -28, -14, 0.88, { mood: "shout", r: [32, 14] }) + child("an", 33, -12, 0.82, { mood: "worry" }),
      },
      reveal: () => brokenPot(230, 108, 1.1) + move("ex-slide", pic("teacher", 306, 72, 112), 0.5, 60) + move("ex-pop", pic("broom", 254, 70, 58), 1.2) + child("me", 90, 56, 1.22, { mood: "smile", r: [22, 10] }) + says(146, 26, 58, 38, pic("potted-plant", 0, 0, 30), -1),
    },
    sweep: {
      stage: () => pic("classroom", 130, 208, 140) + pic("bell", 236, 176, 48) + pic("broom", 240, 236, 70) + pic("mop", 308, 222, 92),
      guess: { sweep: () => child("me", -12, -8, 1.06, { mood: "happy", l: [16, 28], r: [22, 22] }) + pic("broom", 24, 20, 72), ball: PLAYS, sword: () => child("an", -28, 2, 0.88, { mood: "happy", r: [20, 14] }) + child("mei", 30, 2, 0.88, { mood: "happy", l: [-20, 14] }) + at(-2, -22, 1, pic("broom", 0, 0, 56), 96) + at(6, -22, 1, pic("broom", 0, 0, 56), 6) },
      reveal: () => child("me", 78, 52, 1.15, { mood: "happy", l: [14, 28], r: [22, 22] }) + move("ex-bob", pic("broom", 116, 88, 72), 0) + child("mei", 190, 52, 1.15, { mood: "smile", r: [22, 24] }) + move("ex-bob", pic("mop", 232, 88, 78), 0.2) + child("an", 306, 52, 1.15, { mood: "smile", l: [-18, 10], r: [20, 34] }) + pic("trash-can", 338, 106, 46),
    },
    lunch: {
      stage: () => child("me", 187, 186, 1.2, { mood: "happy", l: [-16, 30], r: [16, 30] }) + table(187, 238, 190) + pic("bento", 187, 222, 66) + pic("rice-bowl", 118, 222, 42) + pic("apple", 252, 224, 36),
      guess: { wash: () => pic("washing-hands", 0, 0, 104), ball: PLAYS, eat: () => child("me", 0, -20, 1.1, { mood: "shout", l: [-16, 32], r: [14, 14] }) + pic("spoon", 20, -4, 30) + table(0, 26, 92) + pic("rice-bowl", -10, 14, 42) },
      reveal: () => move("ex-pop", pic("washing-hands", 96, 74, 124), 0) + move("ex-show", arrow(168, 76, 194, 76), 0.8) + move("ex-pop", child("me", 272, 40, 1.1, { mood: "happy", l: [-14, 30], r: [14, 30] }) + table(272, 92, 130) + pic("bento", 272, 76, 58), 1.2),
    },
    found: {
      stage: () => pic("pencil-case", 232, 246, 84) + child("me", 128, 196, 1.3, { mood: "worry", r: [28, 30] }) + ask(232, 190, 1.8),
      guess: {
        give: () => pic("teacher", 18, 14, 92) + child("me", -34, 16, 0.76, { r: [22, 18] }) + pic("pencil-case", -12, 24, 32),
        keep: () => pic("pencil-case", 0, -40, 50) + arrow(0, -14, 0, 4, 5) + pic("school-bag", 0, 36, 62),
        trash: () => pic("pencil-case", 0, -42, 48) + arrow(0, -18, 0, -2, 5) + pic("trash-can", 0, 34, 68),
      },
      reveal: () => child("me", 60, 58, 1.1, { r: [24, 18] }) + pic("teacher", 162, 78, 114) + move("ex-show", arrow(222, 78, 244, 78), 0.8) + move("ex-pop", child("mei", 300, 54, 1.2, { mood: "happy", l: [-16, 32], r: [16, 32] }) + pic("pencil-case", 300, 100, 52), 1.2) + move("ex-slide", pic("pencil-case", 104, 84, 44), 0.2, -12),
    },
    shoes: {
      stage: () => pic("sports-field", 262, 214, 142) + child("me", 112, 200, 1.25, { mood: "happy", run: true, l: [-22, 6], r: [22, 8] }) + ask(168, 262, 1.5) + dash(56, 214, 1, 0.9),
      guess: { sneakers: () => pic("sneakers", 0, 0, 104), sandals: () => pic("sandals", 0, 0, 102), boots: () => pic("rain-boots", 0, 0, 102) },
      reveal: () => pic("sports-field", 278, 74, 134) + move("ex-slide", child("me", 158, 54, 1.25, { mood: "happy", run: true, l: [-22, 6], r: [22, 8] }), 0.6, -50) + move("ex-pop", pic("sneakers", 62, 84, 82), 0),
    },
    choose: {
      stage: () => child("me", 74, 220, 1.05) + child("mei", 187, 220, 1.05) + child("an", 300, 220, 1.05) + says(98, 170, 56, 44, football(0, 0, 36), -1) + says(211, 170, 56, 44, pic("crayons", 0, 0, 36), -1) + says(324, 170, 56, 44, pic("blocks", 0, 0, 36), -1),
      guess: {
        rps: () => pic("fist", -22, -22, 56) + pic("scissors", 24, -20, 50) + pic("hand", 0, 32, 58),
        mine: () => child("mei", -34, 18, 0.66, { mood: "worry" }) + child("an", 34, 18, 0.66, { mood: "worry" }) + child("me", 0, -2, 0.94, { mood: "angry", l: [-6, 34], r: [22, -6] }) + says(-20, -48, 48, 30, football(0, 0, 24), -1),
        grab: () => child("me", -31, -4, 0.86, { mood: "angry", r: [30, 24], l: [24, 30], tilt: -8 }) + child("an", 31, -4, 0.86, { mood: "angry", l: [-30, 24], r: [-24, 30], tilt: 8 }) + football(0, 18, 28),
      },
      reveal: () => child("me", 74, 54, 1.2, { mood: "happy", r: [28, 20] }) + child("an", 300, 54, 1.2, { mood: "happy", l: [-28, 20] }) + move("ex-pop", pic("hand", 150, 66, 58), 0.3) + move("ex-pop", pic("fist", 226, 66, 56), 0.3) + move("ex-pop", football(188, 116, 46), 1.4),
    },
    // 朋友
    join: {
      stage: () => ground(258) + child("an", 224, 204, 1.1, { mood: "happy", r: [24, 10] }) + child("mei", 324, 204, 1.1, { mood: "happy", l: [-24, 10] }) + football(274, 190, 38) + child("me", 78, 200, 1.2, { mood: "calm" }) + says(132, 172, 58, 42, football(-10, 0, 28) + ask(14, 0, 0.9), -1, true),
      guess: {
        ask: () => asks(football(-13, 0, 26) + ask(14, 0, 0.95)),
        grab: () => child("an", 34, 6, 0.8, { mood: "worry", l: [-24, 14], r: [-20, 22] }) + child("me", -20, -8, 0.96, { run: true, mood: "calm", l: [-6, 34], r: [10, 34], tilt: -8 }) + football(-18, 22, 34) + dash(12, -36, 1, 0.8),
        shout: () => shouts("an"),
      },
      reveal: () => ground(120) + move("ex-slide", child("me", 86, 58, 1.12, { mood: "happy", r: [24, 8] }), 0.6, -40) + child("mei", 187, 54, 1.12, { mood: "happy", l: [-22, 4], r: [22, 4] }) + child("an", 290, 58, 1.12, { mood: "happy", l: [-24, 8] }) + move("ex-bob", football(238, 34, 40), 0) + move("ex-pop", says(128, 22, 60, 34, football(-12, 0, 24) + ask(14, 0, 0.85), -1), 0.1),
    },
    borrow: {
      stage: () => child("an", 268, 200, 1.25, { mood: "happy", l: [-26, 34] }) + toyCar(224, 258, 66) + child("me", 90, 200, 1.25, { mood: "calm" }) + says(148, 176, 66, 48, toyCar(0, 0, 42), -1, true),
      guess: {
        ask: () => asks(toyCar(-12, 0, 32) + ask(17, 0, 0.95)) + toyCar(6, 54, 30),
        grab: () => child("me", -31, -6, 0.86, { mood: "angry", r: [30, 24], l: [24, 30], tilt: -8 }) + child("an", 31, -6, 0.86, { mood: "worry", l: [-28, 26], tilt: -6 }) + toyCar(0, 18, 40),
        hide: () => toyCar(0, -40, 52) + arrow(0, -16, 0, 4, 5) + pic("school-bag", 0, 36, 62),
      },
      reveal: () => child("me", 92, 58, 1.2, { mood: "happy", r: [28, 26] }) + child("an", 282, 58, 1.2, { mood: "smile", l: [-28, 26] }) + move("ex-pop", says(144, 24, 76, 36, toyCar(-14, 0, 34) + ask(20, 0, 0.95), -1), 0.1) + move("ex-slide", toyCar(168, 98, 64), 1, 66),
    },
    bump: {
      stage: () => ground(258) + child("me", 122, 198, 1.25, { mood: "worry", l: [-24, 14], r: [22, 12], tilt: -6 }) + bang(180, 196, 1.7) + child("an", 238, 210, 1.2, { sit: true, mood: "hurt", l: [-18, 40] }),
      guess: {
        sorry: () => child("me", -26, -2, 0.96, { mood: "worry", l: [-2, 30], r: [4, 30], tilt: 14 }) + child("an", 30, 12, 0.8, { mood: "calm" }) + says(4, -46, 44, 32, heart(0, 0, 1), -1),
        run: () => child("an", -30, 10, 0.8, { sit: true, mood: "hurt" }) + runner(22, -22, 0.76),
        play: () => child("an", -32, 14, 0.76, { sit: true, mood: "hurt" }) + child("me", 18, -26, 0.8, { mood: "happy", back: false, l: [-22, 6], r: [22, 6] }) + football(42, 28, 28),
      },
      reveal: () => ground(120) + child("me", 122, 56, 1.22, { mood: "worry", r: [26, 28], tilt: 6 }) + child("an", 232, 60, 1.2, { mood: "calm", l: [-26, 26] }) + move("ex-pop", says(172, 24, 60, 38, heart(-12, 0, 0.95) + pic("bandage", 14, 0, 26), -1), 0.3),
    },
    thanks: {
      stage: () => child("an", 116, 198, 1.3, { mood: "smile", r: [28, 22] }) + pic("pencil", 176, 226, 46) + child("me", 258, 198, 1.3, { mood: "calm", l: [-26, 24] }) + arrow(150, 268, 214, 268, 5),
      guess: {
        thank: () => child("me", -10, 0, 1.08, { mood: "happy", l: [-4, 30], r: [6, 30], tilt: 6 }) + says(26, -44, 46, 36, heart(0, 0, 1.15), -1),
        push: () => pushes("an"),
        turn: () => child("an", -28, 2, 0.88, { mood: "calm", r: [22, 20] }) + pic("pencil", 0, 20, 26) + child("me", 30, 2, 0.88, { back: true }) + arrow(24, -36, 44, -36, 4),
      },
      reveal: () => child("me", 116, 56, 1.25, { mood: "happy", l: [-10, 32], r: [14, 30], tilt: 6 }) + pic("pencil", 132, 98, 36) + move("ex-pop", says(182, 28, 62, 42, heart(0, 0, 1.4), -1), 0.3) + move("ex-show", child("an", 262, 56, 1.25, { mood: "happy" }), 1),
    },
    turns: {
      stage: () => child("me", 92, 198, 1.25, { mood: "calm", r: [34, 26] }) + child("mei", 282, 198, 1.25, { mood: "calm", l: [-34, 26] }) + toyCar(187, 238, 86),
      guess: {
        turns: () => child("me", -32, 14, 0.76, { mood: "happy" }) + toyCar(-20, 56, 30) + child("mei", 32, 14, 0.76, { mood: "smile" }) + `<path d="M-22 -24 Q0 -46 22 -24" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M10 -24 L23 -23 L22 -36" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + pic("hourglass", 0, -52, 24),
        tug: () => child("me", -31, -6, 0.86, { mood: "angry", r: [30, 24], l: [24, 30], tilt: -10 }) + child("mei", 31, -6, 0.86, { mood: "angry", l: [-30, 24], r: [-24, 30], tilt: 10 }) + toyCar(0, 18, 38),
        hide: () => toyCar(0, -38, 54) + arrow(0, -14, 0, 4, 5) + pic("cardboard-box", 0, 38, 62),
      },
      reveal: () => child("me", 74, 56, 1.15, { mood: "happy", r: [26, 34] }) + toyCar(122, 112, 52) + move("ex-show", arrow(166, 76, 184, 76), 0.8) + move("ex-pop", pic("hourglass", 176, 38, 44), 0.6) + move("ex-pop", child("mei", 246, 56, 1.15, { mood: "happy", r: [26, 34] }) + toyCar(296, 112, 52), 1.3),
    },
    ouch: {
      stage: () => ground(258) + child("me", 232, 198, 1.28, { mood: "hurt", l: [6, 24], r: [10, 30] }) + bang(184, 200, 1.7) + child("an", 126, 198, 1.25, { mood: "worry", l: [-22, 12], r: [22, 10], tilt: 6 }),
      guess: {
        say: () => child("me", -28, 8, 0.92, { mood: "worry", l: [6, 24], r: [10, 30] }) + child("an", 34, 14, 0.78, { mood: "worry" }) + says(0, -44, 48, 36, bang(0, 0, 0.9), -1),
        push: () => pushes("an"),
        yell: () => shouts("an"),
      },
      reveal: () => child("me", 100, 56, 1.25, { mood: "calm", l: [6, 24], r: [10, 30] }) + move("ex-pop", says(152, 26, 54, 40, bang(0, 0, 1), -1), 0.2) + child("an", 274, 56, 1.25, { mood: "worry", l: [-4, 30], r: [4, 30] }) + move("ex-pop", says(224, 26, 50, 38, heart(0, 0, 1.1), 1), 1.2),
    },
    lose: {
      stage: () => child("me", 92, 200, 1.25, { mood: "sad" }) + pic("chess", 187, 246, 92) + child("an", 284, 200, 1.25, { mood: "happy", r: [22, 4] }) + pic("trophy", 328, 178, 52),
      guess: {
        breathe: () => child("me", 0, -8, 1.18, { mood: "rest", l: [-3, 34], r: [3, 34] }) + `<path d="M28 -4 q9 -6 18 0 M28 6 q9 6 18 0 M-28 -4 q-9 -6 -18 0 M-28 6 q-9 6 -18 0" stroke="#8fc3ea" stroke-width="3.8" fill="none" stroke-linecap="round"/>`,
        flip: () => child("me", -18, 0, 0.96, { mood: "angry", l: [22, 12], r: [30, 6] }) + at(28, -8, 1, pic("chess", 0, 0, 58), 48) + dash(44, 34, -1, 0.6) + bang(34, -48, 0.8),
        snatch: () => child("an", 34, 6, 0.8, { mood: "worry", l: [-24, 14] }) + child("me", -20, -6, 0.96, { run: true, mood: "angry", l: [-8, 34], r: [10, 34], tilt: -8 }) + pic("trophy", -22, 24, 42) + dash(12, -36, 1, 0.8),
      },
      reveal: () => child("me", 74, 56, 1.2, { mood: "rest", l: [-3, 34], r: [3, 34] }) + move("ex-wave", `<path d="M104 50 q10 -7 20 0 M104 62 q10 7 20 0" stroke="#8fc3ea" stroke-width="4.4" fill="none" stroke-linecap="round"/>`, 0) + move("ex-show", arrow(138, 78, 158, 78), 1) + move("ex-pop", child("me", 196, 60, 1.02, { mood: "smile" }) + pic("chess", 254, 104, 66) + child("an", 312, 60, 1.02, { mood: "smile" }), 1.4),
    },
    alone: {
      stage: () => ground(258) + child("mei", 262, 198, 1.28, { mood: "sad", l: [-6, 34], r: [6, 34] }) + football(262, 250, 38) + child("me", 92, 200, 1.2, { mood: "calm" }),
      guess: {
        invite: () => child("me", -29, 8, 0.88, { mood: "happy", r: [28, 16] }) + child("mei", 32, 8, 0.86, { mood: "smile" }) + says(-4, -44, 52, 34, football(0, 0, 26), -1),
        steal: () => child("mei", 32, 6, 0.8, { mood: "sad", l: [-24, 14] }) + child("me", -22, -6, 0.96, { run: true, mood: "calm", l: [-8, 34], r: [10, 34], tilt: -8 }) + football(-22, 24, 34) + dash(10, -38, 1, 0.8),
        laugh: () => child("an", -8, -22, 0.8, { mood: "happy", l: [6, 30], r: [28, 24] }) + child("me", -34, -14, 0.8, { mood: "happy", r: [12, 14] }) + haha(4, -50) + child("mei", 34, 24, 0.68, { mood: "sad" }),
      },
      reveal: () => ground(120) + move("ex-slide", child("me", 124, 56, 1.22, { mood: "happy", r: [26, 8] }), 0.3, -60) + child("mei", 254, 56, 1.22, { mood: "happy", l: [-26, 8] }) + move("ex-bob", football(189, 48, 46), 1),
    },
    nope: {
      stage: () => child("me", 92, 200, 1.25, { mood: "calm" }) + says(148, 172, 62, 44, football(0, 0, 34), -1) + child("an", 272, 200, 1.25, { mood: "calm", l: [-24, 4], r: [12, 34] }) + pic("book", 292, 252, 48) + `<path d="M232 188 q-8 8 0 16" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      guess: {
        other: () => child("me", -32, 2, 0.88, { mood: "happy", r: [22, 10] }) + child("mei", 32, 2, 0.88, { mood: "happy", l: [-22, 10] }) + football(0, -10, 28),
        beg: () => pulls("an") + says(-22, -48, 30, 24, football(0, 0, 18), -1) + says(12, -50, 28, 22, football(0, 0, 16), -1),
        grab: () => child("an", 34, 8, 0.8, { mood: "worry", l: [-24, 14] }) + child("me", -20, -6, 0.94, { run: true, mood: "calm", l: [-8, 34], r: [10, 34], tilt: -8 }) + pic("book", -20, 24, 38) + dash(12, -36, 1, 0.8),
      },
      reveal: () => child("me", 74, 56, 1.18, { mood: "happy", r: [24, 8] }) + move("ex-slide", child("mei", 184, 56, 1.18, { mood: "happy", l: [-24, 8] }), 0.3, 60) + move("ex-bob", football(129, 44, 40), 0.8) + child("an", 306, 60, 1.1, { mood: "smile", l: [6, 32], r: [22, 0] }) + pic("book", 302, 104, 42),
    },
    apart: {
      stage: () => child("an", 98, 200, 1.25, { mood: "happy", r: [24, 12] }) + football(150, 256, 46) + child("me", 262, 200, 1.25, { mood: "calm" }) + says(320, 176, 62, 50, pic("crayons", 0, 0, 40), -1, true),
      guess: {
        draw: () => child("me", 0, -22, 1.04, { mood: "happy", l: [-14, 32], r: [16, 32] }) + `<rect x="-46" y="20" width="92" height="38" rx="4" fill="#fff" ${pen(2.4)}/><path d="M-30 50 v-14 l10 -9 l10 9 v14z" fill="#f48f9b" ${pen(1.8)}/><circle cx="16" cy="32" r="6" fill="${YELLOW}"/>` + pic("pencil", 26, 16, 26),
        shout: () => shouts("an"),
        hide: () => football(0, -38, 44) + arrow(0, -14, 0, 4, 5) + pic("cardboard-box", 0, 38, 62),
      },
      reveal: () => child("an", 84, 54, 1.2, { mood: "happy", r: [24, 0] }) + football(134, 112, 42) + move("ex-pop", child("me", 270, 38, 1.12, { mood: "happy", l: [-14, 32], r: [16, 32] }) + `<rect x="214" y="88" width="112" height="46" rx="5" fill="#fff" ${pen(2.6)}/><path d="M232 126 v-18 l13 -11 l13 11 v18z" fill="#f48f9b" ${pen(2)}/><circle cx="294" cy="104" r="8" fill="${YELLOW}"/>`, 0.4),
    },
    teased: {
      stage: () => child("an", 92, 200, 1.2, { mood: "happy", r: [28, 18] }) + child("bro", 152, 208, 1.08, { mood: "happy", r: [28, 18] }) + child("me", 270, 198, 1.28, { mood: "sad" }) + loud(196, 200, 1, 0.9),
      guess: {
        tell: () => child("me", -27, 4, 0.88, { mood: "calm", r: [28, 14] }) + child("an", 31, 9, 0.8, { mood: "calm" }) + says(4, -45, 60, 38, at(-8, 0, 0.72, headOf("an", "happy")) + no(18, 6, 9), -1),
        push: () => pushes("an"),
        yell: () => shouts("an"),
      },
      reveal: () => child("me", 66, 58, 1.18, { mood: "calm", r: [27, 14] }) + move("ex-pop", says(118, 24, 72, 40, at(-12, 0, 0.78, headOf("an", "happy")) + no(18, 6, 10), -1), 0.2) + child("an", 178, 60, 1.12, { mood: "calm" }) + move("ex-show", arrow(210, 80, 232, 80), 1.6) + move("ex-pop", pic("teacher", 298, 78, 106), 1.9),
    },
    stop: {
      stage: () => child("an", 128, 200, 1.28, { mood: "smile", r: [42, 24], l: [34, 32], tilt: -6 }) + child("me", 232, 200, 1.28, { mood: "worry", l: [-32, 26], tilt: -8 }) + arrow(190, 278, 158, 278, 5),
      guess: {
        stop: () => child("me", -14, 0, 1.04, { mood: "calm", r: [26, 14] }) + pic("hand", 28, 4, 56),
        pull: () => child("me", 31, -6, 0.88, { mood: "angry", l: [-30, 24], r: [-24, 30], tilt: 10 }) + child("an", -31, -6, 0.88, { mood: "worry", r: [30, 24], tilt: 8 }) + arrow(-6, 56, 18, 56, 4),
        yell: () => shouts("an"),
      },
      reveal: () => child("me", 126, 54, 1.28, { mood: "calm", r: [28, 14] }) + move("ex-pop", pic("hand", 180, 72, 72), 0.2) + move("ex-slide", child("an", 292, 56, 1.22, { mood: "calm" }), 0.8, -46) + move("ex-show", arrow(226, 112, 252, 112), 1),
    },
  };

  // ---------- 自然, as many again (TY, 2026-12-25: 「自然再加一倍的題目」) ----------
  const wash = (fill) => `<rect x="-400" y="-300" width="1200" height="900" fill="${fill}"/>`;
  // Part of a picture of the app, larger, in a round-cornered frame: fx, fy is its middle there (0 to 1), k how much larger.
  const closeUp = (name, x, y, w, fx, fy, k) => `<svg x="${round(x - w / 2)}" y="${round(y - w / 2)}" width="${w}" height="${w}" viewBox="${round((fx - 0.5 / k) * 100)} ${round((fy - 0.5 / k) * 100)} ${round(100 / k)} ${round(100 / k)}"><rect x="-100" y="-100" width="300" height="300" fill="#fffdf8"/><image href="img/zhuyin/${name}.webp" x="0" y="0" width="100" height="100"/></svg><rect x="${round(x - w / 2)}" y="${round(y - w / 2)}" width="${w}" height="${w}" rx="3" fill="none" stroke="${GOLD}" stroke-width="4"/>`;
  const shellOnly = (x, y, s) => at(x, y, s, `<path d="M-34 26 C-44 -10 -20 -34 6 -32 C34 -30 44 -4 34 26Z" fill="#e8a765" ${pen(2.8)}/><path d="M-6 26 C-26 12 -12 -14 6 -12 C22 -10 22 12 8 12 C-2 12 0 0 8 2" fill="none" ${pen(3)}/><path d="M-34 26 H34" ${pen(3)}/><ellipse cx="-24" cy="20" rx="7" ry="5" fill="#a9c98d" ${pen(1.8)}/>`);
  const webOf = (x, y, r) => at(x, y, 1, `${[0, 45, 90, 135].map((a) => `<path d="M${-r} 0 H${r}" transform="rotate(${a})"/>`).join("")}${[0.32, 0.6, 0.88].map((k) => `<path d="M${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `${round(r * k * Math.cos((a * Math.PI) / 180))} ${round(r * k * Math.sin((a * Math.PI) / 180))}`).join(" L")}Z"/>`).join("")}`).replace("<g ", '<g fill="none" stroke="#a9b1bd" stroke-width="2.4" stroke-linecap="round" ');
  const boughOf = (x1, x2, y) => `<path d="M${x1} ${y} H${x2}" stroke="${LINE}" stroke-width="13" stroke-linecap="round"/><path d="M${x1} ${y} H${x2}" stroke="#c98d5b" stroke-width="8" stroke-linecap="round"/>`;
  // A leaf of 含羞草: open, or with its small leaves folded along the stalk.
  function mimosa(x, y, s, folded, color) {
    const fill = color || "#7cc06a";
    const pairs = [-34, -22, -10, 2, 14, 26].map((v) => [-1, 1].map((d) => (folded
      ? `<ellipse cx="0" cy="-11" rx="3.6" ry="12" fill="${fill}" ${pen(1.8)} transform="translate(${d * 3},${v}) rotate(${d * 14})"/>`
      : `<ellipse cx="0" cy="-17" rx="5" ry="16" fill="${fill}" ${pen(1.8)} transform="translate(${d * 2},${v}) rotate(${d * 74})"/>`)).join("")).join("");
    return at(x, y, s, `${twice("M0 56 V-40", color || "#a5cf8a", 7, 3.6)}${pairs}`);
  }
  const potatoCut = (x, y, s) => at(x, y, s, `<ellipse rx="36" ry="27" fill="#c99a62" ${pen(2.6)}/><ellipse rx="29" ry="20.5" fill="#fbe7a6"/><path d="M-14 -4 q8 -8 18 -5" stroke="#fff6d8" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  const lotusCut = (x, y, s) => at(x, y, s, `<circle r="36" fill="#f3d9bd" ${pen(2.6)}/><circle r="30" fill="#fdf1e2"/><circle r="6" fill="#7d573d"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="0" cy="-19" rx="5.4" ry="7.4" fill="#7d573d" transform="rotate(${a})"/>`).join("")}`);
  const soilBed = '<rect x="-60" y="34" width="120" height="60" fill="#d9b48c"/><path d="M-60 34 H60" stroke="#b98a62" stroke-width="3"/>';
  const FLOWER = {
    seed: (x, y, s) => at(x, y, s, '<path d="M0 -30 C18 -10 20 18 0 26 C-20 18 -18 -10 0 -30Z" fill="#4a4440" stroke="#2f2a27" stroke-width="2.6"/><path d="M-7 -8 C-9 4 -7 14 -4 20 M7 -8 C9 4 7 14 4 20 M0 -20 V22" stroke="#fff6e6" stroke-width="3" fill="none" stroke-linecap="round"/>'),
    sprout: (x, y, s) => at(x, y, s, `${soilBed}${twice("M0 36 V14", "#9fd48d", 7, 3.6)}<path d="M0 14 q-4 -13 -19 -12 q2 13 19 12z M0 14 q4 -13 19 -12 q-2 13 -19 12z" fill="#9fd48d" ${pen(2.2)}/>`),
    tall: (x, y, s) => at(x, y, s, `${soilBed}<g transform="translate(0,36) scale(0.74) translate(0,-36)">${twice("M0 36 V-42", "#7cc06a", 8, 4.4)}${[[18, -1], [18, 1], [0, -1], [-4, 1], [-20, -1], [-24, 1]].map(([v, d]) => `<path d="M0 ${v} q${d * 8} -16 ${d * 30} -14 q${d * -4} 16 ${d * -30} 14z" fill="#9fd48d" ${pen(2.2)}/>`).join("")}<path d="M-9 -40 q9 -16 18 0 q-9 8 -18 0z" fill="#7cc06a" ${pen(2.2)}/></g>`),
    flower: (x, y, s) => at(x, y, s, `${soilBed}${pic("sunflower", 0, -12, 106)}`),
  };
  // The app has a chick only half out of its shell.
  const littleChick = (x, y, s) => at(x, y, s, `${twice("M-7 30 V40 M7 30 V40", "#f0a04b", 6, 3)}<ellipse cy="12" rx="23" ry="21" fill="#fbdc62" ${pen(2.6)}/><circle cy="-14" r="18" fill="#fbdc62" ${pen(2.6)}/><ellipse cx="-20" cy="12" rx="5" ry="10" fill="#f3c93f" ${pen(2)} transform="rotate(16 -20 12)"/><ellipse cx="20" cy="12" rx="5" ry="10" fill="#f3c93f" ${pen(2)} transform="rotate(-16 20 12)"/><path d="M-6 -11 h12 l-6 7z" fill="#f0964b" ${pen(1.8)}/><circle cx="-7" cy="-17" r="2.4" fill="#4a3a32"/><circle cx="7" cy="-17" r="2.4" fill="#4a3a32"/><path d="M-2 -32 q-3 -7 -8 -7 M1 -32 q3 -6 7 -5" ${pen(2)} fill="none"/>`);
  const HATCH = { egg: (x, y, s) => pic("one-egg", x, y, round(88 * s)), crack: (x, y, s) => pic("chick", x, y, round(92 * s)), chick: littleChick, rooster: (x, y, s) => pic("rooster", x, y, round(96 * s)) };
  const lensOf = (x, y, s, inner) => at(x, y, s, `${twice("M27 27 L48 50", "#5b9fe0", 14, 8)}<circle r="37" fill="#eef8fd" ${pen(6)}/><circle r="37" fill="none" stroke="#c9d3dd" stroke-width="3"/>${inner || ""}<path d="M-24 -14 q6 -12 16 -14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  const seaAt = (y) => `<rect x="-400" y="${y}" width="1200" height="400" fill="#8fc9ee"/><path d="M-400 ${y} ${"q10 -7 20 0 t20 0 ".repeat(30)}" stroke="#5aa9dc" stroke-width="2.6" fill="none"/>`;
  // Wind that can be seen: long curls.
  const windOf = (x, y, s) => at(x, y, s, '<path d="M-40 -16 H16 a11 11 0 1 0 -11 -11 M-44 2 H34 a12 12 0 1 1 -12 12 M-34 20 H2 a9 9 0 1 1 -9 9" stroke="#6bb3e0" stroke-width="5.5" fill="none" stroke-linecap="round"/>');
  // A hermit crab; k: how large its shell is, 0 for none.
  const hermit = (x, y, s, k, worried) => at(x, y, s, `${k ? at(-10 - k * 7, 8 - k * 17, k, `<path d="M26 18 C34 -8 14 -30 -10 -26 C-32 -22 -40 2 -28 14 C-18 26 10 26 26 18Z" fill="#e8a765" ${pen(2.6 / k)}/><path d="M-26 8 C-26 -8 -8 -18 4 -8 C12 0 4 12 -6 8" fill="none" ${pen(2.6 / k)}/>`) : `<path d="M4 16 C-14 20 -34 16 -34 2 C-34 -8 -22 -8 -20 0 C-18 6 -8 4 2 2Z" fill="#fbd0c0" ${pen(2.4)}/>`}`
    + `${twice("M10 18 L2 30 M20 20 L18 32 M30 18 L36 29", "#ee7f66", 7, 3.4)}<path d="M0 6 C2 -8 34 -8 36 8 C36 22 0 22 0 6Z" fill="#ee7f66" ${pen(2.4)}/><path d="M32 0 C44 -14 56 -2 46 8 L42 2 L38 10Z" fill="#ee7f66" ${pen(2.2)}/>${twice("M14 -4 V-14 M24 -4 V-14", "#ee7f66", 5, 2.4)}<circle cx="14" cy="-16" r="4.4" fill="#fff" ${pen(1.6)}/><circle cx="24" cy="-16" r="4.4" fill="#fff" ${pen(1.6)}/><circle cx="15" cy="-16" r="2" fill="#4a3a32"/><circle cx="25" cy="-16" r="2" fill="#4a3a32"/><path d="M15 ${worried ? 12 : 9} q4 ${worried ? -4 : 3} 8 0" stroke="#4a3a32" stroke-width="1.8" fill="none" stroke-linecap="round"/>${worried ? drops([[40, -18], [-6, -14]]) : ""}`);
  const worm = (x, y, s) => at(x, y, s, `${[-40, -26, -12, 2, 16].map((a, i) => `<circle cx="${a}" cy="${i % 2 ? -3 : 2}" r="11.5" fill="#fffaf0" ${pen(2.4)}/>`).join("")}<circle cx="32" cy="-4" r="14" fill="#fffaf0" ${pen(2.4)}/><circle cx="29" cy="-6" r="2.2" fill="#4a3a32"/><circle cx="39" cy="-6" r="2.2" fill="#4a3a32"/><path d="M31 1 q3 3 6 0" stroke="#4a3a32" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="25" cy="0" rx="2.6" ry="1.7" fill="#f7a8a8"/>`);
  // 桑葉: broad, with a toothed edge.
  const mulberryLeaf = (x, y, s) => {
    const edge = Array.from({ length: 41 }, (_, i) => {
      const t = (i / 40) * 2 - 1;
      const a = t * Math.PI;
      const r = i % 2 ? 1 : 0.9;
      return `${round(r * 30 * Math.sin(a) * (1 - 0.18 * Math.cos(a)))} ${round(6 + r * (-38 * Math.cos(a) + (Math.abs(t) > 0.86 ? -12 * (Math.abs(t) - 0.86) * 7 : 0)))}`;
    });
    return at(x, y, s, `${twice("M0 32 V54", "#7cc06a", 7, 3.4)}<path d="M${edge.join(" L")}Z" fill="#7cc06a" ${pen(2.4)}/><path d="M0 34 V-20 M0 24 L-18 8 M0 24 L18 8 M0 8 L-15 -8 M0 8 L15 -8" stroke="#4d9450" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
  };
  const mungs = (x, y, s) => at(x, y, s, `${[[-28, -8, 5], [-22, -15, 4], [-15, -22, 3], [-7, -28, 2]].map(([from, high, n]) => Array.from({ length: n + 1 }, (_, i) => `<ellipse cx="${round(from + (i * -2 * from) / n)}" cy="${high}" rx="6" ry="4.8" fill="#7fae4e" ${pen(1.5)} transform="rotate(${(i * 47) % 50 - 25} ${round(from + (i * -2 * from) / n)} ${high})"/><path d="M${round(from + (i * -2 * from) / n) - 2} ${high} h4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`).join("")).reverse().join("")}<path d="M-40 -6 H40 C38 20 24 30 0 30 C-24 30 -38 20 -40 -6Z" fill="#8fc3ea" ${pen(2.6)}/>`);
  // How high the red stands: level 0 to 1.
  const thermo = (x, y, s, level, inner) => at(x, y, s, `<path d="M-13 -48 a13 13 0 0 1 26 0 V24 a22 22 0 1 1 -26 0Z" fill="#fff" ${pen(3)}/>${[-44, -32, -20, -8, 4, 16].map((v) => `<path d="M6 ${v} h6" stroke="#9aa5b3" stroke-width="2.2"/>`).join("")}<circle cy="41" r="15" fill="${RED}"/>${inner || `<path d="M0 41 V${round(26 - level * 72)}" stroke="${RED}" stroke-width="8" stroke-linecap="round"/>`}`);
  const beatOf = (x, y, s, n) => at(x, y, s, `<path d="M-46 0 ${n === 0 ? "H46" : Array.from({ length: n }, () => `h${round(46 / n - 8)} l4 -14 l8 28 l4 -14 h${round(46 / n - 8)}`).join(" ")}" stroke="#e8694a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  const bloodDrop = (x, y, s) => at(x, y, s, `<path d="M0 -36 C16 -10 26 2 26 14 a26 26 0 0 1 -52 0 C-26 2 -16 -10 0 -36Z" fill="${RED}" ${pen(2.8)}/><path d="M-13 14 q1 10 10 12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`);
  // A child's bones on an X-ray picture, with a friendly face.
  const xray = (x, y, s) => at(x, y, s, `<rect x="-44" y="-60" width="88" height="120" rx="9" fill="#33507a" ${pen(3)}/>${twice("M0 -16 V22 M-14 -8 H14 M-12 2 H12 M-10 12 H10 M-14 -8 L-24 12 M14 -8 L24 12 M-9 24 H9 M-8 26 V48 M8 26 V48", "#fff", 8, 5.5)}<circle cy="-36" r="16" fill="#fff" ${pen(2.4)}/><circle cx="-6" cy="-38" r="3.4" fill="#33507a"/><circle cx="6" cy="-38" r="3.4" fill="#33507a"/><path d="M-6 -28 q6 5 12 0" stroke="#33507a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
  const spoonOf = (x, y, s, kind, turn) => {
    const [fill, dark] = { iron: ["#cfd6de", "#8f9aa8"], wood: ["#c98d5b", "#a06b3f"], plastic: ["#f7a1bd", "#e0708f"] }[kind];
    return at(x, y, s, `${twice("M0 -4 V-50", fill, 13, 8)}<ellipse cy="20" rx="17" ry="25" fill="${fill}" ${pen(2.6)}/>${kind === "wood" ? `<path d="M-6 4 V36 M4 2 V38 M0 -8 V-44" stroke="${dark}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : `<ellipse cy="21" rx="11" ry="18" fill="${dark}" opacity=".45"/><path d="M-6 10 q2 -8 7 -9" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round"/>`}`, turn);
  };
  const soupOf = (x, y, s, inner) => at(x, y, s, `${inner || ""}<path d="M-78 0 H78 C74 38 44 54 0 54 C-44 54 -74 38 -78 0Z" fill="#f48f9b" ${pen(3)}/><path d="M-78 0 H78" ${pen(5)}/><path d="M-50 20 q12 9 25 0 t25 0 t25 0 t25 0" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round" opacity=".8"/>`);
  const shirtOf = (x, y, s, black) => at(x, y, s, `<path d="M-14 -34 q14 12 28 0 L44 -18 L34 6 L24 0 V38 H-24 V0 L-34 6 L-44 -18Z" fill="${black ? "#3d3d46" : "#fff"}" ${pen(3)}/><path d="M-14 -34 q14 12 28 0" fill="none" ${pen(2.4)}/>${face(0, 10, 0.9).replace(/#4a3a32/g, black ? "#fff" : "#4a3a32")}`);
  const sunRays = (x, y) => [-24, 0, 24].map((d) => `<path d="M${x + d} ${y} v22 m-6 -7 l6 8 l6 -8" stroke="${GOLD}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  const breeze = `<path d="M-14 -10 H6 a6 6 0 1 0 -6 -7 M-16 0 H14 a6 6 0 1 1 -6 7 M-14 10 H-2" stroke="#6bb3e0" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const heatOf = (x, y, s) => at(x, y, s, [-16, 0, 16].map((a) => `<path d="M${a} 12 q-7 -7 0 -13 t0 -13" stroke="#e8694a" stroke-width="4.4" fill="none" stroke-linecap="round"/>`).join(""));
  const STRAW = (d, color) => `<path d="${d}" stroke="${LINE}" stroke-width="12" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${color || "#fff"}" stroke-width="7.4" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${color ? "#d94a3d" : "#5b9fe0"}" stroke-width="7.4" stroke-dasharray="6 7" fill="none"/>`;
  const redStraw = (x, y, s) => glass(x, y, s) + at(x, y, s, STRAW("M34 -66 L-14 42", "#ee6055"));
  const strawGlass = (x, y, s, broken, color) => glass(x, y, s, broken ? STRAW("M2 -10 L-20 42", color) : STRAW("M12 -14 L-14 42", color)) + at(x, y, s, broken ? STRAW("M24 -66 L10 -17", color) : STRAW("M34 -66 L12 -14", color));
  // A glass with a band of oil on the water, or under it.
  const oilGlass = (x, y, s, up) => at(x, y, s, `<path d="M-33 ${up ? -4 : -22} H33 L29 46 a6 6 0 0 1 -6 5 H-23 a6 6 0 0 1 -6 -5Z" fill="#a9d6f2"/>${up ? '<path d="M-35 -24 H35 L33.4 -3 H-33.4Z" fill="#f6c93f"/><path d="M-33 -3 H33" stroke="#d9a02e" stroke-width="2.4"/>' : '<path d="M-31 28 H31 L29 46 a6 6 0 0 1 -6 5 H-23 a6 6 0 0 1 -6 -5Z" fill="#f6c93f"/><path d="M-31 28 H31" stroke="#d9a02e" stroke-width="2.4"/>'}<path d="M-40 -50 L-30 46 a8 8 0 0 0 8 7 H22 a8 8 0 0 0 8 -7 L40 -50" fill="none" ${pen(3)}/>`);
  // An open bottle upside down, its mouth at the bottom.
  const oilBottle = (x, y, s, turn) => at(x, y, s, `<path d="M-8 46 V34 C-8 26 -20 24 -20 10 V-38 a7 7 0 0 1 7 -7 H13 a7 7 0 0 1 7 7 V10 C20 24 8 26 8 34 V46Z" fill="#f6c93f" ${pen(2.8)}/><path d="M-10 46 H10" ${pen(5)}/><rect x="-20" y="-26" width="40" height="24" fill="#fff6e6" ${pen(2)}/><path d="M0 -22 q-7 9 0 14 q7 -5 0 -14z" fill="#f0b429"/>`, turn);
  const FLOOR = {
    floor: (x, y, w) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="26" rx="4" fill="#e9b984" ${pen(2.4)}/><path d="M${x - w / 2 + 8} ${y + 8} H${x + w / 2 - 8}" stroke="#f8dcb8" stroke-width="5" stroke-linecap="round"/>`,
    grass: (x, y, w) => `<rect x="${x - w / 2}" y="${y + 4}" width="${w}" height="22" rx="4" fill="#9fd48d" ${pen(2.4)}/>${Array.from({ length: Math.floor(w / 13) }, (_, i) => `<path d="M${round(x - w / 2 + 8 + i * 13)} ${y + 6} l-4 -14 M${round(x - w / 2 + 8 + i * 13)} ${y + 6} l5 -12" stroke="#5fae5b" stroke-width="3.4" stroke-linecap="round"/>`).join("")}`,
    sand: (x, y, w) => `<path d="M${x - w / 2} ${y + 26} V${y + 4} q${w / 8} -10 ${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0 V${y + 26}Z" fill="#edcf92" ${pen(2.4)}/>${Array.from({ length: Math.floor(w / 11) }, (_, i) => `<circle cx="${round(x - w / 2 + 8 + i * 11)}" cy="${y + 11 + (i * 7) % 11}" r="1.7" fill="#b98a3a"/>`).join("")}`,
  };
  const handCart = (x, y, s, load) => at(x, y, s, `${load || ""}${twice("M-46 -34 L-36 34 H40", "#5b9fe0", 10, 5.5)}<circle cx="-24" cy="46" r="10" fill="#59606e" ${pen(2.4)}/><circle cx="-24" cy="46" r="3.6" fill="#fff"/><circle cx="28" cy="46" r="10" fill="#59606e" ${pen(2.4)}/><circle cx="28" cy="46" r="3.6" fill="#fff"/>`);
  const puffBag = (x, y, s, inner) => at(x, y, s, `<path d="M-7 -30 C-44 -22 -50 36 -26 44 Q0 50 26 44 C50 36 44 -22 7 -30Z" fill="#fff" fill-opacity=".7" ${pen(2.8)}/><path d="M-7 -30 L-15 -46 L0 -38 L15 -46 L7 -30Z" fill="#fff" ${pen(2.6)}/><path d="M-10 -31 H10" stroke="${RED}" stroke-width="6" stroke-linecap="round"/><path d="M-26 -2 q2 -10 10 -14 M20 34 q8 -4 9 -12" stroke="#d5dbe3" stroke-width="5" fill="none" stroke-linecap="round"/>${inner || ""}`);
  // Air: a pale round puff with curls, a dashed edge because nobody can see it.
  const airOf = (x, y, s) => at(x, y, s, '<path d="M-34 14 a17 17 0 0 1 0 -30 a24 24 0 0 1 38 -14 a21 21 0 0 1 32 18 a17 17 0 0 1 -6 32 q-32 9 -64 -6z" fill="#f1f9fe" stroke="#8fc9ee" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/><path d="M-20 -8 H4 a7 7 0 1 0 -7 -7 M-14 6 H16 a7 7 0 1 1 -7 7" stroke="#8fc9ee" stroke-width="4" fill="none" stroke-linecap="round"/>');
  // A fish seen from the side; what is asked about is in red (mark: gills, tail, scales).
  function fishOf(x, y, s, mark) {
    const on = (name) => (mark === name ? RED : { tail: "#f6b26b", scales: "#e29a4e", gills: "#e29a4e" }[name]);
    const tail = `<path d="M34 0 L62 -22 Q56 0 62 22Z" fill="${on("tail")}" ${pen(2.6)}/>`;
    const scales = [[1, -14], [14, -12], [-3, 0], [10, 0], [22, -5], [5, 11]].map(([a, b]) => `<path d="M${a} ${b} q8 6 0 12" stroke="${on("scales")}" stroke-width="${mark === "scales" ? 5 : 2.6}" fill="none" stroke-linecap="round"/>`).join("");
    const gills = `<path d="M-22 -17 q12 17 0 34" stroke="${on("gills")}" stroke-width="${mark === "gills" ? 6 : 3}" fill="none" stroke-linecap="round"/>${mark === "gills" ? `<path d="M-14 -13 q9 13 0 26" stroke="${RED}" stroke-width="6" fill="none" stroke-linecap="round"/>` : ""}`;
    const body = `<path d="M-50 2 C-36 -32 14 -34 38 0 C14 34 -36 34 -50 2Z" fill="#f9c784" ${pen(2.8)}/><path d="M-10 -26 q14 -18 28 4z" fill="#f6b26b" ${pen(2.4)}/><circle cx="-35" cy="-6" r="4" fill="#4a3a32"/><path d="M-46 8 q5 3 9 0" stroke="#4a3a32" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    const parts = { tail, scales, gills };
    if (!mark) return at(x, y, s, tail + body + scales + gills);
    return at(x, y, s, `<g opacity=".42">${tail}${body}${scales}${gills}</g>${parts[mark]}`);
  }
  const fatBlob = (x, y, s) => at(x, y, s, `<path d="M-32 14 C-42 -6 -26 -26 -6 -24 C6 -36 32 -24 30 -6 C44 4 34 26 16 24 C4 34 -24 32 -32 14Z" fill="#fff0b8" ${pen(2.8)}/><path d="M-18 -6 q4 -9 13 -10 M6 -14 q9 -2 13 5" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-12 12 q10 6 22 0" stroke="#e6cf7a" stroke-width="3.6" fill="none" stroke-linecap="round"/>${[[-20, 38, 1], [24, 36, 0.8]].map(([a, b, k]) => at(a, b, k, `<path d="M0 -10 q-9 12 0 17 q9 -5 0 -17z" fill="#f6c93f" ${pen(1.8)}/>`)).join("")}`);
  const scentOf = (x, y, s) => at(x, y, s, [-20, 0, 20].map((a) => `<path d="M${a} 12 q-7 -7 0 -13 t0 -13" stroke="#b79be0" stroke-width="4.6" fill="none" stroke-linecap="round"/>`).join(""));
  const trailOf = (x1, x2, y) => `<path d="M${x1} ${y} H${x2}" stroke="#b79be0" stroke-width="7" stroke-dasharray="1 13" stroke-linecap="round"/>`;
  // Papa has a tie, mama a bow and long eyelashes.
  const seaDad = (x, y, w) => pic("seahorse", x, y, w) + pic("necktie", x - w * 0.02, y - w * 0.04, round(w * 0.34));
  const seaMom = (x, y, w) => pic("seahorse", x, y, w) + pic("bow", x + w * 0.06, y - w * 0.42, round(w * 0.42));
  const skyDay = "#cfeafb";
  // A star seen from the ground.
  const starOf = (x, y, s, fill) => at(x, y, s, `<path d="M0 -26 L7 -9 L26 -7 L12 5 L17 24 L0 14 L-17 24 L-12 5 L-26 -7 L-7 -9Z" fill="${fill || YELLOW}" ${pen(2.6)}/>${face(0, 2, 0.75)}`);
  // Half in the light: the sun is on the left.
  const earthHalf = (x, y, w) => `${pic("earth", x, y, w)}<path d="M${x} ${round(y - w * 0.405)} a${round(w * 0.405)} ${round(w * 0.405)} 0 0 1 0 ${round(w * 0.81)}Z" fill="#26314f" opacity=".62"/>`;
  const turnRound = (x, y, r) => `<path d="M${x - r} ${y - 6} A${r} ${round(r * 0.36)} 0 1 0 ${x + r} ${y - 6}" stroke="${GOLD}" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M${x + r - 10} ${y - 1} l10 -9 l7 12" stroke="${GOLD}" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const greySun = (x, y, s) => at(x, y, s, `${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -34 V-44" stroke="#9aa1ad" stroke-width="6" stroke-linecap="round" transform="rotate(${a})"/>`).join("")}<circle r="27" fill="#b9bec8" ${pen(2.8)}/><path d="M-13 -2 q4 4 8 0 M5 -2 q4 4 8 0" stroke="#4a3a32" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
  const COLORS = ["#ee6055", "#f6964b", "#f9d04b", "#7cc06a", "#5b9fe0", "#4a62b8", "#9b6fd0"];
  const bowOf = (x, y, r, w, first) => COLORS.map((c, i) => `<path d="M${x - r + i * w} ${y} a${r - i * w} ${r - i * w} 0 0 1 ${2 * (r - i * w)} 0" stroke="${i === 0 && first ? first : c}" stroke-width="${w + 0.6}" fill="none"/>`);
  // An eye with a brown ring and the black dot in the middle, k: how large the dot is.
  const eyeOf = (x, y, s, k) => at(x, y, s, `<path d="M-60 0 Q0 -58 60 0 Q0 58 -60 0Z" fill="#fff" ${pen(3)}/><circle r="26" fill="#b5794a" ${pen(2.4)}/><circle r="${k}" fill="#1f1a18"/><circle cx="-8" cy="-9" r="4" fill="#fff"/>`);
  const teaKettle = (x, y, s) => at(x, y, s, `<path d="M-20 -30 C-18 -58 22 -58 24 -30" fill="none" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M-20 -30 C-18 -58 22 -58 24 -30" fill="none" stroke="#59606e" stroke-width="4.6" stroke-linecap="round"/><path d="M34 14 L60 -20 L68 -14 L40 32Z" fill="#8fc3ea" ${pen(2.6)}/><path d="M-34 36 C-46 0 -28 -26 2 -26 C32 -26 50 0 38 36Z" fill="#8fc3ea" ${pen(3)}/><circle cx="2" cy="-31" r="5.4" fill="${RED}" ${pen(2.2)}/>${face(-2, 6, 1.1)}`);
  const flameOf = (x, y, s) => at(x, y, s, [-22, 0, 22].map((a) => `<path d="M${a} 8 q-11 -9 0 -23 q11 14 0 23z" fill="#f6964b" stroke="#e8694a" stroke-width="2.2"/>`).join(""));
  const mistOf = (x, y, s) => at(x, y, s, `<path d="M-24 18 a13 13 0 0 1 -2 -25 a18 18 0 0 1 30 -11 a16 16 0 0 1 25 13 a13 13 0 0 1 -2 24z" fill="#fff" stroke="#a9b8c6" stroke-width="2.6"/>`);
  const tinyDrops = (x, y, s) => at(x, y, s, mistOf(0, 0, 1.3) + [[-24, 2], [-12, -12], [0, -2], [12, -14], [22, 2], [-14, 14], [4, 12], [18, 16], [-2, -20], [32, 14], [-32, 14]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.6" fill="#a9d6f2" stroke="#5aa9dc" stroke-width="1.4"/>`).join(""));
  // A tray of ice in a cup; how high it stands against the line of the water.
  const iceCup = (x, y, s, top, frozen) => at(x, y, s, `<path d="M-38 ${top} H38 L32 46 a6 6 0 0 1 -6 5 H-26 a6 6 0 0 1 -6 -5Z" fill="${frozen ? "#d9f0fd" : "#8fc9ee"}" stroke="${frozen ? "#8fc9ee" : "#5aa9dc"}" stroke-width="2.4"/>${frozen ? `<path d="M-22 ${top + 14} l12 -8 M4 ${top + 26} l14 -10 M-18 ${top + 38} l9 -6" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` : ""}<path d="M-44 -54 L-33 46 a8 8 0 0 0 8 7 H25 a8 8 0 0 0 8 -7 L44 -54" fill="none" ${pen(3)}/><path d="M-52 -14 H-40 M40 -14 H52" stroke="${RED}" stroke-width="5" stroke-linecap="round"/>`);
  const rawEgg = (x, y, s) => at(x, y, s, `<path d="M0 -26 C14 -26 21 -6 21 4 C21 17 12 23 0 23 C-12 23 -21 17 -21 4 C-21 -6 -14 -26 0 -26Z" fill="#fbe6cf" ${pen(2.6)}/>${face(0, 2, 0.8)}`);
  const eggGlass = (x, y, s, up) => glass(x, y, s, rawEgg(0, up ? -14 : 28, 0.86));
  const barMagnet = (x, y, w, h) => bar(x - w / 2, y, w, h) ;
  const ring = (x, y) => `<circle cx="${x}" cy="${y}" r="23" fill="none" stroke="${GOLD}" stroke-width="5"/>`;
  const clipBunch = (x, y, s) => at(x, y, s, clip(-6, 8, 0.72, 78) + clip(9, 10, 0.72, 100) + clip(1, 34, 0.72, 90));
  const sharpRock = (x, y, s) => at(x, y, s, `<path d="M-30 20 L-34 -4 L-12 -10 L-6 -30 L16 -18 L34 -22 L30 6 L36 22Z" fill="#a9b1bd" ${pen(2.8)}/><path d="M-12 -10 L2 4 L-4 20 M16 -18 L10 -2 L2 4" stroke="#7f8a99" stroke-width="2.6" fill="none"/>`);
  const midRock = (x, y, s) => at(x, y, s, `<path d="M-32 14 Q-34 -8 -16 -14 L6 -24 Q28 -22 31 0 L28 20 Q-8 26 -32 14Z" fill="#b1b7c2" ${pen(2.8)}/>`);
  const roundRock = (x, y, s) => at(x, y, s, `<ellipse rx="31" ry="23" fill="#b9bec8" ${pen(2.8)}/><path d="M-16 -8 q7 -8 17 -8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`);
  const wavesOf = (x, y, w) => [0, 13, 26].map((d) => `<path d="M${x - w / 2} ${y + d} ${"q7 -9 14 0 t14 0 ".repeat(Math.floor(w / 28))}" stroke="#5aa9dc" stroke-width="4.4" fill="none" stroke-linecap="round"/>`).join("");
  // Mung bean sprouts as they are bought: a white stalk, a small green-yellow head, a thin root.
  const sproutsOf = (x, y, s) => at(x, y, s, [[-46, 10, -24], [-24, -4, -10], [0, 6, 3], [24, -4, 14], [47, 10, 26]].map(([a, b, t]) => at(a, b, 1, `<path d="M0 30 q-3 14 3 24" stroke="#c9a77c" stroke-width="3" fill="none" stroke-linecap="round"/>${twice("M0 32 Q8 4 0 -24", "#fffef6", 13, 8)}<path d="M-1 -24 C-16 -22 -20 -36 -10 -42 C-2 -44 2 -34 -1 -24Z M1 -24 C16 -22 20 -36 10 -42 C2 -44 -2 -34 1 -24Z" fill="#b9d469" ${pen(2.2)}/><path d="M9 -46 q9 1 9 9 q-8 1 -9 -9z" fill="#6f9c45" ${pen(1.6)}/>`, t)).join(""));
  // An empty see-through bag, open at the top.
  const flatBag = (x, y, s, turn) => at(x, y, s, `<path d="M-26 -14 C-30 -52 -12 -52 -13 -22 Q0 -14 13 -22 C12 -52 30 -52 26 -14 L30 38 Q0 45 -30 38Z" fill="#fff" fill-opacity=".8" ${pen(2.6)}/><path d="M-14 2 q4 12 -2 26 M12 0 q-5 12 3 24" stroke="#d5dbe3" stroke-width="4" fill="none" stroke-linecap="round"/>`, turn);

  Object.assign(ART, {
    pouch: {
      guess: { kangaroo: () => pic("kangaroo", 0, 0, 104), elephant: () => pic("elephant", 0, 0, 102), giraffe: () => pic("giraffe", 0, 0, 104) },
      reveal: () => pic("kangaroo", 104, 76, 142) + move("ex-show", arrow(176, 76, 204, 76), 0.6) + move("ex-pop", closeUp("kangaroo", 284, 75, 118, 0.52, 0.66, 2.7), 0.9),
    },
    snail: {
      guess: { snail: () => pic("snail", 0, 0, 104), worm: () => pic("earthworm", 0, 0, 102), caterpillar: () => pic("caterpillar", 0, 0, 102) },
      reveal: () => ground(118) + move("ex-slide", pic("snail", 96, 78, 124), 0, -60) + move("ex-show", arrow(172, 80, 202, 80), 1) + move("ex-pop", shellOnly(284, 88, 1.35) + bang(236, 34, 0.9), 1.3),
    },
    web: {
      stage: () => boughOf(40, 340, 152) + webOf(187, 222, 62) + pic("fly", 208, 208, 38),
      guess: { spider: () => pic("spider", 0, 0, 104), ant: () => pic("ant", 0, 0, 100), butterfly: () => pic("butterfly", 0, 0, 100) },
      reveal: () => webOf(214, 76, 66) + pic("fly", 246, 88, 40) + move("ex-slide", pic("spider", 150, 74, 96), 0.4, -110),
    },
    hang: {
      guess: { bat: () => pic("bat", 0, 0, 106), dog: () => pic("dog", 0, 0, 100), hen: () => pic("chicken", 0, 0, 98) },
      reveal: () => night() + twinkle([[40, 30], [330, 40], [300, 120], [60, 116]]) + boughOf(60, 316, 18) + [[116, 0.8], [254, 0.8], [186, 1.1]].map(([a, s], i) => move("ex-pop", at(a, 22, s, `<path d="M-8 0 V26 M8 0 V26" stroke="#b79be0" stroke-width="5" stroke-linecap="round"/><path d="M0 98 C-34 96 -36 40 -14 20 H14 C36 40 34 96 0 98Z" fill="#8c6cc4" ${pen(2.6)}/><path d="M0 22 V74" stroke="${LINE}" stroke-width="2.4"/><circle cy="86" r="17" fill="#a98adb" ${pen(2.4)}/><path d="M-14 96 l-4 13 l12 -6z M14 96 l4 13 l-12 -6z" fill="#a98adb" ${pen(2)}/><path d="M-10 84 q4 4 7 0 M3 84 q4 4 7 0 M-3 78 q3 -3 6 0" stroke="#4a3a32" stroke-width="2" fill="none" stroke-linecap="round"/>`), 0.2 + i * 0.4)).join(""),
    },
    nofly: {
      guess: { penguin: () => pic("penguin", 0, 0, 104), sparrow: () => pic("sparrow", 0, 0, 98), eagle: () => pic("eagle", 0, 0, 104) },
      reveal: () => wash("#e3f3fd") + seaAt(44) + move("ex-slide", at(168, 90, 1, pic("penguin", 0, 0, 104), 78) + `<path d="M84 74 h-28 M88 92 h-34 M84 110 h-26" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, 0.2, -140) + pic("fish", 304, 96, 64),
    },
    glow: {
      guess: { firefly: () => night() + pic("firefly", 0, 0, 104), bee: () => night() + pic("bee", 0, 0, 98), ladybug: () => night() + pic("ladybug", 0, 0, 98) },
      reveal: () => night() + ground(126, "#4d6a55") + twinkle([[40, 20], [150, 14], [330, 30]]) + pic("firefly", 118, 70, 120) + [[218, 56, 0], [262, 94, 0.3], [306, 60, 0.6], [240, 28, 0.8]].map(([a, b, t]) => move("ex-wave", `<circle cx="${a}" cy="${b}" r="15" fill="#f9f08a" opacity=".45"/><circle cx="${a}" cy="${b}" r="6.5" fill="#fff9b8"/>`, t)).join(""),
    },
    bigegg: {
      guess: { ostrich: () => pic("ostrich", 0, 0, 106), hen: () => pic("chicken", 0, 0, 96), duck: () => pic("duck", 0, 0, 98) },
      reveal: () => pic("ostrich", 86, 74, 134) + move("ex-pop", at(204, 78, 2.15, `<path d="M0 -28 C15 -28 22 -8 22 4 C22 18 12 25 0 25 C-12 25 -22 18 -22 4 C-22 -8 -15 -28 0 -28Z" fill="#fff4dc" ${pen(1.6)}/>${face(0, 2, 0.6)}`), 0.4) + move("ex-pop", pic("chicken", 310, 62, 74) + at(270, 116, 0.8, `<path d="M0 -28 C15 -28 22 -8 22 4 C22 18 12 25 0 25 C-12 25 -22 18 -22 4 C-22 -8 -15 -28 0 -28Z" fill="#fbe6cf" ${pen(3)}/>`), 1),
    },
    mimosa: {
      stage: () => mimosa(214, 218, 1.12) + at(132, 212, 1, pic("finger", 0, 0, 92), 72),
      guess: { fold: () => mimosa(0, 0, 1, true), bigger: () => mimosa(-38, 34, 0.32) + mimosa(14, 0, 0.92), red: () => mimosa(0, 0, 1, false, "#ee7f66") },
      reveal: () => mimosa(90, 72, 1.05) + at(40, 70, 1, pic("finger", 0, 0, 46), 72) + move("ex-show", arrow(144, 72, 166, 72), 0.4) + move("ex-pop", mimosa(200, 72, 1.05, true), 0.7) + move("ex-show", pic("hourglass", 244, 44, 34) + arrow(232, 78, 256, 78), 1.8) + move("ex-pop", mimosa(310, 72, 1.05), 2.2),
    },
    holes: {
      guess: { lotus: () => lotusCut(0, 0, 1.2), carrot: () => carrot(0, 0, 1.45, true), potato: () => potatoCut(0, 0, 1.2) },
      reveal: () => wash("#e3f3fd") + `<rect x="-400" y="52" width="1200" height="40" fill="#8fc9ee"/>` + `<rect x="-400" y="84" width="1200" height="300" fill="#a9805c"/>` + twice("M96 112 V34", "#7cc06a", 9, 5) + pic("lotus", 98, 34, 74) + pic("lotus-root", 112, 116, 72) + move("ex-show", arrow(164, 80, 192, 80), 0.6) + move("ex-pop", lotusCut(262, 76, 1.6), 0.9),
    },
    sunflower: {
      guess: { seed: () => FLOWER.seed(0, 0, 1), sprout: () => FLOWER.sprout(0, 0, 1), tall: () => FLOWER.tall(0, 0, 1), flower: () => FLOWER.flower(0, 0, 1) },
      reveal: () => `<rect x="-400" y="106" width="1200" height="300" fill="#d9b48c"/>` + move("ex-pop", FLOWER.seed(56, 118, 0.62), 0) + move("ex-show", arrow(84, 74, 102, 74), 0.4) + move("ex-rise", at(138, 72, 1, FLOWER.sprout(0, 0, 1).replace(soilBed, "")), 0.6) + move("ex-show", arrow(164, 74, 182, 74), 1.2) + move("ex-rise", at(224, 72, 1, FLOWER.tall(0, 0, 1).replace(soilBed, "")), 1.4) + move("ex-show", arrow(262, 74, 280, 74), 2) + move("ex-pop", pic("sunflower", 318, 60, 104), 2.2),
    },
    chick: {
      guess: { egg: () => HATCH.egg(0, 0, 1), crack: () => HATCH.crack(0, 0, 1), chick: () => HATCH.chick(0, 0, 1), rooster: () => HATCH.rooster(0, 0, 1) },
      reveal: () => ["egg", "crack", "chick", "rooster"].map((name, i) => move("ex-pop", HATCH[name](58 + i * 87, 74, 0.86), i * 0.7) + (i ? move("ex-show", arrow(58 + i * 87 - 52, 76, 58 + i * 87 - 38, 76, 4), i * 0.7 - 0.2) : "")).join(""),
    },
    rain: {
      stage: () => wash("#e9eef4") + ground(262) + question(142, 144, 90, 50) + drops([[60, 172], [92, 204], [112, 164], [136, 214], [178, 208], [204, 216], [250, 208], [276, 170], [306, 206], [326, 168]]) + pic("umbrella", 186, 238, 72),
      guess: { cloud: () => cloudOf(0, 2, 0.8, true), sun: () => pic("sun", 0, 0, 100), moon: () => pic("moon", 0, 0, 96) },
      reveal: () => wash("#d5dae5") + cloudOf(187, 52, 1.12, true) + move("ex-show", drops([[152, 58], [170, 66], [206, 66], [224, 58]]), 0.2) + move("ex-slide", drops([[126, 108], [152, 122], [176, 106], [200, 124], [224, 108], [248, 122]]), 0.9, 0, -34) + pic("umbrella", 62, 100, 84),
    },
    feather: {
      stage: () => `<path d="M60 184 H314" stroke="${GOLD}" stroke-width="4" stroke-dasharray="8 8" stroke-linecap="round"/>` + pic("ball", 120, 180, 66) + pic("feather", 254, 180, 72) + arrow(120, 220, 120, 246, 6) + arrow(254, 220, 254, 246, 6) + ground(270, "#e0b98a"),
      guess: { ball: () => pic("ball", 0, 0, 96), feather: () => pic("feather", 0, 0, 104) },
      reveal: () => ground(126, "#e0b98a") + move("ex-slide", pic("ball", 112, 98, 62), 0.2, 0, -86) + `<path d="M262 8 q26 12 0 24 q-26 10 -4 22" stroke="#8fc9ee" stroke-width="4" stroke-dasharray="3 9" fill="none" stroke-linecap="round"/>` + move("ex-bob", pic("feather", 262, 66, 64), 0) + `<path d="M232 104 q30 16 60 0 M242 116 q20 9 40 0" stroke="#8fc9ee" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    },
    lens: {
      stage: () => ground(262) + pic("ant", 118, 240, 40) + lensOf(222, 204, 0.98) + arrow(178, 222, 148, 234, 5),
      guess: { bigger: () => lensOf(-7, -8, 1, pic("ant", 0, 0, 62)), smaller: () => lensOf(-7, -8, 1, pic("ant", 0, 2, 15)), gone: () => lensOf(-7, -8, 1) },
      reveal: () => pic("ant", 62, 88, 34) + move("ex-show", arrow(88, 84, 112, 84), 0.3) + move("ex-pop", lensOf(172, 70, 1.3, pic("ant", 0, 0, 64)), 0.6) + move("ex-pop", pic("sun", 306, 66, 74) + no(306, 66, 40), 1.8),
    },
    pink: {
      stage: () => paint(76, 214, RED, 32) + plus(136, 214) + paint(188, 214, "#fff", 32) + same(250, 214, 0.9) + ask(306, 214, 2.4),
      guess: { pink: () => paint(-3, 0, "#f9a9bd", 34), green: () => paint(-3, 0, "#7cc06a", 34), black: () => paint(-3, 0, "#3d3d46", 34) },
      reveal: () => paint(72, 76, RED, 30) + move("ex-show", plus(130, 76), 0.3) + move("ex-pop", paint(180, 76, "#fff", 30), 0.5) + move("ex-show", arrow(232, 76, 258, 76), 1) + move("ex-pop", paint(304, 76, "#f9a9bd", 34), 1.4),
    },
    sail: {
      stage: () => wash("#e3f3fd") + seaAt(256) + pic("sailboat", 214, 206, 112) + arrow(282, 226, 318, 226, 6) + question(46, 172, 78, 64),
      guess: { wind: () => windOf(-1, 0, 0.92), moon: () => pic("moon", 0, 0, 98), rain: () => pic("rain", 0, 0, 100) },
      reveal: () => wash("#e3f3fd") + seaAt(116) + move("ex-gust", windOf(92, 62, 1.1), 0) + move("ex-slide", pic("sailboat", 254, 66, 122), 0.3, -90),
    },
    hermit: {
      stage: () => ground(256, "#f3dfb4") + hermit(180, 222, 1.7, 0.36, true) + ["M112 178 l-9 -7", "M124 166 l-5 -10", "M252 172 l8 -8"].map((d) => `<path d="${d}" stroke="#e8694a" stroke-width="4" stroke-linecap="round"/>`).join(""),
      guess: { big: () => hermit(6, 16, 0.84, 1.08), small: () => hermit(-2, 8, 1.02, 0.26), none: () => hermit(-2, 8, 1.02, 0) },
      reveal: () => ground(120, "#f3dfb4") + at(66, 104, 0.62, `<path d="M26 18 C34 -8 14 -30 -10 -26 C-32 -22 -40 2 -28 14 C-18 26 10 26 26 18Z" fill="#e8a765" ${pen(3)}/>`) + move("ex-show", arrow(102, 92, 130, 92), 0.4) + move("ex-slide", hermit(226, 94, 1.5, 1.15), 0.6, 0, -8) + heart(320, 40, 1.3),
    },
    silkworm: {
      stage: () => worm(182, 214, 1.7) + ask(304, 178, 1.7),
      guess: { mulberry: () => mulberryLeaf(0, -4, 1.05), grass: () => pic("grass", 0, 0, 102), carrot: () => pic("carrot", 0, 0, 98) },
      reveal: () => mulberryLeaf(84, 78, 1.22) + move("ex-slide", worm(98, 60, 0.9), 0.2, 70) + move("ex-show", arrow(168, 78, 196, 78), 1.2) + move("ex-pop", pic("cocoon", 276, 76, 128), 1.5),
    },
    noteeth: {
      guess: { hen: () => pic("chicken", 0, 0, 100), shark: () => pic("shark", 0, 0, 108), crocodile: () => pic("crocodile", 0, 0, 108) },
      reveal: () => ground(122) + pic("chicken", 112, 74, 120) + [[44, 128], [58, 134], [34, 136]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="5" ry="3.6" fill="#f6c453" ${pen(1.6)}/>`).join("") + move("ex-pop", pic("tooth", 268, 70, 96) + no(268, 70, 50), 0.6),
    },
    sprouts: {
      stage: () => sproutsOf(187, 214, 1.18),
      guess: { mung: () => mungs(0, 6, 1.08), rice: () => bowlOf("rice", 0, 4, 1.05), melon: () => pic("watermelon", 0, 0, 102) },
      reveal: () => mungs(70, 82, 0.95) + drops([[46, 26], [70, 18], [94, 28]]) + move("ex-show", arrow(122, 80, 142, 80), 0.4) + move("ex-pop", darkBox(192, 84, 0.86, at(0, 16, 0.8, beans(0, 0, 0.9, false, false))), 0.7) + move("ex-show", arrow(250, 80, 268, 80), 1.5) + move("ex-pop", sproutsOf(312, 78, 0.5), 1.8),
    },
    biggest: {
      guess: { sun: () => pic("sun", 0, 0, 100), earth: () => pic("earth", 0, 0, 100), moon: () => moonOf("full", 0, 0, 34) },
      reveal: () => wash("#2c3557") + twinkle([[210, 20], [250, 130], [330, 26], [300, 118], [200, 80]]) + move("ex-bigger", `<circle cx="70" cy="75" r="112" fill="#f9d04b" stroke="#f0a04b" stroke-width="5"/>${face(84, 72, 2.6)}`, 0) + move("ex-pop", pic("earth", 256, 74, 26), 1.4) + move("ex-pop", `<circle cx="292" cy="74" r="3.6" fill="#f3ecc8"/>`, 1.8) + `<path d="M256 106 V94 M292 106 V86" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>`,
    },
    thermo: {
      stage: () => thermo(118, 208, 0.98, 0.2) + arrow(164, 214, 204, 214, 6) + thermo(254, 208, 0.98, 0.9) + arrow(296, 236, 296, 186, 6),
      guess: { hot: () => pic("sun", -36, -20, 70) + child("me", 30, -4, 1.02, { mood: "hurt" }) + drops([[8, -20], [54, -18], [57, 2]]), cold: () => pic("snowflake", -36, -20, 64) + child("me", 30, -4, 1.02, { mood: "worry", l: [10, 30], r: [-10, 30] }) + pic("snowflake", 58, -40, 30) },
      reveal: () => pic("sun", 86, 70, 104) + sunRays(162, 58) + thermo(238, 72, 0.98, 0, `<path d="M0 41 V20" stroke="${RED}" stroke-width="8" stroke-linecap="round"/>${move("ex-rise", `<path d="M0 41 V-40" stroke="${RED}" stroke-width="8" stroke-linecap="round"/>`, 0.5)}`) + move("ex-show", arrow(286, 104, 286, 44, 6), 1.2),
    },
    pulse: {
      stage: () => pic("running-fast", 126, 214, 128) + pic("heart", 262, 210, 88) + ask(320, 176, 1.7),
      guess: { fast: () => pic("heart", 0, -26, 66) + beatOf(0, 36, 1, 4) + arrow(-40, 54, 40, 54, 4), slow: () => pic("heart", 0, -26, 66) + beatOf(0, 26, 1, 1) + pic("opp-slow", 0, 48, 34), same: () => pic("heart", 0, -26, 66) + beatOf(0, 26, 1, 2) + same(0, 50, 0.8) },
      reveal: () => pic("running-fast", 96, 76, 130) + move("ex-bob", pic("heart", 232, 56, 92), 0) + move("ex-show", beatOf(232, 122, 1.5, 5), 0.4) + [[176, 40], [292, 40]].map(([a, b], i) => move("ex-wave", `<path d="M${a} ${b} q${i ? 11 : -11} 16 0 32" stroke="#e8694a" stroke-width="5" fill="none" stroke-linecap="round"/>`, i * 0.2)).join(""),
    },
    bones: {
      stage: () => child("me", 187, 182, 1.4, { mood: "smile", l: [-26, 24], r: [26, 24] }) + ask(90, 210, 2) + ask(284, 210, 2),
      guess: { bone: () => pic("bone", 0, 0, 104), blood: () => bloodDrop(0, 0, 1.15), heart: () => pic("heart", 0, 0, 98) },
      reveal: () => child("me", 108, 52, 1.36, { mood: "happy", l: [-24, 22], r: [24, 22] }) + move("ex-show", arrow(168, 76, 200, 76), 0.4) + move("ex-pop", xray(268, 75, 1.12), 0.7),
    },
    spoon: {
      stage: () => soupOf(187, 230, 1, spoonOf(-44, -6, 0.86, "iron", -14) + spoonOf(0, -10, 0.86, "wood") + spoonOf(44, -6, 0.86, "plastic", 14)) + heatOf(84, 196, 0.9) + heatOf(292, 196, 0.9),
      guess: { iron: () => spoonOf(0, 4, 1.08, "iron"), wood: () => spoonOf(0, 4, 1.08, "wood"), plastic: () => spoonOf(0, 4, 1.08, "plastic") },
      reveal: () => soupOf(187, 88, 1, spoonOf(-46, -6, 0.9, "iron", -16) + spoonOf(4, -12, 0.9, "wood", 0) + spoonOf(50, -6, 0.9, "plastic", 16)) + move("ex-steam", heatOf(98, 38, 1.1), 0.2),
    },
    shirt: {
      guess: { black: () => pic("sun", 0, -78, 84) + sunRays(0, -30) + shirtOf(0, 52, 1.3, true), white: () => pic("sun", 0, -78, 84) + sunRays(0, -30) + shirtOf(0, 52, 1.3) },
      reveal: () => sunRays(106, 10) + shirtOf(106, 94, 1.1, true) + move("ex-show", heatOf(48, 66, 0.9) + heatOf(166, 66, 0.9), 0.6) + sunRays(270, 10) + shirtOf(270, 94, 1.1) + move("ex-show", arrow(226, 60, 200, 34, 4) + arrow(314, 60, 340, 34, 4), 0.9),
    },
    bent: {
      stage: () => glass(206, 222, 1.12) + at(96, 206, 1, STRAW("M28 -48 L-20 44")) + arrow(132, 190, 160, 190, 5),
      guess: { broken: () => strawGlass(0, 12, 0.98, true), star: () => glass(0, 12, 0.98, starOf(0, 14, 0.8, "#5b9fe0")), red: () => redStraw(0, 12, 0.98) },
      reveal: () => strawGlass(116, 90, 1.02, true) + move("ex-show", arrow(174, 78, 204, 78), 0.8) + move("ex-pop", at(262, 78, 1, STRAW("M32 -56 L-22 54")), 1.1),
    },
    oil: {
      stage: () => '<path d="M210 190 Q219 200 219 222" stroke="#f0b429" stroke-width="7" fill="none" stroke-linecap="round"/>' + glass(219, 236, 0.86) + oilBottle(172, 170, 0.8, -62),
      guess: { up: () => oilGlass(0, 0, 1, true), down: () => oilGlass(0, 0, 1, false) },
      reveal: () => oilGlass(187, 78, 1.18, true) + move("ex-show", arrow(120, 88, 120, 58, 5) + arrow(254, 88, 254, 58, 5), 0.5),
    },
    floor: {
      stage: () => child("me", 76, 186, 1.2, { mood: "smile", l: [36, 30], r: [40, 36] }) + pic("car", 178, 214, 110) + arrow(246, 222, 300, 222, 7) + `<path d="M40 262 H334" stroke="#d9c7ad" stroke-width="6" stroke-linecap="round"/>`,
      guess: { floor: () => pic("car", 0, -8, 72) + FLOOR.floor(0, 20, 96), grass: () => pic("car", 0, -8, 72) + FLOOR.grass(0, 20, 96), sand: () => pic("car", 0, 0, 72) + FLOOR.sand(0, 14, 96) },
      reveal: () => [["floor", 24, 300], ["grass", 70, 152], ["sand", 116, 96]].map(([kind, y, end], i) => at(0, y - 4, 1, `<g transform="translate(0,10) scale(1,0.62)">${FLOOR[kind](187, 0, 330)}</g>`) + move("ex-slide", pic("car", end, y - 7, 46), 0.2, -(end - 50))).join(""),
    },
    cart: {
      stage: () => pic("cardboard-box", 156, 216, 126) + child("me", 270, 194, 1.24, { mood: "worry", l: [-16, 8], r: [16, 8] }) + drops([[244, 180], [298, 180]]),
      guess: {
        cart: () => handCart(16, -2, 0.82, pic("cardboard-box", 6, 4, 66)) + child("me", -34, -10, 0.86, { mood: "smile", l: [18, 18], r: [20, 24] }),
        carry: () => child("me", 0, -20, 1, { mood: "hurt" }) + pic("cardboard-box", 0, 20, 62) + twice("M-24 10 L-22 30 M24 10 L22 30", SKIN, 8, 4.6) + drops([[-30, -28], [30, -28]]),
        drag: () => pic("cardboard-box", -22, 24, 62) + child("me", 28, -12, 0.92, { mood: "hurt", l: [-24, 30], r: [-20, 36], tilt: 14 }) + `<path d="M-50 58 H20" stroke="#b98a62" stroke-width="4" stroke-dasharray="7 6" stroke-linecap="round"/>`,
      },
      reveal: () => ground(134, "#e0b98a") + move("ex-slide", handCart(206, 76, 1.18, pic("cardboard-box", 4, 0, 74)) + child("me", 118, 56, 1.18, { mood: "happy", l: [22, 22], r: [26, 26] }), 0.2, -90) + move("ex-show", arrow(276, 84, 316, 84, 6), 1.2),
    },
    bagair: {
      stage: () => child("me", 92, 188, 1.3, { mood: "smile", r: [30, 2], l: [-22, 34] }) + flatBag(152, 190, 0.86, 74) + `<path d="M112 152 q30 -16 62 -2" stroke="#8fc9ee" stroke-width="5" fill="none" stroke-linecap="round"/>` + arrow(196, 214, 222, 214) + puffBag(284, 216, 1.1, ask(0, 12, 1.7)),
      guess: { air: () => airOf(0, 2, 1.12), water: () => pic("water", 0, 0, 98), sand: () => pic("sand", 0, 0, 104) },
      reveal: () => flatBag(90, 80, 1.2) + move("ex-show", arrow(142, 80, 172, 80), 0.2) + move("ex-bigger", puffBag(254, 80, 1.24, at(0, 10, 0.62, airOf(0, 0, 1))), 0.5) + move("ex-show", arrow(196, 84, 180, 84, 4) + arrow(312, 84, 328, 84, 4), 1.9),
    },
    cactus: {
      stage: () => pic("cactus", 126, 214, 136) + arrow(188, 210, 214, 210) + `<svg x="222" y="158" width="112" height="112" viewBox="-56 -56 112 112"><rect x="-56" y="-56" width="112" height="112" fill="#8fce7c"/>${[[-26, -18], [20, -14], [-4, 18], [-34, 42], [32, 40]].map(([a, b]) => `${[-52, -18, 18, 52].map((t) => `<path d="M-3 0 L0 -30 L3 0Z" fill="#fff6d8" stroke="#8b6246" stroke-width="1.8" stroke-linejoin="round" transform="translate(${a},${b}) rotate(${t})"/>`).join("")}<circle cx="${a}" cy="${b}" r="5" fill="#c98d5b"/>`).join("")}</svg><rect x="222" y="158" width="112" height="112" rx="10" fill="none" stroke="${GOLD}" stroke-width="4"/>`,
      guess: { guard: () => pic("shield", 0, 0, 98), hear: () => pic("ear", 0, 0, 98), smell: () => pic("nose", 0, 0, 98) },
      reveal: () => ground(118, "#f3dfb4") + pic("cactus", 104, 74, 126) + move("ex-pop", bang(176, 60, 1.3), 0.7) + move("ex-slide", pic("rabbit", 268, 84, 92) + dash(318, 90, -1, 0.9), 0.9, -50),
    },
    gills: {
      stage: () => wash("#dff1fb") + fishOf(182, 214, 1.7) + [[74, 190, 5], [62, 168, 7], [80, 158, 4]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="#6bb3e0" stroke-width="2.4"/>`).join(""),
      guess: { gills: () => fishOf(-3, 0, 0.8, "gills"), tail: () => fishOf(-3, 0, 0.8, "tail"), scales: () => fishOf(-3, 0, 0.8, "scales") },
      reveal: () => wash("#dff1fb") + fishOf(192, 76, 1.75) + at(192, 76, 1.75, `<path d="M-22 -17 q12 17 0 34 M-14 -13 q9 13 0 26" stroke="${RED}" stroke-width="6" fill="none" stroke-linecap="round"/>`) + move("ex-show", arrow(34, 82, 88, 82, 6), 0.3) + move("ex-show", `<path d="M160 112 q14 24 44 26" stroke="#5b9fe0" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M194 128 l12 10 l-13 8" stroke="#5b9fe0" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 1),
    },
    camel: {
      stage: () => ground(256, "#f3dfb4") + pic("camel", 187, 212, 138) + ask(268, 176, 1.5) + arrow(252, 188, 232, 196, 5),
      guess: { fat: () => fatBlob(0, 0, 1.16), water: () => pic("water", 0, 0, 98), sand: () => pic("sand", 0, 0, 102) },
      reveal: () => ground(122, "#f3dfb4") + pic("camel", 108, 74, 134) + move("ex-show", arrow(168, 44, 200, 52), 0.4) + move("ex-pop", fatBlob(248, 62, 1.15), 0.7) + move("ex-pop", pic("water", 324, 78, 52) + no(324, 78, 28), 1.5),
    },
    ants: {
      stage: () => ground(244, "#ecd9b8") + [70, 150, 230, 310].map((a) => pic("ant", a, 220, 68)).join("") + arrow(168, 168, 126, 168, 5),
      guess: { smell: () => `<rect x="-300" y="22" width="600" height="300" fill="#ecd9b8"/>` + trailOf(-42, 44, 40) + scentOf(12, 2, 1.1) + pic("ant", -26, 18, 44), shadow: () => `<rect x="-300" y="22" width="600" height="300" fill="#d6ecc6"/>` + `<ellipse cx="6" cy="40" rx="44" ry="13" fill="#4c5c46" opacity=".9"/>` + pic("ant", 0, 0, 56) + arrow(-34, 6, -22, 26, 5), cloud: () => `<rect x="-300" y="-300" width="600" height="600" fill="${skyDay}"/>` + cloudOf(0, 0, 0.8) },
      reveal: () => ground(112, "#ecd9b8") + trailOf(30, 346, 122) + move("ex-wave", scentOf(170, 34, 0.9) + scentOf(262, 34, 0.9), 0.2) + [70, 166, 262].map((a, i) => move("ex-slide", pic("ant", a + 4, 88, 72), 0.1 * i, 70)).join(""),
    },
    seahorse: {
      stage: () => wash("#dff1fb") + pic("seahorse", 187, 212, 134) + `<circle cx="180" cy="226" r="20" fill="#fff" ${pen(2)}/>` + ask(180, 227, 1.4) + [[70, 186, 36], [102, 244, 32], [280, 180, 34], [322, 218, 36], [268, 250, 32]].map(([a, b, w]) => pic("seahorse", a, b, w)).join(""),
      guess: { dad: () => seaDad(0, 4, 112), mom: () => seaMom(0, 10, 104) },
      reveal: () => wash("#dff1fb") + pic("seahorse", 118, 76, 138) + `<ellipse cx="110" cy="90" rx="21" ry="24" fill="#fbd3a4" ${pen(2.6)}/><path d="M97 80 q13 9 26 0" fill="none" ${pen(2.4)}/>` + pic("necktie", 114, 56, 34) + [[200, 96, 34], [240, 50, 36], [276, 102, 34], [316, 58, 36]].map(([a, b, w], i) => move("ex-slide", pic("seahorse", a, b, w), 0.3 + i * 0.35, 110 - a, 86 - b)).join(""),
    },
    snake: {
      stage: () => pic("snake", 104, 216, 124) + arrow(170, 212, 198, 212) + closeUp("snake", 272, 214, 122, 0.5, 0.4, 2.1),
      guess: { smell: () => pic("nose", -8, 8, 88) + scentOf(26, -44, 0.9), funny: () => pic("tongue", 0, 0, 98), drink: () => glass(0, 4, 1) },
      reveal: () => pic("flower", 62, 88, 84) + move("ex-wave", scentOf(62, 26, 0.9), 0) + [[104, 62], [126, 76], [148, 62], [170, 76]].map(([a, b], i) => move("ex-show", `<circle cx="${a}" cy="${b}" r="5" fill="#b79be0"/>`, 0.3 + i * 0.25)).join("") + move("ex-pop", closeUp("snake", 262, 75, 126, 0.5, 0.4, 2.1), 0.2),
    },
    mushroom: {
      guess: { shiitake: () => pic("shiitake", 0, 0, 104), grass: () => pic("grass", 0, 0, 104), sunflower: () => pic("sunflower", 0, 0, 104) },
      reveal: () => pic("sun", 70, 34, 56) + sunRays(112, 34) + pic("grass", 78, 104, 78) + pic("sunflower", 146, 98, 84) + `<path d="M196 16 V138" stroke="#d9c7ad" stroke-width="4" stroke-dasharray="7 8" stroke-linecap="round"/>` + move("ex-pop", at(278, 118, 1, `<rect x="-58" y="-12" width="116" height="26" rx="12" fill="#c98d5b" ${pen(2.6)}/><path d="M-36 0 h26 M6 4 h30" stroke="#a06b3f" stroke-width="2.6" stroke-linecap="round"/>`) + pic("shiitake", 278, 68, 96), 0.4),
    },
    daystar: {
      stage: () => wash(skyDay) + ground(258) + pic("sun", 92, 190, 90) + pic("house", 292, 240, 62) + `<g opacity=".95">${ask(206, 186, 2)}</g>`,
      guess: { bright: () => `<rect x="-300" y="-300" width="600" height="600" fill="#e6f6ff"/>` + [0, 30, 60, 90, 120, 150].map((a) => `<path d="M-70 0 H70" stroke="#ffe9a0" stroke-width="7" stroke-linecap="round" transform="rotate(${a})"/>`).join("") + pic("sun", 0, 0, 84), home: () => pic("house", 0, 24, 76) + starOf(0, -36, 0.72) + arrow(34, -40, 34, -12, 4), off: () => at(0, 2, 1.55, `<path d="M0 -26 L7 -9 L26 -7 L12 5 L17 24 L0 14 L-17 24 L-12 5 L-26 -7 L-7 -9Z" fill="#8a91a0" ${pen(2.4)}/>${face(0, 2, 0.6)}`) },
      reveal: () => wash(skyDay) + ground(126) + pic("sun", 72, 54, 90) + [[160, 36], [206, 82], [252, 34], [300, 78], [334, 28]].map(([a, b], i) => move("ex-show", `<g opacity=".6">${at(a, b, 0.52, '<path d="M0 -26 L7 -9 L26 -7 L12 5 L17 24 L0 14 L-17 24 L-12 5 L-26 -7 L-7 -9Z" fill="#fffbe6" stroke="#8fb9d6" stroke-width="4" stroke-dasharray="7 6" stroke-linejoin="round"/>')}</g>`, 0.6 + i * 0.25)).join(""),
    },
    spin: {
      stage: () => `<rect x="-400" y="-100" width="587" height="700" fill="${skyDay}"/><rect x="187" y="-100" width="600" height="700" fill="${NIGHT}"/>` + ground(256, "#9fbf8d") + pic("sun", 96, 200, 88) + pic("moon", 276, 200, 80) + twinkle([[224, 172], [330, 178], [318, 236]]),
      guess: { earth: () => pic("earth", 0, -8, 88) + turnRound(-2, 4, 43), off: () => greySun(0, 0, 1.05), cloud: () => pic("sun", -14, -14, 84) + cloudOf(7, 16, 0.76) },
      reveal: () => wash("#2c3557") + twinkle([[120, 20], [330, 24], [320, 126], [140, 130]]) + pic("sun", 64, 74, 100) + sunRays(0, 0).replace(/^/, '<g transform="translate(136,75) rotate(-90)">') + "</g>" + earthHalf(248, 74, 122) + move("ex-show", turnRound(248, 88, 72), 0.5),
    },
    moonlight: {
      stage: () => night() + twinkle([[60, 170], [110, 250], [300, 168], [330, 236], [270, 262]]) + `<circle cx="187" cy="212" r="60" fill="#fff3b8" opacity=".16"/>` + moonOf("full", 187, 212, 44),
      guess: { sun: () => pic("sun", 0, 0, 102), lamp: () => pic("street-lamp", 0, 0, 102), cloud: () => `<rect x="-300" y="-300" width="600" height="600" fill="${skyDay}"/>` + cloudOf(0, 0, 0.8) },
      reveal: () => night() + twinkle([[150, 20], [230, 130], [336, 30]]) + pic("sun", 66, 62, 104) + move("ex-show", arrow(124, 56, 214, 46, 7), 0.4) + move("ex-pop", moonOf("full", 262, 48, 32), 0.9) + move("ex-show", arrow(238, 82, 204, 108, 6), 1.4) + pic("boy", 172, 112, 66),
    },
    bowtop: {
      stage: () => wash("#e3f3fd") + bowOf(187, 284, 122, 11, "#d5dbe3").join("") + `<path d="M59.5 284 a127.5 127.5 0 0 1 255 0" stroke="#8f99a8" stroke-width="2.6" stroke-dasharray="7 6" fill="none"/>` + ask(64, 172, 1.8) + arrow(82, 180, 98, 192, 5),
      guess: { red: () => paint(-3, 0, COLORS[0], 34), purple: () => paint(-3, 0, COLORS[6], 34), green: () => paint(-3, 0, COLORS[3], 34) },
      reveal: () => wash("#e3f3fd") + bowOf(187, 146, 128, 11.5).map((band, i) => move("ex-show", band, 0.2 + i * 0.35)).join("") + move("ex-pop", arrow(54, 34, 84, 56, 6), 0.4),
    },
    pupil: {
      stage: () => `<rect x="-400" y="-100" width="587" height="700" fill="#59628a"/>` + pic("opp-dark", 56, 172, 52) + eyeOf(102, 226, 1.08, 20) + pic("opp-bright", 228, 172, 52) + arrow(172, 172, 200, 172, 5) + eyeOf(274, 226, 1.08, 0.01) + `<circle cx="274" cy="226" r="19" fill="#fff"/>` + ask(274, 226, 1.4),
      guess: { small: () => eyeOf(0, 0, 1.2, 7), big: () => eyeOf(0, 0, 1.2, 20) },
      reveal: () => `<rect x="-400" y="-100" width="587" height="700" fill="#59628a"/>` + pic("opp-dark", 58, 34, 50) + pic("opp-bright", 230, 34, 50) + eyeOf(102, 88, 1.08, 20) + eyeOf(274, 88, 1.08, 7) + move("ex-show", arrow(170, 34, 200, 34, 5), 0.4),
    },
    steam: {
      stage: () => teaKettle(150, 220, 1.12) + flameOf(152, 276, 1) + mistOf(262, 176, 1.15) + ask(262, 174, 1.4),
      guess: { drops: () => tinyDrops(-1, 0, 1.12), smoke: () => smoke(-1, 2, 0.98), flour: () => pic("flour", 0, 0, 102) },
      reveal: () => teaKettle(100, 82, 1.12) + flameOf(102, 138, 0.9) + move("ex-show", mistOf(216, 40, 1.2), 0.2) + move("ex-show", arrow(250, 48, 270, 56, 4), 0.8) + move("ex-pop", lensOf(312, 72, 0.98, tinyDrops(-1, 0, 0.74)), 1) + move("ex-pop", pic("hand", 228, 104, 44) + no(228, 104, 27), 1.8),
    },
    icegrow: {
      stage: () => iceCup(96, 218, 0.96, -14) + pic("snowflake", 170, 176, 46) + arrow(152, 222, 190, 222) + at(256, 218, 0.96, `<path d="M-44 -54 L-33 46 a8 8 0 0 0 8 7 H25 a8 8 0 0 0 8 -7 L44 -54" fill="#fffdf8" ${pen(3)}/><path d="M-52 -14 H-40 M40 -14 H52" stroke="${RED}" stroke-width="5" stroke-linecap="round"/>`) + ask(256, 222, 2),
      guess: { big: () => iceCup(0, 2, 0.98, -27, true), small: () => iceCup(0, 2, 0.98, 10, true) },
      reveal: () => iceCup(76, 80, 0.94, -14) + move("ex-show", arrow(128, 78, 150, 78), 0.3) + move("ex-pop", iceCup(204, 80, 0.94, -27, true), 0.6) + move("ex-pop", at(308, 80, 1, `<path d="M-13 -58 V-46 C-13 -38 -28 -34 -28 -20 V40 a9 9 0 0 0 9 9 H19 a9 9 0 0 0 9 -9 V-20 C28 -34 13 -38 13 -46 V-58Z" fill="#d9f0fd" ${pen(3)}/><path d="M-4 -44 L8 -22 L-8 -4 L10 14 L-6 30 L4 48 M10 14 L28 8 M-8 -4 L-28 2" fill="none" stroke="#d94a3d" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>`) + bang(340, 28, 1), 1.6),
    },
    saltegg: {
      stage: () => pic("salt", 72, 206, 88) + arrow(112, 214, 136, 214) + glass(196, 222, 1.12, [[-14, 8], [6, 0], [16, 18], [-6, 28], [12, 38], [-18, 36]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.4" fill="#fff"/><circle cx="${a + 8}" cy="${b + 5}" r="2" fill="#fff"/>`).join("")) + arrow(276, 214, 252, 214) + rawEgg(312, 212, 1.05),
      guess: { float: () => eggGlass(0, 2, 1.04, true), sink: () => eggGlass(0, 2, 1.04, false) },
      reveal: () => glass(122, 84, 1.12, move("ex-bob", rawEgg(0, -14, 0.86), 0)) + move("ex-pop", pic("salt", 48, 44, 56), 0.2) + glass(252, 84, 1.12, move("ex-sink", rawEgg(0, 28, 0.86), 0.8)) + move("ex-show", pic("salt", 332, 46, 42) + no(332, 46, 22), 1.6),
    },
    ends: {
      stage: () => barMagnet(187, 186, 190, 32) + [[70, 250], [112, 262], [156, 252], [200, 264], [244, 250], [290, 262]].map(([a, b], i) => clip(a, b, 0.8, (i * 31) % 40 - 20)).join(""),
      guess: { ends: () => barMagnet(0, 0, 136, 30) + arrow(-54, 52, -54, 26) + arrow(54, 52, 54, 26) + ring(-54, 0) + ring(54, 0), middle: () => barMagnet(0, 0, 136, 30) + arrow(0, 52, 0, 26) + ring(0, 0) },
      reveal: () => barMagnet(187, 38, 240, 36) + move("ex-slide", clipBunch(84, 62, 1.35) + clip(112, 70, 0.9, 70), 0.3, 0, 60) + move("ex-slide", clipBunch(290, 62, 1.35) + clip(262, 70, 0.9, 110), 0.5, 0, 60) + move("ex-show", clip(187, 132, 0.8, 0), 0.6),
    },
    pebble: {
      stage: () => `<rect x="-400" y="-100" width="1200" height="700" fill="#eaf3dc"/><rect x="-400" y="138" width="1200" height="58" fill="#8fc9ee"/>${wavesOf(187, 156, 340)}<path d="M-400 196 q30 -9 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V214 H-400Z" fill="#d9c7a0"/>` + [[70, 246, 1], [140, 262, 0.78], [204, 236, 1.1], [272, 260, 0.86], [328, 240, 0.72]].map(([a, b, s]) => roundRock(a, b, s)).join(""),
      guess: { water: () => `<rect x="-300" y="14" width="600" height="300" fill="#8fc9ee"/>${wavesOf(0, 28, 88)}` + roundRock(0, -10, 0.92) + arrow(-44, -46, 40, -46, 5), hand: () => roundRock(0, -8, 0.92) + at(-32, 24, 1, pic("hand", 0, 0, 58), 52) + at(32, 24, 1, `<g transform="scale(-1 1)">${pic("hand", 0, 0, 58)}</g>`, -52), sun: () => pic("sun", 0, -32, 70) + roundRock(0, 36, 1) },
      reveal: () => `<rect x="-400" y="86" width="1200" height="400" fill="#8fc9ee"/>${wavesOf(187, 104, 340)}` + sharpRock(72, 58, 1) + move("ex-show", arrow(118, 58, 142, 58), 0.4) + move("ex-pop", midRock(188, 58, 1), 0.8) + move("ex-show", arrow(232, 58, 256, 58), 1.4) + move("ex-pop", roundRock(306, 60, 1), 1.8),
    },
    sweat: {
      stage: () => child("me", 96, 186, 1.36, { mood: "sleepy" }) + drops([[66, 172], [125, 176], [62, 200], [130, 204]]) + arrow(160, 214, 190, 214) + child("me", 256, 186, 1.36, { mood: "calm" }) + [[220, 168], [292, 168], [206, 200], [306, 200]].map(([a, b]) => at(a, b, 0.8, steam(0, 8))).join("") + ask(334, 170, 1.4),
      guess: { cool: () => child("me", 0, -14, 1.2, { mood: "happy" }) + at(-52, -20, 1.1, breeze) + at(54, -20, 1.1, breeze), hot: () => at(0, 0, 1, child("me", 0, -14, 1.2, { mood: "hurt" })) + heatOf(-52, -20, 0.9) + heatOf(52, -20, 0.9) },
      reveal: () => child("me", 118, 52, 1.36, { mood: "happy" }) + drops([[92, 44], [146, 46], [86, 72], [152, 76]]) + move("ex-steam", heatOf(196, 52, 1) + heatOf(40, 52, 1), 0.2) + move("ex-show", arrow(220, 76, 246, 76), 1) + move("ex-pop", child("me", 284, 52, 1.36, { mood: "happy" }) + at(334, 40, 0.84, breeze) + at(334, 76, 0.84, breeze), 1.3),
    },
  });

  // 宇宙 (TY, 2026-12-25: 「自然多加一些宇宙題目」). The planets are drawn here, on the same dark sky and
  // about as big as each other, so only their looks tell them apart.
  const sky = (list) => night() + twinkle(list || [[-40, -52], [38, -46], [-44, 40], [42, 50], [4, -60], [-18, 58]]);
  const globe = (x, y, r, fill, inner) => at(x, y, 1, `<circle r="${r}" fill="${fill}"/>${inner || ""}<circle r="${r}" fill="none" ${pen(2.8)}/><path d="M${round(-r * 0.62)} ${round(-r * 0.4)} q${round(r * 0.2)} ${round(-r * 0.3)} ${round(r * 0.5)} ${round(-r * 0.36)}" stroke="#fff" stroke-width="${round(r * 0.1)}" fill="none" stroke-linecap="round" opacity=".7"/>`);
  // A band across a ball of radius r, at height v.
  const band = (r, v, w, fill) => { const h = Math.sqrt(r * r - v * v) * 0.97; return `<path d="M${round(-h)} ${v} Q0 ${round(v + w * 0.7)} ${round(h)} ${v}" stroke="${fill}" stroke-width="${w}" fill="none"/>`; };
  const marsOf = (x, y, r) => globe(x, y, r, "#e2714a", [[-0.42, 0.42, 0.17], [0.5, 0.36, 0.13], [0.36, -0.52, 0.15], [-0.08, 0.7, 0.1]].map(([a, b, c]) => `<circle cx="${round(a * r)}" cy="${round(b * r)}" r="${round(c * r)}" fill="#c4553a"/>`).join("") + face(0, -r * 0.08, r / 26));
  const jupiterOf = (x, y, r, plain) => globe(x, y, r, "#f3d9b4", band(r, round(-r * 0.62), r * 0.2, "#d9a06c") + band(r, round(-r * 0.18), r * 0.22, "#c98a58") + band(r, round(r * 0.28), r * 0.16, "#e2b27e") + band(r, round(r * 0.68), r * 0.18, "#c98a58") + `<ellipse cx="${round(r * 0.42)}" cy="${round(r * 0.44)}" rx="${round(r * 0.24)}" ry="${round(r * 0.15)}" fill="#d9583f"/>` + (plain ? "" : face(-r * 0.1, -r * 0.02, r / 26)));
  function saturnOf(x, y, r) {
    const [a, b] = [round(r * 1.75), round(r * 0.46)];
    const loop = (from, to, sweep) => `<path d="M${from} 0 A${a} ${b} 0 0 ${sweep} ${to} 0" stroke="${LINE}" stroke-width="${round(r * 0.34)}" fill="none"/><path d="M${from} 0 A${a} ${b} 0 0 ${sweep} ${to} 0" stroke="#f6d58a" stroke-width="${round(r * 0.22)}" fill="none"/>`;
    return at(x, y, 1, `${loop(-a, a, 1)}${globe(0, 0, r, "#f0b26a", band(r, round(-r * 0.5), r * 0.16, "#dd9750") + band(r, round(r * 0.62), r * 0.14, "#dd9750") + face(0, -r * 0.16, r / 27))}${loop(-a, a, 0)}`, -14);
  }
  const earthOf = (x, y, r) => pic("earth", x, y, round(r * 2.8));
  // The astronaut without the planet and the stars around them, for a sky of one colour.
  const astroOn = (x, y, w, fill) => pic("astronaut", x, y, w) + at(x, y, w / 512, `<path d="M74 -214 H236 V-91 H110 A112 112 0 0 0 74 -162Z M-206 -196 H-152 V-140 H-206Z M-190 92 H-144 V138 H-190Z M170 -24 H214 V22 H170Z" fill="${fill}"/>`);
  // A stone in flight; there is no air on the way to the moon, so no fire.
  const flyRock = (x, y, s) => at(x, y, s, `<path d="M20 -22 L52 -46 M28 -6 L66 -34 M4 -32 L30 -52" stroke="#c9cdd6" stroke-width="5" stroke-linecap="round"/><path d="M-24 8 L-18 -14 L0 -20 L16 -8 L12 12 L-8 20Z" fill="#a98f74" ${pen(2.8)}/><path d="M-8 -6 L0 4 L-6 12" stroke="#7d654e" stroke-width="2.4" fill="none"/>`);
  const moonDust = (x, y, s) => at(x, y, s, [[-30, 0, 9], [-18, -10, 7], [24, -4, 9], [36, 3, 6]].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="${c}" fill="#e6e8ed" stroke="#8b92a1" stroke-width="2"/>`).join(""));
  // On the moon the sky is black in the daytime too: no blue there, or it answers another question wrongly.
  const moonNight = (list) => wash("#1d2136") + twinkle(list);
  const moonGround = (y) => `<rect x="-400" y="${y}" width="1200" height="500" fill="#c9cdd6"/><path d="M-400 ${y} H800" ${pen(2.6)}/>${[[-30, 16], [34, 30], [96, 14], [150, 34], [212, 16], [270, 32], [330, 16]].map(([a, b]) => `<ellipse cx="${a}" cy="${y + b}" rx="13" ry="4.6" fill="#aab0bd"/>`).join("")}`;
  // Inside the space station: a wall with a round window, the earth outside.
  const cabin = (y, wx) => `<rect x="-400" y="${y - 200}" width="1200" height="700" fill="#e6ecf3"/><path d="M-400 ${y + 22} H800 M-400 ${y + 128} H800" stroke="#c3cedb" stroke-width="4"/>${wx === undefined ? "" : at(wx, y + 72, 1, `<circle r="38" fill="${NIGHT}" ${pen(3)}/><path d="M-30 23 A38 38 0 0 0 30 23 A46 46 0 0 0 -30 23Z" fill="#7fc0ee"/><circle r="38" fill="none" stroke="#9fb0c4" stroke-width="8"/><circle r="42" fill="none" ${pen(2.4)}/><circle cx="-12" cy="-14" r="2" fill="#fff3b8"/><circle cx="14" cy="-20" r="2" fill="#fff3b8"/>`)}`;
  // A sleeping bag standing against the wall; the straps hold it.
  const strapBag = (x, y, s) => at(x, y, s, `<rect x="-24" y="-46" width="48" height="98" rx="22" fill="#5b9fe0" ${pen(2.8)}/><circle cx="0" cy="-22" r="19" fill="#eaf4fd" ${pen(2)}/>${at(0, -21, 0.9, headOf("me", "sleepy"))}${[8, 34].map((v) => `<path d="M-46 ${v} H46" stroke="${LINE}" stroke-width="10"/><path d="M-46 ${v} H46" stroke="${RED}" stroke-width="6"/><circle cx="-46" cy="${v}" r="6" fill="#9aa1ad" ${pen(2)}/><circle cx="46" cy="${v}" r="6" fill="#9aa1ad" ${pen(2)}/>`).join("")}`);
  const zzz = (x, y, s) => at(x, y, s, `<path d="M-14 4 h9 l-9 11 h9 M2 -10 h11 l-11 13 h11" stroke="#6d8fc9" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  // A stone on fire, falling to the left.
  const fireStone = (x, y, s) => at(x, y, s, `<path d="M-10 14 C6 20 30 -6 52 -34 C30 -30 10 -30 -6 -14Z" fill="#f9d04b"/><path d="M-8 10 C4 12 20 -4 36 -22 C20 -20 6 -20 -4 -10Z" fill="#f6964b"/><path d="M-26 6 L-20 -12 L-4 -16 L6 -2 L0 16 L-16 18Z" fill="#8d8f98" ${pen(2.6)}/><path d="M-12 -6 L-4 4 L-10 12" stroke="#5f626c" stroke-width="2.2" fill="none"/>`);
  const streak = (x, y, s) => at(x, y, s, `<path d="M-52 34 L60 -44 L-44 44Z" fill="#fff3b8" opacity=".85"/><circle cx="-50" cy="41" r="10" fill="#fff3b8" opacity=".5"/><circle cx="-50" cy="41" r="6" fill="#fffdf0"/>`);
  // The mark of a boot in the dust.
  const bootMark = (x, y, s, turn, fill) => at(x, y, s, `<rect x="-11" y="-26" width="22" height="34" rx="10" fill="${fill || "#8b92a1"}"/><rect x="-9" y="11" width="18" height="15" rx="6" fill="${fill || "#8b92a1"}"/><path d="M-8 -16 H8 M-8 -8 H8 M-8 0 H8 M-6 18 H6" stroke="#c9cdd6" stroke-width="3"/>`, turn);
  const page = (x, y, s) => at(x, y, s, `<rect x="-13" y="-13" width="26" height="28" rx="3.5" fill="#fff" ${pen(2)}/><path d="M-13 -5 V-10 a3 3 0 0 1 3 -3 H10 a3 3 0 0 1 3 3 V-5Z" fill="${RED}"/><path d="M-13 -5 H13" ${pen(1.6)}/>${[0, 5, 10].map((v) => [-8, -3, 2, 7].map((u) => `<rect x="${u - 0.5}" y="${v - 1.5}" width="2.8" height="2.8" fill="#8fa5bd"/>`).join("")).join("")}`);
  const pagesOf = (x, y, s) => at(x, y, s, Array.from({ length: 12 }, (_, i) => page((i % 3 - 1) * 31, (Math.floor(i / 3) - 1.5) * 32, 1)).join(""));
  const orbit = (x, y, a, b) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="none" stroke="#fff3b8" stroke-width="3" stroke-dasharray="7 7"/>`;
  const shades = (x, y, s) => at(x, y, s, `<path d="M-28 -6 H28 M-30 -4 l-6 -4 M30 -4 l6 -4" ${pen(4)}/><path d="M-28 -6 H-4 C-4 12 -28 12 -28 -6Z M4 -6 H28 C28 12 4 12 4 -6Z" fill="#3f434e" ${pen(2.4)}/>`);

  Object.assign(ART, {
    rocketride: {
      stage: () => `<rect x="-400" y="-100" width="1200" height="700" fill="${NIGHT}"/>` + twinkle([[60, 156], [150, 150], [330, 158], [240, 170], [36, 190]]) + moonOf("full", 306, 178, 22) + ground(262, "#7fae72") + pic("astronaut", 92, 216, 112) + arrow(160, 226, 160, 172, 6) + question(190, 176, 82, 82),
      guess: { rocket: () => pic("rocket", 0, 0, 104), bus: () => pic("bus", 0, 0, 104), boat: () => pic("speedboat", 0, 0, 104) },
      reveal: () => night() + twinkle([[40, 24], [120, 14], [330, 24], [250, 40], [70, 70], [210, 16]]) + moonOf("full", 306, 38, 22) + ground(132, "#7fae72") + move("ex-slide", pic("rocket", 196, 62, 118), 0.2, -70, 90),
    },
    ourearth: {
      guess: { earth: () => sky() + earthOf(0, 0, 37), mars: () => sky() + marsOf(0, 0, 37), saturn: () => sky() + saturnOf(0, 0, 25) },
      reveal: () => night() + twinkle([[30, 20], [330, 18], [186, 14], [340, 130], [24, 128]]) + earthOf(96, 74, 50) + move("ex-show", arrow(158, 74, 184, 74), 0.4) + move("ex-pop", `<rect x="198" y="18" width="142" height="114" rx="18" fill="#cfeafb" ${pen(3)}/><path d="M199.5 100 H338.5 V114 a18 18 0 0 1 -18 17 H217 a18 18 0 0 1 -17.5 -17Z" fill="#9fd48d"/>` + pic("house", 230, 82, 52) + child("me", 276, 72, 0.72, { mood: "happy" }) + child("mei", 312, 72, 0.72, { mood: "happy" }) + pic("sun", 316, 38, 28), 0.7),
    },
    ring: {
      guess: { saturn: () => sky() + saturnOf(0, 0, 25), earth: () => sky() + earthOf(0, 0, 37), mars: () => sky() + marsOf(0, 0, 37) },
      reveal: () => night() + twinkle([[30, 20], [180, 14], [340, 20], [24, 128], [200, 132]]) + saturnOf(112, 76, 40) + move("ex-show", arrow(196, 66, 222, 68), 0.5) + move("ex-pop", lensOf(272, 70, 1.25, `<circle r="34" fill="#33406b"/>` + [[-18, -10, 0.24, 1], [6, -18, 0.2, 0], [20, 2, 0.26, 1], [-4, 6, 0.3, 0], [-20, 14, 0.18, 1], [10, 20, 0.22, 1]].map(([a, b, k, ice]) => at(a, b, k, `<path d="M-30 20 L-34 -4 L-12 -20 L16 -22 L34 -2 L26 22Z" fill="${ice ? "#d9f0fd" : "#a9b1bd"}" ${pen(6)}/>`)).join("")), 0.8),
    },
    redmars: {
      guess: { mars: () => sky() + marsOf(0, 0, 37), earth: () => sky() + earthOf(0, 0, 37), moon: () => sky() + moonOf("full", 0, 0, 36) },
      reveal: () => night() + twinkle([[24, 18], [170, 16], [24, 130]]) + marsOf(92, 76, 52) + move("ex-show", arrow(154, 76, 180, 76), 0.4) + move("ex-pop", `<rect x="194" y="16" width="146" height="118" rx="18" fill="#f3c9a5" ${pen(3)}/><path d="M195.5 88 q36 -14 72 0 t71 -2 V116 a18 18 0 0 1 -18 17 H213 a18 18 0 0 1 -17.5 -17Z" fill="#d1623f"/>` + [[222, 100, 0.34], [262, 112, 0.44], [312, 100, 0.36]].map(([a, b, k]) => at(a, b, k, `<path d="M-30 20 L-34 -4 L-12 -20 L16 -22 L34 -2 L26 22Z" fill="#a8452c" ${pen(5)}/>`)).join(""), 0.7),
    },
    nosun: {
      guess: { sun: () => wash(skyDay) + pic("sun", 0, 0, 102), moon: () => sky() + moonOf("full", 0, 0, 36), stars: () => sky() + starOf(-8, 12, 0.9) + starOf(28, -22, 0.5) + starOf(-28, -34, 0.42) },
      reveal: () => wash(skyDay) + ground(130) + pic("sun", 78, 58, 104) + move("ex-pop", no(78, 58, 54), 0.4) + child("me", 170, 60, 1.16, { mood: "calm", l: [-6, 12], r: [8, 12] }) + move("ex-pop", `<rect x="222" y="20" width="118" height="46" rx="14" fill="#fffdf8" ${pen(2.4)}/>` + shades(258, 44, 0.9) + no(312, 43, 14), 0.9) + move("ex-pop", `<rect x="222" y="76" width="118" height="54" rx="14" fill="#fffdf8" ${pen(2.4)}/>` + pic("telescope", 258, 102, 52) + no(312, 103, 14), 1.3),
    },
    scope: {
      stage: () => night() + twinkle([[60, 160], [150, 172], [330, 160], [226, 156]]) + ground(262, "#4d6a55") + child("me", 96, 206, 1.24, { mood: "smile", r: [30, 18] }) + arrow(146, 200, 246, 178, 5) + moonOf("full", 284, 176, 15) + ask(284, 226, 1.8),
      guess: { telescope: () => pic("telescope", 0, 0, 104), lens: () => lensOf(-7, -8, 1.02), torch: () => pic("flashlight", 0, 0, 104) },
      reveal: () => night() + twinkle([[60, 20], [150, 32], [210, 16]]) + ground(130, "#4d6a55") + child("me", 48, 72, 1.1, { mood: "happy", r: [28, 14] }) + pic("telescope", 116, 88, 100) + move("ex-show", arrow(168, 58, 196, 52), 0.4) + move("ex-bigger", `<circle cx="274" cy="72" r="60" fill="#33406b" ${pen(4)}/>` + moonOf("full", 274, 72, 48), 0.6),
    },
    floating: {
      stage: () => cabin(138, 288) + child("me", 124, 190, 1.24, { mood: "smile", l: [-28, 6], r: [34, 12], tilt: 12 }) + pic("apple", 172, 214, 40) + ask(210, 190, 1.3),
      guess: { float: () => cabin(-72) + pic("apple", 0, -10, 56) + `<path d="M-44 -14 q6 -8 0 -16 M44 -14 q-6 -8 0 -16 M-44 10 q6 8 0 16 M44 10 q-6 8 0 16" stroke="#6bb3e0" stroke-width="4" fill="none" stroke-linecap="round"/>`, fall: () => cabin(-72) + pic("apple", 0, 34, 52) + arrow(0, -48, 0, -4, 6) },
      reveal: () => cabin(0, 60) + move("ex-bob", child("me", 190, 58, 1.2, { mood: "happy", l: [-30, 6], r: [30, 6], tilt: -14 }), 0) + move("ex-bob", pic("apple", 276, 58, 48), 0.6) + move("ex-bob", pic("water-bottle", 322, 96, 40), 1.1),
    },
    spacebed: {
      stage: () => cabin(138, 70) + at(200, 214, 1, child("me", 0, -14, 1.24, { mood: "sleepy", l: [-28, 22], r: [28, 22] }), -20) + zzz(256, 172, 1.2) + arrow(262, 232, 306, 214, 5) + ask(328, 180, 1.4),
      guess: { tie: () => cabin(-72) + strapBag(0, -2, 0.98), quilt: () => cabin(-72) + at(0, 0, 1, child("me", 0, -24, 1.06, { mood: "sleepy" }) + `<path d="M-34 -4 q17 -8 34 0 t34 0 L38 48 q-19 8 -38 0 t-38 0Z" fill="#f7b7c8" ${pen(2.6)}/><path d="M-34 -4 q17 -8 34 0 t34 0 V8 q-17 8 -34 0 t-34 0Z" fill="#fff" ${pen(2.2)}/>${[[-18, 26], [4, 34], [22, 24]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.4" fill="#fff"/>`).join("")}`, 16), hug: () => cabin(-72) + at(0, 0, 1, child("me", 0, -20, 1.06, { mood: "sleepy" }) + `<path d="M-31 4 Q0 -2 31 4 Q26 20 31 38 Q0 44 -31 38 Q-26 20 -31 4Z" fill="#fff" ${pen(2.6)}/><path d="M-26 32 q-8 -14 6 -18 M26 32 q8 -14 -6 -18" stroke="${LINE}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-26 32 q-8 -14 6 -18 M26 32 q8 -14 -6 -18" stroke="${SKIN}" stroke-width="7.4" fill="none" stroke-linecap="round"/>`, -16) },
      reveal: () => cabin(0, 66) + strapBag(196, 74, 1.12) + move("ex-show", zzz(244, 26, 1.2), 0.4) + move("ex-bob", pic("apple", 308, 46, 34), 0) + move("ex-bob", pic("water-bottle", 318, 100, 36), 0.8),
    },
    sunstar: {
      stage: () => wash(skyDay) + ground(258) + pic("sun", 187, 200, 108) + ask(278, 196, 2.2) + pic("house", 66, 238, 58) + pic("tree", 326, 236, 60),
      guess: { star: () => sky() + starOf(0, 0, 1.6), lamp: () => pic("light-bulb", 0, 0, 104), balloon: () => `<path d="M0 26 q-8 14 2 30" ${pen(2.4)} fill="none"/><path d="M-5 26 L0 18 L5 26Z" fill="${YELLOW}" ${pen(2.2)}/><ellipse cx="0" cy="-16" rx="31" ry="36" fill="${YELLOW}" ${pen(2.8)}/><path d="M-14 -34 q5 -9 13 -10" stroke="#fff" stroke-width="4.4" fill="none" stroke-linecap="round"/>` },
      reveal: () => night() + pic("sun", 80, 76, 128) + earthOf(180, 84, 13) + move("ex-show", [[238, 34, 0.24], [286, 74, 0.28], [326, 30, 0.22], [250, 112, 0.24], [330, 116, 0.26], [206, 26, 0.18]].map(([a, b, k]) => pic("sun", a, b, Math.round(k * 116))).join(""), 0.6) + move("ex-show", `<path d="M200 84 H262" stroke="#fff3b8" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round"/>`, 1),
    },
    moonround: {
      stage: () => night() + twinkle([[36, 160], [340, 156], [330, 272], [40, 268]]) + orbit(187, 214, 122, 52) + question(152, 178, 70, 70) + moonOf("full", 300, 194, 18) + arrow(262, 168, 232, 160, 5),
      guess: { earth: () => sky() + earthOf(0, 0, 37), mars: () => sky() + marsOf(0, 0, 37), saturn: () => sky() + saturnOf(0, 0, 25) },
      reveal: () => night() + twinkle([[30, 20], [344, 20], [340, 132], [30, 130]]) + orbit(187, 75, 124, 54) + earthOf(187, 75, 32) + [[311, 75, 0], [240, 27, 0.5], [120, 30, 1], [63, 75, 1.5], [122, 121, 2], [246, 121, 2.5]].map(([a, b, t]) => `<g opacity="${t ? 0.32 : 1}">${move("ex-pop", moonOf("full", a, b, 14), t)}</g>`).join("") + move("ex-show", arrow(296, 48, 268, 30, 5), 0.4),
    },
    bluesea: {
      stage: () => night() + twinkle([[40, 160], [110, 270], [330, 160], [320, 262]]) + earthOf(187, 214, 58) + ask(290, 190, 1.8) + arrow(276, 206, 236, 216, 5),
      guess: { sea: () => wash(skyDay) + `<rect x="-300" y="-20" width="600" height="400" fill="#5fb0e6"/>` + wavesOf(0, -4, 112) + pic("fish", 2, 42, 42), sand: () => pic("desert", 0, 0, 104), trees: () => pic("forest", 0, 0, 104) },
      reveal: () => night() + twinkle([[24, 18], [170, 14], [30, 132]]) + earthOf(94, 74, 52) + move("ex-show", arrow(156, 74, 182, 74), 0.4) + move("ex-pop", `<rect x="196" y="18" width="144" height="114" rx="18" fill="#cfeafb" ${pen(3)}/><path d="M197.5 56 H338.5 V114 a18 18 0 0 1 -18 17 H215 a18 18 0 0 1 -17.5 -17Z" fill="#5fb0e6"/>` + wavesOf(268, 64, 130) + pic("fish", 242, 112, 34) + pic("whale", 300, 56, 48), 0.7),
    },
    suit: {
      stage: () => night() + twinkle([[36, 164], [160, 152], [330, 168], [212, 268], [40, 262]]) + pic("spaceship", 96, 208, 116) + `<path d="M118 206 C150 262 196 262 240 226" stroke="#e6ecf3" stroke-width="4" fill="none"/>` + pic("astronaut", 262, 210, 112),
      guess: { noair: () => sky([[-44, -56], [44, -58], [-46, 4]]) + at(0, -30, 0.84, airOf(0, 0, 1)) + no(0, -30, 32) + at(0, 40, 1.3, headOf("me", "sad")), rain: () => wash(skyDay) + cloudOf(0, -22, 0.8, true) + drops([[-26, 18], [0, 28], [26, 18], [-14, 44], [14, 46]]), dance: () => child("mei", 0, -12, 1.16, { mood: "happy", l: [-28, 0], r: [28, 0], tilt: 8 }) + pic("music-note", 38, -44, 30) + pic("music-note", -40, -40, 26) },
      reveal: () => night() + twinkle([[30, 20], [330, 20], [120, 16], [340, 130]]) + pic("astronaut", 122, 76, 138) + move("ex-show", arrow(214, 80, 184, 80), 0.5) + move("ex-pop", at(268, 78, 1.1, airOf(0, 0, 1).replace(/^/, `<rect x="-52" y="-46" width="104" height="84" rx="20" fill="#fffdf8" ${pen(2.6)}/>`)), 0.8),
    },
    yearlong: {
      stage: () => night() + twinkle([[36, 160], [340, 160], [336, 272], [40, 270]]) + orbit(187, 214, 128, 54) + pic("sun", 187, 214, 72) + earthOf(300, 238, 17) + arrow(318, 206, 306, 184, 5) + ask(112, 206, 1.4),
      guess: { year: () => pagesOf(0, 0, 0.86), month: () => page(0, 0, 2.7), day: () => pic("sun", -20, -26, 58) + `<path d="M34 -52 L-34 52" ${pen(3)}/>` + moonOf("full", 24, 30, 18) },
      reveal: () => night() + twinkle([[26, 20], [345, 20], [342, 132], [28, 130]]) + orbit(140, 75, 108, 54) + pic("sun", 140, 75, 62) + [[248, 75, 0], [140, 21, 0.6], [32, 75, 1.2], [140, 129, 1.8]].map(([a, b, t]) => `<g opacity="${t ? 0.36 : 1}">${move("ex-pop", earthOf(a, b, 13), t)}</g>`).join("") + move("ex-show", arrow(238, 50, 214, 30, 5), 0.4) + move("ex-pop", `<rect x="272" y="8" width="80" height="134" rx="12" fill="#fffdf8" ${pen(2.4)}/>` + pagesOf(312, 75, 0.76), 2.3),
    },
    moonjump: {
      stage: () => wash("#fff6e6") + child("me", 130, 196, 1.3, { mood: "smile", l: [-22, 38], r: [22, 38] }) + arrow(190, 236, 190, 172, 7) + child("me", 252, 178, 1.3, { mood: "happy", l: [-28, 2], r: [28, 2] }) + `<path d="M70 278 H312" stroke="#e0b98a" stroke-width="7" stroke-linecap="round"/>`,
      guess: { moon: () => moonNight([[-66, -50], [20, -54], [66, -8], [-40, -20]]) + moonGround(34) + astroOn(-4, 4, 86, "#1d2136") + earthOf(56, -40, 12), earth: () => wash(skyDay) + ground(34) + astroOn(-4, 4, 86, skyDay) + pic("tree", 58, 14, 52) + pic("sun", -58, -42, 34) },
      reveal: () => `<rect x="-400" y="-100" width="587" height="700" fill="${skyDay}"/><rect x="-400" y="118" width="587" height="400" fill="#d6ecc6"/><svg x="187" y="-100" width="700" height="700" viewBox="187 -100 700 700">${wash("#1d2136") + moonGround(118)}</svg>` + twinkle([[210, 20], [330, 60], [250, 40]]) + earthOf(330, 26, 12) + pic("tree", 44, 100, 56) + move("ex-slide", astroOn(116, 78, 72, skyDay), 0.2, 0, 14) + arrow(166, 104, 166, 90, 5) + move("ex-slide", astroOn(254, 42, 72, "#1d2136"), 0.8, 0, 50) + move("ex-show", arrow(306, 106, 306, 46, 6), 1.2),
    },
    meteor: {
      stage: () => night() + twinkle([[50, 166], [36, 236], [330, 176], [300, 236], [180, 154], [240, 166]]) + `<path d="M-400 272 q60 -26 120 -4 t120 -6 t120 6 t120 -8 t120 6 t120 -6 t120 4 V600 H-400Z" fill="#2c3557"/>` + at(196, 208, 1, `<g transform="scale(-1 1)">${streak(0, 0, 1.3)}</g>`) + ask(94, 206, 2),
      guess: { rock: () => sky() + fireStone(-8, 8, 1.15), star: () => sky([[-40, -48], [40, -40], [-44, 6]]) + starOf(0, -14, 1.05) + arrow(0, 24, 0, 54, 6), fire: () => pic("fireworks", 0, 0, 106) },
      reveal: () => night() + [[52, 26, 0.34], [126, 18, 0.26], [326, 22, 0.32]].map(([a, b, k]) => starOf(a, b, k)).join("") + `<path d="M-400 96 Q187 62 800 96 V600 H-400Z" fill="#7fc0ee" opacity=".45"/><path d="M-400 136 Q187 112 800 136 V600 H-400Z" fill="#6fa56a"/>` + move("ex-show", sharpRock(292, 34, 0.42), 0) + move("ex-show", arrow(266, 48, 244, 62, 4), 0.4) + move("ex-slide", fireStone(168, 86, 1.05), 0.7, 90, -52),
    },
    jupiter: {
      guess: { jupiter: () => sky() + jupiterOf(0, 0, 37), earth: () => sky() + earthOf(0, 0, 37), mars: () => sky() + marsOf(0, 0, 37) },
      reveal: () => night() + twinkle([[24, 20], [210, 16], [340, 30], [220, 132], [330, 128]]) + move("ex-bigger", jupiterOf(108, 75, 66), 0) + move("ex-pop", earthOf(226, 78, 6.4), 1.3) + move("ex-pop", `<circle cx="272" cy="78" r="3.4" fill="#e2714a"/>`, 1.6) + move("ex-show", arrow(226, 116, 226, 96, 4) + arrow(272, 116, 272, 92, 4), 1.9),
    },
    footprint: {
      stage: () => moonNight([[40, 156], [160, 150], [330, 160]]) + earthOf(300, 168, 15) + `<rect x="-400" y="196" width="1200" height="500" fill="#c9cdd6"/><path d="M-400 196 H800" ${pen(2.6)}/>` + [[150, 252, -96], [196, 232, -96], [244, 252, -96], [292, 232, -96]].map(([a, b, t]) => bootMark(a, b, 0.78, t)).join("") + pic("astronaut", 74, 214, 100),
      guess: { nowind: () => at(0, -2, 1.9, breeze) + no(0, -2, 44), redraw: () => `<rect x="-300" y="-300" width="600" height="600" fill="#c9cdd6"/>` + bootMark(-16, 6, 1.35) + pic("pencil", 28, 6, 58), glue: () => `<rect x="-300" y="-300" width="600" height="600" fill="#c9cdd6"/>` + bootMark(-22, 6, 1.3) + at(30, -6, 1, `<path d="M-13 -14 H13 V26 a5 5 0 0 1 -5 5 H-8 a5 5 0 0 1 -5 -5Z" fill="#fff" ${pen(2.6)}/><path d="M-8 -14 L-3 -30 H3 L8 -14Z" fill="${RED}" ${pen(2.4)}/><rect x="-13" y="0" width="26" height="14" fill="#8fc3ea"/>`, 200) },
      reveal: () => `<rect x="-400" y="-100" width="587" height="700" fill="#cfeafb"/><rect x="-400" y="44" width="587" height="500" fill="#f3dfb4"/><rect x="187" y="-100" width="700" height="700" fill="#1d2136"/><rect x="187" y="44" width="700" height="500" fill="#c9cdd6"/>` + twinkle([[214, 20], [270, 14], [340, 26]]) + earthOf(312, 24, 11) + `<g opacity=".35">${bootMark(110, 98, 1.1, 10, "#b98a4a")}</g>` + move("ex-wave", at(52, 78, 1.5, breeze), 0.2) + move("ex-pop", bootMark(248, 96, 1.2, -8) + bootMark(300, 92, 1.2, 8), 0.7),
    },
    crater: {
      stage: () => night() + twinkle([[40, 160], [330, 160], [320, 266], [60, 266]]) + at(187, 214, 1, `<circle r="66" fill="#ffe27a" ${pen(3)}/>${[[-26, -20, 17], [22, 8, 21], [-20, 30, 12], [30, -34, 9]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#e3bb52" stroke="#c0922f" stroke-width="2.6"/>`).join("")}`) + ask(292, 196, 1.9) + arrow(276, 210, 234, 220, 5),
      guess: { rock: () => moonNight([[-44, -40], [-20, -56], [44, 0]]) + moonGround(30) + at(-2, 30, 1, `<ellipse rx="34" ry="8" fill="#8b92a1"/>`) + flyRock(2, 10, 0.94) + moonDust(-2, 28, 0.9), rabbit: () => moonNight([[-44, -46], [40, -52]]) + moonGround(30) + at(26, 44, 1, `<ellipse rx="22" ry="7" fill="#8b92a1"/>`) + pic("rabbit", -14, 8, 70), rain: () => moonNight([[-48, 6], [48, 4]]) + moonGround(36) + cloudOf(0, -28, 0.74, true) + drops([[-22, 8], [0, 16], [22, 8]]) },
      reveal: () => moonNight([[40, 20], [110, 34], [330, 40]]) + `<rect x="-400" y="96" width="1200" height="500" fill="#c9cdd6"/><path d="M-400 96 H800" ${pen(2.6)}/>` + move("ex-pop", `<ellipse cx="116" cy="116" rx="56" ry="15" fill="#aab0bd" stroke="#8b92a1" stroke-width="4"/>`, 1.2) + move("ex-slide", flyRock(118, 92, 1.1), 0.2, 130, -90) + move("ex-pop", moonDust(114, 104, 1.5), 1) + move("ex-show", `<ellipse cx="272" cy="118" rx="34" ry="9" fill="#aab0bd" stroke="#8b92a1" stroke-width="3"/><ellipse cx="334" cy="110" rx="17" ry="5" fill="#aab0bd" stroke="#8b92a1" stroke-width="2.4"/>`, 1.8),
    },
  });

  // 宇宙，再加 22 題 (TY, 2026-12-25: 「宇宙再找更多題」).
  const skyBlue = wash(skyDay);
  const puffy = (x, y, s) => at(x, y, s, `<path d="M-40 20 a19 19 0 0 1 -3 -37 a25 25 0 0 1 40 -16 a23 23 0 0 1 38 13 a20 20 0 0 1 4 40Z" fill="#fff" stroke="#a9c6dc" stroke-width="3.4"/>`);
  // The rocket straight up, about 60 by 100, with the fire below it or, wrongly, at its tip.
  const flames = (y, d) => `<path d="M-13 ${y} Q-18 ${y + d * 20} 0 ${y + d * 38} Q18 ${y + d * 20} 13 ${y}Z" fill="#f6964b" stroke="#e8694a" stroke-width="2.4"/><path d="M-7 ${y} Q-9 ${y + d * 11} 0 ${y + d * 22} Q9 ${y + d * 11} 7 ${y}Z" fill="#f9d04b"/>`;
  const rocketUp = (x, y, s, fire) => at(x, y, s, `${fire === "down" ? flames(28, 1) : ""}<path d="M-15 12 L-29 32 L-13 27Z M15 12 L29 32 L13 27Z" fill="${RED}" ${pen(2.6)}/><path d="M0 -44 C17 -28 18 -4 13 29 H-13 C-18 -4 -17 -28 0 -44Z" fill="#fff" ${pen(2.8)}/><path d="M0 -44 C7 -38 12 -30 14 -21 H-14 C-12 -30 -7 -38 0 -44Z" fill="${RED}" ${pen(2.4)}/><circle cy="-4" r="8" fill="#8fc3ea" ${pen(2.4)}/>${fire === "up" ? flames(-40, -1) : ""}`);
  // The space station: rooms in the middle, a wing of sun panels on each side.
  const stationOf = (x, y, s, turn) => at(x, y, s, `<path d="M-50 0 H50" stroke="${LINE}" stroke-width="7"/><path d="M-50 0 H50" stroke="#c9d3dd" stroke-width="3.6"/>${[-46, -30, 30, 46].map((a) => `<rect x="${a - 6}" y="-26" width="12" height="52" rx="2" fill="#4f7fc4" ${pen(2.2)}/><path d="M${a - 6} -13 h12 M${a - 6} 13 h12 M${a} -26 v52" stroke="#9cc3ee" stroke-width="1.4"/>`).join("")}<rect x="-19" y="-9" width="38" height="18" rx="8" fill="#fff" ${pen(2.6)}/><rect x="-7" y="-20" width="14" height="40" rx="6" fill="#eef2f7" ${pen(2.4)}/><circle r="4.6" fill="#8fc3ea" ${pen(1.8)}/>`, turn);
  const capsuleOf = (x, y, s, turn) => at(x, y, s, `<path d="M-11 -18 H11 L25 14 Q0 22 -25 14Z" fill="#eef2f7" ${pen(2.8)}/><path d="M-25 14 Q0 22 25 14 L23 20 Q0 28 -23 20Z" fill="#8d6b52" ${pen(2.4)}/><circle cy="-2" r="7" fill="#8fc3ea" ${pen(2.2)}/>`, turn);
  // The capsule with an astronaut at a bigger window.
  const crewCapsule = (x, y, s, turn) => capsuleOf(x, y, s, turn) + at(x, y, s, `<circle cy="-1.500" r="10.500" fill="#cfe8f7" ${pen(2)}/><circle cy="0" r="7" fill="${SKIN}" ${pen(1.5)}/><path d="M-7 -1 C-7 -10 7 -10 7 -1 Q0 -5 -7 -1Z" fill="${HAIR}" ${pen(1.2)}/><circle cx="-2.600" cy="0.800" r="1" fill="${LINE}"/><circle cx="2.600" cy="0.800" r="1" fill="${LINE}"/><path d="M-2 3.200 q2 1.800 4 0" ${pen(1.1)} fill="none"/>`, turn);
  const chuteOf = (x, y, s) => at(x, y, s, `<path d="M-46 -20 L-10 38 M-16 -14 L-4 38 M16 -14 L4 38 M46 -20 L10 38" stroke="${LINE}" stroke-width="2"/><path d="M-48 -18 C-46 -66 46 -66 48 -18 Q32 -26 16 -14 Q0 -24 -16 -14 Q-32 -26 -48 -18Z" fill="#fff" ${pen(2.8)}/><path d="M-16 -14 C-18 -36 -10 -52 0 -54 C10 -52 18 -36 16 -14 Q0 -24 -16 -14Z M-48 -18 C-47 -38 -34 -49 -20 -52 C-32 -44 -34 -32 -33 -21 Q-40 -22 -48 -18Z M48 -18 C47 -38 34 -49 20 -52 C32 -44 34 -32 33 -21 Q40 -22 48 -18Z" fill="${RED}" ${pen(2)}/>`);
  const satOf = (x, y, s, turn) => at(x, y, s, `<path d="M-46 0 H46" ${pen(4)}/>${[-1, 1].map((d) => `<rect x="${d * 32 - 17}" y="-11" width="34" height="22" rx="2" fill="#4f7fc4" ${pen(2.4)}/><path d="M${d * 32 - 17} 0 h34 M${d * 32 - 6} -11 v22 M${d * 32 + 6} -11 v22" stroke="#9cc3ee" stroke-width="1.5"/>`).join("")}<rect x="-11" y="-15" width="22" height="28" rx="4" fill="#f6d58a" ${pen(2.6)}/><path d="M-6 13 L-9 22 H9 L6 13Z" fill="#5f6b7c" ${pen(2.2)}/>`, turn);
  const roverOf = (x, y, s) => at(x, y, s, `<path d="M8 -12 V-38" ${pen(5)}/><path d="M8 -12 V-38" stroke="#e6ecf3" stroke-width="2"/><rect x="-3" y="-50" width="22" height="14" rx="4" fill="#fff" ${pen(2.6)}/><circle cx="4" cy="-43" r="3.4" fill="#4a3a32"/><circle cx="13" cy="-43" r="3.4" fill="#4a3a32"/><path d="M-26 -14 L-40 -26" ${pen(3)}/><path d="M-48 -20 A12 12 0 0 1 -34 -36Z" fill="#e6ecf3" ${pen(2.2)}/><rect x="-34" y="-14" width="66" height="19" rx="5" fill="#f2f4f8" ${pen(2.8)}/><path d="M-22 -4 H20" stroke="${GOLD}" stroke-width="5"/><path d="M-30 12 L-12 5 L4 12 M-12 5 H22 L30 12" ${pen(3)} fill="none"/>${[-30, 0, 30].map((a) => `<circle cx="${a}" cy="18" r="10" fill="#6d7686" ${pen(2.6)}/><circle cx="${a}" cy="18" r="3.4" fill="#e6ecf3"/>`).join("")}`);
  const marsGround = (y) => `<rect x="-400" y="-300" width="1200" height="900" fill="#f3c9a5"/><path d="M-400 ${y} q60 -12 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 V${y + 400} H-400Z" fill="#d1623f"/>`;
  const venusOf = (x, y, r) => globe(x, y, r, "#f4d98f", band(r, round(-r * 0.6), r * 0.22, "#fff4cf") + band(r, round(-r * 0.1), r * 0.24, "#e8b95c") + band(r, round(r * 0.42), r * 0.22, "#fff4cf") + face(0, -r * 0.08, r / 26));
  const mercuryOf = (x, y, r) => globe(x, y, r, "#b9b3ad", [[-0.5, 0.42, 0.17], [0.52, 0.34, 0.14], [0.3, -0.56, 0.18], [-0.05, 0.72, 0.11], [-0.3, -0.62, 0.1]].map(([a, b, c]) => `<circle cx="${round(a * r)}" cy="${round(b * r)}" r="${round(c * r)}" fill="#8f8882"/>`).join("") + face(0, -r * 0.06, r / 26));
  const neptuneOf = (x, y, r) => globe(x, y, r, "#4a74d8", band(r, round(-r * 0.5), r * 0.14, "#7ea2ee") + band(r, round(r * 0.55), r * 0.14, "#3557b4") + face(0, -r * 0.06, r / 26));
  const sunBall = (x, y, r) => at(x, y, 1, `<circle r="${round(r * 1.28)}" fill="#ffe27a" opacity=".45"/><circle r="${r}" fill="${YELLOW}" stroke="${GOLD}" stroke-width="3"/>`);
  // 北斗七星: the handle, then the bowl.
  const SEVEN = [[-66, -16], [-42, -27], [-20, -20], [2, -8], [6, 20], [42, 24], [52, -8]];
  const dipperOf = (x, y, s, under) => at(x, y, s, `${under || ""}<path d="M${SEVEN.map((p) => p.join(" ")).join(" L")} L2 -8" fill="none" stroke="#fff3b8" stroke-width="2.6" stroke-dasharray="4 5" stroke-linecap="round"/>${SEVEN.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="8" fill="#fff3b8" opacity=".35"/><circle cx="${a}" cy="${b}" r="4.8" fill="#ffe27a"/>`).join("")}`);
  // A comet that flies to the left, the sun on that side; what grows on it: a tail, wings or ears.
  const cometOf = (x, y, s, what) => at(x, y, s, `${what === "tail" ? '<path d="M0 -15 C40 -20 76 -14 104 -24 C92 -8 98 4 108 16 C76 8 40 18 0 15Z" fill="#bfe3f8" opacity=".9"/><path d="M0 -8 C34 -10 60 -6 82 -8 C70 0 76 4 84 8 C60 5 34 10 0 8Z" fill="#fff"/>' : what === "wings" ? [-1, 1].map((d) => `<path d="M${d * 12} -4 C${d * 26} -34 ${d * 48} -30 ${d * 50} -14 C${d * 46} -10 ${d * 44} -6 ${d * 46} 0 C${d * 38} 0 ${d * 36} 6 ${d * 34} 10 C${d * 26} 8 ${d * 18} 10 ${d * 12} 8Z" fill="#fff" ${pen(2.4)}/>`).join("") : what === "ears" ? [-1, 1].map((d) => `<ellipse cx="${d * 9}" cy="-32" rx="7.5" ry="21" fill="#fff" ${pen(2.4)} transform="rotate(${d * 8} ${d * 9} -32)"/><ellipse cx="${d * 9}" cy="-31" rx="3.4" ry="14" fill="#f7b7c8" transform="rotate(${d * 8} ${d * 9} -31)"/>`).join("") : ""}<path d="M-16 -8 L-6 -18 L10 -15 L18 -2 L12 13 L-4 18 L-17 8Z" fill="#cfe3ee" ${pen(2.8)}/><path d="M-9 9 l5 3 M8 8 l4 -3 M6 -11 l4 2" stroke="#8fa9b8" stroke-width="2.6" stroke-linecap="round"/>${face(0, -3, 0.8)}`);
  // Taiwan seen from above, 60 high.
  const TAIWAN = "M9.0 -30.3 L16.3 -24.9 L13.4 -21.4 L14.3 -16.9 L10.1 -7.1 L7.7 3.6 L3.3 14.2 L-1.3 22.2 L-2.3 30.3 L-4.9 27.6 L-6.5 21.4 L-11.4 18.7 L-14.3 11.6 L-15.0 3.6 L-13.0 -3.6 L-8.1 -12.5 L-3.6 -19.6 L0.8 -25.8 L4.9 -27.4Z";
  const taiwanOf = (x, y, s) => at(x, y, s, `<path d="${TAIWAN}" fill="#9fd48d" ${pen(2.6 / Math.sqrt(s))}/>${[[5, -16], [1, -4], [-1, 8]].map(([a, b]) => `<path d="M${a - 6} ${b + 5} L${a} ${b - 5} L${a + 6} ${b + 5}Z" fill="#6fa56a"/>`).join("")}`);
  const swirlOf = (x, y, s, fill, line) => at(x, y, s, `<path d="M-46 14 C-36 -6 -26 -30 4 -32 C34 -32 42 -4 30 12 C24 26 40 26 48 -10 C44 26 20 38 -2 34 C-32 32 -38 6 -26 -8 C-30 4 -36 16 -46 14Z" fill="${fill}" stroke="${line}" stroke-width="2.8" stroke-linejoin="round"/><path d="M-14 2 C-14 -16 14 -18 16 0 C16 14 -4 18 -6 6 C-6 -2 6 -4 7 2" stroke="${line}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
  const photoOf = (x, y, w, h, inner, turn) => at(x, y, 1, `<rect x="${-w / 2 - 6}" y="${-h / 2 - 6}" width="${w + 12}" height="${h + 18}" rx="4" fill="#fff" ${pen(2.6)}/><svg x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}">${inner}</svg>`, turn);
  // Typhoons north of the equator turn inward the other way round.
  const typhoonOf = (x, y, k) => at(x, y, 1, `<g transform="scale(-1 1)">${swirlOf(0, 0, k, "#fff", "#7b8496")}</g>`);
  // The band of the milky way: soft at the edges, uneven, full of tiny dots.
  const milky = (x, y, turn) => at(x, y, 1, [[0, 0, 260, 30, 0.13], [-20, 2, 230, 20, 0.16], [10, -2, 200, 11, 0.24], [-90, -8, 60, 14, 0.18], [70, 7, 70, 13, 0.18], [0, 10, 40, 9, 0.16]].map(([a, b, c, d, o]) => `<ellipse cx="${a}" cy="${b}" rx="${c}" ry="${d}" fill="#fff" opacity="${o}"/>`).join("") + Array.from({ length: 70 }, (_, i) => `<circle cx="${((i * 53) % 440) - 220}" cy="${((i * 29) % 41) - 20}" r="${i % 5 ? 1 : 1.8}" fill="#fff8d8"/>`).join(""), turn);
  // A child who shows two strong arms.
  const strongKid = (x, y, k) => child("me", x, y, k, { mood: "happy", l: [-29, 23], r: [29, 23] }) + at(x, y, k, [-1, 1].map((d) => `<path d="M${d * 29} 23 L${d * 25} 1" stroke="${LINE}" stroke-width="9.5" stroke-linecap="round"/><path d="M${d * 29} 23 L${d * 25} 1" stroke="${SKIN}" stroke-width="5" stroke-linecap="round"/><path d="M${d * 15} 19 q${d * 6} -11 ${d * 12} 0" fill="${SKIN}" stroke="${LINE}" stroke-width="2.2"/>`).join(""));
  const beamOf = (x1, y1, x2, y2, w) => `<path d="M${x1} ${y1} L${x2 - w} ${y2} H${x2 + w}Z" fill="#fff3b8" opacity=".45"/>`;
  const voice = (x, y, s, d) => at(x, y, s, [0, 11, 22].map((r) => `<path d="M${d * (r + 4)} ${-6 - r * 0.6} q${d * 7} ${6 + r * 0.6} 0 ${12 + r * 1.2}" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join(""));
  const foamOn = (x, y, s) => at(x, y, s, [[-14, -8, 8], [-5, -17, 9], [7, -17, 9], [15, -8, 8], [1, -10, 9]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="#a9c6dc" stroke-width="2"/>`).join(""));
  const towelOn = (x, y, s) => at(x, y, s, `<path d="M-15 -10 C-30 -6 -33 14 -32 38 H-17 C-18 20 -19 8 -14 0Z M15 -10 C30 -6 33 14 32 38 H17 C18 20 19 8 14 0Z" fill="#8fc3ea" ${pen(2.4)}/><path d="M-32 31 H-17 M17 31 H32" stroke="#fff" stroke-width="3.4"/><path d="M-20 -2 C-24 -30 24 -30 20 -2 C12 -14 -12 -14 -20 -2Z" fill="#8fc3ea" ${pen(2.4)}/><path d="M-31 40 v5 M-26 40 v5 M-21 40 v5 M21 40 v5 M26 40 v5 M31 40 v5" stroke="#5b9fe0" stroke-width="2.2" stroke-linecap="round"/>`);
  const suns = (n, across, gap, w) => Array.from({ length: n }, (_, i) => pic("sun", round((i % across - (across - 1) / 2) * gap), round((Math.floor(i / across) - (Math.ceil(n / across) - 1) / 2) * gap), w)).join("");
  const sunUp = (x, y, r) => at(x, y, 1, `<circle r="${r}" fill="${YELLOW}" stroke="${GOLD}" stroke-width="3"/>${[-160, -130, -90, -50, -20].map((a) => { const t = (a * Math.PI) / 180; return `<path d="M${round(Math.cos(t) * (r + 7))} ${round(Math.sin(t) * (r + 7))} L${round(Math.cos(t) * (r + 16))} ${round(Math.sin(t) * (r + 16))}" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>`; }).join("")}`);

  Object.assign(ART, {
    earthball: {
      stage: () => skyBlue + pic("sun", 306, 172, 46) + puffy(60, 172, 0.54) + `<path d="M-400 262 Q187 226 800 262 V700 H-400Z" fill="#9fd48d" ${pen(2.6)}/>` + pic("house", 92, 224, 66) + child("me", 186, 196, 1.1, { mood: "smile", r: [26, 40] }) + arrow(230, 212, 262, 230, 5) + ask(292, 224, 1.7),
      guess: {
        ball: () => sky() + earthOf(0, 0, 38),
        box: () => sky() + `<path d="M-30 -20 L0 -36 L30 -20 V20 L0 38 L-30 20Z" fill="#7fc0ee" ${pen(2.8)}/><path d="M-30 -20 L0 -4 L30 -20 M0 -4 V38" fill="none" ${pen(2.4)}/><path d="M-24 -6 q10 0 12 10 q-2 12 -10 8 q-6 -8 -2 -18Z M8 8 q10 -10 16 -8 v14 q-8 8 -14 4Z M-8 -24 q10 -6 16 0 q-2 8 -10 8Z" fill="#9fd48d"/>`,
        plate: () => sky() + `<path d="M-42 0 A42 15 0 0 0 42 0 V8 A42 15 0 0 1 -42 8Z" fill="#8d6b52" ${pen(2.6)}/><ellipse rx="42" ry="15" fill="#7fc0ee" ${pen(2.8)}/><path d="M-26 -3 q10 -8 20 -3 q4 6 -8 7 q-10 2 -12 -4Z M8 4 q10 -8 20 -3 q0 7 -12 7Z" fill="#9fd48d"/>`,
      },
      reveal: () => night() + twinkle([[30, 20], [180, 14], [340, 26], [336, 130], [28, 128]]) + move("ex-bigger", earthOf(112, 90, 48), 0) + child("me", 112, 23, 0.32, { mood: "happy" }) + `<path d="M228 74 H176" stroke="#fff3b8" stroke-width="3.4" stroke-dasharray="3 8" stroke-linecap="round"/>` + move("ex-show", astroOn(278, 74, 104, NIGHT), 0.5),
    },
    firedown: {
      stage: () => skyBlue + puffy(70, 178, 0.58) + ground(280) + rocketUp(170, 200, 1.12) + arrow(232, 232, 232, 172, 7) + ask(170, 260, 1.7),
      guess: { down: () => skyBlue + rocketUp(0, -16, 0.98, "down"), up: () => skyBlue + rocketUp(0, 22, 0.98, "up") },
      reveal: () => skyBlue + puffy(52, 38, 0.6) + puffy(322, 60, 0.6) + ground(134) + move("ex-slide", rocketUp(187, 56, 1, "down"), 0.2, 0, 44) + move("ex-show", arrow(250, 76, 250, 24, 7), 0.8) + move("ex-show", arrow(132, 84, 132, 122, 6), 0.8) + [[164, 130, 11], [186, 134, 13], [210, 130, 11]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="#c3cad4" stroke-width="2"/>`).join(""),
    },
    station: {
      stage: () => wash("#fff6e6") + stationOf(150, 214, 1.5) + ask(286, 210, 2.6),
      guess: {
        orbit: () => sky([[-42, -56], [40, -54], [-44, 54]]) + earthOf(-6, 14, 29) + `<path d="M-46 22 A48 40 0 0 1 40 -8" fill="none" stroke="#fff3b8" stroke-width="2.6" stroke-dasharray="6 6"/>` + stationOf(18, -34, 0.54, 24),
        sea: () => `<rect x="-300" y="-300" width="600" height="600" fill="#5fb0e6"/>` + skyBlue.replace("<rect", '<rect transform="translate(0,-660)"') + wavesOf(0, -52, 112) + pic("fish", -30, -20, 28) + pic("fish", 34, 52, 26) + stationOf(2, 16, 0.78),
        hill: () => skyBlue + `<path d="M-80 90 L-6 -8 L18 24 L34 8 L90 90Z" fill="#7fae72" ${pen(2.8)}/><path d="M-6 -8 L-20 12 L-8 8 L0 14 L8 10Z" fill="#fff"/>` + `<path d="M-24 -10 L-20 10 M12 -10 L10 10" ${pen(4)}/>` + stationOf(-6, -20, 0.7),
      },
      reveal: () => night() + twinkle([[30, 24], [340, 20], [336, 128]]) + earthOf(150, 82, 46) + orbit(150, 78, 122, 58) + move("ex-slide", stationOf(268, 60, 0.86, 16), 0.2, -110, -34) + move("ex-show", arrow(36, 106, 30, 82, 5), 0.8),
    },
    mooned: {
      stage: () => night() + twinkle([[40, 160], [150, 156], [336, 170]]) + astroOn(108, 208, 124, NIGHT) + arrow(172, 214, 212, 214, 6) + question(230, 172, 84, 84),
      guess: { moon: () => sky() + moonOf("full", 0, 0, 36), sun: () => skyBlue + pic("sun", 0, 0, 102), saturn: () => sky() + saturnOf(0, 0, 25) },
      reveal: () => moonNight([[40, 20], [150, 30], [236, 18]]) + moonGround(98) + earthOf(316, 34, 18) + [[56, 122], [90, 110], [124, 122]].map(([a, b]) => bootMark(a, b, 0.6, 84)).join("") + move("ex-slide", astroOn(188, 70, 96, "#1d2136"), 0.2, -70, 0) + sharpRock(260, 112, 0.42) + sharpRock(300, 120, 0.3),
    },
    dipper: {
      stage: () => night() + twinkle([[40, 162], [330, 160], [320, 268], [60, 262], [190, 270]]) + dipperOf(168, 216, 1.6) + ask(306, 210, 2.2),
      guess: { spoon: () => pic("spoon", 0, 0, 104), scissors: () => pic("scissors", 0, 0, 104), umbrella: () => pic("umbrella", 0, 0, 104) },
      reveal: () => night() + twinkle([[36, 24], [336, 18], [330, 130], [48, 128]]) + dipperOf(182, 76, 1.7, move("ex-show", `<path d="M-72 -18 Q-44 -38 -16 -26 L0 -15 H59 Q58 34 28 34 Q2 34 -2 4 L-22 -12 Q-44 -20 -68 -8 Q-76 -10 -72 -18Z" fill="#8fc3ea" opacity=".55" ${pen(2.4)}/>`, 0.5)),
    },
    parachute: {
      stage: () => skyBlue + puffy(74, 170, 0.56) + seaAt(264) + crewCapsule(172, 200, 1.65, 6) + arrow(238, 172, 238, 236, 7) + ask(288, 200, 2.2),
      guess: { chute: () => skyBlue + chuteOf(0, 2, 0.94), umbrella: () => pic("umbrella", 0, 0, 104), fan: () => pic("electric-fan", 0, 0, 104) },
      reveal: () => skyBlue + puffy(60, 44, 0.62) + puffy(318, 30, 0.56) + seaAt(126) + move("ex-slide", chuteOf(187, 56, 0.9) + crewCapsule(187, 104, 1.05), 0.2, 0, -60) + move("ex-show", arrow(262, 56, 262, 98, 5), 0.8),
    },
    waterball: {
      stage: () => cabin(138, 290) + pic("water-bottle", 104, 212, 92) + arrow(150, 212, 184, 212, 6) + ask(214, 212, 2.2),
      guess: {
        ball: () => cabin(-72) + `<circle r="31" fill="#8fc9ee" ${pen(2.8)}/><path d="M-19 -9 q5 -11 15 -13" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
        cube: () => cabin(-72) + `<path d="M-28 -16 L0 -30 L28 -16 V18 L0 34 L-28 18Z" fill="#8fc9ee" ${pen(2.8)}/><path d="M-28 -16 L0 -2 L28 -16 M0 -2 V34" fill="none" stroke="#5aa9dc" stroke-width="2.8"/>`,
        rope: () => cabin(-72) + `<path d="M-30 46 C-54 10 10 24 -8 -6 C-24 -34 30 -20 30 -50" fill="none" stroke="${LINE}" stroke-width="19" stroke-linecap="round"/><path d="M-30 46 C-54 10 10 24 -8 -6 C-24 -34 30 -20 30 -50" fill="none" stroke="#8fc9ee" stroke-width="13.5" stroke-linecap="round"/>`,
      },
      reveal: () => cabin(0, 62) + child("me", 150, 64, 1.14, { mood: "happy", l: [-28, 4], r: [30, 10], tilt: -10 }) + [[214, 62, 22, 0], [262, 100, 14, 0.6], [286, 44, 17, 1.1], [328, 88, 10, 0.3]].map(([a, b, r, t]) => move("ex-bob", `<circle cx="${a}" cy="${b}" r="${r}" fill="#8fc9ee" ${pen(2.6)}/><path d="M${a - r * 0.55} ${b - r * 0.25} q${r * 0.15} ${-r * 0.35} ${r * 0.5} ${-r * 0.42}" stroke="#fff" stroke-width="${round(r * 0.17)}" fill="none" stroke-linecap="round"/>`, t)).join(""),
    },
    hairwash: {
      stage: () => cabin(138, 70) + child("me", 186, 200, 1.3, { mood: "worry", l: [-24, -4], r: [24, -4] }) + pic("shampoo", 270, 194, 66) + ask(318, 226, 1.8),
      guess: {
        wipe: () => cabin(-72) + child("me", -10, -8, 1.16, { mood: "happy", l: [-22, -8], r: [22, -8] }) + foamOn(-10, -12, 1.16) + pic("towel", 31, 34, 46),
        shower: () => pic("shower-head", 0, 0, 104),
        tub: () => pic("bathtub", 0, 0, 104),
      },
      reveal: () => cabin(0) + pic("shampoo", 62, 78, 74) + arrow(100, 78, 122, 78, 5) + move("ex-pop", child("me", 170, 62, 1.16, { mood: "smile", l: [-24, 0], r: [24, 0] }) + foamOn(170, 58, 1.16), 0.3) + move("ex-show", arrow(218, 78, 240, 78, 5), 0.9) + move("ex-pop", child("me", 292, 62, 1.16, { mood: "happy", l: [-24, 14], r: [24, 14] }) + towelOn(292, 62, 1.16), 1.1),
    },
    workout: {
      stage: () => cabin(138, 290) + `<path d="M84 266 H196 l8 10 H78Z" fill="#6d7686" ${pen(2.8)}/><path d="M194 266 L204 206 H186" ${pen(5)} fill="none"/>` + child("me", 136, 204, 1.2, { mood: "smile", legs: "M-6 44 L-13 60 M6 44 L11 59", l: [-24, 26], r: [24, 14] }) + `<path d="M124 236 L100 268 M150 236 L168 268" stroke="${RED}" stroke-width="4"/>` + ask(228, 200, 1.9),
      guess: {
        strong: () => strongKid(0, -14, 1.24),
        hair: () => `<path d="M-40 20 C-58 -58 58 -58 40 20 C34 34 24 22 20 8 L-20 8 C-24 22 -34 34 -40 20Z" fill="${HAIR}" ${pen(2.6)}/>` + child("me", 0, -14, 1.2, { mood: "smile" }),
        shirt: () => child("me", 0, -26, 1.1, { mood: "smile" }) + `<path d="M-20 -6 L-46 10 L-38 26 L-32 22 V54 H32 V22 L38 26 L46 10 L20 -6 Q0 6 -20 -6Z" fill="#9fd48d" ${pen(2.8)}/>`,
      },
      reveal: () => cabin(0) + `<path d="M34 122 H140 l8 9 H28Z" fill="#6d7686" ${pen(2.8)}/><path d="M138 122 L148 66 H130" ${pen(5)} fill="none"/>` + child("me", 84, 62, 1.14, { mood: "smile", legs: "M-6 44 L-13 60 M6 44 L11 59", l: [-24, 26], r: [24, 14] }) + `<path d="M72 92 L50 124 M98 92 L116 124" stroke="${RED}" stroke-width="4"/>` + move("ex-show", arrow(170, 76, 200, 76, 6), 0.4) + move("ex-pop", strongKid(262, 60, 1.3), 0.7) + move("ex-pop", bang(326, 40, 1) + bang(212, 34, 0.7), 1),
    },
    comet: {
      stage: () => night() + twinkle([[150, 160], [330, 164], [120, 270], [320, 262]]) + sunBall(56, 214, 34) + cometOf(212, 212, 1.4) + arrow(176, 212, 118, 212, 5) + ask(292, 208, 2.2),
      guess: { tail: () => sky() + cometOf(-28, 4, 0.74, "tail"), wings: () => sky() + cometOf(0, 4, 0.96, "wings"), ears: () => sky() + cometOf(0, 16, 1.1, "ears") },
      reveal: () => night() + twinkle([[120, 22], [250, 18], [330, 130], [120, 130]]) + sunBall(54, 76, 38) + move("ex-slide", cometOf(190, 76, 1.32, "tail"), 0.2, 70, 0) + [54, 76, 98].map((y) => `<path d="M112 ${y} h30 m-7 -5 l8 5 l-8 5" stroke="${GOLD}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join(""),
    },
    rover: {
      stage: () => marsGround(246) + photoOf(140, 206, 104, 74, marsGround(12) + at(-22, 22, 0.46, `<path d="M-30 20 L-34 -4 L-12 -20 L16 -22 L34 -2 L26 22Z" fill="#a8452c" ${pen(4)}/>`) + at(24, 26, 0.32, `<path d="M-30 20 L-34 -4 L-12 -20 L16 -22 L34 -2 L26 22Z" fill="#a8452c" ${pen(4)}/>`), -5) + ask(248, 210, 2.2),
      guess: { rover: () => roverOf(0, 8, 1.02), taxi: () => pic("taxi", 0, 0, 104), kid: () => child("an", 0, -10, 1.24, { mood: "happy", r: [16, 18], l: [-16, 18] }) + pic("camera", 0, 22, 44) },
      reveal: () => marsGround(104) + roverOf(118, 92, 1.12) + move("ex-show", arrow(176, 52, 206, 52, 5), 0.5) + move("ex-pop", photoOf(268, 66, 94, 66, marsGround(10) + at(-18, 20, 0.44, `<path d="M-30 20 L-34 -4 L-12 -20 L16 -22 L34 -2 L26 22Z" fill="#a8452c" ${pen(4)}/>`) + at(24, 24, 0.3, `<path d="M-30 20 L-34 -4 L-12 -20 L16 -22 L34 -2 L26 22Z" fill="#a8452c" ${pen(4)}/>`), 5), 0.8),
    },
    twsat: {
      stage: () => night() + twinkle([[40, 160], [240, 164], [336, 200], [60, 210]]) + satOf(150, 186, 0.98, -12) + `<path d="M-400 272 Q187 226 800 272 V700 H-400Z" fill="#7fc0ee" ${pen(2.6)}/>` + taiwanOf(150, 266, 0.62) + ask(284, 192, 2.2),
      guess: {
        photo: () => sky() + satOf(0, -44, 0.66) + beamOf(2, -30, 14, 40, 18) + pic("camera", -22, 6, 46) + earthOf(18, 40, 19),
        water: () => sky() + satOf(0, -44, 0.66) + pic("watering-can", -14, 0, 54) + earthOf(20, 42, 18),
        play: () => skyBlue + pic("bird", -4, 18, 78) + satOf(4, -40, 0.7, -10),
      },
      reveal: () => night() + twinkle([[30, 20], [210, 16], [340, 20]]) + beamOf(108, 48, 108, 122, 38) + `<path d="M-400 128 Q108 84 616 128 V700 H-400Z" fill="#7fc0ee" ${pen(2.6)}/>` + taiwanOf(108, 122, 0.62) + satOf(108, 32, 0.98) + move("ex-show", arrow(172, 72, 204, 72, 5), 0.5) + move("ex-pop", photoOf(270, 68, 84, 84, `<rect x="-60" y="-60" width="120" height="120" fill="#7fc0ee"/>` + taiwanOf(0, 0, 1.16), 4), 0.8),
    },
    milkyway: {
      stage: () => night() + milky(187, 200, -16) + twinkle([[50, 160], [330, 262], [120, 164], [300, 250]]) + `<path d="M-400 274 q60 -24 120 -4 t120 -6 t120 6 t120 -8 t120 6 t120 -6 t120 4 V700 H-400Z" fill="#2c3557"/>` + child("an", 84, 230, 0.8, { back: true }) + ask(296, 176, 1.8),
      guess: {
        stars: () => sky([]) + [[-30, -40, 0.4], [6, -46, 0.3], [34, -34, 0.38], [-10, -20, 0.46], [24, -8, 0.4], [-36, -4, 0.3], [-6, 10, 0.36], [36, 22, 0.32], [-30, 30, 0.42], [8, 38, 0.44], [36, 50, 0.28], [-12, 56, 0.28]].map(([a, b, k]) => starOf(a, b, k)).join(""),
        milk: () => pic("milk", 0, -14, 82) + `<path d="M-38 42 q-6 -12 10 -12 q8 -8 22 -3 q16 -6 24 3 q18 0 16 11 q4 11 -14 11 q-20 7 -38 2 q-20 1 -20 -12Z" fill="#fff" ${pen(2.6)}/>`,
        river: () => pic("river", 0, 0, 104),
      },
      reveal: () => night() + milky(110, 46, -14) + ground(132, "#4d6a55") + pic("telescope", 84, 96, 96) + move("ex-show", arrow(140, 66, 176, 66, 5), 0.4) + move("ex-pop", `<circle cx="256" cy="74" r="62" fill="#33406b" ${pen(4)}/>` + [[-32, -26, 0.42], [4, -40, 0.36], [34, -22, 0.46], [-6, -8, 0.44], [-42, 8, 0.34], [24, 12, 0.4], [-16, 30, 0.42], [28, 38, 0.32], [48, 8, 0.28]].map(([a, b, q]) => starOf(256 + a, 74 + b, q)).join(""), 0.6),
    },
    satstorm: {
      stage: () => `<rect x="-400" y="-100" width="1200" height="700" fill="#8fc9ee"/>` + taiwanOf(84, 214, 1.7) + typhoonOf(270, 212, 1.1) + arrow(208, 212, 150, 212, 6) + ask(180, 174, 1.6),
      guess: { sat: () => sky() + satOf(2, -34, 0.92, -8) + beamOf(2, -14, 0, 44, 34) + typhoonOf(0, 38, 0.72), bird: () => pic("bird", 0, 0, 104), thunder: () => pic("thunder", -12, 0, 84) + pic("ear", 36, 34, 40) },
      reveal: () => night() + twinkle([[30, 20], [200, 18], [340, 22]]) + beamOf(110, 44, 110, 118, 56) + `<path d="M-400 112 Q110 76 620 112 V700 H-400Z" fill="#8fc9ee" ${pen(2.6)}/>` + typhoonOf(110, 114, 0.8) + satOf(110, 30, 0.98) + move("ex-show", arrow(176, 70, 206, 70, 5), 0.5) + move("ex-pop", photoOf(272, 68, 96, 82, `<rect x="-60" y="-60" width="120" height="120" fill="#8fc9ee"/>` + taiwanOf(-28, 4, 0.92) + typhoonOf(20, 0, 0.6), 4), 0.8),
    },
    sunhide: {
      stage: () => `<rect x="-400" y="-100" width="1200" height="700" fill="#6c7fb0"/>` + sunBall(150, 206, 44) + `<circle cx="172" cy="194" r="43" fill="#2c3557"/>` + arrow(262, 206, 226, 200, 5) + ask(298, 206, 2.2) + ground(266, "#6fa58d"),
      guess: { moon: () => sky() + moonOf("full", 0, 0, 36), mars: () => sky() + marsOf(0, 0, 36), ship: () => sky() + pic("spaceship", 0, 0, 104) },
      reveal: () => night() + sunBall(52, 60, 32) + move("ex-slide", moonOf("full", 128, 60, 15), 0.2, 0, -46) + `<path d="M142 46 L206 56 V66 L142 74Z" fill="#1d2545" opacity=".8"/>` + earthOf(226, 60, 21) + move("ex-pop", `<rect x="262" y="16" width="82" height="118" rx="14" fill="#fffdf8" ${pen(2.4)}/>` + `<circle cx="303" cy="42" r="16" fill="${YELLOW}" stroke="${GOLD}" stroke-width="2.6"/><circle cx="309" cy="38" r="15" fill="#2c3557"/>` + arrow(303, 92, 303, 66, 4) + pic("eyes", 303, 108, 46) + no(303, 76, 37), 1),
    },
    moonhide: {
      stage: () => night() + twinkle([[40, 160], [330, 164], [60, 266], [320, 268]]) + `<circle cx="160" cy="214" r="50" fill="#ffe27a"/><circle cx="142" cy="204" r="7" fill="#f3cd58"/><circle cx="146" cy="238" r="9" fill="#f3cd58"/><path d="M164.7 164.2 A50 50 0 0 1 180.3 259.8 A110 110 0 0 1 164.7 164.2Z" fill="#7a4a3a"/><circle cx="160" cy="214" r="50" fill="none" stroke="#e8b93a" stroke-width="3"/>` + arrow(266, 214, 224, 214, 5) + ask(300, 212, 2.2),
      guess: { earth: () => sky() + earthOf(0, 0, 37), mars: () => sky() + marsOf(0, 0, 36), ship: () => sky() + pic("spaceship", 0, 0, 104) },
      reveal: () => night() + twinkle([[110, 20], [330, 18], [120, 134]]) + sunBall(56, 76, 38) + `<path d="M178 38 L352 50 V102 L178 114Z" fill="#1d2545"/>` + earthOf(178, 76, 38) + move("ex-slide", `<circle cx="296" cy="76" r="17" fill="#a8683f" stroke="#7d4a2c" stroke-width="2.6"/><circle cx="290" cy="70" r="3" fill="#7d4a2c"/><circle cx="302" cy="82" r="4" fill="#7d4a2c"/>`, 0.4, 0, -52) + [60, 76, 92].map((y) => `<path d="M104 ${y} h24 m-7 -5 l8 5 l-8 5" stroke="${GOLD}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join(""),
    },
    silence: {
      stage: () => moonNight([[60, 160], [186, 160], [330, 164]]) + moonGround(262) + astroOn(86, 214, 110, "#1d2136") + voice(140, 200, 1.2, 1) + ask(204, 208, 2) + astroOn(290, 214, 110, "#1d2136"),
      guess: { no: () => pic("ear", 14, 0, 88) + voice(-34, 0, 0.9, -1) + no(-36, 0, 25), yes: () => pic("ear", 14, 0, 88) + voice(-34, 0, 1.2, -1) + bang(56, -36, 0.8) },
      reveal: () => `<rect x="-400" y="-100" width="587" height="700" fill="${skyDay}"/><rect x="-400" y="122" width="587" height="400" fill="#d6ecc6"/><rect x="187" y="-100" width="700" height="700" fill="#1d2136"/><rect x="187" y="110" width="700" height="500" fill="#c9cdd6"/>` + twinkle([[204, 18], [270, 14], [344, 24]]) + child("me", 48, 72, 0.98, { mood: "shout", l: [-14, 14], r: [14, 14] }) + move("ex-show", voice(74, 74, 1.1, 1), 0.2) + child("mei", 144, 72, 0.98, { mood: "happy", l: [-16, 10] }) + astroOn(224, 76, 78, "#1d2136") + astroOn(322, 76, 78, "#1d2136") + voice(258, 70, 0.8, 1) + move("ex-pop", no(272, 70, 20), 0.8),
    },
    hottest: {
      guess: { venus: () => sky() + venusOf(0, 0, 37), mercury: () => sky() + mercuryOf(0, 0, 37), neptune: () => sky() + neptuneOf(0, 0, 37) },
      reveal: () => night() + twinkle([[130, 20], [340, 20], [150, 132]]) + `<circle cx="-14" cy="75" r="62" fill="${YELLOW}" stroke="${GOLD}" stroke-width="3"/>` + mercuryOf(82, 76, 15) + thermo(118, 76, 0.56, 0.45) + move("ex-pop", at(212, 78, 1, `<path d="M-58 50 C-68 -76 68 -76 58 50Z" fill="#f7b7c8" ${pen(2.8)}/><path d="M-47 -8 Q0 -78 47 -8 M-53 20 Q0 -98 53 20" stroke="#fff" stroke-width="3" stroke-dasharray="6 6" fill="none"/><path d="M-60 46 q15 -9 30 0 t30 0 t30 0 t30 0 V60 q-15 9 -30 0 t-30 0 t-30 0 t-30 0Z" fill="#fff" ${pen(2.4)}/>`), 0.4) + venusOf(212, 82, 33) + move("ex-show", thermo(314, 72, 0.98, 0.95), 0.9),
    },
    bluestar: {
      stage: () => night() + twinkle([[40, 160], [186, 270], [336, 266]]) + starOf(92, 212, 1.5, "#8fc3ea") + starOf(282, 212, 1.5, "#e2714a") + ask(187, 212, 2.4),
      guess: { blue: () => sky([[-66, -50], [66, -50], [-62, 44], [64, 40]]) + starOf(0, 0, 1.7, "#8fc3ea"), red: () => sky([[-66, -50], [66, -50], [-62, 44], [64, 40]]) + starOf(0, 0, 1.7, "#e2714a") },
      reveal: () => night() + twinkle([[24, 20], [180, 16], [340, 20], [186, 134]]) + starOf(76, 76, 1.5, "#e2714a") + move("ex-show", thermo(146, 72, 0.9, 0.3), 0.2) + starOf(242, 76, 1.8, "#8fc3ea") + move("ex-show", thermo(318, 72, 0.9, 0.98), 0.7),
    },
    redspot: {
      stage: () => night() + twinkle([[40, 160], [330, 260], [320, 170]]) + jupiterOf(150, 214, 66, true) + arrow(268, 238, 196, 242, 6) + ask(302, 226, 2.2),
      guess: { storm: () => `<rect x="-300" y="-300" width="600" height="600" fill="#f3d9b4"/>` + `<g transform="scale(-1 1)">${swirlOf(-2, 0, 0.94, "#e2714a", "#a8452c")}</g>`, apple: () => pic("apple", 0, 0, 104), sea: () => `<rect x="-300" y="-300" width="600" height="600" fill="#fbe3d6"/><rect x="-300" y="-6" width="600" height="400" fill="#d9583f"/>` + wavesOf(0, 6, 112).replace(/#5aa9dc/g, "#a8352a") },
      reveal: () => night() + twinkle([[24, 20], [172, 16], [24, 132], [336, 24]]) + jupiterOf(92, 76, 56, true) + move("ex-show", arrow(128, 104, 176, 88, 5), 0.4) + move("ex-pop", lensOf(246, 62, 1.46, `<circle r="34" fill="#f3d9b4"/>` + at(0, 0, 1, `<g transform="scale(-1 1)">${swirlOf(-1, 0, 0.62, "#e2714a", "#a8452c")}</g>`)), 0.6),
    },
    sunrises: {
      stage: () => cabin(138, 0).replace(/<g transform="translate\(0,210\).*$/, "") + `<circle cx="150" cy="212" r="58" fill="${NIGHT}"/><svg x="92" y="154" width="116" height="116" viewBox="-58 -58 116 116">${sunUp(0, 12, 15)}<path d="M-57 18 Q0 4 57 18 A58 58 0 0 1 -57 18Z" fill="#7fc0ee"/></svg><circle cx="150" cy="212" r="58" fill="none" stroke="#9fb0c4" stroke-width="10"/><circle cx="150" cy="212" r="63" fill="none" ${pen(2.6)}/>` + child("me", 262, 204, 1.2, { mood: "smile", l: [-28, 14], tilt: 8 }) + ask(318, 176, 1.8),
      guess: { many: () => at(0, 0, 1, suns(16, 4, 25, 25)), one: () => pic("sun", 0, 0, 74), two: () => pic("sun", 0, -31, 62) + pic("sun", 0, 31, 62) },
      reveal: () => night() + orbit(126, 78, 84, 58) + earthOf(122, 78, 36) + `<path d="M122 42 A36 36 0 0 1 122 114Z" fill="${NIGHT}" opacity=".6"/>` + sunBall(18, 78, 13) + move("ex-slide", stationOf(192, 44, 0.56, 28), 0.2, -76, -24) + move("ex-show", arrow(60, 124, 46, 106, 4.5), 0.4) + move("ex-pop", `<rect x="244" y="14" width="102" height="122" rx="14" fill="#fffdf8" ${pen(2.4)}/>` + at(295, 75, 1, suns(16, 4, 24, 23)), 0.8),
    },
    moonsky: {
      stage: () => moonGround(236).replace(/^/, wash("#fff6e6")) + question(196, 148, 130, 66) + `<circle cx="66" cy="176" r="20" fill="${YELLOW}" stroke="${GOLD}" stroke-width="3"/>` + pic("astronaut", 130, 212, 104),
      guess: { black: () => wash("#1d2136") + moonGround(28) + sunBall(24, -36, 13), blue: () => wash("#8fd0f5") + moonGround(28) + sunBall(24, -36, 13), pink: () => wash("#f7b7c8") + moonGround(28) + sunBall(24, -36, 13) },
      reveal: () => `<rect x="-400" y="-100" width="587" height="700" fill="#8fd0f5"/><rect x="-400" y="110" width="587" height="400" fill="#9fd48d"/><svg x="187" y="-100" width="700" height="700" viewBox="187 -100 700 700">${wash("#1d2136")}${moonGround(110)}</svg>` + sunBall(48, 34, 15) + puffy(128, 34, 0.5) + child("me", 66, 78, 0.86, { mood: "happy" }) + pic("tree", 142, 90, 60) + sunBall(222, 34, 15) + move("ex-show", astroOn(286, 80, 88, "#1d2136"), 0.3) + earthOf(330, 28, 11),
    },
  });

  // 社會，再加 40 題 (TY, 2026-12-25: 「先加探險家」).
  // Hair down to the shoulders and over the eyes, before the haircut.
  const longHair = (x, y, s) => child("me", x, y, s, { mood: "worry" }) + at(x, y, s, `<path d="M-18 -4 C-22 -30 22 -30 18 -4 C22 10 24 24 19 34 C13 30 12 16 13 6 C11 0 9 -3 6 -3 C3 -3 2 2 0 4 C-2 2 -3 -3 -6 -3 C-9 -3 -11 0 -13 6 C-12 16 -13 30 -19 34 C-24 24 -22 10 -18 -4Z" fill="${HAIR}" ${pen(2.2)}/>`);
  const barberOf = (x, y, s) => at(x, y, s, pic("auntie", 0, -12, 92) + pic("scissors", 30, 32, 52) + pic("comb", -30, 34, 46));
  // A box of tissues with nothing in it.
  const noTissue = (x, y, s) => at(x, y, s, `<path d="M-24 -10 H24 V16 H-24Z M-24 -10 L-16 -20 H32 L24 -10 M24 16 L32 6 V-20" fill="#bfe0f6" ${pen(2.4)}/><ellipse cx="4" cy="-15" rx="12" ry="3" fill="#5f6b7c"/><path d="M-5 -15 C-10 -30 -2 -34 2 -40 C6 -32 16 -34 13 -15 Q4 -11 -5 -15Z" fill="#fff" ${pen(2)}/><path d="M-14 4 h26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`);
  // Sleeves down to the wrists.
  const longSleeves = (x, y, s, l, r) => at(x, y, s, [[-10, l], [10, r]].map(([a, [b, c]]) => `<path d="M${a} 22 L${round(a + (b - a) * 0.78)} ${round(22 + (c - 22) * 0.78)}" stroke="#f6c453" stroke-width="6.400" stroke-linecap="round"/>`).join(""));
  MOOD.scared = DOTS + ink("M-11 -4 l5 -4 M11 -4 l-5 -4") + '<ellipse cx="0" cy="8" rx="4.6" ry="4.4" fill="#c9593a" stroke="#4a3a32" stroke-width="1.2"/>';
  const spray = (x, y, d, s) => at(x, y, s, [[8, -9], [10, 1], [8, 11], [20, -13], [22, -2], [20, 10], [32, -8], [33, 5]].map(([a, b]) => `<circle cx="${d * a}" cy="${b}" r="3" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="1.3"/>`).join(""));
  const coughs = (x, y, s) => child("me", x, y, s, { mood: "hurt", l: [-9, 34], r: [13, 34] }) + longSleeves(x, y, s, [-9, 34], [13, 34]) + at(x, y, s, `<ellipse cy="9" rx="4.6" ry="4" fill="#c9593a" stroke="#4a3a32" stroke-width="1.2"/>`);
  // One hand flat over the mouth, fingers side by side.
  const handUp = (x, y, s) => child("me", x, y, s, { mood: "rest", l: [-13, 38], r: [21, 30] }) + longSleeves(x, y, s, [-13, 38], [21, 30]) + at(x, y, s, `<path d="M21 31 L17 19" stroke="${LINE}" stroke-width="9.600" stroke-linecap="round"/><path d="M20 30 L17 19" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/><g transform="translate(0 1.5)"><path d="M16 16 C14 19 8 18 3 16.500 L-8 14.500 C-12 13.500 -11 10 -8 10 C-12 8.500 -11 5.500 -7.500 5.500 C-9 2.500 -6 1 -3 2 L10 4 C17 6 19 11 16 16Z" fill="${SKIN}" ${pen(2)}/><path d="M-8 10 L0 10.800 M-7.500 5.500 L1 6.800" ${pen(1.5)} fill="none"/></g>`);
  // One red strip of a couplet; empty: where it will hang.
  const strip = (x, y, w, h, words) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="2" fill="#e0473d" ${pen(2.4)}/>${Array.from(words).map((c, i) => label(c, x, round(y - h / 2 + h * (0.17 + i * 0.235) + w * 0.24), round(w * 0.7), "#ffe27a")).join("")}`;
  const gate = (x, y, s, how) => at(x, y, s, `<rect x="-68" y="-66" width="136" height="132" fill="#f3e2c8" ${pen(2.6)}/><rect x="-32" y="-46" width="64" height="112" rx="3" fill="#b8683f" ${pen(2.8)}/><path d="M0 -46 V66" ${pen(2.4)}/><circle cx="-7" cy="12" r="3.4" fill="${GOLD}" ${pen(1.6)}/><circle cx="7" cy="12" r="3.4" fill="${GOLD}" ${pen(1.6)}/>${how === "couplets" ? move("ex-pop", strip(-50, 8, 20, 100, "歡歡喜喜") + strip(50, 8, 20, 100, "平平安安") + `<rect x="-34" y="-62" width="68" height="13" fill="#e0473d" ${pen(2)}/><circle cx="-14" cy="-55" r="2.6" fill="#ffe27a"/><circle cy="-55" r="3.4" fill="#ffe27a"/><circle cx="14" cy="-55" r="2.6" fill="#ffe27a"/>`, 0.4) : [-50, 50].map((a) => `<rect x="${a - 11}" y="-42" width="22" height="100" rx="5" fill="#fff6e6" stroke="${GOLD}" stroke-width="3" stroke-dasharray="7 6"/>`).join("")}`);
  // The socket alone, with no plug by it.
  const wallSocket = (x, y, s) => at(x, y, s, `<rect x="-26" y="-34" width="52" height="68" rx="9" fill="#fff" ${pen(3)}/>${[-16, 16].map((b) => `<rect x="-17" y="${b - 13}" width="34" height="26" rx="7" fill="#eef1f5" ${pen(2)}/><path d="M-7 ${b - 5} v9 M7 ${b - 5} v9" stroke="#3d3d46" stroke-width="4.4" stroke-linecap="round"/>`).join("")}`);
  const zap = (x, y, s) => at(x, y, s, `<path d="M4 -16 L-9 3 H0 L-4 17 L10 -4 H1Z" fill="${YELLOW}" stroke="#e8894a" stroke-width="2.4" stroke-linejoin="round"/>`);
  const asphalt = (y, h) => `<rect x="-400" y="${y}" width="1200" height="${h}" fill="#8f99a8"/>`;
  const zebraUp = (x, y, w, h, n) => asphalt(y, h) + Array.from({ length: n }, (_, i) => `<rect x="${round(x - w / 2)}" y="${round(y + (h / n) * (i + 0.22))}" width="${w}" height="${round((h / n) * 0.56)}" rx="2" fill="#fff"/>`).join("");
  const carBack = (x, y, s, fill) => at(x, y, s, `<rect x="-25" y="14" width="10" height="12" rx="3" fill="#4a4a55" ${pen(1.8)}/><rect x="15" y="14" width="10" height="12" rx="3" fill="#4a4a55" ${pen(1.8)}/><path d="M-19 -4 L-14 -22 H14 L19 -4Z" fill="#cfe8f7" ${pen(2.4)}/><rect x="-28" y="-5" width="56" height="23" rx="7" fill="${fill}" ${pen(2.6)}/><circle cx="-19" cy="4" r="4" fill="#fff3b8" ${pen(1.6)}/><circle cx="19" cy="4" r="4" fill="#fff3b8" ${pen(1.6)}/><path d="M-8 10 H8" ${pen(2.4)}/>`);
  // A tap with a basin's worth of water, or shut.
  const tapOf = (x, y, s, on) => at(x, y, s, `<path d="M-40 -18 H8 a14 14 0 0 1 14 14 V4 H8 V-2 H-40Z" fill="#c9d3dd" ${pen(2.6)}/><rect x="-46" y="-26" width="9" height="32" rx="3" fill="#aeb9c6" ${pen(2.2)}/><path d="M-10 -18 V-29" ${pen(6)}/><path d="M-22 -31 H2" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M-22 -31 H2" stroke="#8fc3ea" stroke-width="4.600" stroke-linecap="round"/>${on ? `<path d="M9 5 H21 V44 H9Z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="2"/><path d="M13 9 V40" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M-6 47 q21 -12 42 0" stroke="#5aa9dc" stroke-width="4" fill="none" stroke-linecap="round"/>${drops([[0, 40], [30, 40]])}` : ""}`);
  // Two hands rubbed together.
  const handsOf = (x, y, s, how) => at(x, y, s, `${twice("M-46 14 L-12 4", "#f6c453", 20, 14)}${twice("M46 14 L12 4", "#f6c453", 20, 14)}<path d="M-24 -4 C-18 -15 0 -16 14 -10 C22 -6 22 8 12 12 C-2 17 -22 14 -26 6Z" fill="${SKIN}" ${pen(2.4)}/><path d="M26 2 C22 -10 8 -13 -4 -9 C-14 -5 -15 4 -8 9 C2 15 22 14 26 8Z" fill="#fbd3b2" ${pen(2.4)}/><path d="M-6 -3 q8 -3 16 -1 M-9 2 q9 -2 18 0 M-7 7 q8 -2 15 0" ${pen(1.8)} fill="none"/>${how === "foam" ? [[-22, -8, 9], [-10, -17, 10], [5, -19, 11], [19, -12, 9], [-2, 4, 8], [14, 6, 7], [-16, 9, 7]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="#a9c6dc" stroke-width="2"/>`).join("") : how === "wet" ? drops([[-16, 26], [0, 30], [16, 26]]) : how === "rinse" ? [[-28, 20, 9], [-14, 32, 10], [4, 34, 9], [20, 30, 10], [32, 18, 7], [-2, 22, 7]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="#a9c6dc" stroke-width="2"/>`).join("") + drops([[-2, 24], [32, 14]]) : ""}`);
  // A tub full of foam, drawn in front of who sits in it.
  const foamTub = (x, y, s) => at(x, y, s, `${[[-34, -4, 9], [-20, -8, 11], [-4, -5, 9], [10, -9, 11], [26, -6, 10], [37, -2, 7]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="#a9c6dc" stroke-width="2"/>`).join("")}<path d="M-42 4 C-42 30 -32 38 -18 38 H18 C32 38 42 30 42 4Z" fill="#bfe3f4" ${pen(2.6)}/><rect x="-47" y="-1" width="94" height="9" rx="4.5" fill="#fff" ${pen(2.6)}/>`);
  const bubblesAt = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e9f6fd" stroke="#8fc3ea" stroke-width="2"/><path d="M${x - r * 0.5} ${y - r * 0.1} q${r * 0.1} ${-r * 0.4} ${r * 0.5} ${-r * 0.45}" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`).join("");
  const soapBar = (x, y, s) => at(x, y, s, `<rect x="-20" y="-10" width="40" height="21" rx="9" fill="#f7a1bd" ${pen(2.4)}/><path d="M-10 -3 h12" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`);
  const washes = {
    wet: (x, y, s) => at(x, y, s, tapOf(-8, -20, 0.9, true) + handsOf(4, 30, 0.86, "wet")),
    soap: (x, y, s) => at(x, y, s, soapBar(0, -36, 1.15) + handsOf(0, 16, 1, "foam")),
    rinse: (x, y, s) => at(x, y, s, tapOf(-8, -26, 0.9, true) + handsOf(4, 20, 0.86, "rinse")),
    dry: (x, y, s) => at(x, y, s, twice("M-50 22 L-24 6", "#f6c453", 20, 14) + twice("M50 22 L24 6", "#f6c453", 20, 14) + `<circle cx="-22" cy="4" r="12" fill="${SKIN}" ${pen(2.4)}/><circle cx="22" cy="4" r="12" fill="${SKIN}" ${pen(2.4)}/><path d="M-24 -26 Q0 -36 24 -26 L27 34 Q0 44 -27 34Z" fill="#8fc3ea" ${pen(2.6)}/><path d="M-26 22 Q0 31 26 22" stroke="#fff" stroke-width="5" fill="none"/><path d="M-10 -20 q3 18 -1 34 M8 -20 q-3 18 1 34" stroke="#5b9fe0" stroke-width="2.2" fill="none"/><path d="M-28 0 q7 -5 13 0 M-28 6 q7 -3 13 1 M28 0 q-7 -5 -13 0 M28 6 q-7 -3 -13 1" ${pen(2)} fill="none"/>`),
  };
  // Honey in a jar, without the bee that made it.
  const honeyJar = (x, y, s) => at(x, y, s, `<path d="M-30 -20 H30 C38 -12 38 30 30 38 H-30 C-38 30 -38 -12 -30 -20Z" fill="#f6b73c" ${pen(3)}/><path d="M-26 -10 v34" stroke="#fde08a" stroke-width="5" stroke-linecap="round"/><rect x="-34" y="-36" width="68" height="17" rx="6" fill="#f48f9b" ${pen(2.8)}/><rect x="-15" y="-4" width="34" height="26" rx="5" fill="#fff6e6" ${pen(2)}/><path d="M2 1 q9 10 0 16 q-9 -6 0 -16z" fill="#f0a02b"/>`);
  const coatOf = (x, y, s, fill, line) => at(x, y, s, `<path d="M-20 0 C-22 -40 22 -40 20 0Z" fill="${fill}" stroke="${line || LINE}" stroke-width="2.800"/><circle cy="-6" r="13" fill="${SKIN}" ${pen(2)}/><circle cx="-4.500" cy="-6" r="1.8" fill="#4a3a32"/><circle cx="4.500" cy="-6" r="1.8" fill="#4a3a32"/><path d="M-3 0 q3 3 6 0" stroke="#4a3a32" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-9 48 V60 M9 48 V60" stroke="${LINE}" stroke-width="12" stroke-linecap="round"/><path d="M-9 48 V60 M9 48 V60" stroke="#6bb3e0" stroke-width="7.5" stroke-linecap="round"/><path d="M-14 8 L-32 30 L-23 36 L-19 32 L-24 50 H24 L19 32 L23 36 L32 30 L14 8Z" fill="${fill}" stroke="${line || LINE}" stroke-width="2.800" stroke-linejoin="round"/><path d="M0 9 V50 M-5 20 h.1 M-5 34 h.1" stroke="${line || LINE}" stroke-width="2.6" stroke-linecap="round"/>`);
  const COATS = { yellow: ["#ffd93b"], black: ["#33343d", "#191a20"], gray: ["#626a77", "#3d434d"] };
  const rainy = (list) => wash("#8e9aab") + list.map(([x, y]) => `<path d="M${x} ${y} l-5 16" stroke="#c9d8e8" stroke-width="2.6" stroke-linecap="round"/>`).join("");
  const RAIN = [[-44, -58], [-18, -62], [12, -56], [40, -60], [-50, -14], [48, -10], [-46, 34], [46, 36], [-8, -40], [28, -34]];
  const lane = (y) => asphalt(y, 400) + `<path d="M-400 ${y + 34} H800" stroke="#fff" stroke-width="5" stroke-dasharray="26 18"/><path d="M-400 ${y} H800" stroke="#e8edf2" stroke-width="7"/>`;
  // Inside a bus: windows, a rail to hold, a seat.
  const inBus = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#eaf3f8"/>${Array.from({ length: Math.ceil(w / 90) }, (_, i) => `<rect x="${x + 10 + i * 90}" y="${y + 12}" width="72" height="${h * 0.36}" rx="8" fill="#bfe3f8" stroke="#9db4c4" stroke-width="2.4"/>`).join("")}<rect x="${x}" y="${y + h * 0.86}" width="${w}" height="${h}" fill="#cbd5de"/>`;
  const seatOf = (x, y, s) => at(x, y, s, `<path d="M-22 -36 a7 7 0 0 1 14 0 V8 H24 a7 7 0 0 1 0 14 H-15 a7 7 0 0 1 -7 -7Z" fill="#5fb0a0" ${pen(2.8)}/><path d="M-10 22 V40 M18 22 V40" ${pen(4)}/>`);
  const grannyUp = (x, y, s, wobble) => at(x, y, s, `${twice("M-7 44 V60 M8 44 V60", "#7d6b95", 11, 6.5)}<path d="M-20 47 C-20 14 -12 12 0 12 C12 12 20 14 20 47Z" fill="#b79be0" ${pen(2.4)}/>${wobble ? twice("M-13 24 L-31 12 M13 24 L31 14", SKIN, 9, 5) : twice("M-13 24 L-23 38 M13 24 L22 38", SKIN, 9, 5)}<circle cx="0" cy="-23" r="8.500" fill="#d7d7de" ${pen(2)}/><circle r="17" fill="${SKIN}" ${pen()}/><path d="M-17 0 C-20 -24 20 -24 17 0 C12 -8 8 -11 0 -11 C-8 -11 -12 -8 -17 0Z" fill="#d7d7de" ${pen(2)}/><circle cx="-6.500" cy="1" r="5.200" fill="none" ${pen(1.6)}/><circle cx="6.500" cy="1" r="5.200" fill="none" ${pen(1.6)}/><circle cx="-6.500" cy="1" r="1.600" fill="#4a3a32"/><circle cx="6.500" cy="1" r="1.600" fill="#4a3a32"/>${wobble ? '<ellipse cx="0" cy="10" rx="2.6" ry="3" fill="#c9593a"/>' : '<path d="M-4 9 q4 4 8 0" stroke="#4a3a32" stroke-width="1.8" fill="none" stroke-linecap="round"/>'}`, wobble ? 15 : 0);
  const grannyHalf = (x, y, s) => grannyUp(x, y, s, false).replace(/<path d="M-7 44 V60 M8 44 V60"[^>]*>/g, "");
  // Moving stairs that go up to the right, with a rail.
  const movingStairs = (x, y, s, who) => at(x, y, s, `<path d="M-58 48 V36 H-34 V22 H-12 V8 H10 V-6 H32 V-20 H58 V48Z" fill="#aeb9c6" ${pen(2.6)}/><path d="M-58 36 H-34 M-34 22 H-12 M-12 8 H10 M10 -6 H32 M32 -20 H58" stroke="${GOLD}" stroke-width="4"/>${who || ""}`);
  const rail = (x, y, s) => at(x, y, s, `<path d="M-58 16 H-46 L40 -40 H58" stroke="${LINE}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-58 16 H-46 L40 -40 H58" stroke="#4a4f5c" stroke-width="5.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  // The child in a wheelchair, seen from the side, going right.
  const wheeler = (x, y, s, turn) => at(x, y, s, `<path d="M-24 -8 V18 H16 L24 38 H34" stroke="${LINE}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-24 -8 V18 H16 L24 38 H34" stroke="#8fa3bb" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${twice("M-4 12 H14 L22 30", "#7d9cc4", 12, 7.5)}<path d="M-17 14 C-19 -14 -12 -18 -4 -18 C6 -18 8 -10 6 14Z" fill="#8fc3ea" ${pen(2.4)}/>${twice("M0 -6 L12 6", SKIN, 9, 5)}${at(-4, -34, 1, headOf("an", "smile"))}<circle cx="-8" cy="24" r="21" fill="none" stroke="${LINE}" stroke-width="7"/><circle cx="-8" cy="24" r="21" fill="none" stroke="#5f6b7c" stroke-width="2.600"/><path d="M-8 3 V45 M-29 24 H13 M-23 9 L7 39 M-23 39 L7 9" stroke="#8fa3bb" stroke-width="1.800"/><circle cx="-8" cy="24" r="4" fill="#fff" ${pen(2)}/><circle cx="28" cy="40" r="6" fill="#5f6b7c" ${pen(2.2)}/>`, turn);
  const rampOf = (x, y, s) => at(x, y, s, `<path d="M-66 40 L48 4 H70 V40Z" fill="#e3c79f" ${pen(3)}/><path d="M-60 22 V6 L46 -28 H66 V4 M46 -28 V4 M-8 23 V-11" ${pen(4.4)} fill="none"/>`);
  const steps3 = (x, y, s) => at(x, y, s, `<path d="M-50 40 V26 H-26 V12 H-2 V-2 H22 V-16 H60 V40Z" fill="#cfd6de" ${pen(3)}/>`);
  const cookiePack = (x, y, s, open) => at(x, y, s, `${open ? '<circle cx="-5" cy="-27" r="10" fill="#d79a55" stroke="#7b5a45" stroke-width="2.2"/><circle cx="-8" cy="-30" r="1.8" fill="#6b4a38"/><circle cx="-2" cy="-25" r="1.8" fill="#6b4a38"/>' : ""}<path d="M-20 -22 l5 4 5 -4 5 4 5 -4 5 4 5 -4 5 4 5 -4 V26 l-5 -4 -5 4 -5 -4 -5 4 -5 -4 -5 4 -5 -4 -5 4Z" fill="#ee8d7c" ${pen(2.4)}/><circle cy="2" r="12" fill="#e8b36b" ${pen(2)}/><circle cx="-4" cy="-1" r="2" fill="#6b4a38"/><circle cx="4" cy="1" r="2" fill="#6b4a38"/><circle cx="-1" cy="7" r="2" fill="#6b4a38"/>`);
  const shelfOf = (x, y, s) => at(x, y, s, `<rect x="-50" y="-58" width="100" height="116" rx="4" fill="#e8c08e" ${pen(3)}/>${[-52, -15, 22].map((b) => `<rect x="-44" y="${b}" width="88" height="31" fill="#fff6e6" ${pen(2)}/>`).join("")}${[-28, 0, 28].map((a) => cookiePack(a, -36, 0.5)).join("")}${[-28, 0, 28].map((a) => `<rect x="${a - 9}" y="-9" width="18" height="25" rx="4" fill="#9fd48d" ${pen(2)}/>`).join("")}${[-28, 0, 28].map((a) => `<circle cx="${a}" cy="42" r="10" fill="${RED}" ${pen(2)}/>`).join("")}`);
  const doorOf = (x, y, s, inner) => at(x, y, s, `<rect x="-34" y="-56" width="68" height="114" rx="4" fill="#d99a5e" ${pen(3)}/><rect x="-24" y="-46" width="48" height="40" rx="4" fill="#e8b27a" ${pen(2)}/><rect x="-24" y="4" width="48" height="44" rx="4" fill="#e8b27a" ${pen(2)}/><circle cx="26" cy="0" r="4.600" fill="${GOLD}" ${pen(2)}/>${inner || ""}`);
  const roomDoor = (x, y, s, inner) => at(x, y, s, `<rect x="-34" y="-56" width="68" height="114" rx="4" fill="#fbdfe4" ${pen(3)}/><rect x="6" y="14" width="26" height="30" rx="3" fill="#f7b7c8" ${pen(2)}/><rect x="6" y="6" width="26" height="14" rx="4" fill="#fff" ${pen(2)}/>${inner || ""}<path d="M-34 -56 L-54 -46 V68 L-34 58Z" fill="#d99a5e" ${pen(3)}/><circle cx="-47" cy="10" r="3.600" fill="${GOLD}" ${pen(1.8)}/>`);
  const knocks = (x, y, s) => at(x, y, s, `<path d="M-12 -12 l-7 -8 M0 -16 v-10 M12 -12 l7 -8" stroke="${GOLD}" stroke-width="4.4" stroke-linecap="round"/>`);
  // Pills as bright as sweets.
  const pillOf = (x, y, c, t) => at(x, y, 1, `<rect x="-9" y="-5" width="18" height="10" rx="5" fill="#fff" ${pen(1.8)}/><path d="M0 -5 H4 a5 5 0 0 1 0 10 H0Z" fill="${c}" ${pen(1.8)}/>`, t);
  const pills = (x, y, s) => at(x, y, s, pillOf(-17, 5, RED, 20) + pillOf(0, -5, "#9fd48d", -24) + pillOf(17, 5, "#8fc3ea", 10) + pillOf(-2, 11, YELLOW, 0));
  const pillBox = (x, y, s) => at(x, y, s, `<rect x="-14" y="-24" width="28" height="10" rx="3" fill="#fff" ${pen(2.2)}/><rect x="-17" y="-15" width="34" height="38" rx="6" fill="#f3a45a" ${pen(2.4)}/><rect x="-17" y="-6" width="34" height="20" fill="#fff" ${pen(1.8)}/><path d="M0 -2 v12 M-6 4 h12" stroke="#4fb58a" stroke-width="4" stroke-linecap="round"/>`);
  // A car from the side, facing right, with its door shut, open, and somebody at the window.
  const sideCar = (x, y, s, open, who) => at(x, y, s, `<path d="M-62 20 V2 C-62 -4 -58 -6 -50 -7 L-36 -32 H22 L40 -7 C56 -5 62 -2 62 8 V20Z" fill="#f08a7a" ${pen(3)}/><path d="M-30 -26 H16 L30 -7 H-40Z" fill="#d8effa" ${pen(2.4)}/>${who || ""}<path d="M-6 -26 V20" ${pen(2.4)}/>${open ? `<path d="M-40 -7 L-30 -26 H-6 V20 H-40Z" fill="#5f4a40" ${pen(2.4)}/><path d="M-6 -8 L-46 10 V42 L-6 20Z" fill="#f6a99c" ${pen(2.8)}/><path d="M-39 16 l9 -4" ${pen(3)}/>` : `<path d="M-22 2 h9" ${pen(3)}/>`}<circle cx="-36" cy="22" r="12" fill="#4a4f5c" ${pen(2.6)}/><circle cx="-36" cy="22" r="4.6" fill="#dfe5ec"/><circle cx="36" cy="22" r="12" fill="#4a4f5c" ${pen(2.6)}/><circle cx="36" cy="22" r="4.6" fill="#dfe5ec"/>`);
  // The head turned to the left, to what comes from behind.
  const looksBack = (x, y, s) => at(x, y, s, `<circle r="17" fill="${SKIN}" ${pen()}/><circle cx="-12" cy="0" r="1.900" fill="#4a3a32"/><circle cx="-4" cy="0" r="1.900" fill="#4a3a32"/><path d="M-17 2 q-4 2 -1 5" fill="${SKIN}" ${pen(1.8)}/><path d="M-11 8 h5" stroke="#4a3a32" stroke-width="1.800" stroke-linecap="round"/><path d="M-17 -3 C-17 -24 19 -26 18 2 C17 12 12 15 8 14 C10 4 8 -4 2 -9 C-4 -8 -12 -8 -17 -3Z" fill="${HAIR}" ${pen(2)}/>`);
  const moped = (x, y, s) => at(x, y, s, `<g transform="scale(-1 1)">${pic("scooter", 0, 8, 84)}</g>${at(-4, -26, 0.8, `<path d="M-12 40 C-14 18 -6 14 2 14 C10 14 14 20 12 40Z" fill="#9fd48d" ${pen(2.4)}/>${twice("M4 22 L24 26", SKIN, 9, 5)}<circle r="16" fill="${SKIN}" ${pen()}/><path d="M-18 -1 C-20 -26 20 -26 18 -1Z" fill="#5b9fe0" ${pen(2.4)}/><circle cx="3" cy="4" r="1.9" fill="#4a3a32"/><circle cx="11" cy="4" r="1.900" fill="#4a3a32"/>`)}`);
  const batteryBin = (x, y, s) => at(x, y, s, `${at(-12, -34, 0.46, pic("battery", 0, 0, 90), -14)}${at(12, -38, 0.46, pic("battery", 0, 0, 90), 16)}<path d="M-34 -18 H34 L28 46 H-28Z" fill="#5b9fe0" ${pen(2.8)}/><rect x="-38" y="-24" width="76" height="11" rx="4" fill="#8fc3ea" ${pen(2.4)}/>${[0, 120, 240].map((a) => `<path d="M-9 25 A14 14 0 0 1 -3 2" transform="rotate(${a} 0 14)" stroke="#fff" stroke-width="5" fill="none"/><path d="M-6 -4 l9 4 -7 7z" transform="rotate(${a} 0 14)" fill="#fff"/>`).join("")}`);
  const chipsOf = (x, y, s) => at(x, y, s, [[-20, 6, 10], [-8, -6, 40], [6, 5, -20], [18, -5, 25], [-2, 14, 60], [22, 12, 5], [-26, -8, 70]].map(([a, b, t]) => at(a, b, 1, `<path d="M-7 -5 L6 -6 L8 4 L-5 6Z" fill="#cfeafa" stroke="#6bb3e0" stroke-width="2"/>`, t)).join(""));
  // A cocoa pod cut open, the seeds in a row.
  const podOf = (x, y, s) => at(x, y, s, `<path d="M-46 6 C-40 -26 24 -34 48 -4 C30 28 -30 34 -46 6Z" fill="#d9813a" ${pen(3)}/><path d="M-34 6 C-28 -14 18 -20 34 -2 C20 18 -22 22 -34 6Z" fill="#fff3dc" ${pen(2)}/>${[[-20, 4], [-7, 0], [7, -2], [20, -2]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="6" ry="8.500" fill="#8a5a3a" ${pen(1.8)}/>`).join("")}`, -12);
  const heapOf = (x, y, s, fill, r) => at(x, y, s, `<path d="M-38 4 H38 C36 28 20 34 0 34 C-20 34 -36 28 -38 4Z" fill="#f7d9a8" ${pen(2.8)}/>${Array.from({ length: r > 4 ? 15 : 77 }, (_, i) => { const across = r > 4 ? 5 : 11; const row = Math.floor(i / across); const col = i % across; const step = r > 4 ? 13 : 6; return `<ellipse cx="${(col - (across - 1) / 2) * step * (1 - row * (r > 4 ? 0.13 : 0.09)) + (row % 2) * 2}" cy="${2 - row * (r > 4 ? 10 : 4)}" rx="${r}" ry="${r * (r > 4 ? 0.86 : 0.62)}" fill="${fill}" stroke="${r > 4 ? "#17171c" : "#17171c"}" stroke-width="${r > 4 ? 1.6 : 0.6}"/>`; }).join("")}`);
  const receiptOf = (x, y, s, n) => at(x, y, s, `<path d="M-22 -40 l5.5 5 5.5 -5 5.5 5 5.5 -5 5.5 5 5.5 -5 5.5 5 5.5 -5 V38 l-5.500 -5 -5.5 5 -5.5 -5 -5.5 5 -5.5 -5 -5.5 5 -5.5 -5 -5.5 5Z" fill="#fff" ${pen(2.4)}/><path d="M-13 -24 h26 M-13 -14 h18 M-13 -5 h22" stroke="#b9c3cf" stroke-width="3" stroke-linecap="round"/><rect x="-17" y="4" width="34" height="17" rx="3" fill="#fff1c4"/>${label(n || "328", 0, 18, 15, "#d94a3d")}`);
  const numberBoard = (x, y, s, n) => at(x, y, s, `<rect x="-38" y="-22" width="76" height="44" rx="7" fill="#e0473d" ${pen(2.8)}/>${label(n, 0, 11, 30, "#fff")}`);
  // Buttons of a lift, a row of raised dots to the left of each.
  const cells = (n, x, y, gap, dot) => [[1, 0], [1, 1], [0, 2], [1, 2]].map(([a, b]) => dot(x + a * gap, y + b * gap)).concat([[0, 0]].concat(n === 2 ? [[0, 1]] : n === 3 ? [[1, 0]] : []).map(([a, b]) => dot(x + (a + 2.6) * gap, y + b * gap))).join("");
  const liftPanel = (x, y, s, list) => at(x, y, s, `<rect x="-46" y="-62" width="92" height="124" rx="10" fill="#d5dce4" ${pen(3)}/>${(list || [3, 2, 1]).map((n, i) => `<circle cx="16" cy="${-38 + i * 38}" r="15" fill="#fff" ${pen(2.4)}/>${label(n, 16, -31 + i * 38, 20)}${cells(n, -36, -46 + i * 38, 8, (a, b) => `<circle cx="${a}" cy="${b}" r="2.900" fill="#5f6b7c" stroke="#fff" stroke-width="1"/>`)}`).join("")}`);
  const bigDots = (x, y, s) => at(x, y, s, `<rect x="-46" y="-27" width="92" height="54" rx="8" fill="#d5dce4" ${pen(2.6)}/>${cells(3, -27, -15, 15, (a, b) => `<circle cx="${a}" cy="${b}" r="5.200" fill="#5f6b7c" stroke="#fff" stroke-width="1.800"/>`)}`);
  // The yellow strip in the pavement: long bars that lead the way.
  const guideStrip = (x, y, w, h, n) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f6c93f" stroke="#d9a21a" stroke-width="2.4"/>${Array.from({ length: n }, (_, i) => `<path d="M${round(x + (w / n) * i)} ${y} V${y + h}" stroke="#d9a21a" stroke-width="1.8"/>${[0.22, 0.5, 0.78].map((k) => `<path d="M${round(x + (w / n) * i + 5)} ${round(y + h * k)} H${round(x + (w / n) * (i + 1) - 5)}" stroke="#fff0b3" stroke-width="4" stroke-linecap="round"/>`).join("")}`).join("")}`;
  const caneMan = (x, y, s) => at(x, y, s, `${twice("M-7 44 V60 M7 44 V60", "#5f7ba6", 11, 6.5)}<path d="M-16 47 L-13 16 H13 L16 47Z" fill="#7cc0a6" ${pen()}/>${twice("M-11 22 L-21 37", SKIN, 9, 5)}<path d="M22 30 L44 60" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/><path d="M22 30 L41 56" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M41 56 L44 60" stroke="${RED}" stroke-width="3.4" stroke-linecap="round"/>${twice("M11 22 L22 30", SKIN, 9, 5)}<circle r="17" fill="${SKIN}" ${pen()}/><path d="M-17 -1 C-19 -24 19 -24 17 -1 C10 -9 -10 -9 -17 -1Z" fill="#6b5a50" ${pen(2)}/><path d="M-13 -3 h11 v5 a5 5 0 0 1 -11 0z M2 -3 h11 v5 a5 5 0 0 1 -11 0z M-2 -1 h4" fill="#33343d" ${pen(1.6)}/><path d="M-4 9 q4 3 8 0" stroke="#4a3a32" stroke-width="1.8" fill="none" stroke-linecap="round"/>`);
  const signer = (x, y, s, who, one, two) => child(who, x, y, s, { mood: "happy", l: [-20, 26], r: [20, 26] }) + pic(one, x - 21 * s, y + 24 * s, 34 * s) + pic(two, x + 21 * s, y + 22 * s, 34 * s) + at(x, y, s, `<path d="M-39 14 q-6 9 0 19 M39 14 q6 9 0 19" stroke="${GOLD}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`);
  const deafEar = (x, y, s) => at(x, y, s, pic("ear", 0, 0, 46) + no(2, 0, 20));
  const mold = (list) => list.map(([a, b, r]) => at(a, b, r / 10, `${Array.from({ length: 30 }, (_, i) => `<path d="M0 0 Q${i % 2 ? 3 : -3} -8 0 ${-13 - (i % 3) * 1.6}" transform="rotate(${i * 12})" stroke="${i % 2 ? "#a7cba0" : "#86b07f"}" stroke-width="1.700" stroke-linecap="round" fill="none"/>`).join("")}<path d="M-9 -3 C-10 -9 -3 -11 1 -8 C7 -11 11 -5 8 0 C12 6 5 10 1 8 C-5 12 -11 5 -9 -3Z" fill="#8db986"/><path d="M-5 -2 q3 -4 6 0 M0 4 q3 -3 6 0" stroke="#c9e0c4" stroke-width="2" fill="none" stroke-linecap="round"/>`)).join("");
  const toastOf = (x, y, s, bad) => at(x, y, s, `<path d="M-32 36 V-8 C-46 -14 -42 -38 -22 -38 H22 C42 -38 46 -14 32 -8 V36Z" fill="#c98d5b" ${pen(3)}/><path d="M-26 30 V-12 C-36 -16 -34 -32 -20 -32 H20 C34 -32 36 -16 26 -12 V30Z" fill="#fbe7c2"/>${bad ? mold([[-14, -14, 8], [12, 2, 10], [-10, 16, 6]]) : ""}`);
  const amis = (x, y, s, l, r, girl) => at(x, y, s, `${twice("M-8 44 V60 M8 44 V60", SKIN, 10, 6)}<path d="M-15 47 L-12 16 H12 L15 47Z" fill="${girl ? "#e0473d" : "#33343d"}" ${pen()}/><path d="M-14 38 H14" stroke="#f9d04b" stroke-width="4"/><path d="M-14 44 H14" stroke="#fff" stroke-width="2.600"/>${twice(`M-11 22 L${l[0]} ${l[1]} M11 22 L${r[0]} ${r[1]}`, SKIN, 9, 5)}<circle r="17" fill="${SKIN}" ${pen()}/>${MOOD.happy}<path d="M-17 -2 C-18 -20 18 -20 17 -2 C10 -8 -10 -8 -17 -2Z" fill="#33302f" ${pen(1.8)}/><path d="M-19 -8 Q0 -17 19 -8 L18 -17 Q0 -26 -18 -17Z" fill="${girl ? "#fff" : "#e0473d"}" ${pen(2)}/>${[-13, -4.5, 4.5, 13].map((a, i) => `<circle cx="${a}" cy="${-16.5 - (i % 3 ? 2.5 : 0)}" r="3" fill="${girl ? "#e0473d" : "#fff"}"/>`).join("")}`);
  const amisDance = (x, y, s) => at(x, y, s, amis(-52, 0, 0.9, [-22, 34], [29, 34], false) + amis(52, 0, 0.9, [-29, 34], [22, 34], false) + amis(0, 0, 0.94, [-27, 32], [27, 32], true));
  const tombOf = (x, y, s) => at(x, y, s, `<path d="M-46 34 C-50 -22 50 -22 46 34Z" fill="#a9cf95" ${pen(2.6)}/><path d="M-20 34 V-6 C-20 -26 20 -26 20 -6 V34Z" fill="#cfd4db" ${pen(2.8)}/><path d="M-9 2 h18 M-9 11 h18 M-9 20 h12" stroke="#8f98a5" stroke-width="3" stroke-linecap="round"/><rect x="-34" y="32" width="68" height="9" rx="3" fill="#b9c0ca" ${pen(2.4)}/>`);
  const sweepers = (x, y, s) => at(x, y, s, tombOf(-6, -24, 0.94) + child("me", 26, 14, 0.7, { l: [-14, 32], r: [6, 34] }) + at(4, 38, 0.44, pic("broom", 0, 0, 100)) + pic("bouquet", -32, 30, 36));
  const vegTruck = (x, y, w) => pic("truck", x, y, w) + at(x - w * 0.18, y - w * 0.12, w / 100, `<rect x="-26" y="-16" width="50" height="34" rx="3" fill="#f6c453"/>${pic("cabbage", -11, 2, 28)}${pic("carrot", 11, 0, 27)}`);
  const shopBoard = (x, y, s, text) => at(x, y, s, `<path d="M-30 -16 V-28 M30 -16 V-28" ${pen(3)}/><rect x="-40" y="-17" width="80" height="34" rx="6" fill="#e0473d" ${pen(2.8)}/><path d="M-26 -5 h34 M-26 6 h22" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="22" cy="0" r="8" fill="#f9d04b"/>`);
  const ducks = (x, y, s) => at(x, y, s, `<path d="M-20 36 C-24 12 24 12 20 36Z" fill="#f6c453" ${pen()}/>${twice("M-13 38 H-4 M4 38 H13", SKIN, 10, 6)}${kidHead(WORRY)}${twice("M-15 22 L-25 0 L-9 -17 M15 22 L25 0 L9 -17", SKIN, 9.5, 5.5)}`);
  const wobble = (x, y, d) => `<path d="M${x} ${y} q${d * 7} 7 0 14 q${-d * 7} 7 0 14" stroke="${GOLD}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
  const flame = (x, y, s) => at(x, y, s, `<path d="M0 -22 C4 -10 16 -6 14 8 C13 18 -13 18 -14 8 C-15 0 -8 -2 -8 -10 C-4 -8 -2 -14 0 -22Z" fill="#f6803c" stroke="#d9552b" stroke-width="2.4" stroke-linejoin="round"/><path d="M1 -4 C4 2 8 4 6 10 C4 14 -5 14 -6 9 C-6 4 -1 2 1 -4Z" fill="#fbd75e"/>`);
  const lyingKid = (x, y, s) => at(x, y, s, `${twice("M34 12 L56 10 M34 20 L56 22", SKIN, 10, 6)}<path d="M-8 4 L34 6 V26 L-8 28Z" fill="#f6c453" ${pen()}/>${at(-24, 14, 1, headOf("me", "calm"), -80)}${twice("M2 10 L-16 6 M2 22 L-16 21", SKIN, 9, 5)}`);
  const looksAway = (x, y, s) => child("me", x, y, s, { mood: "calm", l: [-8, 40], r: [8, 40], behind: true }) + looksBack(x, y, s);
  const waterLine = (y) => `<rect x="-400" y="${y}" width="1200" height="500" fill="#8fc9ee"/><path d="M-400 ${y} ${"q10 -8 20 0 t20 0 ".repeat(30)}" stroke="#5aa9dc" stroke-width="3" fill="none"/>`;
  // Both hands round the mouth.
  const calls = (x, y, s) => child("me", x, y, s, { mood: "scared", l: [-11, 14], r: [11, 14] }) + at(x, y, s, `<path d="M-11 14 L-8 7 M11 14 L8 7" stroke="${LINE}" stroke-width="8.500" stroke-linecap="round"/><path d="M-11 14 L-8 7 M11 14 L8 7" stroke="${SKIN}" stroke-width="4.800" stroke-linecap="round"/>`);
  const inWaterKid = (x, y, s) => child("an", x, y, s, { mood: "scared", l: [-26, -8], r: [26, -8] });
  const atmOf = (x, y, s, inner) => at(x, y, s, `<rect x="-42" y="-56" width="84" height="112" rx="9" fill="#5b9fe0" ${pen(3)}/><rect x="-30" y="-44" width="60" height="34" rx="5" fill="#d8effa" ${pen(2.4)}/>${label("$", 0, -18, 26, "#3f7cc4")}<g fill="#fff">${[0, 1, 2].map((a) => [0, 1].map((b) => `<rect x="${-26 + a * 11}" y="${-1 + b * 10}" width="8" height="7" rx="2"/>`).join("")).join("")}</g><rect x="12" y="1" width="20" height="6" rx="3" fill="#33343d"/><rect x="-28" y="26" width="56" height="8" rx="4" fill="#33343d"/>${inner || ""}`);
  const billOf = (x, y, s, turn) => at(x, y, s, `<rect x="-24" y="-13" width="48" height="26" rx="3" fill="#f2a0a0" ${pen(2.4)}/><circle r="8" fill="#fde8e4" ${pen(1.8)}/><path d="M-19 -8 h5 M14 8 h5" stroke="#c0564b" stroke-width="2.6" stroke-linecap="round"/>`, turn);
  const redHand = (x, y, w) => cleanHand(x, y, w) + at(x, y, w / 100, `<ellipse cx="4" cy="16" rx="20" ry="15" fill="#ee6055" opacity=".6"/>`);
  const ouchLines = (x, y, s) => at(x, y, s, `<path d="M-14 -4 l-9 -7 M0 -10 V-22 M14 -4 l9 -7" stroke="#e8694a" stroke-width="4.4" stroke-linecap="round"/>`);
  // A reservoir: a lake held back by a dam between two hills.
  const damOf = (x, y, s) => at(x, y, s, `<path d="M-50 -4 Q-34 -34 -14 -12 H14 Q34 -34 50 -4 V30 H-50Z" fill="#8fc48a" ${pen(2.4)}/><path d="M-32 -10 H32 L26 4 H-26Z" fill="#6bb3e0" ${pen(2)}/><path d="M-22 -5 q5 -3 10 0 t10 0 t10 0" stroke="#fff" stroke-width="2" fill="none"/><path d="M-30 2 H30 L20 30 H-20Z" fill="#cfd4db" ${pen(2.6)}/><path d="M-6 6 H6 V30 H-6Z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="1.800"/>`);
  const cleanPlant = (x, y, s) => at(x, y, s, `<rect x="-38" y="-6" width="76" height="36" rx="4" fill="#cfd8e2" ${pen(2.8)}/><path d="M-38 -6 L-20 -24 L-2 -6 L16 -24 L34 -6" fill="#e9eef4" ${pen(2.6)}/><ellipse cx="-18" cy="16" rx="14" ry="7" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="2"/><ellipse cx="18" cy="16" rx="14" ry="7" fill="#bfe6fa" stroke="#5aa9dc" stroke-width="2"/>`);
  const passerBy = (x, y, s) => at(x, y, s, `${twice("M-9 34 V61 M9 34 V61", "#6f86a8", 12, 7.5)}<path d="M-20 38 C-22 0 -14 -6 0 -6 C14 -6 22 0 20 38Z" fill="#8ec7b2" ${pen(2.5)}/>${twice("M17 6 L30 24", "#8ec7b2", 10, 6)}<circle cx="31" cy="26" r="5" fill="${SKIN}" ${pen(2)}/><circle cy="-24" r="17" fill="${SKIN}" ${pen()}/><path d="M-18 -22 C-22 -48 22 -48 18 -22 C14 -32 6 -34 0 -33 C-8 -34 -14 -31 -18 -22Z" fill="#6b4a38" ${pen(2.2)}/><path d="M-9 -22 q3 -4 6 0 M4 -22 q3 -4 6 0 M-5 -15 q5 6 10 0" ${pen(1.9)} fill="none"/>`);
  const asksWhat = (what) => question(52, 172, 78, 82) + arrow(146, 212, 176, 212, 6) + what;
  Object.assign(ART, {
    haircut: {
      stage: () => longHair(187, 200, 1.4) + question(262, 170, 62, 68),
      guess: { barber: () => barberOf(0, 0, 0.96), chef: () => pic("chef", 0, 0, 104), driver: () => pic("driver", 0, 0, 104) },
      reveal: () => longHair(62, 58, 1.2) + move("ex-show", arrow(100, 74, 122, 74), 0.4) + move("ex-pop", barberOf(182, 74, 1.02), 0.6) + move("ex-show", arrow(244, 74, 266, 74), 1.3) + move("ex-pop", child("me", 312, 58, 1.2, { mood: "happy" }), 1.5),
    },
    borrowbook: {
      stage: () => child("me", 118, 200, 1.35) + says(222, 194, 112, 88, pic("book", 0, 0, 78), -1, true),
      guess: { library: () => pic("library", 0, 0, 106), post: () => pic("post-office", 0, 0, 104), park: () => pic("park", 0, 0, 104) },
      reveal: () => pic("library", 86, 76, 128) + move("ex-show", arrow(158, 78, 184, 78), 0.4) + move("ex-slide", child("mei", 244, 58, 1.2, { mood: "happy", r: [26, 30] }) + pic("book", 288, 96, 50), 0.6, -60),
    },
    cough: {
      stage: () => coughs(126, 200, 1.35) + spray(150, 212, 1, 1.3) + says(272, 194, 96, 76, noTissue(-4, 12, 0.98) + no(0, 1, 31), -1, true),
      guess: {
        hand: () => handUp(0, -18, 1.28),
        friend: () => coughs(-28, -6, 0.88) + spray(-14, 4, 1, 0.72) + child("an", 32, -6, 0.84, { mood: "worry", l: [-10, 10], r: [20, 34] }),
        food: () => coughs(-28, -16, 0.92) + spray(-14, -6, 1, 0.76) + table(14, 26, 84) + pic("rice-bowl", 28, 4, 44),
      },
      reveal: () => coughs(66, 58, 1.2) + move("ex-show", arrow(106, 74, 128, 74), 0.4) + move("ex-pop", handUp(174, 58, 1.24), 0.6) + move("ex-show", arrow(218, 74, 240, 74), 1.2) + move("ex-pop", washes.soap(292, 78, 0.9), 1.4),
    },
    bedbrush: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#dfe3f4"/>` + child("me", 96, 200, 1.3, { mood: "sleepy", r: [24, 26] }) + at(144, 236, 1, `<path d="M-19 -9 L-9 -5 Q0 -10 9 -5 L19 -9 L16 0 L19 9 L9 5 Q0 1 -9 5 L-19 9 L-16 0Z" fill="#f8c3d0" ${pen(2.2)}/><path d="M-6 -4 l4 7 M3 -5 l-2 7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`, -12) + pic("bed", 268, 214, 138) + pic("moon", 188, 164, 40),
      guess: { brush: () => child("me", -6, -14, 1.16, { mood: "happy", r: [20, 12] }) + at(18, 0, 0.5, `<g transform="scale(-1 1)">${pic("toothbrush", 0, 0, 100)}</g>`), sleep: () => pic("sleeping", 0, 0, 108), candy: () => child("me", 0, -14, 1.2, { mood: "happy", r: [24, 14] }) + pic("candy", 26, 2, 54) },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#dfe3f4"/>` + pic("toothbrush", 68, 76, 100) + move("ex-show", arrow(124, 76, 146, 76), 0.4) + move("ex-pop", smileOf(196, 72, 0.62, false), 0.6) + move("ex-show", arrow(244, 76, 264, 76), 1.2) + move("ex-pop", pic("sleeping", 314, 74, 92), 1.4),
    },
    bikehat: {
      stage: () => ground(250) + pic("bicycle", 208, 222, 132) + child("me", 104, 198, 1.3, { mood: "happy", r: [28, 30] }) + question(26, 146, 44, 54) + arrow(76, 172, 88, 172, 4),
      guess: { helmet: () => pic("bike-helmet", 0, 0, 106), straw: () => pic("straw-hat", 0, 0, 106), cap: () => pic("baseball-cap", 0, 0, 104) },
      reveal: () => ground(126) + pic("bicycle", 256, 88, 118) + child("me", 112, 62, 1.3, { mood: "happy" }) + move("ex-slide", at(112, 34, 1, `<path d="M-32 8 C-34 -30 34 -30 32 8 Q0 -2 -32 8Z" fill="#5b9fe0" ${pen(2.8)}/><path d="M-14 -18 q-4 8 -4 18 M0 -21 V0 M14 -18 q4 8 4 18" stroke="#f6d04b" stroke-width="6" stroke-linecap="round"/><path d="M-25 8 L-9 47 M25 8 L9 47" ${pen(2.8)}/>`), 0.3, 0, -40),
    },
    couplet: {
      stage: () => gate(187, 214, 1.05) + pic("lantern", 74, 196, 76) + pic("lantern", 300, 196, 76),
      guess: { couplets: () => strip(-23, 0, 32, 116, "歡歡喜喜") + strip(23, 0, 32, 116, "平平安安"), calendar: () => pic("calendar", 0, 0, 104), test: () => pic("test-paper", 0, 0, 104) },
      reveal: () => gate(187, 74, 1.04, "couplets") + pic("lantern", 72, 66, 78) + pic("lantern", 302, 66, 78),
    },
    socket: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#fdeed2"/><path d="M-400 272 H800" ${pen(3)}/>` + wallSocket(236, 212, 1.3) + child("bro", 130, 200, 1.35, { mood: "smile" }) + ask(172, 176, 1.2),
      guess: {
        leave: () => wallSocket(30, -22, 0.72) + child("bro", -26, -8, 1, { mood: "smile", l: [-8, 40], r: [8, 40], behind: true }),
        finger: () => wallSocket(20, -14, 1.1) + at(-22, 14, 0.62, pic("finger", 0, 0, 100), 62),
        stick: () => wallSocket(24, -20, 1) + twice("M-44 40 L18 -34 M-34 48 L22 -4", "#e0564b", 8, 4.5) + `<circle cx="-42" cy="46" r="11" fill="${SKIN}" ${pen(2.4)}/>`,
      },
      reveal: () => wallSocket(98, 74, 1.4) + move("ex-pop", zap(98, 74, 2.1), 0.3) + move("ex-show", no(98, 74, 56), 0.8) + move("ex-show", arrow(174, 78, 200, 78), 1.2) + move("ex-pop", pic("mom", 252, 72, 92) + pic("socket", 324, 84, 64), 1.4),
    },
    crosswalk: {
      stage: () => asphalt(178, 62) + `<path d="M-400 209 H800" stroke="#fff" stroke-width="4" stroke-dasharray="22 16"/>` + `<rect x="-400" y="100" width="1200" height="78" fill="#d6ecc6"/><rect x="-400" y="240" width="1200" height="200" fill="#e6d3b3"/>` + pic("shop", 252, 162, 60) + pic("car", 306, 210, 62) + pic("car", 60, 210, 62) + child("me", 178, 240, 0.72, { back: true }) + ask(212, 246, 1.2),
      guess: {
        zebra: () => `<rect x="-60" y="-70" width="120" height="140" fill="#e6d3b3"/>` + zebraUp(0, -46, 62, 92, 5) + child("me", 0, -12, 0.92, { back: true }) + lightMan(38, -46, 0.52, GO, true),
        cars: () => asphalt(-70, 200) + carBack(-32, -28, 0.82, "#5b9fe0") + carBack(32, -28, 0.82, "#f08a7a") + carBack(-32, 34, 0.82, "#9fd48d") + carBack(32, 34, 0.82, "#f6c453") + child("me", 0, -14, 0.74, { back: true }),
        run: () => lane(-40) + pic("car", 24, 42, 60) + runner(-8, -16, 0.78),
      },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#e6d3b3"/>` + `<rect x="-400" y="36" width="1200" height="84" fill="#8f99a8"/>` + [42, 56, 70, 84, 98].map((y) => `<rect x="164" y="${y + 3}" width="82" height="8" rx="2" fill="#fff"/>`).join("") + pic("car", 74, 74, 74) + pic("police-car", 324, 74, 70) + move("ex-slide", child("me", 204, 40, 0.98, { mood: "happy", l: [-24, 30], r: [16, -18] }), 0.3, 0, 60) + lightMan(272, 30, 0.7, GO, true, true),
    },
    tapoff: {
      stage: () => handsOf(168, 214, 1.55, "foam") + soapBar(292, 220, 1.4),
      guess: { off: () => tapOf(6, 8, 1.35, false), on: () => tapOf(6, -4, 1.35, true) },
      reveal: () => tapOf(66, 82, 1.05, false) + handsOf(64, 122, 0.62, "foam") + move("ex-show", arrow(126, 80, 148, 80), 0.6) + move("ex-pop", tapOf(206, 62, 1.05, true) + handsOf(218, 108, 0.7, "rinse"), 0.9) + move("ex-show", arrow(266, 80, 286, 80), 1.5) + move("ex-pop", pic("hand", 324, 78, 74), 1.7),
    },
    honey: {
      stage: () => asksWhat(honeyJar(260, 212, 1.35)),
      guess: { bee: () => pic("bee", 0, 0, 104), butterfly: () => pic("butterfly", 0, 0, 104), ladybug: () => pic("ladybug", 0, 0, 104) },
      reveal: () => pic("flower", 60, 80, 92) + move("ex-slide", pic("bee", 122, 46, 66), 0.2, -50, 24) + move("ex-show", arrow(158, 78, 176, 78), 0.9) + move("ex-pop", pic("beehive", 226, 72, 92), 1) + move("ex-show", arrow(274, 78, 288, 78), 1.6) + move("ex-pop", honeyJar(326, 78, 0.8), 1.8),
    },
    raincoat: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#8e9aab"/>` + asphalt(248, 200) + RAIN.map(([a, b]) => `<path d="M${187 + a * 3.2} ${206 + b} l-5 16" stroke="#c9d8e8" stroke-width="2.6" stroke-linecap="round"/>`).join("") + `<path d="M152 230 L340 176 V278Z" fill="#fff3b8" opacity=".55"/><g transform="translate(192 0) scale(-1 1)">${pic("car", 96, 232, 118)}</g>`,
      guess: Object.assign({}, ...Object.keys(COATS).map((name) => ({ [name]: () => rainy(RAIN) + coatOf(0, -10, 1.02, ...COATS[name]) }))),
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#8e9aab"/>` + asphalt(116, 200) + RAIN.map(([a, b]) => `<path d="M${187 + a * 3.2} ${70 + b} l-5 16" stroke="#c9d8e8" stroke-width="2.6" stroke-linecap="round"/>`).join("") + `<path d="M118 92 L352 22 V140Z" fill="#fff3b8" opacity=".55"/><g transform="translate(148 0) scale(-1 1)">${pic("car", 74, 94, 104)}</g>` + coatOf(196, 68, 0.86, ...COATS.black) + coatOf(330, 68, 0.86, ...COATS.gray) + move("ex-bigger", coatOf(262, 62, 1.08, ...COATS.yellow), 0.5),
    },
    ballroad: {
      stage: () => lane(222) + `<rect x="-400" y="100" width="1200" height="119" fill="#d6ecc6"/>` + child("me", 92, 164, 0.84, { mood: "worry", r: [28, 24] }) + `<path d="M124 196 q46 4 66 40" stroke="${GOLD}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round" fill="none"/>` + pic("rubber-ball", 200, 262, 40) + pic("car", 296, 250, 88),
      guess: {
        adult: () => pic("mom", 20, -8, 88) + child("me", -32, 14, 0.74, { r: [22, 6], mood: "worry" }) + says(-24, -46, 48, 34, pic("rubber-ball", 0, 0, 24), -1),
        run: () => lane(-26) + runner(-14, -10, 0.86) + pic("rubber-ball", 38, 12, 26) + pic("car", 22, 50, 50),
        bike: () => lane(-26) + pic("bicycle", -8, 10, 82) + child("me", -12, -36, 0.68, { r: [30, 34], l: [6, 36], legs: "M-4 44 L4 62 M6 44 L16 58" }) + pic("rubber-ball", 38, 44, 26),
      },
      reveal: () => lane(66) + `<rect x="-400" y="-300" width="1200" height="364" fill="#d6ecc6"/>` + child("me", 62, 24, 0.9, { mood: "smile" }) + pic("mom", 126, 36, 72) + pic("rubber-ball", 206, 112, 40) + move("ex-slide", pic("car", 292, 100, 92), 0.2, 80) + move("ex-show", at(196, 32, 1, no(0, 0, 25) + pic("running-fast", 0, 0, 34) + no(0, 0, 25)), 0.9),
    },
    giveseat: {
      stage: () => inBus(-84, 100, 540, 174) + seatOf(104, 224, 1.25) + child("me", 112, 194, 1.15, { sit: true, mood: "smile" }) + grannyUp(248, 194, 1.2, true) + wobble(214, 160, -1) + wobble(296, 160, 1),
      guess: {
        seat: () => seatOf(16, 14, 1.05) + at(22, -16, 0.94, twice("M-6 42 H14 L16 56", "#7d6b95", 11, 6.5)) + grannyHalf(20, -12, 0.94) + child("me", -34, 2, 0.8, { mood: "happy", r: [20, 12] }),
        sleep: () => seatOf(-6, 14, 1.15) + child("me", 0, -14, 1.08, { sit: true, mood: "rest", tilt: -8 }) + label("z", 28, -34, 18, "#5b9fe0") + label("z", 40, -46, 13, "#5b9fe0"),
        bag: () => seatOf(16, 14, 1.15) + pic("school-bag", 26, 2, 50) + child("me", -32, -2, 0.86, { mood: "calm", r: [30, 20] }),
      },
      reveal: () => inBus(-84, -20, 540, 160) + seatOf(196, 88, 1.15) + move("ex-slide", at(202, 56, 1.05, twice("M-6 42 H14 L16 56", "#7d6b95", 11, 6.5)) + grannyHalf(200, 60, 1.05), 0.3, 50) + child("me", 112, 62, 1.1, { mood: "happy", r: [26, 14] }) + move("ex-pop", heart(154, 34, 1.4), 1.2) + child("an", 304, 62, 1.05, { mood: "smile" }),
    },
    escalator: {
      stage: () => movingStairs(187, 214, 1.45) + rail(187, 206, 1.45) + arrow(74, 208, 108, 184, 6),
      guess: {
        hold: () => at(2, 26, 0.86, rail(0, -14, 1) + movingStairs(0, 0, 1, child("me", -4, -52, 1.02, { mood: "smile", r: [22, 13] })) + `<circle cx="18" cy="-39" r="6" fill="${SKIN}" ${pen(2.2)}/>`),
        run: () => at(2, 26, 0.86, rail(0, -14, 1) + movingStairs(0, 0, 1, runner(4, -44, 0.9))),
        sit: () => at(2, 26, 0.86, rail(0, -14, 1) + movingStairs(0, 0, 1, child("me", -10, -38, 1, { sit: true, mood: "calm" }))),
      },
      reveal: () => rail(110, 76, 1.12) + movingStairs(110, 92, 1.12, move("ex-slide", child("me", -4, -52, 1, { mood: "happy", r: [22, 13] }) + `<circle cx="18" cy="-39" r="6" fill="${SKIN}" ${pen(2.2)}/>`, 0.3, -34, 22)) + move("ex-show", runner(238, 66, 0.74) + no(236, 66, 36), 1.1) + move("ex-show", child("me", 312, 46, 0.86, { sit: true }) + no(314, 64, 36), 1.5),
    },
    wheelramp: {
      stage: () => `<rect x="-400" y="274" width="1200" height="100" fill="#d9dfe6"/><path d="M-400 274 H800" ${pen(2.6)}/><rect x="186" y="142" width="68" height="82" fill="#f6e3c8" ${pen(2.8)}/><rect x="200" y="158" width="40" height="66" rx="3" fill="#b8683f" ${pen(2.6)}/><path d="M146 274 V258 H164 V241 H182 V224 H258 L352 274Z" fill="#cfd6de" ${pen(2.8)}/><path d="M258 224 L352 274 H258Z" fill="#e3c79f" ${pen(2.8)}/>` + wheeler(74, 228, 1.08) + ask(130, 172, 1.3),
      guess: { ramp: () => rampOf(0, 6, 1.02), stairs: () => steps3(-4, 6, 1.14) },
      reveal: () => `<rect x="-400" y="132" width="1200" height="60" fill="#d9dfe6"/><path d="M96 132 L262 84 H400 V132Z" fill="#e3c79f" ${pen(3)}/><rect x="296" y="14" width="46" height="70" rx="3" fill="#b8683f" ${pen(2.6)}/>` + move("ex-slide", wheeler(196, 58, 0.92, -16), 0.3, -92, 28),
    },
    handwash: {
      guess: Object.assign({}, ...Object.keys(washes).map((name) => ({ [name]: () => washes[name](0, 0, 1) }))),
      reveal: () => ["wet", "soap", "rinse", "dry"].map((name, i) => move("ex-pop", washes[name](58 + i * 86, 74, 0.68), i * 0.7) + (i < 3 ? move("ex-show", arrow(94 + i * 86, 128, 110 + i * 86, 128, 4), 0.4 + i * 0.7) : "")).join(""),
    },
    payfirst: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#fdeed2"/><path d="M-400 276 H800" ${pen(2.6)}/>` + shelfOf(82, 210, 1.1) + child("me", 180, 204, 1.2, { mood: "happy", r: [28, 26] }) + cookiePack(222, 236, 0.86) + pic("shop-clerk", 306, 212, 108),
      guess: {
        pay: () => pic("cash-register", 14, 16, 82) + child("me", -34, -14, 0.8, { r: [22, 24] }) + pic("gold-coin", -8, 10, 24) + cookiePack(34, -28, 0.62),
        eat: () => child("me", -10, -14, 1.15, { mood: "happy", r: [24, 22] }) + cookiePack(24, 22, 0.86, true) + at(-10, -5, 1, '<circle cx="8" cy="6" r="6.500" fill="#d79a55" stroke="#7b5a45" stroke-width="1.800"/>'),
        hide: () => child("me", 0, -20, 1.3, { mood: "calm", l: [-22, 34], r: [8, 34] }) + cookiePack(8, 18, 0.56) + at(8, 32, 1, `<path d="M-15 -4 H15 V12 q-15 9 -30 0Z" fill="#e0a83a" ${pen(2.4)}/>`),
      },
      reveal: () => pic("shop-clerk", 92, 76, 124) + move("ex-slide", pic("gold-coin", 172, 60, 42), 0.2, 50) + move("ex-show", arrow(206, 98, 230, 98), 0.8) + move("ex-pop", child("me", 284, 58, 1.2, { mood: "happy", r: [26, 24] }) + cookiePack(322, 92, 0.8, true), 1.1),
    },
    knock: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#fdeed2"/><path d="M-400 276 H800" ${pen(3)}/>` + doorOf(230, 217, 1.02, `<path d="M-14 -38 L0 -47 L14 -38" ${pen(2)} fill="none"/><rect x="-18" y="-38" width="36" height="32" rx="5" fill="#fff" ${pen(2.2)}/>` + pic("big-sister", 0, -22, 29)) + child("bro", 118, 204, 1.2, { mood: "calm" }) + ask(164, 170, 1.2),
      guess: {
        knock: () => doorOf(16, 0, 0.96) + child("bro", -30, 0, 0.86, { mood: "calm", r: [26, 4] }) + knocks(2, 2, 0.82),
        burst: () => roomDoor(22, -4, 0.96) + dash(-50, 10, 1, 0.8) + child("bro", 0, 0, 0.86, { mood: "shout", run: true, l: [-24, 6], r: [24, 6], tilt: 12 }),
        kick: () => doorOf(18, 0, 0.96) + at(-28, -6, 0.92, twice("M7 44 L32 34", SKIN, 11, 7)) + child("bro", -30, -8, 0.88, { mood: "angry", l: [-24, 14], r: [14, 12], legs: "M-7 44 V62" }) + bang(6, 26, 0.9),
      },
      reveal: () => doorOf(92, 74, 1.12) + child("bro", 34, 74, 0.94, { mood: "calm", r: [30, 2] }) + move("ex-pop", knocks(66, 74, 1), 0.2) + move("ex-show", arrow(150, 78, 176, 78), 0.9) + move("ex-pop", roomDoor(250, 72, 1.12, pic("big-sister", 0, 18, 62)) + says(314, 34, 48, 40, `<path d="M-10 0 l7 8 L11 -8" stroke="#4fb58a" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, -1), 1.1),
    },
    pill: {
      stage: () => table(214, 238, 190) + pillBox(262, 208, 1.15) + pills(186, 224, 1.2) + child("bro", 82, 204, 1.2, { mood: "happy" }) + says(142, 164, 60, 40, pic("candy", 0, 0, 42), -1, true),
      guess: {
        adult: () => `<rect x="-42" y="-62" width="84" height="52" rx="4" fill="#e8c08e" ${pen(3)}/><rect x="-35" y="-55" width="70" height="38" fill="#fff6e6" ${pen(2)}/>` + pillBox(0, -33, 0.72) + pic("mom", -14, 32, 68) + arrow(34, 36, 34, 4, 6),
        eat: () => child("bro", 0, -14, 1.24, { mood: "happy", r: [20, 14] }) + pillOf(12, -2, RED, -30),
        share: () => child("bro", -30, -2, 0.9, { mood: "happy", r: [22, 20] }) + child("an", 30, -2, 0.88, { mood: "happy", l: [-20, 20] }) + pills(0, 24, 0.66),
      },
      reveal: () => pillBox(78, 76, 1.5) + pills(78, 130, 0.8) + move("ex-show", at(150, 74, 1, label("≠", 0, 14, 44, "#d94a3d")), 0.4) + move("ex-pop", pic("candy", 208, 74, 72), 0.7) + move("ex-pop", `<rect x="272" y="14" width="78" height="56" rx="4" fill="#e8c08e" ${pen(3)}/><rect x="279" y="21" width="64" height="42" fill="#fff6e6" ${pen(2)}/>` + pillBox(311, 45, 0.78) + pic("mom", 311, 108, 68), 1.2),
    },
    sweater: {
      stage: () => asksWhat(pic("yarn", 222, 214, 88) + pic("sweater", 310, 212, 92)),
      guess: { sheep: () => pic("sheep", 0, 0, 106), pig: () => pic("pig", 0, 0, 102), dog: () => pic("dog", 0, 0, 102) },
      reveal: () => pic("sheep", 64, 78, 96) + move("ex-pop", pic("scissors", 112, 34, 42), 0.3) + move("ex-show", arrow(124, 82, 144, 82), 0.8) + move("ex-pop", pic("yarn", 192, 78, 78), 1) + move("ex-show", arrow(238, 82, 258, 82), 1.6) + move("ex-pop", pic("sweater", 310, 78, 90), 1.8),
    },
    cardoor: {
      stage: () => lane(256) + `<rect x="-400" y="100" width="1200" height="154" fill="#e3f1f8"/>` + asphalt(230, 200) + sideCar(206, 218, 1.6, false, at(-20, -14, 0.5, headOf("me", "smile"))) + ask(110, 170, 1.4),
      guess: {
        look: () => at(24, -26, 0.94, `<path d="M-34 28 V-6 C-34 -26 -20 -30 -8 -30 H36 V28Z" fill="#f08a7a" ${pen(3)}/><path d="M-26 20 V-4 C-26 -18 -16 -22 -6 -22 H28 V20Z" fill="#d8effa" ${pen(2.4)}/>`) + looksBack(26, -20, 0.92) + arrow(-14, -46, -44, -46, 6) + moped(-26, 28, 0.86),
        push: () => sideCar(8, 6, 0.7, true) + bang(-40, -22, 0.9) + arrow(-26, 40, -48, 40, 4),
        jump: () => sideCar(14, 14, 0.62, true) + child("me", -26, -18, 0.86, { mood: "happy", run: true, l: [-26, 4], r: [22, 2], tilt: -10 }),
      },
      reveal: () => lane(112) + `<rect x="-400" y="-300" width="1200" height="410" fill="#e3f1f8"/>` + asphalt(104, 200) + sideCar(262, 86, 1.3, false, looksBack(-20, -14, 0.56)) + move("ex-slide", moped(92, 84, 0.95), 0.4, -90) + move("ex-show", arrow(192, 34, 140, 34, 6), 0.2),
    },
    battery: {
      stage: () => pic("battery", 128, 214, 128) + at(236, 214, 1, pic("flashlight", 0, 0, 96) + `<path d="M12 -34 L56 -52 V22 L22 -8Z" fill="#fffaf2"/>`) + no(270, 196, 25),
      guess: { recycle: () => batteryBin(0, 4, 1.05), trash: () => pic("trash-can", 0, 4, 104) + at(-4, -34, 0.42, pic("battery", 0, 0, 90), 14), toilet: () => pic("toilet", 0, 8, 100) + at(0, -46, 0.42, pic("battery", 0, 0, 90), 18) },
      reveal: () => pic("battery", 62, 78, 84) + move("ex-show", arrow(110, 80, 134, 80), 0.3) + move("ex-pop", batteryBin(186, 80, 0.98), 0.5) + move("ex-show", pic("convenience-store", 302, 76, 112), 1.1),
    },
    bottleshirt: {
      stage: () => pic("water-bottle", 78, 212, 118) + at(176, 212, 2, [0, 120, 240].map((a) => `<path d="M-9 11 A14 14 0 0 1 -3 -12" transform="rotate(${a})" stroke="#4fb58a" stroke-width="5" fill="none"/><path d="M-6 -18 l9 4 -7 7z" transform="rotate(${a})" fill="#4fb58a"/>`).join("")) + arrow(228, 212, 254, 212, 6) + question(270, 172, 78, 82),
      guess: { shirt: () => pic("shirt", 0, 0, 106), bread: () => pic("bread", 0, 0, 104), wood: () => pic("wood-logs", 0, 0, 104) },
      reveal: () => pic("water-bottle", 50, 76, 80) + move("ex-show", arrow(84, 80, 98, 80, 5) + chipsOf(134, 80, 1), 0.4) + move("ex-show", arrow(170, 80, 184, 80, 5) + at(224, 78, 1, `<rect x="-20" y="-30" width="40" height="8" rx="3" fill="#d99a5e" ${pen(2.2)}/><rect x="-20" y="22" width="40" height="8" rx="3" fill="#d99a5e" ${pen(2.2)}/><rect x="-16" y="-22" width="32" height="44" fill="#bfe3f8" ${pen(2.2)}/><path d="M-16 -14 H16 M-16 -6 H16 M-16 2 H16 M-16 10 H16 M-16 18 H16" stroke="#6bb3e0" stroke-width="2.4"/><path d="M16 14 q18 4 14 22" stroke="#6bb3e0" stroke-width="2.6" fill="none"/>`), 1) + move("ex-show", arrow(260, 80, 274, 80, 5), 1.6) + move("ex-pop", pic("shirt", 318, 78, 80), 1.8),
    },
    cocoa: {
      stage: () => asksWhat(pic("chocolate", 262, 212, 132)),
      guess: { cocoa: () => podOf(0, 0, 1.02), bean: () => heapOf(0, -8, 1.1, "#2f2f37", 6.4), sesame: () => heapOf(0, -8, 1.1, "#2f2f37", 2.4) },
      reveal: () => podOf(72, 76, 1.15) + move("ex-show", arrow(132, 80, 152, 80), 0.5) + move("ex-pop", heapOf(202, 72, 0.94, "#8a5a3a", 6.4), 0.7) + move("ex-show", arrow(248, 80, 266, 80), 1.3) + move("ex-pop", pic("chocolate", 314, 76, 90), 1.5),
    },
    receipt: {
      stage: () => pic("shopping-basket", 92, 214, 118) + arrow(154, 214, 180, 214) + receiptOf(250, 214, 1.55),
      guess: { lottery: () => numberBoard(0, -36, 0.98, "328") + same(0, -2, 0.62) + receiptOf(-12, 38, 0.66) + pic("gold-coin", 30, 42, 42), bus: () => pic("bus", 0, 14, 96) + receiptOf(-16, -38, 0.6), money: () => pic("shop-clerk", 6, 14, 94) + receiptOf(-30, -30, 0.66) },
      reveal: () => receiptOf(76, 76, 1.45) + move("ex-show", same(146, 78, 1), 0.4) + move("ex-pop", numberBoard(224, 78, 1.1, "328"), 0.6) + move("ex-pop", pic("gold-coin", 318, 78, 76), 1.3),
    },
    braille: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#eef2f6"/>` + pic("elevator", 92, 214, 132) + liftPanel(256, 214, 1.12) + `<rect x="208" y="150" width="50" height="128" rx="8" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="7 5"/>`,
      guess: {
        braille: () => bigDots(0, 24, 1.05) + at(12, -14, 0.78, pic("finger", 0, 0, 100), 180),
        dust: () => bigDots(0, 24, 1.05) + [[-30, 12, 9], [2, 38, 11], [32, 18, 9], [-12, 24, 7], [18, 6, 7]].map(([a, b, c]) => `<ellipse cx="${a}" cy="${b}" rx="${c * 1.3}" ry="${c * 0.8}" fill="#9a8b7a" opacity=".75"/>`).join("") + pic("feather-duster", 4, -36, 62),
        flower: () => bigDots(0, 24, 1.05) + pic("flower", 0, -36, 62),
      },
      reveal: () => bigDots(84, 104, 1.2) + move("ex-slide", at(70, 52, 0.76, pic("finger", 0, 0, 100), 180), 0.2, 40) + caneMan(196, 58, 1.18) + move("ex-pop", says(286, 52, 78, 64, label("3 樓", 0, 10, 28), -1, true), 0.9),
    },
    tactile: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#dfe3e8"/>${[150, 196, 260].map((y) => `<path d="M-400 ${y - 4} H800" stroke="#c3cad3" stroke-width="2.4"/>`).join("")}` + guideStrip(-90, 202, 540, 46, 12) + pic("tree", 74, 168, 62) + pic("shop", 300, 166, 64),
      guess: { blind: () => guideStrip(-60, 42, 120, 22, 4) + caneMan(-8, -20, 1.16), racer: () => guideStrip(-60, 42, 120, 22, 4) + runner(-4, 2, 1.06) + pic("flag", 34, -46, 38), painter: () => guideStrip(-60, 42, 120, 22, 4) + pic("painter", 0, -10, 96) },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#dfe3e8"/>` + guideStrip(-90, 108, 540, 34, 12) + move("ex-slide", caneMan(178, 54, 1.14), 0.2, -100) + pic("shop", 308, 60, 90),
    },
    signtalk: {
      stage: () => child("me", 120, 200, 1.35, { mood: "smile" }) + child("an", 254, 200, 1.35, { mood: "smile" }) + deafEar(320, 176, 1.15) + deafEar(54, 176, 1.15),
      guess: { sign: () => signer(0, -16, 1.24, "me", "finger", "hand"), radio: () => pic("radio", 0, 0, 104), whisper: () => child("an", 26, 0, 0.98, { mood: "calm" }) + child("me", -22, 0, 0.98, { mood: "calm", r: [26, 8], tilt: 8 }) + voice(-4, -18, 0.5, 1) },
      reveal: () => signer(74, 58, 1.16, "me", "finger", "hand") + move("ex-show", signer(196, 58, 1.16, "an", "hand", "finger"), 0.7) + move("ex-pop", heart(135, 30, 1.6), 1) + move("ex-show", pic("writing", 314, 76, 76), 1.3),
    },
    mold: {
      stage: () => `<ellipse cx="187" cy="262" rx="96" ry="14" fill="#fff" ${pen(2.6)}/>` + toastOf(187, 212, 1.45, true),
      guess: {
        throw: () => pic("trash-can", 0, 18, 92) + at(-10, -34, 0.62, toastOf(0, 0, 1, true), -14),
        pick: () => toastOf(-10, 4, 1, true) + at(28, 18, 0.56, pic("hand", 0, 0, 100), -30) + mold([[36, -34, 7]]) + `<path d="M12 -12 q8 -18 18 -20" stroke="${GOLD}" stroke-width="3.6" stroke-dasharray="2 7" stroke-linecap="round" fill="none"/>`,
        wash: () => tapOf(-4, -30, 0.92, true) + toastOf(6, 28, 0.72, true),
      },
      reveal: () => toastOf(80, 74, 1.2, true) + move("ex-pop", lensOf(110, 72, 0.86, mold([[-10, -8, 9], [12, 8, 10], [10, -14, 6]])), 0.4) + move("ex-show", arrow(182, 78, 208, 78), 1.1) + move("ex-pop", pic("trash-can", 278, 82, 108), 1.3) + move("ex-slide", at(266, 34, 0.5, toastOf(0, 0, 1, true), -14), 1.5, -30, -20),
    },
    puppy: {
      stage: () => ground(256) + passerBy(112, 206, 1.12) + says(200, 176, 84, 62, pic("dog", 0, 0, 52), -1) + child("me", 294, 206, 1.05, { mood: "worry" }),
      guess: {
        mom: () => runner(-22, 8, 0.84) + pic("mom", 28, -10, 72),
        follow: () => passerBy(20, -8, 0.92) + child("me", -28, 8, 0.8, { mood: "smile", r: [30, 22] }) + arrow(30, 58, 48, 58, 4),
        car: () => sideCar(0, 14, 0.82, false, at(-22, -14, 0.5, headOf("me", "smile"))) + at(12, -2, 0.4, `<circle r="17" fill="${SKIN}" ${pen()}/><path d="M-18 0 C-20 -26 20 -26 18 0 C10 -11 -10 -11 -18 0Z" fill="#6b4a38" ${pen(2.2)}/><circle cx="4" cy="4" r="2" fill="#4a3a32"/><circle cx="12" cy="4" r="2" fill="#4a3a32"/>`),
      },
      reveal: () => ground(126) + passerBy(58, 66, 0.98) + move("ex-show", says(112, 34, 52, 40, pic("dog", 0, 0, 30) + no(0, 0, 17), -1), 0) + move("ex-slide", child("me", 222, 60, 1.08, { mood: "shout", run: true, l: [-26, 10], r: [26, 10], tilt: 10 }), 0.4, -90) + pic("mom", 312, 68, 104),
    },
    harvest: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#cdeaf7"/><path d="M-20 260 L70 166 L150 240 L236 158 L400 260Z" fill="#8fc48a" ${pen(2.4)}/>` + pic("sun", 312, 168, 54) + ground(248) + pic("rice-plant", 60, 240, 82) + pic("rice-plant", 312, 240, 82) + pic("thatched-hut", 186, 224, 96),
      guess: { dance: () => amisDance(0, -10, 0.74), couplets: () => strip(-23, 0, 32, 116, "歡歡喜喜") + strip(23, 0, 32, 116, "平平安安"), lantern: () => pic("lantern", 26, 16, 62) + child("me", -22, -8, 1, { mood: "happy", r: [28, 10] }) + `<path d="M8 2 L28 -10" ${pen(3)}/>` },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#cdeaf7"/><path d="M-20 116 L70 24 L150 96 L236 14 L400 116Z" fill="#8fc48a" ${pen(2.4)}/>` + ground(112) + [-2, -1, 0, 1, 2].map((k) => move("ex-sway", amis(187 + k * 56, 70, 1, [-28, 32], [28, 32], k % 2 === 0), 0)).join(""),
    },
    tomb: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#dcecf5"/>` + ground(240) + pic("tree", 66, 206, 92) + child("me", 144, 208, 1) + grannyUp(214, 200, 1.12, false) + child("mei", 282, 208, 1) + pic("bouquet", 330, 236, 56),
      guess: { sweep: () => sweepers(0, 0, 1), moon: () => wash("#56689a") + `<circle cx="16" cy="-32" r="24" fill="#ffe27a" stroke="${GOLD}" stroke-width="2.6"/>` + child("me", -22, -2, 0.86, { mood: "happy", r: [22, 6] }) + pic("mooncake", 24, 42, 48), boat: () => pic("dragon-boat", 0, 0, 106) },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#dcecf5"/>` + ground(118) + tombOf(187, 86, 1.36) + child("me", 86, 62, 1.02, { l: [-14, 32], r: [22, 34] }) + move("ex-sway", at(122, 104, 0.6, pic("broom", 0, 0, 100)), 0) + grannyUp(306, 62, 1.05, false) + move("ex-pop", pic("bouquet", 254, 116, 50), 0.8),
    },
    vegtrip: {
      guess: { farm: () => pic("vegetable-garden", 0, 14, 104) + pic("farmer", 0, -30, 68), truck: () => vegTruck(0, 0, 106), market: () => pic("market", 0, 0, 108), table: () => pic("dining-table", 0, 0, 108) },
      reveal: () => [(x) => pic("farmer", x, 74, 82), (x) => vegTruck(x, 78, 82), (x) => pic("market", x, 76, 82), (x) => pic("dining-table", x, 78, 82)].map((draw, i) => move("ex-pop", draw(58 + i * 86), i * 0.6) + (i < 3 ? move("ex-show", arrow(94 + i * 86, 130, 110 + i * 86, 130, 4), 0.4 + i * 0.6) : "")).join(""),
    },
    quakestreet: {
      stage: () => `<rect x="-400" y="264" width="1200" height="100" fill="#dcd3c4"/>` + `<g class="ex-shake">${pic("building", 88, 206, 132)}${at(206, 160, 1, shopBoard(0, 0, 0.86))}${pic("shop", 210, 226, 84)}</g>` + child("me", 308, 214, 0.9, { mood: "worry" }) + wobble(30, 176, -1) + wobble(150, 176, 1) + wobble(262, 176, 1),
      guess: {
        open: () => `<rect x="-60" y="-70" width="120" height="110" fill="#cdeaf7"/><rect x="-60" y="22" width="120" height="60" fill="#bfe0ae"/>` + ducks(0, 14, 1.06),
        wall: () => pic("brick-wall", 14, -8, 92) + ducks(-24, 30, 0.86),
        sign: () => shopBoard(0, -36, 1.05) + `<path d="M-46 -64 H46" ${pen(6)}/>` + ducks(0, 28, 0.94),
      },
      reveal: () => `<rect x="-400" y="118" width="1200" height="100" fill="#bfe0ae"/>` + `<g class="ex-shake">${pic("building", 58, 68, 100)}${shopBoard(136, 34, 0.72)}</g>` + move("ex-slide", at(142, 100, 0.8, `<path d="M-12 -7 L10 -9 L13 7 L-9 9Z" fill="#c97b54" ${pen(2.4)}/><path d="M20 8 l9 -3 3 8 -10 2z" fill="#c97b54" ${pen(2)}/>`, 20), 0.3, 0, -54) + move("ex-slide", ducks(282, 92, 1.2), 0.2, -70),
    },
    blackout: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#3b4263"/>` + at(92, 150, 1, `<path d="M0 -20 V4" stroke="#8b92b0" stroke-width="4"/><path d="M-26 22 C-24 4 24 4 26 22Z" fill="#6b7396" stroke="#262b45" stroke-width="2.6"/><circle cy="26" r="9" fill="#8b92b0" stroke="#262b45" stroke-width="2.4"/>`) + child("me", 196, 208, 1.2, { mood: "worry", l: [-24, 20], r: [24, 20] }) + at(306, 196, 1, `<rect x="-32" y="-32" width="64" height="56" rx="5" fill="#53608f" stroke="#262b45" stroke-width="3"/><path d="M0 -32 V24 M-32 -4 H32" stroke="#262b45" stroke-width="3"/>`) + moonOf("thin", 322, 180, 8),
      guess: { torch: () => pic("flashlight", 0, 0, 106), candle: () => pic("candle", 0, 0, 104), match: () => pic("matches", 0, 0, 104) },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#3b4263"/><path d="M146 74 L352 10 V140Z" fill="#fff3b8" opacity=".85"/>` + child("me", 70, 60, 1.14, { mood: "happy", r: [28, 14] }) + at(126, 76, 1, `<rect x="-24" y="-8" width="30" height="16" rx="4" fill="#f0a02b" ${pen(2.4)}/><path d="M6 -8 L20 -14 V14 L6 8Z" fill="#5b9fe0" ${pen(2.4)}/>`) + move("ex-show", pic("cat", 262, 84, 78), 0.6),
    },
    onfire: {
      stage: () => ground(258) + child("me", 187, 202, 1.4, { mood: "scared", l: [-28, 14], r: [28, 14] }) + flame(208, 250, 1.1) + bang(258, 180, 1) + bang(116, 180, 1),
      guess: {
        roll: () => `<rect x="-60" y="38" width="120" height="40" fill="#d6ecc6"/>` + lyingKid(-6, 4, 0.92) + flame(18, 28, 0.62) + `<path d="M-34 -14 q30 -28 62 -4 M28 -32 l1 15 -15 -1 M36 48 q-30 14 -62 2 M-26 60 l-1 -11 13 -1" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
        run: () => dash(-48, 0, 1, 0.8) + child("me", 4, -20, 1.02, { mood: "scared", run: true, l: [-24, 8], r: [24, 8], tilt: 10 }) + flame(-14, 22, 1.25) + flame(-24, 4, 0.8),
        blow: () => child("me", 0, -14, 1.14, { mood: "shout", l: [-20, 36], r: [24, 30] }) + flame(38, 24, 0.95) + `<path d="M16 -8 L27 2 M10 0 L24 12" stroke="#6bb3e0" stroke-width="4" stroke-linecap="round"/>`,
      },
      reveal: () => ground(128) + child("me", 66, 60, 1.06, { mood: "calm", l: [-19, 37], r: [19, 37] }) + flame(84, 96, 0.7) + arrow(102, 76, 118, 76, 5) + move("ex-pop", child("me", 158, 60, 1.06, { mood: "calm" }) + at(158, 60, 1.06, twice("M-11 24 L-24 12 L-8 2 M11 24 L24 12 L8 2", SKIN, 11, 6.6)), 0.6) + move("ex-show", arrow(196, 76, 212, 76, 5), 1.1) + move("ex-pop", lyingKid(276, 94, 0.98) + `<path d="M248 60 q28 -24 58 -4 M306 42 l2 15 -14 -1" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 1.3),
    },
    drown: {
      stage: () => `<rect x="-400" y="100" width="1200" height="400" fill="#e3f4ea"/>` + inWaterKid(258, 214, 1.1) + waterLine(232) + `<path d="M-20 232 H150 L128 330 H-20Z" fill="#cfe6b4" ${pen(2.6)}/>` + child("me", 92, 176, 1, { mood: "worry", r: [26, 14] }) + bang(312, 182, 1),
      guess: {
        shout: () => calls(-22, -2, 0.98) + loud(-2, 6, 1, 0.8) + pic("mom", 34, -22, 48) + pic("dad", 34, 26, 48),
        jump: () => waterLine(30) + child("me", -4, -28, 1, { mood: "calm", l: [-22, -8], r: [22, -8], run: true, tilt: 24 }) + drops([[-30, 26], [24, 24], [36, 18]]) + arrow(34, -30, 34, 4, 5),
        leave: () => `<svg x="-54" y="-67" width="108" height="134" viewBox="-54 -67 108 134">${inWaterKid(32, 12, 0.62)}${waterLine(22)}<path d="M-80 22 H8 L0 90 H-80Z" fill="#cfe6b4" ${pen(2.4)}/></svg>` + looksAway(-26, -18, 0.86),
      },
      reveal: () => `<rect x="-400" y="-300" width="1200" height="900" fill="#e3f4ea"/>` + inWaterKid(312, 74, 0.9) + waterLine(92) + `<path d="M-20 92 H232 L214 190 H-20Z" fill="#cfe6b4" ${pen(2.6)}/>` + calls(58, 38, 0.92) + loud(78, 46, 1, 1) + move("ex-slide", pic("lifeguard", 178, 50, 92), 0.6, -40) + move("ex-pop", label("119", 58, 130, 26, "#d94a3d"), 1.1),
    },
    atm: {
      stage: () => atmOf(150, 214, 1.18) + at(150, 214, 1.18, `<path d="M-22 32 H22 V58 H-22Z" fill="#f2a0a0" ${pen(2.4)}/><circle cy="46" r="7" fill="#fde8e4" ${pen(1.8)}/>`) + pic("mom", 268, 208, 118),
      guess: { saved: () => pic("bank", 0, 14, 104) + billOf(-20, -46, 0.72, -10) + arrow(12, -52, 12, -28, 5), gift: () => atmOf(-10, 0, 0.98) + pic("gift", 22, 26, 62), print: () => atmOf(-12, 0, 0.94) + billOf(18, 38, 1, -8) + pic("pencil", 34, 6, 46) },
      reveal: () => pic("mom", 54, 72, 88) + move("ex-slide", billOf(118, 76, 0.86), 0.2, -40) + move("ex-show", arrow(146, 76, 164, 76, 5), 0.6) + move("ex-pop", pic("bank", 214, 72, 94), 0.7) + move("ex-show", arrow(264, 76, 280, 76, 5), 1.3) + move("ex-pop", atmOf(322, 74, 0.8), 1.5),
    },
    tapwater: {
      stage: () => asksWhat(tapOf(262, 206, 1.55, true)),
      guess: { river: () => pic("river", 0, -33, 64) + damOf(0, 34, 0.98), fridge: () => pic("fridge", 0, 0, 106), tap: () => tapOf(2, -2, 1.1, false) + pic("wand", 26, 36, 50) + `<path d="M-34 24 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z M34 -44 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="${GOLD}"/>` },
      reveal: () => pic("river", 60, 40, 72) + damOf(60, 112, 0.84) + move("ex-show", arrow(112, 80, 132, 80), 0.4) + move("ex-pop", cleanPlant(184, 80, 1.02), 0.6) + move("ex-show", arrow(232, 80, 252, 80), 1.2) + move("ex-pop", pic("house", 304, 58, 84) + tapOf(322, 116, 0.56, true), 1.4),
    },
    burn: {
      stage: () => pic("pot", 268, 210, 130) + redHand(136, 218, 112) + ouchLines(136, 166, 1.3),
      guess: { water: () => redHand(12, 30, 72) + tapOf(-4, -34, 0.94, true) + drops([[-12, 52], [34, 50]]), paste: () => redHand(-14, 16, 82) + at(24, -30, 0.62, pic("toothpaste", 0, 0, 100), 0) + `<path d="M-22 26 q8 -9 16 0 t16 0" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-22 26 q8 -9 16 0 t16 0" stroke="#8fc3ea" stroke-width="2.6" fill="none" stroke-linecap="round"/>`, wrap: () => redHand(0, 0, 100) + [[-20, 8, 26, 14], [-20, 20, 26, 26], [-20, 32, 24, 37]].map(([a, b, c, d]) => twice(`M${a} ${b} L${c} ${d}`, "#fff", 13, 9)).join("") },
      reveal: () => redHand(98, 104, 80) + tapOf(80, 40, 1.1, true) + drops([[70, 128], [124, 126]]) + move("ex-pop", at(204, 76, 1, `<circle r="36" fill="#fff" ${pen(3.4)}/><path d="M0 0 V-25 A25 25 0 0 1 25 0Z" fill="${GOLD}"/><path d="M0 -30 V-25 M30 0 H25 M0 30 V25 M-30 0 H-25" ${pen(3)}/>${label("15 分", 0, 23, 15)}`), 0.6) + move("ex-pop", pic("mom", 306, 72, 100), 1.2),
    },
  });

  // STEAM，40 題 (TY, 2026-12-25: 「探險家也再找題目 可以往steam想」).
  const WOOD = "#e0a86c";
  const room = (floor) => `<rect x="-400" y="-300" width="1200" height="${floor + 300}" fill="#fdf3e2"/><rect x="-400" y="${floor}" width="1200" height="400" fill="#f0d9b5"/><path d="M-400 ${floor} H800" ${pen(2.4)}/>`;
  const tick = (x, y, s) => at(x, y, s, `<path d="M-13 1 L-4 10 L14 -10" stroke="#4fb58a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  // A bottle that is wide, slim or pointed at the foot, with juice in it.
  const BOTTLES = {
    wide: ["M-9 -58 H9 V-34 C12 -14 42 6 42 46 Q42 60 28 60 H-28 Q-42 60 -42 46 C-42 6 -12 -14 -9 -34Z", "M-37 22 H37 Q42 34 42 46 Q42 60 28 60 H-28 Q-42 60 -42 46 Q-42 34 -37 22Z"],
    slim: ["M-8 -96 H8 V-74 C9 -66 17 -64 17 -52 V50 Q17 60 9 60 H-9 Q-17 60 -17 50 V-52 C-17 -64 -9 -66 -8 -74Z", "M-17 -26 H17 V50 Q17 60 9 60 H-9 Q-17 60 -17 50Z"],
    point: ["M-9 -58 H9 V-42 C18 -36 38 -28 36 -14 C34 16 12 34 8 60 H-8 C-12 34 -34 16 -36 -14 C-38 -28 -18 -36 -9 -42Z", "M-36 -10 H36 C32 16 12 34 8 60 H-8 C-12 34 -32 16 -36 -10Z"],
  };
  const bottleOf = (x, y, s, kind, turn) => at(x, y, s, `<path d="${BOTTLES[kind][0]}" fill="#eaf6fc"/><path d="${BOTTLES[kind][1]}" fill="#f9b25e"/><path d="${BOTTLES[kind][0]}" fill="none" ${pen(3.2)}/><rect x="-12" y="${kind === "slim" ? -108 : -70}" width="24" height="14" rx="4" fill="#5b9fe0" ${pen(2.6)}/>`, turn);
  // A little cart on round, square or three-cornered wheels.
  const wheelOf = (x, y, r, kind) => at(x, y, 1, `${{ round: `<circle r="${r}"`, square: `<rect x="${-r * 0.92}" y="${-r * 0.92}" width="${r * 1.84}" height="${r * 1.84}" rx="2"`, tri: `<path d="M0 ${-r * 1.1} L${r * 1.15} ${r * 0.92} H${-r * 1.15}Z"` }[kind]} fill="#8d99a8" ${pen(3)}/><circle r="${r * 0.28}" fill="#fff" ${pen(1.8)}/>`);
  const cartOf = (x, y, s, kind, turn) => at(x, y, s, `<path d="M-46 -26 H46 L40 6 H-40Z" fill="${RED}" ${pen(3)}/>${pic("bear", 0, -40, 48)}<path d="M-46 -26 H46 L43 -10 H-43Z" fill="${RED}" ${pen(3)}/>${kind ? wheelOf(-24, 17, 15, kind) + wheelOf(24, 17, 15, kind) : ""}`, turn);
  const RAINS = [[-62, -40], [-38, -58], [-14, -44], [10, -60], [34, -46], [58, -58]];
  const rainOn = (x, y) => drops(RAINS.map(([a, b]) => [x + a, y + b]));
  // Two posts and a roof of some stuff; wet: it drips on the bear.
  const shelter = (x, y, s, roof, wet) => at(x, y, s, `<path d="M-40 -10 V44 M40 -10 V44" ${pen(5)}/>${pic("bear", 0, 22, 50)}${wet ? drops([[-24, 8], [0, 0], [24, 10]]) : ""}${roof}`);
  const ROOFS = {
    plastic: `<path d="M-50 -6 L0 -34 L50 -6 L44 4 L0 -20 L-44 4Z" fill="#6bb3e0" ${pen(2.8)}/><path d="M-26 -14 L-4 -26" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    tissue: `<path d="M-50 -4 Q-24 -18 0 -30 Q24 -18 50 -4 q-5 9 -12 3 q-6 8 -12 0 q-6 8 -13 -2 q-7 6 -13 -2 q-7 8 -13 2 q-6 8 -12 0 q-8 6 -13 -1Z" fill="#fff" ${pen(2.2)}/>`,
    net: `<path d="M-50 -6 L0 -34 L50 -6 L44 4 L0 -20 L-44 4Z" fill="none" ${pen(2.6)}/><path d="M-40 -11 L-34 -1 M-28 -18 L-20 -8 M-14 -26 L-8 -15 M14 -26 L8 -15 M28 -18 L20 -8 M40 -11 L34 -1 M-46 -1 L0 -27 L46 -1" ${pen(1.8)} fill="none"/>`,
  };
  // The light of a torch, strong or weak, on the picture of the torch.
  const torchOf = (x, y, w, light) => `<path d="M${x + w * 0.24} ${y - w * 0.16} L${x + w * 1.2} ${y - w * 0.5} V${y + w * 0.36} L${x + w * 0.3} ${y + w * 0.1}Z" fill="#ffe27a" opacity="${light}"/>` + at(x, y, w / 100, twice("M-34 16 L16 -6", BLUE, 24, 18) + `<path d="M12 -20 L36 -30 L46 -2 L24 10Z" fill="${YELLOW}" ${pen(3)}/><rect x="-16" y="-8" width="14" height="9" rx="4" fill="${RED}" ${pen(2)}/>`);
  const powerOf = (x, y, s, full) => at(x, y, s, `<rect x="-22" y="-34" width="44" height="72" rx="8" fill="#fff" ${pen(3)}/><rect x="-10" y="-44" width="20" height="11" rx="3" fill="#8d99a8" ${pen(2.6)}/>${[0, 1, 2].map((i) => `<rect x="-15" y="${19 - i * 21}" width="30" height="14" rx="3" fill="${i < full ? (full === 1 ? RED : "#7cc06a") : "#e7eaee"}"/>`).join("")}`);
  // The sweeping robot seen from the side.
  const sweeper = (x, y, s, turn) => at(x, y, s, `<path d="M-36 6 Q-36 -14 0 -14 Q36 -14 36 6 Q36 12 30 12 H-30 Q-36 12 -36 6Z" fill="#6bb3e0" ${pen(3)}/><circle cx="-10" cy="-2" r="2.600" fill="#4a3a32"/><circle cx="10" cy="-2" r="2.600" fill="#4a3a32"/><path d="M-5 4 q5 4 10 0" ${pen(2)} fill="none"/><rect x="-9" y="-21" width="18" height="8" rx="4" fill="${YELLOW}" ${pen(2.2)}/><path d="M-32 16 l-8 4 M32 16 l8 4" ${pen(2.6)}/>`, turn);
  const wallAt = (x, top, bottom) => `<rect x="${x}" y="${top}" width="26" height="${bottom - top}" fill="#f3b48f" ${pen(3)}/><path d="M${x} ${top + 22} h26 M${x} ${top + 44} h26 M${x} ${top + 66} h26 M${x + 13} ${top} v22 M${x + 13} ${top + 44} v22" ${pen(1.8)}/>`;
  const nailIn = (x, y, s, out) => at(x, y, s, `<path d="M0 ${-out} V6" stroke="${LINE}" stroke-width="5.500"/><path d="M0 ${-out} V6" stroke="#b9c3d0" stroke-width="2.600"/><path d="M-7 ${-out} H7" ${pen(4.4)}/><rect x="-60" y="4" width="120" height="24" rx="4" fill="${WOOD}" ${pen(3)}/><path d="M-46 13 h34 M10 19 h36" stroke="#c98d5b" stroke-width="2.4" stroke-linecap="round"/>`);
  // A steel beam, and a house that is still being built.
  const beam = (x, y, s) => at(x, y, s, `<path d="M-30 -9 H30 V-3 H5 V4 H30 V10 H-30 V4 H-5 V-3 H-30Z" fill="#8d99a8" ${pen(2.4)}/>`);
  const tallHouse = (x, y, s) => at(x, y, s, `<rect x="-32" y="-60" width="64" height="120" fill="#fff6e6" ${pen(3)}/><path d="M-32 -30 H32 M-32 0 H32 M-32 30 H32 M0 -60 V30" ${pen(2.4)}/><rect x="-10" y="38" width="20" height="22" fill="#b8683f" ${pen(2.2)}/>`);
  // Hands making a bird, and its shadow.
  const birdHands = (x, y, s, fill, line) => at(x, y, s, [-1, 1].map((d) => `<g transform="scale(${d} 1)"><path d="M2 20 C6 6 22 -22 44 -30 Q54 -32 52 -23 Q62 -22 57 -12 Q64 -8 57 0 Q60 7 50 10 C36 20 18 26 2 20Z" fill="${fill}" ${line ? pen(2.6) : ""}/>${line ? `<path d="M52 -23 L28 -4 M57 -12 L31 4 M57 0 L33 11" ${pen(1.8)} fill="none"/>` : ""}</g>`).join("") + [-1, 1].map((d) => `<g transform="scale(${d} 1)"><path d="M4 18 C-2 8 -14 -6 -12 -17 Q-7 -25 -1 -16 C1 -6 8 4 15 9Z" fill="${fill}" ${line ? pen(2.6) : ""}/></g>`).join(""));
  const tinOf = (x, y, s, inside) => at(x, y, s, `<path d="M-30 -34 V32 a30 9 0 0 0 60 0 V-34Z" fill="#e4ebf2" ${pen(3)}/><ellipse cy="-34" rx="30" ry="9" fill="#c3ced9" ${pen(3)}/><path d="M-24 -14 H24 V28 Q0 36 -24 28Z" fill="#fff" opacity=".85"/>${inside || ""}<path d="M-33 -46 H33 V-32 H-33Z" fill="${BLUE}" ${pen(2.8)}/>`);
  const beansIn = (y) => [[-14, 0], [-2, -5], [10, 1], [-8, 10], [5, 11], [16, 10], [-18, 13]].map(([a, b]) => `<ellipse cx="${a}" cy="${y + b}" rx="6.500" ry="5" fill="#c0504a" ${pen(1.6)}/>`).join("");
  const sounds = (x, y, s) => loud(x + 40 * s, y, 1, s) + loud(x - 40 * s, y, -1, s);
  const cupOf = (x, y, s, fill) => at(x, y, s, `<path d="M-24 -10 H24 L20 32 a5 5 0 0 1 -5 4 H-15 a5 5 0 0 1 -5 -4Z" fill="${fill || "#d3e6c4"}"/><path d="M-28 -36 L-21 32 a6 6 0 0 0 6 5 H15 a6 6 0 0 0 6 -5 L28 -36" fill="none" ${pen(3)}/>`);
  // Frames of sticks with a pin at each corner; lean: pushed over.
  const FRAMES = {
    tri: [[-36, 32], [36, 32], [0, -32]], square: [[-32, 32], [32, 32], [32, -32], [-32, -32]], five: [[-24, 34], [24, 34], [38, -8], [0, -38], [-38, -8]],
  };
  function frameOf(x, y, s, kind, lean) {
    const spots = FRAMES[kind].map(([a, b]) => [lean ? round(a + (32 - b) * 0.5) : a, lean ? round(b + (32 - b) * 0.2) : b]);
    const d = `M${spots.map((p) => p.join(" ")).join(" L")}Z`;
    return at(x, y, s, `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="13" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${WOOD}" stroke-width="7.500" stroke-linejoin="round"/>${spots.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6" fill="#dfe5ec" ${pen(2)}/>`).join("")}`);
  }
  const pushHand = (x, y, s) => at(x, y, s, `<g transform="scale(-1 1)">${pic("hand", 0, 0, 60)}</g>`);
  // A paper bridge between two piles of books, with a toy car on it.
  function paperBridge(x, y, s, how) {
    const pile = (d) => [0, 1, 2].map((i) => `<rect x="${d * 58 - 24}" y="${6 + i * 13}" width="48" height="13" rx="2" fill="${[RED, "#8fc3ea", "#9fd48d"][i]}" ${pen(2.4)}/>`).join("");
    const zig = [0, 1, 2, 3, 4, 5, 6].map((k) => [k * 11, round(5 - k * 3 - (k % 2) * 17)]);
    const paper = how === "fold" ? zig.slice(0, 6).map(([a, b], k) => `<path d="M${-82 + a} ${b} H${20 + a} L${20 + zig[k + 1][0]} ${zig[k + 1][1]} H${-82 + zig[k + 1][0]}Z" fill="${k % 2 ? "#8fb9d8" : "#dceefa"}" ${pen(1.6)}/>`).reverse().join("") + `<path d="M${zig.map(([a, b]) => `${20 + a} ${b}`).join(" L")}" ${pen(3.4)} fill="none"/>`
      : how === "flat" ? `<path d="M-76 4 H48 L74 -16 H-50Z" fill="#fff" ${pen(2.4)}/>`
        : how !== "sag" ? "" : `<path d="M-76 4 H-42 Q-14 8 -8 40 Q2 10 28 4 H50 L74 -14 H50 Q24 -8 12 26 Q8 -10 -20 -14 H-52Z" fill="#fff" ${pen(2.4)}/>`;
    return at(x, y, s, pile(-1) + pile(1) + paper);
  }
  // The flagpole with its rope; h: how high the flag is.
  const poleOf = (x, y, s, h, rope) => at(x, y, s, `<path d="M0 60 V-62" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M0 60 V-62" stroke="#dfe5ec" stroke-width="4.600" stroke-linecap="round"/><circle cx="0" cy="-64" r="8" fill="${GOLD}" ${pen(2.4)}/><path d="M7 -62 Q12 -60 12 -54 V48 Q12 54 0 54 Q-12 54 -12 48 V-54 Q-12 -60 -7 -62" ${pen(2.2)} fill="none"/><path d="M-12 ${h} H-62 L-52 ${h + 17} L-62 ${h + 34} H-12Z" fill="#7cc06a" ${pen(2.8)}/>${heart(-32, h + 17, 0.8)}${rope || ""}`);
  // The propeller plane that a rubber band drives; twisted or slack.
  const TWISTED = Array.from({ length: 9 }, (_, i) => `<ellipse cx="${-32 + i * 8}" cy="13" rx="5" ry="6" fill="none" stroke="#e8745a" stroke-width="3"/>`).join("");
  const bandPlane = (x, y, s, spins) => at(x, y, s, `<path d="M-62 0 H50" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path d="M-62 0 H50" stroke="${WOOD}" stroke-width="5.500" stroke-linecap="round"/><path d="M-22 -4 L-8 -30 H18 L10 -4Z" fill="#8fc3ea" ${pen(2.6)}/><path d="M-62 -2 L-72 -24 H-54 L-46 -2Z" fill="#8fc3ea" ${pen(2.6)}/><path d="M-40 2 V13 M42 2 V13" ${pen(3)}/>${spins === "slack" ? '<path d="M-40 13 Q0 26 42 13" stroke="#e8745a" stroke-width="3" fill="none"/>' : TWISTED}<circle cx="54" cy="0" r="6" fill="${GOLD}" ${pen(2.4)}/>${spins === true ? `<ellipse cx="60" cy="0" rx="9" ry="38" fill="#f9d04b" opacity=".55"/><path d="M70 -34 q12 12 8 28 M70 34 q12 -12 8 -28" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<path d="M60 0 C52 -14 56 -34 60 -38 C68 -32 68 -14 60 0 C52 14 56 34 60 38 C68 32 68 14 60 0Z" fill="${YELLOW}" ${pen(2.6)}/>`}`);
  // A bear on a parachute, bigger, smaller or with a big tear.
  function bearChute(x, y, w, torn) {
    const k = w / 48;
    const cloth = torn ? `<path d="M-48 -18 C-47 -50 -24 -58 -12 -56 L-4 -40 L-12 -30 L0 -18 Q-20 -26 -48 -18Z M48 -18 C47 -48 28 -58 16 -56 L10 -42 L20 -34 L14 -19 Q32 -26 48 -18Z" fill="${RED}" ${pen(2.6 / k)}/>`
      : `<path d="M-48 -18 C-46 -66 46 -66 48 -18 Q32 -26 16 -14 Q0 -24 -16 -14 Q-32 -26 -48 -18Z" fill="${RED}" ${pen(2.6 / k)}/><path d="M-16 -14 C-18 -36 -10 -52 0 -54 C10 -52 18 -36 16 -14 Q0 -24 -16 -14Z" fill="#fff" ${pen(2 / k)}/>`;
    return `<path d="M${x - w} ${round(y - 18 * k)} L${x - 8} ${y + 40} M${x + w} ${round(y - 18 * k)} L${x + 8} ${y + 40}" ${pen(2)}/>` + at(x, y, k, cloth) + pic("bear", x, y + 58, 46);
  }
  const glassCup = (x, y, s) => at(x, y, s, `<path d="M-22 -30 L-17 28 a6 6 0 0 0 6 5 H11 a6 6 0 0 0 6 -5 L22 -30Z" fill="#e2f3fb" ${pen(3)}/><path d="M-12 -18 L-9 18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`);
  const WRAPS = {
    bubble: `<rect x="-44" y="-40" width="88" height="84" rx="16" fill="#d9f0fd" opacity=".3" ${pen(2.8)}/>${[-30, -10, 10, 30].flatMap((a) => [-26, -8, 10, 28].map((b) => `<circle cx="${a}" cy="${b}" r="8" fill="#fff" fill-opacity=".35" stroke="#6bb3e0" stroke-width="2.200"/>`)).join("")}`,
    paper: `<path d="M-40 -8 L36 -24 L44 26 L-34 42Z" fill="#f7a1bd" opacity=".9" ${pen(2.6)}/>`,
    bag: `<path d="M-34 -34 H-20 V-14 Q0 -4 20 -14 V-34 H34 L40 44 H-40Z" fill="#fbd3df" opacity=".6"/><path d="M-34 -34 H-20 V-14 Q0 -4 20 -14 V-34 H34 L40 44 H-40Z" fill="none" ${pen(2.6)}/>`,
  };
  const wrapOf = (x, y, s, how) => at(x, y, s, glassCup(0, 2, 0.98) + WRAPS[how]);
  // The robot at work in the garden, one step after the other.
  const soilOf = (x, y, w, how) => `<path d="M${x - w} ${y} ${how === "hole" ? `H${x - 15} Q${x - 12} ${y + 19} ${x} ${y + 19} Q${x + 12} ${y + 19} ${x + 15} ${y}` : how === "mound" ? `H${x - 14} Q${x + 6} ${y - 20} ${x + 26} ${y}` : ""} H${x + w} V${y + 60} H${x - w}Z" fill="#b98a62" ${pen(2.6)}/>`;
  const GARDEN = {
    dig: () => soilOf(4, 36, 76, "hole") + pic("robot", -30, 2, 68) + at(16, 20, 1, pic("shovel", 0, 0, 58), 4),
    seed: () => soilOf(4, 36, 76, "hole") + pic("robot", -30, 2, 68) + [[4, 12], [9, 28], [-1, 44]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="5" ry="7" fill="${YELLOW}" ${pen(2)}/>`).join("") + arrow(26, 4, 26, 26, 4),
    cover: () => soilOf(0, 34, 70, "mound") + pic("robot", -31, 2, 68) + at(24, 0, 1, pic("shovel", 0, 0, 50), 60) + [[6, 10], [14, 14], [-2, 14]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.600" fill="#b98a62" ${pen(1.4)}/>`).join(""),
    water: () => soilOf(0, 38, 70, "mound") + pic("robot", -31, 6, 66) + at(24, -14, 1, `<path d="M-6 -10 H18 V12 H-6Z" fill="#7cc06a" ${pen(2.6)}/><path d="M-6 6 L-20 -4 M-24 -8 L-16 -2 M18 -6 q10 0 10 8 t-10 8" ${pen(3)} fill="none"/>`, -14) + drops([[0, 2], [-6, 14], [6, 14]]),
  };
  const doorAuto = (x, y, s, open) => at(x, y, s, `<rect x="-58" y="-52" width="116" height="108" rx="4" fill="#8d99a8" ${pen(3)}/><rect x="-50" y="-38" width="100" height="94" fill="${open ? "#fff3d6" : "#d8effa"}"/>${open ? `<rect x="-50" y="-38" width="18" height="94" fill="#d8effa" ${pen(2.4)}/><rect x="32" y="-38" width="18" height="94" fill="#d8effa" ${pen(2.4)}/>` : `<path d="M0 -38 V56" ${pen(3)}/><rect x="-50" y="-38" width="100" height="94" fill="none" ${pen(2.4)}/><path d="M-36 -20 L-22 -32 M14 -20 L28 -32" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`}<rect x="-13" y="-62" width="26" height="15" rx="6" fill="#4a4a55" ${pen(2.4)}/><circle cy="-54" r="4" fill="${RED}"/>`);
  const seeing = (x, y, h, w) => `<path d="M${x} ${y} L${x - w} ${y + h} H${x + w}Z" fill="#f9d04b" opacity=".45"/>`;
  const BARS = [[-24, 4], [-17, 2], [-12, 5], [-4, 2], [1, 3], [7, 6], [16, 2], [21, 4]];
  const codeOf = (x, y, s) => at(x, y, s, `<rect x="-32" y="-22" width="64" height="44" rx="4" fill="#fff" ${pen(2.4)}/>${BARS.map(([a, w]) => `<rect x="${a}" y="-15" width="${w}" height="30" fill="#3d3d46"/>`).join("")}`);
  const snackBox = (x, y, s, mark) => at(x, y, s, `<rect x="-36" y="-48" width="72" height="96" rx="6" fill="#f9b25e" ${pen(3)}/>${pic("bear", 0, -20, 50)}${mark || pic("cookie", 0, 26, 38)}`);
  const scanner = (x, y, s) => at(x, y, s, `<path d="M-22 -16 H16 Q24 -16 24 -6 Q24 4 16 4 H4 L10 30 H-6 L-10 4 H-22Z" fill="#8d99a8" ${pen(2.8)}/><path d="M-22 -11 V-1" stroke="${RED}" stroke-width="5" stroke-linecap="round"/>`);
  // A house with a solar panel on its roof.
  const sunHouse = (x, y, s, lit) => at(x, y, s, `<rect x="-46" y="-8" width="92" height="58" fill="#fff6e6" ${pen(3)}/><path d="M-60 -6 L-28 -48 H52 L60 -6Z" fill="${CLAY}" ${pen(3)}/><path d="M-38 -13 L-18 -41 H36 L41 -13Z" fill="#3f6fb0" ${pen(2.6)}/><path d="M-28 -27 H38 M-13 -13 L0 -41 M14 -13 L18 -41" stroke="#bfe0f6" stroke-width="2.4"/><rect x="-32" y="8" width="26" height="22" fill="${lit ? "#ffe27a" : "#c9d3dd"}" ${pen(2.4)}/><rect x="12" y="8" width="20" height="42" rx="2" fill="#b8683f" ${pen(2.4)}/>`);
  // The big white windmill by the sea.
  const turbine = (x, y, s, turns) => at(x, y, s, `<path d="M-5 74 L-3 -20 H3 L5 74Z" fill="#fff" ${pen(2.6)}/><g transform="translate(0,-22)">${turns ? '<circle r="44" fill="#fff" opacity=".45"/>' : ""}${[0, 120, 240].map((a) => `<path d="M0 0 C-8 -14 -5 -38 0 -46 C5 -36 6 -14 0 0Z" fill="#fff" ${pen(2.4)} transform="rotate(${a + (turns ? 40 : 0)})"/>`).join("")}<circle r="6" fill="#dfe5ec" ${pen(2.4)}/></g>`);
  const starPath = (r) => `M${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI * i) / 5 - Math.PI / 2; const k = i % 2 ? r * 0.45 : r; return `${round(k * Math.cos(a))} ${round(k * Math.sin(a))}`; }).join(" L")}Z`;
  const paperOf = (x, y, w, h, inner) => at(x, y, 1, `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="4" fill="#fff" ${pen(2.6)}/>${inner || ""}`);
  const BLUEWASH = (w, h) => `<path d="M${-w / 2} ${-h / 2 + 6} q${w / 8} -10 ${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0 V${h / 2 - 6} q${-w / 8} 10 ${-w / 4} 0 t${-w / 4} 0 t${-w / 4} 0 t${-w / 4} 0Z" fill="#5fa8e6"/>`;
  // One page of the flip book: the wings up, level or down.
  const flap = (x, y, s, wing) => at(x, y, s, `${[-1, 1].map((d) => `<path d="M${d * 6} -4 Q${d * 22} ${round(wing * 0.5 - 8)} ${d * 42} ${wing} Q${d * 32} ${wing + 12} ${d * 6} 9Z" fill="#5b9fe0" ${pen(2.4)}/>`).join("")}<ellipse rx="11" ry="13" fill="#8fc3ea" ${pen(2.4)}/><circle cx="-4" cy="-3" r="1.800" fill="#4a3a32"/><circle cx="4" cy="-3" r="1.800" fill="#4a3a32"/><path d="M-3 2 L0 7 L3 2Z" fill="${GOLD}" ${pen(1.2)}/>`);
  const flipBook = (x, y, s, inner) => at(x, y, s, `${[12, 8, 4].map((d) => `<rect x="${-50 + d}" y="${-34 + d}" width="100" height="70" rx="3" fill="#fff" ${pen(2)}/>`).join("")}<rect x="-50" y="-34" width="100" height="70" rx="3" fill="#fff" ${pen(2.6)}/><path d="M-42 -34 V36" stroke="${RED}" stroke-width="5"/>${inner}`);
  const sproutSt = (x, y, h) => `<path d="M${x} ${y} C${x - 4} ${y - h * 0.4} ${x + 5} ${y - h * 0.7} ${x} ${y - h}" stroke="${LINE}" stroke-width="7.500" fill="none" stroke-linecap="round"/><path d="M${x} ${y} C${x - 4} ${y - h * 0.4} ${x + 5} ${y - h * 0.7} ${x} ${y - h}" stroke="#eef6da" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${x} ${y - h} C${x - 16} ${y - h - 4} ${x - 14} ${y - h - 16} ${x - 2} ${y - h - 6} C${x + 10} ${y - h - 18} ${x + 16} ${y - h - 4} ${x} ${y - h}Z" fill="#9fd48d" ${pen(2)}/>`;
  const standRuler = (x, y, h) => `<rect x="${x - 10}" y="${y - h}" width="20" height="${h}" rx="3" fill="${YELLOW}" ${pen(2.4)}/>${Array.from({ length: Math.floor(h / 9) }, (_, i) => `<path d="M${x - 10} ${y - 6 - i * 9} h${i % 2 ? 6 : 11}" ${pen(1.8)}/>`).join("")}`;
  const vinegarOf = (x, y, s, turn) => at(x, y, s, `<path d="M-7 -40 H7 V-24 C9 -16 20 -14 20 0 V36 Q20 42 14 42 H-14 Q-20 42 -20 36 V0 C-20 -14 -9 -16 -7 -24Z" fill="#eef7fb" ${pen(2.8)}/><path d="M-18 2 H18 V35 Q18 40 13 40 H-13 Q-18 40 -18 35Z" fill="#fbf3cf"/><rect x="-15" y="10" width="30" height="20" rx="3" fill="#fff" ${pen(1.8)}/>${label("醋", 0, 26, 15, "#4a3a2e")}`, turn);
  const powderSpoon = (x, y, s) => at(x, y, s, `<path d="M10 0 H46" ${pen(6)}/><path d="M-18 -4 H14 Q12 10 -2 10 Q-16 10 -18 -4Z" fill="#dfe5ec" ${pen(2.6)}/><path d="M-15 -4 Q-2 -22 11 -4Z" fill="#fff" ${pen(2)}/>`);
  const froth = (x, y, s) => at(x, y, s, [[-26, 0, 11], [-10, -8, 13], [8, -4, 12], [25, 1, 11], [-18, -20, 9], [0, -24, 11], [18, -18, 9], [6, -40, 7], [-10, -42, 5], [22, -38, 5]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="#8fc9ee" stroke-width="2.4"/>`).join(""));
  // The stick under a big stone, over a small one; at: where the hand presses, 0 at its end.
  const leverOf = (x, y, s, hand, up) => at(x, y, s, `<path d="M-90 40 H90" ${pen(3)}/><path d="M14 40 L26 22 L38 40Z" fill="#f6964b" ${pen(2.6)}/>${up ? twice("M-80 35 L78 9", WOOD, 11, 6.5) : twice("M-80 -8 L78 35", WOOD, 11, 6.5)}${at(62, up ? -14 : 8, 1, `<path d="M-26 22 C-32 -4 -14 -26 4 -26 C24 -26 32 -4 26 22 Q0 28 -26 22Z" fill="#b9bec8" ${pen(2.8)}/>`)}${hand === undefined ? "" : at(hand, up ? 10 : round(-26 + (hand + 80) * 0.27), 1, `<g transform="rotate(180)">${pic("hand", 0, 0, 56)}</g>`) + arrow(hand, (up ? 10 : -26 + (hand + 80) * 0.27) - 54, hand, (up ? 10 : -26 + (hand + 80) * 0.27) - 30, 5)}`);
  // A hill with a road straight up or winding round.
  const hill = (x, y, s, road) => at(x, y, s, `<path d="M-84 58 Q-40 40 -26 -20 Q0 -66 26 -20 Q40 40 84 58Z" fill="#9fd48d" ${pen(3)}/>${road === "winding" ? twice("M-54 52 C10 56 56 46 40 32 C20 18 -40 26 -34 8 C-26 -8 26 4 22 -12 C16 -24 -8 -18 -4 -34", "#e6d3b3", 13, 9) : road === "straight" ? twice("M0 56 V-34", "#e6d3b3", 13, 9) : ""}`);
  // Bricks laid across each other, or one straight above the other.
  function bricksOf(x, y, s, across, apart) {
    let out = "";
    for (let r = 0; r < 3; r += 1) {
      const spots = across && r % 2 ? [[-63, 21], [-42, 42], [0, 42], [42, 21]] : [[-63, 42], [-21, 42], [21, 42]];
      spots.forEach(([left, wide], c) => {
        const push = apart ? (c < 2 ? -7 : 7) : 0;
        const mark = r === 2 ? c === 1 : r === 1 && (across ? c === 1 || c === 2 : c === 1);
        out += `<rect x="${left + push}" y="${21 - r * 24}" width="${wide}" height="24" rx="2" fill="${mark ? (r === 2 ? RED : "#f9c86b") : "#eab69c"}" ${pen(2.6)}/>`;
      });
    }
    return at(x, y, s, out);
  }
  // The tall tower with the golden ball hanging near its top.
  const tower = (x, y, s, turn, ball) => at(x, y, s, `<path d="M-3 -70 V-86 M3 -70 V-86 M0 -70 V-92" ${pen(2)}/><path d="M-10 -58 L-7 -72 H7 L10 -58Z" fill="#8cc7bd" ${pen(2.4)}/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${-14 - (i === 4 ? 2 : 0)} ${-34 + i * 24} L-19 ${-58 + i * 24} H19 L${14 + (i === 4 ? 2 : 0)} ${-34 + i * 24}Z" fill="#8cc7bd" ${pen(2.4)}/>`).join("")}<path d="M-18 62 L-26 80 H26 L18 62Z" fill="#8cc7bd" ${pen(2.4)}/>${ball ? `<rect x="-13" y="-55" width="26" height="42" rx="4" fill="#fff6e6" ${pen(2)}/><path d="M-7 -55 V-32 M7 -55 V-32" ${pen(1.8)}/><circle cy="-28" r="10" fill="${GOLD}" ${pen(2.2)}/>` : ""}`, turn);
  const goldBall = (x, y, s) => at(x, y, s, `<path d="M-18 -60 V-14 M18 -60 V-14 M-6 -60 V-22 M6 -60 V-22" ${pen(2.6)}/><circle r="28" fill="${GOLD}" ${pen(3)}/><path d="M-26 -10 H26 M-28 2 H28 M-24 14 H24" stroke="#d99a1a" stroke-width="2.6"/><path d="M-14 -16 q4 -5 10 -6" stroke="#fff6cf" stroke-width="5" stroke-linecap="round" fill="none"/>`);
  // A foot in a shoe with the sock over it, or the sock inside.
  const footOf = (x, y, s, how) => at(x, y, s, how === "over"
    ? `<path d="M-18 -4 H18 C24 10 54 6 60 28 V36 H-22 Q-26 12 -18 -4Z" fill="#5b9fe0" ${pen(3)}/><path d="M-24 35 H61 V41 Q61 47 54 47 H-17 Q-24 47 -24 41Z" fill="#fff" ${pen(2.8)}/><path d="M-15 -54 H17 V-2 C22 8 36 6 42 14 L36 34 H-22 Q-24 12 -17 -2Z" fill="#f7a1bd" ${pen(3)}/><path d="M-15 -40 H17 M-15 -26 H17 M-16 -12 H17" stroke="#fff" stroke-width="6"/>`
    : `<path d="M-14 -54 H16 V4 H-16Z" fill="#f7a1bd" ${pen(3)}/><path d="M-14 -40 H16 M-14 -26 H16" stroke="#fff" stroke-width="6"/><path d="M-18 -8 H18 C22 8 50 8 54 26 V34 H-20 Q-24 10 -18 -8Z" fill="#5b9fe0" ${pen(3)}/><path d="M-22 34 H55 V40 Q55 45 49 45 H-16 Q-22 45 -22 40Z" fill="#fff" ${pen(2.8)}/><path d="M18 2 l10 -4 M26 9 l10 -5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`);
  // A battery, a wire and a small bulb: joined in a loop, cut, or without the battery.
  function loopOf(x, y, s, how) {
    const lit = how === "loop";
    const wire = `M-12 -44 C-46 -44 -44 0 -42 26 C-42 50 -34 56 -26 56 ${how === "cut" ? "M12 -44 C40 -44 46 -26 45 -12 M43 18 C43 48 36 56 26 56" : "M12 -44 C46 -44 44 0 42 26 C42 50 34 56 26 56"}`;
    return at(x, y, s, `${lit ? `<circle cy="-66" r="36" fill="#ffe27a" opacity=".55"/>` : ""}<path d="${wire}" stroke="${LINE}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="${wire}" stroke="#e8745a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cy="-70" r="20" fill="${lit ? "#ffe27a" : "#eef1f5"}" ${pen(2.8)}/><path d="M-6 -56 L-4 -72 L0 -64 L4 -72 L6 -56" ${pen(2)} fill="none"/><rect x="-11" y="-53" width="22" height="16" rx="3" fill="#8d99a8" ${pen(2.6)}/>`
      + (how === "none" ? `<rect x="-26" y="43" width="52" height="26" rx="5" fill="none" stroke="${GOLD}" stroke-width="2.6" stroke-dasharray="6 5"/>` : `<rect x="-26" y="43" width="46" height="26" rx="5" fill="#4a4a55" ${pen(2.6)}/><rect x="-10" y="43" width="30" height="26" fill="${GOLD}"/><rect x="20" y="49" width="7" height="14" rx="2" fill="#c9d3dd" ${pen(2)}/><path d="M9 50 L0 58 H8 L3 65" ${pen(2)} fill="none"/>`)
      + (lit ? [[-30, -92], [0, -104], [30, -92]].map(([a, b]) => `<path d="M${a} ${b} l${a * 0.22} -8" stroke="${GOLD}" stroke-width="4.500" stroke-linecap="round"/>`).join("") : ""));
  }
  const burr = (x, y, s) => at(x, y, s, `${Array.from({ length: 14 }, (_, i) => `<g transform="rotate(${round((360 / 14) * i)})"><path d="M0 -20 V-34 q0 -6 6 -5" stroke="${LINE}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`).join("")}<circle r="22" fill="#a98a4f" ${pen(2.8)}/>${[[-9, -8], [3, -11], [11, -1], [-3, 1], [-12, 5], [5, 10], [-3, 13]].map(([a, b]) => `<path d="M${a - 3} ${b} l3 -4 l3 4" stroke="#7d6334" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join("")}`);
  const strapShoe = (x, y, s, open) => at(x, y, s, `<path d="M-44 -24 H-6 C0 -4 40 -6 46 18 V26 H-48 Q-52 0 -44 -24Z" fill="#9fd48d" ${pen(3)}/><path d="M-50 26 H48 V32 Q48 38 41 38 H-43 Q-50 38 -50 32Z" fill="#fff" ${pen(2.8)}/>${open ? `<path d="M-14 6 L2 -14 L22 -4 L8 14Z" fill="#4a4a55" ${pen(2)}/><path d="M-6 4 l3 -5 M1 2 l3 -5 M6 8 l3 -5 M8 -2 l3 -5" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M-2 -18 C6 -46 24 -52 38 -48 L42 -34 C30 -36 20 -30 16 -8Z" fill="${RED}" ${pen(2.8)}/>` : `<path d="M-16 6 L2 -18 L26 -6 L10 16Z" fill="${RED}" ${pen(2.8)}/>`}`);
  // The fast train with the long beak of a nose, seen from the side.
  const beakTrain = (x, y, s) => at(x, y, s, `<path d="M-90 -24 H-34 C-8 -24 22 6 96 18 Q104 21 96 25 L70 28 H-90Z" fill="#cfd8e6" ${pen(3)}/><path d="M-90 6 H18 Q50 14 94 21 L70 24 H-90Z" fill="#3f5fae"/><path d="M-28 -17 C-12 -15 0 -7 8 1 H-24Z" fill="#4a4a55" ${pen(2)}/>${[-84, -66, -48].map((a) => `<rect x="${a}" y="-14" width="14" height="12" rx="3" fill="#4a4a55"/>`).join("")}<path d="M-90 28 H78" ${pen(3)}/>`);
  const longBars = (x, y, s) => at(x, y, s, [118, 102, 86, 70, 54].map((w, i) => at(0, -40 + i * 20, 1, `<rect x="${-w / 2}" y="-8" width="${w}" height="16" rx="4" fill="${[RED, "#f6964b", YELLOW, "#9fd48d", "#8fc3ea"][i]}" ${pen(2.4)}/><circle cx="${-w / 2 + 7}" r="2.200" fill="${LINE}"/><circle cx="${w / 2 - 7}" r="2.200" fill="${LINE}"/>`)).join(""));
  const oneBar = (x, y, w, fill) => `<rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="5" fill="${fill}" ${pen(3)}/><circle cx="${x - w / 2 + 10}" cy="${y}" r="3" fill="${LINE}"/><circle cx="${x + w / 2 - 10}" cy="${y}" r="3" fill="${LINE}"/>`;
  const mallet = (x, y, s, turn) => at(x, y, s, twice("M8 -8 L44 -44", WOOD, 8, 4.4) + `<circle r="11" fill="#5b9fe0" ${pen(2.6)}/>`, turn);
  const noteOf = (x, y, s, fill) => at(x, y, s, `<path d="M4 8 V-20 L18 -16 V-6 L8 -9" fill="none" stroke="${fill || "#5b9fe0"}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="-2" cy="9" rx="7" ry="5.500" fill="${fill || "#5b9fe0"}"/>`);
  const tumbler = (x, y, s, water) => at(x, y, s, `${water ? `<path d="M${-25 - water * 0.06} ${50 - water} H${25 + water * 0.06} L24 46 a5 5 0 0 1 -5 5 H-19 a5 5 0 0 1 -5 -5Z" fill="#8fc9ee"/><path d="M${-26 - water * 0.06} ${50 - water} H${26 + water * 0.06}" stroke="#5aa9dc" stroke-width="3"/>` : ""}<path d="M-32 -54 L-25 46 a7 7 0 0 0 7 6 H18 a7 7 0 0 0 7 -6 L32 -54Z" fill="#cfe8f7" fill-opacity=".35" ${pen(3.2)}/><path d="M-22 -40 L-19 -16" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`);
  const lineAt = (x, y, h) => `<path d="M${x} ${y} V${y + h}" stroke="#fff" stroke-width="7"/><path d="M${x} ${y} V${y + h}" stroke="${RED}" stroke-width="7" stroke-dasharray="8 8"/>`;
  const sidecar = (x, y, w, blue) => (blue ? at(x, y, w / 100, `<path d="M-46 6 C-46 -8 -34 -10 -26 -12 L-14 -28 H16 L30 -12 C42 -10 46 -4 46 8 V18 H-46Z" fill="#6bb3e0" ${pen(3)}/><path d="M-10 -22 H0 V-11 H-18Z M6 -22 H13 L22 -11 H6Z" fill="#e2f3fb" ${pen(2)}/><circle cx="-24" cy="19" r="10" fill="#4a4a55" ${pen(2.6)}/><circle cx="24" cy="19" r="10" fill="#4a4a55" ${pen(2.6)}/>`) : at(x, y, w / 100, `<path d="M-46 6 C-46 -8 -34 -10 -26 -12 L-14 -28 H16 L30 -12 C42 -10 46 -4 46 8 V18 H-46Z" fill="${RED}" ${pen(3)}/><path d="M-10 -22 H0 V-11 H-18Z M6 -22 H13 L22 -11 H6Z" fill="#e2f3fb" ${pen(2)}/><circle cx="-24" cy="19" r="10" fill="#4a4a55" ${pen(2.6)}/><circle cx="24" cy="19" r="10" fill="#4a4a55" ${pen(2.6)}/>`));
  // The same flower in a pot, in the sun, or shut in a dark box; faded after some days.
  const potOf = (x, y, s, tired) => at(x, y, s, `${tired ? `<path d="M0 6 C0 -14 6 -26 20 -22" ${pen(4)} fill="none"/><circle cx="23" cy="-15" r="9" fill="#d9b98a" ${pen(2)}/>` : `<path d="M0 6 V-26" stroke="#6fae5c" stroke-width="5" stroke-linecap="round"/><path d="M0 -6 q-16 -2 -18 -14 q16 0 18 14 M0 -2 q16 -2 18 -14 q-16 0 -18 14" fill="#9fd48d" ${pen(2)}/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-45" rx="6.500" ry="8.500" fill="#f7a1bd" ${pen(1.8)} transform="rotate(${a} 0 -35)"/>`).join("")}<circle cy="-35" r="6" fill="${YELLOW}" ${pen(1.8)}/>`}<path d="M-18 6 H18 L13 32 H-13Z" fill="${CLAY}" ${pen(2.6)}/><rect x="-21" y="2" width="42" height="9" rx="3" fill="${CLAY}" ${pen(2.6)}/>`);
  const inDark = (x, y, s) => at(x, y, s, `<rect x="-27" y="-54" width="54" height="92" rx="4" fill="#5f6b86" ${pen(2.8)}/><path d="M-27 -54 L-19 -62 H35 L27 -54 M35 -62 V30 L27 38" fill="#46506a" ${pen(2.4)}/>`);
  const shaded = (x, y, s) => inDark(x, y, s) + potOf(x, y + 2 * s, s * 0.84) + at(x, y, s, `<rect x="-27" y="-54" width="54" height="92" rx="4" fill="#2f3850" opacity=".62"/><rect x="-27" y="-54" width="54" height="92" rx="4" fill="none" ${pen(2.8)}/>`);
  const sunny = (x, y, s) => sunBall(x + 16 * s, y - 62 * s, 10 * s) + potOf(x, y + 4 * s, s * 0.84);
  const GRAINS = [[-38, -4], [-22, 6], [-10, -8], [4, 4], [16, -6], [30, 5], [42, -3], [-30, 10], [-4, 12], [22, 12], [-16, -2], [10, -11], [36, -9], [-46, 4]];
  const pepperIn = (x, y, s, away) => at(x, y, s, `<ellipse rx="66" ry="30" fill="#fff" ${pen(3)}/><ellipse rx="57" ry="23" fill="#bfe3f8"/>${GRAINS.map(([a, b], i) => { const t = (Math.PI * 2 * i) / GRAINS.length; const [p, q] = away ? [round(50 * Math.cos(t)), round(18 * Math.sin(t))] : [a, b]; return `<ellipse cx="${p}" cy="${q}" rx="3" ry="2.200" fill="#4a4a55"/>`; }).join("")}`);
  const soapDrop = (x, y, s) => at(x, y, s, `<g transform="translate(26 -44) rotate(-128)"><path d="M-13 -14 H13 V26 Q13 32 7 32 H-7 Q-13 32 -13 26Z" fill="#9fd48d" ${pen(2.6)}/><rect x="-9" y="-2" width="18" height="18" rx="3" fill="#fff"/><path d="M-6 -14 V-22 H-3 V-28 H3 V-22 H6 V-14Z" fill="${YELLOW}" ${pen(2.2)}/></g><path d="M0 -14 q-7 10 0 14 q7 -4 0 -14Z" fill="#7cc06a" ${pen(1.8)}/>`);

  Object.assign(ART, {
    bottlebase: {
      guess: { wide: () => bottleOf(0, 20, 1, "wide"), slim: () => bottleOf(0, 20, 1, "slim"), point: () => bottleOf(0, 20, 1, "point") },
      reveal: () => room(118) + bottleOf(92, 72, 0.78, "wide") + move("ex-pop", tick(134, 34, 1.1), 0.6) + move("ex-show", bottleOf(170, 108, 0.62, "slim", 90), 0.3) + move("ex-show", bottleOf(278, 97, 0.58, "point", 76), 0.3),
    },
    wheelshape: {
      stage: () => `<rect x="-400" y="262" width="1200" height="200" fill="#cfd6de"/><path d="M-400 262 H800" ${pen(2.6)}/>` + cartOf(178, 224, 1.05) + [152, 204].map((x) => ask(x, 246, 1.1)).join("") + arrow(262, 226, 318, 226, 6),
      guess: { round: () => wheelOf(0, 0, 38, "round"), square: () => wheelOf(0, 0, 36, "square"), tri: () => wheelOf(0, 4, 38, "tri") },
      reveal: () => `<rect x="-400" y="124" width="1200" height="200" fill="#cfd6de"/><path d="M-400 124 H800" ${pen(2.6)}/>` + move("ex-slide", cartOf(98, 87, 1.12, "round"), 0.2, -70) + tick(98, 18, 0) + arrow(156, 90, 186, 90, 5) + move("ex-show", cartOf(270, 88, 0.86, "square", -9) + bang(316, 118, 0.9), 0.9),
    },
    tentroof: {
      stage: () => wash("#dbe8f2") + `<rect x="-400" y="270" width="1200" height="100" fill="#b9d8a6"/>` + shelter(187, 224, 1.05, `<path d="M-54 -4 L0 -36 L54 -4 L46 6 L0 -20 L-46 6Z" fill="#fff6e6" stroke="${GOLD}" stroke-width="3" stroke-dasharray="7 5"/>`) + ask(187, 178, 1.3) + rainOn(90, 206) + rainOn(292, 206),
      guess: Object.assign({}, ...Object.keys(ROOFS).map((name) => ({ [name]: () => (name === "tissue" ? pic("toilet-paper", 0, 0, 104) : name === "net" ? pic("net", 0, 0, 104) : `<path d="M-42 -30 Q-20 -40 0 -30 T42 -30 V34 Q20 24 0 34 T-42 34Z" fill="#6bb3e0" ${pen(3)}/><path d="M-30 -18 Q-18 -24 -8 -20 M-30 -4 Q-24 -8 -18 -7" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>` + drops([[8, -4], [22, 8], [2, 18]])) }))),
      reveal: () => wash("#dbe8f2") + `<rect x="-400" y="126" width="1200" height="100" fill="#b9d8a6"/>` + move("ex-pop", shelter(94, 82, 1, ROOFS.plastic), 0.2) + move("ex-slide", drops([[34, 66], [28, 92], [154, 66], [160, 92], [70, 36], [94, 26], [120, 36]]), 0.4, 0, -24) + move("ex-show", shelter(220, 88, 0.76, ROOFS.tissue, true) + shelter(312, 88, 0.76, ROOFS.net, true), 1),
    },
    dimtorch: {
      stage: () => wash("#6d7694") + torchOf(56, 214, 76, 0.9) + arrow(164, 214, 188, 214, 5) + torchOf(232, 214, 76, 0.2),
      guess: { power: () => powerOf(0, 2, 1.15, 1), water: () => pic("water-bottle", 0, 0, 104), air: () => at(0, 0, 1, `<circle r="40" fill="#4a4a55" ${pen(3)}/><circle r="24" fill="#dfe5ec" ${pen(2.6)}/><circle r="7" fill="#8d99a8" ${pen(2)}/><path d="M0 -24 V-8 M0 24 V8 M-24 0 H-8 M24 0 H8" ${pen(2.6)}/>`) },
      reveal: () => powerOf(60, 80, 0.92, 1) + move("ex-show", arrow(100, 82, 122, 82), 0.4) + move("ex-pop", pic("mom", 164, 76, 72), 0.6) + move("ex-pop", powerOf(214, 82, 0.86, 3), 0.9) + move("ex-show", `<rect x="246" y="10" width="106" height="130" rx="14" fill="#6d7694"/>` + torchOf(274, 88, 58, 0.9), 1.4),
    },
    vacuumbot: {
      stage: () => room(262) + sweeper(150, 245, 1.3) + arrow(206, 226, 246, 226, 6) + wallAt(280, 150, 262) + [[92, 254], [76, 250], [106, 257]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.400" fill="#b9a58a"/>`).join(""),
      guess: {
        turn: () => room(46) + wallAt(26, -30, 46) + sweeper(-14, 32, 0.8) + `<path d="M10 2 C10 -26 -14 -28 -30 -26" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round"/>` + arrow(-28, -26, -40, -25, 5),
        climb: () => room(46) + wallAt(22, -58, 46) + sweeper(4, -8, 0.72, -90) + arrow(-24, 14, -24, -24, 5),
        push: () => room(46) + sweeper(-22, 32, 0.74) + at(28, 30, 0.84, wallAt(-13, -66, 8), 66) + bang(12, 6, 0.9),
      },
      reveal: () => room(122) + wallAt(300, 24, 122) + move("ex-slide", sweeper(246, 106, 1.05), 0.2, -60) + move("ex-wave", `<path d="M284 78 q8 10 0 20 M292 72 q12 16 0 32" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round"/>`, 0.8) + move("ex-show", `<path d="M232 66 C232 34 180 34 150 38" stroke="${GOLD}" stroke-width="6" fill="none" stroke-linecap="round"/>` + arrow(156, 38, 142, 39, 6), 1.1) + move("ex-slide", sweeper(92, 106, 1.05), 1.4, 60),
    },
    hammer: {
      stage: () => nailIn(150, 236, 1.5, 40) + question(262, 172, 70, 74),
      guess: { hammer: () => pic("hammer", 0, 0, 106), scissors: () => pic("scissors", 0, 0, 104), brush: () => pic("toothbrush", 0, 0, 104) },
      reveal: () => pic("dad", 76, 70, 96) + nailIn(210, 116, 1, 6) + move("ex-slide", pic("hammer", 232, 72, 96), 0.2, 24, -46) + move("ex-pop", bang(196, 96, 1.1), 0.9) + tick(318, 74, 1.4),
    },
    crane: {
      stage: () => `<rect x="-400" y="274" width="1200" height="100" fill="#e6d3b3"/>` + tallHouse(286, 214, 1.05) + beam(96, 258, 1.4) + `<path d="M150 254 C196 250 220 220 230 178" stroke="${GOLD}" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round" fill="none"/>` + ask(180, 190, 1.9),
      guess: { crane: () => pic("construction-crane", 0, 0, 108), bike: () => pic("bicycle", 0, 0, 106), slide: () => pic("slide", 0, 0, 104) },
      reveal: () => `<rect x="-400" y="136" width="1200" height="100" fill="#e6d3b3"/>` + tallHouse(284, 90, 0.8) + `<path d="M94 136 V26 M112 136 V26 M94 116 L112 98 M94 98 L112 80 M94 80 L112 62 M94 62 L112 44" ${pen(3.4)}/><path d="M62 24 H314 M62 24 L103 6 L314 24" ${pen(3.4)} fill="none"/><rect x="56" y="24" width="26" height="22" fill="#8d99a8" ${pen(2.6)}/><rect x="90" y="24" width="26" height="22" rx="3" fill="${YELLOW}" ${pen(2.6)}/>` + `<svg x="150" y="26" width="100" height="120" viewBox="150 26 100 120">${move("ex-slide", `<path d="M198 -80 V44" ${pen(2.4)}/>` + beam(198, 52, 1), 0.3, 0, 74)}</svg>`,
    },
    orangemix: {
      stage: () => paint(76, 214, YELLOW, 32) + plus(136, 214) + paint(188, 214, RED, 32) + same(250, 214, 0.9) + ask(306, 214, 2.4),
      guess: { orange: () => paint(-3, 0, "#f6964b", 34), purple: () => paint(-3, 0, "#9b7fd0", 34), blue: () => paint(-3, 0, "#5b9fe0", 34) },
      reveal: () => paint(60, 76, YELLOW, 27) + move("ex-show", plus(110, 76), 0.3) + move("ex-pop", paint(156, 76, RED, 27), 0.5) + move("ex-show", arrow(200, 76, 220, 76), 1) + move("ex-pop", paint(262, 76, "#f6964b", 31), 1.4) + move("ex-pop", orange(326, 78, 20), 1.8),
    },
    handshadow: {
      stage: () => wash("#59607c") + `<rect x="230" y="146" width="112" height="124" rx="6" fill="#7d86a5"/>` + birdHands(158, 212, 0.86, SKIN, true) + ask(286, 206, 2.2) + question(30, 176, 56, 68),
      guess: { lamp: () => pic("desk-lamp", 0, 0, 104), tap: () => pic("faucet", 0, 0, 104), radio: () => pic("radio", 0, 0, 102) },
      reveal: () => wash("#59607c") + `<path d="M76 74 L346 6 V146Z" fill="#fff3b8" opacity=".5"/><rect x="246" y="12" width="104" height="126" rx="6" fill="#fff3d6"/>` + pic("desk-lamp", 56, 82, 80) + birdHands(158, 76, 0.72, SKIN, true) + move("ex-bigger", birdHands(298, 80, 0.74, "#6c6a78"), 0.4),
    },
    shaker: {
      stage: () => tinOf(180, 218, 1.35) + sounds(180, 214, 1.5) + ask(180, 226, 1.8),
      guess: { beans: () => pic("red-beans", 0, 0, 106), cotton: () => pic("cotton", 0, 0, 104), feather: () => pic("feather", 0, 0, 104) },
      reveal: () => `<g class="ex-shake">${tinOf(110, 80, 1.24, beansIn(16))}</g>` + move("ex-wave", sounds(110, 76, 1.5), 0.2) + move("ex-show", tinOf(268, 86, 0.9, `<path d="M-20 18 a9 9 0 0 1 8 -13 a10 10 0 0 1 18 -2 a9 9 0 0 1 13 9 a8 8 0 0 1 -5 13 H-14 a8 8 0 0 1 -6 -7Z" fill="#fff" ${pen(2)}/>`) + label("z", 312, 46, 20, "#8d99a8") + label("z", 326, 32, 14, "#8d99a8"), 1.1),
    },
    mysterywater: {
      stage: () => table(214, 246, 170) + cupOf(214, 207, 1) + child("me", 92, 200, 1.25, { mood: "calm" }) + ask(268, 190, 1.8),
      guess: {
        ask: () => pic("mom", 20, 8, 84) + child("me", -32, 16, 0.76, { r: [20, 8] }) + says(-20, -44, 54, 38, cupOf(0, 0, 0.36), -1),
        drink: () => child("me", 0, -14, 1.24, { mood: "calm", r: [22, 24] }) + cupOf(18, 8, 0.6),
        pour: () => at(14, -28, 1, cupOf(0, 0, 0.8), -112) + drops([[-14, -4], [-20, 10], [-10, 14]]).replace(/fill="#[0-9a-f]+"/g, `fill="#b5d79c"`) + at(-10, 38, 1, pic("hand", 0, 0, 72), -84),
      },
      reveal: () => cupOf(66, 78, 1.05) + move("ex-show", no(66, 74, 50), 0.4) + move("ex-show", arrow(130, 78, 156, 78), 0.8) + move("ex-pop", child("me", 200, 62, 1.1, { mood: "smile", r: [22, 16] }) + pic("mom", 286, 72, 104), 1),
    },
    triframe: {
      guess: { tri: () => frameOf(0, 4, 1.06, "tri"), square: () => frameOf(0, 4, 1.06, "square"), five: () => frameOf(0, 4, 1.04, "five") },
      reveal: () => frameOf(92, 82, 1.1, "tri") + pushHand(38, 64, 0.95) + move("ex-pop", tick(132, 40, 1.2), 0.7) + move("ex-show", frameOf(196, 86, 0.8, "square", true) + frameOf(296, 86, 0.8, "five", true), 0.4) + move("ex-show", arrow(164, 26, 186, 26, 5) + arrow(258, 26, 280, 26, 5), 0.3),
    },
    foldbridge: {
      stage: () => paperBridge(187, 224, 1.2) + `<path d="M134 224 H240" stroke="${GOLD}" stroke-width="4" stroke-dasharray="8 7"/>` + ask(187, 246, 1.6) + pic("car", 187, 184, 62),
      guess: { fold: () => paperBridge(0, 4, 1.02, "fold"), flat: () => paperBridge(0, 4, 1.02, "flat") },
      reveal: () => paperBridge(100, 80, 0.94, "fold") + move("ex-slide", pic("car", 104, 44, 46), 0.3, 0, -40) + move("ex-pop", tick(100, 112, 1), 1) + move("ex-show", paperBridge(275, 80, 0.94, "sag") + pic("car", 277, 88, 36), 0.9),
    },
    flagup: {
      stage: () => wash("#e3f3fd") + ground(276) + poleOf(190, 212, 1.02, 8) + child("me", 238, 214, 1, { mood: "happy", l: [-34, 22] }) + arrow(286, 206, 286, 254, 6),
      guess: { up: () => wash("#e3f3fd") + ground(60) + poleOf(22, 0, 0.94, -54) + arrow(-54, 30, -54, -26, 7), down: () => wash("#e3f3fd") + ground(60) + poleOf(22, 0, 0.94, 22) + arrow(-54, -44, -54, 14, 7) },
      reveal: () => wash("#e3f3fd") + ground(138) + poleOf(128, 78, 1.02, 200) + move("ex-slide", at(128, 78, 1.02, `<path d="M-12 -54 H-62 L-52 -37 L-62 -20 H-12Z" fill="#7cc06a" ${pen(2.8)}/>` + heart(-32, -37, 0.8)), 0.4, 0, 72) + arrow(166, 74, 166, 112, 5) + at(276, 74, 1, `<circle r="50" fill="#fff" ${pen(3)}/><circle cy="-8" r="24" fill="${GOLD}" ${pen(3)}/><circle cy="-8" r="6" fill="#fff" ${pen(2)}/><path d="M-27 40 V-8 A27 27 0 0 1 27 -8 V40" ${pen(4)} fill="none"/>`) + move("ex-show", arrow(303, 78, 303, 104, 5) + arrow(249, 104, 249, 78, 5), 0.9),
    },
    rubberprop: {
      stage: () => bandPlane(176, 214, 1.35) + ask(296, 172, 2),
      guess: { spin: () => bandPlane(-6, 0, 0.92, true), still: () => bandPlane(-6, 0, 0.92, "slack") },
      reveal: () => bandPlane(152, 80, 1.45, true) + move("ex-wave", dash(296, 80, 1, 1.5), 0),
    },
    bigchute: {
      guess: { big: () => bearChute(0, -18, 46), small: () => bearChute(0, -18, 24), hole: () => bearChute(0, -18, 46, true) },
      reveal: () => wash("#e3f3fd") + ground(140) + move("ex-slide", bearChute(84, 58, 46), 0.2, 0, -20) + move("ex-slide", at(212, 62, 0.92, bearChute(0, 0, 24)), 0.2, 0, -90) + move("ex-slide", at(306, 62, 0.92, bearChute(0, 0, 44, true)), 0.2, 0, -90) + arrow(152, 62, 152, 80, 4) + arrow(250, 34, 250, 96, 5),
    },
    wrapglass: {
      stage: () => glassCup(96, 216, 1.3) + arrow(148, 216, 178, 216, 6) + pic("cardboard-box", 262, 212, 132) + ask(324, 162, 1.6),
      guess: { bubble: () => wrapOf(0, 0, 0.98, "bubble"), paper: () => wrapOf(0, 0, 0.98, "paper"), bag: () => wrapOf(0, 0, 0.98, "bag") },
      reveal: () => wrapOf(88, 76, 1.05, "bubble") + move("ex-pop", tick(158, 46, 0.9), 0.5) + move("ex-show", arrow(146, 80, 170, 80), 0.6) + move("ex-pop", pic("mail-carrier", 238, 74, 104), 0.8) + move("ex-pop", glassCup(320, 80, 0.94) + `<path d="M344 40 l6 -8 M350 52 l9 -3" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>`, 1.3),
    },
    robotplant: {
      guess: Object.assign({}, ...Object.keys(GARDEN).map((name) => ({ [name]: () => GARDEN[name]() }))),
      reveal: () => ["dig", "seed", "cover", "water"].map((name, i) => move("ex-pop", at(58 + i * 86, 70, 0.72, `<svg x="-54" y="-68" width="108" height="136" viewBox="-54 -68 108 136">${GARDEN[name]()}</svg>`), i * 0.7) + (i < 3 ? move("ex-show", arrow(93 + i * 86, 134, 109 + i * 86, 134, 4), 0.4 + i * 0.7) : "")).join(""),
    },
    autodoor: {
      stage: () => room(272) + doorAuto(214, 216, 1) + child("me", 84, 208, 1.15, { mood: "happy", run: true, r: [22, 26], l: [-20, 26] }) + arrow(116, 226, 140, 226, 5) + ask(310, 176, 2),
      guess: {
        sensor: () => `<rect x="-60" y="-52" width="120" height="20" fill="#8d99a8" ${pen(2.6)}/>` + at(0, -46, 1, `<rect x="-26" y="-13" width="52" height="24" rx="10" fill="#4a4a55" ${pen(2.8)}/><circle r="6.500" fill="${RED}"/>`) + seeing(0, -34, 94, 40) + child("me", 0, 14, 0.8, { mood: "happy" }),
        wind: () => room(40) + at(14, 6, 0.62, doorAuto(0, 0, 1, true)) + windOf(-30, -30, 0.5),
        tummy: () => room(46) + at(22, 10, 0.62, doorAuto(0, 0, 1)) + child("me", -30, 6, 0.8, { mood: "sad", l: [-8, 34], r: [8, 34] }) + loud(-12, 34, 1, 0.8),
      },
      reveal: () => room(134) + doorAuto(228, 80, 0.98, true) + move("ex-show", seeing(228, 32, 102, 66), 0.5) + move("ex-slide", child("me", 216, 66, 1.02, { mood: "happy" }), 0.2, -110) + move("ex-wave", `<path d="M212 14 q16 -12 32 0" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round"/>`, 0.6),
    },
    barcode: {
      stage: () => pic("shop-clerk", 78, 212, 112) + `<g transform="translate(356 0) scale(-1 1)">${scanner(178, 214, 1.3)}</g>` + `<path d="M210 208 L252 194 V236 L210 210Z" fill="${RED}" opacity=".22"/>` + at(290, 212, 1, `<rect x="-38" y="-54" width="78" height="106" rx="6" fill="#f9b25e" ${pen(3)}/><path d="M-38 -34 H40 M-38 34 H40" ${pen(2)}/>`) + question(258, 184, 66, 56),
      guess: { code: () => codeOf(0, 0, 1.46), pic: () => paperOf(0, 0, 92, 84, pic("bear", 0, 0, 72)), color: () => `<rect x="-40" y="-46" width="80" height="92" rx="8" fill="#f9b25e" ${pen(3)}/><path d="M-40 -24 H40" ${pen(2)}/>` },
      reveal: () => snackBox(86, 74, 1.28, codeOf(0, 30, 0.72)) + scanner(178, 104, 1.25) + move("ex-wave", `<path d="M148 100 L124 106" stroke="${RED}" stroke-width="6" stroke-linecap="round"/>`, 0) + move("ex-show", arrow(216, 80, 240, 80), 0.6) + move("ex-pop", `<rect x="256" y="30" width="92" height="74" rx="8" fill="#4a4a55" ${pen(3)}/><rect x="264" y="38" width="76" height="58" rx="4" fill="#e9f8ef"/>` + pic("cookie", 286, 66, 34) + label("30元", 320, 73, 15, "#4a3a2e") + `<path d="M302 104 v14 M284 120 h36" ${pen(4)}/>`, 0.8),
    },
    solar: {
      stage: () => wash("#e3f3fd") + ground(272) + sunBall(74, 180, 22) + [[106, 190, 142, 202], [100, 206, 134, 224], [108, 172, 148, 180]].map((a) => arrow(...a, 4)).join("") + sunHouse(222, 222, 1.12) + ask(324, 190, 2),
      guess: { power: () => at(0, 0, 1, `<path d="M8 -50 L-28 6 H-4 L-12 50 L30 -12 H4Z" fill="${YELLOW}" stroke="#e8894a" stroke-width="4" stroke-linejoin="round"/>`), water: () => pic("ice-cubes", 0, 0, 104), candy: () => pic("candy", 0, 0, 104) },
      reveal: () => wash("#e3f3fd") + ground(134) + sunBall(56, 38, 20) + [[86, 48, 124, 60], [80, 64, 116, 82]].map((a, i) => move("ex-show", arrow(...a, 4), 0.2 + i * 0.2)).join("") + sunHouse(190, 82, 1.06) + move("ex-show", sunHouse(190, 82, 1.06, true), 0.9) + move("ex-pop", zap(268, 74, 1.3), 0.7) + move("ex-pop", pic("light-bulb", 320, 72, 76), 1.1),
    },
    windpower: {
      stage: () => wash("#e3f3fd") + seaAt(256) + turbine(120, 214, 0.86) + turbine(212, 208, 0.98) + turbine(302, 214, 0.86) + windOf(50, 176, 0.42),
      guess: { power: () => pic("light-bulb", 0, 0, 106), fish: () => pic("fish", 0, 16, 92) + `<path d="M-34 -42 H8 q14 0 10 -12 M-42 -26 H28 q12 0 12 10" stroke="#6bb3e0" stroke-width="5" fill="none" stroke-linecap="round"/>`, bird: () => at(0, 16, 0.8, turbine(0, 0, 0.9)) + pic("bird", 0, -26, 46) },
      reveal: () => wash("#e3f3fd") + seaAt(120) + move("ex-gust", windOf(56, 54, 0.62), 0) + turbine(140, 74, 0.96, true) + move("ex-show", arrow(194, 76, 216, 76), 0.5) + move("ex-pop", zap(238, 76, 1.5), 0.7) + move("ex-show", arrow(258, 76, 276, 76), 1) + move("ex-pop", pic("house", 316, 76, 78) + sunBall(316, 26, 9), 1.2),
    },
    waxstar: {
      stage: () => paperOf(116, 214, 132, 104, `<path d="${starPath(34)}" fill="#fdfdfd" stroke="#eceff3" stroke-width="3"/>` + at(38, 24, 1, `<rect x="-6" y="-22" width="13" height="40" rx="4" fill="#fff" ${pen(2.4)}/><path d="M-6 -22 L0 -34 L7 -22Z" fill="#fff" ${pen(2.4)}/>`, -136)) + arrow(198, 214, 226, 214, 6) + paint(294, 214, "#5fa8e6", 34) + at(322, 186, 1, twice("M-10 10 L16 -26", WOOD, 9, 5) + `<path d="M-6 4 L-20 22 L-2 12Z" fill="#5fa8e6" ${pen(2)}/>`),
      guess: { show: () => paperOf(0, 0, 136, 104, BLUEWASH(130, 98) + `<path d="${starPath(36)}" fill="#fff"/>`), gone: () => paperOf(0, 0, 136, 104, BLUEWASH(130, 98)) },
      reveal: () => paperOf(92, 76, 130, 106, `<path d="${starPath(34)}" fill="#fdfdfd" stroke="#eceff3" stroke-width="3"/>`) + move("ex-show", arrow(170, 78, 196, 78), 0.3) + paperOf(276, 76, 130, 106) + move("ex-show", at(276, 76, 1, BLUEWASH(124, 100) + `<path d="${starPath(36)}" fill="#fff"/>`), 0.7),
    },
    flipbook: {
      stage: () => flipBook(116, 212, 1.05, flap(4, 2, 0.8, -26)) + flipBook(258, 212, 1.05, flap(4, 2, 0.8, 26)) + arrow(176, 176, 200, 176, 5) + ask(330, 160, 1.4),
      guess: { move: () => flap(0, 6, 1.24, -30) + `<g opacity=".35">${flap(0, 6, 1.24, 22)}</g>` + dash(-74, -20, 1, 0.9) + `<path d="M58 -30 q12 14 2 30 M-52 38 q-8 -4 -10 -12" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round"/>`, still: () => flipBook(-4, -2, 1.12, flap(4, 2, 0.84, 4)) },
      reveal: () => [-26, -6, 24].map((w, i) => move("ex-show", paperOf(56 + i * 62, 76, 56, 56, flap(0, 2, 0.58, w)), i * 0.3)).join("") + move("ex-show", arrow(212, 76, 232, 76), 1) + move("ex-pop", flap(296, 80, 1.24, -28), 1.2) + move("ex-wave", `<g opacity=".4">${flap(296, 80, 1.24, 24)}</g>`, 1.4),
    },
    beanruler: {
      stage: () => [[84, 26], [146, 48], [208, 74]].map(([x, h]) => sproutSt(x, 262, h) + at(x, 266, 1, `<path d="M-20 -2 H20 L15 16 H-15Z" fill="${CLAY}" ${pen(2.4)}/>`)).join("") + `<path d="M238 262 V178 M230 262 H246 M230 178 H246" ${pen(2.6)}/>` + question(268, 180, 72, 76),
      guess: { ruler: () => pic("ruler", 0, 0, 106), scale: () => pic("bathroom-scale", 0, 0, 102), thermo: () => pic("thermometer", 0, 0, 104) },
      reveal: () => [[70, 24], [164, 48], [260, 78]].map(([x, h], i) => move("ex-show", sproutSt(x, 122, h) + `<path d="M${x - 20} 122 H${x + 20} L${x + 15} 140 H${x - 15}Z" fill="${CLAY}" ${pen(2.4)}/>` + standRuler(x + 32, 122, 104) + `<path d="M${x + 4} ${122 - h} H${x + 42}" stroke="${RED}" stroke-width="3.400" stroke-linecap="round"/>`, i * 0.6)).join(""),
    },
    wrongguess: {
      stage: () => child("me", 86, 204, 1.25, { mood: "worry" }) + says(150, 172, 66, 58, cupOf(0, 2, 0.6, "#5fa8e6"), -1, true) + label("≠", 218, 228, 44, "#d94a3d") + at(290, 212, 1, ``) + cupOf(290, 214, 1.15, "#f7a1bd"),
      guess: {
        again: () => child("me", -16, -4, 1, { mood: "happy", r: [24, 20] }) + pic("test-tube", 28, 20, 50) + `<path d="M8 -46 a16 16 0 1 1 -6 14" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round"/>` + arrow(4, -40, 1, -30, 4),
        angry: () => child("me", 0, -14, 1.2, { mood: "angry", l: [14, 30], r: [-14, 30] }) + pic("test-tube", -30, 48, 34),
        lie: () => child("me", 4, 0, 1.08, { mood: "calm" }) + says(20, -46, 50, 34, tick(0, 0, 0.8), -1) + `<path d="M-40 -6 q-8 -6 0 -12 M-34 -20 q-6 -8 4 -10" stroke="#8fc9ee" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      },
      reveal: () => pic("scientist", 76, 74, 116) + move("ex-show", `<path d="M166 40 a34 34 0 1 1 -14 28" stroke="${GOLD}" stroke-width="7" fill="none" stroke-linecap="round"/>` + arrow(158, 52, 151, 70, 6), 0.4) + move("ex-pop", child("me", 246, 60, 1.14, { mood: "happy", r: [26, 20] }), 0.9) + move("ex-pop", pic("light-bulb", 320, 62, 74), 1.3),
    },
    fizz: {
      stage: () => powderSpoon(76, 220, 1.3) + plus(158, 220) + vinegarOf(208, 214, 1.25) + same(258, 220, 0.8) + ask(312, 218, 2.2),
      guess: { bubble: () => cupOf(0, 22, 1.05, "#dff1fb") + froth(0, -18, 1.02), ice: () => cupOf(0, 14, 1.15, "#d6eefb") + at(0, 18, 1, `<rect x="-19" y="-12" width="20" height="20" rx="4" fill="#fff" ${pen(2)}/><rect x="2" y="-4" width="17" height="17" rx="4" fill="#fff" ${pen(2)}/><rect x="-12" y="10" width="18" height="17" rx="4" fill="#fff" ${pen(2)}/>`), stone: () => cupOf(0, 14, 1.15, "#eef1f5") + stone(0, 32, 0.7) },
      reveal: () => powderSpoon(44, 104, 0.9) + vinegarOf(108, 62, 0.94, 58) + cupOf(206, 98, 1.16, "#dff1fb") + move("ex-rise", froth(206, 60, 1.16), 0.6) + move("ex-wave", [[272, 44, 9], [294, 70, 6], [288, 26, 5], [312, 48, 11]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" stroke="#8fc9ee" stroke-width="2.4"/>`).join(""), 1),
    },
    lever: {
      stage: () => leverOf(190, 224, 1.28) + ask(120, 172, 1.8),
      guess: { far: () => at(0, 10, 0.54, leverOf(0, 0, 1.06, -72)), mid: () => at(0, 10, 0.54, leverOf(0, 0, 1.06, -32)), near: () => at(0, 10, 0.54, leverOf(0, 0, 1.06, 8)) },
      reveal: () => `<rect x="-400" y="130" width="1200" height="60" fill="#e6d3b3"/>` + move("ex-show", leverOf(180, 82, 1.2, -72, true), 0.2) + move("ex-show", arrow(296, 60, 296, 30, 6), 0.7),
    },
    hillroad: {
      stage: () => wash("#e3f3fd") + hill(180, 226, 1.32, "winding") + pic("car", 206, 246, 38) + ask(316, 180, 2.2),
      guess: { gentle: () => hill(0, 6, 0.6, "winding") + pic("car", -22, 32, 28), snake: () => pic("snake", 0, 0, 104), shade: () => pic("sun", 22, -28, 62) + pic("car", -20, 28, 64) + dash(26, 30, 1, 0.8) },
      reveal: () => wash("#e3f3fd") + hill(98, 80, 0.98, "winding") + move("ex-slide", pic("car", 76, 100, 34), 0.3, -26, 26) + move("ex-pop", tick(166, 34, 1.1), 0.9) + move("ex-show", hill(272, 80, 0.98, "straight") + at(272, 88, 1, pic("car", 0, 0, 34), -40) + drops([[298, 62], [304, 78], [246, 66]]), 1),
    },
    brickwall: {
      stage: () => child("me", 72, 204, 1.2, { mood: "smile", r: [30, 24] }) + `<rect x="100" y="216" width="36" height="20" rx="3" fill="#e88f6b" ${pen(2.6)}/>` + [0, 1, 2, 3, 4].map((i) => `<rect x="${166 + i * 34}" y="250" width="34" height="20" rx="2" fill="#e88f6b" ${pen(2.4)}/>`).join("") + question(200, 172, 104, 64),
      guess: { cross: () => bricksOf(0, 0, 1.12, true), line: () => bricksOf(0, 0, 1.12, false) },
      reveal: () => bricksOf(102, 82, 1.1, true) + move("ex-pop", tick(102, 24, 1.2), 0.6) + move("ex-show", bricksOf(272, 82, 1.0, false, true) + `<path d="M293 34 l-6 12 l12 12 l-10 14 l8 16 l-6 14 l4 12" stroke="${RED}" stroke-width="4.500" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`, 0.9),
    },
    ball101: {
      stage: () => wash("#e3f3fd") + tower(104, 216, 0.78, 0, true) + `<path d="M118 194 L204 160 M118 206 L204 266" ${pen(2.4)} stroke-dasharray="6 6"/>` + at(256, 214, 1, `<circle r="64" fill="#fff6e6" ${pen(3)}/>`) + goldBall(256, 226, 1.1),
      guess: {
        sway: () => at(-34, -34, 0.44, windOf(0, 0, 1)) + tower(10, 0, 0.7, 0, true) + `<path d="M34 -52 q5 7 0 14 M-14 -52 q-5 7 0 14" stroke="${GOLD}" stroke-width="3.400" fill="none" stroke-linecap="round"/>`,
        play: () => child("me", -28, 2, 0.84, { mood: "happy", l: [-22, 4], r: [22, 4] }) + child("an", 28, 2, 0.84, { mood: "happy", l: [-22, 4], r: [22, 4] }) + `<circle cy="-40" r="17" fill="${GOLD}" ${pen(2.6)}/>`,
        moon: () => `<rect x="-60" y="-70" width="120" height="140" fill="#3f4a72"/><circle cx="0" cy="-16" r="28" fill="${GOLD}" ${pen(2.6)}/>` + [[-36, -48], [36, -50], [-38, 10], [40, 6]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.600" fill="#fff"/>`).join("") + `<rect x="-60" y="40" width="120" height="40" fill="#59648f"/>`,
      },
      reveal: () => wash("#e3f3fd") + move("ex-gust", windOf(54, 50, 0.62), 0) + move("ex-sway", tower(158, 82, 0.72, 0, true), 0) + move("ex-show", at(276, 78, 1, `<circle r="56" fill="#fff6e6" ${pen(3)}/>`) + goldBall(276, 88, 0.94), 0.5) + move("ex-show", arrow(250, 124, 236, 118, 0) + `<path d="M246 122 q30 14 60 0" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round"/>`, 0.9),
    },
    robotsocks: {
      stage: () => pic("robot", 78, 212, 118) + label("1", 172, 180, 26, "#d9921a") + pic("shoes", 190, 220, 74) + arrow(232, 220, 252, 220, 5) + label("2", 284, 180, 26, "#d9921a") + pic("socks", 302, 220, 74),
      guess: { over: () => footOf(-12, 4, 1.22, "over"), under: () => footOf(-12, 4, 1.22, "under") },
      reveal: () => pic("robot", 74, 76, 112) + move("ex-show", footOf(176, 74, 0.86, "under").replace(/<path d="M-14 -54[^>]*>|<path d="M-14 -40[^>]*>/g, ""), 0.1) + move("ex-show", arrow(230, 84, 250, 84), 0.7) + move("ex-pop", footOf(282, 74, 0.96, "over"), 0.9),
    },
    circuit: {
      guess: { loop: () => loopOf(0, 10, 1, "whole"), cut: () => loopOf(0, 10, 1, "cut"), none: () => loopOf(0, 10, 1, "none") },
      reveal: () => at(98, 84, 0.78, loopOf(0, 8, 1, "loop")) + move("ex-show", arrow(46, 96, 46, 66, 5) + arrow(150, 66, 150, 96, 5), 0.4) + move("ex-pop", tick(166, 32, 1.1), 0.7) + move("ex-show", at(228, 88, 0.62, loopOf(0, 8, 1, "cut")) + at(312, 88, 0.62, loopOf(0, 8, 1, "none")), 0.9),
    },
    velcro: {
      stage: () => strapShoe(178, 218, 1.5, true) + ask(306, 184, 2.2),
      guess: { seed: () => burr(0, 0, 1.12), gum: () => pic("candy", 0, 0, 104), snail: () => pic("snail", 0, 0, 104) },
      reveal: () => pic("dog", 70, 74, 100) + move("ex-pop", burr(98, 96, 0.4) + burr(54, 112, 0.36) + burr(44, 88, 0.32), 0.2) + move("ex-show", arrow(126, 78, 146, 78), 0.6) + move("ex-pop", burr(196, 76, 0.86), 0.8) + move("ex-show", arrow(240, 78, 258, 78), 1.2) + move("ex-pop", strapShoe(312, 82, 0.82, true), 1.4),
    },
    kingfisher: {
      stage: () => `<rect x="-400" y="262" width="1200" height="100" fill="#cfd6de"/><path d="M-400 262 H800" ${pen(3)}/>` + `<g transform="translate(374 0) scale(-1 1)">${beakTrain(166, 226, 1.5)}</g>` + ask(52, 176, 2),
      guess: { king: () => pic("kingfisher", 0, 0, 106), duck: () => pic("duck", 0, 0, 104), parrot: () => pic("parrot", 0, 0, 106) },
      reveal: () => pic("kingfisher", 84, 74, 124) + move("ex-show", same(172, 78, 1), 0.4) + `<path d="M200 116 H380" ${pen(3)}/>` + move("ex-slide", `<g transform="translate(560 0) scale(-1 1)">${beakTrain(280, 86, 0.8)}</g>`, 0.6, 40),
    },
    xylo: {
      stage: () => longBars(140, 214, 1.4) + mallet(256, 214, 1.2) + ask(326, 246, 1.6),
      guess: { short: () => oneBar(-6, 14, 52, "#8fc3ea") + mallet(0, -2, 0.9), long: () => oneBar(-6, 14, 130, RED) + mallet(0, -2, 0.9) },
      reveal: () => oneBar(78, 84, 52, "#8fc3ea") + move("ex-wave", `<path d="M62 60 q6 -6 12 0 t12 0 M62 108 q6 -6 12 0 t12 0" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round"/>`, 0) + move("ex-pop", noteOf(136, 34, 1.2) + noteOf(158, 22, 0.8) + arrow(138, 104, 138, 66, 6), 0.4) + move("ex-show", oneBar(240, 84, 120, RED) + noteOf(324, 122, 1.1, "#8a5a3c") + arrow(328, 40, 328, 74, 6), 0.9),
    },
    glasslow: {
      guess: { full: () => tumbler(0, 10, 1.1, 90) + mallet(37, -40, 0.62, -42), half: () => tumbler(0, 10, 1.1, 48) + mallet(37, -40, 0.62, -42), empty: () => tumbler(0, 10, 1.1, 0) + mallet(37, -40, 0.62, -42) },
      reveal: () => [[78, 90, 104, "#3f5fae", 1.5], [188, 48, 70, "#5b9fe0", 1.1], [290, 0, 40, "#8fc3ea", 0.8]].map(([x, w, n, c, s], i) => move("ex-show", tumbler(x, 84, 0.94, w) + noteOf(x + 46, n, s, c), i * 0.4)).join(""),
    },
    fairrace: {
      stage: () => `<rect x="-400" y="150" width="1200" height="120" fill="#d9dfe6"/><path d="M-400 210 H800" stroke="#fff" stroke-width="4" stroke-dasharray="20 14"/>` + sidecar(100, 178, 76) + sidecar(100, 236, 76, true) + arrow(168, 178, 196, 178, 5) + arrow(168, 236, 196, 236, 5) + ask(268, 210, 2.6),
      guess: {
        same: () => `<rect x="-60" y="-70" width="120" height="140" fill="#d9dfe6"/>` + lineAt(20, -70, 140) + sidecar(-12, -30, 58) + sidecar(-12, 32, 58, true),
        push: () => `<rect x="-60" y="-70" width="120" height="140" fill="#d9dfe6"/>` + sidecar(16, -28, 56) + sidecar(16, 34, 56, true) + at(-32, -26, 0.8, pic("hand", 0, 0, 60), 90) + dash(-52, -52, 1, 1.1),
        ahead: () => `<rect x="-60" y="-70" width="120" height="140" fill="#d9dfe6"/>` + lineAt(-8, -70, 140) + sidecar(26, -30, 48) + sidecar(-34, 32, 44, true),
      },
      reveal: () => `<rect x="-400" y="10" width="1200" height="130" fill="#d9dfe6"/><path d="M-400 75 H800" stroke="#fff" stroke-width="4" stroke-dasharray="20 14"/>` + lineAt(92, 10, 130) + move("ex-slide", sidecar(196, 42, 72), 0.4, -142) + move("ex-slide", sidecar(288, 106, 72, true), 0.4, -234),
    },
    suntest: {
      stage: () => potOf(120, 216, 1.3) + potOf(208, 216, 1.3) + sunBall(306, 178, 20) + ask(306, 238, 1.8),
      guess: {
        one: () => sunny(-28, 14, 0.86) + shaded(24, 14, 0.74),
        both: () => sunBall(0, -42, 13) + potOf(-27, 18, 0.76) + potOf(26, 18, 0.76),
        none: () => shaded(-28, 14, 0.74) + shaded(24, 14, 0.74),
      },
      reveal: () => sunny(62, 84, 1.05) + shaded(132, 84, 1.02) + move("ex-show", arrow(180, 84, 202, 84), 0.6) + move("ex-pop", potOf(244, 92, 1.16), 0.9) + move("ex-pop", potOf(312, 92, 1.16, true), 1.2),
    },
    pepper: {
      stage: () => pepperIn(168, 238, 1.32) + soapDrop(168, 212, 1.05) + pic("pepper", 304, 208, 92),
      guess: { away: () => pepperIn(0, 8, 1.08, true) + arrow(-12, 8, -32, 8, 4) + arrow(12, 8, 32, 8, 4) + arrow(0, 2, 0, -8, 3) + arrow(0, 14, 0, 24, 3), still: () => pepperIn(0, 8, 1.08) },
      reveal: () => pepperIn(100, 92, 1) + soapDrop(100, 74, 0.86) + move("ex-show", arrow(172, 92, 194, 92), 0.4) + move("ex-pop", pepperIn(276, 92, 1.05, true), 0.7) + move("ex-show", arrow(262, 92, 242, 92, 5) + arrow(290, 92, 310, 92, 5), 1),
    },
  });

  // What the later batches (js/explore-parts/*-art.js) draw with.
  const KIT = {
    LINE, GOLD, CLAY, RED, YELLOW, BLUE, round, pen, at, pic, move, face, arrow, plus, no,
    same, question, ground, drops, steam, tank, melon, stone, inWater, orange, peeledIn, clayBowl, CLIP, clip,
    coin, foil, magnet, bar, glass, bottle, shade, treeShade, shadeTree, dayTree, boyAt, wallBear, WALL,
    bubble, wand, flag, storm, tomato, cucumber, carrot, twice, rootArt, SOIL, seedling, sprout, beans,
    darkBox, bidens, hookSeed, leafEggs, BUTTERFLY, tadpole, webFoot, puddle, dryMark, bigTree, wad, ice,
    scarfIce, paint, paints, paperTree, paperCup, cupPhone, HAIR, SKIN, kidHead, SMILE, WORRY, kid,
    underTable, dizzyKid, grandpa, stranger, GO, STOP, lightMan, zebra, road, SIGN, post, BUILDING, MAP_AT,
    townMap, BOWL, bowlOf, RICE, YEAR, mugwort, frontDoor, yearBeast, usedTissue, redApple, petals, BAG, lawn,
    wetPot, larvae, label, shaking, placesOf, NIGHT, night, twinkle, moonOf, sugar, sugars, sandHeap,
    beadPile, iceIn, beadsOut, icyGlass, cupDown, balloonOf, puffs, cubeOf, slopeOf, saw, pane, cloudOf,
    bugLegs, BUG, bigLeaf, crackEgg, pottedLean, daisyOf, inkGlass, drumOf, grains, stickOf, blindKid,
    smileOf, toothlessKid, newTooth, smoke, bagOf, peelOf, scrapsBin, dustbin, trainDoor, truckRoad,
    turningTruck, envelope, drawnSheet, saltHeap, saltPan, hush, cleanHand, germ, germsOn, gusts, balcony,
    roomOf, DOTS, ink, PINK, tear, MOOD, WHO, headOf, child, says, heart, ask, bang, loud, dash, block,
    blockTower, toyCar, football, openBook, deskOf, brokenPot, table, under, pushes, shouts, pulls, runner,
    runsOff, asks, teacherAnd, haha, PLAYS, wash, closeUp, shellOnly, webOf, boughOf, mimosa, potatoCut,
    lotusCut, soilBed, FLOWER, littleChick, HATCH, lensOf, seaAt, windOf, hermit, worm, mulberryLeaf, mungs,
    thermo, beatOf, bloodDrop, xray, spoonOf, soupOf, shirtOf, sunRays, breeze, heatOf, STRAW, redStraw,
    strawGlass, oilGlass, oilBottle, FLOOR, handCart, puffBag, airOf, fishOf, fatBlob, scentOf, trailOf,
    seaDad, seaMom, skyDay, starOf, earthHalf, turnRound, greySun, COLORS, bowOf, eyeOf, teaKettle, flameOf,
    mistOf, tinyDrops, iceCup, rawEgg, eggGlass, barMagnet, ring, clipBunch, sharpRock, midRock, roundRock,
    wavesOf, sproutsOf, flatBag, sky, globe, band, marsOf, jupiterOf, saturnOf, earthOf, astroOn, flyRock,
    moonDust, moonNight, moonGround, cabin, strapBag, zzz, fireStone, streak, bootMark, page, pagesOf, orbit,
    shades, skyBlue, puffy, flames, rocketUp, stationOf, capsuleOf, crewCapsule, chuteOf, satOf, roverOf,
    marsGround, venusOf, mercuryOf, neptuneOf, sunBall, SEVEN, dipperOf, cometOf, TAIWAN, taiwanOf, swirlOf,
    photoOf, typhoonOf, milky, strongKid, beamOf, voice, foamOn, towelOn, suns, sunUp, longHair, barberOf,
    noTissue, longSleeves, spray, coughs, handUp, strip, gate, wallSocket, zap, asphalt, zebraUp, carBack,
    tapOf, handsOf, soapBar, washes, honeyJar, coatOf, COATS, rainy, RAIN, lane, inBus, seatOf, grannyUp,
    grannyHalf, movingStairs, rail, wheeler, rampOf, steps3, cookiePack, shelfOf, doorOf, roomDoor, knocks,
    pillOf, pills, pillBox, sideCar, looksBack, moped, batteryBin, chipsOf, podOf, heapOf, receiptOf,
    numberBoard, cells, liftPanel, bigDots, guideStrip, caneMan, signer, deafEar, mold, toastOf, amis,
    amisDance, tombOf, sweepers, vegTruck, shopBoard, ducks, wobble, flame, lyingKid, looksAway, waterLine,
    calls, inWaterKid, atmOf, billOf, redHand, ouchLines, damOf, cleanPlant, passerBy, asksWhat, WOOD, room,
    tick, BOTTLES, bottleOf, wheelOf, cartOf, RAINS, rainOn, shelter, ROOFS, torchOf, powerOf, sweeper,
    wallAt, nailIn, beam, tallHouse, birdHands, tinOf, beansIn, sounds, cupOf, FRAMES, frameOf, pushHand,
    paperBridge, poleOf, TWISTED, bandPlane, bearChute, glassCup, WRAPS, wrapOf, soilOf, GARDEN, doorAuto,
    seeing, BARS, codeOf, snackBox, scanner, sunHouse, turbine, starPath, paperOf, BLUEWASH, flap, flipBook,
    sproutSt, standRuler, vinegarOf, powderSpoon, froth, leverOf, hill, bricksOf, tower, goldBall, footOf,
    loopOf, burr, strapShoe, foamTub, bubblesAt, beakTrain, longBars, oneBar, mallet, noteOf, tumbler, lineAt, sidecar, potOf,
    inDark, shaded, sunny, GRAINS, pepperIn, soapDrop,
  };
  parts.forEach((part) => Object.assign(ART, part(KIT)));

  const PET = "pets/bobo-happy";
  const svg = (box, inner, cls) => `<svg class="ex-art${cls ? ` ${cls}` : ""}" viewBox="${box}" aria-hidden="true">${inner}</svg>`;
  // How big a guess is drawn: [width, height] of its card, by how the cards are laid out.
  const SIZES = { three: [107, 134], two: [166, 134], tall: [107, 250], tall2: [166, 288], rows3: [343, 94], rows2: [343, 146], order: [107, 134], map: [107, 98] };

  // step: the question as it is played (js/explore.js makeStep), for the ones that change: which
  // side the sun is on (flip), where the buildings stand (places).
  function stage(id, pet, step) {
    const row = ART[id];
    return row && row.stage ? svg(row.box || "16 138 343 152", row.stage(pet || PET, step), step && step.flip ? "flip" : "") : "";
  }
  function guess(id, name, layout) {
    const [w, h] = SIZES[layout] || SIZES.three;
    return svg(`${-w / 2} ${-h / 2} ${w} ${h}`, ART[id].guess[name](), "");
  }
  // end: 寵物救援隊, the ending of another tool than the right one.
  function reveal(id, pet, step, end) {
    return svg("16 0 343 150", ART[id].reveal(pet || PET, step, end), step && step.flip ? "flip" : "");
  }
  // The pictures of the app that the drawings use (a test looks for each file).
  function pictures() {
    const out = new Set();
    Object.keys(ART).forEach((id) => {
      const row = ART[id];
      const all = [row.stage ? row.stage(PET) : "", row.reveal(PET)].concat((row.ends || []).map((end) => row.reveal(PET, null, end)), Object.keys(row.guess).map((name) => row.guess[name]()));
      all.join("").replace(/href="([^"]+)"/g, (_, file) => out.add(file));
    });
    return Array.from(out);
  }

  return { ART, SIZES, stage, guess, reveal, pictures };
});
