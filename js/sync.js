(function (root, factory) {
  const api = factory(...(typeof require === "function" ? [require("./history.js"), require("./score.js")] : [root.BOBO.history, root.BOBO.score]));
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.sync = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (historyApi, scoreApi) {
  // 家庭碼同步。
  //
  // 每個小朋友的資料分成幾份文件（book = 小朋友名單；每個小朋友 rewards / meta / daily / history / play）。
  // 每份文件在手機上存成一個可以合併的結構，兩台各自改了也能合起來，不會互相蓋掉：
  //   c  會加減的數字（金幣、經驗、照顧次數、食物籃）：每台裝置各記自己加了多少、減了多少，加總才是答案。
  //   s  收集的東西（衣服、蓋章日、扭蛋收藏、家具，還有舊版 app 的貼紙）：兩邊合起來，不會少。
  //   f  已經給過獎勵的記號（granted）：合起來，只留最近 14 天的。
  //   m  只會變大的數字（levelCelebrated）。
  //   r  選一個的（寵物、家具擺法、今天的題目、設定）：最後改的為準。
  //   h  一筆一筆的（練習紀錄、小朋友名單）：每筆各自以最後改的為準。練習紀錄留多久在 js/history.js。
  //   e  「清除資料」的時間：比較新的一方整份勝出，舊的資料不會再被合回來。
  //
  // 上傳前用家庭碼加密（AES-GCM）。伺服器只拿到家庭碼的 SHA-256 和加密後的內容。

  const BASE = "https://txwludwjmknmowukiqyy.supabase.co/rest/v1/rpc/";
  const API_KEY = "sb_publishable_2JIo3-4mb5KcoQTZW4VZLg_CG6bsPw5";
  const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // 沒有 0 O 1 I L，比較不會看錯
  const CODE_LEN = 12; // 31^12 ≈ 7.9 × 10^17 種
  const STATE_KEY = "bobo.sync.v1";
  const DOC_PREFIX = "bobo.sync.v1.doc.";
  const KINDS = ["rewards", "meta", "daily", "history"];
  // The child's play time of the last days, by device (js/play-time.js). Small, and a document of its own, so
  // that it can be sent and read while the child is in the middle of a question, and in the moment the app is
  // closed. It has no plain copy on the phone. An older version of the app leaves it alone.
  //   c  "sec:<day>": seconds each device played that day   r  "rest": the rest or the day's end that was last
  //   set, "span:<device>": when that device was played on
  const PLAY = "play";
  const PLAY_KEEP_DAYS = 3;
  const PLAY_EVERY = 60000; // counting alone is sent once a minute at most
  const HISTORY_CAP = historyApi.MOST;
  const GRANT_DAYS = 14;
  const PLAY_DAYS = scoreApi.DAYS; // 孩子的表現 compares this week with last week

  const REWARDS = {
    cnt: ["xp", "coins", "coinsEarned", "coinsSpent", "care"],
    // playTime: seconds played by day (js/play-time.js), added up over the phones. Days gone by are dropped.
    // score: 答題正確率 (js/score.js), the same way.
    cmap: ["basket", "eggCare", "giftMade", "playTime", "score"],
    // Of these only what was added counts. A phone that has just got the version that knows score has
    // none of it yet, while the other phone's counts may already be here: that must not take them away.
    grow: ["score"],
    // 每一格各自以最後改的為準（每隻寶寶的愛心）：兩台各餵一隻，兩隻的愛心都留著。
    // wear: 每隻寵物每個位置穿什麼（"me.head"），兩台換不同的地方都留著。
    // toyAt: 每個地方放出來的是哪個玩具。
    rmap: ["babyFull", "wear", "toyAt"],
    // 每一格各自取比較大的（每隻寵物的禮物打開了幾個、送過多少金幣）。
    mmap: ["giftOpen", "giftCoins"],
    max: ["levelCelebrated"],
    set: ["stickers", "stuck", "shiny", "shinyStuck", "stickerPages", "ownedOutfits", "stamps", "capsules", "furniture", "rooms", "eggs", "hatched", "friends"],
    flags: ["granted"],
    lww: {
      outfit: { outfit: "" },
      stamp: { streak: 0, lastStamp: "" },
      openedTreasure: { openedTreasure: "" },
      fullness: { fullness: 1 },
      game: { gameDate: "", gamePlays: 0 },
      decor: { decor: "" },
      placed: { placed: {} },
      room: { room: "home" },
      petHome: { petHome: {} },
    },
  };

  // What a child has met or learned in 認識注音, 學英文, 學台語, 學數學 and 小小探險家: lists that only grow. Two
  // devices' lists are put together (kept in the doc's s part as "meta:<key>" or
  // "meta:<key>.<field>"), so one device's progress never covers the other's. 學台語 keeps one
  // list per deck: every list in it counts, so a new deck needs nothing here. The rest of
  // meta (settings, levels, the last rounds' scores) stays last-change-wins.
  const META_LISTS = ["zhuyinKnown", "zhuyinWords", "englishKnown", "englishMet", "mathKnown", "mathMet", "exploreKnown", "exploreMet", "gamesKnown", "sillySeen", "bubbleSeen"];
  const META_LIST_BOXES = ["taigi"];
  // When each word was last asked (js/played.js): the later time of the two devices, word by word,
  // kept in the doc's m part as "played:<list>:<word>".
  const META_TIMES = "played";

  // ---------- small helpers ----------

  function canon(value) {
    if (value === undefined) return "null";
    if (value === null || typeof value !== "object") return JSON.stringify(value);
    if (Array.isArray(value)) return `[${value.map(canon).join(",")}]`;
    return `{${Object.keys(value).sort().filter((key) => value[key] !== undefined).map((key) => `${JSON.stringify(key)}:${canon(value[key])}`).join(",")}}`;
  }

  function hash(text) {
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < text.length; i += 1) {
      const c = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
      h2 = Math.imul(h2 ^ c, 2246822519) >>> 0;
    }
    return `${h1.toString(16)}${h2.toString(16)}${text.length}`;
  }

  function clone(value) { return value == null ? value : JSON.parse(JSON.stringify(value)); }
  function own(obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); }

  function later(a, b) {
    if (!b) return true;
    if (!a) return false;
    if ((a.t || 0) !== (b.t || 0)) return (a.t || 0) > (b.t || 0);
    return String(a.d || "") > String(b.d || "");
  }

  function emptyDoc(epoch) {
    return { e: epoch || { t: 0, d: "" }, r: {}, c: {}, m: {}, s: {}, f: {}, h: {} };
  }

  function fixDoc(doc) {
    const out = doc && typeof doc === "object" ? doc : emptyDoc();
    ["r", "c", "m", "s", "f", "h"].forEach((part) => {
      if (!out[part] || typeof out[part] !== "object" || Array.isArray(out[part])) out[part] = {};
    });
    if (!out.e || typeof out.e !== "object") out.e = { t: 0, d: "" };
    return out;
  }

  function sumCounter(buckets) {
    let total = 0;
    Object.keys(buckets || {}).forEach((dev) => {
      const pair = buckets[dev] || [0, 0];
      total += (Number(pair[0]) || 0) - (Number(pair[1]) || 0);
    });
    return total;
  }

  function bump(buckets, dev, diff) {
    if (!diff) return;
    const pair = buckets[dev] || [0, 0];
    if (diff > 0) pair[0] = (Number(pair[0]) || 0) + diff;
    else pair[1] = (Number(pair[1]) || 0) - diff;
    buckets[dev] = pair;
  }

  function dateIn(key) {
    const hit = /(\d{4}-\d{2}-\d{2})/.exec(String(key));
    return hit ? hit[1] : "";
  }

  function cutoffDate(nowMs) {
    return new Date(nowMs - GRANT_DAYS * 86400000).toISOString().slice(0, 10);
  }

  function playKeep(key, nowMs) {
    return dateIn(key) >= new Date(nowMs - PLAY_DAYS * 86400000).toISOString().slice(0, 10);
  }

  const taipeiDay = (nowMs) => new Date(nowMs + 8 * 3600000).toISOString().slice(0, 10);

  function flagKeep(key, nowMs) {
    const date = dateIn(key);
    return !date || date >= cutoffDate(nowMs);
  }

  function kindOf(key) {
    if (key === "book") return "book";
    const parts = String(key).split(".");
    return parts.length === 3 && parts[0] === "p" ? parts[2] : "";
  }

  function profileOf(key) {
    const parts = String(key).split(".");
    return parts.length === 3 && parts[0] === "p" ? parts[1] : "";
  }

  function docKey(kind, profileId) { return `p.${profileId}.${kind}`; }

  // ---------- merge ----------

  function finalize(kind, doc, nowMs) {
    if (kind === "history" && doc.h.rec) {
      // Older than js/history.js keeps: left out here too, also when it comes from another phone.
      const keep = historyApi.keep(Object.keys(doc.h.rec).map((id) => Object.assign({}, doc.h.rec[id].v, { id })), nowMs);
      const next = {};
      keep.forEach((row) => { next[row.id] = doc.h.rec[row.id]; });
      doc.h.rec = next;
    }
    if (kind === PLAY && nowMs) {
      const old = new Date(nowMs - PLAY_KEEP_DAYS * 86400000);
      Object.keys(doc.c).forEach((key) => { if (dateIn(key) < old.toISOString().slice(0, 10)) delete doc.c[key]; });
      Object.keys(doc.r).forEach((key) => {
        const list = key.indexOf("span:") === 0 && doc.r[key] && doc.r[key].v;
        if (list && !(list.length && list[list.length - 1][1] * 1000 > old)) delete doc.r[key];
      });
    }
    if (kind === "rewards" && nowMs) {
      Object.keys(doc.f).forEach((name) => {
        Object.keys(doc.f[name]).forEach((key) => { if (!flagKeep(key, nowMs)) delete doc.f[name][key]; });
      });
      const today = taipeiDay(nowMs);
      Object.keys(doc.c).forEach((key) => {
        if (key.indexOf("playTime:") === 0 && !playKeep(key, nowMs)) delete doc.c[key];
      });
      putScore(doc.c, scoreApi.roll(scoreOf(doc.c), today, DEVICES));
    }
    return doc;
  }

  // 答題正確率 (js/score.js): the days before last week become one count for each device.
  const BY_DEVICE = (pick) => (list) => {
    const out = {};
    list.forEach((buckets) => Object.keys(buckets || {}).forEach((dev) => {
      const pair = buckets[dev] || [0, 0];
      const was = out[dev] || [0, 0];
      out[dev] = [pick(was[0], Number(pair[0]) || 0), pick(was[1], Number(pair[1]) || 0)];
    }));
    return out;
  };
  const DEVICES = {
    sum: BY_DEVICE((a, b) => a + b),
    most: BY_DEVICE(Math.max),
    less: (from, what) => Object.fromEntries(Object.keys(from).map((dev) => [dev, [0, 1].map((k) => Math.max(0, (Number(from[dev][k]) || 0) - (Number((what[dev] || [])[k]) || 0)))])),
  };
  const scoreOf = (counts) => Object.fromEntries(Object.keys(counts).filter((key) => key.indexOf("score:") === 0).map((key) => [key.slice(6), counts[key]]));
  function putScore(counts, next) {
    Object.keys(scoreOf(counts)).forEach((key) => { delete counts[`score:${key}`]; });
    Object.keys(next).forEach((key) => { counts[`score:${key}`] = next[key]; });
  }

  function merge(kind, a, b, nowMs) {
    if (!a) return b ? finalize(kind, fixDoc(clone(b)), nowMs) : null;
    if (!b) return finalize(kind, fixDoc(clone(a)), nowMs);
    const x = fixDoc(clone(a));
    const y = fixDoc(clone(b));
    if (canon(x.e) !== canon(y.e)) return finalize(kind, later(x.e, y.e) ? x : y, nowMs);
    const out = emptyDoc(x.e);
    new Set(Object.keys(x.r).concat(Object.keys(y.r))).forEach((name) => {
      out.r[name] = later(x.r[name], y.r[name]) ? x.r[name] : y.r[name];
    });
    new Set(Object.keys(x.c).concat(Object.keys(y.c))).forEach((name) => {
      const left = x.c[name] || {};
      const right = y.c[name] || {};
      const both = {};
      new Set(Object.keys(left).concat(Object.keys(right))).forEach((dev) => {
        const l = left[dev] || [0, 0];
        const r = right[dev] || [0, 0];
        both[dev] = [Math.max(Number(l[0]) || 0, Number(r[0]) || 0), Math.max(Number(l[1]) || 0, Number(r[1]) || 0)];
      });
      out.c[name] = both;
    });
    new Set(Object.keys(x.m).concat(Object.keys(y.m))).forEach((name) => {
      out.m[name] = Math.max(Number(x.m[name]) || 0, Number(y.m[name]) || 0);
    });
    ["s", "f"].forEach((part) => {
      new Set(Object.keys(x[part]).concat(Object.keys(y[part]))).forEach((name) => {
        out[part][name] = Object.assign({}, x[part][name] || {}, y[part][name] || {});
      });
    });
    new Set(Object.keys(x.h).concat(Object.keys(y.h))).forEach((name) => {
      const left = x.h[name] || {};
      const right = y.h[name] || {};
      const both = {};
      new Set(Object.keys(left).concat(Object.keys(right))).forEach((id) => {
        both[id] = later(left[id], right[id]) ? left[id] : right[id];
      });
      out.h[name] = both;
    });
    return finalize(kind, out, nowMs);
  }

  // ---------- doc -> plain value ----------

  function value(kind, doc) {
    const d = fixDoc(doc);
    if (kind === "rewards") {
      const out = {};
      REWARDS.cnt.forEach((name) => { out[name] = Math.max(0, sumCounter(d.c[name])); });
      const counts = Object.assign({}, d.c);
      putScore(counts, scoreApi.settle(scoreOf(counts), DEVICES));
      REWARDS.cmap.forEach((name) => {
        const box = {};
        Object.keys(counts).forEach((key) => {
          if (key.indexOf(`${name}:`) !== 0) return;
          const total = sumCounter(counts[key]);
          if (total > 0) box[key.slice(name.length + 1)] = total;
        });
        out[name] = box;
      });
      REWARDS.rmap.forEach((name) => {
        out[name] = {};
        Object.keys(d.r).sort().forEach((key) => {
          if (key.indexOf(`${name}:`) === 0) out[name][key.slice(name.length + 1)] = clone(d.r[key].v);
        });
      });
      REWARDS.mmap.forEach((name) => {
        out[name] = {};
        Object.keys(d.m).sort().forEach((key) => {
          if (key.indexOf(`${name}:`) === 0 && Number(d.m[key]) > 0) out[name][key.slice(name.length + 1)] = Number(d.m[key]);
        });
      });
      REWARDS.max.forEach((name) => { out[name] = Math.max(1, Number(d.m[name]) || 1); });
      REWARDS.set.forEach((name) => { out[name] = Object.keys(d.s[name] || {}); });
      REWARDS.flags.forEach((name) => {
        const box = {};
        Object.keys(d.f[name] || {}).forEach((key) => { box[key] = true; });
        out[name] = box;
      });
      Object.keys(REWARDS.lww).forEach((group) => {
        const fallback = REWARDS.lww[group];
        const reg = d.r[group];
        const picked = reg && reg.v && typeof reg.v === "object" ? reg.v : fallback;
        Object.keys(fallback).forEach((field) => {
          out[field] = own(picked, field) ? clone(picked[field]) : clone(fallback[field]);
        });
      });
      return out;
    }
    if (kind === "meta") {
      const out = {};
      Object.keys(d.r).sort().forEach((key) => { out[key] = clone(d.r[key].v); });
      const joined = (list, name) => {
        const mine = Array.isArray(list) ? list.slice() : [];
        const extra = Object.keys(d.s[name] || {}).filter((item) => !mine.includes(item));
        return extra.length ? extra.concat(mine) : list;
      };
      META_LISTS.forEach((key) => {
        const next = joined(out[key], `meta:${key}`);
        if (next !== undefined) out[key] = next;
      });
      META_LIST_BOXES.forEach((key) => {
        const head = `meta:${key}.`;
        Object.keys(d.s).filter((name) => name.startsWith(head)).sort().forEach((name) => {
          const field = name.slice(head.length);
          if (!Object.keys(d.s[name] || {}).length) return;
          const box = out[key] && typeof out[key] === "object" && !Array.isArray(out[key]) ? out[key] : {};
          out[key] = Object.assign({}, box, { [field]: joined(box[field], name) });
        });
      });
      delete out[META_TIMES];
      Object.keys(d.m).filter((name) => name.startsWith(`${META_TIMES}:`)).sort().forEach((name) => {
        const [, list, ...rest] = name.split(":");
        if (list === "__proto__") return; // never a list of ours; as a key it would not stay in this box
        out[META_TIMES] = out[META_TIMES] || {};
        if (!own(out[META_TIMES], list)) out[META_TIMES][list] = {};
        out[META_TIMES][list][rest.join(":")] = Number(d.m[name]) || 0;
      });
      return out;
    }
    if (kind === "daily") return d.r.plan ? clone(d.r.plan.v) : null;
    if (kind === "history") {
      const rec = d.h.rec || {};
      return Object.keys(rec)
        .map((id) => Object.assign({}, rec[id].v, { id }))
        .sort((a, b) => (String(a.at || "") === String(b.at || "") ? (a.id < b.id ? 1 : -1) : (String(a.at || "") < String(b.at || "") ? 1 : -1)))
        .slice(0, HISTORY_CAP);
    }
    if (kind === "book") {
      const kids = d.h.kids || {};
      return {
        profiles: Object.keys(kids)
          .filter((id) => kids[id] && kids[id].v)
          .sort()
          .map((id) => Object.assign({ id }, kids[id].v)),
      };
    }
    return null;
  }

  // What one device says about the play time (share() in js/play-time.js) put into the document.
  function putPlay(doc, mine, dev, nowMs) {
    const d = fixDoc(clone(doc) || emptyDoc());
    const key = `sec:${mine.day}`;
    const was = (d.c[key] && d.c[key][dev] && Number(d.c[key][dev][0])) || 0;
    if (mine.sec > was) d.c[key] = Object.assign({}, d.c[key], { [dev]: [mine.sec, 0] });
    const mark = `span:${dev}`;
    const prev = d.r[mark];
    if (mine.spans && mine.spans.length && !(prev && canon(prev.v) === canon(mine.spans))) d.r[mark] = { v: clone(mine.spans), t: Math.max(nowMs, ((prev && prev.t) || 0) + 1), d: dev };
    if (mine.at && mine.at > ((d.r.rest && d.r.rest.t) || 0)) d.r.rest = { v: clone(mine.rest), t: mine.at, d: dev };
    return finalize(PLAY, d, nowMs);
  }

  const byDay = (counts, head) => {
    const out = {};
    Object.keys(counts || {}).forEach((key) => {
      if (key.indexOf(head) !== 0) return;
      const day = key.slice(head.length);
      out[day] = {};
      Object.keys(counts[key]).forEach((dev) => { out[day][dev] = (Number(counts[key][dev][0]) || 0) - (Number(counts[key][dev][1]) || 0); });
    });
    return out;
  };

  // The same for js/play-time.js to read (far there). rewards: that document, for the seconds it has by device.
  function readPlay(doc, rewards, dev) {
    const d = fixDoc(clone(doc) || emptyDoc());
    const spans = {};
    Object.keys(d.r).forEach((key) => { if (key.indexOf("span:") === 0 && Array.isArray(d.r[key].v)) spans[key.slice(5)] = d.r[key].v; });
    return { dev, e: d.e.t ? `${d.e.t}${d.e.d}` : "0", secs: byDay(d.c, "sec:"), known: byDay(rewards && rewards.c, "playTime:"), spans, rest: d.r.rest || null };
  }

  function deletedKids(doc) {
    const kids = (doc && doc.h && doc.h.kids) || {};
    return Object.keys(kids).filter((id) => kids[id] && !kids[id].v);
  }

  // ---------- plain value -> doc (what changed on this device) ----------

  function absorb(kind, doc, plain, dev, nowMs, fixedT) {
    const d = fixDoc(clone(doc) || emptyDoc());
    if (plain == null) return d;
    const stamp = (prev) => (fixedT ? fixedT : Math.max(nowMs, ((prev && prev.t) || 0) + 1));
    const setReg = (name, v) => {
      const prev = d.r[name];
      if (prev && canon(prev.v) === canon(v)) return;
      d.r[name] = { v: clone(v), t: stamp(prev), d: dev };
    };
    if (kind === "rewards") {
      REWARDS.mmap.forEach((name) => {
        const mine = plain[name] && typeof plain[name] === "object" ? plain[name] : {};
        Object.keys(mine).forEach((item) => {
          const key = `${name}:${item}`;
          if ((Number(mine[item]) || 0) > (Number(d.m[key]) || 0)) d.m[key] = Number(mine[item]);
        });
      });
      // Coins from gifts sit in a bucket of their own for each pet, not in this device's. Buckets
      // merge by the larger number, so a gift that two devices both opened is counted once.
      Object.keys(d.m).forEach((key) => {
        if (key.indexOf("giftCoins:") !== 0) return;
        ["coins", "coinsEarned"].forEach((name) => {
          d.c[name] = d.c[name] || {};
          const pair = d.c[name][key] || [0, 0];
          d.c[name][key] = [Math.max(Number(pair[0]) || 0, d.m[key]), 0];
        });
      });
    }
    const end = kind === "rewards" ? scoreApi.edge(taipeiDay(nowMs), scoreOf(d.c), plain.score) : "";
    if (end) putScore(d.c, scoreApi.roll(scoreOf(d.c), taipeiDay(nowMs), DEVICES, end)); // both sides below have the same days in all
    const current = value(kind, d);
    if (kind === "rewards") {
      REWARDS.cnt.forEach((name) => {
        const diff = (Number(plain[name]) || 0) - current[name];
        if (diff) { d.c[name] = d.c[name] || {}; bump(d.c[name], dev, diff); }
      });
      REWARDS.cmap.forEach((name) => {
        const has = plain[name] && typeof plain[name] === "object" ? plain[name] : {};
        const mine = name === "score" ? scoreApi.rolled(has, taipeiDay(nowMs), end) : has;
        const theirs = current[name] || {};
        new Set(Object.keys(mine).concat(Object.keys(theirs))).forEach((item) => {
          const diff = Math.max(0, Number(mine[item]) || 0) - (theirs[item] || 0);
          if (!diff || (diff < 0 && REWARDS.grow.includes(name))) return;
          const key = `${name}:${item}`;
          d.c[key] = d.c[key] || {};
          bump(d.c[key], dev, diff);
        });
      });
      REWARDS.rmap.forEach((name) => {
        // A box this device has not heard of says nothing about it, so nothing is wiped.
        const mine = plain[name] && typeof plain[name] === "object" ? plain[name] : {};
        Object.keys(mine).forEach((item) => {
          if (canon(mine[item]) !== canon(current[name][item])) setReg(`${name}:${item}`, mine[item]);
        });
      });
      REWARDS.max.forEach((name) => {
        const mine = Number(plain[name]) || 0;
        if (mine > (Number(d.m[name]) || 0)) d.m[name] = mine;
      });
      REWARDS.set.forEach((name) => {
        const list = Array.isArray(plain[name]) ? plain[name] : [];
        d.s[name] = d.s[name] || {};
        list.forEach((item) => { if (typeof item === "string" && !own(d.s[name], item)) d.s[name][item] = 1; });
      });
      REWARDS.flags.forEach((name) => {
        const box = plain[name] && typeof plain[name] === "object" ? plain[name] : {};
        d.f[name] = d.f[name] || {};
        Object.keys(box).forEach((key) => {
          if (box[key] && !own(d.f[name], key) && flagKeep(key, nowMs)) d.f[name][key] = 1;
        });
      });
      Object.keys(REWARDS.lww).forEach((group) => {
        const fallback = REWARDS.lww[group];
        const mine = {};
        Object.keys(fallback).forEach((field) => { mine[field] = own(plain, field) ? plain[field] : fallback[field]; });
        const now = {};
        Object.keys(fallback).forEach((field) => { now[field] = current[field]; });
        if (canon(mine) !== canon(now)) setReg(group, mine);
      });
      return finalize(kind, d, nowMs);
    }
    if (kind === "meta") {
      Object.keys(plain).forEach((key) => {
        if (plain[key] === undefined || key === META_TIMES) return;
        if (!d.r[key] || canon(d.r[key].v) !== canon(plain[key])) setReg(key, plain[key]);
      });
      const played = plain[META_TIMES] && typeof plain[META_TIMES] === "object" ? plain[META_TIMES] : {};
      Object.keys(played).forEach((list) => {
        Object.keys(played[list] || {}).forEach((word) => {
          const name = `${META_TIMES}:${list}:${word}`;
          const at = Number(played[list][word]) || 0;
          if (at > (Number(d.m[name]) || 0)) d.m[name] = at;
        });
      });
      const addAll = (list, name) => {
        if (!Array.isArray(list)) return;
        list.forEach((item) => {
          if (typeof item !== "string") return;
          d.s[name] = d.s[name] || {};
          if (!own(d.s[name], item)) d.s[name][item] = 1;
        });
      };
      META_LISTS.forEach((key) => addAll(plain[key], `meta:${key}`));
      META_LIST_BOXES.forEach((key) => {
        const box = plain[key];
        if (!box || typeof box !== "object" || Array.isArray(box)) return;
        Object.keys(box).forEach((field) => addAll(box[field], `meta:${key}.${field}`));
      });
      return d;
    }
    if (kind === "daily") {
      if (canon(current) !== canon(plain)) setReg("plan", plain);
      return d;
    }
    if (kind === "history") {
      d.h.rec = d.h.rec || {};
      (Array.isArray(plain) ? plain : []).forEach((row) => {
        if (!row || !row.id) return;
        const body = Object.assign({}, row);
        delete body.id;
        const prev = d.h.rec[row.id];
        if (prev && canon(prev.v) === canon(body)) return;
        d.h.rec[row.id] = { v: body, t: stamp(prev), d: dev };
      });
      return finalize(kind, d, nowMs);
    }
    if (kind === "book") {
      d.h.kids = d.h.kids || {};
      const seen = new Set();
      (plain.profiles || []).forEach((profile) => {
        if (!profile || !profile.id) return;
        seen.add(profile.id);
        const body = { name: profile.name || "", avatar: profile.avatar || "", color: profile.color || "" };
        const prev = d.h.kids[profile.id];
        if (prev && canon(prev.v) === canon(body)) return;
        d.h.kids[profile.id] = { v: body, t: stamp(prev), d: dev };
      });
      Object.keys(d.h.kids).forEach((id) => {
        const prev = d.h.kids[id];
        if (seen.has(id) || !prev || !prev.v) return;
        d.h.kids[id] = { v: null, t: stamp(prev), d: dev };
      });
      return d;
    }
    return d;
  }

  // ---------- family code ----------

  function normalizeCode(input) {
    return String(input || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  function validCode(input) {
    const code = normalizeCode(input);
    if (code.length !== CODE_LEN) return false;
    for (let i = 0; i < code.length; i += 1) if (ALPHABET.indexOf(code[i]) < 0) return false;
    return true;
  }

  function formatCode(input) {
    const code = normalizeCode(input);
    return code.match(/.{1,4}/g) ? code.match(/.{1,4}/g).join("-") : "";
  }

  function makeCode(randomBytes) {
    let out = "";
    while (out.length < CODE_LEN) {
      const bytes = randomBytes(32);
      for (let i = 0; i < bytes.length && out.length < CODE_LEN; i += 1) {
        if (bytes[i] < 248) out += ALPHABET[bytes[i] % ALPHABET.length]; // 248 = 8 × 31，避免偏差
      }
    }
    return out;
  }

  function toBase64(bytes) {
    let text = "";
    for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(text);
  }

  function fromBase64(text) {
    const raw = atob(text);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
    return out;
  }

  function hex(buffer) {
    return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function makeCrypto(cryptoImpl) {
    const subtle = cryptoImpl && cryptoImpl.subtle;
    const enc = new TextEncoder();
    const dec = new TextDecoder();
    return {
      available: Boolean(subtle),
      async familyId(code) {
        return hex(await subtle.digest("SHA-256", enc.encode(`bobo-family-id|${normalizeCode(code)}`)));
      },
      // Random-looking numbers for the anonymous usage summary (js/analytics.js): one for the family,
      // one per child, the same on every phone with this code. Made with their own prefixes, so they
      // are not the key of the synced data and the code cannot be read back from them.
      async usageId(code, childId) {
        const text = childId ? `bobo-usage-child|${normalizeCode(code)}|${childId}` : `bobo-usage-family|${normalizeCode(code)}`;
        const h = hex(await subtle.digest("SHA-256", enc.encode(text)));
        return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
      },
      async key(code) {
        const raw = await subtle.digest("SHA-256", enc.encode(`bobo-family-key|${normalizeCode(code)}`));
        return subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
      },
      async seal(key, obj) {
        const iv = cryptoImpl.getRandomValues(new Uint8Array(12));
        const body = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(JSON.stringify(obj))));
        const all = new Uint8Array(iv.length + body.length);
        all.set(iv, 0);
        all.set(body, iv.length);
        return toBase64(all);
      },
      async open(key, text) {
        const all = fromBase64(text);
        const plain = await subtle.decrypt({ name: "AES-GCM", iv: all.subarray(0, 12) }, key, all.subarray(12));
        return JSON.parse(dec.decode(plain));
      },
    };
  }

  // ---------- the engine ----------

  function createSync(deps) {
    const store = deps.store;
    const storage = deps.storage;
    const fetchImpl = deps.fetch;
    const now = deps.now || (() => Date.now());
    const busy = deps.busy || (() => false);
    const onRemote = deps.onRemote || (() => {});
    const onWrite = deps.onWrite || (() => {}); // one document was written: what the app holds of it is old
    const onStatus = deps.onStatus || (() => {});
    const timers = deps.timers || { set: (fn, ms) => setTimeout(fn, ms), clear: (id) => clearTimeout(id) };
    const box = makeCrypto(deps.crypto);
    const randomBytes = deps.randomBytes || ((n) => deps.crypto.getRandomValues(new Uint8Array(n)));

    let state = loadState();
    let running = null;
    let again = false;
    let timer = null;
    let keyCache = null;
    let views = {}; // readPlay() by child, until one of its documents changes
    let playQueue = Promise.resolve();
    let sealed = {}; // the play time by document, ready to send in the moment the app is closed
    const playSent = {}; // when each was last sent
    const playHurry = {}; // a rest or its end: not once a minute but now

    function loadState() {
      try {
        const raw = storage.getItem(STATE_KEY);
        const saved = raw ? JSON.parse(raw) : null;
        if (saved && typeof saved === "object") {
          saved.docs = saved.docs && typeof saved.docs === "object" ? saved.docs : {};
          if (!saved.dev) saved.dev = makeCode(randomBytes).toLowerCase();
          return saved;
        }
      } catch (err) { /* start fresh */ }
      return { code: "", family: "", dev: makeCode(randomBytes).toLowerCase(), docs: {}, importing: false, lastOk: 0, lastError: "" };
    }

    function saveState() {
      try { storage.setItem(STATE_KEY, JSON.stringify(state)); } catch (err) { /* storage full: keeps working in memory */ }
    }

    function loadDoc(key) {
      try {
        const raw = storage.getItem(DOC_PREFIX + key);
        return raw ? fixDoc(JSON.parse(raw)) : null;
      } catch (err) { return null; }
    }

    function saveDoc(key, doc) {
      delete views[profileOf(key)];
      try { storage.setItem(DOC_PREFIX + key, JSON.stringify(doc)); } catch (err) { /* ignore */ }
    }

    function dropDoc(key) {
      delete views[profileOf(key)];
      try { storage.removeItem(DOC_PREFIX + key); } catch (err) { /* ignore */ }
    }

    function dropAllDocs() {
      views = {};
      sealed = {};
      const keys = [];
      try {
        if (typeof storage.length === "number" && storage.key) {
          for (let i = 0; i < storage.length; i += 1) {
            const k = storage.key(i);
            if (k && k.indexOf(DOC_PREFIX) === 0) keys.push(k);
          }
        } else if (storage.bag) {
          Object.keys(storage.bag).forEach((k) => { if (k.indexOf(DOC_PREFIX) === 0) keys.push(k); });
        }
      } catch (err) { /* ignore */ }
      Object.keys(state.docs || {}).forEach((k) => keys.push(DOC_PREFIX + k));
      new Set(keys).forEach((k) => { try { storage.removeItem(k); } catch (err) { /* ignore */ } });
    }

    function plainFor(key) {
      const kind = kindOf(key);
      if (kind === "book") {
        return { profiles: store.rawBook().profiles.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, color: p.color })) };
      }
      const pid = profileOf(key);
      const raw = store.readRaw(store.slotKey(kind, pid));
      if (raw == null) return null;
      if (kind === "rewards") return store.normalizeRewards(raw);
      return raw;
    }

    function writePlain(key, next) {
      const kind = kindOf(key);
      store.silently(() => {
        if (kind === "book") {
          const old = store.rawBook().profiles;
          const byId = {};
          old.forEach((p) => { byId[p.id] = p; });
          store.replaceProfiles(next.profiles.map((p) => Object.assign({}, byId[p.id] || {}, p)));
          return;
        }
        const slot = store.slotKey(kind, profileOf(key));
        if (next == null) store.removeRaw(slot);
        else store.writeRaw(slot, next);
      });
    }

    function removeChild(pid) {
      store.silently(() => {
        KINDS.concat(["asrcheck", "pause"]).forEach((kind) => store.removeRaw(store.slotKey(kind, pid)));
      });
      KINDS.concat(PLAY).forEach((kind) => {
        const key = docKey(kind, pid);
        dropDoc(key);
        state.docs[key] = Object.assign({}, state.docs[key] || {}, { dead: true });
      });
    }

    function status() {
      return {
        on: Boolean(state.code),
        code: state.code ? formatCode(state.code) : "",
        lastOk: state.lastOk || 0,
        lastError: state.lastError || "",
        syncing: Boolean(running),
      };
    }

    // parting: it is sent to the end, also when the page is gone by then (the browser allows that for 64 KB).
    async function rpc(name, body, parting) {
      if (!fetchImpl) throw new Error("offline");
      const text = typeof body === "string" ? body : JSON.stringify(body);
      const response = await fetchImpl(BASE + name, {
        method: "POST",
        ...(parting && text.length < 60000 ? { keepalive: true } : {}),
        headers: {
          apikey: API_KEY,
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        body: text,
      });
      if (!response || !response.ok) throw new Error(`http ${response ? response.status : "?"}`);
      return response.json();
    }

    async function cryptoKey() {
      if (!keyCache || keyCache.code !== state.code) keyCache = { code: state.code, key: await box.key(state.code) };
      return keyCache.key;
    }

    function skip(key, ctx) {
      if (!ctx.busy) return false;
      return key === "book" || profileOf(key) === ctx.activeId;
    }

    // ---------- the play time ----------

    const textOf = (doc) => hash(canon(doc));

    async function pushBody(key, ver, doc) {
      return JSON.stringify({ p_family: state.family, p_doc_key: key, p_version: ver, p_blob: await box.seal(await cryptoKey(), doc) });
    }

    // One after the other, also when the app is closed in the middle of a sync. Counting goes on meanwhile, so
    // the document is read again after every wait.
    function syncPlay(key, row) {
      const job = playQueue.then(() => doPlay(key, row));
      playQueue = job.catch(() => {});
      return job;
    }

    // first: the app is being put away, and this was sent already ({ answer, text }).
    async function doPlay(key, row, first) {
      const { code } = state;
      const gone = () => state.code !== code || (state.docs[key] && state.docs[key].dead);
      if (!code || gone()) return;
      const take = async (blob, version) => {
        let theirs;
        try { theirs = fixDoc(await box.open(await cryptoKey(), blob)); } catch (err) { throw new Error("decrypt"); }
        if (gone()) return;
        const mine = loadDoc(key);
        const both = merge(PLAY, mine, theirs, now());
        state.docs[key] = { ver: version, sent: textOf(finalize(PLAY, theirs, now())) };
        if (mine && textOf(mine) === textOf(both)) return;
        saveDoc(key, both);
        onWrite(key);
      };
      const heard = async (res, text) => {
        if (gone()) return true;
        if (res && res.ok) { state.docs[key] = { ver: res.version, sent: text }; return true; }
        state.docs[key] = { ver: (res && res.version) || 0, sent: "" };
        if (res && res.blob) await take(res.blob, res.version);
        return Boolean(res && res.full);
      };
      if (first) {
        const res = await first.answer.catch(() => null);
        if (res) await heard(res, first.text);
      }
      if (row && !gone()) await take(row.blob, row.version);
      for (let tries = 0; tries < 4 && !gone(); tries += 1) {
        const doc = loadDoc(key);
        const info = state.docs[key] || {};
        if (!doc) break;
        const text = textOf(doc);
        if (text === info.sent) { playHurry[key] = false; break; }
        if (!playHurry[key] && now() - (playSent[key] || 0) < PLAY_EVERY) break;
        const body = await pushBody(key, info.ver || 0, doc);
        if (gone()) return;
        playHurry[key] = false;
        const before = playSent[key];
        playSent[key] = now();
        try {
          // A browser that will not send it that way sends it the usual way.
          const res = first ? await rpc("family_push", body, true).catch(() => rpc("family_push", body)) : await rpc("family_push", body);
          if (await heard(res, text)) break;
          playHurry[key] = true;
        } catch (err) {
          playSent[key] = before;
          playHurry[key] = true;
          throw err;
        }
      }
      if (!gone()) { saveState(); getSealed(key).catch(() => {}); }
    }

    // There is no time left to encrypt when the app is closed: done beforehand, each time something is counted.
    async function getSealed(key) {
      const { code } = state;
      const doc = loadDoc(key);
      const info = state.docs[key] || {};
      if (!code || !doc || !box.available) return;
      const text = textOf(doc);
      const body = await pushBody(key, info.ver || 0, doc);
      if (state.code === code) sealed[key] = { text, body };
    }

    // null on a phone without a family code.
    function playOf(pid) {
      if (!state.code || !pid) return null;
      if (!views[pid]) views[pid] = readPlay(loadDoc(docKey(PLAY, pid)), loadDoc(docKey("rewards", pid)), state.dev);
      return views[pid];
    }

    // Kept on this phone at once. It goes along with the next sync; a rest or its end goes now.
    function sharePlay(pid, mine) {
      if (!state.code || !pid) return;
      const key = docKey(PLAY, pid);
      const old = loadDoc(key);
      const doc = putPlay(old, mine, state.dev, now());
      if (old && textOf(old) === textOf(doc)) return;
      saveDoc(key, doc);
      if (canon(doc.r.rest) === canon(old && old.r.rest)) { getSealed(key).catch(() => {}); return; }
      playHurry[key] = true;
      syncPlay(key).catch(() => {});
    }

    // The app is put away, or another child is chosen: what is counted goes out now.
    function partWith(pid) {
      if (!state.code || !pid) return;
      const key = docKey(PLAY, pid);
      const first = { text: "", answer: Promise.resolve(null) };
      const last = sealed[key];
      if (last && last.text !== (state.docs[key] || {}).sent) {
        Object.assign(first, { text: last.text, answer: rpc("family_push", last.body, true) });
        first.answer.catch(() => {});
      }
      delete sealed[key];
      playHurry[key] = true;
      playQueue = playQueue.then(() => doPlay(key, null, first)).catch(() => {});
    }

    async function syncOne(key, row, ctx) {
      if (skip(key, ctx)) return;
      const kind = kindOf(key);
      const nowMs = now();
      const plain = plainFor(key);
      let doc = loadDoc(key);
      if (plain != null) doc = absorb(kind, doc || emptyDoc(), plain, state.dev, nowMs, state.importing ? 1 : 0);
      let mine = doc;
      const info = state.docs[key] || {};
      let ver = info.ver || 0;
      let serverText = info.sent || "";
      if (row) {
        try {
          const remote = fixDoc(await box.open(ctx.key, row.blob));
          doc = merge(kind, doc, remote, nowMs);
          ver = row.version;
          serverText = hash(canon(finalize(kind, remote, nowMs)));
        } catch (err) {
          ctx.errors += 1;
        }
      }
      if (!doc) return;
      let text = hash(canon(doc));
      for (let tries = 0; tries < 4 && text !== serverText; tries += 1) {
        const res = await rpc("family_push", { p_family: state.family, p_doc_key: key, p_version: ver, p_blob: await box.seal(ctx.key, doc) });
        if (res && res.ok) {
          ver = res.version;
          serverText = text;
          break;
        }
        ver = (res && res.version) || 0;
        if (res && res.blob) {
          try {
            const remote = fixDoc(await box.open(ctx.key, res.blob));
            doc = merge(kind, doc, remote, nowMs);
            serverText = hash(canon(finalize(kind, remote, nowMs)));
            text = hash(canon(doc));
          } catch (err) {
            ctx.errors += 1;
            break;
          }
        }
        // No room on the server for this doc. It stays whole on this phone, the other docs go on,
        // and it is tried again at the next sync.
        if (res && res.full) { ctx.full = true; break; }
      }
      // What the child did while the network answered (a coin, minutes of play) is in the plain copy only.
      const now2 = plainFor(key);
      if (now2 != null && canon(now2) !== canon(plain)) {
        mine = absorb(kind, mine || emptyDoc(), now2, state.dev, now(), state.importing ? 1 : 0);
        doc = merge(kind, mine, doc, nowMs);
      }
      const next = value(kind, doc);
      if (canon(next) !== canon(now2)) {
        writePlain(key, next);
        ctx.changed.push(key);
        onWrite(key);
      }
      saveDoc(key, doc);
      state.docs[key] = { ver, sent: serverText };
      if (kind === "book") {
        deletedKids(doc).forEach((pid) => {
          const mark = state.docs[docKey("rewards", pid)];
          if (mark && mark.dead) return;
          removeChild(pid);
        });
      }
    }

    async function runOnce() {
      if (!state.code) return false;
      if (!box.available) { state.lastError = "nocrypto"; return false; }
      const ctx = {
        key: await cryptoKey(),
        busy: Boolean(busy()),
        activeId: store.activeProfile() ? store.activeProfile().id : "",
        changed: [],
        errors: 0,
      };
      const known = {};
      Object.keys(state.docs).forEach((key) => { if (state.docs[key].ver) known[key] = state.docs[key].ver; });
      try {
        const rows = await rpc("family_pull", { p_family: state.family, p_known: known });
        const remote = {};
        (Array.isArray(rows) ? rows : []).forEach((row) => { if (row && row.doc_key) remote[row.doc_key] = row; });
        await syncOne("book", remote.book, ctx);
        const kids = store.rawBook().profiles.map((p) => p.id);
        const keys = [];
        kids.forEach((pid) => KINDS.forEach((kind) => keys.push(docKey(kind, pid))));
        const gone = new Set(deletedKids(loadDoc("book")));
        Object.keys(remote).forEach((key) => {
          if (key === "book" || keys.includes(key)) return;
          // Docs of deleted children: remember the version so they are not fetched again.
          if (KINDS.concat(PLAY).includes(kindOf(key)) && gone.has(profileOf(key))) state.docs[key] = { ver: remote[key].version, dead: true };
        });
        for (let i = 0; i < kids.length; i += 1) {
          const key = docKey(PLAY, kids[i]);
          try { await syncPlay(key, remote[key]); } catch (err) {
            if (err.message !== "decrypt") throw err;
            ctx.errors += 1;
          }
        }
        for (let i = 0; i < keys.length; i += 1) await syncOne(keys[i], remote[keys[i]], ctx);
        if (!ctx.busy && !ctx.errors) state.importing = false;
        state.lastOk = now();
        state.lastError = ctx.errors ? "decrypt" : ctx.full ? "full" : "";
        return true;
      } catch (err) {
        state.lastError = "offline";
        return false;
      } finally {
        saveState();
        if (ctx.changed.length) {
          try { onRemote(ctx.changed.slice()); } catch (err) { /* app refresh problems never stop sync */ }
        }
      }
    }

    function syncNow() {
      if (!state.code) return Promise.resolve(false);
      if (running) { again = true; return running; }
      onStatus(status());
      running = runOnce().then((ok) => {
        running = null;
        onStatus(status());
        if (again) { again = false; schedule(500); }
        return ok;
      }, () => {
        running = null;
        onStatus(status());
        return false;
      });
      return running;
    }

    function schedule(ms) {
      if (!state.code) return;
      if (timer) timers.clear(timer);
      timer = timers.set(() => { timer = null; syncNow(); }, ms == null ? 3000 : ms);
    }

    function relevant(key) {
      return key === "bobo.profiles.v1" || /^bobo\.(rewards|daily|history|meta)\.v1\./.test(String(key || ""));
    }

    // A parent cleared this child's data: start a new epoch so the old data never merges back in.
    function resetChild(pid) {
      const epoch = { t: Math.max(now(), 1), d: state.dev };
      KINDS.concat(PLAY).forEach((kind) => {
        const key = docKey(kind, pid);
        const old = loadDoc(key);
        const e = old && old.e && later(old.e, epoch) ? { t: old.e.t + 1, d: state.dev } : epoch;
        saveDoc(key, emptyDoc(e));
        if (kind === PLAY) playHurry[key] = true;
      });
    }

    store.onChange((change) => {
      if (!state.code) return;
      if (change.type === "clear") { resetChild(change.profileId); schedule(); return; }
      if (relevant(change.key)) schedule();
    });

    // importing: on a device that joins, what it already had counts as "older" than the family's
    // picks (pet, name, settings); counts and collections are still added.
    async function begin(code, importing) {
      const family = await box.familyId(code);
      dropAllDocs();
      state = { code, family, dev: state.dev, docs: {}, importing: Boolean(importing), lastOk: 0, lastError: "" };
      keyCache = null;
      saveState();
    }

    function forget() {
      dropAllDocs();
      state = { code: "", family: "", dev: state.dev, docs: {}, importing: false, lastOk: 0, lastError: "" };
      keyCache = null;
      saveState();
    }

    // First device: make a new family code and upload everything on this device.
    async function create() {
      if (!box.available) throw new Error("nocrypto");
      const code = makeCode(randomBytes);
      await begin(code, false);
      const ok = await syncNow();
      if (!ok || state.lastError) {
        const why = state.lastError === "full" ? "full" : "offline";
        forget();
        throw new Error(why);
      }
      onStatus(status());
      return formatCode(code);
    }

    // Look up a code before joining: who is already in that family?
    async function preview(input) {
      if (!validCode(input)) throw new Error("badcode");
      if (!box.available) throw new Error("nocrypto");
      const code = normalizeCode(input);
      const family = await box.familyId(code);
      let rows;
      try {
        rows = await rpc("family_pull", { p_family: family, p_known: {} });
      } catch (err) {
        throw new Error("offline");
      }
      const bookRow = (Array.isArray(rows) ? rows : []).find((row) => row.doc_key === "book");
      if (!bookRow) throw new Error("notfound");
      const doc = await box.open(await box.key(code), bookRow.blob);
      return value("book", doc).profiles;
    }

    // Other devices: join a family. sameAs maps a child on this device to a child in the family
    // (their coins and stickers are added together, the family's pet and name are kept).
    // familyIds: children already in the family. A child here with the same id (this device was in the family
    // before and left) takes the family's copy, so its coins are not counted twice.
    async function join(input, sameAs, familyIds) {
      if (!validCode(input)) throw new Error("badcode");
      const code = normalizeCode(input);
      const pairs = sameAs || {};
      const already = new Set(familyIds || []);
      store.silently(() => {
        store.rawBook().profiles.forEach((p) => {
          if (already.has(p.id) && !pairs[p.id]) KINDS.forEach((kind) => store.removeRaw(store.slotKey(kind, p.id)));
        });
        Object.keys(pairs).forEach((localId) => { if (pairs[localId] && !already.has(localId)) store.moveProfile(localId, pairs[localId]); });
      });
      await begin(code, true);
      await syncNow();
      onStatus(status());
      return formatCode(code);
    }

    function leave() {
      forget();
      onStatus(status());
    }

    // null on a phone without a family code; else { family, child(profileId) }.
    async function usageFamily() {
      const code = state.code;
      if (!code || !box.available) return null;
      return { family: await box.usageId(code), child: (profileId) => box.usageId(code, profileId) };
    }

    return {
      status,
      usageFamily,
      syncNow,
      schedule,
      playOf,
      sharePlay,
      partWith,
      create,
      preview,
      join,
      leave,
      deviceId: () => state.dev,
    };
  }

  return {
    ALPHABET,
    CODE_LEN,
    BASE,
    KINDS,
    canon,
    merge,
    value,
    absorb,
    emptyDoc,
    putPlay,
    readPlay,
    normalizeCode,
    validCode,
    formatCode,
    makeCode,
    makeCrypto,
    createSync,
    docKey,
  };
});
