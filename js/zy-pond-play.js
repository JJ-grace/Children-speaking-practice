(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyPondPlay = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Runs 走迷宮 (js/zy-pond.js) as one question of a round of 認識注音 (S.zy). app: what it needs of js/app.js, given there.
  // The finger may slide from stone to stone or tap one after the other; only a stone beside the pet takes it.
  const HOP_MS = 190;
  const NO_MS = 1500; // the animal swims off and the pet is back

  function create(app) {
    const { S, rules, art, speech, chime, esc } = app;
    const now = () => { const zy = S.zy; const step = S.route === "zhuyin-play" && zy ? zy.steps[zy.at] : null; return step && step.type === "pond" && zy.pd ? { zy, step, pd: zy.pd } : null; };
    const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

    // ---------- drawing ----------
    function inside({ zy, step, pd }) {
      const { way, stones, sym } = step;
      const box = ([x, y], w, h, dy = 0) => art.at(x - w / 2, y - h / 2 + dy, w, h);
      const over = pd.at >= way.length;
      const where = over ? art.endSpot(way) : pd.to !== null ? art.spot(pd.to) : pd.at < 0 ? art.startSpot(way) : art.spot(way[pd.at]);
      const next = way[pd.at + 1];
      const ground = stones.map((one, i) => {
        const gone = pd.gone.includes(i);
        const done = way.indexOf(i) >= 0 && way.indexOf(i) <= pd.at;
        const cls = [done ? "done" : "", gone ? "gone" : "", pd.hint && i === next ? "hinted" : ""].filter(Boolean).join(" ");
        return `<span class="pd-stone ${cls}" data-stone="${i}" role="img" aria-label="${esc(one)}" style="${box(art.spot(i), 82, 68)}">${gone ? art.ring : art.stone(one, done)}</span>`;
      }).join("");
      const animal = pd.animal === null ? "" : `<span class="pd-animal ${pd.animal % art.COLS < 2 ? "left" : "right"}" style="${box(art.spot(pd.animal), 78, 78, -8)}"><img src="img/zhuyin/${step.animals[stones[pd.animal]]}.webp" alt="" draggable="false">${art.drops}</span>`;
      const end = art.endSpot(way);
      const from = art.startSpot(way);
      const beside = from[0] < art.WIDE / 2 ? 1 : -1;
      // The chest moves aside when the pet comes.
      const chestAt = [end[0] + (over ? (end[0] < art.WIDE / 2 ? 62 : -62) : 0), 24];
      return `<div class="pd-stage" data-sym="${esc(sym)}">${art.back}${ground}${art.reeds}
        <span class="pd-flag" style="${art.at(from[0] + (beside > 0 ? 34 : -126), 332, 92, 66)}">${art.flag(sym)}</span>
        <span class="pd-chest${over ? " open" : ""}" style="${box(chestAt, 58, 52)}">${over ? art.chest.open : art.chest.shut}</span>
        ${animal}
        <span class="pd-me${pd.to !== null ? " out" : ""}${pd.wiggle ? " wiggle" : ""}" style="${box(where, over ? 56 : 62, over ? 56 : 62, over ? 4 : pd.at < 0 ? -4 : -12)}"><img src="${esc(app.petSrc(over ? "jump" : "happy"))}" alt="" draggable="false"></span>
        ${pd.hand && !over ? `<span class="pd-hand" style="${box(art.spot(next), 46, 54, 30)}">${art.HAND}</span>` : ""}
      </div>${app.foot(zy)}`;
    }
    const render = (zy) => `<div data-screen="zhuyin-play" class="view zy pd" data-phase="${esc(zy.phase)}" data-step="pond">${inside(now())}</div>`;
    function draw(change) {
      const cur = now();
      if (!cur) return;
      Object.assign(cur.pd, change);
      const page = document.querySelector(".view.pd");
      if (!page) { app.render(); return; }
      page.dataset.phase = cur.zy.phase;
      app.patch(page, inside(now()));
    }

    // ---------- the walk ----------
    const ask = (step, first) => step.ask.concat(first ? rules.LINES.how : []);
    function start(zy, step) {
      zy.phase = "prompt";
      // at: the last stone of the way the pet stands on, -1: the bank. gone: the wrong ones that swam off.
      zy.pd = { at: -1, to: null, animal: null, gone: [], slips: 0, here: 0, hint: false, wiggle: false, hand: !app.knows("pond"), first: !app.knows("pond"), run: 0 };
      Object.values(step.animals).forEach((one) => { new Image().src = `img/zhuyin/${one}.webp`; });
      app.render();
      speech.speakSeq(ask(step, zy.pd.first));
    }
    const standing = (step, pd) => (pd.at < 0 ? null : step.way[pd.at]);
    // May the pet go from where it is to this stone? From the bank: every stone of the lowest row.
    function beside(step, pd, stone) {
      const here = standing(step, pd);
      return here === null ? rules.row(stone) === rules.ROWS - 1 : rules.near(here, stone);
    }
    // true: the finger may slide on.
    function go(stone) {
      const cur = now();
      if (!cur || cur.zy.phase !== "prompt" || cur.pd.to !== null) return false;
      const { zy, step, pd } = cur;
      if (stone === standing(step, pd)) return true;
      if (pd.gone.includes(stone) || step.way.indexOf(stone) >= 0 && step.way.indexOf(stone) < pd.at) return true;
      if (!beside(step, pd, stone)) return null;
      if (step.stones[stone] === step.sym) {
        chime(`wake${Math.min(8, pd.at + 1)}`);
        draw({ at: pd.at + 1, here: 0, hint: false, hand: false, wiggle: false });
        if (pd.at === step.way.length - 1) { arrive(); return false; }
        return true;
      }
      miss(zy, step, pd, stone);
      return false;
    }
    async function miss(zy, step, pd, stone) {
      speech.cancel();
      const { run } = pd;
      pd.slips += 1;
      pd.here += 1;
      draw({ to: stone, hand: false, wiggle: false });
      await wait(HOP_MS);
      if (S.zy !== zy || zy.pd !== pd || pd.run !== run) return;
      chime("splash");
      draw({ gone: pd.gone.concat(stone), animal: stone });
      await wait(HOP_MS * 2);
      if (S.zy !== zy || zy.pd !== pd || pd.run !== run || !now()) return;
      speech.speakSeq(app.missed(pd.slips === 1, rules.wrongLines(step.sym, step.stones[stone])));
      draw({ to: null, hint: pd.here >= rules.SHOW_AT });
      await wait(NO_MS);
      if (S.zy === zy && zy.pd === pd && pd.animal === stone) draw({ animal: null });
    }
    async function arrive() {
      const { zy, step, pd } = now();
      speech.cancel();
      await wait(HOP_MS * 1.5);
      if (S.zy !== zy || zy.pd !== pd || !now()) return;
      pd.at = step.way.length;
      pd.animal = null;
      app.know("pond");
      app.right(zy, step, { own: pd.slips <= rules.OWN, coin: pd.slips <= rules.COIN, lines: rules.rightLines(step.sym) });
    }

    // ---------- the finger ----------
    let finger = null;
    const big = () => window.BOBO && window.BOBO.big;
    // The stone under the finger; loose: also near its edge (a tap), else only well inside, so that a slide round a corner does
    // not touch the stone beside it.
    function under(event, loose) {
      const stage = document.querySelector(".pd-stage");
      if (!stage) return null;
      const box = big() ? big().seen(stage) : stage.getBoundingClientRect();
      const k = (box.width || art.WIDE) / art.WIDE;
      const [x, y] = [(event.clientX - box.left) / k, (event.clientY - box.top) / k];
      for (let i = 0; i < rules.COLS * rules.ROWS; i += 1) {
        const [cx, cy] = art.spot(i);
        if (Math.abs(x - cx) <= art.COL * (loose ? 0.5 : 0.36) && Math.abs(y - cy) <= art.ROW * (loose ? 0.5 : 0.36)) return i;
      }
      return null;
    }
    function down(event) {
      if (finger !== null || event.button > 0 || !now() || !event.target.closest || !event.target.closest(".pd-stage")) return;
      speech.unlock();
      const stone = under(event, true);
      if (stone === null) { finger = event.pointerId; return; }
      const got = go(stone);
      if (got !== false) finger = event.pointerId;
      // Too far to hop: the pet only shakes itself.
      if (got === null) { draw({ wiggle: false }); draw({ wiggle: true }); }
    }
    function move(event) {
      if (event.pointerId !== finger || !now()) return;
      const list = (event.getCoalescedEvents && event.getCoalescedEvents()) || [];
      for (const one of (list.length ? list : [event])) {
        const stone = under(one, false);
        if (stone !== null && go(stone) === false) { finger = null; return; }
      }
    }
    const up = (event) => { if (event.pointerId === finger) finger = null; };
    // iPhone: the page neither scrolls nor swipes back under the finger, and no magnifying glass comes.
    const hold = (event) => { if (event.cancelable && event.target.closest && event.target.closest(".pd-stage")) event.preventDefault(); };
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
      speech.speakSeq(cur.zy.phase === "feedback" ? rules.rightLines(cur.step.sym).slice(1) : ask(cur.step, cur.pd.first && cur.pd.at < 0));
    }
    return { start, render, again, go };
  }
  return { create };
});
