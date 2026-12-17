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
    return value === "settings" ? "settings" : "report";
  }

  function barFor(route) {
    if (route === "home") return { left: "who", label: "換人" };
    if (route === "who" || route === "add-profile") return { left: "", label: "" };
    return { left: "home", label: "回家" };
  }

  return { EFFORT, RETRY_AFTER, retryPlan, barFor, parentTab };
});
