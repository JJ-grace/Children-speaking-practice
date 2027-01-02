(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./history.js") : root.BOBO.history);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.store = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (historyApi) {
  const LEGACY = {
    rewards: "bobo.rewards.v1",
    daily: "bobo.daily.v1",
    history: "bobo.history.v1",
    meta: "bobo.meta.v1",
  };
  const BOOK = "bobo.profiles.v1";
  const AVATARS = ["🍊", "🌸", "⭐", "🐸", "🌙", "🍎", "🌈", "🐯"];
  const COLORS = ["#F4A261", "#E07A7A", "#3E8F78", "#5B8DEF", "#F0B429", "#C084FC", "#F28B82", "#7DCEA0"];
  const MAX_PROFILES = 4;

  function createStore(preferred) {
    let memoryMode = false;
    // What the phone would not save (storage full, or refused later on): kept until the page is closed, so that
    // what was just chosen is not read back as it was before.
    const unsaved = new Map();
    let db = null;
    let activeId = "";
    const listeners = [];
    let quiet = 0;

    // Sync (js/sync.js) listens here: every saved key and every cleared child.
    function notify(change) {
      if (quiet) return;
      listeners.forEach((fn) => { try { fn(change); } catch (err) { /* a listener never breaks saving */ } });
    }

    function backend() {
      if (db) return db;
      const tryUse = (box) => {
        box.setItem("bobo.probe", "1");
        box.removeItem("bobo.probe");
        return box;
      };
      if (preferred) {
        try {
          db = tryUse(preferred);
          return db;
        } catch (err) {
          memoryMode = true;
        }
      }
      try {
        if (typeof localStorage === "undefined") throw new Error("no storage");
        db = tryUse(localStorage);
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
        const raw = unsaved.has(key) ? unsaved.get(key) : backend().getItem(key);
        if (!raw) return fallback;
        return JSON.parse(raw);
      } catch (err) {
        memoryMode = true;
        return fallback;
      }
    }

    function write(key, value) {
      const text = JSON.stringify(value);
      try {
        backend().setItem(key, text);
        unsaved.delete(key);
      } catch (err) {
        memoryMode = true;
        unsaved.set(key, text);
      }
      notify({ type: "write", key });
    }

    function remove(key) {
      unsaved.delete(key);
      try { backend().removeItem(key); } catch (err) { memoryMode = true; }
      notify({ type: "remove", key });
    }

    function slot(kind, id) {
      return `bobo.${kind}.v1.${id || activeId}`;
    }

    function makeId() {
      return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    }

    function defaultRewards() {
      return {
        xp: 0,
        stickers: [],
        stuck: [],
        shiny: [],
        shinyStuck: [],
        stickerPages: [],
        granted: {},
        levelCelebrated: 1,
        outfit: "", // before js/wear.js; an older version still writes it
        wear: {},
        ownedOutfits: [],
        stamps: [],
        streak: 0,
        lastStamp: "",
        openedTreasure: "",
        basket: {},
        fullness: 1,
        babyFull: {},
        giftMade: {},
        giftOpen: {},
        giftCoins: {},
        care: 0,
        gameDate: "",
        gamePlays: 0,
        coins: 0,
        coinsEarned: 0,
        coinsSpent: 0,
        capsules: [],
        decor: "",
        furniture: [],
        placed: {},
        rooms: [],
        room: "home",
        eggs: [],
        eggCare: {},
        hatched: [],
        friends: [],
        petHome: {},
        playTime: {},
        score: {},
      };
    }

    function plainCounts(box) {
      const out = {};
      if (!box || typeof box !== "object" || Array.isArray(box)) return out;
      Object.keys(box).forEach((key) => {
        const n = Math.max(0, Math.floor(Number(box[key]) || 0));
        if (n) out[key] = n;
      });
      return out;
    }

    function plainMap(box) {
      const out = {};
      if (!box || typeof box !== "object" || Array.isArray(box)) return out;
      Object.keys(box).forEach((key) => { if (typeof box[key] === "string") out[key] = box[key]; });
      return out;
    }

    // Hearts of each baby. A 0 is kept: it says "eaten, then started again", and in 家庭同步 it
    // must win over the other phone's older hearts.
    function heartMap(box) {
      const out = {};
      if (!box || typeof box !== "object" || Array.isArray(box)) return out;
      Object.keys(box).forEach((key) => { out[key] = Math.max(0, Math.min(3, Math.floor(Number(box[key]) || 0))); });
      return out;
    }

    function normalizeRewards(saved) {
      const base = defaultRewards();
      const raw = saved || {};
      return {
        xp: Number(raw.xp) || 0,
        stickers: Array.isArray(raw.stickers) ? raw.stickers : [],
        // The sticker book is gone (2026-12-28). These five are only kept, so that a phone of the family
        // with an older version still finds its book as it was.
        stuck: Array.isArray(raw.stuck) ? raw.stuck : (Array.isArray(raw.stickers) ? raw.stickers.slice() : []),
        shiny: Array.isArray(raw.shiny) ? raw.shiny.filter((id) => typeof id === "string") : [],
        shinyStuck: Array.isArray(raw.shinyStuck) ? raw.shinyStuck.filter((id) => typeof id === "string") : [],
        stickerPages: Array.isArray(raw.stickerPages) ? raw.stickerPages.filter((id) => typeof id === "string") : [],
        granted: raw.granted && typeof raw.granted === "object" ? raw.granted : {},
        levelCelebrated: Number(raw.levelCelebrated) || 1,
        outfit: typeof raw.outfit === "string" ? raw.outfit : base.outfit,
        wear: plainMap(raw.wear), // what each pet has on, by pet and place (js/wear.js)
        toyAt: plainMap(raw.toyAt), // which toy of the 扭蛋機 stands out in each place (js/toys.js)
        ownedOutfits: Array.isArray(raw.ownedOutfits) ? raw.ownedOutfits : [],
        stamps: Array.isArray(raw.stamps) ? raw.stamps : [],
        streak: Number(raw.streak) || 0,
        lastStamp: typeof raw.lastStamp === "string" ? raw.lastStamp : "",
        openedTreasure: typeof raw.openedTreasure === "string" ? raw.openedTreasure : "",
        basket: raw.basket && typeof raw.basket === "object" ? raw.basket : {},
        fullness: raw.fullness == null ? 1 : Math.max(0, Math.min(3, Number(raw.fullness) || 0)),
        babyFull: heartMap(raw.babyFull),
        giftMade: plainCounts(raw.giftMade),
        giftOpen: plainCounts(raw.giftOpen),
        giftCoins: plainCounts(raw.giftCoins),
        care: Number(raw.care) || 0,
        gameDate: typeof raw.gameDate === "string" ? raw.gameDate : "",
        gamePlays: Number(raw.gamePlays) || 0,
        coins: Math.max(0, Number(raw.coins) || 0),
        coinsEarned: Math.max(0, Number(raw.coinsEarned) || 0),
        coinsSpent: Math.max(0, Number(raw.coinsSpent) || 0),
        capsules: Array.isArray(raw.capsules) ? raw.capsules.filter((id) => typeof id === "string") : [],
        decor: typeof raw.decor === "string" ? raw.decor : "",
        furniture: Array.isArray(raw.furniture) ? raw.furniture.filter((id) => typeof id === "string") : [],
        placed: raw.placed && typeof raw.placed === "object" && !Array.isArray(raw.placed) ? Object.assign({}, raw.placed) : {},
        rooms: Array.isArray(raw.rooms) ? raw.rooms.filter((id) => typeof id === "string") : [],
        room: typeof raw.room === "string" && raw.room ? raw.room : "home",
        eggs: Array.isArray(raw.eggs) ? raw.eggs.filter((id) => typeof id === "string") : [],
        eggCare: plainCounts(raw.eggCare),
        hatched: Array.isArray(raw.hatched) ? raw.hatched.filter((id) => typeof id === "string") : [],
        friends: Array.isArray(raw.friends) ? raw.friends.filter((id) => typeof id === "string") : [], // js/eggs.js
        petHome: plainMap(raw.petHome),
        playTime: plainCounts(raw.playTime), // seconds played, by day (js/play-time.js)
        score: plainCounts(raw.score), // questions answered, by day, subject and level (js/score.js)
      };
    }

    function book() {
      const saved = read(BOOK, null);
      if (!saved || !Array.isArray(saved.profiles)) return { activeId: "", profiles: [] };
      // The colour goes into a style on the page, so anything that is not a plain colour is replaced.
      const profiles = saved.profiles.map((item) => (item && item.color && !/^#[0-9a-f]{6}$/i.test(item.color)
        ? Object.assign({}, item, { color: COLORS[0] }) : item));
      return { activeId: saved.activeId || "", profiles };
    }

    function saveBook(next) {
      write(BOOK, next);
      activeId = next.activeId && next.profiles.some((item) => item.id === next.activeId) ? next.activeId : "";
    }

    function ensureProfiles() {
      const existing = read(BOOK, null);
      if (existing && Array.isArray(existing.profiles)) {
        saveBook({
          activeId: existing.activeId || "",
          profiles: existing.profiles.filter((item) => item && item.id),
        });
        return book();
      }
      const legacy = {
        rewards: read(LEGACY.rewards, null),
        daily: read(LEGACY.daily, null),
        history: read(LEGACY.history, null),
        meta: read(LEGACY.meta, null),
      };
      const hasLegacy = legacy.rewards || legacy.daily || (Array.isArray(legacy.history) && legacy.history.length) || legacy.meta;
      if (!hasLegacy) {
        saveBook({ activeId: "", profiles: [] });
        return book();
      }
      const profile = {
        id: makeId(),
        name: "小朋友",
        avatar: AVATARS[0],
        color: COLORS[0],
      };
      if (legacy.rewards) write(slot("rewards", profile.id), legacy.rewards);
      if (legacy.daily) write(slot("daily", profile.id), legacy.daily);
      if (Array.isArray(legacy.history)) write(slot("history", profile.id), legacy.history);
      if (legacy.meta) write(slot("meta", profile.id), legacy.meta);
      Object.keys(LEGACY).forEach((kind) => remove(LEGACY[kind]));
      saveBook({ activeId: profile.id, profiles: [profile] });
      return book();
    }

    function listProfiles() {
      return book().profiles.slice();
    }

    function addProfile(name, avatar) {
      const current = book();
      if (current.profiles.length >= MAX_PROFILES) return null;
      const index = current.profiles.length;
      const profile = {
        id: makeId(),
        name: String(name || "").trim().slice(0, 6) || "小朋友",
        avatar: avatar || AVATARS[index % AVATARS.length],
        color: COLORS[index % COLORS.length],
      };
      current.profiles.push(profile);
      saveBook(current);
      return profile;
    }

    function renameProfile(id, name) {
      const current = book();
      const profile = current.profiles.find((item) => item.id === id);
      if (!profile) return null;
      const next = String(name || "").trim().slice(0, 6);
      if (next) profile.name = next;
      saveBook(current);
      return profile;
    }

    // The first friend of a child, also of one who is not playing now ("" before one is picked).
    function petOf(id) {
      const meta = read(slot("meta", id), null);
      return meta && typeof meta.petId === "string" ? meta.petId : "";
    }

    // The friend this child picked; the child then starts at home. avatar: an emoji of the friend. The app
    // shows its face instead (js/faces.js); the emoji is for a phone of the family with an older version.
    function givePet(id, petId, avatar) {
      const current = book();
      const profile = current.profiles.find((item) => item.id === id);
      if (!profile) return;
      profile.avatar = avatar;
      saveBook(current);
      write(slot("meta", id), Object.assign({}, read(slot("meta", id), null), { petId, petChosen: true, helloSeen: true }));
    }

    function deleteProfile(id) {
      ["rewards", "daily", "history", "meta", "pause"].forEach((kind) => remove(slot(kind, id)));
      const current = book();
      current.profiles = current.profiles.filter((item) => item.id !== id);
      if (current.activeId === id) current.activeId = current.profiles[0] ? current.profiles[0].id : "";
      saveBook(current);
      return book();
    }

    function setActive(id) {
      const current = book();
      if (!current.profiles.some((item) => item.id === id)) return false;
      current.activeId = id;
      saveBook(current);
      return true;
    }

    function activeProfile() {
      return book().profiles.find((item) => item.id === activeId) || null;
    }

    function loadRewards() {
      if (!activeId) return defaultRewards();
      return normalizeRewards(read(slot("rewards"), null));
    }

    function saveRewards(rewards) {
      if (!activeId) return;
      write(slot("rewards"), rewards);
    }

    function loadDaily() {
      if (!activeId) return null;
      return read(slot("daily"), null);
    }

    function saveDaily(plan) {
      if (!activeId) return;
      write(slot("daily"), plan);
    }

    function loadHistory() {
      if (!activeId) return [];
      const rows = read(slot("history"), []);
      return Array.isArray(rows) ? rows : [];
    }

    function saveHistory(rows) {
      if (!activeId) return;
      write(slot("history"), historyApi.keep(rows, Date.now()));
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
      const raw = (!activeId ? null : read(slot("meta"), null)) || {};
      const saved = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
      // Fields not listed below (a new unit's progress, such as 學台語's meta.taigi) are kept as
      // they were saved, so reading the settings never drops a unit's record.
      return Object.assign({}, saved, {
        helloSeen: Boolean(saved.helloSeen),
        focusMode: saved.focusMode === "pick" ? "pick" : "auto",
        focusSounds: Array.isArray(saved.focusSounds) ? saved.focusSounds.filter(Boolean) : [],
        petId: typeof saved.petId === "string" ? saved.petId : "",
        petName: typeof saved.petName === "string" ? saved.petName : "",
        petChosen: Boolean(saved.petChosen),
        gameLimit: [3, 5, 10, 0].includes(saved.gameLimit) ? saved.gameLimit : 5,
        parentTab: saved.parentTab === "settings" ? "settings" : "report",
        // Not used since 2026-12-26 (always listens by itself); kept as a parent left it. So is gameLimit.
        autoListen: saved.autoListen !== false,
        // 4 was 挑戰, now part of 困難 (3). A phone with an older version can still send it.
        listenLevel: saved.listenLevel === 4 ? 3 : [0, 1, 2, 3].includes(saved.listenLevel) ? saved.listenLevel : 0,
        speakLevel: [0, 1, 2, 3].includes(saved.speakLevel) ? saved.speakLevel : 0,
        // 認識注音: best stars per group ({ "zy-1": 3 }).
        zhuyin: saved.zhuyin && typeof saved.zhuyin === "object" && !Array.isArray(saved.zhuyin) ? saved.zhuyin : {},
        // 認識注音's level the child picked before levels moved to 家長 (where 自動 starts), and
        // the best stars of 中等 and 困難.
        zhuyinLevel: [1, 2, 3].includes(saved.zhuyinLevel) ? saved.zhuyinLevel : 1,
        zhuyin2: saved.zhuyin2 && typeof saved.zhuyin2 === "object" && !Array.isArray(saved.zhuyin2) ? saved.zhuyin2 : {},
        zhuyin3: saved.zhuyin3 && typeof saved.zhuyin3 === "object" && !Array.isArray(saved.zhuyin3) ? saved.zhuyin3 : {},
        // 認識注音's level set by a parent (0 自動, 1–3), the level 自動 is at, and the last rounds'
        // first-try counts it goes by ({ level, right, total }).
        zhuyinLevelPick: [0, 1, 2, 3].includes(saved.zhuyinLevelPick) ? saved.zhuyinLevelPick : 0,
        zhuyinAuto: [1, 2, 3].includes(saved.zhuyinAuto) ? saved.zhuyinAuto : 0,
        zhuyinRounds: Array.isArray(saved.zhuyinRounds) ? saved.zhuyinRounds.filter((row) => row && [1, 2, 3].includes(row.level)
          && Number.isFinite(row.right) && Number.isFinite(row.total)).slice(-10) : [],
        // Symbols the child has said alone in 認識注音 (new rounds lean toward the others).
        zhuyinKnown: Array.isArray(saved.zhuyinKnown) ? saved.zhuyinKnown.filter((sym) => typeof sym === "string").slice(0, 60) : [],
        // Picture words 認識注音 asked lately (keys, oldest first), so new rounds ask others.
        zhuyinWords: Array.isArray(saved.zhuyinWords) ? saved.zhuyinWords.filter((key) => typeof key === "string").slice(-200) : [],
        // 學英文, like 認識注音: the level a parent set (0 自動, 1–3), the level 自動 is at, the last
        // rounds' first-try counts, the letters said alone, and the picture words asked lately.
        englishLevelPick: [0, 1, 2, 3].includes(saved.englishLevelPick) ? saved.englishLevelPick : 0,
        englishAuto: [1, 2, 3].includes(saved.englishAuto) ? saved.englishAuto : 0,
        englishRounds: Array.isArray(saved.englishRounds) ? saved.englishRounds.filter((row) => row && [1, 2, 3].includes(row.level)
          && Number.isFinite(row.right) && Number.isFinite(row.total)).slice(-10) : [],
        englishKnown: Array.isArray(saved.englishKnown) ? saved.englishKnown.filter((sym) => typeof sym === "string").slice(0, 300) : [],
        // Letters and numbers take turns: the deck of the next round that is not words. Every other round
        // is words, the first one too (englishWords is true when the next one is).
        englishNext: saved.englishNext === "numbers" ? "numbers" : "letters",
        englishWords: saved.englishWords !== false,
        // The games of 學英文 (js/stack.js): whether the last round was one, how many there were, who came last, and the one
        // left halfway today.
        englishStack: saved.englishStack && typeof saved.englishStack === "object" && !Array.isArray(saved.englishStack) ? saved.englishStack : {},
        // The words, letters and numbers met in a round (new rounds go on in ABC and 1–10 order).
        englishMet: Array.isArray(saved.englishMet) ? saved.englishMet.filter((sym) => typeof sym === "string").slice(0, 300) : [],
        // 學台語: the cards each deck has met and the deck of the next round (taigi.cleanProgress).
        taigi: saved.taigi && typeof saved.taigi === "object" && !Array.isArray(saved.taigi) ? saved.taigi : {},
        // 動物疊羅漢 of 學台語 (js/taigi-tower.js): who asked last, the animals of the last one, and the one left halfway today.
        taigiStack: saved.taigiStack && typeof saved.taigiStack === "object" && !Array.isArray(saved.taigiStack) ? saved.taigiStack : {},
        // When each word was last asked, per unit and in the small games (js/played.js).
        played: saved.played && typeof saved.played === "object" && !Array.isArray(saved.played) ? saved.played : {},
        // 胡說機 (js/silly.js): the plays this child has seen, for the album.
        sillySeen: Array.isArray(saved.sillySeen) ? saved.sillySeen.filter((id) => typeof id === "string").slice(0, 200) : [],
        // 變身泡泡機 (js/bubble.js): the pets this child has made, 「banana+star」, for the album.
        bubbleSeen: Array.isArray(saved.bubbleSeen) ? saved.bubbleSeen.filter((id) => typeof id === "string").slice(0, 100) : [],
        // The small games finished once: their rules are not said again at the start.
        gamesKnown: Array.isArray(saved.gamesKnown) ? saved.gamesKnown.filter((id) => typeof id === "string").slice(0, 60) : [],
        // 學台語's level, like 學英文's: a parent's pick (0 自動, 1–3), where 自動 is, the last rounds.
        taigiLevelPick: [0, 1, 2, 3].includes(saved.taigiLevelPick) ? saved.taigiLevelPick : 0,
        taigiAuto: [1, 2, 3].includes(saved.taigiAuto) ? saved.taigiAuto : 0,
        taigiRounds: Array.isArray(saved.taigiRounds) ? saved.taigiRounds.filter((row) => row && [1, 2, 3].includes(row.level)
          && Number.isFinite(row.right) && Number.isFinite(row.total)).slice(-10) : [],
        // 學數學, the same way, with the numbers and ideas met and the ones right at the first try,
        // and the kind of question whose turn it is at 簡單 (js/math.js).
        mathLevelPick: [0, 1, 2, 3].includes(saved.mathLevelPick) ? saved.mathLevelPick : 0,
        mathAuto: [1, 2, 3].includes(saved.mathAuto) ? saved.mathAuto : 0,
        mathRounds: Array.isArray(saved.mathRounds) ? saved.mathRounds.filter((row) => row && [1, 2, 3].includes(row.level)
          && Number.isFinite(row.right) && Number.isFinite(row.total)).slice(-10) : [],
        mathMet: Array.isArray(saved.mathMet) ? saved.mathMet.filter((key) => typeof key === "string").slice(0, 200) : [],
        mathKnown: Array.isArray(saved.mathKnown) ? saved.mathKnown.filter((key) => typeof key === "string").slice(0, 200) : [],
        // Any kind: a round of one that is not there (any more) starts with 數一數 (js/math.js, DECKS).
        mathNext: typeof saved.mathNext === "string" && /^[a-z]{1,16}$/.test(saved.mathNext) ? saved.mathNext : "count",
        // 小小探險家, the same way: the questions seen, and the ones guessed right (js/explore.js). Room for far more
        // than there are: a list cut short forgets what the child has seen.
        exploreLevelPick: [0, 1, 2, 3].includes(saved.exploreLevelPick) ? saved.exploreLevelPick : 0,
        exploreAuto: [1, 2, 3].includes(saved.exploreAuto) ? saved.exploreAuto : 0,
        exploreRounds: Array.isArray(saved.exploreRounds) ? saved.exploreRounds.filter((row) => row && [1, 2, 3].includes(row.level)
          && Number.isFinite(row.right) && Number.isFinite(row.total)).slice(-10) : [],
        exploreMet: Array.isArray(saved.exploreMet) ? saved.exploreMet.filter((key) => typeof key === "string").slice(0, 4000) : [],
        exploreKnown: Array.isArray(saved.exploreKnown) ? saved.exploreKnown.filter((key) => typeof key === "string").slice(0, 4000) : [],
      });
    }

    function saveMeta(meta) {
      if (!activeId) return;
      write(slot("meta"), meta);
    }

    // "asrcheck" here and below: tries saved by a parent page that was taken out on 2026-12-25.
    // Nothing reads them any more; they only have to go when the child's record goes.
    // "pause": the rest and the time not yet in rewards (js/play-time.js); js/sync.js shares them in a document of its own.
    function clearAll() {
      if (!activeId) return;
      ["rewards", "daily", "history", "meta", "asrcheck", "pause"].forEach((kind) => remove(slot(kind)));
      notify({ type: "clear", profileId: activeId });
    }

    function isMemory() { return memoryMode; }

    // ---- for js/sync.js ----
    function onChange(fn) { if (typeof fn === "function") listeners.push(fn); }

    // Writes made by sync itself do not count as local changes.
    function silently(fn) {
      quiet += 1;
      try { return fn(); } finally { quiet -= 1; }
    }

    function slotKey(kind, id) { return slot(kind, id); }
    function readRaw(key) { return read(key, null); }
    function writeRaw(key, value) { write(key, value); }
    function removeRaw(key) { remove(key); }
    function rawBook() { return book(); }

    // Replace the list of children (keeps which child this device is using, if it is still there).
    function replaceProfiles(profiles) {
      const current = book();
      saveBook({ activeId: current.activeId, profiles: (profiles || []).filter((item) => item && item.id) });
      return book();
    }

    // Move one child's data to a new id (used when a child here is the same child as one in the family).
    function moveProfile(fromId, toId) {
      if (!fromId || !toId || fromId === toId) return false;
      ["rewards", "daily", "history", "meta", "asrcheck", "pause"].forEach((kind) => {
        const value = read(slot(kind, fromId), null);
        if (value != null) write(slot(kind, toId), value);
        remove(slot(kind, fromId));
      });
      const current = book();
      current.profiles = current.profiles.map((item) => (item.id === fromId ? Object.assign({}, item, { id: toId }) : item));
      if (current.activeId === fromId) current.activeId = toId;
      saveBook(current);
      return true;
    }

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
      ensureProfiles,
      listProfiles,
      addProfile,
      renameProfile,
      petOf,
      givePet,
      deleteProfile,
      setActive,
      activeProfile,
      MAX_PROFILES,
      AVATARS,
      COLORS,
      BOOK,
      onChange,
      silently,
      slotKey,
      readRaw,
      writeRaw,
      removeRaw,
      rawBook,
      replaceProfiles,
      moveProfile,
      normalizeRewards,
    };
  }

  const api = createStore(null);
  api.createStore = createStore;
  return api;
});
