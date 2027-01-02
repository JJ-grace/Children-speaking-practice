(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.skipGuard = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 下一題 stands close under what the child taps (TY, 2027-01-02: 「按完就送出 不然很容易誤按下一題的鈕」, 「這個也是 很容易誤按
  // 下一題」). Once a question is begun, the first tap on 下一題 skips nothing: what answers it lights up. A second tap
  // skips. Before anything is put in, 下一題 skips at once.
  const AGAIN = 700; // ms: the second of two quick taps is still the same slip

  // begun(...) of a question says what is put in so far, "" for nothing. When that changes, the next tap on 下一題 is a
  // first one again.
  const MATH = {
    dial: ({ enter }) => (enter && (enter.h !== null || enter.min !== null) ? [enter.h, enter.min] : null),
    clocks: ({ enter }) => (enter && enter.on.length ? enter.on : null),
    bridge: ({ bridge }) => (bridge && (bridge.at || bridge.tries || bridge.on.length || bridge.stage !== "play") ? [bridge.at, bridge.tries, bridge.stage, bridge.on] : null),
    till: ({ shop }) => (shop && (shop.at > 0 || shop.tries || shop.on.length || (shop.at === 0 && shop.stage !== "play")) ? [shop.at, shop.tries, shop.stage, shop.on] : null),
    rules: ({ sort }) => (sort && (sort.at || sort.to !== null) ? [sort.at] : null),
    lift: ({ ride }) => (ride && (ride.at || ride.tries) ? [ride.at, ride.tries] : null),
    uncover: (mt) => (mt.next > 1 ? [mt.next] : null),
    track: ({ eggs }) => (eggs && eggs.found.length ? eggs.found : null),
  };
  const RECALL = ({ recall }) => (recall && (recall.time || recall.on.length) ? [recall.time, recall.on] : null);
  ["wake", "follow", "shop"].forEach((type) => { MATH[type] = RECALL; });
  const TOUCH = ({ tapped }) => (tapped && tapped.length ? tapped : null);
  const say = (what) => (what ? JSON.stringify(what) : "");
  // mt: S.mt of js/app.js.
  const math = (mt, step) => (mt.phase === "prompt" ? say((MATH[step.type] || TOUCH)(mt)) : "");
  // zy: S.zy. 選聲調 and 蓋房子 have a green button of their own.
  function zhuyin(zy, step) {
    if (zy.phase !== "prompt") return "";
    if (step.type === "tone" && zy.tn) return say(zy.tn.stage === "ask" && zy.tn.pick !== null ? [zy.tn.pick] : null);
    if (step.type === "house" && zy.hs) return say(zy.hs.tone !== null || zy.hs.stage === "tone" || Object.keys(zy.hs.picks).length ? [zy.hs.stage, zy.hs.picks, zy.hs.tone] : null);
    return "";
  }
  // ex: S.ex. 排順序 of 小小探險家; the first ones may lie there already.
  const explore = (ex, step) => (ex.phase === "guess" && step.order && ex.placed.length > step.given ? say(ex.placed) : "");

  // What is next to do, the first of these that is there. It gives nothing away: all the clocks and not one of them, the
  // river and not its go button, which would only send the pet over a bridge that is too short.
  const LOOK = [".clk-go.ready", ".clk-box.at", ".clk-row", ".mt-bridge", ".tl-go.ready", ".tn-ok.ready", ".hs-ok.ready", ".ex-order", ".mt-stage"];

  function create({ light, now }) {
    let last = null;
    // true: this tap on 下一題 is not to skip.
    return function holds(step, mark) {
      if (!mark) { last = null; return false; }
      const time = now();
      if (last && last.step === step && last.mark === mark) {
        if (time - last.time < AGAIN) return true;
        last = null;
        return false;
      }
      last = { step, mark, time };
      light();
      return true;
    };
  }
  return { AGAIN, LOOK, MATH_TYPES: Object.keys(MATH), math, zhuyin, explore, create };
});
