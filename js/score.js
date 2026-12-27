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
  //   all|2026-12-13|math|2|n   the same from the beginning to that day, and all|2026-12-13|spoke
  //   since|2026-12-26   the first day that was counted
  // TY, 2026-12-28: 「我想知道這週和累積」. The days of this week and last week are kept one by one; older
  // ones go into all (roll). The questions leave after ITEM_DAYS. Counts only grow.
  const DAYS = 15; // seconds played (js/sync.js, js/app.js): this week and all of last week, and a day to spare
  const ITEM_DAYS = 7; // which questions, today included
  const ENOUGH = 10; // fewer questions than this give no percentage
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

  const DATE = /^\d{4}-\d{2}-\d{2}$/;
  const isItem = (parts) => parts[2] === "x" || parts[2] === "+";
  const keepsItem = (day, today) => day > plus(today, -ITEM_DAYS);
  // The last day that is in all: the Sunday before last week. On a Monday at 0:00 one phone of a family is a
  // few minutes ahead of the other: what it has rolled stays so, as long as today is not in it.
  const labels = (box) => Object.keys(box || {}).filter((key) => key.startsWith("all|")).map((key) => key.split("|")[1]);
  const edge = (today, ...boxes) => [plus(monday(today), -8)].concat(...boxes.map(labels)).filter((day) => day < today).sort().pop();

  // Puts the days before last week together into all. by: how two counts are added (sum) and which of two
  // is the fuller one (most): numbers on a phone, the counts of each device in a family's record.
  // An all that has today in it was made by a phone whose clock was ahead: it stays beside the rest (settle).
  //
  // It must come out the same however often and on however many phones it is done. A family's phones do not
  // roll on the same day, and one can come back after weeks with days the others have never seen. So
  // everything that is known is counted out separately, an all with the days after it, and the days alone,
  // and the largest is taken, not the sum: each can miss something, none has anything twice.
  function roll(box, today, by, end = edge(today, box)) {
    const out = {};
    const old = {};
    // A box of before since was kept: its first day.
    const keys = Object.keys(box || {});
    const first = keys.some((key) => /^(since|all)\|/.test(key)) ? "" : keys.filter((key) => DATE.test(key.slice(0, 10))).sort()[0];
    let since = first ? first.slice(0, 10) : "";
    keys.forEach((key) => {
      const parts = key.split("|");
      const day = parts[0] === "all" || parts[0] === "since" ? parts[1] : parts[0];
      if (!DATE.test(day)) return;
      if (parts[0] === "since") { if (!since || day < since) since = day; return; }
      if (parts[0] !== "all" && isItem(parts)) { if (keepsItem(day, today)) out[key] = box[key]; return; }
      if (day > end) { out[key] = box[key]; return; }
      const name = parts.slice(parts[0] === "all" ? 2 : 1).join("|");
      old[name] = old[name] || { all: [], days: [] };
      old[name][parts[0] === "all" ? "all" : "days"].push([day, box[key]]);
    });
    Object.keys(old).forEach((name) => {
      const { all, days } = old[name];
      const after = (from) => days.filter(([day]) => day > from).map((one) => one[1]);
      const known = all.map(([day, value]) => by.sum([value].concat(after(day))));
      if (days.length) known.push(by.sum(after("")));
      out[`all|${end}|${name}`] = by.most(known);
    });
    if (since) out[`since|${since}`] = box[first || `since|${since}`];
    return out;
  }

  // A phone whose clock was more than a week ahead has put days into its all that the others still keep one by
  // one. To show a family's record, such an all counts only for what it has beyond the others. The record
  // itself keeps it as it is, so that every phone comes to the same. box is rolled: one all, or none, is older
  // than its days.
  function settle(box, by) {
    const out = Object.assign({}, box);
    Object.keys(box).filter((key) => key.startsWith("all|")).sort().forEach((key) => {
      const [, until, ...rest] = key.split("|");
      const name = rest.join("|");
      const known = Object.keys(out).filter((other) => {
        const parts = other.split("|");
        const all = parts[0] === "all";
        return parts.slice(all ? 2 : 1).join("|") === name && (all ? parts[1] < until : DATE.test(parts[0]) && parts[0] <= until);
      });
      if (known.length) out[key] = by.less(box[key], by.sum(known.map((other) => out[other])));
    });
    return out;
  }

  const NUMBERS = { sum: (list) => list.reduce((a, b) => a + b, 0), most: (list) => Math.max(...list) };
  const rolled = (box, today, end) => roll(box, today, NUMBERS, end);

  // One more of each key today.
  function add(box, today, keys) {
    const out = rolled(box, today);
    const names = Object.keys(out);
    if (!names.some((key) => /^(since|all)\|/.test(key))) out[`since|${today}`] = 1;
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

  // What the page shows: this week, last week, and all from the first day (since). missed: the last
  // ITEM_DAYS days. time: rewards.playTime, seconds by day.
  function report(box, time, today) {
    const mon = monday(today);
    const last = plus(mon, -7);
    const next = plus(mon, 7);
    const weekOf = (day) => (day >= mon && day < next ? "now" : day >= last && day < mon ? "last" : "");
    const out = { since: "" };
    ["now", "last", "all"].forEach((name) => {
      out[name] = { spoke: 0, days: 0, minutes: 0, subjects: Object.fromEntries(SUBJECTS.map((id) => [id, empty()])) };
    });
    const missed = {};
    const keys = rolled(box, today);
    Object.keys(keys).sort().forEach((key) => {
      const count = Math.max(0, Number(keys[key]) || 0);
      const parts = key.split("|");
      if (!count) return;
      if (parts[0] === "since") { out.since = parts[1]; return; }
      const day = parts[0] === "all" ? "" : parts[0];
      if (!day) parts.shift();
      const into = [out.all].concat(out[weekOf(day)] || []);
      if (parts[1] === "spoke") { into.forEach((one) => { one.spoke += count; }); return; }
      if (!SUBJECTS.includes(parts[1])) return;
      if (isItem(parts)) {
        const id = parts.slice(3).join("|");
        const { fresh } = out.now.subjects[parts[1]];
        if (parts[2] === "+") { if (weekOf(day) === "now" && !fresh.includes(id)) fresh.push(id); return; }
        missed[parts[1]] = missed[parts[1]] || {};
        const row = missed[parts[1]][id] || { id, count: 0, day };
        missed[parts[1]][id] = { id, count: row.count + count, day };
        return;
      }
      into.forEach((one) => {
        const row = one.subjects[parts[1]];
        const level = row.levels[parts[2]];
        if (!level || (parts[3] !== "n" && parts[3] !== "r")) return;
        level[parts[3]] += count;
        row[parts[3]] += count;
      });
    });
    // The most often missed first, then the latest.
    out.missed = Object.fromEntries(SUBJECTS.map((id) => [id, Object.values(missed[id] || {}).sort((a, b) => b.count - a.count || (a.day < b.day ? 1 : -1))]));
    // Minutes from the day the counting began, so a week from before it is not half shown.
    Object.keys(time || {}).forEach((day) => {
      const week = out[weekOf(day)];
      const sec = Number(time[day]) || 0;
      if (!week || !out.since || day < out.since || sec < 30) return;
      week.days += 1;
      week.minutes += sec / 60;
    });
    ["now", "last"].forEach((name) => { out[name].minutes = Math.round(out[name].minutes); });
    return out;
  }

  // Two phones' counts of one child, seen in a moment between their syncs, can miss an "n": never over 100.
  const percent = (row) => (row.n ? Math.min(100, Math.round((100 * row.r) / row.n)) : 0);

  return { DAYS, ITEM_DAYS, ENOUGH, SUBJECTS, SUBJECT_OF, plus, monday, edge, roll, rolled, settle, answered, spoke, learned, report, percent };
});
