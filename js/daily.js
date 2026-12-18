(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.daily = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // A day is 4 short tasks, 8 items in all.
  // At a 4–6 year old pace that is about 5–10 minutes:
  // two words, two picture choices, two speaking prompts, two more words.
  // The same set repeats for an ISO week so the sounds stay familiar, then changes.
  // Completion still resets every calendar day in Asia/Taipei.

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function rng() {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(list, rng) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function pickSpread(words, count, rng) {
    const buckets = new Map();
    words.forEach((word) => {
      if (!buckets.has(word.group)) buckets.set(word.group, []);
      buckets.get(word.group).push(word);
    });
    buckets.forEach((list, key) => {
      buckets.set(key, shuffle(list, rng));
    });
    const keys = shuffle(Array.from(buckets.keys()), rng);
    const picked = [];
    let guard = 0;
    while (picked.length < count && guard < 80) {
      const bucket = buckets.get(keys[guard % keys.length]);
      if (bucket && bucket.length) picked.push(bucket.pop());
      guard += 1;
    }
    return picked;
  }

  function formatTaipei(date) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const get = (type) => parts.find((part) => part.type === type).value;
    return `${get("year")}-${get("month")}-${get("day")}`;
  }

  function taipeiToday(now) {
    return formatTaipei(now || new Date());
  }

  function weekKey(dateStr) {
    const bits = dateStr.split("-").map(Number);
    const dt = new Date(Date.UTC(bits[0], bits[1] - 1, bits[2]));
    const day = dt.getUTCDay() || 7;
    dt.setUTCDate(dt.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
    const week = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
    return `${dt.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
  }

  function focusKey(options) {
    const focus = options && Array.isArray(options.focus) ? options.focus.filter(Boolean) : [];
    return focus.slice().sort().join(",");
  }

  function itemDifficulty(data, row) {
    if (!row) return 1;
    if (row.difficulty) return Number(row.difficulty) || 1;
    const id = row.itemId;
    const item = data && (data.wordsById[id] || data.comprehensionById[id] || data.expressionById[id]);
    return item && item.difficulty ? Number(item.difficulty) || 1 : 1;
  }

  // Raise the ceiling only after several recent successes at the current level.
  function practiceLevel(history, data) {
    let ceiling = 1;
    [1, 2].forEach((level) => {
      const sample = [];
      (history || []).forEach((row) => {
        if (sample.length >= 8) return;
        if (!row || row.skipped) return;
        if (row.level !== "got-it" && row.level !== "close" && row.level !== "try") return;
        if (itemDifficulty(data, row) !== level) return;
        sample.push(row);
      });
      if (sample.length < 6) return;
      const got = sample.filter((row) => row.level === "got-it").length;
      if (got / sample.length >= 0.75) ceiling = level + 1;
    });
    return ceiling;
  }

  function asSet(list) {
    return new Set((list || []).filter(Boolean));
  }

  function narrowPool(list, count, level, recent, avoid) {
    let pool = list.slice();
    const leveled = pool.filter((item) => (item.difficulty || 1) <= level);
    if (leveled.length >= count) pool = leveled;
    const fresh = pool.filter((item) => !avoid.has(item.id) && !recent.has(item.id));
    if (fresh.length >= count) return fresh;
    const notToday = pool.filter((item) => !avoid.has(item.id));
    if (notToday.length >= count) return notToday;
    return pool;
  }

  // A parent-picked level: take items at exactly that level first,
  // then the level below, then anything easier, so the day still fills.
  function exactPool(list, count, level, recent, avoid) {
    const tiers = [
      list.filter((item) => (item.difficulty || 1) === level),
      list.filter((item) => (item.difficulty || 1) === level - 1),
      list.filter((item) => (item.difficulty || 1) < level - 1),
    ];
    let pool = [];
    for (let i = 0; i < tiers.length; i += 1) {
      pool = pool.concat(tiers[i]);
      const fresh = pool.filter((item) => !avoid.has(item.id) && !recent.has(item.id));
      if (fresh.length >= count) return fresh;
      const notToday = pool.filter((item) => !avoid.has(item.id));
      if (notToday.length >= count) return notToday;
    }
    return pool.length >= count ? pool : list.slice();
  }

  // Parent settings: 0 means "auto" (follow the child), otherwise a fixed level.
  // Listening (picture choices) goes up to 4, the challenge level; speaking up to 3.
  const MAX_LISTEN = 4;
  const MAX_SPEAK = 3;

  function pickedLevel(value, max) {
    const n = Number(value) || 0;
    if (n < 1) return 0;
    return Math.min(max, Math.round(n));
  }

  function levelKey(options) {
    const opts = options || {};
    return `L${pickedLevel(opts.listenLevel, MAX_LISTEN)}S${pickedLevel(opts.speakLevel, MAX_SPEAK)}`;
  }

  // Stable picture order for one question, so the right answer is not always first.
  function choiceOrder(item, seed) {
    const choices = item && Array.isArray(item.choices) ? item.choices : [];
    const rng = mulberry32(hashString(`${seed || ""}|${item ? item.id : ""}|choices`));
    return shuffle(choices, rng);
  }

  function focusFromHistory(history, data) {
    const counts = {};
    (history || []).forEach((row) => {
      if (!row || row.area !== "articulation") return;
      if (row.level !== "try" && row.level !== "close") return;
      const word = data.wordsById[row.itemId];
      if (!word || !word.focus) return;
      counts[word.focus] = (counts[word.focus] || 0) + 1;
    });
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 3);
  }

  function makePractice(dateStr, data, options) {
    const opts = options || {};
    const focus = Array.isArray(opts.focus) ? opts.focus.filter(Boolean) : [];
    const round = Math.max(0, Number(opts.round) || 0);
    const level = Math.max(1, Math.min(3, Number(opts.level) || 1));
    const listenPick = pickedLevel(opts.listenLevel, MAX_LISTEN);
    const speakPick = pickedLevel(opts.speakLevel, MAX_SPEAK);
    const sayLevel = speakPick || level;
    const findLevel = listenPick || level;
    const profileId = opts.profileId || "";
    const recent = asSet(opts.recentIds);
    const avoid = asSet(opts.avoidIds);
    const lvKey = levelKey(opts);
    const seed = `${profileId}|${dateStr}|r${round}|lv${level}|${lvKey === "L0S0" ? "" : lvKey}|${focus.slice().sort().join(",")}|bobo-daily-v3`;
    const rng = mulberry32(hashString(seed));
    let words = data.words.slice();
    if (focus.length) {
      const chosen = words.filter((word) => focus.includes(word.focus));
      if (chosen.length >= 4) words = chosen;
    }
    const pool = speakPick ? exactPool(words, 4, speakPick, recent, avoid) : narrowPool(words, 4, level, recent, avoid);
    const featured = pool.filter((word) => word.taiwan);
    const feature = featured.length ? featured[Math.floor(rng() * featured.length)] : null;
    let rest = pool.filter((word) => !word.taiwan && (!feature || word.id !== feature.id));
    if (rest.length < 3) rest = pool.filter((word) => !feature || word.id !== feature.id);
    const art = [];
    if (feature) art.push(feature);
    if (!speakPick && level >= 2) {
      const hard = rest.filter((word) => (word.difficulty || 1) >= 2);
      const want = Math.min(level >= 3 ? 2 : 1, 4 - art.length, hard.length);
      pickSpread(hard, want, rng).forEach((word) => {
        art.push(word);
        rest = rest.filter((item) => item.id !== word.id);
      });
    }
    pickSpread(rest, 4 - art.length, rng).forEach((word) => art.push(word));
    if (art.length < 4) {
      const used = new Set(art.map((word) => word.id));
      pool.concat(words).forEach((word) => {
        if (art.length < 4 && !used.has(word.id)) {
          art.push(word);
          used.add(word.id);
        }
      });
    }
    art.splice(4);
    const comp = pickKind(data.comprehension, 2, rng, findLevel, recent, avoid, Boolean(listenPick));
    const expr = pickKind(data.expression, 2, rng, sayLevel, recent, avoid, Boolean(speakPick));
    const hardArt = art.some((word) => (word.difficulty || 1) >= 3);
    return {
      date: dateStr,
      celebrated: false,
      focus: focus.slice(),
      focusKey: focusKey(opts),
      profileId,
      round,
      level,
      listenLevel: listenPick,
      speakLevel: speakPick,
      levelKey: lvKey,
      extra: round > 0,
      tasks: [
        {
          id: "say1",
          kind: "articulation",
          title: "跟波波說",
          speak: hardArt ? "第一個小任務。跟波波說兩句。" : "第一個小任務。跟波波說兩個詞。",
          icon: "🗣️",
          itemIds: art.slice(0, 2).map((item) => item.id),
          done: false,
          cursor: 0,
        },
        {
          id: "find",
          kind: "comprehension",
          title: "找出來",
          speak: "第二個小任務。聽一聽，找出圖片。",
          icon: "👀",
          itemIds: comp.map((item) => item.id),
          done: false,
          cursor: 0,
        },
        {
          id: "tell",
          kind: "expression",
          title: "說一說",
          speak: "第三個小任務。看圖片，說給波波聽。",
          icon: "💬",
          itemIds: expr.map((item) => item.id),
          done: false,
          cursor: 0,
        },
        {
          id: "say2",
          kind: "articulation",
          title: "再玩兩個音",
          speak: hardArt ? "最後一個小任務。再跟波波說兩句。" : "最後一個小任務。再跟波波說兩個詞。",
          icon: "✨",
          itemIds: art.slice(2, 4).map((item) => item.id),
          done: false,
          cursor: 0,
        },
      ],
    };
  }

  function pickKind(list, count, rng, level, recent, avoid, exact) {
    if (exact) {
      const pool = exactPool(list, count, level, recent, avoid);
      const atLevel = shuffle(pool.filter((item) => (item.difficulty || 1) === level), rng);
      const rest = shuffle(pool.filter((item) => (item.difficulty || 1) !== level), rng)
        .sort((a, b) => (b.difficulty || 1) - (a.difficulty || 1));
      return atLevel.concat(rest).slice(0, count);
    }
    const pool = narrowPool(list, count, level, recent, avoid);
    const picked = [];
    const seen = new Set();
    const push = (item) => {
      if (!item || seen.has(item.id) || picked.length >= count) return;
      seen.add(item.id);
      picked.push(item);
    };
    if (level > 1) {
      const hard = shuffle(pool.filter((item) => (item.difficulty || 1) >= 2), rng);
      if (hard.length) push(hard[0]);
    }
    shuffle(pool, rng).forEach(push);
    if (picked.length < count) shuffle(list, rng).forEach(push);
    return picked;
  }

  function recentIds(history, limit) {
    const ids = [];
    (history || []).forEach((row) => {
      if (!row || !row.itemId || row.skipped) return;
      if (!ids.includes(row.itemId)) ids.push(row.itemId);
    });
    return ids.slice(0, limit || 48);
  }

  function nextRound(plan, data, options) {
    const opts = options || {};
    const used = [];
    (plan.usedIds || []).concat(plan.tasks.flatMap((task) => task.itemIds || [])).forEach((id) => {
      if (id && !used.includes(id)) used.push(id);
    });
    const next = makePractice(plan.date, data, {
      focus: opts.focus || plan.focus || [],
      profileId: opts.profileId || plan.profileId || "",
      level: opts.level || plan.level || 1,
      listenLevel: opts.listenLevel !== undefined ? opts.listenLevel : plan.listenLevel,
      speakLevel: opts.speakLevel !== undefined ? opts.speakLevel : plan.speakLevel,
      recentIds: opts.recentIds || [],
      avoidIds: used,
      round: (Number(plan.round) || 0) + 1,
    });
    next.usedIds = used.concat(next.tasks.flatMap((task) => task.itemIds));
    next.celebrated = true;
    next.extra = true;
    return next;
  }

  function loadToday(data, store, now, options) {
    const date = taipeiToday(now);
    const opts = Object.assign({}, options || {});
    if (!opts.profileId && store.activeProfile) {
      const profile = store.activeProfile();
      if (profile) opts.profileId = profile.id;
    }
    const history = store.loadHistory ? store.loadHistory() : [];
    if (!opts.recentIds) opts.recentIds = recentIds(history);
    if (!opts.level) opts.level = practiceLevel(history, data);
    const saved = store.loadDaily();
    const started = saved && Array.isArray(saved.tasks) && saved.tasks.some((task) => task.done || task.cursor);
    const key = focusKey(opts);
    if (
      saved && saved.date === date && Array.isArray(saved.tasks) && saved.tasks.length === 4
      && (started || (saved.round || 0) > 0 || ((saved.focusKey || "") === key && (saved.levelKey || "L0S0") === levelKey(opts)))
    ) return saved;
    const plan = makePractice(date, data, opts);
    plan.usedIds = plan.tasks.flatMap((task) => task.itemIds);
    store.saveDaily(plan);
    return plan;
  }

  return {
    formatTaipei,
    taipeiToday,
    weekKey,
    makePractice,
    loadToday,
    focusFromHistory,
    focusKey,
    practiceLevel,
    levelKey,
    choiceOrder,
    MAX_LISTEN,
    MAX_SPEAK,
    recentIds,
    nextRound,
  };
});
