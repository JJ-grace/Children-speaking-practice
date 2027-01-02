(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.skipGuard = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 下一題 stands close under what the child taps (TY, 2027-01-02: 「按完就送出 不然很容易誤按下一題的鈕」, 「這個也是 很容易誤按
  // 下一題」; 2027-01-03, on 走到哪算哪: 「這邊下一題很容易誤按」). In a game and in every question that takes more than one
  // tap the first tap on 下一題 skips nothing, also before anything is done: what the child plays with lights up. A second
  // tap skips. Right after a tap in the game 下一題 does nothing at all.
  const AGAIN = 700; // ms: quick taps one after the other are still the same slip
  const JUST = 700; // ms after a tap in the game
  const FORGET = 8000; // ms: after that the next tap on 下一題 is a first one again

  // The kinds of questions that take more than one tap, by unit. A new kind comes in here, or in the list of
  // tests/skip-guard.test.js when one tap answers it: that test fails for a kind that is in neither.
  const SEVERAL = {
    zhuyin: ["monster", "road", "pond", "link", "house", "trace"],
    english: ["bubble", "st-order", "link", "trace"],
    taigi: ["market", "st-order"],
    math: ["bridge", "till", "rules", "lift", "wake", "follow", "shop", "track", "uncover", "dial", "clocks", "touch", "queue", "train", "stack", "join", "eat", "trace"],
    explore: ["order", "rescue"],
    story: ["order"],
  };
  // The questions of 小小探險家 have no type: 排順序 has its order, 寵物救援隊 an ending for each tool.
  const kind = (unit, step) => (unit !== "explore" ? step.type : step.order ? "order" : step.ends ? "rescue" : "one");
  // 選聲調 is answered by one tap; after a miss the child is choosing among those that are left.
  const missed = (unit, run, step) => unit === "zhuyin" && step.type === "tone" && Boolean(run.tn && run.tn.stage === "ask" && run.tn.off.length);
  const takes = (unit, run, step) => Boolean(step) && (SEVERAL[unit].includes(kind(unit, step)) || missed(unit, run, step));
  // Once it is answered or the game is over, 下一題 goes on at once.
  const OPEN = { explore: "guess", story: "order" };
  const open = (unit, run) => run.phase === (OPEN[unit] || "prompt");

  // What lights up, the first of these that is there. It gives nothing away: all the signs or clocks and not one of them,
  // the river and not its go button, which would only send the pet over a bridge that is too short.
  const LOOK = [".clk-go.ready", ".clk-box.at", ".clk-row", ".mt-bridge", ".tl-go.ready", ".tn-cards", ".hs-tray", ".rd-sign", ".rd-stage", ".zm-stage", ".pd-stage", ".lk-stage", ".bb-cards", ".mk-bell.ready", ".mk-shelf", ".stk-tray", ".tr-spot", ".ls-pick", ".ex-cards", ".mt-stage"];

  function create({ light, calm, now }) {
    let last = null;
    let touch = -Infinity;
    // true: this tap on 下一題 is not to skip. run: the round, S.zy and its like in js/app.js.
    function holds(unit, run, step) {
      const time = now();
      if (!takes(unit, run, step)) { last = null; return false; }
      if (time - touch < JUST) return true;
      if (!open(unit, run)) { last = null; return false; }
      if (last && last.step === step && time - last.time < FORGET) {
        const quick = time - last.time < AGAIN;
        last = quick ? { step, time } : null;
        if (!quick) calm();
        return quick;
      }
      last = { step, time };
      light();
      return true;
    }
    // Any other tap: the child plays on.
    holds.touched = () => { if (last) calm(); last = null; touch = now(); };
    return holds;
  }
  return { AGAIN, JUST, FORGET, LOOK, SEVERAL, kind, takes, create };
});
