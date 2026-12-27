(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-start-art.js") : root.BOBO.mathStartArt, inNode ? require("./math-wide.js") : root.BOBO.mathWide);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathWideArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, wide) {
  // The pictures of js/math-wide.js, made like those of js/math-start-art.js: spec, board, scene and idea.
  // A part with data-say lights up while that part of the question is said (js/app.js mtSaid, sayParts in js/math-wide.js).
  const { LINE, INK, pen, r1, svg, pic, text, cross, at } = base.kit;
  const { FILL, mix, shade, path, area, ARROW } = base.tools;
  const { shape, WOOD, OK } = base.startTools;
  const ORANGE = "#e0862a";
  const PINK = "#b94570";
  const LIT = "#ffe9a6";
  const said = (name, inner) => `<g class="mt-say" opacity="0" data-say="${name}">${inner}</g>`;
  const box = (x, y, w, h, fill, line, width, r) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r === undefined ? 10 : r}" fill="${fill}" stroke="${line || "#eadbc6"}" stroke-width="${width || 2}"/>`;
  // A number on a small card, round (x, y); a question mark while it is not known.
  const digitBox = (n, x, y, look) => box(x - 27, y - 22, 54, 44, look === "ask" ? "#fff0cf" : look === "ok" ? "#eef8f0" : "#fffdf8", look === "ask" ? ORANGE : look === "ok" ? OK : "#eadbc6", look ? 3.4 : 2) + text(look === "ask" ? "？" : n, x, y, 28, look === "ask" ? "#d9921a" : PINK);
  const tick = (x, y, s) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s || 1})"><circle r="13" fill="${OK}" stroke="#fff" stroke-width="2.4"/><path d="M-6 0 L-1.5 5 L7 -5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;

  // ---------- 球滾下來 ----------
  const beaker = (color, x, y, s) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s})"><path d="M-27 0 L-20 36 Q-19 41 -14 41 H14 Q19 41 20 36 L27 0 Z" fill="${FILL[color]}" ${pen(3)}/><path d="M-19 7 L-15 28" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6" fill="none"/></g>`;
  const ballAt = (x, y) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${wide.BALL}" fill="${FILL.pink}" ${pen(2.6)}/><circle cx="${r1(x - 3)}" cy="${r1(y - 3)}" r="2.4" fill="#fff" opacity=".85"/>`;
  function rollField(step, ball, ok) {
    const n = step.colors.length;
    const low = wide.cupTop(step.rows);
    const high = low + 46;
    const boards = step.boards.map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${WOOD}" stroke-width="5.4" stroke-linecap="round"/>`).join("");
    const cup = (i) => beaker(step.colors[i], wide.cupX(i, n), low, 1);
    const right = Number(step.right);
    // The ball goes into its cup, behind the front of it.
    return svg(320, high, boards + step.colors.map((_, i) => (i === right ? "" : cup(i))).join("") + (ok ? `<rect x="${r1(wide.cupX(right, n) - 35)}" y="${low - 7}" width="70" height="52" rx="12" fill="#eef8f0" stroke="${OK}" stroke-width="4"/>` : "") + ball + cup(right)
      + (ball ? "" : ballAt(step.x, 13) + `<path d="M${step.x} 25 V33 M${step.x - 5} 29 L${step.x} 34 L${step.x + 5} 29" fill="none" stroke="${ORANGE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`));
  }
  // go: 0 to 1 along its whole way.
  function rollScene(step, now) {
    const { way } = wide.rollWay(step.boards, step.colors.length, step.x, 15);
    const points = way.map((p, i) => (i === way.length - 1 ? [p[0], wide.cupTop(step.rows) + 16] : p));
    const parts = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    let left = (now.go || 0) * parts.reduce((sum, one) => sum + one, 0);
    let i = 0;
    while (i < parts.length - 1 && left > parts[i]) { left -= parts[i]; i += 1; }
    const t = Math.min(1, left / parts[i]);
    const [x, y] = [mix(points[i][0], points[i + 1][0], t), mix(points[i][1], points[i + 1][1], t)];
    const trace = points.slice(0, i + 1).concat([[x, y]]);
    return rollField(step, `<path d="${path(trace)}" fill="none" stroke="${ORANGE}" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>${ballAt(x, y)}`, now.ok);
  }

  // ---------- 誰拍的照片 ----------
  // Each thing round (0, 0): from above (its front to the right), from the front, from the back and from the side
  // (its front to the right), about 80 across.
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 3}" fill="${INK}"/>`;
  const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#55504b" ${pen(2)}/><circle cx="${x}" cy="${y}" r="${r * 0.4}" fill="#e9e3da"/>`;
  const PANE = "#e3f2fc";
  const body = (d, fill, w) => `<path d="${d}" fill="${fill}" ${pen(w || 2.6)}/>`;
  const oval = (x, y, rx, ry, fill, w) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${pen(w || 2.6)}/>`;
  const bar = (x, y, w, h, r, fill, line) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${pen(line || 2.6)}/>`;
  const LAMP = "#ffd23f";
  const STOP = "#c4262e";
  const LOOKS = {
    car: {
      top: () => [[-24, -21], [12, -21], [-24, 14], [12, 14]].map(([x, y]) => bar(x, y, 13, 7, 3, "#55504b", 1.6)).join("") + bar(-37, -17, 74, 34, 13, FILL.red) + body("M10 -13 L19 -10 V10 L10 13 Z", PANE, 2) + body("M-19 -12 L-25 -9 V9 L-19 12 Z", PANE, 2) + bar(-16, -12, 24, 24, 5, shade(FILL.red, 1.12), 2) + bar(31, -15, 8, 9, 4, LAMP, 1.8) + bar(31, 6, 8, 9, 4, LAMP, 1.8) + bar(-39, -14, 5, 8, 2, STOP, 1.6) + bar(-39, 6, 5, 8, 2, STOP, 1.6),
      front: () => bar(-31, 20, 13, 14, 4, "#55504b") + bar(18, 20, 13, 14, 4, "#55504b") + body("M-24 -2 L-16 -28 H16 L24 -2 Z", PANE) + bar(-37, -4, 74, 30, 11, FILL.red) + `<circle cx="-24" cy="10" r="7.5" fill="${LAMP}" ${pen(2.2)}/><circle cx="24" cy="10" r="7.5" fill="${LAMP}" ${pen(2.2)}/><path d="M-9 8 H9 M-9 14 H9" ${pen(2.4)}/>`,
      back: () => bar(-31, 20, 13, 14, 4, "#55504b") + bar(18, 20, 13, 14, 4, "#55504b") + body("M-23 -4 L-17 -28 H17 L23 -4 Z", FILL.red) + bar(-14, -23, 28, 15, 4, PANE, 2.2) + bar(-37, -6, 74, 32, 11, FILL.red) + bar(-33, 3, 11, 9, 2, STOP, 2) + bar(22, 3, 11, 9, 2, STOP, 2) + bar(-12, 9, 24, 11, 2, "#fffdf8", 2),
      side: () => body("M-22 -4 L-13 -26 H9 L22 -4 Z", FILL.red) + body("M-15 -6 L-9 -20 H-3 V-6 Z", PANE, 2) + body("M2 -6 V-20 H7 L14 -6 Z", PANE, 2) + body("M-42 -4 H30 Q43 -2 43 12 V20 H-42 Z", FILL.red) + wheel(-23, 20, 10) + wheel(24, 20, 10) + bar(37, 2, 6, 8, 3, LAMP, 1.8) + bar(-43, 0, 5, 9, 2, STOP, 1.8),
    },
    duck: {
      top: () => body("M-22 -9 L-38 0 L-22 9 Z", FILL.yellow) + oval(-6, 0, 24, 18, FILL.yellow) + body("M-16 -10 Q-2 -16 6 -8 Q-4 -4 -16 -10 Z", shade(FILL.yellow, 0.9), 1.8) + body("M-16 10 Q-2 16 6 8 Q-4 4 -16 10 Z", shade(FILL.yellow, 0.9), 1.8) + body("M24 -6 L39 0 L24 6 Z", "#f08a3c", 2.2) + `<circle cx="17" cy="0" r="12" fill="${FILL.yellow}" ${pen(2.6)}/>` + eye(21, -6, 2.4) + eye(21, 6, 2.4),
      front: () => oval(0, 15, 31, 19, FILL.yellow) + `<circle cx="0" cy="-12" r="20" fill="${FILL.yellow}" ${pen(2.6)}/>` + eye(-8, -16, 3) + eye(8, -16, 3) + body("M-10 -7 Q0 -13 10 -7 Q0 3 -10 -7 Z", "#f08a3c", 2.2),
      back: () => `<circle cx="0" cy="-12" r="20" fill="${FILL.yellow}" ${pen(2.6)}/>` + oval(0, 15, 31, 19, FILL.yellow) + body("M-12 14 Q0 -14 12 14 Q0 22 -12 14 Z", shade(FILL.yellow, 0.9), 2.4),
      side: () => body("M-24 4 L-42 -8 L-36 18 Z", FILL.yellow) + oval(-6, 15, 32, 18, FILL.yellow) + `<circle cx="17" cy="-13" r="17" fill="${FILL.yellow}" ${pen(2.6)}/>` + body("M32 -16 L46 -10 L32 -5 Z", "#f08a3c", 2.2) + eye(22, -17, 3) + body("M-20 10 Q-6 2 8 12 Q-6 26 -20 10 Z", shade(FILL.yellow, 0.9), 2.2),
    },
    plane: {
      top: () => body("M-4 -8 L-12 -36 H2 L12 -8 Z", FILL.red) + body("M-4 8 L-12 36 H2 L12 8 Z", FILL.red) + body("M-28 -4 L-36 -17 H-26 L-18 -4 Z", FILL.red, 2.2) + body("M-28 4 L-36 17 H-26 L-18 4 Z", FILL.red, 2.2) + oval(0, 0, 34, 10, FILL.blue) + body("M12 -7 Q20 0 12 7 Q6 0 12 -7 Z", PANE, 2) + `<path d="M37 -15 V15" ${pen(5)}/><circle cx="35" cy="0" r="4" fill="${LAMP}" ${pen(1.8)}/>`,
      front: () => body("M-44 0 H44 V8 H-44 Z", FILL.red) + wheel(-13, 27, 6) + wheel(13, 27, 6) + `<path d="M-13 21 L-8 12 M13 21 L8 12" ${pen(3)}/><circle cx="0" cy="2" r="19" fill="${FILL.blue}" ${pen(2.6)}/>` + body("M-10 -8 Q0 -18 10 -8 Q0 -4 -10 -8 Z", PANE, 2) + `<path d="M0 -20 V26" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="3" r="6" fill="${LAMP}" ${pen(2.2)}/>`,
      back: () => body("M-44 0 H44 V8 H-44 Z", FILL.red) + wheel(-13, 27, 6) + wheel(13, 27, 6) + `<path d="M-13 21 L-8 12 M13 21 L8 12" ${pen(3)}/><circle cx="0" cy="2" r="19" fill="${FILL.blue}" ${pen(2.6)}/>` + body("M-22 -2 H22 V4 H-22 Z", shade(FILL.red, 0.9), 2.2) + body("M-4 2 L-3 -31 H3 L4 2 Z", FILL.red, 2.4),
      side: () => body("M-38 -2 L-44 -26 H-32 L-20 -4 Z", FILL.red) + body("M-42 -4 Q-20 -12 12 -12 Q38 -12 38 2 Q38 14 12 14 Q-20 14 -42 -4 Z", FILL.blue) + body("M14 -11 Q28 -10 30 -2 H14 Z", PANE, 2) + body("M-10 4 H12 L2 14 H-20 Z", FILL.red, 2.2) + `<path d="M8 14 L12 22" ${pen(3)}/>` + wheel(13, 26, 6) + `<path d="M41 -15 V19" ${pen(5)}/><circle cx="40" cy="2" r="4" fill="${LAMP}" ${pen(1.8)}/>`,
    },
    turtle: {
      top: () => [[13, -19, 40], [13, 19, -40], [-17, -18, -40], [-17, 18, 40]].map(([x, y, turn]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="10" transform="rotate(${turn} ${x} ${y})" fill="#cfe59a" ${pen(2.2)}/>`).join("") + body("M-24 -4 L-38 0 L-24 4 Z", "#cfe59a", 2) + oval(31, 0, 10, 8.5, "#cfe59a", 2.2) + eye(34, -4, 2) + eye(34, 4, 2) + oval(-1, 0, 26, 21, "#7fb85e") + `<path d="M-9 -9 H7 L13 0 L7 9 H-9 L-15 0 Z M-9 -9 L-14 -17 M7 -9 L11 -18 M13 0 H25 M7 9 L11 18 M-9 9 L-14 17 M-15 0 H-27" fill="none" ${pen(2)}/>`,
      front: () => body("M-37 14 Q-34 -26 0 -26 Q34 -26 37 14 Z", "#7fb85e") + oval(-22, 20, 9, 11, "#cfe59a") + oval(22, 20, 9, 11, "#cfe59a") + `<circle cx="0" cy="7" r="18" fill="#cfe59a" ${pen(2.6)}/>` + eye(-7, 3, 3) + eye(7, 3, 3) + `<path d="M-6 12 Q0 17 6 12" fill="none" ${pen(2.4)}/>`,
      back: () => oval(-22, 20, 9, 11, "#cfe59a") + oval(22, 20, 9, 11, "#cfe59a") + body("M-37 14 Q-34 -26 0 -26 Q34 -26 37 14 Z", "#7fb85e") + `<path d="M-11 -14 H11 L17 0 H-17 Z M-17 0 L-24 13 M17 0 L24 13 M-11 -14 L-16 -21 M11 -14 L16 -21" fill="none" ${pen(2)}/>` + body("M-6 13 L0 29 L6 13 Z", "#cfe59a", 2.2),
      side: () => oval(-19, 21, 8, 11, "#cfe59a") + oval(14, 21, 8, 11, "#cfe59a") + body("M-32 13 L-45 18 L-32 20 Z", "#cfe59a", 2) + body("M22 14 Q28 -6 36 -9 Q48 -8 45 3 Q42 10 34 11 L30 19 Z", "#cfe59a") + eye(38, -2, 2.8) + body("M-35 16 Q-33 -24 -4 -24 Q25 -24 27 16 Z", "#7fb85e") + `<path d="M-14 -11 H6 L12 3 H-20 Z M-20 3 L-26 15 M12 3 L17 15 M-14 -11 L-19 -18 M6 -11 L11 -18" fill="none" ${pen(2)}/>`,
    },
  };
  const seenFrom = (thing, view) => (view === "sideL" ? `<g transform="scale(-1 1)">${LOOKS[thing].side()}</g>` : LOOKS[thing][view === "sideR" ? "side" : view]());
  // A photo with its white frame, round (0, 0), 96 by 104.
  const photo = (thing, view) => `<g transform="rotate(3)">${bar(-48, -50, 96, 104, 5, "#fff", 2.4)}<rect x="-41" y="-43" width="82" height="74" rx="3" fill="#dcecf8"/><path d="M-41 24 H41 V28 Q41 31 38 31 H-38 Q-41 31 -41 28 Z" fill="#cbe0b4"/>${at(0, -5, seenFrom(thing, view), "scale(.82)")}</g>`;
  // The camera of one who stands at a place, its lens towards the middle (drawn for the place on the right).
  const camera = `<rect x="-6" y="-11" width="15" height="22" rx="3.6" fill="#6f7782" ${pen(2.2)}/><rect x="-14" y="-7" width="9" height="14" rx="2.4" fill="#aeb8c4" ${pen(2)}/>`;
  const PLACE = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const FIELD = 206;
  // on: 0 to 1, how bright the view of the one who took it is; ok: that one is framed.
  function photoField(step, now) {
    const mid = FIELD / 2;
    const it = step.spots.find((one) => one.who === step.it);
    const cone = (place, fill, strength) => `<path transform="rotate(${place * 90})" d="M50 0 L24 -25 V25 Z" fill="${fill}" fill-opacity="${strength}"/>`;
    const spots = step.spots.map((one) => {
      const [dx, dy] = PLACE[one.place];
      const mine = now && one === it;
      const [x, y] = [mid + dx * 79, mid + dy * 79];
      return (mine && now.ok ? `<circle cx="${r1(x)}" cy="${r1(y)}" r="25" fill="#eef8f0" stroke="${OK}" stroke-width="4"/>` : "") + pic(one.who, x - 23, y - 23, 46) + `<g transform="translate(${mid + dx * 54} ${mid + dy * 54}) rotate(${one.place * 90})">${camera}</g>`;
    }).join("");
    return `<rect x="1" y="1" width="${FIELD - 2}" height="${FIELD - 2}" rx="16" fill="#e8f2dc" stroke="#d3e2c0" stroke-width="2"/><g transform="translate(${mid} ${mid})">${step.spots.map((one) => cone(one.place, now && one === it ? "#ffcf4d" : "#fff", now ? (one === it ? 0.35 + 0.65 * (now.on || 0) : 0.4) : 0.75)).join("")}<g transform="rotate(${step.turn * 90}) scale(.94)">${LOOKS[step.thing].top()}</g></g>${spots}`;
  }
  // go: 0 to 1, the photo comes out of the camera to its place.
  function photoBoard(step, now) {
    const it = step.spots.find((one) => one.who === step.it);
    const [dx, dy] = PLACE[it.place];
    const go = now ? now.go || 0 : 1;
    const [x, y, s] = [mix(FIELD / 2 + dx * 54, 264, go), mix(FIELD / 2 + dy * 54, 103, go), mix(0.15, 1, go)];
    return svg(320, 206, photoField(step, now) + (go > 0 ? `<g transform="translate(${r1(x)} ${r1(y)}) scale(${Math.round(s * 100) / 100})">${photo(step.thing, step.view)}</g>` : ""));
  }

  // ---------- 都會走到 ----------
  const mark = ({ shape: name, color }, s) => `<g transform="scale(${s})">${shape(name, FILL[color])}</g>`;
  // a, b: how many squares of the row and of the column have been walked; ok: the one of both is framed.
  function meetBoard(step, now) {
    const n = step.size;
    const g = n > 3 ? 42 : 48;
    const walker = 46;
    const room = walker + 22;
    const left = 160 - (n * g) / 2;
    const top = step.end === "top" ? room : 4;
    const high = n * g + room + 4;
    const [a, b] = now ? [now.a || 0, now.b || 0] : [0, 0];
    const cells = step.cells.map((cell, i) => {
      const [r, c] = [Math.floor(i / n), i % n];
      const inRow = r === step.row && (step.side === "left" ? c : n - 1 - c) < a;
      const inCol = c === step.col && (step.end === "top" ? r : n - 1 - r) < b;
      return `<rect x="${r1(left + c * g)}" y="${r1(top + r * g)}" width="${g}" height="${g}" fill="${inRow && inCol ? "#cfeccf" : inRow ? LIT : inCol ? "#cfe6f7" : "#fffdf8"}" ${pen(2.2)}/>${at(left + (c + 0.5) * g, top + (r + 0.5) * g, mark(cell, n > 3 ? 0.58 : 0.68))}`;
    }).join("");
    const ok = now && now.ok ? `<rect x="${r1(left + step.col * g)}" y="${r1(top + step.row * g)}" width="${g}" height="${g}" rx="4" fill="none" stroke="${OK}" stroke-width="6"/>` : "";
    const y = top + (step.row + 0.5) * g;
    const x = left + (step.col + 0.5) * g;
    const fromLeft = step.side === "left";
    const fromTop = step.end === "top";
    const edge = fromLeft ? left : left + n * g;
    const out = fromLeft ? -1 : 1;
    const down = fromTop ? -1 : 1;
    const rim = fromTop ? top : top + n * g;
    return svg(320, high, cells + ok
      + pic(step.pair[0], edge + out * (walker / 2 + 27) - walker / 2, y - walker / 2, walker) + at(edge + out * 14, y, ARROW(20), fromLeft ? "" : "rotate(180)")
      + pic(step.pair[1], x - walker / 2, rim + down * (walker / 2 + 21) - walker / 2, walker) + at(x, rim + down * 12, ARROW(16), `rotate(${fromTop ? 90 : -90})`));
  }

  // ---------- 猜數字 ----------
  // Ten to a line; from below the question mark. out: which are no longer it; ring: the ones just spoken of.
  function clueBoard(step, now) {
    const rows = step.top / 10;
    const top = 62;
    const high = top + rows * 56;
    const x = (n) => 19 + ((n - 1) % 10) * 31.3;
    const y = (n) => top + 12 + Math.floor((n - 1) / 10) * 56;
    const out = now ? now.out || [] : [];
    const lines = Array.from({ length: rows }, (_, i) => `<path d="M8 ${top + 12 + i * 56} H312" ${pen(3)}/>`).join("");
    const names = { [step.low]: "over", [step.high]: "under" };
    step.not.forEach((n) => { names[n] = `not${n}`; });
    const numbers = Array.from({ length: step.top }, (_, i) => i + 1).map((n) => {
      const off = out.includes(n);
      const it = now && now.ok && n === step.n;
      return (names[n] && !now ? said(names[n], `<circle cx="${r1(x(n))}" cy="${y(n) + 23}" r="15" fill="${LIT}" stroke="${ORANGE}" stroke-width="2.6"/>`) : "")
        + (it ? `<circle cx="${r1(x(n))}" cy="${y(n) + 23}" r="16" fill="#eef8f0" stroke="${OK}" stroke-width="4"/>` : now && (now.ring || []).includes(n) ? `<circle cx="${r1(x(n))}" cy="${y(n) + 23}" r="15" fill="${LIT}" stroke="${ORANGE}" stroke-width="2.6"/>` : "")
        + `<g${off ? ' opacity=".32"' : ""}><path d="M${r1(x(n))} ${y(n) - 6} V${y(n) + 6}" ${pen(3)}/>${text(n, x(n), y(n) + 23, n > 9 ? 18 : 21, INK)}</g>`;
    }).join("");
    const card = digitBox(step.n, 160, 27, now && now.ok ? "ok" : "ask");
    return svg(320, high, lines + numbers + said("ask", box(127, 1, 66, 52, "none", ORANGE, 4, 14)) + card);
  }

  // ---------- 數字機器 ----------
  // go: how many numbers have gone through (1.5: the second one is in the machine); rule: what it does is written on it.
  function millBoard(step, now) {
    const [left, right] = [52, 268];
    const go = now ? now.go || 0 : 0;
    const y = (i) => 33 + i * 70;
    const machine = `<path d="M116 20 Q116 8 128 8 H192 Q204 8 204 20 V186 Q204 198 192 198 H128 Q116 198 116 186 Z" fill="${FILL.green}" ${pen(3)}/>`
      + [0, 1, 2].map((i) => `<rect x="108" y="${y(i) - 18}" width="14" height="36" rx="4" fill="#5b4a3f"/><rect x="198" y="${y(i) - 18}" width="14" height="36" rx="4" fill="#5b4a3f"/>`).join("")
      + `<circle cx="140" cy="68" r="6" fill="${FILL.red}" ${pen(2)}/><circle cx="160" cy="68" r="6" fill="${FILL.yellow}" ${pen(2)}/><circle cx="180" cy="68" r="6" fill="${FILL.blue}" ${pen(2)}/>`
      + (now && now.rule ? box(127, 114, 66, 42, "#fffdf8", ORANGE, 3.4, 12) + text(wide.MILL_RULES[step.rule][2], 160, 135, 27, PINK) : `<path d="M138 138 q5.5 -12 11 0 t11 0 t11 0 t11 0" fill="none" ${pen(3)}/>`);
    const rows = step.rows.concat([[step.c, step.n]]).map(([a, b], i) => {
      const last = i === 2;
      // The number goes in, what became of it comes out.
      const p = now ? Math.max(0, Math.min(1, go - i)) : 0;
      const moving = p > 0 && p < 1 ? (p < 0.5 ? digitBox(a, mix(left, 118, p * 2), y(i)) : digitBox(b, mix(202, right, p * 2 - 1), y(i))) : "";
      const outLook = last ? (now && now.ok ? "ok" : "ask") : "";
      const lights = now ? "" : said(`in${i}`, box(left - 31, y(i) - 26, 62, 52, "none", ORANGE, 4, 13)) + (last ? "" : said(`out${i}`, box(right - 31, y(i) - 26, 62, 52, "none", ORANGE, 4, 13)));
      return { under: moving, over: digitBox(a, left, y(i)) + (last && now && go >= 3 && !now.ok ? digitBox(b, right, y(i)) : digitBox(b, right, y(i), outLook)) + at(93, y(i), ARROW(22)) + at(227, y(i), ARROW(22)) + lights };
    });
    return svg(320, 206, rows.map((row) => row.over).join("") + rows.map((row) => row.under).join("") + machine);
  }

  // ---------- 兩個圈圈 ----------
  const HOOP = { y: 112, r: 74, x: [118, 202] };
  // Half the width and height of what both have in common.
  const LENS = (HOOP.x[1] - HOOP.x[0]) / 2;
  const TALL = Math.sqrt(HOOP.r ** 2 - LENS ** 2);
  const splash = (color) => `<path d="M0 -19 C5 -13 8 -15 13 -13 C12 -8 14 -5 19 0 C13 3 14 8 12 13 C7 12 5 14 1 19 C-3 13 -8 15 -13 13 C-12 7 -14 4 -19 1 C-13 -3 -14 -8 -12 -13 C-7 -12 -4 -13 0 -19 Z" fill="${FILL[color]}" ${pen(2.2)}/>`;
  const outline = (name) => `<g transform="scale(.72)">${shape(name, "#fffdf8", `stroke="${LINE}" stroke-width="3.4" stroke-linejoin="round"`)}</g>`;
  // The place in the first hoop alone, in both, in the second alone, or all but the hoops.
  function zoneShape(zone, fill) {
    const [a, b] = HOOP.x;
    const [mid, r] = [(a + b) / 2, HOOP.r];
    const [up, low] = [r1(HOOP.y - TALL), r1(HOOP.y + TALL)];
    if (zone === "both") return `<path d="M${mid} ${up} A${r} ${r} 0 0 1 ${mid} ${low} A${r} ${r} 0 0 1 ${mid} ${up} Z" fill="${fill}"/>`;
    if (zone === "none") return `<path fill-rule="evenodd" d="M14 18 H306 V206 H14 Z M${mid} ${up} A${r} ${r} 0 1 0 ${mid} ${low} A${r} ${r} 0 1 0 ${mid} ${up} Z" fill="${fill}"/>`;
    const way = zone === "first" ? 0 : 1;
    return `<path d="M${mid} ${up} A${r} ${r} 0 1 ${way} ${mid} ${low} A${r} ${r} 0 0 ${1 - way} ${mid} ${up} Z" fill="${fill}"/>`;
  }
  const rings = (w) => HOOP.x.map((x) => `<circle cx="${x}" cy="${HOOP.y}" r="${HOOP.r}" fill="none" stroke="${LINE}" stroke-width="${w}"/>`).join("");
  const zoneCard = ({ zone }) => `<rect x="14" y="18" width="292" height="188" rx="18" fill="#fffdf8" stroke="#d8c6ae" stroke-width="4"/>${zoneShape(zone, "#ffc93c")}${rings(8)}`;
  const PUT = { first: [92, 112], both: [160, 112], second: [228, 112], none: [294, 188] };
  // tested: how many of the hoops have been asked; go: 0 to 1, it comes to its place.
  function hoopsBoard(step, now) {
    const tag = (i, inner) => `<circle cx="${i ? 268 : 52}" cy="42" r="27" fill="#fffdf8" ${pen(3)}/>${at(i ? 268 : 52, 42, inner)}`;
    const go = now ? now.go || 0 : 0;
    const from = [32, 186];
    const to = PUT[step.zone];
    const tested = now ? now.tested || 0 : 0;
    const yes = [step.it.color === step.color, step.it.shape === step.shape];
    const small = (one, x, y) => at(x, y, mark(one, 0.68));
    const [x, y] = [mix(from[0], to[0], go), mix(from[1], to[1], go) - 30 * Math.sin(Math.PI * go)];
    return svg(320, 214, (now ? (now.ok ? zoneShape(step.zone, "#d8f0d3") : "") : said("first", `<circle cx="${HOOP.x[0]}" cy="${HOOP.y}" r="${HOOP.r}" fill="${LIT}"/>`) + said("second", `<circle cx="${HOOP.x[1]}" cy="${HOOP.y}" r="${HOOP.r}" fill="${LIT}"/>`))
      + rings(5) + tag(0, splash(step.color)) + tag(1, outline(step.shape))
      + small(step.inside.first[0], 84, step.zone === "first" && go ? 76 : 88) + small(step.inside.first[1], 84, step.zone === "first" && go ? 150 : 138) + small(step.inside.second[0], 236, step.zone === "second" && go ? 76 : 88) + small(step.inside.second[1], 236, step.zone === "second" && go ? 150 : 138)
      + yes.slice(0, tested).map((one, i) => (one ? tick(i ? 290 : 74, 20, 0.95) : cross(i ? 290 : 74, 20, 9))).join("")
      + (go ? "" : said("it", `<circle cx="${from[0]}" cy="${from[1]}" r="27" fill="${LIT}" stroke="${ORANGE}" stroke-width="3"/>`) + `<circle cx="${from[0]}" cy="${from[1]}" r="24" fill="#fff" stroke="#eadbc6" stroke-width="2.4"/>` + text("？", from[0] + 42, from[1], 26, "#d9921a"))
      + at(x, y, mark(step.it, 0.82)));
  }

  // ---------- 圖案是幾 ----------
  const SIGN_FILL = { star: "yellow", moon: "blue", heart: "red" };
  const sign = (name, s) => mark({ shape: name, color: SIGN_FILL[name] }, s);
  // known: the pictures whose number has been found, in this order; ok: also the one that is asked for.
  function worthBoard(step, now) {
    const n = step.rows.length;
    const h = 66;
    const high = n * h + 4;
    const names = Object.keys(step.values);
    const known = names.slice(0, now ? now.known || 0 : 0).concat(now && now.ok ? step.it : []);
    const one = (name, x, y) => at(x, y, sign(name, 1)) + (known.includes(name) ? `<circle cx="${x + 19}" cy="${y + 15}" r="13" fill="${name === step.it && now.ok ? OK : "#fff"}" stroke="${name === step.it && now.ok ? "#fff" : ORANGE}" stroke-width="2.6"/>${text(step.values[name], x + 19, y + 15, 18, name === step.it && now.ok ? "#fff" : PINK)}` : "");
    return svg(320, high, step.rows.map((row, i) => {
      const y = i * h + h / 2 + 2;
      const lit = now && now.row === i;
      return `<rect x="14" y="${r1(y - 29)}" width="292" height="58" rx="15" fill="${lit ? "#fff3cf" : "#fffdf8"}" stroke="${lit ? ORANGE : "#eadbc6"}" stroke-width="${lit ? 3.4 : 2}"/>${now ? "" : said(`row${i}`, box(14, y - 29, 292, 58, "#fff3cf", ORANGE, 3.4, 15))}${one(row.a, 62, y)}${text("+", 111, y, 34, LINE)}${one(row.b, 160, y)}${text("=", 211, y, 34, LINE)}${text(row.n, 260, y, 38, PINK)}`;
    }).join(""));
  }

  // ---------- 數字表 ----------
  // walked: how many squares of the way from the nearest number there have been taken.
  function gridBoard(step, now) {
    const [w, h] = [70, 54];
    const [left, top] = [160 - 1.5 * w, 14];
    const seen = new Set(step.seen.map(String));
    const way = wide.gridWay(step);
    const cells = [[step.start[0], step.start[1]]];
    way.forEach((one) => { const [r, c] = cells[cells.length - 1]; cells.push([r + ({ down: 1, up: -1 }[one] || 0), c + ({ right: 1, left: -1 }[one] || 0)]); });
    const walked = now ? now.walked || 0 : 0;
    const been = now && now.lit ? cells.slice(0, walked + 1).map(String) : [];
    const mid = ([r, c]) => [left + (c + 0.5) * w, top + (r + 0.5) * h];
    // The table goes on all round.
    const more = [0, 1, 2, 3].map((i) => `<path d="M${left - 24} ${top + i * h} H${left} M${left + 3 * w} ${top + i * h} H${left + 3 * w + 24} M${left + i * w} ${top - 12} V${top} M${left + i * w} ${top + 3 * h} V${top + 3 * h + 12}" stroke="#dccab2" stroke-width="2.4" stroke-dasharray="5 4" fill="none"/>`).join("");
    const squares = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => {
      const [x, y] = mid([r, c]);
      const it = r === step.r && c === step.c;
      const here = been.includes(String([r, c]));
      const done = it && now && now.ok;
      const known = seen.has(String([r, c])) || here;
      return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="${done ? "#d8f0d3" : here ? LIT : it ? "#fff0cf" : "#fffdf8"}" ${pen(2.6)}/>${it && !now ? said("ask", `<rect x="${x - w / 2 + 3}" y="${y - h / 2 + 3}" width="${w - 6}" height="${h - 6}" rx="6" fill="none" stroke="${ORANGE}" stroke-width="5"/>`) : ""}${known || done ? text(wide.cellNo(step.from, r, c), x, y, 28, PINK) : it ? text("？", x, y, 30, "#d9921a") : ""}`;
    })).join("");
    const steps = way.slice(0, walked).map((one, i) => {
      const [[x1, y1], [x2, y2]] = [mid(cells[i]), mid(cells[i + 1])];
      const side = one === "right" || one === "left";
      const label = { right: "+1", left: "−1", down: "+10", up: "−10" }[one];
      const [x, y] = [(x1 + x2) / 2, (y1 + y2) / 2];
      return `<rect x="${r1(x - (side ? 15 : 18))}" y="${r1(y - 11)}" width="${side ? 30 : 36}" height="22" rx="11" fill="${ORANGE}" stroke="#fff" stroke-width="2"/>${text(label, x, y, 15, "#fff")}`;
    }).join("");
    return svg(320, 190, more + squares + steps);
  }

  // ---------- all kinds ----------
  const CARDS = {
    beaker: [64, 52, 5, ({ color }) => beaker(color, 0, 0, 1)], mark: [64, 64, 32, (o) => mark(o, 1)],
  };
  const KINDS = base.KINDS.concat(Object.keys(CARDS), "zone");
  function spec(option) {
    if (option.k === "zone") return svg(320, 224, zoneCard(option));
    if (!CARDS[option.k]) return base.spec(option);
    const [w, h, y, draw] = CARDS[option.k];
    return svg(w, h, at(w / 2, y, draw(option)));
  }
  const DRAW = { roll: (step, now) => (now ? rollScene(step, now) : rollField(step, "")), photo: photoBoard, meet: meetBoard, clue: clueBoard, mill: millBoard, hoops: hoopsBoard, worth: worthBoard, grid: gridBoard };
  const board = (step) => (DRAW[step.key] ? DRAW[step.key](step) : base.board(step));
  const scene = (step, show) => (DRAW[step.key] ? DRAW[step.key](step, show || {}) : base.scene(step, show));
  function idea(key) {
    if (key === "roll") return svg(110, 100, `<path d="M12 26 L70 44 M98 56 L44 74" ${pen(8)}/>${ballAt(30, 16)}${beaker("blue", 28, 72, 0.6)}`);
    if (key === "photo") return svg(100, 108, at(50, 52, photo("car", "front"), "scale(.94)"));
    if (key === "meet") return svg(120, 120, `<path d="M60 8 V112 M8 60 H112" stroke="${ORANGE}" stroke-width="5" stroke-dasharray="1 10" stroke-linecap="round"/><rect x="34" y="34" width="52" height="52" rx="8" fill="${LIT}" ${pen(3)}/>${at(60, 60, mark({ shape: "star", color: "yellow" }, 0.8))}`);
    if (key === "clue") return svg(60, 50, digitBox(0, 30, 25, "ask"));
    if (key === "mill") return svg(150, 90, `<rect x="45" y="12" width="60" height="66" rx="10" fill="${FILL.green}" ${pen(3)}/>${text("+2", 75, 45, 28, "#fff")}${at(22, 45, ARROW(28))}${at(128, 45, ARROW(28))}`);
    if (key === "hoops") return svg(320, 224, zoneCard({ zone: "both" }));
    if (key === "worth") return svg(130, 60, at(34, 30, sign("star", 0.95)) + text("=", 76, 30, 32, LINE) + text("？", 110, 30, 34, "#d9921a"));
    if (key === "grid") return svg(110, 90, [0, 1, 2, 3].map((i) => box(5 + (i % 2) * 50, 5 + Math.floor(i / 2) * 40, 50, 40, i === 3 ? "#fff0cf" : "#fffdf8", LINE, 2.6, 2) + text(["12", "13", "22", "？"][i], 30 + (i % 2) * 50, 25 + Math.floor(i / 2) * 40, 22, i === 3 ? "#d9921a" : PINK)).join(""));
    return base.idea(key);
  }
  return Object.assign({}, base, { KINDS, spec, board, scene, idea, PHOTO_LOOKS: LOOKS, seenFrom });
});
