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
    // A small level (17 picture questions at level 1) runs out of items not asked lately in a
    // few days; then the next level up has new ones before an item from last week comes back.
    const up = list.filter((item) => (item.difficulty || 1) <= level + 1 && !avoid.has(item.id) && !recent.has(item.id));
    if (up.length >= count) return up;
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
  // Both have the same three as every other unit (TY, 2026-12-26: 「聽懂題難度選項和其他依樣」): the
  // former 挑戰 (4) questions with four pictures are part of 困難 now.
  // say1, find, tell, story, say2, and one 小遊戲 somewhere between say1 and say2.
  const TASK_COUNT = 6;
  const MAX_LISTEN = 3;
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

  // 看圖說故事 and 聽故事再說: one story a round, after 說一說. Every story has a difficulty
  // (1 簡單, 2 中等, 3 困難) and the stories at the speaking level are used: 11 or 12 picture
  // stories and 10 to 13 listen stories each, taking turns. They are taken one each day
  // (STORY_STEP apart, so a further round the same day gets the next one), so a child sees
  // every story of the level before any comes back: with 21 to 25 stories and
  // three rounds a day the first repeat comes on day 6 to 9. The turn starts at a place set by the profile.
  function storyLevel(story) {
    return Number(story.difficulty || story.level) || 1;
  }

  function storyPool(data, level) {
    const byLevel = (list) => {
      const exact = list.filter((story) => storyLevel(story) === level);
      return (exact.length ? exact : list.filter((story) => storyLevel(story) <= level))
        .slice().sort((x, y) => (x.id < y.id ? -1 : 1));
    };
    const picture = byLevel(data.pictureStories || []);
    const heard = byLevel(data.listenStories || []);
    const out = [];
    for (let i = 0; i < Math.max(picture.length, heard.length); i += 1) {
      if (picture[i]) out.push(picture[i]);
      if (heard[i]) out.push(heard[i]);
    }
    return out;
  }

  function gcd(a, b) {
    return b ? gcd(b, a % b) : a;
  }

  function dayNumber(dateStr) {
    const bits = String(dateStr || "").split("-").map(Number);
    if (bits.length !== 3 || bits.some((n) => !Number.isFinite(n))) return 0;
    return Math.floor(Date.UTC(bits[0], bits[1] - 1, bits[2]) / 86400000);
  }

  function pickStory(data, dateStr, level, round, profileId, avoid) {
    const pool = storyPool(data, level);
    if (!pool.length) return null;
    const step = [3, 4, 5, 7, 2, 1].find((n) => gcd(n, pool.length) === 1) || 1;
    const start = hashString(`${profileId || ""}|story`) % pool.length;
    const at = start + dayNumber(dateStr) * step + (Number(round) || 0);
    for (let k = 0; k < pool.length; k += 1) {
      const story = pool[(at + k) % pool.length];
      if (!avoid || !avoid.has(story.id)) return story;
    }
    return pool[at % pool.length];
  }

  // TY (2026-12-21): 「小遊戲也隨機放到練習說話中 拿掉遊戲鈕」. One of the three small games
  // is a small task of its own in every round, at a place between the first and the last
  // task, so it comes as a break in the talking. Which game and where are fixed for the round
  // (the same seed as the rest), and differ from day to day and child to child.
  const GAMES = [
    { id: "listen", name: "聽聽看找圖" },
    { id: "jump", name: "說對就跳" },
    { id: "match", name: "翻牌配對" },
    // TY (2026-12-23): 想要有點時間壓力的遊戲, answered by tapping (see moles.js).
    { id: "mole", name: "打地鼠" },
    { id: "silly", name: "胡說機" },
  ];
  // 胡說機 (js/silly.js) is the one of them where the child talks the most, so it comes more often than the others: in
  // about every third round, and in the next new round of a child who has not seen it yet (sillyNew). It only takes the
  // place of another small game, never of a speaking task.
  const SILLY = 1 / 3;

  function placeGame(tasks, seed, sillyNew) {
    if (tasks.length < 2) return tasks;
    const rng = mulberry32(hashString(`${seed}|game`));
    const silly = sillyNew || mulberry32(hashString(`${seed}|silly`))() < SILLY;
    const others = GAMES.filter((item) => item.id !== "silly");
    const other = others[Math.floor(rng() * others.length)];
    const game = silly ? GAMES.find((item) => item.id === "silly") : other;
    const at = 1 + Math.floor(rng() * (tasks.length - 1));
    const out = tasks.slice();
    out.splice(at, 0, {
      id: "game",
      kind: "game",
      title: "小遊戲",
      icon: "🎲",
      itemIds: [game.id],
      done: false,
      cursor: 0,
    });
    return out;
  }

  function gameName(id) {
    const game = GAMES.find((item) => item.id === id);
    return game ? game.name : "";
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
    // A missed item may come back even if it was asked lately.
    (opts.missedIds || []).forEach((id) => recent.delete(id));
    const avoid = asSet(opts.avoidIds);
    const lvKey = levelKey(opts);
    const seed = `${profileId}|${dateStr}|r${round}|lv${level}|${lvKey === "L0S0" ? "" : lvKey}|${focus.slice().sort().join(",")}|bobo-daily-v3`;
    const rng = mulberry32(hashString(seed));
    const keyOf = (item) => answerKey(data, item);
    const pickOpts = Object.assign({}, opts, {
      keyOf,
      staleKeyOf: (item) => staleKey(data, item),
      keyRank: opts.seenRank ? keyRanks(data, opts.seenRank) : null,
    });
    // Answers already met today (earlier rounds) and in this round so far stay out while
    // enough other items are left.
    const usedKeys = new Set();
    // 「冰淇淋為什麼要放在冰箱裡？」 (its answer: 融化) shows and names 冰淇淋: `about`. Then 冰淇淋 is
    // used up too, and it is not asked itself on a day 冰淇淋 already came up. The same for the 跟波波說
    // sentences with a drawn picture (「老虎來了，我們快躲起來。」: 老虎).
    const useUp = (item) => {
      usedKeys.add(keyOf(item));
      if (item.about) usedKeys.add(item.about);
    };
    avoid.forEach((id) => {
      const item = data.wordsById[id] || data.comprehensionById[id] || data.expressionById[id];
      if (item) useUp(item);
    });
    const freshKeys = (list, count) => {
      const kept = list.filter((item) => !usedKeys.has(keyOf(item)) && !usedKeys.has(item.about));
      return kept.length >= count * 2 ? kept : list;
    };
    // The 認識注音 picture words (picture: true) are picked on their own below, so the hand-made
    // sound bank keeps two of the four words and one of the two 說一說 items every round.
    const bankWords = data.words.filter((word) => !word.picture);
    let words = freshKeys(bankWords, 4);
    let focusFresh = [];
    if (focus.length) {
      const chosen = words.filter((word) => focus.includes(word.focus));
      const atLevel = (word) => (speakPick ? (word.difficulty || 1) === speakPick : (word.difficulty || 1) <= level);
      const fresh = chosen.filter((word) => atLevel(word) && !recent.has(word.id) && !avoid.has(word.id));
      if (fresh.length >= 4) words = chosen;
      // The chosen sounds have fewer than four items at this level that were not asked lately
      // (one sound has only about six whole sentences): those come first, and words with other
      // sounds fill the round, so the same few do not come back every day.
      else if (chosen.length >= 4) focusFresh = stalePool(fresh, 4, rng, pickOpts);
    }
    const wide = speakPick ? exactPool(words, 4, speakPick, recent, avoid) : narrowPool(words, 4, level, recent, avoid);
    const pool = stalePool(wide, 4, rng, pickOpts);
    const missedWord = opts.seenRank ? pool.find((word) => (opts.missedIds || []).includes(word.id)) : null;
    const featured = pool.filter((word) => word.taiwan);
    const feature = featured.length ? featured[Math.floor(rng() * featured.length)] : null;
    let rest = pool.filter((word) => !word.taiwan && (!feature || word.id !== feature.id));
    if (rest.length < 3) rest = pool.filter((word) => !feature || word.id !== feature.id);
    const art = [];
    if (feature) art.push(feature);
    if (missedWord && missedWord !== feature) {
      art.push(missedWord);
      rest = rest.filter((item) => item.id !== missedWord.id);
    }
    focusFresh.forEach((word) => {
      if (art.length >= 4 || art.includes(word)) return;
      art.push(word);
      rest = rest.filter((item) => item.id !== word.id);
    });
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
    art.forEach(useUp);
    // TY (2026-12-22): 「說話練習也可以用注音的圖片 增加說話練習的詞彙」. One picture word in each
    // 跟波波說 task, after the bank word: the bank's first two (the featured and the missed ones)
    // stay. Not at the parent-picked hard level, which is whole sentences.
    const withPictures = speakPick !== MAX_SPEAK;
    const picLevel = Math.min(2, speakPick || level);
    if (withPictures) {
      const pics = pickPictures(data.words.filter((word) => word.picture), 2, picLevel, focus, rng, recent, avoid, usedKeys, pickOpts, Boolean(speakPick));
      if (pics.length) {
        const kept = art.slice(0, 4 - pics.length);
        pics.forEach((item) => usedKeys.add(keyOf(item)));
        const mixed = pics.length === 2 ? [kept[0], pics[0], kept[1], pics[1]] : kept.slice(0, 1).concat(pics, kept.slice(1));
        art.splice(0, art.length, ...mixed);
      }
    }
    // One missed item a round at most, so a hard one comes back without the round feeling
    // like a replay.
    const brought = () => [art, comp0].flat().some((item) => item && (opts.missedIds || []).includes(item.id));
    let comp0 = [];
    if (missedWord) pickOpts.missedIds = [];
    const comp = pickKind(freshKeys(data.comprehension, 2), 2, rng, findLevel, recent, avoid, Boolean(listenPick), pickOpts);
    comp.forEach((item) => usedKeys.add(keyOf(item)));
    comp0 = comp;
    if (brought()) pickOpts.missedIds = [];
    let expr = pickKind(freshKeys(data.expression.filter((item) => !item.picture), 2), 2, rng, sayLevel, recent, avoid, Boolean(speakPick), pickOpts);
    // One 「這是什麼？」 picture to name in 說一說, after the bank's question.
    if (withPictures) {
      expr.forEach(useUp);
      const named = pickPictures(data.expression.filter((item) => item.picture), 1, picLevel, focus, rng, recent, avoid, usedKeys, pickOpts, Boolean(speakPick));
      if (named.length) expr = [expr[0], named[0]].filter(Boolean);
    }
    const story = pickStory(data, dateStr, Math.min(3, sayLevel), round, profileId, avoid);
    return {
      date: dateStr,
      celebrated: false, // only for a phone of the family with an older version
      focus: focus.slice(),
      focusKey: focusKey(opts),
      profileId,
      round,
      level,
      listenLevel: listenPick,
      speakLevel: speakPick,
      levelKey: lvKey,
      extra: round > 0,
      tasks: placeGame([
        {
          id: "say1",
          kind: "articulation",
          title: "跟波波說",
          icon: "🗣️",
          itemIds: art.slice(0, 2).map((item) => item.id),
          done: false,
          cursor: 0,
        },
        {
          id: "find",
          kind: "comprehension",
          title: "找出來",
          icon: "👀",
          itemIds: comp.map((item) => item.id),
          done: false,
          cursor: 0,
        },
        {
          id: "tell",
          kind: "expression",
          title: "說一說",
          icon: "💬",
          itemIds: expr.map((item) => item.id),
          done: false,
          cursor: 0,
        },
        story ? {
          id: "story",
          kind: "story",
          title: story.kind === "listen" ? "聽故事再說" : "看圖說故事",
          icon: "📖",
          itemIds: [story.id],
          done: false,
          cursor: 0,
        } : null,
        {
          id: "say2",
          kind: "articulation",
          title: "再玩兩個音",
          icon: "✨",
          itemIds: art.slice(2, 4).map((item) => item.id),
          done: false,
          cursor: 0,
        },
      ].filter(Boolean), seed, opts.sillyNew),
    };
  }

  // Picture words (跟波波說) or pictures to name (說一說) for one round: never asked or asked
  // longest ago first (a missed one comes back), at or below the level (at it, when a parent
  // picked the level), with the parent's focus
  // sounds when there are enough of them, from different sound groups, and none whose word was
  // already met today.
  function pickPictures(list, count, level, focus, rng, recent, avoid, usedKeys, opts, exact) {
    if (!list.length) return [];
    const keyOf = opts && opts.keyOf;
    const fresh = (pool) => pool.filter((item) => !keyOf || !usedKeys.has(keyOf(item)));
    let base = fresh(list);
    if (focus && focus.length) {
      const chosen = base.filter((item) => focus.includes(item.focus));
      if (chosen.filter((item) => !recent.has(item.id) && !avoid.has(item.id)).length >= count) base = chosen;
    }
    const wide = exact ? exactPool(base, count, level, recent, avoid) : narrowPool(base, count, level, recent, avoid);
    const pool = stalePool(wide, count, rng, opts);
    const picked = [];
    const groups = new Set();
    const keys = new Set();
    const take = (item, anyGroup) => {
      if (picked.length >= count || picked.includes(item)) return;
      const key = keyOf ? keyOf(item) : item.id;
      if (keys.has(key) || (!anyGroup && groups.has(item.group))) return;
      picked.push(item);
      keys.add(key);
      groups.add(item.group);
    };
    const missed = opts && opts.seenRank ? pool.find((item) => (opts.missedIds || []).includes(item.id)) : null;
    if (missed) take(missed);
    shuffle(pool, rng).forEach((item) => take(item));
    shuffle(pool, rng).forEach((item) => take(item, true));
    return picked;
  }

  function pickKind(list, count, rng, level, recent, avoid, exact, opts) {
    if (exact) {
      const pool = stalePool(exactPool(list, count, level, recent, avoid), count, rng, opts);
      const atLevel = shuffle(pool.filter((item) => (item.difficulty || 1) === level), rng);
      const rest = shuffle(pool.filter((item) => (item.difficulty || 1) !== level), rng)
        .sort((a, b) => (b.difficulty || 1) - (a.difficulty || 1));
      const keyOf = opts && opts.keyOf;
      const keys = new Set();
      const ordered = atLevel.concat(rest);
      const distinct = keyOf ? ordered.filter((item) => {
        const key = keyOf(item);
        if (keys.has(key)) return false;
        keys.add(key);
        return true;
      }) : ordered;
      return (distinct.length >= count ? distinct : ordered).slice(0, count);
    }
    const pool = stalePool(narrowPool(list, count, level, recent, avoid), count, rng, opts);
    const picked = [];
    const seen = new Set();
    const keyOf = opts && opts.keyOf;
    const keys = new Set();
    const push = (item, anyKey) => {
      if (!item || seen.has(item.id) || picked.length >= count) return;
      if (keyOf && !anyKey && keys.has(keyOf(item))) return;
      seen.add(item.id);
      if (keyOf) keys.add(keyOf(item));
      picked.push(item);
    };
    if (opts && opts.seenRank) {
      const missed = pool.find((item) => (opts.missedIds || []).includes(item.id));
      if (missed) push(missed);
    }
    if (level > 1) {
      const hard = shuffle(pool.filter((item) => (item.difficulty || 1) >= 2), rng);
      if (hard.length) push(hard[0]);
    }
    shuffle(pool, rng).forEach((item) => push(item));
    if (picked.length < count) shuffle(list, rng).forEach((item) => push(item));
    if (picked.length < count) shuffle(list, rng).forEach((item) => push(item, true));
    return picked;
  }

  // TY (2026-12-20): 「題目會一直重複」. Within a day the rounds never repeat (usedIds), but
  // across days an item came back as soon as it left the last 48 answers, at random, even
  // when others had not been asked for weeks. Now every pick looks at the whole history:
  // items never asked come first, then the ones asked longest ago, and one item per kind that
  // the child did not get right last time comes back (沒練過或沒答好的先出).
  function historyInfo(history) {
    const rank = {};
    const missed = [];
    (history || []).forEach((row, index) => {
      if (!row || !row.itemId) return;
      if (rank[row.itemId] === undefined) {
        rank[row.itemId] = index;
        if (!row.skipped && (row.level === "try" || row.level === "close")) missed.push(row.itemId);
      }
    });
    return { seenRank: rank, missedIds: missed };
  }

  // The record keeps about a week (history.js), so a 說一說 question or a 跟波波說 sentence asked before
  // that looked as if it had never been asked, and came back while others still waited. times: { id: seconds }, when each
  // was last asked (js/played.js); those rank after everything in the record, the longest ago last.
  function withOlder(info, times) {
    const rank = Object.assign({}, info.seenRank);
    const from = Object.keys(rank).reduce((most, id) => Math.max(most, rank[id] + 1), 0);
    Object.keys(times || {}).filter((id) => rank[id] === undefined)
      .sort((a, b) => times[b] - times[a])
      .forEach((id, index) => { rank[id] = from + index; });
    return Object.assign({}, info, { seenRank: rank });
  }

  // What an item is about: a word's text, a picture question's right answer, a speaking
  // prompt's keyword. find-red, find-eat and say-apple are three items but all 「蘋果」, and a
  // child who meets 蘋果 three times in a day hears the same question (TY: 題目會一直重複).
  function answerKey(data, item) {
    if (!item) return "";
    if (data.wordsById && data.wordsById[item.id]) return item.text || item.id;
    if (data.comprehensionById && data.comprehensionById[item.id]) {
      const right = (item.choices || []).find((choice) => choice.ok);
      return right ? right.name : item.id;
    }
    return item.keyword || item.id;
  }

  // The most recent place in history of each answer (see answerKey), from seenRank.
  // How long ago each answer came up, per kind of task: 「哪一個是帽子？」 is not a repeat of
  // saying 帽子 three days ago, but a second 帽子 picture question is.
  function staleKey(data, item) {
    const kind = data.wordsById[item.id] ? "w" : data.comprehensionById[item.id] ? "c" : "e";
    return `${kind}|${answerKey(data, item)}`;
  }

  function keyRanks(data, seenRank) {
    const out = {};
    Object.keys(seenRank || {}).forEach((id) => {
      const item = data.wordsById[id] || data.comprehensionById[id] || data.expressionById[id];
      if (!item) return;
      const key = staleKey(data, item);
      if (out[key] === undefined || seenRank[id] < out[key]) out[key] = seenRank[id];
    });
    return out;
  }

  // Order a pool for picking: one missed item first, never-asked next, then the longest ago.
  // A little jitter keeps rounds from always coming out in the same order.
  function stalest(pool, rng, seenRank, missedIds, keyOf, keyRank) {
    const rank = seenRank || {};
    const missed = new Set(missedIds || []);
    const keyed = pool.map((item) => {
      const byId = rank[item.id];
      const byKey = keyOf && keyRank ? keyRank[keyOf(item)] : undefined;
      const seen = byId === undefined ? byKey : (byKey === undefined ? byId : Math.min(byId, byKey));
      const age = seen === undefined ? 1e6 : seen;
      return { item, key: age + rng() * 6, missed: missed.has(item.id) };
    }).sort((a, b) => b.key - a.key);
    const firstMissed = keyed.find((row) => row.missed);
    const rest = keyed.filter((row) => row !== firstMissed).map((row) => row.item);
    return firstMissed ? [firstMissed.item].concat(rest) : rest;
  }

  // The candidates a kind is picked from: the stalest part of its pool, wide enough to keep
  // variety (sound groups for words, a hard one for a higher level).
  function stalePool(pool, count, rng, opts) {
    if (!opts || !opts.seenRank) return pool;
    const ranked = stalest(pool, rng, opts.seenRank, opts.missedIds, opts.staleKeyOf, opts.keyRank);
    return ranked.slice(0, Math.max(count * 3, 8));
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
      sillyNew: opts.sillyNew,
      recentIds: opts.recentIds || [],
      seenRank: opts.seenRank,
      missedIds: opts.missedIds,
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
    if (!opts.seenRank) Object.assign(opts, historyInfo(history));
    if (!opts.level) opts.level = practiceLevel(history, data);
    const saved = store.loadDaily();
    const started = saved && Array.isArray(saved.tasks) && saved.tasks.some((task) => task.done || task.cursor);
    const key = focusKey(opts);
    // A day that was already started keeps its tasks, also one made before the game was
    // added (five tasks): the child carries on, and the next round has the game.
    if (saved && saved.date === date && Array.isArray(saved.tasks) && (started || (saved.round || 0) > 0)) return saved;
    if (
      saved && saved.date === date && Array.isArray(saved.tasks) && saved.tasks.length === TASK_COUNT
      && (saved.focusKey || "") === key && (saved.levelKey || "L0S0") === levelKey(opts)
    ) return saved;
    const plan = makePractice(date, data, opts);
    plan.usedIds = plan.tasks.flatMap((task) => task.itemIds);
    store.saveDaily(plan);
    return plan;
  }

  return {
    formatTaipei,
    taipeiToday,
    itemDifficulty,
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
    TASK_COUNT,
    GAMES,
    gameName,
    answerKey,
    withOlder,
    storyLevel,
    storyPool,
    pickStory,
    recentIds,
    historyInfo,
    nextRound,
    pickPictures,
  };
});
