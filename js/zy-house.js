(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyHouse = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played) {
  // 拼注音蓋房子: one kind of question of 認識注音 (TY, 2026-12-25: 「我是想做在練習注音的題型中」).
  // The child hears a word, sees its picture, and puts its 聲母 (yellow arch) and 韻母 (blue
  // square) into the house. A word spelled right becomes one more floor.
  //   TY: 「挑戰10題就下個題型，答對才加一樓，下次開始又重新蓋，最後蓋到不同高度放不同的煙火」
  //   TY: 「疊起來的房子裡可以不用放注音，重點是讓房子開起來很厲害」 → a floor turns into a room.
  // This file has the words, the choices and the rules; js/house-art.js draws the house.

  // Every word is one character with a picture the app already has (img/zhuyin), named the way a
  // child names that picture. Each spelling was read in 教育部《國語辭典簡編本》
  // (dict.concised.moe.edu.tw) on 2026-12-25. Neutral-tone words are left out, and so are words
  // with no 聲母 (魚 雨 羊) or only a 聲母 (尺 四).
  const pack = (text) => text.trim().split(/\s*\|\s*/).map((row) => {
    const [word, pic, spell] = row.split(" ");
    return Object.assign({ word, pic, spell }, split(spell));
  });

  // 簡單 and 中等: 聲母 + 韻母.
  const TWO = pack(`狗 dog ㄍㄡˇ|鹿 deer ㄌㄨˋ|鼓 drum ㄍㄨˇ|雞 chicken ㄐㄧ|七 seven ㄑㄧ|豬 pig ㄓㄨ|車 car ㄔㄜ
    |書 book ㄕㄨ|樹 tree ㄕㄨˋ|草 grass ㄘㄠˇ|傘 umbrella ㄙㄢˇ|三 three ㄙㄢ|馬 horse ㄇㄚˇ|塔 tower ㄊㄚˇ
    |八 eight ㄅㄚ|蛇 snake ㄕㄜˊ|海 sea ㄏㄞˇ|豹 leopard ㄅㄠˋ|手 hand ㄕㄡˇ|蛋 egg ㄉㄢˋ|山 mountain ㄕㄢ
    |門 door ㄇㄣˊ|燈 lamp ㄉㄥ|針 needle ㄓㄣ|河 river ㄏㄜˊ|貓 cat ㄇㄠ|糖 candy ㄊㄤˊ|飯 rice-bowl ㄈㄢˋ
    |湯 miso-soup ㄊㄤ|筆 pencil ㄅㄧˇ|哭 crying ㄎㄨ|跑 running-fast ㄆㄠˇ|肉 meat ㄖㄡˋ|刀 knife ㄉㄠ|菜 bok-choy ㄘㄞˋ`);
  // 困難: 聲母 + ㄧㄨㄩ + 韻母.
  const THREE = pack(`龍 dragon ㄌㄨㄥˊ|花 flower ㄏㄨㄚ|腳 foot ㄐㄧㄠˇ|球 ball ㄑㄧㄡˊ|船 ship ㄔㄨㄢˊ|床 bed ㄔㄨㄤˊ
    |蔥 scallion ㄘㄨㄥ|鎖 lock ㄙㄨㄛˇ|火 fire ㄏㄨㄛˇ|水 water ㄕㄨㄟˇ|鳥 bird ㄋㄧㄠˇ|牛 cow ㄋㄧㄡˊ|九 nine ㄐㄧㄡˇ
    |六 six ㄌㄧㄡˋ|劍 sword ㄐㄧㄢˋ|熊 bear ㄒㄩㄥˊ|井 well ㄐㄧㄥˇ|鍋 pot ㄍㄨㄛ|鐘 wall-clock ㄓㄨㄥ|蟲 caterpillar ㄔㄨㄥˊ
    |蝦 shrimp ㄒㄧㄚ|雪 snowfield ㄒㄩㄝˇ|冰 ice-cubes ㄅㄧㄥ|麵 noodles ㄇㄧㄢˋ|鞋 shoes ㄒㄧㄝˊ|嘴 mouth ㄗㄨㄟˇ
    |錢 banknotes ㄑㄧㄢˊ|牆 brick-wall ㄑㄧㄤˊ|洞 cave ㄉㄨㄥˋ|笑 feel-happy ㄒㄧㄠˋ|信 envelope ㄒㄧㄣˋ
    |票 train-ticket ㄆㄧㄠˋ|田 farm-field ㄊㄧㄢˊ`);
  const WORDS = TWO.concat(THREE);
  const BY_WORD = {};
  WORDS.forEach((row) => { BY_WORD[row.word] = row; });

  const INITIALS = Array.from("ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ");
  const MEDIALS = Array.from("ㄧㄨㄩ");
  const FINALS = Array.from("ㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥ");
  const TONES = ["", "ˊ", "ˇ", "ˋ"]; // the first tone is not written

  function split(spell) {
    const chars = Array.from(spell);
    const tone = "ˊˇˋ".includes(chars[chars.length - 1]) ? chars.pop() : "";
    const [ini, ...rest] = chars;
    return { ini, med: rest.length > 1 ? rest[0] : "", fin: rest[rest.length - 1], tone, base: chars.join("") };
  }

  // The four tones a child compares at 困難: a character the voice reads as that syllable in that
  // tone. "~" is a tone Mandarin does not use with that syllable (or only in characters with two
  // readings): it is made from the clip named after it by moving its pitch (generate_audio.py).
  // It is never the right answer; the right one is always the word's own character.
  const TONE_CHARS = {
    ㄌㄨ: "嚕爐魯鹿", ㄐㄧ: "雞急擠記", ㄑㄧ: "七騎起氣", ㄓㄨ: "豬竹煮住", ㄕㄨ: "書贖鼠樹", ㄇㄚ: "媽麻馬~",
    ㄅㄚ: "八拔把爸", ㄕㄜ: "奢蛇捨射", ㄏㄞ: "嗨孩海害", ㄅㄠ: "包雹寶豹", ㄕㄡ: "收熟手瘦", ㄇㄠ: "貓毛卯帽",
    ㄊㄤ: "湯糖躺燙", ㄈㄢ: "翻煩反飯", ㄅㄧ: "逼鼻筆閉", ㄆㄠ: "拋袍跑泡", ㄘㄞ: "猜才踩菜",
    ㄌㄨㄥ: "~龍攏~", ㄏㄨㄚ: "花滑~畫", ㄐㄧㄠ: "交~腳叫", ㄑㄧㄡ: "秋球糗~", ㄔㄨㄢ: "穿船喘串", ㄔㄨㄤ: "窗床闖創",
    ㄘㄨㄥ: "蔥叢~~", ㄙㄨㄛ: "縮~鎖~", ㄏㄨㄛ: "~活火貨", ㄕㄨㄟ: "~~水睡", ㄋㄧㄠ: "~~鳥尿", ㄋㄧㄡ: "妞牛扭~",
    ㄐㄧㄡ: "揪~九舊", ㄌㄧㄡ: "溜流柳六", ㄐㄧㄢ: "尖~剪劍", ㄒㄩㄥ: "兄熊~~", ㄐㄧㄥ: "晶~井鏡", ㄍㄨㄛ: "鍋國果過",
    ㄓㄨㄥ: "鐘~腫眾", ㄔㄨㄥ: "充蟲寵~", ㄒㄧㄚ: "蝦霞~下", ㄒㄩㄝ: "靴學雪穴", ㄅㄧㄥ: "冰~餅病", ㄇㄧㄢ: "~棉免麵",
    ㄒㄧㄝ: "些鞋寫謝", ㄗㄨㄟ: "~~嘴最", ㄑㄧㄢ: "千錢淺欠", ㄑㄧㄤ: "槍牆搶嗆", ㄉㄨㄥ: "東~懂洞", ㄒㄧㄠ: "消~小笑",
    ㄒㄧㄣ: "心~~信", ㄆㄧㄠ: "飄瓢~票", ㄊㄧㄢ: "天田舔~",
  };
  // 聲母＋韻母 words that can also ask the tone at 困難.
  const TONE_TWO = TWO.filter((row) => TONE_CHARS[row.base]);

  const ROUND = 10;
  const TRIES = 2; // a miss gives a hint; a second one shows the answer and adds no floor
  const CARDS = 3;

  // Never side by side: pairs many people in Taiwan say alike (ㄓㄗ, ㄣㄥ …) or that are easily
  // heard as each other, so a child who listens well is never wrong.
  const TOO_CLOSE = ["ㄓㄗ", "ㄔㄘ", "ㄕㄙ", "ㄖㄌ", "ㄋㄌ", "ㄈㄏ", "ㄖㄙ", "ㄐㄓ", "ㄑㄔ", "ㄒㄕ", "ㄣㄥ", "ㄢㄤ", "ㄛㄡ", "ㄝㄟ", "ㄛㄜ", "ㄞㄟ", "ㄧㄩ"];
  const tooClose = (a, b) => TOO_CLOSE.some((pair) => pair.includes(a) && pair.includes(b) && a !== b);
  // Another name for the same picture: no mix of the choices may spell it.
  const ALSO = { 河: ["ㄒㄧ"], 飯: ["ㄇㄧ"], 肉: ["ㄊㄨㄟ"], 狗: ["ㄑㄩㄢ"], 田: ["ㄉㄧ"], 船: ["ㄊㄧㄥ"], 劍: ["ㄉㄠ"] };
  // 困難's wrong choices look or sound a little like the right one.
  const LIKE = {
    ㄅ: "ㄆㄉ", ㄆ: "ㄅㄊ", ㄇ: "ㄋㄈ", ㄈ: "ㄇㄆ", ㄉ: "ㄊㄅ", ㄊ: "ㄉㄎ", ㄋ: "ㄇㄉ", ㄌ: "ㄉㄍ", ㄍ: "ㄎㄉ", ㄎ: "ㄍㄊ",
    ㄏ: "ㄎㄍ", ㄐ: "ㄑㄒ", ㄑ: "ㄐㄒ", ㄒ: "ㄑㄐ", ㄓ: "ㄔㄕ", ㄔ: "ㄓㄕ", ㄕ: "ㄔㄓ", ㄖ: "ㄕㄓ", ㄗ: "ㄘㄙ", ㄘ: "ㄗㄙ", ㄙ: "ㄘㄗ",
    ㄚ: "ㄠㄞ", ㄛ: "ㄠㄚ", ㄜ: "ㄚㄡ", ㄝ: "ㄚㄞ", ㄞ: "ㄚㄠ", ㄟ: "ㄠㄡ", ㄠ: "ㄡㄚ", ㄡ: "ㄠㄢ", ㄢ: "ㄣㄞ", ㄣ: "ㄢㄡ", ㄤ: "ㄥㄠ", ㄥ: "ㄤㄡ",
  };

  const LINES = {
    ask: "怎麼拼？",
    rule: "拼對了，就蓋一層樓！",
    tone: "是哪一個聲音？",
    toneRule: "點圓圈聽聽看，選好按勾勾。",
    show: "我來拼給你看。",
    none: "沒關係，下次再一起蓋。",
    count: "三、二、一，發射！",
  };
  // Said when the tenth question is over: how high the house is, and its fireworks.
  const COUNT = ["", "一", "兩", "三", "四", "五", "六", "七", "八", "九", "十"];
  const TIERS = [
    { id: "none", from: 0 },
    { id: "sparkler", from: 1, line: "點仙女棒囉！" },
    { id: "small", from: 4, line: "放煙火囉！" },
    { id: "big", from: 7, line: "放大煙火囉！" },
    { id: "sky", from: 10, line: "變成城堡了！" },
  ];

  // What is built (TY, 2026-12-28: 「可以在原本的增加2」, 換大樓 = 每次蓋的不一樣). The words and the
  // rules are the same for all; js/house-kinds.js has the drawings. Each says how high it is in its
  // own way, and each height has its own ending. The house above keeps its lines.
  const KINDS = ["house", "tree", "cake", "sea", "rocket"];
  const ENDS = {
    tree: ["你蓋了#層樹屋", "螢火蟲來了！", "放煙火囉！", "放大煙火囉！", "大樹開花了！"],
    cake: ["你做了#層蛋糕", "點蠟燭囉！", "放煙火囉！", "放大煙火囉！", "變成彩虹蛋糕了！"],
    sea: ["你蓋了#層海底大樓", "水母發光了！", "放泡泡煙火囉！", "放大泡泡煙火囉！", "衝出海面了！"],
    rocket: ["你蓋了#節火箭", "飛過大樹了！", "飛進雲裡了！", "飛到雲上面了！", "飛上太空了！"],
  };
  const kindOf = (kind) => (KINDS.includes(kind) ? kind : "house");

  // Every kind once before one comes again, and never the same one twice in a row.
  function pickKind(seen, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const old = (Array.isArray(seen) ? seen : []).filter((kind) => KINDS.includes(kind));
    let open = KINDS.filter((kind) => !old.includes(kind));
    if (!open.length) open = KINDS.filter((kind) => kind !== old[old.length - 1]);
    return open[Math.floor(rand() * open.length)];
  }

  // The kinds built so far, this one last; after all of them the count starts over.
  function kindsAfter(seen, kind) {
    const old = (Array.isArray(seen) ? seen : []).filter((one) => KINDS.includes(one) && one !== kind);
    return old.length >= KINDS.length - 1 ? [kind] : old.concat(kind);
  }

  function tierOf(floors) {
    const n = Math.max(0, Math.min(ROUND, Number(floors) || 0));
    return TIERS.filter((tier) => n >= tier.from).pop().id;
  }

  function endLine(floors, kind) {
    const n = Math.max(0, Math.min(ROUND, Number(floors) || 0));
    if (!n) return LINES.none;
    const ends = ENDS[kind];
    if (ends) return `${ends[0].replace("#", COUNT[n])}，${ends[TIERS.filter((tier) => n >= tier.from).length - 1]}`;
    return `你蓋了${COUNT[n]}層樓，${TIERS.filter((tier) => n >= tier.from).pop().line}`;
  }

  function shuffle(list, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // The right symbol and two wrong ones, never two that sound alike.
  function cards(right, pool, near, rng, bad) {
    const out = [right];
    near.concat(shuffle(pool, rng)).forEach((sym) => {
      if (out.length >= CARDS || out.includes(sym) || out.some((other) => tooClose(other, sym))) return;
      if (bad && bad(sym)) return;
      out.push(sym);
    });
    return shuffle(out, rng);
  }

  // One question. slots: what the child picks, top to bottom; the rest is already in the house.
  function question(row, levelId, rng) {
    const level = Number(levelId) || 1;
    const slots = level === 1 ? ["fin"] : row.med ? ["ini", "med", "fin"] : ["ini", "fin"];
    const near = (sym) => (level === 3 ? shuffle(Array.from(LIKE[sym] || ""), rng) : []);
    const names = ALSO[row.word] || [];
    const step = { type: "house", word: row.word, pic: row.pic, spell: row.spell, ini: row.ini, med: row.med, fin: row.fin, tone: row.tone, base: row.base, slots, cards: {}, askTone: level === 3 };
    step.cards.ini = level === 1 ? [row.ini] : cards(row.ini, INITIALS, near(row.ini), rng);
    if (row.med) step.cards.med = MEDIALS.slice();
    const pool = row.med ? FINALS : FINALS.concat(MEDIALS);
    const meds = step.cards.med || [""];
    step.cards.fin = cards(row.fin, pool, near(row.fin), rng, (fin) => step.cards.ini.some((ini) => meds.some((med) => names.includes(ini + med + fin))));
    return step;
  }

  // The words of one house: ten different ones, the ones asked lately waiting (played.js).
  // 困難 is mostly words with ㄧㄨㄩ and three 聲母＋韻母 ones, so it asks both.
  function pickWords(levelId, rng, times) {
    const take = (rows, n) => played.order(rows.map((row) => row.word), times || {}, rng).slice(0, n);
    const words = Number(levelId) === 3 ? take(THREE, 7).concat(take(TONE_TWO, 3)) : take(TWO, ROUND);
    return shuffle(words, rng).map((word) => BY_WORD[word]);
  }

  // The rooms of one house, none twice; the ones not seen last time come first.
  function pickRooms(all, seen, rng) {
    const old = new Set(Array.isArray(seen) ? seen : []);
    const list = shuffle(all.filter((id) => !old.has(id)), rng).concat(shuffle(all.filter((id) => old.has(id)), rng));
    return shuffle(list.slice(0, ROUND), rng);
  }

  function steps(levelId, rng, times) {
    return pickWords(levelId, rng, times).map((row) => question(row, levelId, rng)).concat([{ type: "house-end" }]);
  }

  // Every slot filled: which ones are wrong.
  function wrongSlots(step, picks) {
    return step.slots.filter((slot) => picks[slot] !== step[slot]);
  }

  const parts = (step) => [step.ini, step.med, step.fin].filter(Boolean);
  // 「ㄇ、ㄚ，馬」: the symbols TY picked the recordings of, then the word.
  const spellLines = (step) => parts(step).concat(step.word);
  const toneLine = (step, tone) => step.base + (tone || "");
  const askLines = (prev, step, first) => {
    if (prev && prev.type === "house") return [step.word];
    return [step.word, LINES.ask].concat(first ? LINES.rule : []);
  };

  // The lines the unit says, for the recordings: { text, spoken }.
  function lines() {
    const out = Object.values(LINES).map((text) => ({ text }));
    KINDS.forEach((kind) => { for (let n = 1; n <= ROUND; n += 1) out.push({ text: endLine(n, kind) }); });
    WORDS.forEach((row) => out.push({ text: row.word }));
    INITIALS.concat(MEDIALS, FINALS).forEach((sym) => out.push({ text: sym, spoken: `{~${sym}}` }));
    Object.keys(TONE_CHARS).forEach((base) => {
      const chars = Array.from(TONE_CHARS[base]);
      chars.forEach((ch, tone) => {
        // A made tone comes from the first tone when there is one (its pitch is flat), else
        // from the nearest real one.
        const from = [0, 3, 1, 2].map((at) => chars[at]).find((other) => other !== "~");
        out.push({ text: base + TONES[tone], spoken: ch === "~" ? `{=${from}${tone + 1}}` : ch });
      });
    });
    return out;
  }

  // Every second round of 認識注音 has a house (last: what the round before was).
  function turn(saved) {
    return !(saved && saved.last === "house");
  }

  // A house left halfway is kept in the child's settings (meta.zhuyinHouse) with the whole round,
  // so coming back the same day finds the same question and the same floors.
  function canResume(saved, today) {
    const round = saved && saved.round;
    return Boolean(round && round.day === today && Array.isArray(round.steps) && Array.isArray(round.rooms)
      && round.rooms.length === ROUND && round.at >= 0 && round.at < round.steps.length
      && round.floors >= 0 && round.floors <= ROUND
      && round.steps.every((step) => step && (step.type !== "house" || BY_WORD[step.word])));
  }

  return {
    TWO, THREE, WORDS, BY_WORD, TONE_TWO, TONES, TONE_CHARS, INITIALS, MEDIALS, FINALS, ROUND, TRIES, LINES, ALSO,
    KINDS, kindOf, pickKind, kindsAfter, split, tooClose, tierOf, endLine, question, pickWords, pickRooms, steps, wrongSlots, parts, spellLines, toneLine,
    askLines, lines, turn, canResume,
  };
});
