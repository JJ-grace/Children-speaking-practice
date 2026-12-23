(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.taigi = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 學台語 (TY, 2026-12-23: 「新增台語學習」). Same round as 學英文: one deck, three cards,
  //   meet  看一看，聽一聽   the card and its 台語, said twice; the child just listens
  //   find  聽台語，點圖片   the 台語 is said, the child taps the picture (no microphone)
  //   say   跟著說台語       the 台語 is said, then the microphone listens
  // iPhone cannot understand 台語, so "say" is not judged: a child who says something (the
  // phone hears speech, whatever it writes) gets the praise and the coin.
  //
  // Every 台語 word is a real person's recording from 教育部《臺灣台語常用詞辭典》
  // (sutian.moe.edu.tw), CC BY-ND 3.0 臺灣: credited on the 學台語 page, and the files are
  // kept exactly as the dictionary gives them (audio/taigi/<詞目 id>.mp3, never trimmed or
  // re-levelled). They are louder than HsiaoChen, so speech.js plays them quieter
  // (TAIGI_GAIN) instead. A 台語 clip is keyed "tw:<漢字>" in audio/manifest.json.
  // The pet's Chinese lines stay in HsiaoChen. Pictures are the 認識注音 picture words.

  const TW = "tw:";
  const tw = (hanji) => `${TW}${hanji}`;
  const CREDIT = "台語錄音：教育部《臺灣台語常用詞辭典》，CC BY-ND 3.0 臺灣";

  // [漢字, 台羅, 華語, picture, 詞目 id of the recording]
  // zh is the 華語 word shown big under the picture (TY, 2026-12-24: 「中間藍色字寫中文，例如芒果」);
  // a number shows its 國字 (一 … 十), since the picture already shows the digit.
  const row = (deck) => ([key, lo, hua, pic, audio]) => ({ key, lo, hua, zh: /^\d+$/.test(hua) ? key : hua, pic, audio, deck });
  const FRUITS = [
    ["弓蕉", "king-tsio", "香蕉", "banana", 529],
    ["蘋果", "phông-kó", "蘋果", "apple", 13020],
    ["西瓜", "si-kue", "西瓜", "watermelon", 2839],
    ["王梨", "ông-lâi", "鳳梨", "pineapple", 1260],
    ["葡萄", "phû-tô", "葡萄", "grapes", 9985],
    ["檨仔", "suāinn-á", "芒果", "mango", 12189],
    ["菝仔", "pua̍t-á", "芭樂", "guava", 8936],
    ["柑仔", "kam-á", "橘子", "orange", 5084],
  ].map(row("fruits"));
  const ANIMALS = [
    ["狗", "káu", "狗", "dog", 4329],
    ["貓", "niau", "貓", "cat", 11905],
    ["雞", "ke", "雞", "chicken", 12657],
    ["鴨", "ah", "鴨子", "duck", 12089],
    ["豬", "ti", "豬", "pig", 11384],
    ["牛", "gû", "牛", "cow", 1218],
    ["魚", "hî", "魚", "fish", 8084],
    ["鳥仔", "tsiáu-á", "小鳥", "bird", 8093],
    ["兔仔", "thòo-á", "兔子", "rabbit", 3619],
    ["猴", "kâu", "猴子", "monkey", 8571],
  ].map(row("animals"));
  const FAMILY = [
    ["阿公", "a-kong", "爺爺", "grandpa", 4508],
    ["阿媽", "a-má", "奶奶", "granny", 4621],
    ["阿爸", "a-pah", "爸爸", "dad", 4558],
    ["阿母", "a-bú", "媽媽", "mom", 4524],
  ].map(row("family"));
  // 數字 (TY, 2026-12-23: 「學英文 加上數字1-10的英文 台語也是」): the counting readings,
  // 一 it, 二 jī … 八 peh … 十 tsa̍p, each the dictionary's recording of that one reading.
  const NUMBERS = [
    ["一", "it", "1", "one", 2],
    ["二", "jī", "2", "two", 44],
    ["三", "sann", "3", "three", 163],
    ["四", "sì", "4", "four", 1408],
    ["五", "gōo", "5", "five", 565],
    ["六", "la̍k", "6", "six", 578],
    ["七", "tshit", "7", "seven", 40],
    ["八", "peh", "8", "eight", 49],
    ["九", "káu", "9", "nine", 41],
    ["十", "tsa̍p", "10", "ten", 54],
  ].map(row("numbers"));

  // 8 more decks (TY, 2026-12-24: 「台語的題目好少」, then 「全部 8 組」): picture words the app
  // already draws, each with the dictionary's recording of its everyday 白話 reading.
  const BODY = [
    ["頭毛", "thâu-mn̂g", "頭髮", "hair", 12041],
    ["目睭", "ba̍k-tsiu", "眼睛", "eyes", 1975],
    ["鼻", "phīnn", "鼻子", "nose", 10938],
    ["耳仔", "hīnn-á", "耳朵", "ear", 2633],
    ["喙", "tshuì", "嘴巴", "mouth", 8174],
    ["齒", "khí", "牙齒", "tooth", 11570],
    ["手", "tshiú", "手", "hand", 794],
    ["跤", "kha", "腳", "foot", 10059],
  ].map(row("body"));
  const COLORS = [
    ["紅色", "âng-sik", "紅色", "color-red", 5393],
    ["黃色", "n̂g-sik", "黃色", "color-yellow", 9236],
    ["綠色", "li̍k-sik", "綠色", "color-green", 10708],
    ["藍色", "nâ-sik", "藍色", "color-blue", 12602],
    ["烏色", "oo-sik", "黑色", "color-black", 6250],
    ["白色", "pe̍h-sik", "白色", "color-white", 1893],
  ].map(row("colors"));
  const VEHICLES = [
    ["火車", "hué-tshia", "火車", "train", 1242],
    ["飛行機", "hue-lîng-ki", "飛機", "plane", 5591],
    ["跤踏車", "kha-ta̍h-tshia", "腳踏車", "bicycle", 10126],
    ["船", "tsûn", "船", "ship", 7784],
    ["卡車", "khah-tshia", "卡車", "truck", 1478],
    ["救護車", "kiù-hōo-tshia", "救護車", "ambulance", 7426],
    ["計程車", "kè-thîng-tshia", "計程車", "taxi", 5537],
  ].map(row("vehicles"));
  const ZOO = [
    ["羊", "iûnn", "羊", "sheep", 2588],
    ["馬", "bé", "馬", "horse", 6798],
    ["熊", "hîm", "熊", "bear", 10645],
    ["虎", "hóo", "老虎", "tiger", 4482],
    ["象", "tshiūnn", "大象", "elephant", 9033],
    ["水雞", "tsuí-ke", "青蛙", "frog", 1192],
    ["烏龜", "oo-ku", "烏龜", "turtle", 6323],
    ["蝶仔", "ia̍h-á", "蝴蝶", "butterfly", 11357],
    ["狗蟻", "káu-hiā", "螞蟻", "ant", 4367],
    ["鳥鼠", "niáu-tshí", "老鼠", "mouse", 8129],
  ].map(row("zoo"));
  const FOOD = [
    ["白飯", "pe̍h-pn̄g", "白飯", "rice-bowl", 1970],
    ["麵", "mī", "麵條", "noodles", 13053],
    ["卵", "nn̄g", "蛋", "egg", 2953],
    ["麭", "pháng", "麵包", "bread", 13832],
    ["糖仔", "thn̂g-á", "糖果", "candy", 14486],
    ["牛奶", "gû-ling", "牛奶", "milk", 1228],
    ["雞卵糕", "ke-nn̄g-ko", "蛋糕", "cake", 12682],
    ["番麥", "huan-be̍h", "玉米", "corn", 8738],
  ].map(row("food"));
  const HOME = [
    ["桌仔", "toh-á", "桌子", "table", 6101],
    ["椅仔", "í-á", "椅子", "chair", 8492],
    ["眠床", "bîn-tshn̂g", "床", "bed", 6389],
    ["門", "mn̂g", "門", "door", 4495],
    ["電視", "tiān-sī", "電視", "tv", 10326],
    ["雨傘", "hōo-suànn", "傘", "umbrella", 4612],
    ["齒抿仔", "khí-bín-á", "牙刷", "toothbrush", 11579],
    ["冊", "tsheh", "書", "book", 1312],
  ].map(row("home"));
  const CLOTHES = [
    ["衫", "sann", "衣服", "shirt", 5490],
    ["褲", "khòo", "褲子", "pants", 11886],
    ["鞋", "ê", "鞋子", "shoes", 11531],
    ["帽仔", "bō-á", "帽子", "hat", 8327],
    ["襪仔", "bue̍h-á", "襪子", "socks", 13118],
    ["外套", "guā-thò", "外套", "coat", 1507],
  ].map(row("clothes"));
  const NATURE = [
    ["日頭", "ji̍t-thâu", "太陽", "sun", 1168],
    ["月娘", "gue̍h-niû", "月亮", "moon", 1012],
    ["星", "tshenn", "星星", "stars", 4994],
    ["雲", "hûn", "雲", "cloud", 9217],
    ["雨", "hōo", "雨", "rain", 4497],
    ["山", "suann", "山", "mountain", 198],
    ["海", "hái", "海", "sea", 6155],
    ["花", "hue", "花", "flower", 4426],
  ].map(row("nature"));

  const DECKS = {
    fruits: { id: "fruits", name: "水果", items: FRUITS },
    animals: { id: "animals", name: "動物", items: ANIMALS },
    family: { id: "family", name: "家人", items: FAMILY },
    numbers: { id: "numbers", name: "數字", items: NUMBERS },
    body: { id: "body", name: "身體", items: BODY },
    colors: { id: "colors", name: "顏色", items: COLORS },
    vehicles: { id: "vehicles", name: "交通工具", items: VEHICLES },
    zoo: { id: "zoo", name: "更多動物", items: ZOO },
    food: { id: "food", name: "吃的", items: FOOD },
    home: { id: "home", name: "家裡的東西", items: HOME },
    clothes: { id: "clothes", name: "穿的", items: CLOTHES },
    nature: { id: "nature", name: "天空和大自然", items: NATURE },
  };
  const DECK_ORDER = ["fruits", "animals", "family", "numbers", "body", "colors", "vehicles", "zoo", "food", "home", "clothes", "nature"];
  const PER_ROUND = 3;

  const BY_KEY = {};
  DECK_ORDER.forEach((id) => DECKS[id].items.forEach((entry) => { BY_KEY[`${id}:${entry.key}`] = entry; }));
  const item = (deck, key) => BY_KEY[`${deck}:${key}`] || null;

  // What the pet says in Chinese (HsiaoChen, like every other line).
  const LINES = {
    pick: "我們來學台語！準備好了，就按開始。",
    startFruits: "我們來學水果的台語。先聽一聽。",
    startAnimals: "我們來學動物的台語。先聽一聽。",
    startFamily: "我們來學家人的台語。先聽一聽。",
    startNumbers: "我們來學數字的台語。先聽一聽。",
    startBody: "我們來學身體的台語。先聽一聽。",
    startColors: "我們來學顏色的台語。先聽一聽。",
    startVehicles: "我們來學交通工具的台語。先聽一聽。",
    startZoo: "我們來學更多動物的台語。先聽一聽。",
    startFood: "我們來學吃的東西的台語。先聽一聽。",
    startHome: "我們來學家裡東西的台語。先聽一聽。",
    startClothes: "我們來學穿的東西的台語。先聽一聽。",
    startNature: "我們來學天空和大自然的台語。先聽一聽。",
    toFind: "聽一聽，是哪一張？",
    findAgain: "再聽一次，找找看。",
    here: "在這裡。",
    toSay: "換你說。跟著說台語。",
    sayAgain: "再說一次。",
    tap: "按下麥克風，說給我聽。",
    effort: "你很努力囉！我們看下一個。",
    done: "這一組台語學會了！你好棒！",
  };
  const START = {
    fruits: LINES.startFruits, animals: LINES.startAnimals, family: LINES.startFamily, numbers: LINES.startNumbers,
    body: LINES.startBody, colors: LINES.startColors, vehicles: LINES.startVehicles, zoo: LINES.startZoo,
    food: LINES.startFood, home: LINES.startHome, clothes: LINES.startClothes, nature: LINES.startNature,
  };
  const FIND_PRAISE = ["對了！就是這個。", "答對了！"];
  const SAY_PRAISE = ["哇，說得真好！", "好棒！你說到了！"];

  const sayLine = (entry) => tw(entry.key);
  // A new card is heard twice.
  const cardLines = (entry) => (entry ? [tw(entry.key), tw(entry.key)] : []);

  // Every Chinese line 學台語 says, for the recording inventory.
  function lines() {
    const out = Object.values(LINES).concat(FIND_PRAISE, SAY_PRAISE);
    return out.filter((line, index) => out.indexOf(line) === index);
  }
  // Every 台語 clip: its manifest key and the dictionary's file.
  function taigiClips() {
    const out = [];
    DECK_ORDER.forEach((id) => DECKS[id].items.forEach((entry) => {
      out.push({ text: tw(entry.key), src: `audio/taigi/${entry.audio}.mp3` });
    }));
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
  const choose = (list, rand) => list[Math.floor((typeof rand === "function" ? rand : Math.random)() * list.length)];

  // progress: { next: deck id, fruits: [keys met], animals: [...], family: [...] }.
  function cleanProgress(raw) {
    const p = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    const keep = (deck) => (Array.isArray(p[deck]) ? p[deck].filter((key) => item(deck, key)) : [])
      .filter((key, index, list) => list.indexOf(key) === index);
    const out = { next: DECK_ORDER.includes(p.next) ? p.next : DECK_ORDER[0] };
    DECK_ORDER.forEach((deck) => { out[deck] = keep(deck); });
    return out;
  }

  // The next round: the deck whose turn it is, cards not met yet first, in list order.
  // Once a deck is all met, its rounds take three at random.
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

  // Three pictures to tap from: the answer and two others of the same deck.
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

  // What is said when a step starts: a Chinese lead when the part changes, then the 台語.
  function stepLines(prev, step) {
    const entry = item(step.deck, step.key);
    const lead = [];
    if (!prev) lead.push(START[step.deck]);
    else if (prev.type !== step.type && step.type === "find") lead.push(LINES.toFind);
    else if (prev.type !== step.type && step.type === "say") lead.push(LINES.toSay);
    if (step.type === "meet") return lead.concat(cardLines(entry));
    return lead.concat([sayLine(entry)]);
  }

  // ---------- after the child speaks ----------
  // The phone listens in zh-TW only to know that the child said something: any words it
  // writes, or "no-match" (it heard a voice but no Mandarin), count. Silence does not.
  const SPOKE_REASONS = ["no-match"];
  function judgeSay(result) {
    const r = result || {};
    const heard = String(r.transcript || "").trim();
    const spoke = (r.ok && !!heard) || (!r.ok && SPOKE_REASONS.includes(r.reason));
    return { level: spoke ? "got-it" : "try", heard };
  }

  // Praise and go on, or say it again and listen again; a second miss goes on with the
  // effort line (TY: 沒聽清楚時，引導兩次就好).
  const SAY_TRIES = 2;
  function respond(step, judged, attempts, canListen, rand) {
    const entry = item(step.deck, step.key);
    if (judged.level === "got-it") return { lines: [choose(SAY_PRAISE, rand)], then: "next", own: attempts === 0 };
    if (attempts + 1 >= SAY_TRIES) return { lines: [LINES.effort], then: "next", own: false };
    if (!canListen) return { lines: [LINES.sayAgain, sayLine(entry)], then: "wait", own: false };
    return { lines: [LINES.sayAgain, sayLine(entry)], then: "listen", own: false };
  }

  // A tap on a picture. A first-try right tap earns a coin; a miss says the 台語 again,
  // and a second miss shows where the picture is.
  function pick(step, tapped, wrongs, rand) {
    const entry = item(step.deck, step.key);
    if (tapped === step.key) return { ok: true, coin: wrongs === 0, lines: [choose(FIND_PRAISE, rand)] };
    if (wrongs >= 1) return { ok: false, hint: true, lines: [LINES.here, sayLine(entry)] };
    return { ok: false, hint: false, lines: [LINES.findAgain, sayLine(entry)] };
  }

  // After the round: the cards met are kept, and the next deck takes the next turn.
  // A card counts as met once it has been shown (saved right away, so a reload mid-round
  // starts on the next cards instead of the same ones).
  function meetCard(progress, deck, key) {
    const p = cleanProgress(progress);
    if (!item(deck, key) || p[deck].includes(key)) return p;
    return Object.assign({}, p, { [deck]: p[deck].concat([key]) });
  }

  function finishRound(progress, round) {
    const p = cleanProgress(progress);
    const met = p[round.deck].slice();
    round.keys.forEach((key) => { if (!met.includes(key)) met.push(key); });
    const nextIndex = (DECK_ORDER.indexOf(round.deck) + 1) % DECK_ORDER.length;
    return Object.assign({}, p, { [round.deck]: met, next: DECK_ORDER[nextIndex] });
  }

  return {
    TW, tw, CREDIT, FRUITS, ANIMALS, FAMILY, NUMBERS, BODY, COLORS, VEHICLES, ZOO, FOOD, HOME, CLOTHES, NATURE, DECKS, DECK_ORDER, PER_ROUND, LINES, FIND_PRAISE, SAY_PRAISE, SAY_TRIES,
    item, cardLines, sayLine, lines, taigiClips, cleanProgress, pickRound, findChoices,
    steps, stepLines, judgeSay, respond, pick, meetCard, finishRound,
  };
});
