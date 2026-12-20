(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zhuyin = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 認識注音: the child learns one small group of bopomofo symbols at a time.
  //   meet  聽一聽，跟我說   the pet shows a symbol with its picture word (ㄅ，冰淇淋的ㄅ) and
  //                          the child says the symbol after it
  //   find  聽注音，選字卡   the pet says a symbol, the child taps its card (no microphone)
  //   say   看注音，自己說   the child sees a symbol alone and says its sound
  // The child goes on alone, like 聽故事再說: a miss gets a hint (the picture word), then the
  // pet says the symbol to repeat, then praise and the next one.

  // say: what the voice is given for the symbol's name. A symbol's name is its sound with
  // ㄛ (ㄇㄈ), ㄜ (ㄅㄆ, ㄉ…ㄏ) or nothing after it, in the first tone. Measured on edge-tts
  // HsiaoChen (formants and pitch, no listening): 「ㄅ」「ㄆ」「ㄇ」「ㄈ」 alone come out as
  // bə, pə, mə, fə (the vowel of 哥, F2 ≈ 1500 Hz). For ㄅㄆ that is what TY wants: he listened
  // to 玻坡 (bō pō, short, with a ㄨ glide), a drawn-out ㄅㄛ ㄆㄛ and the symbols alone, and
  // picked the symbols alone (2026-12-20), so ㄅㄆ are sent as they are. ㄇ is read through 摸
  // (mō), which he heard and kept. There is no first-tone character for fo, so ㄈ is {fo}:
  // scripts/generate_audio.py records 佛 and raises its pitch to the first tone. The other
  // symbols alone already come out with the right vowel in the first tone (ㄍ…ㄙ、ㄧㄨㄩ
  // are the very same audio as 哥…思、衣屋迂), so they are sent as they are.
  // pic: the picture word, drawn in the app's 繪本風 by scripts/zhuyin_art.py (img/zhuyin/).
  // sound: characters a phone may write for the symbol's sound said alone (any tone), so
  // 「ㄅ」 heard as 「播」 still counts. py: the same sound in pinyin, for a phone that writes
  // letters.
  const SYMBOLS = [
    { sym: "ㄅ", say: "ㄅ", py: "bo", word: "冰淇淋", pic: "ice-cream", sound: "波玻播撥剝菠缽伯博柏薄駁勃脖搏泊" },
    { sym: "ㄆ", say: "ㄆ", py: "po", word: "蘋果", pic: "apple", sound: "坡潑頗婆破迫魄粕珀" },
    { sym: "ㄇ", say: "摸", py: "mo", word: "貓咪", pic: "cat", sound: "摸魔磨模蘑膜末莫墨默沫抹漠陌寞饃麼" },
    { sym: "ㄈ", say: "{fo}", py: "fo", word: "飛機", pic: "plane", sound: "佛" },
    { sym: "ㄉ", say: "ㄉ", py: "de", word: "大象", pic: "elephant", sound: "德得的嘚" },
    { sym: "ㄊ", say: "ㄊ", py: "te", word: "兔子", pic: "rabbit", sound: "特忑忒慝" },
    { sym: "ㄋ", say: "ㄋ", py: "ne", word: "牛奶", pic: "milk", sound: "訥呢" },
    { sym: "ㄌ", say: "ㄌ", py: "le", word: "老虎", pic: "tiger", sound: "勒了樂肋垃" },
    { sym: "ㄍ", say: "ㄍ", py: "ge", word: "狗", pic: "dog", sound: "哥歌個格各隔鴿割擱革閣戈胳葛" },
    { sym: "ㄎ", say: "ㄎ", py: "ke", word: "恐龍", pic: "dino", sound: "科可課客顆渴殼咳棵刻克柯苛磕蝌瞌" },
    { sym: "ㄏ", say: "ㄏ", py: "he", word: "猴子", pic: "monkey", sound: "喝和河何合盒賀荷禾核鶴赫呵" },
    { sym: "ㄐ", say: "ㄐ", py: "ji", word: "雞", pic: "chicken", sound: "基雞幾機己記及急擠級寄計吉即極積激集肌飢跡技季紀既" },
    { sym: "ㄑ", say: "ㄑ", py: "qi", word: "氣球", pic: "balloons", sound: "7七起氣其期騎奇棋旗器汽妻漆企啟齊戚欺泣棄" },
    { sym: "ㄒ", say: "ㄒ", py: "xi", word: "西瓜", pic: "watermelon", sound: "西洗系喜戲息習希吸席細溪惜夕稀膝錫昔襲" },
    { sym: "ㄓ", say: "ㄓ", py: "zhi", word: "豬", pic: "pig", sound: "知只之紙指直止至志汁枝支值植治智置製質織職蜘姪" },
    { sym: "ㄔ", say: "ㄔ", py: "chi", word: "車", pic: "car", sound: "吃持遲尺齒池赤翅恥匙痴" },
    { sym: "ㄕ", say: "ㄕ", py: "shi", word: "獅子", pic: "lion", sound: "是十時師事使世市式試室視濕詩獅食石實識史始士示適釋勢屍施" },
    { sym: "ㄖ", say: "ㄖ", py: "ri", word: "熱狗", pic: "hot-dog", sound: "日" },
    { sym: "ㄗ", say: "ㄗ", py: "zi", word: "嘴巴", pic: "mouth", sound: "資字子自紫姿仔滋籽咨" },
    { sym: "ㄘ", say: "ㄘ", py: "ci", word: "草莓", pic: "strawberry", sound: "疵次此詞刺磁辭慈瓷雌賜" },
    { sym: "ㄙ", say: "ㄙ", py: "si", word: "傘", pic: "umbrella", sound: "4思四死絲司私寺似斯撕嘶飼" },
    { sym: "ㄧ", say: "ㄧ", py: "yi", word: "衣服", pic: "shirt", sound: "1衣一依醫以已意義易億藝椅移姨宜疑儀遺乙亦異譯役益伊" },
    { sym: "ㄨ", say: "ㄨ", py: "wu", word: "烏龜", pic: "turtle", sound: "5屋五無烏吳午舞物誤悟霧務武伍污巫嗚吾" },
    { sym: "ㄩ", say: "ㄩ", py: "yu", word: "魚", pic: "fish", sound: "迂魚雨於語玉餘與遇預育欲域羽宇愉娛愚漁余浴裕寓御" },
    // 韻母 (TY: 「13 個全做」). Said as the symbols themselves, like ㄅㄆ. Few drawable words
    // start with a final alone, so a picture word may instead have the final at the end of its
    // first syllable (end: true): 葉子 ㄧㄝ, 杯子 ㄅㄟ, 包子 ㄅㄠ, 手 ㄕㄡ, 門 ㄇㄣ, 糖果 ㄊㄤ, 燈 ㄉㄥ.
    { sym: "ㄚ", say: "ㄚ", py: "a", word: "阿姨", pic: "auntie", sound: "啊阿吖呵" },
    { sym: "ㄛ", say: "ㄛ", py: "o", word: "喔喔", pic: "rooster", sound: "喔哦噢" },
    { sym: "ㄜ", say: "ㄜ", py: "e", word: "鵝", pic: "goose", sound: "鵝額餓俄惡婀厄扼" },
    { sym: "ㄝ", say: "ㄝ", py: "eh", word: "葉子", pic: "leaf", end: true, sound: "欸誒" },
    { sym: "ㄞ", say: "ㄞ", py: "ai", word: "愛心", pic: "heart", sound: "愛哀挨唉矮艾礙埃癌" },
    { sym: "ㄟ", say: "ㄟ", py: "ei", word: "杯子", pic: "cup", end: true, sound: "欸誒" },
    { sym: "ㄠ", say: "ㄠ", py: "ao", word: "包子", pic: "bun", end: true, sound: "凹熬奧傲襖敖遨" },
    { sym: "ㄡ", say: "ㄡ", py: "ou", word: "手", pic: "hand", end: true, sound: "歐偶藕嘔毆鷗" },
    { sym: "ㄢ", say: "ㄢ", py: "an", word: "安全帽", pic: "helmet", sound: "安暗按岸案俺鞍庵" },
    { sym: "ㄣ", say: "ㄣ", py: "en", word: "門", pic: "door", end: true, sound: "恩嗯摁" },
    { sym: "ㄤ", say: "ㄤ", py: "ang", word: "糖果", pic: "candy", end: true, sound: "昂盎骯" },
    { sym: "ㄥ", say: "ㄥ", py: "eng", word: "燈", pic: "lamp", end: true, sound: "鞥" },
    { sym: "ㄦ", say: "ㄦ", py: "er", word: "耳朵", pic: "ear", sound: "兒耳二而爾餌洱" },
  ];

  const BY_SYM = {};
  SYMBOLS.forEach((row) => { BY_SYM[row.sym] = row; });

  // Groups follow where the sound is made, the order Taiwan's first grade teaches them.
  const GROUPS = [
    { id: "zy-1", syms: ["ㄅ", "ㄆ", "ㄇ", "ㄈ"] },
    { id: "zy-2", syms: ["ㄉ", "ㄊ", "ㄋ", "ㄌ"] },
    { id: "zy-3", syms: ["ㄍ", "ㄎ", "ㄏ"] },
    { id: "zy-4", syms: ["ㄐ", "ㄑ", "ㄒ"] },
    { id: "zy-5", syms: ["ㄓ", "ㄔ", "ㄕ", "ㄖ"] },
    { id: "zy-6", syms: ["ㄗ", "ㄘ", "ㄙ"] },
    { id: "zy-7", syms: ["ㄧ", "ㄨ", "ㄩ"] },
    { id: "zy-8", syms: ["ㄚ", "ㄛ", "ㄜ", "ㄝ"] },
    { id: "zy-9", syms: ["ㄞ", "ㄟ", "ㄠ", "ㄡ"] },
    { id: "zy-10", syms: ["ㄢ", "ㄣ", "ㄤ", "ㄥ", "ㄦ"] },
  ].map((group) => Object.assign(group, { title: group.syms.join("") }));

  const GROUPS_BY_ID = {};
  GROUPS.forEach((group) => { GROUPS_BY_ID[group.id] = group; });

  // How hard a lesson is. The child (or a parent) picks it on the 注音 screen; 簡單 is for a
  // child who knows no symbols yet and is what a lesson was before levels existed.
  //   meet:    the pet first says each symbol with its picture word, the child repeats it
  //   extra:   cards other than the group's own on 選字卡 ("review": from groups before this
  //            one; "alike": symbols that look or sound like the group's), up to `cards`
  //   showAt:  wrong taps before the right card lights up
  //   picHint: on 自己說, the first miss shows the picture word (else 「再想一想」)
  const LEVELS = [
    { id: 1, name: "簡單", meet: true, extra: "", cards: 0, showAt: 2, picHint: true,
      note: "先聽我念、跟著說，再找注音卡，最後自己說。", say: "簡單：先聽我念，再一起找、一起說。" },
    { id: 2, name: "中等", meet: false, extra: "review", cards: 6, showAt: 2, picHint: true,
      note: "不先念，直接找注音卡，還會出現學過的注音。", say: "中等：直接找注音卡，卡片比較多。" },
    { id: 3, name: "困難", meet: false, extra: "alike", cards: 6, showAt: 3, picHint: false,
      note: "卡片長得很像，說不出來時不給圖片提示。", say: "困難：卡片長得很像，要自己想一想。" },
  ];
  const LEVELS_BY_ID = {};
  LEVELS.forEach((level) => { LEVELS_BY_ID[level.id] = level; });
  function levelOf(id) {
    return LEVELS_BY_ID[Number(id)] || LEVELS[0];
  }

  // Symbols a child easily mixes up with each one, by shape or by sound (困難's extra cards).
  const ALIKE = {
    ㄅ: "ㄆㄉ", ㄆ: "ㄅㄊ", ㄇ: "ㄋㄈ", ㄈ: "ㄏㄇ", ㄉ: "ㄊㄅ", ㄊ: "ㄉㄆ", ㄋ: "ㄌㄇ", ㄌ: "ㄋㄖ",
    ㄍ: "ㄎㄐ", ㄎ: "ㄍㄑ", ㄏ: "ㄈㄒ", ㄐ: "ㄓㄗ", ㄑ: "ㄔㄘ", ㄒ: "ㄕㄙ", ㄓ: "ㄗㄐ", ㄔ: "ㄘㄑ",
    ㄕ: "ㄙㄒ", ㄖ: "ㄌㄧ", ㄗ: "ㄓㄐ", ㄘ: "ㄔㄑ", ㄙ: "ㄕㄒ", ㄧ: "ㄩㄖ", ㄨ: "ㄩㄧ", ㄩ: "ㄧㄨ",
    ㄚ: "ㄞㄠ", ㄛ: "ㄡㄜ", ㄜ: "ㄦㄛ", ㄝ: "ㄟㄜ", ㄞ: "ㄟㄚ", ㄟ: "ㄝㄞ", ㄠ: "ㄡㄚ", ㄡ: "ㄠㄛ",
    ㄢ: "ㄤㄣ", ㄣ: "ㄥㄢ", ㄤ: "ㄢㄥ", ㄥ: "ㄣㄤ", ㄦ: "ㄜㄖ",
  };

  const LINES = {
    pick: "選一組注音來玩。",
    start: "我們來認識注音。先聽一聽，跟我說。",
    startFind: "我們來玩注音。聽一聽，找出注音卡。",
    think: "再想一想，說說看。",
    toFind: "聽一聽，找出注音卡。",
    toSay: "換你說。看到注音，說出它的聲音。",
    sayAsk: "這是什麼？說說看。",
    right: "對了！",
    got: "對！",
    gotMeet: "好棒！你說到了！",
    again: "我們再聽一次。",
    effort: "你很努力囉！我們看下一個。",
    done: "這一組注音學會了！你好棒！",
    tap: "按下麥克風，說給我聽。",
  };

  const isThis = (sym) => `這是${sym}。`;
  const keyLine = (sym) => `${sym}，${BY_SYM[sym].word}的${sym}。`;
  const repeatLine = (sym) => `跟我說：${sym}`;
  const whereLine = (sym) => `${sym}在哪裡？`;
  const findAgain = (sym) => `再找找${sym}。`;
  const hereLine = (sym) => `${sym}在這裡。`;
  const hintLine = (sym) => `看看圖片，${BY_SYM[sym].word}的……`;

  // Every line the unit says, for the recording inventory.
  function lines() {
    const out = Object.values(LINES).concat(LEVELS.map((level) => level.say));
    SYMBOLS.forEach(({ sym, word }) => {
      out.push(isThis(sym), keyLine(sym), repeatLine(sym), whereLine(sym), findAgain(sym), hereLine(sym), hintLine(sym), word);
    });
    return out;
  }

  // What the voice is given for a line: each symbol as its say above, and
  // the trailing 「……」 of a hint left out so the line simply stops for the child.
  function spoken(text) {
    return Array.from(String(text || ""))
      .map((ch) => (BY_SYM[ch] ? BY_SYM[ch].say : ch))
      .join("")
      .replace(/…+$/, "");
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

  // One lesson: meet every symbol in order, then find each one by its sound, then say each
  // one alone. The finding and saying go in a new order so the answer is never "the next one".
  // The cards of 選字卡 beyond the group's own, for one lesson.
  function extraCards(group, level, rng) {
    const room = Math.max(0, (level.cards || 0) - group.syms.length);
    if (!room || !level.extra) return [];
    const own = new Set(group.syms);
    let pool = [];
    if (level.extra === "alike") {
      // Look-alikes of the group's symbols, the closest one of each symbol first.
      [0, 1].forEach((rank) => group.syms.forEach((sym) => {
        const other = Array.from(ALIKE[sym] || "")[rank];
        if (other && !own.has(other) && !pool.includes(other)) pool.push(other);
      }));
      return pool.slice(0, room);
    }
    // review: symbols from the groups before this one; the first group borrows from the next.
    const at = GROUPS.findIndex((g) => g.id === group.id);
    const before = GROUPS.slice(0, Math.max(at, 0)).flatMap((g) => g.syms);
    pool = before.length ? before : (GROUPS[at + 1] ? GROUPS[at + 1].syms : []);
    return shuffle(pool.filter((sym) => !own.has(sym)), rng).slice(0, room);
  }

  function steps(group, rng, levelId) {
    if (!group) return [];
    const level = levelOf(levelId);
    const meet = level.meet ? group.syms.map((sym) => ({ type: "meet", sym })) : [];
    let findOrder = shuffle(group.syms, rng);
    let sayOrder = shuffle(group.syms, rng);
    // Never ask for the symbol that was just shown, right after it.
    if (level.meet && findOrder[0] === group.syms[group.syms.length - 1] && findOrder.length > 1) findOrder = findOrder.slice(1).concat(findOrder[0]);
    if (sayOrder[0] === findOrder[findOrder.length - 1] && sayOrder.length > 1) sayOrder = sayOrder.slice(1).concat(sayOrder[0]);
    const deck = group.syms.concat(extraCards(group, level, rng));
    const find = findOrder.map((sym) => ({ type: "find", sym, cards: shuffle(deck, rng) }));
    const say = sayOrder.map((sym) => ({ type: "say", sym }));
    return meet.concat(find, say);
  }

  // The words the pet says before the child's turn, and the lead line when a new part starts.
  function stepPrompt(step) {
    if (!step) return [];
    if (step.type === "meet") return [isThis(step.sym), keyLine(step.sym), repeatLine(step.sym)];
    if (step.type === "find") return [whereLine(step.sym)];
    return [LINES.sayAsk];
  }

  function partLead(prev, step) {
    if (!step) return "";
    if (!prev) return step.type === "meet" ? LINES.start : LINES.startFind;
    if (prev.type !== step.type && step.type === "find") return LINES.toFind;
    if (prev.type !== step.type && step.type === "say") return LINES.toSay;
    return "";
  }

  function strip(text) {
    return String(text || "")
      .normalize("NFKC")
      .replace(/[，。！？、,.!?\s~～「」"'“”‘’（）()・…—\-：:；;]/g, "");
  }

  // Heard the symbol's sound: the symbol itself, a same-sound character, the pinyin, or the
  // picture word (a child who says 「冰淇淋」 for ㄅ knows which one it is).
  const SHORT_ANSWER = 3;

  function judgeSay(sym, transcript, opts) {
    const row = BY_SYM[sym];
    const o = opts || {};
    const raw = typeof o.normalize === "function" ? o.normalize(transcript) : transcript;
    const heard = strip(raw);
    if (!row || !heard) return { level: heard ? "try" : "none", heard };
    const lower = heard.toLowerCase();
    const latin = lower.replace(/[^a-z]/g, "");
    // A same-sound character counts only in a short answer: in a whole sentence almost any
    // common character (是、的、一) could turn up by chance.
    const short = Array.from(heard).length <= SHORT_ANSWER;
    const got = heard.includes(sym)
      || (short && Array.from(row.sound).some((ch) => heard.includes(ch)))
      || heard.includes(row.word)
      || (latin && latin === row.py)
      || (latin && latin === `${row.py}${row.py}`);
    return { level: got ? "got-it" : "try", heard };
  }

  // What the pet says after a spoken answer.
  //   self: flow.selfPacedStep's answer (then advance / retry / wait, effort)
  //   attempts: misses so far on this step, this one included
  // then: "next" (go on by itself), "listen" (open the microphone again), "wait" (buttons)
  // own: the child said it before the pet said the symbol for them
  // pic: show the picture word under the symbol on the say step
  function respond(step, judged, attempts, self, levelId) {
    const level = levelOf(levelId);
    const sym = step.sym;
    const got = judged.level === "got-it";
    if (step.type === "meet") {
      if (got) return { lines: [LINES.gotMeet], then: "next", own: true };
      if (self.then === "advance") return { lines: [LINES.effort], then: "next", own: false };
      if (self.then === "wait") return { lines: [keyLine(sym)], then: "wait", own: false };
      return { lines: [LINES.again, repeatLine(sym)], then: "listen", own: false };
    }
    if (got) return { lines: [LINES.got, keyLine(sym)], then: "next", own: attempts < 2, pic: true };
    if (self.then === "advance") return { lines: [isThis(sym), LINES.effort], then: "next", own: false, pic: true };
    if (self.then === "wait") return { lines: [isThis(sym), keyLine(sym)], then: "wait", own: false, pic: true };
    if (attempts <= 1 && !level.picHint) return { lines: [LINES.think], then: "listen", own: false, pic: false };
    if (attempts <= 1) return { lines: [hintLine(sym)], then: "listen", own: false, pic: true };
    return { lines: [isThis(sym), repeatLine(sym)], then: "listen", own: false, pic: true };
  }

  // A tap on a card in 聽注音，選字卡.
  //   wrongs: wrong taps on this step before this one
  // ok: this tap was right. hint: show the right card. coin: right on the first tap.
  function pick(step, tapped, wrongs, levelId) {
    const sym = step.sym;
    const showAt = levelOf(levelId).showAt;
    if (tapped === sym) {
      return { ok: true, lines: wrongs >= showAt ? [isThis(sym)] : [LINES.right, isThis(sym)], coin: wrongs === 0, then: "next" };
    }
    if (wrongs + 1 >= showAt) return { ok: false, lines: [isThis(tapped), hereLine(sym)], hint: true, then: "wait" };
    return { ok: false, lines: [isThis(tapped), findAgain(sym)], hint: false, then: "wait" };
  }

  // Stars at the end: one for each symbol the child said alone (say step) before the model.
  function stars(log, group) {
    const total = group ? group.syms.length : 0;
    const own = (log || []).filter((row) => row.type === "say" && row.own).length;
    return { own: Math.min(own, total), total };
  }

  // Where a level's best stars are kept in the child's settings: 簡單 keeps meta.zhuyin, as
  // before levels existed, and the others their own box, so each level fills up on its own.
  function starsKey(levelId) {
    const id = levelOf(levelId).id;
    return id === 1 ? "zhuyin" : `zhuyin${id}`;
  }

  // Best stars per group, kept in the child's settings (meta.zhuyin).
  function bestStars(saved) {
    const out = {};
    const box = saved && typeof saved === "object" ? saved : {};
    GROUPS.forEach((group) => {
      const n = Number(box[group.id]);
      if (Number.isFinite(n) && n > 0) out[group.id] = Math.min(Math.floor(n), group.syms.length);
    });
    return out;
  }

  function withStars(saved, groupId, own) {
    const box = bestStars(saved);
    if (!GROUPS_BY_ID[groupId]) return box;
    if ((Number(own) || 0) > (box[groupId] || 0)) box[groupId] = Math.min(Number(own), GROUPS_BY_ID[groupId].syms.length);
    return box;
  }

  return {
    SYMBOLS,
    BY_SYM,
    GROUPS,
    GROUPS_BY_ID,
    LEVELS,
    ALIKE,
    levelOf,
    starsKey,
    extraCards,
    LINES,
    lines,
    spoken,
    steps,
    stepPrompt,
    partLead,
    keyLine,
    isThis,
    repeatLine,
    judgeSay,
    respond,
    pick,
    stars,
    bestStars,
    withStars,
    shuffle,
  };
});
