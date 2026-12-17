(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.events = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Practice events stay on this phone. deliver() is the only place a future
  // anonymous analytics call could go. The default does not send anything.
  let deliver = function stayLocal() {};

  function clean(event) {
    const raw = event || {};
    const round = Math.max(0, Number(raw.round) || 0);
    return {
      itemId: String(raw.itemId || ""),
      category: String(raw.category || ""),
      focus: String(raw.focus || ""),
      attempt: Math.max(1, Number(raw.attempt) || 1),
      level: raw.level || "",
      date: String(raw.date || ""),
      round,
      source: round > 0 ? "extra" : "plan",
      at: raw.at || new Date().toISOString(),
    };
  }

  function record(event) {
    const row = clean(event);
    deliver(row);
    return row;
  }

  function setDeliver(fn) {
    deliver = typeof fn === "function" ? fn : function stayLocal() {};
  }

  return { record, setDeliver, clean };
});
