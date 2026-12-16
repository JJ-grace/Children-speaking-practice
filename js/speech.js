(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.speech = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  let active = null;
  let failHandler = null;
  let voiceHandler = null;
  let voicesReady = false;
  let voiceTimer = null;

  function synth() {
    return typeof window !== "undefined" ? window.speechSynthesis : null;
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

  function recognitionAttempts(canLocal) {
    const attempts = [];
    if (canLocal) attempts.push({ lang: "zh-TW", local: true });
    attempts.push({ lang: "zh-TW", local: false });
    return attempts;
  }

  function prepareUtterance(text, rate, voice) {
    const chosen = voice || pickTaiwanVoice();
    if (!chosen || typeof SpeechSynthesisUtterance === "undefined") return null;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "zh-TW";
    utter.voice = chosen;
    utter.rate = rate;
    utter.pitch = 1.06;
    return utter;
  }

  function speak(text) {
    const engine = synth();
    if (!text) return Promise.resolve(false);
    if (!engine) {
      voicesReady = true;
      reportVoice();
      return Promise.resolve(false);
    }
    const voice = pickTaiwanVoice();
    if (!voice) {
      reportVoice();
      return Promise.resolve(false);
    }
    try { engine.resume(); } catch (err) { /* ignore */ }
    if (engine.speaking || engine.pending) engine.cancel();
    const utter = prepareUtterance(text, 0.88, voice);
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
      engine.speak(utter);
    });
  }

  function speakSeq(lines) {
    const engine = synth();
    const voice = pickTaiwanVoice();
    if (!engine || !voice) {
      if (!engine) voicesReady = true;
      reportVoice();
      return;
    }
    try { engine.resume(); } catch (err) { /* ignore */ }
    if (engine.speaking || engine.pending) engine.cancel();
    lines.filter(Boolean).forEach((text) => {
      const utter = prepareUtterance(text, 0.8, voice);
      if (utter) engine.speak(utter);
    });
  }

  function cancel() {
    const engine = synth();
    if (!engine) return;
    engine.cancel();
  }

  function unlock() {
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

  function stopListen() {
    if (!active) return;
    try { active.stop(); } catch (err) { /* ignore */ }
  }

  function listen(options) {
    const onPartial = options && options.onPartial;
    return new Promise((resolve) => {
      const Ctor = recognitionCtor();
      if (!Ctor) {
        resolve({ ok: false, reason: "unsupported", path: "unavailable" });
        return;
      }
      let canLocal = false;
      try {
        canLocal = "processLocally" in new Ctor();
      } catch (err) {
        canLocal = false;
      }
      const attempts = recognitionAttempts(canLocal);

      let index = 0;
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        active = null;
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
        const alts = [];
        let attemptOpen = true;
        const timer = setTimeout(() => {
          try { rec.stop(); } catch (err) { /* ignore */ }
        }, 8000);

        rec.onresult = (event) => {
          interim = "";
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const row = event.results[i];
            if (row.isFinal) {
              finalText += row[0].transcript;
              for (let alt = 0; alt < row.length; alt += 1) alts.push(row[alt].transcript);
            } else {
              interim += row[0].transcript;
            }
          }
          if (onPartial) onPartial((finalText || interim).trim());
        };

        rec.onerror = (event) => {
          if (!attemptOpen || settled) return;
          const reason = (event && event.error) || "error";
          if (reason === "aborted" || reason === "no-speech") return;
          const retryable = reason === "language-not-supported"
            || reason === "service-not-allowed"
            || (attempt.local && (reason === "network" || reason === "not-allowed"));
          if (retryable && index < attempts.length && reason !== "not-allowed") {
            attemptOpen = false;
            clearTimeout(timer);
            try { rec.abort(); } catch (err) { /* ignore */ }
            startAttempt();
            return;
          }
          if (attempt.local && reason === "not-allowed" && index < attempts.length) {
            attemptOpen = false;
            clearTimeout(timer);
            try { rec.abort(); } catch (err) { /* ignore */ }
            startAttempt();
            return;
          }
          attemptOpen = false;
          clearTimeout(timer);
          finish({ ok: false, reason, path: "unavailable" });
        };

        rec.onend = () => {
          clearTimeout(timer);
          if (!attemptOpen || settled) return;
          attemptOpen = false;
          const text = (finalText || interim).trim();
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
          clearTimeout(timer);
          attemptOpen = false;
          if (index < attempts.length) startAttempt();
          else finish({ ok: false, reason: "start-failed", path: "unavailable" });
        }
      };

      startAttempt();
    });
  }

  function onTtsFail(fn) { failHandler = fn; }
  function onVoiceStatus(fn) { voiceHandler = fn; }

  return {
    ttsAvailable,
    recognitionSupported,
    speak,
    speakSeq,
    cancel,
    unlock,
    listen,
    stopListen,
    onTtsFail,
    onVoiceStatus,
    watchVoices,
    refreshVoices,
    voiceStatus,
    isTaiwanMandarinVoice,
    pickTaiwanVoice,
    pickVoice: pickTaiwanVoice,
    recognitionAttempts,
  };
});
