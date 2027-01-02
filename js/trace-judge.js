(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./trace.js") : root.BOBO.trace);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.traceJudge = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (trace) {
  // 困難 in 描注音, 描字母 and 描數字 (TY, 2027-01-02: 「描寫系列困難的可以不提示順序，偵測小朋友的筆順判斷嗎」): the child
  // sees only the pale shape and writes it alone. Any line may come first and from either end; once the whole shape is
  // written it is judged by what the sources of js/trace.js say about order and direction.
  //
  // What is judged: the strokes came in the right order, and each was written from its start to its end.
  // What is not: where the finger was lifted (a stroke in two pieces, or two strokes in one go: the sources differ), a
  // line gone over twice, and how well it is on the line. Where the sources differ every one of their ways is right
  // (WAYS). To call a right way wrong is worse than to let a wrong one pass.
  const STEP = 6; // one place on a stroke for each so many units of the board

  // Other ways that are right too. order: the strokes of js/trace.js in the order they come; back: written from their
  // end; not in order: may be left out, then it does not matter when or how it is written.
  const WAYS = {
    // 《國語注音符號手冊》: 「可簡化為三筆」, drawn there as 凵, then the middle, then the bottom; and ㄴ, ㄱ, then the dot.
    ㄓ: [{ order: [0, 1, 2, 3], back: [1] }],
    ㄖ: [{ order: [0, 3, 1, 2] }],
    // The worksheet of zeroegg.tw has no short line.
    7: [{ order: [1] }],
  };
  // The shape is done without these.
  const MAY_MISS = { 7: [0] };

  // What is said after a wrong one; the question itself is each unit's own (LINES.write there).
  const LINES = {
    watch: "看看小手怎麼寫。",
    only: "從這裡開始，一筆寫完。",
    first: "先寫這一筆。",
    then: "再寫這一筆。",
    last: "最後寫這一筆。",
    onLine: "跟著淺淺的線寫。", // after a few lines that are nothing of the shape
  };
  const strokeLine = (i, n) => (n === 1 ? LINES.only : i === 0 ? LINES.first : i < n - 1 ? LINES.then : LINES.last);

  const waysOf = (sym) => [{ order: trace.strokesOf(sym).map((_, i) => i) }].concat(WAYS[sym] || []);

  const hyp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  // The places of a symbol: every STEP units of every stroke, with the way the stroke goes there.
  const made = {};
  function placesOf(sym) {
    if (made[sym]) return made[sym];
    const list = [];
    const strokes = trace.strokesOf(sym).map(({ pts, long }, s) => {
      const from = list.length;
      const n = long ? Math.max(1, Math.round(long / STEP)) : 0;
      for (let k = 0; k <= n; k += 1) {
        const d = Math.round(long * k / Math.max(1, n));
        const [a, b] = [pts[Math.max(0, d - 5)], pts[Math.min(long, d + 5)]];
        const len = hyp(a, b) || 1;
        list.push({ s, k, p: pts[d], way: [(b[0] - a[0]) / len, (b[1] - a[1]) / len] });
      }
      return { from, n: n + 1, dot: !long, round: long > 200 && hyp(pts[0], pts[long]) < 20 };
    });
    made[sym] = { list, strokes };
    return made[sym];
  }

  // A line as points STEP apart, however fast the finger was.
  function even(points) {
    const out = [points[0]];
    points.forEach((p) => {
      let last = out[out.length - 1];
      for (let gap = hyp(last, p); gap >= STEP; gap = hyp(last, p)) {
        last = [last[0] + (p[0] - last[0]) * STEP / gap, last[1] + (p[1] - last[1]) * STEP / gap];
        out.push(last);
      }
    });
    return out;
  }

  // Which places the finger went along, and which way: the cheapest walk over the places (Viterbi). Far from the line
  // and across it cost; so does a jump to another line or turning round, so that a crossing or a corner does not
  // change the line. Gives for each point { at: place, back }.
  const COST = { across: 1.6, pace: 0.08, jump: 1.3 };
  function walkOf(sym, points, unit) {
    const { list } = placesOf(sym);
    const reach = trace.feelOf(sym).path / unit;
    const line = even(points);
    const many = list.length * 2; // state: place * 2, + 1 when it goes back
    let cost = new Float64Array(many);
    const from = [];
    line.forEach((p, i) => {
      const [a, b] = [line[Math.max(0, i - 2)], line[Math.min(line.length - 1, i + 2)]];
      const len = hyp(a, b) || 1;
      const way = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
      const next = new Float64Array(many);
      const came = new Int32Array(many);
      let low = 0;
      if (i) for (let j = 1; j < many; j += 1) if (cost[j] < cost[low]) low = j;
      list.forEach((place, k) => {
        const off = hyp(p, place.p) / reach;
        const along = way[0] * place.way[0] + way[1] * place.way[1];
        [0, 1].forEach((back) => {
          const j = k * 2 + back;
          let best = i ? cost[low] + COST.jump : 0;
          let prev = low;
          if (i) {
            for (let step = 0; step <= 4; step += 1) {
              const q = back ? k + step : k - step;
              if (q < 0 || q >= list.length || list[q].s !== place.s) break;
              const c = cost[q * 2 + back] + Math.abs(step - 1) * COST.pace;
              if (c < best) { best = c; prev = q * 2 + back; }
            }
          }
          next[j] = best + off * off + COST.across * (1 - (back ? -along : along)) / 2;
          came[j] = prev;
        });
      });
      from.push(came);
      cost = next;
    });
    let j = cost.indexOf(Math.min(...cost));
    const out = [];
    for (let i = line.length - 1; i >= 0; i -= 1) {
      out.unshift({ at: j >> 1, back: Boolean(j & 1) });
      j = from[i][j];
    }
    return out;
  }

  // One shape being written. add(points, unit): a line of the finger, from down to up, in units of the board; gives
  // "stray" (nothing of the shape: it is forgotten), "more" or "done". judge(): once it is done.
  const GAP = 40; // in px of the screen: so much of a line may be missing anywhere
  const DOT = 46;
  function writing(sym) {
    const { list, strokes } = placesOf(sym);
    const fwd = list.map(() => []); // when the finger went along each place the right way
    const back = list.map(() => []);
    let time = 0;
    const one = { lines: 0 };

    function note(walk) {
      walk.forEach((here, i) => {
        time += 1;
        const was = walk[i - 1];
        const mark = (k) => (here.back ? back : fwd)[k].push(time);
        mark(here.at);
        // Places passed over by a quick step.
        if (was && was.back === here.back && list[was.at].s === list[here.at].s && Math.abs(was.at - here.at) <= 4) {
          for (let k = Math.min(was.at, here.at) + 1; k < Math.max(was.at, here.at); k += 1) mark(k);
        }
      });
    }
    const went = (k) => fwd[k].length > 0 || back[k].length > 0;

    // The places of a stroke that are still to be written.
    function missing(s, unit) {
      const { from, n, dot } = strokes[s];
      if (dot) return went(from) ? [] : [from];
      const most = Math.min(GAP / unit / STEP, n * 0.3);
      const out = [];
      let run = [];
      for (let k = from; k <= from + n; k += 1) {
        if (k < from + n && !went(k)) { run.push(k); continue; }
        if (run.length > most) out.push(...run);
        run = [];
      }
      return out;
    }
    one.left = (unit) => strokes.map((_, s) => s).filter((s) => !(MAY_MISS[sym] || []).includes(s) && missing(s, unit).length);

    one.add = (points, unit) => {
      const spot = strokes.findIndex(({ dot, from }) => dot && points.every((p) => hyp(p, list[from].p) * unit <= DOT));
      if (spot >= 0) {
        const at = strokes[spot].from;
        if (went(at)) return "stray";
        time += 1;
        fwd[at].push(time);
      } else {
        const line = even(points);
        if (line.length < 4) return "stray";
        if (line.length > list.length * 2.5 + 20) return "stray"; // far longer than the shape, also when it goes over all of it twice
        const walk = walkOf(sym, points, unit);
        // Most of it has to go along the lines, not to and fro across them.
        const moved = walk.filter((here, i) => i && list[here.at].s === list[walk[i - 1].at].s && here.back === walk[i - 1].back && here.at !== walk[i - 1].at).length;
        if (moved < walk.length * 0.45) return "stray";
        note(walk);
      }
      one.lines += 1;
      return one.left(unit).length ? "more" : "done";
    };

    // How much of a stroke was written from its start to its end: the longest row of places whose times go up.
    // Going over it twice does no harm; a round one (0, o) may begin anywhere.
    function rowOf(s, times) {
      const { from, n, round } = strokes[s];
      const at = (shift) => {
        const ends = []; // the earliest time a row of each length can end with
        for (let i = 0; i < n; i += 1) {
          const k = from + (i + shift) % n;
          // Later times first, so that one place counts once.
          times[k].slice().reverse().forEach((t) => {
            let low = ends.findIndex((end) => end >= t);
            if (low < 0) low = ends.length;
            ends[low] = t;
          });
        }
        return ends.length;
      };
      let most = 0;
      for (let shift = 0; shift < (round ? n : 1); shift += 4) most = Math.max(most, at(shift));
      return most;
    }
    // When a stroke was written: from the time a third of its places were done to the time half were (the rest may be gone over later).
    const spanOf = (s) => {
      const { from, n } = strokes[s];
      const all = [];
      for (let k = from; k < from + n; k += 1) { const t = fwd[k].length ? fwd[k] : back[k]; if (t.length) all.push(Math.min(...t)); }
      all.sort((a, b) => a - b);
      return all.length ? [0.35, 0.5].map((part) => all[Math.floor(all.length * part)]) : null;
    };

    const ENOUGH = 0.66;
    // { ok, wrong: "way" | "order" | "", order: the strokes as they came }
    one.judge = () => {
      const turned = (times) => strokes.map(({ from, n }, s) => {
        let seen = 0;
        for (let k = from; k < from + n; k += 1) if (went(k)) seen += 1;
        return seen ? rowOf(s, times) / seen : 1;
      });
      const right = turned(fwd);
      // Written from its end: the same row, read from the end.
      const flipped = strokes.map(({ from, n }, s) => {
        const times = [];
        for (let k = 0; k < n; k += 1) times[from + k] = back[from + n - 1 - k];
        let seen = 0;
        for (let k = from; k < from + n; k += 1) if (went(k)) seen += 1;
        return seen ? rowOf(s, times) / seen : 1;
      });
      const spans = strokes.map((_, s) => spanOf(s));
      const order = strokes.map((_, s) => s).filter((s) => spans[s]).sort((a, b) => spans[a][0] - spans[b][0]);
      const fits = (way) => way.order.every((s) => strokes[s].dot || right[s] >= ENOUGH || ((way.back || []).includes(s) && flipped[s] >= ENOUGH));
      // Out of order only when one was finished before the other began, not when they run into each other.
      const inOrder = (way) => way.order.every((a, i) => way.order.slice(i + 1).every((b) => !spans[a] || !spans[b] || spans[b][1] >= spans[a][0]));
      const ways = waysOf(sym);
      const ok = ways.some((way) => fits(way) && inOrder(way));
      return { ok, wrong: ok ? "" : fits(ways[0]) ? "order" : "way", order, right };
    };
    return one;
  }

  // ---------- on the screen ----------
  const INK = "#4a86c5"; // one colour for all lines: a colour for each stroke would tell the order
  const WAIT = 3500; // ms without a finger before what is still missing starts to beat
  const r1 = (n) => Math.round(n * 10) / 10;

  // The pale shape alone, without dots, numbers, colours or hand: the child writes it. on: { back, line, end(result) }.
  // Like trace.play it gives { stop, release }.
  function play(box, sym, on) {
    const win = box.ownerDocument.defaultView;
    const [wide] = trace.DIGITS[sym] || trace.LETTERS[sym] || trace.SHAPES[sym];
    box.innerHTML = trace.board(sym);
    const svg = box.querySelector("svg");
    svg.setAttribute("aria-label", `自己寫${sym}`);
    const pale = [...svg.querySelectorAll(":scope > g:not([class]) path")];
    const ink = svg.querySelector(".tr-ink");
    ink.innerHTML = "";
    [".tr-marks", ".tr-halo", ".tr-start", ".tr-hand"].forEach((sel) => svg.querySelector(sel).remove());
    const run = writing(sym);
    const { list } = placesOf(sym);
    let finger = null;
    let over = false;
    let points = [];
    let line = null;
    let rect = null;
    let timer = 0;
    const measure = () => { rect = win.BOBO && win.BOBO.big ? win.BOBO.big.seen(svg) : svg.getBoundingClientRect(); };
    const unit = () => (rect.width || trace.SIZE) / trace.SIZE;
    const place = (e) => [(e.clientX - rect.left) / unit(), (e.clientY - rect.top) / unit()];
    const near = (p) => list.some((one) => hyp(one.p, p) * unit() <= trace.feelOf(sym).path + 8);

    // What is missing beats after a while, all of it at once, so that it does not say what comes first.
    function rest() {
      win.clearTimeout(timer);
      pale.forEach((el) => el.classList.remove("left"));
      if (over || !run.lines) return;
      timer = win.setTimeout(() => { if (finger === null && !over) run.left(unit()).forEach((s) => pale[s].classList.add("left")); }, WAIT);
    }
    function draw() {
      const d = points.map((p, i) => `${i ? "L" : "M"}${r1(p[0])} ${r1(p[1])}`).join("");
      line.setAttribute("d", points.length > 1 ? d : `${d}h.01`);
    }
    function fade() {
      const gone = line;
      line = null;
      finger = null;
      if (!gone) return;
      gone.classList.add("gone");
      win.setTimeout(() => gone.remove(), 400);
      on.back();
      rest();
    }
    function down(e) {
      if (e.button > 0 || finger !== null || over) return;
      measure();
      const p = place(e);
      win.clearTimeout(timer);
      pale.forEach((el) => el.classList.remove("left"));
      if (!near(p)) { rest(); return; }
      finger = e.pointerId;
      points = [p];
      line = box.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "path");
      Object.entries({ fill: "none", stroke: INK, "stroke-width": r1(wide * 0.8), "stroke-linecap": "round", "stroke-linejoin": "round" }).forEach(([name, value]) => line.setAttribute(name, value));
      ink.appendChild(line);
      draw();
      try { box.setPointerCapture(e.pointerId); } catch (err) { /* the finger is gone already */ }
    }
    function move(e) {
      if (e.pointerId !== finger) return;
      const more = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
      for (const one of (more.length ? more : [e])) {
        const p = place(one);
        if (!near(p)) { fade(); return; }
        if (hyp(points[points.length - 1], p) > 1.5) points.push(p);
      }
      draw();
    }
    function up(e) {
      if (e.pointerId !== finger) return;
      finger = null;
      const got = run.add(points, unit());
      if (got === "stray") {
        // A tap or a short slip just goes; a longer line that is nothing of the shape says so.
        if (points.length > 8) { fade(); return; }
        line.remove();
        line = null;
        rest();
        return;
      }
      line = null;
      if (got === "more") { on.line(); rest(); return; }
      over = true;
      win.clearTimeout(timer);
      on.end(run.judge());
    }
    const hold = (e) => { if (e.cancelable) e.preventDefault(); };
    const heard = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["touchstart", hold], ["touchmove", hold], ["contextmenu", hold]];
    heard.forEach(([kind, fn]) => box.addEventListener(kind, fn, { passive: false }));
    measure();
    return {
      // The page was drawn again under the finger: what it wrote so far counts.
      release() { if (finger !== null) up({ pointerId: finger }); },
      stop() {
        win.clearTimeout(timer);
        heard.forEach(([kind, fn]) => box.removeEventListener(kind, fn));
      },
    };
  }

  // The hand writes the whole shape, stroke by stroke, each with its number, its colour and what say(i, n) says: the next
  // one comes when both are done. on: { say(i, n): a promise, step(part done), end }.
  const SPEED = 5.2; // ms for each unit of a stroke
  function show(box, sym, on) {
    const win = box.ownerDocument.defaultView;
    const still = !!(win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const strokes = trace.strokesOf(sym);
    box.innerHTML = trace.board(sym);
    const svg = box.querySelector("svg");
    svg.setAttribute("aria-label", `${sym}的筆順`);
    const inks = [...svg.querySelectorAll(".tr-ink path")];
    const hand = svg.querySelector(".tr-hand");
    const start = svg.querySelector(".tr-start");
    svg.querySelector(".tr-halo").remove();
    start.classList.add("still");
    svg.appendChild(hand);
    const see = (el, yes) => el.setAttribute("visibility", yes ? "visible" : "hidden");
    const put = (el, p) => el.setAttribute("transform", `translate(${r1(p[0])} ${r1(p[1])})`);
    const wait = (ms) => new Promise((done) => win.setTimeout(done, ms));
    let alive = true;

    const write = (i) => new Promise((done) => {
      const { pts, long } = strokes[i];
      const time = Math.max(700, long * SPEED);
      const at = (u) => {
        const d = Math.round(long * u);
        inks[i].setAttribute("stroke-dasharray", `${Math.max(0.01, d)} 9999`);
        put(hand, pts[d]);
      };
      see(inks[i], true);
      if (still) { at(1); done(); return; }
      let t0 = null;
      const go = (t) => {
        if (!alive) { done(); return; }
        if (t0 === null) t0 = t;
        const u = Math.min(1, (t - t0) / time);
        at(u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));
        if (u < 1) win.requestAnimationFrame(go);
        else done();
      };
      win.requestAnimationFrame(go);
    });

    (async () => {
      await wait(250);
      for (let i = 0; i < strokes.length && alive; i += 1) {
        const num = start.querySelector("text");
        num.textContent = String(i + 1);
        num.setAttribute("fill", trace.COLOURS[i]);
        start.querySelector("circle").setAttribute("stroke", trace.COLOURS[i]);
        put(start, strokes[i].pts[0]);
        put(hand, strokes[i].pts[0]);
        see(start, true);
        see(hand, true);
        on.step(i / strokes.length);
        // A recording that never says it ended does not stop the hand.
        const said = Promise.race([on.say(i, strokes.length), wait(6000)]);
        await wait(still ? 0 : 450);
        await write(i);
        await said;
        if (alive) await wait(250);
      }
      if (!alive) return;
      see(hand, false);
      see(start, false);
      await wait(600);
      if (alive) on.end();
    })();
    return { release() { /* nothing waits for a finger */ }, stop() { alive = false; } };
  }

  return { play, show, LINES, strokeLine, lines: () => Object.values(LINES), WAYS, waysOf, placesOf, walkOf, writing, STEP };
});
