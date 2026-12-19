(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.flow = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const EFFORT = "你很努力囉，我們下次再試。";
  const RETRY_AFTER = 3;

  function retryPlan(level, attempts) {
    const n = Number(attempts) || 0;
    if (level === "got-it") return { primary: "next", effort: false };
    if (n >= RETRY_AFTER) return { primary: "next", effort: true };
    return { primary: "retry", effort: false };
  }

  // Home is the only place that switches children. Every other child screen goes home.
  function parentTab(value) {
    return value === "settings" || value === "check" ? value : "report";
  }

  function barFor(route) {
    if (route === "home") return { left: "who", label: "換人" };
    if (route === "who" || route === "add-profile") return { left: "", label: "" };
    return { left: "home", label: "回家" };
  }

  // Speaking items open the microphone by themselves once the prompt has finished playing,
  // so a child who answers right away is heard without pressing 「我來說」.
  const AUTO_LISTEN_KINDS = ["articulation", "expression"];
  // Errors that can mean "this browser wants a tap first": fall back to the button quietly.
  const TAP_FIRST_REASONS = ["not-allowed", "service-not-allowed", "start-failed"];
  // A child who stays quiet after the prompt gets one short nudge, not a failure.
  const QUIET_REASONS = ["no-speech", "aborted"];

  function autoListenOk(state) {
    const s = state || {};
    return Boolean(
      s.enabled !== false
      && !s.blocked
      && s.supported
      && s.route === "session"
      && s.phase === "prompt"
      && s.sameItem
      && !s.restAsk
      && s.visible !== false
      && AUTO_LISTEN_KINDS.includes(s.kind)
    );
  }

  // What to do when a listen that started by itself ends without words.
  function autoListenMiss(reason) {
    if (TAP_FIRST_REASONS.includes(reason)) return "tap-first";
    if (QUIET_REASONS.includes(reason)) return "nudge";
    return "fail";
  }

  // On iPhone, a later listen that heard no sound at all, twice in a row, is the pattern of
  // Safari's stuck microphone. Reloading the page is the known way to get it back.
  function micLooksStuck(misses, apple) {
    return Boolean(apple) && Number(misses) >= 2;
  }

  // Hard failures: the microphone or recognizer is not usable, so trying again by voice
  // would only fail again. The child gets the model line and a big 下一個 button.
  const HARD_FAIL_REASONS = [
    "not-allowed",
    "unsupported",
    "service-not-allowed",
    "audio-capture",
    "language-not-supported",
    "start-failed",
  ];

  // What happens after a spoken answer was judged, so a child can practise alone.
  // Shared by every speaking activity (word, picture talk, and stories built on them).
  //   advance: say the line, then go on to the next item by itself
  //   retry:   say the line, model the target again, then listen again by itself
  //   wait:    say the line and leave the buttons (the microphone cannot be used)
  function selfPacedStep(level, attempts, opts) {
    const o = opts || {};
    const plan = retryPlan(level, attempts);
    if (level === "got-it") return { then: "advance", effort: false };
    if (plan.effort) return { then: "advance", effort: true };
    if (o.reason && HARD_FAIL_REASONS.includes(o.reason)) return { then: "wait", effort: false };
    if (o.canListen === false) return { then: "wait", effort: false };
    return { then: "retry", effort: false };
  }

  // 「下一個」 waits until the child has tried once and heard the model again, so tapping
  // through every question no longer earns the rewards. It is always there when the phone
  // cannot listen, because then the button is the only way on.
  function canSkip(state) {
    const s = state || {};
    if (s.supported === false || s.hardFail || s.stuck) return true;
    return (Number(s.attempts) || 0) >= 1;
  }

  return {
    EFFORT,
    canSkip,
    selfPacedStep,
    HARD_FAIL_REASONS,
    RETRY_AFTER,
    retryPlan,
    barFor,
    parentTab,
    autoListenOk,
    autoListenMiss,
    micLooksStuck,
  };
});
