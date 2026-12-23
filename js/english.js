(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.english = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 學英文 (TY, 2026-12-23: 「英文先用字母的字卡 和簡單的水果，語音用Jenny」).
  // A round is one deck, letters and fruits taking turns, and three cards:
  //   meet  看圖、聽英文   the card and its English, said twice; the child just listens
  //   find  聽英文，點字卡  the English is said, the child taps the card (no microphone)
  //   say   跟著說英文     the English is said, then the microphone listens (en-US)
  // English is recorded in en-US-JennyNeural; the pet's Chinese stays in HsiaoChen. An English
  // clip is keyed "en:<text>" in audio/manifest.json, so it never mixes with a Chinese line.
  // Pictures are the 認識注音 picture words in img/zhuyin/.

  const EN = "en:";
  const en = (text) => `${EN}${text}`;

  const LETTERS = [
    ["A", "apple"], ["B", "ball"], ["C", "cat"], ["D", "dog"], ["E", "egg"], ["F", "fish"],
    ["G", "grapes"], ["H", "hat"], ["I", "ice cream", "ice-cream"], ["J", "juice"], ["K", "kite"],
    ["L", "lion"], ["M", "monkey"], ["N", "nose"], ["O", "octopus"], ["P", "pig"], ["Q", "queen"],
    ["R", "rabbit"], ["S", "sun"], ["T", "tiger"], ["U", "umbrella"], ["V", "violin"],
    ["W", "watermelon"], ["X", "xylophone"], ["Y", "yogurt"], ["Z", "zebra"],
  ].map(([letter, word, pic]) => ({ key: letter, say: letter, word, pic: pic || word, deck: "letters" }));

  const FRUITS = [
    "apple", "banana", "orange", "grapes", "watermelon", "strawberry",
    "peach", "pear", "lemon", "pineapple", "mango", "cherries",
  ].map((word) => ({ key: word, say: word, word, pic: word, deck: "fruits" }));

  const DECKS = {
    letters: { id: "letters", name: "字母", items: LETTERS },
    fruits: { id: "fruits", name: "水果", items: FRUITS },
  };
  const DECK_ORDER = ["letters", "fruits"];
  const PER_ROUND = 3;

  const BY_KEY = {};
  DECK_ORDER.forEach((id) => DECKS[id].items.forEach((item) => { BY_KEY[`${id}:${item.key}`] = item; }));
  const item = (deck, key) => BY_KEY[`${deck}:${key}`] || null;

  // What the pet says in Chinese (recorded in HsiaoChen like every other line).
  const LINES = {
    pick: "我們來學英文！準備好了，就按開始。",
    startLetters: "我們來認識英文字母。先聽一聽。",
    startFruits: "我們來學水果的英文。先聽一聽。",
    toFind: "聽一聽，是哪一張？",
    findAgain: "再聽一次，找找看。",
    here: "在這裡。",
    toSay: "換你說。跟著說英文。",
    sayAgain: "再說一次。",
    tap: "按下麥克風，說給我聽。",
    effort: "你很努力囉！我們看下一個。",
    done: "這一組英文學會了！你好棒！",
  };
  // What Jenny says besides the cards.
  const PRAISE = ["Good job!", "Great!", "Yes!"];
  const ENGLISH_EXTRA = PRAISE.concat(["Let's try again."]);

  // What Jenny says for a card. A letter is said alone and with its picture word.
  function cardLines(entry) {
    if (!entry) return [];
    return entry.deck === "letters"
      ? [en(entry.say), en(`${entry.say} is for ${entry.word}.`)]
      : [en(entry.say)];
  }
  const sayLine = (entry) => en(entry.say);

  // Every line 學英文 says, Chinese and English, for the recording inventory.
  function lines() {
    return Object.values(LINES);
  }
  function englishLines() {
    const out = [];
    DECK_ORDER.forEach((id) => DECKS[id].items.forEach((entry) => {
      cardLines(entry).forEach((line) => { if (!out.includes(line)) out.push(line); });
    }));
    ENGLISH_EXTRA.forEach((text) => { if (!out.includes(en(text))) out.push(en(text)); });
    return out;
  }

  function shuffle(list, rand) {
    const random = typeof rand === "function" ? rand : Math.random;
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // progress: { next: "letters" | "fruits", letters: [keys met], fruits: [keys met] }.
  function cleanProgress(raw) {
    const p = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    const keep = (deck) => (Array.isArray(p[deck]) ? p[deck].filter((key) => item(deck, key)) : [])
      .filter((key, index, list) => list.indexOf(key) === index);
    return {
      next: DECK_ORDER.includes(p.next) ? p.next : "letters",
      letters: keep("letters"),
      fruits: keep("fruits"),
    };
  }

  // The next round: the deck whose turn it is, and the first cards not met yet, in order
  // (A, B, C, then D, E, F …). Once a deck is all met, its rounds take three at random.
  function pickRound(progress, rand) {
    const p = cleanProgress(progress);
    const deck = DECKS[p.next];
    const met = new Set(p[deck.id]);
    const fresh = deck.items.filter((entry) => !met.has(entry.key));
    const cards = fresh.length
      ? fresh.slice(0, PER_ROUND).concat(shuffle(deck.items.filter((entry) => met.has(entry.key)), rand)).slice(0, PER_ROUND)
      : shuffle(deck.items, rand).slice(0, PER_ROUND);
    return { deck: deck.id, keys: cards.map((entry) => entry.key), fresh: cards.filter((entry) => !met.has(entry.key)).length };
  }

  // Three cards to tap from: the answer and two others of the same deck, cards met before first.
  function findChoices(deck, key, roundKeys, metKeys, rand) {
    const items = DECKS[deck].items;
    const others = (list) => shuffle(list.filter((k) => k !== key), rand);
    const pool = [];
    others(roundKeys).concat(others(metKeys || []), others(items.map((entry) => entry.key))).forEach((k) => {
      if (!pool.includes(k) && pool.length < 2) pool.push(k);
    });
    return shuffle([key].concat(pool), rand);
  }

  // meet each card, find each card, say each card; find and say come in a new order.
  function steps(round, progress, rand) {
    const p = cleanProgress(progress);
    const met = p[round.deck];
    const out = round.keys.map((key) => ({ type: "meet", deck: round.deck, key }));
    shuffle(round.keys, rand).forEach((key) => {
      out.push({ type: "find", deck: round.deck, key, cards: findChoices(round.deck, key, round.keys, met, rand) });
    });
    shuffle(round.keys, rand).forEach((key) => out.push({ type: "say", deck: round.deck, key }));
    return out;
  }

  // What the pet says when a step starts: a Chinese lead when the part changes, then English.
  function stepLines(prev, step) {
    const entry = item(step.deck, step.key);
    const lead = [];
    if (!prev) lead.push(step.deck === "letters" ? LINES.startLetters : LINES.startFruits);
    else if (prev.type !== step.type && step.type === "find") lead.push(LINES.toFind);
    else if (prev.type !== step.type && step.type === "say") lead.push(LINES.toSay);
    if (step.type === "meet") return lead.concat(cardLines(entry), [sayLine(entry)]);
    return lead.concat([sayLine(entry)]);
  }

  // ---------- judging what the child said ----------
  // A 4–6-year-old saying English to a phone is often heard as something else, so this is
  // generous: a letter counts when the phone writes the letter or a word that sounds like
  // its name; a fruit, when a word is close to it.
  const LETTER_SOUNDS = {
    A: ["a", "ay", "eh", "hey", "hay", "eight"], B: ["b", "be", "bee", "bea"], C: ["c", "see", "sea", "si", "she"],
    D: ["d", "dee", "de", "the"], E: ["e", "ee", "he", "eat"], F: ["f", "ef", "eff", "if"],
    G: ["g", "gee", "ji", "jee", "chi"], H: ["h", "aitch", "age", "each", "eight"], I: ["i", "eye", "aye", "hi", "ai"],
    J: ["j", "jay", "jey", "jade"], K: ["k", "kay", "ok", "okay", "cay", "kate"], L: ["l", "el", "elle", "ell", "elf"],
    M: ["m", "em", "um", "am", "them"], N: ["n", "en", "and", "in", "an", "end"], O: ["o", "oh", "owe", "ok", "or"],
    P: ["p", "pee", "pea", "pe", "be"], Q: ["q", "cue", "queue", "kyu", "cute", "que"], R: ["r", "are", "our", "ar", "art"],
    S: ["s", "es", "ess", "yes", "is"], T: ["t", "tea", "tee", "ti"], U: ["u", "you", "yu", "ewe", "who"],
    V: ["v", "vee", "we", "free", "be"], W: ["w", "double", "double u", "double you"], X: ["x", "ex", "ax", "eggs", "ask"],
    Y: ["y", "why", "wye", "wai", "white"], Z: ["z", "zee", "zed", "see", "the"],
  };

  // Words a phone writes for a fruit said by a child, too far off to be caught as near.
  const FRUIT_SOUNDS = {
    pear: ["pair", "pare", "bear", "pea"], peach: ["pitch", "beach", "pitch"], lemon: ["lemons", "lemming", "lemme"],
    mango: ["man", "mangoes", "mangos", "mingo"], grapes: ["grape", "great", "crepes"], orange: ["orange's", "oranges", "orinj"],
    banana: ["nana", "bandana"], cherries: ["cherry", "sherry", "jerry"], apple: ["apples", "happle"],
  };

  function words(text) {
    return String(text || "").toLowerCase().replace(/[^a-z' ]+/g, " ").split(/\s+/).filter(Boolean);
  }

  function editDistance(a, b) {
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i += 1) {
      let prev = row[0];
      row[0] = i;
      for (let j = 1; j <= b.length; j += 1) {
        const keep = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = keep;
      }
    }
    return row[b.length];
  }

  // Close enough to a fruit: the word itself, its singular or plural, or one or two letters
  // off (a third of the word at most).
  function nearWord(heard, target) {
    const t = target.toLowerCase();
    const stem = (w) => w.replace(/(ies)$/, "y").replace(/(es|s)$/, "");
    const options = [heard, heard.replace(/\s+/g, "")];
    return options.some((h) => {
      if (!h) return false;
      if (h === t || stem(h) === stem(t)) return true;
      const limit = Math.max(1, Math.floor(t.length / 3));
      return Math.abs(h.length - t.length) <= limit && editDistance(h, t) <= limit;
    });
  }

  function judgeSay(step, transcript, alternatives) {
    const entry = item(step.deck, step.key);
    const heardText = String(transcript || "").trim();
    const all = [heardText].concat(Array.isArray(alternatives) ? alternatives : []).filter(Boolean);
    if (!entry || !all.length) return { level: "try", heard: heardText };
    const hit = all.some((text) => {
      const list = words(text);
      if (!list.length) return false;
      if (entry.deck === "letters") {
        const sounds = LETTER_SOUNDS[entry.key] || [];
        const joined = list.join(" ");
        return list.some((w) => sounds.includes(w)) || sounds.includes(joined);
      }
      const target = entry.word;
      const span = target.split(" ").length;
      const alike = FRUIT_SOUNDS[entry.key] || [];
      if (list.some((w) => alike.includes(w))) return true;
      // A word may come back in two pieces (「water melon」), so pairs are tried as well.
      for (let size = span; size <= span + 1; size += 1) {
        for (let i = 0; i + size <= list.length; i += 1) {
          if (nearWord(list.slice(i, i + size).join(" "), target)) return true;
        }
      }
      return false;
    });
    return { level: hit ? "got-it" : "try", heard: heardText };
  }

  // After a spoken answer: praise and go on, or say it again and listen again. A second miss
  // goes on with the effort line (TY: 沒聽清楚時，引導兩次就好).
  const SAY_TRIES = 2;
  function respond(step, judged, attempts, canListen, rand) {
    const entry = item(step.deck, step.key);
    const random = typeof rand === "function" ? rand : Math.random;
    if (judged.level === "got-it") {
      return { lines: [en(PRAISE[Math.floor(random() * PRAISE.length)])], then: "next", own: attempts === 0 };
    }
    // attempts: misses before this one.
    if (attempts + 1 >= SAY_TRIES) return { lines: [LINES.effort], then: "next", own: false };
    if (!canListen) return { lines: [LINES.sayAgain, sayLine(entry)], then: "wait", own: false };
    return { lines: [LINES.sayAgain, sayLine(entry)], then: "listen", own: false };
  }

  // A tap on a card. A first-try right tap earns a coin; a miss says the English again, and a
  // second miss shows where the card is.
  function pick(step, tapped, wrongs, rand) {
    const entry = item(step.deck, step.key);
    const random = typeof rand === "function" ? rand : Math.random;
    if (tapped === step.key) {
      return { ok: true, coin: wrongs === 0, lines: [en(PRAISE[Math.floor(random() * PRAISE.length)])] };
    }
    if (wrongs >= 1) return { ok: false, hint: true, lines: [LINES.here, sayLine(entry)] };
    return { ok: false, hint: false, lines: [LINES.findAgain, sayLine(entry)] };
  }

  // After the round: the cards met are kept, and the other deck takes the next turn.
  function finishRound(progress, round) {
    const p = cleanProgress(progress);
    const met = p[round.deck].slice();
    round.keys.forEach((key) => { if (!met.includes(key)) met.push(key); });
    const nextIndex = (DECK_ORDER.indexOf(round.deck) + 1) % DECK_ORDER.length;
    return Object.assign({}, p, { [round.deck]: met, next: DECK_ORDER[nextIndex] });
  }

  return {
    EN, en, LETTERS, FRUITS, DECKS, DECK_ORDER, PER_ROUND, LINES, PRAISE, SAY_TRIES,
    item, cardLines, sayLine, lines, englishLines, cleanProgress, pickRound, findChoices,
    steps, stepLines, judgeSay, respond, pick, finishRound, nearWord, words,
  };
});
