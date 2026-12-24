(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.moles = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played) {
  // 聽音打地鼠, one of the 小遊戲 of 說話練習 (TY, 2026-12-23: 想要有點時間壓力的遊戲, and
  // 有時間的遊戲想盡量用選的 because the phone often hears a child wrong). The pet says a word,
  // three moles pop up holding pictures, and the child taps the right one before they hide.
  // Nothing is said by the child, so a timed game never waits on the microphone.
  //
  // Each round shows a word with its sound-alike: words that differ in one sound only, with
  // the same finals and tones (兔子/褲子, 豬/書), so the game trains hearing those sounds apart,
  // the way speech therapists practise minimal pairs. A group of three alike words fills all
  // three holes; a pair takes its third mole from another group. All are picture words of the
  // app that already have a recording, picked by hand to be easy to tell apart on a phone.
  const GROUPS = [
    ["兔子", "褲子"], ["老虎", "老鼠"], ["狗", "手"], ["火", "鎖"], ["猴子", "骰子"], ["球", "牛"],
    ["氣球", "地球"], ["豬", "書"], ["蟲", "龍"], ["草", "島"], ["竹子", "鬍子"], ["紙", "尺"],
    ["樹", "鹿"], ["嘴巴", "尾巴"], ["旗子", "梨子", "笛子"], ["鞋子", "椰子", "茄子"], ["橘子", "驢子"],
    ["卡車", "馬車"], ["鵝", "蛇"], ["小狗", "小丑"], ["馬", "塔", "靶"], ["盤子", "籃子"],
    ["芒果", "糖果"], ["燈籠", "蒸籠"], ["刀子", "包子"], ["李子", "椅子"], ["鍋子", "桌子"],
    ["骨頭", "鋤頭"], ["海盜", "海報"], ["蝦子", "鴨子"], ["珠子", "梳子"], ["沙發", "沙拉"],
    ["沙子", "叉子"], ["拉麵", "拉鍊"], ["舌頭", "額頭"], ["檯燈", "颱風"], ["柚子", "袖子"],
    ["鏟子", "毯子"], ["辮子", "燕子", "鍊子"], ["魚丸", "漁船"], ["蛋", "飯"], ["糖", "狼"],
    ["鳥", "腳"], ["錢", "鹽"], ["帽子", "哨子"],
  ];

  const ROUNDS = 5;
  // Seconds the moles stay up, round by round: a little less time as the game goes on.
  // A round that has to be heard again gets RETRY_EXTRA more each time.
  const WINDOWS = [6, 5.5, 5, 4.5, 4];
  const RETRY_EXTRA = 1;
  // After this many misses in one round (a wrong mole, or all moles gone), the pet shows the
  // right one and the child taps it to go on, as elsewhere in the app (two tries, then help).
  const MISSES_BEFORE_HELP = 2;

  function windowFor(round, tries) {
    const base = WINDOWS[Math.min(round, WINDOWS.length - 1)];
    return base + RETRY_EXTRA * (tries || 0);
  }

  function shuffled(list, rng) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function wordMap(words) {
    const map = {};
    (words || []).forEach((word) => {
      if (word && word.text && !map[word.text]) map[word.text] = word;
    });
    return map;
  }

  // The sounds a group trains: the first sounds that differ between its words (「ㄊ」「ㄎ」 for
  // 兔子/褲子). A word that starts with a vowel has "" there.
  function groupSounds(group, byText) {
    const words = group.map((text) => byText[text]).filter(Boolean);
    const out = new Set();
    if (words.length < 2) return [];
    const length = words[0].syllables.length;
    for (let k = 0; k < length; k += 1) {
      const heads = new Set(words.map((word) => (word.syllables[k] || {}).i || ""));
      if (heads.size > 1) heads.forEach((head) => out.add(head));
    }
    return Array.from(out);
  }

  function art(word) {
    return { id: word.id, text: word.text, emoji: word.emoji || "", pic: word.pic || "", tint: word.tint || "" };
  }

  function picKey(word) {
    return (word.pic || word.emoji || word.text).replace(/^zhuyin\//, "");
  }

  // focusPairs: sound swaps the parent page shows for this child (「可能說成：ㄓ→ㄗ」), as
  // [target, heard] pairs. focus: sounds the parent chose to practise (or the app picked from
  // the child's misses). Groups that train those come first, for up to three of the five rounds.
  function makeRounds(words, opts) {
    const options = opts || {};
    const rng = options.rng || Math.random;
    const count = options.count || ROUNDS;
    const byText = wordMap(words);
    const groups = GROUPS.map((texts) => ({
      texts: texts.filter((text) => byText[text]),
      sounds: groupSounds(texts, byText),
    })).filter((group) => group.texts.length >= 2);
    const swaps = (options.focusPairs || []).filter((pair) => pair && pair[0] && pair[1]);
    const focus = new Set(options.focus || []);
    const trains = (group) => swaps.some(([a, b]) => group.sounds.includes(a) && group.sounds.includes(b));
    const near = (group) => group.sounds.some((sound) => focus.has(sound))
      || swaps.some(([a, b]) => group.sounds.includes(a) || group.sounds.includes(b));
    // times: when each word was last played in a small game (played.js). The groups played lately
    // wait, the ones the child needs most too, so the same few do not come every game.
    const ids = groups.map((group, index) => String(index));
    const box = {};
    groups.forEach((group, index) => { box[index] = Math.max(...group.texts.map((text) => played.when(options.times, text))); });
    const wait = played.held(ids, box);
    const ordered = played.order(ids, box, rng);
    const ready = ordered.filter((id) => !wait.has(id)).map((id) => groups[id]);
    const first = ready.filter(trains);
    const second = ready.filter((group) => !trains(group) && near(group));
    const chosen = first.concat(second).slice(0, Math.min(3, count));
    ordered.map((id) => groups[id]).forEach((group) => {
      if (chosen.length < count && !chosen.includes(group)) chosen.push(group);
    });
    // alike(a, b): pictures that look too much alike to stand side by side (zhuyin.lookAlike).
    const clash = options.alike || (() => false);
    return shuffled(chosen, rng).map((group) => {
      const members = group.texts.slice(0, 3).map((text) => byText[text]);
      const target = byText[played.order(members.map((word) => word.text), options.times, rng)[0]];
      const shown = members.slice();
      if (shown.length < 3) {
        const keys = shown.map(picKey);
        const others = shuffled(groups.filter((other) => other !== group), rng);
        for (const other of others) {
          const pick = byText[other.texts[Math.floor(rng() * other.texts.length)]];
          const key = picKey(pick);
          const sameChar = shown.some((word) => Array.from(word.text).some((ch) => ch !== "子" && pick.text.includes(ch)));
          if (keys.includes(key) || sameChar || keys.some((have) => clash(have, key))) continue;
          shown.push(pick);
          break;
        }
      }
      return {
        target: art(target),
        sounds: group.sounds,
        moles: shuffled(shown, rng).map(art),
      };
    });
  }

  return {
    GROUPS,
    ROUNDS,
    WINDOWS,
    RETRY_EXTRA,
    MISSES_BEFORE_HELP,
    windowFor,
    groupSounds,
    makeRounds,
  };
});
