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
    toAsk: "故事說完了，換你回答問題囉！",
    toTell: "換你說！",
    gotAnswer: "你答對了！",
    gotFill: "對！",
    gotTell: "你把故事說得好清楚！",
    more: "再多說一點，這張圖裡有誰，他在做什麼呢？",
    moreLead: "再多說一點。",
    fillLead: "我說一半，你來接下去。",
    shareThanks: "謝謝你告訴我！",
    shareAgain: "想一想，再說給我聽。",
    think: "再想一想，看看這張圖。",
    repeat: "跟波波說一次：",
    together: "沒關係，我們一起說：",
    effort: "你很努力喔，我們看下一個！",
    done: "故事說完了，你是說故事高手！",
    tap: "按下麥克風，說給波波聽。",
    // 看圖說故事: 聽一句找一張 (TY's pick, 2026-12-21), then tell the pictures. No opening lines:
    // a story starts with its first sentence (TY, 2026-12-24).
    orderAsk: "是哪一張圖？",
    pickShow: "是這一張。",
    orderRight: "排對了！",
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

  // Same sound in any tone: children's speech is often heard as a sound-alike word (風箏 → 蜂箏,
  // 小貓 → 小毛), which should still count. ㄓ/ㄗ, ㄔ/ㄘ, ㄕ/ㄙ, ㄥ/ㄣ and ㄌ/ㄋ are taken as one: here it
  // matters what the child tells, not how clearly. phones: judge.SOUNDS.
  const NEAR = { "ㄓ": "ㄗ", "ㄔ": "ㄘ", "ㄕ": "ㄙ", "ㄋ": "ㄌ", "ㄥ": "ㄣ", "ㄧㄥ": "ㄧㄣ" };
  const near = (part) => NEAR[part] || part;
  const soundsOf = (ch, phones) => (phones && phones[ch]) || [];

  function sameSound(a, b, phones) {
    return a === b || soundsOf(a, phones).some((x) => soundsOf(b, phones).some((y) => near(x.i) === near(y.i) && near(x.f) === near(y.f)));
  }

  function sameTone(a, b, phones) {
    return a === b || soundsOf(a, phones).some((x) => soundsOf(b, phones).some((y) => x.i === y.i && x.f === y.f && x.t === y.t));
  }

  function halfSound(a, b, phones) {
    return soundsOf(a, phones).some((x) => soundsOf(b, phones).some((y) => (x.i && near(x.i) === near(y.i)) || near(x.f) === near(y.f)));
  }

  // 「不會破掉」 is not 破掉, but 「是不是破掉」 and words with a 不 of their own (「不見」) are as they stand.
  function denied(before) {
    return /(不|不是|不會|不要|不想|不能|沒|沒有)$/.test(before) && !/(是不是|會不會|要不要|有沒有|好不)$/.test(before);
  }

  // One character sounds like too many other words to look for it anywhere: 「好保」, 「保了」, 「保保」 are 飽,
  // the 保 of 「保護」 is not.
  function aloneLike(chars, at) {
    const before = chars[at - 1] || "";
    const after = chars[at + 1] || "";
    return chars.length <= 2 || (before && "好很太真超".includes(before)) || (after && "了掉著".includes(after))
      || chars[at] === before || chars[at] === after;
  }

  function hasWord(heard, word, phones) {
    const target = Array.from(strip(word));
    const chars = Array.from(heard);
    const long = target.length;
    if (!long) return false;
    for (let start = 0; start + long <= chars.length; start += 1) {
      const said = chars.slice(start, start + long);
      let ok = said.every((ch, k) => ch === target[k]);
      if (!ok && long === 1) ok = !"不沒有我你他她的是在了".includes(said[0]) && sameTone(target[0], said[0], phones) && aloneLike(chars, start);
      if (!ok && long > 1) {
        const off = said.filter((ch, k) => !sameSound(target[k], ch, phones));
        // 「冰激凌」, 「腳他車」: in a long name one character may be half right, but not in a phrase (不要跑, 不要吵).
        ok = !off.length || (long > 2 && off.length === 1 && !/[不沒要很好的了一上下在]/.test(target.join("")) && said.every((ch, k) => sameSound(target[k], ch, phones) || halfSound(target[k], ch, phones)));
      }
      if (ok && !denied(chars.slice(0, start).join(""))) return true;
    }
    return false;
  }

  function hasAny(heard, words, phones) {
    return (words || []).some((word) => hasWord(heard, word, phones));
  }

  // Other ways to say what many stories have in them. A word of a picture's keys brings its whole row.
  const SAME = [
    ["小狗", "狗", "狗狗", "汪汪"],
    ["小貓", "貓", "貓咪", "貓貓", "喵喵"],
    ["小兔", "兔", "兔子", "兔兔"],
    ["熊貓", "貓熊"],
    ["波波", "小雞", "小鴨", "黃色小鳥"],
    ["小恐龍", "恐龍", "暴龍", "龍龍"],
    ["石虎", "小豹", "豹", "老虎", "虎", "花貓"],
    ["難過", "傷心", "不開心", "不高興", "不快樂", "想哭", "哭", "眼淚", "可憐", "嗚嗚"],
    ["開心", "高興", "快樂", "笑", "喜歡", "好玩"],
    ["害怕", "怕", "恐怖", "可怕", "不敢", "緊張", "嚇"],
    ["生氣", "氣氣", "不高興", "不開心"],
    ["大家", "他們", "一起"],
    ["晚上", "天黑", "月亮"],
  ];

  function wider(words) {
    const all = new Set(words);
    SAME.forEach((row) => { if (row.some((word) => words.includes(word))) row.forEach((word) => all.add(word)); });
    return Array.from(all);
  }

  // What says nothing about the picture: not knowing, not wanting to, and the question given back.
  const NOT_AN_ANSWER = /(我)?(也)?(不知道|不曉得|不清楚怎麼|看不懂|聽不懂|不想(說|講|玩)|不要(說|講|玩)|不會(說|講))(了|啦|耶|欸)?|我(不會|忘記了|忘了|不要|不想)(?=$|啦|了|耶)|(在)?(做|幹)什麼|(在)?幹嘛|是什麼|為什麼|什麼(事|東西)|怎麼(了|辦|樣)|什麼/g;
  // The child's own day, not the picture: one matching word is then a chance (「我的車車壞掉了」).
  const OWN_DAY = /(^|[^說])我(的|家|有|還沒)|換我|昨天|今天|手機|電視|^(媽媽|爸爸|老師|阿嬤|阿公)/;
  const FAMILY = /媽媽|爸爸|阿嬤|阿公|哥哥|弟弟|姊姊|妹妹|老師/g;
  const FETCH = "叫找喊去跟給說的他她牠小大兔子熊波雞幫忙先看一下或是還有媽爸阿嬤公啊喔了";
  const FILLER = /^(嗯|恩|啊|喔|哦|呃|欸|ㄟ|那個|然後|就是|因為)+|(嗯|啊|喔|哦|欸|耶|啦|呢|吧|ㄟ)+$/g;
  // 「我要去尿尿」, 「媽媽我想看電視」: the child speaks of himself.
  const OWN_WISH = /^(媽媽|爸爸|阿嬤|阿公|老師|媽咪|把拔|馬麻)?我(們)?(也)?(要|想|不想|不要|可以|可不可以|肚子|好想)/;

  const aside = (heard) => OWN_WISH.test(heard) || OWN_DAY.test(heard);

  function content(heard) {
    return heard.replace(NOT_AN_ANSWER, "").replace(FAMILY, "").replace(FILLER, "").replace(FILLER, "");
  }

  // Everything the phone may have heard (opts.also: its other guesses), the best level of them all. heard
  // stays the first guess, which is the one on the screen.
  function best(transcript, o, one) {
    const first = clean(transcript, o.normalize);
    const all = [first].concat((o.also || []).map((text) => clean(text, o.normalize))).filter(Boolean);
    if (!all.length) return { level: "none", heard: "" };
    const rank = { "got-it": 4, close: 3, unsure: 2, try: 1 };
    return Object.assign(Array.from(new Set(all)).map(one).reduce((a, b) => (rank[b.level] > rank[a.level] ? b : a)), { heard: first || all[0] });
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

  // Who is in a story, by every name a child may use: telling about them is telling the picture.
  function castOf(story) {
    const who = (story && story.panels ? story.panels : []).flatMap((panel) => (panel.keys || []).filter((_, i) => (panel.kinds || [])[i] === "who"));
    return wider([].concat(...who)).filter((word) => !["大家", "他們", "一起"].includes(word));
  }

  // A picture told by the child. There is no one right sentence (TY, 2027-01-02: 「小朋友已經講得很好 但還是
  // 判斷錯」): a real sentence with one thing in it that is about the picture counts. close: one word only.
  // unsure: the child spoke, but the phone heard nothing we know, and the phone is often wrong.
  // opts.asked: the picture's question has been asked since, so an answer to it counts as well.
  function judgeTell(panel, transcript, opts) {
    const o = opts || {};
    const groups = (panel.keys || []).map(wider);
    const judged = best(transcript, o, (heard) => {
      const said = content(heard);
      const own = aside(heard);
      const hit = groups.map((group) => hasAny(said, group, o.phones));
      const hits = hit.filter(Boolean).length;
      const other = Number(hasAny(said, own ? castOf(o.story) : (panel.also || []).concat(castOf(o.story)), o.phones));
      const long = Array.from(said).length;
      let level = long >= 2 ? "unsure" : "try";
      if (hits + other >= (own ? 2 : 1)) level = long >= Math.min(MIN_TELL_CHARS, Array.from(strip(panel.text)).length) ? "got-it" : "close";
      else if (own) level = "try";
      return { level, hits, hit };
    });
    const hit = judged.hit || groups.map(() => false);
    Object.assign(judged, { hit, hits: judged.hits || 0, missing: hit.map((ok, i) => (ok ? -1 : i)).filter((i) => i >= 0) });
    if (o.asked && judged.level !== "got-it" && judged.level !== "none" && judgeQuiz(panel, transcript, o).level === "got-it") judged.level = "got-it";
    return judged;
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

  // The question about one picture just read: right when the child says something that answers it and
  // that the question did not already say (「小狗不小心撞到桌子，蛋糕怎麼樣了？」 → 歪掉). panel.also: the
  // other ways children say it, and other answers that are true, written picture by picture. Giving the
  // question's own words back is not an answer (try); other words are unsure, as the phone may be wrong.
  // 「=草」 in also: right only when it is all the child says.
  // panel.even: a word that is the answer although the question has it in it (「在麵包店買了什麼？」 麵包).
  function judgeQuiz(panel, transcript, opts) {
    const o = opts || {};
    const asked = strip(panel.hint || "");
    const groups = (panel.keys || []).filter((group) => !group.some((word) => asked.includes(strip(word))));
    const pool = (groups.length ? groups : (panel.keys || [])).map(wider).flat();
    const only = (panel.also || []).filter((word) => word[0] === "=").map((word) => strip(word.slice(1)));
    const family = (panel.also || []).filter((word) => /^(媽媽|爸爸|阿嬤|阿公)$/.test(word));
    const inQuestion = (word) => asked.includes(strip(word)) || (strip(word).length > 1 && hasWord(asked, word, o.phones));
    const words = Array.from(new Set(pool.concat(panel.also || []))).filter((word) => word[0] !== "=" && !inQuestion(word));
    return best(transcript, o, (heard) => {
      if (only.some((word) => word === heard.replace(FILLER, "").replace(FILLER, ""))) return { level: "got-it" };
      // 「再請誰來開門？」: who in the family it is, with little more than the question's own words around it.
      if (family.length && !OWN_WISH.test(heard)) {
        const named = family.find((word) => heard.includes(word));
        if (named && Array.from(heard.replace(named, "")).filter((ch) => !(asked + FETCH).includes(ch)).length <= 1) return { level: "got-it" };
      }
      // 「不會」, 「不知道」 may be just the answer (「氣球還會飛走嗎？」).
      if (words.some((word) => strip(word) === heard)) return { level: "got-it" };
      const said = content(heard);
      const even = (panel.even || []).some((word) => hasWord(said, word, o.phones) && (said.length <= word.length + 2 || !asked.includes(said)));
      if (even) return { level: "got-it" };
      const own = aside(heard);
      const right = own ? words.filter((word) => word.length > 1 && said.includes(strip(word))) : words.filter((word) => hasWord(said, word, o.phones));
      // Two different words, one not part of the other.
      if (right.length && (!own || right.some((a) => right.some((b) => !a.includes(b) && !b.includes(a))))) return { level: "got-it" };
      const fresh = Array.from(said).filter((ch) => !asked.includes(ch)).length;
      return { level: fresh >= 2 && !own ? "unsure" : "try" };
    });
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
    // The child did answer, only the phone did not make out what (unsure). Nothing here may sound like a
    // mistake: thanked, and the sentence said, as when two people talk about a picture.
    if (result.level === "unsure" && (s.then === "advance" || s.effort)) {
      return { line: `${LINES.shareThanks}${model}`, then: "next", own: false, effort: true };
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
      if (result.level === "unsure") return { line: `${LINES.moreLead}${stepPrompt(story, step)}`, then: "listen", own: false };
      return { line: `${LINES.think}${stepPrompt(story, step)}`, then: "listen", own: false };
    }
    // Only reached with a retry limit above 2: Bobo says the sentence, the child says it back.
    // Stories use flow.STORY_RETRY_AFTER (2), so a second miss ends the step above instead.
    return { line: `${LINES.repeat}${model}`, then: "listen", own: false, modeled: true };
  }

  // 排排看, 聽一句找一張: Bobo says the sentence of the next picture and the child taps
  // that picture among the ones left. A wrong tap hears the sentence again; a second
  // wrong tap and Bobo shows the picture (two tries, then on). `misses` counts wrong taps
  // for this picture.
  function judgePick(target, index, misses) {
    if (index === target) return { right: true, line: LINES.gotFill, then: "place" };
    if ((Number(misses) || 0) < 1) return { right: false, line: "", then: "again" };
    return { right: false, line: LINES.pickShow, then: "show" };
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
    judgePick,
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
