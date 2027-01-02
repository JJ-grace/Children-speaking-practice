(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.played = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // When each word was last asked (TY, 2026-12-24: 「找圖片 兔子 書包 湯會持續重複出題」「香蕉 芒果 橘子
  // 才剛玩完沒多久 又重複出題」), so what was just played waits and the ones left longest come first.
  //
  // Kept per child in meta.played, one box a list: { taigi: { 弓蕉: 1766581466 } }, the time in
  // seconds. It is saved when a word is asked, so leaving halfway or a refresh keeps it, and
  // sync.js puts two devices together by the later time of each word.
  //   game     the small games of 說話練習 (the word's text; the four games share it)
  //   taigi    學台語 (the 漢字)    english  學英文 (A … Z, 1 … 10)    zhuyin  認識注音 (the symbol)
  //   house    拼注音蓋房子 (the word)
  //   monster  挑食怪獸 (the symbol it wants, and the words that came by; # is the game itself)
  //   road     走到哪算哪 (the words on its signs, and # again)
  //   look     the kinds of 簡單 about what a symbol looks like (js/zy-look.js, KINDS)
  //   tone     選聲調 (the word)
  //   math     學數學 (1 … 10, long, tall, more, nth, next, and pic:<picture> for what was shown)
  //   explore  小小探險家 (the id of each question)
  //   tell     說一說 (the id of each question; not the 「這是什麼？」 pictures)
  //   say      跟波波說 (the id of each word and sentence; not the 認識注音 picture words)
  const LISTS = ["game", "taigi", "english", "zhuyin", "house", "monster", "road", "look", "tone", "math", "explore", "tell", "say"];

  const isBox = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

  function times(played, list) {
    return isBox(played) && isBox(played[list]) ? played[list] : {};
  }

  function note(played, list, keys, nowMs) {
    const at = Math.floor((nowMs === undefined ? Date.now() : nowMs) / 1000);
    const box = Object.assign({}, times(played, list));
    keys.forEach((key) => { if (key) box[key] = Math.max(at, Number(box[key]) || 0); });
    return Object.assign({}, isBox(played) ? played : {}, { [list]: box });
  }

  const when = (box, key) => (box && Object.prototype.hasOwnProperty.call(box, key) ? Number(box[key]) || 0 : 0);

  // The keys asked most recently, newest first, at most `limit`. Ones never asked are not there.
  function latest(keys, box, limit) {
    return keys.filter((key) => when(box, key) > 0)
      .sort((a, b) => when(box, b) - when(box, a))
      .slice(0, limit);
  }

  // The keys that wait: the half of the list asked most recently.
  function held(keys, box) {
    return new Set(latest(keys, box, Math.floor(keys.length / 2)));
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

  // The order to pick from: the ones that do not wait at random (so rounds do not come back in
  // the same threes), then the waiting ones, the longest ago first.
  function order(keys, box, rng) {
    const wait = held(keys, box);
    return shuffle(keys.filter((key) => !wait.has(key)), rng)
      .concat(shuffle(Array.from(wait), rng).sort((a, b) => when(box, a) - when(box, b)));
  }

  return { LISTS, times, note, when, latest, held, order };
});
