(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-life-art.js") : root.BOBO.mathLifeArt);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathTurnArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base) {
  // Solid things that can be looked at from anywhere, for the explanations of 學數學 (TY, 2026-12-28: 「這種立體題的
  // 說明要有動畫」, 「這題也是」). A thing is a list of round and flat parts in space; from every side it is drawn from
  // that one list, so what is seen at the end of a turn is the same drawing as on the card.
  //
  // In space x is ahead, y to its right hand, z up from the ground. It is turned by `spin` degrees, as a clock
  // seen from above; `tilt` is how far the eye has come down: 0 straight from above, 90 level with the ground. The
  // eye is at the lower edge of the picture then, so what was at the bottom is nearest.
  const { FILL, INK, LINE, pen, r1 } = base.kit;
  const shade = (hex, by) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * by))).toString(16).padStart(2, "0")).join("")}`;
  const sin = (deg) => { const v = Math.sin((deg * Math.PI) / 180); return Math.abs(v) < 1e-9 ? 0 : v; };
  const cos = (deg) => sin(deg + 90);
  // A point in space => [right, down, near].
  function eyeFrom(spin, tilt) {
    const [cs, ss, ct, st] = [cos(spin), sin(spin), cos(tilt), sin(tilt)];
    return ([x, y, z]) => { const v = x * ss + y * cs; return [x * cs - y * ss, v * ct - z * st, v * st + z * ct]; };
  }
  // The outline round points of the plane.
  function hull(points) {
    const list = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = (all) => all.reduce((out, p) => {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 1e-9) break;
        out.pop();
      }
      out.push(p);
      return out;
    }, []).slice(0, -1);
    return half(list).concat(half(list.slice().reverse()));
  }
  const line = (points) => points.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(" L");
  const ring = (n) => Array.from({ length: n }, (_, i) => [cos((i * 360) / n), sin((i * 360) / n)]);
  const CIRCLE = ring(20);

  // The parts. key: where it counts as being when they are put in order, the farthest first; those as far go in the
  // order of the list.
  const ball = (c, r, fill, more) => Object.assign({ k: "ball", c, r, fill, key: c }, more);
  // Round what is at the corners, each corner a ball of the size `round`.
  const body = (points, round, fill, more) => Object.assign({ k: "body", points, round, fill, key: [0, 1, 2].map((i) => points.reduce((sum, p) => sum + p[i], 0) / points.length) }, more);
  // Something flat, or a line, that lies on a part: seen from its outer side only.
  const flat = (points, n, fill, more) => Object.assign({ k: "flat", points, n, fill, w: 2 }, more);
  const trace = (points, n, more) => Object.assign({ k: "trace", points, n, w: 2.2 }, more);
  // An eye on a ball.
  const eye = (c, r, dir, size) => ({ k: "dot", c: c.map((v, i) => v + dir[i] * r), n: dir, r: size });
  const both = (make) => [make(-1), make(1)];

  function drawPart(part, see) {
    if (part.k === "ball") {
      // The outline of an egg is an ellipse from every side.
      const [o, ...ways] = [[0, 0, 0], [part.r[0], 0, 0], [0, part.r[1], 0], [0, 0, part.r[2]]].map(see);
      const [x, y] = see(part.c);
      const m = ways.map((p) => [p[0] - o[0], p[1] - o[1]]);
      const sum = (f) => m.reduce((all, p) => all + f(p), 0);
      const [xx, yy, xy] = [sum((p) => p[0] * p[0]), sum((p) => p[1] * p[1]), sum((p) => p[0] * p[1])];
      const [mid, off] = [(xx + yy) / 2, Math.hypot((xx - yy) / 2, xy)];
      const turn = off < 1e-6 ? 0 : (Math.atan2(2 * xy, xx - yy) * 90) / Math.PI;
      return `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(Math.sqrt(mid + off))}" ry="${r1(Math.sqrt(Math.max(0, mid - off)))}" transform="rotate(${r1(turn)} ${r1(x)} ${r1(y)})" fill="${part.fill}" ${pen(part.w || 2.6)}/>`;
    }
    if (part.k === "body") {
      const spots = part.points.map(see);
      const all = part.round ? spots.flatMap(([x, y]) => CIRCLE.map(([a, b]) => [x + a * part.round, y + b * part.round])) : spots;
      return `<path d="M${line(hull(all))} Z" fill="${part.fill}" ${pen(part.w || 2.6)}/>`;
    }
    // How much of it is turned this way.
    const seen = see(part.n)[2] - see([0, 0, 0])[2];
    if (seen <= 0.03) return "";
    if (part.k === "dot") { const [x, y] = see(part.c); return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${part.r}" fill="${INK}"/>`; }
    if (part.k === "trace") return `<path d="M${line(part.points.map(see))}" fill="none" ${pen(part.w)}/>`;
    return `<path d="M${line(part.points.map(see))} Z" fill="${part.fill}" ${part.w ? pen(part.w) : ""}/>`;
  }
  // The parts of a thing, each with what lies on it, seen with that turn and tilt.
  function drawn(parts, spin, tilt) {
    const see = eyeFrom(spin, tilt);
    return parts.map((part, i) => ({ part, i, near: see(part.key)[2] })).sort((a, b) => (Math.abs(a.near - b.near) < 0.01 ? a.i - b.i : a.near - b.near))
      .map(({ part }) => drawPart(part, see) + (part.on || []).map((one) => drawPart(one, see)).join("")).join("");
  }

  // ---------- 誰拍的照片 ----------
  const DARK = "#55504b";
  const PANE = "#e3f2fc";
  const LAMP = "#ffd23f";
  const STOP = "#c4262e";
  const ORANGE = "#f08a3c";
  const SKIN = "#cfe59a";
  const SHELL = "#7fb85e";
  // A wheel that stands along x: a disc of that size between two places on y.
  const wheel = (x, z, r, inner, outer, key) => body(CIRCLE.flatMap(([a, b]) => [[x + a * r, inner, z + b * r], [x + a * r, outer, z + b * r]]), 0, DARK, { w: 2, key, on: [flat(CIRCLE.map(([a, b]) => [x + a * r * 0.45, outer, z + b * r * 0.45]), [0, Math.sign(outer), 0], "#e9e3da", { w: 0 })] });
  // The shell of the turtle: the upper part of an egg.
  const DOME = { c: [-3, 0, 9], r: [31, 27, 33] };
  // On it, by the way round and the height (0 the rim, 90 the top).
  const onDome = (round, up, far) => [cos(round) * cos(up), sin(round) * cos(up), sin(up)].map((v, i) => DOME.c[i] + v * DOME.r[i] * (far || 1));
  const domeOut = (round, up) => { const v = [cos(round) * cos(up) / DOME.r[0], sin(round) * cos(up) / DOME.r[1], sin(up) / DOME.r[2]]; const size = Math.hypot(...v); return v.map((one) => one / size); };
  const seam = (a, b) => Array.from({ length: 4 }, (_, i) => [0, 1].map((k) => a[k] + ((b[k] - a[k]) * i) / 4).concat([0, 1].map((k) => a[k] + ((b[k] - a[k]) * (i + 1)) / 4)))
    .map(([r1a, u1, r2, u2]) => trace([onDome(r1a, u1), onDome(r2, u2)], domeOut((r1a + r2) / 2, (u1 + u2) / 2), { w: 2 }));
  const THINGS = {
    car: [
      ...[-22, 22].flatMap((x) => both((s) => wheel(x, 9, 9, s * 15, s * 27, [0, s * 27, -20]))),
      body([-30, 30].flatMap((x) => [-16, 16].flatMap((y) => [16, 22].map((z) => [x, y, z]))), 9, FILL.red, {
        on: [trace([[39, -7, 20], [39, 7, 20]], [1, 0, 0]), trace([[39, -7, 15], [39, 7, 15]], [1, 0, 0]), flat([[-39, -9, 14], [-39, 9, 14], [-39, 9, 22], [-39, -9, 22]], [-1, 0, 0], "#fffdf8")],
      }),
      ...both((s) => ball([34, s * 15.5, 24], [6, 6.5, 6.5], LAMP, { w: 2.2 })),
      ...both((s) => ball([-36, s * 16, 25], [4, 6, 5], STOP, { w: 2 })),
      body([[-21, -18, 31], [-21, 18, 31], [15, -18, 31], [15, 18, 31], [-13, -14, 49], [-13, 14, 49], [6, -14, 49], [6, 14, 49]], 2, FILL.red, {
        key: [0, 0, 60],
        on: [
          flat([[16, -15, 33], [16, 15, 33], [8.6, 12, 47], [8.6, -12, 47]], [0.89, 0, 0.45], PANE),
          flat([[-22, -15, 33], [-22, 15, 33], [-15.4, 12, 47], [-15.4, -12, 47]], [-0.9, 0, 0.43], PANE),
          ...both((s) => flat([[-17, s * 19.6, 33], [-6, s * 19.6, 33], [-6, s * 16.4, 47], [-11, s * 16.4, 47]], [0, s * 0.97, 0.22], PANE)),
          ...both((s) => flat([[-1, s * 19.6, 33], [12, s * 19.6, 33], [5, s * 16.4, 47], [-1, s * 16.4, 47]], [0, s * 0.97, 0.22], PANE)),
          flat([[-13, -13, 51], [6, -13, 51], [6, 13, 51], [-13, 13, 51]], [0, 0, 1], shade(FILL.red, 1.08), { w: 1.8 }),
        ],
      }),
    ],
    duck: [
      body([[-27, -7, 24], [-27, 7, 24], [-25, 0, 13], [-44, 0, 33]], 1.5, FILL.yellow, { key: [-40, 0, 8] }),
      ball([-4, 0, 18], [30, 23, 18], FILL.yellow),
      ...both((s) => ball([-8, s * 20, 21], [16, 5, 10], shade(FILL.yellow, 0.9), { w: 2.2, key: [-8, s * 24, 21] })),
      ball([33, 0, 42], [10, 9, 4.6], ORANGE, { w: 2.2 }),
      ball([15, 0, 46], [17, 17, 17], FILL.yellow, { on: both((s) => eye([15, 0, 46], 16, [0.79, s * 0.5, 0.36], 3)) }),
    ],
    plane: [
      ...both((s) => body([[-6, s * 8, 20], [12, s * 8, 20], [4, s * 41, 22], [-8, s * 41, 22]], 2, FILL.red, { key: [0, s * 30, 12] })),
      body([[-39, 0, 31], [-22, 0, 36], [-38, 0, 53], [-45, 0, 53]], 1.8, FILL.red, { key: [-34, 0, 45] }),
      ...both((s) => body([[-40, s * 3, 27], [-28, s * 3, 27], [-34, s * 19, 28], [-41, s * 19, 28]], 1.6, FILL.red, { w: 2.2, key: [-34, s * 12, 18] })),
      ...both((s) => body([[9, s * 7, 16], [9, s * 12, 6]], 0.8, LINE, { w: 1.6, key: [9, s * 9, -30] })),
      ...both((s) => wheel(9, 5.5, 5.5, s * 10, s * 14, [9, s * 14, -25])),
      ball([-2, 0, 26], [41, 15, 15], FILL.blue),
      ball([12, 0, 37], [11, 9, 7.5], PANE, { w: 2.2, key: [12, 0, 46] }),
      body([[41, -14, 11], [41, 14, 41]], 1.6, LINE, { w: 1.6, key: [45, 0, 26] }),
      ball([42, 0, 26], [4, 5.4, 5.4], LAMP, { w: 2, key: [47, 0, 26] }),
    ],
    turtle: [
      ...[-19, 15].flatMap((x) => both((s) => ball([x, s * 21, 7], [8, 8, 7], SKIN, { key: [0, 0, -10] }))),
      body([[-30, -4, 11], [-30, 4, 11], [-43, 0, 7]], 1.2, SKIN, { w: 2.2, key: [-38, 0, -8] }),
      body([[20, 0, 13], [34, 0, 21]], 7, SKIN, { key: [30, 0, 5] }),
      body(ring(24).flatMap((_, i) => [0, 25, 50, 75].map((up) => onDome(i * 15, up))), 0, SHELL, {
        on: [0, 60, 120, 180, 240, 300].flatMap((a) => seam([a, 52], [a + 60, 52]).concat(seam([a, 52], [a, 4]))),
      }),
      ball([38, 0, 25], [14, 14, 14], SKIN, { on: both((s) => eye([38, 0, 25], 13.2, [0.83, s * 0.42, 0.34], 3)).concat(trace([-28, -18, -9, 0, 9, 18, 28].map((a) => [38 + 13 * cos(a), 14 * sin(a), 17.5 + (a * a) / 260]), [0.95, 0, -0.2])) }),
    ],
  };
  // From above, its front to the right when it is not turned.
  const thing = (name, spin, tilt) => drawn(THINGS[name], spin, tilt);
  // How it has to be turned for the one who sees it like that, looking up from the lower edge.
  const VIEW_SPIN = { front: 90, back: 270, sideR: 0, sideL: 180 };
  const seenFrom = (name, view) => thing(name, VIEW_SPIN[view], 90);
  // How far it reaches [from, to] in the picture, over and down.
  function reach(name, spin, tilt) {
    const see = eyeFrom(spin, tilt);
    const spots = THINGS[name].flatMap((part) => (part.k === "ball" ? [-1, 1].flatMap((s) => [0, 1, 2].map((i) => see(part.c.map((v, k) => v + (k === i ? s * part.r[i] : 0))))) : part.points.flatMap((p) => { const [x, y] = see(p); return [[x - part.round, y - part.round], [x + part.round, y + part.round]]; })));
    return [0, 1].map((i) => [Math.min(...spots.map((p) => p[i])), Math.max(...spots.map((p) => p[i]))]);
  }
  const two = (n) => Math.floor(n * 100) / 100;
  // SIZES[name]: its middle along x; above, how large it is in the field so that its half length is 38; for each view how
  // large in a photo that has room for 74 by 54, its feet on the ground.
  const SIZES = Object.fromEntries(Object.keys(THINGS).map((name) => {
    const [from, to] = reach(name, 0, 0)[0];
    return [name, Object.assign({ mid: r1((from + to) / 2), above: two(76 / (to - from)) }, Object.fromEntries(Object.keys(VIEW_SPIN).map((view) => {
      const [[left, right], [top]] = reach(name, VIEW_SPIN[view], 90);
      return [view, two(Math.min(74 / (right - left), 54 / -top))];
    })))];
  }));
  // The thing with its middle over (0, 0).
  function stood(name, spin, tilt, scale) {
    const [x, y] = eyeFrom(spin, tilt)([-SIZES[name].mid * scale, 0, 0]);
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${Math.round(scale * 1000) / 1000})">${thing(name, spin, tilt)}</g>`;
  }

  // ---------- 立體形狀 ----------
  // Round (0, 0). At this tilt they look as on the cards of js/math-more-art.js.
  const REST = 69;
  const BOX = { half: 22.6, high: 36, tilt: 58 };
  // over: 0 to 1, it goes head over heels once, so that every side of it comes round.
  function form(name, color, over) {
    const fill = FILL[color];
    const dark = shade(fill, 0.86);
    const light = shade(fill, 1.1);
    const turned = -360 * (over || 0);
    if (name === "ball") {
      const see = eyeFrom(0, 75 + turned);
      // The seam round it, as much of it as is in front.
      const spots = ring(48).map(([a, b]) => see([a * 34, b * 34, 0]));
      const start = spots.findIndex((p, i) => p[2] >= 0 && spots[(i + 47) % 48][2] < 0);
      const front = start < 0 ? spots : Array.from({ length: 48 }, (_, i) => spots[(start + i) % 48]).filter((p) => p[2] >= 0);
      return `<circle r="34" fill="${fill}" ${pen(3)}/><path d="M${line(front)}" fill="none" stroke="${dark}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-20 -14 Q-14 -24 -2 -26" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
    }
    if (name === "box") {
      const see = eyeFrom(45, BOX.tilt + turned);
      const [a, h] = [BOX.half, BOX.high / 2 + 2];
      const face = (n, points, bright) => (see(n)[2] > 0.01 ? `<path d="M${line(points.map(see))} Z" fill="${bright}" ${pen(3)}/>` : "");
      return [[1, 0, dark], [0, 1, fill], [-1, 0, dark], [0, -1, fill]].map(([x, y, bright]) => face([x, y, 0], [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, up]) => (x ? [x * a, s * a, up * h] : [s * a, y * a, up * h])), bright)).join("")
        + [1, -1].map((z) => face([0, 0, z], [[-a, -a, z * h], [a, -a, z * h], [a, a, z * h], [-a, a, z * h]], light)).join("");
    }
    const see = eyeFrom(0, REST + turned);
    const [r, low, high] = name === "cone" ? [30, -28, 38] : [25, -28, 28];
    const disc = (z, keep) => ring(40).filter((p) => !keep || p[0] * r >= 8).map(([a, b]) => [a * r, b * r, z]);
    const top = (keep) => (name === "cone" ? [[0, 0, high]] : disc(high, keep));
    const face = (z, way) => (see([0, 0, way])[2] > 0.01 ? `<path d="M${line(disc(z).map(see))} Z" fill="${light}" ${pen(3)}/>` : "");
    const whole = `M${line(hull(disc(low).concat(top()).map(see)))} Z`;
    return `<path d="${whole}" fill="${fill}"/><path d="M${line(hull(disc(low, true).concat(top(true)).map(see)))} Z" fill="${dark}"/><path d="${whole}" fill="none" ${pen(3)}/>${face(low, -1)}${name === "cone" ? "" : face(high, 1)}`;
  }

  return { THINGS: Object.keys(THINGS), VIEW_SPIN, SIZES, thing, stood, seenFrom, form, eyeFrom };
});
