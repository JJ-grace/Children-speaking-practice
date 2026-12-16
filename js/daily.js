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
    const focus = options && Array.isArray(options.focus) ? options.focus.filter(Boolean) : [];
    const seed = focus.length
      ? `${weekKey(dateStr)}:bobo-v2:${focus.slice().sort().join(",")}`
      : `${weekKey(dateStr)}:bobo-v1`;
    const rng = mulberry32(hashString(seed));
    let featured = data.words.filter((word) => word.taiwan);
    let pool = data.words.filter((word) => !word.taiwan);
    if (focus.length) {
      const chosen = data.words.filter((word) => focus.includes(word.focus));
      if (chosen.length >= 4) {
        featured = chosen.filter((word) => word.taiwan);
        pool = chosen.filter((word) => !word.taiwan);
        if (!pool.length) pool = chosen.slice();
      }
    }
    const feature = featured.length ? featured[Math.floor(rng() * featured.length)] : null;
    const rest = pool.filter((word) => !feature || word.id !== feature.id);
    const art = pickSpread(rest, feature ? 3 : 4, rng);
    if (feature) art.unshift(feature);
    if (art.length < 4) {
      const used = new Set(art.map((word) => word.id));
      data.words.forEach((word) => {
        if (art.length < 4 && !used.has(word.id)) {
          art.push(word);
          used.add(word.id);
        }
      });
    }
    art.splice(4);
    const comp = shuffle(data.comprehension, rng).slice(0, 2);
    const expr = shuffle(data.expression, rng).slice(0, 2);
    return {
      date: dateStr,
      celebrated: false,
      focus: focus.slice(),
      focusKey: focusKey(options),
      tasks: [
        {
          id: "say1",
          kind: "articulation",
          title: "跟波波說",
          speak: "第一個小任務。跟波波說兩個詞。",
          icon: "👄",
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
          speak: "最後一個小任務。再跟波波說兩個詞。",
          icon: "✨",
          itemIds: art.slice(2, 4).map((item) => item.id),
          done: false,
          cursor: 0,
        },
      ],
    };
  }

  function loadToday(data, store, now, options) {
    const date = taipeiToday(now);
    const saved = store.loadDaily();
    const started = saved && Array.isArray(saved.tasks) && saved.tasks.some((task) => task.done || task.cursor);
    const key = focusKey(options);
    if (
      saved && saved.date === date && Array.isArray(saved.tasks) && saved.tasks.length === 4
      && (started || (saved.focusKey || "") === key)
    ) return saved;
    const plan = makePractice(date, data, options);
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
  };
});
