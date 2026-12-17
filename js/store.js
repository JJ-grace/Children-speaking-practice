(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.store = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const KEY = {
    rewards: "bobo.rewards.v1",
    daily: "bobo.daily.v1",
    history: "bobo.history.v1",
    meta: "bobo.meta.v1",
  };

  let memoryMode = false;
  let db = null;

  function backend() {
    if (db) return db;
    try {
      if (typeof localStorage === "undefined") throw new Error("no storage");
      localStorage.setItem("bobo.probe", "1");
      localStorage.removeItem("bobo.probe");
      db = localStorage;
    } catch (err) {
      memoryMode = true;
      const bag = {};
      db = {
        getItem(key) { return Object.prototype.hasOwnProperty.call(bag, key) ? bag[key] : null; },
        setItem(key, value) { bag[key] = String(value); },
        removeItem(key) { delete bag[key]; },
      };
    }
    return db;
  }

  function read(key, fallback) {
    try {
      const raw = backend().getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      memoryMode = true;
      return fallback;
    }
  }

  function write(key, value) {
    try {
      backend().setItem(key, JSON.stringify(value));
    } catch (err) {
      memoryMode = true;
    }
  }

  function defaultRewards() {
    return {
      xp: 0,
      stickers: [],
      granted: {},
      levelCelebrated: 1,
      outfit: "",
      ownedOutfits: [],
      stamps: [],
      streak: 0,
      lastStamp: "",
      openedTreasure: "",
      basket: {},
      fullness: 1,
      care: 0,
      gameDate: "",
      gamePlays: 0,
    };
  }

  function loadRewards() {
    const saved = read(KEY.rewards, null) || {};
    const base = defaultRewards();
    return {
      xp: Number(saved.xp) || 0,
      stickers: Array.isArray(saved.stickers) ? saved.stickers : [],
      granted: saved.granted && typeof saved.granted === "object" ? saved.granted : {},
      levelCelebrated: Number(saved.levelCelebrated) || 1,
      outfit: typeof saved.outfit === "string" ? saved.outfit : base.outfit,
      ownedOutfits: Array.isArray(saved.ownedOutfits) ? saved.ownedOutfits : [],
      stamps: Array.isArray(saved.stamps) ? saved.stamps : [],
      streak: Number(saved.streak) || 0,
      lastStamp: typeof saved.lastStamp === "string" ? saved.lastStamp : "",
      openedTreasure: typeof saved.openedTreasure === "string" ? saved.openedTreasure : "",
      basket: saved.basket && typeof saved.basket === "object" ? saved.basket : {},
      fullness: saved.fullness == null ? 1 : Math.max(0, Math.min(3, Number(saved.fullness) || 0)),
      care: Number(saved.care) || 0,
      gameDate: typeof saved.gameDate === "string" ? saved.gameDate : "",
      gamePlays: Number(saved.gamePlays) || 0,
    };
  }

  function saveRewards(rewards) { write(KEY.rewards, rewards); }

  function loadDaily() { return read(KEY.daily, null); }
  function saveDaily(plan) { write(KEY.daily, plan); }

  function loadHistory() {
    const rows = read(KEY.history, []);
    return Array.isArray(rows) ? rows : [];
  }

  function saveHistory(rows) { write(KEY.history, rows.slice(0, 200)); }

  function makeId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function addHistory(entry) {
    const rows = loadHistory();
    const record = Object.assign({ id: makeId() }, entry);
    rows.unshift(record);
    saveHistory(rows);
    return record;
  }

  function updateHistory(id, patch) {
    const rows = loadHistory();
    const next = rows.map((row) => (row.id === id ? Object.assign({}, row, patch) : row));
    saveHistory(next);
    return next.find((row) => row.id === id) || null;
  }

  function loadMeta() {
    const saved = read(KEY.meta, null) || {};
    return {
      helloSeen: Boolean(saved.helloSeen),
      focusMode: saved.focusMode === "pick" ? "pick" : "auto",
      focusSounds: Array.isArray(saved.focusSounds) ? saved.focusSounds.filter(Boolean) : [],
      petId: typeof saved.petId === "string" ? saved.petId : "",
      petName: typeof saved.petName === "string" ? saved.petName : "",
      petChosen: Boolean(saved.petChosen),
    };
  }

  function saveMeta(meta) { write(KEY.meta, meta); }

  function clearAll() {
    const box = backend();
    Object.keys(KEY).forEach((name) => box.removeItem(KEY[name]));
  }

  function isMemory() { return memoryMode; }

  return {
    loadRewards,
    saveRewards,
    loadDaily,
    saveDaily,
    loadHistory,
    addHistory,
    updateHistory,
    loadMeta,
    saveMeta,
    clearAll,
    isMemory,
    defaultRewards,
  };
});
