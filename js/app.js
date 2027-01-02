(function () {
  if (typeof document === "undefined") return;

  const data = window.BOBO.data;
  const judgeApi = window.BOBO.judge;
  const store = window.BOBO.store;
  const daily = window.BOBO.daily;
  const speech = window.BOBO.speech;
  const chimesApi = window.BOBO.chimes;
  const slowApi = window.BOBO.slow;
  const mascot = window.BOBO.mascot;
  const icons = window.BOBO.icons;
  const furnitureArt = window.BOBO.furnitureArt;
  const playTime = window.BOBO.playTime;
  const playTimeArt = window.BOBO.playTimeArt;

  const XP_EFFORT = 4;
  const XP_BONUS = 2;
  const XP_TASK = 15;

  const FAIL_CHILD = {
    "not-allowed": "波波現在聽不到麥克風。請爸爸媽媽幫忙聽一聽。",
    unsupported: "波波現在聽不到麥克風。請爸爸媽媽幫忙聽一聽。",
    "service-not-allowed": "波波現在聽不到麥克風。請爸爸媽媽幫忙聽一聽。",
    network: "波波這次沒聽清楚。可以再試，或請爸爸媽媽聽。",
    "no-speech": "波波還沒聽到，再按一次說給我聽！",
    timeout: "波波還沒聽到，再按一次說給我聽！",
    "audio-capture": "找不到麥克風。請爸爸媽媽幫忙聽一聽。",
    "language-not-supported": "這支手機還不能聽台灣中文。請爸爸媽媽幫忙聽一聽。",
    "start-failed": "波波現在聽不到麥克風。請爸爸媽媽幫忙聽一聽。",
  };
  const OPEN_PARENT = new Set([
    "not-allowed",
    "unsupported",
    "service-not-allowed",
    "audio-capture",
    "language-not-supported",
    "start-failed",
  ]);

  const S = {
    route: "home",
    plan: null,
    rewards: null,
    meta: null,
    session: null,
    storyId: null,
    storyPage: 0,
    groupId: null,
    historyFilter: "all",
    restAsk: false,
    voiceStatus: "pending",
    voiceNote: "",
    memory: false,
  };

  let audioCtx = null;
  // The microphone as the child sees it (askThenListen, openMic, micSlot):
  // idle: 「我來說」; ask: the pet is still asking, an ear; opening: the phone is getting ready;
  // live: it is really recording, the big yellow microphone; heard: the child's voice came in.
  let mic = "idle";
  let micByTap = false;
  let micTurn = 0;
  // Auto-listen: a ticket that any tap or newer prompt invalidates, and the timers around it.
  let promptTicket = 0;
  let autoTimer = null;
  let modelTimer = null;
  let lsTimer = null;
  let zyTimer = null;
  let enTimer = null;
  let twTimer = null;
  let mtTimer = null;
  let swipedAt = 0; // when the picture in the shop was last swiped (ms), so that swipe is not also a tap
  const SELF_ADVANCE_DELAY = 700;
  const REWARD_DELAY = 1000;
  const SELF_RETRY_DELAY = 500;
  // 「我說完了」 comes this long after the first of the child's voice, so that a hurried tap while
  // they begin to talk does not land on it.
  const HEARD_DELAY = 600;
  // 認識注音 moves on quicker than the word practice (TY: 停頓太久), and has 下一題.
  const ZY_ADVANCE_DELAY = 500;

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));
  }

  const petsApi = window.BOBO.pets;
  const wearApi = window.BOBO.wear;
  const facesApi = window.BOBO.faces;
  const setupArt = window.BOBO.setupArt;
  const placesApi = window.BOBO.places;
  const wearArt = window.BOBO.wearArt;
  const historyApi = window.BOBO.history;
  const flowApi = window.BOBO.flow;
  const findApi = window.BOBO.find;
  const eventsApi = window.BOBO.events;
  const reportApi = window.BOBO.report;
  const scoreApi = window.BOBO.score;
  const capsuleApi = window.BOBO.capsule;
  const toysApi = window.BOBO.toys;
  const toyPlay = window.BOBO.toyPlay;
  const capsuleMachine = window.BOBO.capsuleMachine;
  const eggsApi = window.BOBO.eggs;
  const friendsApi = window.BOBO.friends;
  const giftsApi = window.BOBO.gifts;
  const stampApi = window.BOBO.dayStamps;
  const napArt = window.BOBO.napArt;
  const eggArt = window.BOBO.eggArt;
  const storyTalk = window.BOBO.storyTalk;
  const zhuyinApi = window.BOBO.zhuyin;
  const houseApi = window.BOBO.zyHouse;
  const monsterApi = window.BOBO.zyMonster;
  const roadApi = window.BOBO.zyRoad;
  const toneApi = window.BOBO.zyTone;
  const traceApi = window.BOBO.trace;
  const traceJudge = window.BOBO.traceJudge;
  const lookApi = window.BOBO.zyLook;
  const linkApi = window.BOBO.link;
  const linkArt = window.BOBO.linkArt;
  const houseArt = window.BOBO.houseArt;
  const houseKinds = window.BOBO.houseKinds;
  const fireworksApi = window.BOBO.fireworks;
  const englishApi = window.BOBO.english;
  const stackApi = window.BOBO.stack;
  const stackArt = window.BOBO.stackArt;
  const bubbleApi = window.BOBO.bubble;
  const taigiApi = window.BOBO.taigi;
  const towerApi = window.BOBO.taigiTower;
  const marketApi = window.BOBO.taigiMarket;
  const twGames = window.BOBO.taigiGames;
  const mathApi = window.BOBO.math;
  const mathArt = window.BOBO.mathArt;
  const lifeArt = window.BOBO.mathTillArt;
  const mathGames = window.BOBO.mathTill;
  const mathShow = window.BOBO.mathShow;
  const exploreApi = window.BOBO.explore;
  const exploreArt = window.BOBO.exploreArt;
  const logicApi = window.BOBO.logicHard;
  const playedApi = window.BOBO.played;
  const wordGames = window.BOBO.wordGames;
  const molesApi = window.BOBO.moles;
  const bigApi = window.BOBO.big;
  const bankApi = window.BOBO.questionBank;
  const voicesApi = window.BOBO.voices;
  // A browser that refuses storage may throw as soon as it is asked for: then nothing is kept, and the app still opens.
  const phoneBox = (() => { try { return window.localStorage; } catch (err) { return null; } })();
  const analyticsApi = window.BOBO.analytics.createAnalytics({
    bank: bankApi.make({ data, zhuyin: zhuyinApi, house: houseApi, english: englishApi, taigi: taigiApi, math: mathApi, explore: exploreApi, moles: molesApi }),
    storage: phoneBox,
    fetch: (url, options) => window.fetch(url, options),
    family: () => (syncEngine ? syncEngine.usageFamily() : null),
  });
  analyticsApi.install(eventsApi);

  // 每題累計 (TY, 2026-12-25): answered how many times, right at the first answer how many times.
  // Every unit comes here at each answer, and only the first one of a question counts: round is the
  // round, game or session it is in and at its place there. what: [[unit, question], …] (js/question-bank.js).
  function countAnswer(round, at, what, right) {
    if (!round || round.countedAt === at) return;
    round.countedAt = at;
    what.forEach(([unit, id]) => analyticsApi.tally(unit, id, right));
    noteScore(round, at, what[0], right);
  }

  // 答題正確率 for 孩子的表現 (js/score.js): the same first answer, kept by day, subject and level in the
  // child's own rewards. Not by the tally above, which stays on one phone and which a parent can switch off.
  function putScore(change) {
    if (!store.activeProfile() || !S.rewards) return;
    S.rewards.score = change(S.rewards.score, daily.taipeiToday());
    store.saveRewards(S.rewards);
  }

  function noteScore(round, at, [unit, id], right) {
    // Not a question: a step that shows how it goes, and 跟著說 in 學台語, where every sound is right.
    const step = round.round && round.round.steps ? round.round.steps[at] : null;
    if ((step && step.teach) || (unit === "taigi" && /\/say$/.test(id))) return;
    const story = unit === "story" ? talkStory(id.split("/")[0]) : null;
    const level = unit === "zhuyin" || unit === "house" ? round.grade
      : unit === "english" || unit === "taigi" ? round.roundLevel
        // 小小探險家: a 簡單 question mixed into a harder round (js/explore.js, light) counts as 簡單.
        : unit === "math" || unit === "explore" ? (step && step.light ? 1 : round.round.level)
          : unit === "game" ? wordGameOptions().level
            : story ? story.difficulty : daily.itemDifficulty(data, { itemId: id });
    // 說話練習's misses come from 練習紀錄, with what the phone heard.
    const name = scoreApi.SUBJECT_OF[unit] === "say" ? "" : unit === "explore" ? id : id.split("/")[0];
    putScore((box, today) => scoreApi.answered(box, today, unit, level, right, name));
  }

  // New in a unit's list of what the child knows (this week's 新學會).
  function noteLearned(subject, before, after) {
    const had = new Set(before || []);
    const fresh = (after || []).filter((id) => !had.has(id));
    if (fresh.length) putScore((box, today) => scoreApi.learned(box, today, subject, fresh));
  }

  // The same for a spoken answer. When the phone heard nothing it is not an answer (the microphone
  // may be the reason): the next try can still be the first. If the question ends that way (over)
  // it was met, without a count.
  function countSpoken(round, at, what, level, heard, over, unsure) {
    if (level === "got-it" || heard) putScore(scoreApi.spoke);
    if ((level === "got-it" || heard) && !unsure) countAnswer(round, at, what, level === "got-it");
    else if (over && round.countedAt !== at) what.forEach(([unit, id]) => analyticsApi.met({ [unit]: [id] }));
  }

  // 家庭碼同步 (js/sync.js). Screens where nothing is half-done, so new data from another device can be shown.
  const syncLib = window.BOBO.sync;
  const SYNC_SAFE = new Set(["who", "welcome", "home", "nest", "shop", "hatch", "collection", "parent", "stories", "family", "zhuyin", "english", "taigi", "math", "explore"]);
  let syncEngine = null;

  function typingNow() {
    const el = document.activeElement;
    return Boolean(el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT"));
  }

  function repaintIfIdle() {
    if (!SYNC_SAFE.has(S.route) || typingNow()) return;
    render();
  }

  function onSyncRemote(keys) {
    const active = store.activeProfile();
    if (!active) {
      if (S.route !== "who" && S.route !== "welcome" && S.route !== "family") {
        S.route = "who";
        S.rewards = store.defaultRewards();
        S.meta = store.loadMeta();
        S.plan = null;
      }
    } else if (keys.some((key) => key.indexOf(`p.${active.id}.`) === 0)) {
      S.rewards = store.loadRewards();
      S.meta = store.loadMeta();
      S.plan = daily.loadToday(data, store, null, focusOptions());
    }
    repaintIfIdle();
  }

  function startSync() {
    if (!syncLib || syncEngine) return;
    syncEngine = syncLib.createSync({
      store,
      storage: phoneBox,
      fetch: (url, options) => window.fetch(url, options),
      crypto: window.crypto,
      busy: () => !SYNC_SAFE.has(S.route) && !(S.route === "break" && S.brk && !S.brk.go),
      onRemote: onSyncRemote,
      // At once, not when the whole sync is done: what is saved in between must not be made of the old numbers.
      onWrite: (key) => {
        const kid = store.activeProfile();
        if (!kid || !S.plan) return;
        if (key === syncLib.docKey("rewards", kid.id)) S.rewards = store.loadRewards();
        if (key === syncLib.docKey("meta", kid.id)) S.meta = store.loadMeta();
      },
      // Only the status line changes, so a parent reading the settings page is not moved around.
      onStatus: () => {
        const line = document.querySelector("[data-sync-line]");
        if (line) line.textContent = syncLine(syncEngine.status());
      },
    });
    syncEngine.syncNow();
    setInterval(() => { if (document.visibilityState === "visible") syncEngine.syncNow(); }, 30000);
    window.addEventListener("online", () => syncEngine.syncNow());
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") syncEngine.syncNow();
    });
  }

  const SYNC_ERR = {
    offline: "需要網路連線，請連線後再試一次。",
    nocrypto: "此瀏覽器不支援加密，請改用 https 網址開啟。",
    badcode: "家庭碼為 12 個英文字母和數字，可省略橫線。",
    notfound: "找不到這組家庭碼，請對照原本裝置的「家長角落 → 設定」後重新輸入。",
    same: "不能將兩位孩子對應到同一人。",
    full: "同步空間已滿。資料仍保留在這台裝置，請稍後再試。",
  };

  function syncUi() {
    if (!S.syncUi) S.syncUi = { step: "", error: "", code: "", kids: [] };
    return S.syncUi;
  }

  function syncLine(st) {
    const when = st.lastOk ? formatWhen(new Date(st.lastOk).toISOString()) : "";
    if (st.syncing) return "同步中…";
    if (st.lastError === "offline") return "目前沒有網路，連線後會自動同步。";
    if (st.lastError === "decrypt") return "部分資料無法讀取，請按「立即同步」。";
    if (st.lastError === "nocrypto") return SYNC_ERR.nocrypto;
    if (st.lastError === "full") return "同步空間已滿，部分新資料尚未上傳。資料仍保留在這台裝置，稍後會自動重試。";
    return when ? `上次同步：${when}` : "尚未同步。";
  }

  function renderFamilySync() {
    if (!syncEngine) return "";
    const st = syncEngine.status();
    const ui = syncUi();
    const error = ui.error ? `<p class="banner" role="alert">${esc(SYNC_ERR[ui.error] || ui.error)}</p>` : "";
    if (ui.step === "working") {
      return `<section class="card" style="padding:14px" data-sync="working"><h2>家庭碼</h2><p role="status">處理中，請等一下…</p></section>`;
    }
    if (st.on) {
      const line = syncLine(st);
      return `
        <section class="card" style="padding:14px" data-sync="on">
          <div class="card-head"><h2>家庭碼</h2><span role="status" data-sync-line>${esc(line)}</span></div>
          <p class="family-code" data-family-code>${esc(st.code)}</p>
          <p class="whisper">在其他手機或平板輸入這組碼，即可共用紀錄。請勿提供給家人以外的人。</p>
          ${ui.step === "leave" ? `
            <p>停止後，資料仍保留在這台裝置，但不再與其他裝置同步。其他裝置不受影響。</p>
            <button type="button" class="btn btn-primary" data-act="sync-leave-yes">停止同步</button>
            <button type="button" class="btn btn-ghost" data-act="sync-cancel">取消</button>
          ` : `
            <div class="fam-links">
              <button type="button" class="btn btn-tiny" data-act="sync-now">立即同步</button>
              <button type="button" class="btn btn-tiny" data-act="sync-leave">停止同步這台裝置</button>
            </div>
          `}
        </section>
      `;
    }
    if (ui.step === "pick") {
      const familyIds = new Set(ui.kids.map((kid) => kid.id));
      const locals = store.listProfiles().filter((kid) => !familyIds.has(kid.id));
      const back = store.listProfiles().filter((kid) => familyIds.has(kid.id));
      return `
        <section class="card" style="padding:14px" data-sync="pick">
          <h2>加入家庭</h2>
          <p>家庭中的孩子：${ui.kids.length ? ui.kids.map((kid) => esc(kid.name)).join("、") : "尚無"}。</p>
          <p>請選擇這台裝置的孩子對應到家庭中的哪一位。選擇同一人時，金幣、收藏和紀錄會合併，綽號和設定以家庭的資料為準。</p>
          ${locals.map((kid) => `
            <label class="name-field sync-pick"><span>${kidFace(kid)} ${esc(kidLabel(kid))}</span>
              <select data-same-as="${esc(kid.id)}">
                <option value="">新增為另一位孩子</option>
                ${ui.kids.map((fam) => `<option value="${esc(fam.id)}">與家庭中的 ${esc(fam.name)} 為同一人</option>`).join("")}
              </select>
            </label>
          `).join("")}
          ${back.length ? `<p class="whisper">${back.map((kid) => esc(kid.name)).join("、")}原本就在家庭中，將改用家庭的資料。</p>` : ""}
          ${error}
          <button type="button" class="btn btn-primary" data-act="sync-join">加入</button>
          <button type="button" class="btn btn-ghost" data-act="sync-cancel">取消</button>
        </section>
      `;
    }
    // From familyBtn (S.route "family") a parent comes to join the other phone, so the page says where its
    // code is and makes no new one.
    const joining = S.route === "family";
    return `
      <section class="card" style="padding:14px" data-sync="off">
        ${joining ? `
        <h2>輸入家庭碼</h2>
        <p>${SYNC_SAY.all}，進度會自動同步。</p>
        <p>家庭碼在別支手機裡：<br><strong>首頁右上的齒輪 → 設定 → 最上面</strong></p>
        ` : `
        <h2>家庭碼</h2>
        <p>在多台手機或平板輸入同一組家庭碼，即可共用紀錄。</p>
        <button type="button" class="btn btn-primary" data-act="sync-create">產生家庭碼</button>
        <p><strong>已有家庭碼</strong></p>
        `}
        <div class="fam-row fam-join">
          <input data-family-input maxlength="20" value="${esc(ui.code || "")}" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="輸入 12 碼" aria-label="家庭碼">
          <button type="button" class="btn btn-ghost" data-act="sync-check">加入</button>
        </div>
        ${error}
        ${joining ? `<p class="whisper">沒有碼？先在那裡按「產生家庭碼」。</p>` : ""}
      </section>
    `;
  }

  function renderFamily() {
    return `
      <div data-screen="family" class="view">
        <h1 class="fam-title">${SYNC_SAY.do}</h1>
        ${renderFamilySync()}
        <button type="button" class="btn btn-ghost" data-act="who">回去</button>
      </div>
    `;
  }

  function afterJoin() {
    S.syncUi = null;
    if (store.activeProfile()) {
      S.rewards = store.loadRewards();
      S.meta = store.loadMeta();
      S.plan = daily.loadToday(data, store, null, focusOptions());
    } else if (S.route !== "family") {
      S.route = "who";
    }
    if (S.route === "family") S.route = "who";
    render();
  }

  function syncFail(err) {
    const ui = syncUi();
    ui.step = "";
    ui.error = (err && err.message) || "offline";
    render();
  }

  function onSyncAct(act) {
    const ui = syncUi();
    if (act === "sync-create") {
      ui.step = "working";
      ui.error = "";
      render();
      syncEngine.create().then(() => { S.syncUi = null; render(); }, syncFail);
      return;
    }
    if (act === "sync-check") {
      const input = document.querySelector("[data-family-input]");
      ui.code = input ? input.value : "";
      ui.error = "";
      if (!syncLib.validCode(ui.code)) { ui.error = "badcode"; render(); return; }
      ui.step = "working";
      render();
      syncEngine.preview(ui.code).then((kids) => {
        ui.kids = kids;
        if (!store.listProfiles().length) {
          return syncEngine.join(ui.code, {}, kids.map((kid) => kid.id)).then(afterJoin);
        }
        ui.step = "pick";
        render();
        return null;
      }).catch(syncFail);
      return;
    }
    if (act === "sync-join") {
      const pairs = {};
      const used = new Set();
      let clash = false;
      document.querySelectorAll("[data-same-as]").forEach((select) => {
        if (!select.value) return;
        if (used.has(select.value)) clash = true;
        used.add(select.value);
        pairs[select.dataset.sameAs] = select.value;
      });
      if (clash) { ui.error = "same"; render(); return; }
      ui.step = "working";
      ui.error = "";
      render();
      const inFamily = ui.kids.map((kid) => kid.id);
      syncEngine.join(ui.code, pairs, inFamily).then((code) => {
        Object.keys(pairs).forEach((id) => { if (!inFamily.includes(id)) analyticsApi.moveProfile(id, pairs[id]); });
        return afterJoin(code);
      }).catch(syncFail);
      return;
    }
    if (act === "sync-now") { syncEngine.syncNow().then(() => render()); render(); return; }
    if (act === "sync-leave") { ui.step = "leave"; render(); return; }
    if (act === "sync-leave-yes") { syncEngine.leave(); S.syncUi = null; render(); return; }
    if (act === "sync-cancel") { S.syncUi = null; render(); }
  }

  function ico(icon, label) {
    const drawn = icons.forEmoji(icon);
    const mark = drawn ? icons.svg(drawn) : icon;
    return `<span class="btn-ico" aria-hidden="true">${mark}</span><span class="btn-label">${esc(label)}</span>`;
  }

  // The friend has no name on the screen (TY, 2026-12-26: 「寵物名字我感覺也不是很必要」). A name typed
  // before stays in meta.petName and is not shown.
  function currentPet() {
    const list = petsApi.pets;
    const spec = list.find((item) => item.id === (S.meta.petId || "bobo")) || list[0];
    return { id: spec.id, emoji: spec.emoji, blurb: spec.blurb };
  }

  // The face of a child, which is the friend this child has, and what the child is called (js/faces.js).
  function kidRows() {
    return store.listProfiles().map((kid) => ({ id: kid.id, name: kid.name, pet: store.petOf(kid.id) }));
  }

  function kidFace(kid) {
    return facesApi.html(store.petOf(kid.id), facesApi.backs(kidRows())[kid.id]);
  }

  function kidLabel(kid) {
    return kid ? facesApi.labels(kidRows())[kid.id] || kid.name : facesApi.NO_NAME;
  }

  function hasName(kid) {
    return Boolean(kid.name) && kid.name !== facesApi.NO_NAME;
  }

  function petArt(mood) {
    const who = currentPet();
    return mascot.petHtml(who.id, mood, wearApi.on(S.rewards, ""));
  }

  // Lines written for 波波, said without a name. The spoken versions are already recorded;
  // screens show the same words so what a child hears matches what a parent reads.
  function petLine(text) {
    if (Array.isArray(text)) return text.map(petLine);
    const generic = {
      "我是波波。我們來玩！": petsApi.lines.helloGeneric,
      "波波告訴你，是這個。": petsApi.lines.tell,
      "波波還沒聽到，再按一次說給我聽！": petsApi.lines.noHear,
      "波波現在聽不到麥克風。請爸爸媽媽幫忙聽一聽。": petsApi.lines.noMic,
      "波波這次沒聽清楚。可以再試，或請爸爸媽媽聽。": petsApi.lines.unclear,
      "這支手機還不能聽台灣中文。請爸爸媽媽幫忙聽一聽。": petsApi.lines.noTaiwan,
      "看圖片，說給波波聽。一共四題。": "看圖片，說給我聽。一共四題。",
    };
    if (generic[text]) return generic[text];
    return text;
  }

  // Words on screen that named the friend say 我: the friend is the one who talks. Item prompts that
  // say 「說給波波聽」 keep their recorded wording, and the 波波 in stories is a character, so neither
  // goes through here.
  function petText(text) {
    const line = petLine(text);
    if (line !== text) return line;
    if (String(text).includes("說給波波聽")) return text;
    return String(text).replace(/波波/g, "我");
  }

  function grantFood(reason) {
    const foods = petsApi.foods;
    let index = 0;
    const seed = `${S.plan ? S.plan.date : "day"}|${reason}|${S.rewards.care || 0}`;
    for (let i = 0; i < seed.length; i += 1) index = (index + seed.charCodeAt(i)) % foods.length;
    const food = foods[index];
    S.rewards.basket = petsApi.addFood(S.rewards.basket, food.id, 1);
    store.saveRewards(S.rewards);
    return food;
  }

  function taskStarted() {
    return S.plan && S.plan.tasks.some((task) => task.done || task.cursor);
  }

  function focusOptions() {
    const levels = {
      listenLevel: S.meta ? S.meta.listenLevel || 0 : 0,
      speakLevel: S.meta ? S.meta.speakLevel || 0 : 0,
      sillyNew: Boolean(S.meta) && !sillySeen().length,
    };
    if (!S.meta || S.meta.focusMode !== "pick") {
      const picked = daily.focusFromHistory(store.loadHistory(), data);
      return Object.assign(levels, picked.length ? { focus: picked } : {});
    }
    return Object.assign(levels, { focus: S.meta.focusSounds || [] });
  }

  const LEVEL_NAMES = ["自動", "簡單", "中等", "困難"];

  function renderLevelSettings() {
    const listen = S.meta.listenLevel || 0;
    const speak = S.meta.speakLevel || 0;
    const chips = (act, current, max) => LEVEL_NAMES.slice(0, max + 1).map((label, id) => `
      <button type="button" class="chip ${current === id ? "on" : ""}" data-act="${act}" data-id="${id}">${label}</button>
    `).join("");
    const rows = {
      say: `
        <p><strong>聽懂題</strong>（找出來）</p>
        <div class="filters">${chips("listen-level", listen, daily.MAX_LISTEN)}</div>
        <p class="whisper">簡單：動物、水果、日常用品<br>中等：用途、地點、相反詞<br>困難：原因、找出不符合的項目</p>
        <p><strong>說話題</strong>（跟我說、說一說）</p>
        <div class="filters">${chips("speak-level", speak, daily.MAX_SPEAK)}</div>
        <p class="whisper">簡單：單詞<br>中等：短句<br>困難：完整句子、說明原因</p>`,
      math: `
        <p><strong>學數學</strong></p>
        <div class="filters">${chips("mt-pick-level", Number(S.meta.mathLevelPick) || 0, 3)}</div>
        <p class="whisper">${(Number(S.meta.mathLevelPick) || 0) ? "" : `目前：${esc(mathApi.levelOf(mtLevel()).name)}<br>`}簡單：1 到 5、看圖加法<br>中等：1 到 10、算式加法<br>困難：進階推理、超過 10 的加法<br>加法熟練後，才會出現減法和超過 10 的加法</p>`,
      explore: `
        <p><strong>小小探險家</strong></p>
        <div class="filters">${chips("ex-pick-level", Number(S.meta.exploreLevelPick) || 0, 3)}</div>
        <p class="whisper">${(Number(S.meta.exploreLevelPick) || 0) ? "" : `目前：${esc(exploreApi.levelOf(exLevel()).name)}<br>`}簡單：2 個選項<br>中等：3 個選項<br>困難：3 個選項，題目較難</p>`,
      zhuyin: `
        <p><strong>認識注音</strong></p>
        <div class="filters">${chips("zy-pick-level", Number(S.meta.zhuyinLevelPick) || 0, 3)}</div>
        <p class="whisper">${(Number(S.meta.zhuyinLevelPick) || 0) ? "" : `目前：${esc(zhuyinApi.levelOf(zyLevel()).name)}<br>`}簡單：跟讀<br>中等：找注音、看注音選圖<br>困難：選項相似</p>`,
      english: `
        <p><strong>學英文</strong></p>
        <div class="filters">${chips("en-pick-level", Number(S.meta.englishLevelPick) || 0, 3)}</div>
        <p class="whisper">${(Number(S.meta.englishLevelPick) || 0) ? "" : `目前：${esc(englishApi.levelOf(enLevel()).name)}<br>`}簡單：跟讀、2 個選項<br>中等：3 個選項、數數<br>困難：4 個相似選項、小寫字母</p>`,
      taigi: `
        <p><strong>學台語</strong></p>
        <div class="filters">${chips("tw-pick-level", Number(S.meta.taigiLevelPick) || 0, 3)}</div>
        <p class="whisper">${(Number(S.meta.taigiLevelPick) || 0) ? "" : `目前：${esc(taigiApi.levelOf(twLevel()).name)}<br>`}簡單：分組學習<br>中等：各組混合出題<br>困難：混合出題、4 個選項</p>`,
    };
    return `
        <p>選擇「自動」時，會依答題狀況調整難度。</p>
${scoreApi.SUBJECTS.map((id) => rows[id]).join("\n")}
        ${taskStarted() || (S.plan && S.plan.round > 0) ? `<p>今日已開始練習，新難度將從下一輪或明天起套用。</p>` : ""}
    `;
  }

  // Sound comes along with a tap and never decides about it. Called before every tap is acted on, so an error of the
  // sound system here would leave every button dead with nothing to see (TY, 2027-01-02, opened from LINE: 「無法換動物」).
  function quietly(run) {
    try { run(); } catch (err) { console.warn("sound", err); }
  }

  function ensureAudio() { quietly(wakeAudio); }

  function wakeAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    // Share the speech player's context, so the chime and the prompts use one audio path. After another
    // app was open the player starts a new one (speech.js), so it is asked for each time: the old one
    // may take a while to say that it is closed, or never does.
    audioCtx = (speech.audioContext && speech.audioContext()) || audioCtx || new AC();
    if (audioCtx.state !== "running") {
      const pending = audioCtx.resume();
      if (pending && typeof pending.catch === "function") pending.catch(() => {});
    }
  }

  // Peak gain of each chime note. 0.3 keeps the chime about 4 to 7 dB below the recorded
  // speech (which is normalized to -19.5 LUFS), so it is clearly heard without startling.
  const CHIME_GAIN = 0.3;

  // "right" and "wrong" are for a picked answer (js/chimes.js); the voice waits for them. "got" and
  // "try" are for what the phone heard the child say, and for things that are not an answer.
  function chime(kind) { quietly(() => playChime(kind)); }

  function playChime(kind) {
    if (!audioCtx) return;
    ensureAudio();
    if (chimesApi.has(kind)) {
      chimesApi.play(audioCtx, kind);
      speech.waitFor(chimesApi.voiceAfter(kind));
      return;
    }
    if (chimesApi.PLAYS[kind]) { chimesApi.play(audioCtx, kind); return; }
    const notes = {
      got: [523.25, 659.25, 783.99],
      try: [392, 523.25],
      task: [523.25, 659.25, 783.99, 1046.5],
      listen: [783.99, 1046.5],
      hatch: [523.25, 659.25, 783.99, 1046.5, 1318.51],
      rare: [783.99, 987.77, 1174.66, 1567.98, 1975.53, 2349.32],
    }[kind] || [392, 523.25];
    const now = audioCtx.currentTime;
    notes.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      const start = now + index * 0.11;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(CHIME_GAIN, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }

  // A wrong pick: 叭叭, and what is said next. first: the first miss of this question.
  function missed(first, lines) {
    chime("wrong");
    return (first ? [chimesApi.MISSED] : []).concat(lines);
  }

  // ---------- 答錯先聽說明 ----------
  // TY, 2026-12-28: 「小朋友答錯後 會快速按下一題 數學和探險家有說明的 答錯要說明完才能按」, 「蓋房子也要改」.
  // one is the round (S.mt, S.ex, S.zy). While one.held is set its 下一題 is grey and does nothing (onClick);
  // it fills up as the lines are said (one.toldPart, 0 to 1) and becomes the usual button at the end.
  // A phone that gives no sound must not keep the child there: with no new line for HOLD_MOST it opens
  // by itself. The longest recording is 11 seconds.
  const HOLD_MOST = 15000;
  let holdTimer = null;
  const waitsCls = (one) => (one.held ? " waits" : "");
  const waitsAttr = (one) => (one.held ? ` aria-disabled="true" style="--heard:${one.toldPart}"` : "");

  function holdNext(one) {
    one.held = true;
    holdStep(one, 0);
  }

  // Something new is said or shown; heard is how much of all will have been when it ends. The button
  // is changed by hand, since a render would start a drawing over.
  function holdStep(one, heard) {
    if (!one.held) return;
    one.toldPart = Math.min(1, heard).toFixed(2);
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => freeNext(one), HOLD_MOST);
    const next = document.querySelector(".zy-skip.waits");
    if (next) next.style.setProperty("--heard", one.toldPart);
  }

  function freeNext(one) {
    if (!one.held) return;
    clearTimeout(holdTimer);
    one.held = false;
    document.querySelectorAll(".ex-tools.waits").forEach((row) => row.classList.remove("waits"));
    const next = document.querySelector(".zy-skip.waits");
    if (!next) return;
    next.classList.remove("waits");
    next.removeAttribute("aria-disabled");
    next.classList.add("told");
  }

  function currentTask() {
    if (!S.session || S.session.mode !== "daily") return null;
    return S.plan.tasks.find((task) => task.id === S.session.taskId) || null;
  }

  function currentItem() {
    if (!S.session) return null;
    return S.session.items[S.session.index] || null;
  }

  function resolveItem(kind, id) {
    if (kind === "articulation") return data.wordsById[id] || null;
    if (kind === "story") return talkStory(id);
    if (kind === "game") return daily.GAMES.find((game) => game.id === id) || null;
    if (kind === "comprehension") return data.comprehensionById[id] || null;
    return data.expressionById[id] || null;
  }

  function groupById(id) {
    return data.groups.find((group) => group.id === id) || null;
  }

  function promptLine() {
    const item = currentItem();
    if (!item || !S.session) return "";
    if (S.session.kind === "articulation") return `跟我說：${item.text}`;
    return item.speak;
  }

  // Fill-in items say the whole sentence after a miss (see flow.promptPlan).
  function plannedPrompt() {
    return flowApi.promptPlan(S.session && S.session.kind, currentItem(), S.session && S.session.attempts);
  }

  function spokenPrompt() {
    return S.session && currentItem() ? plannedPrompt().lines : promptLine();
  }

  function targetLabel() {
    const item = currentItem();
    if (!item || !S.session) return "";
    if (S.session.kind === "articulation") return item.text;
    if (S.session.kind === "comprehension") return item.answer;
    return item.keyword;
  }

  function baseSession(fields) {
    return Object.assign({
      mode: "daily",
      taskId: null,
      kind: "articulation",
      title: "",
      intro: "",
      items: [],
      index: 0,
      phase: "intro",
      heard: "",
      judge: null,
      recordId: null,
      saved: false,
      misses: 0,
      recognitionPath: null,
      freeOffset: 0,
    }, fields);
  }

  function persistCursor() {
    const task = currentTask();
    if (!task || task.done) return;
    task.cursor = S.session.index;
    store.saveDaily(S.plan);
  }

  function grant(key, amount) {
    const rewards = S.rewards;
    rewards.granted = rewards.granted || {};
    if (rewards.granted[key]) return;
    rewards.granted[key] = true;
    rewards.xp += amount;
    store.saveRewards(S.rewards);
  }

  function markEffort(bonus) {
    const item = currentItem();
    if (!item || !S.session) return;
    const key = `${S.plan.date}|${S.session.mode}|${S.session.kind}|${item.id}`;
    grant(`effort|${key}`, XP_EFFORT);
    if (bonus) grant(`bonus|${key}`, XP_BONUS);
  }

  const historyTools = () => ({ data, judge: judgeApi, flow: flowApi, find: findApi });

  function upsertRecord(fields) {
    const item = currentItem();
    const payload = Object.assign({
      at: new Date().toISOString(),
      date: S.plan.date,
      mode: S.session.mode,
      area: S.session.kind,
      taskId: S.session.taskId,
      itemId: item ? item.id : "",
      target: targetLabel(),
      prompt: promptLine(),
      recognized: S.session.heard || "",
      level: S.session.judge ? S.session.judge.level : null,
      childFeedback: S.session.judge ? S.session.judge.child : "",
      parentHint: S.session.judge ? S.session.judge.parentHint : "",
      parentMark: null,
      recognitionPath: S.session.recognitionPath,
      attempts: S.session.attempts || 0,
      skipped: false,
      focus: item && item.focus ? item.focus : "",
      difficulty: item && item.difficulty ? item.difficulty : 1,
      round: S.plan && S.plan.round ? S.plan.round : 0,
    }, fields);
    const list = { expression: "tell", articulation: "say" }[payload.area];
    if (list && item && !item.picture && S.session.told !== item.id) {
      S.session.told = item.id;
      notePlayed(list, [item.id]);
    }
    if ((S.plan && S.plan.round > 0) || (S.session && S.session.mode === "extra")) payload.mode = "extra";
    if (eventsApi && !payload.skipped) {
      eventsApi.record({
        itemId: payload.itemId,
        category: payload.area,
        focus: payload.focus,
        attempt: Math.max(1, Number(payload.attempts) || 1),
        level: payload.level || "",
        date: payload.date,
        round: payload.round || 0,
        source: payload.mode === "extra" ? "extra" : "plan",
        at: payload.at,
      });
    }
    const short = historyApi.shorten(payload, historyTools());
    if (S.session.recordId) {
      store.updateHistory(S.session.recordId, short);
    } else {
      const record = store.addHistory(short);
      S.session.recordId = record.id;
    }
    S.session.saved = true;
  }

  function render() {
    // 匿名使用摘要: today's row goes out on the home screen and after each small task. flush()
    // sends nothing when the row has not changed.
    if (S.route === "home" || S.route === "say-done" || (S.route === "session" && S.session && S.session.phase === "reward")) analyticsApi.flush();
    if (S.route !== "home") { S.peek = false; S.seat = null; }
    stayStopped();
    if (!PARENT_SIDE.has(S.route)) { S.unlocked = S.fromStop = false; S.folds = {}; S.naming = ""; S.lookFrom = null; }
    const app = document.getElementById("app");
    const views = {
      who: renderWho,
      welcome: renderWelcome,
      "add-profile": renderPickPet,
      "confirm-delete": renderConfirmDelete,
      "pick-pet": renderPickPet,
      "set-sound": renderSetSound,
      "sound-help": renderSoundHelp,
      "set-mic": renderSetMic,
      hello: renderHello,
      home: renderHome,
      session: renderSession,
      "say-done": renderSayDone,
      groups: renderGroups,
      language: renderLanguage,
      parent: renderParent,
      stories: renderStories,
      story: renderStory,
      "listen-story": renderListenStory,
      zhuyin: renderZhuyin,
      "zhuyin-play": renderZhuyinPlay,
      english: renderEnglish,
      taigi: renderTaigi,
      "taigi-play": renderTaigiPlay,
      "english-play": renderEnglishPlay,
      math: renderMath,
      "math-play": renderMathPlay,
      explore: renderExplore,
      "explore-play": renderExplorePlay,
      "confirm-clear": renderConfirmClear,
      place: renderPlace,
      nest: renderNest,
      shop: renderShop,
      hatch: renderHatch,
      gacha: renderGacha,
      collection: renderCollection,
      game: renderGame,
      family: renderFamily,
      break: renderBreak,
      swap: renderSwap,
      nap: renderNap,
    };
    const view = views[S.route] || renderHome;
    if (S.route !== "shop" && S.route !== "hatch") S.buyAsk = null;
    if (S.route !== "collection") S.guideWho = "";
    // The place the shop, the clothes, the feeding page and the egg were opened from; "" when from the home page.
    if (S.route === "place") S.from = here();
    else if (!FROM_PLACE.has(S.route)) S.from = "";
    try {
      app.dataset.voice = S.voiceStatus || "pending";
      const bare = SETUP.has(S.route) || S.route === "who" || S.route === "welcome" || S.route === "add-profile" || S.route === "pick-pet" || S.route === "family" || S.route === "break" || S.route === "place";
      const slid = slidRows(app);
      app.innerHTML = `${bare ? "" : topbar()}${banner()}${view()}${S.gate ? renderGate() : ""}`;
      slideBack(app, slid);
      bigApi.page(app);
      gameMount();
      hsMount();
      stMount();
      trMount();
      capMount();
      toyMount();
      if (sillyGame()) sillyPlay.mount();
      unnamed();
    } catch (err) {
      app.textContent = "畫面沒有順利打開。請重新整理一次。";
      console.error(err);
    }
  }

  // Rows that slide sideways keep their place when the page is drawn again, so the thing the
  // child just tapped does not jump away. A row has a name (data-row); a new page has new names.
  function slidRows(app) {
    const at = {};
    app.querySelectorAll("[data-row]").forEach((row) => { if (row.scrollLeft) at[row.dataset.row] = row.scrollLeft; });
    return at;
  }

  function slideBack(app, at) {
    app.querySelectorAll("[data-row]").forEach((row) => { if (at[row.dataset.row]) row.scrollLeft = at[row.dataset.row]; });
  }

  const VOICE_NOTE = {
    "no-taiwan": "這一句還沒有內建錄音，手機也沒有台灣中文的聲音。請把大字念給孩子聽。",
    missing: "這個瀏覽器這次沒有播出聲音。請把大字念給孩子聽。",
    failed: "這次沒有念出來。請把大字念給孩子聽。",
  };

  function banner() {
    if (!S.voiceNote || S.route === "parent" || S.route === "confirm-clear" || S.route === "break") return "";
    return `<button type="button" class="banner" data-act="parent">${esc(S.voiceNote)}</button>`;
  }

  function focusNames(ids) {
    const list = (window.BOBO.patterns && window.BOBO.patterns.focuses) || [];
    return (ids || []).map((id) => {
      const row = list.find((item) => item.id === id);
      return row ? row.name : id;
    });
  }

  // Which question of the round this is, one dot each, in the bar above the question. A child reads
  // no names of units there (TY, 2026-12-26: 「有沒有太複雜但沒必要可以簡化的」).
  function barDots() {
    const row = (n, at) => Array.from({ length: n }, (_, i) => `<i class="${i < at ? "on" : i === at ? "now" : ""}"></i>`).join("");
    if (S.route === "session") {
      const sess = S.session;
      return sess && sess.mode === "daily" && sess.phase !== "reward" && sess.phase !== "round-end" ? row(sess.items.length, sess.index) : "";
    }
    if (sillyGame()) return sillyPlay.dots();
    const cur = { "zhuyin-play": currentZy, "english-play": currentEn, "taigi-play": currentTw, "math-play": currentMt, "explore-play": currentEx }[S.route];
    const now = cur && cur();
    const one = now && (now.zy || now.en || now.tw || now.mt || now.ex);
    if (!one || !now.step || one.phase === "done") return "";
    if (now.zy && hsStep(now.step)) return hsDots(one);
    if (one.stack) return stDots(one, row);
    if (now.step.type === "bubble") return bubblePlay.dots((n, at) => row(n, at));
    const steps = one.steps || one.round.steps;
    // 蓋房子 has a page and dots of its own.
    return now.zy ? steps.map((step, i) => (step.type === "house" ? "" : `<i class="${i < one.at ? "on" : i === one.at ? "now" : ""}"></i>`)).join("") : row(steps.length, one.at);
  }

  // Pages opened from a place lead back to that same place (TY, 2026-12-31: 「房間內擺法1 ok」), not to the home
  // page, where another pet stands in another place. The button shows the place.
  const FROM_PLACE = new Set(["shop", "collection", "nest", "hatch", "gacha"]);
  const BACK_ARROW = `<svg class="back-arrow" viewBox="0 0 40 32" aria-hidden="true" focusable="false"><path d="M36 16 H9 M20 4 L8 16 L20 28"/><path d="M36 16 H9 M20 4 L8 16 L20 28"/></svg>`;

  function backToPlace() {
    return `<button type="button" class="icon-btn home-back to-place" data-act="back-place" aria-label="回${esc(placeName(S.from))}"><span class="back-pic"><img src="${placesApi.src(S.from, "wide")}" alt="" draggable="false">${BACK_ARROW}</span><span>回${esc(placeName(S.from))}</span></button>`;
  }

  function topbar() {
    if (S.route === "home") return homeBar();
    const bar = flowApi.barFor(S.route);
    const left = S.from
      ? backToPlace()
      : bar.left === "who"
      ? `<button type="button" class="icon-btn" data-act="who" aria-label="換人"><span class="btn-ico">${icons.svg("replay")}</span><span>換人</span></button>`
      : !bar.left
      ? `<span class="icon-btn" aria-hidden="true"></span>`
      : `<button type="button" class="icon-btn home-back" data-act="home" aria-label="回家">${icons.svg("home")}<span>回家</span></button>`;
    // 家長角落 is opened from the gear on the home page.
    return `
      <header class="top">
        ${left}
        <div class="bar-dots dots" aria-hidden="true">${barDots()}</div>
        <button type="button" class="coin-chip" data-act="shop" aria-label="金幣 ${S.rewards.coins || 0}">${icons.svg("coin")}<strong>${S.rewards.coins || 0}</strong></button>
      </header>
    `;
  }

  function homeBar() {
    const profile = store.activeProfile();
    const name = kidLabel(profile);
    const avatar = profile ? profile.avatar : "🙂";
    const color = profile ? profile.color : "#F4A261";
    return `
      <header class="top home-top">
        <button type="button" class="who-mini" data-act="who" aria-label="換人，現在是${esc(name)}">
          <span class="avatar avatar-initial" style="background:${esc(color)}">${esc(Array.from(name)[0] || avatar)}</span>
          <span>${esc(name)}</span>
        </button>
        <button type="button" class="coin-chip" data-act="shop" aria-label="金幣 ${S.rewards.coins || 0}">
          ${icons.svg("coin")}<strong>${S.rewards.coins || 0}</strong>
          ${S.coinPop ? `<i class="coin-pop">+${S.coinPop}</i>` : ""}
        </button>
        <button type="button" class="gear" data-act="parent-hold" aria-label="家長">${icons.svg("gear")}</button>
      </header>
    `;
  }

  function giveCoins(amount) {
    const gain = Math.max(0, Number(amount) || 0);
    if (!gain) return 0;
    const result = capsuleApi.credit(S.rewards, gain);
    S.rewards = result.rewards;
    store.saveRewards(S.rewards);
    S.coinPop = result.added;
    return result.added;
  }

  // pic: a drawn picture in img/words, for words that have no matching emoji, or a path under
  // img/ such as zhuyin/zebra for the 認識注音 picture words used in 說話練習.
  function stage(emoji, tint, extraClass, pic) {
    const src = pic && pic.includes("/") ? `img/${pic}.webp` : `img/words/${pic}.webp`;
    const art = pic ? `<img class="word-pic" src="${esc(src)}" alt="" draggable="false">` : emoji;
    return `<div class="stage${extraClass || ""}" style="--tint:${esc(tint || "#F8D3C4")}"><span aria-hidden="true">${art}</span></div>`;
  }

  function renderHello() {
    return `
      <div data-screen="hello" class="view hello">
        <div class="bobo-wrap float">${petArt("cheer", 1)}</div>
        <h1>嗨，我是你的好朋友</h1>
        <p class="lead">一起來玩吧！</p>
        <button type="button" class="btn btn-primary" data-act="hello">${ico("👋", "一起玩")}</button>
      </div>
    `;
  }

  function fruitCount() {
    const basket = (S.rewards && S.rewards.basket) || {};
    return Object.keys(basket).reduce((sum, id) => sum + (Number(basket[id]) || 0), 0);
  }

  // The painted 房間 has a window; the curtains a child bought hang over it. A basket and a plant stand
  // where nothing has been put yet.
  const ROOM_WINDOW = `<img class="room-window" src="img/places/window.webp" alt="" draggable="false">`;
  const ROOM_PLANT = `<img class="room-plant" src="img/places/plant.webp" alt="" draggable="false">`;
  const ROOM_BASKET = `<img class="room-basket" src="img/places/basket.webp" alt="" draggable="false">`;

  // A place: its painting (js/places.js) and whatever the child has put up from the shop.
  // shape: "wide" (home, shop, feeding page) or "tall" (the whole screen).
  function roomInner(roomId, shape) {
    const room = roomId || capsuleApi.currentRoom(S.rewards);
    const setup = capsuleApi.roomSetup(S.rewards);
    if (room === "hatch") return hatchScene();
    const pieces = capsuleApi.spotsIn(room)
      .filter((spot) => spot.id !== "wall" && setup[spot.id])
      .map((spot) => furnitureArt.pic(setup[spot.id].art, `piece spot-${spot.id}`))
      .join("");
    const own = room === "home" ? `${ROOM_WINDOW}${setup.left ? "" : ROOM_BASKET}${setup.right ? "" : ROOM_PLANT}` : "";
    return `${placesApi.painting(room, shape)}${own}${pieces}`;
  }

  // Places with their own picture (not the 房間 with wallpaper).
  const OUTDOOR = ["yard", "beach", "forest", "snow", "sea", "space", "candy", "fair", "castle", "valley", "market"];

  function roomClass(roomId) {
    const room = roomId || capsuleApi.currentRoom(S.rewards);
    if (room === "hatch") return "room-stage room-hatch";
    if (OUTDOOR.includes(room)) return `room-stage room-${room}`;
    const setup = capsuleApi.roomSetup(S.rewards);
    return `room-stage room-home${setup.wall ? ` ${esc(setup.wall.art)}` : ""}`;
  }

  // A small picture for each place, used in 「全部的家」 and to move a baby.
  function placeIcon(id, cls) {
    const c = `place-ico ${cls || ""}`;
    if (id === "home") return `<span class="${c}">${icons.svg("home")}</span>`;
    if (id === "hatch") return `<span class="${c}">${eggArt.svg("go-hatch", "")}</span>`;
    const art = { yard: "tree", beach: "parasol", forest: "pine", snow: "snowman", sea: "fish", space: "rocket", candy: "lolli", fair: "balloon", castle: "castle", valley: "volcano", market: "lantern" }[id];
    return `<span class="${c}">${furnitureArt.icon(art)}</span>`;
  }

  // On the button of 「全部的家」: four of the places, so a child sees that it leads to other places. Four
  // plain squares said nothing. While an egg is on the way, the 孵蛋房間 is one of the four.
  // The sign of 「全部的家」 at home and of 換房間 in a place: two photos of the child's own places with a friend in each
  // (TY, 2026-12-31: 「7c 白底」). They show where else to go, so not the place the child is looking at, unless there is no
  // other. With one place only, the second photo is the next one to open, pale and with a lock.
  function photos(now) {
    const ids = capsuleApi.ROOMS.map((room) => room.id);
    const from = ids.indexOf(now) + 1;
    const next = ids.slice(from).concat(ids.slice(0, from)); // the place now comes last
    const all = seats();
    const lived = next.filter((id) => placeOpen(id) && all.some((seat) => seat.where === id));
    const two = lived.concat(next.filter((id) => placeOpen(id) && !lived.includes(id)), next.filter((id) => !placeOpen(id))).slice(0, 2);
    const photo = (id, cls) => {
      const who = placeOpen(id) && dwellers(id)[0];
      return `<span class="photo ${cls}${who ? "" : " shut"}"><img class="photo-bg" src="${placesApi.src(id, "wide")}" alt="" draggable="false">${who ? seatArt(who, "happy") : icons.svg("lock")}</span>`;
    };
    return `<span class="photos" aria-hidden="true">${photo(two[1], "b")}${photo(two[0], "a")}</span>`;
  }

  // Every pet this child has, with the place it is in: its own place once that is open, the first friend too (TY,
  // 2026-12-31: 「要，住院子」). Until then the first friend is in the 房間; for the others see eggs.js babies.
  function seats() {
    const first = currentPet();
    const open = openRooms();
    const own = friendsApi.byId(first.id) || { name: first.blurb, place: "home" };
    return [{ egg: "", id: first.id, name: own.name, where: open.includes(own.place) ? own.place : "home" }].concat(eggsApi.babies(S.rewards, open));
  }

  // Who is in a place. A place where nobody lives, the 房間 too, has the first friend visiting.
  function dwellers(place) {
    const all = seats();
    const here = all.filter((seat) => seat.where === place);
    return here.length ? here : all.slice(0, 1);
  }

  // The pet on the home page now (S.seat is its egg, "" for the first friend), and the one that comes when
  // the child is back on the home page. S.seat is empty on every other page (render), so each time home is
  // opened another one stands there, and it stays while the child looks at it.
  function homeSeat() {
    return S.seat == null ? null : seats().find((seat) => seat.egg === S.seat) || null;
  }

  function nextSeat() {
    const pick = placesApi.pickSeat(seats(), S.lastSeat, S.freshEgg, Math.random);
    S.freshEgg = null;
    S.lastSeat = pick.egg;
    return pick.egg;
  }

  // A pet standing in its place, on a soft shadow. Now and then it waves: the happy and the jumping picture
  // take turns (css), both with its clothes on. A tapped pet hops; at rest time it sleeps.
  function standing(pet) {
    const art = (mood) => (pet.egg ? babyArt(pet, mood) : petArt(mood));
    const mood = S.peek ? "sleepy" : S.babyJump === (pet.egg || "me") ? "jump" : "";
    const hat = wearApi.on(S.rewards, pet.egg).head ? " hat" : ""; // a little smaller, so the hat is not cut off
    return `<span class="pet-shadow" aria-hidden="true"></span>
            <span class="stand${hat}${mood ? "" : " waves"}">${mood ? art(mood) : `${art("happy")}${art("jump")}`}</span>`;
  }

  // Who gets dressed from a place: the friend tapped last, if it is there, else the first one.
  function dresser() {
    const list = dwellers(here());
    return list.find((seat) => seat.egg === S.tapped) || list[0];
  }

  // The egg in its nest on the shelf of a place (TY, 2026-12-31: 「孵蛋功能好像不太顯著」). No egg: a dotted one with its
  // price, or with a lock when a new place has to come first. On the way: as far as it is, and its bar. It glows
  // only when it can hatch. Everybody met: no egg any more, so nothing.
  const NO_EGG = `<svg class="shelf-noegg" viewBox="0 0 60 78" aria-hidden="true" focusable="false"><path d="M30 4 C46 4 56 28 56 46 C56 64 45 74 30 74 C15 74 4 64 4 46 C4 28 14 4 30 4Z"/></svg>`;

  function shelfEgg() {
    const egg = eggsApi.currentEgg(S.rewards);
    const state = eggRoom();
    if (!egg && state === "full") return "";
    const pct = eggsApi.progress(S.rewards, egg);
    const ready = Boolean(egg) && pct >= eggsApi.FULL;
    const price = eggsApi.eggPrice(S.rewards);
    const hat = egg && eggsApi.careCounts(S.rewards, egg).blanket;
    const inside = egg
      ? `<span class="shelf-shell">${eggArt.svg("egg", "")}${eggsApi.stagesAt(pct).map((id) => eggArt.svg(id, "")).join("")}${hat ? eggArt.svg("hat", "shelf-hat") : ""}</span>`
      : NO_EGG;
    const foot = egg
      ? `<i class="shelf-bar"><u style="width:${pct}%"></u></i>`
      : `<b class="shelf-tag">${state === "no" ? icons.svg("lock") : `${icons.svg("coin")}${price}`}</b>`;
    const name = ready ? "蛋要孵出來了" : egg ? `蛋孵了百分之 ${pct}，去照顧蛋` : state === "no" ? "先打開新的地方，才能買蛋" : `買一顆蛋，${price} 枚金幣`;
    return `<button type="button" class="shelf-egg${ready ? " ready" : ""}" data-act="hatch" aria-label="${name}">${eggArt.svg("nest", "shelf-nest")}${inside}${eggArt.svg("nest-front", "shelf-nest front")}${foot}</button>`;
  }

  // The shelf under a place: what a child can do there, each with its own picture and colour (TY, 2026-12-31: 「想切換房間
  // 或是買東西 換衣服 都找不到」, picked drawing 1). The egg stands in the middle; the row fills itself, so one can go.
  function placeShelf() {
    const who = dresser();
    const gift = dwellers(here()).some((seat) => giftsApi.pending(S.rewards, seat.egg));
    const one = (cls, act, art, name, label) => `<button type="button" class="shelf-btn ${cls}" data-act="${act}" aria-label="${label || name}">${art}<b>${name}</b></button>`;
    const all = [
      one("go-map", "room-map", photos(here()), "換房間"),
      one("go-shop", "shop", icons.svg("shop"), "買東西"),
      one("go-dress", "dress-here", dressPic(who.id, "head"), "換衣服", `幫${esc(who.name)}換衣服`),
      one("go-feed", "nest", `${icons.svg("apple")}${gift ? `<span class="feed-gift">${icons.svg("gift")}</span>` : ""}`, "餵寵物"),
    ];
    all.splice(Math.ceil(all.length / 2), 0, shelfEgg());
    return `<div class="place-shelf">${all.join("")}</div>`;
  }

  // The whole screen is the place: everybody who lives there, everything the child put up, the way home on top,
  // and the shelf under it. A tapped friend hops and says its name.
  // With a toy of the 扭蛋機 out, one friend plays on it in the middle, and a tap starts it again with the
  // next one; the capsule button on top brings the next toy, or puts it away (js/toys.js).
  function renderPlace() {
    const place = here();
    const list = dwellers(place).slice(0, placesApi.MOST);
    const spots = placesApi.spots(list.length);
    const toy = toysApi.out(S.rewards, place);
    const next = toysApi.next(S.rewards, place);
    const friend = (who, i) => `
          <button type="button" class="place-friend" style="left:${spots[i][0]}%;bottom:${spots[i][1]}%;width:${spots[i][2]}%;z-index:${60 - Math.round(spots[i][1])}" data-act="${who.egg ? "baby-tap" : "pet-tap"}" data-id="${esc(who.egg)}" aria-label="${esc(who.name)}">${standing(who)}</button>`;
    return `
      <div data-screen="place" class="place-screen${toy ? " playing" : ""}${list.length > 1 ? ` many n${list.length}` : ""}">
        <div class="place-room ${roomClass(place)}"><div class="place-world">
          ${roomInner(place, "tall")}
          ${placesApi.motion(place)}
          ${toy ? `<button type="button" class="toy-play" data-act="toy-again" aria-label="${esc(player(place).name)}在玩${esc(toy.name)}，再玩一次"></button>` : list.map(friend).join("")}
        </div></div>
        <button type="button" class="place-btn go-home" data-act="home" aria-label="回首頁">${icons.svg("home")}</button>
        ${toy || next ? `<button type="button" class="place-btn go-toy" data-act="toy-next" aria-label="${next ? `拿出${esc(next.name)}` : `收起${esc(toy.name)}`}"><img src="img/capsule/cap-pink.webp" alt="" draggable="false">${next ? toyPlay.thumb(next.art) : ""}</button>` : ""}
        ${placeShelf()}
      </div>
      ${S.roomMap ? renderRoomMap() : ""}
    `;
  }

  // Who plays with the toy of a place now: everybody there has a turn.
  function player(place) {
    const list = dwellers(place);
    return list[(S.toyTurn || 0) % list.length];
  }

  // The machine's pictures, once and after the home page has settled.
  let capWarm = false;
  function warmCapsule() {
    if (capWarm) return;
    capWarm = true;
    setTimeout(() => capsuleMachine.pictures().forEach((src) => { new Image().src = src; }), 3000);
  }

  function renderHome() {
    speech.warm(petsApi.homeNames);
    warmCapsule();
    const tiles = [
      // No 故事 or 小遊戲 tile: 看圖說故事, 聽故事再說 and the small games come in 說話練習; the
      // 聽故事 reward stories open from the last page of 說話練習.
      ["shop", "shop", "商店"],
      ["gacha", "gacha", "扭蛋"],
      ["collection", "album", "收藏"],
    ];
    if (!homeSeat()) S.seat = nextSeat();
    const pet = homeSeat();
    const place = pet.where;
    const gift = seats().some((seat) => giftsApi.pending(S.rewards, seat.egg)); // somebody full has a present
    const woke = S.woke; // it is drawn awake once, not again each time the page is drawn
    S.woke = "";
    // TY, 2026-12-23: 「原本的兩個縮一半寬度 多放英文和台語」: 說話練習 and 認識注音 at half width,
    // with 學英文 and 台語 beside them (.home-learn). With 學數學 (TY, 2026-12-24, 「開始寫」 on the
    // mockup): 說話練習 and 學數學 in one row, 認識注音, 學英文 and 學台語 smaller in the next. With
    // 小小探險家 (TY, 2026-12-24, 「可以開發」 on the mockup): two rows of three, all the same size.
    // The order is scoreApi.SUBJECTS: 孩子的表現 and 題目難度 in 家長角落 go by the same one.
    // A unit that sleeps, or has just woken up, shows it on its button (js/nap-art.js).
    const nap = napping();
    const mood = (unit) => (unit === nap ? " asleep" : unit === woke ? " woke" : "");
    const told = (unit) => (unit === nap ? "，在睡覺，先玩一個別的" : unit === woke ? "，醒來了" : "");
    const face = (unit) => (unit === nap ? napArt.asleep(unit) : unit === woke ? napArt.awake(unit) : icons.svg(UNIT_LOOK[unit].icon));
    const learn = {
      // The same picture whenever it is awake, and a tap plays: no treasure box or round arrow once a round is
      // done (TY, 2026-12-28: 「當天練習的是不是可以拿掉了」, 「可以，拿掉」, 「選1」 for the picture).
      say: `<button type="button" class="home-cta${mood("say")}" data-act="start-day" aria-label="說話練習${told("say")}">
        ${face("say")}
        <span class="cta-text">
          <b>說話練習</b>
        </span>
      </button>`,
      math: `<button type="button" class="home-math${mood("math")}" data-act="math" aria-label="學數學${told("math")}">
        ${face("math")}
        <span class="zy-cta-text">
          <b>學數學</b>
          <span class="zy-cta-syms" aria-hidden="true">1 2 3</span>
        </span>
      </button>`,
      explore: `<button type="button" class="home-ex${mood("explore")}" data-act="explore" aria-label="小小探險家${told("explore")}">
        ${face("explore")}
        <span class="zy-cta-text">
          <b>小小探險家</b>
        </span>
      </button>`,
      zhuyin: `<button type="button" class="home-zy${mood("zhuyin")}" data-act="zhuyin" aria-label="認識注音${told("zhuyin")}">
        ${face("zhuyin")}
        <span class="zy-cta-text">
          <b>認識注音</b>
          <span class="zy-cta-syms" aria-hidden="true">ㄅㄆㄇ</span>
        </span>
      </button>`,
      english: `<button type="button" class="home-en${mood("english")}" data-act="english" aria-label="學英文${told("english")}">
        ${face("english")}
        <span class="zy-cta-text">
          <b>學英文</b>
          <span class="zy-cta-syms" aria-hidden="true">ABC</span>
        </span>
      </button>`,
      taigi: `<button type="button" class="home-tw${mood("taigi")}" data-act="taigi" aria-label="學台語${told("taigi")}">
        ${face("taigi")}
        <span class="zy-cta-text">
          <b>學台語</b>
          <span class="zy-cta-syms" aria-hidden="true">Tâi-gí</span>
        </span>
      </button>`,
    };
    return `
      <div data-screen="home" class="view home-screen${S.peek ? " resting" : ""}">
        <div class="pet-stage-wrap">
          <button type="button" class="pet-stage home-pic ${roomClass(place)}" data-act="see-place" data-id="${esc(place)}" aria-label="${esc(pet.name)}在${esc(placeName(place))}，點一下進去">
            ${roomInner(place)}
            ${placesApi.motion(place)}
            ${standing(pet)}
          </button>
        </div>
        <div class="home-row">
          ${shelfEgg()}
          ${stampPill()}
          <button type="button" class="home-photos" data-act="room-map" aria-label="全部的家${gift ? "，有禮物" : ""}">${photos(place)}${gift ? `<span class="feed-gift">${icons.svg("gift")}</span>` : ""}</button>
        </div>
        <div class="home-learn">
          ${scoreApi.SUBJECTS.map((id) => learn[id]).join("\n          ")}
        </div>
        <div class="home-tiles">
          ${tiles.map(([act, icon, label]) => `
            <button type="button" class="tile" data-act="${act}" aria-label="${label}">
              ${icons.svg(icon)}
              <span class="tile-label">${label}</span>
            </button>
          `).join("")}
        </div>
        ${S.voiceNote ? `<p class="whisper">${esc(S.voiceNote)}</p>` : ""}
        <p class="home-sign">大瓜小瓜 · twogua.com</p>
      </div>
      ${S.roomMap ? renderRoomMap() : ""}
      ${S.stampCard ? renderStampCard() : ""}
      ${S.dayGift ? renderDayGift() : ""}
    `;
  }

  function renderSession() {
    if (!S.session) return renderHome();
    if (S.session.phase === "reward") return renderReward();
    if (S.session.phase === "round-end") return renderRoundEnd();
    const body = S.session.phase === "intro" ? renderIntro() : renderItem();
    return `${body}${S.restAsk ? renderRest() : ""}`;
  }

  function renderIntro() {
    const icon = "✨";
    return `
      <div data-screen="intro" class="view">
        <section class="hero">
          <div class="stage stage-ico" style="--tint:#F8E3B0"><span aria-hidden="true">${icons.forEmoji(icon) ? icons.svg(icons.forEmoji(icon)) : icon}</span></div>
          <h1>${esc(petText(S.session.title))}</h1>
          <p class="prompt">${esc(petText(S.session.intro))}</p>
          <button type="button" class="btn btn-primary" data-act="begin">${ico("▶️", "開始")}</button>
        </section>
      </div>
    `;
  }

  function renderItem() {
    const item = currentItem();
    const kind = S.session.kind;
    const phase = shownPhase(S.session.phase);
    if (kind === "comprehension") return renderFind(item, phase);
    const celebrate = phase === "feedback" && S.session.judge ? (S.session.judge.level === "got-it" ? " dance" : " effort") : "";
    const picture = stage(item.emoji, item.tint, celebrate, item.pic);
    const heading = kind === "articulation"
      ? `<h1 class="word${item.sentence ? " word-sentence" : item.text.length > 4 ? " word-long" : ""}" data-target="${esc(item.text)}">${item.sentence ? esc(item.text).replace(/，(?=.)/, "，<br>") : esc(item.text)}</h1>`
      : `<p class="prompt">${esc(plannedPrompt().screen)}</p>`;
    return `
      <div data-screen="item" data-kind="${esc(kind)}" class="view" data-phase="${esc(phase)}">
        ${picture}
        ${heading}
        ${phase === "listening" ? renderListening(item) : ""}
        ${phase === "feedback" ? renderFeedback() : ""}
        ${phase === "prompt" ? renderPromptDock(item) : ""}
        ${phase === "feedback" ? renderFeedbackDock() : ""}
        ${phase !== "listening" && S.micStuck ? micStuckBox() : ""}
      </div>
    `;
  }

  // ---------- 找出來 ----------
  // Answered by saying it; when the picture comes and what counts as right: js/find.js. The pictures are
  // in the friend's thought, not on cards, and only the microphone looks like something to use
  // (TY, 2026-12-26: 「怎麼讓他不要以為可以用選的」).
  const CLOUD = [[70, 95, 50], [120, 62, 50], [185, 55, 52], [250, 62, 50], [300, 95, 50], [255, 132, 48], [185, 138, 50], [115, 132, 48], [185, 95, 70], [120, 95, 55], [250, 95, 55]];
  const cloudArt = () => `<svg class="find-shape" viewBox="16 0 338 192" aria-hidden="true" focusable="false">${[["#cdbba6", 2.2], ["#fffefb", 0]].map(([fill, more]) => CLOUD.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + more}" fill="${fill}"/>`).join("")).join("")}</svg>`;
  const SAYS_ART = `<svg class="find-shape" viewBox="16 0 338 192" aria-hidden="true" focusable="false"><path d="M58 4 H312 a32 32 0 0 1 32 32 V134 a32 32 0 0 1 -32 32 H200 L165 190 L170 166 H58 a32 32 0 0 1 -32 -32 V36 a32 32 0 0 1 32 -32z" fill="#fffefb" stroke="#f0b429" stroke-width="4" stroke-linejoin="round"/></svg>`;
  const ASK_ART = `<svg class="find-ask" viewBox="0 0 64 90" aria-hidden="true" focusable="false"><path d="M9 26 C9 2 55 0 55 28 C55 48 32 47 32 66" fill="none" stroke="#5aa9c9" stroke-width="11" stroke-linecap="round"/><circle cx="32" cy="82" r="7" fill="#5aa9c9"/></svg>`;
  const findOver = () => {
    const step = S.session.selfStep;
    return Boolean(S.session.phase === "feedback" && S.session.judge && step && step.then === "advance");
  };

  function findScene(item) {
    const tries = S.session.attempts || 0;
    const over = findOver();
    const what = findApi.shows(item, tries, over);
    const follow = !over && findApi.follows(tries);
    const pics = what === "question" ? [] : what === "all" ? daily.choiceOrder(item, choiceSeed()) : [item.choices[0]];
    const draw = (one) => (one.img
      ? `<img src="${esc(one.img)}" alt="${esc(one.name)}" draggable="false">`
      : `<b role="img" aria-label="${esc(one.name)}">${one.emoji}</b>`);
    return `
      <div class="find-scene${follow ? " says" : ""}" data-act="find-nudge" data-shows="${what}">
        <div class="find-thought">
          ${follow ? SAYS_ART : cloudArt()}
          <div class="find-pics n${pics.length}">${pics.length ? pics.map(draw).join("") : ASK_ART}</div>
        </div>
        ${follow ? "" : `<i class="find-dot"></i><i class="find-dot small"></i>`}
        <div class="find-pet">${petArt(follow || over ? "jump" : "happy")}</div>
      </div>
    `;
  }

  function renderFind(item, phase) {
    const over = findOver();
    // A miss keeps the page of the question: the picture is there and the ear is on.
    const again = phase === "feedback" && !over;
    return `
      <div data-screen="item" data-kind="comprehension" class="view find" data-phase="${esc(phase)}">
        <p class="prompt">${esc(plannedPrompt().screen)}</p>
        ${findScene(item)}
        ${phase === "listening" ? renderListening(item) : ""}
        ${over ? `${renderFeedback()}${renderFeedbackDock()}` : ""}
        ${phase === "prompt" || again ? renderPromptDock(item) : ""}
        ${phase !== "listening" && S.micStuck ? micStuckBox() : ""}
      </div>
    `;
  }

  // A tap on the pictures chooses nothing: what jumps is what the child should use.
  function findNudge() {
    const el = document.querySelector(".find .listen-cue, .find .mic-slot .btn");
    if (!el) return;
    el.classList.remove("find-jump");
    void el.offsetWidth;
    el.classList.add("find-jump");
  }

  // ---------- 麥克風 ----------
  // TY, 2026-12-26: 「小朋友常常提早講沒錄到 急著按錄音 反而按到錄音結束鈕」. The microphone opens as soon
  // as the question has been said, with nothing in between; the picture of the microphone shows
  // only once the phone is really recording; and nothing on the screen can end the recording
  // before the child has been heard. A child who stays quiet is not stuck: listening ends by itself.

  const MIC_ACTS = {
    session: ["listen", "stop-listen"],
    ls: ["ls-mic", "ls-stop"],
    zy: ["zy-mic", "zy-stop"],
    en: ["en-mic", "en-stop"],
    tw: ["tw-mic", "tw-stop"],
    jump: ["jump-say", "jump-stop"],
    silly: ["silly-say", "silly-stop"],
  };
  const MIC_STOPS = new Set(Object.values(MIC_ACTS).map((acts) => acts[1]));
  // While the phone opens the microphone these would talk over it or leave it running.
  const NOT_WHILE_OPENING = new Set(["replay", "slow", "next", "game-again", "jump-help"]);

  const recording = () => mic === "live" || mic === "heard";

  // A parent can leave the microphone off (TY, 2026-12-28: 「如果願意練習說話就按同意麥克風」): on the set-up
  // page (renderSetMic), by not allowing it when the phone asks, or in 家長角落 → 設定. Kept on this phone only,
  // as each phone asks for itself. Every question to be said then plays its example, the child says it, and
  // goes on with 下一個 (sayAlone, sessionAlone), as in a browser that cannot listen; nothing is counted.
  const MIC_KEY = "bobo.mic.v1";
  const micOff = () => store.readRaw(MIC_KEY) === "off";
  const canHear = () => speech.recognitionSupported() && !micOff();
  const ALONE_NOTE = "自己說說看，再按下一個。";
  const ALONE_NOTE_UNIT = "自己說說看，再按下一題。"; // the button's words in the units
  const ALONE_WAIT = 3000; // time for the child's own try before the example

  // run: S.zy, S.en, S.tw or S.ls after its question was said. model: shows and says the example; left out
  // where the question was the example.
  function sayAlone(run, alive, model) {
    run.phase = "wait";
    run.level = "";
    run.micNote = run === S.ls ? ALONE_NOTE : ALONE_NOTE_UNIT;
    render();
    if (!model) return;
    setTimeout(() => {
      if (!alive() || run.phase !== "wait") return;
      const lines = model();
      render();
      speech.speakSeq(lines);
    }, ALONE_WAIT);
  }

  // The page of a question stays as it was until the recording has begun.
  const shownPhase = (phase) => (phase === "listening" && !recording() ? "prompt" : phase);

  // The one big button of a speaking question. unit: a key of MIC_ACTS.
  function micSlot(unit, opts) {
    const { target, label } = opts || {};
    return `<div class="mic-slot" data-mic="${unit}" data-target="${esc(target || "")}" data-label="${esc(label || "我來說")}">${micButton(unit, target, label)}</div>`;
  }

  function micButton(unit, target, label) {
    const [start, stop] = MIC_ACTS[unit];
    const size = unit === "session" || unit === "jump" ? "" : " ls-big";
    const said = target ? ` data-listen-target="${esc(target)}"` : "";
    const drawn = (icon, words) => `<span class="btn-ico" aria-hidden="true">${icons.svg(icon)}</span><span class="btn-label">${esc(words)}</span>`;
    if (!canHear()) return mic === "ask" ? `<span class="btn mic-ear${size}">${drawn("ear", "先聽")}</span>` : "";
    if (mic === "heard") return `<button type="button" class="btn btn-gold${size}" data-act="${stop}"${said}>${drawn("check", "我說完了")}</button>`;
    // The same room, empty: there is nothing to press before the child has been heard.
    if (mic === "live") return `<span class="btn btn-gold mic-room${size}" aria-hidden="true"${said}>${drawn("check", "我說完了")}</span>`;
    // Not a button to look at, but a child who cannot wait may press the ear: the question stops
    // and the microphone opens.
    if (mic === "ask") return `<button type="button" class="btn mic-ear${size}" data-act="${start}"${said}>${drawn("ear", "先聽")}</button>`;
    if (mic === "opening") return `<span class="btn ${micByTap ? "mic-soon" : "mic-ear"}${size}"${said}>${micByTap ? drawn("mic", "等一下") : drawn("ear", "先聽")}</span>`;
    return `<button type="button" class="btn btn-primary${size}" data-act="${start}"${said}>${drawn("mic", label || "我來說")}</button>`;
  }

  // Only the button is drawn again, so the words heard so far stay on the screen.
  function setMic(state) {
    mic = state;
    const slot = document.querySelector("[data-mic]");
    if (slot) slot.innerHTML = micButton(slot.dataset.mic, slot.dataset.target, slot.dataset.label);
  }

  // The big yellow microphone with rings while it records.
  function micCue(auto) {
    return `
          <div class="listen-cue" aria-hidden="true">${icons.svg("mic")}</div>
          <p class="caption" data-caption role="status">${esc(auto ? "換你說了！" : "我在聽…")}</p>`;
  }

  // Says the lines with the ear on the screen, then listens at once. alive: this question is still
  // the one on the screen. noAuto: the child presses 「我來說」 (a parent's pick, or this browser).
  function askThenListen(lines, alive, listen, noAuto, say) {
    const flow = { listen: true };
    const played = say ? say([].concat(lines), flow) : speech.speakSeq([].concat(lines), undefined, flow);
    const turn = ++micTurn;
    setMic("ask");
    Promise.resolve(played).then(() => {
      const mine = turn === micTurn;
      if (!alive()) {
        if (mine) setMic("idle");
        return;
      }
      if (!lsCanAutoListen()) {
        if (mine) mic = "idle";
        noAuto();
        return;
      }
      listen(true);
    });
  }

  // speech.listen with the screen that goes with it. auto: nobody tapped.
  function openMic(auto, alive, options) {
    const turn = ++micTurn;
    const mine = () => turn === micTurn && alive();
    micByTap = !auto;
    setMic("opening");
    return speech.listen(Object.assign({}, options, {
      onOpen() {
        if (!mine() || mic !== "opening") return;
        mic = "live";
        render();
      },
      onVoice() {
        setTimeout(() => { if (mine() && mic === "live") setMic("heard"); }, HEARD_DELAY);
      },
      onPartial(text) {
        const node = document.querySelector("[data-caption]");
        if (node && text && turn === micTurn) node.textContent = text;
        if (options && options.onPartial) options.onPartial(text);
      },
    })).then((result) => {
      if (turn === micTurn) mic = "idle";
      // One listening that failed by itself took the opening by itself away until the app was loaded again. Once a
      // tap has been heard it is tried again, one time: a browser that always wants a tap says no to it again.
      if (!auto && result && result.ok && S.autoBlocked && !S.autoAgain) {
        S.autoAgain = true;
        S.autoBlocked = false;
      }
      return result;
    });
  }

  function micStuckBox() {
    return `
      <section class="mic-stuck" role="note">
        <p>麥克風好像停住了：孩子有說話，可是一直沒聽到。新的 iPhone Safari 有時會這樣，重新整理頁面就會好。做到哪一題會保留。</p>
        <button type="button" class="btn btn-ghost" data-act="reload-mic">${ico("🔄", "重新開始麥克風")}</button>
      </section>
    `;
  }

  function renderListening(item) {
    const target = S.session.kind === "articulation" ? item.text : item.keyword || item.answer;
    return `${micCue(S.session.autoListening)}
      <div class="dock">${micSlot("session", { target })}</div>
    `;
  }

  function renderPromptDock(item) {
    const target = S.session.kind === "articulation" ? item.text : (item.keyword || item.answer || "");
    const small = (act, icon, label) => `<button type="button" class="btn btn-ghost" data-act="${act}">${ico(icon, label)}</button>`;
    // Beside 再聽一次, not under it: a third row lay under Safari's bar at the bottom of the screen.
    const listenTools = (skip, hint) => {
      const tools = [small("replay", "🔊", "再聽一次")];
      if (hint) tools.push(small("find-hint", "👀", "看圖"));
      if (S.session.kind === "articulation") tools.push(small("slow", "🐢", "慢慢說"));
      if (skip) tools.push(small("next", "➡️", "下一個"));
      return `<div class="btn-row n${tools.length}">${tools.join("")}</div>`;
    };
    if (!canHear()) {
      const hint = S.session.kind === "comprehension" && !item.look && !(S.session.attempts > 0);
      return `
        <p class="caption">${ALONE_NOTE}</p>
        <div class="dock">
          ${listenTools(false, hint)}
          <button type="button" class="btn btn-primary" data-act="next">${ico("➡️", "下一個")}</button>
        </div>
      `;
    }
    const note = S.session.listenNote === "nohear"
      ? "想說的時候，按「我來說」。"
      : S.session.listenNote === "tap"
      ? "按「我來說」，再說給我聽。"
      : S.session.phase === "feedback" && S.session.judge
      ? petText(S.session.judge.child)
      : "";
    // The caption line keeps its height even when empty, so the buttons do not move just
    // as the child reaches for 「我來說」.
    return `
      <p class="caption caption-slot">${note ? esc(note) : "&nbsp;"}</p>
      <div class="dock">
        ${micSlot("session", { target })}
        ${listenTools(skipAllowed())}
      </div>
    `;
  }

  function skipAllowed() {
    const sess = S.session;
    if (!sess) return true;
    return flowApi.canSkip({
      attempts: sess.attempts,
      supported: canHear(),
      stuck: Boolean(S.micStuck),
    });
  }

  function renderFeedback() {
    const result = S.session.judge;
    if (!result) return "";
    const stars = result.level === "got-it";
    const heardClass = S.session.kind === "expression" ? "heard heard-big" : "heard";
    return `
      <button type="button" class="feedback" data-act="replay-feedback" data-level="${esc(result.level)}">
        ${stars ? confetti() : ""}
        <span class="feedback-say">${esc(petText(result.child))}</span>
        <span class="replay-hint">按這裡再聽一次</span>
      </button>
      ${result.reason && (OPEN_PARENT.has(result.reason) || result.reason === "network") ? `<p class="whisper mic-why">給爸爸媽媽：${esc(result.parentHint)}</p>` : ""}
      ${result.heard ? `<p class="${heardClass}">我聽到：${esc(result.heard)}</p>` : ""}
    `;
  }

  function renderFeedbackDock() {
    const result = S.session.judge;
    const plan = flowApi.retryPlan(result && result.level, S.session.attempts);
    if (S.session.kind === "comprehension") {
      return `<div class="dock"><button type="button" class="btn btn-primary" data-act="next">${ico("➡️", "下一個")}</button></div>`;
    }
    const retry = `<button type="button" class="btn ${plan.primary === "retry" ? "btn-primary" : "btn-ghost"}" data-act="retry">${ico("🎤", "再試一次")}</button>`;
    const next = `<button type="button" class="btn ${plan.primary === "next" ? "btn-primary" : "btn-ghost"}" data-act="next">${ico("➡️", "下一個")}</button>`;
    return `<div class="dock dock-pair">${plan.primary === "retry" ? retry + next : next + retry}</div>`;
  }

  function choiceSeed() {
    const plan = S.plan || {};
    return `${plan.profileId || ""}|${plan.date || ""}|r${plan.round || 0}`;
  }

  function renderReward() {
    return `
      <div data-screen="reward" class="view">
        <section class="hero">
          <div class="bobo-wrap">${petArt("jump")}</div>
          <h1>你好棒</h1>
          <p class="prompt">完成一個小任務了。</p>
          <p class="lead">我好開心。</p>
          ${stampRow(true)}
          <button type="button" class="btn btn-primary" data-act="continue-reward">繼續下一個</button>
        </section>
      </div>
    `;
  }

  function renderRoundEnd() {
    const more = S.session.kind === "articulation" && S.groupId && hasMoreWords();
    return `
      <div data-screen="round-end" class="view">
        <section class="hero">
          <div class="bobo-wrap">${petArt("happy")}</div>
          <h1>這一組玩完了</h1>
          <p class="lead">你很努力喔！</p>
          <button type="button" class="btn btn-primary" data-act="home">回首頁</button>
          ${more ? `<button type="button" class="btn btn-ghost" data-act="more-words">再玩幾個</button>` : ""}
        </section>
      </div>
    `;
  }

  // A round of 說話練習 is over: the same page as in the other units, and 聽故事, which has no button of
  // its own on the home page.
  function renderSayDone() {
    return `
      <div data-screen="say-done" class="view zy">
        ${confetti()}
        <div class="mt-done" aria-hidden="true">${icons.svg("say")}</div>
        <p class="lead">${esc(petsApi.lines.sayDone)}</p>
        ${stampRow()}
        <button type="button" class="btn btn-primary" data-act="start-day">${againLabel("say")}</button>
        <div class="btn-row">
          <button type="button" class="btn btn-ghost" data-act="stories">${ico("📖", "聽故事")}</button>
          <button type="button" class="btn btn-ghost" data-act="home">${ico("🏠", "回首頁")}</button>
        </div>
      </div>
    `;
  }

  function renderRest() {
    return `
      <div class="overlay">
        <div class="sheet" role="dialog" aria-label="要休息嗎">
          <h2>要休息嗎？</h2>
          <p class="whisper">休息一下也很好。下次可以從這裡繼續。</p>
          <button type="button" class="btn btn-primary" data-act="rest-no">繼續玩</button>
          <button type="button" class="btn btn-ghost" data-act="rest-yes">先回家</button>
        </div>
      </div>
    `;
  }

  function renderGroups() {
    return `
      <div data-screen="groups" class="view">
        <h1>發音／構音</h1>
        <p class="whisper">選一組聲音。一輪大約四個詞。先聽，再說。</p>
        ${data.groups.map((group) => `
          <button type="button" class="group-card" data-act="group" data-id="${esc(group.id)}">
            <span>
              <strong>${esc(group.name)}</strong>
              <small>${esc(group.hint)}。${esc(group.note)}</small>
            </span>
          </button>
        `).join("")}
      </div>
    `;
  }

  function renderLanguage() {
    return `
      <div data-screen="language" class="view">
        <h1>語言理解與表達</h1>
        <p class="whisper">兩種小活動。先聽題目，孩子自己說。</p>
        <button type="button" class="area-card" data-act="free-comp">
          <span class="area-emoji" aria-hidden="true">${icons.svg("find")}</span>
          <span><strong>聽一聽，找出來</strong><small>聽題目，說出答案</small></span>
        </button>
        <button type="button" class="area-card" data-act="free-expr">
          <span class="area-emoji" aria-hidden="true">${icons.svg("chat")}</span>
          <span><strong>看圖說一說</strong><small>看圖片，說說看</small></span>
        </button>
        <section class="card" style="padding:14px">
          <h2>怎麼陪</h2>
          ${data.tips.map((tip) => `<p class="whisper">${esc(tip)}</p>`).join("")}
        </section>
      </div>
    `;
  }

  // Every story is open from the start: a lock would need explaining.
  function renderStories() {
    return `
      <div data-screen="stories" class="view">
        <h1>小故事</h1>
        <h2>聽故事</h2>
        <p class="whisper">點開來就會念。</p>
        ${data.stories.map((story) => `
          <button type="button" class="story-card" data-act="open-story" data-id="${esc(story.id)}">
            <span class="area-emoji" aria-hidden="true">${story.emoji}</span>
            <span><strong>${esc(story.title)}</strong></span>
          </button>
        `).join("")}
      </div>
    `;
  }

  function renderConsent() {
    const on = analyticsApi.consented();
    return `
        <p>傳送每日作答題數、答對次數與統計用代碼（不含姓名），用於了解使用人數、答題正確率與題目數量是否足夠。</p>
        <p>不會傳送孩子的綽號、說話內容或錄音。</p>
        <button type="button" class="chip ${on ? "on" : ""}" data-act="analytics-toggle">${on ? "已開啟，點按關閉" : "已關閉，點按開啟"}</button>
    `;
  }

  // ---------- 聽故事再說・看圖說故事 ----------
  // Both run inside 說話練習 as one daily task (daily.js), not from a button of their own.
  // 聽故事再說: the child listens to a picture story, answers three questions, then tells it back one
  // picture at a time. 看圖說故事: nothing is read first; the child puts the four pictures
  // in order (排排看), then tells them one by one. Bobo listens by himself after each prompt, judges what the phone
  // heard and carries the child on: a hint, then a model sentence to repeat, then praise
  // and the next step. No adult button is needed at any point.

  function talkStory(id) {
    return data.listenStoriesById[id] || data.pictureStoriesById[id] || null;
  }

  function currentLs() {
    const ls = S.ls;
    if (!ls) return null;
    const story = talkStory(ls.id);
    if (!story) return null;
    return { ls, story, step: ls.steps[ls.at] || null };
  }

  function lsAlive(ls, ticket) {
    return S.route === "listen-story" && S.ls === ls && ls.ticket === ticket
      && document.visibilityState !== "hidden";
  }

  function lsCanAutoListen() {
    return canHear()
      && !S.autoBlocked;
  }

  // `taskId` is the daily task this story belongs to; finishing it finishes that task.
  function openListenStory(id, taskId) {
    const story = talkStory(id);
    if (!story) return;
    clearTimeout(lsTimer);
    S.ls = {
      id, steps: storyTalk.steps(story), at: 0, attempts: 0, phase: "play", say: "", heard: "", log: [], ticket: 0,
      taskId: taskId || "", placed: [], order: [],
    };
    S.route = "listen-story";
    runLsStep();
  }

  // 排排看: the four pictures shuffled, never already in story order.
  function shuffledPanels(story) {
    const ids = story.panels.map((_, index) => index);
    for (let tries = 0; tries < 8; tries += 1) {
      const order = narrativeShuffle(ids);
      if (order.some((id, index) => id !== index)) return order;
    }
    return ids.slice().reverse();
  }

  function narrativeShuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // 排排看, 聽一句找一張: the picture to find next is the next empty spot.
  function lsPickLine(ls, story) {
    const panel = story.panels[ls.placed.length];
    return panel ? panel.text : "";
  }

  // Whoever tells this story says every word of it (js/voices.js, TELLERS); none: the voice of the phone.
  function lsSay(lines, flow) {
    const { story } = currentLs() || {};
    return speech.speakSeq(lines, undefined, Object.assign({}, flow, { by: (story && story.voice) || "" }));
  }

  function lsPlace(index) {
    const cur = currentLs();
    if (!cur || !cur.step || cur.step.type !== "order") return;
    const { ls, story } = cur;
    if (ls.phase !== "order" || ls.placed.includes(index)) return;
    speech.unlock();
    clearTimeout(lsTimer);
    const target = ls.placed.length;
    const judged = storyTalk.judgePick(target, index, ls.misses);
    if (judged.then === "again") {
      ls.misses += 1;
      ls.orderMisses += 1;
      ls.wrong = index;
      countAnswer(ls, ls.at, [["story", `${story.id}/order`]], false);
      render();
      lsSay(missed(true, lsPickLine(ls, story)));
      return;
    }
    if (judged.then === "show") ls.orderMisses += 1;
    ls.placed.push(target);
    ls.misses = 0;
    ls.wrong = -1;
    chime(judged.right ? "right" : "wrong");
    if (ls.placed.length < story.panels.length) {
      render();
      lsSay([judged.line, lsPickLine(ls, story)]);
      return;
    }
    // All four found: the story is in order.
    const own = ls.orderMisses === 0;
    ls.phase = "feedback";
    ls.level = "got-it";
    ls.say = storyTalk.LINES.orderRight;
    ls.log.push({ type: "order", own });
    ls.stepLogged = true;
    countAnswer(ls, ls.at, [["story", `${story.id}/order`]], own);
    eventsApi.record({
      itemId: `${story.id}-order`,
      category: "story",
      focus: "",
      attempt: ls.orderMisses + 1,
      level: own ? "got-it" : "try",
      date: S.plan ? S.plan.date : "",
      round: S.plan && S.plan.round ? S.plan.round : 0,
    });
    giveCoins(1);
    render();
    ls.ticket += 1;
    const ticket = ls.ticket;
    const played = lsSay([judged.line, storyTalk.LINES.orderRight]);
    Promise.resolve(played).then(() => {
      lsTimer = setTimeout(() => {
        if (!lsAlive(ls, ticket)) return;
        ls.at += 1;
        runLsStep();
      }, SELF_ADVANCE_DELAY);
    });
  }

  function runLsStep() {
    const cur = currentLs();
    if (!cur) return;
    const { ls, story, step } = cur;
    clearTimeout(lsTimer);
    ls.ticket += 1;
    const ticket = ls.ticket;
    ls.attempts = 0;
    ls.heard = "";
    ls.micNote = "";
    ls.hit = [];
    ls.stepLogged = false;
    if (!step) {
      finishLs();
      return;
    }
    const prev = ls.steps[ls.at - 1];
    let intro = "";
    if (prev && prev.type !== "ask" && step.type === "ask") intro = storyTalk.LINES.toAsk;
    if (prev && prev.type !== "tell" && step.type === "tell") intro = storyTalk.LINES.toTell;
    // The first time Bobo stops mid-story, say once how 接下去 works.
    if (step.type === "fill" && !ls.steps.slice(0, ls.at).some((item) => item.type === "fill")) {
      intro = storyTalk.LINES.fillLead;
    }
    if (step.type === "order") {
      ls.phase = "order";
      ls.placed = [];
      ls.order = shuffledPanels(story);
      ls.misses = 0;
      ls.orderMisses = 0;
      ls.wrong = -1;
      ls.say = storyTalk.LINES.orderAsk;
      render();
      lsSay([lsPickLine(ls, story), ls.say]);
      return;
    }
    if (step.type === "listen") {
      ls.phase = "play";
      ls.say = story.panels[step.panel].text;
      render();
      const played = lsSay([intro, ls.say].filter(Boolean));
      Promise.resolve(played).then(() => {
        if (!lsAlive(ls, ticket)) return;
        lsTimer = setTimeout(() => {
          if (!lsAlive(ls, ticket)) return;
          ls.at += 1;
          runLsStep();
        }, 900);
      });
      return;
    }
    ls.phase = "prompt";
    ls.say = storyTalk.stepPrompt(story, step);
    render();
    lsSpeakThenListen([intro, ls.say].filter(Boolean), ls, ticket);
  }

  function lsSpeakThenListen(lines, ls, ticket) {
    askThenListen(lines, () => lsAlive(ls, ticket), lsListen, () => {
      if (!canHear()) {
        const { story, step } = currentLs();
        ls.stepLogged = true;
        sayAlone(ls, () => lsAlive(ls, ticket), () => {
          ls.say = storyTalk.respond(story, step, { level: "none" }, 1, { then: "wait" }).line;
          return [ls.say];
        });
        return;
      }
      ls.phase = "prompt";
      render();
    }, lsSay);
  }

  function lsListen(auto) {
    const cur = currentLs();
    if (!cur || !cur.step || cur.step.type === "listen") return;
    const { ls, step } = cur;
    clearTimeout(lsTimer);
    ls.ticket += 1;
    const ticket = ls.ticket;
    speech.cancel();
    if (!auto) speech.unlock();
    ls.phase = "listening";
    ls.autoListening = !!auto;
    ls.heard = "";
    ls.micNote = "";
    const long = step.type === "tell" || step.type === "share" || step.type === "quiz";
    openMic(auto, () => lsAlive(ls, ticket), long ? { ms: 15000, max: 30000, long: true } : {}).then((result) => {
      if (!lsAlive(ls, ticket)) return;
      onLsHeard(result, auto);
    });
  }

  function onLsHeard(result, auto) {
    const cur = currentLs();
    if (!cur) return;
    const { ls } = cur;
    const override = typeof window.__BOBO_HEARD === "string" ? window.__BOBO_HEARD : "";
    if (override) {
      judgeLs(override, null);
      return;
    }
    noteMicMiss(result);
    if (!result || !result.ok) {
      const reason = (result && result.reason) || "unsupported";
      if (auto && flowApi.autoListenMiss(reason) === "tap-first") {
        // This browser wants a tap before the microphone: show the big button.
        S.autoBlocked = true;
        ls.phase = "prompt";
        render();
        lsSay(storyTalk.LINES.tap);
        return;
      }
      judgeLs("", reason);
      return;
    }
    judgeLs(result.transcript, null, result.alternatives);
  }

  // also: what else the phone may have heard (speech.listen, alternatives).
  function lsJudge({ ls, story, step }, transcript, also) {
    const opts = { phones: judgeApi.SOUNDS, normalize: judgeApi.normalizeHeard, also, story };
    if (step.type === "ask") return storyTalk.judgeAnswer(story.questions[step.index], transcript, opts);
    if (step.type === "fill") return storyTalk.judgeAnswer(story.fills[step.index], transcript, opts);
    if (step.type === "share") return storyTalk.judgeShare(transcript, opts);
    if (step.type === "quiz") return storyTalk.judgeQuiz(story.panels[step.panel], transcript, opts);
    // After a miss the picture's question was asked: an answer to that is enough.
    return storyTalk.judgeTell(story.panels[step.panel], transcript, Object.assign(opts, { asked: ls.attempts > 0 }));
  }

  function judgeLs(transcript, reason, also) {
    const cur = currentLs();
    if (!cur) return;
    const { ls, story, step } = cur;
    const judged = lsJudge(cur, transcript, also);
    if (step.type === "tell") ls.hit = judged.hit || [];
    if (judged.level !== "got-it") ls.attempts += 1;
    // A story never waits on a grown-up: when the microphone only needs a tap, the child
    // tries again with 我來說; when it cannot be used, the pet says the sentence and goes on.
    const self = flowApi.selfPacedStep(judged.level, ls.attempts, {
      reason: reason || undefined,
      canListen: lsCanAutoListen() || canHear(),
      retryAfter: flowApi.STORY_RETRY_AFTER,
    });
    const reply = storyTalk.respond(story, step, judged, ls.attempts, self);
    ls.heard = judged.heard;
    ls.micNote = reason && OPEN_PARENT.has(reason) ? (FAIL_CHILD[reason] || "") : "";
    ls.say = reply.line;
    ls.phase = reply.then === "wait" ? "wait" : "feedback";
    ls.level = judged.level;
    const place = step.type === "ask" || step.type === "fill" ? step.index + 1 : step.panel + 1;
    // unsure: the phone did not make out the answer, so it is neither right nor wrong in 答題正確率.
    countSpoken(ls, ls.at, [["story", `${story.id}/${step.type}-${place}`]], judged.level, judged.heard, reply.then !== "listen", judged.level === "unsure");
    if (reply.then !== "listen") {
      ls.log.push({ type: step.type, own: reply.own });
      ls.stepLogged = true;
      eventsApi.record({
        itemId: `${story.id}-${step.type}-${place}`,
        category: "story",
        focus: "",
        attempt: ls.attempts + 1,
        level: judged.level === "got-it" ? "got-it" : "try",
        date: S.plan ? S.plan.date : "",
        round: S.plan && S.plan.round ? S.plan.round : 0,
      });
    }
    if (judged.level === "got-it" || (judged.level === "unsure" && reply.then !== "listen")) giveCoins(1);
    render();
    chime(judged.level === "got-it" ? "got" : "try");
    ls.ticket += 1;
    const ticket = ls.ticket;
    if (reply.then === "listen") {
      lsSpeakThenListen(reply.line, ls, ticket);
      return;
    }
    Promise.resolve(lsSay(reply.line)).then(() => {
      if (!lsAlive(ls, ticket)) return;
      lsTimer = setTimeout(() => {
        if (!lsAlive(ls, ticket)) return;
        ls.at += 1;
        runLsStep();
      }, SELF_ADVANCE_DELAY);
    });
  }

  function finishLs() {
    const cur = currentLs();
    if (!cur) return;
    const { ls } = cur;
    ls.phase = "done";
    ls.result = storyTalk.stars(ls.log);
    giveCoins(3);
    analyticsApi.flush();
    const task = ls.taskId && S.plan ? S.plan.tasks.find((item) => item.id === ls.taskId) : null;
    if (task && !task.done) finishStoryTask(task);
    render();
    chime("task");
    // A story with a voice of its own only shows that a unit is awake: that voice does not have the line.
    const played = lsSay(task ? withStamp(storyTalk.LINES.done, Boolean(cur.story.voice)) : storyTalk.LINES.done);
    if (!task) return;
    // In 說話練習 the next small task starts by itself, as after any other task.
    const ticket = ls.ticket;
    Promise.resolve(played).then(() => {
      lsTimer = setTimeout(() => {
        if (!lsAlive(ls, ticket) || S.restAsk || S.gate || giftWaits()) return;
        lsContinue();
      }, REWARD_DELAY);
    });
  }

  // The same rewards a daily task gives when its last item is done (see advance()).
  function finishStoryTask(task) {
    task.done = true;
    task.cursor = task.itemIds.length;
    store.saveDaily(S.plan);
    const round = S.plan.round || 0;
    if (round > 0) {
      grant(`task|${S.plan.date}|r${round}|${task.id}`, Math.max(2, 6 - round));
    } else {
      grant(`task|${S.plan.date}|r0|${task.id}`, XP_TASK);
      grantFood(`task-${task.id}`);
    }
    sayTaskDone();
  }

  function lsContinue() {
    clearTimeout(lsTimer);
    speech.cancel();
    S.ls = null;
    continueAfterReward();
  }

  function lsAgain() {
    const cur = currentLs();
    if (!cur || !cur.step) return;
    const { ls, story, step } = cur;
    if (step.type === "order") {
      if (ls.phase === "order") lsSay([lsPickLine(ls, story), storyTalk.LINES.orderAsk]);
      return;
    }
    if (ls.phase === "listening") return;
    clearTimeout(lsTimer);
    ls.ticket += 1;
    const ticket = ls.ticket;
    if (step.type === "listen") {
      ls.phase = "play";
      render();
      const played = lsSay(story.panels[step.panel].text);
      Promise.resolve(played).then(() => {
        if (!lsAlive(ls, ticket)) return;
        lsTimer = setTimeout(() => {
          if (!lsAlive(ls, ticket)) return;
          ls.at += 1;
          runLsStep();
        }, 900);
      });
      return;
    }
    // Hear the question again, or the model sentence once Bobo has said it.
    const line = ls.phase === "wait" || ls.attempts >= 2
      ? storyTalk.stepModel(story, step)
      : storyTalk.stepPrompt(story, step);
    if (ls.phase === "wait") {
      lsSay(line);
      return;
    }
    ls.phase = "prompt";
    render();
    lsSpeakThenListen([line], ls, ticket);
  }

  function lsNext() {
    const cur = currentLs();
    if (!cur) return;
    const { ls, step } = cur;
    if (skipHeld("story", ls, step)) return;
    clearTimeout(lsTimer);
    speech.stopListen();
    speech.cancel();
    if (step && step.type !== "listen" && !ls.stepLogged) {
      // Moving on without a heard answer still keeps the record honest: not on their own.
      ls.log.push({ type: step.type, own: false });
    }
    ls.at += 1;
    runLsStep();
  }

  // 排排看: four empty numbered spots on top; the shuffled pictures below. Bobo says the
  // next picture's sentence; tapping that picture puts it in the next spot.
  function renderStoryOrder(story, ls) {
    const answered = ls.phase === "feedback";
    const left = (ls.order || []).filter((index) => !ls.placed.includes(index));
    return `
      <div data-screen="listen-story" class="view ls" data-phase="${esc(ls.phase)}" data-step="order">
        <p class="whisper">${esc(story.title)}・排排看</p>
        <div class="ls-slots">
          ${story.panels.map((_, slot) => {
            const index = ls.placed[slot];
            return index === undefined
              ? `<span class="ls-slot"><b>${slot + 1}</b></span>`
              : `<span class="ls-slot filled"><img src="${esc(story.panels[index].img)}" alt="第${slot + 1}格"></span>`;
          }).join("")}
        </div>
        ${answered ? `
          <div class="feedback ls-feedback" data-level="${esc(ls.level || "")}">
            ${ls.level === "got-it" ? confetti() : ""}
            <span class="feedback-say">${esc(ls.say)}</span>
          </div>
        ` : `<p class="lead ls-say">${esc(ls.say)}</p>`}
        <div class="ls-pick">
          ${left.map((index) => `
            <button type="button" class="ls-pick-card${index === ls.wrong ? " wrong" : ""}" data-act="ls-place" data-index="${index}" aria-label="一張圖" ${answered ? "disabled" : ""}>
              <img src="${esc(story.panels[index].img)}" alt="">
            </button>
          `).join("")}
        </div>
        ${answered ? (ls.level === "got-it" ? `<button type="button" class="btn btn-primary ls-big" data-act="ls-next">${ico("➡️", "下一個")}</button>` : "") : `
          <div class="btn-row zy-row">
            <button type="button" class="btn btn-ghost" data-act="ls-again">${ico("🔊", "再聽一次")}</button>
            <button type="button" class="btn btn-ghost" data-act="ls-next">${ico("➡️", "下一個")}</button>
          </div>
        `}
      </div>
    `;
  }

  function renderListenStory() {
    const cur = currentLs();
    if (!cur) return renderStories();
    const { ls, story, step } = cur;
    if (ls.phase === "done" || !step) {
      const res = ls.result || storyTalk.stars(ls.log);
      return `
        <div data-screen="listen-story" class="view ls" data-phase="done">
          ${confetti()}
          <h1>${esc(story.title)}</h1>
          <div class="ls-strip">${story.panels.map((panel) => `<img src="${esc(panel.img)}" alt="">`).join("")}</div>
          <p class="lead">故事說完了，你是說故事高手！</p>
          <p class="ls-stars" aria-label="自己說到 ${res.own} 個">${Array.from({ length: res.total }, (_, index) => `<i class="${index < res.own ? "on" : ""}"></i>`).join("")}</p>
          ${ls.taskId ? stampRow(true) : ""}
          ${ls.taskId ? `
            <button type="button" class="btn btn-primary" data-act="ls-continue">${ico("➡️", "繼續")}</button>
          ` : `
            <button type="button" class="btn btn-primary" data-act="ls-open" data-id="${esc(story.id)}">${ico("🔁", "再玩一次")}</button>
            <button type="button" class="btn btn-ghost" data-act="stories">回故事</button>
          `}
        </div>
      `;
    }
    if (step.type === "order") return renderStoryOrder(story, ls);
    const panelIndex = step.panel;
    const panel = story.panels[panelIndex];
    const STAGES = { listen: "聽故事", fill: "接下去", tell: "換你說", share: "說說你自己", order: "排排看", quiz: "問題" };
    const stage = step.type === "ask" ? `問題 ${step.index + 1}／${story.questions.length}` : STAGES[step.type] || "換你說";
    const cards = step.type === "tell" ? storyTalk.kindCards(panel, ls.hit) : [];
    const phase = shownPhase(ls.phase);
    const listening = phase === "listening";
    const answered = ls.phase === "feedback" || ls.phase === "wait";
    return `
      <div data-screen="listen-story" class="view ls" data-phase="${esc(phase)}" data-step="${esc(step.type)}">
        <p class="whisper">${esc(story.title)}・${esc(stage)}</p>
        <img class="ls-scene" src="${esc(panel.img)}" alt="第${panelIndex + 1}張圖">
        <div class="ls-strip" aria-hidden="true">
          ${story.panels.map((item, index) => `<img class="${index === panelIndex ? "on" : ""}" src="${esc(item.img)}" alt="">`).join("")}
        </div>
        ${answered ? `
          <div class="feedback ls-feedback" data-level="${esc(ls.level || "")}">
            ${ls.level === "got-it" ? confetti() : ""}
            <span class="feedback-say">${esc(ls.say)}</span>
          </div>
        ` : `<p class="lead ls-say">${esc(ls.say)}</p>`}
        ${cards.length ? `
          <p class="ls-kinds" aria-label="可以說的：${esc(cards.map((card) => card.label).join("、"))}">
            ${cards.map((card) => `<span class="ls-kind ${card.on ? "on" : ""}" data-kind="${esc(card.id)}">${card.on ? "✓ " : ""}${esc(card.label)}</span>`).join("")}
          </p>
        ` : ""}
        ${answered && ls.micNote ? `<p class="caption">${esc(petText(ls.micNote))}</p>` : ""}
        ${ls.heard ? `<p class="heard">我聽到：「${esc(ls.heard)}」</p>` : ""}
        ${step.type === "listen" ? `
          <div class="btn-row zy-row">
            <button type="button" class="btn btn-ghost" data-act="ls-again">${ico("🔁", "再聽一次")}</button>
            <button type="button" class="btn btn-ghost" data-act="ls-next">${ico("➡️", "下一張")}</button>
          </div>
        ` : ls.phase === "wait" ? `
          <div class="btn-row zy-row zy-row-go">
            <button type="button" class="btn btn-ghost" data-act="ls-again">${ico("🔊", "再聽一次")}</button>
            <button type="button" class="btn btn-primary ls-big" data-act="ls-next">${ico("➡️", "下一個")}</button>
          </div>
        ` : listening ? `
          <div class="zy-listen">${micCue(ls.autoListening)}</div>
          ${micSlot("ls")}
        ` : ls.phase === "feedback" && ls.level === "got-it" ? `
          <button type="button" class="btn btn-primary ls-big" data-act="ls-next">${ico("➡️", "下一個")}</button>
        ` : `
          ${micSlot("ls")}
          <div class="btn-row zy-row">
            <button type="button" class="btn btn-ghost" data-act="ls-again">${ico("🔊", "再聽一次")}</button>
            <button type="button" class="btn btn-ghost" data-act="ls-next">${ico("➡️", "下一個")}</button>
          </div>
        `}
      </div>
    `;
  }


  // ---------- 認識注音 ----------
  // One group of symbols at a time: meet each one (hear it with its picture word, say it
  // after the pet), find each one by its sound (tap the card), then say each one alone.
  // Like 聽故事再說, the microphone opens by itself and the child is carried on without an
  // adult: the picture word as a hint, then the symbol to repeat, then praise and go on.

  function openZhuyinList() {
    clearTimeout(zyTimer);
    speech.cancel();
    S.zy = null;
    S.route = "zhuyin";
    render();
  }

  // The level: a parent's pick in 家長 (meta.zhuyinLevelPick 1–3), or 自動 (0, the default),
  // which follows how the child answers (meta.zhuyinAuto). A level the child picked before
  // levels moved to 家長 (meta.zhuyinLevel) is where 自動 starts.
  function zyAuto() {
    return !(Number(S.meta && S.meta.zhuyinLevelPick) > 0);
  }

  function zyLevel() {
    if (!zyAuto()) return zhuyinApi.levelOf(S.meta.zhuyinLevelPick).id;
    return zhuyinApi.levelOf(S.meta && (S.meta.zhuyinAuto || S.meta.zhuyinLevel)).id;
  }

  // Questions answered by a tap (no microphone).
  const ZY_TAP = ["find", "spell", "sym2pic", "pic2sym", "trace", "twin", "tone"];
  const zyTap = (step) => !!step && ZY_TAP.includes(step.type);

  function currentZy() {
    const zy = S.zy;
    if (!zy) return null;
    const group = zy.group;
    if (!group) return null;
    return { zy, group, step: zy.steps[zy.at] || null };
  }

  function zyAlive(zy, ticket) {
    return S.route === "zhuyin-play" && S.zy === zy && zy.ticket === ticket
      && document.visibilityState !== "hidden";
  }

  // When each word was last asked (js/played.js), saved as soon as it is asked: a refresh or
  // leaving halfway keeps it, and the ones asked lately wait in the next rounds.
  function playedTimes(list) {
    return playedApi.times(S.meta && S.meta.played, list);
  }

  function notePlayed(list, keys) {
    if (!S.meta) return;
    S.meta.played = playedApi.note(S.meta.played, list, keys);
    store.saveMeta(S.meta);
  }

  // The same for a unit's round: each of its cards counts once, at its first question.
  function noteStep(round, list, key) {
    round.noted = round.noted || [];
    if (!key || round.noted.includes(key)) return;
    round.noted.push(key);
    notePlayed(list, [key]);
  }

  // A round mixes symbols from all 37 (TY: 不需要選注音，直接全部混著出題).
  function openZhuyin() {
    if (sleeps("zhuyin", openZhuyin)) return;
    clearTimeout(zyTimer);
    const level = zyLevel();
    if (hsResume(level)) return;
    // A round without a house has one game, 挑食怪獸 and 走到哪算哪 by turns; one that a child never met comes in the very next round.
    const ready = monsterApi.ready(S.meta);
    const game = roadApi.next(playedTimes("monster"), playedTimes("road"), !hsKnows("monster"), !hsKnows("road"));
    const fresh = ready && !hsKnows(game);
    if (hsTurn() && !fresh) {
      hsOpen(level);
      return;
    }
    const group = zhuyinApi.pickRound(level, undefined, S.meta && S.meta.zhuyinKnown, playedTimes("zhuyin"));
    // grade: the round's level (1–3); zy.level is how the last answer went.
    const plain = zhuyinApi.randomSteps(group, undefined, level, S.meta && S.meta.zhuyinWords, lookApi.maker(playedTimes("look")));
    const played = ready ? monsterApi.into(plain, (game === "road" ? roadApi : monsterApi).make(level, group.syms, playedTimes(game), undefined, fresh), fresh) : plain;
    const steps = ready ? toneApi.into(played, level, playedTimes("tone"), undefined, !hsKnows("tone")) : played;
    S.zy = { id: group.id, group, grade: level, steps, at: 0, attempts: 0, wrongs: 0, phase: "prompt", say: "", heard: "", log: [], ticket: 0 };
    S.route = "zhuyin-play";
    runZyStep();
  }

  // Every step the child has passed is kept at once (TY: 檢查每個紀錄方式是否一致): the picture
  // words shown and the symbols said alone, so a refresh in the middle of a round does not
  // bring them back. The round's score for 自動 still waits for the whole round.
  function zyKeep(zy) {
    const from = zy.kept || 0;
    if (!S.meta || zy.at <= from) return;
    const known = new Set(S.meta.zhuyinKnown || []);
    zy.log.forEach((row) => { if (row.type === "say" && row.own && row.sym) known.add(row.sym); });
    noteLearned("zhuyin", S.meta.zhuyinKnown, Array.from(known));
    S.meta.zhuyinKnown = Array.from(known);
    S.meta.zhuyinWords = zhuyinApi.seenWords(S.meta.zhuyinWords, zy.steps.slice(from, zy.at));
    zy.kept = zy.at;
    store.saveMeta(S.meta);
  }

  function runZyStep() {
    const cur = currentZy();
    if (!cur) return;
    const { zy, step } = cur;
    clearTimeout(zyTimer);
    zyKeep(zy);
    zy.ticket += 1;
    const ticket = zy.ticket;
    zy.attempts = 0;
    zy.wrongs = 0;
    zy.heard = "";
    zy.micNote = "";
    zy.pic = false;
    zy.hint = false;
    zy.tapped = "";
    zy.level = "";
    if (!step) {
      finishZy();
      return;
    }
    if (zy.house) hsSave(zy);
    // The fireworks of a finished house come first.
    if (step.type !== "house-end" && pauseHere(runZyStep)) return;
    if (hsStep(step)) {
      hsBegin(zy, step);
      return;
    }
    if (step.type === "monster") {
      notePlayed("monster", ["#"].concat(step.syms, step.things.map((one) => one.word)));
      monsterPlay.start(zy, step);
      return;
    }
    if (step.type === "tone") {
      notePlayed("tone", [step.word]);
      tonePlay.start(zy, step);
      return;
    }
    if (step.type === "road") {
      notePlayed("road", ["#"].concat(step.forks.flatMap((fork) => fork.signs), step.free));
      roadPlay.start(zy, step);
      return;
    }
    noteStep(zy, "zhuyin", step.sym);
    if (lookApi.KINDS.includes(step.type)) notePlayed("look", [step.type]);
    zy.phase = "prompt";
    if (zyDrawn[step.type]) {
      zyDrawn[step.type].start(zy, step);
      return;
    }
    zy.say = zhuyinApi.stepPrompt(step).join("");
    render();
    const lines = zhuyinApi.stepLines(zy.steps[zy.at - 1], step);
    if (zyTap(step)) {
      speech.speakSeq(lines);
      return;
    }
    zySpeakThenListen(lines, zy, ticket);
  }

  function zySpeakThenListen(lines, zy, ticket) {
    askThenListen(lines, () => zyAlive(zy, ticket), zyListen, () => {
      if (!canHear()) {
        const { step } = currentZy();
        sayAlone(zy, () => zyAlive(zy, ticket), step.type === "meet" ? null : () => {
          zy.pic = true;
          return zhuyinApi.respond(step, { level: "none" }, 1, { then: "wait" }, zy.grade).lines;
        });
        return;
      }
      zy.phase = "prompt";
      render();
    });
  }

  function zyListen(auto) {
    const cur = currentZy();
    if (!cur || !cur.step || zyTap(cur.step)) return;
    const { zy } = cur;
    clearTimeout(zyTimer);
    zy.ticket += 1;
    const ticket = zy.ticket;
    speech.cancel();
    if (!auto) speech.unlock();
    zy.phase = "listening";
    zy.autoListening = !!auto;
    zy.heard = "";
    zy.micNote = "";
    openMic(auto, () => zyAlive(zy, ticket), {}).then((result) => {
      if (!zyAlive(zy, ticket)) return;
      onZyHeard(result, auto);
    });
  }

  function onZyHeard(result, auto) {
    const cur = currentZy();
    if (!cur) return;
    const { zy } = cur;
    const override = typeof window.__BOBO_HEARD === "string" ? window.__BOBO_HEARD : "";
    if (override) {
      judgeZy(override, null);
      return;
    }
    noteMicMiss(result);
    if (!result || !result.ok) {
      const reason = (result && result.reason) || "unsupported";
      if (auto && flowApi.autoListenMiss(reason) === "tap-first") {
        S.autoBlocked = true;
        zy.phase = "prompt";
        render();
        speech.speak(zhuyinApi.LINES.tap);
        return;
      }
      judgeZy("", reason);
      return;
    }
    judgeZy(result.transcript, null);
  }

  function judgeZy(transcript, reason) {
    const cur = currentZy();
    if (!cur) return;
    const { zy, group, step } = cur;
    const judged = zhuyinApi.judgeSay(step.sym, transcript, { normalize: judgeApi.normalizeHeard });
    if (judged.level !== "got-it") zy.attempts += 1;
    const self = flowApi.selfPacedStep(judged.level, zy.attempts, {
      reason: reason || undefined,
      canListen: lsCanAutoListen(),
    });
    const reply = zhuyinApi.respond(step, judged, zy.attempts, self, zy.grade);
    zy.heard = judged.heard;
    zy.micNote = reason && OPEN_PARENT.has(reason) ? (FAIL_CHILD[reason] || "") : "";
    zy.say = reply.lines.join("");
    zy.phase = reply.then === "wait" ? "wait" : "feedback";
    zy.level = judged.level;
    if (reply.pic) zy.pic = true;
    if (step.type === "say") countSpoken(zy, zy.at, [["zhuyin", `${step.sym}/say`]], judged.level, judged.heard, reply.then !== "listen");
    if (reply.then !== "listen") {
      zy.log.push({ type: step.type, own: reply.own, sym: step.sym });
      eventsApi.record({
        itemId: `${group.id}-${step.type}-${step.sym}`,
        category: "zhuyin",
        focus: step.sym,
        attempt: zy.attempts + 1,
        level: judged.level === "got-it" ? "got-it" : "try",
        date: S.plan ? S.plan.date : "",
        round: S.plan && S.plan.round ? S.plan.round : 0,
      });
    }
    if (judged.level === "got-it") giveCoins(1);
    render();
    chime(judged.level === "got-it" ? "got" : "try");
    zy.ticket += 1;
    const ticket = zy.ticket;
    if (reply.then === "listen") {
      zySpeakThenListen(reply.lines, zy, ticket);
      return;
    }
    const played = speech.speakSeq(reply.lines);
    if (reply.then === "wait") return;
    Promise.resolve(played).then(() => {
      if (!zyAlive(zy, ticket)) return;
      zyTimer = setTimeout(() => {
        if (!zyAlive(zy, ticket)) return;
        zy.at += 1;
        runZyStep();
      }, ZY_ADVANCE_DELAY);
    });
  }

  // A tap on a card in 聽注音，選字卡. No microphone: the child hears a symbol and picks it.
  // Also a tap on a spelling in 聽詞語，選注音 (sym is then the spelling).
  function zyPick(sym) {
    const cur = currentZy();
    if (!cur || !zyTap(cur.step) || ["trace", "tone"].includes(cur.step.type) || zy0Done(cur.zy)) return;
    const { zy, step } = cur;
    clearTimeout(zyTimer);
    speech.cancel();
    speech.unlock();
    const res = step.type === "spell" ? zhuyinApi.pickSpell(step, sym, zy.wrongs, zy.grade)
      : step.type === "find" ? zhuyinApi.pick(step, sym, zy.wrongs, zy.grade)
      : step.type === "twin" ? lookApi.pick(step, sym, zy.wrongs)
        : zhuyinApi.pickPic(step, sym, zy.wrongs, zy.grade);
    countAnswer(zy, zy.at, [["zhuyin", `${step.sym}/${step.type}`]].concat(step.key ? [["zyword", step.key]] : []), res.ok);
    zy.tapped = sym;
    zy.say = res.say || res.lines.join("");
    zy.ticket += 1;
    if (!res.ok) {
      const first = !zy.wrongs;
      zy.wrongs += 1;
      if (res.hint) zy.hint = true;
      zy.level = "try";
      render();
      speech.speakSeq(missed(first, res.lines));
      return;
    }
    const kind = step.type === "spell" ? "find" : step.type;
    zyRight(zy, step, kind, { own: res.coin, coin: res.coin, attempt: zy.wrongs + 1, lines: res.lines });
  }

  // A tapped question, or one the finger draws, is answered: it is written down, the pet says its lines and the round goes on.
  function zyRight(zy, step, kind, { own, coin, attempt, lines }) {
    zy.phase = "feedback";
    zy.level = "got-it";
    zy.log.push({ type: kind, own, sym: step.sym });
    eventsApi.record({
      itemId: `${zy.group.id}-${kind}-${step.sym}`,
      category: "zhuyin",
      focus: step.sym,
      attempt,
      level: own ? "got-it" : "try",
      date: S.plan ? S.plan.date : "",
      round: S.plan && S.plan.round ? S.plan.round : 0,
    });
    if (coin) giveCoins(1);
    render();
    chime("right");
    zy.ticket += 1;
    const { ticket } = zy;
    Promise.resolve(speech.speakSeq(lines)).then(() => {
      if (!zyAlive(zy, ticket)) return;
      zyTimer = setTimeout(() => {
        if (!zyAlive(zy, ticket)) return;
        zy.at += 1;
        runZyStep();
      }, ZY_ADVANCE_DELAY);
    });
  }

  // ---------- 描注音, 描字母, 描數字 ----------
  // The board of js/trace.js in a round of 認識注音, 學英文 or 學數學. The page may be drawn again while the child
  // traces, so the board itself is kept (tracing.box) and put back into the new page.
  const TRACE_HELP_AT = 3; // so many times back to the start before the pet says to watch the hand
  let tracing = null;

  // At 困難 (step.free) three things follow each other on the same board (tracing.stage): "free", the child writes alone
  // and is judged (js/trace-judge.js); after a wrong order "show", the hand writes it; then "guide", the child writes it
  // along the dots. Any right one is done at once.
  function trMount() {
    const spot = document.querySelector(".tr-spot");
    const unit = S.route.split("-")[0];
    const cur = !spot ? null : unit === "zhuyin" ? currentZy() : unit === "math" ? currentMt() : currentEn();
    const step = cur && cur.step;
    if (tracing && tracing.step !== step) {
      tracing.game.stop();
      tracing = null;
    }
    if (!step) return;
    if (tracing) {
      spot.replaceWith(tracing.box);
      tracing.game.release();
      return;
    }
    const one = cur.zy || cur.en || cur.mt;
    const sym = step.digit || step.glyph || step.sym;
    tracing = { step, box: spot, game: null, unit, one, sym, stage: "" };
    one.wroteOwn = true;
    if (step.free) trFree(tracing);
    else trGuide(tracing);
  }

  const trOver = (now) => ({ zhuyin: trDone, math: mtTraced }[now.unit] || enTraced)(now.one, now.step);

  function trGuide(now) {
    now.stage = "guide";
    let backs = 0;
    now.game = traceApi.play(now.box, now.sym, {
      dot: () => chime("dot"),
      stroke: () => chime("stroke"),
      back: () => {
        chime("back");
        now.one.wrongs += 1;
        backs += 1;
        if (backs === TRACE_HELP_AT) speech.speak(zhuyinApi.LINES.traceHelp);
      },
      end: () => trOver(now),
    });
  }

  function trFree(now) {
    now.stage = "free";
    let strays = 0;
    now.game = traceJudge.play(now.box, now.sym, {
      line: () => chime("stroke"),
      back: () => {
        chime("back");
        strays += 1;
        if (strays % TRACE_HELP_AT === 0) speech.speak(traceJudge.LINES.onLine);
      },
      // Counts like any other question: right at the first try or not.
      end: ({ ok }) => {
        const unit = { zhuyin: "zhuyin", math: "math" }[now.unit] || "english";
        countAnswer(now.one, now.one.at, [[unit, `${now.step.digit || now.step.sym}/trace`]], ok);
        now.one.wroteOwn = ok;
        if (ok) { trOver(now); return; }
        now.game.stop();
        holdNext(now.one);
        render();
        trShow(now, missed(true, [traceJudge.LINES.watch]));
      },
    });
  }

  // The right order, seen and heard, before the child goes on.
  function trShow(now, lines) {
    now.stage = "show";
    now.run = (now.run || 0) + 1;
    const { run } = now;
    const alive = () => tracing === now && now.run === run && now.stage === "show";
    now.game.stop();
    now.game = { stop() {}, release() {} };
    speech.ready(lines.concat(traceApi.strokesOf(now.sym).map((_, i, all) => traceJudge.strokeLine(i, all.length))));
    Promise.resolve(speech.speakSeq(lines)).then(() => {
      if (!alive()) return;
      now.game = traceJudge.show(now.box, now.sym, {
        say: (i, n) => Promise.resolve(alive() ? speech.speakSeq([traceJudge.strokeLine(i, n)]) : null),
        step: (part) => { if (alive()) holdStep(now.one, 0.2 + part * 0.8); },
        end: () => {
          if (!alive()) return;
          freeNext(now.one);
          trGuide(now);
          speech.speak(zhuyinApi.LINES.trace);
        },
      });
    });
  }

  // 再聽一次 while the hand shows the order: from its beginning. Else the question is said (false).
  function trAgain() {
    if (!tracing || tracing.stage !== "show") return false;
    speech.cancel();
    speech.unlock();
    trShow(tracing, [traceJudge.LINES.watch]);
    return true;
  }

  // Traced along the dots it is never right or wrong and does not count for 答題正確率 or the level. Written alone at 困難
  // (step.free) it does: wroteOwn, right at the first try. One coin in any case, for the writing.
  function trDone(zy, step) {
    if (S.route !== "zhuyin-play" || S.zy !== zy || zy.steps[zy.at] !== step || zy0Done(zy)) return;
    clearTimeout(zyTimer);
    speech.cancel();
    speech.unlock();
    zy.phase = "feedback";
    zy.level = "got-it";
    zy.say = zhuyinApi.LINES.traced;
    zy.log.push({ type: "trace", own: zy.wroteOwn, free: Boolean(step.free), sym: step.sym });
    zy.ticket += 1;
    const ticket = zy.ticket;
    eventsApi.record({
      itemId: `${zy.group.id}-trace-${step.sym}`,
      category: "zhuyin",
      focus: step.sym,
      attempt: zy.wrongs + 1,
      level: zy.wroteOwn ? "got-it" : "try",
      date: S.plan ? S.plan.date : "",
      round: S.plan && S.plan.round ? S.plan.round : 0,
    });
    giveCoins(1);
    render();
    chime("right");
    Promise.resolve(speech.speakSeq([zhuyinApi.LINES.traced, zhuyinApi.keyLine(step.sym)])).then(() => {
      if (!zyAlive(zy, ticket)) return;
      zyTimer = setTimeout(() => {
        if (!zyAlive(zy, ticket)) return;
        zy.at += 1;
        runZyStep();
      }, ZY_ADVANCE_DELAY);
    });
  }

  function zy0Done(zy) {
    return zy.phase === "feedback" || zy.phase === "done";
  }

  function finishZy() {
    const cur = currentZy();
    if (!cur) return;
    const { zy, group } = cur;
    zy.phase = "done";
    zy.result = zhuyinApi.stars(zy.log, group, zy.steps);
    const known = new Set(S.meta.zhuyinKnown || []);
    zy.log.forEach((row) => { if (row.type === "say" && row.own && row.sym) known.add(row.sym); });
    noteLearned("zhuyin", S.meta.zhuyinKnown, Array.from(known));
    S.meta.zhuyinKnown = Array.from(known);
    // Picture words shown as answers, so the next rounds ask other ones first.
    S.meta.zhuyinWords = zhuyinApi.seenWords(S.meta.zhuyinWords, zy.steps);
    S.meta.zhuyinRounds = zhuyinApi.addRound(S.meta.zhuyinRounds, zhuyinApi.roundScore(zy.log, zy.grade));
    if (zyAuto()) S.meta.zhuyinAuto = zhuyinApi.nextAutoLevel(zy.grade, S.meta.zhuyinRounds);
    hsRoundDone(zy);
    store.saveMeta(S.meta);
    giveCoins(3);
    analyticsApi.flush();
    unitDone("zhuyin");
    render();
    chime("task");
    speech.speak(withStamp(zhuyinApi.LINES.done));
  }

  function zyAgain() {
    const cur = currentZy();
    if (!cur || !cur.step) return;
    const { zy, step } = cur;
    if (zy.phase === "listening" || trAgain()) return;
    if (hsStep(step)) {
      hsAgain(zy, step);
      return;
    }
    if (step.type === "monster" || step.type === "road" || step.type === "tone") {
      ({ road: roadPlay, tone: tonePlay, monster: monsterPlay })[step.type].again();
      return;
    }
    if (zyDrawn[step.type]) {
      if (zy.phase !== "feedback") zyDrawn[step.type].again();
      else { speech.cancel(); speech.unlock(); speech.speak(zhuyinApi.keyLine(step.sym)); }
      return;
    }
    clearTimeout(zyTimer);
    zy.ticket += 1;
    const ticket = zy.ticket;
    if (zyTap(step)) {
      speech.cancel();
      speech.unlock();
      // Traced already: the symbol with its picture word, not the question.
      speech.speakSeq(step.type === "trace" && zy0Done(zy) ? [zhuyinApi.keyLine(step.sym)] : zhuyinApi.againLines(step));
      return;
    }
    // Once the pet has said the symbol for the child, 再聽一次 plays it again; before that (without a
    // microphone the example comes a few seconds after the question) it is the question.
    const told = zy.phase === "wait" && (step.type === "meet" || zy.pic);
    const lines = told || zy.attempts >= 2
      ? [zhuyinApi.keyLine(step.sym)]
      : zhuyinApi.stepPrompt(step);
    if (told) {
      speech.speakSeq(lines);
      return;
    }
    zy.phase = "prompt";
    render();
    zySpeakThenListen(lines, zy, ticket);
  }

  function zySayWord() {
    const cur = currentZy();
    if (!cur || !cur.step || zy0Done(cur.zy) || cur.zy.phase === "listening") return;
    speech.cancel();
    speech.unlock();
    speech.speak(zhuyinApi.BY_SYM[cur.step.sym].word);
  }

  function zyNext() {
    const cur = currentZy();
    if (!cur) return;
    const { zy, step } = cur;
    if (skipHeld("zhuyin", zy, step)) return;
    clearTimeout(zyTimer);
    speech.stopListen();
    speech.cancel();
    if (step && step.type === "road") roadPlay.skip();
    else if (step && step.type !== "house-end" && zy.phase !== "feedback" && zy.phase !== "wait") zy.log.push({ type: step.type, own: false, free: Boolean(step.free), sym: step.sym });
    zy.at += 1;
    runZyStep();
  }

  function renderZhuyin() {
    const known = (S.meta && S.meta.zhuyinKnown) || [];
    return `
      <div data-screen="zhuyin" class="view">
        <h1>認識注音</h1>
        <p class="whisper">有顏色的是自己說過的。</p>
        <p class="zy-known" aria-label="自己說過 ${known.length} 個注音，共 ${zhuyinApi.SYMBOLS.length} 個">${zhuyinApi.SYMBOLS.map((row) => `<b class="${known.includes(row.sym) ? "on" : ""}">${esc(row.sym)}</b>`).join("")}</p>
        ${cardsBack()}
      </div>
    `;
  }

  function zyPicture(sym, tappable, key) {
    const row = (key && zhuyinApi.WORDS_BY_KEY[key]) || zhuyinApi.BY_SYM[sym];
    const inner = `<img class="zy-pic-img" src="img/zhuyin/${esc(row.pic)}.webp" alt="" draggable="false"><span class="zy-pic-word">${esc(row.word)}</span>`;
    return tappable
      ? `<button type="button" class="zy-pic" data-act="zy-word" aria-label="${esc(row.word)}">${inner}</button>`
      : `<div class="zy-pic">${inner}</div>`;
  }

  function renderZhuyinPlay() {
    const cur = currentZy();
    if (!cur) return renderHome();
    const { zy, group, step } = cur;
    if (zy.phase === "done" || !step) {
      const res = zy.result || zhuyinApi.stars(zy.log, group, zy.steps);
      return `
        <div data-screen="zhuyin-play" class="view zy" data-phase="done">
          ${confetti()}
          <p class="zy-done-syms">${group.syms.map((sym) => `<b>${esc(sym)}</b>`).join("")}</p>
          <p class="lead">${esc(zhuyinApi.LINES.done)}</p>
          <p class="ls-stars" aria-label="自己說到 ${res.own} 個">${Array.from({ length: res.total }, (_, index) => `<i class="${index < res.own ? "on" : ""}"></i>`).join("")}</p>
          ${stampRow()}
          <button type="button" class="btn btn-primary" data-act="zy-open">${againLabel("zhuyin")}</button>
          <button type="button" class="btn btn-ghost" data-act="home">${ico("🏠", "回首頁")}</button>
        </div>
      `;
    }
    if (hsStep(step)) return renderHouse(zy, step);
    if (step.type === "monster") return monsterPlay.render(zy, step);
    if (step.type === "road") return roadPlay.render(zy, step);
    if (zyDrawn[step.type]) return zyDrawn[step.type].render(zy, step);
    if (step.type === "tone") return tonePlay.render(zy, step);
    const tapStep = zyTap(step);
    // A picture question's answer is its picture word (key); a card question's, its symbol.
    const answer = step.key || step.sym;
    const mark = (choice) => [
      zy.phase === "feedback" && choice === answer ? "ok" : "",
      zy.hint && choice === answer && zy.phase !== "feedback" ? "hinted" : "",
      zy.tapped === choice && choice !== answer ? "miss" : "",
    ].filter(Boolean).join(" ");
    // The ten questions of a house are one dot here; the house has its own ten.
    const phase = shownPhase(zy.phase);
    const listening = phase === "listening";
    // On 選字卡 the words of a miss (「再找找ㄅ」) stay unwritten, so the child finds the card by
    // listening, not by matching the shape in the sentence.
    const answered = zy.phase === "feedback" || zy.phase === "wait";
    // Right answer: a big 下一題 at once, like the stories (TY: 答對的時候沒有下一題可以按). The
    // round still goes on by itself after the pet's line, for a child who waits.
    const gotIt = zy.phase === "feedback" && zy.level === "got-it";
    let body;
    if (step.type === "find") {
      body = `
        <p class="lead">聽一聽，是哪一張？</p>
        <div class="zy-cards n${step.cards.length}">
          ${step.cards.map((sym) => {
            const cls = [
              zy.phase === "feedback" && sym === step.sym ? "ok" : "",
              zy.hint && sym === step.sym && zy.phase !== "feedback" ? "hinted" : "",
              zy.tapped === sym && sym !== step.sym ? "miss" : "",
            ].filter(Boolean).join(" ");
            return `<button type="button" class="zy-card ${cls}" data-act="zy-card" data-sym="${esc(sym)}" aria-label="注音卡 ${esc(sym)}">${esc(sym)}</button>`;
          }).join("")}
        </div>
      `;
    } else if (step.type === "sym2pic") {
      // The word's whole spelling, and pictures without their words: the child reads the
      // spelling to find the picture.
      body = `
        <button type="button" class="zy-word-spell" data-act="zy-again" aria-label="注音 ${esc(step.spell)}，再聽一次">${step.spell.split(" ").map((syl) => `<span>${esc(syl)}</span>`).join("")}</button>
        <p class="lead">哪一張圖是這個詞？</p>
        <div class="zy-pics n${step.cards.length}">
          ${step.cards.map((key) => {
            const row = zhuyinApi.WORDS_BY_KEY[key];
            return `<button type="button" class="zy-pic-pick ${mark(key)}" data-act="zy-card" data-sym="${esc(key)}" aria-label="圖片 ${esc(row.word)}"><img class="zy-pic-img" src="img/zhuyin/${esc(row.pic)}.webp" alt="" draggable="false"></button>`;
          }).join("")}
        </div>
      `;
    } else if (step.type === "pic2sym") {
      body = `
        ${zyPicture(step.sym, false, step.key).replace(/<span class="zy-pic-word">[^<]*<\/span>/, "")}
        <p class="lead">哪一個是它的注音？</p>
        <div class="zy-spells">
          ${step.cards.map((key) => {
            const spell = zhuyinApi.WORDS_BY_KEY[key].spell;
            return `<button type="button" class="zy-spell ${mark(key)}" data-act="zy-card" data-sym="${esc(key)}" aria-label="注音 ${esc(spell)}">${spell.split(" ").map((syl) => `<span>${esc(syl)}</span>`).join("")}</button>`;
          }).join("")}
        </div>
      `;
    } else if (step.type === "twin") {
      // 找一樣的積木: a wrong block lies on the hole for a moment, and what does not fit is red.
      const state = zy.phase === "feedback" ? "in" : zy.tapped ? "try" : "";
      body = `
        ${lookApi.box(step, state, zy.tapped, zhuyinApi.BY_SYM[step.sym].pic)}
        ${state === "in" ? "" : `<div class="tw-tray">
          ${step.cards.map((sym, i) => `<button type="button" class="tw-block ${mark(sym)}" data-act="zy-card" data-sym="${esc(sym)}" aria-label="第 ${i + 1} 塊積木">${lookApi.card(sym, i)}</button>`).join("")}
        </div>`}
      `;
    } else if (step.type === "trace") {
      body = gotIt
        ? `<div class="tr-done">${traceApi.finished(step.sym)}${zyPicture(step.sym, false)}</div>`
        : `<div class="tr-spot"></div>`;
    } else if (step.type === "spell") {
      // The picture tells what the word is; the word itself stays unwritten.
      const right = zy.phase === "feedback" || zy.hint;
      body = `
        <p class="lead">聽一聽，哪一個是它的注音？</p>
        ${zyPicture(step.sym, false).replace(/<span class="zy-pic-word">[^<]*<\/span>/, "")}
        <div class="zy-spells">
          ${step.choices.map((choice) => {
            const cls = [
              right && choice === step.right ? (zy.phase === "feedback" ? "ok" : "hinted") : "",
              zy.tapped === choice && choice !== step.right ? "miss" : "",
            ].filter(Boolean).join(" ");
            return `<button type="button" class="zy-spell ${cls}" data-act="zy-card" data-sym="${esc(choice)}" aria-label="注音 ${esc(choice)}">${choice.split(" ").map((syl) => `<span>${esc(syl)}</span>`).join("")}</button>`;
          }).join("")}
        </div>
      `;
    } else {
      // The symbol and its picture word side by side, so the buttons stay on the screen
      // (TY: 按鈕無法在一個頁面完整顯示，要上下拉).
      const big = `<button type="button" class="zy-big" data-act="zy-again" aria-label="注音 ${esc(step.sym)}，再聽一次">${esc(step.sym)}</button>`;
      body = step.type === "meet" || zy.pic
        ? `<div class="zy-hero">${big}${zyPicture(step.sym, true)}</div>`
        : big;
    }
    return `
      <div data-screen="zhuyin-play" class="view zy" data-phase="${esc(phase)}" data-step="${esc(step.type)}">
        ${body}
        ${answered && zy.say ? `
          <div class="feedback ls-feedback" data-level="${esc(zy.level || "")}">
            ${zy.phase === "feedback" && zy.level === "got-it" ? confetti() : ""}
            <span class="feedback-say">${esc(zy.say)}</span>
          </div>
        ` : tapStep ? "" : `<p class="lead ls-say">${esc(zy.say)}</p>`}
        ${answered && zy.micNote ? `<p class="caption">${esc(petText(zy.micNote))}</p>` : ""}
        ${zy.heard ? `<p class="heard">我聽到：「${esc(zy.heard)}」</p>` : ""}
        ${zyActions(zy, tapStep, gotIt, listening)}
      </div>
    `;
  }

  // The buttons under a 注音 question. 再聽一次 and 下一題 share one row, so a whole question
  // fits on an iPhone without scrolling (TY: 按鈕無法在一個頁面完整顯示，要上下拉). A right
  // answer makes 下一題 the big button at once (TY: 答對的時候沒有下一題可以按).
  function zyActions(zy, tapStep, gotIt, listening) {
    const again = `<button type="button" class="btn btn-ghost" data-act="zy-again">${ico("🔊", "再聽一次")}</button>`;
    const next = (big) => (gotIt
      ? `<button type="button" class="btn btn-primary ls-big zy-skip" data-act="zy-next">${ico("➡️", "下一題")}</button>`
      : `<button type="button" class="btn ${big ? "btn-primary ls-big" : "btn-ghost"} zy-skip${waitsCls(zy)}" data-act="zy-next"${waitsAttr(zy)}>${ico("➡️", "下一題")}</button>`);
    const row = (inner, wide) => `<div class="btn-row zy-row${wide ? " zy-row-go" : ""}">${inner}</div>`;
    if (tapStep || zy.phase === "wait") return row(again + next(gotIt || zy.phase === "wait"), gotIt || zy.phase === "wait");
    if (listening) {
      return `
        <div class="zy-listen">${micCue(zy.autoListening)}</div>
        ${micSlot("zy")}
        ${next(false)}
      `;
    }
    if (zy.phase === "feedback") return next(gotIt);
    return `${micSlot("zy")}${row(again + next(false))}`;
  }

  // 挑食怪獸 (js/zy-monster.js), one step of a round, runs itself (js/zy-monster-play.js) with these.
  const monsterPlay = window.BOBO.zyMonsterPlay.create({
    S, rules: monsterApi, art: window.BOBO.zyMonsterArt, speech, esc, ico, render: () => render(), patch: (el, html) => mtPatch(el, html), chime: (kind) => chime(kind),
    missed: (first, lines) => missed(first, lines),
    petSrc: (pose) => mascot.petSrc(currentPet().id, pose),
    knows: (id) => hsKnows(id),
    done: (zy, step, { own, coin }) => {
      countAnswer(zy, zy.at, [["zhuyin", `${step.sym}/monster`]], own);
      zy.log.push({ type: "monster", own, sym: step.sym });
      eventsApi.record({
        itemId: `${zy.id}-monster-${step.sym}`,
        category: "zhuyin",
        focus: step.sym,
        attempt: own ? 1 : 2,
        level: own ? "got-it" : "try",
        date: S.plan ? S.plan.date : "",
        round: S.plan && S.plan.round ? S.plan.round : 0,
      });
      if (coin) giveCoins(1);
      ["monster"].concat(step.syms.length > 1 ? "monster-two" : []).forEach((id) => {
        if (!hsKnows(id)) S.meta.gamesKnown = (S.meta.gamesKnown || []).concat(id);
      });
      store.saveMeta(S.meta);
    },
  });

  // Questions of 認識注音 answered with a moving finger: each runs itself, and comes back here when it is done (right).
  const drawnTools = {
    S, speech, esc, render: () => render(), patch: (el, html) => mtPatch(el, html), chime: (kind) => chime(kind),
    missed: (first, lines) => missed(first, lines),
    petSrc: (pose) => mascot.petSrc(currentPet().id, pose),
    knows: (id) => hsKnows(id),
    know: (id) => {
      if (hsKnows(id)) return;
      S.meta.gamesKnown = (S.meta.gamesKnown || []).concat(id);
      store.saveMeta(S.meta);
    },
    // The buttons below.
    foot: (zy) => zyActions(zy, true, zy.phase === "feedback", false),
    right: (zy, step, { own, coin, lines }) => {
      clearTimeout(zyTimer);
      countAnswer(zy, zy.at, [["zhuyin", `${step.sym}/${step.type}`]], own);
      zyRight(zy, step, step.type, { own, coin, attempt: own ? 1 : 2, lines });
    },
  };
  const zyDrawn = {
    pond: window.BOBO.zyPondPlay.create({ ...drawnTools, rules: window.BOBO.zyPond, art: window.BOBO.zyPondArt }),
    link: window.BOBO.linkPlay.create({
      ...drawnTools, rules: linkApi, art: linkArt,
      run() {
        const cur = S.route === "zhuyin-play" ? currentZy() : null;
        return cur && cur.step && cur.step.type === "link" ? { run: cur.zy, step: cur.step } : null;
      },
      page: (zy, inside) => `<div data-screen="zhuyin-play" class="view zy lk" data-phase="${esc(zy.phase)}" data-step="link">${inside}</div>`,
      top: (sym) => linkArt.symbol(sym),
      low: (sym) => linkArt.plate(`img/zhuyin/${zhuyinApi.BY_SYM[sym].pic}.webp`),
      lowName: (sym) => zhuyinApi.BY_SYM[sym].word,
      pairLines: (sym) => [zhuyinApi.keyLine(sym)],
      rightLines: (sym) => [zhuyinApi.LINES.right, zhuyinApi.keyLine(sym)],
    }),
  };

  // 走到哪算哪 (js/zy-road.js), another one (js/zy-road-play.js).
  const roadPlay = window.BOBO.zyRoadPlay.create({
    S, rules: roadApi, art: window.BOBO.zyRoadArt, speech, esc, ico, render: () => render(), patch: (el, html) => mtPatch(el, html), chime: (kind) => chime(kind),
    missed: (first, lines) => missed(first, lines),
    petSrc: (pose) => mascot.petSrc(currentPet().id, pose),
    knows: (id) => hsKnows(id),
    // The first road taken at a fork: at is its own place in the round.
    count: (zy, at, step, word, own) => {
      const { sym } = roadApi.stopOf(word);
      countAnswer(zy, at, [["zhuyin", `${sym}/road`]], own);
      zy.log.push({ type: "road", own, sym });
      eventsApi.record({ itemId: `${zy.id}-road-${sym}`, category: "zhuyin", focus: sym, attempt: own ? 1 : 2, level: own ? "got-it" : "try", date: S.plan ? S.plan.date : "", round: S.plan && S.plan.round ? S.plan.round : 0 });
    },
    // The chest: a coin for each word found at once, and always one.
    done: (zy, step, { own }) => {
      giveCoins(Math.max(1, own));
      if (!hsKnows("road")) S.meta.gamesKnown = (S.meta.gamesKnown || []).concat("road");
      store.saveMeta(S.meta);
    },
  });

  // 選聲調 (js/zy-tone.js), run by js/zy-tone-play.js.
  // zy.since: when a tone or a house was answered. The second of two quick taps there is still the same one (ms).
  const ZY_TWICE = 500;
  const tonePlay = window.BOBO.zyTonePlay.create({
    S, rules: toneApi, speech, esc, ico, confetti, waitsCls, waitsAttr, pause: ZY_ADVANCE_DELAY, render: () => render(), patch: (el, html) => mtPatch(el, html), chime: (kind) => chime(kind),
    missed: (first, lines) => missed(first, lines), twice: ZY_TWICE,
    hold: (zy) => holdNext(zy), step: (zy, heard) => holdStep(zy, heard), free: (zy) => freeNext(zy),
    next: () => zyNext(),
    count: (zy, step, own) => countAnswer(zy, zy.at, [["zhuyin", `${step.sym}/tone`]], own),
    // Over, right or shown: a coin for the right card at the first try.
    done: (zy, step, own) => {
      zy.log.push({ type: "tone", own, sym: step.sym });
      eventsApi.record({ itemId: `${zy.id}-tone-${step.sym}`, category: "zhuyin", focus: step.sym, attempt: zy.tn.misses + 1, level: own ? "got-it" : "try", date: S.plan ? S.plan.date : "", round: S.plan && S.plan.round ? S.plan.round : 0 });
      if (own) giveCoins(1);
      if (!hsKnows("tone")) {
        S.meta.gamesKnown = (S.meta.gamesKnown || []).concat("tone");
        store.saveMeta(S.meta);
      }
    },
  });

  // ---------- 拼注音蓋房子 ----------
  // One kind of question of 認識注音 (js/zy-house.js has the words and rules, js/house-art.js the
  // drawing). The page is drawn once for a question and then only the parts that change are
  // changed (hsPaint), so the tower keeps moving while the child plays. 下一題 is always
  // there, also while a floor is still being built, but after a second miss the spelling comes first (holdNext).
  const HS_BUILD_DELAY = 250; // from the end of the spelling to the room appearing
  const HS_NEXT_DELAY = 2600; // time to look at the new room before going on alone
  const HS_VIEW = { ground: 34, peek: 30, build: 132, duo: 18 }; // duo: how much higher two windows are
  let hsShow = null;

  const hsStep = (step) => Boolean(step) && (step.type === "house" || step.type === "house-end");
  const hsBox = () => (S.meta && S.meta.zhuyinHouse && typeof S.meta.zhuyinHouse === "object" ? S.meta.zhuyinHouse : {});
  const hsToday = () => (S.plan && S.plan.date) || "";
  const hsStill = () => Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  // The drawings of what this round builds (js/house-kinds.js); a round saved before there were
  // kinds is a house.
  const hsArt = (zy) => houseKinds.get(zy.house && zy.house.kind);
  const hsKnows = (id) => ((S.meta && S.meta.gamesKnown) || []).includes(id);

  // Every second round has a house.
  function hsTurn() {
    return Boolean(S.meta) && houseApi.turn(hsBox());
  }

  function hsOpen(level) {
    const round = zhuyinApi.pickRound(level, undefined, S.meta.zhuyinKnown, playedTimes("zhuyin"));
    const plan = zhuyinApi.houseRound(round, undefined, level, S.meta.zhuyinWords);
    const before = monsterApi.ready(S.meta) ? toneApi.beforeHouse(plan.before, level, playedTimes("tone"), undefined, !hsKnows("tone")) : plan.before;
    const steps = before.concat(houseApi.steps(level, undefined, playedTimes("house")), plan.after);
    // The very first one is a house, as its rule says 「蓋一層樓」; then every kind takes its turn.
    const kind = hsKnows("house") ? houseApi.pickKind(hsBox().kinds) : "house";
    S.zy = { id: plan.group.id, group: plan.group, grade: level, steps, at: 0, attempts: 0, wrongs: 0, phase: "prompt", say: "", heard: "", log: [], ticket: 0,
      house: { kind, rooms: houseApi.pickRooms(houseKinds.get(kind).ROOM_IDS, hsSeen(kind)), floors: 0 } };
    S.route = "zhuyin-play";
    runZyStep();
  }

  // The rooms of the last one of a kind, so the next one has others.
  function hsSeen(kind) {
    const box = hsBox();
    return kind === "house" ? box.seen : (box.seenBy || {})[kind];
  }

  // The round is saved at each question, with the house's kind and height: leaving halfway (home, a
  // refresh, the app closed) and coming back the same day goes on at the same question.
  function hsSave(zy, at) {
    if (!S.meta) return;
    S.meta.zhuyinHouse = Object.assign({}, hsBox(), {
      round: { day: hsToday(), level: zy.grade, group: zy.group, steps: zy.steps, at: at === undefined ? zy.at : at, log: zy.log, kept: zy.kept || 0, noted: zy.noted || [], kind: zy.house.kind, rooms: zy.house.rooms, floors: zy.house.floors },
    });
    store.saveMeta(S.meta);
  }

  function hsResume(level) {
    const saved = hsBox();
    if (!houseApi.canResume(saved, hsToday()) || saved.round.level !== level) return false;
    const round = JSON.parse(JSON.stringify(saved.round));
    S.zy = { id: round.group.id, group: round.group, grade: level, steps: round.steps, at: round.at, attempts: 0, wrongs: 0, phase: "prompt", say: "", heard: "", log: round.log || [], ticket: 0, kept: round.kept || 0, noted: round.noted || [],
      house: { kind: houseApi.kindOf(round.kind), rooms: round.rooms, floors: round.floors } };
    S.route = "zhuyin-play";
    runZyStep();
    return true;
  }

  function hsRoundDone(zy) {
    const box = Object.assign({}, hsBox(), { last: zy.house ? "house" : "" });
    delete box.round;
    if (zy.house) {
      const { kind } = zy.house;
      const rooms = zy.house.rooms.slice(0, zy.house.floors);
      if (kind === "house") box.seen = rooms;
      else box.seenBy = Object.assign({}, box.seenBy, { [kind]: rooms });
      box.kinds = houseApi.kindsAfter(box.kinds, kind);
    }
    S.meta.zhuyinHouse = box;
  }

  function hsBegin(zy, step) {
    const prev = zy.steps[zy.at - 1];
    zy.phase = "prompt";
    zy.hs = { stage: step.type === "house-end" ? "end" : "spell", picks: {}, off: { ini: [], med: [], fin: [] }, tone: null, toneOff: [], miss: [], built: false };
    if (step.type === "house-end") {
      hsShowPage();
      hsEnd(zy);
      return;
    }
    notePlayed("house", [step.word]);
    hsShowPage();
    // Have the next sounds ready, so a tap is answered at once.
    speech.fetchAhead(houseApi.spellLines(step).concat(step.askTone ? houseApi.fourLines(step) : []));
    const duo = Boolean(step.mate) && !hsKnows("house-duo") && !zy.house.duoTold;
    if (duo) zy.house.duoTold = true;
    speech.speakSeq(houseApi.askLines(prev, step, !hsKnows("house"), duo));
  }

  // The page of a house stays in place from one question to the next.
  function hsShowPage() {
    if (document.querySelector('[data-screen="zhuyin-play"] .hs-scene')) hsPaint();
    else render();
  }

  // A symbol goes into its place in the house. When every place is full it is looked at.
  function hsPick(slot, sym) {
    const cur = currentZy();
    if (!cur || cur.step.type !== "house" || cur.zy.phase !== "prompt") return;
    const { zy, step } = cur;
    const hs = zy.hs;
    if (hs.stage !== "spell" || !step.slots.includes(slot) || hs.off[slot].includes(sym)) return;
    if ((hs.locked || []).includes(slot)) return;
    clearTimeout(zyTimer);
    speech.unlock();
    hs.picks[slot] = sym;
    hs.miss = [];
    if (step.slots.some((one) => !hs.picks[one])) {
      hsPaint();
      speech.speak(sym);
      return;
    }
    const wrong = houseApi.wrongSlots(step, hs.picks);
    if (!wrong.length) {
      zy.missed = zy.wrongs > 0;
      if (step.askTone) hsAskTone(zy, step);
      else hsRight(zy, step);
      return;
    }
    hsWrong(zy, step, () => {
      // The right symbols stay; the wrong ones drop out and can't be picked again.
      wrong.forEach((one) => { hs.off[one].push(hs.picks[one]); delete hs.picks[one]; });
      hs.locked = step.slots.filter((one) => !wrong.includes(one));
      hs.miss = wrong;
    });
  }

  function hsAskTone(zy, step) {
    const hs = zy.hs;
    hs.stage = "tone";
    zy.wrongs = 0; // the tone has its own two tries
    zy.since = Date.now();
    chime("listen");
    hsPaint();
    hsSayTones(zy, step, houseApi.wordLines(step).slice(-1));
  }

  // 「是哪一個聲音？」 and the four, each circle lighting up as it is said. before: what comes first, the first line by the
  // circle `own`. Only the class changes: a circle drawn anew under a finger would lose the tap.
  function hsSayTones(zy, step, before, own) {
    const { hs } = zy;
    const left = houseApi.TONES.filter((tone) => !hs.toneOff.includes(tone));
    const lit = before.map((_, i) => (i ? null : own)).concat(null, left);
    hs.saying = (hs.saying || 0) + 1;
    const turn = hs.saying;
    const show = (tone) => {
      if (S.zy !== zy || zy.hs !== hs || hs.saying !== turn) return;
      document.querySelectorAll(".hs-tone").forEach((el) => el.classList.toggle("say", el.dataset.tone === tone));
    };
    show(null);
    Promise.resolve(speech.speakSeq(before.concat(houseApi.LINES.tone, left.map((tone) => houseApi.toneLine(step, tone))), (part) => show(lit[part]))).then(() => show(null));
  }

  // One tap on a circle answers (TY, 2027-01-03: 「為什麼還是要選勾勾」); the four were said before.
  function hsTone(tone) {
    const cur = currentZy();
    if (!cur || cur.step.type !== "house" || cur.zy.phase !== "prompt" || cur.zy.hs.stage !== "tone") return;
    const { zy, step } = cur;
    const hs = zy.hs;
    // The second of two quick taps is still the same one, also the one that put the last symbol in.
    if (hs.toneOff.includes(tone) || Date.now() - zy.since < ZY_TWICE) return;
    zy.since = Date.now();
    clearTimeout(zyTimer);
    speech.unlock();
    hs.tone = tone;
    hs.saying += 1;
    if (tone === step.tone) {
      zy.missed = zy.missed || zy.wrongs > 0;
      hsRight(zy, step);
      return;
    }
    hsWrong(zy, step, () => { hs.toneOff.push(tone); hs.tone = null; }, tone);
  }

  // First miss: hear it again and try once more. Second: the pet spells it, and no floor is added
  // (TY: 「答對才加一樓」). tone: the circle that was tapped, which is heard first.
  function hsWrong(zy, step, drop, tone) {
    const heard = tone === undefined ? [] : [houseApi.toneLine(step, tone)];
    countAnswer(zy, zy.at, [["house", step.word]], false);
    zy.wrongs += 1;
    if (zy.wrongs < houseApi.TRIES) {
      drop();
      hsPaint();
      const lines = heard.concat(missed(true, houseApi.wordLines(step)));
      if (heard.length) hsSayTones(zy, step, lines, tone);
      else speech.speakSeq(lines);
      return;
    }
    chime("wrong");
    hsAnswered(zy, step, false);
    holdNext(zy);
    hsPaint();
    hsTell(zy, heard.concat(houseApi.LINES.show, houseApi.spellLines(step)), (ticket) => hsGoOn(zy, ticket, ZY_ADVANCE_DELAY * 2));
  }

  // The spelling after the second miss, and again by 再聽一次: 下一題 opens when it was said.
  function hsTell(zy, lines, then) {
    zy.ticket += 1;
    const ticket = zy.ticket;
    holdStep(zy, 0);
    Promise.resolve(speech.speakSeq(lines, (part) => holdStep(zy, (part + 1) / lines.length))).then(() => {
      if (!zyAlive(zy, ticket)) return;
      freeNext(zy);
      if (then) then(ticket);
    });
  }

  function hsRight(zy, step) {
    hsAnswered(zy, step, true);
    hsPaint();
    chime("right");
    zy.ticket += 1;
    const ticket = zy.ticket;
    Promise.resolve(speech.speakSeq(houseApi.spellLines(step))).then(() => {
      if (!zyAlive(zy, ticket)) return;
      zyTimer = setTimeout(() => {
        if (!zyAlive(zy, ticket)) return;
        zy.hs.built = true;
        hsPaint();
        chime("task");
        hsGoOn(zy, ticket, HS_NEXT_DELAY);
      }, HS_BUILD_DELAY);
    });
  }

  function hsGoOn(zy, ticket, wait) {
    if (!zyAlive(zy, ticket)) return;
    zyTimer = setTimeout(() => {
      if (!zyAlive(zy, ticket)) return;
      zy.at += 1;
      runZyStep();
    }, wait);
  }

  // Counted once: the floor, the coin (right the first time), the log for 自動 and the parents'
  // numbers, and the saved round, which now goes on at the next question.
  function hsAnswered(zy, step, ok) {
    const hs = zy.hs;
    zy.since = Date.now();
    const own = ok && !zy.missed && zy.wrongs === 0;
    countAnswer(zy, zy.at, [["house", step.word]], own);
    zy.phase = "feedback";
    zy.level = ok ? "got-it" : "try";
    hs.stage = ok ? "right" : "shown";
    step.slots.forEach((slot) => { hs.picks[slot] = step[slot]; });
    hs.tone = step.tone;
    hs.miss = [];
    if (ok) zy.house.floors += 1;
    zy.log.push({ type: "house", own, floor: ok, sym: step.ini });
    eventsApi.record({
      itemId: `${zy.group.id}-house-${step.word}`,
      category: "zhuyin",
      focus: step.ini,
      attempt: own ? 1 : 2,
      level: own ? "got-it" : "try",
      date: S.plan ? S.plan.date : "",
      round: S.plan && S.plan.round ? S.plan.round : 0,
    });
    zy.missed = false;
    if (own) giveCoins(1);
    hsSave(zy, zy.at + 1);
  }

  function hsAgain(zy, step) {
    clearTimeout(zyTimer);
    zy.ticket += 1;
    speech.cancel();
    speech.unlock();
    if (step.type === "house-end") { speech.speak(houseApi.endLine(zy.house.floors, zy.house.kind)); return; }
    if (zy.phase === "feedback") { hsTell(zy, houseApi.spellLines(step)); return; }
    if (zy.hs.stage === "tone") { hsSayTones(zy, step, houseApi.wordLines(step)); return; }
    const more = step.mate ? houseApi.LINES.duo : houseApi.LINES.ask;
    speech.speakSeq(houseApi.wordLines(step).concat(more));
  }

  // The tenth question is over: the whole house, and the fireworks for its height. It stays until
  // the child goes on.
  function hsEnd(zy) {
    ["house"].concat(zy.house.duoTold ? "house-duo" : []).forEach((id) => {
      if (!hsKnows(id)) S.meta.gamesKnown = (S.meta.gamesKnown || []).concat(id);
    });
    store.saveMeta(S.meta);
    chime(zy.house.floors >= 7 ? "rare" : zy.house.floors ? "hatch" : "listen");
    const line = houseApi.endLine(zy.house.floors, zy.house.kind);
    speech.speakSeq(zy.house.kind === "rocket" && zy.house.floors ? [houseApi.LINES.count, line] : [line]);
  }

  function hsFire() {
    const cur = currentZy();
    if (!cur || cur.step.type !== "house-end") return;
    speech.unlock();
    const water = document.querySelector(".hk-air");
    if (water) water.replaceWith(water.cloneNode(true)); // it comes out of the sea once more
    hsFinish(cur.zy);
    hsEnd(cur.zy);
  }

  // The end of each kind: a rocket flies, ten floors come out of the sea, the others have fireworks.
  function hsFinish(zy) {
    if (hsShow) hsShow.stop();
    hsShow = null;
    if (zy.house.kind === "rocket" && zy.house.floors) hsFly(zy);
    else if (zy.house.kind !== "sea" || zy.house.floors < houseApi.ROUND) hsFireworks(zy);
  }

  // The flight: 3, 2, 1 with the voice (its times are those of the recording), fire, up. All ten
  // parts stay out in space; a shorter rocket comes back on its parachute, and then the fireworks.
  const HS_FLIGHT = [[220, "count", 3], [860, "count", 2], [1340, "count", 1], [1850, "fire"], [2500, "up"], [7600, "back"], [11300, "land"]];
  function hsFly(zy) {
    const page = document.querySelector('[data-screen="zhuyin-play"].hs');
    if (!page) return;
    const scene = page.querySelector(".hs-scene");
    const count = page.querySelector(".hk-count");
    const tier = houseApi.tierOf(zy.house.floors);
    const sky = { sparkler: 0.12, small: 0.4, big: 0.92, sky: 1 }[tier];
    const go = (name, number) => {
      page.dataset.fly = name;
      count.innerHTML = number ? `<b data-n="${number}">${number}</b>` : "";
      scene.style.setProperty("--hs-high", String(name === "up" ? sky : name === "back" ? 0.6 : name === "land" ? 1 : 0.12));
    };
    page.dataset.tier = tier;
    scene.classList.add("still");
    go("");
    void scene.offsetWidth;
    if (hsStill()) { go("up"); return; }
    scene.classList.remove("still");
    let stopped = false;
    const timers = HS_FLIGHT.slice(0, tier === "sky" ? 5 : 7).map(([at, name, number]) => setTimeout(() => {
      if (stopped || !page.isConnected) return;
      go(name, number);
      if (name === "fire") hsPop("sky", 2.2);
      if (name === "land") { hsShow = null; hsFireworks(zy); }
    }, at));
    hsShow = { stop() { stopped = true; timers.forEach(clearTimeout); page.dataset.fly = ""; count.innerHTML = ""; } };
  }

  function hsFireworks(zy) {
    if (hsShow) hsShow.stop();
    hsShow = null;
    const canvas = document.querySelector(".hs-sky-show");
    if (!canvas) return;
    let pops = 0;
    hsShow = fireworksApi.start(canvas, {
      tier: houseApi.tierOf(zy.house.floors),
      floors: zy.house.floors,
      bubbles: zy.house.kind === "sea",
      half: (houseArt.FLOOR_W / 2) * (parseFloat(canvas.parentNode.style.getPropertyValue("--hs-k")) || 0.6),
      still: hsStill(),
      onBurst: (size) => { pops += 1; if (pops < 26) hsPop(size); },
    });
  }

  // A soft far-away pop, quieter than the voice.
  function hsPop(size, seconds) { quietly(() => playPop(size, seconds)); }

  function playPop(size, seconds) {
    if (audioCtx) ensureAudio();
    if (!audioCtx || audioCtx.state !== "running" || !audioCtx.createBuffer) return;
    const rate = audioCtx.sampleRate;
    const long = seconds || { small: 0.16, big: 0.3, sky: 0.36 }[size] || 0.16;
    const buffer = audioCtx.createBuffer(1, Math.floor(rate * long), rate);
    const wave = buffer.getChannelData(0);
    for (let i = 0; i < wave.length; i += 1) wave[i] = (Math.random() * 2 - 1) * (1 - i / wave.length) ** 3;
    const source = audioCtx.createBufferSource();
    const low = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    source.buffer = buffer;
    low.type = "lowpass";
    low.frequency.value = size === "small" ? 1100 : 620;
    gain.gain.value = CHIME_GAIN * 0.5;
    source.connect(low);
    low.connect(gain);
    gain.connect(audioCtx.destination);
    source.start();
  }

  // A tap on a finished room makes everything in it jump.
  function hsPoke(el) {
    el.classList.remove("poke");
    void el.offsetWidth;
    el.classList.add("poke");
    speech.unlock();
    chime("listen");
    setTimeout(() => el.classList.remove("poke"), 900);
  }

  const HS_TONE = { "": "", "ˊ": "M15 33L33 15", "ˇ": "M13 17L24 32L35 17", "ˋ": "M15 15L33 33" };
  const hsToneArt = (tone) => `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">${HS_TONE[tone] ? `<path d="${HS_TONE[tone]}"/>` : ""}</svg>`;
  const HS_TONE_NAME = { "": "一聲", "ˊ": "二聲", "ˇ": "三聲", "ˋ": "四聲" };

  // A lit window for each floor, a pale one for a word without a floor.
  function hsDots(zy) {
    const from = zy.steps.findIndex((one) => one.type === "house");
    const rows = zy.log.filter((row) => row.type === "house");
    return zy.steps.filter((one) => one.type === "house").map((_, index) => {
      const row = rows[index];
      return `<i class="${row ? (row.floor ? "on" : "past") : from + index === zy.at ? "now" : ""}"></i>`;
    }).join("");
  }

  // Every changing part of the page, as HTML by name.
  function hsParts(zy, step) {
    const hs = zy.hs;
    const done = zy.phase === "feedback";
    const end = hs.stage === "end";
    const pet = currentPet().id;
    const floors = zy.house.floors;
    const right = hs.stage === "right";
    const art = hsArt(zy);
    const wide = art.width(Math.max(0, hs.built || end ? hsRooms(zy) - 1 : hsRooms(zy)));
    const parts = {};
    parts.ask = end || done ? "" : `<button type="button" class="hs-ask" data-act="zy-again" aria-label="${esc(step.word)}，再聽一次"><img src="img/zhuyin/${esc(step.pic)}.webp" alt="" draggable="false"></button>`;
    if (end) {
      parts.build = "";
    } else {
      const slot = (name) => {
        const sym = hs.picks[name] || (step.slots.includes(name) ? "" : step[name]);
        const wait = !sym && hs.stage === "spell" && step.slots.find((one) => !hs.picks[one]) === name;
        return `<span class="hs-slot ${name}${sym ? " full" : ""}${wait ? " wait" : ""}${hs.miss.includes(name) ? " miss" : ""}">${sym ? esc(sym) : "?"}</span>`;
      };
      // The tone stands beside the last symbol. 簡單 and 中等 have it there from the start; the
      // first tone is not written.
      const tone = !step.askTone || done ? (step.tone ? `<span class="hs-tone-in">${hsToneArt(step.tone)}</span>` : "")
        : hs.stage === "tone" ? `<span class="hs-tone-in wait"></span>` : "";
      const spell = `<div class="hs-spell${step.med ? " three" : ""}">${slot("ini")}${step.med ? slot("med") : ""}${slot("fin")}${tone}</div>`;
      const pic = `<div class="hs-window${done ? " lit" : ""}">${done ? `<img src="img/zhuyin/${esc(step.pic)}.webp" alt="" draggable="false">` : "<b>?</b>"}</div>`;
      parts.build = (step.mate ? hsPanes(step, spell) : spell) + pic;
    }
    parts.roof = end && floors === houseApi.ROUND ? art.crown() : end && !floors ? `<div class="hs-plot">${art.plot()}</div>` : art.roof(end ? floors : 0, wide);
    if (art.extra) {
      parts.extra = end && floors ? art.extra(floors) : "";
      parts.pad = art.pad(floors);
    }
    parts.pet = `<img src="${mascot.petSrc(pet, right || (end && floors) ? "jump" : "happy")}" alt="" draggable="false">`;
    const rowOf = (name) => `<div class="hs-row ${name}">${step.cards[name].map((sym) => {
      const cls = [hs.picks[name] === sym ? "on" : "", hs.off[name].includes(sym) ? "off" : ""].filter(Boolean).join(" ");
      return `<button type="button" class="hs-card ${name} ${cls}" data-act="hs-pick" data-slot="${name}" data-sym="${esc(sym)}" aria-label="${esc(sym)}"${hs.off[name].includes(sym) || (hs.locked || []).includes(name) ? " disabled" : ""}>${esc(sym)}</button>`;
    }).join("")}</div>`;
    if (end || done) parts.tray = "";
    else if (hs.stage === "tone") {
      parts.tray = `
        <div class="hs-row tones">${houseApi.TONES.map((tone) => `<button type="button" class="hs-tone${hs.toneOff.includes(tone) ? " off" : ""}" data-act="hs-tone" data-tone="${tone}" aria-label="${HS_TONE_NAME[tone]}"${hs.toneOff.includes(tone) ? " disabled" : ""}>${hsToneArt(tone)}</button>`).join("")}</div>`;
    } else parts.tray = step.slots.map(rowOf).join("");
    const big = done || end;
    const next = `<button type="button" class="btn ${big ? "btn-primary ls-big" : "btn-ghost"} zy-skip${waitsCls(zy)}" data-act="zy-next"${waitsAttr(zy)}>${ico("➡️", "下一題")}</button>`;
    const show = zy.house.kind === "rocket" ? ico("🚀", "再飛一次") : zy.house.kind === "sea" && floors === houseApi.ROUND ? ico("🌈", "再看一次") : ico("🎆", "再放一次");
    const again = end
      ? (floors ? `<button type="button" class="btn btn-ghost" data-act="hs-fire">${show}</button>` : `<button type="button" class="btn btn-ghost" data-act="zy-again">${ico("🔊", "再聽一次")}</button>`)
      : `<button type="button" class="btn btn-ghost" data-act="zy-again">${ico("🔊", "再聽一次")}</button>`;
    parts.actions = `<div class="btn-row zy-row${big ? " zy-row-go" : ""}">${again}${next}</div>`;
    return parts;
  }

  // A word of two characters: a window for each, in the order they are said. The yellow one is
  // spelled already, the white one is the child's. The picture's window opens when it is right.
  function hsPanes(step, spell) {
    const { mate } = step;
    const names = ["ini", "med", "fin"].filter((name) => mate[name]);
    const given = `<div class="hs-pane given"><div class="hs-spell n${names.length}">${names.map((name) => `<span class="hs-slot ${name} full">${esc(mate[name])}</span>`).join("")}${mate.tone ? `<span class="hs-tone-in">${hsToneArt(mate.tone)}</span>` : ""}</div></div>`;
    const own = `<div class="hs-pane own${step.askTone ? " toned" : ""}">${spell}</div>`;
    return `<div class="hs-word" data-at="${step.at}">${step.at ? given + own : own + given}</div>`;
  }

  // How many rooms stand now: a floor just earned shows as a room once the word has been said.
  function hsRooms(zy) {
    return zy.house.floors - (zy.hs.stage === "right" && !zy.hs.built ? 1 : 0);
  }

  const hsKind = (zy) => (zy.hs.stage === "end" ? "end" : zy.hs.stage === "right" && zy.hs.built ? "built" : zy.phase === "feedback" ? "lit" : zy.hs.stage);

  function renderHouse(zy, step) {
    const parts = hsParts(zy, step);
    const art = hsArt(zy);
    const rooms = zy.house.rooms.slice(0, hsRooms(zy)).map((id, index) => art.room(id, index)).reverse().join("");
    const more = Boolean(art.extra);
    const part = (name, cls) => `<div class="${cls}" data-hs="${name}">${parts[name]}</div>`;
    return `
      <div data-screen="zhuyin-play" class="view zy hs${more ? ` hk ${art.id}` : ""}${step.mate ? " duo" : ""}" data-phase="${esc(zy.phase)}" data-step="${esc(step.type)}" data-hs-stage="${hsKind(zy)}" data-floors="${zy.house.floors}">
        <div class="hs-scene still">
          <div class="hs-sky"><div class="hs-stars"></div></div>${art.chute ? `<div class="hk-space"><div class="hs-stars"></div></div><div class="hk-count" aria-hidden="true"></div>` : ""}
          <canvas class="hs-sky-show" aria-hidden="true"></canvas>
          <div class="hs-world">
            <div class="hs-around">${art.around()}</div>
            <div class="hs-ground">${art.ground()}</div>${more ? part("pad", "hs-pad") + part("extra", "hs-extra") : ""}
            <div class="hs-tower">
              ${art.slide ? `<div class="hs-slide-in">${art.slide()}</div>` : ""}${art.chute ? `<div class="hk-chute">${art.chute()}</div>` : ""}
              ${part("pet", "hs-pet")}
              ${part("roof", "hs-roof")}
              ${part("build", "hs-build")}
              <div class="hs-rooms">${rooms}</div>${more ? `<div class="hs-foot">${art.foot()}</div>` : ""}
            </div>
          </div>
          <div data-hs="ask">${parts.ask}</div>
        </div>
        ${part("tray", "hs-tray")}
        <div data-hs="actions">${parts.actions}</div>
      </div>
    `;
  }

  // Changes only what is different from what the page shows.
  function hsPaint() {
    const cur = currentZy();
    const page = document.querySelector('[data-screen="zhuyin-play"].hs');
    if (!cur || !hsStep(cur.step)) return;
    if (!page) { render(); return; }
    const { zy, step } = cur;
    const parts = hsParts(zy, step);
    page.hsShown = page.hsShown || {};
    Object.keys(parts).forEach((name) => {
      const node = page.querySelector(`[data-hs="${name}"]`);
      if (!node || page.hsShown[name] === parts[name]) return;
      page.hsShown[name] = parts[name];
      node.innerHTML = parts[name];
    });
    page.classList.toggle("duo", Boolean(step.mate));
    page.dataset.phase = zy.phase;
    page.dataset.step = step.type;
    page.dataset.floors = String(zy.house.floors);
    const kind = hsKind(zy);
    const was = page.dataset.hsStage;
    page.dataset.hsStage = kind;
    const box = page.querySelector(".hs-rooms");
    const want = hsRooms(zy);
    while (box.children.length < want) {
      const index = box.children.length;
      box.insertAdjacentHTML("afterbegin", hsArt(zy).room(zy.house.rooms[index], index));
      box.firstElementChild.classList.add("fresh");
    }
    const bar = document.querySelector("header.top");
    if (bar && S.coinPop) { bar.outerHTML = topbar(); S.coinPop = 0; }
    const dots = document.querySelector(".bar-dots");
    if (dots) dots.innerHTML = barDots();
    const scene = page.querySelector(".hs-scene");
    void scene.offsetWidth;
    scene.classList.remove("still");
    hsCamera();
    if (kind === "end" && was !== "end") hsFinish(zy);
  }

  // The camera: while the child spells, the floor being built and a little of what is under it;
  // after a right answer the last rooms; at the end the whole house.
  function hsCamera() {
    const cur = currentZy();
    const scene = document.querySelector(".hs-scene");
    if (!cur || !cur.zy.house || !scene) return;
    const { zy } = cur;
    const kind = hsKind(zy);
    const w = scene.clientWidth || 360;
    const h = scene.clientHeight || 300;
    const rooms = hsRooms(zy);
    const top = rooms * houseArt.FLOOR_H;
    const art = hsArt(zy);
    // foot: from the grass to the first floor (a cake stands on a plate, a rocket on its engines).
    const V = Object.assign({ foot: HS_VIEW.ground + art.view.base }, HS_VIEW, art.view);
    const low = Math.min(V.foot, 74);
    const asking = kind === "spell" || kind === "tone";
    // Two windows: the floor is higher, and on a low screen the friend sits lower on the roof and less
    // is seen of the floor below, so the symbols stay as large as they can (css/zy-house.css, .duo).
    const duo = Boolean(cur.step.mate);
    let sink = 0;
    if (duo) {
      V.build += HS_VIEW.duo;
      if (asking && h < 300) {
        sink = art.id === "rocket" ? 0 : 24;
        V.pet -= art.id === "tree" ? 12 : sink;
        V.peek = 12;
        if (V.ask) V.ask -= 28;
      }
    }
    let base = rooms ? V.foot + top - V.peek : V.foot - low;
    let tall = V.build + (V.ask || V.roof) + V.pet + (rooms ? V.peek : low);
    let wide = 330;
    if (kind === "built") {
      const seen = Math.min(rooms, 3);
      base = rooms > 3 ? V.foot + top - seen * houseArt.FLOOR_H - 20 : 0;
      tall = seen * houseArt.FLOOR_H + V.roof + V.pet + (rooms > 3 ? 20 : V.foot);
      tall = Math.max(tall, 300);
    } else if (kind === "end") {
      base = 0;
      tall = (V.foot + top + (rooms >= houseApi.ROUND ? V.crown : V.roof) + V.pet + (rooms && art.fly ? art.fly : 0)) * (art.fly ? 1.02 : 1.06);
      tall = Math.max(tall, 560);
      wide = art.id !== "house" ? (rooms < 4 ? 620 : V.wide || 560) : rooms && rooms < 4 ? 520 : 440;
    }
    const k = Math.min(h / tall, w / wide);
    // A low screen (iPhone SE) leaves room at the sides: the house moves over, so the picture
    // stands beside it and not in front of the symbols.
    const side = asking ? Math.max(0, Math.min(46, (w - 324 * k) / 2)) : 0;
    const beside = w / 2 + side - 150 * k - 16;
    scene.style.setProperty("--hs-sink", `${sink}px`);
    scene.style.setProperty("--hs-side", `${side.toFixed(1)}px`);
    scene.style.setProperty("--hs-ask", `${Math.round(beside > 80 ? Math.min(104, beside) : Math.min(104, (V.pet + (V.ask || V.roof)) * k - 4))}px`);
    scene.style.setProperty("--hk-base", `${V.base}px`);
    scene.style.setProperty("--hk-w", `${art.width(Math.max(0, kind === "end" || kind === "built" ? rooms - 1 : rooms))}px`);
    scene.style.setProperty("--hs-k", k.toFixed(4));
    scene.style.setProperty("--hs-down", `${(base * k).toFixed(1)}px`);
    const height = kind === "end" ? (rooms ? 1 : 0.55) : Math.min(1, rooms / houseApi.ROUND);
    scene.style.setProperty("--hs-high", height.toFixed(3));
  }

  // After a full draw of the page (render): everything already in its place, no moving in.
  function hsMount() {
    if (hsShow) { hsShow.stop(); hsShow = null; }
    const cur = currentZy();
    const page = document.querySelector('[data-screen="zhuyin-play"].hs');
    if (!page || !cur || !hsStep(cur.step)) return;
    page.hsShown = hsParts(cur.zy, cur.step);
    hsCamera();
    if (cur.step.type === "house-end") hsFinish(cur.zy);
  }
  // An iPad was turned, or the app got more or less room beside another one: what is measured when it is drawn is
  // measured again.
  let windowWide = window.innerWidth;
  window.addEventListener("resize", () => {
    if (S.route === "zhuyin-play") hsCamera();
    if (S.route === "english-play" || S.route === "taigi-play") stCamera();
    if (window.innerWidth === windowWide) return;
    windowWide = window.innerWidth;
    capMount();
    toyMount();
  });

  // ---------- 學英文 ----------
  // For a child whose first language is Chinese and who is just starting English (TY,
  // 2026-12-23: 「英文問問題時 要用中文問…請用非母語一開始學英文的小朋友立場設計流程」): the pet asks
  // in Chinese, Jenny says only the word, letter or number. A round is 3 words, 3 letters in ABC
  // order or 3 numbers (they take turns, every other round is words): meet each one (蘋果是 apple or 這是 A，跟我說 A, the microphone listens), find
  // each one (A 在哪裡？), then say each one. The microphone listens in en-US and the child goes
  // on alone. The level is a parent's pick in 家長, 自動 by default (english.js).

  function openEnglishList() {
    clearTimeout(enTimer);
    speech.stopListen();
    speech.cancel();
    S.en = null;
    S.enLook = null;
    S.route = "english";
    render();
  }

  // The level: a parent's pick (meta.englishLevelPick 1–3), or 自動 (0, the default), which
  // follows how the child answers (meta.englishAuto).
  function enAuto() {
    return !(Number(S.meta && S.meta.englishLevelPick) > 0);
  }

  function enLevel() {
    if (!enAuto()) return englishApi.levelOf(S.meta.englishLevelPick).id;
    return englishApi.levelOf(S.meta && S.meta.englishAuto).id;
  }

  // Questions answered by a tap (no microphone).
  const EN_TAP = ["find", "case", "count", "trace", "link"];
  const enTap = (step) => !!step && EN_TAP.includes(step.type);

  function currentEn() {
    const en = S.en;
    if (!en || !en.round) return null;
    return { en, round: en.round, step: en.steps[en.at] || null };
  }

  function enAlive(en, ticket) {
    return S.route === "english-play" && S.en === en && en.ticket === ticket
      && document.visibilityState !== "hidden";
  }

  function openEnglish() {
    if (sleeps("english", openEnglish)) return;
    clearTimeout(enTimer);
    S.enLook = null;
    const level = enLevel();
    if (stResume(level)) return;
    if (stackApi.turn(stBox())) { if (bubbleApi.turn(stBox())) bbOpen(level); else stOpen(level); return; }
    // Every other round is words (TY, 2026-12-25: 增加簡單的英文 蘋果 香蕉 這種), then letters and numbers in turn.
    const deck = englishApi.deckNow(S.meta && S.meta.englishNext, S.meta && S.meta.englishWords);
    const round = englishApi.nextRound(level, deck, S.meta && S.meta.englishMet, S.meta && S.meta.englishKnown, null, S.enLast, playedTimes("english"));
    S.enLast = round.syms;
    // 大小寫連連看 in the place of one tapped question.
    const pairs = linkApi.letters(level, round.syms, S.meta && S.meta.englishMet, playedTimes("english"));
    const steps = linkApi.into(englishApi.steps(round, level), pairs, undefined, !hsKnows("link-letters"));
    S.en = { round, roundLevel: level, steps, at: 0, attempts: 0, wrongs: 0, phase: "prompt", heard: "", log: [], ticket: 0 };
    S.route = "english-play";
    runEnStep();
  }

  // Like 認識注音 (zyKeep): each letter or number is kept as met once a step with it is
  // passed, and the ones said alone as known, so a refresh goes on with the next ones.
  function enKeep(en) {
    const from = en.kept || 0;
    if (!S.meta || en.at <= from) return;
    const known = new Set(S.meta.englishKnown || []);
    en.log.forEach((row) => { if (row.type === "say" && row.own && row.sym) known.add(row.sym); });
    noteLearned("english", S.meta.englishKnown, Array.from(known));
    S.meta.englishKnown = Array.from(known);
    const met = new Set(S.meta.englishMet || []);
    en.steps.slice(from, en.at).forEach((step) => { if (step && step.sym) met.add(step.sym); });
    S.meta.englishMet = Array.from(met);
    en.steps.slice(from, en.at).forEach((step) => {
      if (!step || !step.sym) return;
      eventsApi.record({
        itemId: `${englishApi.BY_SYM[step.sym].deck}-${step.type}-${step.sym}`,
        category: "english",
        focus: step.sym,
        attempt: 1,
        level: "",
        date: S.plan ? S.plan.date : "",
        round: S.plan && S.plan.round ? S.plan.round : 0,
      });
    });
    en.kept = en.at;
    store.saveMeta(S.meta);
  }

  function runEnStep() {
    const cur = currentEn();
    if (!cur) return;
    const { en, step } = cur;
    clearTimeout(enTimer);
    enKeep(en);
    en.ticket += 1;
    const ticket = en.ticket;
    en.attempts = 0;
    en.wrongs = 0;
    en.heard = "";
    en.micNote = "";
    en.pic = false;
    en.hint = false;
    en.unheard = false;
    en.tapped = "";
    en.level = "";
    if (!step) {
      finishEn();
      return;
    }
    if (pauseHere(runEnStep)) return;
    if (en.stack) stSave(en);
    if (stackApi.isStep(step)) { stBegin(en, step); return; }
    if (step.type === "bubble") { bubblePlay.start(en, step); return; }
    if (step.type === "link") {
      notePlayed("english", step.tops.map(linkApi.key));
      enLinkPlay.start(en, step);
      return;
    }
    noteStep(en, "english", step.type === "trace" ? englishApi.traceKey(step.glyph) : step.sym);
    en.phase = "prompt";
    render();
    const lines = englishApi.stepPrompt(step);
    if (enTap(step)) {
      enAsk(lines, en, ticket);
      return;
    }
    enSpeakThenListen(lines, en, ticket);
  }

  // A tapped question is said. When the phone could not play it, 找一找 writes what it asks for. A phone on silent does not
  // tell: for that there is the page on sound (threeTimes).
  function enAsk(lines, en, ticket) {
    const played = speech.speakSeq(lines);
    const turn = speech.turn();
    Promise.resolve(played).then((said) => {
      if (said || turn !== speech.turn() || !enAlive(en, ticket) || en.phase !== "prompt") return;
      en.unheard = true;
      render();
    });
  }

  function enSpeakThenListen(lines, en, ticket) {
    askThenListen(lines, () => enAlive(en, ticket), enListen, () => {
      if (!canHear()) {
        const { step } = currentEn();
        sayAlone(en, () => enAlive(en, ticket), step.type === "meet" ? null : () => {
          en.pic = true;
          return englishApi.respond(step, { level: "none" }, 1, { then: "wait" }).lines;
        });
        return;
      }
      en.phase = "prompt";
      render();
    });
  }

  function enListen(auto) {
    const cur = currentEn();
    if (!cur || !cur.step || enTap(cur.step)) return;
    const { en } = cur;
    clearTimeout(enTimer);
    en.ticket += 1;
    const ticket = en.ticket;
    speech.cancel();
    if (!auto) speech.unlock();
    en.phase = "listening";
    en.autoListening = !!auto;
    en.heard = "";
    en.micNote = "";
    openMic(auto, () => enAlive(en, ticket), { lang: "en-US" }).then((result) => {
      if (!enAlive(en, ticket)) return;
      onEnHeard(result, auto);
    });
  }

  function onEnHeard(result, auto) {
    const cur = currentEn();
    if (!cur) return;
    const { en } = cur;
    const override = typeof window.__BOBO_HEARD === "string" ? window.__BOBO_HEARD : "";
    if (override) {
      judgeEn(override, [], null);
      return;
    }
    noteMicMiss(result);
    if (!result || !result.ok) {
      const reason = (result && result.reason) || "unsupported";
      if (auto && flowApi.autoListenMiss(reason) === "tap-first") {
        S.autoBlocked = true;
        en.phase = "prompt";
        render();
        speech.speak(englishApi.LINES.tap);
        return;
      }
      judgeEn("", [], reason);
      return;
    }
    judgeEn(result.transcript, result.alternatives, null);
  }

  function judgeEn(transcript, alternatives, reason) {
    const cur = currentEn();
    if (!cur) return;
    const { en, step } = cur;
    const judged = englishApi.judgeSay(step.sym, transcript, alternatives);
    if (judged.level !== "got-it") en.attempts += 1;
    const self = flowApi.selfPacedStep(judged.level, en.attempts, {
      reason: reason || undefined,
      canListen: lsCanAutoListen(),
    });
    const reply = englishApi.respond(step, judged, en.attempts, self);
    en.heard = judged.heard;
    en.micNote = reason && OPEN_PARENT.has(reason) ? (FAIL_CHILD[reason] || "") : "";
    en.phase = reply.then === "wait" ? "wait" : "feedback";
    en.level = judged.level;
    if (reply.pic) en.pic = true;
    if (step.type === "say") countSpoken(en, en.at, [["english", `${step.sym}/say`]], judged.level, judged.heard, reply.then !== "listen");
    if (reply.then !== "listen") en.log.push({ type: step.type, own: reply.own, sym: step.sym });
    if (judged.level === "got-it" && step.type === "say" && reply.own) giveCoins(1);
    render();
    chime(judged.level === "got-it" ? "got" : "try");
    en.ticket += 1;
    const ticket = en.ticket;
    if (reply.then === "listen") {
      enSpeakThenListen(reply.lines, en, ticket);
      return;
    }
    const played = speech.speakSeq(reply.lines);
    if (reply.then === "wait") return;
    Promise.resolve(played).then(() => {
      if (!enAlive(en, ticket)) return;
      enTimer = setTimeout(() => {
        if (!enAlive(en, ticket)) return;
        en.at += 1;
        runEnStep();
      }, ZY_ADVANCE_DELAY);
    });
  }

  // A tap on a card: a letter or number (找一找, 數一數) or a small letter (找小寫).
  function enPick(value) {
    const cur = currentEn();
    if (!cur || !enTap(cur.step) || ["trace", "link"].includes(cur.step.type) || cur.en.phase === "feedback" || cur.en.phase === "done") return;
    const { en, step } = cur;
    clearTimeout(enTimer);
    speech.cancel();
    speech.unlock();
    const level = en.roundLevel;
    const res = step.type === "find" ? englishApi.pick(step, value, en.wrongs, level)
      : step.type === "case" ? englishApi.pickCase(step, value, en.wrongs, level)
        : englishApi.pickCount(step, value, en.wrongs, level);
    countAnswer(en, en.at, [["english", `${step.sym}/${step.type}`]], res.ok);
    en.tapped = value;
    en.ticket += 1;
    if (!res.ok) {
      const first = !en.wrongs;
      en.wrongs += 1;
      if (res.hint) en.hint = true;
      en.level = "try";
      render();
      speech.speakSeq(missed(first, res.lines));
      return;
    }
    enRight(en, step, { own: res.coin, coin: res.coin, lines: res.lines });
  }

  // The right answer of a tapped question, then the round goes on.
  function enRight(en, step, { own, coin, lines }) {
    en.ticket += 1;
    const { ticket } = en;
    en.phase = "feedback";
    en.level = "got-it";
    en.log.push({ type: step.type, own, sym: step.sym });
    if (coin) giveCoins(1);
    render();
    chime("right");
    Promise.resolve(speech.speakSeq(lines)).then(() => {
      if (!enAlive(en, ticket)) return;
      enTimer = setTimeout(() => {
        if (!enAlive(en, ticket)) return;
        en.at += 1;
        runEnStep();
      }, ZY_ADVANCE_DELAY);
    });
  }

  // A traced letter, as in 描注音 (trDone): one coin, and Jenny says the letter.
  function enTraced(en, step) {
    if (S.route !== "english-play" || S.en !== en || en.steps[en.at] !== step || en.phase === "feedback" || en.phase === "done") return;
    clearTimeout(enTimer);
    speech.cancel();
    speech.unlock();
    en.phase = "feedback";
    en.level = "got-it";
    en.log.push({ type: "trace", own: en.wroteOwn, free: Boolean(step.free), sym: step.sym });
    en.ticket += 1;
    const ticket = en.ticket;
    giveCoins(1);
    render();
    chime("right");
    Promise.resolve(speech.speakSeq([englishApi.LINES.traced, englishApi.letterLine(step.sym)])).then(() => {
      if (!enAlive(en, ticket)) return;
      enTimer = setTimeout(() => {
        if (!enAlive(en, ticket)) return;
        en.at += 1;
        runEnStep();
      }, ZY_ADVANCE_DELAY);
    });
  }

  function enAgain() {
    const cur = currentEn();
    if (!cur || !cur.step) return;
    const { en, step } = cur;
    if (stackApi.isStep(step)) { stAgain(en, step); return; }
    if (step.type === "bubble") { bubblePlay.again(); return; }
    if (step.type === "link") { enLinkPlay.again(); return; }
    if (en.phase === "listening" || trAgain()) return;
    clearTimeout(enTimer);
    en.ticket += 1;
    const ticket = en.ticket;
    speech.cancel();
    speech.unlock();
    if (enTap(step) || en.phase === "feedback" || en.phase === "wait") {
      // Traced already: the letter, not the question.
      if (step.type === "trace" && en.phase === "feedback") { speech.speak(englishApi.letterLine(step.sym)); return; }
      if (enTap(step)) enAsk(englishApi.stepPrompt(step), en, ticket);
      else speech.speakSeq(englishApi.againLines(step));
      return;
    }
    // Once the child has missed, 再聽一次 says 「跟我說」 and the English again.
    const lines = en.attempts >= 1 ? englishApi.againLines(step) : englishApi.stepPrompt(step);
    en.phase = "prompt";
    render();
    enSpeakThenListen(lines, en, ticket);
  }

  function enNext() {
    const cur = currentEn();
    if (!cur) return;
    const { en, step } = cur;
    if (skipHeld("english", en, step)) return;
    clearTimeout(enTimer);
    speech.stopListen();
    speech.cancel();
    if (stackApi.isStep(step)) stSkip(en, step);
    else if (step && step.type === "bubble") bubblePlay.skip();
    else if (step && en.phase !== "feedback" && en.phase !== "wait") en.log.push({ type: step.type, own: false, free: Boolean(step.free), sym: step.sym });
    en.at += 1;
    runEnStep();
  }

  function finishEn() {
    const cur = currentEn();
    if (!cur) return;
    const { en, round } = cur;
    en.phase = "done";
    en.result = englishApi.stars(en.log, round);
    const known = new Set(S.meta.englishKnown || []);
    en.log.forEach((row) => { if (row.type === "say" && row.own && row.sym) known.add(row.sym); });
    noteLearned("english", S.meta.englishKnown, Array.from(known));
    S.meta.englishKnown = Array.from(known);
    const met = new Set(S.meta.englishMet || []);
    round.syms.forEach((sym) => met.add(sym));
    S.meta.englishMet = Array.from(met);
    S.meta.englishRounds = englishApi.addRound(S.meta.englishRounds, englishApi.roundScore(en.log, en.roundLevel));
    if (enAuto()) S.meta.englishAuto = englishApi.nextAutoLevel(en.roundLevel, S.meta.englishRounds);
    stRoundDone(en);
    if (round.deck !== "mixed" && round.deck !== "stack") {
      S.meta.englishWords = round.deck !== "words";
      if (round.deck !== "words") S.meta.englishNext = englishApi.nextDeck(round.deck);
    }
    store.saveMeta(S.meta);
    giveCoins(3);
    unitDone("english");
    render();
    chime("task");
    speech.speak(withStamp(englishApi.doneLine(round)));
  }

  // ---------- 變身泡泡機 ----------
  // A game of 學英文 too (js/bubble.js has the words and rules, js/bubble-art.js the drawings). It is one step of a round,
  // which runs itself (js/bubble-play.js) with these.
  function bbOpen(level) {
    const round = bubbleApi.round(level, S.meta && S.meta.englishMet, playedTimes("english"), S.meta && S.meta.bubbleSeen, null, currentPet().id);
    S.enLast = round.words;
    S.en = { round: { id: "bubble", deck: "stack", syms: round.words, say: round.say }, roundLevel: level, steps: round.steps, at: 0, attempts: 0, wrongs: 0, phase: "prompt", heard: "", log: [], ticket: 0 };
    S.route = "english-play";
    runEnStep();
  }

  const bubblePlay = window.BOBO.bubblePlay.create({
    S, rules: bubbleApi, art: window.BOBO.bubbleArt, speech, esc, ico, render: () => render(), patch: (el, html) => mtPatch(el, html), chime: (kind) => chime(kind),
    missed: (first, lines) => missed(first, lines),
    petSrc: (id, pose) => mascot.petSrc(id, pose),
    petId: () => currentPet().id,
    knows: () => hsKnows("bubble"),
    picOf: (word) => stackApi.picOf(word),
    zhOf: (word) => stackApi.zhOf(word),
    seen: () => (S.meta && S.meta.bubbleSeen) || [],
    keep: (pair) => {
      if (!S.meta || (S.meta.bubbleSeen || []).includes(pair)) return;
      S.meta.bubbleSeen = (S.meta.bubbleSeen || []).concat(pair);
      store.saveMeta(S.meta);
    },
    // The first tap for a word: at is its own place in the round.
    count: (en, at, word, right) => {
      countAnswer(en, at, [["english", `${word}/bubble`]], right);
      en.log.push({ type: "bubble", own: right, sym: word });
      notePlayed("english", [bubbleApi.playKey(word), word]);
      eventsApi.record({ itemId: `bubble-${word.replace(" ", "-")}`, category: "english", focus: word, attempt: right ? 1 : 2, level: right ? "got-it" : "try", date: S.plan ? S.plan.date : "", round: S.plan && S.plan.round ? S.plan.round : 0 });
    },
    // An order is done: a coin when every word was right at the first tap. The last one: the game counts as played.
    orderDone: (right, last) => {
      if (right) giveCoins(1);
      if (!last) return;
      S.en.bubbled = true;
      if (!hsKnows("bubble")) S.meta.gamesKnown = (S.meta.gamesKnown || []).concat("bubble");
      store.saveMeta(S.meta);
    },
  });

  // ---------- 疊漢堡, 疊冰淇淋 ----------
  // The games of 學英文, every second round (js/stack.js has the words and rules, js/stack-art.js the drawings). As in
  // 蓋房子 the page is drawn once for a question and then only the parts that change are changed (stPaint).
  const ST_MEET_GAP = 1700; // after 「跟我說 cheese」: time to say it; nobody listens here
  const ST_NEXT = 900; // from the end of the word to the next wish
  const ST_SHOWN = 1500; // the same after a second miss
  const ST_ROOM = { floor: 36, awning: 50, over: 16 };
  // The smallest and largest a tower gets while the child chooses. Higher than that it sinks with the counter.
  const ST_SIZE = { burger: [0.5, 0.68], ice: [0.58, 0.9], zoo: [0.56, 0.72] };
  // 動物疊羅漢 at the end: the tower stands, begins to sway, and everybody falls on the mat.
  const ST_FALL = { sway: 1900, fall: 4300 };
  let stBiteTimers = [];

  // 動物疊羅漢 is in 學台語 too (js/taigi-tower.js), on the same pages: en is then the round of 學台語 (S.tw). What the two
  // units do not share: the words, the page, where a round is kept, its buttons, what is noted for a word.
  const ST_UNITS = {
    english: {
      words: stackApi, route: "english-play", cls: "en", box: "englishStack", again: "en-again", next: "en-next", run: () => runEnStep(),
      under: (id) => enWord(stackApi.wordOf(id)), met: (id) => { if (!stackApi.isCard(id)) notePlayed("english", [stackApi.playKey(id)]); },
      wanted: (id, kind) => [stackApi.playKey(id, kind)].concat(stackApi.isCard(id) ? id : []), question: (id) => `${stackApi.wordOf(id)}/stack`,
    },
    taigi: {
      words: towerApi, route: "taigi-play", cls: "tw", box: "taigiStack", again: "tw-again", next: "tw-next", run: () => runTwStep(),
      under: (id) => twWord(towerApi.entryOf(id)), met: (id) => { S.meta.taigi = taigiApi.meetCard(S.meta.taigi, towerApi.entryOf(id).deck, towerApi.entryOf(id).key); notePlayed("taigi", [towerApi.entryOf(id).key]); },
      wanted: (id) => [towerApi.playKey(id), towerApi.entryOf(id).key], question: (id) => `${towerApi.entryOf(id).key}/stack`,
    },
  };
  const stUnit = (en) => ST_UNITS[en.stack.unit || "english"];
  const stWords = (en) => stUnit(en).words;
  function stCurrent() {
    const cur = S.route === "taigi-play" ? currentTw() : currentEn();
    return cur && { en: cur.en || cur.tw, step: cur.step };
  }
  const stAlive = (en, ticket) => S.route === stUnit(en).route && (S.en === en || S.tw === en) && en.ticket === ticket && document.visibilityState !== "hidden";

  const stBox = () => (S.meta && S.meta.englishStack && typeof S.meta.englishStack === "object" ? S.meta.englishStack : {});

  function stStart(round, level, rest) {
    S.en = Object.assign({ round: { id: "stack", deck: "stack", syms: round.syms, say: round.say }, roundLevel: level, steps: round.steps, at: 0, attempts: 0, wrongs: 0, phase: "prompt", heard: "", log: [], ticket: 0,
      stack: { kind: round.kind, game: round.game, words: round.words, who: round.who, looks: round.looks || null, layers: [] } }, rest);
    S.enLast = round.syms;
    S.route = "english-play";
    runEnStep();
  }

  function stOpen(level) {
    stStart(stackApi.round(stBox(), level, S.meta && S.meta.englishMet, playedTimes("english"), null, (S.meta && S.meta.petId) || "bobo"), level);
  }

  // The round is saved at each question: leaving halfway and coming back the same day goes on there.
  function stSave(en) {
    if (!S.meta) return;
    const { kind, words, who, looks, layers } = en.stack;
    const { box } = stUnit(en);
    S.meta[box] = Object.assign({}, S.meta[box], {
      round: { day: hsToday(), level: en.roundLevel, kind, words, who, looks, layers, steps: en.steps, at: en.at, log: en.log, kept: en.kept || 0, noted: en.noted || [] },
    });
    store.saveMeta(S.meta);
  }

  function stResume(level) {
    const saved = stBox();
    if (!stackApi.canResume(saved, hsToday(), level)) return false;
    const old = JSON.parse(JSON.stringify(saved.round));
    const syms = old.words.filter(stackApi.isCard);
    stStart({ kind: old.kind, game: stackApi.KINDS[old.kind].game, words: old.words, who: old.who, steps: old.steps, syms, say: old.steps.filter((step) => step.type === "say").map((step) => step.sym) }, level,
      { at: old.at, log: Array.isArray(old.log) ? old.log : [], kept: old.kept || 0, noted: old.noted || [], stack: { kind: old.kind, game: stackApi.KINDS[old.kind].game, words: old.words, who: old.who, looks: old.looks || null, layers: old.layers } });
    return true;
  }

  // The same two for the tower of 學台語. Its round ends like a mixed one there; the words met are kept as they are met.
  function stStartTw(made, level, rest) {
    S.tw = Object.assign({ round: { id: "stack", deck: "mixed", keys: made.say }, roundLevel: level, steps: made.steps, at: 0, attempts: 0, wrongs: 0, phase: "prompt", tapped: "", hint: false, level: "", log: [], ticket: 0,
      stack: { unit: "taigi", kind: made.kind, game: made.game, words: made.words, who: made.who, looks: null, layers: [] } }, rest);
    S.twLast = made.words.map((id) => towerApi.entryOf(id).key);
    S.route = "taigi-play";
    runTwStep();
  }

  function stOpenTw(level) {
    stStartTw(towerApi.round(S.meta.taigiStack, level, S.meta.taigi, playedTimes("taigi"), null, S.meta.petId || "bobo"), level);
  }

  function stResumeTw(level) {
    const saved = S.meta && S.meta.taigiStack;
    if (!stackApi.canResume(saved, hsToday(), level) || saved.round.kind !== towerApi.KIND) return false;
    const { kind, words, who, steps, layers, at, log, kept, noted } = JSON.parse(JSON.stringify(saved.round));
    const { game } = stackApi.KINDS[kind];
    stStartTw({ kind, game, words, who, steps, say: steps.filter((step) => step.type === "say").map((step) => step.key) }, level,
      { at, counted: at, log: Array.isArray(log) ? log : [], kept, noted: Array.isArray(noted) ? noted : [], stack: { unit: "taigi", kind, game, words, who, looks: null, layers } });
    return true;
  }

  // Called at the end of every round of 學英文: a game and a usual round take turns.
  function stRoundDone(en) {
    const old = stBox();
    // The monsters of this child, the newest first: they dance along with the next one.
    const made = en.stack && en.stack.game === "monster" ? stMonsters(en, en.steps.length) : [];
    const album = stackApi.monster.album(made.concat(old.album || []));
    const had = old.had && typeof old.had === "object" ? old.had : {};
    S.meta.englishStack = Object.assign(en.stack
      ? { last: "stack", count: (Number(old.count) || 0) + 1, who: en.stack.who[0], had: Object.assign({}, had, { [en.stack.kind]: en.stack.words }) }
      : { last: en.round.id === "bubble" ? "stack" : "", count: Number(old.count) || 0, who: old.who || "", had }, album.length ? { album } : {},
    en.bubbled ? { bubble: { at: Number(old.count) || 0 } } : old.bubble ? { bubble: old.bubble } : {});
  }

  // One dot for each word to meet, then one for each layer, then one for each word to say.
  function stDots(en, row) {
    const step = en.steps[en.at];
    const same = (type) => en.steps.map((one, index) => (one.type === type ? index : -1)).filter((index) => index >= 0);
    if (step.type === "st-meet" || step.type === "say") return row(same(step.type).length, same(step.type).indexOf(en.at));
    const marks = en.log.filter((one) => one.type === "stack").map((one) => `<i class="${one.layer ? "on" : "past"}"></i>`);
    const done = marks.length;
    for (let i = done; i < stackApi.TOP; i += 1) marks.push(`<i class="${i === done && step.type === "st-order" ? "now" : ""}"></i>`);
    return marks.slice(0, stackApi.TOP).join("");
  }

  // The burger and the ice cream have one rule, the other two games one each.
  const stRule = (en) => (en.stack.unit === "taigi" ? "tower" : ["zoo", "monster"].includes(en.stack.game) ? `stack-${en.stack.game}` : "stack");
  const stKnows = (en) => ((S.meta && S.meta.gamesKnown) || []).includes(stRule(en));
  const stLook = (en, step) => (en.stack.looks ? en.stack.looks[step.m || 0] : null);

  // 做小怪獸: the monsters up to step at, each with everything answered or shown so far. more: put on just now.
  function stMonsters(en, at, more) {
    const { looks } = en.stack;
    return looks.map((look, m) => {
      const all = en.steps.map((step, index) => ({ step, index })).filter(({ step }) => step.type === "st-order" && step.m === m);
      const done = all.filter(({ step, index }) => index < at || (index === at && more)).flatMap(({ step }) => step.want);
      return { done, begun: all.length > 0 && all[0].index <= at, one: stackApi.monster.state(look, done, all.flatMap(({ step }) => step.want)) };
    }).filter(({ begun }) => begun).map(({ one }) => one);
  }

  function stBegin(en, step) {
    const ticket = en.ticket;
    en.phase = "prompt";
    en.st = { stage: { "st-meet": "meet", "st-order": "ask", "st-end": "end" }[step.type], left: (step.want || []).slice(), got: [], off: [], counted: {}, missed: false };
    if (step.type === "st-meet") {
      stUnit(en).met(step.id);
      render();
      stMeet(en, step, ticket);
      return;
    }
    stShowPage();
    if (step.type === "st-end") { stEnd(en); return; }
    const words = stWords(en);
    notePlayed(stUnit(en).cls === "tw" ? "taigi" : "english", step.want.flatMap(words.keysOf).flatMap((id) => stUnit(en).wanted(id, en.stack.kind)));
    // Have the next sounds ready, so a tap is answered at once.
    speech.fetchAhead(step.cards.flatMap(words.named));
    const first = !stKnows(en) && !en.stack.told;
    en.stack.told = true;
    speech.speakSeq(words.askLines(step.want, en.stack.game).concat(first ? words.ruleLine(en.stack.game) : []));
  }

  function stMeet(en, step, ticket) {
    Promise.resolve(speech.speakSeq(stWords(en).meetLines(step.id))).then(() => stGoOn(en, ticket, ST_MEET_GAP));
  }

  function stGoOn(en, ticket, wait) {
    if (!stAlive(en, ticket)) return;
    enTimer = setTimeout(() => {
      if (!stAlive(en, ticket)) return;
      en.at += 1;
      stUnit(en).run();
    }, wait);
  }

  // The first tap on a wish counts for 答題正確率, once for each thing wanted.
  function stCount(en, step, id, right) {
    if (en.st.counted[id]) return;
    en.st.counted[id] = true;
    const name = stUnit(en).cls === "tw" ? "taigi" : "english";
    countAnswer(en, en.at + step.want.indexOf(id) / 10, [[name, stUnit(en).question(stWords(en).keysOf(id).pop())]], right);
    eventsApi.record({ itemId: `stack-${id.replace(" ", "-")}`, category: name, focus: id, attempt: right ? 1 : 2, level: right ? "got-it" : "try", date: S.plan ? S.plan.date : "", round: S.plan && S.plan.round ? S.plan.round : 0 });
  }

  function stPick(id) {
    const cur = stCurrent();
    if (!cur || !cur.step || cur.step.type !== "st-order" || cur.en.phase !== "prompt") return;
    const { en, step } = cur;
    const st = en.st;
    if (!step.cards.includes(id) || st.got.includes(id) || st.off.includes(id)) return;
    clearTimeout(enTimer);
    speech.cancel();
    speech.unlock();
    en.ticket += 1;
    const ticket = en.ticket;
    if (!st.left.includes(id)) { stWrong(en, step, id); return; }
    const own = !st.counted[id];
    stCount(en, step, id, true);
    st.left = st.left.filter((one) => one !== id);
    st.got.push(id);
    en.stack.layers.push(id);
    en.log.push({ type: "stack", own, layer: true, sym: stWords(en).wordOf(id) });
    if (own) giveCoins(1);
    if (!st.left.length) { en.phase = "feedback"; st.stage = "built"; }
    stKeep(en);
    stPaint();
    chime("right");
    const said = speech.speakSeq(stWords(en).rightLines(id, st.left));
    if (!st.left.length) Promise.resolve(said).then(() => stGoOn(en, ticket, ST_NEXT));
  }

  // First miss: what that was, and the wish again. Second: the right one shines and is named, no layer.
  function stWrong(en, step, id) {
    const st = en.st;
    st.left.forEach((one) => stCount(en, step, one, false));
    st.off.push(id);
    en.wrongs += 1;
    if (en.wrongs < stackApi.TRIES) {
      stPaint();
      speech.speakSeq(missed(true, stWords(en).missLines(id, st.left, en.stack.game)));
      return;
    }
    chime("wrong");
    st.left.forEach((one) => en.log.push({ type: "stack", own: false, layer: false, sym: stWords(en).wordOf(one) }));
    en.phase = "feedback";
    st.stage = "shown";
    holdNext(en);
    stKeep(en);
    stPaint();
    stTell(en, () => stGoOn(en, en.ticket, ST_SHOWN));
  }

  // 「cheese 在這裡。起司是 cheese」, and again by 再聽一次: 下一題 opens when it was said.
  function stTell(en, then) {
    en.ticket += 1;
    const ticket = en.ticket;
    const lines = stWords(en).showLines(en.st.left);
    holdStep(en, 0);
    Promise.resolve(speech.speakSeq(lines, (part) => holdStep(en, (part + 1) / lines.length))).then(() => {
      if (!stAlive(en, ticket)) return;
      freeNext(en);
      if (then) then();
    });
  }

  // Answered: a refresh now goes on with the next question.
  function stKeep(en) {
    if (en.phase !== "feedback") return;
    en.at += 1;
    stSave(en);
    en.at -= 1;
  }

  // 下一題 before it is answered: no layer.
  function stSkip(en, step) {
    if (step.type !== "st-order" || en.phase !== "prompt") return;
    en.st.left.forEach((id) => en.log.push({ type: "stack", own: false, layer: false, sym: stWords(en).wordOf(id) }));
  }

  function stAgain(en, step) {
    clearTimeout(enTimer);
    speech.cancel();
    speech.unlock();
    if (en.phase === "feedback" && en.st.stage === "shown") { stTell(en); return; }
    en.ticket += 1;
    if (step.type === "st-meet") { stMeet(en, step, en.ticket); return; }
    if (step.type === "st-end") { speech.speak(stEndLine(en)); return; }
    speech.speakSeq(stWords(en).askLines(en.phase === "feedback" ? step.want : en.st.left, en.stack.game));
  }

  const stEndLine = (en) => stWords(en).endLine(en.stack.layers.length, en.stack.game, Boolean(en.stack.looks && en.stack.looks.length > 1));

  // The tenth wish is over: the lid or the cherry, and the customer eats. It stays until the child goes on.
  function stEnd(en) {
    if (!stKnows(en)) { S.meta.gamesKnown = (S.meta.gamesKnown || []).concat(stRule(en)); store.saveMeta(S.meta); }
    const n = en.stack.layers.length;
    chime(n >= 7 ? "rare" : n ? "hatch" : "listen");
    speech.speak(stEndLine(en));
  }

  function stEat() {
    const cur = stCurrent();
    if (!cur || !cur.step || cur.step.type !== "st-end") return;
    speech.cancel();
    speech.unlock();
    stFinish(cur.en);
    stEnd(cur.en);
  }

  // The bites, one after the other, and the fireworks of 蓋房子 for the same height.
  function stFinish(en) {
    stStop();
    const page = document.querySelector(".stk[data-stage=end]");
    const n = en.stack.layers.length;
    if (!page || !n) return;
    if (en.stack.game === "zoo") stTumble(en, page);
    const holes = Array.from(page.querySelectorAll("#stk-bites circle"));
    holes.forEach((hole, index) => {
      hole.setAttribute("r", "0");
      stBiteTimers.push(setTimeout(() => {
        hole.setAttribute("r", hole.dataset.r);
        hsPop("small", 0.07);
      }, hsStill() ? 0 : 1500 + index * 900));
    });
    const canvas = page.querySelector(".stk-show");
    if (!canvas) return;
    let pops = 0;
    hsShow = fireworksApi.start(canvas, { tier: n < 4 ? "small" : houseApi.tierOf(n), floors: n, half: 90, still: hsStill(), onBurst: (size) => { pops += 1; if (pops < 26) hsPop(size); } });
  }

  // 動物疊羅漢: css sways the tower (data-fall sway) and moves everybody to their place in the heap (down).
  function stTumble(en, page) {
    const n = en.stack.layers.length;
    page.querySelector(".stk-stand").innerHTML = stTower(en);
    const go = (fall) => {
      page.dataset.fall = fall;
      if (fall !== "down") return;
      const to = stackArt.zoo.fallen(n);
      [".zoo-backs", ".zoo-heads"].forEach((row) => page.querySelectorAll(`${row} > .zoo-one`).forEach((one, index) => { one.style.transform = to.each[index]; }));
      page.querySelector(".zoo-top").style.transform = to.top;
      stCamera();
    };
    if (hsStill()) { go("down"); return; }
    go("");
    stCamera();
    void page.offsetWidth;
    stBiteTimers.push(setTimeout(() => go("sway"), ST_FALL.sway), setTimeout(() => {
      go("down");
      for (let i = 0; i < n; i += 1) stBiteTimers.push(setTimeout(() => hsPop("small", 0.06), 420 + i * 90));
      const cur = stCurrent();
      if (cur && cur.en === en) speech.speak(stackApi.LINES.fall);
    }, ST_FALL.fall));
  }

  function stStop() {
    stBiteTimers.forEach(clearTimeout);
    stBiteTimers = [];
    if (hsShow) hsShow.stop();
    hsShow = null;
  }

  const ST_OK = `<svg class="stk-ok" viewBox="0 0 26 26" aria-hidden="true" focusable="false"><circle cx="13" cy="13" r="11.5" fill="#49b58f" stroke="#fff" stroke-width="3"/><path d="M8 13.5l3.6 3.6L18.4 10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  // Every changing part of the page, as HTML by name.
  function stParts(en, step) {
    const { st } = en;
    const { game, layers, who } = en.stack;
    const end = st.stage === "end";
    const built = st.stage === "built";
    const all = end && layers.length >= stackApi.TOP;
    const pet = (id, mood) => mascot.petSrc(id, mood);
    const look = stLook(en, step);
    const inTower = game === "zoo" && end && layers.length > 0; // the pet stands on top there
    const parts = {};
    parts.ask = end || st.stage === "shown" ? "" : `<button type="button" class="stk-ask" data-act="${stUnit(en).again}" aria-label="要什麼？再聽一次">${step.want.map((id, index) => `${index ? "<b>+</b>" : ""}${st.got.includes(id) ? `<span class="got">${stackArt.big(game, id, look)}</span>` : stackArt.SPEAKER}`).join("")}</button>`;
    const eats = end && layers.length > 0 && ["burger", "ice"].includes(game);
    parts.who = inTower ? "" : `<span class="stk-who${built || (end && layers.length && !eats) ? " hop" : ""}">${game === "zoo" ? stackArt.zoo.balloons : ""}<img src="${pet(who[0], eats ? "eat" : built || (end && layers.length) ? "jump" : "happy")}" alt="" draggable="false"></span>${all && eats
      ? who.slice(1, game === "burger" ? 5 : 4).map((id, index) => `<img class="stk-friend f${index + 1}" src="${pet(id, index % 2 ? "happy" : "jump")}" alt="" draggable="false">`).join("") : ""}`;
    parts.behind = all && game === "ice" ? stackArt.rainbow() : "";
    parts.tray = end ? "" : `<div class="stk-tray n${step.cards.length}">${step.cards.map((id) => {
      const cls = st.got.includes(id) ? " ok" : st.off.includes(id) ? " off" : st.stage === "shown" && st.left.includes(id) ? " told" : "";
      return `<button type="button" class="stk-card${cls}" data-act="st-pick" data-value="${esc(id)}" aria-label="${esc(stWords(en).wordOf(id))}"${cls || en.phase !== "prompt" ? " disabled" : ""}>${stackArt.card(game, id, look)}${cls === " ok" ? ST_OK : ""}</button>`;
    }).join("")}</div>`;
    const big = end || en.phase === "feedback";
    const again = end && layers.length
      ? `<button type="button" class="btn btn-ghost" data-act="st-eat">${ico("🎆", "再看一次")}</button>`
      : `<button type="button" class="btn btn-ghost" data-act="${stUnit(en).again}">${ico("🔊", "再聽一次")}</button>`;
    parts.actions = `<div class="btn-row zy-row${big ? " zy-row-go" : ""}">${again}<button type="button" class="btn ${big ? "btn-primary ls-big" : "btn-ghost"} zy-skip${waitsCls(en)}" data-act="${stUnit(en).next}"${waitsAttr(en)}>${ico("➡️", "下一題")}</button></div>`;
    return parts;
  }

  function renderStack(en, step) {
    const { game, layers } = en.stack;
    const { stage } = en.st;
    const open = `data-screen="${stUnit(en).route}" class="view zy ${stUnit(en).cls} stk"${stSpeaks(en, step) ? ' data-by="monster"' : ""} data-phase="${esc(en.phase)}" data-step="${esc(step.type)}" data-stage="${stage}" data-game="${game}" data-n="${layers.length}"`;
    if (stage === "meet") {
      const meets = en.steps.filter((one) => one.type === "st-meet");
      const now = meets.indexOf(step);
      const look = stLook(en, step);
      return `
      <div ${open}>
        <button type="button" class="stk-meet" data-act="${stUnit(en).again}" aria-label="${esc(stWords(en).wordOf(step.id))}，再聽一次">${stackArt.big(game, step.id, look)}${stUnit(en).under(step.id)}<img class="stk-by" src="${mascot.petSrc(en.stack.who[0], "happy")}" alt="" draggable="false"></button>
        <div class="stk-row" aria-hidden="true">${meets.map((one, index) => `<i class="${index < now ? "past" : index === now ? "now" : ""}">${stackArt.card(game, one.id, look)}${index < now ? ST_OK : ""}</i>`).join("")}</div>
        <div class="btn-row zy-row"><button type="button" class="btn btn-ghost" data-act="${stUnit(en).again}">${ico("🔊", "再聽一次")}</button><button type="button" class="btn btn-ghost zy-skip" data-act="${stUnit(en).next}">${ico("➡️", "下一題")}</button></div>
      </div>`;
    }
    const parts = stParts(en, step);
    const part = (name) => `<div data-st="${name}">${parts[name]}</div>`;
    return `
      <div ${open}>
        <div class="stk-scene still">
          <div class="stk-night"></div>${stackArt.cloud("a")}${stackArt.cloud("b")}${part("behind")}
          <canvas class="stk-show" aria-hidden="true"></canvas>
          <div class="stk-world">${game === "zoo" ? stackArt.zoo.hills : ""}<div class="stk-ladder"></div><div class="stk-counter"></div><div class="stk-stand">${stTower(en)}</div></div>
          ${stackArt.awning(game)}
          ${part("who")}${part("ask")}
        </div>
        ${part("tray")}
        ${part("actions")}
      </div>`;
  }

  // 做小怪獸: once it has a mouth, the monster asks for itself.
  function stSpeaks(en, step) {
    if (en.stack.game !== "monster" || step.type !== "st-order") return false;
    const now = stMonsters(en, en.at).pop();
    return Boolean(now && now.parts.mouth);
  }

  function stTower(en) {
    const end = en.st.stage === "end";
    const { game, layers } = en.stack;
    if (game === "zoo") return `<svg class="stk-tower" width="1" height="1" viewBox="0 0 1 1" aria-hidden="true" focusable="false">${stackArt.zoo.tower(layers, end, mascot.petSrc(en.stack.who[0], "jump"), layers.length >= stackApi.TOP)}</svg>`;
    if (game === "monster") {
      const step = en.steps[en.at];
      const put = !end && en.st.stage !== "ask";
      const ready = stMonsters(en, en.at, put);
      const begins = !end && !put && step.m > 0 && en.steps[en.at - 1].m !== step.m;
      const { isColor, partOf } = stackApi.monster;
      const last = ready[ready.length - 1];
      const fresh = !put ? "" : isColor(step.want[0]) ? ["spots", "belly", "body"].find((name) => last[name] === step.want[0]) : partOf(step.want[0]);
      return end
        ? stackArt.monster.party(ready, layers.length > 0, stackApi.monster.album(stBox().album))
        : stackArt.monster.making(ready, fresh, begins ? ready[ready.length - 2] : null);
    }
    return stackArt.tower(en.stack.game, en.stack.layers, end && en.stack.layers.length > 0, end);
  }

  // The page of a game stays in place from one wish to the next.
  function stShowPage() {
    if (document.querySelector(`[data-screen="${S.route}"] .stk-scene`)) stPaint();
    else render();
  }

  // Changes only what is different from what the page shows.
  function stPaint() {
    const cur = stCurrent();
    const page = document.querySelector(".stk .stk-scene") && document.querySelector(".stk");
    if (!cur || !stackApi.isStep(cur.step)) return;
    if (!page) { render(); return; }
    const { en, step } = cur;
    const parts = stParts(en, step);
    page.stShown = page.stShown || {};
    Object.keys(parts).forEach((name) => {
      if (page.stShown[name] === parts[name]) return;
      page.stShown[name] = parts[name];
      page.querySelector(`[data-st="${name}"]`).innerHTML = parts[name];
    });
    const was = page.dataset.stage;
    page.dataset.phase = en.phase;
    page.dataset.step = step.type;
    page.dataset.stage = en.st.stage;
    page.dataset.n = String(en.stack.layers.length);
    if (stSpeaks(en, step)) page.dataset.by = "monster";
    else delete page.dataset.by;
    const pile = page.querySelector(".stk-pile");
    const { layers, game } = en.stack;
    if (game === "monster") {
      const now = stTower(en);
      const stand = page.querySelector(".stk-stand");
      if (page.stStand !== now) { page.stStand = now; stand.innerHTML = now; }
    } else if (en.st.stage === "end") {
      page.querySelector(".stk-stand").innerHTML = stTower(en);
      const last = page.querySelector(".stk-pile > g:last-child");
      if (last) last.classList.add("fresh");
    } else {
      pile.querySelectorAll(".fresh").forEach((one) => one.classList.remove("fresh"));
      for (let index = pile.querySelectorAll("[data-layer]").length; index < layers.length; index += 1) {
        // As part of an svg: what is put in by innerHTML of a div would not be drawn.
        const add = (to, html) => {
          const box = document.createElement("div");
          box.innerHTML = `<svg>${html}</svg>`;
          const one = box.firstChild.firstChild;
          one.classList.add("fresh");
          to.appendChild(one);
        };
        if (game === "zoo") {
          add(pile.querySelector(".zoo-backs"), stackArt.zoo.one(layers, index, "back", "happy"));
          add(pile.querySelector(".zoo-heads"), stackArt.zoo.one(layers, index, "head", "happy"));
        } else add(pile, stackArt.layer(game, layers, index));
      }
    }
    const bar = document.querySelector("header.top");
    if (bar && S.coinPop) { bar.outerHTML = topbar(); S.coinPop = 0; }
    const dots = document.querySelector(".bar-dots");
    if (dots) dots.innerHTML = barDots();
    const scene = page.querySelector(".stk-scene");
    void scene.offsetWidth;
    scene.classList.remove("still");
    stCamera();
    if (en.st.stage === "end" && was !== "end") stFinish(en);
  }

  // While the child chooses: as large as fits, and when that gets too small the lower part sinks out of the picture.
  // At the end the whole tower.
  function stCamera() {
    const cur = stCurrent();
    const scene = document.querySelector(".stk-scene");
    if (!cur || !cur.en.stack || !scene) return;
    const { en } = cur;
    const { game, layers } = en.stack;
    const end = en.st.stage === "end";
    const all = end && layers.length >= stackApi.TOP;
    const w = scene.clientWidth || 355;
    const h = scene.clientHeight || 340;
    const set = (name, value) => scene.style.setProperty(name, value);
    if (game === "monster" || (game === "zoo" && end)) {
      const down = scene.closest(".stk").dataset.fall === "down";
      const n = layers.length;
      const { HIGH } = stackArt.monster;
      const party = end && n > 0 && stackApi.monster.album(stBox().album).length > 0;
      const two = end && game === "monster" && en.stack.looks.length > 1;
      scene.classList.toggle("two", two); // the pet stands between them
      // How wide and high the picture is, in its own units, and where its middle is.
      const [wide, high, x] = game === "monster" ? [!end ? 400 : two ? 500 : party ? 470 : 420, !end ? HIGH.making : party ? HIGH.party : HIGH.alone, end ? 50 : 60]
        : !n ? [400, 300, 62] : down ? [680, stackArt.zoo.fallen(n).high, 50] : [460, stackArt.zoo.height(layers) + 150, 46];
      const top = end ? 14 : 46;
      const k = Math.min((h - ST_ROOM.floor - top) / high, (w * (end ? 1 : 0.8)) / wide, end ? 1.05 : 0.88);
      set("--stk-k", k.toFixed(4));
      set("--stk-down", "0px");
      set("--stk-x", `${x}%`);
      set("--stk-who", `${Math.round(Math.min(w * (end ? 0.2 : 0.27), h * 0.32, 120))}px`);
      return;
    }
    const high = stackArt.height(game, layers, end);
    const room = h - ST_ROOM.floor - ST_ROOM.over - (end ? (all && game === "burger" ? w * 0.15 : 0) : ST_ROOM.awning);
    const [least, most] = ST_SIZE[game];
    const fit = room / high;
    const k = end ? Math.min(fit, game === "burger" ? (w * (all ? 0.56 : 0.6)) / 300 : 0.95) : Math.max(least, Math.min(most, fit));
    set("--stk-k", k.toFixed(4));
    const down = Math.max(0, end ? 0 : high * k - room);
    scene.classList.toggle("up", game === "zoo" && down > 24);
    set("--stk-down", `${down.toFixed(1)}px`);
    set("--stk-x", all ? "50%" : "66%");
    set("--stk-who", `${Math.round(Math.min(all ? w * 0.25 : w * 0.34, h * (end ? 0.3 : 0.38), 150))}px`);
    set("--stk-top", `${(ST_ROOM.floor + high * k - (game === "burger" ? 6 : 0)).toFixed(1)}px`);
  }

  // After a full draw of the page (render): everything already in its place.
  function stMount() {
    stBiteTimers.forEach(clearTimeout);
    stBiteTimers = [];
    const cur = stCurrent();
    const page = document.querySelector(".stk .stk-scene") && document.querySelector(".stk");
    if (!page || !cur || !stackApi.isStep(cur.step)) return;
    page.stShown = stParts(cur.en, cur.step);
    page.stStand = cur.en.stack.game === "monster" ? stTower(cur.en) : "";
    stCamera();
    if (cur.step.type === "st-end") stFinish(cur.en);
  }

  const enPic = (sym) => `<img class="en-pic" src="img/zhuyin/${esc(englishApi.BY_SYM[sym].pic)}.webp" alt="" draggable="false">`;
  const enTint = (sym) => (englishApi.BY_SYM[sym].group === "colors" ? " en-color" : "");
  // The English under a word's picture (for a grown-up; the child goes by the picture).
  const enWord = (sym, zh) => `<p class="en-word" aria-hidden="true">${esc(sym)}${zh ? `<small>${esc(englishApi.BY_SYM[sym].zh)}</small>` : ""}</p>`;

  // A letter as text, but the small a in the round shape that is traced and written, not the one of books.
  const enGlyph = (text) => (text === "a" ? traceApi.glyph("a") : esc(text));

  // A card: a letter (big capital, small letter, its hint picture), a number's drawn card or a
  // word's picture.
  function enCard(sym) {
    const row = englishApi.BY_SYM[sym];
    if (englishApi.isWord(sym)) return enPic(sym);
    if (englishApi.isNumber(sym)) return `<img class="en-pic en-num-pic" src="img/zhuyin/${esc(row.pic)}.webp" alt="" draggable="false">`;
    return `<span class="en-letter">${esc(sym)}<small>${enGlyph(sym.toLowerCase())}</small></span><img class="en-pic" src="img/zhuyin/${esc(row.pic)}.webp" alt="" draggable="false">`;
  }

  // n things in a little grid, for 數一數 (no digits, no reading).
  function enCount(n, item) {
    const things = Array.from({ length: Number(n) || 0 }, () => `<img src="img/zhuyin/${esc(item)}.webp" alt="" draggable="false">`).join("");
    return `<span class="en-count n${esc(String(n))}" aria-hidden="true">${things}</span>`;
  }

  // The 學英文 page: a card for every word, letter and number (TY: 每個字母都要有字卡).
  // The ones the child has said alone are bright; every card opens big and Jenny says it.
  function renderEnglish() {
    const known = (S.meta && S.meta.englishKnown) || [];
    const look = S.enLook && englishApi.BY_SYM[S.enLook];
    return `
      <div data-screen="english" class="view en-list">
        <h1>學英文</h1>
        <p class="whisper">點一張聽發音。有顏色的是自己說過的。</p>
        ${cardsBack()}
        <div class="en-shelf" aria-label="自己說過 ${known.filter((sym) => englishApi.LETTERS.includes(sym)).length} 個字母，共 26 個">${englishApi.SYMBOLS.map((row) => `
          <button type="button" class="en-mini${known.includes(row.sym) ? " on" : ""}" data-act="en-look" data-sym="${esc(row.sym)}" aria-label="${esc(row.sym)}"><b>${esc(row.sym)}</b><img src="img/zhuyin/${esc(row.pic)}.webp" alt="" draggable="false"></button>`).join("")}
        </div>
        <div class="en-shelf en-shelf-num" aria-label="自己說過 ${known.filter((sym) => englishApi.isNumber(sym)).length} 個數字，共 10 個">${englishApi.NUMBERS.map((row) => `
          <button type="button" class="en-mini en-mini-num${known.includes(row.sym) ? " on" : ""}" data-act="en-look" data-sym="${esc(row.sym)}" aria-label="${esc(row.sym)}"><img src="img/zhuyin/${esc(row.pic)}.webp" alt="" draggable="false"></button>`).join("")}
        </div>
        ${englishApi.WORD_GROUPS.map((group) => `
        <h2 class="en-group">${esc(group.name)}</h2>
        <div class="en-shelf tw-shelf" aria-label="${esc(group.name)}，自己說過 ${group.items.filter(([word]) => known.includes(word)).length} 個，共 ${group.items.length} 個">${group.items.map(([word, zh]) => `
          <button type="button" class="en-mini en-mini-word${known.includes(word) ? " on" : ""}" data-act="en-look" data-sym="${esc(word)}" aria-label="${esc(word)}，${esc(zh)}"><img src="img/zhuyin/${esc(englishApi.BY_SYM[word].pic)}.webp" alt="" draggable="false"></button>`).join("")}
        </div>`).join("")}
      </div>
      ${look ? `
      <div class="overlay">
        <div class="sheet en-look" role="dialog" aria-label="${esc(look.sym)}">
          <button type="button" class="en-card en-big${enTint(look.sym)}" data-act="en-look-hear" aria-label="再聽一次">${enCard(look.sym)}</button>
          ${englishApi.isWord(look.sym) ? enWord(look.sym, true) : ""}
          <div class="buy-btns">
            <button type="button" class="en-look-hear" data-act="en-look-hear" aria-label="再聽一次">${icons.svg("speaker")}<span>再聽一次</span></button>
            <button type="button" class="buy-no" data-act="en-look-close" aria-label="關起來">${BUY_NO}<span>關起來</span></button>
          </div>
        </div>
      </div>` : ""}
    `;
  }

  function enLook(sym) {
    if (!englishApi.BY_SYM[sym]) return;
    S.enLook = sym;
    render();
    speech.cancel();
    speech.unlock();
    speech.speakSeq(englishApi.named(sym));
  }

  // 大小寫連連看: the board of 連連看 with a capital on each balloon and baskets with the small letters.
  const enLinkPlay = window.BOBO.linkPlay.create({
    ...drawnTools, rules: linkApi, art: linkArt,
    run() {
      const cur = S.route === "english-play" ? currentEn() : null;
      return cur && cur.step && cur.step.type === "link" ? { run: cur.en, step: cur.step } : null;
    },
    page: (en, inside) => `<div data-screen="english-play" class="view zy en lk" data-phase="${esc(en.phase)}" data-step="link">${inside}</div>`,
    top: (sym) => linkArt.symbol(sym),
    low: (sym) => linkArt.small(sym.toLowerCase()),
    lowName: (sym) => sym.toLowerCase(),
    pairLines: (sym) => [englishApi.LINES.thisIs, englishApi.letterLine(sym)],
    rightLines: (sym) => [englishApi.LINES.right, englishApi.letterLine(sym)],
    foot: (en) => enActions(en, true, en.phase === "feedback", false),
    right: (en, step, { own, coin, lines }) => {
      drawnTools.know("link-letters");
      clearTimeout(enTimer);
      countAnswer(en, en.at, [["english", `${step.sym}/link`]], own);
      enRight(en, step, { own, coin, lines });
    },
  });
  function renderEnglishPlay() {
    const cur = currentEn();
    if (!cur) return renderHome();
    const { en, round, step } = cur;
    if (en.phase !== "done" && stackApi.isStep(step)) return renderStack(en, step);
    if (en.phase !== "done" && step && step.type === "bubble") return bubblePlay.render(en, step);
    if (en.phase !== "done" && step && step.type === "link") return enLinkPlay.render();
    if (en.phase === "done" || !step) {
      const res = en.result || englishApi.stars(en.log, round);
      return `
        <div data-screen="english-play" class="view zy en" data-phase="done">
          ${confetti()}
          <p class="zy-done-syms en-done-syms">${(round.say || round.syms).map((sym) => (englishApi.isWord(sym) ? `<b class="en-done-word">${enPic(sym)}</b>` : `<b>${esc(sym)}</b>`)).join("")}</p>
          <p class="lead">${esc(englishApi.doneLine(round))}</p>
          <p class="ls-stars" aria-label="自己說到 ${res.own} 個">${Array.from({ length: res.total }, (_, index) => `<i class="${index < res.own ? "on" : ""}"></i>`).join("")}</p>
          ${stampRow()}
          <button type="button" class="btn btn-primary" data-act="en-open">${againLabel("english")}</button>
          <button type="button" class="btn btn-ghost" data-act="home">${ico("🏠", "回首頁")}</button>
        </div>
      `;
    }
    const word = englishApi.isWord(step.sym);
    const answer = step.type === "case" ? step.right : step.sym;
    const mark = (choice) => [
      en.phase === "feedback" && choice === answer ? "ok" : "",
      en.hint && choice === answer && en.phase !== "feedback" ? "hinted" : "",
      en.tapped === choice && choice !== answer ? "miss" : "",
    ].filter(Boolean).join(" ");
    const phase = shownPhase(en.phase);
    const listening = phase === "listening";
    const answered = en.phase === "feedback" || en.phase === "wait";
    const gotIt = en.phase === "feedback" && en.level === "got-it";
    const cards = (list) => `
        <div class="zy-cards en-cards n${list.length}">
          ${list.map((value) => `<button type="button" class="zy-card en-letter-card ${mark(value)}" data-act="en-card" data-value="${esc(value)}" aria-label="${esc(value)}">${enGlyph(value)}</button>`).join("")}
        </div>`;
    // A word is found among pictures (laid out like 學台語's).
    const pics = (list) => `
        <div class="tw-cards en-pics n${list.length}">
          ${list.map((value) => `<button type="button" class="en-card tw-card tw-pick${enTint(value)} ${mark(value)}" data-act="en-card" data-value="${esc(value)}" aria-label="${esc(value)}">${enPic(value)}</button>`).join("")}
        </div>`;
    const big = `<button type="button" class="zy-big en-big-letter" data-act="en-again" aria-label="${esc(step.sym)}，再聽一次">${esc(step.sym)}</button>`;
    let body;
    if (step.type === "find") {
      const [sym, words] = englishApi.findAsk(step, { told: en.hint || en.unheard, answered: en.phase === "feedback" });
      const ask = [sym && `<b class="en-told">${esc(sym)}</b>`, words].filter(Boolean).join(" ");
      body = `<button type="button" class="tw-hear en-hear" data-act="en-again" aria-label="再聽一次">${icons.svg("speaker")}</button>
        <p class="lead en-ask en-find">${ask}</p>${word ? pics(step.cards) : cards(step.cards)}`;
    } else if (step.type === "case") {
      body = `${big}<p class="lead en-ask">小寫的在哪裡？</p>${cards(step.cards)}`;
    } else if (step.type === "trace") {
      body = en.phase === "feedback"
        ? `<div class="tr-done">${traceApi.finished(step.glyph)}<div class="en-card en-traced">${enCard(step.sym)}</div></div>`
        : `<div class="tr-spot"></div>`;
    } else if (step.type === "count") {
      body = `
        <button type="button" class="zy-pic en-pic-ask en-count-ask" data-act="en-again" aria-label="數一數，再聽一次">${enCount(step.sym, step.item)}</button>
        <p class="lead en-ask">有幾個？</p>
        ${cards(step.cards)}
      `;
    } else if (word) {
      // A word always has its picture; its English is written under it, except while it is asked.
      const told = step.type === "meet" || en.pic || gotIt;
      body = `<button type="button" class="en-card en-big en-word-card${enTint(step.sym)}" data-act="en-again" aria-label="${esc(step.sym)}，再聽一次">${enCard(step.sym)}</button>
        ${enWord(told ? step.sym : "\u00a0")}`;
    } else {
      // meet: the whole card (letter and its hint picture, or the number card); say: the
      // letter alone, with the card back after a miss.
      body = step.type === "meet" || en.pic
        ? `<button type="button" class="en-card en-big" data-act="en-again" aria-label="${esc(step.sym)}，再聽一次">${enCard(step.sym)}</button>`
        : big;
    }
    return `
      <div data-screen="english-play" class="view zy en" data-phase="${esc(phase)}" data-step="${esc(step.type)}">
        ${body}
        ${gotIt ? `<div class="feedback ls-feedback" data-level="got-it">${confetti()}${step.type === "trace" ? `<span class="feedback-say">${englishApi.LINES.traced}</span>` : ""}</div>` : ""}
        ${answered && en.micNote ? `<p class="caption">${esc(petText(en.micNote))}</p>` : ""}
        ${en.heard ? `<p class="heard">我聽到：「${esc(en.heard)}」</p>` : ""}
        ${enActions(en, enTap(step), gotIt, listening)}
      </div>
    `;
  }

  // The buttons under a question, as in 認識注音: 再聽一次 and 下一題 in one row; a right
  // answer makes 下一題 the big button at once.
  function enActions(en, tapStep, gotIt, listening) {
    const again = `<button type="button" class="btn btn-ghost" data-act="en-again">${ico("🔊", "再聽一次")}</button>`;
    const next = (big) => (gotIt
      ? `<button type="button" class="btn btn-primary ls-big zy-skip" data-act="en-next">${ico("➡️", "下一題")}</button>`
      : `<button type="button" class="btn ${big ? "btn-primary ls-big" : "btn-ghost"} zy-skip${waitsCls(en)}" data-act="en-next"${waitsAttr(en)}>${ico("➡️", "下一題")}</button>`);
    const row = (inner, wide) => `<div class="btn-row zy-row${wide ? " zy-row-go" : ""}">${inner}</div>`;
    if (tapStep || en.phase === "wait") return row(again + next(gotIt || en.phase === "wait"), gotIt || en.phase === "wait");
    if (listening) {
      return `
        <div class="zy-listen">${micCue(en.autoListening)}</div>
        ${micSlot("en")}
        ${next(false)}
      `;
    }
    if (en.phase === "feedback") return next(gotIt);
    return `${micSlot("en")}${row(again + next(false))}`;
  }

  // ---------- 學台語 ----------
  // TY, 2026-12-23: 「新增台語學習」. Same round as 學英文 (js/taigi.js): hear each card twice,
  // tap each picture by its 台語, then say each card after the recording. Every 台語 word
  // is a real person's recording from 教育部《臺灣台語常用詞辭典》. iPhone cannot understand
  // 台語, so the microphone only checks that the child said something (taigi.judgeSay).

  function openTaigiList() {
    clearTimeout(twTimer);
    speech.stopListen();
    speech.cancel();
    S.tw = null;
    S.twLook = null;
    S.route = "taigi";
    render();
  }

  // The level, like 學英文: a parent's pick (meta.taigiLevelPick 1–3), or 自動 (0, the default).
  function twAuto() {
    return !(Number(S.meta && S.meta.taigiLevelPick) > 0);
  }

  function twLevel() {
    return taigiApi.levelOf(twAuto() ? S.meta && S.meta.taigiAuto : S.meta.taigiLevelPick).id;
  }

  const twTap = (step) => !!step && step.type === "find";

  function currentTw() {
    const tw = S.tw;
    if (!tw) return null;
    return { tw, step: tw.steps[tw.at] || null };
  }

  function twAlive(tw, ticket) {
    return S.route === "taigi-play" && S.tw === tw && tw.ticket === ticket
      && document.visibilityState !== "hidden";
  }

  function openTaigi() {
    if (sleeps("taigi", openTaigi)) return;
    clearTimeout(twTimer);
    const progress = taigiApi.cleanProgress(S.meta && S.meta.taigi);
    const level = twLevel();
    if (stResumeTw(level)) return;
    const round = taigiApi.nextRound(progress, level, null, S.twLast, playedTimes("taigi"));
    const words = { level, progress, keys: round.keys };
    const ready = TW_GAMES.filter((one) => one.ready(words));
    const id = twGames.pick(S.meta.taigiGames, ready.map((one) => one.id), hsKnows);
    const game = ready.find((one) => one.id === id);
    if (ready.length) S.meta.taigiGames = twGames.after(S.meta.taigiGames, id);
    if (game && game.open) { game.open(words); return; }
    S.twLast = round.keys;
    const plain = taigiApi.steps(round, progress, null, level);
    const gameStep = game && game.make(words);
    const steps = game ? twGames.into(plain, gameStep, game.asks(gameStep), !hsKnows(id)) : plain;
    store.saveMeta(S.meta);
    S.tw = { round, roundLevel: level, steps, at: 0, attempts: 0, wrongs: 0, phase: "prompt", tapped: "", hint: false, level: "", log: [], ticket: 0 };
    S.route = "taigi-play";
    runTwStep();
  }

  function twGoOn(tw, ticket, delay) {
    twTimer = setTimeout(() => {
      if (!twAlive(tw, ticket)) return;
      tw.at += 1;
      runTwStep();
    }, delay);
  }

  // Each 學台語 question passed counts once in today's anonymous summary, as 學英文 (enKeep)
  // and 認識注音 do. The cards met are kept when they are shown (taigiApi.meetCard).
  function twCount(tw) {
    const from = tw.counted || 0;
    if (tw.at <= from) return;
    tw.steps.slice(from, tw.at).forEach((step) => {
      if (!step || !step.key) return;
      eventsApi.record({
        itemId: `${step.deck}-${step.type}-${step.key}`,
        category: "taigi",
        focus: "",
        attempt: 1,
        level: "",
        date: S.plan ? S.plan.date : "",
        round: S.plan && S.plan.round ? S.plan.round : 0,
      });
    });
    tw.counted = tw.at;
  }

  function runTwStep() {
    const cur = currentTw();
    if (!cur) return;
    const { tw, step } = cur;
    clearTimeout(twTimer);
    twCount(tw);
    tw.ticket += 1;
    const ticket = tw.ticket;
    tw.attempts = 0;
    tw.wrongs = 0;
    tw.micNote = "";
    tw.tapped = "";
    tw.hint = false;
    tw.level = "";
    if (!step) {
      finishTw();
      return;
    }
    if (pauseHere(runTwStep)) return;
    if (tw.stack) stSave(tw);
    if (stackApi.isStep(step)) { stBegin(tw, step); return; }
    const game = twGame(step);
    if (game) {
      game.asks(step).forEach((key) => noteStep(tw, "taigi", key));
      game.play.start(tw, step);
      return;
    }
    noteStep(tw, "taigi", step.key);
    tw.phase = "prompt";
    if (step.type === "meet") {
      S.meta.taigi = taigiApi.meetCard(S.meta.taigi, step.deck, step.key);
      store.saveMeta(S.meta);
    }
    render();
    const lines = taigiApi.stepLines(tw.steps[tw.at - 1], step);
    if (step.type === "say") {
      twSpeakThenListen(lines, tw, ticket);
      return;
    }
    const played = speech.speakSeq(lines);
    if (step.type === "meet") {
      // A new card is only heard: the round goes on by itself once it has been said twice.
      Promise.resolve(played).then((done) => {
        if (!done || !twAlive(tw, ticket)) return;
        tw.phase = "feedback";
        tw.level = "got-it";
        render();
        twGoOn(tw, ticket, SELF_ADVANCE_DELAY);
      });
    }
  }

  function twSpeakThenListen(lines, tw, ticket) {
    askThenListen(lines, () => twAlive(tw, ticket), twListen, () => {
      if (!canHear()) { sayAlone(tw, () => twAlive(tw, ticket)); return; }
      tw.phase = "prompt";
      render();
    });
  }

  function twListen(auto) {
    const cur = currentTw();
    if (!cur || !cur.step || cur.step.type !== "say") return;
    const { tw } = cur;
    clearTimeout(twTimer);
    tw.ticket += 1;
    const ticket = tw.ticket;
    speech.cancel();
    if (!auto) speech.unlock();
    tw.phase = "listening";
    tw.autoListening = !!auto;
    tw.micNote = "";
    openMic(auto, () => twAlive(tw, ticket)).then((result) => {
      if (!twAlive(tw, ticket)) return;
      onTwHeard(result, auto);
    });
  }

  function onTwHeard(result, auto) {
    const cur = currentTw();
    if (!cur) return;
    const { tw } = cur;
    const override = typeof window.__BOBO_HEARD === "string" ? window.__BOBO_HEARD : "";
    if (override) {
      judgeTw({ ok: true, transcript: override });
      return;
    }
    noteMicMiss(result);
    const reason = result && !result.ok ? (result.reason || "unsupported") : "";
    if (reason && taigiApi.judgeSay(result).level !== "got-it" && auto && flowApi.autoListenMiss(reason) === "tap-first") {
      S.autoBlocked = true;
      tw.phase = "prompt";
      render();
      speech.speak(taigiApi.LINES.tap);
      return;
    }
    judgeTw(result || { ok: false, reason: "unsupported" });
  }

  function judgeTw(result) {
    const cur = currentTw();
    if (!cur) return;
    const { tw, step } = cur;
    const judged = taigiApi.judgeSay(result);
    const reason = result && !result.ok ? result.reason : "";
    const hard = !!(reason && flowApi.HARD_FAIL_REASONS && flowApi.HARD_FAIL_REASONS.includes(reason));
    const reply = taigiApi.respond(step, judged, tw.attempts, lsCanAutoListen() && !hard);
    if (judged.level !== "got-it") tw.attempts += 1;
    tw.micNote = judged.level !== "got-it" && reason && OPEN_PARENT.has(reason) ? (FAIL_CHILD[reason] || "") : "";
    tw.phase = reply.then === "wait" ? "wait" : "feedback";
    tw.level = judged.level;
    countSpoken(tw, tw.at, [["taigi", `${step.key}/say`]], judged.level, judged.heard, reply.then !== "listen");
    if (reply.then !== "listen") tw.log.push({ type: "say", own: reply.own, key: step.key });
    if (judged.level === "got-it" && reply.own) giveCoins(1);
    render();
    chime(judged.level === "got-it" ? "got" : "try");
    tw.ticket += 1;
    const ticket = tw.ticket;
    if (reply.then === "listen") {
      twSpeakThenListen(reply.lines, tw, ticket);
      return;
    }
    const played = speech.speakSeq(reply.lines);
    if (reply.then === "wait") return;
    Promise.resolve(played).then(() => {
      if (twAlive(tw, ticket)) twGoOn(tw, ticket, ZY_ADVANCE_DELAY);
    });
  }

  // A tap on a picture in 聽台語，點圖片 (no microphone).
  function twPick(key) {
    const cur = currentTw();
    if (!cur || !twTap(cur.step) || cur.tw.phase === "feedback") return;
    const { tw, step } = cur;
    clearTimeout(twTimer);
    speech.cancel();
    speech.unlock();
    const res = taigiApi.pick(step, key, tw.wrongs);
    countAnswer(tw, tw.at, [["taigi", `${step.key}/find`]], res.ok);
    tw.tapped = key;
    tw.ticket += 1;
    const ticket = tw.ticket;
    if (!res.ok) {
      const first = !tw.wrongs;
      tw.wrongs += 1;
      if (res.hint) tw.hint = true;
      tw.level = "try";
      render();
      speech.speakSeq(missed(first, res.lines));
      return;
    }
    tw.phase = "feedback";
    tw.level = "got-it";
    tw.log.push({ type: "find", own: res.coin, key: step.key });
    if (res.coin) giveCoins(1);
    render();
    chime("right");
    // The 台語 once more after the praise, so the child hears the word with the picture.
    const entry = taigiApi.item(step.deck, step.key);
    Promise.resolve(speech.speakSeq(res.lines.concat([taigiApi.sayLine(entry)]))).then(() => {
      if (twAlive(tw, ticket)) twGoOn(tw, ticket, ZY_ADVANCE_DELAY);
    });
  }

  // 再聽一次, or a tap on the card: the 台語 is said again.
  function twAgain() {
    const cur = currentTw();
    if (!cur || !cur.step) return;
    const { tw, step } = cur;
    if (stackApi.isStep(step)) { stAgain(tw, step); return; }
    if (twGame(step)) { twGame(step).play.again(); return; }
    if (tw.phase === "listening") return;
    clearTimeout(twTimer);
    tw.ticket += 1;
    const ticket = tw.ticket;
    speech.cancel();
    speech.unlock();
    const entry = taigiApi.item(step.deck, step.key);
    if (step.type === "meet") {
      Promise.resolve(speech.speakSeq(taigiApi.cardLines(entry))).then((done) => {
        if (done && twAlive(tw, ticket)) twGoOn(tw, ticket, SELF_ADVANCE_DELAY);
      });
      return;
    }
    if (twTap(step) || tw.phase === "wait" || tw.phase === "feedback") {
      speech.speakSeq([taigiApi.sayLine(entry)]);
      return;
    }
    tw.phase = "prompt";
    render();
    twSpeakThenListen([taigiApi.sayLine(entry)], tw, ticket);
  }

  function twNext() {
    const cur = currentTw();
    if (!cur) return;
    const { tw, step } = cur;
    if (skipHeld("taigi", tw, step)) return;
    clearTimeout(twTimer);
    speech.stopListen();
    speech.cancel();
    if (stackApi.isStep(step)) stSkip(tw, step);
    else if (step && step.type !== "meet" && tw.phase !== "feedback" && tw.phase !== "wait") tw.log.push({ type: step.type, own: false, key: step.key });
    tw.at += 1;
    runTwStep();
  }

  function finishTw() {
    const cur = currentTw();
    if (!cur) return;
    const { tw } = cur;
    tw.phase = "done";
    S.meta.taigi = taigiApi.finishRound(S.meta.taigi, tw.round);
    S.meta.taigiRounds = taigiApi.addRound(S.meta.taigiRounds, taigiApi.roundScore(tw.log, tw.roundLevel));
    if (twAuto()) S.meta.taigiAuto = taigiApi.nextAutoLevel(tw.roundLevel, S.meta.taigiRounds);
    if (tw.stack) S.meta.taigiStack = { who: tw.stack.who[0], had: { [tw.stack.kind]: tw.stack.words } };
    store.saveMeta(S.meta);
    giveCoins(3);
    unitDone("taigi");
    render();
    chime("task");
    speech.speak(withStamp(twDone(tw.round)));
  }

  const twDone = (round) => (round.deck === "mixed" ? taigiApi.LINES.doneMixed : taigiApi.LINES.done);
  const twPic = (entry) => `<img class="en-pic" src="img/zhuyin/${esc(entry.pic)}.webp" alt="" draggable="false">`;
  // Under a big card: the 漢字 and 台羅, small, for the grown-up beside the child.
  // Big blue line: the 華語 word (芒果). Small line: the 台語 word and its 台羅 (檨仔 suāinn-á), or just 台羅 when it's the same word (狗 káu).
  const twWord = (entry) => `<p class="en-word tw-word" aria-hidden="true">${esc(entry.zh)}<small>${esc(entry.key === entry.zh ? entry.lo : `${entry.key} ${entry.lo}`)}</small></p>`;

  // The 學台語 page: 開始, and every card of every deck. Cards met in a round are bright;
  // the others are pale but can be opened too: a tap shows the big card and its 台語.
  function renderTaigi() {
    const progress = taigiApi.cleanProgress(S.meta && S.meta.taigi);
    const shelf = (deck) => `<div class="en-shelf tw-shelf" aria-label="${esc(taigiApi.DECKS[deck].name)}，認識了 ${progress[deck].length} 個，共 ${taigiApi.DECKS[deck].items.length} 個">${taigiApi.DECKS[deck].items.map((entry) => {
      const on = progress[deck].includes(entry.key);
      return `<button type="button" class="en-mini tw-mini${on ? " on" : ""}" data-act="tw-look" data-deck="${esc(deck)}" data-key="${esc(entry.key)}" aria-label="${esc(entry.hua)}"><img src="img/zhuyin/${esc(entry.pic)}.webp" alt="" loading="lazy" decoding="async" draggable="false"></button>`;
    }).join("")}</div>`;
    const look = S.twLook && taigiApi.item(S.twLook.deck, S.twLook.key);
    return `
      <div data-screen="taigi" class="view en-list tw-list">
        <h1>學台語</h1>
        <p class="whisper">點一張聽發音。有顏色的是看過的。</p>
        <p class="tw-credit">${esc(taigiApi.CREDIT)}</p>
        ${cardsBack()}
        ${taigiApi.DECK_ORDER.map(shelf).join("")}
      </div>
      ${look ? `
      <div class="overlay">
        <div class="sheet en-look tw-look" role="dialog" aria-label="${esc(look.hua)}">
          <button type="button" class="en-card tw-card en-big" data-act="tw-look-hear" aria-label="再聽一次">${twPic(look)}</button>
          ${twWord(look)}
          <div class="buy-btns">
            <button type="button" class="en-look-hear tw-look-hear" data-act="tw-look-hear" aria-label="再聽一次">${icons.svg("speaker")}<span>再聽一次</span></button>
            <button type="button" class="buy-no" data-act="tw-look-close" aria-label="關起來">${BUY_NO}<span>關起來</span></button>
          </div>
        </div>
      </div>` : ""}
    `;
  }

  function twLook(deck, key) {
    const entry = taigiApi.item(deck, key);
    if (!entry) return;
    S.twLook = { deck, key };
    render();
    speech.cancel();
    speech.unlock();
    speech.speakSeq(taigiApi.lookLines(entry));
  }

  function renderTaigiPlay() {
    const cur = currentTw();
    if (!cur) return renderHome();
    const { tw, step } = cur;
    if (tw.phase !== "done" && stackApi.isStep(step)) return renderStack(tw, step);
    if (tw.phase === "done" || !step) {
      const rows = tw.log.filter((row) => row.type !== "stack"); // the tower has shown its own
      const own = rows.filter((row) => row.own).length;
      const total = rows.length;
      return `
        <div data-screen="taigi-play" class="view zy tw" data-phase="done">
          ${confetti()}
          <div class="tw-done-cards">${tw.round.keys.map((key) => `<div class="en-card tw-card">${twPic(taigiApi.word(key))}</div>`).join("")}</div>
          <p class="lead">${esc(twDone(tw.round))}</p>
          <p class="ls-stars" aria-label="自己做到 ${own} 個">${Array.from({ length: total }, (_, index) => `<i class="${index < own ? "on" : ""}"></i>`).join("")}</p>
          ${stampRow()}
          <button type="button" class="btn btn-primary ls-big" data-act="tw-open">${againLabel("taigi")}</button>
          <button type="button" class="btn btn-ghost" data-act="home">${ico("🏠", "回首頁")}</button>
        </div>
      `;
    }
    if (twGame(step)) return twGame(step).play.render(tw, step);
    const entry = taigiApi.item(step.deck, step.key);
    const phase = shownPhase(tw.phase);
    const listening = phase === "listening";
    const gotIt = tw.phase === "feedback" && tw.level === "got-it";
    let body;
    if (step.type === "find") {
      body = `
        <button type="button" class="tw-hear" data-act="tw-again" aria-label="再聽一次">${icons.svg("speaker")}</button>
        <div class="tw-cards n${step.cards.length}">
          ${step.cards.map((key) => {
            const card = taigiApi.word(key);
            const cls = [
              tw.phase === "feedback" && key === step.key ? "ok" : "",
              tw.hint && key === step.key && tw.phase !== "feedback" ? "hinted" : "",
              tw.tapped === key && key !== step.key ? "miss" : "",
            ].filter(Boolean).join(" ");
            return `<button type="button" class="en-card tw-card tw-pick ${cls}" data-act="tw-card" data-key="${esc(key)}" aria-label="${esc(card.hua)}">${twPic(card)}</button>`;
          }).join("")}
        </div>
      `;
    } else if (step.pair) {
      // 相反詞: the two side by side, the one being said lit.
      body = `<div class="tw-cards n2 tw-pair">
          ${step.pair.map((key) => {
            const card = taigiApi.word(key);
            const on = key === step.key;
            return `<div class="tw-pair-one${on ? " on" : ""}"><button type="button" class="en-card tw-card tw-pick${on ? " lit" : ""}" data-act="tw-again" aria-label="${esc(entry.hua)}，再聽一次">${twPic(card)}</button>${twWord(card)}</div>`;
          }).join("")}
        </div>`;
    } else {
      body = `<button type="button" class="en-card tw-card en-big ${gotIt && step.type === "say" ? "ok" : ""}" data-act="tw-again" aria-label="${esc(entry.hua)}，再聽一次">${twPic(entry)}</button>
        ${twWord(entry)}`;
    }
    const again = `<button type="button" class="btn btn-ghost" data-act="tw-again">${ico("🔊", "再聽一次")}</button>`;
    const next = (big) => `<button type="button" class="btn ${big ? "btn-primary ls-big" : "btn-ghost"} zy-skip" data-act="tw-next">${ico("➡️", "下一題")}</button>`;
    const row = (inner, wide) => `<div class="btn-row zy-row${wide ? " zy-row-go" : ""}">${inner}</div>`;
    let actions;
    if (step.type === "meet") actions = row(again + next(gotIt), gotIt);
    else if (twTap(step) || tw.phase === "wait") actions = row(again + next(gotIt || tw.phase === "wait"), gotIt || tw.phase === "wait");
    else if (listening) {
      actions = `
        <div class="zy-listen">${micCue(tw.autoListening)}</div>
        ${micSlot("tw")}
      `;
    } else if (tw.phase === "feedback") actions = next(gotIt);
    else actions = `${micSlot("tw")}${row(again + next(false))}`;
    return `
      <div data-screen="taigi-play" class="view zy tw" data-phase="${esc(phase)}" data-step="${esc(step.type)}">
        ${body}
        ${gotIt && step.type !== "meet" ? `<div class="feedback ls-feedback" data-level="got-it">${confetti()}</div>` : ""}
        ${(tw.phase === "feedback" || tw.phase === "wait") && tw.micNote ? `<p class="caption">${esc(petText(tw.micNote))}</p>` : ""}
        ${actions}
      </div>
    `;
  }

  // The games in a round of 學台語 (js/taigi-games.js). Each is one step whose type is the id: ready tells whether the child
  // has met enough words for it, make gives the step, asks the words in it, play runs it (start, render, again).
  // A game that is a whole round of its own has open instead of these three.
  const TW_GAMES = [
    { id: "market",
      ready: ({ progress, keys }) => marketApi.ready(progress, keys),
      make: ({ level, progress, keys }) => marketApi.make(level, marketApi.known(progress, keys), keys, playedTimes("taigi"), currentPet().id),
      asks: (step) => marketApi.asks(step),
      get play() { return marketPlay; } },
    // 動物疊羅漢 teaches the animals it needs, so one word met is enough: only the very first round of a child is a usual one.
    { id: "tower",
      ready: ({ progress }) => taigiApi.DECK_ORDER.some((deck) => progress[deck].length > 0),
      open: ({ level }) => stOpenTw(level) },
  ];
  const twGame = (step) => TW_GAMES.find((one) => step && one.id === step.type);

  // 夜市小老闆 (js/taigi-market.js), one step of a round, runs itself (js/taigi-market-play.js) with these.
  const marketPlay = window.BOBO.taigiMarketPlay.create({
    S, rules: marketApi, art: window.BOBO.taigiMarketArt, speech, esc, ico, render: () => render(), patch: (el, html) => mtPatch(el, html), chime: (kind) => chime(kind),
    missed: (first, lines) => missed(first, lines),
    petSrc: (id, pose) => mascot.petSrc(id, pose),
    knows: (id) => hsKnows(id),
    wordOf: (key) => taigiApi.word(key),
    nameOf: (key) => taigiApi.word(key).hua,
    again: taigiApi.LINES.findAgain,
    // each: for every customer, whether all was right at the first try, and the word that was asked (or missed).
    done: (tw, step, { own, each }) => {
      if (tw.countedAt !== tw.at) {
        tw.countedAt = tw.at;
        each.forEach(({ right, key }, i) => {
          step.orders[i].keys.forEach((word) => analyticsApi.tally("taigi", `${word}/find`, right || word !== key));
          noteScore(tw, tw.at, ["taigi", `${key}/find`], right);
        });
      }
      tw.log.push({ type: "find", own, key: step.key });
      if (own) giveCoins(1);
      if (!hsKnows("market")) S.meta.gamesKnown = (S.meta.gamesKnown || []).concat("market");
      store.saveMeta(S.meta);
    },
  });

  // ---------- 學數學 ----------
  // TY, 2026-12-24: 「開始寫」, after the mockups. Every answer is a tap and HsiaoChen asks in Chinese
  // (js/math.js makes the questions, js/math-art.js draws what is compared). Numbers, the
  // bus queue and the train start with things to tap one by one while they are counted; every other
  // kind asks its question from the first time on.

  function openMathList() {
    clearTimeout(mtTimer);
    speech.stopListen();
    speech.cancel();
    S.mt = null;
    S.mtLook = null;
    S.route = "math";
    render();
  }

  // The level, like 學英文: a parent's pick (meta.mathLevelPick 1–3), or 自動 (0, the default).
  function mtAuto() {
    return !(Number(S.meta && S.meta.mathLevelPick) > 0);
  }

  function mtLevel() {
    return mathApi.levelOf(mtAuto() ? S.meta && S.meta.mathAuto : S.meta.mathLevelPick).id;
  }

  function currentMt() {
    const mt = S.mt;
    if (!mt) return null;
    return { mt, step: mt.round.steps[mt.at] || null };
  }

  function mtAlive(mt, ticket) {
    return S.route === "math-play" && S.mt === mt && mt.ticket === ticket
      && document.visibilityState !== "hidden";
  }

  function openMath() {
    if (sleeps("math", openMath)) return;
    clearTimeout(mtTimer);
    S.mtLook = null;
    const meta = S.meta || {};
    const round = mathApi.playRound(mtLevel(), { met: meta.mathMet, known: meta.mathKnown, deck: meta.mathNext, times: playedTimes("math") });
    S.mt = { round, at: 0, phase: "prompt", tapped: [], hint: false, log: [], ticket: 0 };
    S.route = "math-play";
    runMtStep();
  }

  // Like 學英文 (enKeep): what was passed is kept as met, and what was right at the first try as
  // known, after every question, so a refresh or leaving halfway loses nothing.
  function mtKeep(mt, upto) {
    const from = mt.kept || 0;
    if (!S.meta || upto <= from) return;
    const known = new Set(S.meta.mathKnown || []);
    mt.log.forEach((row) => { if (row.own && !row.teach && row.type !== "trace") known.add(row.key); });
    noteLearned("math", S.meta.mathKnown, Array.from(known));
    S.meta.mathKnown = Array.from(known);
    const met = new Set(S.meta.mathMet || []);
    mt.round.steps.slice(from, upto).forEach((step) => {
      if (!mathApi.isTrace(step)) met.add(step.key);
      eventsApi.record({
        itemId: mathApi.isTrace(step) ? step.key : `${step.type}-${mathApi.isSum(step.key) ? step.note : step.key}`,
        category: "math",
        focus: step.key,
        attempt: 1,
        level: "",
        date: S.plan ? S.plan.date : "",
        round: S.plan && S.plan.round ? S.plan.round : 0,
      });
    });
    S.meta.mathMet = Array.from(met);
    mt.kept = upto;
    store.saveMeta(S.meta);
  }

  function runMtStep() {
    const cur = currentMt();
    if (!cur) return;
    const { mt, step } = cur;
    clearTimeout(mtTimer);
    mtKeep(mt, mt.at);
    mt.ticket += 1;
    mt.tapped = [];
    mt.show = null;
    mt.since = Date.now();
    if (!step) {
      finishMt();
      return;
    }
    if (pauseHere(runMtStep)) return;
    noteStep(mt, "math", step.key);
    const first = !(S.meta && (S.meta.mathMet || []).includes(step.key));
    const fresh = Boolean(step.note) && !playedApi.when(playedApi.times(S.meta && S.meta.played, "math"), step.note);
    noteStep(mt, "math", step.note);
    mt.phase = "prompt";
    mt.next = 1;
    mt.slips = [];
    mt.wrongs = 0;
    mt.enter = mathGames.ENTRY.types.includes(step.type) ? mathGames.ENTRY.start(step) : null;
    mt.sent = false;
    if (step.type === "track") { mtTrack(mt); return; }
    if (mathGames.isMemory(step)) { mtRecall(mt, 0); return; }
    if (step.type === "bridge") { mtBridge(mt); return; }
    if (step.type === "rules") { rulesPlay.start(mt, step); return; }
    if (step.type === "lift") { liftPlay.start(mt, step, fresh); return; }
    if (step.type === "till") { tillPlay.start(mt, step); return; }
    render();
    mtLight(mt, []);
    // Counted from when the question starts to sound: the button's name may come before it.
    const ask = mtAsked(mt);
    speech.speakSeq(mathApi.stepPrompt(step).concat(mt.enter && first ? mathGames.ENTRY.HOW[step.type] : []), (part) => { if (part === 0) mtLight(mt, mathShow.lights(step)); mtSaid(mt, step, ask, part); }).then(() => { mtSaid(mt, step, ask); mtRow(mt, step, ask); });
  }

  // A question that is said in parts (sayParts of js/math-wide.js): what the part is about lights up while it is said.
  function mtSaid(mt, step, ask, part) {
    const cur = currentMt();
    if (!cur || cur.mt !== mt || cur.step !== step || mt.asked !== ask || mt.phase !== "prompt" || !mathApi.isLife(step.key)) return;
    const name = mathApi.sayParts(step)[part];
    document.querySelectorAll(".mt-life-board .mt-say").forEach((one) => one.classList.toggle("lit", one.getAttribute("data-say") === name));
  }

  // The arrows of 照箭頭走 (mathShow.rowIn) light up from the first to the last one after the question is
  // said, also after 再聽一次. ask: which time it was asked, so that one cut off for another does nothing.
  const mtAsked = (mt) => { mt.asked = (mt.asked || 0) + 1; return mt.asked; };
  function mtRow(mt, step, ask) {
    const n = mathShow.rowIn(step);
    const cur = currentMt();
    if (!n || !cur || cur.mt !== mt || cur.step !== step || mt.asked !== ask || mt.phase !== "prompt" || S.route !== "math-play") return;
    mtLights.forEach(clearTimeout);
    mtLights = Array.from({ length: n + 1 }, (_, i) => setTimeout(() => {
      if (S.mt !== mt || currentMt().step !== step || mt.asked !== ask || mt.phase !== "prompt") return;
      document.querySelectorAll(".mt-life-board .mt-nth").forEach((one, index) => one.classList.toggle("lit", index === i));
    }, 250 + i * 650));
  }

  // The row or the column a question is about lights up while it is said (mathShow.lights).
  let mtLights = [];
  function mtLight(mt, list) {
    mtLights.forEach(clearTimeout);
    mt.light = null;
    const at = mt.at;
    mtLights = list.map((one) => setTimeout(() => {
      if (S.mt !== mt || mt.at !== at || mt.phase !== "prompt" || S.route !== "math-play") return;
      mt.light = one;
      const { step } = currentMt();
      document.querySelectorAll(".mt-table .mt-slot").forEach((slot, index) => slot.classList.toggle("lit", mtLit(step, one, index)));
    }, one.at));
  }
  // Choices that are pictures or shapes carry the numbers of 小小探險家, so that the child sees which
  // ones can be tapped (TY, 2026-12-25: 「誰最重 要把選項標號碼 不然會以為題目的圖片也可以按」, 「疊在一起 的 選項
  // 要有標示123」).
  // Not where a card shows an amount (a 1 on three frogs would mislead): there the pictures of the
  // question only lose their card (css .mt-plain).
  const MT_NUMBERED = ["weigh", "line", "sudo", "gap", "pattern", "grow", "turn", "view", "over", "fold", "odd", "who", "figure", "clock", "half", "route", "where", "solid", "both", "chart", "land", "patch", "same", "shadow", "top", "mirror", "string", "maze", "front", "cup", "change", "pair", "net", "gear", "hole", "rest", "hide", "fence", "sizes", "stage", "basket", "water", "boxes", "topple", "spin", "roll", "photo", "meet", "hoops", "link", "cave", "twos", "grab", "build", "every", "stars", "fist", "seats", "lamps", "ferris", "park", "pipe", "sorted", "pointer", "alarm"];
  const mtAmounts = (step) => step.options.some((spec) => spec.k === "bars" || spec.n > 1);
  const mtNumbered = (step) => MT_NUMBERED.includes(step.type) && !mtAmounts(step);
  const mtNo = (index) => `<b class="ex-no">${index + 1}</b>`;
  const mtLit = (step, light, index) => Boolean(light && ((light.row && mathShow.rowOf(step, index)) || (light.col && mathShow.colOf(step, index))));

  // The answer explained by a short animation (js/math-show.js), on a page of its own. mt.show is
  // what it shows now; done is set once all is shown and said. lead is said first.
  function mtBird(t) {
    const gone = Math.min(1, t / 0.3);
    return `left:calc(12px + ${(gone * 38).toFixed(1)}%);transform:scale(${(1 + gone * 0.7).toFixed(2)});opacity:${(1 - gone).toFixed(2)}`;
  }
  const mtBirdArt = (t) => `<span class="mt-view-bird" aria-hidden="true" style="${mtBird(t)}">${mtPic("bird")}<svg viewBox="0 0 24 24"><path d="M12 3 V19 M5 12 L12 20 L19 12" fill="none" stroke="#f0b429" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
  // Turns what is in el into html and keeps what stays the same, so that a picture does not blink
  // and CSS can move what changes.
  function mtPatch(el, html) {
    const box = document.createElement("template");
    box.innerHTML = html;
    const same = (from, to) => {
      const before = [...from.childNodes];
      const after = [...to.childNodes];
      after.forEach((node, index) => {
        const old = before[index];
        if (!old) from.appendChild(node);
        else if (old.nodeType !== node.nodeType || old.nodeName !== node.nodeName) from.replaceChild(node, old);
        else if (node.nodeType !== 1) { if (old.data !== node.data) old.data = node.data; } else {
          [...old.attributes].forEach(({ name }) => { if (!node.hasAttribute(name)) old.removeAttribute(name); });
          [...node.attributes].forEach(({ name, value }) => { const all = name === "class" && old.classList.contains("look-here") ? `${value} look-here` : value; if (old.getAttribute(name) !== all) old.setAttribute(name, all); });
          same(old, node);
        }
      });
      before.slice(after.length).forEach((node) => node.remove());
    };
    same(el, box.content);
  }
  // The part that is drawn again at every frame.
  function mtMoving(step, show) {
    const now = show || {};
    if (step.type === "blocks") return mathArt.pileOpen(step.heights, now);
    if (step.type === "over") return mathArt.overFrom(step.sheets[0].cells, step.sheets.length > 2 ? [step.sheets[1].cells, step.sheets[2].cells] : step.sheets[1].cells, now.join || 0);
    if (step.look === "tens") return step.type === "minus" ? mathArt.tensLess(step.a, step.b, now.gone || 0, now.count) : mathArt.tensFrom(step.a, step.b, now.moved || 0);
    if (step.type === "view") return mathArt.pileFrom(step.heights, logicApi.blocksOf(step.heights), now.tilt || 0);
    if (step.type === "fill") return mathArt.boxFill(step.heights, step.high, show, step.teach);
    if (step.type === "fold") return step.twice ? mathArt.paperTwice(step.holes, now) : mathArt.paperFrom(step.holes, now);
    return "";
  }
  async function mtPlay(mt, lead) {
    const { step } = currentMt();
    const at = mt.at;
    mt.turn = (mt.turn || 0) + 1;
    const turn = mt.turn;
    const alive = () => S.mt === mt && mt.at === at && mt.turn === turn && S.route === "math-play";
    holdStep(mt, 0);
    const says = { answer: mathApi.answerLines(step), show: mathApi.showLines(step), why: mathApi.whyLines(step), clash: mathApi.clash(step, mt.picked) };
    // The first time of a kind it is told slowly, whatever was tapped.
    const slow = !mt.right || !lead || Boolean(step.teach);
    const draw = (now, whole) => {
      const before = JSON.stringify(mt.show);
      mt.show = Object.assign({}, mt.show, now);
      const stage = document.querySelector(".mt-stage");
      if (!stage || (!whole && JSON.stringify(mt.show) === before)) return;
      if (!whole && step.type === "track") { mtEggs(step, mt.show.go); return; }
      const moving = stage.querySelector(".mt-moving");
      if (whole || !moving) { mtPatch(stage, mtScene(step, mt)); return; }
      moving.innerHTML = mtMoving(step, mt.show);
      const bird = stage.querySelector(".mt-view-bird");
      if (bird) bird.style.cssText = mtBird(mt.show.tilt || 0);
    };
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    // The next scene waits until its lines are said to the end: a recording is up to 4 seconds long
    // (TY, 2026-12-25: 「語音有斷掉的」, they were cut after 2). Only one that never says it ended is
    // given up.
    const say = (lines, flow, onPart) => Promise.race([speech.speakSeq(lines, onPart, flow), wait(9000 * lines.length)]);
    const move = (scene) => new Promise((resolve) => {
      const start = Date.now();
      const tick = () => {
        if (!alive()) { resolve(); return; }
        const part = scene.ms ? Math.min(1, (Date.now() - start) / scene.ms) : 1;
        draw(scene.at(part));
        if (part < 1) window.requestAnimationFrame(tick);
        else resolve();
      };
      window.requestAnimationFrame(tick);
    }).then(() => wait(scene.rest || 0));
    // Once all is said, the answer and the picture move together and the arrow bounces. By hand,
    // since a render would start them over.
    const told = () => {
      if (!alive()) return;
      freeNext(mt);
      mt.show = Object.assign({}, mt.show, { done: true });
      const page = document.querySelector('[data-screen="math-play"]');
      if (page) page.classList.add("told");
      const next = document.querySelector(".ex-go");
      if (next) next.classList.add("told");
    };
    const caption = (text) => {
      const line = document.querySelector(".mt-explain .ex-now");
      if (alive() && line) line.textContent = text;
    };
    mt.show = { done: false };
    render();
    // The eggs of 躲蛋裡 move also with less motion (gently, mathGames.gentle), and what had to be remembered
    // comes one by one: that is what is explained.
    if (lessMotion() && !["track", "till"].includes(step.type) && !mathGames.isMemory(step)) {
      draw(mathShow.last(step, says), true);
      const lines = (lead || []).concat(says.answer);
      await say(lines, null, (part) => { if (alive()) holdStep(mt, (part + 1) / lines.length); });
      told();
      return;
    }
    // 答錯囉，沒關係。 is said to its end before the picture moves and the first line explains.
    const soothe = Boolean(!mt.right && lead && lead.length);
    const scenes = mathShow.movie(step, says, slow);
    speech.ready((lead || []).concat(...scenes.map((scene) => scene.say || [])));
    draw(scenes[0].at ? scenes[0].at(0) : scenes[0].set, true);
    if (soothe) await say(lead, { more: true });
    if (!alive()) return;
    for (let index = 0; index < scenes.length; index += 1) {
      const scene = scenes[index];
      if (scene.set && index) draw(scene.set, true);
      const words = index === 0 && !soothe && lead && lead.length ? lead : scene.say;
      // 缺哪一塊 and 都不一樣 give their reason step by step: the line on the screen is the one that is said.
      if (words && words.length && words !== lead && (step.type === "gap" || step.type === "sudo" || ["clock", "half", "where", "gear", "track", "follow", "shop", "till", "pointer", "alarm", "dial", "clocks"].includes(step.type) || (step.type === "wake" && scene.set.count === undefined))) caption(words.join(""));
      const flow = { after: index > 0 || soothe, more: true, tight: scene.tight };
      const heard = (i) => holdStep(mt, (index + (i + 1) / Math.max(1, (words || []).length)) / scenes.length);
      heard(0);
      const part = (i) => {
        if (!alive()) return;
        heard(i);
        if (scene.parts) draw(scene.parts(i), true);
      };
      await Promise.all([scene.at ? move(scene) : wait((scene.ms || 0) + (scene.rest || 0)), words && words.length ? say(words, flow, part) : null]);
      if (!alive()) return;
      if (scene.parts) draw(scene.parts(scene.say.length - 1), true);
    }
    told();
  }

  // ---------- the games of js/math-games.js ----------
  // The board while it is played, and on the page that explains it.
  const mtGameBoard = (step, mt) => (step.type === "bridge" ? lifeArt.bridgeBoard(step, mt.bridge)
    : step.type === "rules" ? lifeArt.rulesBoard(step, mt.sort)
    : step.type === "lift" ? lifeArt.liftBoard(step, mt.ride)
    : step.type === "till" ? lifeArt.tillBoard(step, mt.shop)
    : step.type === "uncover"
    ? lifeArt.uncoverBoard(step, { next: mt.next, hint: mt.wrongs >= mathApi.levelOf(mt.round.level).showAt })
    : mathGames.isMemory(step) ? lifeArt.recallBoard(step, mt.recall)
    : lifeArt.trackBoard(step, { go: mt.eggs.go, open: mt.eggs.stage === "show" ? step.homes : mt.eggs.found }));
  const mtGameText = (step, mt) => (step.type === "bridge" ? mathGames.BRIDGE.text(step, mt.bridge) : step.type === "rules" ? mathGames.SORTING.text(step, mt.sort) : step.type === "lift" ? mathGames.WAITING.text(step, mt.ride) : step.type === "till" ? mathGames.SHOP.text(step, mt.shop) : mathGames.isMemory(step) ? (mt.recall.stage === "turn" ? mathGames.turnLine(step) : mathApi.askText(step)) : step.type === "uncover" || mt.eggs.stage === "show" ? mathApi.askText(step) : mt.eggs.stage === "pick" ? mathGames.whereLine(step) : mathGames.followText(step));
  // 點數字: a right tap says its number and opens its cell, a wrong one shakes and says which number to find; at
  // the level's limit of wrong taps the right one glows. By hand, without a render, so quick taps lose nothing.
  function mtCell(value, el) {
    const cur = currentMt();
    if (!cur || !cur.step || cur.step.type !== "uncover" || cur.mt.phase !== "prompt" || value < cur.mt.next) return;
    const { mt, step } = cur;
    const cellOf = (n) => document.querySelector(`.un-cell[data-value="${n}"]`);
    speech.cancel();
    speech.unlock();
    if (value === mt.next) {
      mt.next += 1;
      mt.wrongs = 0;
      const cell = cellOf(value);
      if (cell) { cell.classList.remove("hint", "shake"); cell.classList.add("open"); }
      const number = mathApi.numberLine(value);
      if (mt.next <= step.n) { speech.speakSeq([number]); return; }
      const at = mt.at;
      mt.phase = "whole";
      const board = document.querySelector(".mt-uncover");
      if (board) board.classList.add("whole");
      Promise.race([speech.speakSeq([number]), new Promise((resolve) => setTimeout(resolve, 2500))]).then(() => {
        // Every board that is finished gives its coin; right at the first try is one with hardly a slip.
        if (S.mt === mt && mt.at === at && mt.phase === "whole" && S.route === "math-play") mtReveal(mt, step, step.right, mt.slips.length <= step.slips, true);
      });
      return;
    }
    const first = !mt.slips.length;
    if (!mt.slips.includes(mt.next)) mt.slips.push(mt.next);
    mt.wrongs += 1;
    const cell = el || cellOf(value);
    cell.classList.remove("shake");
    cell.getBoundingClientRect(); // so that a second shake starts over
    cell.classList.add("shake");
    clearTimeout(cell.calm);
    cell.calm = setTimeout(() => cell.classList.remove("shake"), 700);
    const hint = mt.wrongs >= mathApi.levelOf(mt.round.level).showAt;
    if (hint && cellOf(mt.next)) cellOf(mt.next).classList.add("hint");
    speech.speakSeq(missed(first, [mathGames.findLine(mt.next)].concat(hint ? mathGames.GAME_LINES.here : [])));
  }

  const lessMotion = () => Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function mtEggs(step, go) {
    const spots = mathGames.eggsAt(step, go);
    document.querySelectorAll(".mt-track .tk-egg").forEach((el, i) => { el.style.transform = lifeArt.eggMove(step, spots[i]); });
  }
  // 躲蛋裡: who hides where, then the eggs close and change places; once they stand still they can be tapped. From
  // the start again on 再看一次, and when the app was put away in between, since the child has not seen it then.
  async function mtTrack(mt) {
    if (lessMotion()) mt.round.steps[mt.at] = mathGames.gentle(mt.round.steps[mt.at]);
    const { step } = currentMt();
    const at = mt.at;
    mt.run = (mt.run || 0) + 1;
    const run = mt.run;
    const alive = () => S.mt === mt && mt.at === at && mt.run === run && mt.phase === "prompt" && S.route === "math-play";
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const say = (lines) => Promise.race([speech.speakSeq(lines), wait(9000 * lines.length)]);
    const draw = () => { const stage = document.querySelector(".mt-stage"); if (stage) mtPatch(stage, mtBody(step, mt)); };
    mt.eggs = { stage: "show", go: 0, found: [] };
    render();
    await Promise.all([say(mathApi.stepPrompt(step)), wait(2500)]);
    if (!alive()) return;
    mt.eggs.stage = "go";
    draw();
    await wait(700);
    const all = step.moves.length;
    let last = 0;
    await new Promise((resolve) => {
      const tick = (time) => {
        if (!alive()) { resolve(); return; }
        // A frame that comes late moves the eggs no farther than a slow one: they never jump.
        mt.eggs.go = Math.min(all, mt.eggs.go + (last ? Math.min(50, time - last) : 0) / step.ms);
        last = time;
        mtEggs(step, mt.eggs.go);
        if (mt.eggs.go < all) window.requestAnimationFrame(tick);
        else resolve();
      };
      window.requestAnimationFrame(tick);
    });
    if (!alive()) return;
    mt.eggs.stage = "pick";
    draw();
    speech.speakSeq([mathGames.whereLine(step)]);
  }
  function mtEgg(egg) {
    const cur = currentMt();
    if (!cur || !cur.step || cur.step.type !== "track" || cur.mt.phase !== "prompt" || cur.mt.eggs.stage !== "pick") return;
    const { mt, step } = cur;
    if (mt.eggs.found.includes(egg)) return;
    speech.cancel();
    speech.unlock();
    if (!step.homes.includes(egg)) { mt.eggs.missed = egg; mtReveal(mt, step, "no", false); return; }
    mt.eggs.found.push(egg);
    if (mt.eggs.found.length === step.homes.length) { mtReveal(mt, step, step.right, true); return; }
    chime("right");
    mtPatch(document.querySelector(".mt-stage"), mtBody(step, mt));
    speech.speakSeq([mathGames.GAME_LINES.oneMore]);
  }

  // The memory games (js/math-memory.js): the question, for 亮燈順序 then the lights; from "turn" on it can be tapped.
  // time: 亮燈順序 comes twice, 0 and 1. From the start of this time again on 再看一次 or 再聽一次 (mtPeek), and when
  // the app was put away in between.
  async function mtRecall(mt, time, lead) {
    const at = mt.at;
    if (!time && !lead) mt.recall = { peeks: 0 };
    const now = currentMt().step;
    const step = now.lights ? mathGames.wakeTime(now, time) : now;
    mt.round.steps[at] = step;
    mt.run = (mt.run || 0) + 1;
    const run = mt.run;
    const alive = () => S.mt === mt && mt.at === at && mt.run === run && mt.phase === "prompt" && S.route === "math-play";
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const draw = (change) => { Object.assign(mt.recall, change); const stage = document.querySelector(".mt-stage"); if (stage) mtPatch(stage, mtBody(step, mt)); };
    mt.recall = { stage: "look", on: [], time, peeks: mt.recall.peeks };
    render();
    const lines = lead || mathApi.stepPrompt(step);
    speech.ready(lines.concat(mathGames.turnLine(step))); // an instruction is several recordings: no wait between them
    await Promise.all([Promise.race([speech.speakSeq(lines), wait(9000 * lines.length)]), wait(1200)]);
    for (const one of step.lights ? mathGames.lit(step) : []) {
      if (!alive()) return;
      draw({ on: [one] });
      chime(`wake${one}`);
      await wait(step.on);
      if (!alive()) return;
      draw({ on: [] });
      await wait(step.gap);
    }
    if (step.wait) await wait(step.wait);
    if (!alive()) return;
    draw({ stage: "turn" });
    speech.speakSeq([mathGames.turnLine(step)]);
  }
  function mtWindow(value) {
    const cur = currentMt();
    if (!cur || !cur.step || !mathGames.isMemory(cur.step) || cur.mt.phase !== "prompt") return;
    const { mt, step } = cur;
    const { recall } = mt;
    // Before the child's turn a tap does nothing. What is lit already was tapped twice.
    if (recall.stage !== "turn" || recall.on.includes(value)) return;
    speech.cancel();
    speech.unlock();
    if (!mathGames.fits(step, recall.on, value)) {
      recall.missed = value;
      if (mt.wrongs) { mtReveal(mt, step, "no", false); return; }
      mt.wrongs = 1;
      mtSecondTry(mt);
      return;
    }
    recall.on = recall.on.concat(value);
    mtPatch(document.querySelector(".mt-stage"), mtBody(step, mt));
    // A window has a note of its own; else each one that is right sounds higher than the last.
    chime(`wake${step.lights ? value : recall.on.length + 1}`);
    if (recall.on.length < step.n) return;
    // The last one is seen before it goes on.
    const at = mt.at;
    mt.phase = "whole";
    setTimeout(() => {
      if (S.mt !== mt || mt.at !== at || mt.phase !== "whole" || S.route !== "math-play") return;
      if (step.n === step.order.length) { mtReveal(mt, step, step.right, !mt.wrongs && recall.peeks <= mathGames.PEEKS, true); return; }
      mt.phase = "prompt";
      chime("right");
      mtRecall(mt, recall.time + 1, [mathGames.GAME_LINES.wakeMore]);
    }, 650);
  }
  // The first miss of a question (TY, 2027-01-02: 「答錯再給一次機會 再顯示一次光的順序」): for a moment the child sees
  // what was tapped wrongly, then this time starts over from its first light or word. The second miss is explained.
  // It is no peek of the child's own.
  async function mtSecondTry(mt) {
    const { step } = currentMt();
    const at = mt.at;
    mt.run += 1;
    const run = mt.run;
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    mt.recall.stage = "miss";
    mtPatch(document.querySelector(".mt-stage"), mtBody(step, mt));
    await Promise.all([Promise.race([speech.speakSeq(missed(true, [])), wait(9000)]), wait(1200)]);
    if (S.mt === mt && mt.at === at && mt.run === run && mt.phase === "prompt" && S.route === "math-play") mtRecall(mt, mt.recall.time, mathGames.againLines(step));
  }
  // Once more while the child taps is a peek; before that there was nothing to remember yet.
  function mtPeek(mt) {
    if (mt.recall.stage === "turn") mt.recall.peeks += 1;
    mtRecall(mt, mt.recall.time, mathApi.stepPrompt(currentMt().step));
  }

  // 幫寵物搭橋 (js/math-bridge.js): three rivers, one after another. Planks go down and come back as often as the child
  // likes while the pet waits. The plank that reaches the other side, or goes past it, sends the pet over (TY, 2027-01-02:
  // 「這個也是 很容易誤按下一題」); the go button is for a child who thinks a shorter bridge is done.
  const bridge = mathGames.BRIDGE;
  function mtBridge(mt) {
    const { step } = currentMt();
    const fresh = !(S.meta && (S.meta.mathMet || []).includes("bridge"));
    mt.bridge = { at: 0, stage: "play", on: [], clear: false, tries: 0, pet: currentPet().id };
    mt.run = (mt.run || 0) + 1;
    render();
    speech.speakSeq(bridge.riverLines(step, 0).concat(fresh ? bridge.LINES.how : []));
  }
  function mtBridgeDraw(mt, change) {
    Object.assign(mt.bridge, change);
    const stage = document.querySelector(".mt-stage");
    if (stage) mtPatch(stage, mtBody(currentMt().step, mt));
  }
  function mtPlank(i) {
    const cur = currentMt();
    if (!cur || !cur.step || cur.step.type !== "bridge" || cur.mt.phase !== "prompt" || cur.mt.bridge.stage !== "play" || cur.mt.bridge.going) return;
    const { mt, step } = cur;
    const river = step.rivers[mt.bridge.at];
    const { on } = mt.bridge;
    if (river.planks[i] === undefined) return;
    speech.cancel();
    speech.unlock();
    if (on.includes(i)) { mtBridgeDraw(mt, { on: on.filter((one) => one !== i) }); chime("dot"); return; }
    mtBridgeDraw(mt, { on: on.concat(i) });
    chime(`wake${7 - river.planks[i]}`); // the longer, the lower
    if (bridge.stateOf(river, mt.bridge.on) !== "short") mtWalk();
  }
  async function mtWalk() {
    const cur = currentMt();
    if (!cur || !cur.step || cur.step.type !== "bridge" || cur.mt.phase !== "prompt" || cur.mt.bridge.stage !== "play" || cur.mt.bridge.going || !cur.mt.bridge.on.length) return;
    const { mt, step } = cur;
    const at = mt.at;
    mt.run += 1;
    const run = mt.run;
    const alive = () => S.mt === mt && mt.at === at && mt.run === run && mt.phase === "prompt" && S.route === "math-play";
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const say = (lines, onPart) => Promise.race([speech.speakSeq(lines, onPart), wait(9000 * lines.length)]);
    // The pet goes where this stage has it, and is there when this is over.
    const go = (stage, change) => { mtBridgeDraw(mt, Object.assign({ stage }, change)); return wait(lessMotion() ? 350 : lifeArt.petAt(step, mt.bridge).ms); };
    const river = step.rivers[mt.bridge.at];
    // Over it, and while it goes HsiaoChen adds up what lies there.
    const over = async () => {
      await Promise.all([go("over"), say(bridge.sumLines(river, mt.bridge.on))]);
      if (!alive()) return;
      chime("right");
      await go("joy");
      await wait(1100);
      if (!alive()) return;
      if (mt.bridge.at + 1 < step.rivers.length) {
        mtBridgeDraw(mt, { at: mt.bridge.at + 1, stage: "play", on: [], clear: false, going: false, tries: 0 });
        speech.speakSeq([bridge.riverLines(step, mt.bridge.at)[1]]);
        return;
      }
      mtReveal(mt, step, step.right, !mt.slips.length, mt.slips.length <= bridge.SLIPS);
    };
    speech.cancel();
    speech.unlock();
    const how = bridge.stateOf(river, mt.bridge.on);
    mt.bridge.going = true; // no more taps, also while the plank still falls
    if (how !== "short") await wait(how === "fits" ? 600 : 350); // the last plank is seen first
    if (!alive()) return;
    if (how === "fits") { await over(); return; }
    await go(how === "long" ? "up" : "walk");
    if (!alive()) return;
    const landed = go(how === "long" ? "down" : "splash", { clear: true });
    const first = !mt.slips.length;
    mt.slips.push(mt.bridge.at);
    await Promise.all([landed, say(missed(first, [bridge.missLine(river, mt.bridge.on)])), wait(1900)]);
    if (!alive()) return;
    const tries = mt.bridge.tries + 1;
    if (tries < bridge.TRIES) {
      mtBridgeDraw(mt, { stage: "play", on: [], clear: true, going: false, tries });
      speech.speakSeq([bridge.LINES.again]);
      return;
    }
    // The second miss at this river: it is shown, plank by plank, and the pet goes over.
    mtBridgeDraw(mt, { stage: "tell", on: [], clear: true, tries });
    await say([bridge.LINES.tell]);
    for (const i of bridge.waysOf(river)[0]) {
      if (!alive()) return;
      mtBridgeDraw(mt, { on: mt.bridge.on.concat(i) });
      chime(`wake${7 - river.planks[i]}`);
      await wait(700);
    }
    if (alive()) await over();
  }

  // 規則變變變 (js/math-rules.js): cookies for two pets, by a rule that changes.
  const rulesPlay = window.BOBO.mathRulesPlay.create({
    S,
    rules: Object.assign({ askLines: mathGames.ask }, mathGames.SORTING),
    speech,
    chime,
    missed,
    current: () => currentMt(),
    met: (key) => Boolean(S.meta && (S.meta.mathMet || []).includes(key)),
    pet: () => currentPet().id,
    render: () => render(),
    draw: (step, mt) => { const stage = document.querySelector(".mt-stage"); if (stage) mtPatch(stage, mtBody(step, mt)); },
    reveal: (...args) => mtReveal(...args),
    dye: (pet, color) => lifeArt.dye(document, pet, color).catch(() => {}),
  });

  // 停在 7 (js/math-lift.js): it counts by itself, and the child presses once.
  const liftPlay = window.BOBO.mathLiftPlay.create({
    S,
    lift: mathGames.WAITING,
    speech,
    chime,
    missed,
    clock: () => performance.now(),
    current: () => currentMt(),
    pet: () => currentPet().id,
    render: () => render(),
    draw: (step, mt) => { const stage = document.querySelector(".mt-stage"); if (stage) mtPatch(stage, mtBody(step, mt)); },
    reveal: (...args) => mtReveal(...args),
  });
  // 寵物開店 (js/math-till.js): five customers, and a green button that says it is so much.
  const tillPlay = window.BOBO.mathTillPlay.create({
    S,
    shop: mathGames.SHOP,
    speech,
    chime,
    missed,
    current: () => currentMt(),
    pet: () => currentPet().id,
    met: (note) => Boolean(playedApi.when(playedApi.times(S.meta && S.meta.played, "math"), note)),
    note: (mt, note) => noteStep(mt, "math", note),
    render: () => render(),
    draw: (step, mt) => {
      const stage = document.querySelector(".mt-stage");
      if (stage) mtPatch(stage, mtBody(step, mt));
      const button = document.querySelector(".tl-go");
      if (button) button.className = mtGoClass(step, mt);
    },
    reveal: (...args) => mtReveal(...args),
  });
  // The green button of 寵物開店: lit once something lies there, away where it is not needed.
  function mtGoClass(step, mt) {
    const { at, stage, on } = mt.shop;
    const need = at >= 0 && mathGames.SHOP.customerOf(step, at).kind !== "total";
    return `btn tl-go${need ? "" : " off"}${need && stage === "play" && mathGames.SHOP.isReady(step, at, on) ? " ready" : ""}`;
  }
  // The moment the finger comes down counts, not the one when it leaves.
  document.addEventListener("pointerdown", (event) => {
    if (event.target.closest && event.target.closest('[data-act="lf-stop"]')) liftPlay.tap(event.timeStamp, true);
  });

  document.addEventListener("visibilitychange", () => {
    const mt = S.route === "math-play" && S.mt;
    // Put away while the pet was on its way: the same river again from its start.
    if (mt && mt.phase === "prompt" && mt.bridge && currentMt().step.type === "bridge") {
      if (document.visibilityState === "hidden") mt.run += 1;
      else if (mt.bridge.stage !== "play" || mt.bridge.going) { mtBridgeDraw(mt, { stage: "play", on: [], going: false }); speech.speakSeq(bridge.riverLines(currentMt().step, mt.bridge.at)); }
      return;
    }
    if (mt && currentMt().step && currentMt().step.type === "rules") { rulesPlay.away(document.visibilityState === "hidden"); return; }
    if (mt && currentMt().step && currentMt().step.type === "lift") { liftPlay.away(document.visibilityState === "hidden"); return; }
    if (mt && currentMt().step && currentMt().step.type === "till") { tillPlay.away(document.visibilityState === "hidden"); return; }
    if (mt && mt.phase === "prompt" && mt.recall && mathGames.isMemory(currentMt().step)) {
      if (document.visibilityState === "hidden") mt.run += 1;
      else mtRecall(mt, mt.recall.time, mathApi.stepPrompt(currentMt().step));
      return;
    }
    if (!mt || mt.phase !== "prompt" || !mt.eggs || mt.eggs.stage === "pick" || currentMt().step.type !== "track") return;
    if (document.visibilityState === "hidden") mt.run += 1;
    else mtTrack(mt);
  });

  // The answer was given (or everything was counted): say it, then go on by itself.
  function mtPass(mt, step, own, lines) {
    mt.phase = "feedback";
    mt.log.push({ type: step.type, key: step.key, own, teach: Boolean(step.teach) || (mathApi.isTrace(step) && !step.free) });
    if (own) giveCoins(1);
    mt.ticket += 1;
    const ticket = mt.ticket;
    render();
    chime(mathApi.isTrace(step) ? "right" : "got");
    Promise.resolve(speech.speakSeq(lines)).then(() => {
      if (!mtAlive(mt, ticket)) return;
      mtTimer = setTimeout(() => {
        if (!mtAlive(mt, ticket)) return;
        mt.at += 1;
        runMtStep();
      }, ZY_ADVANCE_DELAY);
    });
  }

  // A traced digit, as in 描注音 (trDone): one coin, and its name is said.
  function mtTraced(mt, step) {
    if (S.route !== "math-play" || S.mt !== mt || currentMt().step !== step || mt.phase !== "prompt") return;
    speech.cancel();
    speech.unlock();
    if (!mt.wroteOwn) giveCoins(1);
    mtPass(mt, step, mt.wroteOwn, [mathApi.LINES.traced, mathApi.digitName(step.digit)]);
  }

  // A kind with an animation works like 小小探險家 (TY, 2026-12-25: 「數學有動畫的，做成和自然一樣的
  // 操作方式，按了答案到說明頁」): any tap goes straight to the page that explains it, the same one for a
  // right and a wrong one, and it stays until ➡️. Kept at once, so leaving there loses nothing.
  // coin: also for one that was not right at the first try.
  function mtReveal(mt, step, value, own, coin) {
    mt.phase = "reveal";
    mt.right = String(value) === step.right;
    mt.picked = String(value);
    mt.log.push({ type: step.type, key: step.key, own, teach: Boolean(step.teach) });
    const type = step.type === "show" ? "compare" : step.type;
    countAnswer(mt, mt.at, [["math", type === step.key ? step.key : `${step.key}/${type}`]], own);
    if (own || coin) giveCoins(1);
    mtKeep(mt, mt.at + 1);
    mt.since = Date.now();
    if (mt.right) chime("right");
    else holdNext(mt);
    // 答錯囉，沒關係。 only at the first miss: in a memory game it was said before the second try.
    mtPlay(mt, ["uncover", "bridge", "rules", "lift", "till"].includes(step.type) ? [] : mt.right ? [mathApi.LINES.right] : missed(!mt.wrongs, []));
  }

  // 點一點，一起數: each thing counts once. Things lying about count in any order; the queue and
  // the train go from the front, and the next one glows.
  function mtTouch(index) {
    const cur = currentMt();
    if (!cur || !mathApi.isTouch(cur.step) || cur.mt.phase !== "prompt") return;
    const { mt, step } = cur;
    if (mt.tapped.includes(index) || index < 0 || index >= mathApi.thingsOf(step)) return;
    if ((step.type === "queue" || step.type === "train") && index !== mt.tapped.length) return;
    mt.tapped.push(index);
    speech.cancel();
    speech.unlock();
    const said = mathApi.touchSay(step, mt.tapped.length);
    if (mt.tapped.length === mathApi.tapsOf(step)) {
      mtPass(mt, step, false, said);
      return;
    }
    render();
    speech.speakSeq(said);
  }

  function mtPick(value) {
    const cur = currentMt();
    if (!cur || !cur.step || mathApi.isTouch(cur.step) || cur.mt.phase !== "prompt") return;
    const { mt, step } = cur;
    speech.cancel();
    speech.unlock();
    const res = mathApi.pick(step, value, 0, mt.round.level);
    mtReveal(mt, step, value, Boolean(res.ok && res.coin));
  }

  // 輸入時間 and 排時鐘 (js/math-clock.js ENTRY): what is put in can be changed as often as the child likes. At 輸入時間 only
  // the green button gives the answer, and it does nothing before all is there. 排時鐘 is over with its last clock, so that
  // one gives the answer by itself (TY, 2027-01-02: 「按完就送出 不然很容易誤按下一題的鈕」): its number is seen for a
  // moment, in which no other tap counts, and 下一題 never counts right after a clock.
  const MT_SENT = 800;
  function mtPut(value) {
    const cur = currentMt();
    if (!cur || !cur.step || !cur.mt.enter || cur.mt.phase !== "prompt" || cur.mt.sent) return;
    const { mt, step } = cur;
    const entry = mathGames.ENTRY;
    const was = mt.enter;
    const itself = entry.ITSELF.includes(step.type);
    mt.enter = entry.put(step, was, value);
    speech.cancel();
    speech.unlock();
    const stage = document.querySelector(".mt-stage");
    if (stage) mtPatch(stage, mtBody(Object.assign({}, step, { teach: false }), mt));
    if (step.type === "dial" && typeof value === "number") speech.speakSeq([entry.echo(was, value)]);
    else chime("dot");
    if (!itself) return;
    mt.since = Date.now();
    if (!entry.ready(step, mt.enter)) return;
    mt.sent = true;
    clearTimeout(mtTimer);
    mtTimer = setTimeout(() => {
      const now = currentMt();
      if (S.route === "math-play" && now && now.mt === mt && now.step === step && mt.sent) mtPutGo();
    }, MT_SENT);
  }
  function mtPutGo() {
    const cur = currentMt();
    if (!cur || !cur.step || !cur.mt.enter || cur.mt.phase !== "prompt" || !mathGames.ENTRY.ready(cur.step, cur.mt.enter)) return;
    mtPick(mathGames.ENTRY.valueOf(cur.step, cur.mt.enter));
  }

  function mtAgain() {
    const cur = currentMt();
    if (!cur || !cur.step) return;
    const { mt, step } = cur;
    if (trAgain()) return;
    // Traced already: the name of the digit, and the page stays until 下一題.
    if (mathApi.isTrace(step) && mt.phase === "feedback") {
      clearTimeout(mtTimer);
      mt.ticket += 1;
      speech.cancel();
      speech.speak(mathApi.digitName(step.digit));
      return;
    }
    if ((mt.phase !== "prompt" && mt.phase !== "reveal") || (mt.phase === "prompt" && mt.sent)) return;
    speech.cancel();
    speech.unlock();
    if (mt.phase === "reveal") {
      mtPlay(mt);
      return;
    }
    if (step.type === "track") { mtTrack(mt); return; }
    if (mathGames.isMemory(step)) { mtPeek(mt); return; }
    if (step.type === "bridge") { if (mt.bridge.stage === "play") speech.speakSeq(mathGames.BRIDGE.riverLines(step, mt.bridge.at)); return; }
    if (step.type === "rules") { rulesPlay.again(); return; }
    if (step.type === "lift") { liftPlay.again(); return; }
    if (step.type === "till") { tillPlay.again(); return; }
    mtLight(mt, mathShow.lights(step));
    const ask = mtAsked(mt);
    // 點數字: the question, then where the child is.
    if (step.type === "uncover") { speech.speakSeq(mathApi.stepPrompt(step).concat(mt.next > 1 ? mathGames.findLine(mt.next) : [])); return; }
    mtSaid(mt, step, ask); // what was lit when it was cut off goes out
    speech.speakSeq(mathApi.stepPrompt(step), (part) => mtSaid(mt, step, ask, part)).then(() => { mtSaid(mt, step, ask); mtRow(mt, step, ask); });
  }

  // 下一題 in a game or a question of several taps (js/skip-guard.js): the first tap only lights up what the child plays with.
  const skipGuard = window.BOBO.skipGuard;
  const calm = () => document.querySelectorAll(".look-here").forEach((el) => el.classList.remove("look-here"));
  let calmer = 0;
  const skipHeld = skipGuard.create({
    now: () => Date.now(),
    calm,
    light: () => {
      speech.unlock();
      chime("dot");
      calm();
      void document.body.offsetWidth; // so that it starts over
      const all = skipGuard.LOOK.map((sel) => document.querySelectorAll(sel)).find((list) => list.length) || [];
      all.forEach((el) => el.classList.add("look-here"));
      clearTimeout(calmer);
      calmer = setTimeout(calm, 2400);
    },
  });
  // The page says so too (data-taps), so that 下一題 stands further from the play there (css/app.css).
  const PLAYED = { "zhuyin-play": ["zhuyin", currentZy, "zy"], "english-play": ["english", currentEn, "en"], "taigi-play": ["taigi", currentTw, "tw"], "math-play": ["math", currentMt, "mt"], "explore-play": ["explore", currentEx, "ex"], "listen-story": ["story", currentLs, "ls"] };
  function gameMount() {
    const [unit, current, name] = PLAYED[S.route] || [];
    const cur = unit && current();
    const page = document.querySelector(`[data-screen="${S.route}"]`);
    if (cur && page && page.dataset.phase !== "reveal" && skipGuard.takes(unit, cur[name], cur.step)) page.dataset.taps = "many";
  }
  // A finger anywhere else plays on. pointerup too: one that drew a line is only now lifted.
  ["pointerdown", "pointerup", "click"].forEach((event) => document.addEventListener(event, ({ target }) => {
    if (!(target.closest && target.closest('.zy-skip, [data-act="ls-next"]'))) skipHeld.touched();
  }, true));

  function mtNext() {
    const cur = currentMt();
    if (!cur) return;
    const { mt, step } = cur;
    // A second quick tap must not skip the page that just came.
    if (Date.now() - mt.since < EX_DOUBLE_TAP || (mt.phase === "prompt" && mt.sent)) return;
    if (skipHeld("math", mt, step)) return;
    clearTimeout(mtTimer);
    speech.cancel();
    if (step && mt.phase === "whole") return;
    if (step && mt.phase === "prompt") mt.log.push({ type: step.type, key: step.key, own: false, teach: Boolean(step.teach) || (mathApi.isTrace(step) && !step.free) });
    mt.at += 1;
    runMtStep();
  }

  function finishMt() {
    const cur = currentMt();
    if (!cur) return;
    const { mt } = cur;
    const { round } = mt;
    mt.phase = "done";
    mt.result = mathApi.stars(mt.log);
    // A round of additions all right at the first try is a step toward the ones past ten.
    S.meta.mathKnown = (S.meta.mathKnown || []).concat(mathApi.marks(S.meta.mathKnown, mt.log));
    S.meta.mathRounds = mathApi.addRound(S.meta.mathRounds, mathApi.roundScore(mt.log, round.level));
    if (mtAuto()) S.meta.mathAuto = mathApi.nextAutoLevel(round.level, S.meta.mathRounds, S.meta.mathMet);
    if (round.deck !== "mixed") S.meta.mathNext = mathApi.nextDeck(round.deck, S.meta.mathKnown, S.meta.mathMet);
    store.saveMeta(S.meta);
    giveCoins(3);
    unitDone("math");
    render();
    chime("task");
    speech.speak(withStamp(mathApi.doneLine(round)));
  }

  const mtPic = (name) => `<img src="img/zhuyin/${esc(name)}.webp" alt="" draggable="false">`;
  // Rows and columns that keep n pictures big; wide is a low, broad card.
  function mtGrid(n, wide) {
    const cols = wide ? Math.min(5, n) : n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 5;
    return `--cols:${cols};--rows:${Math.ceil(n / cols)}`;
  }
  const mtThings = (n, pic, wide) => `<span class="mt-things" style="${mtGrid(n, wide)}" aria-hidden="true">${mtPic(pic).repeat(n)}</span>`;
  // On a narrow plate three to a row, so ten strawberries are still big enough to count.
  const mtPlate = (n, pic, wide) => {
    const cols = wide ? Math.min(5, n) : n === 4 ? 2 : Math.min(3, n);
    return `<span class="mt-plate">${mathArt.plate()}<span class="mt-things" style="--cols:${cols};--rows:${Math.ceil(n / cols)}" aria-hidden="true">${mtPic(pic).repeat(n)}</span></span>`;
  };

  // One thing of 比一比.
  function mtItem(step, item, wide) {
    if (step.key === "long") return mathArt.long(step.art, item.size, item.color);
    if (step.key === "tall") return mathArt.tall(step.art, item.size, item.color);
    return mtPlate(item.size, step.pic, wide);
  }

  function mtCompare(step, mark) {
    const kind = step.key === "long" || (step.key === "more" && step.items.length > 2) ? "rows" : "cols";
    const name = (item, index) => `第 ${index + 1} 個`;
    return `<div class="mt-picks mt-${kind} n${step.items.length} mt-${esc(step.key)}">${step.items.map((item, index) => `
      <button type="button" class="zy-card mt-pick ${mark(String(index))}" data-act="mt-pick" data-value="${index}" aria-label="${name(item, index)}">${step.key === "more" || step.second ? "" : mtNo(index)}${mtItem(step, item, kind === "rows")}</button>`).join("")}</div>`;
  }

  // The queue at the bus stop: the bus is at the front, on the left.
  function mtQueue(step, mt, mark) {
    return `<div class="mt-queue n${step.friends.length}"><span class="mt-bus" aria-hidden="true">${mtPic("bus")}</span>${step.friends.map((friend, index) => {
      const counted = step.type === "queue" && mt.tapped.includes(index);
      const cls = step.type === "queue" ? (counted ? "counted" : index === mt.tapped.length ? "hinted" : "") : mark(String(index + 1));
      return `<button type="button" class="mt-friend ${cls}" data-act="${step.type === "queue" ? "mt-touch" : "mt-pick"}" data-value="${step.type === "queue" ? index : index + 1}" aria-label="從公車數來第 ${index + 1} 個">${counted ? `<b class="mt-count">${index + 1}</b>` : ""}${mtPic(friend)}</button>`;
    }).join("")}</div>`;
  }

  function mtTrain(step, mt) {
    return `<div class="mt-train">${step.cars.map((n, index) => {
      const face = `<span class="mt-car-face${step.type === "next" && index === step.at ? " ask" : ""}">${step.type === "next" && index === step.at ? "？" : n}</span><i></i><i></i>`;
      if (step.type === "next") return `<span class="mt-car c${index}">${face}</span>`;
      const cls = mt.tapped.includes(index) ? "counted" : index === mt.tapped.length ? "hinted" : "";
      return `<button type="button" class="mt-car c${index} ${cls}" data-act="mt-touch" data-value="${index}" aria-label="${n}">${face}</button>`;
    }).join("")}</div>`;
  }

  // One thing of a logic question: a drawn shape, a piece made of squares, or some pictures.
  function mtSpec(spec, box) {
    if (lifeArt.KINDS.includes(spec.k)) return lifeArt.spec(spec);
    if (spec.k === "shape") return mathArt.shape(spec.shape, spec.color);
    if (spec.k === "piece") return mathArt.piece(spec.cells, spec.color, box);
    if (spec.k === "top") return mathArt.topView(spec.tops);
    if (spec.k === "sheet") return mathArt.sheet(spec.cells);
    if (spec.k === "paper") return mathArt.paper(spec.holes, false, spec.twice);
    if (spec.k === "bars") return mathArt.bars(spec.n, spec.color, spec.max);
    return spec.n > 1 ? `<span class="mt-few n${spec.n}">${mtPic(spec.pic).repeat(spec.n)}</span>` : mtPic(spec.pic);
  }

  const MT_PLUS = "<svg class=\"mt-plus\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 4 V20 M4 12 H20\" fill=\"none\" stroke=\"#d9921a\" stroke-width=\"5\" stroke-linecap=\"round\"/></svg>";
  const MT_CROSS = "<svg class=\"mt-cross\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 5 L19 19 M19 5 L5 19\" fill=\"none\" stroke=\"#c9566f\" stroke-width=\"3.4\" stroke-linecap=\"round\"/></svg>";
  // How many squares across a piece is drawn, the same for all the pieces of a question.
  const mtBox = (step) => Math.max(...step.options.concat(step.piece || []).map((spec) => (spec.k === "piece" ? Math.max(...spec.cells.map(([x, y]) => Math.max(x, y))) + 1 : 0)), 3);
  const mtTurn = (step, box, cls, angle) => `<div class="mt-turn ${cls}" style="--turn:${angle}deg"><span class="mt-turn-piece">${mtSpec(step.piece, box)}</span><svg class="mt-turn-arrow" viewBox="0 0 64 64" aria-hidden="true"><path d="M14 40 A20 20 0 1 1 46 46" fill="none" stroke="#f0b429" stroke-width="7" stroke-linecap="round"/><path d="M54 36 L45 50 L34 38" fill="none" stroke="#f0b429" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
  // Each clue of 排隊 is a small queue too, the bus in front, so nobody has to remember or read it.
  function mtClueRows(step, now) {
    const others = step.order.length - 1;
    const blank = "<i></i>";
    const row = (clue) => {
      if (clue.is === "before") return `${mtPic(clue.a)}<b>…</b>${mtPic(clue.b)}`;
      return clue.is === "first" ? mtPic(clue.a) + blank.repeat(others) : blank.repeat(others) + mtPic(clue.a);
    };
    return step.clues.map((clue, index) => `<span class="mt-line-clue${now === index + 1 ? " lit" : ""}">${mtPic("bus")}${row(clue)}<small>${esc(logicApi.lineClue(clue))}</small></span>`).join("");
  }

  // The logic questions (js/logic.js).
  function mtLogic(step, mt, mark, ask, digits) {
    if (step.type === "stack") {
      const list = logicApi.blocksOf(step.heights);
      const art = mathArt.pile(step.heights, list, {
        face: (i) => (mt.tapped.includes(i) ? mt.tapped.indexOf(i) + 1 : ""),
        wrap: (i, svg) => `<g class="mt-block" data-act="mt-touch" data-value="${i}" role="button" aria-label="點一下">${svg}</g>`,
      });
      return `${ask}<div class="mt-board mt-pile mt-tall-board">${art}</div>`;
    }
    if (step.type === "blocks") {
      return `<div class="mt-board mt-pile">${mathArt.pile(step.heights, logicApi.blocksOf(step.heights))}</div>${ask}${digits()}`;
    }
    if (step.type === "fill") {
      return `<div class="mt-board mt-pile">${mtMoving(step)}</div>${ask}${digits()}`;
    }
    const box = mtBox(step);
    const hole = "<span class=\"mt-slot ask\"><b>？</b></span>";
    const options = `<div class="mt-options n${step.options.length} mt-options-${esc(step.type)}">${step.options.map((spec, index) => `
      <button type="button" class="zy-card mt-pick mt-option ${mark(String(index))}" data-act="mt-pick" data-value="${index}" aria-label="第 ${index + 1} 個">${mtNumbered(step) ? mtNo(index) : ""}${mtSpec(spec, box)}</button>`).join("")}</div>`;
    // While it is asked, the row and the column of the gap have a soft ground.
    const near = (index) => `${mathShow.rowOf(step, index) || mathShow.colOf(step, index) ? " near" : ""}${mtLit(step, mt.light, index) ? " lit" : ""}`;
    if (step.type === "gap") {
      return `${ask}<div class="mt-table s${step.size}${mtAmounts(step) ? " plain" : ""}">${step.cells.map((spec, index) => (index === step.at ? hole : `<span class="mt-slot${near(index)}">${mtSpec(spec, box)}</span>`)).join("")}</div>${options}`;
    }
    if (step.type === "sudo") {
      return `${ask}<div class="mt-table s${step.size}">${step.cells.map((spec, index) => (index === step.at ? hole : `<span class="mt-slot${spec ? "" : " empty"}${near(index)}">${spec ? mtSpec(spec, box) : ""}</span>`)).join("")}</div>${options}`;
    }
    if (step.type === "view") {
      return `${ask}<div class="mt-board mt-pile mt-view">${mtBirdArt(0)}${mtMoving(step)}</div>${options}`;
    }
    if (step.type === "over") {
      const shown = step.sheets.map((spec) => `<span class="mt-over-one">${mtSpec(spec)}</span>`).join(MT_PLUS);
      return `${ask}<div class="mt-over n${step.sheets.length}">${shown}</div>${options}`;
    }
    if (step.type === "fold") {
      return `${ask}<div class="mt-over"><span class="mt-over-one big">${mtMoving(step)}</span></div>${options}`;
    }
    if (step.type === "weigh") {
      return `${ask}<div class="mt-scales mt-ask n${step.scales.length}">${step.scales.map((scale) => mathArt.seesaw(scale.heavy, scale.light, scale.flip)).join("")}</div>${options}`;
    }
    if (step.type === "line") {
      return `${ask}<div class="mt-line mt-ask">${mtClueRows(step)}</div>${options}`;
    }
    if (step.type === "pattern" || step.type === "grow") {
      return `${ask}<div class="mt-row mt-ask" style="--n:${step.row.length}">${step.row.map((spec, index) => (index === step.at ? hole : `<span class="mt-slot">${mtSpec(spec, box)}</span>`)).join("")}</div>${options}`;
    }
    if (step.type === "turn") return `${ask}${mtTurn(step, box, step.teach ? "go" : "", step.teach ? step.quarters * 90 : 0)}${options}`;
    if (step.type === "who") {
      return `${ask}<div class="mt-clues"><span class="mt-clue-pet" aria-hidden="true">${petArt("happy")}</span><p>${step.clues.map((clue) => `<span>${esc(logicApi.clueLine(clue))}</span>`).join("")}</p></div>${options}`;
    }
    return `${ask}${options}`;
  }

  // 加法 (js/math-sums.js): two groups with a plus between them, the numbers under them at the
  // higher levels.
  function mtSum(step, mt, ask, digits) {
    const answered = mt.phase === "feedback";
    if (mathApi.isMinus(step.key)) return mtMinus(step, mt, ask, digits, answered);
    // Half the width: two across up to four things, then three.
    const sides = (n) => `--cols:${n === 1 ? 1 : n <= 4 ? 2 : 3};--rows:${n <= 2 ? 1 : n <= 4 ? 2 : Math.ceil(n / 3)}`;
    if (step.type === "join") {
      const group = (from, count) => `<div class="mt-side"><div class="mt-things" style="${sides(count)}">${Array.from({ length: count }, (_, i) => {
        const at = mt.tapped.indexOf(from + i);
        return `<button type="button" class="mt-thing ${at >= 0 ? "counted" : ""}" data-act="mt-touch" data-value="${from + i}" aria-label="點一下">${mtPic(step.pic)}${at >= 0 ? `<b class="mt-count">${at + 1}</b>` : ""}</button>`;
      }).join("")}</div></div>`;
      return `${ask}<div class="mt-sum big">${group(0, step.a)}${MT_PLUS}${group(step.a, step.b)}</div>${mtEquation(step, answered)}`;
    }
    const side = (n) => `<div class="mt-side"><span class="mt-things" style="${sides(n)}">${mtPic(step.pic).repeat(n)}</span></div>`;
    let art = "";
    if (step.look === "tens") art = `<div class="mt-board mt-tens-board">${mathArt.tens(step.a, step.b)}</div>`;
    else if (step.look !== "digits") art = `<div class="mt-sum">${side(step.a)}${MT_PLUS}${side(step.b)}</div>`;
    return `${ask}${art}${step.look === "pics" ? "" : mtEquation(step)}${digits()}`;
  }
  // 減法: one group, and what was eaten stays as a faint one with a cross. It is told
  // apart again on the page that explains it (mtScene).
  function mtMinus(step, mt, ask, digits, answered) {
    if (step.type === "eat") {
      const things = Array.from({ length: step.a }, (_, i) => {
        const gone = mt.tapped.includes(i);
        return `<button type="button" class="mt-thing ${gone ? "eaten" : ""}" data-act="mt-touch" data-value="${i}" aria-label="點一下">${mtPic(step.pic)}${gone ? MT_CROSS : ""}</button>`;
      }).join("");
      return `${ask}<div class="mt-board"><div class="mt-things" style="${mtGrid(step.a)}">${things}</div></div>${mtEquation(step, answered)}`;
    }
    let art = "";
    if (step.look === "tens") art = `<div class="mt-board mt-tens-board">${mathArt.tensLess(step.a, step.b)}</div>`;
    else if (step.look !== "digits") {
      art = `<div class="mt-board"><div class="mt-things" style="${mtGrid(step.a)}">${Array.from({ length: step.a }, (_, i) => `<span class="mt-thing${i < step.n ? "" : " eaten"}">${mtPic(step.pic)}${i < step.n ? "" : MT_CROSS}</span>`).join("")}</div></div>`;
    }
    return `${ask}${art}${step.look === "pics" ? "" : mtEquation(step)}${digits()}`;
  }
  function mtEquation(step, answered) {
    const ask = "<b class=\"ask\">？</b>";
    const got = (n) => (answered ? `<b class="got">${n}</b>` : ask);
    // 困難: the number missing is inside, or three are added.
    if (step.blank) return `<p class="mt-eq" aria-hidden="true"><b>${step.a}</b><i>${mathApi.isMinus(step.key) ? "−" : "+"}</i>${got(step.b)}<i>=</i><b>${step.n}</b></p>`;
    if (step.c) return `<p class="mt-eq long" aria-hidden="true"><b>${step.a}</b><i>+</i><b>${step.b}</b><i>+</i><b>${step.c}</b><i>=</i>${got(step.n)}</p>`;
    return `<p class="mt-eq" aria-hidden="true"><b>${step.a}</b><i>${mathApi.isMinus(step.key) ? "−" : "+"}</i><b>${step.b}</b><i>=</i>${answered ? `<b class="got">${step.n}</b>` : "<b class=\"ask\">？</b>"}</p>`;
  }

  // Clocks, money, shapes and more (js/math-life.js, js/math-more.js): one drawing, then the cards. Where the cards are all
  // there is to look at they are larger.
  function mtLife(step, mt, mark, ask, digits) {
    const art = lifeArt.board(step);
    const board = art ? `<div class="mt-board mt-life-board mt-life-${esc(step.type)}">${art}</div>` : "";
    if (mathGames.ENTRY.types.includes(step.type)) return `${ask}${board}${lifeArt.entry(step, mt.enter)}`;
    if (step.cards) return `${ask}${board}<div class="mt-life-cards${art ? "" : " alone"}">${digits()}</div>`;
    return `${ask}${board}<div class="mt-options n${step.options.length} mt-options-${esc(step.type)}">${step.options.map((spec, index) => `
      <button type="button" class="zy-card mt-pick mt-option ${mark(String(index))}" data-act="mt-pick" data-value="${index}" aria-label="第 ${index + 1} 個">${mtNumbered(step) ? mtNo(index) : ""}${mtSpec(spec)}</button>`).join("")}</div>`;
  }

  function mtBody(step, mt) {
    // On the card of the 學數學 page the right one glows.
    const mark = (value) => (mt.hint && value === step.right ? "hinted" : "");
    if (mathApi.isTrace(step)) {
      return mt.phase === "feedback"
        ? `<div class="tr-done">${traceApi.finished(step.digit)}<div class="zy-pic mt-traced">${step.digit === "0" ? `<b>0</b>` : mtPic(mathApi.NUMBER_PICS[Number(step.digit)])}</div></div>`
        : `<div class="tr-spot"></div>`;
    }
    if (mathGames.isGame(step) && mt.phase !== "look") return `<p class="lead mt-ask mt-ask-${esc(step.type)}">${esc(mtGameText(step, mt))}</p>${mtGameBoard(step, mt)}`;
    const ask = `<p class="lead mt-ask mt-ask-${esc(step.type)}">${esc(mathApi.askText(step))}</p>`;
    if (mathGames.isGame(step)) return ask + lifeArt.board(step);
    const digits = () => `<div class="zy-cards mt-digits n${step.cards.length}">${step.cards.map((value) => `
      <button type="button" class="zy-card mt-digit ${mark(value)}" data-act="mt-pick" data-value="${esc(value)}" aria-label="${esc(value)}">${esc(value)}</button>`).join("")}</div>`;
    if (mathApi.isSum(step.key)) return mtSum(step, mt, ask, digits);
    if (mathApi.isLife(step.key)) return mtLife(step, mt, mark, ask, digits);
    if (mathApi.isLogic(step.key)) return mtLogic(step, mt, mark, ask, digits);
    if (step.type === "touch") {
      return `${ask}
        <div class="mt-board mt-things" style="${mtGrid(step.n)}">${Array.from({ length: step.n }, (_, index) => {
          const at = mt.tapped.indexOf(index);
          return `<button type="button" class="mt-thing ${at >= 0 ? "counted" : ""}" data-act="mt-touch" data-value="${index}" aria-label="點一下">${mtPic(step.pic)}${at >= 0 ? `<b class="mt-count">${at + 1}</b>` : ""}</button>`;
        }).join("")}</div>
        <div class="mt-strip" aria-hidden="true">${Array.from({ length: step.n }, (_, index) => `<b class="${index < mt.tapped.length ? "on" : ""}">${index + 1}</b>`).join("")}</div>`;
    }
    if (step.type === "count") {
      const things = step.spots
        ? `<span class="mt-loose" aria-hidden="true">${step.spots.map((spot) => `<i style="left:${spot.x}%;top:${spot.y}%">${mtPic(step.pic)}</i>`).concat((step.more || []).map((spot) => `<i style="left:${spot.x}%;top:${spot.y}%">${mtPic(step.other)}</i>`)).join("")}</span>`
        : mtThings(step.n, step.pic);
      return `<div class="mt-board">${things}</div>${ask}${digits()}`;
    }
    if (step.type === "match") {
      const wide = step.cards.length === 3;
      const head = step.cards.length === 2
        ? `<button type="button" class="zy-big mt-big" data-act="mt-again" aria-label="${step.n}，再聽一次">${step.n}</button>${ask}`
        : `<p class="lead mt-ask">哪一盤有 <b class="mt-num">${step.n}</b> 個？</p>`;
      return `${head}<div class="mt-picks mt-${wide ? "rows" : "cols"} mt-match n${step.cards.length}">${step.cards.map((value) => `
        <button type="button" class="zy-card mt-pick ${mark(value)}" data-act="mt-pick" data-value="${esc(value)}" aria-label="${esc(value)} 個">${mtThings(Number(value), step.pic, wide)}</button>`).join("")}</div>`;
    }
    if (step.type === "queue" || step.type === "nth") return `${ask}${mtQueue(step, mt, mark)}`;
    if (step.type === "train") return `${ask}${mtTrain(step, mt)}`;
    if (step.type === "next") return `${ask}${mtTrain(step, mt)}${digits()}`;
    // 多幾個: two plates, not laid one beside the other, so that they have to be counted or paired.
    if (step.type === "diff") return `${ask}<div class="mt-sum mt-diff">${[[step.a, step.pic], [step.b, step.other]].map(([n, pic]) => `<div class="mt-side"><span class="mt-things" style="--cols:3;--rows:${Math.ceil(n / 3)}">${mtPic(pic).repeat(n)}</span></div>`).join("")}</div>${digits()}`;
    return `${ask}${mtCompare(step, mark)}`;
  }

  // The small picture of an idea on the 學數學 page.
  function mtIdeaArt(key) {
    if (key === "bignum") return "<b>12<span class=\"ask\">?</span>21</b>";
    if (mathApi.isLife(key)) return lifeArt.idea(key);
    if (key === "long") return `${mathArt.long("pencil", 0.98, 0)}${mathArt.long("pencil", 0.55, 1)}`;
    if (key === "tall") return `${mathArt.tall("flower", 0.55, 2)}${mathArt.tall("flower", 0.98, 1)}`;
    if (key === "more") return mtPlate(5, "strawberry");
    if (key === "nth") return `${mtPic("bus")}${mtPic("rabbit")}${mtPic("dog")}`;
    if (key === "next") return "<b>1 2</b><b class=\"ask\">？</b>";
    if (key === "blocks") return mathArt.pile([[2, 1], [1, 1]], logicApi.blocksOf([[2, 1], [1, 1]]));
    if (key === "gap") return `<span class="mt-idea-four">${mathArt.shape("circle", "red")}${mathArt.shape("square", "red")}${mathArt.shape("circle", "blue")}<b class="ask">？</b></span>`;
    if (key === "turn") return mathArt.piece([[0, 0], [0, 1], [0, 2], [1, 2]], "green", 3);
    if (key === "pattern") return `${mathArt.shape("circle", "red")}${mathArt.shape("triangle", "yellow")}<b class="ask">？</b>`;
    if (key === "odd") return `<span class="mt-idea-four">${mtPic("apple")}${mtPic("apple")}${mtPic("apple")}${mtPic("bus")}</span>`;
    if (key === "add") return `${mtPic("apple")}<b class="ask">+</b>${mtPic("apple")}`;
    if (key === "addten") return "<b>9<span class=\"ask\">+</span>4</b>";
    if (key === "sub") return `${mtPic("apple")}<b class="ask">−</b>${mtPic("apple")}`;
    if (key === "subten") return "<b>13<span class=\"ask\">−</span>9</b>";
    if (key === "view") return mathArt.topView([[2, 1], [1, 0]]);
    if (key === "fill") return mathArt.box([[2, 2], [2, 1]], 2, true);
    if (key === "over") return mathArt.sheet([[0, 0, "red"], [1, 1, "blue"], [2, 2, "red"]]);
    if (key === "fold") return mathArt.paper([[2, 1]], true);
    if (key === "grow") return `${mathArt.bars(2, "blue")}${mathArt.bars(4, "blue")}${mathArt.bars(6, "blue")}`;
    if (key === "weigh") return mathArt.seesaw({ shape: "circle", color: "red" }, { shape: "star", color: "yellow" });
    if (key === "line") return `${mtPic("rabbit")}${mtPic("dog")}<b class="ask">？</b>`;
    if (key === "sudo") return `<span class="mt-idea-four">${mtPic("apple")}${mtPic("duck")}${mtPic("duck")}<b class="ask">？</b></span>`;
    return `${mtPic("bird")}<b class="ask">？</b>`;
  }

  // The 學數學 page: 開始, a card for each number and each idea; the ones the child got right alone are
  // bright, and every card opens big.
  function renderMath() {
    const known = (S.meta && S.meta.mathKnown) || [];
    const look = S.mtLook && mathApi.KEYS.includes(S.mtLook) ? mathApi.look(S.mtLook) : null;
    const still = { phase: "look", tapped: [0, 1, 2, 3], hint: true };
    const seen = look && !mathApi.isNumber(look.key) ? mtBody(look.step, still) : "";
    return `
      <div data-screen="math" class="view en-list mt-list">
        <h1>學數學</h1>
        <p class="whisper">點一張聽一聽。有顏色的是自己答對過的。</p>
        ${cardsBack()}
        <div class="en-shelf mt-shelf" aria-label="自己答對過 ${known.filter(mathApi.isNumber).length} 個數字，共 10 個">${mathApi.NUMBERS.map((n) => `
          <button type="button" class="en-mini mt-mini${known.includes(String(n)) ? " on" : ""}" data-act="mt-look" data-key="${n}" aria-label="${n}">${mtPic(mathApi.NUMBER_PICS[n])}</button>`).join("")}
        </div>
        <div class="en-shelf mt-shelf mt-ideas">${mathApi.IDEAS.map((idea) => `
          <button type="button" class="en-mini mt-mini mt-idea mt-idea-${idea.key}${known.includes(idea.key) ? " on" : ""}" data-act="mt-look" data-key="${idea.key}" aria-label="${esc(idea.name)}"><span class="mt-idea-art">${mtIdeaArt(idea.key)}</span><small>${esc(idea.name)}</small></button>`).join("")}
        </div>
      </div>
      ${look ? `
      <div class="overlay">
        <div class="sheet en-look mt mt-look" role="dialog" aria-label="${esc(look.key)}">
          ${mathApi.isNumber(look.key)
            ? `<button type="button" class="en-card en-big" data-act="mt-look-hear" aria-label="再聽一次"><img class="en-pic en-num-pic" src="img/zhuyin/${esc(mathApi.NUMBER_PICS[Number(look.key)])}.webp" alt="" draggable="false"></button>`
            : `<div class="mt-still" inert>${seen}</div>`}
          <div class="buy-btns">
            <button type="button" class="en-look-hear mt-look-hear" data-act="mt-look-hear" aria-label="再聽一次">${icons.svg("speaker")}<span>再聽一次</span></button>
            <button type="button" class="buy-no" data-act="mt-look-close" aria-label="關起來">${BUY_NO}<span>關起來</span></button>
          </div>
        </div>
      </div>` : ""}
    `;
  }

  function mtLook(key) {
    if (!mathApi.KEYS.includes(key)) return;
    S.mtLook = key;
    render();
    speech.cancel();
    speech.unlock();
    speech.speakSeq(mathApi.look(key).lines);
  }

  // The page that explains the answer: the animation, big, and the child's pet with the right answer.
  // It says which one it is, never that a guess was wrong. The way on is the one of 小小探險家.
  // Which card of a picture question is it, among cards that do nothing any more.
  const MT_TICK = "<i class=\"mt-tick\" aria-hidden=\"true\"></i>";
  function mtSceneCards(step, list, cols, state) {
    return `<div class="mt-cards" style="--c:${cols};--r:${Math.ceil(list.length / cols)}">${list.map((art, index) => `<span class="mt-sc ${state(index)}">${art}</span>`).join("")}</div>`;
  }
  const mtNumber = (index, count) => (index < (count || 0) ? `<b class="mt-count">${index + 1}</b>` : "");
  // n things, the first count of them with their number; the ones from extra on glow.
  const mtCounted = (n, pic, cols, count, extra) => `<span class="mt-things" style="--cols:${cols};--rows:${Math.ceil(n / cols)}">${Array.from({ length: n }, (_, index) => `<span class="mt-thing${index >= extra ? " extra" : ""}">${mtPic(pic)}${mtNumber(index, count)}</span>`).join("")}</span>`;
  const mtCols = (n) => Number(mtGrid(n).match(/--cols:(\d+)/)[1]);
  // The queue at the bus stop; from the bus on, count of them have their number.
  const mtSceneQueue = (friends, count, place, back) => `<span class="mt-queue n${friends.length}"><span class="mt-bus">${mtPic("bus")}</span>${friends.map((friend, i) => [friend, back ? friends.length - 1 - i : i]).map(([friend, index]) => `<span class="mt-friend${index + 1 === place && count >= place ? " ok" : ""}">${mtNumber(index, count)}${mtPic(friend)}</span>`).join("")}</span>`;

  function mtSceneArt(step, show) {
    if (mathApi.isLife(step.key)) return lifeArt.scene(step, show);
    const isRight = (index) => String(index) === step.right;
    const right = step.options && step.options[Number(step.right)];
    const box = step.options ? mtBox(step) : 0;
    const moving = `<span class="mt-moving">${mtMoving(step, show)}</span>`;
    if (step.type === "view") return mtBirdArt(show.tilt || 0) + moving;
    if (["fill", "fold", "blocks", "over"].includes(step.type)) return moving;
    if (step.type === "count") {
      return step.spots
        ? `<span class="mt-loose">${step.spots.map((spot, index) => `<i style="left:${spot.x}%;top:${spot.y}%">${mtPic(step.pic)}${mtNumber(index, show.count)}</i>`).concat((step.more || []).map((spot) => `<i class="aside" style="left:${spot.x}%;top:${spot.y}%">${mtPic(step.other)}</i>`)).join("")}</span>`
        : mtCounted(step.n, step.pic, mtCols(step.n), show.count);
    }
    if (step.type === "match") {
      const wide = step.cards.length === 3;
      return mtSceneCards(step, step.cards.map((value) => mtCounted(Number(value), step.pic, wide ? Number(value) : mtCols(Number(value)), value === step.right ? show.count : 0) + (show.tags ? `<b class="mt-tag">${esc(value)}</b>` : "")),
        wide ? 1 : 2, (index) => `match${show.tags && step.cards[index] === step.right ? " ok" : ""}`);
    }
    if (step.type === "compare" || step.type === "show") {
      const rows = step.key === "long" || (step.key === "more" && step.items.length > 2);
      const least = Math.min(...step.items.map((item) => item.size));
      const meant = step.items[Number(step.right)].size;
      const farthest = [Math.max, Math.min][step.word === mathApi.WORDS[step.key].big ? 0 : 1](...step.items.map((item) => item.size));
      const art = (item) => {
        if (step.key === "long") return mathArt.long(step.art, item.size, item.color, meant, show.line);
        if (step.key === "tall") return mathArt.tall(step.art, item.size, item.color, meant, show.line);
        const cols = rows ? item.size : item.size === 4 ? 2 : Math.min(3, item.size);
        return `<span class="mt-plate">${mathArt.plate()}${mtCounted(item.size, step.pic, cols, show.count, show.extra ? least : Infinity)}</span>`;
      };
      return mtSceneCards(step, step.items.map(art), rows ? 1 : step.items.length, (index) => `${step.key}${show.first && step.items[index].size === farthest && !(show.line >= 1) ? " alike" : ""}${isRight(index) && (show.extra || show.line >= 1) ? " ok" : ""}`);
    }
    if (step.type === "diff") {
      // One of each stands together; the ones left over shine and are counted.
      const row = (n, pic, cls) => `<span class="mt-pairs ${cls}" style="--n:${step.a}">${Array.from({ length: step.a }, (_, i) => `<span class="${i >= n ? "none" : i < show.pairs ? "paired" : i >= step.b && show.pairs >= step.b ? "extra" : ""}">${i < n ? mtPic(pic) : ""}${cls === "many" && i >= step.b && i < step.b + (show.count || 0) ? `<b class="mt-count">${i - step.b + 1}</b>` : ""}</span>`).join("")}</span>`;
      return `<span class="mt-col">${row(step.a, step.pic, "many")}${row(step.b, step.other, "few")}</span>`;
    }
    if (step.type === "nth") {
      return mtSceneQueue(step.friends, show.count, step.n, step.back);
    }
    if (step.type === "next") {
      return `<span class="mt-train">${step.cars.map((n, index) => {
        const gap = index === step.at;
        return `<span class="mt-car c${index}${gap ? (show.in ? " ok" : "") : index < show.count ? " counted" : ""}"><span class="mt-car-face${gap && !show.in ? " ask" : ""}">${gap && !show.in ? "？" : n}</span><i></i><i></i></span>`;
      }).join("")}</span>`;
    }
    const slot = (spec, cls) => `<span class="mt-slot${cls}">${spec ? mtSpec(spec, box) : ""}</span>`;
    const gap = "<span class=\"mt-slot ask\"><b>？</b></span>";
    if (step.type === "gap" || step.type === "sudo") {
      // 都不一樣 after a wrong tap: the one tapped stands in the gap, the same one beside it shines.
      const tapped = show.pick >= 0 && show.pick !== null ? step.options[show.pick] : null;
      const twin = (index) => (tapped && step.cells[index] && step.cells[index].pic === tapped.pic && mathShow[show.twin === "row" ? "rowOf" : "colOf"](step, index) ? " twin" : "");
      // It comes up from where its card is, below.
      const place = Number(step.right);
      const from = Math.round(((place + 0.5) / step.options.length - ((step.at % step.size) + 0.5) / step.size) * 230);
      const lit = (index) => ((show.row && mathShow.rowOf(step, index)) || (show.col && mathShow.colOf(step, index)) ? " lit" : "") + twin(index);
      return `<span class="mt-table s${step.size}">${step.cells.map((spec, index) => (index === step.at ? (show.in ? slot(right, " filled").replace("<span ", `<span style="--from:${from}px" `) : tapped ? slot(tapped, " tapped") : gap) : slot(spec, spec ? lit(index) : " empty"))).join("")}</span>`;
    }
    if (step.type === "pattern" || step.type === "grow") {
      // 找規律: each round of what repeats gets its own ground, and stands below under the one before
      // it, so the same ones meet. 會變的規律: what is more (or gone) is marked on each stair; with two
      // rules, the shapes alone and the colours alone stand below.
      const most = Math.max(...step.row.map((spec) => spec.n || 0));
      const group = (index) => (show.unit && index < show.groups * show.unit ? (Math.floor(index / show.unit) % 2 ? " two" : " one") : "");
      const cell = (spec, index) => {
        if (index === step.at && !show.in) return gap;
        const by = index && spec.k === "bars" ? spec.n - step.row[index - 1].n : 0;
        const art = spec.k === "bars" && index < show.count ? mathArt.bars(spec.n, spec.color, most, Math.max(0, by), Math.max(0, -by)) : spec.k === "bars" ? mathArt.bars(spec.n, spec.color, most) : mtSpec(spec, box);
        return `<span class="mt-slot${index === step.at ? " filled" : ""}${group(index)}">${art}</span>`;
      };
      const rounds = Array.from({ length: show.groups || 0 }, (_, round) => `<span class="mt-round" style="--n:${show.unit}">${step.row.slice(round * show.unit, (round + 1) * show.unit).map((spec, i) => cell(spec, round * show.unit + i)).join("")}</span>`).join("");
      const strip = (name, draw) => (show[name] ? `<span class="mt-row mt-strip-row" style="--n:${step.row.length}">${step.row.map((spec, index) => `<span class="${index === step.at ? "it" : ""}" style="--at:${index}">${draw(spec)}</span>`).join("")}</span>` : "");
      return `<span class="mt-col"><span class="mt-row" style="--n:${step.row.length}">${step.row.map(cell).join("")}</span>${rounds}${strip("shapes", (spec) => mathArt.shape(spec.shape, "gray"))}${strip("colors", (spec) => mathArt.dab(spec.color))}</span>`;
    }
    if (step.type === "turn") return mtTurn(step, box, show.same ? "it" : "", show.angle || 0);
    if (step.type === "odd") {
      const back = show.alike ? mathShow.turnsBack(step) : null;
      return mtSceneCards(step, step.options.map((spec, index) => `<span class="mt-back" style="transform:rotate(${back ? back[index] * 90 : 0}deg)">${mtSpec(spec, box)}</span>`),
        2, (index) => (isRight(index) ? (show.odd ? "ok" : "") : show.alike ? "alike" : ""));
    }
    if (step.type === "who") {
      const out = show.out || [];
      return `<span class="mt-col"><p class="mt-clue-now">${show.clue ? esc(logicApi.clueLine(step.clues[show.clue - 1])) : out.length ? esc(logicApi.LINES.whoRight) : ""}</p>${mtSceneCards(step, step.options.map((spec, index) => mtSpec(spec, box) + (out.includes(index) ? MT_CROSS : "")), step.options.length > 4 ? 3 : step.options.length > 3 ? 2 : step.options.length,
        (index) => (out.includes(index) ? "out" : out.length && !show.clue ? "ok" : ""))}</span>`;
    }
    if (step.type === "weigh") {
      if (!show.rank) return `<span class="mt-scales n${step.scales.length}">${step.scales.map((scale, index) => `<span class="mt-scale${show.scale === index + 1 ? " lit" : ""}">${mathArt.seesaw(scale.heavy, scale.light, scale.flip, show.pick && (step.heavy ? "heavy" : "light"))}</span>`).join("")}</span>`;
      const order = mathShow.weights(step);
      const place = step.heavy ? 0 : order.length - 1;
      return `<span class="mt-rank">${order.map((spec, index) => `<span class="${show.pick && index === place ? "it" : ""}" style="--up:${index}">${mtSpec(spec, box)}</span>`).join("")}</span>`;
    }
    if (step.type === "line") {
      if (show.order) return mtSceneQueue(step.order, show.count, mathShow.placeOf(step));
      return `<span class="mt-line">${mtClueRows(step, show.clue)}</span>`;
    }
    // 加法 and 減法: the picture, and the sum under it.
    const equation = mtEquation(step, show.in);
    if (step.look === "tens") return `<span class="mt-col">${moving}${equation}</span>`;
    if (step.type === "minus") {
      const left = step.a - (show.gone || 0);
      const cols = mtCols(step.a);
      return `<span class="mt-col"><span class="mt-things" style="--cols:${cols};--rows:${Math.ceil(step.a / cols)}">${Array.from({ length: step.a }, (_, i) => `<span class="mt-thing${i < left ? "" : " eaten"}">${mtPic(step.pic)}${i < left ? mtNumber(i, show.count) : MT_CROSS}</span>`).join("")}</span>${equation}</span>`;
    }
    const side = (from, n) => {
      const cols = n === 1 ? 1 : n <= 4 || step.c ? 2 : 3;
      return `<span class="mt-side"><span class="mt-things" style="--cols:${cols};--rows:${Math.ceil(n / cols)}">${Array.from({ length: n }, (_, i) => `<span class="mt-thing">${mtPic(step.pic)}${mtNumber(from + i, show.count)}</span>`).join("")}</span></span>`;
    };
    return `<span class="mt-col"><span class="mt-sum${step.c ? " n3" : ""}">${side(0, step.a)}${MT_PLUS}${side(step.a, step.b)}${step.c ? MT_PLUS + side(step.a + step.b, step.c) : ""}</span>${equation}</span>`;
  }

  // The big box, and under it the child's pet with the right answer; a table with a gap has all its
  // cards there, and the ones that cannot be it are crossed out one after another.
  function mtScene(step, mt) {
    const show = mt.show || {};
    if (mathGames.isGame(step)) return lifeArt.scene(step, Object.assign({ pet: currentPet().id, missed: (mathGames.isMemory(step) ? mt.recall : mt.eggs || {}).missed }, show));
    const under = step.type === "gap" || step.type === "sudo"
      ? `<div class="mt-why cards">${step.options.map((spec, index) => `<span class="mt-sc${(show.out || []).includes(index) ? " out" : ""}${show.in && String(index) === step.right ? " ok" : ""}${show.left && !show.in && String(index) === step.right ? " left" : ""}${show.pick === index ? " tapped" : ""}">${mtNumbered(step) ? mtNo(index) : ""}${mtSpec(spec, 3)}${show.in && String(index) === step.right ? MT_TICK : ""}${(show.out || []).includes(index) ? MT_CROSS : ""}</span>`).join("")}</div>`
      : `<div class="mt-why"><img src="img/${exPet()}.webp" alt="" draggable="false"><span class="mt-right mt-right-${esc(step.type)}" aria-label="答案">${mtRightArt(step)}${MT_TICK}</span></div>`;
    return `<div class="ex-scene ex-reveal mt-scene mt-scene-${esc(step.type)}" aria-hidden="true">${mtSceneArt(step, show)}</div>${under}`;
  }
  function mtRightArt(step) {
    if (step.type === "clocks") return lifeArt.rowArt(step);
    if (step.options) return mtSpec(step.options[Number(step.right)], mtBox(step));
    if (step.items) return mtItem(step, step.items[Number(step.right)]);
    if (step.type === "match") return mtThings(step.n, step.pic);
    if (step.type === "nth") return mtPic(step.friends[Number(step.right) - 1]);
    return `<b>${esc(step.right)}</b>`;
  }
  function mtExplain(step, mt) {
    const told = mt.show && mt.show.done ? " told" : "";
    return `
      <div data-screen="math-play" class="view zy mt mt-explain${told}" data-phase="reveal" data-step="${esc(step.type)}" data-right="${esc(step.right)}">
        <p class="ex-ask ex-now">${esc((step.type === "track" || mathGames.isMemory(step)) && !mt.right && mt.show && !mt.show.ok ? mathGames.watchLine(step) : mathApi.answerText(step))}</p>
        <div class="mt-stage">${mtScene(step, mt)}</div>
        ${mt.log.length && mt.log[mt.log.length - 1].own ? confetti() : ""}
        <div class="btn-row zy-row zy-row-go ex-row-go">
          <button type="button" class="btn btn-ghost" data-act="mt-again">${ico("🔁", "再看一次")}</button>
          <button type="button" class="btn btn-primary ex-go${told} zy-skip${waitsCls(mt)}" data-act="mt-next"${waitsAttr(mt)}>${ico("➡️", "下一題")}</button>
        </div>
      </div>
    `;
  }

  function renderMathPlay() {
    const cur = currentMt();
    if (!cur) return renderHome();
    const { mt, step } = cur;
    if (mt.phase === "done" || !step) {
      const res = mt.result || mathApi.stars(mt.log);
      return `
        <div data-screen="math-play" class="view zy mt" data-phase="done">
          ${confetti()}
          <div class="mt-done" aria-hidden="true">${icons.svg("math")}</div>
          <p class="lead">${esc(mathApi.doneLine(mt.round))}</p>
          <p class="ls-stars" aria-label="${res.own} 顆星">${Array.from({ length: res.total }, (_, index) => `<i class="${index < res.own ? "on" : ""}"></i>`).join("")}</p>
          ${stampRow()}
          <button type="button" class="btn btn-primary" data-act="mt-open">${againLabel("math")}</button>
          <button type="button" class="btn btn-ghost" data-act="home">${ico("🏠", "回首頁")}</button>
        </div>
      `;
    }
    if (mt.phase === "reveal") return mtExplain(step, mt);
    const answered = mt.phase === "feedback";
    const again = `<button type="button" class="btn btn-ghost" data-act="mt-again">${["track", "wake"].includes(step.type) ? ico("🔁", "再看一次") : ico("🔊", "再聽一次")}</button>`;
    const next = `<button type="button" class="btn ${answered ? "btn-primary ls-big" : "btn-ghost"} zy-skip${waitsCls(mt)}" data-act="mt-next"${waitsAttr(mt)}>${ico("➡️", "下一題")}</button>`;
    return `
      <div data-screen="math-play" class="view zy mt" data-phase="${esc(mt.phase)}" data-step="${esc(step.type)}">
        <div class="mt-stage">${mtBody(Object.assign({}, step, { teach: false }), mt)}</div>
        ${answered && !mathApi.isTouch(step) ? `<div class="feedback ls-feedback" data-level="got-it">${confetti()}${mathApi.isTrace(step) ? `<span class="feedback-say">${mathApi.LINES.traced}</span>` : ""}</div>` : ""}
        <div class="btn-row zy-row${answered ? " zy-row-go" : ""}${step.type === "till" ? " tl-row" : ""}">${again}${step.type === "till" ? `<button type="button" class="${mtGoClass(step, mt)}" data-act="tl-go" aria-label="好了">${lifeArt.tillGo}</button>` : ""}${next}</div>
      </div>
    `;
  }

  // ---------- 小小探險家 ----------
  // TY, 2026-12-24: 「還是要往 社會 和 自然 想」, 「先做自然」, 「可以開發」 after the mockups. The child
  // guesses by tapping a picture; every guess plays the same reveal, and nothing says it was
  // wrong (js/explore.js has the questions, js/explore-art.js the pictures).
  const EX_END_LEAST = 2600; // 寵物救援隊: how long an ending stays before the right one follows
  const EX_DOUBLE_TAP = 1000; // a second quick tap must not skip what just came, a question or its reveal

  function exAuto() {
    return !(Number(S.meta && S.meta.exploreLevelPick) > 0);
  }

  function exLevel() {
    return exploreApi.levelOf(exAuto() ? S.meta && S.meta.exploreAuto : S.meta.exploreLevelPick).id;
  }

  function currentEx() {
    const ex = S.ex;
    if (!ex) return null;
    return { ex, step: ex.round.steps[ex.at] || null };
  }

  function openExplore() {
    if (sleeps("explore", openExplore)) return;
    S.exLook = null;
    const meta = S.meta || {};
    const round = exploreApi.makeRound(exLevel(), { met: meta.exploreMet, known: meta.exploreKnown, times: playedTimes("explore"), fixed: !exAuto() });
    S.ex = { round, at: 0, phase: "guess", placed: [], own: false, log: [], ticket: 0 };
    S.route = "explore-play";
    runExStep();
  }

  function runExStep() {
    const cur = currentEx();
    if (!cur) return;
    const { ex, step } = cur;
    ex.ticket += 1;
    ex.own = false;
    ex.end = "";
    if (!step) {
      finishEx();
      return;
    }
    if (pauseHere(runExStep)) return;
    ex.placed = step.order ? step.order.slice(0, step.given) : [];
    ex.phase = "guess";
    ex.since = Date.now();
    noteStep(ex, "explore", step.id);
    render();
    exAsk(ex, step); // straight to the question (TY, 2026-12-24: 「語音可以直接出題」)
  }

  // The question, then every card in turn, lit while it is said. The child may tap at any time.
  // The class is added by hand: a render would load the pictures again.
  function exAsk(ex, step, only) {
    const parts = only || exploreApi.askParts(step, step.cards.filter((name) => !ex.placed.includes(name)));
    const asking = (ex.asking || 0) + 1;
    ex.asking = asking;
    const light = (part) => {
      if (S.ex !== ex || ex.asking !== asking) return;
      document.querySelectorAll(".ex-cards .ex-card").forEach((card) => card.classList.toggle("saying", Boolean(part.card) && card.dataset.value === part.card));
      document.querySelectorAll(".ex-play").forEach((el) => el.classList.toggle("playing", Boolean(part.sound)));
    };
    light({});
    const next = ex.round.steps[ex.at + 1];
    speech.speakSeq(parts.map((part) => part.text), (index) => {
      light(parts[index]);
      if (index === 0 && next) speech.packsAhead([next.say, next.now, next.why]);
    }).then(() => light({}));
  }

  // 聽聲音: the big button in the scene plays only the sound, as often as the child likes.
  function exSound() {
    const cur = currentEx();
    if (!cur || !cur.step || !cur.step.sound || cur.ex.phase !== "guess") return;
    speech.cancel();
    speech.unlock();
    exAsk(cur.ex, cur.step, [{ text: cur.step.sound, sound: true }]);
  }

  // Kept as soon as the guess is made, so leaving halfway or a refresh loses nothing.
  function exKeep(ex, step) {
    ex.log.push({ id: step.id, own: ex.own, light: Boolean(step.light) });
    countAnswer(ex, ex.at, [["explore", step.id]], ex.own);
    if (!S.meta) return;
    const add = (list, key) => Array.from(new Set((list || []).concat(key)));
    S.meta.exploreMet = add(S.meta.exploreMet, step.id);
    if (ex.own) {
      noteLearned("explore", S.meta.exploreKnown, [step.id]);
      S.meta.exploreKnown = add(S.meta.exploreKnown, step.id);
    }
    eventsApi.record({
      itemId: `explore-${step.id}`,
      category: "explore",
      focus: step.id,
      attempt: 1,
      level: "",
      date: S.plan ? S.plan.date : "",
      round: S.plan && S.plan.round ? S.plan.round : 0,
    });
    store.saveMeta(S.meta);
  }

  // Straight to the reveal, the same one for every guess. Nothing in between: a child tapped 下一題
  // there and missed it (TY, 2026-12-24).
  function exReveal(guess) {
    const { ex, step } = currentEx();
    ex.own = exploreApi.isRight(step, guess);
    exKeep(ex, step);
    if (ex.own) giveCoins(1);
    if (ex.own) chime("right");
    else holdNext(ex);
    const lead = ex.own ? [] : missed(true, []);
    if (!ex.own && step.ends) exPlayEnd(ex, step, guess, lead, true);
    else exPlayReveal(ex, step, lead);
  }

  // 寵物救援隊: what happens with another tool. then: the child just picked it, so the right one follows by itself
  // and 下一題 waits for both. Otherwise it was asked for with a small button on the page of the explanation.
  function exPlayEnd(ex, step, tool, lead, then) {
    ex.phase = "reveal";
    ex.end = tool;
    ex.endThen = Boolean(then);
    ex.told = false;
    ex.since = Date.now();
    ex.ticket += 1;
    const ticket = ex.ticket;
    const lines = (lead || []).concat(step.ends[tool]);
    const all = lines.length + (then ? exploreApi.revealLines(step, false).length : 0);
    const mine = () => S.route === "explore-play" && S.ex === ex && ex.ticket === ticket;
    holdStep(ex, 0);
    render();
    Promise.resolve(speech.speakSeq(lines, (part) => { if (mine()) holdStep(ex, (part + 1) / all); })).then(() => {
      // Time to see the drawing, also with the sound off.
      if (then) setTimeout(() => { if (mine()) exPlayReveal(ex, step, [], lines.length); }, Math.max(600, EX_END_LEAST - (Date.now() - ex.since)));
    });
  }

  // The small pictures of the tools: watch how it ends with this one.
  function exTool(tool) {
    const cur = currentEx();
    if (!cur || !cur.step || !cur.step.ends || cur.ex.phase !== "reveal" || cur.ex.held) return;
    if (!cur.step.cards.includes(tool)) return;
    speech.cancel();
    speech.unlock();
    if (tool === cur.step.right) exPlayReveal(cur.ex, cur.step);
    else exPlayEnd(cur.ex, cur.step, tool);
  }

  // before: how many lines were said already (exPlayEnd), for the filling of 下一題.
  // It stays until the child taps ➡️ (TY, 2026-12-24: 「不要自己跳下一題 因為會來不及看完」). Once all is
  // said the arrow bounces; the class is added by hand, since a render would start the drawing over.
  function exPlayReveal(ex, step, lead, before) {
    const past = before || 0;
    ex.phase = "reveal";
    ex.end = "";
    ex.told = false;
    ex.since = Date.now();
    ex.ticket += 1;
    const ticket = ex.ticket;
    const lines = (lead || []).concat(exploreApi.revealLines(step, ex.own));
    holdStep(ex, past / (past + lines.length));
    render();
    Promise.resolve(speech.speakSeq(lines, (part) => holdStep(ex, (past + part + 1) / (past + lines.length)))).then(() => {
      if (S.route !== "explore-play" || S.ex !== ex || ex.ticket !== ticket) return;
      freeNext(ex);
      ex.told = true;
      const next = document.querySelector(".ex-go");
      if (next) next.classList.add("told");
    });
  }

  function exGuess(value) {
    const cur = currentEx();
    if (!cur || !cur.step || cur.ex.phase !== "guess" || cur.step.order || !cur.step.cards.includes(value)) return;
    speech.cancel();
    speech.unlock();
    exReveal(value);
  }

  // 排排看: a tapped picture goes to the next place, a placed one can be taken back.
  function exPlace(value) {
    const cur = currentEx();
    if (!cur || !cur.step || !cur.step.order || cur.ex.phase !== "guess") return;
    const { ex, step } = cur;
    if (!step.cards.includes(value) || ex.placed.includes(value)) return;
    speech.cancel();
    speech.unlock();
    ex.placed.push(value);
    if (ex.placed.length === step.order.length) {
      exReveal(ex.placed);
      return;
    }
    render();
    chime("try");
  }

  function exTake(index) {
    const cur = currentEx();
    if (!cur || !cur.step || !cur.step.order || cur.ex.phase !== "guess") return;
    if (!(index >= cur.step.given) || index >= cur.ex.placed.length) return;
    speech.cancel();
    cur.ex.placed.splice(index, 1);
    render();
  }

  // The question again, or the reveal again from its start.
  function exAgain() {
    const cur = currentEx();
    if (!cur || !cur.step) return;
    const { ex, step } = cur;
    if (ex.phase === "done") return;
    speech.cancel();
    speech.unlock();
    if (ex.phase === "reveal" && ex.end) exPlayEnd(ex, step, ex.end, [], ex.endThen);
    else if (ex.phase === "reveal") exPlayReveal(ex, step);
    else exAsk(ex, step);
  }

  function exNext() {
    const cur = currentEx();
    if (!cur || Date.now() - cur.ex.since < EX_DOUBLE_TAP) return;
    if (skipHeld("explore", cur.ex, cur.step)) return;
    speech.cancel();
    speech.unlock();
    cur.ex.at += 1;
    runExStep();
  }

  function finishEx() {
    const cur = currentEx();
    if (!cur) return;
    const { ex } = cur;
    ex.phase = "done";
    // Questions that were skipped do not count, and a round with hardly any guesses says nothing
    // about the level.
    if (ex.log.length >= 3) {
      S.meta.exploreRounds = exploreApi.addRound(S.meta.exploreRounds, exploreApi.roundScore(ex.log, ex.round.level));
      if (exAuto()) S.meta.exploreAuto = exploreApi.nextAutoLevel(ex.round.level, S.meta.exploreRounds);
      store.saveMeta(S.meta);
    }
    S.stampNew = "";
    if (ex.log.length) { giveCoins(3); unitDone("explore"); }
    render();
    chime("task");
    speech.speak(withStamp(exploreApi.LINES.done));
  }

  function exPet() {
    return `pets/${currentPet().id}-happy`;
  }

  const exThumb = (id) => {
    const row = exploreApi.byId(id);
    return exploreArt.guess(id, row.right || row.order[row.order.length - 1], exploreApi.sizeOf({ layout: row.layout, cards: row.guesses || row.order }));
  };

  const exPic = (id, name, size) => `<span class="ex-pic">${exploreArt.guess(id, name, size)}</span>`;

  // The places of 排排看 and the pictures still waiting.
  function exOrder(step, ex) {
    const waiting = step.cards.filter((name) => !ex.placed.includes(name));
    return `
      <div class="ex-slots n${step.order.length}">${step.order.map((_, index) => {
        const name = ex.placed[index];
        return name
          ? `<button type="button" class="ex-slot on" data-act="ex-take" data-value="${index}" aria-label="第 ${index + 1} 個，點一下拿回來"${index < step.given ? " disabled" : ""}><b>${index + 1}</b>${exploreArt.guess(step.id, name, "order")}</button>`
          : `<span class="ex-slot${index === ex.placed.length ? " next" : ""}"><b>${index + 1}</b></span>`;
      }).join("")}</div>
      <div class="ex-cards ex-order n${step.cards.length}">${step.cards.map((name) => (waiting.includes(name)
        ? `<button type="button" class="ex-card" data-act="ex-place" data-value="${name}" aria-label="${esc(exploreApi.SAYS[step.id][name])}，放到第 ${ex.placed.length + 1} 個">${exPic(step.id, name, "order")}</button>`
        : `<span class="ex-card used"></span>`)).join("")}</div>`;
  }

  function exBody(step, ex) {
    if (step.order) return exOrder(step, ex);
    const size = exploreApi.sizeOf(step);
    const scene = exploreArt.stage(step.id, exPet(), step);
    // 聽聲音: the whole scene is the play button, a big triangle beside an ear.
    const heard = step.sound ? `<button type="button" class="ex-scene ex-play" data-act="ex-sound" aria-label="再聽一次聲音">${scene}</button>` : "";
    return `${heard || (scene ? `<div class="ex-scene${size === "map" ? " ex-town" : ""}">${scene}</div>` : "")}
      <div class="ex-cards ex-${size} n${step.cards.length}">${step.cards.map((name, index) => `
        <button type="button" class="ex-card" data-act="ex-guess" data-value="${name}" aria-label="${index + 1}，${esc(exploreApi.SAYS[step.id][name])}"><b class="ex-no">${index + 1}</b>${exPic(step.id, name, size)}</button>`).join("")}</div>`;
  }

  const exRevealArt = (step, pet, end) => `<div class="ex-scene ex-reveal">${exploreArt.reveal(step.id, pet, step, end)}</div>`;

  // 寵物救援隊: every tool once more, small, with a play mark. The one that is shown has the orange frame.
  function exTools(step, ex) {
    const now = ex.end || step.right;
    return `<div class="ex-tools${ex.held ? " waits" : ""}">${step.cards.map((name) => `<button type="button" class="ex-tool${name === now ? " on" : ""}" data-act="ex-tool" data-value="${name}" aria-label="看${esc(exploreApi.SAYS[step.id][name])}會怎麼樣">${exPic(step.id, name, "three")}<i class="ex-tool-play" aria-hidden="true"></i></button>`).join("")}</div>`;
  }

  function renderExplorePlay() {
    const cur = currentEx();
    if (!cur) return renderHome();
    const { ex, step } = cur;
    if (ex.phase === "done" || !step) {
      return `
        <div data-screen="explore-play" class="view zy ex" data-phase="done">
          ${confetti()}
          <div class="mt-done" aria-hidden="true">${icons.svg("explore")}</div>
          <p class="lead">${esc(exploreApi.LINES.done)}</p>
          <div class="ex-found" aria-hidden="true">${ex.log.map((row) => `<span class="ex-mini on">${exThumb(row.id)}</span>`).join("")}</div>
          ${stampRow()}
          <button type="button" class="btn btn-primary" data-act="ex-open">${againLabel("explore")}</button>
          <button type="button" class="btn btn-ghost" data-act="home">${ico("🏠", "回首頁")}</button>
        </div>
      `;
    }
    const shown = ex.phase === "reveal";
    const again = `<button type="button" class="btn btn-ghost" data-act="ex-again">${shown ? ico("🔁", "再看一次") : ico("🔊", "再聽一次")}</button>`;
    const next = `<button type="button" class="btn ${shown ? `btn-primary ex-go${ex.told ? " told" : ""}` : "btn-ghost"} zy-skip${waitsCls(ex)}" data-act="ex-next"${waitsAttr(ex)}>${ico("➡️", "下一題")}</button>`;
    return `
      <div data-screen="explore-play" class="view zy ex${step.ends ? " ex-rescue" : step.why.length > 30 ? " ex-long" : ""}" data-phase="${esc(ex.phase)}" data-id="${esc(step.id)}">
        <p class="ex-ask${shown ? " ex-now" : ""}">${esc(!shown ? step.ask : ex.end ? `用${exploreApi.SAYS[step.id][ex.end]}…` : step.now)}</p>
        ${shown ? `
        ${exRevealArt(step, exPet(), ex.end)}
        ${step.ends ? exTools(step, ex) : ""}
        <div class="ex-why">${step.ends ? "" : `<img src="img/${exPet()}.webp" alt="" draggable="false">`}<p>${esc(ex.end ? step.ends[ex.end] : step.why)}</p></div>
        ${ex.own && !ex.end ? confetti() : ""}` : exBody(step, ex)}
        <div class="btn-row zy-row${shown ? " zy-row-go ex-row-go" : ""}">${again}${next}</div>
      </div>
    `;
  }

  // 家長 → 看全部字卡 → 探險: every question; the ones the child has seen are bright, and each opens
  // its reveal.
  function openExploreList() {
    speech.stopListen();
    speech.cancel();
    S.ex = null;
    S.exLook = null;
    S.route = "explore";
    render();
  }

  function renderExplore() {
    const met = (S.meta && S.meta.exploreMet) || [];
    const row = S.exLook ? exploreApi.byId(S.exLook) : null;
    return `
      <div data-screen="explore" class="view en-list ex-list">
        <h1>小小探險家</h1>
        <p class="whisper">點一張看答案。有顏色的是玩過的。</p>
        ${cardsBack()}
        <div class="ex-shelf">${exploreApi.QUESTIONS.map((item) => `
          <button type="button" class="ex-mini${met.includes(item.id) ? " on" : ""}" data-act="ex-look" data-key="${item.id}" aria-label="${esc(item.name)}">${exThumb(item.id)}<small>${esc(item.name)}</small></button>`).join("")}
        </div>
        <p class="tw-credit">${esc(exploreApi.CREDIT)}</p>
      </div>
      ${row ? `
      <div class="overlay">
        <div class="sheet en-look ex ex-look" role="dialog" aria-label="${esc(row.name)}">
          <p class="ex-ask">${esc(row.say)}</p>
          ${exRevealArt({ id: row.id }, exPet())}
          <p class="ex-look-why"><b>${esc(row.now)}</b>${esc(row.why)}</p>
          <div class="buy-btns">
            <button type="button" class="en-look-hear ex-look-hear" data-act="ex-look-hear" aria-label="再看一次">${icons.svg("replay")}<span>再看一次</span></button>
            <button type="button" class="buy-no" data-act="ex-look-close" aria-label="關起來">${BUY_NO}<span>關起來</span></button>
          </div>
        </div>
      </div>` : ""}
    `;
  }

  function exLook(key) {
    if (!exploreApi.byId(key)) return;
    S.exLook = key;
    render();
    speech.cancel();
    speech.unlock();
    const row = exploreApi.byId(key);
    speech.speakSeq([row.say, row.now, row.why].concat(exploreApi.soundOf(row) || []));
  }

  function renderStory() {
    const story = data.storiesById[S.storyId];
    if (!story) return renderStories();
    const page = story.pages[S.storyPage];
    const last = S.storyPage >= story.pages.length - 1;
    return `
      <div data-screen="story" class="view">
        <p class="whisper">${esc(story.title)}　${S.storyPage + 1} / ${story.pages.length}</p>
        <section class="story-page">
          ${stage(page.emoji, "#F8E3B0")}
          <p class="story-line">${esc(page.text)}</p>
          <button type="button" class="btn btn-ghost" data-act="replay-story">再聽一次</button>
          <button type="button" class="btn btn-primary" data-act="${last ? "stories" : "story-next"}">${last ? "聽完了" : "下一頁"}</button>
        </section>
      </div>
    `;
  }

  function focusLabel(id) {
    const item = ((window.BOBO.patterns && window.BOBO.patterns.focuses) || []).find((focus) => focus.id === id);
    return item ? item.name : id;
  }

  // ---------- 沒答對的題目 ----------
  // TY, 2026-12-28: 「沒答對的題目只有說話練習」. The questions of the last 7 days that were not right at the first
  // answer, of every subject. 說話練習's come from 練習紀錄, with what the phone heard; the others from js/score.js,
  // which keeps the kind of a 數學 question and the symbol or word of the rest, not how it was asked.
  const itemsFrom = () => scoreApi.plus(daily.taipeiToday(), 1 - scoreApi.ITEM_DAYS);

  // What was asked, for a parent who was not there: the word to say, or the question and its answer.
  function askedOf(area, id, other) {
    if (area === "articulation") return (data.wordsById[id] || {}).text || other;
    const item = area === "comprehension" ? data.comprehensionById[id] : data.expressionById[id];
    if (!item) return other;
    const answer = area === "comprehension" ? item.answer : /^(這是|你看到)什麼/.test(item.speak || "") ? item.keyword : "";
    return `${item.speak || ""}${answer ? `（${answer}）` : ""}` || other;
  }

  const heardOf = (text) => (text ? `聽到「${esc(text)}」` : "");
  const tiny = (label, attrs) => `<button type="button" class="btn btn-tiny" ${attrs}>${label}</button>`;

  function missesOf(missed) {
    const lists = Object.assign({}, missed, { say: reportApi.misses(store.loadHistory(), data, itemsFrom(), judgeApi) });
    return scoreApi.SUBJECTS.map((subject) => ({
      subject,
      rows: lists[subject].map((row) => (subject === "say" ? {
        name: askedOf(row.area, row.itemId, row.target),
        note: `${heardOf(row.heard)}${row.pattern ? ` ${esc(row.pattern)}` : ""}`,
        count: row.count,
        button: row.focus ? tiny(`多練 ${esc(focusLabel(row.focus))}`, `data-act="focus-miss" data-id="${esc(row.focus)}"`) : "",
      } : missedCard(subject, row))).filter((row) => row.name),
    })).filter((one) => one.rows.length);
  }

  function missedCard(subject, { id, count }) {
    const name = scoreName(subject, id);
    const row = { name, note: "", count, button: "" };
    if (subject === "explore") {
      const one = exploreApi.byId(id);
      if (one) Object.assign(row, { name: one.ask || name, note: one.right && exploreApi.SAYS[id] ? `答案：${esc(exploreApi.SAYS[id][one.right])}` : "" });
    }
    if (subject === "taigi" && name) row.name = `聽台語，找${name}`;
    if (name && subject !== "zhuyin" && !(subject === "math" && id === "0")) row.button = tiny("看", `data-act="miss-look" data-unit="${subject}" data-id="${esc(id)}" aria-label="看${esc(name)}"`);
    return row;
  }

  const MISS_ROWS = 5; // of each subject, until a tap shows them all
  function renderMisses(groups) {
    return groups.map(({ subject, rows }) => {
      const all = Boolean(S.folds && S.folds[`miss-${subject}`]);
      return `
        <h3 class="miss-of"><span class="score-ico u-${subject}">${icons.svg(UNIT_LOOK[subject].icon)}</span>${UNIT_LOOK[subject].name}<small>${rows.length} ${subject === "math" ? "種題型" : "題"}</small></h3>
        ${(all ? rows : rows.slice(0, MISS_ROWS)).map((row) => `
          <div class="score-miss"><p><b>${esc(row.name)}</b>${row.count > 1 ? ` <i>${row.count} 次</i>` : ""}${row.note ? `<small>${row.note}</small>` : ""}</p>${row.button}</div>`).join("")}
        ${rows.length > MISS_ROWS ? tiny(all ? "收起來" : `還有 ${rows.length - MISS_ROWS} ${subject === "math" ? "種" : "題"}`, `data-act="fold" data-id="miss-${subject}"`) : ""}`;
    }).join("") || `<p class="whisper">最近 7 天沒有紀錄。</p>`;
  }

  // 看: the card of that question, over its page. Closed, it is 孩子的表現 again, where it was.
  function missLook(unit, id) {
    const from = window.scrollY;
    openCards(unit);
    S.lookFrom = from;
    if (unit === "math") mtLook(id);
    else if (unit === "explore") exLook(id);
    else if (unit === "english") enLook(id);
    else if (unit === "taigi") twLook(taigiApi.DECK_ORDER.find((name) => taigiApi.item(name, id)), id);
  }

  function lookClose(which) {
    const from = S.lookFrom;
    S[which] = null;
    S.lookFrom = null;
    speech.cancel();
    if (!Number.isFinite(from)) { render(); return; }
    askParent();
    window.scrollTo(0, from);
  }

  // The note at the bottom stands only here, for the parent, and names no one profession (TY, 2026-12-29:
  // 「為什麼只針對語言治療師 看起來很針對」).
  function renderParent() {
    const tab = flowApi.parentTab(S.meta.parentTab);
    return `
      <div data-screen="parent" data-parent-tab="${tab}" class="view">
        <h1>家長角落</h1>
        <div class="seg" role="tablist" aria-label="家長角落">
          <button type="button" class="seg-btn ${tab === "report" ? "on" : ""}" data-act="parent-tab" data-id="report" role="tab" aria-selected="${tab === "report" ? "true" : "false"}">${icons.svg("chart")}孩子的表現</button>
          <button type="button" class="seg-btn ${tab === "settings" ? "on" : ""}" data-act="parent-tab" data-id="settings" role="tab" aria-selected="${tab === "settings" ? "true" : "false"}">${icons.svg("gear")}設定</button>
        </div>
        ${tab === "settings" ? renderParentSettings() : renderParentReport()}
        <p class="disclaimer">${esc(data.disclaimer)}</p>
      </div>
    `;
  }

  // The home buttons of the units go straight into a round (TY, 2026-12-24: 「按了單元鈕後，
  // 台語不需要這頁，可以直接開始，因為其實不需要選」, then 「照你建議的做」 for all four). The page
  // with a unit's cards is opened from 家長 → 孩子的表現.
  const CARD_PAGES = scoreApi.SUBJECTS.filter((id) => id !== "say");
  function openCards(unit) {
    S.lookFrom = null;
    ({ zhuyin: openZhuyinList, english: openEnglishList, taigi: openTaigiList, math: openMathList, explore: openExploreList }[unit] || goHome)();
  }
  const cardsBack = () => `<button type="button" class="btn btn-ghost cards-back" data-act="parent">回家長</button>`;

  // 家長角落 → 孩子的表現 (TY, 2026-12-26: 「主要kpi重新思考」, 「每一科的進步」, 「表現我想知道的是 答題正確率」,
  // 「順序和首頁一樣順序」): this week and, beside it, all
  // from the first day (TY, 2026-12-28: 「我想知道這週和累積」). One row for each subject with how many of the
  // questions were right at the first answer (js/score.js); a tap opens the levels.
  const LEVEL_OF_NOW = {
    say: () => Number(S.meta.speakLevel) || Number(S.plan.level) || 1,
    math: mtLevel,
    explore: exLevel,
    zhuyin: zyLevel,
    english: enLevel,
    taigi: twLevel,
  };

  // What a miss or a newly known one is called: ㄅ, 狗, 蘋果, 照鏡子. "" for a mark that is not a question.
  function scoreName(subject, id) {
    if (subject === "math") {
      const idea = mathApi.IDEAS.find((row) => row.key === id);
      return idea ? idea.name : /^\d+$/.test(id) ? `數字 ${id}` : "";
    }
    if (subject === "explore") return (exploreApi.byId(id) || { name: "" }).name;
    if (subject === "taigi") {
      const deck = taigiApi.DECK_ORDER.find((name) => taigiApi.item(name, id));
      return deck ? taigiApi.item(deck, id).hua : "";
    }
    return id;
  }

  const count = (list, pool) => (Array.isArray(list) ? list : []).filter((item) => pool.includes(item)).length;

  // From the day the child began, not only this week.
  function soFar(subject) {
    const meta = S.meta;
    if (subject === "zhuyin") {
      const syms = zhuyinApi.SYMBOLS.map((row) => row.sym);
      return `會說 ${count(meta.zhuyinKnown, syms)} / ${syms.length} 個注音`;
    }
    if (subject === "english") return `認識 ${count(meta.englishMet, englishApi.WORD_SYMS)} / ${englishApi.WORD_SYMS.length} 個單字、${count(meta.englishMet, englishApi.LETTERS)} / ${englishApi.LETTERS.length} 字母`;
    if (subject === "taigi") {
      const decks = taigiApi.cleanProgress(meta.taigi);
      const sum = (of) => taigiApi.DECK_ORDER.reduce((all, deck) => all + of(deck).length, 0);
      return `學過 ${sum((deck) => decks[deck])} / ${sum((deck) => taigiApi.DECKS[deck].items)} 個詞`;
    }
    if (subject === "math") return `答對過 ${count(meta.mathKnown, mathApi.KEYS)} / ${mathApi.KEYS.length} 種題目`;
    if (subject === "explore") return `答對過 ${count(meta.exploreKnown, exploreApi.KEYS)} / ${exploreApi.KEYS.length} 題`;
    return "";
  }

  // A rate with how many questions it is of. From a few questions there is no percentage.
  function rateCell(row) {
    if (!row.n) return `<span class="score-rate none">未作答</span>`;
    if (row.n < scoreApi.ENOUGH) return `<span class="score-rate"><b class="few">${row.r} / ${row.n}</b><small>題數不足</small></span>`;
    return `<span class="score-rate"><b>${scoreApi.percent(row)}%</b><small>${row.r} / ${row.n}</small></span>`;
  }

  function scoreRow(subject, report) {
    const look = UNIT_LOOK[subject];
    const [now, last, all] = ["now", "last", "all"].map((name) => report[name].subjects[subject]);
    const level = LEVEL_OF_NOW[subject]();
    const before = Math.max(0, ...[1, 2, 3].filter((lv) => last.levels[lv].n));
    const up = last.n >= scoreApi.ENOUGH && level > before;
    const name = LEVEL_NAMES[level] || "";
    const open = Boolean(S.folds && S.folds[`score-${subject}`]);
    return `
      <div class="fold score${open ? " open" : ""}" data-fold="score-${subject}">
        <button type="button" class="fold-head" data-act="fold" data-id="score-${subject}" aria-expanded="${open}">
          <span class="score-ico u-${subject}">${icons.svg(look.icon)}</span>
          <span class="score-name"><b>${look.name}</b><small>${up ? `<em>升${name}</em>` : name}</small></span>
          ${rateCell(now)}${rateCell(all)}<i aria-hidden="true"></i>
        </button>
        ${open ? `<div class="fold-body">${scoreBody(subject, now, all, up)}</div>` : ""}
      </div>`;
  }

  function scoreBody(subject, now, all, up) {
    const say = subject === "say";
    const fresh = say ? reportApi.firstTime(store.loadHistory(), scoreApi.monday(daily.taipeiToday())) : now.fresh.map((id) => scoreName(subject, id)).filter(Boolean);
    const title = say ? "本週第一次就說對" : subject === "math" || subject === "explore" ? "本週新答對" : "本週新學會";
    const total = soFar(subject);
    return `
      ${[1, 2, 3].map((lv) => `<div class="score-lv"><b>${LEVEL_NAMES[lv]}</b>${rateCell(now.levels[lv])}${rateCell(all.levels[lv])}</div>`).join("")}
      ${up ? `<p class="whisper">難度剛提升，正確率暫時下降屬正常現象。</p>` : ""}
      ${subject === "taigi" ? `<p class="whisper">僅計算聽台語選圖的題目。</p>` : ""}
      ${fresh.length ? `<h3>${title}</h3><div class="score-chips">${fresh.slice(0, 3).map((name) => `<span>${esc(name)}</span>`).join("")}${fresh.length > 3 ? `<span>還有 ${fresh.length - 3} 個</span>` : ""}</div>` : ""}
      ${total ? `<p class="whisper">${total}</p>` : ""}
    `;
  }

  function renderParentReport() {
    const me = store.activeProfile();
    const today = daily.taipeiToday();
    const t = timeNow();
    const report = scoreApi.report(S.rewards.score, Object.assign({}, S.rewards.playTime, t ? { [t.day]: t.total } : {}), today);
    const { now, last, all } = report;
    const since = report.since ? `，${report.since.slice(5).split("-").map(Number).join("/")} 起` : "";
    const missed = missesOf(report.missed);
    const played = last.days > 0;
    return `
      <section class="card score-top">
        <h2>${esc(kidLabel(me))}本週</h2>
        <div>
          <p><b>${now.spoke}</b> 次開口<small>累積 ${all.spoke} 次</small></p>
          <p><b>${now.days}</b> 天，${now.minutes} 分鐘${played ? `<small>上週 ${last.days} 天，${last.minutes} 分鐘</small>` : ""}</p>
        </div>
      </section>
      <h2 class="fold-group">各科正確率<small>以第一次作答計算${since}</small></h2>
      <div class="folds" data-scores>
        <div class="score-cols" aria-hidden="true"><span>本週</span><span>累積</span></div>
        ${scoreApi.SUBJECTS.map((id) => scoreRow(id, report)).join("")}
      </div>
      <h2 class="fold-group">其他<small>最近 7 天</small></h2>
      <div class="folds">
        ${fold("missed", "答錯的題目", `${missed.reduce((sum, one) => sum + one.rows.length, 0)} 題`, () => renderMisses(missed))}
        ${fold("records", "說話練習紀錄", `${sayRecords().length} 題`, renderRecords)}
        ${fold("cards", "全部字卡", "", () => `
        <div class="filters unit-cards">${CARD_PAGES.map((id) => `<button type="button" class="chip" data-act="unit-cards" data-id="${id}">${UNIT_LOOK[id].name}</button>`).join("")}</div>`)}
      </div>
    `;
  }

  // 家長角落 → 設定 (TY, 2026-12-26: 「家長角落要把比較重要的往前 像是家庭碼 修改名字」, 「家庭碼預設打開」,
  // 「拉到最上面」): 家庭碼 and 使用時間 are open, every other setting is one row that says how it is set
  // now and opens with a tap. S.folds holds the open ones until the parent leaves.
  function fold(id, title, now, body) {
    const open = Boolean(S.folds && S.folds[id]);
    return `
      <div class="fold${open ? " open" : ""}" data-fold="${id}">
        <button type="button" class="fold-head" data-act="fold" data-id="${id}" aria-expanded="${open}"><b>${title}</b><span>${now}</span><i aria-hidden="true"></i></button>
        ${open ? `<div class="fold-body">${body()}</div>` : ""}
      </div>`;
  }

  // One line for each child, with the button that changes the name beside it (TY, 2026-12-26: 「孩子的那個
  // 看不出能改名字」). S.naming is the child whose name is being typed.
  const PENCIL = `<svg class="pencil" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="#f6c453" stroke="#6b4a3a" stroke-width="2" stroke-linejoin="round"/><path d="M4 20l1-5 4 4z" fill="#fff3dc" stroke="#6b4a3a" stroke-width="2" stroke-linejoin="round"/></svg>`;
  function renderKids(kids) {
    const now = store.activeProfile();
    return `
      <section class="card kids-card">
        <h2>孩子</h2>
        ${kids.map((kid) => S.naming === kid.id ? `
          <div class="kid-edit" data-kid="${esc(kid.id)}">
            <div class="profile-row">
              ${kidFace(kid)}
              <input data-rename="${esc(kid.id)}" maxlength="6" value="${hasName(kid) ? esc(kid.name) : ""}" placeholder="綽號" aria-label="小朋友的綽號">
              <button type="button" class="btn btn-tiny kid-save" data-act="rename-profile" data-id="${esc(kid.id)}">儲存</button>
            </div>
            <div class="fam-links">
              <button type="button" class="btn btn-tiny" data-act="name-cancel">取消</button>
              <button type="button" class="btn btn-tiny" data-act="ask-delete" data-id="${esc(kid.id)}">刪除這位孩子</button>
            </div>
          </div>` : `
          <div class="kid-row" data-kid="${esc(kid.id)}">
            ${kidFace(kid)}
            <b>${esc(kidLabel(kid))}</b>
            ${kids.length > 1 && now && now.id === kid.id ? "<small>使用中</small>" : ""}
            <button type="button" class="btn btn-tiny" data-act="name-kid" data-id="${esc(kid.id)}">${PENCIL}修改綽號</button>
          </div>`).join("")}
        ${kids.length < store.MAX_PROFILES ? `<button type="button" class="btn btn-tiny kid-add" data-act="add-profile" data-back="parent">＋ 新增孩子</button>` : `<p class="whisper">最多可新增 4 位孩子。</p>`}
      </section>
    `;
  }

  function renderParentSettings() {
    const kids = store.listProfiles();
    const me = store.activeProfile();
    const picked = ["listenLevel", "speakLevel", "zhuyinLevelPick", "englishLevelPick", "taigiLevelPick", "mathLevelPick", "exploreLevelPick"].filter((key) => Number(S.meta[key]) > 0).length;
    return `
      ${S.memory ? `<p class="banner">此瀏覽器無法儲存資料，關閉頁面後紀錄會消失。</p>` : ""}
      ${renderFamilySync()}
      ${renderKids(kids)}
      <h2 class="fold-group">${esc(kidLabel(me))}的設定${kids.length > 1 ? "<small>設定其他孩子，請先在首頁切換</small>" : ""}</h2>
      ${renderTimeSettings()}
      <div class="folds">
        ${fold("levels", "題目難度", picked ? `${picked} 項自訂` : "自動", renderLevelSettings)}
        ${fold("focus", "加強發音", S.meta.focusMode === "pick" && S.meta.focusSounds.length ? `已選 ${S.meta.focusSounds.length} 個` : "自動", () => `
        <p>「跟我說」會以選取的音出題。未選取時，依孩子較常說錯的音出題。</p>
        ${S.plan.tasks.some((task) => task.done || task.cursor) ? `<p>今日已開始練習，變更將從明天起套用。</p>` : ""}
        <button type="button" class="chip ${S.meta.focusMode !== "pick" ? "on" : ""}" data-act="focus-auto">自動</button>
        <div class="focus-grid">
          ${((window.BOBO.patterns && window.BOBO.patterns.focuses) || []).map((item) => `
            <button type="button" class="chip ${S.meta.focusMode === "pick" && S.meta.focusSounds.includes(item.id) ? "on" : ""}" data-act="focus-toggle" data-id="${esc(item.id)}">
              ${esc(item.name)}
              <small>${esc(item.hint)}</small>
            </button>
          `).join("")}
        </div>
        `)}
      </div>
      <h2 class="fold-group">其他</h2>
      <div class="folds">
        ${speech.recognitionSupported() ? fold("mic", "麥克風", micOff() ? "已關閉" : "已開啟", () => (micOff() ? `
        <p>目前說話題為聽示範後自行跟讀。開啟後，會以語音辨識判斷回答。</p>
        <button type="button" class="btn btn-ghost" data-act="mic-on">開啟麥克風</button>
        <p class="whisper">如未出現權限詢問，請到 ${PHONE()}的「設定」允許瀏覽器使用麥克風。</p>` : `
        <p>關閉後，說話題改為聽示範後自行跟讀。</p>
        <button type="button" class="btn btn-ghost" data-act="mic-off">關閉麥克風</button>`)) : ""}
        ${voicesApi.many() ? fold("voice", "中文的聲音", voicesApi.find(voiceNow()).name, renderVoices) : ""}
        ${fold("consent", "匿名使用統計", analyticsApi.consented() ? "已開啟" : "已關閉", renderConsent)}
        ${fold("privacy", "隱私", "", () => `
        <p>不需註冊帳號。</p>
        <p>說話練習使用手機內建的語音辨識，由 Apple 或 Google 將聲音轉成文字，我們不會收到或保存錄音。</p>
        <p>以家庭碼共用的紀錄，會加密後上傳。</p>
        `)}
        ${fold("clear", "清除資料", "", () => `
        <p>清除目前這位孩子的紀錄、金幣和寵物，且無法復原。</p>
        <button type="button" class="btn btn-ghost" data-act="confirm-clear">清除資料</button>
        `)}
      </div>
    `;
  }

  // ---------- 換聲音 ----------
  // The voices are listed in js/voices.js; how one is played is in js/speech.js.
  const voiceNow = () => voicesApi.find(store.readRaw(voicesApi.KEY)).id;

  // The deploy writes its commit into <meta name="app-build">; asking with it gets the list of this
  // build, not a copy the phone kept from an older one.
  function buildTag() {
    const meta = document.querySelector('meta[name="app-build"]');
    const build = (meta && meta.getAttribute("content")) || "dev";
    return build === "dev" ? "" : `?v=${build}`;
  }

  // Asked again when the phone is back on the network or on the screen: a list that has come is kept.
  function useVoice() {
    const id = voiceNow();
    return speech.setVoice(id, voicesApi.dirOf(id), buildTag()).then((ok) => {
      if (ok && voicesApi.dirOf(id)) speech.warm(petsApi.homeNames);
      return ok;
    });
  }

  function pickVoice(id) {
    store.writeRaw(voicesApi.KEY, voicesApi.find(id).id);
    speech.cancel();
    const shown = () => { if (S.route === "parent" && !typingNow()) render(); };
    useVoice().then(shown);
    shown();
  }

  function renderVoices() {
    const now = voiceNow();
    const { state } = speech.pickedVoice();
    return `
        <div role="radiogroup" aria-label="中文的聲音">
        ${voicesApi.LIST.map(({ id, name, note }) => `
          <div class="voice-row${id === now ? " on" : ""}">
            <button type="button" class="voice-pick" data-act="voice-pick" data-id="${esc(id)}" role="radio" aria-checked="${id === now}"><i aria-hidden="true"></i><span><b>${esc(name)}</b>${note ? `<small>${esc(note)}</small>` : ""}</span></button>
            <button type="button" class="btn btn-tiny" data-act="voice-hear" data-id="${esc(id)}" aria-label="聽聽看${esc(name)}">${icons.svg("speaker")}聽聽看</button>
          </div>`).join("")}
        </div>
        ${state === "failed" ? `<p class="whisper">這個聲音還沒載入，先用${esc(voicesApi.LIST[0].name)}。連上網路再按一次。</p>` : ""}
        <p class="whisper">只換這支手機。注音、慢慢說、台語和英文不變，沒錄到的句子由${esc(voicesApi.LIST[0].name)}念。</p>`;
  }

  // 聽聽看 loads one small file, not the voice.
  function hearVoice(id) {
    const dir = voicesApi.dirOf(id);
    const own = dir ? { src: `${dir}sample.mp3${buildTag()}` } : speech.planUtterance(voicesApi.SAMPLE).clips[0];
    if (own && own.src) speech.playSample(own.src);
  }

  // ---------- 說話練習的紀錄 ----------
  // TY, 2026-12-28: 「好朋友有點廢 整個設計太冗長」. A line for each question: what was asked, what the phone
  // heard, right or not. The day is said once. 怎麼幫 is there for a question that was not right.
  const sayRecords = () => store.loadHistory().filter((row) => reportApi.rowDate(row) >= itemsFrom());

  const RECORD_ROWS = 20; // until a tap shows them all
  function renderRecords() {
    const rows = sayRecords().filter((row) => S.historyFilter === "all" || row.area === S.historyFilter);
    const all = Boolean(S.folds && S.folds["records-all"]);
    let day = "";
    return `
        <div class="filters" role="tablist">
          ${[["all", "全部"], ["articulation", "跟我說"], ["comprehension", "找出來"], ["expression", "說一說"]].map(([id, label]) => `
            <button type="button" class="chip ${S.historyFilter === id ? "on" : ""}" data-act="filter" data-id="${id}">${label}</button>
          `).join("")}
        </div>
        ${(all ? rows : rows.slice(0, RECORD_ROWS)).map((row) => {
          const date = reportApi.rowDate(row);
          const head = date === day ? "" : `<h3 class="say-day">${dayName(date)}</h3>`;
          day = date;
          return head + renderRecord(row);
        }).join("") || `<p class="whisper">最近 7 天沒有紀錄。</p>`}
        ${rows.length > RECORD_ROWS ? tiny(all ? "收起來" : `還有 ${rows.length - RECORD_ROWS} 題`, `data-act="fold" data-id="records-all"`) : ""}`;
  }

  const dayName = (date) => `${date.slice(5).split("-").map(Number).join("/")}（${"日一二三四五六"[new Date(`${date}T00:00:00Z`).getUTCDay()]}）`;

  function renderRecord(row) {
    const right = row.level === "got-it";
    const tries = Number(row.attempts) || 0;
    const said = row.skipped ? "跳過" : right ? (tries ? `第 ${tries + 1} 次答對` : "答對") : row.level === "none" || !row.level ? "未聽到" : "未答對";
    const help = right || said === "未聽到" || row.skipped ? "" : helpLine(row);
    const open = Boolean(help && S.folds && S.folds[`rec-${row.id}`]);
    return `
      <div class="say-row${right ? " ok" : ""}">
        <p><b>${esc(askedOf(row.area, row.itemId, row.target || row.prompt || ""))}</b>${row.recognized ? `<small>${heardOf(row.recognized)}</small>` : ""}</p><span>${said}</span>${help ? tiny("練習方式", `data-act="fold" data-id="rec-${esc(row.id)}" aria-expanded="${open}"`) : ""}
      </div>${open ? help : ""}`;
  }

  // How to help with a question that was not right yet.
  function helpLine(row) {
    const word = row.area === "articulation" ? data.wordsById[row.itemId] : null;
    // Words that start with a vowel (鴨子, 眼鏡) are in no sound group, so they have no group note.
    const group = word && groupById(word.group);
    const item = row.area === "expression" ? data.expressionById[row.itemId] : null;
    const zhuyin = word ? `<span class="help-zhuyin">${esc(judgeApi.wordZhuyin(word))}</span>` : "";
    const told = (word ? [group && group.note, word.note] : [item && item.parent]).filter(Boolean).map(esc).join("<br>");
    return zhuyin || told ? `<p class="help-line">${zhuyin}${zhuyin && told ? "<br>" : ""}${told}</p>` : "";
  }

  function formatWhen(iso) {
    try {
      return new Intl.DateTimeFormat("zh-TW", {
        timeZone: "Asia/Taipei",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(new Date(iso));
    } catch (err) {
      return "";
    }
  }

  function renderConfirmClear() {
    return `
      <div data-screen="confirm-clear" class="view">
        <h1>清除資料？</h1>
        <p class="lead">將清除目前這位孩子的紀錄、金幣和寵物，且無法復原。其他孩子的資料不受影響。</p>
        <button type="button" class="btn btn-ghost" data-act="parent">取消</button>
        <button type="button" class="btn btn-primary" data-act="clear-yes">清除</button>
      </div>
    `;
  }

  function confetti() {
    return `<span class="confetti" aria-hidden="true">${["⭐", "🌟", "✨", "🎉", "💛", "🍃"].map((bit, index) => `<i style="--i:${index}">${bit}</i>`).join("")}</span>`;
  }

  const SESSION_UNIT = { articulation: "say", comprehension: "find", expression: "tell" };
  function countSession(level, heard, over) {
    const item = currentItem();
    const unit = SESSION_UNIT[S.session.kind];
    if (item && unit) countSpoken(S.session, S.session.index, [[unit, item.id]], level, heard, over);
  }

  function showFeedback(result, path) {
    S.session.judge = result;
    S.session.heard = result.heard || S.session.heard || "";
    S.session.phase = "feedback";
    if (path) S.session.recognitionPath = path;
    markEffort(result.level === "got-it");
    upsertRecord({
      recognized: S.session.heard,
      level: result.level,
      childFeedback: result.child,
      parentHint: result.parentHint,
      parentMark: null,
      recognitionPath: S.session.recognitionPath,
      skipped: false,
    });
    if (result.level === "got-it") {
      const spoken = currentItem() && currentItem().text;
      const food = petsApi.foods.find((item) => item.text === spoken);
      if (food) {
        S.rewards.basket = petsApi.addFood(S.rewards.basket, food.id, 1);
        store.saveRewards(S.rewards);
      }
    }
    const coinGain = capsuleApi.coinsFor(result.level, S.session.attempts, S.session.effortCoins || 0);
    if (coinGain && result.level !== "got-it") S.session.effortCoins = (S.session.effortCoins || 0) + 1;
    if (coinGain) giveCoins(coinGain);
    if (result.level !== "got-it" && !result.keepAttempt) {
      S.session.attempts = (S.session.attempts || 0) + 1;
    }
    const step = result.over ? { then: "advance", effort: false } : flowApi.selfPacedStep(result.level, S.session.attempts, {
      reason: result.reason,
      canListen: canListenAgain(),
    });
    S.session.selfStep = step;
    // 找出來: a child who said nothing has seen the picture now, so the next answer is not a first try.
    countSession(result.level, result.heard || result.helped, step.then === "advance");
    render();
    chime(result.level === "got-it" ? "got" : "try");
    runSelfStep(step.effort ? flowApi.EFFORT : result.child);
  }

  // The child can be listened to again without anyone tapping.
  function canListenAgain() {
    return Boolean(S.session)
      && canHear()
      && !S.autoBlocked;
  }

  // Say the feedback line, then carry the child on by themselves: next item after a success
  // or after the last try, or the model line and another listen after a miss. Any tap cancels.
  function runSelfStep(line) {
    const sess = S.session;
    if (!sess) return;
    const step = sess.selfStep || { then: "wait" };
    cancelAutoListen();
    // The page of the question stays through a miss, so the ear does too.
    if (sess.kind === "comprehension" && step.then === "retry") setMic("ask");
    const ticket = promptTicket;
    const index = sess.index;
    const played = speech.speak(line);
    const still = () => ticket === promptTicket
      && S.route === "session"
      && S.session === sess
      && sess.index === index
      && sess.phase === "feedback"
      && !S.restAsk
      && document.visibilityState !== "hidden";
    if (step.then === "wait") {
      const model = spokenPrompt();
      if (sess.judge && sess.judge.level !== "got-it" && model && model !== line) {
        // Only once the line is over: it can be five seconds long (「現在聽不到麥克風。…」).
        clearTimeout(modelTimer);
        Promise.resolve(played).then(() => {
          if (!still()) return;
          modelTimer = setTimeout(() => {
            modelTimer = null;
            if (still()) speech.speak(model);
          }, SELF_RETRY_DELAY);
        });
      }
      return;
    }
    const go = () => {
      if (!still()) return;
      if (step.then === "advance") advance();
      else enterPrompt(true, true);
    };
    const delay = step.then === "advance" ? SELF_ADVANCE_DELAY : SELF_RETRY_DELAY;
    // Wait for the line to end (finished or not), so a missing clip never leaves the child stuck.
    Promise.resolve(played).then(() => {
      if (!still()) return;
      autoTimer = setTimeout(() => {
        autoTimer = null;
        go();
      }, delay);
    });
  }

  // 找出來: a child who says nothing may not know the answer, so the picture comes then too.
  const QUIET = new Set(["no-speech", "timeout"]);
  function findQuiet(reason) {
    const sess = S.session;
    if (sess.kind !== "comprehension" || !QUIET.has(reason) || sess.attempts >= findApi.FOLLOW) return false;
    showFeedback(Object.assign(findApi.judge(currentItem(), "", sess.attempts || 0), { helped: true }), "unavailable");
    return true;
  }

  function showListenFailure(result) {
    const reason = result.reason || "error";
    if (findQuiet(reason)) return;
    const child = FAIL_CHILD[reason] || "波波這次沒聽清楚。可以再試，或請爸爸媽媽聽。";
    const judged = {
      level: "none",
      reason,
      child,
      parentHint: reason === "language-not-supported"
        ? "語音辨識只用中文（台灣），不會改用中國大陸的聲音來聽。孩子可以聽示範、自己說，再按「下一個」。"
        : reason === "network"
        ? "語音轉文字需要網路。沒有網路時，會再說一次讓孩子再試，試幾次後會自己到下一題。"
        : reason === "no-speech" || reason === "timeout"
        ? "這次沒有收到聲音。會再說一次，讓孩子再試。"
        : "請確認麥克風權限。麥克風不能用時，孩子可以聽示範、自己說，再按「下一個」。",
      heard: "",
      score: 0,
    };
    S.session.recognitionPath = "unavailable";
    showFeedback(judged, "unavailable");
  }

  function cancelAutoListen() {
    promptTicket += 1;
    clearTimeout(autoTimer);
    autoTimer = null;
    if (mic === "ask" && S.route === "session") setMic("idle");
  }

  function autoListenReady(sess, index) {
    return flowApi.autoListenOk({
      blocked: S.autoBlocked,
      supported: canHear(),
      route: S.route,
      phase: S.session && S.session.phase,
      sameItem: S.session === sess && sess.index === index,
      restAsk: S.restAsk,
      visible: document.visibilityState !== "hidden",
      kind: sess.kind,
    });
  }

  // Play a line for the current item; when it has played to the end, start listening.
  function speakThenListen(text, flow) {
    cancelAutoListen();
    const ticket = promptTicket;
    const sess = S.session;
    const index = sess ? sess.index : -1;
    const played = speech.speakSeq([].concat(text), undefined, Object.assign({ listen: Boolean(sess) }, flow));
    if (!sess || !played || typeof played.then !== "function") return;
    setMic("ask");
    // Listen even when the clip could not play (the word is on screen), unless something
    // newer took over: a tap or another prompt changes the ticket.
    played.then(() => {
      if (ticket !== promptTicket) return;
      if (autoListenReady(sess, index)) onListen(null, { auto: true });
      else {
        if (mic === "ask") setMic("idle");
        if (!canHear()) sessionAlone(sess, index);
      }
    });
  }

  // Without the microphone: a question that was only asked gets its answer said after a while, the same
  // line as after a miss (flow.promptPlan), or its word. 「跟我說」 already was the example.
  function sessionAlone(sess, index) {
    const tries = sess.kind === "comprehension" ? findApi.FOLLOW : 1;
    const item = currentItem();
    if (sess.phase !== "prompt" || sess.attempts || !item || sess.kind === "articulation") return;
    autoTimer = setTimeout(() => {
      autoTimer = null;
      if (S.route !== "session" || S.session !== sess || sess.index !== index || sess.phase !== "prompt" || S.restAsk) return;
      sess.attempts = tries;
      if (flowApi.promptPlan(sess.kind, item, tries).model) enterPrompt(true, true);
      else if (item.keyword) speech.speakSeq([flowApi.MODEL_LEAD, item.keyword]);
    }, ALONE_WAIT);
  }

  function enterPrompt(speakNow, keepAttempts) {
    const sess = S.session;
    clearTimeout(modelTimer);
    modelTimer = null;
    cancelAutoListen();
    sess.listenNote = "";
    sess.phase = "prompt";
    sess.judge = null;
    sess.heard = "";
    sess.misses = 0;
    if (!keepAttempts) {
      sess.attempts = 0;
      sess.recordId = null;
      sess.saved = false;
    }
    sess.recognitionPath = null;
    persistCursor();
    render();
    if (speakNow) speakThenListen(spokenPrompt());
  }

  function startTask(index, speakNow) {
    const task = S.plan.tasks[index];
    if (!task) { endSay(); return; }
    const items = task.itemIds.map((id) => resolveItem(task.kind, id)).filter(Boolean);
    const cursor = Math.min(task.cursor || 0, items.length);
    if (cursor >= items.length) {
      task.done = true;
      store.saveDaily(S.plan);
      const next = S.plan.tasks.findIndex((item) => !item.done);
      if (next === -1) { sayTaskDone(); endSay(); return; }
      startTask(next, speakNow);
      return;
    }
    // A story and a small game are one piece: they are not stopped halfway.
    if (pauseHere(() => startTask(index, speakNow))) return;
    if (task.kind === "story") {
      // 看圖說故事 or 聽故事再說: one whole story is the task.
      S.session = null;
      S.restAsk = false;
      openListenStory(items[0].id, task.id);
      if (!speakNow) speech.cancel();
      return;
    }
    if (task.kind === "game") {
      // 小遊戲: one whole game is the task.
      S.session = null;
      S.restAsk = false;
      startGame(items[0].id, task);
      if (!speakNow) speech.cancel();
      return;
    }
    S.session = baseSession({
      mode: "daily",
      taskId: task.id,
      kind: task.kind,
      title: task.title,
      items,
      index: cursor,
      phase: "prompt",
    });
    // Straight to the question: no 「第一個小任務。…」 page before it (TY, 2026-12-24).
    S.route = "session";
    S.restAsk = false;
    enterPrompt(speakNow);
  }

  // After the reward cheer has played, go on by themselves, so a child playing alone does
  // not have to tap 「繼續下一個」 for every small task.
  // The buttons stay for anyone who taps first; leaving the screen cancels.
  function carryOn(sess, phase, played, delay, go) {
    Promise.resolve(played).then(() => {
      setTimeout(() => {
        if (S.session !== sess || sess.phase !== phase || S.route !== "session") return;
        if (S.restAsk || S.gate || giftWaits() || document.visibilityState === "hidden") return;
        go();
      }, delay);
    });
  }

  // 說話練習 goes on where it stopped, or starts another round. There is no end of the day.
  function onStartDay() {
    if (sleeps("say", onStartDay)) return;
    // The page was left open over midnight: today's own practice.
    if (S.plan.date !== daily.taipeiToday()) S.plan = daily.loadToday(data, store, null, focusOptions());
    const index = S.plan.tasks.findIndex((task) => !task.done);
    if (index === -1) startExtra();
    else startTask(index, true);
  }

  // The round is over. first: a line of the last task that is still to be heard; the cheer follows it.
  function endSay(first) {
    S.session = null;
    S.restAsk = false;
    S.route = "say-done";
    render();
    speech.speak([].concat(first || [], withStamp(petsApi.lines.sayDone)));
    chime("task");
  }

  // A small task is over (it is marked done): the cheer, and then the next one starts by itself. The
  // last one of the round goes to the round's own page instead.
  function taskOver(sess, first) {
    if (S.plan.tasks.every((task) => task.done)) { endSay(first); return; }
    sess.phase = "reward";
    S.restAsk = false;
    render();
    const cheer = speech.speak([].concat(first || [], withStamp("你好棒，完成一個小任務了。")));
    chime("task");
    carryOn(sess, "reward", cheer, REWARD_DELAY, continueAfterReward);
  }

  function startFree(kind, items, title, intro, offset) {
    S.session = baseSession({
      mode: "free",
      kind,
      title,
      intro,
      items,
      index: 0,
      phase: "intro",
      freeOffset: offset || 0,
    });
    S.route = "session";
    S.restAsk = false;
    render();
    speech.speak(intro);
  }

  function startGroup(groupId, offset) {
    const group = groupById(groupId);
    // Sound-group practice stays with words and short sentences; whole sentences are for 說話練習.
    const words = data.words.filter((item) => item.group === groupId && !item.sentence);
    const slice = words.slice(offset, offset + 4);
    if (!group || !slice.length) {
      S.route = "groups";
      render();
      return;
    }
    S.groupId = groupId;
    const countWord = ["", "一個", "兩個", "三個", "四個"][slice.length] || "幾個";
    startFree("articulation", slice, group.name, `${group.hint}。我們來玩${countWord}詞。`, offset);
  }

  function hasMoreWords() {
    if (!S.groupId || !S.session) return false;
    const total = data.words.filter((item) => item.group === S.groupId && !item.sentence).length;
    return S.session.freeOffset + S.session.items.length < total;
  }

  function advance() {
    const sess = S.session;
    if (!sess.saved) {
      upsertRecord({
        level: null,
        childFeedback: "",
        parentHint: "這次沒有留下口語紀錄。",
        parentMark: null,
        skipped: true,
        recognized: "",
      });
    }
    const nextIndex = sess.index + 1;
    const task = currentTask();
    if (task) {
      task.cursor = nextIndex;
      store.saveDaily(S.plan);
    }
    if (nextIndex >= sess.items.length) {
      if (sess.mode === "daily" && task) {
        task.done = true;
        task.cursor = task.itemIds.length;
        store.saveDaily(S.plan);
        const round = S.plan.round || 0;
        if (round > 0) {
          grant(`task|${S.plan.date}|r${round}|${task.id}`, Math.max(2, 6 - round));
        } else {
          grant(`task|${S.plan.date}|r0|${task.id}`, XP_TASK);
          grantFood(`task-${task.id}`);
        }
        if (round > 0 && round <= 2 && task.id === "say2") grantFood(`extra-${round}`);
        sayTaskDone();
        taskOver(sess);
        return;
      }
      sess.phase = "round-end";
      S.restAsk = false;
      render();
      speech.speak("這一組玩完了。");
      chime("task");
      return;
    }
    sess.index = nextIndex;
    if (pauseHere(() => enterPrompt(true))) return;
    enterPrompt(true);
  }

  function onListen(el, opts) {
    if (!S.session) return;
    const auto = Boolean(opts && opts.auto);
    const sess = S.session;
    cancelAutoListen();
    clearTimeout(modelTimer);
    modelTimer = null;
    speech.cancel();
    if (!auto) speech.unlock();
    sess.phase = "listening";
    sess.heard = "";
    sess.listenNote = "";
    sess.autoListening = auto;
    // One or two whole sentences: keep listening through the pause between them, and stop
    // once the child has been quiet for a moment (or at 12 seconds).
    const item = sess.kind === "articulation" ? currentItem() : null;
    const whole = Boolean(item && item.sentence);
    let quiet = null;
    openMic(auto, () => S.session === sess && sess.phase === "listening", {
      ms: whole ? 12000 : undefined,
      long: whole,
      onPartial(text) {
        if (!whole || !text) return;
        clearTimeout(quiet);
        quiet = setTimeout(() => speech.stopListen(), 2200);
      },
    }).then((result) => {
      clearTimeout(quiet);
      onListenResult(sess, result, auto);
    });
    if (el) el.dataset.pressed = "1";
  }

  function noteMicMiss(result) {
    const apple = speech.isAppleTouch && speech.isAppleTouch();
    if (result && result.ok) {
      S.micMisses = 0;
      return;
    }
    const silent = result && result.reason === "no-speech" && !result.sound && (result.nth || 0) > 1;
    S.micMisses = silent ? (S.micMisses || 0) + 1 : 0;
    if (flowApi.micLooksStuck(S.micMisses, apple)) S.micStuck = true;
  }

  function backToPrompt(sess, note) {
    sess.phase = "prompt";
    sess.listenNote = note;
    render();
  }

  function onListenResult(sess, result, auto) {
    if (!S.session || S.session !== sess || sess.phase !== "listening") return;
    const override = typeof window.__BOBO_HEARD === "string" ? window.__BOBO_HEARD : "";
    if (override) {
      noteMicMiss({ ok: true });
      judgeTranscript(override, (result && result.path) || "vendor-service");
      return;
    }
    noteMicMiss(result);
    if (!result || !result.ok) {
      const failure = result || { reason: "unsupported" };
      if (auto && S.restAsk) {
        backToPrompt(sess, "");
        return;
      }
      if (auto) {
        const plan = flowApi.autoListenMiss(failure.reason);
        if (plan === "tap-first") {
          // This browser may want a tap before the microphone. Keep the button, stop auto.
          S.autoBlocked = true;
          backToPrompt(sess, "tap");
          return;
        }
        if (plan === "nudge") {
          if (findQuiet(failure.reason)) return;
          backToPrompt(sess, "nohear");
          speech.speak("波波還沒聽到，再按一次說給我聽！");
          return;
        }
      }
      showListenFailure(failure);
      return;
    }
    judgeTranscript(result.transcript, result.path, result.alternatives);
  }

  // alternatives: what else the phone may have heard. 跟波波說 practises the sounds, so there only the first counts.
  function judgeTranscript(transcript, path, alternatives) {
    const item = currentItem();
    const result = S.session.kind === "comprehension"
      ? findApi.judge(item, transcript, S.session.attempts || 0, alternatives)
      : S.session.kind === "expression"
      ? judgeApi.judgeExpression(item, transcript, alternatives)
      : judgeApi.judgeWord(item, transcript, { lexicon: data.lexicon });
    showFeedback(result, path || "vendor-service");
  }

  function continueAfterReward() {
    S.session = null;
    const index = S.plan.tasks.findIndex((task) => !task.done);
    if (index === -1) {
      S.stampNew = ""; // a story comes last: its own page has shown the stamp, and the unit
      S.woke = "";
      endSay();
      return;
    }
    startTask(index, true);
  }

  function goHome() {
    cancelAutoListen();
    clearTimeout(lsTimer);
    speech.stopListen();
    speech.cancel();
    if (S.session && S.session.mode === "daily" && S.session.phase !== "reward") persistCursor();
    S.session = null;
    S.restAsk = false;
    S.route = "home";
    render();
  }

  function onHomeTap() {
    if (S.route === "session" && S.session && S.session.phase !== "reward" && S.session.phase !== "round-end" && S.session.phase !== "intro") {
      speech.stopListen();
      S.restAsk = true;
      render();
      return;
    }
    if (S.route === "session" && S.session && S.session.phase === "intro") {
      S.restAsk = true;
      render();
      return;
    }
    goHome();
  }

  // A tap on a home button says the words on it first (TY, 2026-12-25: 「首頁點按鈕時講按鈕的文字」).
  // The friend, the arrows, 「全部的家」 and the apple have no such words and say what they always did.
  function onTap(event) {
    const btn = event.target.closest(".home-learn [data-act], .home-tiles [data-act], .ds-cards [data-act]");
    speech.sayFirst(btn ? `${btn.querySelector(".cta-text b, .zy-cta-text b, .tile-label, .ds-name").textContent}，` : "");
    onClick(event);
    speech.sayLeft();
  }

  function onClick(event) {
    const el = event.target.closest("[data-act]");
    if (!el || !document.getElementById("app").contains(el)) return;
    // A swipe on the home picture is not also a tap that opens the friend's home.
    if (swipedAt && Date.now() - swipedAt < 600 && el.dataset.swipe) { swipedAt = 0; return; }
    const act = el.dataset.act;
    if (el.classList.contains("waits")) return; // 下一題 before the explanation is over (holdNext)
    // It must not stop a question that is about to listen, or make a sound while the phone records.
    if (act === "find-nudge") { findNudge(); return; }
    ensureAudio();
    quietly(speech.unlock);
    quietly(speech.refreshVoices);
    // Any tap wins over a listen that was about to start by itself, except opening the
    // parent help box, which a parent may do while the child listens to the prompt.
    cancelAutoListen();
    if (mic === "opening" && NOT_WHILE_OPENING.has(act)) return;
    if (onTimeAct(act, el)) return;
    if (onStampAct(act, el)) return;
    if (act.indexOf("sync-") === 0 && syncEngine) {
      onSyncAct(act);
      return;
    }
    if (threeTimes(act, el)) return;
    if (act === "family") { S.syncUi = null; S.route = "family"; render(); return; }
    if (act === "listen") {
      onListen(el);
      return;
    }
    if (MIC_STOPS.has(act)) {
      if (mic === "heard") speech.stopListen();
      return;
    }
    if (act === "reload-mic") {
      if (S.session && S.session.mode === "daily") persistCursor();
      speech.stopListen();
      speech.cancel();
      window.location.reload();
      return;
    }
    if (act === "who") {
      partTime();
      speech.stopListen();
      speech.cancel();
      S.route = store.listProfiles().length ? "who" : "welcome";
      render();
      speech.speak(S.route === "who" ? petsApi.lines.who : petsApi.lines.welcome);
      return;
    }
    if (act === "use-profile") {
      partTime();
      if (!store.setActive(el.dataset.id)) return;
      loadActiveChild();
      if (syncEngine) syncEngine.syncNow(); // this child may come from another device just now
      render();
      return;
    }
    if (onSetupAct(act)) return;
    if (act === "add-profile" || act === "guest-start") {
      S.profileReturn = act === "add-profile" ? el.dataset.back || "who" : "";
      // A friend no other child here has, to start with.
      const met = store.listProfiles().map((kid) => store.petOf(kid.id) || "bobo");
      S.draftPet = (petsApi.pets.find((pet) => !met.includes(pet.id)) || petsApi.pets[0]).id;
      S.draftNames = {};
      S.route = "add-profile";
      render();
      if (S.profileReturn !== "parent") speech.speak(petsApi.lines.pickPet);
      return;
    }
    if (act === "name-kid" || act === "name-cancel") {
      S.naming = act === "name-kid" ? el.dataset.id : "";
      render();
      const input = document.querySelector("[data-rename]");
      if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
      return;
    }
    if (act === "rename-profile") {
      const input = document.querySelector(`[data-rename="${el.dataset.id}"]`);
      store.renameProfile(el.dataset.id, input ? input.value : "");
      S.naming = "";
      render();
      return;
    }
    if (act === "ask-delete") {
      S.deleteId = el.dataset.id;
      S.route = "confirm-delete";
      render();
      return;
    }
    if (act === "delete-yes") {
      const removing = S.deleteId;
      const wasActive = store.activeProfile() && store.activeProfile().id === removing;
      store.deleteProfile(removing);
      S.deleteId = "";
      if (!store.listProfiles().length || wasActive) {
        S.route = store.listProfiles().length ? "who" : "welcome";
        S.rewards = store.defaultRewards();
        S.meta = { helloSeen: false, focusMode: "auto", focusSounds: [], petId: "", petName: "", petChosen: false };
        S.plan = null;
      } else {
        S.route = "parent";
      }
      render();
      return;
    }
    if (act === "choose-pet") {
      S.draftPet = el.dataset.id;
      render();
      return;
    }
    if (act === "save-pet") {
      const empty = unnamed()[0];
      if (empty) { empty.focus(); return; }
      const names = S.draftNames || {};
      const pet = petsApi.pets.find((item) => item.id === S.draftPet) || petsApi.pets[0];
      const there = S.route === "pick-pet";
      const profile = there ? store.activeProfile() : store.addProfile(names[""]);
      if (!profile) return;
      if (there) store.renameProfile(profile.id, names[""]);
      Object.keys(names).forEach((id) => { if (id) store.renameProfile(id, names[id]); });
      store.givePet(profile.id, pet.id, pet.emoji);
      if (!there && S.profileReturn === "parent") {
        S.route = "parent";
        render();
        return;
      }
      // Straight home, where the friend says hello. On the very first time a parent hears first whether there
      // is any sound, and says whether the microphone may be used.
      store.setActive(profile.id);
      loadActiveChild();
      if (!there && !S.profileReturn) {
        S.setup = { back: "home" };
        S.route = "set-sound";
        render();
        return;
      }
      render();
      speech.speak("我是波波。我們來玩！");
      return;
    }
    if (act === "nest") { openNest(el.dataset.id); return; }
    if (act === "see-place") { goPlace(el.dataset.id, "來我家玩！"); return; }
    if (act === "open-gift") { openGift(); return; }
    if (act === "gift-ok") { closeGiftPrize(); return; }
    if (act === "nest-pick") {
      openNest(el.dataset.id);
      if (fruitCount() && !feeding.gifts) speech.speak(feeding.who.name);
      return;
    }
    if (act === "feed") { feedFriend(el.dataset.id); return; }
    if (act === "gacha") {
      openGacha();
      speech.speak(petsApi.lines.spin);
      return;
    }
    if (act === "shop") { S.route = "shop"; S.shopTab = "home"; S.shopRoom = S.from || ""; S.buyAsk = null; render(); speech.speak(shopLine()); return; }
    if (act === "back-place") { goPlace(S.from); return; }
    if (act === "dress-here") { S.dressPet = dresser().egg; openCollection("dress"); return; }
    if (act === "collection") { openCollection(el.dataset.id); return; }
    if (act === "coll-tab") {
      const next = COLL_TABS.includes(el.dataset.id) ? el.dataset.id : "pets";
      if (S.route === "collection" && next === collTab()) return;
      S.route = "collection";
      S.collTab = next;
      render();
      speech.speak(collLine(next));
      return;
    }
    if (act === "guide-at") { S.guideAt = el.dataset.id; render(); speech.speak(`${placeName(el.dataset.id)}`); return; }
    if (act === "guide-who") { showFriend(el.dataset.id); return; }
    if (act === "guide-shadow") { nudge(el, "told", 600); speech.speak(eggsApi.lines.album); return; }
    if (act === "guide-back") { clearTimeout(S.guideTimer); S.guideWho = ""; render(); return; }
    if (act === "guide-next") { nextFriend(Number(el.dataset.id)); return; }
    if (act === "guide-name") { speech.speak(guideFriend().friend.name); return; }
    if (act === "guide-do") { friendDoes(el.dataset.id); return; }
    if (act === "decor") {
      const item = capsuleApi.furnitureById(el.dataset.id);
      const owned = (S.rewards.furniture || []).includes(el.dataset.id);
      const shut = item && !capsuleApi.roomOpen(S.rewards, capsuleApi.spotById(item.spot).room);
      if (!item || owned || shut) tapDecor(el.dataset.id);
      else askBuy("decor", el.dataset.id);
      return;
    }
    if (act === "buy-no") { S.buyAsk = null; render(); return; }
    if (act === "hatch") { openHatch(); return; }
    if (act === "buy-egg") { askEgg(); return; }
    if (act === "care") { askCare(el.dataset.id); return; }
    if (act === "baby-tap") { tapBaby(el.dataset.id); return; }
    if (act === "room-map") { S.roomMap = true; render(); speech.speak(petsApi.lines.roomMap); return; }
    if (act === "map-close") { S.roomMap = false; render(); return; }
    if (act === "map-go") {
      S.roomMap = false;
      const id = el.dataset.id;
      if (S.route === "shop") { if (!goShopRoom(id)) render(); return; }
      goPlace(id);
      return;
    }
    if (act === "hatch-ok") {
      clearTimeout(S.hatchTimer);
      S.hatchTimer = null;
      meetBaby();
      return;
    }
    if (act === "buy-yes") {
      const ask = S.buyAsk;
      S.buyAsk = null;
      if (!ask) { render(); return; }
      if (ask.kind === "decor") tapDecor(ask.id);
      else if (ask.kind === "room") openRoom(ask.id);
      else if (ask.kind === "egg") buyEggNow();
      else if (ask.kind === "care") careNow(ask.id);
      else render();
      return;
    }
    if (act === "shop-tab") {
      const next = el.dataset.id === "egg" ? "egg" : "home";
      if (next === S.shopTab) return;
      S.shopTab = next;
      render();
      speech.speak(shopLine());
      return;
    }
    if (act === "shop-room") {
      goShopRoom(el.dataset.id);
      return;
    }
    if (act === "open-room") {
      if (capsuleApi.roomOpen(S.rewards, el.dataset.id)) openRoom(el.dataset.id);
      else askBuy("room", el.dataset.id);
      return;
    }
    if (act === "spin") { spinCapsule(); return; }
    if (act === "spin-again") { spinAgain(); return; }
    if (act === "capsule-tap") { tapCapsule(); return; }
    if (act === "capsule-use") { useCapsule(); return; }
    if (act === "toy-pick") { pickToy(el.dataset.id); return; }
    if (act === "toy-from") { toyFrom(el); return; }
    if (act === "toy-next") { nextToy(); return; }
    if (act === "toy-again") { toyAgain(); return; }
    if (act === "wear") { wearThing(el.dataset.id); return; }
    if (act === "wear-from") { wearFrom(el); return; }
    if (act === "dress-slot") {
      if (el.dataset.id === dressSlot()) return;
      S.dressSlot = el.dataset.id;
      render();
      chime("try");
      return;
    }
    if (act === "dress-pet") { dressNext(Number(el.dataset.id) || 1); return; }
    if (act === "pet-tap") { tapPet(""); return; }
    if (act === "fold") {
      S.folds = Object.assign({}, S.folds, { [el.dataset.id]: !(S.folds && S.folds[el.dataset.id]) });
      render();
      return;
    }
    if (act === "parent-tab") {
      S.meta.parentTab = flowApi.parentTab(el.dataset.id);
      store.saveMeta(S.meta);
      render();
      return;
    }
    if (act === "game-again") { gameAgain(); return; }
    if (act === "hear-pick") { pickHeard(el.dataset.say); return; }
    if (act === "mole-tap") { moleTap(Number(el.dataset.i)); return; }
    if (act === "jump-say") { jumpListen(); return; }
    if (act.startsWith("silly-")) { sillyPlay.tap(act, el); return; }
    if (act === "jump-help") { jumpStep(false); return; }
    if (act === "flip") { flipCard(Number(el.dataset.i)); return; }
    if (act === "hello") {
      S.meta.helloSeen = true;
      store.saveMeta(S.meta);
      S.route = "home";
      render();
      speech.speak("我是波波。我們來玩！");
      return;
    }
    if (act === "home" || act === "rest-yes") {
      goHome();
      return;
    }
    if (act === "rest-no") {
      S.restAsk = false;
      render();
      return;
    }
    if (act === "start-day") { onStartDay(); return; }
    if (act === "begin") { enterPrompt(true); return; }
    if (act === "replay") {
      if (S.session && S.session.phase === "prompt") speakThenListen(spokenPrompt());
      else if (S.session && S.session.kind === "comprehension") enterPrompt(true, true);
      else speech.speak(spokenPrompt());
      return;
    }
    if (act === "replay-feedback") {
      if (S.session && S.session.judge) {
        const step = S.session.selfStep;
        runSelfStep(step && step.effort ? flowApi.EFFORT : S.session.judge.child);
      }
      return;
    }
    if (act === "replay-story") {
      const story = data.storiesById[S.storyId];
      if (story) speech.speak(story.pages[S.storyPage].text);
      return;
    }
    if (act === "slow") {
      const item = currentItem();
      if (item && S.session && S.session.kind === "articulation") {
        const line = slowApi.lines(item);
        // Always 曉臻: which recording stands for which character was found with her (js/slow.js).
        if (S.session.phase === "prompt") speakThenListen(line, { first: true });
        else speech.speakSeq(line, undefined, { first: true });
      }
      return;
    }
    if (act === "next") { advance(); return; }
    if (act === "retry") { enterPrompt(true, true); return; }
    if (act === "find-hint") {
      S.session.attempts = 1;
      enterPrompt(true, true);
      return;
    }
    if (act === "continue-reward") { continueAfterReward(); return; }
    if (act === "en-pick-level") {
      S.meta.englishLevelPick = Math.max(0, Math.min(3, Number(el.dataset.id) || 0));
      store.saveMeta(S.meta);
      render();
      return;
    }
    if (act === "tw-pick-level") {
      S.meta.taigiLevelPick = Math.max(0, Math.min(3, Number(el.dataset.id) || 0));
      store.saveMeta(S.meta);
      render();
      return;
    }
    if (act === "mt-pick-level") {
      S.meta.mathLevelPick = Math.max(0, Math.min(3, Number(el.dataset.id) || 0));
      store.saveMeta(S.meta);
      render();
      return;
    }
    if (act === "ex-pick-level") {
      S.meta.exploreLevelPick = Math.max(0, Math.min(3, Number(el.dataset.id) || 0));
      store.saveMeta(S.meta);
      render();
      return;
    }
    if (act === "zy-pick-level") {
      S.meta.zhuyinLevelPick = Math.max(0, Math.min(3, Number(el.dataset.id) || 0));
      store.saveMeta(S.meta);
      render();
      return;
    }
    if (act === "listen-level" || act === "speak-level") {
      const value = Number(el.dataset.id) || 0;
      if (act === "listen-level") S.meta.listenLevel = Math.max(0, Math.min(daily.MAX_LISTEN, value));
      else S.meta.speakLevel = Math.max(0, Math.min(daily.MAX_SPEAK, value));
      store.saveMeta(S.meta);
      refreshPlan();
      return;
    }
    if (act === "focus-auto") {
      S.meta.focusMode = "auto";
      store.saveMeta(S.meta);
      refreshPlan();
      return;
    }
    if (act === "focus-toggle") {
      const id = el.dataset.id;
      S.meta.focusMode = "pick";
      const sounds = S.meta.focusSounds.filter((item) => item !== id);
      if (!S.meta.focusSounds.includes(id) && sounds.length < 3) sounds.push(id);
      S.meta.focusSounds = sounds;
      store.saveMeta(S.meta);
      refreshPlan();
      return;
    }
    if (act === "groups") { S.route = "groups"; render(); return; }
    if (act === "language") { S.route = "language"; render(); return; }
    if (act === "group") { startGroup(el.dataset.id, 0); return; }
    if (act === "more-words") {
      if (S.session && S.groupId) startGroup(S.groupId, S.session.freeOffset + S.session.items.length);
      return;
    }
    if (act === "free-comp") {
      S.groupId = null;
      startFree("comprehension", data.comprehension.slice(0, 4), "找出來", "聽問題，說說看。一共四題。", 0);
      return;
    }
    if (act === "free-expr") {
      S.groupId = null;
      startFree("expression", data.expression.slice(0, 4), "說一說", "看圖片，說給波波聽。一共四題。", 0);
      return;
    }
    if (act === "focus-miss") {
      const id = el.dataset.id;
      S.meta.focusMode = "pick";
      if (id && !S.meta.focusSounds.includes(id) && S.meta.focusSounds.length < 3) S.meta.focusSounds.push(id);
      store.saveMeta(S.meta);
      refreshPlan();
      return;
    }
    if (act === "parent-hold" || act === "parent") { askParent(); return; }
    if (act === "stories") {
      if (S.route === "listen-story") {
        clearTimeout(lsTimer);
        speech.stopListen();
        speech.cancel();
      }
      S.route = "stories";
      render();
      return;
    }
    if (act === "ls-open") { openListenStory(el.dataset.id); return; }
    if (act === "ls-mic") { lsListen(false); return; }
    if (act === "ls-again") { lsAgain(); return; }
    if (act === "ls-next") { lsNext(); return; }
    if (act === "ls-place") { lsPlace(Number(el.dataset.index)); return; }
    if (act === "ls-continue") { lsContinue(); return; }
    if (act === "zhuyin") { openZhuyin(); return; }
    if (act === "miss-look") { missLook(el.dataset.unit, el.dataset.id); return; }
    if (act === "unit-cards") { openCards(el.dataset.id); return; }
    if (act === "zy-open") { openZhuyin(); return; }
    if (act === "zy-mic") { zyListen(false); return; }
    if (act === "zy-again") { zyAgain(); return; }
    // The tap that answered a tone or a house, once more: 下一題 may just have come under the finger.
    if (act === "zy-next") { if (!S.zy || !(Date.now() - S.zy.since < EX_DOUBLE_TAP)) zyNext(); return; }
    if (act === "zy-card") { zyPick(el.dataset.sym); return; }
    if (act === "zy-word") { zySayWord(); return; }
    if (act.startsWith("zm-")) { monsterPlay.tap(act, el); return; }
    if (act.startsWith("rd-")) { roadPlay.tap(act, el); return; }
    if (act.startsWith("tn-")) { tonePlay.tap(act, el); return; }
    if (act.startsWith("mk-")) { marketPlay.tap(act, el); return; }
    if (act.startsWith("bb-")) { bubblePlay.tap(act, el); return; }
    if (act === "hs-pick") { hsPick(el.dataset.slot, el.dataset.sym); return; }
    if (act === "hs-tone") { hsTone(el.dataset.tone); return; }
    if (act === "hs-room") { hsPoke(el); return; }
    if (act === "hs-fire") { hsFire(); return; }
    if (act === "english") { openEnglish(); return; }
    if (act === "taigi") { S.twLook = null; openTaigi(); return; }
    if (act === "math") { openMath(); return; }
    if (act === "mt-open") { openMath(); return; }
    if (act === "mt-touch") { mtTouch(Number(el.dataset.value)); return; }
    if (act === "mt-pick") { mtPick(el.dataset.value); return; }
    if (act === "mt-put") { const { value } = el.dataset; mtPut(Number.isNaN(Number(value)) ? value : Number(value)); return; }
    if (act === "mt-put-go") { mtPutGo(); return; }
    if (act === "mt-cell") { mtCell(Number(el.dataset.value), el); return; }
    if (act === "mt-window") { mtWindow(Number(el.dataset.value)); return; }
    if (act === "mt-egg") { mtEgg(Number(el.dataset.value)); return; }
    if (act === "mt-plank") { mtPlank(Number(el.dataset.value)); return; }
    if (act === "mt-go") { mtWalk(); return; }
    if (act === "ck-pet") { rulesPlay.give(Number(el.dataset.value)); return; }
    if (act === "ck-sign") { rulesPlay.again(); return; }
    if (act === "lf-stop") { liftPlay.tap(event.timeStamp, false); return; }
    if (act.startsWith("tl-")) { tillPlay.tap(act, el.dataset.value); return; }
    if (act === "mt-again") { mtAgain(); return; }
    if (act === "mt-next") { mtNext(); return; }
    if (act === "mt-look") { mtLook(el.dataset.key); return; }
    if (act === "mt-look-hear") { if (S.mtLook) mtLook(S.mtLook); return; }
    if (act === "mt-look-close") { lookClose("mtLook"); return; }
    if (act === "explore" || act === "ex-open") { openExplore(); return; }
    if (act === "ex-guess") { exGuess(el.dataset.value); return; }
    if (act === "ex-sound") { exSound(); return; }
    if (act === "ex-place") { exPlace(el.dataset.value); return; }
    if (act === "ex-take") { exTake(Number(el.dataset.value)); return; }
    if (act === "ex-again") { exAgain(); return; }
    if (act === "ex-tool") { exTool(el.dataset.value); return; }
    if (act === "ex-next") { exNext(); return; }
    if (act === "ex-look") { exLook(el.dataset.key); return; }
    if (act === "ex-look-hear") { if (S.exLook) exLook(S.exLook); return; }
    if (act === "ex-look-close") { lookClose("exLook"); return; }
    if (act === "tw-open") { S.twLook = null; openTaigi(); return; }
    if (act === "tw-look") { twLook(el.dataset.deck, el.dataset.key); return; }
    if (act === "tw-look-hear") { if (S.twLook) twLook(S.twLook.deck, S.twLook.key); return; }
    if (act === "tw-look-close") { lookClose("twLook"); return; }
    if (act === "tw-mic") { twListen(false); return; }
    if (act === "tw-again") { twAgain(); return; }
    if (act === "tw-next") { twNext(); return; }
    if (act === "tw-card") { twPick(el.dataset.key); return; }
    if (act === "en-open") { openEnglish(); return; }
    if (act === "en-mic") { enListen(false); return; }
    if (act === "en-again") { enAgain(); return; }
    if (act === "en-next") { enNext(); return; }
    if (act === "en-card") { enPick(el.dataset.value); return; }
    if (act === "st-pick") { stPick(el.dataset.value); return; }
    if (act === "st-eat") { stEat(); return; }
    if (act === "en-look") { enLook(el.dataset.sym); return; }
    if (act === "en-look-hear") { if (S.enLook) enLook(S.enLook); return; }
    if (act === "en-look-close") { lookClose("enLook"); return; }
    if (act === "voice-pick") { pickVoice(el.dataset.id); return; }
    if (act === "voice-hear") { hearVoice(el.dataset.id); return; }
    if (act === "analytics-toggle") {
      analyticsApi.setConsent(!analyticsApi.consented());
      render();
      return;
    }
    if (act === "open-story") {
      const id = el.dataset.id;
      if (!data.storiesById[id]) return;
      S.storyId = id;
      S.storyPage = 0;
      S.route = "story";
      render();
      speech.speak(data.storiesById[id].pages[0].text);
      return;
    }
    if (act === "story-next") {
      const story = data.storiesById[S.storyId];
      if (!story) return;
      S.storyPage += 1;
      render();
      speech.speak(story.pages[S.storyPage].text);
      return;
    }
    if (act === "filter") {
      S.historyFilter = el.dataset.id || "all";
      render();
      return;
    }
    if (act === "confirm-clear") { S.route = "confirm-clear"; render(); return; }
    if (act === "clear-yes") {
      store.clearAll();
      loadActiveChild();
      S.route = "hello";
      render();
    }
  }

  function shuffleCards(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // A game finished in 說話練習 counts as a small task, with the same rewards and the same
  // 「你好棒」 screen as the others, and the next small task starts by itself.
  // first: the game's own last line (「找到了！」, the word).
  function finishGame(first) {
    const game = S.game;
    const task = bankGame(game);
    S.game = null;
    if (!task) {
      S.route = "home";
      render();
      if (first) speech.speak(first);
      return;
    }
    const sess = baseSession({ mode: "daily", taskId: task.id, kind: "game", title: task.title, phase: "reward" });
    S.session = sess;
    S.route = "session";
    S.restAsk = false;
    sayTaskDone();
    taskOver(sess, first);
  }

  // What a finished game leaves behind, once: 胡說機 does it as soon as the photos are up, so that a child who
  // goes home from there has done the small task.
  function bankGame(game) {
    if (game && S.meta && !gameKnown(game.kind)) {
      S.meta.gamesKnown = (S.meta.gamesKnown || []).concat(game.kind);
      store.saveMeta(S.meta);
    }
    const task = game && game.taskId && S.plan ? S.plan.tasks.find((item) => item.id === game.taskId) : null;
    if (!task || game.banked) return task || null;
    game.banked = true;
    eventsApi.record({
      itemId: `game-${game.kind}`,
      category: "minigame",
      focus: "",
      attempt: 1,
      level: "got-it",
      date: S.plan.date,
      round: S.plan.round || 0,
    });
    task.done = true;
    task.cursor = task.itemIds.length;
    store.saveDaily(S.plan);
    const round = S.plan.round || 0;
    if (round > 0) {
      grant(`task|${S.plan.date}|r${round}|${task.id}`, Math.max(2, 6 - round));
    } else {
      grant(`task|${S.plan.date}|r0|${task.id}`, XP_TASK);
      grantFood(`task-${task.id}`);
    }
    return task;
  }

  // 胡說機 (js/silly.js) runs itself (js/silly-play.js) with these.
  const sillyGame = () => S.route === "game" && Boolean(S.game) && S.game.kind === "silly";
  const sillySeen = () => (S.meta && S.meta.sillySeen) || [];
  const sillyPlay = window.BOBO.sillyPlay.create({
    S, silly: window.BOBO.silly, scene: window.BOBO.sillyScene, speech, icons, esc, ico, render: () => render(), chime, petArt,
    micSlot, micCue, askThenListen, openMic, canHear, recording, noteMicMiss,
    seen: sillySeen,
    note: (id) => {
      if (!S.meta || sillySeen().includes(id)) return;
      S.meta.sillySeen = sillySeen().concat(id);
      store.saveMeta(S.meta);
    },
    rule: petsApi.gameStart.silly,
    tapLine: taigiApi.LINES.tap,
    tapFirst: (reason) => Boolean(reason) && flowApi.autoListenMiss(reason) === "tap-first",
    hardFail: (reason) => flowApi.HARD_FAIL_REASONS.includes(reason),
    still: () => hsStill(),
    bank: bankGame,
    more: (go) => { if (!pauseHere(go)) go(); },
    finish: () => finishGame(),
  });

  // The rules of a game are said until the child has finished it once; later games start with
  // the question. 再聽一次 says the question, then the rules.
  function gameKnown(kind) {
    return ((S.meta && S.meta.gamesKnown) || []).includes(kind);
  }

  function gameQuestion(game) {
    if (game.kind === "listen") return game.rounds[game.step].say;
    if (game.kind === "mole") return game.rounds[game.step].target.text;
    if (game.kind === "jump") return `跟我說：${game.word}`;
    return "";
  }

  function gameAgain() {
    const game = S.game;
    if (!game || (game.kind === "mole" && game.phase !== "up" && game.phase !== "help")) return;
    speech.speak([gameQuestion(game), petsApi.gameStart[game.kind]].filter(Boolean));
  }

  // The small games run only as a task of 說話練習 now (TY, 2026-12-21: 拿掉遊戲鈕), so they
  // do not count toward the parent's daily cap, which is for 扭蛋 alone.
  function startGame(kind, task) {
    const intro = gameKnown(kind) ? [] : [petsApi.gameStart[kind]];
    const taskId = task ? task.id : "";
    if (kind === "listen") {
      S.game = { kind, step: 0, rounds: wordGames.listenRounds(data.gameWords, wordGameOptions()), note: "", taskId };
      notePlayed("game", [S.game.rounds[0].say]);
      S.route = "game";
      render();
      speech.speak(intro.concat(gameQuestion(S.game)));
      return;
    }
    if (kind === "mole") {
      S.game = {
        kind, taskId, step: 0, tries: 0, misses: 0, ticket: 0, phase: "say", gone: [], marks: [],
        rounds: molesApi.makeRounds(data.words, moleOptions()),
      };
      S.route = "game";
      moleSay(S.game, intro);
      return;
    }
    if (kind === "jump") {
      const word = wordGames.jumpWord(data.words, wordGameOptions());
      S.game = { kind, step: 0, word, taskId };
      notePlayed("game", [word]);
      S.route = "game";
      render();
      speech.speak(intro.concat(gameQuestion(S.game)));
      return;
    }
    if (kind === "silly") { speech.speak(sillyPlay.start(taskId)); return; }
    const pair = wordGames.matchWords(data.gameWords, wordGameOptions());
    const cards = shuffleCards(pair.concat(pair)).map((word) => ({
      text: word.text, pic: word.pic, up: false, done: false,
    }));
    notePlayed("game", pair.map((word) => word.text));
    S.game = { kind: "match", cards, lock: false, taskId };
    S.route = "game";
    render();
    speech.speak(intro.length ? intro : petsApi.MATCH_CUE);
  }

  // For the small games' words: when each was last played, and what today's other tasks ask.
  function wordGameOptions() {
    const plan = S.plan || {};
    const ids = (plan.usedIds || []).concat((plan.tasks || []).flatMap((task) => task.itemIds || []));
    return {
      times: playedTimes("game"),
      avoid: ids.map((id) => daily.answerKey(data, data.wordsById[id] || data.comprehensionById[id] || data.expressionById[id])),
      level: Number(plan.listenLevel) || Number(plan.level) || 1,
      alike: zhuyinApi && zhuyinApi.lookAlike ? zhuyinApi.lookAlike : undefined,
    };
  }

  function pickHeard(say) {
    const round = S.game.rounds[S.game.step];
    countAnswer(S.game, S.game.step, [["game", `listen:${round.say}`]], say === round.say);
    if (say !== round.say) {
      const first = !S.game.note;
      S.game.note = "再聽一次。";
      render();
      speech.speak(missed(first, round.say));
      return;
    }
    chime("right");
    S.game.step += 1;
    if (S.game.step >= S.game.rounds.length) { finishGame(petsApi.lines.found); return; }
    S.game.note = "";
    notePlayed("game", [S.game.rounds[S.game.step].say]);
    render();
    speech.speak([petsApi.lines.found, S.game.rounds[S.game.step].say]);
  }

  function jumpStep(said, first) {
    S.game.step += 1;
    const lines = [].concat(first || [], said ? S.game.word : petsApi.lines.jump);
    if (S.game.step >= 3) { finishGame(lines); return; }
    speech.speak(lines);
    render();
  }

  function jumpMiss() {
    S.game.misses = (S.game.misses || 0) + 1;
    if (S.game.misses >= flowApi.RETRY_AFTER) {
      S.game.misses = 0;
      S.game.retry = false;
      jumpStep(false, flowApi.EFFORT);
      return;
    }
    S.game.retry = true;
    render();
    speech.speak(S.game.word);
  }

  // While the microphone is open the screen shows the same yellow microphone with rings
  // as the other speaking tasks (TY, 2026-12-21: 遊戲說的時候不會變成黃色麥克風).
  function jumpListen() {
    const game = S.game;
    if (!game || game.kind !== "jump" || game.listening) return;
    speech.cancel();
    speech.unlock();
    game.listening = true;
    openMic(false, () => S.route === "game" && S.game === game && game.listening).then((result) => {
      const heard = result && result.ok ? result.transcript : "";
      if (S.game !== game) return;
      game.listening = false;
      // One word for all three steps: it counts once.
      const said = Boolean(heard && heard.includes(game.word));
      countSpoken(game, 0, [["game", `jump:${game.word}`]], said ? "got-it" : "try", heard, (game.misses || 0) + 1 >= flowApi.RETRY_AFTER);
      if (said) {
        S.game.misses = 0;
        S.game.retry = false;
        jumpStep(true);
        return;
      }
      jumpMiss();
    });
  }

  // 聽音打地鼠 (TY, 2026-12-23): rounds of sound-alike words from moles.js; the sounds this
  // child mixes up (「可能說成：ㄓ→ㄗ」 on the parent page) and the focus sounds come first.
  function moleOptions() {
    const pairs = [];
    try {
      currentReport().misses.forEach((item) => {
        const found = /^([\u3105-\u3119])→([\u3105-\u3119])$/.exec(item.pattern || "");
        if (found) pairs.push([found[1], found[2]]);
      });
    } catch (err) { /* no history yet */ }
    return {
      focusPairs: pairs,
      focus: focusOptions().focus || [],
      times: playedTimes("game"),
      alike: zhuyinApi && zhuyinApi.lookAlike ? zhuyinApi.lookAlike : undefined,
    };
  }

  // The pet says the word (after `before`, if any) with every mole down; when it has finished,
  // the moles pop up and the time starts.
  function moleSay(game, before) {
    const ticket = ++game.ticket;
    const round = game.rounds[game.step];
    if (!game.tries) notePlayed("game", [round.target.text]);
    game.phase = "say";
    game.gone = [];
    render();
    speech.speak([].concat(before || [], round.target.text)).then(() => {
      if (S.game !== game || game.ticket !== ticket) return;
      molePop(game);
    });
  }

  function molePop(game) {
    const ticket = ++game.ticket;
    game.phase = "up";
    game.upAt = Date.now();
    game.window = molesApi.windowFor(game.step, game.tries);
    render();
    setTimeout(() => {
      if (S.game !== game || game.ticket !== ticket || game.phase !== "up") return;
      moleMiss(game, -1);
    }, game.window * 1000);
  }

  // A wrong mole (index) or the time running out (-1). The first miss: a wrong mole ducks and the
  // others stay up; time out hides them all and the pet says the word again, with a little more
  // time. The second miss: the pet shows the right mole and the child taps it to go on.
  function moleMiss(game, index) {
    game.misses += 1;
    const round = game.rounds[game.step];
    if (index >= 0) chime("wrong");
    if (game.misses >= molesApi.MISSES_BEFORE_HELP) {
      game.ticket += 1;
      game.phase = "help";
      game.helpDrawn = false;
      game.gone = [];
      render();
      speech.speak(["波波告訴你，是這個。", round.target.text]);
      return;
    }
    if (index >= 0) {
      game.gone.push(index);
      render();
      speech.speak(petsApi.lines.moleWrong);
      return;
    }
    game.tries += 1;
    moleSay(game, petsApi.lines.moleAway);
  }

  function moleTap(index) {
    const game = S.game;
    if (!game || game.kind !== "mole") return;
    const round = game.rounds[game.step];
    const mole = round && round.moles[index];
    if (!mole) return;
    const right = mole.text === round.target.text;
    const word = [["game", `mole:${round.target.text}`]];
    if (game.phase === "help") {
      if (right) countAnswer(game, game.step, word, false); // shown to the child, after two misses
      if (right) moleDone(game, index, false);
      return;
    }
    if (game.phase !== "up" || game.gone.includes(index)) return;
    countAnswer(game, game.step, word, right);
    if (right) moleDone(game, index, true);
    else moleMiss(game, index);
  }

  // A hit gives a gold star; a round finished with help gives a grey one. Then the next word.
  function moleDone(game, index, hit) {
    const ticket = ++game.ticket;
    game.phase = "hit";
    game.hitAt = index;
    game.marks.push(hit ? "hit" : "help");
    render();
    if (hit) chime("right");
    speech.speak(hit ? petsApi.lines.moleHit : petsApi.lines.found);
    setTimeout(() => {
      if (S.game !== game || game.ticket !== ticket) return;
      game.step += 1;
      game.tries = 0;
      game.misses = 0;
      if (game.step >= game.rounds.length) { finishGame(); return; }
      moleSay(game);
    }, 1500);
  }

  function flipCard(index) {
    const game = S.game;
    if (!game || game.lock) return;
    const card = game.cards[index];
    if (!card || card.up || card.done) return;
    card.up = true;
    const open = game.cards.filter((item) => item.up && !item.done);
    if (open.length === 2 && open[0].text === open[1].text) {
      open.forEach((item) => { item.done = true; item.up = false; });
      const lines = [card.text, petsApi.lines.match];
      if (game.cards.every((item) => item.done)) { finishGame(lines); return; }
      speech.speak(lines);
      render();
      return;
    }
    speech.speak(card.text);
    if (open.length < 2) { render(); return; }
    game.lock = true;
    render();
    setTimeout(() => {
      open.forEach((item) => { item.up = false; });
      game.lock = false;
      if (S.route === "game") render();
    }, 700);
  }

  function loadActiveChild() {
    S.seat = S.lastSeat = S.freshEgg = null;
    S.capsule = null;
    S.rewards = store.loadRewards();
    S.meta = store.loadMeta();
    S.plan = daily.loadToday(data, store, null, focusOptions());
    S.memory = store.isMemory();
    S.session = null;
    S.time = null;
    S.brk = null;
    if (store.activeProfile()) {
      analyticsApi.noteProfile(store.activeProfile().id);
      // What was met before the counting began, or on a phone with an older version of the app.
      analyticsApi.met(bankApi.metBefore(S.meta, store.loadHistory()));
    }
    S.route = !S.meta.petChosen ? "pick-pet" : (S.meta.helloSeen ? "home" : "hello");
    if (S.route === "pick-pet") {
      const now = store.activeProfile();
      S.draftPet = S.meta.petId || "bobo";
      S.draftNames = now && hasName(now) ? { "": now.name } : {};
    }
  }

  // Which screen opens the app (TY, 2026-12-23, 做法 2): no child yet → the welcome page with
  // one big ▶ 開始玩; one child → straight into that child's home; two or more → 是誰要玩呢？.
  function firstRoute() {
    const profiles = store.listProfiles();
    if (!profiles.length) return "welcome";
    if (profiles.length === 1) {
      store.setActive(profiles[0].id);
      return "child";
    }
    return "who";
  }

  // Two phones with an arrow each way: they stay the same as each other.
  const PHONES_ICON = `<svg class="ico ico-phones" viewBox="0 0 108 56" aria-hidden="true" focusable="false"><g stroke="#7b5a45" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"><rect x="3" y="3" width="28" height="50" rx="6" fill="#bfe0f5"/><rect x="77" y="3" width="28" height="50" rx="6" fill="#ffd8c2"/><path d="M13 46 H21 M87 46 H95" fill="none"/></g><path d="M41 19 H67 M59 11 L67 19 L59 27 M67 37 H41 M49 29 L41 37 L49 45" fill="none" stroke="#ec7650" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const PLAY_ICON = `<svg class="ico ico-start" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="26" fill="#fff"/><path d="M26 19 L46 32 L26 45 Z" fill="#ec7650" stroke="#ec7650" stroke-width="3" stroke-linejoin="round"/></svg>`;
  const PLUS_ICON = `<svg class="ico ico-plus" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="26" fill="#fff3e6" stroke="#7b5a45" stroke-width="3"/><path d="M32 18 V46 M18 32 H46" stroke="#ec7650" stroke-width="7" stroke-linecap="round"/></svg>`;
  const CHECK_ICON = `<svg class="ico ico-check" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="26" fill="#fff"/><path d="M19 33 L28 42 L46 22" fill="none" stroke="#3fa66b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const CHECK_BADGE = `<svg class="pick-ok" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="28" fill="#3fa66b" stroke="#fff" stroke-width="7"/><path d="M20 33 L29 42 L45 23" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  // A button with one of the drawings above in front of its words.
  function icoBtn(svg, label) {
    return `<span class="btn-ico" aria-hidden="true">${svg}</span><span class="btn-label">${esc(label)}</span>`;
  }

  // For a parent whose family already plays on another phone. It says what it does, not 家庭碼, which is
  // first seen on the page behind it (TY, 2026-12-28: 「單純寫家庭碼 看不懂做什麼吧」), and that no phone has to
  // stop (「感覺好像不是sync 是只能有一台玩」). The page behind it (renderFamily) has the same words.
  const SYNC_SAY = { do: "和別支手機同步進度", all: "每支手機都能繼續玩" };
  function familyBtn() {
    if (!syncEngine || syncEngine.status().on) return "";
    return `<button type="button" class="btn btn-ghost btn-family" data-act="family" aria-label="${SYNC_SAY.do}，${SYNC_SAY.all}"><span class="btn-ico" aria-hidden="true">${PHONES_ICON}</span><span class="btn-label">${SYNC_SAY.do}<small>${SYNC_SAY.all}</small></span></button>`;
  }

  // First open on a new phone (TY, 2026-12-28: 「第一次打開可以改」): the 院子 with three friends on the grass,
  // one big ▶ 開始玩 a child can press alone, and familyBtn. The painting hangs on the friends
  // (.wel-yard in css/app.css), so their feet are on the grass on every phone.
  // 開始玩 goes to renderPickPet; a name can wait, and a parent changes it later in 家長 → 設定.
  // The name of the app in the sky (TY, 2027-01-03: 「用 1」): outlines, so it looks the same on every phone. The
  // home page has it small at the bottom (.home-sign): a line on top there was 「太突兀了」.
  function renderWelcome() {
    const friend = (id) => `<span class="wel-friend wel-${id}"><i></i>${mascot.petHtml(id, "happy")}</span>`;
    return `
      <div data-screen="welcome" class="view welcome">
        <h1 class="wel-name"><img src="img/name/name-sky.svg" alt="大瓜小瓜" width="482" height="150" draggable="false"></h1>
        <div class="wel-friends" aria-hidden="true"><span class="wel-yard"></span>${friend("rabbit")}${friend("dino")}${friend("bobo")}</div>
        <button type="button" class="btn btn-primary btn-start" data-act="guest-start" aria-label="開始玩">${icoBtn(PLAY_ICON, "開始玩")}</button>
        ${familyBtn()}
      </div>
    `;
  }

  // ---------- 聲音和麥克風 ----------
  // TY, 2026-12-28: 「要有地方提醒家長開聲音 和如果願意練習說話就按同意麥克風 不然開靜音無法玩」. Three pages for a parent.
  //   set-sound   only the first time: 播放測試, then 有聽到 or 沒聽到
  //   sound-help  how to turn the sound on. After 沒聽到, or when a child pressed 再聽一次 three times on one
  //               question: a page cannot know that the phone is on silent, so this is its only sign.
  //   set-mic     only the first time, and from 家長角落 → 設定: 同意 or 先不用
  // S.setup: { back: where it ends, again: the act of the question to say again }
  const SETUP = new Set(["set-sound", "sound-help", "set-mic"]);
  const TEST_LINE = "有聽到聲音，就請按綠色的按鈕。"; // 有聽到 (okBtn) is the green one on both pages
  const forParents = `<p class="su-for">給爸爸媽媽</p>`;
  const okBtn = (act, label) => `<button type="button" class="btn btn-ok" data-act="${act}">${icoBtn(CHECK_ICON, label)}</button>`;
  const PHONE = () => (speech.isAppleTouch() ? "iPhone " : "手機");

  // Lines break only between the parts.
  const whole = (...parts) => parts.map((part) => `<span class="su-whole">${part}</span>`).join("");

  function renderSetSound() {
    return `
      <div data-screen="set-sound" class="view setup">
        ${forParents}
        <h1>請先確認聲音已開啟</h1>
        <p>${whole("題目以語音播放，", "沒有聲音就無法進行")}</p>
        <div class="su-pet">${petArt("cheer", 1)}</div>
        <button type="button" class="su-hear" data-act="su-hear">${setupArt.speaker}<b>播放測試</b></button>
        <div class="su-go">
          ${okBtn("su-heard", "有聽到")}
          <button type="button" class="btn btn-ghost" data-act="su-silent">${icoBtn(setupArt.silent, "沒聽到")}</button>
        </div>
      </div>
    `;
  }

  // The steps are Apple's (iPhone 使用手冊, 「將 iPhone 設為靜音」, read 2026-12-28).
  function renderSoundHelp() {
    const step = (on, title, text) => `<li>${setupArt.phone(on)}<div><b>${title}</b><p>${text}</p></div></li>`;
    return `
      <div data-screen="sound-help" class="view setup">
        ${forParents}
        <h1>如何開啟聲音</h1>
        <ol class="su-steps">
          ${step(0, "1 關閉靜音", speech.isAppleTouch() ? "撥動 iPhone 側邊的開關。沒有開關的機型，請從右上角往下滑，點選鈴鐺圖示" : "請關閉手機的靜音模式")}
          ${step(1, "2 調高音量", "請按側邊的音量鍵")}
        </ol>
        <div class="su-go">
          <button type="button" class="btn su-again" data-act="su-hear">${icoBtn(setupArt.speaker, "再聽一次")}</button>
          ${okBtn("su-heard", "有聽到")}
        </div>
      </div>
    `;
  }

  // 同意 starts a real listening at once, inside the tap, because that is what the phone asks about. It is left to
  // end by itself, with a word to say: on newer iPhones a listening that was cut short is reported to leave
  // the later ones deaf (WebKit bug 321436).
  // The words are TY's (2026-12-29: 「你應該要寫目的」, 「給家長看的 所以不要用對小朋友的語氣說」, 「寫太長了」) and have to
  // stay true: js/speech.js only uses the browser's speech recognition, so no sound reaches this app, and every unit
  // stops it when the child leaves (tests/mic-walk.cjs). 隱私 in 設定 is the one place that names Apple and
  // Google, so it stays.
  function renderSetMic() {
    const trying = S.setup && S.setup.trying;
    return `
      <div data-screen="set-mic" class="view setup" data-phase="${trying || ""}">
        ${forParents}
        <h1>${trying ? "說「你好」試試看" : "說話練習需允許<br>麥克風權限"}</h1>
        <div class="su-mic${trying ? " on" : ""}">${icons.svg("mic")}</div>
        ${trying ? `<p class="caption" role="status">${trying === "heard" ? "聽到了！" : trying === "open" ? "正在聽…" : `${PHONE()}詢問時，請選擇「允許」`}</p>` : `
        <p>${whole("遊戲中有練習說話的單元，", "會用手機的語音辨識，", "將聲音轉成文字後比對。")}</p>
        <p>${whole("麥克風只在孩子回答時開啟，", "我們不會收到或保存錄音。")}</p>
        <div class="su-go">
          ${okBtn("su-mic-yes", "同意")}
          <button type="button" class="btn btn-ghost su-no" data-act="su-mic-no"><span class="btn-ico" aria-hidden="true">${setupArt.notNow}</span><span class="btn-label">先不用<small>其他單元都能玩，之後可以在設定打開</small></span></button>
        </div>`}
      </div>
    `;
  }

  function onSetupAct(act) {
    if (act === "su-hear") { speech.speak(TEST_LINE); return true; }
    if (act === "su-silent") { openSoundHelp(S.setup || { back: "home" }); return true; }
    if (act === "su-heard") {
      const { back, again } = S.setup || {};
      if (again) {
        // Back on the same question, which is said again.
        S.route = back;
        S.setup = null;
        render();
        const btn = [...document.querySelectorAll(`#app [data-act="${again}"]`)].find((el) => !el.disabled);
        if (btn) btn.click();
      } else if (speech.recognitionSupported()) {
        S.route = "set-mic";
        render();
      } else endSetup();
      return true;
    }
    if (act === "su-mic-no") {
      store.writeRaw(MIC_KEY, "off");
      endSetup();
      return true;
    }
    if (act === "su-mic-yes") { tryMic(); return true; }
    if (act === "mic-off") { store.writeRaw(MIC_KEY, "off"); render(); return true; }
    if (act === "mic-on") {
      S.setup = { back: "parent" };
      S.route = "set-mic";
      render();
      return true;
    }
    return false;
  }

  // What the phone says when it may not listen.
  const NOT_ALLOWED = new Set(["not-allowed", "service-not-allowed", "audio-capture", "unsupported"]);

  function tryMic() {
    const setup = S.setup || (S.setup = { back: "home" });
    const alive = () => S.route === "set-mic" && S.setup === setup;
    const show = (state) => { if (alive()) { setup.trying = state; render(); } };
    speech.cancel();
    show("ask");
    speech.listen({ onOpen: () => show("open") }).then((result) => {
      store.writeRaw(MIC_KEY, !result.ok && NOT_ALLOWED.has(result.reason) ? "off" : "on");
      if (!alive()) return;
      if (!result.ok) { endSetup(); return; }
      show("heard");
      setTimeout(() => { if (alive()) endSetup(); }, 1000);
    });
  }

  function endSetup() {
    const back = (S.setup && S.setup.back) || "home";
    S.setup = null;
    S.route = back;
    render();
    if (back === "home") speech.speak("我是波波。我們來玩！");
  }

  function openSoundHelp(setup) {
    S.soundHelped = true;
    S.setup = setup;
    speech.stopListen();
    speech.cancel();
    S.route = "sound-help";
    render();
  }

  // 再聽一次 pressed three times in a row on one question opens the page on sound, once while the app is open.
  // Not in 打地鼠, where the moles do not wait.
  function threeTimes(act, el) {
    const words = `${el.textContent} ${el.getAttribute("aria-label") || ""}`;
    const run = { session: S.session, "listen-story": S.ls, "zhuyin-play": S.zy, "english-play": S.en, "taigi-play": S.tw, "math-play": S.mt, "explore-play": S.ex, game: S.game }[S.route];
    if (!run || !words.includes("再聽一次") || run.kind === "mole") { S.presses = null; return false; }
    const at = [run.index, run.at, run.step].find((n) => n !== undefined);
    const same = S.presses && S.presses.run === run && S.presses.at === at;
    S.presses = { run, at, n: same ? S.presses.n + 1 : 1 };
    if (S.presses.n < 3 || S.soundHelped) return false;
    S.presses = null;
    openSoundHelp({ back: S.route, again: act });
    return true;
  }

  // 是誰要玩呢: the children first, each with the face of the own friend; what a parent needs is small, at the bottom.
  function renderWho() {
    const profiles = store.listProfiles();
    if (!profiles.length) return renderWelcome();
    return `
      <div data-screen="who" class="view who">
        <h1>是誰要玩呢？</h1>
        <div class="who-list${profiles.length > 2 ? " more" : ""}">
          ${profiles.map((profile) => `
            <button type="button" class="who-card" data-act="use-profile" data-id="${esc(profile.id)}">
              ${kidFace(profile)}
              <strong style="--letters:${Math.max(2, Array.from(kidLabel(profile)).length)}">${esc(kidLabel(profile))}</strong>
            </button>
          `).join("")}
        </div>
        <div class="who-more">
          ${profiles.length < store.MAX_PROFILES ? `<button type="button" class="btn btn-ghost btn-add-kid" data-act="add-profile" data-back="who">${icoBtn(PLUS_ICON, "加小朋友")}</button>` : `<p class="whisper">最多四個小朋友。</p>`}
          ${familyBtn()}
        </div>
      </div>
    `;
  }

  function renderConfirmDelete() {
    const profile = store.listProfiles().find((item) => item.id === S.deleteId);
    return `
      <div data-screen="confirm-delete" class="view">
        <h1>刪除這位孩子？</h1>
        <p class="lead">將刪除${profile ? ` ${kidFace(profile)} ${esc(kidLabel(profile))} ` : "這位孩子"}的紀錄、金幣和寵物，且無法復原。其他孩子的資料不受影響。</p>
        <button type="button" class="btn btn-ghost" data-act="parent">取消</button>
        <button type="button" class="btn btn-primary" data-act="delete-yes">刪除</button>
      </div>
    `;
  }

  // The friend and the nickname of a child, on one page (TY, 2026-12-28: 「選圖像又要選寵物嗎」): after 開始玩,
  // for 加小朋友 (route "add-profile", the child is made with 好了), and for a child here who has no friend yet
  // (route "pick-pet"). The friend's face is the child's picture everywhere (js/faces.js).
  // One child can do without a nickname. With more of them each needs one to be chosen by (「可以不填嗎
  // 這樣怎麼選」), so those who have none yet are asked for here too, and 好了 stays pale until all are there.
  // S.draftNames: what is typed, by child; "" is the child of this page.
  function renderPickPet() {
    const pet = petsApi.pets.find((item) => item.id === S.draftPet) || petsApi.pets[0];
    const self = S.route === "pick-pet" ? store.activeProfile() : null;
    const others = store.listProfiles().filter((kid) => !self || kid.id !== self.id);
    const typed = S.draftNames || {};
    const asked = others.filter((kid) => !hasName(kid));
    const field = (id, face, say) => `
      <label class="pick-name">${asked.length ? face : ""}<span>${say}</span><input data-nick="${esc(id)}" class="${others.length ? "need" : ""}" maxlength="6" value="${esc(typed[id] || "")}" placeholder="綽號" autocomplete="off"></label>`;
    return `
      <div data-screen="pick-pet" class="view pick${others.length ? " has-no" : ""}${asked.length ? " two-names" : ""}">
        <h1>${others.length && !self ? "再加一個小朋友" : "選一隻好朋友"}</h1>
        <div class="pick-big">${mascot.petHtml(pet.id, "happy")}</div>
        <div class="pick-names">
          ${field("", facesApi.html(pet.id), `小朋友的綽號${others.length ? "" : "，可以不填"}`)}
          ${asked.map((kid) => field(kid.id, kidFace(kid), "這個小朋友也要有綽號")).join("")}
        </div>
        <div class="pick-pets">
          ${petsApi.pets.map((item) => `
            <button type="button" class="pick-pet${item.id === pet.id ? " on" : ""}" data-act="choose-pet" data-id="${item.id}" aria-label="${item.blurb}" aria-pressed="${item.id === pet.id}">${facesApi.html(item.id)}${item.id === pet.id ? CHECK_BADGE : ""}</button>
          `).join("")}
        </div>
        <div class="pick-go">
          <button type="button" class="btn btn-ok" data-act="save-pet">${icoBtn(CHECK_ICON, "好了")}</button>
          ${others.length ? `<button type="button" class="btn btn-ghost" data-act="${S.route === "add-profile" && S.profileReturn === "parent" ? "parent" : "who"}">先不要</button>` : ""}
        </div>
      </div>
    `;
  }

  // The nicknames still missing on renderPickPet; the page shows them by its looks alone.
  function unnamed() {
    const list = [...document.querySelectorAll("[data-nick].need")].filter((el) => !hasName({ name: el.value.trim() }));
    document.querySelectorAll("[data-nick]").forEach((el) => el.classList.toggle("empty", list.includes(el)));
    const ok = document.querySelector('[data-act="save-pet"]');
    if (ok) ok.classList.toggle("wait", list.length > 0);
    return list;
  }

  document.addEventListener("input", (event) => {
    const el = event.target;
    if (!el || !el.dataset || el.dataset.nick === undefined) return;
    S.draftNames = Object.assign({}, S.draftNames, { [el.dataset.nick]: el.value });
    unnamed();
  });

  // 商店 has two levels a child can tell apart without reading:
  //   1. 布置家 / 孵蛋 are folder tabs; the open tab joins the panel under it. The shop always
  //      opens on 布置家. It sells no food (TY, 2026-12-24: 「買點心好像沒什麼意思」): small tasks
  //      give the food for the friend.
  //   2. Inside 布置家, the place itself is one big picture that stays in the upper half of the
  //      screen while the furniture slides under it (TY, 2026-12-25: 「可以房間釘選在螢幕顯示上半
  //      嗎 這樣比較能直接看到買東西的影響」). It changes with ‹ ›, a swipe, or 「全部的家」, as on
  //      the home screen.
  // The coins are in the bar on top, so the page does not repeat them.
  // Opened from a place it has no tabs: the egg is on the shelf there.
  // The friend also says where the child is (shopLine).
  function renderShop() {
    const tab = S.shopTab === "egg" && !S.from ? "egg" : "home";
    const shopTab = (id, icon, label) => `
      <button type="button" class="shop-tab${tab === id ? " on" : ""}" data-act="shop-tab" data-id="${id}" role="tab" aria-selected="${tab === id}">
        ${id === "egg" ? eggArt.svg("egg", "ico egg-ico") : icons.svg(icon)}<b>${label}</b>
      </button>
    `;
    return `
      <div data-screen="shop" class="view">
        <h1 class="sr-only">商店</h1>
        ${S.from ? "" : `<div class="shop-tabs" role="tablist">
          ${shopTab("home", "home", "布置家")}
          ${shopTab("egg", "", "孵蛋")}
        </div>`}
        <div class="shop-panel shop-panel-${tab}" role="tabpanel">
          ${tab === "egg" ? shopEggs() : shopRooms()}
        </div>
        ${tab === "home" && capsuleApi.roomOpen(S.rewards, shopRoomPicked()) ? `<p class="whisper">買過的點一下，可以換上或收起來。</p>` : ""}
        <p class="whisper">這裡沒有真的錢。金幣不夠的話，再練習一下就夠囉。</p>
      </div>
      ${S.buyAsk ? renderBuyAsk() : ""}
      ${S.roomMap ? renderRoomMap() : ""}
    `;
  }

  // 商店 asks once before coins are spent: a big picture of the thing, its price, and two
  // buttons, 買 (or 打開 for 院子) and 不要. Putting up or taking down a thing already bought
  // costs nothing, so it is not asked.
  function buyThing(kind, id) {
    if (kind === "decor") {
      const item = capsuleApi.furnitureById(id);
      if (!item) return null;
      const art = item.spot === "wall" ? `<i class="swatch ${esc(item.art)}"></i>` : furnitureArt.pic(item.art, "buy-art");
      return { name: item.name, price: item.price, art };
    }
    if (kind === "egg") {
      return { name: "蛋", price: eggsApi.eggPrice(S.rewards), art: eggArt.svg("egg", "buy-art buy-egg") };
    }
    if (kind === "care") {
      const item = eggsApi.careById(id);
      return item ? { name: item.name, price: item.price, art: eggArt.svg(item.art || item.id, "buy-art") } : null;
    }
    if (kind === "room") {
      const room = capsuleApi.roomById(id);
      return room ? { name: room.name, price: room.price, art: `<span class="pet-stage ${roomClass(room.id)} buy-room" aria-hidden="true">${roomInner(room.id)}</span>` } : null;
    }
    return null;
  }

  // What the child has not enough coins for is pale. A tap shows how far the coins go and where more come from.
  function tooDear(price) {
    return (Number(S.rewards.coins) || 0) < price;
  }

  function askBuy(kind, id) {
    const thing = buyThing(kind, id);
    if (!thing) return;
    S.buyAsk = { kind, id };
    render();
    if (tooDear(thing.price)) { speech.speak(petsApi.lines.needCoins); return; }
    speech.speak(kind === "room" ? petsApi.roomLine(id, "ask") : petsApi.lines.askBuy);
  }

  // 買 and 不要 must be told apart without reading: green with a big tick, red with a big cross.
  const BUY_YES = `<svg class="buy-sym" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M10 25 L20 35 L39 13" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const BUY_NO = `<svg class="buy-sym" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M13 13 L35 35 M35 13 L13 35" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>`;

  function renderBuyAsk() {
    const ask = S.buyAsk;
    const thing = buyThing(ask.kind, ask.id);
    if (!thing) return "";
    if (tooDear(thing.price)) return renderNeedCoins(thing);
    const yes = ask.kind === "room" ? `打開${esc(thing.name)}` : "買";
    return `
      <div class="overlay buy-overlay">
        <div class="sheet buy-sheet" role="dialog" aria-label="${ask.kind === "room" ? `要打開${esc(thing.name)}嗎` : `要買${esc(thing.name)}嗎`}">
          <div class="buy-pic">${thing.art}</div>
          <b class="buy-name">${esc(thing.name)}</b>
          <p class="buy-price">${icons.svg("coin")}${thing.price}</p>
          <div class="buy-btns">
            <button type="button" class="buy-no" data-act="buy-no" aria-label="不要">${BUY_NO}<span>不要</span></button>
            <button type="button" class="buy-yes" data-act="buy-yes" aria-label="${yes}">${BUY_YES}<span>${yes}</span></button>
          </div>
        </div>
      </div>
    `;
  }

  // Coins come from every unit. 說話練習 gives them for what is said, so with the microphone off the button leads to
  // 學數學, which needs none.
  function coinUnit() {
    return micOff() ? { act: "math", icon: "math", name: "學數學" } : { act: "start-day", icon: "say", name: "說話練習" };
  }

  function renderNeedCoins(thing) {
    const have = Number(S.rewards.coins) || 0;
    const unit = coinUnit();
    return `
      <div class="overlay buy-overlay">
        <div class="sheet buy-sheet" role="dialog" aria-label="金幣還不夠，還差 ${thing.price - have} 枚">
          <div class="buy-pic">${thing.art}</div>
          <b class="buy-name">${esc(thing.name)}</b>
          <div class="need-coins">${icons.svg("coin")}<span class="need-bar"><i style="width:${Math.round((have / thing.price) * 100)}%"></i></span><b>${have} / ${thing.price}</b></div>
          <div class="buy-btns">
            <button type="button" class="buy-no" data-act="buy-no" aria-label="不要">${BUY_NO}<span>不要</span></button>
            <button type="button" class="buy-earn" data-act="${unit.act}" aria-label="去${unit.name}，拿金幣">${icons.svg(unit.icon)}<i aria-hidden="true">➜</i>${icons.svg("coin")}</button>
          </div>
        </div>
      </div>
    `;
  }

  function shopRoomPicked() {
    return capsuleApi.roomById(S.shopRoom) ? S.shopRoom : capsuleApi.currentRoom(S.rewards);
  }

  // What the friend says about the part of the shop the child is looking at.
  function shopLine() {
    if (S.shopTab === "egg") return noEggLine() || eggsApi.lines.shopEgg;
    const room = shopRoomPicked();
    if (!capsuleApi.roomOpen(S.rewards, room)) return petsApi.roomLine(room, "shopShut");
    return petsApi.roomLine(room, "shop");
  }

  // Another place in 布置家. The furniture starts from its first row again, right under the room.
  function goShopRoom(id) {
    if (!capsuleApi.roomById(id) || id === shopRoomPicked()) return false;
    S.shopRoom = id;
    render();
    const panel = document.querySelector(".shop-panel-home");
    const pin = panel && panel.querySelector(".shop-room");
    if (pin) {
      const top = bigApi.seen(panel).top + window.scrollY - (parseFloat(getComputedStyle(pin).top) || 0) * bigApi.zoomNow();
      if (window.scrollY > top) window.scrollTo(0, top);
    }
    speech.speak(shopLine());
    return true;
  }

  // ‹ › on the edges of the shop's room, as on the home picture. Shut places are in the row
  // too: they show a lock and how to open them.
  function shopRoomNext(step) {
    const at = capsuleApi.ROOMS.findIndex((row) => row.id === shopRoomPicked());
    return capsuleApi.ROOMS[at + step] || null;
  }

  // The place being decorated, drawn as on the home screen, with the friend who lives there.
  function shopRoomStage(room, open) {
    const friend = seatArt(dwellers(room.id)[0], "happy");
    const arrow = (step, side, sign) => {
      const to = shopRoomNext(step);
      return to ? `<button type="button" class="room-arrow ${side}" data-act="shop-room" data-id="${esc(to.id)}" aria-label="去${esc(to.name)}${capsuleApi.roomOpen(S.rewards, to.id) ? "" : "，還沒打開"}"><i aria-hidden="true">${sign}</i></button>` : "";
    };
    return `
      <div class="shop-room${open ? "" : " shut"}">
        <div class="shop-room-frame">
          <div class="pet-stage ${roomClass(room.id)} shop-stage" data-swipe="room" role="img" aria-label="${esc(room.name)}${open ? "" : "，還沒打開"}">${roomInner(room.id)}${open ? `<div class="bobo-wrap">${friend}</div>` : `<span class="thumb-lock">${icons.svg("lock")}</span>`}</div>
          <button type="button" class="shop-map" data-act="room-map" aria-label="全部的家"><span class="tag-map" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>
          ${arrow(-1, "prev", "‹")}${arrow(1, "next", "›")}
        </div>
      </div>
    `;
  }

  // 布置家: the place on top, its furniture under it.
  // A shut 院子 shows how it looks and one button to open it.
  function shopRooms() {
    const owned = new Set(S.rewards.furniture || []);
    const setup = capsuleApi.roomSetup(S.rewards);
    const room = capsuleApi.roomById(shopRoomPicked());
    const open = capsuleApi.roomOpen(S.rewards, room.id);
    const stage = shopRoomStage(room, open);
    if (!open) {
      const short = Math.max(0, room.price - (Number(S.rewards.coins) || 0));
      return `
        ${stage}
        <div class="room-open-card">
          <p class="lead">${esc(room.name)}還沒打開。打開以後，可以買${esc(room.name)}的東西來布置。</p>
          <button type="button" class="btn btn-primary room-open-btn${S.roomWanted ? " told" : ""}" data-act="open-room" data-id="${esc(room.id)}" aria-label="打開${esc(room.name)}，${room.price} 枚金幣">
            ${icons.svg("coin")}${room.price} 打開${esc(room.name)}
          </button>
          ${short ? `<p class="whisper">還差 ${short} 枚金幣。</p>` : ""}
        </div>
      `;
    }
    return `
      ${stage}
      ${capsuleApi.spotsIn(room.id).map((spot) => `
        <section class="decor-spot">
          <h2>${esc(spot.name)}</h2>
          <div class="decor-row" data-row="${esc(spot.id)}">
            ${capsuleApi.furniture.filter((item) => item.spot === spot.id).map((item) => {
              const have = owned.has(item.id);
              const on = setup[spot.id] && setup[spot.id].id === item.id;
              const state = on ? (room.id === "home" ? "擺在家裡" : `擺在${esc(room.name)}`) : have ? "收起來了" : "";
              return `
                <button type="button" class="decor-card${on ? " on" : ""}${have ? " owned" : tooDear(item.price) ? " dear" : ""}" data-act="decor" data-id="${esc(item.id)}" aria-pressed="${on ? "true" : "false"}" aria-label="${esc(item.name)}，${state || `${item.price} 枚金幣`}">
                  <span class="decor-art">${spot.id === "wall" ? `<i class="swatch ${esc(item.art)}"></i>` : furnitureArt.pic(item.art, "thumb")}</span>
                  <b>${esc(item.name)}</b>
                  ${state ? `<small class="decor-state">${state}</small>` : `<small>${icons.svg("coin")}${item.price}</small>`}
                </button>
              `;
            }).join("")}
          </div>
        </section>
      `).join("")}
    `;
  }

  // Open 院子 with coins; the friend moves there and the shop shows its things.
  function openRoom(id) {
    const result = capsuleApi.openRoom(S.rewards, id);
    if (result.did === "unknown") return;
    if (result.did === "short") {
      speech.speak(petsApi.lines.needCoins);
      return;
    }
    if (result.did === "open") { S.shopRoom = id; render(); return; }
    // A pet whose own place this is comes over at once.
    S.rewards = eggsApi.moveIn(result.rewards, id);
    const moved = seats().some((seat) => seat.egg && seat.where === id);
    S.shopRoom = id;
    if (S.from) S.from = id; // 「我們去院子玩吧！」: the way back leads there now
    store.saveRewards(S.rewards);
    render();
    speech.speak(moved ? [petsApi.roomLine(id, "open"), eggsApi.moveLine(id)] : petsApi.roomLine(id, "open"));
    chime("got");
  }

  function openRooms() {
    return friendsApi.PLACES.map((place) => place.id).filter((id) => capsuleApi.roomOpen(S.rewards, id));
  }

  function placeOpen(id) {
    if (id === "hatch") return eggsApi.hatchOpen(S.rewards);
    return capsuleApi.roomOpen(S.rewards, id);
  }

  function placeName(id) {
    if (id === "hatch") return "孵蛋房間";
    const room = capsuleApi.roomById(id);
    return room ? room.name : "";
  }

  // The place the child is in: on the home page the one in the picture, else the one last visited. While a
  // place fills the screen it stays, also when another phone of the family goes somewhere else.
  function here() {
    if (S.route === "place" && placeOpen(S.at)) return S.at;
    const seat = S.route === "home" ? homeSeat() : null;
    return seat ? seat.where : capsuleApi.currentRoom(S.rewards);
  }

  // Go to a place, from the home picture or from 「全部的家」: it fills the screen. The 孵蛋房間 has its own
  // page. A place that is still shut goes to the shop, to open it.
  function goPlace(id, line) {
    if (!capsuleApi.roomById(id)) return;
    if (!placeOpen(id)) {
      S.shopTab = "home";
      S.shopRoom = id;
      S.route = "shop";
      render();
      speech.speak(petsApi.roomLine(id, "shut"));
      return;
    }
    enterPlace(id);
    speech.speak(line || petsApi.roomLine(id, "go"));
    chime("got");
  }

  function enterPlace(id) {
    if (S.rewards.room !== id) {
      S.rewards = Object.assign({}, S.rewards, { room: id });
      store.saveRewards(S.rewards);
    }
    S.at = id;
    S.route = "place";
    render();
  }

  // Swipe the picture in 布置家 left or right to go to the next place.
  function swipeRoom(step) {
    if (backToStop() || S.route !== "shop") return;
    const to = shopRoomNext(step);
    if (to) goShopRoom(to.id);
  }

  function tapDecor(id) {
    const result = capsuleApi.tapFurniture(S.rewards, id);
    if (result.did === "unknown") return;
    if (result.did === "shut") {
      speech.speak(petsApi.roomLine(capsuleApi.spotById(result.item.spot).room, "shut"));
      return;
    }
    if (result.did === "short") {
      speech.speak(petsApi.lines.needCoins);
      return;
    }
    S.rewards = result.rewards;
    store.saveRewards(S.rewards);
    render();
    // The new thing pops once in the room above, so the child sees where it went.
    const piece = result.did === "removed" ? null : document.querySelector(`.shop-stage .spot-${capsuleApi.furnitureById(id).spot}`);
    if (piece) piece.classList.add("just-put");
    if (result.did === "bought") {
      speech.speak("買到了，好開心。");
      chime("got");
    } else {
      chime(result.did === "placed" ? "got" : "try");
    }
  }

  // ---------- 孵蛋 ----------

  function babyArt(baby, mood) {
    return mascot.petHtml(baby.id, mood || "happy", wearApi.on(S.rewards, baby.egg || "new"));
  }

  // A pet of seats(): the first friend or one from an egg.
  function seatArt(seat, mood) {
    return seat.egg ? babyArt(seat, mood) : petArt(mood);
  }

  // The bar that fills as the egg is looked after; an egg sits at its end.
  function eggBar(size) {
    const egg = eggsApi.currentEgg(S.rewards);
    const pct = eggsApi.progress(S.rewards, egg);
    return `<span class="egg-bar${size ? ` ${size}` : ""}${pct >= eggsApi.FULL ? " full" : ""}" role="progressbar" aria-label="蛋孵了多少" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></span>`;
  }

  // The 孵蛋房間: a warm room with the egg on straw (or in its nest), and the things the child gave it
  // around it.
  function hatchScene() {
    const egg = eggsApi.currentEgg(S.rewards);
    const used = egg ? eggsApi.careCounts(S.rewards, egg) : {};
    const pct = eggsApi.progress(S.rewards, egg);
    const shake = S.hatching && S.hatching.phase === "wiggle";
    // The egg rocks gently from 50 % and hard from 75 % (and while it opens).
    const rock = shake || pct >= 75 ? " wobble" : pct >= 50 ? " wobble-soft" : "";
    const marks = eggsApi.stagesAt(pct).map((id) => eggArt.svg(id, `egg-in egg-${id}`)).join("");
    return `
      ${placesApi.painting("hatch", "wide")}
      ${used.lamp ? eggArt.svg("lamp", "egg-piece hatch-lamp") : ""}
      ${used.music ? eggArt.svg("music", "egg-piece hatch-music") : ""}
      <span class="hatch-spot${S.eggPop ? ` pop-${esc(S.eggPop)}` : ""}" aria-hidden="true">
        ${egg && used.stars ? eggArt.svg("stars", "egg-piece hatch-stars") : ""}
        ${egg && used.pillow ? eggArt.svg("pillow", "egg-piece hatch-pillow") : ""}
        ${used.nest ? eggArt.svg("nest", "egg-piece hatch-nest") : eggArt.svg("straw", "egg-piece hatch-straw")}
        ${egg && !(S.hatching && S.hatching.phase === "out") ? `<span class="egg-piece hatch-egg${rock}">${eggArt.svg("egg", "egg-in")}${marks}${used.blanket ? eggArt.svg("hat", "egg-in hatch-hat") : ""}</span>` : ""}
        ${S.eggGain ? `<b class="egg-gain">+${S.eggGain}%</b>` : ""}
        ${used.nest ? eggArt.svg("nest-front", "egg-piece hatch-nest-front") : ""}
      </span>
    `;
  }

  // Who eats in a place: somebody who is there (TY, 2026-12-25: 「切換到其他房間餵食，但還是第一個房間的
  // 寵物吃」). The one asked for, else one with a gift waiting, else the hungriest.
  function eaterAt(place, pick) {
    const list = dwellers(place);
    const full = (seat) => petsApi.fullOf(S.rewards, seat.egg);
    return list.find((seat) => seat.egg === pick)
      || list.find((seat) => giftsApi.pending(S.rewards, seat.egg))
      || list.reduce((a, b) => (full(b) < full(a) ? b : a));
  }

  function careButtons() {
    const egg = eggsApi.currentEgg(S.rewards);
    const given = egg ? eggsApi.careCounts(S.rewards, egg) : {};
    // Each thing goes to an egg once: one already given is grey with a big green ✓ in place of its price.
    return `
      <div class="care-row" role="group" aria-label="照顧蛋">
        ${eggsApi.CARE.map((item) => `
          <button type="button" class="care-btn${egg ? "" : " off"}${given[item.id] ? " given" : egg && tooDear(item.price) ? " dear" : ""}" data-act="care" data-id="${esc(item.id)}" aria-label="${esc(item.name)}，${given[item.id] ? "已經給蛋了" : `${item.price} 枚金幣`}">
            ${eggArt.svg(item.art || item.id, "care-art")}
            ${given[item.id] ? `<i class="care-check" aria-hidden="true">${BUY_YES}</i>` : `<small>${icons.svg("coin")}${item.price}</small>`}
          </button>
        `).join("")}
      </div>
    `;
  }

  // With no egg on the way: may the child buy one now? "yes" | "no" (a new place first) | "full" (everybody
  // has been met).
  function eggRoom() {
    return eggsApi.currentEgg(S.rewards) ? "yes" : eggsApi.roomFor(S.rewards, openRooms(), currentPet().id);
  }

  // What the friend says when no egg can be bought; "" when one can.
  function noEggLine() {
    return { no: eggsApi.lines.needRoom, full: eggsApi.lines.allHome }[eggRoom()] || "";
  }

  function nextShutRoom() {
    const left = eggsApi.placesLeft(S.rewards, currentPet().id);
    return capsuleApi.ROOMS.find((room) => left.includes(room.id) && !capsuleApi.roomOpen(S.rewards, room.id)) || null;
  }

  // The big egg button. Everybody in the open places has been met: the next place with its lock and price,
  // an arrow, and a pale egg, so it reads "this first, then the egg". Everybody in the whole guide has been
  // met: the house with the babies looking out; a tap shows where everybody lives.
  function buyEggButton(where) {
    const price = eggsApi.eggPrice(S.rewards);
    const state = eggRoom();
    const next = nextShutRoom();
    if (state === "no" && next) {
      return `
        <button type="button" class="egg-buy need-room${where ? ` ${where}` : ""}" data-act="buy-egg" aria-label="先打開${esc(next.name)}，${next.price} 枚金幣，才能買蛋">
          <span class="pet-stage ${roomClass(next.id)} thumb-stage" aria-hidden="true">${roomInner(next.id)}<span class="thumb-lock">${icons.svg("lock")}<span class="lock-price">${icons.svg("coin")}${next.price}</span></span></span>
          <svg class="then" viewBox="0 0 40 32" aria-hidden="true" focusable="false"><path d="M4 16 H32 M21 5 L33 16 L21 27" fill="none" stroke="#d9921a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          ${eggArt.svg("egg", "egg-buy-art")}
        </button>
      `;
    }
    if (state === "full") {
      return `
        <button type="button" class="egg-buy all-home${where ? ` ${where}` : ""}" data-act="buy-egg" aria-label="家裡住滿寶寶了，去看看大家">
          ${icons.svg("home")}
          ${eggsApi.babies(S.rewards, openRooms()).slice(-3).map((b) => `<span class="home-face" aria-hidden="true">${babyArt(b, "happy")}</span>`).join("")}
        </button>
      `;
    }
    return `
      <button type="button" class="egg-buy${where ? ` ${where}` : ""}${tooDear(price) ? " dear" : ""}" data-act="buy-egg" aria-label="買一顆蛋，${price} 枚金幣">
        ${eggArt.svg("egg", "egg-buy-art")}
        <b>${icons.svg("coin")}${price}</b>
      </button>
    `;
  }

  // 全部的家: every place, the open ones first, with who lives there (up to three). A tap goes there; a shut place
  // goes to the shop to open it. The place the child is in has a green frame. The shop opens it too, to choose
  // which place to decorate. The egg is on the home page and on every shelf, so the 孵蛋房間 is not here.
  function renderRoomMap() {
    const now = S.route === "shop" ? shopRoomPicked() : here();
    const ids = capsuleApi.ROOMS.map((room) => room.id);
    const list = ids.filter(placeOpen).concat(ids.filter((id) => !placeOpen(id)));
    const all = seats();
    const card = (id) => {
      const open = placeOpen(id);
      const price = capsuleApi.roomById(id).price;
      const live = all.filter((seat) => seat.where === id);
      const gift = open && live.some((seat) => giftsApi.pending(S.rewards, seat.egg));
      const pets = live.slice(0, 3).map((seat) => `<span class="place-pet">${seatArt(seat, "happy")}</span>`).join("");
      return `
              <button type="button" class="place-card${S.route !== "home" && now === id ? " here" : ""}${open ? "" : " shut"}" data-act="map-go" data-id="${esc(id)}" aria-label="${esc(placeName(id))}${open ? (gift ? "，有禮物" : "") : `，還沒打開，${price} 枚金幣`}">
                <span class="place-photo ${roomClass(id)}" aria-hidden="true"><img class="photo-bg" src="${placesApi.src(id, "wide")}" alt="" draggable="false"><span class="place-pets n${Math.min(live.length, 3)}">${pets}</span>${open ? "" : `<span class="place-lock">${icons.svg("lock")}<span class="lock-price">${icons.svg("coin")}${price}</span></span>`}</span>
                <b>${esc(placeName(id))}</b>${gift ? `<span class="feed-gift">${icons.svg("gift")}</span>` : ""}
              </button>`;
    };
    const back = S.route === "home"
      ? `${icons.svg("home")}<span>回家</span>`
      : `<span class="back-pic"><img src="${placesApi.src(now, "wide")}" alt="" draggable="false">${BACK_ARROW}</span><span>回${S.route === "shop" ? "商店" : esc(placeName(now))}</span>`;
    return `
      <div class="place-page" role="dialog" aria-label="全部的家">
        <div class="top"><button type="button" class="icon-btn home-back${S.route === "home" ? "" : " to-place"}" data-act="map-close" aria-label="關起來">${back}</button></div>
        <div class="place-grid">${list.map(card).join("")}
        </div>
      </div>
    `;
  }

  function renderHatch() {
    const egg = eggsApi.currentEgg(S.rewards);
    return `
      <div data-screen="hatch" class="view hatch-screen">
        <div class="pet-stage ${roomClass("hatch")} hatch-stage">${roomInner("hatch")}</div>
        ${egg ? `<div class="egg-bar-wrap">${eggBar()}${eggArt.svg("egg", "bar-egg")}</div>${careButtons()}` : buyEggButton("big")}
      </div>
      ${S.hatching ? renderHatching() : ""}
      ${S.buyAsk ? renderBuyAsk() : ""}
    `;
  }

  // The egg opens: it wiggles, light comes through the cracks, and the friend jumps out. The colour of the
  // light says how rare it is before anybody can see who it is (TY, 2026-12-28: 「區分一下稀有度 … 不同的背景
  // 或是效果」): warm yellow, blue, or all colours.
  function renderHatching() {
    const h = S.hatching;
    if (h.phase === "wiggle") {
      return `<div class="overlay hatch-overlay" role="dialog" aria-label="蛋在動了"><div class="hatch-show">${eggArt.svg("egg", "hatch-big-egg wiggle")}</div></div>`;
    }
    const { stars, name } = h.baby;
    if (h.phase === "light") {
      return `<div class="overlay hatch-overlay stars-${stars}" role="dialog" aria-label="蛋在發光"><div class="hatch-show light"><span class="hatch-light" aria-hidden="true"></span><span class="hatch-crack" aria-hidden="true">${eggArt.svg("egg", "")}${eggArt.svg("crack2", "")}${eggArt.svg("crack3", "")}</span></div></div>`;
    }
    return `
      <div class="overlay hatch-overlay stars-${stars}" role="dialog" aria-label="${esc(eggsApi.hatchLine(h.baby))}">
        <div class="hatch-show out">
          <span class="hatch-glow" aria-hidden="true"></span>
          ${eggArt.svg("egg-top", "hatch-shell top")}
          <span class="hatch-baby-big">${babyArt(h.baby, "jump")}</span>
          ${eggArt.svg("egg-bottom", "hatch-shell bottom")}
          <span class="hatch-stars-row" aria-hidden="true">${starRow(stars)}</span>
          <b class="hatch-name">${esc(name)}</b>
          <span class="hatch-where" aria-hidden="true">${placeIcon(h.where, "move-art")}</span>
          <button type="button" class="buy-yes hatch-ok" data-act="hatch-ok" aria-label="好">${BUY_YES}<span>好</span></button>
        </div>
      </div>
    `;
  }

  function shopEggs() {
    const egg = eggsApi.currentEgg(S.rewards);
    return `
      <div class="shop-eggs">
        ${egg ? `
          <button type="button" class="egg-now" data-act="hatch" aria-label="蛋在孵蛋房間，點一下去看">
            ${eggArt.svg("egg", "egg-buy-art")}
            ${eggBar("mini")}
          </button>
        ` : buyEggButton()}
        ${eggRoom() === "full" ? "" : careButtons()}
        ${eggsApi.hatchOpen(S.rewards) ? `<button type="button" class="btn btn-ghost go-hatch-btn" data-act="hatch" aria-label="去孵蛋房間">${eggArt.svg("go-hatch", "btn-ico")}<span class="btn-label">孵蛋房間</span></button>` : ""}
      </div>
    `;
  }

  function openHatch() {
    S.route = "hatch";
    S.eggPop = "";
    render();
    const egg = eggsApi.currentEgg(S.rewards);
    if (egg && eggsApi.progress(S.rewards, egg) >= eggsApi.FULL) { startHatch(); return; }
    speech.speak(egg ? eggsApi.lines.hatchCare : noEggLine() || eggsApi.lines.hatchEmpty);
  }

  // Nobody left in the open places: to 布置家, on the next place with friends, whose button moves. With
  // everybody met there is nothing left to buy: home, to 全部的家 with everybody in it.
  function noEggNow() {
    const line = noEggLine();
    const next = nextShutRoom();
    if (next) {
      S.shopTab = "home";
      S.shopRoom = next.id;
      S.route = "shop";
      S.roomWanted = true;
    } else {
      S.route = "home";
      S.roomMap = true;
    }
    render();
    S.roomWanted = false;
    window.scrollTo(0, 0);
    speech.speak(line);
  }

  function askEgg() {
    if (eggsApi.currentEgg(S.rewards)) { speech.speak(eggsApi.lines.eggBusy); return; }
    if (noEggLine()) { noEggNow(); return; }
    askBuy("egg", "egg");
  }

  function askCare(id) {
    const egg = eggsApi.currentEgg(S.rewards);
    if (!egg) { speech.speak(noEggLine() || eggsApi.lines.needEgg); return; }
    if (eggsApi.progress(S.rewards, egg) >= eggsApi.FULL) { if (S.route !== "hatch") S.route = "hatch"; render(); startHatch(); return; }
    if (eggsApi.careCounts(S.rewards, egg)[id]) { speech.speak(eggsApi.lines.careDone); return; }
    askBuy("care", id);
  }

  function buyEggNow() {
    const result = eggsApi.buyEgg(S.rewards, openRooms(), currentPet().id);
    if (result.did === "busy") { render(); speech.speak(eggsApi.lines.eggBusy); return; }
    if (result.did === "no-room" || result.did === "full") { noEggNow(); return; }
    if (result.did === "short") { render(); speech.speak(petsApi.lines.needCoins); return; }
    S.rewards = Object.assign({}, result.rewards, { room: "hatch" });
    store.saveRewards(S.rewards);
    S.route = "hatch";
    S.eggPop = "egg";
    render();
    S.eggPop = "";
    speech.speak(eggsApi.lines.eggBought);
    chime("got");
  }

  function careNow(id) {
    const result = eggsApi.careEgg(S.rewards, id);
    if (result.did === "none") { render(); speech.speak(noEggLine() || eggsApi.lines.needEgg); return; }
    if (result.did === "short") { render(); speech.speak(petsApi.lines.needCoins); return; }
    if (result.did === "given") { render(); speech.speak(eggsApi.lines.careDone); return; }
    if (result.did === "unknown") { render(); return; }
    S.rewards = result.rewards;
    store.saveRewards(S.rewards);
    S.eggPop = id;
    S.eggGain = result.gain;
    render();
    S.eggPop = "";
    S.eggGain = 0;
    const played = speech.speak(result.stage ? [eggsApi.careLines[id], eggsApi.stageLines[result.stage]] : eggsApi.careLines[id]);
    chime("got");
    if (result.did === "ready") {
      hatchAfter(played, 1800, 400, () => { if (S.route === "hatch") startHatch(); });
    }
  }

  // run comes when the line is over and a little later, and at least `least` ms from now: what it says must
  // not cut the line. Whatever else sets or clears S.hatchTimer meanwhile calls it off.
  function hatchAfter(played, least, later, run) {
    clearTimeout(S.hatchTimer);
    const from = Date.now();
    const turn = S.hatchTimer = setTimeout(() => {}, 60000);
    Promise.resolve(played).then(() => {
      if (S.hatchTimer !== turn) return;
      clearTimeout(turn);
      S.hatchTimer = setTimeout(run, Math.max(later, least - (Date.now() - from)));
    });
  }

  function startHatch() {
    if (S.hatching) return;
    S.hatching = { phase: "wiggle" };
    render();
    speech.speak(eggsApi.lines.wiggle);
    clearTimeout(S.hatchTimer);
    S.hatchTimer = setTimeout(() => {
      const result = eggsApi.hatch(S.rewards, {
        firstPet: currentPet().id,
        openRooms: openRooms(),
        rng: Math.random,
      });
      if (result.did !== "hatched") { S.hatching = null; render(); return; }
      S.rewards = result.rewards;
      store.saveRewards(S.rewards);
      S.freshEgg = result.egg || eggsApi.currentEgg(S.rewards) || null;
      S.guideAt = result.baby.place;
      const show = { phase: "light", baby: Object.assign({ egg: result.egg }, result.baby), where: result.where };
      S.hatching = show;
      render();
      S.hatchTimer = setTimeout(() => {
        if (S.hatching !== show) return;
        show.phase = "out";
        render();
        chime(show.baby.stars > 1 ? "rare" : "hatch");
        hatchAfter(speech.speak(eggsApi.hatchLine(show.baby)), 2600, 0, () => { if (S.hatching === show) speech.speak(livesLine(show.baby, show.where)); });
      }, 1500);
    }, 1700);
  }

  // The green ✓ after hatching: to the new friend, where it lives; it hops and says its name. The empty nest
  // was all there was to see before.
  function meetBaby() {
    const show = S.hatching;
    S.hatching = null;
    const egg = show && show.baby && show.baby.egg;
    const seat = egg && seats().find((one) => one.egg === egg);
    if (!seat) { render(); return; }
    // With a toy out only one friend is to be seen: this one.
    S.toyTurn = Math.max(0, dwellers(seat.where).findIndex((one) => one.egg === egg));
    enterPlace(seat.where);
    tapPet(egg);
  }

  // Where a friend lives, said out loud.
  function livesLine(friend, where) {
    if (where === friend.place || (where === "home" && friend.old)) return friendsApi.homeLine(friend, where);
    return petsApi.roomLine(where, "go");
  }

  function tapBaby(egg) {
    if (egg && eggsApi.babies(S.rewards, openRooms()).some((b) => b.egg === egg)) tapPet(egg);
  }

  // A tapped pet hops and says what it is. egg "" is the first friend.
  function tapPet(egg) {
    const pet = seats().find((seat) => seat.egg === egg);
    if (!pet) return;
    S.babyJump = egg || "me";
    S.tapped = egg;
    render();
    speech.speak(pet.name);
    chime("got");
    clearTimeout(S.babyTimer);
    S.babyTimer = setTimeout(() => {
      S.babyJump = "";
      if (["place", "hatch"].includes(S.route) && !S.buyAsk && !S.hatching) render();
    }, 900);
  }

  // ---- 扭蛋 (TY, 2026-12-28: 「重新設計扭蛋的圖片 動畫 和 出來的東西」, then 「好，照圖做」). The page is drawn and moved
  // by js/capsule-machine.js; here is what a tap does. Never locked, and as often a day as the coins allow
  // (TY, 2026-12-24: 「扭蛋機不用鎖起來」, 2026-12-26: 「扭蛋次數不限」). The number a parent picked before stays
  // in meta.gameLimit and is not used.
  // S.capsule: { phase, prize } while a capsule is on its way or open. S.capSaid: what was said on this visit.
  let capShow = null;

  function renderGacha() {
    return `
      <div data-screen="gacha" class="view">
        <h1 class="sr-only">扭蛋機</h1>
        <div class="cap-stage"></div>
      </div>
    `;
  }

  // Every pet of the child with what it wears; the child's first pet comes first.
  function playFriends() {
    return dressPets().map((pet) => ({ egg: pet.egg, id: pet.id, name: pet.name, wear: wearApi.on(S.rewards, pet.egg) }));
  }

  function capMount() {
    if (capShow) { capShow.stop(); capShow = null; }
    const stage = document.querySelector('[data-screen="gacha"] .cap-stage');
    if (!stage) return;
    const pets = playFriends();
    const now = S.capsule || {};
    capShow = capsuleMachine.mount(stage, {
      phase: now.phase || "",
      prize: now.prize,
      count: capsuleApi.pool(S.rewards).length,
      coins: S.rewards.coins || 0,
      cost: capsuleApi.SPIN_COST,
      friends: pets,
      pets,
      still: hsStill(),
    }, { landed: capLanded, opened: capOpened, sound: capSound });
  }

  function capSay(key) {
    S.capSaid = S.capSaid || {};
    if (S.capSaid[key]) return;
    S.capSaid[key] = true;
    speech.speak(petsApi.lines[key]);
  }

  function capSound(name) {
    chime({ turn: "crank", pop: "pop", lit1: "lit1", lit2: "lit2", lit3: "lit3" }[name] || "try");
  }

  function openGacha() {
    // One that is not open yet waits in front of the machine, also when the child went home in between.
    if (S.capsule && S.capsule.phase === "open") S.capsule = null;
    S.capSaid = {};
    S.route = "gacha";
    render();
  }

  function spinCapsule() {
    if (!capShow || capShow.phase()) return;
    const got = capsuleApi.turn(S.rewards, Math.random);
    if (got.did === "short") {
      capShow.no();
      speech.speak(petsApi.lines.needCoins);
      return;
    }
    let prize = { item: got.item };
    if (got.did === "empty") {
      const pets = playFriends();
      prize = { pet: pets[Math.floor(Math.random() * pets.length)] };
      capSay(capsuleApi.waiting(S.rewards).length ? "capMore" : "capDone");
    } else {
      // A new toy stands out in its place at once, also where the child had put the other one away.
      S.rewards = got.item.kind === "toy" ? toysApi.putOut(got.rewards, got.item.room, got.item) : got.rewards;
      store.saveRewards(S.rewards);
      const chip = document.querySelector(".coin-chip");
      if (chip) {
        chip.setAttribute("aria-label", `金幣 ${S.rewards.coins}`);
        chip.querySelector("strong").textContent = S.rewards.coins;
      }
    }
    S.capsule = { phase: "turn", prize };
    capShow.turn(prize, { coins: S.rewards.coins || 0, count: capsuleApi.pool(S.rewards).length });
  }

  // Straight from what came out to the next turn. With too few coins the thing stays where it is.
  function spinAgain() {
    if (capsuleApi.turn(S.rewards, Math.random).did === "short") {
      nudge(document.querySelector(".cm-more"), "no", 500);
      speech.speak(petsApi.lines.needCoins);
      return;
    }
    S.capsule = null;
    render();
    spinCapsule();
  }

  function capLanded() {
    if (!S.capsule || S.capsule.phase !== "turn") return;
    S.capsule.phase = "shut";
    if (S.capsule.prize.item) capSay("capGuess");
  }

  // One tap: light comes out, and then it opens by itself (capOpened).
  function tapCapsule() {
    if (!capShow || !S.capsule) return;
    S.capsule.phase = capShow.tap();
  }

  function capOpened() {
    if (!S.capsule || S.capsule.phase === "open") return;
    S.capsule.phase = "open";
    const { item, pet } = S.capsule.prize;
    chime(item && item.stars === 3 ? "rare" : item && item.stars === 2 ? "hatch" : "got");
    speech.speak(item ? `你拿到${item.name}了！` : pet.name);
  }

  // The green button: the toy is played with in its place, the clothes go on the child's first pet.
  function useCapsule() {
    const item = S.capsule && S.capsule.prize.item;
    if (!item) return;
    S.capsule = null;
    if (item.kind === "toy") {
      enterPlace(item.room);
      speech.speak(item.name);
      return;
    }
    S.dressPet = "";
    S.dressSlot = item.slot;
    S.route = "collection";
    S.collTab = "dress";
    if (wearApi.on(S.rewards, "")[item.slot] !== item.id) {
      S.rewards = wearApi.tap(S.rewards, "", item.id).rewards;
      store.saveRewards(S.rewards);
    }
    render();
    speech.speak(item.name);
  }

  // ---------- 寵物圖鑑 (js/friends.js) ----------
  // One place on a page, with everybody who lives there: a card with number, stars, picture and name, or a
  // dark shape for one the child has not met. The card shows how rare it is (one star plain, two blue with
  // sparkles, three gold with turning colours). The places are small pictures in a row under it.

  // friend id -> the pet of seats() this child has.
  function metFriends() {
    const out = {};
    seats().forEach((seat) => { if (!out[seat.id]) out[seat.id] = seat; });
    return out;
  }

  const STAR = `<svg viewBox="0 0 64 64" focusable="false"><path d="M32 6l8 17 18 2-13 13 4 19-17-9-17 9 4-19L6 25l18-2z" fill="#f6c453" stroke="#a8783a" stroke-width="3" stroke-linejoin="round"/></svg>`;
  const starRow = (n) => STAR.repeat(n);
  const guideDots = (list, have) => `<span class="guide-dots" aria-hidden="true">${list.map((friend, i) => `<i class="${i < list.filter((one) => have[one.id]).length ? "on" : ""}"></i>`).join("")}</span>`;
  const SPARKS = [[12, 30, 13, 0], [80, 34, 16, -1], [24, 66, 10, -2], [70, 12, 9, -0.6], [88, 70, 11, -1.5], [46, 8, 9, -2.4]]
    .map(([x, y, size, delay]) => `<i style="left:${x}%;top:${y}%;width:${size}px;height:${size}px;animation-delay:${delay}s"></i>`).join("");

  function guidePlace() {
    const places = friendsApi.guidePlaces();
    const have = metFriends();
    return places.find((place) => place.id === S.guideAt)
      || places.find((place) => friendsApi.inPlace(place.id).some((friend) => have[friend.id])) || places[0];
  }

  function petGuide() {
    const have = metFriends();
    const places = friendsApi.guidePlaces();
    const at = guidePlace();
    const list = friendsApi.inPlace(at.id);
    const met = list.filter((friend) => have[friend.id]).length;
    const card = (friend) => {
      const got = have[friend.id];
      return `
          <button type="button" class="guide-card stars-${friend.stars}${got ? "" : " missing"}" data-act="${got ? "guide-who" : "guide-shadow"}" data-id="${friend.id}" aria-label="${got ? esc(friend.name) : "還沒有孵出來"}，${friend.stars} 顆星">
            <span class="guide-fx" aria-hidden="true">${friend.stars === 2 ? SPARKS : ""}</span>
            <em>${friendsApi.label(friend)}</em><span class="guide-stars" aria-hidden="true">${starRow(friend.stars)}</span>
            <img src="${mascot.petSrc(friend.id, "happy")}" alt="" draggable="false">
            ${got ? "" : `<i class="guide-ask" aria-hidden="true">？</i>`}
            <b>${got ? esc(friend.name) : "？"}</b>
          </button>`;
    };
    return `
      <section class="guide" aria-label="寵物圖鑑">
        <div class="guide-top">
          <button type="button" class="guide-at" data-act="map-go" data-id="${at.id}" aria-label="去${at.name}">${placeIcon(at.id)}${at.name}</button>
          <span class="guide-eggs" role="img" aria-label="${at.name}遇到 ${met} 隻，一共 ${list.length} 隻">${list.map((friend, i) => eggArt.svg("egg", i < met ? "" : "off")).join("")}</span>
          <span class="guide-all">${icons.svg("album")}${friendsApi.FRIENDS.filter((friend) => have[friend.id]).length} / ${friendsApi.FRIENDS.length}</span>
        </div>
        <div class="guide-page ${roomClass(at.id)}">
          ${placesApi.painting(at.id, "tall")}
          <div class="guide-cards n${list.length}">${list.map(card).join("")}</div>
        </div>
        <div class="guide-places${places.length > 7 ? " two" : ""}${places.length > 10 ? " six" : ""}" role="group" aria-label="換地方">
          ${places.map((place) => {
            const open = placeOpen(place.id);
            return `
          <button type="button" class="${place.id === at.id ? "on" : ""}${open ? "" : " shut"}" data-act="guide-at" data-id="${place.id}" aria-label="${place.name}${open ? "" : "，還沒打開"}" aria-pressed="${place.id === at.id}">
            ${placeIcon(place.id)}${guideDots(friendsApi.inPlace(place.id), have)}${open ? "" : `<i class="guide-lock" aria-hidden="true">${icons.svg("lock")}</i>`}
          </button>`;
          }).join("")}
        </div>
      </section>
    `;
  }

  // One friend: its picture in its place, its name, and three buttons with a picture each: what it says,
  // where it lives (goes there), what it likes to eat.
  function renderFriend(friend, seat) {
    const act = S.guideAct;
    const food = petsApi.foodById(friend.food);
    const many = Object.keys(metFriends()).length > 1;
    const arrow = (step, side, sign) => (many ? `<button type="button" class="room-arrow ${side}" data-act="guide-next" data-id="${step}" aria-label="換一隻"><i aria-hidden="true">${sign}</i></button>` : "");
    return `
      <div data-screen="collection" class="view friend-view">
        <div class="friend-stage stars-${friend.stars} ${roomClass(friend.place)}">
          ${placesApi.painting(friend.place, "tall")}
          ${friend.stars > 1 ? `<span class="guide-fx" aria-hidden="true">${friend.stars === 2 ? SPARKS : ""}</span>` : ""}
          <span class="friend-no">${friendsApi.label(friend)}<span class="guide-stars" aria-hidden="true">${starRow(friend.stars)}</span></span>
          <button type="button" class="friend-back" data-act="guide-back" aria-label="回圖鑑">${icons.svg("album")}</button>
          <span class="friend-pic${act ? " hop" : ""}">${seatArt(seat, act ? "jump" : "happy")}</span>
          ${act === "call" ? `<span class="friend-says">${esc(friend.call)}</span>` : act === "food" ? `<span class="friend-says"><img src="img/zhuyin/${food.pic}.webp" alt="${esc(food.text)}"></span>` : ""}
          ${arrow(-1, "prev", "‹")}${arrow(1, "next", "›")}
        </div>
        <button type="button" class="friend-name" data-act="guide-name" aria-label="${esc(friend.name)}，再聽一次">${icons.svg("speaker")}${esc(friend.name)}</button>
        <div class="friend-asks">
          <button type="button" class="call${act === "call" ? " on" : ""}" data-act="guide-do" data-id="call"><span>${icons.svg("talk")}</span>叫聲</button>
          <button type="button" class="lives" data-act="guide-do" data-id="lives"><span>${placeIcon(seat.where)}</span>住哪裡</button>
          <button type="button" class="food${act === "food" ? " on" : ""}" data-act="guide-do" data-id="food"><span><img src="img/zhuyin/${food.pic}.webp" alt="" draggable="false"></span>愛吃</button>
        </div>
      </div>
    `;
  }

  function guideFriend() {
    const seat = metFriends()[S.guideWho];
    return seat ? { friend: friendsApi.byId(seat.id), seat } : null;
  }

  function showFriend(id) {
    clearTimeout(S.guideTimer);
    S.guideWho = id;
    S.guideAct = "";
    const got = guideFriend();
    if (got) S.guideAt = got.friend.place;
    render();
    if (got) speech.speak(got.friend.name);
  }

  // ‹ ›: the friend before or after, by number, of those the child has met.
  function nextFriend(step) {
    const have = metFriends();
    const list = friendsApi.FRIENDS.filter((friend) => have[friend.id]);
    const at = list.findIndex((friend) => friend.id === S.guideWho);
    showFriend(list[(at + step + list.length) % list.length].id);
  }

  function friendDoes(what) {
    const got = guideFriend();
    if (!got) return;
    clearTimeout(S.guideTimer);
    S.guideAct = "";
    if (what === "lives") { goPlace(got.seat.where, livesLine(got.friend, got.seat.where)); return; }
    S.guideAct = what;
    render();
    speech.speak(what === "call" ? got.friend.call : friendsApi.foodLine(got.friend, petsApi.foodById(got.friend.food).text));
    S.guideTimer = setTimeout(() => {
      S.guideAct = "";
      if (S.route === "collection" && S.guideWho) render();
    }, 2200);
  }

  // 收藏 (TY, 2026-12-22: 區塊分區設計不太直覺): two big tabs on top that a child tells apart without
  // reading, each with its own picture and colour: the friend's face (寵物圖鑑) and a hat (打扮).
  // The open tab is bigger and the panel under it takes its colour. The third tab, 玩具, has the toys of
  // the 扭蛋機. (It was a sticker book until TY took that out, 2026-12-28: 「貼紙拿掉」.)
  const COLL_TABS = ["pets", "dress", "toys"];

  function collTab() {
    return COLL_TABS.includes(S.collTab) ? S.collTab : "pets";
  }

  function renderCollection() {
    const tab = collTab();
    const one = tab === "pets" ? guideFriend() : null;
    if (one) return renderFriend(one.friend, one.seat);
    const pet = currentPet();
    const tabBtn = (id, art, label) => `
      <button type="button" class="coll-tab coll-tab-${id}${tab === id ? " on" : ""}" data-act="coll-tab" data-id="${id}" role="tab" aria-selected="${tab === id}" aria-label="${label}">
        ${art}<b>${label}</b>
      </button>
    `;
    const body = tab === "dress" ? collDress() : tab === "toys" ? collToys() : petGuide();
    return `
      <div data-screen="collection" class="view coll-view coll-view-${tab}">
        <h1 class="sr-only">收藏</h1>
        <div class="coll-tabs" role="tablist">
          ${tabBtn("pets", `<img class="coll-face" src="${mascot.petSrc(pet.id, "happy")}" alt="" draggable="false">`, "寵物")}
          ${tabBtn("dress", icons.svg("hat"), "打扮")}
          ${tabBtn("toys", `<img class="coll-toy" src="img/toys/bubble.webp" alt="" draggable="false">`, "玩具")}
        </div>
        <div class="coll-panel coll-panel-${tab}" role="tabpanel">${body}</div>
      </div>
    `;
  }

  // 打扮 (TY, 2026-12-28): the pet on top, under it the clothes for one place (head, face, neck, back), all on one
  // screen. The place is picked with four round buttons, where the same pet shows it: 「Tab和下面有點分不清楚」
  // (2026-12-29, picked drawing 甲), so a kind is round with a pet in it and a thing is a square without one. A tap puts a thing on at once, a second tap takes it off. A thing the child does not have
  // is a grey shape with a small picture of where it comes from: the 扭蛋機 or the gift for three stamps.
  function dressPets() {
    return seats();
  }

  function dressPet() {
    const pets = dressPets();
    return pets.find((pet) => pet.egg === S.dressPet) || pets[0];
  }

  const DRESS_TABS = { head: "頭上戴的", face: "臉上戴的", neck: "脖子上戴的", back: "背上背的" };

  function dressSlot() {
    return wearApi.SLOTS.includes(S.dressSlot) ? S.dressSlot : "head";
  }

  // The pet close up, with only the thing for this place on. js/wear-art.js says which part of its picture.
  function dressPic(petId, slot) {
    const [x, y, side] = wearArt.closeUp(petId, slot);
    const part = (n) => `${((n / side) * 100).toFixed(1)}%`;
    return `<span class="dress-pic"><span style="width:${part(256)};left:${part(side / 2 - x)};top:${part(side / 2 - y)}">${mascot.petHtml(petId, "happy", { [slot]: wearArt.shown(petId, slot) })}</span></span>`;
  }

  function collDress() {
    const pet = dressPet();
    const many = dressPets().length > 1;
    const on = wearApi.on(S.rewards, pet.egg);
    const have = wearApi.owned(S.rewards);
    const arrow = (step, side, sign) => (many ? `<button type="button" class="room-arrow ${side}" data-act="dress-pet" data-id="${step}" aria-label="換一隻寵物"><i aria-hidden="true">${sign}</i></button>` : "");
    const cell = (item) => (have.has(item.id) ? `
      <button type="button" class="dress-thing${on[item.slot] === item.id ? " on" : ""}" data-act="wear" data-id="${item.id}" aria-pressed="${on[item.slot] === item.id}" aria-label="${esc(item.name)}">${wearArt.thumb(item)}</button>` : `
      <button type="button" class="dress-thing shut" data-act="wear-from" data-id="${item.from}" aria-label="還沒有，${item.from === "capsule" ? "在扭蛋機裡" : "在三個章的禮物裡"}">${wearArt.thumb(item)}<i class="dress-from" aria-hidden="true">${item.from === "capsule" ? icons.svg("gacha") : wearArt.GIFT}</i></button>`);
    return `
      <div class="dress-stage">
        <div class="dress-pet">${mascot.petHtml(pet.id, "happy", on)}</div>
        ${arrow(-1, "prev", "‹")}${arrow(1, "next", "›")}
      </div>
      <div class="dress-tabs" role="tablist">${wearApi.SLOTS.map((slot) => `
        <button type="button" class="dress-tab dress-${slot}${slot === dressSlot() ? " on" : ""}" data-act="dress-slot" data-id="${slot}" role="tab" aria-selected="${slot === dressSlot()}" aria-label="${DRESS_TABS[slot]}">${dressPic(pet.id, slot)}</button>`).join("")}</div>
      <div class="dress-rows dress-${dressSlot()}">${wearApi.items.filter((item) => item.slot === dressSlot()).map(cell).join("")}</div>
    `;
  }

  // 玩具: the toy that is out with a pet playing on it, and all toys under it. A tap on a toy brings it out. One
  // that the child does not have is a grey shape: from the 扭蛋機, or, while its place is shut, with that place.
  function toyOut() {
    const have = toysApi.owned(S.rewards);
    return have.find((item) => item.id === S.toyOn) || have[0] || null;
  }

  function collToys() {
    const pet = dressPet();
    const out = toyOut();
    const have = new Set(toysApi.owned(S.rewards).map((item) => item.id));
    const many = dressPets().length > 1;
    const arrow = (step, side, sign) => (many ? `<button type="button" class="room-arrow ${side}" data-act="dress-pet" data-id="${step}" aria-label="換一隻寵物"><i aria-hidden="true">${sign}</i></button>` : "");
    const cell = (item) => {
      if (have.has(item.id)) return `
        <button type="button" class="toy-cell${out === item ? " on" : ""}" data-act="toy-pick" data-id="${item.id}" aria-pressed="${out === item}" aria-label="${esc(item.name)}">${toyPlay.thumb(item.art)}</button>`;
      const open = capsuleApi.roomOpen(S.rewards, item.room);
      return `
        <button type="button" class="toy-cell shut" data-act="toy-from" data-id="${item.id}" aria-label="還沒有，${open ? "在扭蛋機裡" : `先打開${esc(capsuleApi.roomById(item.room).name)}`}">${toyPlay.thumb(item.art)}<i class="toy-from" aria-hidden="true">${open ? icons.svg("gacha") : placeIcon(item.room)}</i></button>`;
    };
    return `
      <div class="toy-stage">
        ${out ? `<button type="button" class="toy-play" data-act="toy-again" aria-label="再玩一次${esc(out.name)}"></button>` : `
        <div class="toy-none" aria-hidden="true"><img class="toy-plate" src="img/toys/base.webp" alt=""><img class="toy-pet" src="${mascot.petSrc(pet.id, "happy")}" alt=""></div>`}
        ${arrow(-1, "prev", "‹")}${arrow(1, "next", "›")}
      </div>
      <div class="toy-rows">${capsuleApi.ROOMS.map((room) => toysApi.items.filter((item) => item.room === room.id).map(cell).join("")).join("")}</div>
    `;
  }

  let toyShow = null;

  function toyMount() {
    if (toyShow) { toyShow.stop(); toyShow = null; }
    const el = document.querySelector(".toy-stage .toy-play, .place-screen .toy-play");
    if (!el) return;
    const place = S.route === "place";
    const out = place ? toysApi.out(S.rewards, here()) : toyOut();
    if (!out) return;
    const stage = el.parentElement;
    const wide = stage.clientWidth || 340;
    const size = place ? wide * 0.74 : Math.min((stage.clientHeight || 300) * 0.97, wide * 0.86);
    el.style.width = el.style.height = `${size}px`;
    // The pet that lives here, or in 收藏 the one the arrows picked, plays first; the next one is the other pet of
    // the 魔術帽.
    const pets = playFriends();
    const first = place ? player(here()).egg : dressPet().egg;
    const at = Math.max(0, pets.findIndex((pet) => pet.egg === first));
    toyShow = toyPlay.mount(el, out.art, pets.slice(at).concat(pets.slice(0, at)), { size, still: hsStill() });
  }

  function pickToy(id) {
    const item = toysApi.byId(id);
    if (!item) return;
    S.toyOn = id;
    document.querySelectorAll(".toy-cell[data-act='toy-pick']").forEach((el) => {
      el.classList.toggle("on", el.dataset.id === id);
      el.setAttribute("aria-pressed", String(el.dataset.id === id));
    });
    toyMount();
    chime("got");
    speech.speak(item.name);
  }

  function toyFrom(el) {
    const item = toysApi.byId(el.dataset.id);
    if (!item) return;
    if (capsuleApi.roomOpen(S.rewards, item.room)) { openGacha(); return; }
    nudge(el, "told", 600);
    speech.speak(petsApi.roomLine(item.room, "shut"));
  }

  // The capsule button of a place: the next toy of this place comes out, or the last one goes away.
  function nextToy() {
    const place = here();
    const next = toysApi.next(S.rewards, place);
    if (!next && !toysApi.out(S.rewards, place)) return;
    S.rewards = toysApi.putOut(S.rewards, place, next);
    store.saveRewards(S.rewards);
    render();
    chime("pop");
    if (next) speech.speak(next.name);
  }

  // From the start again, with its sound if it has one (the notes of the shell, the bang of the cannon).
  let toyRings = 0;
  function toyAgain() {
    const show = capShow || toyShow;
    if (!show) return;
    const item = capShow ? S.capsule && S.capsule.prize.item : S.route === "place" ? toysApi.out(S.rewards, here()) : toyOut();
    const sound = item && item.sound;
    if (sound) {
      if (Date.now() < toyRings) return; // its notes are still sounding: quick taps do not start them on top of each other
      toyRings = Date.now() + chimesApi.lengthOf(chimesApi.PLAYS[sound]) * 1000;
      chime(sound);
    }
    if (S.route === "place" && dwellers(here()).length > 1) {
      S.toyTurn = (S.toyTurn || 0) + 1; // the next one who lives here plays
      toyMount();
      return;
    }
    show.again();
  }

  // Only the pet and the marks change; the page is not drawn again, so quick taps all count.
  let dressTimer = 0;
  function wearThing(id) {
    const pet = dressPet();
    const got = wearApi.tap(S.rewards, pet.egg, id);
    if (got.did === "none") return;
    S.rewards = got.rewards;
    store.saveRewards(S.rewards);
    const on = wearApi.on(S.rewards, pet.egg);
    document.querySelectorAll(".dress-thing[data-act='wear']").forEach((el) => {
      const mine = Object.values(on).includes(el.dataset.id);
      el.classList.toggle("on", mine);
      el.setAttribute("aria-pressed", String(mine));
    });
    const art = () => document.querySelector(".dress-pet .pet-art");
    clearTimeout(dressTimer);
    mascot.redress(art(), pet.id, got.did === "on" ? "jump" : "happy", on);
    if (got.did === "on") {
      dressTimer = setTimeout(() => { if (dressPet().egg === pet.egg) mascot.redress(art(), pet.id, "happy", wearApi.on(S.rewards, pet.egg)); }, 1100);
      speech.speak(got.item.name);
    }
    chime(got.did === "on" ? "got" : "try");
  }

  function dressNext(step) {
    const pets = dressPets();
    const at = pets.findIndex((pet) => pet.egg === dressPet().egg);
    S.dressPet = pets[(at + step + pets.length) % pets.length].egg;
    clearTimeout(dressTimer);
    render();
  }

  // A thing the child does not have: the 扭蛋機 opens (nothing is paid there without a tap on it); the
  // gift comes with three stamps, so its small picture only shakes.
  function wearFrom(el) {
    if (el.dataset.id === "capsule") { openGacha(); return; }
    nudge(el, "told", 600);
    chime("try");
  }

  function collLine(tab) {
    if (tab === "dress") return petsApi.lines.collDress;
    if (tab === "toys") return petsApi.lines.collToys;
    return eggsApi.hatchOpen(S.rewards) ? eggsApi.lines.album : petsApi.lines.collPets;
  }

  function openCollection(tab) {
    S.route = "collection";
    S.guideWho = "";
    if (COLL_TABS.includes(tab)) S.collTab = tab;
    render();
    speech.speak(collLine(collTab()));
  }

  // ---- 餵寵物 (TY, 2026-12-24: 「餵食的地方操作有點卡卡 要往下拉」, picked 做法 1 野餐墊): the friend
  // above, all eight foods on a picnic cloth under it, everything on one screen. A tap never
  // draws the page again: the count changes at once, the food flies to the friend's mouth, is
  // bitten away, and the friend jumps. Each quick tap is counted and saved right away; the foods
  // are then eaten one after another.
  const feeding = { queue: [], flying: 0, eating: false, run: 0, shown: 0, tapAt: 0, timers: [], place: "home", who: null, gifts: 0, opening: false };
  // Where each friend's mouth is in its picture, in % of the picture's width and height.
  const MOUTHS = { bobo: [45.5, 47.5], dog: [43.5, 50], cat: [39.5, 49.5], rabbit: [41.5, 58.5], panda: [45, 49.5], dino: [36.5, 50], leopard: [39.5, 49], penguin: [50, 41], owl: [50, 47], seal: [50, 48.5], crab: [50, 76], turtle: [28.5, 64.5], duck: [50, 47.5], monkey: [50, 50.5], star: [49, 63],
    frog: [50, 43], cow: [50, 55], worm: [36, 62], alien: [50, 48], whale: [35, 69], hog: [50, 67], hippo: [50, 69], croc: [49, 57], bee: [50, 48.5], lion: [50, 54.5], horse: [33.5, 55], roo: [50, 47], peacock: [50, 53], koala: [50, 50.5], shark: [43, 71],
    raccoon: [50, 53], rhino: [50, 58.5], bat: [50, 50.5], pigeon: [51, 47.5], swan: [50, 50.5],
    pig: [50, 61.5], chick: [50, 47.5], snake: [47.5, 52.5], elephant: [54.5, 57], snail: [31.5, 60], butterfly: [50, 52.5], squirrel: [40.5, 53], deer: [50, 60], sheep: [50, 55], bear: [50, 52],
    fox: [49, 55.5], hamster: [50, 51.5], fish: [41.5, 63.5], ray: [50, 55.5], shrimp: [41.5, 58], octopus: [50, 51], slide: [31, 42], drum: [50, 54.5], sail: [44, 52], ptero: [50, 50.5],
    otter: [50, 46], capybara: [50, 51], giraffe: [50, 46], pangolin: [49, 65], sloth: [50, 51] };
  const HEART = `<svg viewBox="0 0 32 30" aria-hidden="true" focusable="false"><path d="M16 27 C4 18 2 12 3.5 8 C5.5 2.5 13 2 16 8 C19 2 26.5 2.5 28.5 8 C30 12 28 18 16 27Z"/></svg>`;

  function nestEl(sel) {
    return S.route === "nest" ? document.querySelector(`[data-screen="nest"] ${sel}`) : null;
  }

  function nestLater(fn, ms) {
    const run = feeding.run;
    feeding.timers.push(setTimeout(() => { if (run === feeding.run && S.route === "nest") fn(); }, ms));
  }

  // Open the feeding page of the place the home picture shows. The place and the one that eats
  // are kept until the page closes, so another phone in the family that moves about changes
  // nothing in the middle of a meal. pick: the egg of the one that is to eat ("" the first friend).
  function openNest(pick) {
    const asked = seats().find((seat) => pick != null && seat.egg === pick);
    const at = S.route === "nest" ? feeding.place : asked ? asked.where : here();
    const place = at === "hatch" ? "home" : at;
    const who = eaterAt(place, pick);
    S.babyJump = "";
    S.route = "nest";
    feeding.timers.forEach(clearTimeout);
    Object.assign(feeding, { queue: [], flying: 0, eating: false, run: feeding.run + 1, tapAt: 0, timers: [], place, who, gifts: giftsApi.pending(S.rewards, who.egg), opening: false });
    S.giftPrize = null;
    // Three hearts mean full. The next visit after that starts the hearts again.
    if (petsApi.fullOf(S.rewards, who.egg) >= petsApi.FULL_MAX) {
      S.rewards = petsApi.setFull(S.rewards, who.egg, 0);
      store.saveRewards(S.rewards);
    }
    feeding.shown = petsApi.fullOf(S.rewards, who.egg);
    // Have the pictures and voices ready, so the first food does not wait for the network.
    ["happy", "jump"].forEach((mood) => { new Image().src = mascot.petSrc(who.id, mood); });
    const names = petsApi.foods.filter((food) => S.rewards.basket[food.id]).map((food) => food.text);
    speech.fetchAhead([...names, petsApi.lines.yummy, petsApi.lines.full, giftsApi.lines.give, giftsApi.lines.coins]);
    render();
    if (feeding.gifts) speech.speak(giftsApi.lines.wait);
    else if (!fruitCount()) speech.speak(petsApi.lines.hungry);
  }

  function eaterArt(mood) {
    return seatArt(feeding.who, mood);
  }

  // The others of this place sit beside the one that eats; a tap brings one over to eat. The next in line
  // comes first, so tapping on reaches everybody.
  function nestOthers() {
    const list = dwellers(feeding.place);
    const at = list.findIndex((seat) => seat.egg === feeding.who.egg);
    const others = list.slice(at + 1).concat(list.slice(0, Math.max(0, at))).slice(0, 2);
    return others.map((seat, i) => `
          <button type="button" class="nest-other no-${i}" data-act="nest-pick" data-id="${esc(seat.egg)}" aria-label="換${esc(seat.name)}來吃">${seatArt(seat, "happy")}</button>`).join("");
  }

  // A small task gives food; an extra round does so only twice a day. When the day has no more
  // food to give, no button says it does.
  function earnFood() {
    const done = S.plan.tasks.every((task) => task.done);
    if ((S.plan.round || 0) + (done ? 1 : 0) > 2) return "";
    return `
      <button type="button" class="food-earn" data-act="start-day" aria-label="去說話練習，拿水果">
        ${icons.svg("say")}<i aria-hidden="true">➜</i><img src="img/zhuyin/apple.webp" alt="" draggable="false">
      </button>`;
  }

  function nestHearts() {
    const hearts = [];
    for (let i = 0; i < petsApi.FULL_MAX; i += 1) hearts.push(`<i class="${i < feeding.shown ? "on" : ""}">${HEART}</i>`);
    return hearts.join("");
  }

  function foodPlate(food) {
    const n = S.rewards.basket[food.id] || 0;
    // Every food keeps its own place, also when it is gone, so nothing moves under a quick finger.
    return `
      <button type="button" class="plate${n ? "" : " none"}" data-act="feed" data-id="${esc(food.id)}" aria-label="${n ? `餵${esc(food.text)}，有 ${n} 個` : `${esc(food.text)}，沒有了`}">
        <img src="img/zhuyin/${esc(food.pic)}.webp" alt="" draggable="false">
        <b aria-hidden="true">${n || ""}</b>
      </button>`;
  }

  function renderNest() {
    const busy = feeding.flying || feeding.eating || feeding.queue.length;
    return `
      <div data-screen="nest" class="view nest-screen">
        <div class="pet-stage ${roomClass(feeding.place)}">
          ${roomInner(feeding.place)}${nestOthers()}
          <div class="bobo-wrap float">${eaterArt("happy")}</div>
          <div class="hearts" role="img" aria-label="吃了 ${feeding.shown} 個，${petsApi.FULL_MAX} 個就飽了">${nestHearts()}</div>
          ${feeding.gifts ? giftBox() : ""}
        </div>
        <div class="picnic" role="group" aria-label="點食物餵${esc(feeding.who.name)}">
          ${petsApi.foods.map(foodPlate).join("")}
          ${fruitCount() || busy ? "" : earnFood()}
        </div>
      </div>
      ${S.giftPrize ? renderGiftPrize() : ""}
    `;
  }

  // ---- 吃飽的寵物會送金幣或裝飾品給主人 (TY, 2026-12-25; the rules are in js/gifts.js) ----
  // A box that rocks and glows stands in front of the pet until it is tapped, also on later visits.
  function giftBox(isNew) {
    return `
      <button type="button" class="gift-box${isNew ? " new" : ""}" data-act="open-gift" aria-label="${esc(feeding.who.name)}送的禮物，打開">
        <span class="gift-glow" aria-hidden="true"></span>${GIFT_ART}
      </button>`;
  }

  const GIFT_ART = `<svg class="gift-art" viewBox="0 0 84 84" aria-hidden="true" focusable="false"><g stroke="#7b5a45" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M13 37 H71 V72 a6 6 0 0 1 -6 6 H19 a6 6 0 0 1 -6 -6 Z" fill="#f7a8a8"/><path d="M36 37 H48 V78 H36 Z" fill="#f6c453"/><g class="gift-lid"><rect x="8" y="25" width="68" height="15" rx="5" fill="#f48f9b"/><path d="M36 25 H48 V40 H36 Z" fill="#f6c453"/><path d="M42 25 C30 3 12 10 19 20 C23 25 34 26 42 25 Z M42 25 C54 3 72 10 65 20 C61 25 50 26 42 25 Z" fill="#f6c453"/></g></g></svg>`;

  // One tap opens it. What is inside is saved before anything moves, so leaving now loses nothing
  // and the same gift cannot be opened again.
  function openGift() {
    if (feeding.opening || !feeding.who || !giftsApi.pending(S.rewards, feeding.who.egg)) return;
    const kid = store.activeProfile();
    const got = giftsApi.open(S.rewards, { egg: feeding.who.egg, place: feeding.place, seed: kid ? kid.id : "" });
    const before = S.rewards.coins || 0;
    S.rewards = got.rewards;
    store.saveRewards(S.rewards);
    feeding.opening = true;
    const box = nestEl(".gift-box");
    if (box) box.classList.add("open");
    chime("task");
    if (got.did === "coins") {
      speech.speak(giftsApi.lines.coins);
      flyCoins(box, before, got.coins);
      nestLater(giftGone, 1500);
      return;
    }
    nestLater(() => {
      giftGone();
      S.giftPrize = got;
      render();
      speech.speak(giftsApi.thingLine(got.item));
    }, 700);
  }

  function giftGone() {
    feeding.opening = false;
    feeding.gifts = giftsApi.pending(S.rewards, feeding.who.egg);
    const box = nestEl(".gift-box");
    if (box) box.remove();
    if (feeding.gifts) showGift();
  }

  function showGift() {
    const stage = nestEl(".pet-stage");
    if (stage && !stage.querySelector(".gift-box")) stage.insertAdjacentHTML("beforeend", giftBox(true));
  }

  // The coins fly out of the box to the coin number at the top, which counts up with each one.
  function flyCoins(box, before, n) {
    const chip = document.querySelector(".top .coin-chip");
    const total = chip && chip.querySelector("strong");
    if (!box || !chip || !box.animate) return;
    total.textContent = before;
    const from = bigApi.place(box);
    const to = bigApi.place(chip);
    const run = feeding.run;
    for (let i = 0; i < n; i += 1) {
      const el = document.createElement("span");
      el.className = "coin-fly";
      el.innerHTML = icons.svg("coin");
      const x0 = from.left + from.width / 2 - 21;
      const y0 = from.top + from.height * 0.3 - 21;
      el.style.cssText = `left:${x0}px;top:${y0}px`;
      nestEl(".picnic").appendChild(el);
      const dx = to.left + 24 - 21 - x0;
      const dy = to.top + to.height / 2 - 21 - y0;
      const side = (i - (n - 1) / 2) * 34;
      el.animate([
        { transform: "translate(0, 0) scale(0.4)", opacity: 0 },
        { transform: `translate(${side}px, -64px) scale(1.15)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${side}px, -56px) scale(1.1)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.7)`, opacity: 1 },
      ], { duration: 800, delay: i * 110, easing: "ease-in-out", fill: "both" });
      setTimeout(() => {
        el.remove();
        if (run !== feeding.run || S.route !== "nest" || !total.isConnected) return;
        total.textContent = before + i + 1;
        nudge(chip, "bump", 180);
      }, 800 + i * 110);
    }
  }

  // The thing, big, with one green ✓. It already stands in its place if that spot was empty.
  function renderGiftPrize() {
    const item = S.giftPrize.item;
    return `
      <div class="overlay buy-overlay">
        <div class="sheet buy-sheet gift-sheet" role="dialog" aria-label="${esc(giftsApi.thingLine(item))}">
          <div class="buy-pic gift-pic">${furnitureArt.pic(item.art, "buy-art")}</div>
          <b class="buy-name">${esc(item.name)}</b>
          <div class="buy-btns"><button type="button" class="buy-yes" data-act="gift-ok" aria-label="好">${BUY_YES}</button></div>
        </div>
      </div>
    `;
  }

  function closeGiftPrize() {
    const got = S.giftPrize;
    S.giftPrize = null;
    render();
    // Show the child where it went, when it stands in the room on screen.
    if (got && got.shown && got.room === feeding.place) {
      const piece = nestEl(`.piece.spot-${got.item.spot}`);
      if (piece) nudge(piece, "gift-new", 900);
    }
  }

  function feedFriend(id) {
    const plate = nestEl(`.plate[data-id="${id}"]`);
    const food = petsApi.foodById(id);
    const taken = petsApi.takeFood(S.rewards.basket, id);
    if (!food || !taken.ok) {
      if (plate) nudge(plate, "shake", 350);
      return;
    }
    S.rewards.basket = taken.basket;
    const was = petsApi.fullOf(S.rewards, feeding.who.egg);
    S.rewards = petsApi.setFull(S.rewards, feeding.who.egg, petsApi.feed(was));
    // The third heart brings a gift. It is kept from this moment; the box comes out after the bite.
    if (was < petsApi.FULL_MAX && was + 1 >= petsApi.FULL_MAX) S.rewards = giftsApi.make(S.rewards, feeding.who.egg);
    S.rewards.care = (S.rewards.care || 0) + 1;
    store.saveRewards(S.rewards);
    if (plate) {
      const n = S.rewards.basket[id] || 0;
      plate.classList.toggle("none", !n);
      plate.querySelector("b").textContent = n || "";
      plate.setAttribute("aria-label", n ? `餵${food.text}，有 ${n} 個` : `${food.text}，沒有了`);
      nudge(plate, "hit", 220);
    }
    feeding.tapAt = Date.now();
    speech.speak(food.text);
    feeding.flying += 1;
    flyFood(plate, food);
    nestLater(() => {
      feeding.flying -= 1;
      feeding.queue.push(food);
      if (!feeding.eating) eatNext();
    }, FLY_MS);
  }

  // Put a class on for a moment, starting its animation again on a second quick tap.
  function nudge(el, cls, ms) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el.nudgeTimer);
    el.nudgeTimer = setTimeout(() => el.classList.remove(cls), ms);
  }

  const FLY_MS = 360;

  function flyFood(plate, food) {
    const pet = nestEl(".bobo-wrap .pet-art img");
    if (!plate || !pet || !plate.animate) return;
    const from = bigApi.place(plate);
    const to = bigApi.place(pet);
    const [mx, my] = MOUTHS[feeding.who.id] || MOUTHS.bobo;
    const size = to.width * 0.38;
    const x0 = from.left + from.width / 2 - size / 2;
    const y0 = from.top + from.height / 2 - size / 2;
    const dx = to.left + to.width * mx / 100 - size / 2 - x0;
    const dy = to.top + to.height * my / 100 - size * 0.12 - y0;
    const el = document.createElement("img");
    el.src = `img/zhuyin/${food.pic}.webp`;
    el.alt = "";
    el.className = "food-fly";
    el.style.cssText = `left:${x0}px;top:${y0}px;width:${size}px;height:${size}px`;
    nestEl(".picnic").appendChild(el);
    el.animate([
      { transform: "translate(0, 0) scale(1.1)" },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.72}px) scale(1.25) rotate(-14deg)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(1)` },
    ], { duration: FLY_MS, easing: "ease-out", fill: "forwards" });
    setTimeout(() => el.remove(), FLY_MS);
  }

  function petFace(mood) {
    const art = nestEl(".bobo-wrap .pet-art");
    if (!art || art.dataset.mood === mood) return;
    mascot.redress(art, feeding.who.id, mood, wearApi.on(S.rewards, feeding.who.egg));
  }

  function eatNext() {
    const food = feeding.queue.shift();
    if (!food) { feeding.eating = false; return; }
    feeding.eating = true;
    petFace("happy");
    const art = nestEl(".bobo-wrap .pet-art");
    const [mx, my] = MOUTHS[feeding.who.id] || MOUTHS.bobo;
    const bite = document.createElement("span");
    bite.className = "food-bite";
    bite.style.cssText = `left:${mx}%;top:${my}%`;
    bite.innerHTML = `<img src="img/zhuyin/${esc(food.pic)}.webp" alt="">`;
    if (art) { art.classList.add("chew"); art.appendChild(bite); }
    // Others are waiting: eat faster, so the last tap is never far behind.
    const step = feeding.queue.length || feeding.flying ? 90 : 190;
    [1, 2, 3].forEach((n) => nestLater(() => { bite.dataset.bite = n; }, step * n));
    nestLater(() => {
      bite.remove();
      ateOne();
    }, step * 4);
  }

  function ateOne() {
    const before = feeding.shown;
    feeding.shown = petsApi.feed(before);
    const row = nestEl(".hearts");
    if (row) {
      row.innerHTML = nestHearts();
      row.setAttribute("aria-label", `吃了 ${feeding.shown} 個，${petsApi.FULL_MAX} 個就飽了`);
      if (feeding.shown > before) row.children[feeding.shown - 1].classList.add("pop");
    }
    floatHeart();
    if (before < petsApi.FULL_MAX && feeding.shown >= petsApi.FULL_MAX) feeding.gifts = giftsApi.pending(S.rewards, feeding.who.egg);
    if (feeding.queue.length) { eatNext(); return; }
    feeding.eating = false;
    const art = nestEl(".bobo-wrap .pet-art");
    if (art) art.classList.remove("chew");
    if (feeding.flying) return;
    // The last one tapped is eaten: the friend jumps and says so. The name of a food takes about
    // a second (its recording ends in silence), so the friend never talks over it.
    const full = feeding.shown >= petsApi.FULL_MAX;
    petFace("jump");
    chime(full ? "task" : "got");
    const tapAt = feeding.tapAt;
    const gift = feeding.gifts && !feeding.opening && !nestEl(".gift-box");
    if (gift) nestLater(showGift, 350);
    nestLater(() => {
      if (tapAt === feeding.tapAt) speech.speak(gift ? giftsApi.lines.give : full ? petsApi.lines.full : petsApi.lines.yummy);
    }, Math.max(0, 1050 - (Date.now() - tapAt)));
    nestLater(() => { if (!feeding.eating) petFace("happy"); }, full ? 2400 : 1300);
    // The basket is empty: show where more comes from, but not under a finger still tapping.
    nestLater(() => {
      const mat = nestEl(".picnic");
      if (!fruitCount() && mat && !mat.querySelector(".food-earn")) mat.insertAdjacentHTML("beforeend", earnFood());
    }, 1500);
  }

  function floatHeart() {
    const stage = nestEl(".pet-stage");
    if (!stage) return;
    const el = document.createElement("span");
    el.className = "heart-up";
    el.innerHTML = HEART;
    stage.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  // A mole drawn in the app's picture-book style; state: "" (up), "hit" (eyes shut, bonked),
  // "dizzy" (a wrong one, ducking).
  function moleArt(state) {
    const eyes = state === "hit"
      ? `<path d="M33 42 q5 -5 10 0 M57 42 q5 -5 10 0" stroke="#3a2414" stroke-width="3" fill="none" stroke-linecap="round"/>`
      : state === "dizzy"
        ? `<path d="M33 37 l9 9 M42 37 l-9 9 M58 37 l9 9 M67 37 l-9 9" stroke="#3a2414" stroke-width="3" stroke-linecap="round"/>`
        : `<circle cx="38" cy="41" r="5" fill="#3a2414"/><circle cx="62" cy="41" r="5" fill="#3a2414"/><circle cx="39.5" cy="39" r="1.6" fill="#fff"/><circle cx="63.5" cy="39" r="1.6" fill="#fff"/>`;
    return `<svg class="mole-art" viewBox="0 0 100 92" aria-hidden="true">
      <circle cx="24" cy="20" r="9" fill="#7a4e2d"/><circle cx="76" cy="20" r="9" fill="#7a4e2d"/>
      <circle cx="24" cy="20" r="4.5" fill="#e8a7a0"/><circle cx="76" cy="20" r="4.5" fill="#e8a7a0"/>
      <path d="M14 92 C12 40 26 14 50 14 C74 14 88 40 86 92 Z" fill="#8b5a34"/>
      <path d="M28 92 C28 62 38 52 50 52 C62 52 72 62 72 92 Z" fill="#d9a877"/>
      ${eyes}
      <ellipse cx="50" cy="53" rx="9" ry="6.5" fill="#f08c98"/>
      <ellipse cx="47.5" cy="51" rx="2.5" ry="1.6" fill="#fff" opacity=".7"/>
      <circle cx="28" cy="56" r="5" fill="#f6b3a8" opacity=".55"/><circle cx="72" cy="56" r="5" fill="#f6b3a8" opacity=".55"/>
      <path d="M44 62 q6 5 12 0" stroke="#3a2414" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </svg>`;
  }

  function molePic(mole) {
    if (!mole.pic) return `<span class="mole-emoji">${mole.emoji}</span>`;
    const src = mole.pic.includes("/") ? `img/${mole.pic}.webp` : `img/words/${mole.pic}.webp`;
    return `<img src="${esc(src)}" alt="" draggable="false">`;
  }

  function renderMoles(game) {
    const round = game.rounds[game.step];
    const stars = game.rounds.map((item, i) => {
      const mark = game.marks[i];
      return `<i class="${mark || (i === game.step ? "now" : "")}">${mark ? "★" : "☆"}</i>`;
    }).join("");
    const holes = round.moles.map((mole, i) => {
      const right = mole.text === round.target.text;
      let state = "down";
      if (game.phase === "up") state = game.gone.includes(i) ? "dizzy" : "up";
      if (game.phase === "help") state = right ? "up help" : "down";
      if (game.phase === "hit") state = i === game.hitAt ? "hit" : "down";
      const face = state === "hit" ? "hit" : state === "dizzy" ? "dizzy" : "";
      if (state === "up" && Date.now() - (game.upAt || 0) < 250) state += " rise";
      if (state === "up help" && !game.helpDrawn) state += " rise";
      return `
        <button type="button" class="mole-hole ${state}" data-act="mole-tap" data-i="${i}" aria-label="${esc(mole.text)}">
          <span class="mole-pop">
            <span class="mole-sign" style="--tint:${esc(mole.tint || "#F8E3B0")}">${molePic(mole)}</span>
            ${moleArt(face)}
          </span>
          ${state === "hit" ? `<span class="mole-boom" aria-hidden="true">💥</span>` : ""}
          <span class="mole-dirt" aria-hidden="true"></span>
        </button>`;
    }).join("");
    if (game.phase === "help") game.helpDrawn = true;
    const elapsed = game.phase === "up" ? Math.max(0, (Date.now() - game.upAt) / 1000) : 0;
    return `
      <div data-screen="game" data-game="mole" data-phase="${esc(game.phase)}" class="view">
        <div class="mole-stars" aria-label="打到 ${game.marks.filter((m) => m === "hit").length} 隻">${stars}</div>
        <h1>打地鼠</h1>
        <div class="mole-field">${holes}</div>
        <div class="mole-time ${game.phase === "up" ? "run" : ""}" aria-hidden="true">
          ${game.phase === "up" ? `<i style="animation-duration:${game.window}s;animation-delay:-${elapsed.toFixed(2)}s"></i>` : ""}
        </div>
        <button type="button" class="btn btn-ghost" data-act="game-again" ${game.phase === "up" || game.phase === "help" ? "" : "disabled"}>${ico("🔊", "再聽一次")}</button>
      </div>
    `;
  }

  function renderGame() {
    const game = S.game;
    if (!game) return renderHome();
    if (game.kind === "listen") {
      const cards = game.rounds[game.step].cards.map((item) => `
        <button type="button" class="choice" data-act="hear-pick" data-say="${esc(item.text)}">
          <img src="img/${esc(item.pic)}.webp" alt="" draggable="false"><span>${esc(item.text)}</span>
        </button>`);
      return `
        <div data-screen="game" data-game="listen" class="view">
          <p class="whisper">第 ${game.step + 1} / ${game.rounds.length} 題</p>
          <h1>哪一個？</h1>
          <button type="button" class="btn btn-ghost" data-act="game-again">${ico("🔊", "再聽一次")}</button>
          <div class="choice-grid">${cards.join("")}</div>
          ${game.note ? `<p class="lead">${esc(game.note)}</p>` : ""}
        </div>
      `;
    }
    if (game.kind === "mole") return renderMoles(game);
    if (game.kind === "silly") return sillyPlay.render();
    if (game.kind === "jump") {
      return `
        <div data-screen="game" data-game="jump" class="view">
          <p class="whisper">跳 ${game.step} / 3</p>
          <h1 class="word">${esc(game.word)}</h1>
          <div class="path"><i class="jumper" style="--step:${game.step}">${petArt("jump")}</i></div>
          ${game.listening && recording() ? `${micCue(false)}
            ${micSlot("jump", { target: game.word })}
          ` : `
            ${micSlot("jump", { target: game.word, label: game.retry ? "再試一次" : "我來說" })}
            <div class="btn-row">
              <button type="button" class="btn btn-ghost" data-act="game-again">${ico("🔊", "再聽一次")}</button>
              <button type="button" class="btn ${canHear() ? "btn-ghost" : "btn-primary"}" data-act="jump-help">${ico("➡️", "幫牠跳過去")}</button>
            </div>
          `}
          <p class="whisper">不用說也可以跳。說對了，牠會念這個詞。</p>
        </div>
      `;
    }
    const cards = game.cards.map((card, index) => {
      const open = card.up || card.done;
      return `<button type="button" class="flip ${open ? "up" : ""}" data-act="flip" data-i="${index}" ${card.done ? "disabled" : ""}>${open ? `<img src="img/${esc(card.pic)}.webp" alt="" draggable="false"><small>${esc(card.text)}</small>` : "？"}</button>`;
    }).join("");
    return `
      <div data-screen="game" data-game="match" class="view">
        <h1>翻牌配對</h1>
        <div class="flip-grid">${cards}</div>
        <button type="button" class="btn btn-ghost" data-act="game-again">${ico("🔊", "再聽一次")}</button>
        <p class="whisper">翻開的時候會念出來。</p>
      </div>
    `;
  }

  function boot() {
    store.ensureProfiles();
    S.rewards = store.defaultRewards();
    S.meta = store.loadMeta();
    S.plan = null;
    S.memory = store.isMemory();
    S.route = firstRoute();
    if (S.route === "child") loadActiveChild();
    startSync();
    const rawSpeak = speech.speak.bind(speech);
    speech.speak = function speakWrapped(text) {
      return rawSpeak(petLine(text));
    };
    let painted = false;
    speech.onVoiceStatus((status) => {
      const note = VOICE_NOTE[status] || "";
      const changed = S.voiceStatus !== status || S.voiceNote !== note;
      S.voiceStatus = status;
      S.voiceNote = note;
      if (changed || !painted) {
        painted = true;
        render();
      }
    });
    speech.onTtsFail((reason) => {
      if (reason === "interrupted" || reason === "canceled" || reason === "cancelled") return;
      if (S.voiceStatus === "no-taiwan" || S.voiceStatus === "missing") return;
      const note = VOICE_NOTE.failed;
      if (S.voiceStatus === "failed" && S.voiceNote === note) return;
      S.voiceStatus = "failed";
      S.voiceNote = note;
      render();
    });
    let holdTimer = null;
    document.addEventListener("pointerdown", (event) => {
      const gear = event.target.closest(".gear");
      if (!gear) return;
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        holdTimer = null;
        askParent();
      }, 650);
    });
    let swipeStart = null;
    document.addEventListener("pointerdown", (event) => {
      const stage = event.target.closest('[data-swipe="room"]');
      swipeStart = stage ? { x: event.clientX, y: event.clientY } : null;
    });
    document.addEventListener("pointerup", (event) => {
      if (!swipeStart) return;
      const dx = event.clientX - swipeStart.x;
      const dy = event.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      swipedAt = Date.now();
      swipeRoom(dx < 0 ? 1 : -1);
    });
    document.addEventListener("pointercancel", () => { swipeStart = null; });
    document.addEventListener("pointerup", () => { clearTimeout(holdTimer); });
    document.addEventListener("pointercancel", () => { clearTimeout(holdTimer); });
    document.addEventListener("click", onTap);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        cancelAutoListen();
        analyticsApi.flush();
      } else useVoice();
    });
    if (judgeApi.absorbWords) judgeApi.absorbWords(data.words);
    if (speech.loadManifest) {
      useVoice();
      window.addEventListener("online", useVoice);
      speech.loadManifest(`audio/manifest.json${buildTag()}`).then(() => {
        if (S.route === "who") speech.speak(petsApi.lines.who);
        else if (S.route === "welcome") speech.speak(petsApi.lines.welcome);
      });
    }
    watchTime();
    if (speech.watchVoices) speech.watchVoices();
    else render();
  }

  // ---------- 眼睛休息、每天玩多久 ----------
  // TY, 2026-12-25. The rules, the lines and what is saved where: js/play-time.js. Play is never cut in
  // the middle of a question: each unit asks pauseHere() before its next one, and a page without
  // questions (IDLE) stops once the child has been still for a moment.
  const IDLE = new Set(["home", "shop", "nest", "hatch", "gacha", "collection", "stories", "groups", "language", "say-done", "swap", "nap"]);
  // The parents' pages, and the ones before a child is chosen: they are not play.
  const NOT_PLAY = new Set(["parent", "confirm-clear", "confirm-delete", "add-profile", "family", "who", "welcome", "pick-pet", "set-sound", "sound-help", "set-mic", "hello", "zhuyin", "english", "taigi", "math", "explore"]);
  const TICK_MS = 2000;
  const TICK_MOST = 6000; // a longer gap means the phone slept
  const SAVE_SEC = 10;
  const FOLD_SEC = 120;
  const STILL_MS = 8000;
  let tickAt = null;
  let stillAt = 0;
  let stillKey = "";
  let awayAt = 0;
  let touched = false; // tapped since the page was opened

  // The child's times, or null before a child is chosen (S.plan is only there for the chosen one).
  function timeNow() {
    const kid = store.activeProfile();
    if (!kid || !S.plan || !S.meta || !S.rewards) return null;
    if (!S.time || S.time.id !== kid.id) S.time = { id: kid.id, saved: 0, state: playTime.clean(store.readRaw(store.slotKey("pause", kid.id))) };
    const { state } = S.time;
    const set = playTime.settings(S.meta);
    const far = farTime();
    playTime.adopt(state, far, Date.now());
    playTime.settle(state, set, Date.now(), far);
    const day = daily.taipeiToday();
    const total = playTime.totalOf(state, far, day, (S.rewards.playTime || {})[day] || 0);
    return { state, set, day, total, extra: playTime.extraOf(S.meta, day) };
  }

  // What the family's other devices know of this child's play, or null.
  function farTime() {
    return syncEngine && S.time ? syncEngine.playOf(S.time.id) : null;
  }

  // The app is put away, or another child comes: the time played here goes to the other devices now.
  function partTime() {
    foldTime();
    if (syncEngine && S.time) syncEngine.partWith(S.time.id);
  }

  function saveTime() {
    if (!S.time) return;
    S.time.saved = 0;
    const { id, state } = S.time;
    store.writeRaw(store.slotKey("pause", id), state);
    if (!syncEngine || !S.rewards) return;
    const day = state.sec ? state.day : daily.taipeiToday();
    syncEngine.sharePlay(id, playTime.share(state, farTime(), day, (S.rewards.playTime || {})[day] || 0));
  }

  // Puts the seconds counted here into the rewards, which the family's phones share. Not announced to
  // sync: it goes along with its next round, so that counting does not make the phone send all the time.
  function foldTime() {
    if (!timeNow()) return;
    const { state } = S.time;
    if (state.sec) {
      const old = new Date(Date.now() - scoreApi.DAYS * 86400000).toISOString().slice(0, 10);
      const box = Object.fromEntries(Object.entries(S.rewards.playTime || {}).filter(([day]) => day >= old));
      box[state.day] = Math.round((box[state.day] || 0) + state.sec);
      S.rewards.playTime = box;
      state.sec = 0;
      store.silently(() => store.saveRewards(S.rewards));
    }
    saveTime();
  }

  function onTick() {
    const at = window.performance.now();
    const sec = tickAt === null ? 0 : Math.min(TICK_MOST, Math.max(0, at - tickAt)) / 1000;
    tickAt = at;
    if (document.visibilityState === "hidden") { tickAt = null; return; }
    let t = timeNow();
    if (!t) return;
    if (S.route === "break") { onBreakTick(t); return; }
    if (S.peek) { if (!S.gate && !stopNow()) endPeek(); return; }
    if (NOT_PLAY.has(S.route) || S.gate || S.notice) {
      if (S.time.saved) saveTime();
      return;
    }
    if (t.state.sec && t.state.day !== t.day) { foldTime(); t = timeNow(); }
    playTime.count(t.state, sec, t.day, Date.now());
    S.time.saved += sec;
    if (S.route === "home" && t.state.sec >= FOLD_SEC) foldTime();
    else if (S.time.saved >= SAVE_SEC) saveTime();
    t = timeNow();
    const round = { "zhuyin-play": S.zy, "english-play": S.en, "taigi-play": S.tw, "math-play": S.mt, "explore-play": S.ex, session: S.session, "listen-story": S.ls }[S.route];
    const key = `${S.route}|${round ? round.phase : ""}`;
    if (key !== stillKey) { stillKey = key; stillAt = Date.now(); }
    const done = round && (round.phase === "round-end" || (round.phase === "done" && !round.taskId));
    if (!(IDLE.has(S.route) || done) || S.hatching || S.giftPrize || S.dayGift || S.buyAsk || S.restAsk) return;
    const over = -Math.min(...Object.values(playTime.left(t.state, t.set, t.total, t.extra)));
    // A child who taps on and on is stopped a minute later, between two taps.
    const long = Date.now() - stillAt;
    const still = long >= STILL_MS || (over > 60 && long >= STILL_MS / 2);
    // A rest that began on another device, which the child has left.
    const stop = playTime.stopped(t.state, t.set, t.day, t.extra, Date.now());
    if (stop) { if (long >= TICK_MS) { saveTime(); enterStop(stop); render(); } return; }
    const due = playTime.due(t.state, t.set, t.total, t.extra);
    if (due) { if (still) startBreak(due); return; }
    const soon = playTime.soon(t.state, t.set, t.total, t.extra, t.day);
    if (soon && (still || (over > -60 && long >= STILL_MS / 2))) sayNotice(soon);
  }

  // Before a unit's next question. True: it waits; go asks it later, after the notice or the rest.
  function pauseHere(go) {
    const t = timeNow();
    if (!t) return false;
    const now = playTime.stopped(t.state, t.set, t.day, t.extra, Date.now());
    if (now) {
      const route = S.route;
      enterStop(now);
      if (now === "rest") Object.assign(S.brk, { go, route });
      render();
      return true;
    }
    const due = playTime.due(t.state, t.set, t.total, t.extra);
    if (due) { startBreak(due, go); return true; }
    const soon = playTime.soon(t.state, t.set, t.total, t.extra, t.day);
    if (soon) { sayNotice(soon, go); return true; }
    return false;
  }

  // 「再玩一下下」: once, over the page the child is on, until it has been said.
  function sayNotice(kind, go) {
    const t = timeNow();
    playTime.told(t.state, kind, t.set, t.day, t.extra);
    saveTime();
    const route = S.route;
    const line = playTime.lines[kind === "bye" ? "soonBye" : "soonRest"];
    const box = document.createElement("div");
    box.className = "brk-soon";
    box.innerHTML = `<div class="brk-soon-card" role="status">${petArt("happy")}<span class="brk-soon-clock">${kind === "bye" ? playTimeArt.MOON : playTimeArt.clock(0.12)}</span><p>${esc(line).replace("，", "，<br>")}</p></div>`;
    document.body.appendChild(box);
    const from = Date.now();
    let said = false;
    S.notice = { kind };
    speech.sayFirst("");
    Promise.resolve(speech.speak(line)).then(() => { said = true; });
    const close = () => {
      if (!S.notice) return;
      clearInterval(timer);
      box.remove();
      S.notice = null;
      stillAt = Date.now();
      // A parent may have opened 家長角落 meanwhile: then the question is not asked over it.
      if (go && S.route === route) go();
    };
    const timer = setInterval(() => {
      const long = Date.now() - from;
      if (document.visibilityState !== "hidden" && ((said && long >= 2500) || long >= 9000 || long < 0)) close();
    }, 250);
    box.addEventListener("click", () => { if (Date.now() - from > 800) close(); });
  }

  function startBreak(kind, go) {
    foldTime();
    const t = timeNow();
    if (kind === "rest") playTime.startRest(t.state, t.set, Date.now());
    else playTime.endDay(t.state, t.set, t.day, t.extra, Date.now());
    saveTime();
    const route = S.route;
    speech.stopListen();
    speech.cancel();
    enterStop(kind);
    S.brk.fresh = true;
    if (kind === "rest" && go) Object.assign(S.brk, { go, route });
    else S.session = null;
    render();
  }

  function enterStop(kind) {
    cancelAutoListen();
    [lsTimer, zyTimer, enTimer, twTimer, mtTimer].forEach(clearTimeout);
    S.brk = { kind, go: null, route: "" };
    S.gate = null;
    S.restAsk = false;
    S.roomMap = false;
    S.stampCard = false;
    S.route = "break";
    // After whatever the tap that led here says. Without a tap yet the phone plays nothing.
    if (touched) setTimeout(() => sayBreak(kind), 0);
  }

  function sayBreak(line) {
    if (S.route !== "break") return;
    speech.sayFirst("");
    speech.speak(playTime.lines[line]);
  }

  // The app was closed or reloaded, or a parent came back from 家長角落, and the rest is not over.
  function stayStopped() {
    if (S.route === "break" || NOT_PLAY.has(S.route) || S.peek) return;
    const kind = stopNow();
    if (kind) enterStop(kind);
  }

  function stopNow() {
    const t = timeNow();
    return t ? playTime.stopped(t.state, t.set, t.day, t.extra, Date.now()) : "";
  }

  // 🏠 on the pages above: home, so that another child can be chosen (TY, 2026-12-26: 「休息後 要可以到首頁
  // 不然無法切換小朋友」). S.peek: home is shown while this child still has to stop. The friend sleeps there too,
  // no time is counted, and everything but 換人 and ⚙️ leads back to the rest.
  function leaveStop() {
    S.brk = null;
    S.gate = null;
    S.peek = Boolean(stopNow());
    stillAt = Date.now();
    goHome();
  }

  const PEEK_ACTS = new Set(["who", "parent", "parent-hold", "gate-key", "gate-close"]);

  // True when a tap or a swipe on that home page led back.
  function backToStop() {
    if (!S.peek || S.route !== "home") return false;
    const kind = stopNow();
    if (!kind) { endPeek(); return false; }
    speech.sayFirst("");
    speech.cancel();
    enterStop(kind);
    render();
    return true;
  }

  // The rest is over, or it is a new day, while home was shown.
  function endPeek() {
    S.peek = false;
    saveTime();
    loadActiveChild();
    render();
  }

  function onBreakTick(t) {
    const kind = playTime.stopped(t.state, t.set, t.day, t.extra, Date.now());
    const brk = S.brk;
    if (brk.kind === "wake") return;
    if (brk.kind === "rest" && kind === "bye") { enterStop(kind); render(); return; } // the day ended on another device
    if (brk.kind === "bye") {
      if (kind === "bye") return;
      // A new day, or more time from a parent's phone.
      loadActiveChild();
      render();
      return;
    }
    if (kind === "rest") {
      const clock = document.querySelector("[data-brk-clock]");
      const now = playTime.restLeft(t.state, Date.now());
      if (clock && clock.dataset.min !== String(now.minutes)) {
        clock.dataset.min = now.minutes;
        clock.innerHTML = playTimeArt.clock(now.part);
        clock.setAttribute("aria-label", `還要休息 ${now.minutes} 分鐘`);
      }
      return;
    }
    saveTime();
    brk.kind = "wake";
    S.gate = null;
    render();
    sayBreak("wake");
  }

  function afterRest() {
    const brk = S.brk;
    S.brk = null;
    stillAt = Date.now();
    speech.cancel();
    speech.unlock();
    if (brk && brk.go) {
      S.route = brk.route;
      brk.go();
      return;
    }
    S.session = null;
    S.route = "home";
    render();
  }

  function renderBreak() {
    const brk = S.brk;
    if (!brk) return renderHome();
    const brkHome = `<button type="button" class="brk-home" data-act="brk-home" aria-label="回首頁，可以換小朋友">${icons.svg("home")}</button>`;
    if (brk.kind === "wake") {
      return `
        <div data-screen="wake" class="view welcome">
          ${brkHome}
          <div class="bobo-wrap">${petArt("jump")}</div>
          <h1>我睡飽了！</h1>
          <button type="button" class="btn btn-primary btn-start" data-act="brk-go" aria-label="繼續玩">${icoBtn(PLAY_ICON, "繼續玩")}</button>
        </div>
      `;
    }
    const bye = brk.kind === "bye";
    const now = playTime.restLeft(timeNow().state, Date.now());
    const fresh = brk.fresh;
    brk.fresh = false;
    return `
      <div data-screen="${brk.kind}" class="brk">
        ${brkHome}
        <button type="button" class="brk-gear" data-act="brk-gate" aria-label="大人可以按這裡改時間，讓小朋友繼續玩"><span>大人可以按這裡改時間，<br>讓小朋友繼續玩</span>${icons.svg("gear")}</button>
        <button type="button" class="brk-scene" data-act="brk-again" aria-label="${bye ? "明天見" : "看看遠遠的地方"}">
          ${playTimeArt.scene(brk.kind)}
          <span class="brk-pet">${petArt("sleepy")}${fresh ? `<span class="brk-awake">${petArt("happy")}</span>` : ""}</span>
        </button>
        ${bye ? `
        <div class="brk-row" aria-hidden="true">${playTimeArt.MOON}${playTimeArt.ARROW}${playTimeArt.SUN}</div>
        <p class="brk-text">今天玩好多了，明天見！</p>` : `
        ${playTimeArt.HANDOVER}
        <p class="brk-text">把手機拿給大人，<br>眼睛看看遠遠的地方。</p>
        <span class="brk-clock" data-brk-clock data-min="${now.minutes}" role="img" aria-label="還要休息 ${now.minutes} 分鐘">${playTimeArt.clock(now.part)}</span>`}
      </div>
    `;
  }

  // 家長角落 opens only with an answer a young child does not know: while the child has to stop, and
  // always (TY, 2026-12-26: 「要，先答乘法」), or a child could switch the rest off beforehand. Every way in
  // comes through here. It is asked once: not again on the pages a parent opens from there, until the
  // child's side of the app is shown, the page is opened again, or the phone was away for AWAY_MS.
  const PARENT_SIDE = new Set(["set-sound", "sound-help", "set-mic", "parent", "confirm-clear", "confirm-delete", "add-profile", "pick-pet", "groups", "language", "zhuyin", "english", "taigi", "math", "explore"]);
  const AWAY_MS = 5 * 60000;

  function askParent() {
    if (S.gate) return;
    if (S.unlocked && S.route !== "break") S.route = "parent";
    else { cancelAutoListen(); S.gate = playTime.gate(); }
    render();
  }

  // The phone was put down on the parents' pages: whoever picks it up later starts at home.
  function lockAfter(ms) {
    if (!S.unlocked || ms < AWAY_MS) return;
    S.unlocked = false;
    if (store.activeProfile()) loadActiveChild();
    else S.route = "who";
    render();
  }

  function renderGate() {
    const { a, b, typed } = S.gate;
    return `
      <div class="overlay buy-overlay">
        <div class="sheet gate-sheet" role="dialog" aria-label="家長">
          <p>給爸爸媽媽：請按答案。</p>
          <p class="gate-sum">${a} × ${b} = <b>${esc(typed.padEnd(2, "＿"))}</b></p>
          <div class="gate-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button type="button" class="btn btn-ghost" data-act="gate-key" data-id="${n}">${n}</button>`).join("")}</div>
          <button type="button" class="btn btn-tiny" data-act="gate-close">返回</button>
        </div>
      </div>
    `;
  }

  function onGateKey(digit) {
    const gate = S.gate;
    if (!gate) return;
    gate.typed += digit;
    if (gate.typed.length < 2) { render(); return; }
    S.gate = null;
    if (Number(gate.typed) !== gate.a * gate.b) { render(); return; }
    speech.cancel();
    // From a stop: straight to 使用時間, with a button that lets the child play on (TY, 2026-12-26:
    // 「提示大人可以到設定修改時間 小朋友繼續玩」).
    if (S.route === "break" || S.peek) {
      S.brk = null;
      S.session = null;
      S.fromStop = true;
      S.folds = Object.assign({}, S.folds, { every: true, rest: true, limit: true });
      S.meta.parentTab = "settings";
      store.saveMeta(S.meta);
    }
    S.unlocked = true;
    S.route = "parent";
    render();
    window.scrollTo(0, 0);
    const card = S.fromStop && document.querySelector(".time-card");
    if (card) card.scrollIntoView();
  }

  // True when the tap was one of these.
  function onTimeAct(act, el) {
    if (act === "brk-gate") { askParent(); return true; }
    if (act === "brk-home") { leaveStop(); return true; }
    if (!PEEK_ACTS.has(act) && backToStop()) return true;
    if (act === "gate-key") { onGateKey(el.dataset.id); return true; }
    if (act === "gate-close") { S.gate = null; render(); return true; }
    if (act === "brk-again") { sayBreak(S.brk && S.brk.kind === "bye" ? "bye" : "asleep"); return true; }
    if (act === "brk-go") { afterRest(); return true; }
    if (act === "play-on" || act === "time-more") {
      const t = timeNow();
      if (!t) return true;
      const kind = parentStop(t);
      if (act === "time-more" || kind === "bye") {
        S.meta.dayExtra = { day: t.day, min: playTime.more(t.set, t.total, t.extra) };
        store.saveMeta(S.meta);
      }
      if (act === "time-more" && !kind) { render(); return true; }
      playTime.endRest(t.state, Date.now());
      saveTime();
      goHome();
      return true;
    }
    if (act === "nap-pick") {
      const unit = el.dataset.id;
      if (!stampApi.UNITS.includes(unit)) return true;
      S.meta[stampApi.napKey(unit)] = !stampApi.napOn(S.meta, unit);
      store.saveMeta(S.meta);
      render();
      return true;
    }
    const field = { "rest-every": ["restEvery", playTime.EVERY], "rest-for": ["restFor", playTime.REST], "day-limit": ["dayLimit", playTime.LIMIT] }[act];
    if (!field) return false;
    const value = Number(el.dataset.id);
    if (field[1].includes(value)) {
      const before = timeNow();
      const kind = before && parentStop(before);
      const changed = before && value !== before.set[{ restEvery: "every", restFor: "rest", dayLimit: "limit" }[field[0]]];
      S.meta[field[0]] = value;
      store.saveMeta(S.meta);
      // The child who is waiting has it at once: another time to play ends the rest, another length of the
      // rest counts for this one too.
      const t = changed && kind ? timeNow() : null;
      if (t) {
        if (kind === "rest" && act === "rest-for") playTime.relength(t.state, value, Date.now());
        else if (kind === "rest" ? act === "rest-every" : !parentStop(t)) playTime.endRest(t.state, Date.now());
        saveTime();
      }
      render();
    }
    return true;
  }

  // The stop as a parent sees it on 使用時間: also a day that is still over after another limit was picked.
  function parentStop(t) {
    return playTime.stopped(t.state, t.set, t.day, t.extra, Date.now())
      || (S.fromStop && playTime.due(t.state, t.set, t.total, t.extra) === "bye" ? "bye" : "");
  }

  function renderTimeSettings() {
    const t = timeNow();
    if (!t) return "";
    const chips = (act, list, now, none) => `<div class="filters">${list.map((n) => `<button type="button" class="chip ${now === n ? "on" : ""}" data-act="${act}" data-id="${n}">${n ? `${n} 分` : none}</button>`).join("")}</div>`;
    const said = (n, none) => (n ? `${n} 分` : none);
    const stop = parentStop(t);
    const played = Math.floor(t.total / 60);
    const naps = stampApi.UNITS.filter((unit) => stampApi.napOn(S.meta, unit));
    return `
      <div class="folds time-card">
        <div class="folds-top">
          <div class="card-head"><h2>使用時間</h2><span>今日已使用 ${played} 分鐘${t.set.limit ? `，上限 ${t.set.limit + t.extra} 分鐘` : ""}</span></div>
          ${stop || S.fromStop ? `<p><strong>${stop === "rest" ? `休息中，剩餘 ${playTime.restLeft(t.state, Date.now()).minutes} 分鐘。` : stop === "bye" ? "今日使用時間已達上限。" : "休息時間已結束。"}</strong></p>
          <button type="button" class="btn btn-primary" data-act="play-on">${stop === "bye" ? `延長 ${playTime.MORE} 分鐘` : "繼續使用"}</button>` : ""}
        </div>
        ${fold("every", "連續使用多久後休息", said(t.set.every, "不休息"), () => chips("rest-every", playTime.EVERY, t.set.every, "不休息"))}
        ${t.set.every ? fold("rest", "每次休息時間", said(t.set.rest, ""), () => chips("rest-for", playTime.REST, t.set.rest, "")) : ""}
        ${fold("limit", "每日使用上限", said(t.set.limit, "不限制"), () => `
        ${chips("day-limit", playTime.LIMIT, t.set.limit, "不限制")}
        ${t.set.limit && !stop && !S.fromStop ? `<button type="button" class="btn btn-ghost" data-act="time-more">今日延長 ${playTime.MORE} 分鐘</button>` : ""}
        <p class="whisper">時間到時，會在完成當前題目後停止。衛福部建議：每使用螢幕 30 分鐘休息 10 分鐘，每日不超過 1 小時。</p>`)}
        ${fold("nap", "連玩三輪後休息", naps.length > 1 ? `${naps.length} 個單元` : naps.length ? UNIT_LOOK[naps[0]].name : "已關閉", () => `
        <p>點選要套用的單元。連玩三輪後，要先玩一輪其他單元才能再玩。每天重新計算。</p>
        <div class="filters nap-picks">${stampApi.UNITS.map((unit) => `<button type="button" class="chip ${naps.includes(unit) ? "on" : ""}" data-act="nap-pick" data-id="${unit}" aria-pressed="${naps.includes(unit)}">${UNIT_LOOK[unit].name}</button>`).join("")}</div>`)}
      </div>
    `;
  }

  function watchTime() {
    setInterval(onTick, TICK_MS);
    document.addEventListener("pointerdown", () => { stillAt = Date.now(); });
    document.addEventListener("click", () => { stillAt = Date.now(); touched = true; });
    document.addEventListener("visibilitychange", () => {
      tickAt = null;
      if (document.visibilityState === "hidden") { awayAt = Date.now(); partTime(); return; }
      lockAfter(Date.now() - awayAt);
      onTick();
    });
    window.addEventListener("pagehide", partTime);
  }

  // ---------- 每日集章、換一個玩 ----------
  // TY, 2026-12-26: 「如果不希望小朋友一直只玩少數單元 可以怎麼做」, 「兩個都做」. Which stamps, the gift and
  // when to offer something else: js/day-stamps.js. Everything here shows the units by the pictures and
  // colours of the home buttons, so a child who cannot read knows them.
  const UNIT_LOOK = {
    say: { act: "start-day", icon: "say", name: "說話練習" },
    math: { act: "math", icon: "math", name: "學數學" },
    explore: { act: "explore", icon: "explore", name: "小小探險家" },
    zhuyin: { act: "zhuyin", icon: "zhuyin", name: "認識注音" },
    english: { act: "english", icon: "abc", name: "學英文" },
    taigi: { act: "taigi", icon: "taigi", name: "學台語" },
  };
  const UNIT_OF_ACT = { "start-day": "say", math: "math", "mt-open": "math", explore: "explore", "ex-open": "explore", zhuyin: "zhuyin", "zy-open": "zhuyin", english: "english", "en-open": "english", taigi: "taigi", "tw-open": "taigi" };
  const SWAP_GUARD = 700; // a second quick tap on 再玩一次 must not choose for the child
  const GIFT_OPENS = 600; // the lid moves before the page with what is inside
  const PAW = `<svg class="ds-paw" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="18.5" fill="#e2574c" stroke="#fff" stroke-width="2.5"/><g fill="#fff"><ellipse cx="20" cy="25.5" rx="7" ry="5.6"/><ellipse cx="11" cy="18.5" rx="2.7" ry="3.5"/><ellipse cx="17" cy="13.5" rx="2.7" ry="3.6"/><ellipse cx="23.5" cy="13.5" rx="2.7" ry="3.6"/><ellipse cx="29" cy="18.5" rx="2.7" ry="3.5"/></g></svg>`;
  const AGAIN = `<svg class="ds-again" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M50 22 A21 21 0 1 0 53 35" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M53 9 V25 H37 Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;

  // The round just finished brought the gift: 說話練習 does not go on by itself before the child has chosen.
  const giftWaits = () => Boolean(S.stampNew) && stampCard().gift === "ready";
  const stampCard = () => stampApi.card(S.rewards, daily.taipeiToday());

  // A round of a unit is finished: its mark for today, its stamp if the friend wants it, and the rounds
  // in a row. whole: false for the stamp of 說話練習, which comes before its whole round is done.
  function unitDone(unit, whole) {
    const day = daily.taipeiToday();
    S.stampNew = "";
    S.woke = "";
    if (!stampApi.played(S.rewards, day, unit)) {
      S.rewards = stampApi.mark(S.rewards, day, unit);
      store.saveRewards(S.rewards);
      if (stampApi.wanted(S.rewards, day).includes(unit)) S.stampNew = unit;
    }
    if (whole === false) return;
    setRun(stampApi.addRound(S.meta.roundRun, day, unit));
  }

  // S.woke: the unit that this round or task has woken up. Shown and said on the page it ends on, then at home.
  function setRun(run) {
    const was = napping();
    S.meta.roundRun = run;
    store.saveMeta(S.meta);
    S.woke = was && !napping() ? was : "";
  }

  // A small task of 說話練習 is finished (called once it is marked done).
  function sayTaskDone() {
    const left = S.plan.tasks.filter((task) => !task.done).length;
    S.stampNew = "";
    S.woke = "";
    if (!left || (S.plan.round || 0) > 0 || S.plan.tasks.length - left >= stampApi.SAY_TASKS) unitDone("say", !left);
    if (left) setRun(stampApi.addTask(S.meta, daily.taipeiToday()));
  }

  // What is said when a round is finished, then about the stamp it brought, and that a unit is awake.
  function withStamp(line, stampOnly) {
    const more = [];
    if (S.stampNew) more.push(stampApi.lines[stampCard().gift === "ready" ? "full" : "stamp"]);
    if (S.woke && !stampOnly) more.push(...napLines(S.woke, "awake"));
    return more.length ? [line].concat(more) : line;
  }

  function stampSlots() {
    return stampCard().units.map(({ unit, on }) => `<span class="ds-slot u-${unit}${on ? " on" : ""}${S.stampNew === unit ? " new" : ""}">${icons.svg(UNIT_LOOK[unit].icon)}${on ? PAW : ""}</span>`).join("");
  }

  function stampLabel() {
    const { units, gift } = stampCard();
    const names = (on) => units.filter((row) => row.on === on).map((row) => UNIT_LOOK[row.unit].name).join("、");
    if (gift) return "今天的三個章都蓋好了";
    return `今天的章，還要玩${names(false)}${names(true) ? `，蓋好了${names(true)}` : ""}`;
  }

  const stampGift = (cls) => `<button type="button" class="ds-gift ${cls}" data-act="stamp-gift" aria-label="三個章都蓋好了，打開禮物"><span class="gift-glow" aria-hidden="true"></span>${GIFT_ART}</button>`;

  // On the home picture: the three stamps, or the gift until it is opened.
  function stampPill() {
    if (stampCard().gift === "ready") return stampGift("ds-home-gift");
    const slots = stampSlots();
    S.stampNew = ""; // it comes down here once, not again each time the page is drawn
    return `<button type="button" class="ds-pill" data-act="stamp-card" aria-label="${esc(stampLabel())}">${slots}</button>`;
  }

  // On the page of a finished round that brought a stamp: the new one comes down on the card.
  // The unit it has woken up stands beside it: a button once the round is over, and a picture between two
  // small tasks of 說話練習, which goes on by itself.
  function stampRow(going) {
    const ready = Boolean(S.stampNew) && stampCard().gift === "ready";
    const stamps = S.stampNew ? `<span class="ds-row-slots" role="img" aria-label="${esc(stampLabel())}">${stampSlots()}</span>${ready ? stampGift("ds-row-gift") : ""}` : "";
    const up = !S.woke ? "" : going
      ? `<span class="nap-up" role="img" aria-label="${UNIT_LOOK[S.woke].name}醒來了">${napArt.sunny(S.woke)}</span>`
      : `<button type="button" class="nap-up" data-act="${UNIT_LOOK[S.woke].act}" aria-label="${UNIT_LOOK[S.woke].name}醒來了，去玩">${napArt.sunny(S.woke)}</button>`;
    return stamps || up ? `<div class="ds-row${ready && up ? " both" : ""}">${stamps}${up}</div>` : "";
  }

  // The unit as a big button in the colour of its home button. want: its stamp is still to come.
  function unitCard(unit, state) {
    const look = UNIT_LOOK[unit];
    return `<button type="button" class="ds-card u-${unit}${state === "on" ? " on" : ""}" data-act="${look.act}" data-unit="${unit}" aria-label="${look.name}${state === "on" ? "，章蓋好了" : ""}">
      ${unit === napping() ? napArt.asleep(unit) : icons.svg(look.icon)}<b class="ds-name">${look.name}</b>${state ? `<span class="ds-mark">${state === "on" ? PAW : ""}</span>` : ""}
    </button>`;
  }

  // The line, then the name of each unit while its button is lit. A tap may come at any time.
  function sayUnits(line, units) {
    const lead = [].concat(line);
    const light = (unit) => document.querySelectorAll(".ds-card").forEach((el) => el.classList.toggle("saying", Boolean(unit) && el.dataset.unit === unit));
    speech.sayFirst("");
    speech.speak(lead.concat(units.map((unit) => `${UNIT_LOOK[unit].name}，`)), (i) => light(units[i - lead.length] || "")).then(() => light(""));
  }

  function openStampCard() {
    S.stampCard = true;
    render();
    const { units, gift } = stampCard();
    if (gift) { speech.speak(stampApi.lines.tomorrow); return; }
    sayUnits(stampApi.lines.want, units.filter((row) => !row.on).map((row) => row.unit));
  }

  function renderStampCard() {
    const { units, gift } = stampCard();
    return `
      <div class="overlay buy-overlay">
        <div class="sheet ds-sheet" role="dialog" aria-label="${esc(stampLabel())}">
          <div class="ds-head"><span class="ds-pet">${petArt(gift ? "jump" : "happy")}</span><span class="ds-goal${gift ? " got" : ""}" aria-hidden="true">${GIFT_ART}</span></div>
          <div class="ds-cards n3">${units.map((row) => unitCard(row.unit, row.on ? "on" : "want")).join("")}</div>
          <div class="buy-btns"><button type="button" class="buy-no" data-act="stamp-close" aria-label="關起來">${BUY_NO}<span>關起來</span></button></div>
        </div>
      </div>
    `;
  }

  // What is inside is saved before anything moves. From the page of a round it opens at home, where the
  // thing goes up.
  function openDayGift(box) {
    const day = daily.taipeiToday();
    const kid = store.activeProfile();
    const got = stampApi.open(S.rewards, { day, seed: kid ? kid.id : "" });
    if (got.did === "none") { render(); return; }
    S.rewards = got.rewards;
    store.saveRewards(S.rewards);
    S.dayGift = got;
    const from = S.route;
    box.classList.add("open");
    chime("hatch");
    setTimeout(() => {
      if (S.route !== from) return; // it waits at home
      goHome();
      showDayGift();
    }, GIFT_OPENS);
  }

  function dayGiftLine(got) {
    return got.did === "coins" ? stampApi.lines.coins : stampApi.thingLine(got.item);
  }

  let giftShow = null;
  function showDayGift() {
    speech.speak(dayGiftLine(S.dayGift));
    if (giftShow) giftShow.stop();
    const canvas = document.querySelector(".ds-sky");
    giftShow = canvas ? fireworksApi.start(canvas, { tier: "big", floors: 0, half: 0, still: hsStill(), onBurst: (size) => { if (S.dayGift) hsPop(size); } }) : null;
  }

  function renderDayGift() {
    const got = S.dayGift;
    const inside = got.item
      ? `<div class="buy-pic gift-pic">${got.did === "wear" ? wearArt.thumb(got.item) : furnitureArt.pic(got.item.art, "buy-art")}</div><b class="buy-name">${esc(got.item.name)}</b>`
      : `<div class="buy-pic gift-pic ds-coins">${icons.svg("coin")}<b>${got.coins}</b></div>`;
    return `
      <div class="overlay buy-overlay ds-night">
        <canvas class="ds-sky" aria-hidden="true"></canvas>
        <div class="sheet buy-sheet gift-sheet" role="dialog" aria-label="${esc(dayGiftLine(got))}">
          ${inside}
          <div class="buy-btns"><button type="button" class="buy-yes" data-act="stamp-gift-ok" aria-label="好">${BUY_YES}</button></div>
        </div>
      </div>
    `;
  }

  // The place the thing stands in fills the screen, and shows it. With new clothes the first friend stands
  // on the home page, and has them on.
  function closeDayGift() {
    const got = S.dayGift;
    S.dayGift = null;
    if (giftShow) giftShow.stop();
    giftShow = null;
    if (got && got.did === "wear") S.seat = "";
    if (got && got.room && got.shown && placeOpen(got.room)) enterPlace(got.room);
    else render();
    const piece = got && got.room && got.shown && document.querySelector(`.place-screen .piece.spot-${got.item.spot}`);
    if (piece) nudge(piece, "gift-new", 900);
  }

  // Another round of the same unit is about to start. True: the friend holds out other ones first. Not
  // while a rest or the day's end, or the word before it, is due: that comes first, alone, and this waits
  // for the round after it.
  function offerSwap(unit) {
    if (PARENT_SIDE.has(S.route) || !S.meta) return false;
    if (stampApi.napOn(S.meta, unit)) return false; // it goes to sleep instead
    const day = daily.taipeiToday();
    const units = stampApi.offer(S.rewards, S.meta.roundRun, day, unit);
    if (!units.length) return false;
    const t = timeNow();
    if (t && (playTime.stopped(t.state, t.set, t.day, t.extra, Date.now()) || playTime.due(t.state, t.set, t.total, t.extra) || playTime.soon(t.state, t.set, t.total, t.extra, t.day))) return false;
    // Asked once: going on with the same one is asked again only after as many rounds more.
    S.meta.roundRun = { day, unit, n: 0 };
    store.saveMeta(S.meta);
    speech.stopListen();
    speech.cancel();
    S.swap = { unit, units, at: Date.now() };
    S.route = "swap";
    render();
    window.scrollTo(0, 0);
    sayUnits(stampApi.lines.swap, units);
    return true;
  }

  function renderSwap() {
    const swap = S.swap;
    if (!swap) return renderHome();
    speech.warm(petsApi.homeNames);
    const wants = stampCard().units.filter((row) => !row.on).map((row) => row.unit);
    const same = UNIT_LOOK[swap.unit];
    return `
      <div data-screen="swap" class="view ds-swap">
        <div class="ds-ask"><span class="ds-pet">${petArt("cheer")}</span><h1>換一個玩，好不好？</h1></div>
        <div class="ds-cards n${swap.units.length}">${swap.units.map((unit) => unitCard(unit, wants.includes(unit) ? "want" : "")).join("")}</div>
        <button type="button" class="ds-stay u-${swap.unit}" data-act="swap-stay" aria-label="繼續玩${same.name}">${icons.svg(same.icon)}${AGAIN}<b>繼續玩</b></button>
      </div>
    `;
  }

  // ---------- 單元睡覺 ----------
  // After three rounds in a row a unit that a parent has picked sleeps until a round of another one is over
  // (js/day-stamps.js). Every way into a unit comes through its open function, which asks sleeps() first.
  const napping = () => stampApi.napping(S.meta, daily.taipeiToday());

  // True: the unit sleeps, and its page is shown instead. open: the function that asks. A parent may look at a
  // round from the list of the questions at any time.
  function sleeps(unit, open) {
    if (napping() !== unit || PARENT_SIDE.has(S.route)) return false;
    openNap(unit, open);
    return true;
  }

  // The button under a round that is over: no other round is promised when the unit has gone to sleep.
  const againLabel = (unit) => (napping() === unit ? ico("➡️", "玩別的") : ico("🔁", "再玩一次"));

  // what: "nap" or "awake". The explorer is spoken of by name; the others by the name of the unit first.
  function napLines(unit, what) {
    return unit === "explore" ? [stampApi.lines[what]] : [`${UNIT_LOOK[unit].name}，`, stampApi.lines[`${what}Any`]];
  }

  function openNap(unit, open) {
    // A rest or the day's end that is due, or the word before it, comes first, and alone.
    if (pauseHere(open)) return;
    speech.stopListen();
    speech.cancel();
    S.nap = { unit, units: stampApi.napUnits(S.rewards, daily.taipeiToday(), unit), at: Date.now() };
    S.route = "nap";
    render();
    window.scrollTo(0, 0);
    sayNap();
  }

  const sayNap = () => sayUnits(napLines(S.nap.unit, "nap"), S.nap.units);

  function renderNap() {
    if (!S.nap) return renderHome();
    speech.warm(petsApi.homeNames);
    const { unit, units } = S.nap;
    const { name } = UNIT_LOOK[unit];
    const wants = stampCard().units.filter((row) => !row.on).map((row) => row.unit);
    return `
      <div data-screen="nap" class="view nap-page">
        <button type="button" class="nap-pic" data-act="nap-again" aria-label="${name}在睡覺，再聽一次">${napArt.scene(unit)}</button>
        <h1>先玩一個別的</h1>
        <div class="ds-cards n3">${units.map((one) => unitCard(one, wants.includes(one) ? "want" : "")).join("")}</div>
        <div class="nap-then" role="img" aria-label="玩完一輪，${name}就會醒來">${napArt.ONE}${napArt.ARROW}${napArt.sunny(unit)}</div>
      </div>
    `;
  }

  function goOnSame(unit) {
    ({ say: onStartDay, math: openMath, explore: openExplore, zhuyin: openZhuyin, english: openEnglish, taigi: openTaigi })[unit]();
  }

  // True when the tap was one of these.
  function onStampAct(act, el) {
    if (S.route === "swap" && (UNIT_OF_ACT[act] || act === "swap-stay") && Date.now() - S.swap.at < SWAP_GUARD) return true;
    if (S.route === "nap" && UNIT_OF_ACT[act] && Date.now() - S.nap.at < SWAP_GUARD) return true;
    if (act === "nap-again") { sayNap(); return true; }
    if (act === "swap-stay") { speech.cancel(); goOnSame(S.swap.unit); return true; }
    if (act === "stamp-card") { openStampCard(); return true; }
    if (act === "stamp-close") { S.stampCard = false; speech.cancel(); render(); return true; }
    if (act === "stamp-gift") { openDayGift(el); return true; }
    if (act === "stamp-gift-ok") { closeDayGift(); return true; }
    if (!UNIT_OF_ACT[act]) return false;
    S.stampCard = false;
    if (S.route !== "home") { S.stampNew = ""; S.woke = ""; }
    return S.route !== "swap" && offerSwap(UNIT_OF_ACT[act]);
  }

  function planOptions() {
    const base = focusOptions();
    const history = store.loadHistory();
    const profile = store.activeProfile();
    base.profileId = profile ? profile.id : "";
    base.level = daily.practiceLevel(history, data);
    base.recentIds = daily.recentIds(history);
    Object.assign(base, daily.withOlder(daily.historyInfo(history), Object.assign({}, playedTimes("tell"), playedTimes("say"))));
    return base;
  }

  function startExtra() {
    if (!S.plan) return;
    speech.cancel();
    S.plan = daily.nextRound(S.plan, data, planOptions());
    store.saveDaily(S.plan);
    S.session = null;
    startTask(0, true);
  }

  function refreshPlan() {
    const started = S.plan && S.plan.tasks.some((task) => task.done || task.cursor);
    if (!started && !(S.plan && S.plan.round > 0)) {
      S.plan = daily.makePractice(S.plan.date, data, planOptions());
      S.plan.usedIds = S.plan.tasks.flatMap((task) => task.itemIds);
      store.saveDaily(S.plan);
    }
    S.route = "parent";
    render();
  }

  boot();
}());
