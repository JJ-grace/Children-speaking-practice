(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.trace = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 描注音, one kind of question of 認識注音: the child traces a big symbol with a finger, stroke by
  // stroke. A small hand shows the way along the dots until a finger comes. Leaving the path or going
  // the wrong way slides the line back to where the stroke began; nothing is ever marked as wrong.
  // TY tried a page with one symbol on 2026-12-29 and picked the wide tolerance (「寬鬆適合」).
  //
  // How many strokes, their order and their direction: 教育部《國語注音符號手冊》, 聲符說明表 and 韻符說明表,
  // which draw every symbol after each of its strokes. ㄓ and ㄖ have four there (three is also allowed).
  // The lines themselves are our own. The board is 360 × 360. A stroke is a path of M, L and Q.
  // The second number is how wide the line is: thinner where strokes lie close together.
  const SHAPES = {
    ㄅ: [42, "M126 48L86 164L262 142Q258 236 200 306L166 282"],
    ㄆ: [40, "M140 44L92 138L254 118Q212 238 66 314", "M122 168Q196 232 294 306"],
    ㄇ: [44, "M82 74L86 304", "M84 92Q172 76 256 74Q284 74 283 102L277 304"],
    ㄈ: [44, "M82 80L286 66", "M82 80L86 288L292 280"],
    ㄉ: [38, "M138 46L92 160L284 138Q278 240 216 310L182 286", "M192 150Q164 244 66 304"],
    ㄊ: [38, "M56 134L304 116", "M182 44Q158 160 84 274L262 254", "M222 194L290 306"],
    ㄋ: [40, "M94 70L250 54L138 164L262 148Q264 246 196 310L160 284"],
    ㄌ: [38, "M112 80L70 180L282 152Q276 250 218 314L184 290", "M200 42Q186 204 62 308"],
    ㄍ: [38, "M160 58L68 184L160 306", "M288 54L198 182L294 306"],
    ㄎ: [40, "M58 74L302 58", "M178 72L122 182L264 162Q258 256 206 314L172 290"],
    ㄏ: [44, "M98 76L302 62", "M98 76Q104 222 50 310"],
    ㄐ: [44, "M96 74L94 226L232 182", "M250 48L252 316"],
    ㄑ: [44, "M232 46L104 180L252 312"],
    ㄒ: [44, "M58 80L304 66", "M182 78L184 314"],
    ㄓ: [36, "M86 98L88 210L268 200", "M272 92L268 208", "M178 46L178 292", "M54 304L308 292"],
    ㄔ: [38, "M200 44Q152 106 84 142", "M230 118Q168 206 62 258", "M180 202L182 318"],
    ㄕ: [40, "M94 70L268 56L262 164", "M98 176L262 164", "M98 176Q100 252 54 314"],
    ㄖ: [34, "M80 66L82 304", "M80 66L280 60L278 304", "M152 142L208 214", "M82 292L278 286"],
    ㄗ: [42, "M66 78L282 64Q286 150 262 204L224 180", "M144 76L146 316"],
    ㄘ: [40, "M54 136L306 116", "M166 42L136 208L268 190Q258 264 190 316"],
    ㄙ: [42, "M182 48L74 286L258 264", "M218 178L294 308"],
    ㄚ: [44, "M74 64L176 184", "M290 58L180 186", "M180 186L180 318"],
    ㄛ: [40, "M66 70L298 56", "M202 64L200 136Q98 144 96 224Q98 304 192 304Q264 304 292 252"],
    ㄜ: [40, "M62 104L304 90", "M190 38L188 152Q94 160 92 234Q94 308 190 308Q264 308 294 256"],
    ㄝ: [38, "M50 158L310 134", "M232 50L228 218", "M116 64Q118 200 122 262Q126 290 156 290L290 284"],
    ㄞ: [34, "M66 66L300 52", "M108 106L92 184L276 162Q266 250 206 314", "M190 62Q186 214 58 312"],
    ㄟ: [44, "M70 90L150 76Q178 214 304 304"],
    ㄠ: [36, "M176 40L98 126L178 164", "M262 94L82 286L264 262", "M226 206L298 314"],
    ㄡ: [42, "M74 80L276 66Q230 222 58 312", "M108 148Q190 220 302 308"],
    ㄢ: [36, "M96 64L280 50L212 126", "M108 98L82 192L282 166Q266 252 186 316"],
    ㄣ: [42, "M92 62L80 198L284 170Q256 258 182 316"],
    ㄤ: [38, "M58 134L300 112", "M172 40Q178 222 52 312", "M208 128L208 262Q210 296 246 296L308 290"],
    ㄥ: [44, "M200 48L74 298L302 278"],
    ㄦ: [42, "M136 58Q142 232 52 312", "M220 50L220 256Q222 296 256 295L310 288"],
    ㄧ: [44, "M56 190L304 172"],
    ㄨ: [44, "M274 52Q212 212 58 312", "M84 102Q184 190 302 308"],
    ㄩ: [44, "M82 70L86 292L276 278", "M276 60L276 294"],
  };
  const SIZE = 360;

  // A path as points one unit apart. The browser could measure it too, but the tests have no browser.
  function points(d) {
    const nums = (text) => text.trim().split(/[\s,]+/).map(Number);
    const rough = [];
    (d.match(/[MLQ][^MLQ]*/g) || []).forEach((part) => {
      const n = nums(part.slice(1));
      const from = rough[rough.length - 1];
      if (part[0] !== "Q") { rough.push([n[0], n[1]]); return; }
      for (let k = 1; k <= 40; k += 1) {
        const t = k / 40;
        const u = 1 - t;
        rough.push([0, 1].map((i) => u * u * from[i] + 2 * u * t * n[i] + t * t * n[i + 2]));
      }
    });
    const out = [rough[0]];
    let left = 1;
    for (let i = 1; i < rough.length; i += 1) {
      let [x, y] = rough[i - 1];
      const [bx, by] = rough[i];
      let gap = Math.hypot(bx - x, by - y);
      while (gap >= left) {
        x += (bx - x) * left / gap;
        y += (by - y) * left / gap;
        out.push([x, y]);
        gap = Math.hypot(bx - x, by - y);
        left = 1;
      }
      left -= gap;
    }
    return out;
  }

  const made = {};
  function strokesOf(sym) {
    if (!SHAPES[sym]) return [];
    if (!made[sym]) made[sym] = SHAPES[sym].slice(1).map((d) => { const pts = points(d); return { d, pts, long: pts.length - 1 }; });
    return made[sym];
  }

  // How exact the finger must be, in pixels of the screen, because a finger is as big on a small phone
  // as on a large one. path: how far from the line. start: how near the start point a stroke may begin.
  // end: how near the end is enough. A finger that is lifted on the way may go on from there.
  const FEEL = { path: 48, start: 58, end: 26 };

  // The rules without the picture. unit: pixels of the screen per unit of the board.
  //   begin(p)  a finger comes down at p: true when a stroke starts or goes on
  //   move(p)   "on", "off" (left the path or went back) or "stroke" (reached the end)
  // done is how far along the stroke the finger is, for the picture. The rules themselves remember every
  // place on the line where the finger could be (maybe), because near a sharp turn (ㄋ, ㄑ, ㄠ) the lines
  // before and after it are both close to the finger. A place counts when it is near the finger and when
  // there is a way to it from an earlier one with every point near the finger. So a corner may be cut a
  // little, but no part of a stroke can be left out, and a finger that goes back runs out of places.
  function rules(sym) {
    const strokes = strokesOf(sym);
    const one = { strokes, now: 0, done: 0 };
    let maybe = [];
    let last = null;
    let wide = FEEL.path;
    const at = (i) => { const { pts } = strokes[one.now]; return pts[Math.max(0, Math.min(pts.length - 1, Math.round(i)))]; };
    const far = (a, b, unit) => Math.hypot(a[0] - b[0], a[1] - b[1]) * unit;
    one.at = at;
    one.begin = (p, unit) => {
      if (one.now >= strokes.length) return false;
      if (far(p, at(one.done), unit) > FEEL.start) {
        if (far(p, at(0), unit) > FEEL.start) return false;
        one.done = 0;
      }
      one.done = Math.round(one.done);
      last = p;
      maybe = [];
      maybe[one.done] = true;
      // A stroke may begin a little farther off than the line allows; then the finger has to come nearer.
      wide = Math.max(FEEL.path, far(p, at(one.done), unit) + 4);
      return true;
    };
    function step(p, unit) {
      const { pts, long } = strokes[one.now];
      const now = [];
      let best = -1;
      let near = Infinity;
      let nearest = Infinity;
      for (let i = 0; i <= long; i += 1) {
        if (!maybe[i] && !now[i - 1]) continue;
        const gap = far(pts[i], p, unit);
        if (gap > wide) continue;
        now[i] = true;
        nearest = Math.min(nearest, gap);
        const cost = gap + Math.abs(i - one.done) * unit * 0.1;
        if (cost < near) { near = cost; best = i; }
      }
      if (best < 0) return "off";
      maybe = now;
      wide = Math.max(FEEL.path, Math.min(wide, nearest + 4));
      one.done = best;
      return now[long] && far(pts[long], p, unit) <= Math.min(FEEL.end, long * unit * 0.4) ? "stroke" : "on";
    }
    // A fast finger sends few points, so the way between two of them is walked in small steps.
    one.move = (p, unit) => {
      const a = last || p;
      const n = Math.max(1, Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / 5));
      for (let k = 1; k <= n; k += 1) {
        const got = step([a[0] + (p[0] - a[0]) * k / n, a[1] + (p[1] - a[1]) * k / n], unit);
        if (got !== "on") { last = null; return got; }
      }
      last = p;
      return "on";
    };
    one.next = () => { one.now += 1; one.done = 0; last = null; return one.now < strokes.length; };
    return one;
  }

  const COLOURS = ["#ec7650", "#2f9478", "#4a86c5", "#b0609a"];
  const r1 = (n) => Math.round(n * 10) / 10;
  const line = (sym, i, colour, more) => `<path d="${strokesOf(sym)[i].d}" fill="none" stroke="${colour}" stroke-width="${more}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // The symbol with every stroke coloured, for the page after it.
  function finished(sym) {
    const [wide] = SHAPES[sym];
    return `<svg class="tr-board" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="描好的${sym}">${strokesOf(sym).map((s, i) => line(sym, i, COLOURS[i], wide - 4)).join("")}</svg>`;
  }

  const STAR = "M0 -15L4.4 -5.4 15 -4.6 7 2.6 9.4 13 0 7.6 -9.4 13 -7 2.6 -15 -4.6 -4.4 -5.4Z";
  const HAND = `<g transform="rotate(-24)"><path d="M-9 8a9 9 0 0 1 18 0v28q5-5 10-1 5-4 10 1 6-3 9 3v18q0 20-18 22H6Q-6 79-14 66l-12-18q-4-8 4-9 5 0 13 8z" fill="#ffe3cb" stroke="#7b5a45" stroke-width="4" stroke-linejoin="round"/><path d="M19 36v10M29 38v9" stroke="#7b5a45" stroke-width="3.5" stroke-linecap="round"/></g>`;

  function board(sym) {
    const [wide] = SHAPES[sym];
    const all = strokesOf(sym);
    return `<svg class="tr-board" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="照著圓點描${sym}">
      <g>${all.map((s, i) => line(sym, i, "#efe3d2", wide + 6)).join("")}</g>
      <g class="tr-ink">${all.map((s, i) => line(sym, i, COLOURS[i], wide).replace("<path", '<path visibility="hidden"')).join("")}</g>
      <g class="tr-marks"></g>
      <g class="tr-halo" visibility="hidden"><circle r="33" fill="#fff" fill-opacity=".45" stroke-width="6"/></g>
      <g class="tr-start" visibility="hidden"><g><circle r="19" fill="#fff" stroke-width="6"/><text text-anchor="middle" dy="8" font-size="23" font-weight="800"></text></g></g>
      <g class="tr-hand" visibility="hidden">${HAND}</g>
    </svg>`;
  }

  // The dots, arrows and end star of one stroke.
  function marks(sym, i) {
    const { pts, long } = strokesOf(sym)[i];
    const colour = COLOURS[i];
    const n = Math.max(2, Math.round((long - 36) / 29));
    const step = (long - 36) / n;
    const out = [];
    for (let k = 1; k < n; k += 1) {
      const d = Math.round(18 + k * step);
      const a = pts[Math.max(0, d - 3)];
      const b = pts[Math.min(long, d + 3)];
      const turn = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      out.push({ d, html: k % 3 === 2 || n === 2
        ? `<g transform="translate(${r1(pts[d][0])} ${r1(pts[d][1])})"><path d="M-5 -8L4 0L-5 8" fill="none" stroke="${colour}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${r1(turn)})"/></g>`
        : `<g transform="translate(${r1(pts[d][0])} ${r1(pts[d][1])})"><circle r="6" fill="${colour}"/></g>` });
    }
    const end = pts[long];
    out.push({ d: long + 7, html: `<g transform="translate(${r1(end[0])} ${r1(end[1])})"><path d="${STAR}" fill="#f0b429" stroke="#7b5a45" stroke-width="3" stroke-linejoin="round"/></g>` });
    return out;
  }

  // Puts the board of `sym` into box and follows the finger. on: { dot, back, stroke, end }, each called
  // with nothing. Returns { stop, release }: the page was left; the page was drawn again and box moved into it.
  function play(box, sym, on) {
    const win = box.ownerDocument.defaultView;
    const say = (kind) => { if (on && on[kind]) on[kind](); };
    const still = !!(win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches);
    box.innerHTML = board(sym);
    const svg = box.querySelector("svg");
    const inks = [...svg.querySelectorAll(".tr-ink path")];
    const [halo, start, hand, dotsAt] = [".tr-halo", ".tr-start", ".tr-hand", ".tr-marks"].map((sel) => svg.querySelector(sel));
    const run = rules(sym);
    let mode = "wait"; // wait, draw, back, over
    let finger = null; // the pointer that draws; every other one is left alone
    let lost = null; // a finger that left the path and is still down: it may slide back to the start
    let dots = [];
    let showing = 0;
    let sliding = 0;
    let rect = null;
    const measure = () => { rect = svg.getBoundingClientRect(); };
    const unit = () => (rect.width || SIZE) / SIZE;
    const place = (e) => [(e.clientX - rect.left) / unit(), (e.clientY - rect.top) / unit()];
    const show = (el, yes) => el.setAttribute("visibility", yes ? "visible" : "hidden");
    const put = (el, p) => el.setAttribute("transform", `translate(${r1(p[0])} ${r1(p[1])})`);

    function paint() {
      const ink = inks[run.now];
      show(ink, run.done > 0 || mode === "draw");
      ink.setAttribute("stroke-dasharray", `${Math.max(0.01, run.done)} 9999`);
      dots.forEach((dot) => dot.el.setAttribute("opacity", dot.d <= run.done + (mode === "draw" ? 6 : 0) ? 0 : 1));
      if (mode === "draw") put(halo, run.at(run.done));
    }

    function hideHand() { win.cancelAnimationFrame(showing); show(hand, false); }

    // The hand walks the rest of the stroke again and again until a finger comes.
    function showHand(pause) {
      hideHand();
      const from = run.done;
      const way = run.strokes[run.now].long - from;
      const time = Math.max(500, way * 6.5);
      put(hand, run.at(from));
      if (still) { show(hand, true); return; }
      let t0 = null;
      const go = (t) => {
        if (t0 === null) t0 = t + pause;
        const k = t - t0;
        if (k >= 0) {
          const u = Math.min(1, Math.max(0, (k - 250) / time));
          put(hand, run.at(from + way * (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u))));
          hand.setAttribute("opacity", Math.min(1, k / 200, Math.max(0, (time + 900 - k) / 250)));
          show(hand, true);
          if (k > time + 900) { show(hand, false); t0 = t + 700; }
        }
        showing = win.requestAnimationFrame(go);
      };
      showing = win.requestAnimationFrame(go);
    }

    function wait(pause) {
      mode = "wait";
      show(halo, false);
      put(start, run.at(run.done));
      show(start, true);
      paint();
      showHand(pause);
    }

    function newStroke() {
      const colour = COLOURS[run.now];
      const list = marks(sym, run.now);
      dotsAt.innerHTML = list.map((mark) => mark.html).join("");
      dots = list.map((mark, i) => ({ d: mark.d, el: dotsAt.children[i] }));
      halo.firstElementChild.setAttribute("stroke", colour);
      start.querySelector("circle").setAttribute("stroke", colour);
      const num = start.querySelector("text");
      num.setAttribute("fill", colour);
      num.textContent = String(run.now + 1);
      wait(500);
    }

    function draw(id) {
      finger = id;
      lost = null;
      mode = "draw";
      hideHand();
      show(start, false);
      show(halo, true);
      paint();
    }

    function slideBack() {
      lost = finger;
      finger = null;
      mode = "back";
      show(halo, false);
      say("back");
      const from = run.done;
      let t0 = null;
      const go = (t) => {
        if (t0 === null) t0 = t;
        const u = Math.min(1, (t - t0) / 420);
        run.done = u < 1 ? from * (1 - u) * (1 - u) : 0;
        paint();
        if (u < 1) sliding = win.requestAnimationFrame(go);
        else wait(300);
      };
      sliding = win.requestAnimationFrame(go);
    }

    function strokeDone() {
      const ink = inks[run.now];
      show(ink, true);
      ink.removeAttribute("stroke-dasharray");
      finger = null;
      lost = null;
      show(halo, false);
      if (run.next()) { say("stroke"); newStroke(); return; }
      mode = "over";
      hideHand();
      show(start, false);
      dotsAt.innerHTML = "";
      say("end");
    }

    function down(e) {
      if (e.button > 0 || finger !== null || mode !== "wait") return;
      measure();
      if (run.begin(place(e), unit())) {
        draw(e.pointerId);
        try { box.setPointerCapture(e.pointerId); } catch (err) { /* the finger is gone already */ }
        return;
      }
      // Not at the start point: nothing is wrong, the start point waves.
      if (lost !== null) return;
      start.classList.remove("call");
      svg.getBoundingClientRect();
      start.classList.add("call");
      showHand(150);
    }

    function move(e) {
      if (e.pointerId === lost && mode === "wait") {
        const p = place(e);
        const s = run.at(0);
        if (Math.hypot(p[0] - s[0], p[1] - s[1]) * unit() <= FEEL.start * 0.7 && run.begin(p, unit())) draw(e.pointerId);
        return;
      }
      if (e.pointerId !== finger || mode !== "draw") return;
      const before = run.done;
      const list = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
      for (const one of (list.length ? list : [e])) {
        const got = run.move(place(one), unit());
        if (got === "off") { slideBack(); return; }
        if (got === "stroke") { strokeDone(); return; }
      }
      if (dots.some((dot) => dot.d > before && dot.d <= run.done)) say("dot");
      paint();
    }

    function up(e) {
      if (e.pointerId === lost) lost = null;
      if (e.pointerId !== finger) return;
      finger = null;
      if (run.done < 8) run.done = 0;
      wait(500);
    }

    // iPhone: no scrolling, zooming or magnifying glass while a finger is on the board.
    const hold = (e) => { if (e.cancelable) e.preventDefault(); };
    const heard = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["touchstart", hold], ["touchmove", hold], ["contextmenu", hold]];
    heard.forEach(([kind, fn]) => box.addEventListener(kind, fn, { passive: false }));
    measure();
    newStroke();
    return {
      // The finger that was drawing does not reach a box that was moved: the child goes on from there.
      release() {
        finger = null;
        lost = null;
        if (mode === "draw") wait(500);
      },
      stop() {
        win.cancelAnimationFrame(showing);
        win.cancelAnimationFrame(sliding);
        heard.forEach(([kind, fn]) => box.removeEventListener(kind, fn));
      },
    };
  }

  return { SHAPES, SIZE, FEEL, points, strokesOf, rules, marks, finished, play };
});
