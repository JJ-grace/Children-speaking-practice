(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.analytics = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const ENDPOINT = "https://txwludwjmknmowukiqyy.supabase.co/rest/v1/practice_events";
  const API_KEY = "sb_publishable_2JIo3-4mb5KcoQTZW4VZLg_CG6bsPw5";
  const VERSION = "1.0.0";
  const KEYS = ["device_id", "profile_id", "app_version", "item_id", "category", "target_sound", "attempt", "result", "correct", "round_type", "practice_date"];
  const CATEGORIES = ["articulation", "comprehension", "expression", "game"];
  const RESULTS = ["got-it", "close", "try", "none"];
  const SOUNDS = {
    zh: "ㄓ", ch: "ㄔ", sh: "ㄕ", r: "ㄖ", z: "ㄗ", c: "ㄘ", s: "ㄙ",
    j: "ㄐ", q: "ㄑ", x: "ㄒ", g: "ㄍ", k: "ㄎ", f: "ㄈ", h: "ㄏ",
    l: "ㄌ", n: "ㄋ", nasal: "ㄣ／ㄥ", tone: "聲調",
    p: "ㄆ", b: "ㄅ", m: "ㄇ", d: "ㄉ", t: "ㄊ",
  };

  function uuid(rng) {
    const random = typeof rng === "function" ? rng : Math.random;
    const bytes = Array.from({ length: 16 }, () => Math.floor(random() * 256));
    bytes[6] = (bytes[6] % 16) + 64;
    bytes[8] = (bytes[8] % 64) + 128;
    const hex = bytes.map((value) => value.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function taipeiHour(now) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Taipei",
      hour: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now || new Date());
    return parts.find((part) => part.type === "hour").value;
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

  function dateOk(practiceDate, today) {
    const a = dayNumber(practiceDate);
    const b = dayNumber(today);
    if (a == null || b == null) return false;
    return a >= b - 7 && a <= b + 1;
  }

  function soundOf(focus) {
    const raw = String(focus || "");
    if (!raw) return null;
    if (SOUNDS[raw]) return SOUNDS[raw];
    if (raw.length <= 16) return raw;
    return null;
  }

  function toRow(event, ctx) {
    const itemId = String((event && event.itemId) || "");
    if (!/^[A-Za-z0-9_.:-]{1,64}$/.test(itemId)) return null;
    const category = String((event && event.category) || "");
    if (!CATEGORIES.includes(category)) return null;
    const result = String((event && event.level) || "");
    if (!RESULTS.includes(result)) return null;
    const attempt = Math.max(1, Number(event && event.attempt) || 1);
    if (attempt > 10) return null;
    const today = ctx.today;
    const practiceDate = String((event && event.date) || today || "");
    if (!dateOk(practiceDate, today)) return null;
    const roundType = (event && (event.round > 0 || event.source === "extra")) ? "extra" : "daily";
    const row = {
      device_id: ctx.deviceId,
      profile_id: ctx.profileId,
      app_version: VERSION,
      item_id: itemId,
      category,
      target_sound: soundOf(event && event.focus),
      attempt,
      result,
      correct: result === "got-it",
      round_type: roundType,
      practice_date: practiceDate,
    };
    KEYS.forEach((key) => { if (!Object.prototype.hasOwnProperty.call(row, key)) row[key] = null; });
    return row;
  }

  function sameKeys(rows) {
    if (!rows.length) return true;
    const first = Object.keys(rows[0]).join("|");
    return rows.every((row) => Object.keys(row).join("|") === first && KEYS.every((key) => Object.prototype.hasOwnProperty.call(row, key)));
  }

  function createAnalytics(deps) {
    const storage = deps.storage;
    const fetchImpl = deps.fetch;
    const now = deps.now || (() => new Date());
    const random = deps.random || Math.random;
    const KEY = "bobo.analytics.v1";
    let profileKey = "";
    let sending = false;

    function load() {
      try {
        const raw = storage.getItem(KEY);
        const saved = raw ? JSON.parse(raw) : null;
        if (saved && typeof saved === "object") {
          saved.queue = Array.isArray(saved.queue) ? saved.queue : [];
          saved.profiles = saved.profiles && typeof saved.profiles === "object" ? saved.profiles : {};
          saved.consented = Boolean(saved.consented);
          saved.sentHour = saved.sentHour || "";
          saved.sentCount = Number(saved.sentCount) || 0;
          if (!saved.deviceId) saved.deviceId = uuid(random);
          return saved;
        }
      } catch (err) { /* keep a fresh box */ }
      return { consented: false, deviceId: uuid(random), profiles: {}, queue: [], sentHour: "", sentCount: 0 };
    }

    function save(state) {
      try { storage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* full storage stays silent */ }
    }

    let state = load();

    function noteProfile(localId) {
      profileKey = String(localId || "");
      if (!profileKey) return "";
      if (!state.profiles[profileKey]) {
        state.profiles[profileKey] = uuid(random);
        save(state);
      }
      return state.profiles[profileKey];
    }

    function setConsent(on) {
      state.consented = Boolean(on);
      if (!state.consented) state.queue = [];
      save(state);
      if (state.consented) flush();
    }

    function trim(today) {
      const todayNum = dayNumber(today);
      state.queue = state.queue.filter((item) => {
        const queued = dayNumber(String(item.queuedAt || "").slice(0, 10));
        const practice = dayNumber(item.row && item.row.practice_date);
        const stamp = practice == null ? queued : practice;
        return stamp != null && todayNum != null && stamp >= todayNum - 7;
      }).slice(-200);
    }

    function enqueue(event) {
      if (!state.consented || !profileKey) return null;
      const row = toRow(event, {
        deviceId: state.deviceId,
        profileId: state.profiles[profileKey],
        today: taipeiDate(now()),
      });
      if (!row || !state.profiles[profileKey]) return null;
      state.queue.push({ row, queuedAt: taipeiDate(now()) });
      trim(taipeiDate(now()));
      save(state);
      return row;
    }

    function flush() {
      if (!state.consented || sending || !fetchImpl) return Promise.resolve(false);
      const today = taipeiDate(now());
      trim(today);
      const hour = `${today}T${taipeiHour(now())}`;
      if (state.sentHour !== hour) {
        state.sentHour = hour;
        state.sentCount = 0;
      }
      const room = Math.max(0, 300 - state.sentCount);
      const batch = state.queue.slice(0, Math.min(20, room)).map((item) => item.row);
      if (!batch.length || !sameKeys(batch)) {
        save(state);
        return Promise.resolve(false);
      }
      sending = true;
      return Promise.resolve(fetchImpl(ENDPOINT, {
        method: "POST",
        headers: {
          apikey: API_KEY,
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(batch.length === 1 ? batch[0] : batch),
      })).then((response) => {
        sending = false;
        if (response && response.ok) {
          state.queue = state.queue.slice(batch.length);
          state.sentCount += batch.length;
          save(state);
          return true;
        }
        save(state);
        return false;
      }).catch(() => {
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
      consented: () => state.consented,
      noteProfile,
      enqueue,
      flush,
      install,
      queue: () => state.queue.map((item) => item.row),
      deviceId: () => state.deviceId,
    };
  }

  return {
    ENDPOINT,
    API_KEY,
    KEYS,
    uuid,
    taipeiDate,
    toRow,
    sameKeys,
    createAnalytics,
    soundOf,
  };
});
