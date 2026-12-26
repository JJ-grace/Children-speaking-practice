(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.report = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function weekKey(dateStr) {
    const bits = String(dateStr || "").split("-").map(Number);
    if (bits.length < 3 || !bits[0]) return "";
    const dt = new Date(Date.UTC(bits[0], bits[1] - 1, bits[2]));
    const day = dt.getUTCDay() || 7;
    dt.setUTCDate(dt.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
    const week = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
    return `${dt.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
  }

  function rowDate(row) {
    if (!row) return "";
    if (row.date) return String(row.date).slice(0, 10);
    if (row.at) return String(row.at).slice(0, 10);
    return "";
  }

  function inPeriod(row, period, today) {
    if (period === "all") return true;
    const date = rowDate(row);
    if (!date) return false;
    if (period === "today") return date === today;
    return weekKey(date) && weekKey(date) === weekKey(today);
  }

  // A row counts only when the child actually answered. Level "none" means
  // nothing was heard (the microphone could not be used, or no sound came), which says
  // nothing about the child's speech.
  function counted(row) {
    return Boolean(row) && !row.skipped && Boolean(row.level) && row.level !== "none";
  }

  function itemOf(data, row) {
    if (!data || !row) return null;
    return data.wordsById[row.itemId] || data.comprehensionById[row.itemId] || data.expressionById[row.itemId] || null;
  }

  function collectMisses(rows, data, judge) {
    const map = new Map();
    (rows || []).forEach((row) => {
      if (!counted(row)) return;
      const retries = Number(row.attempts) > 0;
      const wrong = row.level !== "got-it";
      if (!wrong && !retries) return;
      const key = row.itemId || row.target || "";
      if (!key) return;
      const prev = map.get(key) || {
        itemId: row.itemId || "",
        target: row.target || "",
        area: row.area || "",
        focus: "",
        count: 0,
        lastDate: "",
        heard: "",
        targetZhuyin: "",
        pattern: "",
      };
      const add = wrong ? Math.max(1, Number(row.attempts) || 1) : Number(row.attempts) || 1;
      prev.count += add;
      const date = rowDate(row);
      if (!prev.lastDate || date >= prev.lastDate) {
        prev.lastDate = date;
        prev.heard = row.recognized || prev.heard || "";
        prev.target = row.target || prev.target;
        prev.area = row.area || prev.area;
      }
      const item = itemOf(data, row);
      if (item) {
        prev.focus = item.focus || prev.focus || "";
        if (!prev.target) prev.target = item.text || item.keyword || item.parent || "";
        if (judge && judge.missPattern && item.syllables) {
          const described = judge.missPattern(item, prev.heard);
          prev.targetZhuyin = described.targetZhuyin || prev.targetZhuyin;
          if (described.pattern) prev.pattern = described.pattern;
        } else if (judge && judge.wordZhuyin && item.syllables) {
          prev.targetZhuyin = judge.wordZhuyin(item);
        }
      }
      map.set(key, prev);
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count || a.target.localeCompare(b.target, "zh-Hant"));
  }

  // period: "week" (Monday to today) or "all" (what js/history.js keeps, the last 7 days).
  function misses(history, data, period, today, judge) {
    return collectMisses((history || []).filter((row) => inPeriod(row, period || "all", today)), data, judge);
  }

  // The words of 跟我說 that were right at the first try this week, the newest first.
  function firstTime(history, today) {
    const rows = (history || []).filter((row) => counted(row) && row.area === "articulation" && row.level === "got-it"
      && !(Number(row.attempts) > 0) && row.target && inPeriod(row, "week", today));
    return Array.from(new Set(rows.map((row) => row.target)));
  }

  return { misses, firstTime, weekKey, inPeriod };
});
