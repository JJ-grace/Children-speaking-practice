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
  // Jenny (en-US) says only what is being learned: the word, the letter or the number.
  // 簡單: a round is 3 of one kind in order. Every other round is words (TY, 2026-12-25: 「學英文增加簡單的
  // 英文 蘋果 香蕉 這種」); letters (ABC) and numbers (1–10) take turns in between. 中等 and 困難 mix words,
  // letters and numbers at random in one round (TY, 2026-12-24: 「難度變難後，題目可以混著出嗎 就是不是同一組的也全部
  // 亂數出」). Meet each one (這是 A，跟我說 A), find each one (A 在哪裡？), then say each one.
  // A word is always met (its picture, 蘋果是 apple，跟我說 apple) before it is asked, and it is only asked with
  // pictures: no spelling and no first letters.
  // Showing or explaining a word or a number says the Chinese first (TY, 2027-01-02: 「學英文 示範說明的時候 要講中文
  // 例如說 玉米是corn」): 玉米是 corn, 三是 three. A question never does, it would give the answer away. A letter has
  // no Chinese: 這是 A.
  // The level is a parent's pick, 自動 by default (like 認識注音): 簡單 2 cards, 中等 3,
  // 困難 4 cards that look alike (or the numbers next to it) and 找小寫 / 數一數.
  // Every round has one letter to trace with a finger (TY, 2026-12-29: 「用描注音的方式 新增英文字母版的」; the board and
  // the strokes: js/trace.js), one the child has met: a capital at 簡單 and 中等, a small letter at 困難. It takes the
  // place of one tapped question, so a round gets no longer, and like 描注音 it is never right or wrong.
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
  const NUMBERS = NUMBER_WORDS.map((word, index) => ({ sym: String(index + 1), say: word, word, zh: "一二三四五六七八九十"[index], pic: word, deck: "numbers" }));
  const NUMBER_SYMS = NUMBERS.map((row) => row.sym);
  const COUNT_ITEMS = ["apple", "ball", "fish", "duck", "one-egg", "strawberry", "car", "flower", "cat", "sun"];

  // The first words (TY, 2026-12-25: 「學英文增加簡單的英文 蘋果 香蕉 這種」): things a small child already knows
  // in Chinese, one clear picture each, in threes, a round at 簡單. The word is its own key.
  // [English, 中文 (said when the word is shown, 「蘋果是」 apple), picture, what the phone may write when a small child says it]
  const WORD_GROUPS = [
    { id: "fruits", name: "水果", items: [
      ["apple", "蘋果", "apple", "apples|aple|appel|a pole|able|april|app"],
      ["banana", "香蕉", "banana", "bananas|panama|nana"],
      ["orange", "橘子", "orange", "oranges|range|arrange"],
      ["grapes", "葡萄", "grapes", "grape|great|grace|crepes|drapes"],
      ["watermelon", "西瓜", "watermelon", "watermelons|melon"],
      ["strawberry", "草莓", "strawberry", "strawberries|berry|straw"],
      ["mango", "芒果", "mango", "mangoes|mangos|man go|men go"],
      ["pineapple", "鳳梨", "pineapple", "pineapples|fine apple|pine"],
      ["lemon", "檸檬", "lemon", "lemons|layman|lemme"],
      ["peach", "桃子", "peach", "peaches|beach|pitch|speech|piece"],
      ["pear", "梨子", "pear", "pears|pair|bare|bear|pay"],
      ["kiwi", "奇異果", "kiwi-fruit", "kiwis|ki we|key we|qui|kevin"],
    ] },
    { id: "animals", name: "動物", items: [
      ["cat", "貓", "cat", "cats|kat|cap|cad|kate"],
      ["dog", "狗", "dog", "dogs|doug|dock|doc|dug"],
      ["pig", "豬", "pig", "pigs|big|peg|pick|pink"],
      ["duck", "鴨子", "duck", "ducks|dark|doc|dock|tuck"],
      ["fish", "魚", "fish", "fishes|phish|wish|fit|fresh"],
      ["rabbit", "兔子", "rabbit", "rabbits|robert|rapid|robin"],
      ["cow", "牛", "cow", "cows|kao|how|ciao"],
      ["bird", "小鳥", "bird", "birds|burt|bert|beard|bored"],
      ["monkey", "猴子", "monkey", "monkeys|money|mommy"],
      ["horse", "馬", "horse", "horses|house|hose|hoarse"],
      ["sheep", "羊", "sheep", "sheeps|ship|cheap|jeep|chip"],
      ["chicken", "雞", "chicken", "chickens|chick|kitchen|check in"],
    ] },
    { id: "zoo", name: "動物園", items: [
      ["lion", "獅子", "lion", "lions|lying|line|lyon|ryan"],
      ["elephant", "大象", "elephant", "elephants|elegant"],
      ["panda", "熊貓", "panda", "pandas|pander"],
      ["tiger", "老虎", "tiger", "tigers|taiga|tie"],
      ["bear", "熊", "bear", "bears|bare|pair|pear|beer"],
      ["frog", "青蛙", "frog", "frogs|flog|fog|fork|from"],
      ["giraffe", "長頸鹿", "giraffe", "giraffes|graph|draft|jeff"],
      ["zebra", "斑馬", "zebra", "zebras|deborah|libra"],
      ["snake", "蛇", "snake", "snakes|snack|steak|neck"],
    ] },
    { id: "food", name: "好吃的", items: [
      ["egg", "蛋", "one-egg", "eggs|ag|ed|x"],
      ["milk", "牛奶", "milk", "mill|mick|melt"],
      ["bread", "麵包", "bread", "breads|bred|brett|brad"],
      ["cake", "蛋糕", "cake", "cakes|kate|cape|take"],
      ["juice", "果汁", "juice", "juices|jews|use|goose|deuce"],
      ["ice cream", "冰淇淋", "ice-cream", "ice creams|i scream|ice|cream"],
      ["rice", "飯", "rice-bowl", "rise|lice|race|price|ice"],
      ["pizza", "披薩", "pizza", "pizzas|pisa|pita|peter"],
      ["candy", "糖果", "candy", "candies|kandy|andy"],
      ["cookie", "餅乾", "cookie", "cookies|cooking|cook|kooky"],
      ["chocolate", "巧克力", "chocolate", "chocolates|choco|chalk late|chocolat"],
      ["honey", "蜂蜜", "honey", "honeys|hani|hunny|funny|hunting"],
    ] },
    // With the fruit and 好吃的 above: what goes on a burger (js/stack.js).
    { id: "toppings", name: "食材", items: [
      ["cheese", "起司", "cheese", "cheeses|she's|chess|jeez|keys"],
      ["tomato", "番茄", "tomato", "tomatoes|tomorrow|to meadow|tomatillo"],
      ["corn", "玉米", "corn", "corns|con|korn|call|cone"],
      ["carrot", "紅蘿蔔", "carrot", "carrots|carat|karen|character"],
      ["potato", "馬鈴薯", "potato", "potatoes|po tato|patato"],
      ["cucumber", "小黃瓜", "cucumber", "cucumbers|q cumber|cumber"],
      ["ham", "火腿", "ham", "hams|him|hum|hem"],
      ["onion", "洋蔥", "onion", "onions|union|onyen|young"],
      ["mushroom", "香菇", "shiitake", "mushrooms|mush room|mush|much room"],
      ["bacon", "培根", "bacon", "bakon|baking|begin|beckon"],
      ["lettuce", "生菜", "lettuce", "let us|let's|letters|letter"],
      ["shrimp", "蝦子", "shrimp", "shrimps|swim|trim|shrink"],
      ["meat", "肉", "meat", "meats|meet|mitt|me|neat"],
      ["avocado", "酪梨", "avocado", "avocados|abogado|advocate|ava cado"],
      ["ketchup", "番茄醬", "ketchup", "catch up|catsup|catch"],
      ["sausage", "香腸", "sausage", "sausages|saucer|sauce|so sage"],
      ["crab", "螃蟹", "crab", "crabs|crap|grab|cab"],
      ["fries", "薯條", "french-fries", "fry|fried|flies|prize|freeze"],
      ["octopus", "章魚", "octopus", "octopuses|octopi|october|octo"],
      ["pumpkin", "南瓜", "pumpkin", "pumpkins|pumping|pump king|bumpkin"],
      // Green: the other 花椰菜 of this app is the white one.
      ["broccoli", "綠花椰菜", "broccoli", "brocoli|brockley|rock lee|broccolis"],
    ] },
    { id: "colors", name: "顏色", items: [
      ["red", "紅色", "color-red", "read|wed|rad|ready"],
      ["blue", "藍色", "color-blue", "blew|boo|glue|bloom"],
      ["yellow", "黃色", "color-yellow", "hello|yell|jello"],
      ["green", "綠色", "color-green", "greene|grin|screen|clean|queen"],
      ["black", "黑色", "color-black", "blake|block|back"],
      ["white", "白色", "color-white", "why|wide|wait|right"],
      ["pink", "粉紅色", "color-pink", "ping|pig|think|drink|bing"],
      ["purple", "紫色", "color-purple", "people|papa|purpose|pupil"],
      ["brown", "咖啡色", "color-brown", "browns|braun|bro|round|bronze"],
    ] },
    { id: "body", name: "身體", items: [
      ["eyes", "眼睛", "eyes", "eye|ice|highs|i"],
      ["hand", "手", "hand", "hands|hen|and|ham|han"],
      ["foot", "腳", "foot", "feet|food|put|full"],
      ["ear", "耳朵", "ear", "ears|year|here|hear"],
      ["mouth", "嘴巴", "mouth", "mouths|mouse|mount|mao"],
      ["nose", "鼻子", "nose", "noses|knows|no|know|those"],
      ["hair", "頭髮", "hair", "hairs|her|here|hare|air|have"],
      ["tail", "尾巴", "tail", "tails|tale|tell|tall|tao"],
      ["wings", "翅膀", "wings", "wing|wins|winks|swings|rings|things"],
    ] },
    { id: "vehicles", name: "交通工具", items: [
      ["car", "汽車", "car", "cars|card|kar|call"],
      ["bus", "公車", "bus", "buses|boss|bust|buzz|us"],
      ["train", "火車", "train", "trains|chain|drain|crane"],
      ["plane", "飛機", "plane", "planes|plain|airplane|play"],
      ["bike", "腳踏車", "bike", "bikes|bite|byte|mike|bye"],
      ["boat", "船", "sailboat", "boats|both|bolt|boot|vote"],
    ] },
    { id: "things", name: "身邊的東西", items: [
      ["ball", "球", "ball", "balls|bowl|bar|bull|paul"],
      ["book", "書", "book", "books|buck|brook"],
      ["cup", "杯子", "cup", "cups|cop|cub|cap|up"],
      ["hat", "帽子", "hat", "hats|head|had|hot|heart"],
      ["shoes", "鞋子", "shoes", "shoe|choose|shoot|issues"],
      ["bag", "書包", "school-bag", "bags|back|beg|bad|bug"],
      ["bed", "床", "bed", "beds|bad|bet|bat"],
      ["chair", "椅子", "chair", "chairs|share|cheer|hair"],
      ["door", "門", "door", "doors|dough|though|tour"],
    ] },
    { id: "nature", name: "大自然", items: [
      ["sun", "太陽", "sun", "suns|son|some|song|sung"],
      ["moon", "月亮", "moon", "moons|move|mood|noon"],
      ["star", "星星", "one-star", "stars|start|store"],
      ["tree", "樹", "tree", "trees|three|free|true"],
      ["flower", "花", "flower", "flowers|flour|follower"],
      ["rain", "下雨", "rain", "rains|rainy|reign|ran|ring"],
    ] },
  ];
  const WORDS = WORD_GROUPS.flatMap((group) => group.items.map(([word, zh, pic, near]) => (
    { sym: word, say: word, word, zh, pic, near: near.split("|"), group: group.id, deck: "words" })));
  const WORD_SYMS = WORDS.map((row) => row.sym);

  const BY_SYM = {};
  SYMBOLS.concat(NUMBERS, WORDS).forEach((row) => { BY_SYM[row.sym] = row; });
  const isNumber = (sym) => NUMBER_SYMS.includes(String(sym));
  const isWord = (sym) => WORD_SYMS.includes(String(sym));

  // Pictures never put side by side: one shows the other (the monkey holds a banana, the bike has an
  // apple in its basket, 鼻子 is a whole face), one is a kind of the other (a duck is a bird), or the
  // two pictures are close.
  const APART = ["duck bird", "chicken bird", "duck chicken", "monkey banana", "juice orange", "cake strawberry", "bear panda",
    "horse zebra", "mango lemon", "hat flower", "book sun", "shoes foot", "cup eyes", "cup mouth", "nose eyes",
    "nose ear", "nose mouth", "nose hand", "hair nose", "hair ear", "hair hat", "tail ear", "tail foot", "tail eyes", "tail nose", "tail mouth", "wings plane", "milk cow", "bike apple", "bag book", "sun star",
    // The words of 疊漢堡 and 疊冰淇淋: close pictures (a chicken leg, a red bottle with a tomato on it), or close sounds.
    "chicken meat", "cow meat", "pig meat", "pig ham", "pig bacon", "ham bacon", "ham meat", "bacon meat", "shrimp fish", "tomato ketchup",
    "tomato apple", "carrot rabbit", "potato kiwi", "avocado kiwi", "avocado pear", "peach apple", "peach pear", "pear bear", "flower lettuce",
    "cookie bread", "candy shrimp", "pink red", "purple blue", "brown black",
    // Every food may be on a burger (TY, 2027-01-02). One has the other in it, or is made of it, or the pictures are close.
    "orange peach", "orange pumpkin", "milk juice", "fries potato", "pizza cheese", "pizza tomato", "chocolate cookie", "chocolate candy",
    "sausage ham", "sausage bacon", "sausage meat", "sausage pig", "crab shrimp", "crab octopus", "octopus shrimp", "octopus fish",
    "broccoli lettuce", "broccoli tree",
    // Close sounds.
    "apple pineapple", "lemon watermelon", "tomato potato", "rice fries", "cake cookie", "cookie kiwi", "cheese juice",
    "milk meat", "crab grapes"].map((pair) => pair.split(" ")).concat([["rice", "ice cream"]]);
  // Colours are asked only beside colours (an apple is red too). A part of the body is asked beside
  // the others and beside things with no body; it never stands beside an animal's question.
  function besides(sym, other) {
    if (sym === other || !isWord(other)) return false;
    if (APART.some((pair) => pair.includes(sym) && pair.includes(other))) return false;
    const a = BY_SYM[sym].group;
    const b = BY_SYM[other].group;
    if (a === "colors" || b === "colors") return a === b;
    if (a === "body") return ["body", "vehicles", "things"].includes(b);
    if (b === "body") return ["vehicles", "things"].includes(a);
    return true;
  }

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
  // 「這是」 A 「跟我說」 A; 「玉米是」 corn 「跟我說」 corn; A 「在哪裡？」.
  const LINES = {
    thisIs: "這是",
    repeat: "跟我說",
    where: "在哪裡？",
    here: "在這裡。",
    right: "你答對了！",
    findAgain: "再找找看。",
    gotMeet: "你說得好棒！",
    gotSay: "你說對了！",
    sayAsk: "這是什麼？用英文說說看。",
    effort: "你很努力喔，我們看下一個！",
    caseAsk: "這是大寫的",
    caseWhere: "小寫的在哪裡？",
    smallIs: "這是小寫的",
    trace: "用手指描描看。",
    write: "自己寫寫看。",
    traced: "你寫得好棒！",
    traceHelp: "看看小手，跟著描。",
    howMany: "數一數，有幾個？",
    countAgain: "再數一數。",
    tap: "按下麥克風，說給我聽。",
    done: "你好棒，這一組字母練完了！",
    doneWords: "你好棒，這一組單字練完了！",
    doneNum: "你好棒，這一組數字練完了！",
    doneMixed: "你好棒，這一輪英文練完了！",
  };

  // What Jenny says: only the letter (A), the number (three) or the word (apple).
  const sayOf = (sym) => (BY_SYM[sym] ? BY_SYM[sym].say : String(sym));
  const letterLine = (sym) => en(sayOf(sym));

  // 「玉米是」 corn, 「三是」 three, 「這是」 A. One recording for each word, so that it is said as one sentence.
  const isLine = (zh) => `${zh}是`;
  // Before 是 the voice turns 一 into ㄧˊ; the number is ㄧ (measured against 衣 and 宜 in the same place, 2027-01-02).
  const SPOKEN = { [isLine("一")]: "衣是" };
  const named = (sym) => [BY_SYM[sym] && BY_SYM[sym].zh ? isLine(BY_SYM[sym].zh) : LINES.thisIs, letterLine(sym)];
  const shown = (sym) => named(sym).concat(LINES.repeat, letterLine(sym));

  function lines() {
    return Object.values(LINES).concat(NUMBERS.concat(WORDS).map((row) => isLine(row.zh)));
  }
  function englishLines() {
    return SYMBOLS.concat(NUMBERS, WORDS).map((row) => letterLine(row.sym));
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
  // then D E F …; 1 2 3, then 4 5 6 …; apple banana orange, then the next three words). Once all are met, 3 at random, the ones not said yet first; the half asked
  // most recently (times, see played.js) waits, so a letter that is hard to say does not come
  // back every round.
  const ROUND = 3;
  const POOLS = { letters: LETTERS, numbers: NUMBER_SYMS, words: WORD_SYMS };
  function pickRound(deck, met, known, rng, times) {
    const kind = POOLS[deck] ? deck : "letters";
    const pool = POOLS[kind];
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

  // 中等 and 困難: one word, one letter or number, and one of any kind, at random. `fresh` of them are
  // new, the rest were met before. `avoid` is the round before, so 再玩一次 brings others;
  // the half of the words, of the letters and of the numbers asked most recently waits too.
  function pickMixed(levelId, met, rng, avoid, times) {
    const level = levelOf(levelId);
    const seen = new Set(Array.isArray(met) ? met : []);
    const last = Array.isArray(avoid) ? avoid : [];
    const every = LETTERS.concat(NUMBER_SYMS, WORD_SYMS);
    const kinds = shuffle([isWord, (sym) => !isWord(sym), () => true], rng);
    const syms = [];
    const wait = new Set(Object.values(POOLS).flatMap((pool) => [...played.held(pool, times)]));
    kinds.forEach((fits, index) => {
      const wantNew = index < level.fresh;
      const pool = shuffle(every.filter((sym) => fits(sym) && !syms.includes(sym) && !last.includes(sym)), rng)
        .sort((a, b) => (wait.has(a) ? played.when(times, a) : 0) - (wait.has(b) ? played.when(times, b) : 0));
      syms.push(pool.find((sym) => seen.has(sym) !== wantNew && !wait.has(sym)) || pool[0]);
    });
    return { id: "mixed", deck: "mixed", syms: shuffle(syms, rng), met: syms.filter((sym) => seen.has(sym)) };
  }

  function nextRound(levelId, deck, met, known, rng, avoid, times) {
    const round = levelOf(levelId).mixed ? pickMixed(levelId, met, rng, avoid, times) : pickRound(deck, met, known, rng, times);
    return Object.assign(round, { trace: pickTrace(round, levelId, met, rng, times) });
  }

  // The letter to trace: one of this round's own, else one met before; the ones traced lately wait. A child
  // who has met no letter yet traces nothing. What was traced is kept beside the other times as trace-A, trace-a.
  const traceKey = (glyph) => `trace-${glyph}`;
  function pickTrace(round, levelId, met, rng, times) {
    const isLetter = (sym) => LETTERS.includes(sym);
    const own = round.syms.filter(isLetter);
    const from = own.length ? own : (Array.isArray(met) ? met : []).filter(isLetter);
    const small = levelOf(levelId).id === 3;
    const glyphs = from.map((sym) => (small ? sym.toLowerCase() : sym));
    const key = played.order(glyphs.map(traceKey), times, rng)[0];
    return key ? key.slice(traceKey("").length) : "";
  }

  // 簡單: letters and numbers take turns, and every other round is words, so a child meets words from the
  // first round on. wordsTurn (meta.englishWords) is true when the next round is words, also for a
  // child who played before there were words.
  function nextDeck(deck) {
    return deck === "numbers" ? "letters" : "numbers";
  }
  function deckNow(next, wordsTurn) {
    if (wordsTurn !== false) return "words";
    return next === "numbers" ? "numbers" : "letters";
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

  // The pictures of a word's 找一找. 簡單 and 中等: the round's other words first, then other groups
  // (easier to tell apart). 困難: two of its own group first.
  function wordCards(sym, round, level, rng) {
    const deck = [sym];
    const add = (list, upTo) => list.forEach((other) => {
      if (deck.length < upTo && deck.every((have) => besides(have, other))) deck.push(other);
    });
    const every = shuffle(WORD_SYMS, rng);
    const own = every.filter((other) => BY_SYM[other].group === BY_SYM[sym].group);
    if (level.extra === "alike") add(own, level.cards - 1);
    add(shuffle(round.syms.filter(isWord), rng), level.cards);
    add(every.filter((other) => !own.includes(other)), level.cards);
    add(own, level.cards);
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

  // 簡單 and 中等: meet, find, say. 困難: find, then 找小寫 (letters) or 數一數 (numbers), then say; a word
  // has only find (4 pictures) and say.
  // 中等 numbers also count (數一數) in place of finding.
  function steps(round, levelId, rng) {
    const level = levelOf(levelId);
    const mixed = round.deck === "mixed";
    const seen = round.met || [];
    const out = [];
    round.syms.forEach((sym) => { if (level.meet || (mixed && !seen.includes(sym))) out.push({ type: "meet", sym }); });
    let last = out.length ? out[out.length - 1].sym : "";
    const part = (kindOf) => {
      order(round.syms.filter(kindOf), rng, last).forEach((sym) => {
        const type = kindOf(sym);
        if (type === "find" && isWord(sym)) out.push({ type, sym, cards: wordCards(sym, round, level, rng) });
        else if (type === "find") out.push({ type, sym, cards: findCards(sym, round, level, rng) });
        else if (type === "case") out.push({ type, sym, right: sym.toLowerCase(), cards: caseCards(sym, level, rng) });
        else if (type === "count") out.push({ type, sym, item: shuffle(COUNT_ITEMS, rng)[0], cards: countCards(sym, level, rng) });
        else out.push({ type, sym });
        last = sym;
      });
    };
    if (level.id === 1) part(() => "find");
    if (level.id === 2) part((sym) => (isNumber(sym) ? "count" : "find"));
    if (level.id === 3) { part(() => "find"); part((sym) => (isWord(sym) ? "" : isNumber(sym) ? "count" : "case")); }
    if (round.trace) {
      const step = { type: "trace", sym: round.trace.toUpperCase(), glyph: round.trace };
      if (level.id === 3) step.free = true; // the order is not shown, and judged (js/trace-judge.js)
      const same = (at) => !!out[at] && out[at].sym === step.sym;
      const taps = out.map((_, at) => at).filter((at) => ["find", "case", "count"].includes(out[at].type));
      const free = taps.filter((at) => !same(at - 1) && !same(at + 1));
      // A letter found and matched back to back leaves no such place: then it takes its own last question.
      out[free.length ? shuffle(free, rng)[0] : taps.filter((at) => out[at].sym === step.sym).pop()] = step;
      last = out[out.length - 1].sym;
    }
    part(() => "say");
    if (mixed) out.forEach((step) => { step.mixed = true; });
    return out;
  }

  // What is said before the child's turn.
  function stepPrompt(step) {
    if (!step) return [];
    const x = letterLine(step.sym);
    if (step.type === "meet") return shown(step.sym);
    if (step.type === "find") return [x, LINES.where];
    if (step.type === "case") return [LINES.caseAsk, x, LINES.caseWhere];
    if (step.type === "count") return [LINES.howMany];
    if (step.type === "trace") return [step.glyph === step.sym ? LINES.caseAsk : LINES.smallIs, x, step.free ? LINES.write : LINES.trace];
    return [LINES.sayAsk];
  }

  // What 找一找 writes above its cards, [what it asks for, the words]. What to find is only said, as in 認識注音 and 學台語:
  // written here, M is found by its shape (TY, 2027-01-02: 「英文 M在哪裡 題目文字把M打出來了」). It is written once the answer
  // is shown (told), which leaves out the words when it is answered, or when the phone could not say it.
  function findAsk(step, { told, answered } = {}) {
    return answered ? [step.sym, ""] : [told ? step.sym : "", LINES.where];
  }

  // The line at the end of a round.
  function doneLine(round) {
    if (round.deck === "mixed" || round.deck === "stack") return LINES.doneMixed;
    if (round.deck === "words") return LINES.doneWords;
    return round.deck === "numbers" ? LINES.doneNum : LINES.done;
  }

  // 再聽一次.
  function againLines(step) {
    if (!step) return [];
    if (step.type === "say") return BY_SYM[step.sym].zh ? shown(step.sym) : [LINES.repeat, letterLine(step.sym)];
    return stepPrompt(step);
  }

  // ---------- judging what the child said ----------
  // A child saying a letter, a number or a word to a phone is often written as something else, so
  // it counts when the phone writes it or a word that sounds like it (a word's own list is in
  // WORD_GROUPS; another word taught here never counts).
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
    const sounds = (isWord(sym) ? [sym].concat(BY_SYM[sym].near) : isNumber(sym) ? NUMBER_SOUNDS[sym] : LETTER_SOUNDS[sym]) || [];
    const whole = (list) => list.join(" ");
    const joined = (list) => list.join("");
    const got = all.some((text) => {
      const list = words(text);
      // Another word taught here is that word, whatever part of it sounds alike (「ice cream」 for eyes).
      if (isWord(sym) && whole(list) !== sym && isWord(whole(list))) return false;
      if (list.some((w) => sounds.includes(w)) || sounds.includes(whole(list))) return true;
      // 「a apple」, 「water melon」, 「an ice cream」.
      const long = joined(words(sym)).length >= 8;
      return isWord(sym) && ((long && joined(list).includes(joined(words(sym)))) || sounds.some((sound) => sound.includes(" ") && ` ${whole(list)} `.includes(` ${sound} `)));
    });
    return { level: got ? "got-it" : "try", heard };
  }

  // After a spoken answer (meet or say). self: flow.selfPacedStep's answer; attempts: misses so
  // far, this one included. A miss is always answered with 「跟我說」 and the English again; the first one
  // of 「這是什麼？」 shows the word, so its Chinese comes too.
  function respond(step, judged, attempts, self) {
    const x = letterLine(step.sym);
    if (judged.level === "got-it") return { lines: [step.type === "meet" ? LINES.gotMeet : LINES.gotSay, x], then: "next", own: attempts < 2 };
    if (self.then === "advance") return { lines: named(step.sym).concat(LINES.effort), then: "next", own: false, pic: true };
    if (self.then === "wait") return { lines: named(step.sym), then: "wait", own: false, pic: true };
    return { lines: step.type === "say" && attempts < 2 ? againLines(step) : [LINES.repeat, x], then: "listen", own: false, pic: true };
  }

  // A tap on a card in 找一找. Wrong: 「這是 B。A 在哪裡？」, 「香蕉是 banana。corn 在哪裡？」; at the level's limit the
  // card is shown, 「corn 在這裡。玉米是 corn」.
  function pick(step, tapped, wrongs, levelId) {
    const x = letterLine(step.sym);
    const showAt = levelOf(levelId).showAt;
    if (tapped === step.sym) return { ok: true, lines: [LINES.right, x], coin: wrongs === 0 };
    if (wrongs + 1 >= showAt) return { ok: false, lines: [x, LINES.here].concat(BY_SYM[step.sym].zh ? named(step.sym) : []), hint: true };
    return { ok: false, lines: named(tapped).concat(x, LINES.where), hint: false };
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
    const total = round ? (round.say || round.syms).length : 0; // say: the words said after a game (js/stack.js)
    const own = (log || []).filter((row) => row.type === "say" && row.own).length;
    return { own: Math.min(own, total), total };
  }

  // 自動 (like 認識注音): two rounds in a row with 80% or more first-try answers move up a level;
  // a round under 40% moves down.
  const AUTO_UP = 0.8;
  const AUTO_DOWN = 0.4;
  const AUTO_KEEP = 10;
  function roundScore(log, levelId) {
    const rows = (log || []).filter((row) => row && row.type !== "meet" && (row.type !== "trace" || row.free));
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
  // A round of speaking questions with the mic off has nothing scored: it says nothing about the level.
  function addRound(rounds, score) {
    if (score && !score.total) return Array.isArray(rounds) ? rounds : [];
    return (Array.isArray(rounds) ? rounds : []).concat([score]).slice(-AUTO_KEEP);
  }

  return {
    EN, en, LETTERS, SYMBOLS, NUMBERS, NUMBER_SYMS, COUNT_ITEMS, BY_SYM, CARD_PICS, ALIKE, LOWER_ALIKE,
    LEVELS, levelOf, LINES, ROUND, WORD_GROUPS, WORDS, WORD_SYMS, isWord, besides, wordCards, deckNow, isNumber, sayOf, letterLine, isLine, SPOKEN, named, shown, lines, englishLines, shuffle,
    pickRound, pickMixed, nextRound, pickTrace, traceKey, doneLine, nextDeck, nearNumbers, findCards, caseCards, countCards, steps, stepPrompt, findAsk,
    againLines, judgeSay, respond, pick, pickCase, pickCount, stars, roundScore, nextAutoLevel, addRound, words,
  };
});
