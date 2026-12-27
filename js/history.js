(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.history = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 練習紀錄: what stays, and how a record is written down short (TY, 2026-12-25: 「都做，留 7 天」).
  //
  // keep(): the last 7 days, today included, and always the newest 60 records, so a child who has
  // not played for weeks does not start over. At most 200, as before. js/store.js uses it when a
  // record is saved and js/sync.js when phones are put together: a phone that still has older
  // records (an older version of the app) cannot bring them back on the others.
  const DAYS = 7;
  const LEAST = 60;
  const MOST = 200;
  // 說話練習 picks by these records too: the 48 items asked last wait (daily.recentIds), and 自動
  // difficulty looks at the newest 8 answers of level 1 and of level 2 (daily.practiceLevel).
  // Those stay whatever their age, so both work out the same as with every record there.
  const RECENT_ITEMS = 48;
  const LEVEL_ANSWERS = 8;
  const DAY_MS = 86400000;

  function dateOf(row) {
    return String(row.date || row.at || "").slice(0, 10);
  }

  function firstDate(nowMs) {
    // The dates in the records are Taipei dates (UTC+8, no summer time).
    return new Date(nowMs + 8 * 3600000 - (DAYS - 1) * DAY_MS).toISOString().slice(0, 10);
  }

  function newestFirst(a, b) {
    const x = String(a.at || "");
    const y = String(b.at || "");
    if (x !== y) return x < y ? 1 : -1;
    return a.id < b.id ? 1 : -1;
  }

  // rows: [{ id, at, date, itemId, level, … }] in any order; the ones that stay come back in the
  // same order. Without nowMs only the 200 counts.
  function keep(rows, nowMs) {
    const list = (rows || []).filter(Boolean);
    const sorted = list.slice().sort(newestFirst).slice(0, MOST);
    if (!nowMs) return list.length > MOST ? list.filter((row) => sorted.includes(row)) : list;
    const from = firstDate(nowMs);
    const items = new Set();
    const answers = { 1: 0, 2: 0 };
    const stay = new Set();
    sorted.forEach((row, index) => {
      let yes = index < LEAST || dateOf(row) >= from || items.size < RECENT_ITEMS;
      if (row.itemId && !row.skipped) items.add(row.itemId);
      const level = Number(row.difficulty) || 1;
      if (!row.skipped && ["got-it", "close", "try"].includes(row.level) && answers[level] < LEVEL_ANSWERS) {
        answers[level] += 1;
        yes = true;
      }
      if (yes) stay.add(row);
    });
    return stay.size === list.length ? list : list.filter((row) => stay.has(row));
  }

  // ---------- short records ----------
  // The question, what the phone heard and the result are written down. What the friend said, the
  // note for the parent and the prompt follow from those. 家長角落 has not shown them since 2026-12-28;
  // a phone of the family with an older version works them out again (whole). A sentence that would not come out the same is written down as before.
  const SKIPPED = { childFeedback: "", parentHint: "這次沒有留下口語紀錄。" };
  // 找出來 was answered by tapping a picture until 2026-12-26: those records have no recognitionPath.
  const FOUND = { childFeedback: "你答對了，就是這個。", parentHint: "孩子找出了對的圖片。" };
  const LOOK_AGAIN = { childFeedback: "再看一看。", parentHint: "點了別的圖，還可以再聽再找。" };
  const LOOKED = "找了三次，一起看了圖片。願意找就很棒。";

  // tools: { data, judge, flow, find }
  function sentences(row, tools) {
    const { data, judge, flow } = tools;
    if (row.skipped) return SKIPPED;
    if (row.area === "comprehension" && row.recognitionPath) {
      const item = data.comprehensionById[row.itemId];
      if (!item) return null;
      const result = tools.find.judge(item, row.recognized || "", Number(row.attempts) || 0);
      return { childFeedback: result.child, parentHint: result.parentHint };
    }
    if (row.area === "comprehension") {
      if (row.level === "got-it") return FOUND;
      if (row.level !== "try") return null;
      return Number(row.attempts) >= flow.RETRY_AFTER ? { childFeedback: flow.EFFORT, parentHint: LOOKED } : LOOK_AGAIN;
    }
    const word = row.area === "articulation" ? data.wordsById[row.itemId] : data.expressionById[row.itemId];
    if (!word) return null;
    const result = row.area === "articulation"
      ? judge.judgeWord(word, row.recognized || "", { lexicon: data.lexicon })
      : judge.judgeExpression(word, row.recognized || "");
    return { childFeedback: result.child, parentHint: result.parentHint };
  }

  // Left out are set to undefined, not removed: written over an earlier try of the same question,
  // nothing of the earlier try stays.
  function shorten(row, tools) {
    const out = Object.assign({}, row);
    const said = sentences(row, tools);
    if (said && said.childFeedback === row.childFeedback && said.parentHint === row.parentHint) {
      out.childFeedback = undefined;
      out.parentHint = undefined;
    }
    if (row.target) out.prompt = undefined;
    if (!row.parentMark) out.parentMark = undefined;
    if (!row.skipped) out.skipped = undefined;
    if (!row.round) out.round = undefined;
    if (!row.focus) out.focus = undefined;
    if (Number(row.difficulty) === 1) out.difficulty = undefined;
    return out;
  }

  // The record with its sentences again, for the page.
  function whole(row, tools) {
    if (row.childFeedback !== undefined || row.parentHint !== undefined) return row;
    return Object.assign({}, row, sentences(row, tools) || {});
  }

  return { DAYS, LEAST, MOST, keep, shorten, whole, sentences, firstDate };
});
