(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.score = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 每一科的正確率 (TY, 2026-12-26: 「表現我想知道的是 答題正確率」): how many questions a child answered and how
  // many were right at the first answer, by day, subject and level. Shown in 家長角落 → 孩子的表現.
  //
  // It is one box of counts, rewards.score, so a family's phones add up like the coins do (js/sync.js):
  //   2026-12-26|math|2|n   answered that day at 中等       2026-12-26|math|2|r   right at the first answer
  //   2026-12-26|math|x|fold   missed at the first answer   2026-12-26|math|+|fold   known since that day
  //   2026-12-26|spoke   times the phone heard the child say something
  // Counts only grow, and leave when their day is too old. A box without a day of last week says
  // nothing about last week, so the page compares nothing in the first week.
  const DAYS = 15; // this week and all of last week, whatever day it is, and a day to spare
  const ITEM_DAYS = 8; // which questions: only this week is shown
  const ENOUGH = 10; // fewer questions than this give no percentage
  const OFTEN = 2; // missed this many times in a week is 常常
  const DAY_MS = 86400000;

  // Subjects in the order of the home buttons (TY, 2026-12-26: 「順序和首頁一樣順序」). The home screen,
  // 孩子的表現 and 題目難度 all go by this list.
  const SUBJECTS = ["say", "math", "explore", "zhuyin", "english", "taigi"];
  // The units of js/question-bank.js. Everything of 說話練習 is one subject.
  const SUBJECT_OF = { say: "say", find: "say", tell: "say", story: "say", game: "say", zhuyin: "zhuyin", house: "zhuyin", english: "english", taigi: "taigi", math: "math", explore: "explore" };

  function plus(day, n) {
    return new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
  }

  // Monday of the week of day.
  function monday(day) {
    return plus(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() || 7) - 1));
  }

  const isItem = (parts) => parts[2] === "x" || parts[2] === "+";

  function keep(key, today) {
    const parts = String(key).split("|");
    return parts[0] > plus(today, -(isItem(parts) ? ITEM_DAYS : DAYS));
  }

  // The box without the days gone by, and with one more of each key.
  function add(box, today, keys) {
    const out = {};
    Object.keys(box || {}).forEach((key) => { if (keep(key, today)) out[key] = box[key]; });
    keys.forEach((key) => { out[`${today}|${key}`] = (out[`${today}|${key}`] || 0) + 1; });
    return out;
  }

  // One question answered: unit and id as in js/question-bank.js. what: the name to keep a miss under.
  function answered(box, today, unit, level, right, what) {
    const subject = SUBJECT_OF[unit];
    if (!subject) return box || {};
    const lv = Math.max(1, Math.min(3, Math.round(Number(level)) || 1));
    const keys = [`${subject}|${lv}|n`];
    if (right) keys.push(`${subject}|${lv}|r`);
    else if (what) keys.push(`${subject}|x|${what}`);
    return add(box, today, keys);
  }

  const spoke = (box, today) => add(box, today, ["spoke"]);
  // Known for the first time (js/app.js calls it only for what was not in the unit's list before).
  const learned = (box, today, subject, ids) => add(box, today, ids.map((id) => `${subject}|+|${id}`));

  const empty = () => ({ n: 0, r: 0, levels: { 1: { n: 0, r: 0 }, 2: { n: 0, r: 0 }, 3: { n: 0, r: 0 } }, missed: [], fresh: [] });

  // What the page shows. time: rewards.playTime, seconds by day.
  function week(box, time, today) {
    const mon = monday(today);
    const last = plus(mon, -7);
    const next = plus(mon, 7);
    const weekOf = (day) => (day >= mon && day < next ? "now" : day >= last && day < mon ? "last" : "");
    const out = { began: "", compare: false };
    ["now", "last"].forEach((name) => {
      out[name] = { spoke: 0, days: 0, minutes: 0, subjects: Object.fromEntries(SUBJECTS.map((id) => [id, empty()])) };
    });
    const missed = {};
    Object.keys(box || {}).sort().forEach((key) => {
      const count = Math.max(0, Number(box[key]) || 0);
      const parts = key.split("|");
      if (!count || !/^\d{4}-\d{2}-\d{2}$/.test(parts[0])) return;
      if (!out.began) out.began = parts[0];
      const week = out[weekOf(parts[0])];
      if (!week) return;
      if (parts[1] === "spoke") { week.spoke += count; return; }
      const row = week.subjects[parts[1]];
      if (!row) return;
      if (isItem(parts)) {
        const id = parts.slice(3).join("|");
        if (parts[2] === "+") { if (!row.fresh.includes(id)) row.fresh.push(id); return; }
        const at = `${week === out.now ? "now" : "last"}|${parts[1]}`;
        missed[at] = missed[at] || {};
        missed[at][id] = (missed[at][id] || 0) + count;
        return;
      }
      const level = row.levels[parts[2]];
      if (!level || (parts[3] !== "n" && parts[3] !== "r")) return;
      level[parts[3]] += count;
      row[parts[3]] += count;
    });
    Object.keys(missed).forEach((at) => {
      const [name, subject] = at.split("|");
      out[name].subjects[subject].missed = Object.entries(missed[at]).map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count);
    });
    // Minutes from the day the counting began, so a week from before it is not half shown.
    Object.keys(time || {}).forEach((day) => {
      const week = out[weekOf(day)];
      const sec = Number(time[day]) || 0;
      if (!week || !out.began || day < out.began || sec < 30) return;
      week.days += 1;
      week.minutes += sec / 60;
    });
    ["now", "last"].forEach((name) => { out[name].minutes = Math.round(out[name].minutes); });
    out.compare = Boolean(out.began) && out.began < mon;
    return out;
  }

  // Two phones' counts of one child, seen in a moment between their syncs, can miss an "n": never over 100.
  const percent = (row) => (row.n ? Math.min(100, Math.round((100 * row.r) / row.n)) : 0);

  return { DAYS, ENOUGH, OFTEN, SUBJECTS, SUBJECT_OF, plus, monday, keep, answered, spoke, learned, week, percent };
});
