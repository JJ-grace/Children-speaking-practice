(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.analytics = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 匿名使用摘要 (TY 2026-12-21: 預設打開，「不用送每題的細節」).
  // Each phone sends one row per child per day: a random phone id, a random child id, the date,
  // and how many items of each kind were done. No names, no words, no audio,
  // no time of day. The same row is updated when more is done that day.
  // Phones with a 家庭碼 add a scrambled family number and child number (js/sync.js usageId), so that
  // one family counts once (TY 2026-12-25: 「同一個家庭碼的算同一個家庭」). The code never goes along.
  //
  // 每題累計 (TY 2026-12-25, choosing 「每題記累計」 of two ways): for each question also two running
  // totals, how many times it was answered and how many times right at the first answer. Which
  // question, but not when, not what was said and not each answer. tally() and what follows.
  const ENDPOINT = "https://txwludwjmknmowukiqyy.supabase.co/rest/v1/rpc/usage_report";
  const ITEMS_ENDPOINT = "https://txwludwjmknmowukiqyy.supabase.co/rest/v1/rpc/usage_items_report";
  const API_KEY = "sb_publishable_2JIo3-4mb5KcoQTZW4VZLg_CG6bsPw5";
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
  const MAX_TALLY = 100000;
  const SEND_AT_ONCE = 500; // questions in one report; the rest follow in the next ones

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
      p_version: null, // not sent any more (TY, 2026-12-29); the database still has the column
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
    const bank = deps.bank || null; // js/question-bank.js: which questions there are
    const KEY = "bobo.analytics.v1";
    const TALLY_KEY = "bobo.tally.v1.";
    let profileKey = "";
    let sending = false;
    let noFamily = false; // this server does not know p_family yet: not tried again until the app reopens
    let noItems = false; // the same for the totals per question: they stay on the phone until then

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
            // The old per-question queue (saved.queue) is dropped: no single answer is sent now.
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

    // One more item of a kind. The same item twice in a day counts once. This item id stays on
    // the phone, to tell repeats apart.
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

    // ---------- 每題累計 ----------
    // One record per child on this phone, by the child's random number:
    //   { u: { unit: { question: [answered, right, part, waiting] } }, b: { unit: bank sizes sent } }
    // The numbers only grow, and the phone always sends its own totals as they stand, not what was
    // added: the server keeps the larger, so a report that goes out twice counts once. Two phones of
    // one child each have their own record, and the two are added up when they are read.
    // [0, 0] is a question met before the counting began, or asked but not answered.
    const tallies = {};

    function loadTally(profileId) {
      if (tallies[profileId]) return tallies[profileId];
      let saved = null;
      try { saved = JSON.parse(storage.getItem(TALLY_KEY + profileId) || "null"); } catch (err) { /* starts again */ }
      const isBox = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
      const tally = { u: isBox(saved) && isBox(saved.u) ? saved.u : {}, b: isBox(saved) && isBox(saved.b) ? saved.b : {} };
      // A question that got another level, or was taken out ("-"), is told to the server as well.
      Object.keys(tally.u).forEach((unit) => Object.keys(tally.u[unit]).forEach((id) => {
        const row = tally.u[unit][id];
        const part = (bank && bank.part(unit, id)) || "-";
        if (bank && row[2] !== part) { row[2] = part; row[3] = 1; }
      }));
      tallies[profileId] = tally;
      return tally;
    }

    function saveTally(profileId) {
      try { storage.setItem(TALLY_KEY + profileId, JSON.stringify(tallies[profileId])); } catch (err) { /* full storage stays silent */ }
    }

    // This child's row for a question; made when new. null: summary off, or not a question of the app.
    function tallyRow(unit, id) {
      if (!consented() || !profileKey || !state.profiles[profileKey] || !bank) return null;
      const part = bank.part(unit, id);
      if (!part) return null;
      const { u } = loadTally(state.profiles[profileKey]);
      if (!u[unit]) u[unit] = {};
      if (!Object.prototype.hasOwnProperty.call(u[unit], id)) u[unit][id] = [0, 0, part, 1];
      return u[unit][id];
    }

    // One question answered; right: at the first answer.
    function tally(unit, id, right) {
      const row = tallyRow(unit, id);
      if (!row) return null;
      row[0] = Math.min(MAX_TALLY, row[0] + 1);
      if (right) row[1] = Math.min(MAX_TALLY, row[1] + 1);
      row[3] = 1;
      saveTally(state.profiles[profileKey]);
      return row.slice(0, 2);
    }

    // Questions this child has met, without a count. met: { unit: [question, …] }.
    function met(lists) {
      let news = 0;
      Object.keys(lists || {}).forEach((unit) => lists[unit].forEach((id) => {
        const row = tallyRow(unit, id);
        if (row && row[3]) news += 1;
      }));
      if (news) saveTally(state.profiles[profileKey]);
      return news;
    }

    // The next report for a child: at most SEND_AT_ONCE questions that changed, and how many the
    // bank of each unit has (again when it has grown). null: nothing new.
    function itemsReport(profileId) {
      const box = loadTally(profileId);
      const items = {};
      const banks = {};
      let count = 0;
      Object.keys(box.u).forEach((unit) => {
        const sizes = bank.sizes(unit);
        const rows = Object.keys(box.u[unit]).filter((id) => box.u[unit][id][3]).slice(0, SEND_AT_ONCE - count);
        if (!rows.length && box.b[unit] === JSON.stringify(sizes)) return;
        items[unit] = {};
        rows.forEach((id) => { items[unit][id] = box.u[unit][id].slice(0, 3); });
        banks[unit] = sizes;
        count += rows.length;
      });
      return Object.keys(items).length ? { p_device: state.deviceId, p_profile: profileId, p_items: items, p_bank: banks } : null;
    }

    // Sends what changed since last time. A child goes only after a daily row of theirs did: the
    // server takes totals for a phone and child it knows, and the daily row says whose they are.
    function flushItems() {
      if (!bank || noItems || !consented()) return Promise.resolve(false);
      const known = new Set(Object.values(state.days).filter((day) => day && day.sent > 0).map((day) => day.profileId));
      const next = (sentAny) => {
        const profileId = Array.from(known).find((id) => itemsReport(id));
        if (!profileId || !consented()) return Promise.resolve(sentAny);
        const report = itemsReport(profileId);
        return post(report, ITEMS_ENDPOINT).then((response) => {
          // No such function yet (404), or not taken: the totals wait here until the app reopens.
          if (!(response && response.ok)) { noItems = true; return sentAny; }
          const box = loadTally(profileId);
          Object.keys(report.p_items).forEach((unit) => {
            Object.keys(report.p_items[unit]).forEach((id) => {
              const row = box.u[unit][id];
              // Answered again while the report was on its way: it goes once more.
              if (row && row.slice(0, 3).join() === report.p_items[unit][id].join()) row.length = 3;
            });
            box.b[unit] = JSON.stringify(report.p_bank[unit]);
          });
          saveTally(profileId);
          return next(true);
        });
      };
      return next(false).catch(() => false);
    }

    function post(body, endpoint) {
      return Promise.resolve(fetchImpl(endpoint || ENDPOINT, {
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
      }).then((ok) => flushItems().then(() => ok)).then((ok) => {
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
      itemsEndpoint: ITEMS_ENDPOINT,
      setConsent,
      consented,
      choice: () => state.choice,
      noteProfile,
      moveProfile,
      enqueue,
      tally,
      met,
      flush,
      install,
      days: () => Object.keys(state.days).map((key) => toReport(state.days[key])),
      deviceId: () => state.deviceId,
    };
  }

  return {
    ENDPOINT,
    ITEMS_ENDPOINT,
    API_KEY,
    KINDS,
    uuid,
    taipeiDate,
    kindOf,
    toReport,
    createAnalytics,
  };
});
