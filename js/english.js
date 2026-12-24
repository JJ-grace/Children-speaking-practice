(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.english = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played) {
  // 學英文, for a child whose first language is Chinese and who is only starting English
  // (TY, 2026-12-23: 「英文問問題時 要用中文問，例如where is Y，要說Y在哪裡，請用非母語一開始學英文的
  // 小朋友立場設計流程，目前的太難了」「選哪個字母開頭是這個圖片也太難，小朋友根本還沒學會單字」;
  // he picked 「照改，Jenny念Y加曉臻」). Every question is asked in Chinese by the pet (HsiaoChen);
  // Jenny (en-US) says only what is being learned: the letter or the number.
  // 簡單: a round is 3 letters in ABC order, or 3 numbers in 1–10 order (letters and numbers take
  // turns). 中等 and 困難 mix letters and numbers at random in one round (TY, 2026-12-24:
  // 「難度變難後，題目可以混著出嗎 就是不是同一組的也全部亂數出」). Meet each one (這是 A，跟我說 A), find each one (A 在哪裡？), then say each one.
  // The level is a parent's pick, 自動 by default (like 認識注音): 簡單 2 cards, 中等 3,
  // 困難 4 cards that look alike (or the numbers next to it) and 找小寫 / 數一數.
  // English is keyed "en:<text>" in audio/manifest.json, so it never mixes with a Chinese line.

  const EN = "en:";
  const en = (text) => `${EN}${text}`;

  // Each letter's card shows one picture as a hint (no question is asked about it).
  const CARD_PICS = {
    A: "apple", B: "ball", C: "cat", D: "dog", E: "egg", F: "fish", G: "grapes", H: "hat",
    I: "ice-cream", J: "juice", K: "kite", L: "lion", M: "monkey", N: "nose", O: "octopus",
    P: "pig", Q: "queen", R: "rabbit", S: "sun", T: "tiger", U: "umbrella", V: "violin",
    W: "watermelon", X: "xylophone", Y: "yogurt", Z: "zebra",
  };
  const LETTERS = Object.keys(CARD_PICS);
  const SYMBOLS = LETTERS.map((sym) => ({ sym, say: sym, pic: CARD_PICS[sym], deck: "letters" }));
  // Numbers 1–10 (TY: 學英文 加上數字1-10的英文): the drawn number cards of 認識注音 (the digit
  // with as many dots), and things to count in 數一數.
  const NUMBER_WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const NUMBERS = NUMBER_WORDS.map((word, index) => ({ sym: String(index + 1), say: word, word, pic: word, deck: "numbers" }));
  const NUMBER_SYMS = NUMBERS.map((row) => row.sym);
  const COUNT_ITEMS = ["apple", "ball", "fish", "duck", "one-egg", "strawberry", "car", "flower", "cat", "sun"];
  const BY_SYM = {};
  SYMBOLS.concat(NUMBERS).forEach((row) => { BY_SYM[row.sym] = row; });
  const isNumber = (sym) => NUMBER_SYMS.includes(String(sym));

  // Letters that look alike (困難's cards), and small letters that look alike (困難's 找小寫).
  const ALIKE = {
    A: "HR", B: "DPE", C: "GOQ", D: "BOP", E: "FB", F: "EP", G: "CQO", H: "NA", I: "LTJ",
    J: "IL", K: "XR", L: "IT", M: "NW", N: "MH", O: "QC", P: "BRF", Q: "OG", R: "PB",
    S: "Z5", T: "IL", U: "VO", V: "UY", W: "MV", X: "KY", Y: "VX", Z: "SN",
  };
  const LOWER_ALIKE = {
    a: "oe", b: "dp", c: "oe", d: "bq", e: "ca", f: "tl", g: "qy", h: "nb", i: "jl", j: "il",
    k: "hx", l: "ij", m: "nw", n: "mu", o: "ac", p: "qb", q: "pg", r: "nv", s: "zc", t: "fl",
    u: "nv", v: "uy", w: "mv", x: "kz", y: "vg", z: "sx",
  };

  const LEVELS = [
    { id: 1, name: "簡單", mixed: false, meet: true, cards: 2, showAt: 2, extra: "" },
    { id: 2, name: "中等", mixed: true, fresh: 2, meet: true, cards: 3, showAt: 2, extra: "" },
    // 困難 meets only the ones the child has not met yet.
    { id: 3, name: "困難", mixed: true, fresh: 1, meet: false, cards: 4, showAt: 3, extra: "alike" },
  ];
  const LEVELS_BY_ID = {};
  LEVELS.forEach((level) => { LEVELS_BY_ID[level.id] = level; });
  function levelOf(id) {
    return LEVELS_BY_ID[Number(id)] || LEVELS[0];
  }

  // What the pet says, in Chinese (HsiaoChen). Lines are joined with the English between them:
  // 「這是」 A 「跟我說」 A; A 「在哪裡？」.
  const LINES = {
    pick: "我們來學英文！準備好了，就按開始。",
    startLetters: "我們來學英文字母。",
    startNumbers: "我們來學英文數字。",
    thisIs: "這是",
    repeat: "跟我說",
    where: "在哪裡？",
    here: "在這裡。",
    right: "對了！",
    findAgain: "再找找看。",
    gotMeet: "好棒！你說到了！",
    gotSay: "你說對了！",
    sayAsk: "這是什麼？用英文說說看。",
    effort: "你很努力囉！我們看下一個。",
    caseAsk: "這是大寫的",
    caseWhere: "小寫的在哪裡？",
    howMany: "數一數，有幾個？",
    countAgain: "再數一數。",
    tap: "按下麥克風，說給我聽。",
    done: "這一組字母學會了！你好棒！",
    doneNum: "這一組數字學會了！你好棒！",
    startMixed: "這次字母和數字混著玩！",
    doneMixed: "這一輪英文完成了！你好棒！",
  };

  // What Jenny says: only the letter (A) or the number (three).
  const sayOf = (sym) => (BY_SYM[sym] ? BY_SYM[sym].say : String(sym));
  const letterLine = (sym) => en(sayOf(sym));

  function lines() {
    return Object.values(LINES);
  }
  function englishLines() {
    return SYMBOLS.concat(NUMBERS).map((row) => letterLine(row.sym));
  }

  function shuffle(list, rng) {
    const out = list.slice();
    const rand = typeof rng === "function" ? rng : Math.random;
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // The next round: the deck whose turn it is, and the next 3 not met yet in order (A B C,
  // then D E F …; 1 2 3, then 4 5 6 …). Once all are met, 3 at random, the ones not said yet first; the half asked
  // most recently (times, see played.js) waits, so a letter that is hard to say does not come
  // back every round.
  const ROUND = 3;
  function pickRound(deck, met, known, rng, times) {
    const kind = deck === "numbers" ? "numbers" : "letters";
    const pool = kind === "numbers" ? NUMBER_SYMS : LETTERS;
    const seen = new Set(Array.isArray(met) ? met : []);
    const fresh = pool.filter((sym) => !seen.has(sym));
    let syms = fresh.slice(0, ROUND);
    if (syms.length < ROUND) {
      const said = new Set(Array.isArray(known) ? known : []);
      const wait = played.held(pool, times);
      const rest = played.order(pool, times, rng).filter((sym) => !syms.includes(sym));
      const ready = rest.filter((sym) => !wait.has(sym));
      syms = syms.concat(ready.filter((sym) => !said.has(sym)), ready.filter((sym) => said.has(sym)),
        rest.filter((sym) => wait.has(sym))).slice(0, ROUND);
    }
    return { id: kind, deck: kind, syms };
  }

  // 中等 and 困難: one letter, one number and one of either, at random. `fresh` of them are new,
  // the rest were met before. `avoid` is the round before, so 再玩一次 brings others;
  // the half of the letters and of the numbers asked most recently waits too.
  function pickMixed(levelId, met, rng, avoid, times) {
    const level = levelOf(levelId);
    const seen = new Set(Array.isArray(met) ? met : []);
    const last = Array.isArray(avoid) ? avoid : [];
    const every = LETTERS.concat(NUMBER_SYMS);
    const kinds = shuffle([(sym) => !isNumber(sym), isNumber, () => true], rng);
    const syms = [];
    const wait = new Set([...played.held(LETTERS, times), ...played.held(NUMBER_SYMS, times)]);
    kinds.forEach((fits, index) => {
      const wantNew = index < level.fresh;
      const pool = shuffle(every.filter((sym) => fits(sym) && !syms.includes(sym) && !last.includes(sym)), rng)
        .sort((a, b) => (wait.has(a) ? played.when(times, a) : 0) - (wait.has(b) ? played.when(times, b) : 0));
      syms.push(pool.find((sym) => seen.has(sym) !== wantNew && !wait.has(sym)) || pool[0]);
    });
    return { id: "mixed", deck: "mixed", syms: shuffle(syms, rng), met: syms.filter((sym) => seen.has(sym)) };
  }

  function nextRound(levelId, deck, met, known, rng, avoid, times) {
    return levelOf(levelId).mixed ? pickMixed(levelId, met, rng, avoid, times) : pickRound(deck, met, known, rng, times);
  }

  // Letters and numbers take turns (簡單).
  function nextDeck(deck) {
    return deck === "numbers" ? "letters" : "numbers";
  }

  function nearNumbers(sym) {
    const n = Number(sym);
    return [n - 1, n + 1, n - 2, n + 2].filter((m) => m >= 1 && m <= 10).map(String);
  }

  // The cards of a 找一找 question: the answer and others from the round first (困難: look-alikes,
  // or the numbers next to it), then any others of the same kind.
  function findCards(sym, round, level, rng) {
    const n = level.cards;
    const pool = isNumber(sym) ? NUMBER_SYMS : LETTERS;
    const deck = [sym];
    const add = (other) => { if (deck.length < n && pool.includes(other) && !deck.includes(other)) deck.push(other); };
    if (level.extra === "alike") (isNumber(sym) ? nearNumbers(sym) : Array.from(ALIKE[sym] || "")).forEach(add);
    shuffle(round.syms, rng).forEach(add);
    shuffle(pool, rng).forEach(add);
    return shuffle(deck, rng);
  }

  function caseCards(sym, level, rng) {
    const right = sym.toLowerCase();
    const deck = [right];
    const add = (other) => { if (deck.length < level.cards && !deck.includes(other)) deck.push(other); };
    Array.from(LOWER_ALIKE[right] || "").forEach(add);
    shuffle(LETTERS.map((s) => s.toLowerCase()), rng).forEach(add);
    return shuffle(deck, rng);
  }

  function countCards(sym, level, rng) {
    const deck = [sym];
    const add = (other) => { if (deck.length < level.cards && !deck.includes(other)) deck.push(other); };
    if (level.extra === "alike") nearNumbers(sym).forEach(add);
    shuffle(NUMBER_SYMS, rng).forEach(add);
    return shuffle(deck, rng);
  }

  // Never ask the same one twice in a row.
  function order(list, rng, before) {
    let out = shuffle(list, rng);
    if (before && out.length > 1 && out[0] === before) out = out.slice(1).concat(out[0]);
    return out;
  }

  // 簡單 and 中等: meet, find, say. 困難: find, then 找小寫 (letters) or 數一數 (numbers), then say.
  // 中等 numbers also count (數一數) in place of finding.
  function steps(round, levelId, rng) {
    const level = levelOf(levelId);
    const mixed = round.deck === "mixed";
    const seen = round.met || [];
    const out = [];
    round.syms.forEach((sym) => { if (level.meet || (mixed && !seen.includes(sym))) out.push({ type: "meet", sym }); });
    let last = out.length ? out[out.length - 1].sym : "";
    const part = (kindOf) => {
      order(round.syms, rng, last).forEach((sym) => {
        const type = kindOf(sym);
        if (type === "find") out.push({ type, sym, cards: findCards(sym, round, level, rng) });
        else if (type === "case") out.push({ type, sym, right: sym.toLowerCase(), cards: caseCards(sym, level, rng) });
        else if (type === "count") out.push({ type, sym, item: shuffle(COUNT_ITEMS, rng)[0], cards: countCards(sym, level, rng) });
        else out.push({ type, sym });
        last = sym;
      });
    };
    if (level.id === 1) part(() => "find");
    if (level.id === 2) part((sym) => (isNumber(sym) ? "count" : "find"));
    if (level.id === 3) { part(() => "find"); part((sym) => (isNumber(sym) ? "count" : "case")); }
    part(() => "say");
    if (mixed) out.forEach((step) => { step.mixed = true; });
    return out;
  }

  // What is said before the child's turn.
  function stepPrompt(step) {
    if (!step) return [];
    const x = letterLine(step.sym);
    if (step.type === "meet") return [LINES.thisIs, x, LINES.repeat, x];
    if (step.type === "find") return [x, LINES.where];
    if (step.type === "case") return [LINES.caseAsk, x, LINES.caseWhere];
    if (step.type === "count") return [LINES.howMany];
    return [LINES.sayAsk];
  }

  // The line at the very start of a round.
  function partLead(prev, step) {
    if (!step || prev) return "";
    if (step.mixed) return LINES.startMixed;
    return isNumber(step.sym) ? LINES.startNumbers : LINES.startLetters;
  }

  // The line at the end of a round.
  function doneLine(round) {
    if (round.deck === "mixed") return LINES.doneMixed;
    return round.deck === "numbers" ? LINES.doneNum : LINES.done;
  }

  // 再聽一次.
  function againLines(step) {
    if (!step) return [];
    if (step.type === "say") return [LINES.repeat, letterLine(step.sym)];
    return stepPrompt(step);
  }

  // ---------- judging what the child said ----------
  // A child saying a letter or a number to a phone is often written as something else, so it
  // counts when the phone writes it or a word that sounds like it.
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
  const NUMBER_SOUNDS = {
    1: ["one", "won", "wan", "1"], 2: ["two", "to", "too", "tu", "2"], 3: ["three", "tree", "free", "sri", "3"],
    4: ["four", "for", "fore", "floor", "4"], 5: ["five", "fife", "fly", "hive", "5"], 6: ["six", "sicks", "sick", "sex", "sticks", "6"],
    7: ["seven", "heaven", "7"], 8: ["eight", "ate", "hate", "8"], 9: ["nine", "line", "nein", "mine", "9"],
    10: ["ten", "tan", "tin", "then", "10"],
  };

  function words(text) {
    return String(text || "").toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean);
  }

  function judgeSay(sym, transcript, alternatives) {
    const heard = String(transcript || "").trim();
    const all = [heard].concat(Array.isArray(alternatives) ? alternatives : []).filter(Boolean);
    if (!BY_SYM[sym] || !all.length) return { level: heard ? "try" : "none", heard };
    const sounds = (isNumber(sym) ? NUMBER_SOUNDS[sym] : LETTER_SOUNDS[sym]) || [];
    const got = all.some((text) => {
      const list = words(text);
      return list.some((w) => sounds.includes(w)) || sounds.includes(list.join(" "));
    });
    return { level: got ? "got-it" : "try", heard };
  }

  // After a spoken answer (meet or say). self: flow.selfPacedStep's answer; attempts: misses so
  // far, this one included. A miss is always answered with 「跟我說」 and the English again.
  function respond(step, judged, attempts, self) {
    const x = letterLine(step.sym);
    if (judged.level === "got-it") return { lines: [step.type === "meet" ? LINES.gotMeet : LINES.gotSay, x], then: "next", own: attempts < 2 };
    if (self.then === "advance") return { lines: [LINES.thisIs, x, LINES.effort], then: "next", own: false, pic: true };
    if (self.then === "wait") return { lines: [LINES.thisIs, x], then: "wait", own: false, pic: true };
    return { lines: [LINES.repeat, x], then: "listen", own: false, pic: true };
  }

  // A tap on a card in 找一找. Wrong: 「這是 B。A 在哪裡？」; at the level's limit the card is shown.
  function pick(step, tapped, wrongs, levelId) {
    const x = letterLine(step.sym);
    const showAt = levelOf(levelId).showAt;
    if (tapped === step.sym) return { ok: true, lines: [LINES.right, x], coin: wrongs === 0 };
    if (wrongs + 1 >= showAt) return { ok: false, lines: [x, LINES.here], hint: true };
    return { ok: false, lines: [LINES.thisIs, letterLine(tapped), x, LINES.where], hint: false };
  }

  // A tap in 找小寫.
  function pickCase(step, tapped, wrongs, levelId) {
    const showAt = levelOf(levelId).showAt;
    if (tapped === step.right) return { ok: true, lines: [LINES.right, letterLine(step.sym)], coin: wrongs === 0 };
    if (wrongs + 1 >= showAt) return { ok: false, lines: [LINES.here], hint: true };
    return { ok: false, lines: [LINES.findAgain], hint: false };
  }

  // A tap in 數一數.
  function pickCount(step, tapped, wrongs, levelId) {
    const showAt = levelOf(levelId).showAt;
    if (String(tapped) === step.sym) return { ok: true, lines: [LINES.right, letterLine(step.sym)], coin: wrongs === 0 };
    if (wrongs + 1 >= showAt) return { ok: false, lines: [LINES.here], hint: true };
    return { ok: false, lines: [LINES.countAgain], hint: false };
  }

  // Stars at the end: one for each one the child said alone.
  function stars(log, round) {
    const total = round ? round.syms.length : 0;
    const own = (log || []).filter((row) => row.type === "say" && row.own).length;
    return { own: Math.min(own, total), total };
  }

  // 自動 (like 認識注音): two rounds in a row with 80% or more first-try answers move up a level;
  // a round under 40% moves down.
  const AUTO_UP = 0.8;
  const AUTO_DOWN = 0.4;
  const AUTO_KEEP = 10;
  function roundScore(log, levelId) {
    const rows = (log || []).filter((row) => row && row.type !== "meet");
    return { level: levelOf(levelId).id, right: rows.filter((row) => row.own).length, total: rows.length };
  }
  function nextAutoLevel(current, rounds) {
    const level = levelOf(current).id;
    const list = Array.isArray(rounds) ? rounds : [];
    const rate = (row) => (row && row.total ? row.right / row.total : 0);
    const latest = list[list.length - 1];
    if (latest && latest.level === level && level > 1 && rate(latest) < AUTO_DOWN) return level - 1;
    const lastTwo = list.slice(-2);
    if (level < 3 && lastTwo.length === 2 && lastTwo.every((row) => row.level === level && rate(row) >= AUTO_UP)) return level + 1;
    return level;
  }
  function addRound(rounds, score) {
    return (Array.isArray(rounds) ? rounds : []).concat([score]).slice(-AUTO_KEEP);
  }

  return {
    EN, en, LETTERS, SYMBOLS, NUMBERS, NUMBER_SYMS, COUNT_ITEMS, BY_SYM, CARD_PICS, ALIKE, LOWER_ALIKE,
    LEVELS, levelOf, LINES, ROUND, isNumber, sayOf, letterLine, lines, englishLines, shuffle,
    pickRound, pickMixed, nextRound, doneLine, nextDeck, nearNumbers, findCards, caseCards, countCards, steps, stepPrompt, partLead,
    againLines, judgeSay, respond, pick, pickCase, pickCount, stars, roundScore, nextAutoLevel, addRound, words,
  };
});
