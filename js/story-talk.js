(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.storyTalk = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 聽故事再說: listen to a picture story, answer three questions, then tell it back
  // one picture at a time. Like dialogic reading (CROWD prompts, PEER), Bobo also stops
  // twice while reading for the child to finish a sentence (fill), answers each right reply
  // with the whole sentence (an expansion), and ends by asking about the child's own life
  // (share), where any answer is welcome. Every step is judged from the words the phone heard, and the
  // child is carried on without an adult: a miss gets a hint, then Bobo models the
  // sentence to repeat, then Bobo praises the effort and goes on.

  const NUMBERS = ["一", "二", "三", "四", "五", "六"];
  // A told picture must be at least this many characters, so one word is not a whole turn.
  const MIN_TELL_CHARS = 5;

  const LINES = {
    start: "我們來聽故事。看圖片，聽波波說。",
    toAsk: "故事說完了。換你回答問題囉。",
    toTell: "現在換你當說故事的人。一張一張說給波波聽。",
    gotAnswer: "答對了！",
    gotFill: "對！",
    gotTell: "好棒！你說得好完整！",
    more: "說多一點點。這張圖裡有誰？他在做什麼？",
    moreLead: "說多一點點。",
    fillLead: "我說一半，你來接下去。",
    shareThanks: "謝謝你告訴我！",
    shareAgain: "想一想，再說給我聽。",
    think: "再想一想，看看這張圖。",
    repeat: "跟波波說一次：",
    together: "沒關係，我們一起說：",
    effort: "你很努力囉！我們看下一個。",
    done: "故事說完了！你是說故事高手！",
    tap: "按下麥克風，說給波波聽。",
    // 看圖說故事: no reading first. Put the four pictures in order, then tell them.
    pictureStart: "我們來看圖說故事。先把圖片排好順序。",
    orderAsk: "點圖片，排成故事的順序。",
    orderRight: "排對了！",
    orderAgain: "差一點點，我們再排一次。",
    orderShow: "沒關係，我們一起排好了。",
  };

  // What each idea group in a picture is about. The told-back screen shows these as small
  // cards (誰、在哪裡、發生什麼…), and 說多一點點 asks about the first one not heard yet.
  const KINDS = [
    { id: "who", label: "誰", ask: "這張圖裡有誰？" },
    { id: "when", label: "什麼時候", ask: "這是什麼時候？" },
    { id: "where", label: "在哪裡", ask: "他們在哪裡？" },
    { id: "what", label: "發生什麼", ask: "發生什麼事？" },
    { id: "feel", label: "心情", ask: "他覺得怎麼樣？" },
  ];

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

  // Sharing about the child's own life has no wrong answer: anything heard counts.
  function judgeShare(transcript, opts) {
    const o = opts || {};
    const heard = clean(transcript, o.normalize);
    return { level: heard ? "got-it" : "none", heard };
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
    if (!heard) return { level: "none", heard, hits: 0, hit: groups.map(() => false), missing: groups.map((_, i) => i) };
    const hit = groups.map((group) => hasAny(heard, group, o.phones));
    const hits = hit.filter(Boolean).length;
    const need = Math.min(panel.need || 2, groups.length);
    const long = Array.from(heard).length >= Math.min(MIN_TELL_CHARS, Array.from(strip(panel.text)).length);
    let level = "try";
    if (hits >= need && long) level = "got-it";
    else if (hits >= 1) level = "close";
    return { level, heard, hits, hit, missing: hit.map((ok, i) => (ok ? -1 : i)).filter((i) => i >= 0) };
  }

  // The small cards for one picture: each kind once, in KINDS order, lit when heard.
  function kindCards(panel, hit) {
    const kinds = panel.kinds || [];
    return KINDS.filter((kind) => kinds.includes(kind.id)).map((kind) => ({
      id: kind.id,
      label: kind.label,
      on: kinds.some((k, i) => k === kind.id && hit && hit[i]),
    }));
  }

  // The question for the first kind of idea the child has not said yet.
  function missingAsk(panel, judged) {
    const kinds = panel.kinds || [];
    const hit = (judged && judged.hit) || [];
    const kind = KINDS.find((item) => kinds.some((k, i) => k === item.id && !hit[i])
      && !kinds.some((k, i) => k === item.id && hit[i]));
    return kind ? kind.ask : "";
  }

  // The order of a story. 聽故事再說 (TY's pick, 2026-12-21: 聽完回答問題): Bobo reads a
  // picture, then asks one question about it (the picture's hint), and on to the next
  // picture: 8 steps. The older steps (接下去, three questions, telling back from the start,
  // 說說你自己) are no longer used; their judging stays for anyone who calls them.
  function steps(story) {
    const list = [];
    if (story.kind === "picture") {
      // 看圖說故事: put the pictures in order, then tell each one. Nothing is read first.
      list.push({ type: "order", panel: 0 });
      (story.panels || []).forEach((_, i) => list.push({ type: "tell", panel: i }));
      return list;
    }
    (story.panels || []).forEach((panel, i) => {
      list.push({ type: "listen", panel: i });
      if (panel.hint) list.push({ type: "quiz", panel: i });
    });
    return list;
  }

  // The question about one picture just read: right when the child says something from
  // the picture that the question did not already say (「小狗不小心撞到桌子，蛋糕怎麼樣了？」
  // → 歪掉). Repeating the question's own words is not an answer.
  function judgeQuiz(panel, transcript, opts) {
    const o = opts || {};
    const heard = clean(transcript, o.normalize);
    if (!heard) return { level: "none", heard };
    const asked = strip(panel.hint || "");
    const groups = (panel.keys || []).filter((group) => !group.some((word) => asked.includes(strip(word))));
    const pool = groups.length ? groups : (panel.keys || []);
    return { level: pool.some((group) => hasAny(heard, group, o.phones)) ? "got-it" : "try", heard };
  }

  function stepModel(story, step) {
    if (step.type === "ask") return story.questions[step.index].answer;
    if (step.type === "fill") return story.fills[step.index].full;
    if (step.type === "share") return story.share.reply;
    return story.panels[step.panel].text;
  }

  function stepPrompt(story, step) {
    if (step.type === "ask") return story.questions[step.index].ask;
    if (step.type === "fill") return story.fills[step.index].prompt;
    if (step.type === "share") return story.share.ask;
    if (step.type === "order") return LINES.orderAsk;
    if (step.type === "quiz") return story.panels[step.panel].hint;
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
      // A right answer is said back as a whole sentence (an expansion of what the child said).
      if (step.type === "ask" || step.type === "quiz") return { line: `${LINES.gotAnswer}${model}`, then: "next", own: attempts === 0 };
      if (step.type === "fill") return { line: `${LINES.gotFill}${model}`, then: "next", own: attempts === 0 };
      if (step.type === "share") return { line: `${LINES.shareThanks}${model}`, then: "next", own: true };
      return { line: LINES.gotTell, then: "next", own: attempts === 0 };
    }
    if (step.type === "share") {
      // No wrong answer: one more invitation, then Bobo shares and the story ends.
      if (s.then === "wait") return { line: model, then: "wait", own: false };
      if (attempts <= 1 && s.then === "retry") return { line: `${LINES.shareAgain}${stepPrompt(story, step)}`, then: "listen", own: false };
      return { line: model, then: "next", own: false };
    }
    if (step.type === "fill") {
      // Finishing a sentence is quick: Bobo says it once to repeat, then they say it together.
      if (s.then === "wait") return { line: `${LINES.together}${model}`, then: "wait", own: false };
      if (attempts <= 1 && s.then === "retry") return { line: `${LINES.repeat}${model}`, then: "listen", own: false, modeled: true };
      return { line: `${LINES.together}${model}`, then: "next", own: false, effort: true };
    }
    if (s.then === "wait") {
      return { line: `${LINES.together}${model}`, then: "wait", own: false };
    }
    if (s.then === "advance" || s.effort) {
      return { line: `${LINES.together}${model}`, then: "next", own: false, effort: true };
    }
    if (attempts <= 1) {
      // First miss: a hint, then the same question again. A told picture is guided by a
      // question about it (TY: 「小狗不小心撞到桌子，蛋糕怎麼樣了？」), written per picture.
      const panel = story.panels[step.panel] || {};
      if (step.type === "tell" && panel.hint) return { line: panel.hint, then: "listen", own: false };
      if (step.type === "tell" && result.level === "close") {
        const ask = missingAsk(story.panels[step.panel], result);
        return { line: ask ? `${LINES.moreLead}${ask}` : LINES.more, then: "listen", own: false };
      }
      return { line: `${LINES.think}${stepPrompt(story, step)}`, then: "listen", own: false };
    }
    // Only reached with a retry limit above 2: Bobo says the sentence, the child says it back.
    // Stories use flow.STORY_RETRY_AFTER (2), so a second miss ends the step above instead.
    return { line: `${LINES.repeat}${model}`, then: "listen", own: false, modeled: true };
  }

  // 排排看: `placed` lists panel indexes in the order the child tapped them. A first wrong
  // order is tried again; after that Bobo puts them in order with the child and goes on.
  function judgeOrder(placed, attempts) {
    const list = Array.isArray(placed) ? placed : [];
    const correct = list.length > 0 && list.every((id, index) => id === index);
    if (correct) return { level: "got-it", line: LINES.orderRight, then: "next", own: attempts === 0 };
    if (attempts < 1) return { level: "try", line: LINES.orderAgain, then: "again", own: false };
    return { level: "try", line: LINES.orderShow, then: "next", own: false };
  }

  // Stars at the end: one for each question or picture the child got before Bobo modeled it.
  function stars(log) {
    const rows = log || [];
    const scored = rows.filter((row) => ["ask", "tell", "fill", "order", "quiz"].includes(row.type));
    const own = scored.filter((row) => row.own).length;
    return { own, total: scored.length, coins: own + (scored.length ? 3 : 0) };
  }

  // Every line Bobo may say for these stories, for the recorded clips. Longer lines are
  // put together from these parts when they play (speech.planUtterance).
  function lines(stories) {
    const out = new Set(Object.values(LINES));
    KINDS.forEach((kind) => out.add(kind.ask));
    (stories || []).forEach((story) => {
      out.add(story.title);
      story.panels.forEach((panel, i) => {
        out.add(panel.text);
        if (panel.hint) out.add(panel.hint);
        out.add(`第${NUMBERS[i]}張，發生什麼事？`);
      });
      (story.questions || []).forEach((q) => {
        out.add(q.ask);
        out.add(q.answer);
      });
      (story.fills || []).forEach((fill) => {
        out.add(fill.prompt);
        out.add(fill.full);
      });
      if (story.share) {
        out.add(story.share.ask);
        out.add(story.share.reply);
      }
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
    KINDS,
    judgeAnswer,
    judgeShare,
    judgeTell,
    judgeQuiz,
    judgeOrder,
    kindCards,
    missingAsk,
    steps,
    stepModel,
    stepPrompt,
    respond,
    stars,
    lines,
  };
});
