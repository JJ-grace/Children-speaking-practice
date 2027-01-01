(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.questionBank = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 題庫總表: every question the app can ask, per unit, so that coverage (做過的不同題目 ÷ 題庫) can be
  // counted (TY, 2026-12-25: 「計算目前各區域小朋友答題coverage rate，要判斷題目是否不足」).
  //
  // It is made from the units' own lists, so a new question is in it as soon as it is in the app.
  // A question's id is its card, or card/way when one card is asked in several ways:
  //   explore  melon        english  apple/find, apple/say        zhuyin  ㄅ/sym2pic
  // Coverage goes by the card. Each card has a part, "level.group" (level 0: the unit has no levels
  // of its own): "2.nature", "0.letters".
  //
  //   say      說話練習・跟波波說 (word id)          find     聽一聽找圖片        tell   說一說
  //   story    看圖說故事／聽故事再說 (story id)      game     小遊戲 (listen:兔子, mole:兔子, jump:兔子)
  //   zhuyin   認識注音, by symbol                    zyword   the picture words asked in it
  //   house    拼注音蓋房子 (the word)                english, taigi, explore: the card or question
  //   math     學數學: the questions are made up each time, so what can be covered is the kinds
  const UNITS = ["say", "find", "tell", "story", "game", "zhuyin", "zyword", "house", "english", "taigi", "math", "explore"];

  const cardOf = (id) => String(id).split("/")[0];

  // deps: { data, zhuyin, house, english, taigi, math, explore, moles }
  function make(deps) {
    const { data, zhuyin, house, english, taigi, math, explore, moles } = deps;
    const parts = {};
    const add = (unit, card, level, group) => {
      const box = parts[unit] = parts[unit] || Object.create(null);
      if (!(card in box)) box[card] = `${level}.${group}`;
    };
    const levelOf = (item) => Number(item.difficulty || item.level) || 1;
    data.words.forEach((word) => add("say", word.id, levelOf(word), word.picture ? "pic" : "bank"));
    data.comprehension.forEach((item) => add("find", item.id, levelOf(item), "all"));
    data.expression.forEach((item) => add("tell", item.id, levelOf(item), item.picture ? "pic" : "bank"));
    (data.pictureStories || []).forEach((story) => add("story", story.id, levelOf(story), "picture"));
    (data.listenStories || []).forEach((story) => add("story", story.id, levelOf(story), "listen"));

    const texts = new Set(data.words.map((word) => word.text));
    data.gameWords.filter((word) => Array.from(word.text).length <= 3).forEach((word) => add("game", `listen:${word.text}`, 0, "listen"));
    moles.GROUPS.map((group) => group.filter((text) => texts.has(text))).filter((group) => group.length >= 2)
      .forEach((group) => group.slice(0, 3).forEach((text) => add("game", `mole:${text}`, 0, "mole")));
    data.words.filter((word) => !word.sentence).forEach((word) => add("game", `jump:${word.text}`, 0, "jump"));

    zhuyin.SYMBOLS.forEach((row) => add("zhuyin", row.sym, 0, "all"));
    zhuyin.WORDS.forEach((entry) => add("zyword", entry.key, 0, "all"));
    house.TWO.forEach((row) => add("house", row.word, 1, "two"));
    house.THREE.forEach((row) => add("house", row.word, 3, "three"));
    house.DUO.forEach((row) => add("house", row.word, house.canAsk(row, 2).length ? 1 : 3, "duo"));
    english.LETTERS.forEach((sym) => add("english", sym, 0, "letters"));
    english.NUMBER_SYMS.forEach((sym) => add("english", sym, 0, "numbers"));
    english.WORD_SYMS.forEach((sym) => add("english", sym, 0, "words"));
    taigi.DECK_ORDER.forEach((deck) => taigi.DECKS[deck].items.forEach((item) => add("taigi", item.key, 0, deck)));
    math.NUMBER_KEYS.forEach((key) => add("math", key, 1, "count"));
    math.IDEAS.forEach((idea) => add("math", idea.key, idea.from || 1, idea.deck));
    explore.QUESTIONS.forEach((row) => add("explore", row.id, row.level, explore.isSpace(row.id) ? "space" : explore.isNature(row.id) ? "nature" : explore.isSteam(row.id) ? "steam" : "society"));

    const sizes = {};
    Object.keys(parts).forEach((unit) => {
      sizes[unit] = {};
      Object.values(parts[unit]).forEach((part) => { sizes[unit][part] = (sizes[unit][part] || 0) + 1; });
    });
    return {
      units: () => Object.keys(parts),
      cards: (unit) => Object.keys(parts[unit] || {}),
      // "" for a question that is not in the app.
      part: (unit, id) => (parts[unit] && parts[unit][cardOf(id)]) || "",
      // How many cards each part has.
      sizes: (unit) => Object.assign({}, sizes[unit]),
    };
  }

  // What a child met before the counting began (2026-12-25), from the record the units keep: which
  // cards, not how often. history: 練習紀錄, the last days of 說話練習.
  function metBefore(meta, history) {
    const m = meta || {};
    const list = (value) => (Array.isArray(value) ? value : []);
    const keys = (name) => Object.keys((m.played && m.played[name]) || {});
    const asked = (area) => list(history).filter((row) => row && row.area === area && !row.skipped && row.itemId).map((row) => row.itemId);
    const both = (...lists) => Array.from(new Set(lists.flat()));
    return {
      say: both(asked("articulation")),
      find: both(asked("comprehension")),
      tell: both(asked("expression")),
      zhuyin: both(list(m.zhuyinKnown), keys("zhuyin")),
      zyword: both(list(m.zhuyinWords)),
      house: both(keys("house")),
      english: both(list(m.englishMet), list(m.englishKnown)),
      taigi: both(...Object.values(m.taigi && typeof m.taigi === "object" ? m.taigi : {}).map(list)),
      math: both(list(m.mathMet)),
      explore: both(list(m.exploreMet)),
    };
  }

  return { UNITS, make, metBefore, cardOf };
});
