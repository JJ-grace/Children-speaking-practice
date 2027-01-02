(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./played.js") : root.BOBO.played, inNode ? require("./english.js") : root.BOBO.english);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.bubble = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played, english) {
  // 變身泡泡機, a game of 學英文 that takes turns with those of js/stack.js (TY, 2027-01-02: 「魔法畫筆沒什麼變化」, so every
  // choice has to lead to something else, and 「要練習什麼」; to the sketches 「123」). The child hears words and taps their
  // pictures, the machine blows a bubble round its pet, and when it bursts the pet has changed: a banana gives it banana
  // ears, a star a fur full of stars, a car wheels.
  //
  // Every word changes one thing and always the same one: PARTS what grows on the pet, FURS its fur, MOVES what it does.
  // One of each can come together, so 8 and 8 make 64 pets, and with a move 512. js/bubble-art.js draws them.
  //
  //   簡單  one word at a time, a part and then a fur, 3 cards
  //   中等  both at once, 4 cards
  //   困難  a part, a fur and a move at once, 6 cards
  //
  // A wrong tap is not only wrong: the pet really turns into that for a moment, and the word is said with its Chinese. So
  // every card on the table is a word that changes something. After three orders the child mixes what it likes, as often
  // as it likes; nothing is judged there, and every word is said with its Chinese. The pairs of a part and a fur it has
  // seen are kept for the album (meta.bubbleSeen).
  const PARTS = ["banana", "carrot", "flower", "tree", "ice cream", "mushroom", "elephant", "crab"];
  const FURS = ["watermelon", "strawberry", "star", "zebra", "cookie", "corn", "grapes", "chocolate"];
  const MOVES = ["car", "plane", "ball", "frog", "train", "boat", "snake", "horse"];
  const KINDS = { part: PARTS, fur: FURS, move: MOVES };
  const WORDS = PARTS.concat(FURS, MOVES);
  const kindOf = (word) => Object.keys(KINDS).find((kind) => KINDS[kind].includes(word)) || "";

  const ORDERS = 3;
  const SAY = 2; // words the child says after the game
  const ALBUM = { rows: 4, cols: 4 }; // one page
  // kinds: what an order has. together: all its words in one go. cards: the choices.
  const RULES = {
    1: { kinds: ["part", "fur"], together: false, cards: 3 },
    2: { kinds: ["part", "fur"], together: true, cards: 4 },
    3: { kinds: ["part", "fur", "move"], together: true, cards: 6 },
  };
  const ruleOf = (level) => RULES[Number(level)] || RULES[1];

  const LINES = {
    want: "我要",
    and: "還有",
    rule: "聽聽看要放什麼，選對了，就會變身！",
    done: "變身成功！",
    free: "換你自己配，想變什麼都可以！",
    album: "變過的樣子，都收在這裡。",
  };

  // Every so many games of js/stack.js it is the turn of this one; the first time it comes as the next game, and one that
  // was not played to its end comes again. saved: meta.englishStack, which keeps the count.
  const EVERY = 4;
  const turn = (saved) => { const at = saved && saved.bubble && Number(saved.bubble.at); return !Number.isFinite(at) || (Number(saved.count) || 0) - at >= EVERY; };

  const shuffle = (list, rng) => english.shuffle(list, rng);
  const playKey = (word) => `bubble-${word}`;
  const pairOf = (words) => { const [part, fur] = ["part", "fur"].map((kind) => words.find((word) => kindOf(word) === kind)); return part && fur ? `${part}+${fur}` : ""; };
  const isPair = (id) => { const [part, fur, more] = String(id).split("+"); return PARTS.includes(part) && FURS.includes(fur) && more === undefined; };

  // Three different words of a kind: of the ones met, those wanted longest ago; one new one a game, or two as long as the
  // child knows fewer than three. Who knows hardly any word gets one of them twice. pet: the child's own; a frog does not
  // turn into a frog.
  function pick(kind, met, times, rng, pet) {
    const all = KINDS[kind].filter((word) => word !== pet);
    const old = shuffle(all.filter((word) => met.includes(word)), rng).sort((a, b) => played.when(times, playKey(a)) - played.when(times, playKey(b)));
    const fresh = all.filter((word) => !met.includes(word)).slice(0, old.length < ORDERS ? 2 : 1);
    const known = old.slice(0, ORDERS - fresh.length);
    return { words: shuffle(fresh.concat(known), rng), fresh };
  }

  // The pictures: what is wanted, and other words that change something, the ones the child knows first.
  function cards(want, n, met, rng, pet) {
    const out = want.slice();
    const others = shuffle(WORDS.filter((word) => !want.includes(word) && word !== pet), rng).sort((a, b) => met.includes(b) - met.includes(a));
    others.forEach((word) => { if (out.length < n && out.every((have) => english.besides(have, word))) out.push(word); });
    return shuffle(out, rng);
  }

  // What the child chooses from when it mixes itself: a row, or a column, of each kind. Any of the words, also ones it has
  // not met: here each is said with its Chinese. last: the words that lay there before.
  function deal(level, rng, last, pet) {
    const { kinds } = ruleOf(level);
    const each = 6 / kinds.length;
    return kinds.map((kind) => {
      const fits = [];
      shuffle(KINDS[kind].filter((word) => word !== pet), rng).sort((a, b) => (last || []).includes(a) - (last || []).includes(b)).forEach((word) => { if (fits.length < each && fits.every((have) => english.besides(have, word))) fits.push(word); });
      return fits;
    });
  }

  // A whole round of 學英文 with the game in it: the new words are met, the game, two words are said.
  function round(level, metList, times, seen, rng, pet) {
    const rule = ruleOf(level);
    const met = Array.isArray(metList) ? metList : [];
    const picks = rule.kinds.map((kind) => pick(kind, met, times, rng, pet));
    const words = picks.flatMap((one) => one.words);
    const fresh = picks.flatMap((one) => one.fresh);
    const known = met.concat(fresh);
    const old = Array.isArray(seen) ? seen : [];
    // Which fur comes with which part: the way that gives the most pets this child has not had yet, and what is wanted
    // together must be able to stand together.
    const at = (one, i) => one.words[i % one.words.length];
    let best = null;
    for (let t = 0; t < 30; t += 1) {
      const lists = picks.map((one) => ({ words: shuffle(one.words, rng) }));
      const sets = Array.from({ length: ORDERS }, (_, i) => lists.map((one) => at(one, i)));
      const pairs = new Set(sets.map(pairOf));
      const fits = sets.every((set) => !rule.together || set.every((a) => set.every((b) => a === b || english.besides(a, b))));
      const score = (fits ? 100 : 0) + [...pairs].filter((id) => !old.includes(id)).length * 10 + pairs.size;
      if (!best || score > best.score) best = { score, sets };
    }
    const orders = best.sets.map((set) => ({
      words: set,
      asks: (rule.together ? [set] : set.map((word) => [word])).map((want) => ({ want, cards: cards(want, rule.cards, known, rng, pet) })),
    }));
    const say = shuffle(Array.from(new Set(words)), rng).slice(0, SAY);
    return { words, say, steps: fresh.map((sym) => ({ type: "meet", sym })).concat({ type: "bubble", orders, free: deal(level, rng, [], pet) }, say.map((sym) => ({ type: "say", sym }))) };
  }

  // ---------- what is said ----------
  const join = (words) => words.flatMap((word, i) => (i ? [LINES.and] : []).concat(english.letterLine(word)));
  // 「我要」 banana 「還有」 star: never in Chinese, that is what the child has to know.
  const askLines = (left, first) => [LINES.want].concat(join(left), first ? LINES.rule : []);
  const rightLines = (word, left) => [english.letterLine(word)].concat(left.length ? [LINES.and].concat(join(left)) : []);
  const wrongLines = (word) => english.named(word);
  // The second miss: 「banana 在這裡。香蕉是 banana」.
  const hintLines = (word) => [english.letterLine(word), english.LINES.here].concat(english.named(word));
  const popLines = (words, whole) => words.map(english.letterLine).concat(whole ? LINES.done : []);
  const lines = () => Object.values(LINES);

  // The album: parts downwards, furs across, so many of each on a page.
  const pages = () => Math.ceil(PARTS.length / ALBUM.rows) * Math.ceil(FURS.length / ALBUM.cols);
  function page(n) {
    const across = Math.ceil(FURS.length / ALBUM.cols);
    const [row, col] = [Math.floor(n / across), n % across];
    return { parts: PARTS.slice(row * ALBUM.rows, (row + 1) * ALBUM.rows), furs: FURS.slice(col * ALBUM.cols, (col + 1) * ALBUM.cols) };
  }
  const pageOf = (pair) => { const [part, fur] = String(pair).split("+"); return isPair(pair) ? Math.floor(PARTS.indexOf(part) / ALBUM.rows) * Math.ceil(FURS.length / ALBUM.cols) + Math.floor(FURS.indexOf(fur) / ALBUM.cols) : 0; };

  return { PARTS, FURS, MOVES, KINDS, WORDS, ORDERS, SAY, ALBUM, RULES, LINES, EVERY, turn, kindOf, ruleOf, playKey, pairOf, isPair, pick, cards, deal, round, askLines, rightLines, wrongLines, hintLines, popLines, lines, pages, page, pageOf };
});
