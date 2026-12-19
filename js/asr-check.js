(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.asrCheck = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 辨識測試 (parent corner): how often does the phone's speech recognition agree with a
  // grown-up's ear? The parent says (or has the child say) each word, the app judges it the
  // same way the daily practice does, and the parent marks what was really said.
  //   false accept: really said wrong, but the app counted it as right
  //   false reject: really said right, but the app did not count it
  // Thresholds below are a rule of thumb for this home app, not a clinical standard.

  const WORDS = 20;
  const MIN_EACH = 10; // at least this many right and this many wrong tries before a verdict
  const ACCEPT_OK = 0.2; // false accept at or below this: the sound feedback is usable
  const ACCEPT_BAD = 0.5; // false accept at or above this: the sound scores cannot be trusted
  const REJECT_OK = 0.3;
  // The sound pairs the daily practice works on most (patterns.focuses), first in the list.
  const PRIORITY = ["zh-z", "ch-c", "sh-s", "r-l", "z-d", "c-s", "s-d", "j-z", "q-j", "x-j",
    "g-d", "k-t", "f-b", "h-k", "n-l", "l-n", "eng-en"];

  // One easy word for each sound pattern in the bank, then the next ones, up to `count`.
  // Two-character words at difficulty 1 with the sound at the start come first. With cues,
  // only words that can be said wrong on purpose (errorHint) are used, so tone words drop out.
  function pickWords(words, count, cues) {
    const want = count || WORDS;
    const list = (words || []).filter((w) => w && w.pattern && Array.isArray(w.syllables) && w.syllables.length
      && (!cues || errorHint(w, cues)));
    const rank = (w) => (w.difficulty || 1) * 10
      + (w.position === "initial" ? 0 : 3)
      + Math.abs(w.syllables.length - 2);
    const byPattern = new Map();
    list.slice().sort((a, b) => rank(a) - rank(b)).forEach((w) => {
      if (!byPattern.has(w.pattern)) byPattern.set(w.pattern, []);
      byPattern.get(w.pattern).push(w);
    });
    const order = (key) => (PRIORITY.indexOf(key) === -1 ? PRIORITY.length : PRIORITY.indexOf(key));
    const groups = Array.from(byPattern.keys()).sort((a, b) => order(a) - order(b)).map((key) => byPattern.get(key));
    const picked = [];
    let round = 0;
    while (picked.length < want && round < 10) {
      groups.forEach((group) => {
        if (picked.length < want && group[round]) picked.push(group[round]);
      });
      round += 1;
    }
    return picked;
  }

  // How to say the word wrong on purpose, in zhuyin: swap the practised sound for the
  // sound children often use instead (from patterns.cues). Tone words have no hint.
  function errorHint(word, cues) {
    const spec = word && cues ? cues[word.pattern] : null;
    if (!spec || !Array.isArray(word.syllables)) return "";
    let changed = false;
    const out = word.syllables.map((syl) => {
      let i = syl.i || "";
      let f = syl.f || "";
      if (!changed && spec.kind === "initial" && i === spec.target) {
        i = spec.heard;
        changed = true;
      } else if (!changed && spec.kind === "final" && f.endsWith(spec.target)) {
        f = f.slice(0, f.length - spec.target.length) + spec.heard;
        changed = true;
      }
      return `${i}${f}`;
    });
    return changed ? out.join(" ") : "";
  }

  function rate(part, whole) {
    return whole ? part / whole : 0;
  }

  // trials: [{ truth: "right" | "wrong", app: "got-it" | "close" | "try" | "none" }]
  // Tries with no sound heard (app "none") are left out: they say nothing about judging.
  function summarize(trials) {
    const used = (trials || []).filter((t) => t && (t.truth === "right" || t.truth === "wrong") && t.app && t.app !== "none");
    const right = used.filter((t) => t.truth === "right");
    const wrong = used.filter((t) => t.truth === "wrong");
    const rightAccepted = right.filter((t) => t.app === "got-it").length;
    const wrongAccepted = wrong.filter((t) => t.app === "got-it").length;
    const out = {
      n: used.length,
      right: right.length,
      wrong: wrong.length,
      rightAccepted,
      rightRejected: right.length - rightAccepted,
      wrongAccepted,
      wrongRejected: wrong.length - wrongAccepted,
      falseAccept: rate(wrongAccepted, wrong.length),
      falseReject: rate(right.length - rightAccepted, right.length),
      skipped: (trials || []).length - used.length,
    };
    out.verdict = verdict(out);
    return out;
  }

  function verdict(s) {
    if (s.right < MIN_EACH || s.wrong < MIN_EACH) {
      return { id: "need-more", text: `還不夠下結論：說對的和說錯的，各要至少 ${MIN_EACH} 次（現在 ${s.right} 和 ${s.wrong}）。` };
    }
    if (s.falseAccept >= ACCEPT_BAD) {
      return { id: "untrusted", text: "說錯的詞，有一半以上被當成說對。發音的分數、「常沒說到的音」和波波的發音提示，在這支手機上都不可信。" };
    }
    if (s.falseAccept <= ACCEPT_OK && s.falseReject <= REJECT_OK) {
      return { id: "usable", text: "說錯的詞大多會被抓到，說對的也大多會算對。發音的分數可以參考。" };
    }
    if (s.falseAccept <= ACCEPT_OK) {
      return { id: "strict", text: "說錯的詞大多會被抓到，但說對的也常不算對。孩子可能常被要求再說一次。" };
    }
    return { id: "partly", text: "說錯的詞有不少被當成說對。發音的分數只能粗略參考，請以大人的耳朵為準。" };
  }

  function pct(x) {
    return `${Math.round((x || 0) * 100)}%`;
  }

  // Plain text to copy and paste, one try per line.
  function exportText(trials, summary) {
    const s = summary || summarize(trials);
    const head = [
      "波波辨識測試",
      `說對的 ${s.right} 次：算對 ${s.rightAccepted}、不算對 ${s.rightRejected}（漏判 ${pct(s.falseReject)}）`,
      `說錯的 ${s.wrong} 次：算對 ${s.wrongAccepted}、不算對 ${s.wrongRejected}（錯判成對 ${pct(s.falseAccept)}）`,
      `沒聽到聲音、不列入：${s.skipped} 次`,
      s.verdict.text,
      "",
      "詞｜孩子實際｜手機聽到｜波波判斷",
    ];
    const name = { "got-it": "算對", close: "好接近", try: "再試", none: "沒聽到" };
    const rows = (trials || []).map((t) => `${t.text}｜${t.truth === "right" ? "說對" : t.truth === "wrong" ? "說錯" : "?"}｜${t.heard || "（沒有）"}｜${name[t.app] || t.app || ""}`);
    return head.concat(rows).join("\n");
  }

  return {
    WORDS,
    MIN_EACH,
    ACCEPT_OK,
    ACCEPT_BAD,
    REJECT_OK,
    pickWords,
    errorHint,
    summarize,
    verdict,
    exportText,
    pct,
  };
});
