(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathRulesPlay = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Runs 規則變變變 (js/math-rules.js) as one question of 學數學 (S.mt). app: what it needs of js/app.js, given there.
  // The cookie waits as long as the child likes. Right: it flies there and the pet shows what it got. Wrong: the pet
  // shakes its head, the rule is said again and the right pet lights up; then the child gives it once more.
  function create(app) {
    const { S, rules, speech, chime, missed } = app;
    const { MS } = rules;
    const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
    const now = () => { const cur = app.current(); return cur && cur.step && cur.step.type === "rules" && cur.mt.phase === "prompt" && cur.mt.sort ? { mt: cur.mt, step: cur.step, sort: cur.mt.sort } : null; };
    const say = (lines) => Promise.race([speech.speakSeq(lines), wait(9000 * lines.length)]);
    // What runs ends with the next tap, with 下一題 and when the app is put away.
    function begin() {
      const { mt, sort } = now();
      mt.run = (mt.run || 0) + 1;
      const { run } = mt;
      const { at } = mt;
      return () => S.mt === mt && mt.at === at && mt.run === run && mt.sort === sort && Boolean(now());
    }
    const draw = (change) => { const { mt, step, sort } = now(); Object.assign(sort, change); app.draw(step, mt); };
    const ruleOf = (step, sort) => step.cookies[sort.at].by;

    async function roll(alive) {
      draw({ stage: "roll", to: null, missed: false, count: 0, turned: false });
      await wait(MS.roll);
      if (alive()) draw({ stage: "ask" });
    }
    function start(mt, step) {
      const fresh = !app.met("rules");
      mt.sort = { at: 0, stage: "roll", to: null, missed: false, count: 0, turned: false, pet: app.pet() };
      app.render();
      // The pets in the colours of this game, painted before they are needed.
      rules.petsOf(step, mt.sort.pet).forEach((pet) => step.wants.forEach(({ color }) => { app.dye(pet, color); }));
      const alive = begin();
      speech.speakSeq(rules.askLines(step).concat(fresh ? rules.LINES.how : []));
      roll(alive);
    }
    async function next(alive) {
      const { mt, step, sort } = now();
      if (sort.at + 1 >= step.cookies.length) {
        app.reveal(mt, step, step.right, !mt.slips.length, mt.slips.length <= rules.slipsOf(step));
        return;
      }
      const old = ruleOf(step, sort);
      sort.at += 1;
      const by = ruleOf(step, sort);
      if (by !== old) {
        draw({ stage: "swap", to: null, missed: false, count: 0, turned: false });
        chime("whistle");
        await wait(MS.swap / 3);
        if (!alive()) return;
        draw({ turned: true });
        await Promise.all([say([rules.swapLine(by)]), wait((MS.swap * 2) / 3)]);
        if (!alive()) return;
      }
      await roll(alive);
    }
    async function give(side) {
      const cur = now();
      if (!cur || !["roll", "ask"].includes(cur.sort.stage) || !(side === 0 || side === 1)) return;
      const { mt, step, sort } = cur;
      const cookie = step.cookies[sort.at];
      const alive = begin();
      speech.cancel();
      speech.unlock();
      if (side !== cookie.to) {
        const first = !mt.slips.length;
        if (!sort.missed) mt.slips.push(sort.at);
        draw({ stage: "no", to: side, missed: true });
        say(missed(first, [rules.missLine(cookie.by, cookie)]));
        await wait(MS.no);
        if (alive()) draw({ stage: "ask", to: null });
        return;
      }
      draw({ stage: "fly", to: side });
      await wait(MS.fly);
      if (!alive()) return;
      draw({ stage: "got" });
      chime("right");
      if (cookie.by === "many") {
        for (let n = 1; n <= cookie.many; n += 1) {
          draw({ count: n });
          await wait(MS.jump);
          if (!alive()) return;
        }
        await say([rules.gotLine(cookie.by, cookie)]);
      } else {
        await wait(MS.look / 3);
        if (!alive()) return;
        await Promise.all([say([rules.gotLine(cookie.by, cookie)]), wait(MS.look)]);
      }
      if (alive()) await next(alive);
    }
    // 再聽一次, and a tap on the sign: the rule as it stands. 1 2 3 is read to whoever cannot read it yet.
    function again() {
      const cur = now();
      if (!cur || !["roll", "ask"].includes(cur.sort.stage)) return;
      speech.cancel();
      speech.unlock();
      speech.speakSeq([rules.askLine(ruleOf(cur.step, cur.sort))]);
    }
    // Put away in the middle of it: the same cookie comes once more.
    function away(hidden) {
      const cur = now();
      if (!cur) return false;
      if (hidden) { cur.mt.run += 1; return true; }
      // One that was given already stays given.
      if (cur.sort.stage === "got") { next(begin()); return true; }
      speech.speakSeq([rules.askLine(ruleOf(cur.step, cur.sort))]);
      roll(begin());
      return true;
    }
    return { start, give, again, away };
  }
  return { create };
});
