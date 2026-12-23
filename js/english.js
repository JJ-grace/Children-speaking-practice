(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.english = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 學英文, built like 認識注音 (TY, 2026-12-23: 「我想要的是和學習注音一樣的」「用問題的方式學」;
  // earlier 「英文先用字母的字卡 和簡單的水果，語音用Jenny」). The 26 letters take the place of the 37
  // symbols: a round mixes 4 letters at random, asks questions about them (find the letter
  // card, the picture that starts with the letter, the letter a picture starts with, the small
  // letter), then the child says each letter. The level is a parent's pick, 自動 by default.
  // Each letter has picture words (the fruits among them) drawn in img/zhuyin/.
  // English is recorded in en-US-JennyNeural and keyed "en:<text>" in audio/manifest.json, so it
  // never mixes with a Chinese line; the pet's Chinese stays in HsiaoChen.

  const EN = "en:";
  const en = (text) => `${EN}${text}`;

  // The first word of each letter is its key word (A is for apple).
  // [word, picture] when the picture in img/zhuyin/ has another name.
  const WORD_LIST = {
    A: ["apple", "ant", "ambulance", "avocado"],
    B: ["ball", "banana", "bear", "bus", "bee"],
    C: ["cat", "cake", "car", "cherries", "cow"],
    D: ["dog", "duck", "door", "dolphin"],
    E: ["egg", "elephant", "ear", "eagle"],
    F: ["fish", "frog", "fox", "flower"],
    G: ["grapes", "goat", "gift", "giraffe"],
    H: ["hat", "horse", "house", "hippo"],
    I: [["ice cream", "ice-cream"], "igloo", "island", "insects"],
    J: ["juice", "jeep", "jellyfish", "jam"],
    K: ["kite", "king", "key", "koala", "kangaroo"],
    L: ["lion", "lemon", "leaf", "lamp"],
    M: ["monkey", "mango", "moon", "milk", "mouse"],
    N: ["nose", "net", "nine", "noodles"],
    O: ["octopus", "orange", "owl", "onion"],
    P: ["pig", "peach", "pear", "pineapple", "panda", "pizza"],
    Q: ["queen", "quilt"],
    R: ["rabbit", "rainbow", "robot", "rocket"],
    S: ["sun", "strawberry", "snake", "socks"],
    T: ["tiger", "train", "tree", "turtle"],
    U: ["umbrella", "unicorn"],
    V: ["violin", "vase", "volcano", "vest"],
    W: ["watermelon", "whale", "window", "wolf"],
    X: ["xylophone"],
    Y: ["yogurt", "yarn"],
    Z: ["zebra", "zoo", "zipper"],
  };

  const LETTERS = Object.keys(WORD_LIST);
  const WORDS = [];
  const WORDS_BY_KEY = {};
  const WORDS_OF = {};
  LETTERS.forEach((sym) => {
    WORDS_OF[sym] = WORD_LIST[sym].map((row, index) => {
      const [word, pic] = Array.isArray(row) ? row : [row, row];
      const entry = { key: pic, sym, word, pic, first: index === 0 };
      WORDS.push(entry);
      WORDS_BY_KEY[entry.key] = entry;
      return entry;
    });
  });
  const SYMBOLS = LETTERS.map((sym) => ({ sym, word: WORDS_OF[sym][0].word, pic: WORDS_OF[sym][0].pic }));
  const BY_SYM = {};
  SYMBOLS.forEach((row) => { BY_SYM[row.sym] = row; });
  SYMBOLS.forEach((row) => { row.deck = "letters"; row.say = row.sym; });
  // Numbers 1–10 (TY, 2026-12-23: 「學英文 加上數字1-10的英文」). A round is letters or numbers,
  // taking turns. A number's card is its drawn picture in img/zhuyin/ (the digit with as many
  // dots); counting questions show that many things (COUNT_ITEMS), so no reading is needed.
  const NUMBER_WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const NUMBERS = NUMBER_WORDS.map((word, index) => ({ sym: String(index + 1), word, pic: word, deck: "numbers", say: word }));
  const NUMBER_SYMS = NUMBERS.map((row) => row.sym);
  const COUNT_ITEMS = ["apple", "ball", "fish", "duck", "egg", "strawberry", "car", "flower", "cat", "sun"];
  const isNumber = (sym) => NUMBER_SYMS.includes(String(sym));
  NUMBERS.forEach((row) => { BY_SYM[row.sym] = row; });
  // The fruits TY asked for, all among the picture words.
  const FRUITS = ["apple", "banana", "cherries", "grapes", "lemon", "mango", "orange", "peach", "pear", "pineapple", "strawberry", "watermelon"];

  // Letters a child easily mixes up with each one, by shape or by sound (困難's cards).
  const ALIKE = {
    A: "HR", B: "DPE", C: "GOZ", D: "BTP", E: "FB", F: "ES", G: "CJQ", H: "NA", I: "LYT",
    J: "GI", K: "XA", L: "IE", M: "NW", N: "MH", O: "QC", P: "BRD", Q: "OG", R: "PB",
    S: "FX", T: "DI", U: "VO", V: "UY", W: "MV", X: "KS", Y: "VI", Z: "CS",
  };
  // Small letters that look alike (困難's 找小寫).
  const LOWER_ALIKE = {
    a: "oe", b: "dp", c: "oe", d: "bq", e: "ca", f: "tl", g: "qy", h: "nb", i: "jl", j: "il",
    k: "hx", l: "ij", m: "nw", n: "mu", o: "ac", p: "qb", q: "pg", r: "nv", s: "zc", t: "fl",
    u: "nv", v: "uy", w: "mv", x: "kz", y: "vg", z: "sx",
  };

  const LEVELS = [
    { id: 1, name: "簡單", meet: true, extra: "", cards: 0, showAt: 2, picHint: true,
      note: "先聽一聽、跟著說，再找字母卡、看字母找圖片，最後自己說。" },
    { id: 2, name: "中等", meet: false, extra: "review", cards: 6, showAt: 2, picHint: true,
      note: "不先念，直接找字母卡、看圖片找字母、找小寫。" },
    { id: 3, name: "困難", meet: false, extra: "alike", cards: 6, showAt: 3, picHint: false,
      note: "卡片長得很像，說不出來時不給圖片提示。" },
  ];
  const LEVELS_BY_ID = {};
  LEVELS.forEach((level) => { LEVELS_BY_ID[level.id] = level; });
  function levelOf(id) {
    return LEVELS_BY_ID[Number(id)] || LEVELS[0];
  }

  // What the pet says in Chinese (recorded in HsiaoChen like every other line).
  const LINES = {
    pick: "我們來學英文！準備好了，就按開始。",
    start: "我們來認識英文字母。先聽一聽，跟我說。",
    startFind: "我們來玩英文字母。聽一聽，找出字母卡。",
    toFind: "聽一聽，找出字母卡。",
    startPic: "看字母，找出這個字母開頭的圖片。",
    startSym: "看圖片，找出它開頭的字母。",
    toCase: "找出一樣的小寫字母。",
    toSay: "換你說。看到字母，說出它的名字。",
    sayAsk: "這是什麼？說說看。",
    repeat: "跟著說一次。",
    again: "我們再聽一次。",
    think: "再想一想，說說看。",
    hintPic: "看看圖片。",
    gotMeet: "好棒！你說到了！",
    effort: "你很努力囉！我們看下一個。",
    done: "這一組字母學會了！你好棒！",
    startNum: "我們來學英文數字。先聽一聽，跟我說。",
    startFindNum: "我們來玩英文數字。聽一聽，找出數字卡。",
    toFindNum: "聽一聽，找出數字卡。",
    startCount: "看數字，找出一樣多的那一組。",
    startHowMany: "數一數，有幾個？",
    toSayNum: "換你說。看到數字，用英文說出來。",
    hintCount: "數一數圖片。",
    doneNum: "這一組數字學會了！你好棒！",
    tap: "按下麥克風，說給我聽。",
  };
  const PRAISE = ["Good job!", "Great!", "Yes!"];

  // What Jenny says.
  // A letter is said by its name (A), a number by its word (three).
  const sayOf = (sym) => (BY_SYM[sym] ? BY_SYM[sym].say : String(sym));
  const letterLine = (sym) => en(sayOf(sym));
  const keyLine = (sym) => (isNumber(sym) ? en(sayOf(sym)) : en(`${sym} is for ${BY_SYM[sym].word}.`));
  const wordIsFor = (entry) => en(`${entry.sym} is for ${entry.word}.`);
  const isThis = (sym) => en(`This is ${sayOf(sym)}.`);
  const whereLine = (sym) => en(`Where is ${sayOf(sym)}?`);
  const hereLine = (sym) => en(`Here is ${sayOf(sym)}.`);
  const wordLine = (entry) => en(entry.word);
  const HOW_MANY = en("How many?");

  function praise(rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    return en(PRAISE[Math.floor(rand() * PRAISE.length) % PRAISE.length]);
  }

  // Every Chinese line 學英文 says, for the recording inventory.
  function lines() {
    return Object.values(LINES);
  }
  // Every English line (en:…), for the recording inventory.
  function englishLines() {
    const out = [];
    const add = (line) => { if (!out.includes(line)) out.push(line); };
    LETTERS.forEach((sym) => [letterLine(sym), keyLine(sym), isThis(sym), whereLine(sym), hereLine(sym)].forEach(add));
    WORDS.forEach((entry) => { add(wordLine(entry)); add(wordIsFor(entry)); });
    NUMBER_SYMS.forEach((sym) => [letterLine(sym), isThis(sym), whereLine(sym), hereLine(sym)].forEach(add));
    add(HOW_MANY);
    PRAISE.forEach((text) => add(en(text)));
    return out;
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

  // Pictures that look alike never stand side by side (認識注音's list, where it is loaded).
  function lookAlike(a, b) {
    const zy = (typeof globalThis !== "undefined" && globalThis.BOBO && globalThis.BOBO.zhuyin) || null;
    return zy && typeof zy.lookAlike === "function" ? zy.lookAlike(a, b) : false;
  }

  // A round takes 4 letters at random, mostly ones the child has not said alone yet, with one
  // known letter now and then so the child also reviews (like 認識注音).
  const ROUND = 4;
  // deck: "letters" (the default) or "numbers".
  function pickRound(levelId, rng, known, deck) {
    const kind = deck === "numbers" ? "numbers" : "letters";
    const pool = kind === "numbers" ? NUMBER_SYMS : LETTERS;
    const seen = new Set(Array.isArray(known) ? known : []);
    const fresh = shuffle(pool.filter((sym) => !seen.has(sym)), rng);
    const old = shuffle(pool.filter((sym) => seen.has(sym)), rng);
    const take = fresh.slice(0, Math.max(ROUND - Math.min(1, old.length), 0));
    const syms = take.concat(old).concat(fresh.slice(take.length)).slice(0, ROUND);
    return { id: "mix", deck: kind, syms, title: syms.join(" ") };
  }

  // Letters and numbers take turns (meta.englishNext).
  function nextDeck(deck) {
    return deck === "numbers" ? "letters" : "numbers";
  }

  // Numbers next to each one are the ones a child mixes up (困難's cards).
  function nearNumbers(sym) {
    const n = Number(sym);
    return [n - 1, n + 1, n - 2, n + 2].filter((m) => m >= 1 && m <= 10).map(String);
  }

  // The cards of one 找字母卡 step: 簡單 the round's own letters; 中等 adds others to make 6;
  // 困難 puts the look-alikes beside the letter.
  function findCards(sym, round, level, rng) {
    const max = Math.max(level.cards || round.syms.length, round.syms.length);
    const pool = isNumber(sym) ? NUMBER_SYMS : LETTERS;
    if (level.extra !== "alike") {
      const others = shuffle(pool.filter((other) => !round.syms.includes(other)), rng);
      return shuffle(round.syms.concat(others).slice(0, max), rng);
    }
    const deck = [sym];
    const alike = isNumber(sym) ? nearNumbers(sym) : Array.from(ALIKE[sym] || "");
    alike.forEach((other) => { if (deck.length < max && !deck.includes(other)) deck.push(other); });
    shuffle(round.syms, rng).forEach((other) => { if (deck.length < max && !deck.includes(other)) deck.push(other); });
    shuffle(pool, rng).forEach((other) => { if (deck.length < max && !deck.includes(other)) deck.push(other); });
    return shuffle(deck, rng);
  }

  // Other numbers beside `sym` (困難: the ones next to it).
  function otherNumbers(sym, n, level, rng) {
    const out = [];
    if (level.extra === "alike") nearNumbers(sym).forEach((other) => { if (out.length < n) out.push(other); });
    shuffle(NUMBER_SYMS, rng).forEach((other) => { if (out.length < n && other !== sym && !out.includes(other)) out.push(other); });
    return out;
  }

  // 找小寫: the small letter among others (困難: look-alikes).
  const CASE_CHOICES = { 1: 3, 2: 3, 3: 4 };
  function caseCards(sym, level, rng) {
    const right = sym.toLowerCase();
    const n = CASE_CHOICES[level.id] || 3;
    const deck = [right];
    if (level.extra === "alike") Array.from(LOWER_ALIKE[right] || "").forEach((other) => { if (deck.length < n && !deck.includes(other)) deck.push(other); });
    shuffle(LETTERS.map((s) => s.toLowerCase()), rng).forEach((other) => { if (deck.length < n && !deck.includes(other)) deck.push(other); });
    return shuffle(deck, rng);
  }

  // How many choices a picture question shows, by level.
  const PIC_CHOICES = { 1: 3, 2: 3, 3: 4 };

  // The picture word asked for `sym` this time: one not seen lately, else the oldest seen.
  function pickWord(sym, rng, recent) {
    const list = WORDS_OF[sym] || [];
    const seen = Array.isArray(recent) ? recent : [];
    const fresh = list.filter((entry) => !seen.includes(entry.key));
    if (fresh.length) return shuffle(fresh, rng)[0];
    return list.slice().sort((a, b) => seen.indexOf(a.key) - seen.indexOf(b.key))[0];
  }

  // Wrong picture choices: words of other letters (their look-alikes first on 困難).
  function otherWords(target, n, level, rng) {
    const syms = [];
    if (level.extra === "alike") Array.from(ALIKE[target.sym] || "").forEach((other) => syms.push(other));
    shuffle(LETTERS, rng).forEach((other) => { if (!syms.includes(other)) syms.push(other); });
    const out = [];
    syms.forEach((other) => {
      if (out.length >= n || other === target.sym) return;
      const pick = shuffle(WORDS_OF[other] || [], rng).find((entry) => entry.word !== target.word
        && [target].concat(out).every((shown) => !lookAlike(shown.pic, entry.pic)));
      if (pick) out.push(pick);
    });
    return out;
  }

  // Wrong letter choices for 看圖片找字母: other letters (look-alikes first on 困難).
  function otherLetters(sym, n, level, rng) {
    const out = [];
    if (level.extra === "alike") Array.from(ALIKE[sym] || "").forEach((other) => { if (out.length < n) out.push(other); });
    shuffle(LETTERS, rng).forEach((other) => { if (out.length < n && other !== sym && !out.includes(other)) out.push(other); });
    return out;
  }

  // Question kinds, like 認識注音 (TY: 「用問題的方式學」):
  //   find     聽英文，找字母卡     Jenny: Where is A? The child taps the letter card.
  //   sym2pic  看字母，找圖片       a big letter; the child taps the picture that starts with it
  //   pic2sym  看圖片，找字母       a picture and its word; the child taps the letter it starts with
  //   case     找小寫              a big capital; the child taps its small letter
  // 簡單 meets each letter first and asks one 找字母卡 and three 看字母找圖片 (the letter is said
  // aloud); 中等 and 困難 give each letter two different questions, most with pictures.
  const MIX_PAIRS = [["sym2pic", "pic2sym"], ["sym2pic", "pic2sym"], ["sym2pic", "find"], ["pic2sym", "case"]];
  // Numbers:
  //   find       聽英文，找數字卡      Jenny: Where is three?
  //   sym2count  看數字，找一樣多      a big 3; the child taps the group of three things
  //   count2sym  數一數，有幾個        a group of things; Jenny: How many? The child taps the number.
  const NUM_PAIRS = [["sym2count", "count2sym"], ["count2sym", "find"], ["sym2count", "find"], ["count2sym", "sym2count"]];

  function oneStep(type, sym, round, level, rng, recent) {
    if (type === "find") return { type, sym, cards: findCards(sym, round, level, rng) };
    if (type === "sym2count" || type === "count2sym") {
      const n = (PIC_CHOICES[level.id] || 3) - 1;
      const item = shuffle(COUNT_ITEMS, rng)[0];
      return { type, sym, item, quiet: type === "sym2count" && level.id > 1, cards: shuffle([sym].concat(otherNumbers(sym, n, level, rng)), rng) };
    }
    if (type === "case") return { type, sym, right: sym.toLowerCase(), cards: caseCards(sym, level, rng) };
    const n = (PIC_CHOICES[level.id] || 3) - 1;
    const target = pickWord(sym, rng, recent);
    recent.push(target.key);
    if (type === "pic2sym") {
      return { type, sym, key: target.key, word: target.word, pic: target.pic,
        cards: shuffle([sym].concat(otherLetters(sym, n, level, rng)), rng) };
    }
    return { type, sym, key: target.key, word: target.word, pic: target.pic, quiet: level.id > 1,
      cards: shuffle([target].concat(otherWords(target, n, level, rng)), rng).map((entry) => entry.key) };
  }

  // Put the steps in an order where no letter follows itself.
  function spread(list, rng, before) {
    const left = shuffle(list, rng);
    const out = [];
    let last = before ? before.sym : "";
    const count = (sym) => left.filter((step) => step.sym === sym).length;
    while (left.length) {
      const most = Math.max(...left.filter((step) => step.sym !== last).map((step) => count(step.sym)), 0);
      let at = left.findIndex((step) => step.sym !== last && count(step.sym) === most);
      if (at < 0) at = 0;
      const [step] = left.splice(at, 1);
      out.push(step);
      last = step.sym;
    }
    return out;
  }

  function randomSteps(round, rng, levelId, recent) {
    const level = levelOf(levelId);
    const seen = (Array.isArray(recent) ? recent : []).slice();
    const meet = level.meet ? round.syms.map((sym) => ({ type: "meet", sym })) : [];
    const numbers = round.deck === "numbers" || isNumber(round.syms[0]);
    const easy = numbers ? [["find"], ["count2sym"], ["count2sym"], ["sym2count"]] : [["find"], ["sym2pic"], ["sym2pic"], ["sym2pic"]];
    const pairs = level.id === 1
      ? shuffle(easy, rng)
      : shuffle((numbers ? NUM_PAIRS : MIX_PAIRS).map((pair) => shuffle(pair, rng)), rng);
    const asked = [];
    shuffle(round.syms, rng).forEach((sym, index) => {
      pairs[index % pairs.length].forEach((type) => asked.push(oneStep(type, sym, round, level, rng, seen)));
    });
    const middle = spread(asked, rng, meet[meet.length - 1]);
    const say = spread(round.syms.map((sym) => ({ type: "say", sym })), rng, middle[middle.length - 1]);
    return meet.concat(middle, say);
  }

  // What the pet says before the child's turn.
  function stepPrompt(step) {
    if (!step) return [];
    if (step.type === "meet" && isNumber(step.sym)) return [letterLine(step.sym), LINES.repeat, letterLine(step.sym)];
    if (step.type === "meet") return [letterLine(step.sym), keyLine(step.sym), LINES.repeat, letterLine(step.sym)];
    if (step.type === "sym2count") return step.quiet ? [] : [letterLine(step.sym)];
    if (step.type === "count2sym") return [HOW_MANY];
    if (step.type === "find") return [whereLine(step.sym)];
    if (step.type === "sym2pic") return step.quiet ? [] : [letterLine(step.sym)];
    if (step.type === "pic2sym") return [wordLine(WORDS_BY_KEY[step.key])];
    if (step.type === "case") return [letterLine(step.sym)];
    return [LINES.sayAsk];
  }

  // The lead line when a new part starts.
  function partLead(prev, step) {
    if (!step) return "";
    const changed = !prev || prev.type !== step.type;
    if (isNumber(step.sym)) {
      if (changed && step.type === "sym2count") return LINES.startCount;
      if (changed && step.type === "count2sym") return LINES.startHowMany;
      if (!prev) return step.type === "meet" ? LINES.startNum : LINES.startFindNum;
      if (changed && step.type === "find") return LINES.toFindNum;
      if (changed && step.type === "say") return LINES.toSayNum;
      return "";
    }
    if (changed && step.type === "sym2pic") return LINES.startPic;
    if (changed && step.type === "pic2sym") return LINES.startSym;
    if (changed && step.type === "case") return LINES.toCase;
    if (!prev) return step.type === "meet" ? LINES.start : LINES.startFind;
    if (changed && step.type === "find") return LINES.toFind;
    if (changed && step.type === "say") return LINES.toSay;
    return "";
  }

  // What 再聽一次 says.
  function againLines(step) {
    if (!step) return [];
    if (step.type === "sym2pic" || step.type === "sym2count") return [letterLine(step.sym)];
    return stepPrompt(step);
  }

  // ---------- judging what the child said ----------
  // A 4–6-year-old saying a letter to a phone is often written as something else, so a letter
  // counts when the phone writes it or a word that sounds like its name; the key word (apple
  // for A) counts too, like 冰淇淋 for ㄅ.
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

  function words(text) {
    return String(text || "").toLowerCase().replace(/[^a-z' ]+/g, " ").split(/\s+/).filter(Boolean);
  }

  const NUMBER_SOUNDS = {
    1: ["one", "won", "wan", "1"], 2: ["two", "to", "too", "tu", "2"], 3: ["three", "tree", "free", "sri", "3"],
    4: ["four", "for", "fore", "floor", "4"], 5: ["five", "fife", "fly", "hive", "5"], 6: ["six", "sicks", "sick", "sex", "sticks", "6"],
    7: ["seven", "heaven", "7"], 8: ["eight", "ate", "hate", "8"], 9: ["nine", "line", "nein", "mine", "9"],
    10: ["ten", "tan", "tin", "then", "10"],
  };

  function judgeSay(sym, transcript, alternatives) {
    const heard = String(transcript || "").trim();
    const all = [heard].concat(Array.isArray(alternatives) ? alternatives : []).filter(Boolean);
    if (!BY_SYM[sym] || !all.length) return { level: heard ? "try" : "none", heard };
    if (isNumber(sym)) {
      const nums = NUMBER_SOUNDS[sym] || [];
      const hit = all.some((text) => String(text).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).some((w) => nums.includes(w)));
      return { level: hit ? "got-it" : "try", heard };
    }
    const sounds = LETTER_SOUNDS[sym] || [];
    const key = BY_SYM[sym].word;
    const got = all.some((text) => {
      const list = words(text);
      if (!list.length) return false;
      const joined = list.join(" ");
      return list.some((w) => sounds.includes(w)) || sounds.includes(joined) || joined.includes(key);
    });
    return { level: got ? "got-it" : "try", heard };
  }

  // What the pet says after a spoken answer (like 認識注音's respond).
  //   self: flow.selfPacedStep's answer; attempts: misses so far on this step, this one included
  function respond(step, judged, attempts, self, levelId, rng) {
    const level = levelOf(levelId);
    const sym = step.sym;
    const got = judged.level === "got-it";
    if (step.type === "meet") {
      if (got) return { lines: [LINES.gotMeet], then: "next", own: true };
      if (self.then === "advance") return { lines: [LINES.effort], then: "next", own: false };
      if (self.then === "wait") return { lines: [keyLine(sym)], then: "wait", own: false };
      return { lines: [LINES.again, LINES.repeat, letterLine(sym)], then: "listen", own: false };
    }
    if (got) return { lines: [praise(rng)], then: "next", own: attempts < 2, pic: true };
    if (self.then === "advance") return { lines: [isThis(sym), LINES.effort], then: "next", own: false, pic: true };
    if (self.then === "wait") return { lines: [isThis(sym), keyLine(sym)], then: "wait", own: false, pic: true };
    if (attempts <= 1 && !level.picHint) return { lines: [LINES.think], then: "listen", own: false, pic: false };
    if (attempts <= 1 && isNumber(sym)) return { lines: [LINES.hintCount], then: "listen", own: false, pic: true };
    if (attempts <= 1) return { lines: [LINES.hintPic, wordLine(BY_SYM[sym])], then: "listen", own: false, pic: true };
    return { lines: [isThis(sym), LINES.repeat, letterLine(sym)], then: "listen", own: false, pic: true };
  }

  // A tap on a letter card (找字母卡). wrongs: wrong taps before this one.
  function pick(step, tapped, wrongs, levelId, rng) {
    const sym = step.sym;
    const showAt = levelOf(levelId).showAt;
    if (tapped === sym) return { ok: true, lines: [praise(rng), isThis(sym)], coin: wrongs === 0, then: "next" };
    if (wrongs + 1 >= showAt) return { ok: false, lines: [isThis(tapped), hereLine(sym)], hint: true, then: "wait" };
    return { ok: false, lines: [isThis(tapped), whereLine(sym)], hint: false, then: "wait" };
  }

  // A tap in a picture question (看字母找圖片: cards are picture keys; 看圖片找字母: letters).
  function pickPic(step, tapped, wrongs, levelId, rng) {
    const showAt = levelOf(levelId).showAt;
    const entry = WORDS_BY_KEY[step.key];
    const right = step.type === "sym2pic" ? step.key : step.sym;
    if (tapped === right) return { ok: true, lines: [praise(rng), wordIsFor(entry)], coin: wrongs === 0, then: "next" };
    if (wrongs + 1 >= showAt) return { ok: false, lines: step.type === "sym2pic" ? [letterLine(step.sym)] : [hereLine(step.sym)], hint: true, then: "wait" };
    return { ok: false, lines: [LINES.again].concat(step.type === "sym2pic" ? [letterLine(step.sym)] : [wordLine(entry)]), hint: false, then: "wait" };
  }

  // A tap in a counting question (看數字找一樣多: cards are counts; 數一數: numbers). Both are numbers.
  function pickCount(step, tapped, wrongs, levelId, rng) {
    const showAt = levelOf(levelId).showAt;
    if (String(tapped) === step.sym) return { ok: true, lines: [praise(rng), letterLine(step.sym)], coin: wrongs === 0, then: "next" };
    if (wrongs + 1 >= showAt) return { ok: false, lines: [hereLine(step.sym)], hint: true, then: "wait" };
    return { ok: false, lines: [LINES.again, step.type === "count2sym" ? HOW_MANY : letterLine(step.sym)], hint: false, then: "wait" };
  }

  // A tap in 找小寫.
  function pickCase(step, tapped, wrongs, levelId, rng) {
    const showAt = levelOf(levelId).showAt;
    if (tapped === step.right) return { ok: true, lines: [praise(rng), letterLine(step.sym)], coin: wrongs === 0, then: "next" };
    if (wrongs + 1 >= showAt) return { ok: false, lines: [hereLine(step.sym)], hint: true, then: "wait" };
    return { ok: false, lines: [LINES.again, letterLine(step.sym)], hint: false, then: "wait" };
  }

  // Stars at the end: one for each letter the child said alone before the pet said it.
  function stars(log, round) {
    const total = round ? round.syms.length : 0;
    const own = (log || []).filter((row) => row.type === "say" && row.own).length;
    return { own: Math.min(own, total), total };
  }

  // 自動: two rounds in a row with 80% or more first-try answers move up a level; a round
  // under 40% moves down (same as 認識注音).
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

  // The picture keys a round showed, added to the child's recent list.
  const RECENT_WORDS = 60;
  function seenWords(recent, steps) {
    const out = (Array.isArray(recent) ? recent : []).filter((key) => WORDS_BY_KEY[key]);
    (steps || []).forEach((step) => {
      if (!step || !step.key) return;
      const at = out.indexOf(step.key);
      if (at >= 0) out.splice(at, 1);
      out.push(step.key);
    });
    return out.slice(-RECENT_WORDS);
  }

  return {
    EN, en, LETTERS, SYMBOLS, NUMBERS, NUMBER_SYMS, COUNT_ITEMS, HOW_MANY, isNumber, sayOf, nextDeck, nearNumbers, pickCount, BY_SYM, WORDS, WORDS_BY_KEY, WORDS_OF, FRUITS, ALIKE, LOWER_ALIKE,
    LEVELS, levelOf, LINES, PRAISE, ROUND, MIX_PAIRS, PIC_CHOICES,
    letterLine, keyLine, wordIsFor, isThis, whereLine, hereLine, wordLine,
    lines, englishLines, shuffle, pickRound, findCards, caseCards, pickWord, otherWords, otherLetters,
    randomSteps, stepPrompt, partLead, againLines, judgeSay, respond, pick, pickPic, pickCase,
    stars, roundScore, nextAutoLevel, addRound, seenWords, words,
  };
});
