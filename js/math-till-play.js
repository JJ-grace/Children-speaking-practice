(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathTillPlay = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Runs 寵物開店 (js/math-till.js) as one question of 學數學 (S.mt). app: what it needs of js/app.js, given there.
  // mt.shop: { at, stage, on, value, tries, pets }, the stages are told at tillBoard in js/math-till-art.js.
  function create(app) {
    const { S, shop, speech, chime, missed } = app;
    const { RULES, MS, LINES, THANKS, HOW } = shop;
    const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
    const now = () => { const cur = app.current(); return cur && cur.step && cur.step.type === "till" && cur.mt.phase === "prompt" && cur.mt.shop ? { mt: cur.mt, step: cur.step, state: cur.mt.shop } : null; };
    const say = (lines) => Promise.race([speech.speakSeq(lines), wait(9000 * lines.length)]);
    function begin() {
      const { mt, state } = now();
      mt.run = (mt.run || 0) + 1;
      const { run } = mt;
      return () => S.mt === mt && mt.run === run && mt.shop === state && Boolean(now());
    }
    const draw = (change) => { const { mt, step, state } = now(); Object.assign(state, change); app.draw(step, mt); };
    const petsOf = (step) => step.customers.map((_, at) => shop.petOf(step, at, app.pet()));

    function start(mt, step) {
      step.crate = null;
      step.sold = [];
      step.guests = petsOf(step);
      mt.shop = { at: -1, stage: "open", on: [], value: null, tries: 0, pets: step.guests };
      mt.misses = 0;
      app.render();
      begin();
      speech.speakSeq([LINES.open]);
    }
    // What is sold today. Its shelf stands there from the end of the game on (shelves), for good.
    async function pick(crate) {
      const cur = now();
      if (!cur || cur.state.stage !== "open" || !cur.step.crates.includes(crate)) return;
      const { step } = cur;
      const alive = begin();
      speech.cancel();
      speech.unlock();
      step.crate = crate;
      step.shelves = shop.CRATES.map((one) => one.id).filter((id) => id === crate || app.met(shop.noteOf(id)));
      step.fresh = !app.met(shop.noteOf(crate));
      draw({ stage: "shut" });
      chime("stroke");
      await Promise.all([say([shop.openLine(crate)]), wait(MS.open)]);
      if (alive()) customer(0);
    }
    // The next one comes. How it is played is said after the question, the first time such a customer comes.
    function customer(at) {
      const { mt, step } = now();
      begin();
      draw({ at, stage: "play", on: [], value: null, tries: 0 });
      const { kind } = shop.customerOf(step, at);
      const how = HOW[kind] && !app.met(shop.noteOf(kind)) ? [HOW[kind]] : [];
      app.note(mt, shop.noteOf(kind));
      speech.speakSeq(shop.askLines(step, at).concat(how));
    }
    const turn = () => { const cur = now(); return cur && cur.state.stage === "play" ? cur : null; };
    // A coin or a thing: there and back.
    function take(i) {
      const cur = turn();
      if (!cur) return;
      const { step, state } = cur;
      const one = shop.customerOf(step, state.at);
      if (!(i >= 0 && i < (one.coins || one.prices || { length: RULES.STOCK }).length) || one.kind === "total") return;
      const back = state.on.includes(i);
      let on = state.on.filter((other) => other !== i);
      // 剛好 10 元 has just so many places: a new thing takes the last one.
      if (!back) on = on.slice(0, shop.roomOf(one) - 1).concat(i);
      speech.cancel();
      speech.unlock();
      draw({ on });
      chime(back ? "dot" : "drip");
      // 簡單 hears how many there are now.
      if (step.level === 1 && !back) speech.speakSeq([shop.ZH[on.length]]);
    }
    function key(n) {
      const cur = turn();
      if (!cur) return;
      const one = shop.customerOf(cur.step, cur.state.at);
      if (one.kind !== "total" || !one.keys.includes(n)) return;
      draw({ value: n });
      judge(n);
    }
    function go() {
      const cur = turn();
      if (!cur) return;
      const { step, state } = cur;
      if (shop.customerOf(step, state.at).kind === "total") return;
      if (!shop.isReady(step, state.at, state.on)) {
        if (!shop.isShort(step, state.at, state.on)) { again(); return; }
        speech.cancel();
        speech.unlock();
        speech.speakSeq([LINES.only3]);
        return;
      }
      judge(shop.valueOf(step, state.at, state.on));
    }
    async function judge(value) {
      const { mt, step, state } = now();
      const alive = begin();
      const one = shop.customerOf(step, state.at);
      speech.cancel();
      speech.unlock();
      if (value === one.want) { sale(); return; }
      const first = !mt.misses;
      mt.misses += 1;
      draw({ stage: "no", value, tries: state.tries + 1 });
      chime("wrong");
      await Promise.all([say(missed(first, [shop.missLine(step, state.at, value)])), wait(MS.hint)]);
      if (alive()) onward();
    }
    // After a wrong one: coins stay and can be changed; things, balloons and a number start over. The second time it is shown.
    async function onward() {
      const { step, state } = now();
      const { kind } = shop.customerOf(step, state.at);
      if (state.tries < RULES.TRIES) {
        begin();
        draw({ stage: "play", value: null, on: kind === "pay" || kind === "change" ? state.on : [] });
        return;
      }
      const alive = begin();
      draw({ stage: "tell", on: kind === "total" ? [] : shop.solutionOf(step, state.at), value: shop.customerOf(step, state.at).want });
      await Promise.all([say(shop.tellLines(step, state.at)), wait(MS.tell)]);
      if (alive()) use();
    }
    async function sale() {
      const { step, state } = now();
      const alive = begin();
      draw({ stage: "paid" });
      chime("right");
      await Promise.all([say([shop.rightLine(step, state.at, state.on)]), wait(MS.paid)]);
      if (alive()) use();
    }
    // What was bought is used at once.
    async function use() {
      const { step, state } = now();
      const alive = begin();
      step.sold[state.at] = state.on.slice();
      draw({ stage: "use" });
      await Promise.all([say([THANKS[state.at % THANKS.length]]), wait(MS.use)]);
      if (alive()) next();
    }
    function next() {
      const { mt, step, state } = now();
      if (state.at + 1 < step.customers.length) { customer(state.at + 1); return; }
      app.note(mt, shop.noteOf(step.crate));
      app.reveal(mt, step, step.right, !mt.misses, mt.misses <= RULES.SLIPS);
    }
    // 再聽一次.
    function again() {
      const cur = now();
      if (!cur || !["open", "play"].includes(cur.state.stage)) return;
      speech.cancel();
      speech.unlock();
      speech.speakSeq(cur.state.stage === "open" ? [LINES.open] : shop.askLines(cur.step, cur.state.at));
    }
    // Put away in the middle of it: it goes on from there.
    function away(hidden) {
      const cur = now();
      if (!cur) return;
      const { stage } = cur.state;
      if (hidden) { cur.mt.run += 1; speech.cancel(); return; }
      if (stage === "shut") customer(0);
      else if (stage === "no") onward();
      else if (stage === "tell" || stage === "paid") use();
      else if (stage === "use") next();
      else again();
    }
    function tap(act, value) {
      if (act === "tl-crate") pick(value);
      else if (act === "tl-take") take(Number(value));
      else if (act === "tl-key") key(Number(value));
      else if (act === "tl-go") go();
    }
    return { start, tap, again, away };
  }
  return { create };
});
