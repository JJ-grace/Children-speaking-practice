(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.analytics = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 匿名使用摘要 (TY 2026-12-21: 預設打開，「不用送每題的細節」).
  // Each phone sends one row per child per day: a random phone id, a random child id, the date,
  // the app version and how many items of each kind were done. No names, no words, no audio,
  // no question ids and no time of day. The same row is updated when more is done that day.
  // Phones with a 家庭碼 add a scrambled family number and child number (js/sync.js usageId), so that
  // one family counts once (TY 2026-12-25: 「同一個家庭碼的算同一個家庭」). The code never goes along.
  const ENDPOINT = "https://txwludwjmknmowukiqyy.supabase.co/rest/v1/rpc/usage_report";
  const API_KEY = "sb_publishable_2JIo3-4mb5KcoQTZW4VZLg_CG6bsPw5";
  const VERSION = "2.0.0";
  const KINDS = ["speech", "story", "zhuyin", "minigame", "english", "taigi", "math", "explore"];
  // 說話練習's own areas all count as speech; story = 看圖說故事／聽故事再說, zhuyin = 認識注音,
  // minigame = the small games inside 說話練習, english = 學英文, taigi = 學台語 (TY 2026-12-24: 要算進去),
  // math = 學數學 (TY 2026-12-24: 兩個都做), explore = 小小探險家 (TY 2026-12-24: 一起加).
  const KIND_OF = {
    articulation: "speech",
    comprehension: "speech",
    expression: "speech",
    game: "speech",
    story: "story",
    zhuyin: "zhuyin",
    minigame: "minigame",
    english: "english",
    taigi: "taigi",
    math: "math",
    explore: "explore",
  };
  const KEEP_DAYS = 7;
  const MAX_COUNT = 2000;

  function uuid(rng) {
    const random = typeof rng === "function" ? rng : Math.random;
    const bytes = Array.from({ length: 16 }, () => Math.floor(random() * 256));
    bytes[6] = (bytes[6] % 16) + 64;
    bytes[8] = (bytes[8] % 64) + 128;
    const hex = bytes.map((value) => value.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function taipeiDate(now) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now || new Date());
    const get = (type) => parts.find((part) => part.type === type).value;
    return `${get("year")}-${get("month")}-${get("day")}`;
  }

  function dayNumber(dateStr) {
    const bits = String(dateStr || "").split("-").map(Number);
    if (bits.length < 3 || !bits[0]) return null;
    return Date.UTC(bits[0], bits[1] - 1, bits[2]) / 86400000;
  }

  function kindOf(category) {
    return KIND_OF[String(category || "")] || null;
  }

  // What leaves the phone for one day: only these keys.
  function toReport(day) {
    const counts = day.counts || {};
    const n = (kind) => Math.min(MAX_COUNT, Math.max(0, Number(counts[kind]) || 0));
    return {
      p_device: day.deviceId,
      p_profile: day.profileId,
      p_date: day.date,
      p_version: VERSION,
      p_speech: n("speech"),
      p_story: n("story"),
      p_zhuyin: n("zhuyin"),
      p_minigame: n("minigame"),
      p_english: n("english"),
      p_taigi: n("taigi"),
      p_math: n("math"),
      p_explore: n("explore"),
    };
  }

  function createAnalytics(deps) {
    const storage = deps.storage;
    const fetchImpl = deps.fetch;
    const now = deps.now || (() => new Date());
    const random = deps.random || Math.random;
    const KEY = "bobo.analytics.v1";
    let profileKey = "";
    let sending = false;
    let noFamily = false; // this server does not know p_family yet: not tried again until the app reopens

    function load() {
      try {
        const raw = storage.getItem(KEY);
        const saved = raw ? JSON.parse(raw) : null;
        if (saved && typeof saved === "object") {
          // On unless a parent turned it off. Saves from before this have no `choice`: a saved
          // `consented: true` was a parent's yes; a saved `consented: false` was the old default
          // and cannot be told apart from a later 「關掉」, so it is read as never chosen (on).
          const choice = saved.choice === "on" || saved.choice === "off" ? saved.choice : (saved.consented ? "on" : "");
          return {
            choice,
            deviceId: saved.deviceId || uuid(random),
            profiles: saved.profiles && typeof saved.profiles === "object" ? saved.profiles : {},
            // The old per-question queue (saved.queue) is dropped: nothing per question is sent now.
            days: saved.days && typeof saved.days === "object" ? saved.days : {},
          };
        }
      } catch (err) { /* keep a fresh box */ }
      return { choice: "", deviceId: uuid(random), profiles: {}, days: {} };
    }

    let state = load();

    function save() {
      try { storage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* full storage stays silent */ }
    }

    save();

    const consented = () => state.choice !== "off";

    function trim(date) {
      const todayNum = dayNumber(date);
      Object.keys(state.days).forEach((key) => {
        const num = dayNumber(state.days[key] && state.days[key].date);
        if (num == null || todayNum == null || num < todayNum - KEEP_DAYS) delete state.days[key];
      });
    }

    // The row for this child today. It is made when the app is opened, so a child who only
    // looks around is counted too.
    function today() {
      if (!consented() || !profileKey || !state.profiles[profileKey]) return null;
      const date = taipeiDate(now());
      const profileId = state.profiles[profileKey];
      const key = `${profileId}|${date}`;
      if (!state.days[key]) {
        state.days[key] = {
          deviceId: state.deviceId,
          profileId,
          date,
          counts: { speech: 0, story: 0, zhuyin: 0, minigame: 0, english: 0, taigi: 0, math: 0, explore: 0 },
          seen: {},
          change: 1,
          sent: 0,
        };
        trim(date);
        save();
      }
      return state.days[key];
    }

    function noteProfile(localId) {
      profileKey = String(localId || "");
      if (!profileKey) return "";
      if (!state.profiles[profileKey]) {
        state.profiles[profileKey] = uuid(random);
        save();
      }
      today();
      return state.profiles[profileKey];
    }

    // Joining a family can give a child on this phone the family's child id: same child, same row.
    function moveProfile(fromId, toId) {
      const own = state.profiles[fromId];
      if (!own || !toId || fromId === toId) return;
      if (!state.profiles[toId]) state.profiles[toId] = own;
      delete state.profiles[fromId];
      if (profileKey === fromId) profileKey = String(toId);
      save();
    }

    function setConsent(on) {
      state.choice = on ? "on" : "off";
      if (!on) state.days = {};
      save();
      if (on) {
        today();
        flush();
      }
    }

    // One more item of a kind. The same item twice in a day counts once. The item id stays on
    // this phone only, to tell repeats apart; it is never sent.
    function enqueue(event) {
      const kind = kindOf(event && event.category);
      if (!kind) return null;
      const day = today();
      if (!day) return null;
      const item = `${kind}:${String((event && event.itemId) || "").slice(0, 80)}`;
      if (day.seen[item]) return day.counts;
      day.seen[item] = 1;
      day.counts[kind] = Math.min(MAX_COUNT, (day.counts[kind] || 0) + 1);
      day.change += 1;
      save();
      return day.counts;
    }

    function post(body) {
      return Promise.resolve(fetchImpl(ENDPOINT, {
        method: "POST",
        headers: {
          apikey: API_KEY,
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(body),
      }));
    }

    // The scrambled numbers for this phone's family, or null (no family code, or it cannot tell now).
    function askFamily() {
      if (noFamily || !deps.family) return Promise.resolve(null);
      return Promise.resolve().then(() => deps.family()).then((got) => (got && got.family ? got : null)).catch(() => null);
    }

    function withFamily(day, home) {
      const report = toReport(day);
      if (!home) return Promise.resolve(report);
      report.p_family = home.family;
      const localId = Object.keys(state.profiles).find((key) => state.profiles[key] === day.profileId);
      if (!localId) return Promise.resolve(report);
      return Promise.resolve(home.child(localId)).then((child) => Object.assign(report, { p_child: child }));
    }

    function send(day, home) {
      const change = day.change;
      let family = home ? home.family : "";
      return withFamily(day, home).then((report) => post(report).then((response) => {
        // A server without the family numbers yet answers 404 (no such function): send the row without them.
        if (!(home && response && response.status === 404)) return response;
        noFamily = true;
        family = "";
        delete report.p_family;
        delete report.p_child;
        return post(report);
      }).then((response) => {
        // The same for a server without the english / taigi / math / explore columns:
        // send the four older counts so the row still goes out.
        if (response && response.status === 404) {
          const older = Object.assign({}, report);
          delete older.p_english;
          delete older.p_taigi;
          delete older.p_math;
          delete older.p_explore;
          return post(older);
        }
        return response;
      })).then((response) => {
        if (!(response && response.ok)) return false;
        day.sent = change;
        if (family) day.family = family;
        save();
        return true;
      });
    }

    // Sends every day row (today's and any earlier one that could not go out) that changed since
    // it was last sent, or that went out before this phone was in its family. Rows stay on the
    // phone when offline and go out on a later try.
    function flush() {
      if (!consented() || sending || !fetchImpl) return Promise.resolve(false);
      today();
      trim(taipeiDate(now()));
      sending = true;
      return askFamily().then((home) => {
        const waiting = Object.keys(state.days)
          .map((key) => state.days[key])
          .filter((day) => day && (day.sent !== day.change || (home && day.family !== home.family)))
          .sort((a, b) => String(a.date).localeCompare(String(b.date)));
        if (!waiting.length) return false;
        let ok = true;
        // After a 404 the rest go without the family numbers, and only if their counts are new.
        return waiting.reduce((chain, day) => chain.then(() => {
          if (!ok || (noFamily && day.sent === day.change)) return null;
          return send(day, noFamily ? null : home).then((done) => { ok = done; });
        }), Promise.resolve()).then(() => ok);
      }).then((ok) => {
        sending = false;
        return ok;
      }, () => {
        sending = false;
        return false;
      });
    }

    function install(events) {
      if (events && events.setDeliver) events.setDeliver((event) => enqueue(event));
    }

    return {
      endpoint: ENDPOINT,
      setConsent,
      consented,
      choice: () => state.choice,
      noteProfile,
      moveProfile,
      enqueue,
      flush,
      install,
      days: () => Object.keys(state.days).map((key) => toReport(state.days[key])),
      deviceId: () => state.deviceId,
    };
  }

  return {
    ENDPOINT,
    API_KEY,
    VERSION,
    KINDS,
    uuid,
    taipeiDate,
    kindOf,
    toReport,
    createAnalytics,
  };
});
