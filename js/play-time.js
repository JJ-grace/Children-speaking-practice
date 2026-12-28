(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.playTime = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 眼睛休息 and 每天玩多久 (TY, 2026-12-25: 「讓家長限制使用時間的功能 或是提醒眼睛要休息一下的功能」,
  // 「眼睛休息的時間也可以家長設定」). This file only counts and decides; the screens are in app.js.
  //
  // Settings, per child, in meta (so a family's phones share them): restEvery (minutes of play, 0 = off),
  // restFor (minutes of rest), dayLimit (minutes a day, 0 = none), dayExtra ({ day, min }, what a parent
  // added today). They are written only when a parent taps one: a default saved by a phone that has just
  // got this version would be newer than the pick made on the other phone, and win.
  //
  // Today's seconds are in rewards.playTime ({ day: seconds }), which family sync adds up over the phones.
  // The state below stays on this phone (bobo.pause.v1.<child>):
  //   run    seconds played since the last rest
  //   last   when play was last counted (ms)
  //   until  a rest goes on until then (ms), len: its minutes
  //   warned the child was told this rest is near; warnedDay: the same for the day's end (dayKey)
  //   bye    the day was over for this dayKey. Another limit, more time or a new day has another key
  //   day, sec  seconds played today that are not in rewards yet
  // TY, 2026-12-26: 「玩多久休息 10 20 30 不休息」. A phone may still have, or get from another one, a pick
  // of the first day's list: it becomes the next shorter one.
  const EVERY = [10, 20, 30, 0];
  const EVERY_OLD = { 15: 10, 40: 30 };
  const REST = [5, 10, 15, 20];
  const LIMIT = [20, 30, 60, 0];
  // 衛福部: 看螢幕 30 分鐘休息 10 分鐘.
  const DEFAULTS = { every: 30, rest: 10, limit: 60 };
  const MORE = 10; // minutes a parent adds with one tap
  const SOON = 120; // seconds before the end when the pet says it is near
  const restSoon = (every) => Math.min(SOON, every * 9); // a little later when play is only 10 minutes
  const MIN = 60000;

  // All said by the friend, in the voice of the app. None asks the child to touch the phone.
  const lines = {
    soonRest: "再玩一下下，我們就要休息囉。",
    soonBye: "再玩一下下，今天就玩到這裡囉。",
    // TY, 2026-12-26: 「休息的加上一句 把手機拿給大人，免得小朋友一直看著倒數計時還是沒休息眼睛」.
    rest: "我好想睡喔，先睡一下。你把手機拿給大人，眼睛去看看遠遠的地方。",
    asleep: "我還在睡覺，把手機拿給大人，等我醒來，再一起玩。",
    wake: "我睡飽了！我們繼續玩吧。",
    bye: "今天玩好多了，明天見！",
  };

  function settings(meta) {
    const m = meta || {};
    const pick = (list, value, other) => (list.includes(value) ? value : other);
    return {
      every: pick(EVERY, EVERY_OLD[m.restEvery] || m.restEvery, DEFAULTS.every),
      rest: pick(REST, m.restFor, DEFAULTS.rest),
      limit: pick(LIMIT, m.dayLimit, DEFAULTS.limit),
    };
  }

  function extraOf(meta, day) {
    const extra = meta && meta.dayExtra;
    return extra && extra.day === day ? Math.max(0, Math.min(1440, Math.floor(Number(extra.min) || 0))) : 0;
  }

  function clean(saved) {
    const s = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    const num = (value) => Math.max(0, Number(value) || 0);
    const text = (value) => (typeof value === "string" ? value : "");
    return {
      run: num(s.run), last: num(s.last), until: num(s.until), len: num(s.len), warned: Boolean(s.warned),
      warnedDay: text(s.warnedDay), bye: text(s.bye), day: text(s.day), sec: num(s.sec),
    };
  }

  const dayKey = (set, day, extra) => `${day}|${set.limit}|${extra}`;

  // Called before anything is counted or decided. Away from play for as long as a rest is a rest, also
  // with the app closed. A clock that was set back must not make a rest longer than it is.
  function settle(state, set, nowMs) {
    if (state.until) {
      if (state.until - nowMs > state.len * MIN) state.until = nowMs + state.len * MIN;
      if (state.until <= nowMs) {
        state.last = state.until;
        state.until = 0;
      }
    }
    if (state.last > nowMs) state.last = nowMs;
    if (state.run && state.last && nowMs - state.last >= set.rest * MIN) {
      state.run = 0;
      state.warned = false;
    }
    return state;
  }

  // sec more seconds of play on day. Seconds of another day must be put away first (app.js).
  function count(state, sec, day, nowMs) {
    state.run += sec;
    state.sec = (state.day === day ? state.sec : 0) + sec;
    state.day = day;
    state.last = nowMs;
    return state;
  }

  // Seconds left until the rest and until the day's end. total: seconds played today, all phones.
  function left(state, set, total, extra) {
    return {
      rest: set.every ? set.every * 60 - state.run : Infinity,
      day: set.limit ? (set.limit + extra) * 60 - total : Infinity,
    };
  }

  // What should stop play now: "bye", "rest" or "". A rest that would end with a minute or two left
  // for the day is no use: the day ends there.
  function due(state, set, total, extra) {
    const at = left(state, set, total, extra);
    if (at.day <= 0) return "bye";
    if (at.rest <= 0) return at.day <= SOON ? "bye" : "rest";
    return "";
  }

  // What the child should be told is near, once: "bye", "rest" or "".
  function soon(state, set, total, extra, day) {
    const at = left(state, set, total, extra);
    if (at.rest > restSoon(set.every) && at.day > SOON) return "";
    if (at.day <= at.rest + SOON) return state.warnedDay === dayKey(set, day, extra) ? "" : "bye";
    return state.warned ? "" : "rest";
  }

  function told(state, kind, set, day, extra) {
    if (kind === "bye") state.warnedDay = dayKey(set, day, extra);
    else state.warned = true;
    return state;
  }

  function startRest(state, set, nowMs) {
    return Object.assign(state, { run: 0, warned: false, len: set.rest, until: nowMs + set.rest * MIN, last: nowMs });
  }

  function endRest(state, nowMs) {
    return Object.assign(state, { run: 0, warned: false, until: 0, last: nowMs });
  }

  // A parent picks another length while a rest is going on: it ends that much sooner or later.
  function relength(state, rest, nowMs) {
    if (state.until <= nowMs || state.len === rest) return state;
    return Object.assign(state, { until: Math.max(nowMs, state.until + (rest - state.len) * MIN), len: rest });
  }

  function endDay(state, set, day, extra) {
    state.bye = dayKey(set, day, extra);
    return state;
  }

  // The stop the child is in: "rest", "bye" or "".
  function stopped(state, set, day, extra, nowMs) {
    if (set.limit && state.bye === dayKey(set, day, extra)) return "bye";
    return set.every && state.until > nowMs ? "rest" : "";
  }

  // 今天再玩 10 分鐘: ten minutes from now, or on top of what is left.
  function more(set, total, extra) {
    return Math.max(set.limit + extra, Math.ceil(total / 60)) + MORE - set.limit;
  }

  // How much of a rest is left, 1 to 0, and in whole minutes.
  function restLeft(state, nowMs) {
    const ms = Math.max(0, state.until - nowMs);
    const minutes = Math.ceil(ms / MIN);
    // In whole minutes, so that the clock on the page stands still while a child looks at it.
    return { part: state.len ? Math.min(1, minutes / state.len) : 0, minutes };
  }

  // A question only a grown-up can do, in front of 家長角落.
  function gate(rng) {
    const roll = rng || Math.random;
    const one = () => 6 + Math.min(3, Math.floor(roll() * 4));
    return { a: one(), b: one(), typed: "" };
  }

  return { EVERY, REST, LIMIT, DEFAULTS, MORE, SOON, lines, settings, extraOf, clean, dayKey, settle, count, left, due, soon, told, startRest, endRest, relength, endDay, stopped, more, restLeft, gate, allLines: () => Object.values(lines) };
});
