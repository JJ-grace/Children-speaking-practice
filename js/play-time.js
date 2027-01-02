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
  // The state below is saved on this phone (bobo.pause.v1.<child>):
  //   run    seconds played since the last rest
  //   last   when play was last counted (ms)
  //   until  a rest goes on until then (ms), len: its minutes
  //   warned the child was told this rest is near; warnedDay: the same for the day's end (dayKey)
  //   bye    the day was over for this dayKey. Another limit, more time or a new day has another key
  //   day, sec  seconds played today that are not in rewards yet
  //   cut    play before then (ms) is behind a rest that began, or that a parent ended
  //   at     when a rest, its end or the day's end was last set (ms), here or on another device
  //   spans  when this device was played on lately: [[from, to], ...] in seconds
  //   far    seconds the other devices add to run (worked out again each time)
  //
  // A family's devices also share these, so that a child who changes from the phone to the iPad goes on where it
  // was (TY, 2027-01-02: 「早上玩了2次 剛剛換iPad，時間又重新算」). js/sync.js keeps them in a small document of its
  // own and hands them over as far: { dev, e, secs: { day: { device: seconds } }, known: { day: { device: seconds
  // that are in rewards.playTime } }, spans: { device: [...] }, rest: { t, v: { until, len, cut, bye } } }, or null
  // without a family code. Nothing is added twice: each device counts only its own seconds, the larger count of a
  // device holds, and a time when the child was on two devices at once counts once.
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
  const JOIN = 15; // seconds without play that are still the same span
  const SPANS = 40; // most spans kept; then the closest two become one
  const SPAN_HOURS = 26;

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
      cut: num(s.cut), at: num(s.at), spans: cleanSpans(s.spans), far: 0, e: text(s.e),
    };
  }

  function cleanSpans(list) {
    return (Array.isArray(list) ? list : []).filter((one) => Array.isArray(one) && one[0] > 0 && one[1] >= one[0]).map((one) => [Math.floor(one[0]), Math.floor(one[1])]);
  }

  // ---------- several devices ----------

  const dayStart = (day) => Date.parse(`${day}T00:00:00+08:00`) / 1000;
  const length = (list) => list.reduce((sum, one) => sum + one[1] - one[0], 0);

  // Several lists of spans as one, in order and without overlaps.
  function union(lists) {
    const out = [];
    [].concat(...lists).sort((a, b) => a[0] - b[0]).forEach((one) => {
      const last = out[out.length - 1];
      if (last && one[0] <= last[1]) last[1] = Math.max(last[1], one[1]);
      else out.push(one.slice());
    });
    return out;
  }

  const clip = (list, from, to) => list.map((one) => [Math.max(one[0], from), Math.min(one[1], to)]).filter((one) => one[1] > one[0]);

  // The play that goes on until now without a break as long as a rest, out of all devices' spans: where it began,
  // or 0. A clock that is ahead of this one cannot put play into the future.
  function chainFrom(lists, set, cut, nowMs) {
    const all = clip(union(lists), cut / 1000, nowMs / 1000);
    let from = 0;
    let edge = nowMs / 1000;
    for (let i = all.length - 1; i >= 0 && edge - all[i][1] < set.rest * 60; i -= 1) from = edge = all[i][0];
    return from;
  }

  function addSpan(state, sec, nowMs) {
    const to = Math.floor(nowMs / 1000);
    const from = Math.floor(nowMs / 1000 - sec);
    // A clock that was set back: what it said before is no use any more.
    const list = state.spans.filter((one) => one[1] <= to + JOIN && one[1] > to - SPAN_HOURS * 3600);
    const last = list[list.length - 1];
    if (last && from - last[1] <= JOIN) last[1] = Math.max(last[1], to);
    else list.push([from, to]);
    while (list.length > SPANS) {
      let at = 1;
      for (let i = 2; i < list.length; i += 1) if (list[i][0] - list[i - 1][1] < list[at][0] - list[at - 1][1]) at = i;
      list.splice(at - 1, 2, [list[at - 1][0], list[at][1]]);
    }
    state.spans = list;
  }

  const others = (far) => (far ? Object.keys(far.spans || {}).filter((dev) => dev !== far.dev).map((dev) => far.spans[dev]) : []);

  // What was last set about a rest or the day's end holds on all devices: one that a parent ended here does
  // not come back from there.
  function adopt(state, far, nowMs) {
    if (!far) return state;
    // The child's record was cleared, here or on another device: nothing of before counts.
    if (state.e && far.e && state.e !== far.e) Object.assign(state, clean(null));
    state.e = far.e || state.e;
    const set = far.rest;
    if (!set || !(set.t > state.at)) return state;
    const v = set.v || {};
    const cut = Math.min(nowMs, Math.max(0, Number(v.cut) || 0));
    if (cut > state.cut) {
      state.run = Math.min(state.run, length(clip(state.spans, cut / 1000, Infinity)));
      state.cut = cut;
      state.warned = false;
    }
    return Object.assign(state, { at: set.t, until: Math.max(0, Number(v.until) || 0), len: Math.max(0, Number(v.len) || 0), bye: typeof v.bye === "string" ? v.bye : "" });
  }

  // What this device tells the others.
  function share(state, far, day, plain) {
    return { day, sec: Math.floor(ownSec(state, far, day, plain)), spans: state.spans, at: state.at, rest: { until: state.until, len: state.len, cut: state.cut, bye: state.bye } };
  }

  // Seconds this device itself played that day. plain: what rewards.playTime has for the day, all devices.
  function ownSec(state, far, day, plain) {
    const known = (far && far.known && far.known[day]) || {};
    const shared = Object.keys(known).reduce((sum, dev) => sum + (dev === (far && far.dev) ? 0 : known[dev]), 0);
    return Math.max(0, plain - shared) + (state.day === day ? state.sec : 0);
  }

  // Seconds played that day on all devices.
  function totalOf(state, far, day, plain) {
    const mine = state.day === day ? state.sec : 0;
    if (!far) return plain + mine;
    const known = (far.known && far.known[day]) || {};
    const secs = (far.secs && far.secs[day]) || {};
    const late = Object.keys(secs).reduce((sum, dev) => sum + Math.max(0, secs[dev] - (dev === far.dev ? ownSec(state, far, day, plain) : known[dev] || 0)), 0);
    const from = dayStart(day);
    const lists = [state.spans].concat(others(far)).map((list) => clip(list, from, from + 86400));
    const twice = lists.reduce((sum, list) => sum + length(list), 0) - length(union(lists));
    return Math.max(0, plain + mine + late - twice);
  }

  const dayKey = (set, day, extra) => `${day}|${set.limit}|${extra}`;

  // Called before anything is counted or decided. Away from play for as long as a rest is a rest, also
  // with the app closed. A clock that was set back must not make a rest longer than it is. Away from this device
  // and on another one is not a rest.
  function settle(state, set, nowMs, far) {
    if (state.until) {
      if (state.until - nowMs > state.len * MIN) state.until = nowMs + state.len * MIN;
      if (state.until <= nowMs) {
        state.last = state.until;
        state.until = 0;
      }
    }
    if (state.last > nowMs) state.last = nowMs;
    const theirs = others(far);
    const lists = [state.spans].concat(theirs);
    const from = theirs.length ? chainFrom(lists, set, state.cut, nowMs) : 0;
    if (state.run && state.last && nowMs - state.last >= set.rest * MIN && !(from && from * 1000 < state.last)) {
      state.run = 0;
      state.warned = false;
    }
    state.far = from ? Math.max(0, length(clip(union(lists), from, nowMs / 1000)) - length(clip(state.spans, from, nowMs / 1000))) : 0;
    return state;
  }

  // sec more seconds of play on day. Seconds of another day must be put away first (app.js).
  function count(state, sec, day, nowMs) {
    state.run += sec;
    state.sec = (state.day === day ? state.sec : 0) + sec;
    state.day = day;
    state.last = nowMs;
    addSpan(state, sec, nowMs);
    return state;
  }

  // Seconds left until the rest and until the day's end. total: seconds played today, all phones.
  function left(state, set, total, extra) {
    return {
      rest: set.every ? set.every * 60 - state.run - (state.far || 0) : Infinity,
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

  // Always later than what was set before, also when that came from a device with a faster clock.
  const stamp = (state, nowMs) => Math.max(nowMs, (state.at || 0) + 1);

  function startRest(state, set, nowMs) {
    return Object.assign(state, { run: 0, far: 0, warned: false, len: set.rest, until: nowMs + set.rest * MIN, last: nowMs, cut: nowMs, at: stamp(state, nowMs) });
  }

  function endRest(state, nowMs) {
    return Object.assign(state, { run: 0, far: 0, warned: false, until: 0, last: nowMs, cut: nowMs, at: stamp(state, nowMs) });
  }

  // A parent picks another length while a rest is going on: it ends that much sooner or later.
  function relength(state, rest, nowMs) {
    if (state.until <= nowMs || state.len === rest) return state;
    return Object.assign(state, { until: Math.max(nowMs, state.until + (rest - state.len) * MIN), len: rest, at: stamp(state, nowMs) });
  }

  function endDay(state, set, day, extra, nowMs) {
    state.bye = dayKey(set, day, extra);
    state.at = stamp(state, nowMs || 0);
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

  return { EVERY, REST, LIMIT, DEFAULTS, MORE, SOON, lines, settings, extraOf, clean, dayKey, adopt, share, totalOf, settle, count, left, due, soon, told, startRest, endRest, relength, endDay, stopped, more, restLeft, gate, allLines: () => Object.values(lines) };
});
