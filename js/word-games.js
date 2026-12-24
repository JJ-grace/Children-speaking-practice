(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.wordGames = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played) {
  // The words of three small games of 說話練習: 聽聽看找圖, 翻牌配對 and 說對就跳 (打地鼠 has moles.js).
  // 聽聽看找圖 used to be three fixed questions (兔子、書包、湯) and 翻牌配對 eight snacks (TY, 2026-12-24:
  // 「找圖片 兔子 書包 湯會持續重複出題」). Now they draw from data.gameWords, the drawn picture words
  // of 認識注音 a child can name, all recorded, and the ones played lately wait (played.js).
  const LISTEN_ROUNDS = 3;
  const PAIRS = 2;

  // 子 says nothing about what a thing is (兔子/褲子); any other shared character might
  // (小雞/雞, 蘋果/水果), so two such words never stand side by side.
  function shareChar(a, b) {
    return Array.from(a).some((ch) => ch !== "子" && b.includes(ch));
  }

  // The same sounds with other tones (獅子/柿子) are too close to tell apart by ear at this age.
  function sameSounds(a, b) {
    return a.syllables.length === b.syllables.length
      && a.syllables.every((syl, k) => syl.i === b.syllables[k].i && syl.f === b.syllables[k].f);
  }

  // How alike two words sound, syllable by syllable: the final counts most (兔子/褲子).
  function soundScore(a, b) {
    if (a.syllables.length !== b.syllables.length) return -1;
    return a.syllables.reduce((sum, syl, k) => {
      const other = b.syllables[k];
      return sum + (syl.f === other.f ? 2 : 0) + (syl.i === other.i ? 1 : 0) + (syl.t === other.t ? 1 : 0);
    }, 0);
  }

  function setup(words, opts) {
    const options = opts || {};
    const rng = options.rng || Math.random;
    // 簡單 and 中等 keep to words a small child knows (everyday); 簡單 to one or two characters,
    // as 說話練習 does.
    const level = Number(options.level) || 1;
    const longest = level > 1 ? 3 : 2;
    const pool = (words || []).filter((word) => Array.from(word.text).length <= longest && (level > 2 || word.everyday));
    const byText = {};
    pool.forEach((word) => { byText[word.text] = word; });
    const alike = options.alike || (() => false);
    const picKey = (word) => word.pic.replace(/^zhuyin\//, "");
    const fits = (a, b) => a.text !== b.text && !shareChar(a.text, b.text) && !sameSounds(a, b) && !alike(picKey(a), picKey(b));
    // avoid: words today's other tasks already ask.
    const avoid = new Set(options.avoid || []);
    const ordered = played.order(pool.map((word) => word.text), options.times, rng);
    const queue = ordered.filter((text) => !avoid.has(text)).concat(ordered.filter((text) => avoid.has(text)))
      .map((text) => byText[text]);
    return { rng, pool, byText, fits, queue };
  }

  function takeApart(queue, count, fits) {
    const out = [];
    queue.forEach((word) => {
      if (out.length < count && out.every((have) => fits(have, word))) out.push(word);
    });
    return out;
  }

  const card = (word) => ({ text: word.text, pic: word.pic });

  // 聽聽看找圖: three words, each with one picture whose word sounds close (兔子 beside 褲子, the
  // listening the game is for) and one other. No picture comes twice in a game.
  function listenRounds(words, opts) {
    const { rng, pool, byText, fits, queue } = setup(words, opts);
    const mix = (list) => played.order(list.map((word) => word.text), {}, rng).map((text) => byText[text]);
    const targets = takeApart(queue, LISTEN_ROUNDS, fits);
    const used = new Set(targets.map((word) => word.text));
    return targets.map((target) => {
      const others = mix(pool.filter((word) => !used.has(word.text) && fits(target, word)));
      const near = others.slice().sort((a, b) => soundScore(target, b) - soundScore(target, a)).slice(0, 5);
      const wrong = [near[Math.floor(rng() * near.length)]];
      wrong.push(others.find((word) => word !== wrong[0] && fits(wrong[0], word)));
      wrong.forEach((word) => used.add(word.text));
      return { say: target.text, cards: mix([target].concat(wrong)).map(card) };
    });
  }

  // 翻牌配對: two pictures, each on two cards.
  function matchWords(words, opts) {
    const { fits, queue } = setup(words, opts);
    return takeApart(queue, PAIRS, fits).map(card);
  }

  // 說對就跳: one word to say, from every short word of 說話練習.
  function jumpWord(words, opts) {
    const options = opts || {};
    const avoid = new Set(options.avoid || []);
    const list = played.order(words.filter((word) => !word.sentence).map((word) => word.text), options.times, options.rng);
    return list.find((text) => !avoid.has(text)) || list[0];
  }

  return { LISTEN_ROUNDS, PAIRS, soundScore, listenRounds, matchWords, jumpWord };
});
