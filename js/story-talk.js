(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.storyTalk = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 聽故事再說: listen to a picture story, answer three questions, then tell it back
  // one picture at a time. Every step is judged from the words the phone heard, and the
  // child is carried on without an adult: a miss gets a hint, then Bobo models the
  // sentence to repeat, then Bobo praises the effort and goes on.

  const NUMBERS = ["一", "二", "三", "四", "五", "六"];
  // A told picture must be at least this many characters, so one word is not a whole turn.
  const MIN_TELL_CHARS = 5;

  const LINES = {
    start: "我們來聽故事。看圖片，聽波波說。",
    toAsk: "故事說完了。換你回答問題囉。",
    toTell: "現在換你當說故事的人。一張一張說給波波聽。",
    gotAnswer: "答對了！你聽得好仔細。",
    gotTell: "好棒！你說得好完整！",
    more: "說多一點點。這張圖裡有誰？他在做什麼？",
    think: "再想一想，看看這張圖。",
    repeat: "跟波波說一次：",
    together: "沒關係，我們一起說：",
    effort: "你很努力囉！我們看下一個。",
    done: "故事說完了！你是說故事高手！",
    tap: "按下麥克風，說給波波聽。",
  };

  function strip(text) {
    return String(text || "")
      .normalize("NFKC")
      .replace(/[，。！？、,.!?\s~～「」"'“”‘’（）()・…—\-：:；;]/g, "");
  }

  // Same initial and final in any tone: children's speech is often heard as a
  // sound-alike word (風箏 → 蜂箏, 小貓 → 小毛), which should still count. Only characters
  // with a known reading (judge.PHONES) can match this way.
  function sameSound(a, b, phones) {
    if (a === b) return true;
    const ra = (phones && phones[a]) || [];
    const rb = (phones && phones[b]) || [];
    return ra.some((x) => rb.some((y) => x.i === y.i && x.f === y.f));
  }

  function hasWord(heard, word, phones) {
    const target = Array.from(strip(word));
    const chars = Array.from(heard);
    if (!target.length) return false;
    if (heard.includes(target.join(""))) return true;
    // One character alone is too easy to match by sound, so it must be heard exactly.
    if (target.length < 2) return false;
    for (let start = 0; start + target.length <= chars.length; start += 1) {
      let ok = true;
      for (let k = 0; k < target.length; k += 1) {
        if (!sameSound(target[k], chars[start + k], phones)) { ok = false; break; }
      }
      if (ok) return true;
    }
    return false;
  }

  function hasAny(heard, words, phones) {
    return (words || []).some((word) => hasWord(heard, word, phones));
  }

  function clean(transcript, normalize) {
    const text = typeof normalize === "function" ? normalize(transcript) : transcript;
    return strip(text);
  }

  // A question: right when any accepted word was heard.
  function judgeAnswer(question, transcript, opts) {
    const o = opts || {};
    const heard = clean(transcript, o.normalize);
    if (!heard) return { level: "none", heard };
    return { level: hasAny(heard, question.accept, o.phones) ? "got-it" : "try", heard };
  }

  // A picture told back: count the idea groups heard (who, where, what happened…).
  // got-it needs `need` groups and a real sentence; close means some of it was there.
  function judgeTell(panel, transcript, opts) {
    const o = opts || {};
    const heard = clean(transcript, o.normalize);
    const groups = panel.keys || [];
    if (!heard) return { level: "none", heard, hits: 0, missing: groups.map((_, i) => i) };
    const hit = groups.map((group) => hasAny(heard, group, o.phones));
    const hits = hit.filter(Boolean).length;
    const need = Math.min(panel.need || 2, groups.length);
    const long = Array.from(heard).length >= Math.min(MIN_TELL_CHARS, Array.from(strip(panel.text)).length);
    let level = "try";
    if (hits >= need && long) level = "got-it";
    else if (hits >= 1) level = "close";
    return { level, heard, hits, missing: hit.map((ok, i) => (ok ? -1 : i)).filter((i) => i >= 0) };
  }

  // The order of a story: listen to each picture, three questions, tell each picture.
  function steps(story) {
    const list = [];
    (story.panels || []).forEach((_, i) => list.push({ type: "listen", panel: i }));
    (story.questions || []).forEach((q, i) => list.push({ type: "ask", index: i, panel: q.panel || 0 }));
    (story.panels || []).forEach((_, i) => list.push({ type: "tell", panel: i }));
    return list;
  }

  function stepModel(story, step) {
    if (step.type === "ask") return story.questions[step.index].answer;
    return story.panels[step.panel].text;
  }

  function stepPrompt(story, step) {
    if (step.type === "ask") return story.questions[step.index].ask;
    if (step.type === "tell") return `第${NUMBERS[step.panel] || step.panel + 1}張，發生什麼事？`;
    return story.panels[step.panel].text;
  }

  // What Bobo says and does after a judged try. `self` is flow.selfPacedStep's answer:
  // { then: "advance" | "retry" | "wait", effort }. attempts counts misses so far.
  //   then "next":   say the line, go to the next step
  //   then "listen": say the line (ending with the model sentence when given), listen again
  //   then "wait":   the microphone cannot be used: say the model and show a big 下一個
  function respond(story, step, result, attempts, self) {
    const model = stepModel(story, step);
    const s = self || {};
    if (result.level === "got-it") {
      return { line: step.type === "ask" ? LINES.gotAnswer : LINES.gotTell, then: "next", own: attempts === 0 };
    }
    if (s.then === "wait") {
      return { line: `${LINES.together}${model}`, then: "wait", own: false };
    }
    if (s.then === "advance" || s.effort) {
      return { line: `${LINES.together}${model}`, then: "next", own: false, effort: true };
    }
    if (attempts <= 1) {
      // First miss: a hint, then the same question again.
      if (step.type === "tell" && result.level === "close") return { line: LINES.more, then: "listen", own: false };
      return { line: `${LINES.think}${stepPrompt(story, step)}`, then: "listen", own: false };
    }
    // Second miss: Bobo says the sentence, the child says it back.
    return { line: `${LINES.repeat}${model}`, then: "listen", own: false, modeled: true };
  }

  // Stars at the end: one for each question or picture the child got before Bobo modeled it.
  function stars(log) {
    const rows = log || [];
    const scored = rows.filter((row) => row.type === "ask" || row.type === "tell");
    const own = scored.filter((row) => row.own).length;
    return { own, total: scored.length, coins: own + (scored.length ? 3 : 0) };
  }

  // Every line Bobo may say for these stories, for the recorded clips. Longer lines are
  // put together from these parts when they play (speech.planUtterance).
  function lines(stories) {
    const out = new Set(Object.values(LINES));
    (stories || []).forEach((story) => {
      out.add(story.title);
      story.panels.forEach((panel, i) => {
        out.add(panel.text);
        out.add(`第${NUMBERS[i]}張，發生什麼事？`);
      });
      story.questions.forEach((q) => {
        out.add(q.ask);
        out.add(q.answer);
      });
    });
    return Array.from(out);
  }

  return {
    LINES,
    NUMBERS,
    MIN_TELL_CHARS,
    strip,
    sameSound,
    hasWord,
    judgeAnswer,
    judgeTell,
    steps,
    stepModel,
    stepPrompt,
    respond,
    stars,
    lines,
  };
});
