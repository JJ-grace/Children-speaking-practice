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

  // A row counts toward 「對了」 only when the child actually answered. Level "none" means
  // nothing was heard (the microphone could not be used, or no sound came), which says
  // nothing about the child's speech.
  function counted(row) {
    return Boolean(row) && !row.skipped && Boolean(row.level) && row.level !== "none";
  }

  function rates(rows) {
    const used = (rows || []).filter(counted);
    const n = used.length;
    const first = used.filter((row) => row.level === "got-it" && !(Number(row.attempts) > 0)).length;
    const eventual = used.filter((row) => row.level === "got-it").length;
    return {
      n,
      first,
      eventual,
      firstRate: n ? first / n : 0,
      eventualRate: n ? eventual / n : 0,
    };
  }

  function itemOf(data, row) {
    if (!data || !row) return null;
    return data.wordsById[row.itemId] || data.comprehensionById[row.itemId] || data.expressionById[row.itemId] || null;
  }

  function block(list, seen) {
    const total = (list || []).length;
    const done = (list || []).filter((item) => seen.has(item.id)).length;
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function summarize(history, data, period, today, judge) {
    const rows = (history || []).filter((row) => inPeriod(row, period || "all", today));
    const areas = ["articulation", "comprehension", "expression"];
    const byArea = {};
    areas.forEach((area) => {
      byArea[area] = rates(rows.filter((row) => row.area === area));
    });
    const sounds = {};
    rows.forEach((row) => {
      if (row.area !== "articulation") return;
      const word = data && data.wordsById ? data.wordsById[row.itemId] : null;
      const focus = (word && word.focus) || row.focus || "";
      if (!focus) return;
      if (!sounds[focus]) sounds[focus] = [];
      sounds[focus].push(row);
    });
    const bySound = Object.keys(sounds).sort().map((id) => Object.assign({ id }, rates(sounds[id])));
    const seen = new Set();
    (history || []).forEach((row) => {
      if (row && row.itemId && !row.skipped) seen.add(row.itemId);
    });
    const coverage = {
      articulation: block(data && data.words, seen),
      comprehension: block(data && data.comprehension, seen),
      expression: block(data && data.expression, seen),
    };
    const soundCoverage = {};
    ((data && data.words) || []).forEach((word) => {
      if (!word.focus) return;
      if (!soundCoverage[word.focus]) soundCoverage[word.focus] = { done: 0, total: 0 };
      soundCoverage[word.focus].total += 1;
      if (seen.has(word.id)) soundCoverage[word.focus].done += 1;
    });
    Object.keys(soundCoverage).forEach((id) => {
      const item = soundCoverage[id];
      item.pct = item.total ? Math.round((item.done / item.total) * 100) : 0;
    });
    return {
      period: period || "all",
      accuracy: {
        overall: rates(rows),
        byArea,
        bySound,
      },
      misses: collectMisses(rows, data, judge),
      coverage,
      soundCoverage,
    };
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

  function practiceTime(history, today) {
    const rows = (history || []).filter((row) => inPeriod(row, "week", today) && row && !row.skipped && row.level);
    const byDate = {};
    rows.forEach((row) => {
      const date = rowDate(row);
      if (!date) return;
      if (!byDate[date]) byDate[date] = [];
      const at = Date.parse(row.at || "");
      if (!Number.isNaN(at)) byDate[date].push(at);
    });
    let minutes = 0;
    Object.keys(byDate).forEach((date) => {
      const times = byDate[date];
      if (times.length < 2) minutes += 1;
      else minutes += Math.max(1, Math.round((Math.max.apply(null, times) - Math.min.apply(null, times)) / 60000));
    });
    return { days: Object.keys(byDate).length, minutes };
  }

  return { summarize, rates, weekKey, inPeriod, practiceTime };
});
