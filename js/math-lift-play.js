(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathLiftPlay = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Runs 停在 7 (js/math-lift.js) as one question of 學數學 (S.mt). app: what it needs of js/app.js, given there.
  // It counts by a clock of its own. A tap is judged by the time of the touch against that clock, not by when the
  // phone got round to it; and a phone that draws late has its clock set back (LAG).
  function create(app) {
    const { S, lift, speech, chime, missed, clock } = app;
    const { CLOCK } = lift;
    const wait = (ms) => new Promise((done) => { setTimeout(done, Math.max(0, ms)); });
    const now = () => { const cur = app.current(); return cur && cur.step && cur.step.type === "lift" && cur.mt.phase === "prompt" && cur.mt.ride ? { mt: cur.mt, step: cur.step, ride: cur.mt.ride } : null; };
    const say = (lines) => Promise.race([speech.speakSeq(lines), wait(9000 * lines.length)]);
    let from = 0; // when this count began, by the clock
    let held = false; // a finger went down on the button: the click that follows is the same tap
    function begin() {
      const { mt, ride } = now();
      mt.run = (mt.run || 0) + 1;
      const { run, at } = mt;
      return () => S.mt === mt && mt.at === at && mt.run === run && mt.ride === ride && Boolean(now());
    }
    const draw = (change) => { const { mt, step, ride } = now(); Object.assign(ride, change); app.draw(step, mt); };
    async function until(ms, alive) {
      await wait(from + ms - clock());
      if (!alive()) return;
      const late = clock() - from - ms;
      if (late > CLOCK.LAG) from += late;
    }

    // The question, and then it goes. more: said after it. shown: it presses by itself.
    async function go(more, shown) {
      const { step, ride } = now();
      const alive = begin();
      const pace = lift.paceOf(step, ride.tries > 0);
      draw({ stage: "ask", i: 0, pos: 0, pace, hit: null, shown: Boolean(shown) });
      const lines = [].concat(shown ? lift.LINES.show : [], lift.askLine(step, ride.at), more || []);
      await Promise.all([say(lines), wait(CLOCK.ASK)]);
      if (alive()) await count(alive, pace);
    }
    async function count(alive, pace) {
      const { step, ride } = now();
      const last = lift.lastOf(step, ride.at);
      const aloud = step.level === 1 || ride.shown;
      const half = (pace * CLOCK.MOVE) / 2;
      draw({ stage: "go" });
      from = clock();
      for (let i = 0; i <= last; i += 1) {
        if (i) {
          await until(i * pace - half, alive);
          if (!alive()) return;
          draw({ pos: i });
          await until(i * pace, alive);
          if (!alive()) return;
          draw({ i });
        }
        const number = aloud && lift.numberLine(step, ride.at, i);
        if (number) speech.speakSeq([number]);
        else if (i && lift.valueAt(step, ride.at, i) >= 0) chime(step.dress === "tea" ? "drip" : step.dress === "rocket" ? "tick" : "floor");
        if (ride.shown && i === lift.aimOf(step, ride.at)) break;
      }
      await until((ride.shown ? lift.aimOf(step, ride.at) : last) * pace + pace / 2, alive);
      if (alive()) await stop(ride.shown ? lift.aimOf(step, ride.at) : last);
    }
    // stamp: when the finger touched, by the same clock. touch: it is the finger itself and not the click after it.
    function tap(stamp, touch) {
      if (!touch && held) { held = false; return; }
      held = Boolean(touch);
      const cur = now();
      if (!cur || cur.ride.stage !== "go" || cur.ride.shown) return;
      const { step, ride } = cur;
      const at = clock();
      const when = stamp > 0 && stamp <= at && at - stamp < 3000 ? stamp : at;
      stop(lift.indexAt(step, ride.at, when - from, ride.pace, ride.i));
    }
    async function stop(i) {
      const { mt, step, ride } = now();
      const alive = begin();
      const hit = lift.hitOf(step, ride.at, i);
      speech.cancel();
      draw({ stage: "stop", i, pos: i, hit });
      const first = hit !== "right" && !mt.misses;
      if (hit !== "right") { mt.misses = (mt.misses || 0) + 1; ride.tries += 1; }
      chime(hit === "right" ? "right" : "floor");
      await wait(CLOCK.DOORS);
      if (!alive()) return;
      draw({ stage: "scene" });
      const line = lift.tellLine(step, ride.at, i);
      await Promise.all([say(hit === "right" ? [line] : missed(first, [line])), wait(hit === "right" ? CLOCK.RIGHT : CLOCK.WRONG)]);
      if (alive()) onward();
    }
    // After a wrong one the same again, slower; after the second it is shown.
    function onward() {
      const { mt, step, ride } = now();
      if (ride.hit !== "right") { go([], ride.tries > 1); return; }
      if (ride.at + 1 >= step.goals.length) {
        app.reveal(mt, step, step.right, !mt.misses, (mt.misses || 0) <= CLOCK.SLIPS);
        return;
      }
      Object.assign(ride, { at: ride.at + 1, tries: 0 });
      go();
    }

    // fresh: this one (lift, tea or rocket) was never played.
    function start(mt, step, fresh) {
      mt.ride = { at: 0, stage: "ask", i: 0, pos: 0, pace: lift.paceOf(step), hit: null, shown: false, tries: 0, pet: app.pet() };
      mt.misses = 0;
      app.render();
      if (speech.warm) speech.warm(lift.ZH.slice(0, 11));
      go(fresh ? [lift.HOW[step.dress]] : []);
    }
    // 再聽一次: asked once more, and it counts from the start.
    function again() {
      const cur = now();
      if (!cur || !["ask", "go"].includes(cur.ride.stage)) return;
      speech.cancel();
      speech.unlock();
      go([], cur.ride.shown);
    }
    // Put away in the middle of it: it starts again when the child is back.
    function away(hidden) {
      const cur = now();
      if (!cur) return;
      if (hidden) { cur.mt.run += 1; speech.cancel(); return; }
      if (["stop", "scene"].includes(cur.ride.stage)) onward();
      else go([], cur.ride.shown);
    }
    return { start, tap, again, away };
  }
  return { create };
});
