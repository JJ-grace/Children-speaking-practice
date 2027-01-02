(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.speech = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  let active = null;
  let failHandler = null;
  let voiceHandler = null;
  let missingHandler = null;
  let voicesReady = false;
  let voiceTimer = null;
  let manifest = null;
  let manifestState = "loading";
  let manifestLoad = null;
  let manifestUrl = "";
  let audioEl = null;
  let playToken = 0;
  let audioUnlocked = false;
  let audioCtx = null;
  let currentSource = null;
  // The voice a parent picked in 家長角落 (js/voices.js); null is 曉臻, whose recordings are the manifest.
  let voicePick = null; // { id, dir, state: "loading" | "ready" | "failed", until, load, clips }
  const bufferCache = new Map();
  const BUFFER_CACHE_MAX = 200;
  let localSupport = null;
  let skipLocal = false;
  let listenCount = 0;
  const AUDIO_WAIT = 1000;

  // A fill-in prompt such as 「把句子說完：晚安，____。」 shows a blank on screen. Read aloud,
  // the blank must be a pause: a phone voice reads underscores as 「底線底線」.
  const BLANK = /[_＿]+/g;

  function sayable(text) {
    return String(text || "")
      .replace(BLANK, "，")
      .replace(/[，\s]*，[，\s]*/g, "，")
      .replace(/，(?=[。！？]|$)/g, "")
      .replace(/^，/, "");
  }

  const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

  function synth() {
    try { return typeof window !== "undefined" ? window.speechSynthesis : null; } catch (err) { return null; }
  }

  function ttsAvailable() {
    return Boolean(synth()) && typeof SpeechSynthesisUtterance !== "undefined";
  }

  function recognitionCtor() {
    if (typeof window === "undefined") return null;
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function recognitionSupported() {
    return Boolean(recognitionCtor());
  }

  // iPhone / iPad WebKit (every iOS browser). iPadOS reports itself as a Mac with touch.
  function isAppleTouch(nav) {
    const n = nav || (typeof navigator !== "undefined" ? navigator : null);
    if (!n) return false;
    const ua = String(n.userAgent || "");
    if (/iP(hone|ad|od)/.test(ua)) return true;
    return /Macintosh/.test(ua) && Number(n.maxTouchPoints) > 1;
  }

  // On iPhone/iPad, playing an <audio> element switches the audio session to playback,
  // and since iOS 26.6 a later SpeechRecognition can start but hear nothing (WebKit bugs
  // 317741 / 321436). Playing the prompts through Web Audio keeps the microphone usable.
  // Other browsers keep the <audio> element they already worked with.
  function useWebAudio() {
    if (typeof window === "undefined" || typeof fetch !== "function") return false;
    if (!(window.AudioContext || window.webkitAudioContext)) return false;
    return isAppleTouch();
  }

  function audioContext() {
    if (audioCtx && audioCtx.state !== "closed") return audioCtx;
    audioCtx = null;
    if (typeof window === "undefined") return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioCtx = new AC(); } catch (err) { audioCtx = null; }
    return audioCtx;
  }

  // After the page has been in the background (another app, the lock screen, a call), iOS
  // leaves the audio context "interrupted" or "suspended", and resume() outside a tap often
  // does nothing; a context that says "running" can still be silent. TY heard nothing after
  // switching apps until he reloaded the page (2026-12-20). So once the page has been
  // hidden, the next tap throws the old context away and starts a new one inside that tap,
  // where iOS lets it play.
  let ctxStale = false;

  // That new context can fail as well: resume() refused or never answered, or "running" while its clock
  // stands still and nothing is heard (WebKit bugs 263627, 276016). Whatever it says of itself, one that
  // plays has a clock that moves, so one whose clock has not moved for STUCK ms does not play. Shorter
  // would throw away a context that is only slow to start (Bluetooth) at every tap of an eager child.
  const STUCK = 1000;
  let look = null; // { ctx, clock, at }: the clock the last time it was seen to move

  function stuck(ctx) {
    const clock = ctx.currentTime;
    if (typeof clock !== "number") return false;
    if (!look || look.ctx !== ctx || look.clock !== clock) {
      look = { ctx, clock, at: Date.now() };
      return false;
    }
    return Date.now() - look.at >= STUCK;
  }

  function markStale() {
    if (audioCtx) ctxStale = true;
  }

  function freshContext() {
    const old = audioCtx;
    audioCtx = null;
    ctxStale = false;
    bufferCache.clear();
    currentSource = null;
    if (old && typeof old.close === "function") {
      try {
        const pending = old.close();
        if (pending && typeof pending.catch === "function") pending.catch(() => {});
      } catch (err) { /* ignore */ }
    }
    return audioContext();
  }

  // Inside a tap: make sure the audio context can play. A stale, interrupted, closed or stuck one is
  // replaced, at every tap until one plays; then resume() and a silent sample, which is what iOS
  // needs to let it sound.
  function revive() {
    if (!useWebAudio()) return false;
    let ctx = audioCtx;
    if (!ctx) return false;
    const state = ctx.state;
    // Not while the phone records: what a new context plays first would go into the microphone.
    const dead = !active && stuck(ctx);
    if (!ctxStale && !dead && state === "running") return false;
    if (ctxStale || dead || state === "interrupted" || state === "closed") ctx = freshContext();
    if (!ctx) return false;
    stuck(ctx); // the new one's clock is watched from now on
    try {
      const pending = ctx.resume();
      if (pending && typeof pending.catch === "function") pending.catch(() => {});
    } catch (err) { /* ignore */ }
    try {
      const blip = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
      const source = ctx.createBufferSource();
      source.buffer = blip;
      source.connect(ctx.destination);
      source.start(0);
    } catch (err) { /* ignore */ }
    return true;
  }

  function watchLifecycle() {
    if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") markStale();
    });
    if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
      window.addEventListener("pagehide", markStale);
      window.addEventListener("pageshow", (event) => { if (event && event.persisted) markStale(); });
    }
    // Capture, so a new context is ready before the tap's own handler speaks.
    const onTap = () => { try { revive(); } catch (err) { /* the tap goes on without it */ } };
    document.addEventListener("touchend", onTap, true);
    document.addEventListener("click", onTap, true);
  }
  watchLifecycle();

  function currentVoices() {
    const engine = synth();
    if (!engine || typeof engine.getVoices !== "function") return [];
    try {
      return engine.getVoices() || [];
    } catch (err) {
      return [];
    }
  }

  function normalizeLang(lang) {
    return String(lang || "").trim().toLowerCase().replace(/_/g, "-");
  }

  // Only a voice whose lang is Taiwan Mandarin. zh-CN, zh-HK, and bare "zh" never qualify.
  function isTaiwanMandarinVoice(voice) {
    if (!voice) return false;
    const lang = normalizeLang(voice.lang);
    if (!lang) return false;
    if (
      lang === "zh-cn" || lang.startsWith("zh-cn-")
      || lang === "zh-sg" || lang.startsWith("zh-sg-")
      || lang === "zh-hk" || lang.startsWith("zh-hk-")
      || lang === "zh-hans" || lang.startsWith("zh-hans-")
      || lang === "zh-hant-hk" || lang.startsWith("zh-hant-hk-")
      || lang.startsWith("cmn-hans")
      || lang === "cmn-cn" || lang.startsWith("cmn-cn-")
      || lang.startsWith("yue")
    ) return false;
    return lang === "zh-tw" || lang.startsWith("zh-tw-")
      || lang === "zh-hant-tw" || lang.startsWith("zh-hant-tw-")
      || lang === "cmn-hant-tw" || lang.startsWith("cmn-hant-tw-")
      || lang === "cmn-tw" || lang.startsWith("cmn-tw-");
  }

  function taiwanVoiceScore(voice) {
    const name = String(voice.name || "").toLowerCase();
    let score = 1;
    if (/mei-?jia|美佳/.test(name)) score += 100;
    if (/台灣|台湾|taiwan|國語|国语/.test(name)) score += 15;
    if (voice.localService) score += 6;
    return score;
  }

  function pickTaiwanVoice(voices) {
    const list = voices || currentVoices();
    let best = null;
    let bestScore = 0;
    list.forEach((voice) => {
      if (!isTaiwanMandarinVoice(voice)) return;
      const score = taiwanVoiceScore(voice);
      if (score > bestScore) {
        best = voice;
        bestScore = score;
      }
    });
    return best;
  }

  function voiceStatus() {
    if (manifestState === "loading") return "pending";
    if (manifestState === "ready") return "ready";
    if (!ttsAvailable()) return "missing";
    if (pickTaiwanVoice()) return "ready";
    if (!voicesReady && !currentVoices().length) return "pending";
    return "no-taiwan";
  }

  function reportVoice() {
    const status = voiceStatus();
    if (voiceHandler) voiceHandler(status);
    return status;
  }

  function watchVoices() {
    const engine = synth();
    if (!engine) {
      voicesReady = true;
      reportVoice();
      return;
    }
    try {
      engine.addEventListener("voiceschanged", () => {
        voicesReady = true;
        reportVoice();
      });
    } catch (err) { /* ignore */ }
    try { engine.getVoices(); } catch (err) { /* ignore */ }
    if (currentVoices().length) voicesReady = true;
    reportVoice();
    if (voiceTimer) clearTimeout(voiceTimer);
    voiceTimer = setTimeout(() => {
      voicesReady = true;
      reportVoice();
    }, 400);
  }

  function refreshVoices() {
    if (currentVoices().length) voicesReady = true;
    return reportVoice();
  }

  // lang: zh-TW for everything but 學英文, which listens in en-US.
  function recognitionAttempts(canLocal, lang) {
    const want = lang === "en-US" ? "en-US" : "zh-TW";
    const attempts = [];
    if (canLocal) attempts.push({ lang: want, local: true });
    attempts.push({ lang: want, local: false });
    return attempts;
  }

  function hasBundled() {
    return manifestState === "ready" && manifest && manifest.byText;
  }

  function loadManifest(url) {
    if (typeof fetch !== "function") {
      manifestState = "failed";
      reportVoice();
      return Promise.resolve(false);
    }
    manifestState = "loading";
    manifestUrl = url;
    manifestLoad = fetch(url).then((response) => (response.ok ? response.json() : null)).then((json) => {
      if (json && json.byText) {
        manifest = json;
        manifestState = "ready";
      } else {
        manifestState = "failed";
      }
      reportVoice();
      return manifestState === "ready";
    }).catch(() => {
      manifestState = "failed";
      reportVoice();
      return false;
    });
    return manifestLoad;
  }

  // The home buttons start a round at once, so the first line may be asked for before the list
  // of recordings is in. Without the list a 台語 or English word would be skipped in silence
  // and a Chinese line read by the phone's own voice, so the line waits, at most 5 seconds.
  // The list of the picked voice is waited for only a moment: 曉臻 can say everything meanwhile.
  const voiceWait = () => (voicePick && voicePick.state === "loading" ? voicePick.until - Date.now() : 0);
  const waitsForList = () => (manifestState === "loading" && !!manifestLoad) || voiceWait() > 0;
  function listReady() {
    const most = (load, ms) => (load && ms > 0 ? Promise.race([load, new Promise((resolve) => { setTimeout(resolve, ms); })]) : null);
    return Promise.all([most(manifestLoad, manifestState === "loading" ? 5000 : 0), most(voicePick && voicePick.load, voiceWait())]);
  }

  // ---------- 換聲音 ----------
  // TY, 2026-12-28: 「app保留不同版本的語音供家長切換」. A further voice has a folder audio/voices/<id>/ made by
  // scripts/pack_voice.js: list.json says for each line in which file it is and where, because several
  // lines share one file (docs/voices.md). Its list is loaded only when the voice is picked, a file
  // only when one of its lines is said.
  const VOICE_WAIT = 1500;

  // dir: "audio/voices/<id>/", or "" for 曉臻. tag: "?v=<build>". Resolves true once it can be heard.
  function setVoice(id, dir, tag) {
    if (!dir) {
      voicePick = null;
      return Promise.resolve(true);
    }
    if (voicePick && voicePick.id === id && voicePick.state !== "failed") return voicePick.load;
    const pick = { id, dir, state: "loading", until: Date.now() + VOICE_WAIT, clips: null };
    voicePick = pick;
    pick.load = Promise.resolve().then(() => fetch(`${dir}list.json${tag || ""}`))
      .then((response) => (response.ok ? response.json() : null))
      .then((json) => {
        pick.clips = json && json.files && json.byText ? json : null;
        pick.state = pick.clips ? "ready" : "failed";
      }, () => { pick.state = "failed"; })
      .then(() => pick.state === "ready");
    return pick.load;
  }

  const pickedVoice = () => (voicePick ? { id: voicePick.id, state: voicePick.state } : { id: "", state: "ready" });

  // Where the picked voice has this line: "<file>#<start>+<length>" in bytes, or "".
  function voiceSrc(text) {
    const table = voicePick && voicePick.clips;
    const at = table && Object.prototype.hasOwnProperty.call(table.byText, text) ? table.byText[text] : null;
    return at ? `${voicePick.dir}${table.files[at[0]]}#${at[1]}+${at[2]}` : "";
  }

  // English, 台語 and the real sounds of 小小探險家 are the same beside every voice.
  const OTHERS = /^(en|tw|sound):/;

  // A story told by a voice of its own (voices.TELLERS; TY, 2026-12-28: 「只有故事用新的聲音」) is told by her
  // from the first word to the last, whatever voice is picked, and she says nothing anywhere else. by: her
  // id, given with each line (flow.by). Her recordings are in the manifest, so there is no list to wait for.
  function toldBy(by, text) {
    const table = by && manifest && manifest.voices && manifest.voices[by];
    return (table && Object.prototype.hasOwnProperty.call(table, text) && table[text]) || "";
  }

  // What is said in one go is said by one person: the picked voice if it has every Chinese part,
  // else 曉臻 for all of it. That is also how 注音, which no other voice has, stays as TY chose
  // it. base keeps the manifest's recording, mostly 曉臻's, in case the other cannot be loaded.
  function inVoice(clips, by) {
    if (by) return clips.map((clip) => (toldBy(by, clip.text) ? { text: clip.text, src: toldBy(by, clip.text), base: clip.src } : clip));
    if (!voicePick || voicePick.state !== "ready") return clips;
    const own = clips.filter((clip) => !OTHERS.test(clip.text));
    if (!own.length || !own.every((clip) => clip.src && voiceSrc(clip.text))) return clips;
    return clips.map((clip) => (OTHERS.test(clip.text) ? clip : { text: clip.text, src: voiceSrc(clip.text), base: clip.src }));
  }

  // The recordings that will play for these lines when each is said by itself.
  const clipsOf = (lines) => [].concat(lines).flatMap((line) => inVoice(planUtterance(line).clips)).filter((clip) => clip.src);

  const partOf = (src) => /^(.+)#(\d+)\+(\d+)$/.exec(src);
  const packs = new Map();
  // One pack is one question (about 65 KB) or ten lines (about 110 KB): this is a round and more, some 1 MB.
  const PACKS_MAX = 12;
  const gone = new Set(); // files the server does not have
  function fetchOk(url) {
    return fetch(url).then((response) => {
      if (response.ok) return response;
      if (response.status === 404) gone.add(url);
      throw new Error("http");
    });
  }

  // A shared file, while it is still coming in: each line can be had as soon as its own bytes are there. The
  // question lies first in its pack, so on a slow net it does not wait for the answers behind it.
  function openPack(url) {
    const waiting = new Set();
    let have = new Uint8Array(0);
    let ended = null;
    const serve = () => waiting.forEach((one) => {
      const whole = have.length >= one.to;
      if (!whole && !ended) return;
      waiting.delete(one);
      if (whole) one.resolve(have.slice(one.from, one.to).buffer);
      else one.reject(ended);
    });
    const add = (bytes) => {
      const longer = new Uint8Array(have.length + bytes.length);
      longer.set(have);
      longer.set(bytes, have.length);
      have = longer;
      serve();
    };
    const end = (err) => { ended = err || new Error("short"); serve(); };
    const done = fetchOk(url).then((response) => {
      const reader = response.body && typeof response.body.getReader === "function" ? response.body.getReader() : null;
      if (!reader) return response.arrayBuffer().then((bytes) => add(new Uint8Array(bytes)));
      const more = () => reader.read().then((piece) => {
        if (piece.done) return null;
        add(piece.value);
        return more();
      });
      return more();
    });
    done.then(() => end(), end);
    return { done, part: (from, length) => new Promise((resolve, reject) => { waiting.add({ from, to: from + length, resolve, reject }); serve(); }) };
  }

  function loadPack(url) {
    if (packs.has(url)) return packs.get(url);
    const pack = openPack(url);
    pack.done.catch(() => { if (packs.get(url) === pack) packs.delete(url); });
    packs.set(url, pack);
    if (packs.size > PACKS_MAX) packs.delete(packs.keys().next().value);
    return pack;
  }

  // The bytes of one recording: a file of its own, or a part of a shared one. A shared file that breaks off takes
  // several lines with it, so it is asked for once more.
  function loadBytes(src) {
    const part = partOf(src);
    if (part) {
      const bytes = () => loadPack(part[1]).part(Number(part[2]), Number(part[3]));
      return bytes().catch((err) => { if (gone.has(part[1])) throw err; return bytes(); });
    }
    return fetchOk(src).then((response) => response.arrayBuffer());
  }

  // A page that was open while a newer version went online still has the list of the old one, and a file it
  // names may be gone: a pack is named after what is in it (scripts/pack_questions.js). When the server says
  // so, and only then, the list is asked for again, at most once a minute, and the line is played from where it
  // is now. Resolves "" when there is nothing newer.
  const LIST_EVERY = 60000;
  let listAsked = 0;
  function movedTo(clip) {
    const now = () => {
      const src = hasBundled() ? manifest.byText[clip.text] : "";
      return src && src !== clip.src && src !== clip.base ? src : "";
    };
    const file = (partOf(clip.src) || [])[1] || clip.src;
    if (!gone.has(file)) return Promise.resolve("");
    if (now() || Date.now() - listAsked < LIST_EVERY) return Promise.resolve(now());
    listAsked = Date.now();
    const asked = fetch(`${manifestUrl.split("?")[0]}?t=${listAsked}`, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((json) => { if (json && json.byText) manifest = json; })
      .catch(() => {});
    return Promise.race([asked, new Promise((resolve) => { setTimeout(resolve, 5000); })]).then(now);
  }

  // Into the browser's cache (a shared file: into packs), before there is an audio context to decode it.
  const fetchClip = (src) => { if (partOf(src)) loadPack(partOf(src)[1]); else fetch(src).catch(() => {}); };
  const fetchAhead = (lines) => clipsOf(lines).forEach((clip) => fetchClip(clip.src));

  // The packs these lines are in, and nothing else: the next question's, while this one is being said, so that it
  // starts at once. A line with a file of its own is left alone, since each would be a request more.
  function packsAhead(lines) {
    if (!hasBundled()) return;
    lines.forEach((line) => {
      const part = partOf(voiceSrc(line) || manifest.byText[line] || "");
      if (part) loadPack(part[1]);
    });
  }

  // One recording by its address, for 聽聽看 in 家長角落.
  function playSample(src) {
    cancel();
    return playClip(src, playToken, null);
  }

  function planUtterance(input, table) {
    const map = table || (manifest && manifest.byText) || {};
    const keys = Object.keys(map).sort((a, b) => b.length - a.length);
    const parts = Array.isArray(input) ? input : [input];
    const clips = [];
    const missing = [];
    parts.forEach((part) => {
      let rest = String(part || "");
      let guard = 0;
      while (rest && guard < 80) {
        guard += 1;
        if (map[rest]) {
          clips.push({ text: rest, src: map[rest] });
          rest = "";
          break;
        }
        const hit = keys.find((key) => key && rest.startsWith(key));
        if (hit) {
          clips.push({ text: hit, src: map[hit] });
          rest = rest.slice(hit.length);
          continue;
        }
        const nextAt = keys
          .map((key) => rest.indexOf(key))
          .filter((index) => index > 0)
          .sort((a, b) => a - b)[0];
        const chunk = rest.slice(0, nextAt || rest.length);
        if (!chunk) break;
        if (/^[，。！？、：；\s]+$/.test(chunk)) {
          rest = rest.slice(chunk.length);
          continue;
        }
        missing.push(chunk);
        clips.push({ text: chunk, src: null });
        rest = rest.slice(chunk.length);
      }
    });
    return { clips, missing };
  }

  function player() {
    if (audioEl || typeof Audio === "undefined") return audioEl;
    audioEl = new Audio();
    audioEl.preload = "auto";
    return audioEl;
  }

  // Called at every tap, before anything else: whatever the sound system answers, the tap goes on.
  function unlock() {
    try { unlockSound(); } catch (err) { /* this tap has no sound */ }
  }

  function unlockSound() {
    revive();
    if (useWebAudio()) {
      const ctx = audioContext();
      if (ctx && ctx.state !== "running") {
        try {
          const pending = ctx.resume();
          if (pending && typeof pending.catch === "function") pending.catch(() => {});
        } catch (err) { /* ignore */ }
      }
    }
    // The silent <audio> and silent utterance below are playback too. On iPhone they are
    // skipped once Web Audio and the bundled clips are in place, so a tap on 「我來說」
    // does not play anything right before the microphone opens.
    if (useWebAudio() && audioContext() && hasBundled()) return;
    const el = useWebAudio() && audioContext() ? null : player();
    if (el && !audioUnlocked) {
      try {
        el.src = SILENCE;
        const pending = el.play();
        audioUnlocked = true;
        if (pending && typeof pending.then === "function") {
          pending.then(() => {
            el.pause();
          }).catch(() => { audioUnlocked = false; });
        }
      } catch (err) { audioUnlocked = false; }
    }
    const engine = synth();
    const voice = pickTaiwanVoice();
    if (!engine || !voice || typeof SpeechSynthesisUtterance === "undefined") return;
    try { engine.resume(); } catch (err) { /* ignore */ }
    if (engine.speaking || engine.pending) return;
    try {
      const utter = new SpeechSynthesisUtterance(" ");
      utter.volume = 0;
      utter.lang = "zh-TW";
      utter.voice = voice;
      utter.rate = 2;
      engine.speak(utter);
    } catch (err) { /* ignore */ }
  }

  function loadBuffer(src) {
    if (bufferCache.has(src)) return bufferCache.get(src);
    const ctx = audioContext();
    if (!ctx) return Promise.reject(new Error("no-context"));
    const job = loadBytes(src)
      .then((bytes) => new Promise((resolve, reject) => {
        try {
          // Older Safari only has the callback form.
          const pending = ctx.decodeAudioData(bytes, resolve, reject);
          if (pending && typeof pending.then === "function") pending.then(resolve, reject);
        } catch (err) {
          reject(err);
        }
      }));
    job.catch(() => { bufferCache.delete(src); });
    bufferCache.set(src, job);
    if (bufferCache.size > BUFFER_CACHE_MAX) bufferCache.delete(bufferCache.keys().next().value);
    return job;
  }

  // Before a line: is the context running? If not, resume() is asked again and again for a while, because
  // right after another app iOS may refuse the first ones. A stuck one is stopped and started, which
  // works without a tap. It is left alone once the phone records.
  const WAKE_MOST = 1200;
  const WAKE_EVERY = 200;
  function contextRunning(ctx) {
    const dead = stuck(ctx);
    if (ctx.state === "running" && !dead) return Promise.resolve(true);
    const until = Date.now() + WAKE_MOST;
    const call = (name) => {
      try { return Promise.resolve(ctx[name]()).catch(() => {}); } catch (err) { return Promise.resolve(); }
    };
    const awake = () => ctx.state === "running" && !(dead && stuck(ctx));
    const pause = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
    const again = () => {
      if (awake()) return true;
      if (active || ctx !== audioCtx || Date.now() >= until) return false;
      return Promise.race([call("resume"), pause(WAKE_EVERY)]).then(() => awake() || pause(WAKE_EVERY).then(again));
    };
    return dead && !active ? Promise.race([call("suspend"), pause(WAKE_EVERY)]).then(again) : Promise.resolve(again());
  }

  function stopSource() {
    const source = currentSource;
    currentSource = null;
    if (!source) return;
    try { source.stop(0); } catch (err) { /* ignore */ }
  }

  // 學台語's MOE recordings may not be re-levelled (CC BY-ND), so the manifest gives each one
  // a playback volume (scripts/generate_audio.py "gain"); every other clip plays at 1.
  function clipGain(src) {
    const gain = manifest && manifest.gain && manifest.gain[src];
    return typeof gain === "number" && gain > 0 && gain < 1 ? gain : 1;
  }

  // Each HsiaoChen or Jenny recording has about 0.2 s of quiet before its words and 1 s after,
  // so a question made of several clips (「這是」 A 「跟我說」 A) spent more time waiting than
  // talking. Between two clips of one line the quiet is cut to GAP_TAIL + GAP_HEAD seconds as
  // they play; the files stay as they are. The first clip keeps its head and the last its tail.
  // 台語 clips (MOE dictionary) are always played whole.
  const QUIET = 0.004;
  const GAP_TAIL = 0.35;
  const GAP_TIGHT = 0.1;
  // After the last clip of a question that a child answers aloud: the second of quiet at its end
  // was the longest part of the wait before the microphone opened.
  const GAP_LISTEN = 0.1;
  const GAP_HEAD = 0.05;
  // 學英文's Chinese and English inside one sentence (「這是 apple」, 「banana 在哪裡？」) run on almost
  // without a pause (TY, 2026-12-25: 「英文和中文中間的停頓有點長」).
  const RUN_TAIL = 0.06;
  const RUN_HEAD = 0.03;
  const wholeClip = (src) => String(src).includes("audio/taigi/");

  function clipSpan(buffer, join) {
    const all = { from: 0, length: buffer.duration };
    if (!join || (!join.head && !join.tail) || typeof buffer.getChannelData !== "function") return all;
    const wave = buffer.getChannelData(0);
    let first = 0;
    while (first < wave.length && Math.abs(wave[first]) < QUIET) first += 1;
    if (first === wave.length) return all;
    let last = wave.length - 1;
    while (last > first && Math.abs(wave[last]) < QUIET) last -= 1;
    const from = join.head ? Math.max(0, first / buffer.sampleRate - (join.runHead ? RUN_HEAD : GAP_HEAD)) : 0;
    const to = join.tail ? Math.min(buffer.duration, last / buffer.sampleRate + (join.runTail ? RUN_TAIL : join.listen ? GAP_LISTEN : join.tight ? GAP_TIGHT : GAP_TAIL)) : buffer.duration;
    return { from, length: to - from };
  }

  // Two clips of one sentence, one in Chinese and one in English: Chinese with no 「，」 or 「。」 at its
  // end goes straight on into the English, and the English straight on into 「在哪裡？」 or 「在這裡。」.
  // Anywhere else (「…apple，跟我說…」, 「你答對了！apple」) the usual pause stays.
  function runsOn(one, next) {
    if (!one || !next || !one.src || !next.src) return false;
    const english = (clip) => String(clip.text || "").startsWith("en:");
    if (english(one) === english(next)) return false;
    return english(one) ? /^在/.test(next.text) : !/[，。！？、：；]$/.test(one.text || "。");
  }

  // join: which ends of this clip meet another clip of the same line (head, tail).
  // flow: how these lines meet the ones around them. after: another line was just said; more: one
  // follows; tight: said in one breath, like counting; listen: the microphone opens right after;
  // first: said by 曉臻 whatever voice is picked; by: said by this voice of voices.TELLERS.
  function joinAt(clips, index, flow) {
    const { after, more, tight, listen } = flow || {};
    const cut = (clip) => Boolean(clip && clip.src && !wholeClip(clip.src));
    const own = cut(clips[index]);
    const join = { head: own && (cut(clips[index - 1]) || (index === 0 && Boolean(after))), tail: own && (index < clips.length - 1 || Boolean(more)) };
    if (join.head && runsOn(clips[index - 1], clips[index])) join.runHead = true;
    if (join.tail && runsOn(clips[index], clips[index + 1])) join.runTail = true;
    if (listen && own && index === clips.length - 1) Object.assign(join, { tail: true, listen: true });
    return tight ? Object.assign(join, { tight: true }) : join;
  }

  // onStart: called when the clip really starts to sound.
  function playClip(src, token, join, onStart) {
    if (!useWebAudio()) return playClipElement(src, token, onStart);
    const ctx = audioContext();
    if (!ctx) return playClipElement(src, token, onStart);
    const fallback = () => (token === playToken ? playClipElement(src, token, onStart) : false);
    return Promise.all([loadBuffer(src), contextRunning(ctx)]).then(([buffer, running]) => {
      if (token !== playToken) return false;
      if (!running) return fallback();
      return new Promise((resolve) => {
        let settled = false;
        let source;
        const finish = (ok) => {
          if (settled) return;
          settled = true;
          if (currentSource === source) currentSource = null;
          try { source.disconnect(); } catch (err) { /* ignore */ }
          resolve(ok && token === playToken);
        };
        try {
          source = ctx.createBufferSource();
          source.buffer = buffer;
          const gain = clipGain(src);
          if (gain < 1 && typeof ctx.createGain === "function") {
            const node = ctx.createGain();
            node.gain.value = gain;
            source.connect(node);
            node.connect(ctx.destination);
          } else {
            source.connect(ctx.destination);
          }
          source.onended = () => finish(true);
          currentSource = source;
          const span = clipSpan(buffer, join);
          if (span.length < buffer.duration) source.start(0, span.from, span.length);
          else source.start(0);
          if (onStart) onStart();
        } catch (err) {
          finish(false);
          return;
        }
        setTimeout(() => finish(true), Math.round(buffer.duration * 1000) + 1500);
      });
    }, fallback);
  }

  function playClipElement(src, token, onStart) {
    if (partOf(src)) {
      return loadBytes(src).then((bytes) => {
        if (token !== playToken) return false;
        const url = URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
        return playUrl(url, 1, token, onStart).then((ok) => { URL.revokeObjectURL(url); return ok; });
      }).catch(() => false);
    }
    return playUrl(src, clipGain(src), token, onStart);
  }

  function playUrl(src, volume, token, onStart) {
    const el = player();
    if (!el) return Promise.resolve(false);
    return new Promise((resolve) => {
      let settled = false;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        // A clip that was cut off settles only at its timeout; by then another clip may be
        // playing on this element, and that one keeps its handlers.
        if (el.onended === ended) { el.onended = null; el.onerror = null; }
        resolve(ok && token === playToken);
      };
      const ended = () => finish(true);
      el.onended = ended;
      el.onerror = () => finish(false);
      try { el.volume = volume; } catch (err) { /* ignore */ }
      el.src = src;
      try {
        const pending = el.play();
        const begun = () => { if (onStart && !settled && token === playToken) onStart(); };
        if (pending && typeof pending.then === "function") {
          pending.then(begun, () => finish(false));
        } else begun();
      } catch (err) {
        finish(false);
      }
      setTimeout(() => finish(false), 20000);
    });
  }

  function speakTaiwan(text, rate) {
    const engine = synth();
    const voice = pickTaiwanVoice();
    if (!text || !engine || !voice) return Promise.resolve(false);
    try { engine.resume(); } catch (err) { /* ignore */ }
    const utter = prepareUtterance(text, rate || 0.88, voice);
    if (!utter) return Promise.resolve(false);
    return new Promise((resolve) => {
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        resolve(ok);
      };
      utter.onend = () => finish(true);
      utter.onerror = (event) => {
        const reason = (event && event.error) || "";
        if (reason && reason !== "interrupted" && reason !== "canceled" && reason !== "cancelled") {
          if (failHandler) failHandler(reason);
        }
        finish(false);
      };
      setTimeout(() => finish(false), 15000);
      try { engine.speak(utter); } catch (err) { finish(false); }
    });
  }

  function noteMissing(chunks) {
    if (chunks.length && missingHandler) missingHandler(chunks);
  }

  // The next line waits this long (ms) first, so it does not talk over the sound for a right or
  // wrong pick (chime in app.js). With no such sound it starts at once, inside the tap.
  let quietUntil = 0;

  function waitFor(ms) {
    quietUntil = Math.max(quietUntil, Date.now() + ms);
  }

  // Whatever goes wrong with the sound is "not played to the end": what the callers do next waits for an answer.
  function afterSound(run) {
    const left = quietUntil - Date.now();
    const played = left > 0 ? new Promise((resolve) => setTimeout(resolve, left)).then(run) : new Promise((resolve) => resolve(run()));
    return played.catch(() => false);
  }

  // The name of the home button that was just tapped, "學數學，". It is said at once and what the tap
  // leads to follows it as one line, so the two never talk over each other and a next tap stops
  // both. The rest of the app does not notice: onPart still counts from the line it asked for.
  let nameFirst = "";
  function sayFirst(name) {
    nameFirst = name || "";
  }

  // The tap led to nothing that is said: the name alone.
  function sayLeft() {
    const name = nameFirst;
    nameFirst = "";
    if (name) speak(name);
  }

  // onPart(i): called when the i-th of the lines starts to sound, to light up what is being said.
  // flow: see joinAt.
  function speak(text, onPart, flow) {
    if (!text || (Array.isArray(text) && !text.length)) return Promise.resolve(false);
    const name = nameFirst;
    nameFirst = "";
    // 「扭蛋轉一轉。」 already begins with the words on its button.
    if (name && !String([].concat(text)[0]).startsWith(name.replace("，", ""))) {
      const told = onPart && ((part) => { if (part > 0) onPart(part - 1); });
      return speak([name].concat(text), told, Object.assign({}, flow, { after: true, name: true }));
    }
    const token = ++playToken;
    const engine = synth();
    if (engine && (engine.speaking || engine.pending)) {
      try { engine.cancel(); } catch (err) { /* ignore */ }
    }
    stopSource();
    if (audioEl) {
      try { audioEl.pause(); } catch (err) { /* ignore */ }
    }
    if (waitsForList()) return listReady().then(() => (token === playToken ? playLines(text, token, onPart, flow) : false));
    return playLines(text, token, onPart, flow);
  }

  // Loads what is about to be said, so that no line waits for its recording.
  function ready(lines) {
    if (waitsForList() || !useWebAudio() || !audioContext()) return;
    clipsOf(lines).forEach((clip) => { loadBuffer(clip.src).catch(() => {}); });
  }

  // The same for a few short lines that must sound the moment they are asked for. Before the first
  // tap there is no audio context yet, so they only go into the browser's cache.
  const warmed = new Set();
  function warm(lines) {
    if (!hasBundled()) return;
    lines.forEach((line) => {
      const src = manifest.byText[line] && (voiceSrc(line) || manifest.byText[line]);
      if (!src) return;
      if (useWebAudio() && audioCtx && !ctxStale) loadBuffer(src).catch(() => {});
      else if (!warmed.has(src)) {
        warmed.add(src);
        fetchClip(src);
      }
    });
  }

  function playLines(text, token, onPart, flow) {
    const plan = planUtterance(text);
    if (!plan.clips.length) return Promise.resolve(false);
    noteMissing(plan.missing);
    if (!(flow && flow.first)) plan.clips = inVoice(plan.clips, flow && flow.by);
    if (useWebAudio() && audioContext()) {
      plan.clips.forEach((clip) => {
        if (clip.src) loadBuffer(clip.src).catch(() => {});
      });
    }
    // Resolves true only when every part played to the end; false when it was cut off
    // by another line or by cancel(), so callers can tell "finished" from "interrupted".
    const starts = new Map(); // the clip each line starts with
    if (onPart) {
      let at = 0;
      [].concat(text).forEach((line, part) => { starts.set(at, part); at += planUtterance(line).clips.length; });
    }
    const playFrom = (index) => {
      if (token !== playToken) return Promise.resolve(false);
      if (index >= plan.clips.length) {
        // A 台語 recording is played whole and often ends right on the word: a breath before the
        // microphone, so that it does not hear the last of it.
        const last = plan.clips[index - 1];
        if (!(flow && flow.listen && last.src && wholeClip(last.src))) return Promise.resolve(true);
        return new Promise((resolve) => setTimeout(() => resolve(token === playToken), GAP_LISTEN * 1000));
      }
      const clip = plan.clips[index];
      const rest = () => playFrom(index + 1);
      const begin = () => { if (onPart && starts.has(index)) onPart(starts.get(index)); };
      const join = joinAt(plan.clips, index, flow);
      // A recording of another voice that could not be played is said by 曉臻.
      const again = (ok) => (ok || !clip.base || clip.base === clip.src || token !== playToken ? ok : playClip(clip.base, token, join, begin));
      const moved = (ok) => (ok || token !== playToken ? ok : movedTo(clip).then((src) => (src && token === playToken ? playClip(src, token, join, begin) : false)));
      if (clip.src) return playClip(clip.src, token, join, begin).then(again).then(moved).then((ok) => {
        // A button's name that could not be played must not take the question with it.
        const skip = index === 0 && flow && flow.name && token === playToken;
        return ok || skip ? rest() : false;
      });
      // An English line (en:…) is only ever played from its recording, never by the Taiwan voice.
      if (String(clip.text).startsWith("en:")) return rest();
      // Nor is a 台語 word (tw:…): only the dictionary's recording says it.
      if (String(clip.text).startsWith("tw:")) return rest();
      // Nor is a sound of 小小探險家 (sound:…).
      if (String(clip.text).startsWith("sound:")) return rest();
      if (!pickTaiwanVoice()) return rest();
      begin();
      return speakTaiwan(clip.text, 0.88).then(() => rest());
    };
    return afterSound(() => playFrom(0));
  }

  function speakSeq(lines, onPart, flow) {
    return speak(lines, onPart, flow);
  }

  // Changes with every new line and every cancel(): a line that answers false in its own turn could not be played.
  const turn = () => playToken;

  function cancel() {
    playToken += 1;
    stopSource();
    const el = audioEl;
    if (el) {
      try { el.pause(); } catch (err) { /* ignore */ }
    }
    const engine = synth();
    if (!engine) return;
    try { engine.cancel(); } catch (err) { /* ignore */ }
  }

  function prepareUtterance(text, rate, voice) {
    const chosen = voice || pickTaiwanVoice();
    if (!chosen || typeof SpeechSynthesisUtterance === "undefined") return null;
    const utter = new SpeechSynthesisUtterance(sayable(text));
    utter.lang = "zh-TW";
    utter.voice = chosen;
    utter.rate = rate;
    utter.pitch = 1.06;
    return utter;
  }

  function stopListen() {
    if (!active) return;
    try { active.stop(); } catch (err) { /* ignore */ }
  }

  const STILL_TALKING = 3000;
  // Is the earlier text still in the later one? The phone keeps correcting what it wrote, so half of its
  // characters are enough.
  function stillIn(earlier, later) {
    const left = Array.from(later);
    const chars = Array.from(earlier.replace(/\s/g, ""));
    const kept = chars.filter((ch) => { const at = left.indexOf(ch); if (at < 0) return false; left.splice(at, 1); return true; });
    return kept.length * 2 >= chars.length;
  }

  // pieces: what has been said and is over, { text, final }. before: the unfinished text until now, fixed: the
  // texts that have just become final, now: the unfinished text from here on.
  function keepPieces(pieces, before, fixed, now) {
    const after = fixed.concat(now || []).filter(Boolean);
    if (after.length && Array.from(before.trim()).length > 1 && !after.some((text) => stillIn(before, text))) pieces.push({ text: before, final: false });
    fixed.forEach((text) => {
      // A final text that has an earlier piece in it takes its place.
      for (let i = pieces.length - 1; i >= 0; i -= 1) if (!pieces[i].final && stillIn(pieces[i].text, text)) pieces.splice(i, 1);
      if (text.trim()) pieces.push({ text, final: true });
    });
  }

  function joinPieces(pieces, now) {
    const open = pieces.filter((piece) => piece.final || !now || !stillIn(piece.text, now));
    return open.map((piece) => piece.text.trim()).concat(now ? now.trim() : []).filter(Boolean).join("");
  }

  // options.onOpen: called once, when the phone is really recording. options.onVoice: called once,
  // at the first of the child's voice.
  // options.long: a whole story may be told, with pauses. options.max: when the child is still talking at ms,
  // the microphone stays open until he has been quiet for a moment, at most this long.
  function listen(options) {
    const onPartial = options && options.onPartial;
    return new Promise((resolve) => {
      const Ctor = recognitionCtor();
      if (!Ctor) {
        resolve({ ok: false, reason: "unsupported", path: "unavailable" });
        return;
      }
      // Checked once per page: each check builds a throwaway recognizer.
      if (localSupport === null) {
        try {
          localSupport = "processLocally" in new Ctor();
        } catch (err) {
          localSupport = false;
        }
      }
      const attempts = recognitionAttempts(localSupport && !skipLocal, options && options.lang);
      // Stop any prompt or chime first, so the microphone never opens over our own voice.
      stopSource();
      if (audioEl && !audioEl.paused) {
        try { audioEl.pause(); } catch (err) { /* ignore */ }
      }

      let index = 0;
      let settled = false;
      listenCount += 1;
      const nth = listenCount;
      let sound = false;
      let opened = false;
      let voiced = false;
      let openTimer = null;
      const open = () => {
        clearTimeout(openTimer);
        if (opened || settled) return;
        opened = true;
        if (options && options.onOpen) options.onOpen();
      };
      const voice = () => {
        open();
        if (voiced || settled) return;
        voiced = true;
        if (options && options.onVoice) options.onVoice();
      };
      const finish = (result) => {
        if (settled) return;
        settled = true;
        clearTimeout(openTimer);
        active = null;
        result.nth = nth;
        result.sound = sound;
        resolve(result);
      };

      const startAttempt = () => {
        if (settled) return;
        if (index >= attempts.length) {
          finish({ ok: false, reason: "language-not-supported", path: "unavailable" });
          return;
        }
        const attempt = attempts[index];
        index += 1;
        let rec;
        try {
          rec = new Ctor();
        } catch (err) {
          finish({ ok: false, reason: "unsupported", path: "unavailable" });
          return;
        }
        active = rec;
        rec.lang = attempt.lang;
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 3;
        if (attempt.local) {
          try { rec.processLocally = true; } catch (err) { /* ignore */ }
        }
        let finalText = "";
        let interim = "";
        // long: everything said so far, in order. After a pause of a second or two an iPhone (iOS 18,
        // Apple developer forum 762952) starts its text again and the words before the pause are gone; and
        // words that were not final yet when it ended were dropped here. heardText puts them together.
        const long = Boolean(options && options.long);
        const pieces = [];
        const heardText = () => (long ? joinPieces(pieces, interim) : (finalText || interim)).trim();
        let changedAt = Date.now();
        const alts = [];
        let attemptOpen = true;
        const listenMs = Math.min(30000, Math.max(4000, Number(options && options.ms) || 8000));
        if (long) {
          try { rec.continuous = true; } catch (err) { /* some browsers only hear one phrase */ }
        }
        const mostMs = Math.min(30000, Math.max(listenMs, Number(options && options.max) || 0));
        const began = Date.now();
        const timeUp = () => {
          if (Date.now() - began < mostMs && heardText() && Date.now() - changedAt < STILL_TALKING) {
            timer = setTimeout(timeUp, 500);
            clearTimeout(watchdog);
            watchdog = setTimeout(stuck, 500 + 3000);
            return;
          }
          try { rec.stop(); } catch (err) { /* ignore */ }
        };
        let timer = setTimeout(timeUp, listenMs);
        // Safari on newer iPhones can stop without ever sending onend. Without this the
        // app would wait on 「在聽」 forever.
        const stuck = () => {
          if (!attemptOpen || settled) return;
          attemptOpen = false;
          try { rec.abort(); } catch (err) { /* ignore */ }
          const text = heardText();
          if (text) {
            finish({
              ok: true,
              transcript: text,
              alternatives: alts,
              path: attempt.local ? "on-device" : "vendor-service",
            });
            return;
          }
          finish({ ok: false, reason: "no-speech", path: attempt.local ? "on-device" : "vendor-service" });
        };
        let watchdog = setTimeout(stuck, listenMs + 3000);
        const close = () => {
          attemptOpen = false;
          clearTimeout(timer);
          clearTimeout(watchdog);
        };
        // "audiostart" is the microphone itself; "start" comes just before it. A browser that
        // sends no "audiostart" counts as open a moment after "start".
        rec.onstart = () => { clearTimeout(openTimer); openTimer = setTimeout(open, AUDIO_WAIT); };
        rec.onaudiostart = open;
        rec.onsoundstart = () => { sound = true; open(); };
        // Safari sends this with the first words it makes out, never for noise.
        rec.onspeechstart = () => { sound = true; voice(); };

        rec.onresult = (event) => {
          sound = true;
          const before = interim;
          interim = "";
          const fixed = [];
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const row = event.results[i];
            if (row.isFinal) {
              finalText += row[0].transcript;
              fixed.push(row[0].transcript);
              for (let alt = 0; alt < row.length; alt += 1) alts.push(row[alt].transcript);
            } else {
              interim += row[0].transcript;
            }
          }
          if (long) keepPieces(pieces, before, fixed, interim);
          const soFar = heardText();
          changedAt = Date.now();
          if (soFar) voice();
          if (onPartial) onPartial(soFar);
        };

        rec.onerror = (event) => {
          if (!attemptOpen || settled) return;
          const reason = (event && event.error) || "error";
          if (reason === "aborted" || reason === "no-speech") return;
          const retryable = reason === "language-not-supported"
            || reason === "service-not-allowed"
            || (attempt.local && (reason === "network" || reason === "not-allowed"));
          if (attempt.local && index < attempts.length && (retryable || reason === "not-allowed")) {
            // The on-device path failed once: use the system service for the rest of this page.
            skipLocal = true;
            close();
            try { rec.abort(); } catch (err) { /* ignore */ }
            startAttempt();
            return;
          }
          if (retryable && index < attempts.length && reason !== "not-allowed") {
            close();
            try { rec.abort(); } catch (err) { /* ignore */ }
            startAttempt();
            return;
          }
          close();
          finish({ ok: false, reason, path: "unavailable" });
        };

        rec.onend = () => {
          clearTimeout(timer);
          if (!attemptOpen || settled) return;
          close();
          const text = heardText();
          if (text) {
            finish({
              ok: true,
              transcript: text,
              alternatives: alts,
              path: attempt.local ? "on-device" : "vendor-service",
            });
            return;
          }
          finish({
            ok: false,
            reason: "no-speech",
            path: attempt.local ? "on-device" : "vendor-service",
          });
        };

        try {
          rec.start();
        } catch (err) {
          close();
          if (index < attempts.length) startAttempt();
          else finish({ ok: false, reason: "start-failed", path: "unavailable" });
        }
      };

      startAttempt();
    });
  }

  function onTtsFail(fn) { failHandler = fn; }
  function onVoiceStatus(fn) { voiceHandler = fn; }
  function onMissingClip(fn) { missingHandler = fn; }

  return {
    ttsAvailable,
    recognitionSupported,
    isAppleTouch,
    audioContext,
    revive,
    markStale,
    speak,
    speakSeq,
    turn,
    sayFirst,
    sayLeft,
    ready,
    warm,
    cancel,
    unlock,
    listen,
    stopListen,
    onTtsFail,
    onVoiceStatus,
    onMissingClip,
    watchVoices,
    refreshVoices,
    voiceStatus,
    isTaiwanMandarinVoice,
    pickTaiwanVoice,
    pickVoice: pickTaiwanVoice,
    recognitionAttempts,
    loadManifest,
    setVoice,
    pickedVoice,
    clipsOf,
    fetchAhead,
    packsAhead,
    playSample,
    hasBundled,
    planUtterance,
    waitFor,
    clipSpan,
    joinAt,
    sayable,
  };
});
