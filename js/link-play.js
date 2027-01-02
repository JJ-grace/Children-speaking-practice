(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.linkPlay = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Runs 連連看 (js/link.js) as one question of a round. app: what it needs of js/app.js, given there; what goes with one unit:
  //   run()          the round on the screen and its step, when that is this question: { run, step }, else null
  //   page(run, in)  the page round the board
  //   top(sym), low(sym)   what is drawn on a balloon and on the grass; lowName(sym): its name for VoiceOver
  //   pairLines(sym) what is said when two are linked, rightLines(sym) after the last ones
  // The line starts at either end. The finger draws it, or taps one end and then the other.
  const SNAP_MS = 900; // the line is off and the balloon back

  function create(app) {
    const { rules, art, speech, chime, esc } = app;
    const now = () => { const cur = app.run(); return cur && cur.run.lk && cur.run.lk.step === cur.step ? { ...cur, lk: cur.run.lk } : null; };
    const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

    // ---------- drawing ----------
    const ends = (step) => ({ top: step.tops, low: step.lows });
    const end = (step, { side, sym }) => { const i = ends(step)[side].indexOf(sym); const n = step.tops.length; return side === "top" ? art.ringSpot(i, n) : art.hookSpot(i, n); };
    function inside({ run, step, lk }) {
      const n = step.tops.length;
      const k = art.size(n);
      const box = ([x, y], [w, h]) => art.at(x - w * k / 2, y - h * k / 2, w * k, h * k);
      const all = lk.done.length === n;
      const cls = (side, sym) => [`lk-${side}`, lk.done.includes(sym) ? "done" : "", lk.from && lk.from.side === side && lk.from.sym === sym ? "held" : "",
        lk.hint === sym ? "hinted" : "", lk.bad && lk.bad[side] === sym ? "bad" : ""].filter(Boolean).join(" ");
      const lows = step.lows.map((sym, i) => `<span class="${cls("low", sym)}" data-low="${esc(sym)}" role="img" aria-label="${esc(app.lowName(sym))}" style="${box(lk.done.includes(sym) ? art.hungSpot(step.tops.indexOf(sym), n) : art.lowSpot(i, n), art.THING)}">${app.low(sym)}</span>`).join("");
      const tops = step.tops.map((sym, i) => `<span class="${cls("top", sym)}" data-top="${esc(sym)}" role="img" aria-label="${esc(sym)}" style="${box(art.topSpot(i, n), art.BALLOON)}">${art.balloon(app.top(sym), i)}</span>`).join("");
      const snapped = lk.bad ? `<path class="lk-snap" d="${art.curve(end(step, { side: "top", sym: lk.bad.top }), end(step, { side: "low", sym: lk.bad.low }), true)}"/>` : "";
      // The first time a hand shows how: down from the first balloon, and only half the way, so that it gives nothing away.
      const ring = art.ringSpot(0, n);
      const hand = lk.hand && !all ? `<span class="lk-hand" style="${art.at(ring[0] - 16, ring[1] - 4, 46, 54)}">${art.HAND}</span>` : "";
      return `<div class="lk-stage${all ? " all" : ""}" data-pairs="${n}">${art.back}${lows}${tops}
        <svg class="lk-lines" viewBox="0 0 ${art.WIDE} ${art.HIGH}" aria-hidden="true" focusable="false">${snapped}<path class="lk-line" d="${lk.d}"/></svg>
        ${hand}<span class="lk-pet" style="${art.at(art.WIDE / 2 - 41, 302, 82, 82)}"><img src="${esc(app.petSrc("jump"))}" alt="" draggable="false"></span>
      </div>${app.foot(run)}`;
    }
    const render = () => { const cur = now(); return cur ? app.page(cur.run, inside(cur)) : ""; };
    function draw(change) {
      const cur = now();
      if (!cur) return;
      Object.assign(cur.lk, change);
      const page = document.querySelector('.view.lk[data-step="link"]');
      if (!page) { app.render(); return; }
      page.dataset.phase = cur.run.phase;
      app.patch(page, inside(cur));
    }

    // ---------- the question ----------
    const ask = (step, first) => step.ask.concat(first ? rules.LINES.how : []);
    function start(run, step) {
      run.phase = "prompt";
      // done: the pairs linked; from: the end the line hangs on; to: where the finger is; d: the line; bad: the two that do not go together.
      run.lk = { step, done: [], from: null, d: "", bad: null, slips: 0, misses: {}, hint: "", hand: !app.knows("link"), first: !app.knows("link") };
      app.render();
      speech.speakSeq(ask(step, run.lk.first));
    }
    function link(a, b) {
      const { run, step, lk } = now();
      const pair = { [a.side]: a.sym, [b.side]: b.sym };
      if (pair.top !== pair.low) { miss(run, step, lk, pair); return; }
      speech.cancel();
      const done = lk.done.concat(pair.top);
      chime(`wake${Math.min(8, done.length * 2)}`);
      draw({ done, from: null, d: "", bad: null, hint: "", hand: false });
      if (done.length < step.tops.length) { speech.speakSeq(app.pairLines(pair.top)); return; }
      over(run, step, lk, pair.top);
    }
    async function over(run, step, lk, last) {
      await wait(550);
      if (!now() || now().lk !== lk) return;
      app.know("link");
      app.right(run, step, { own: lk.slips <= rules.OWN, coin: lk.slips <= rules.COIN, lines: app.rightLines(last) });
    }
    async function miss(run, step, lk, bad) {
      speech.cancel();
      lk.slips += 1;
      lk.misses[bad.top] = (lk.misses[bad.top] || 0) + 1;
      draw({ bad, from: null, d: "", hand: false });
      speech.speakSeq(app.missed(lk.slips === 1, [rules.LINES.again]));
      await wait(SNAP_MS);
      if (now() && now().lk === lk && lk.bad === bad) draw({ bad: null, hint: lk.misses[bad.top] >= rules.SHOW_AT && !lk.done.includes(bad.top) ? bad.top : lk.hint });
    }

    // ---------- the finger ----------
    let finger = null; // { id, moved }
    const big = () => window.BOBO && window.BOBO.big;
    function place(event) {
      const stage = document.querySelector(".lk-stage");
      if (!stage) return null;
      const box = big() ? big().seen(stage) : stage.getBoundingClientRect();
      const k = (box.width || art.WIDE) / art.WIDE;
      return [(event.clientX - box.left) / k, (event.clientY - box.top) / k];
    }
    // The open end at this place: a whole column of the sky or of the grass belongs to what stands in it.
    function under(step, lk, [x, y]) {
      const side = y <= art.SKY ? "top" : y >= art.GRASS ? "low" : "";
      if (!side || x < 0 || x >= art.WIDE || y < -12 || y > art.HIGH + 12) return null;
      const sym = ends(step)[side][Math.floor(x / art.WIDE * step.tops.length)];
      return lk.done.includes(sym) ? null : { side, sym };
    }
    function down(event) {
      const cur = now();
      if (finger || event.button > 0 || !cur || cur.run.phase !== "prompt" || cur.lk.bad || !event.target.closest || !event.target.closest(".lk-stage")) return;
      speech.unlock();
      const { step, lk } = cur;
      const hit = under(step, lk, place(event));
      if (!hit) { if (lk.from) draw({ from: null, d: "" }); return; }
      if (lk.from && lk.from.side !== hit.side) { link(lk.from, hit); return; }
      finger = { id: event.pointerId, moved: false };
      draw({ from: hit, hand: false });
    }
    function move(event) {
      const cur = now();
      if (!finger || event.pointerId !== finger.id || !cur || !cur.lk.from) return;
      const { step, lk } = cur;
      const at = place(event);
      const from = end(step, lk.from);
      if (Math.hypot(at[0] - from[0], at[1] - from[1]) > 24) finger.moved = true;
      // Straight into the picture: many of these come in a second.
      lk.d = art.curve(from, at);
      const line = document.querySelector(".lk-line");
      if (line) line.setAttribute("d", lk.d);
    }
    function up(event) {
      if (!finger || event.pointerId !== finger.id) return;
      const { moved } = finger;
      finger = null;
      const cur = now();
      if (!cur || !cur.lk.from) return;
      const { step, lk } = cur;
      const hit = event.type === "pointercancel" ? null : under(step, lk, place(event));
      if (hit && hit.side !== lk.from.side) link(lk.from, hit);
      // A tap leaves the end held for the tap on the other one; a line let go in the air is gone.
      else if (moved && !(hit && hit.sym === lk.from.sym)) draw({ from: null, d: "" });
      else draw({ d: "" });
    }
    // iPhone: the page neither scrolls nor swipes back under the finger, and no magnifying glass comes.
    const hold = (event) => { if (event.cancelable && event.target.closest && event.target.closest(".lk-stage")) event.preventDefault(); };
    document.addEventListener("pointerdown", down);
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", up);
    ["touchstart", "touchmove", "contextmenu"].forEach((kind) => document.addEventListener(kind, hold, { passive: false }));

    function again() {
      const cur = now();
      if (!cur) return;
      speech.cancel();
      speech.unlock();
      speech.speakSeq(cur.run.phase === "feedback" ? app.rightLines(cur.lk.done[cur.lk.done.length - 1]).slice(1) : ask(cur.step, cur.lk.first && !cur.lk.done.length));
    }
    return { start, render, again };
  }
  return { create };
});
