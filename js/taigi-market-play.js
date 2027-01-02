(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.taigiMarketPlay = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Runs 夜市小老闆 (js/taigi-market.js) as one step of a round of 學台語 (S.tw). app: what it needs of js/app.js, given there.
  //
  // stage  come   the next customer steps up to the stall
  //        want   the order is said; the child puts things on the plate, and rings when it is full
  //        ring   the bell sounds
  //        no     something else than wanted: the customer plays with it, and the order is said again
  //        yum    right: told so while it is eaten, then it is said once more, and the next lantern is lit
  //        full   all five eat under the fireworks
  const COME_MS = 720;
  const RING_MS = 420;
  const NO_MS = 2300; // at least, so that what the customer does with it is seen
  const YUM_MS = 2000;
  const FULL_MS = 1800;

  function create(app) {
    const { S, rules, art, speech, chime, missed, esc } = app;
    const now = () => { const tw = S.tw; const step = S.route === "taigi-play" && tw ? tw.steps[tw.at] : null; return step && step.type === "market" && tw.mk ? { tw, step, mk: tw.mk, order: step.orders[tw.mk.at], rule: rules.ruleOf(tw.roundLevel) } : null; };
    const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
    // A run ends with the next tap that matters, with 下一題 and when the app is put away: nothing of it happens any more.
    function begin() {
      const { tw, mk } = now();
      mk.run += 1;
      const { run } = mk;
      return () => S.tw === tw && tw.mk === mk && mk.run === run && Boolean(now()) && document.visibilityState !== "hidden";
    }
    const say = (lines) => Promise.race([speech.speakSeq(lines), wait(9000 * lines.length)]);

    // ---------- drawing ----------
    const food = (key) => `<img src="img/zhuyin/${esc(rules.pic(key))}.webp" alt="" draggable="false">`;
    function customer(step, mk, i) {
      const order = step.orders[i];
      const [full, many] = [mk.stage === "full", order.keys.length > 2];
      const where = full ? art.END[i] : i < mk.at ? art.STAND.gone : i === mk.at ? (many ? art.STAND.now3 : art.STAND.now) : i === mk.at + 1 ? art.STAND.next : art.STAND.off;
      const eats = full || (i === mk.at && mk.stage === "yum") || i < mk.at;
      const gag = i === mk.at && mk.stage === "no" ? mk.toy : "";
      const cls = [full ? "end" : i === mk.at ? "now" : "", eats ? "eats" : "", gag ? `gag-${rules.gagOf(gag)}` : "", full && mk.out === i ? "said" : ""].filter(Boolean).join(" ");
      const held = (full ? order.keys.slice(0, 1) : order.keys).map((key, k) => `<i class="mk-held h${k}">${food(key)}</i>`).join("");
      const extra = !gag ? "" : { tune: art.note("#ffd95f") + art.note("#8fd0f5"), fizz: art.foam + art.foam, hat: art.spark + art.spark, ball: art.spark + art.spark }[rules.gagOf(gag)];
      return `<span class="mk-pet ${cls}" style="${art.stand(where)};--i:${i}"><span class="mk-body"><img src="${esc(app.petSrc(step.pets[i], eats ? "jump" : "happy"))}" alt="" draggable="false"></span>${eats ? held : gag ? `<i class="mk-toy">${food(gag)}</i><i class="mk-extra">${extra}</i>` : ""}</span>`;
    }
    function scene(step, mk, order) {
      const full = mk.stage === "full";
      const n = order.keys.length;
      const plate = Array.from({ length: n }, (_, i) => {
        const key = ["want", "ring"].includes(mk.stage) || (mk.stage === "no" && mk.kept.includes(mk.plate[i])) ? mk.plate[i] : "";
        const kept = mk.kept.includes(key);
        return `<button type="button" class="mk-slot${key ? " on" : ""}${kept ? " kept" : ""}" data-act="mk-slot" data-value="${i}" aria-label="${key ? esc(app.nameOf(key)) : "空的位子"}"${key ? "" : ' tabindex="-1"'} style="${art.place(n, i)}">${key ? food(key) : ""}</button>`;
      }).join("");
      const [at, look] = art.bubble(n);
      const bubble = `<button type="button" class="mk-bubble${mk.stage === "want" || mk.stage === "no" ? " on" : ""}${mk.talk ? " talk" : ""}" data-act="tw-again" aria-label="再聽一次" style="${at}">${look}</button>`;
      const tags = art.tags(mk.stage === "yum" ? order.keys.map((key) => { const { lo, hua } = app.wordOf(key); return [key, hua === key ? lo : hua].map(esc); }) : []);
      return `<div class="mk-stage ${mk.stage}">${art.back}<span class="mk-sky">${full ? art.fireworks : ""}</span>${art.lamps(mk.lit)}<div class="mk-board">${step.orders.map((_, i) => customer(step, mk, i)).join("")}<span class="mk-front">${art.counter}</span><span class="mk-dish">${art.plate(n)}${plate}</span>${bubble}${tags}<span class="mk-heart">${art.heart}</span></div></div>`;
    }
    function shelf(step, mk, order) {
      const hint = (key) => order.keys.includes(key) && !mk.plate.includes(key) && mk.stage === "want";
      return `<div class="mk-shelf n${order.shelf.length}">${order.shelf.map((key) => `<button type="button" class="mk-food${mk.plate.includes(key) && mk.stage !== "yum" ? " used" : ""}${mk.hint && hint(key) ? " hinted" : ""}" data-act="mk-food" data-key="${esc(key)}" aria-label="${esc(app.nameOf(key))}">${food(key)}${mk.hand && hint(key) && order.keys.find((one) => hint(one)) === key ? `<span class="mk-hand">${art.HAND}</span>` : ""}</button>`).join("")}</div>`;
    }
    function row(tw, mk, order) {
      if (tw.phase === "feedback") return `<div class="btn-row zy-row zy-row-go"><button type="button" class="btn btn-ghost" data-act="tw-again">${app.ico("🔁", "再看一次")}</button><button type="button" class="btn btn-primary ls-big zy-skip" data-act="tw-next">${app.ico("➡️", "下一題")}</button></div>`;
      const ready = mk.stage === "want" && mk.plate.length === order.keys.length;
      return `<div class="btn-row zy-row mk-row"><button type="button" class="btn btn-ghost" data-act="tw-again">${app.ico("🔊", "再聽一次")}</button><button type="button" class="btn mk-bell${ready ? " ready" : ""}" data-act="mk-bell" aria-label="按鈴">${art.bell}${mk.hand && ready && rules.judge(order, mk.plate).ok ? `<span class="mk-hand">${art.HAND}</span>` : ""}</button><button type="button" class="btn btn-ghost zy-skip" data-act="tw-next">${app.ico("➡️", "下一題")}</button></div>`;
    }
    const inside = (tw, step) => { const { mk } = tw; const order = step.orders[mk.at]; return `${scene(step, mk, order)}${mk.stage === "full" ? "" : shelf(step, mk, order)}${row(tw, mk, order)}`; };
    const render = (tw, step) => `<div data-screen="taigi-play" class="view zy tw mk mk-n${step.orders[0].shelf.length}" data-phase="${esc(tw.phase)}" data-step="market">${inside(tw, step)}</div>`;
    function draw(change) {
      const cur = now();
      if (!cur) return;
      Object.assign(cur.mk, change);
      const page = document.querySelector(".view.mk");
      if (page) { page.dataset.phase = cur.tw.phase; app.patch(page, inside(cur.tw, cur.step)); page.firstElementChild.scrollLeft = 0; } else app.render();
    }

    // ---------- the game ----------
    const nobody = { plate: [], kept: [], misses: 0, hint: false, toy: "", talk: false };
    function start(tw, step) {
      tw.phase = "prompt";
      tw.mk = Object.assign({ stage: "come", at: 0, lit: 0, slips: 0, wrong: 0, run: 0, out: -1, hand: !app.knows("market"), each: [] }, nobody);
      speech.fetchAhead(step.orders.flatMap(rules.words));
      app.render();
      come(0);
    }
    async function come(i) {
      const alive = begin();
      draw(Object.assign({ stage: "come", at: i }, nobody, { plate: [], kept: [], hand: now().mk.hand && i === 0 }));
      await wait(i ? COME_MS : 250);
      if (alive()) ask();
    }
    // lines: what is said before the order, or in its place.
    async function tell(lines) {
      const alive = begin();
      draw({ stage: "want", talk: true });
      await say(lines);
      if (alive()) draw({ talk: false });
    }
    const ask = () => { const { mk, order } = now(); return tell(rules.askLines(order, mk.hand && mk.at === 0)); };

    function take(key) {
      const cur = now();
      if (!cur || cur.mk.stage !== "want" || !cur.order.shelf.includes(key)) return;
      const { mk, order, rule } = cur;
      speech.cancel();
      speech.unlock();
      begin();
      if (!mk.plate.includes(key)) {
        const plate = mk.plate.slice();
        // No place left: it lies where the last one lay, but what was right stays.
        if (plate.length >= order.keys.length) plate.splice(plate.length - 1, 1);
        mk.plate = plate.concat(key);
      }
      draw({ talk: false });
      if (rule.says) speech.speakSeq(rules.words({ keys: [key] }));
      else chime("pop");
    }
    function putBack(i) {
      const cur = now();
      if (!cur || cur.mk.stage !== "want") return;
      const key = cur.mk.plate[i];
      if (!key || cur.mk.kept.includes(key)) return;
      speech.cancel();
      begin();
      draw({ plate: cur.mk.plate.filter((one) => one !== key), talk: false });
      chime("dot");
    }
    async function ring() {
      const cur = now();
      if (!cur || cur.mk.stage !== "want") return;
      const { tw, mk, order } = cur;
      speech.cancel();
      speech.unlock();
      chime("ring");
      const result = rules.judge(order, mk.plate);
      if (!result.full) { tell([rules.LINES.more].concat(rules.words(order))); return; }
      const alive = begin();
      draw({ stage: "ring", talk: false });
      await wait(RING_MS);
      if (!alive()) return;
      if (result.ok) { yum(); return; }
      mk.misses += 1;
      mk.wrong += 1;
      const left = order.keys.filter((key) => !result.good.includes(key));
      if (mk.misses === 1) { mk.slips += 1; mk.each[mk.at] = { right: false, key: left[0] }; }
      const lines = missed(mk.wrong === 1, mk.misses > 1 ? rules.hintLines(left) : [app.again].concat(rules.words(order)));
      // What was right stays, in front.
      draw({ stage: "no", toy: result.bad[0], kept: result.good, plate: result.good.slice() });
      const told = say(lines);
      await wait(NO_MS);
      if (!alive()) return;
      draw({ stage: "want", toy: "", hint: mk.misses > 1, talk: true, hand: false });
      await told;
      if (alive()) draw({ talk: false });
    }
    async function yum() {
      const { step, mk, order } = now();
      const alive = begin();
      mk.each[mk.at] = mk.each[mk.at] || { right: true, key: order.keys[0] };
      draw({ stage: "yum", lit: mk.at + 1, hand: false, hint: false });
      chime("right");
      await Promise.all([say(rules.rightLines(order)), wait(YUM_MS)]);
      if (!alive()) return;
      if (mk.at + 1 < step.orders.length) come(mk.at + 1);
      else full();
    }
    function full() {
      const { tw, step, mk } = now();
      tw.phase = "feedback";
      app.done(tw, step, { own: mk.slips <= rules.OWN, each: mk.each });
      show();
    }
    async function show() {
      const { step } = now();
      const alive = begin();
      draw(Object.assign({ stage: "full", lit: step.orders.length, out: -1 }, nobody));
      chime("hatch");
      await Promise.all([say([rules.LINES.full]), wait(FULL_MS)]);
      for (let i = 0; i < step.orders.length; i += 1) {
        if (!alive()) return;
        draw({ out: i });
        await Promise.all([say(rules.words({ keys: step.orders[i].keys.slice(0, 1) })), wait(600)]);
      }
      if (alive()) draw({ out: -1 });
    }

    // ---------- taps ----------
    function tap(act, el) {
      if (!now()) return;
      if (act === "mk-food") take(el.dataset.key);
      else if (act === "mk-slot") putBack(Number(el.dataset.value));
      else if (act === "mk-bell") ring();
    }
    function again() {
      const cur = now();
      if (!cur) return;
      if (cur.tw.phase !== "feedback" && cur.mk.stage !== "want") return;
      speech.cancel();
      speech.unlock();
      if (cur.tw.phase === "feedback") show();
      else ask();
    }
    // Put away and taken out again: the same customer asks once more, with what already lies on the plate.
    function shown() {
      const cur = now();
      if (!cur) return;
      const { tw, step, mk } = cur;
      if (document.visibilityState === "hidden") { mk.run += 1; return; }
      if (tw.phase === "feedback") { draw({ stage: "full", out: -1 }); return; }
      if (mk.stage === "yum") { if (mk.at + 1 < step.orders.length) come(mk.at + 1); else full(); return; }
      draw({ stage: "want", toy: "", hint: mk.misses > 1 });
      ask();
    }
    document.addEventListener("visibilitychange", shown);

    return { start, render, tap, again };
  }
  return { create };
});
