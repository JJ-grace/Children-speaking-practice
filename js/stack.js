(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./played.js") : root.BOBO.played, inNode ? require("./english.js") : root.BOBO.english, inNode ? require("./stack-monster.js") : root.BOBO.stackMonster);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.stack = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played, english, monster) {
  // 疊漢堡 and 疊冰淇淋, the games of 學英文 (TY, 2027-01-01: 「英文是不是能也有像是注音蓋大樓的單元
  // 像是蓋漢堡 或是 疊冰淇淋」). An animal comes to the stall and orders by voice, 「我要」 (HsiaoChen) and the
  // word (Jenny). The child taps what it is among 2 to 4 pictures, and it falls on top: one layer for every
  // right one, ten at most, as in 拼注音蓋房子. At the end the customer eats it.
  //
  // The bubble shows a loudspeaker and no picture: the child has to listen. There is no spelling (TY,
  // 2026-12-24: 「小朋友根本還沒學會單字」). A word is always met (起司是 cheese，跟我說 cheese) before a customer wants it.
  //
  // 動物疊羅漢 and 做小怪獸 (TY, 2027-01-02: 「想一下 還有什麼像疊漢堡類似的遊戲」, 「都做」) go the same way. In the first the
  // child's own pet looks for an animal, which jumps on top of the others; ten reach a star, and then they all tumble
  // down. The second has wishes of its own: js/stack-monster.js.
  //
  // This file has the words, the choices and the rules; js/stack-art.js draws.

  // id: also the picture's name in js/stack-art.js. 顏色 and 口味 are never in one game, so there is never a pink
  // ball beside a strawberry one; orange-color is the colour, orange the fruit, and that is no flavour.
  // Every food of 學英文 goes on a burger, fruit and cake too (TY, 2027-01-02: 「水果也都可以加 不用管漢堡能不能吃
  // 食物都可以加」). odd: the ones nobody puts there; each game has some of both.
  const ODD = "apple banana orange grapes watermelon strawberry cake mango lemon peach pear kiwi octopus candy cookie chocolate pizza milk bread juice rice honey pumpkin".split(" ").concat("ice cream");
  const KINDS = {
    burger: { game: "burger", odd: ODD, ids: "cheese tomato egg corn lettuce ham fish carrot onion bacon cucumber shrimp potato mushroom meat pineapple avocado ketchup sausage crab fries broccoli".split(" ").concat(ODD) },
    color: { game: "ice", ids: "red blue yellow green pink orange-color white purple brown black".split(" ") },
    flavor: { game: "ice", ids: "strawberry banana apple chocolate milk grapes watermelon cookie mango lemon candy honey peach kiwi pear".split(" ") },
    animal: { game: "zoo", ids: "cat dog pig lion elephant duck fish rabbit monkey tiger cow horse bear giraffe sheep chicken frog panda bird zebra snake".split(" ") },
    // The same tower in 學台語 (js/taigi-tower.js), without the panda: the dictionary has no word for it. apart: words that
    // sound alike there (狗 káu 猴 kâu, 熊 hîm 魚 hî, 雞 in 水雞, 馬 in 斑馬).
    taigi: { game: "zoo", apart: ["dog monkey", "bear fish", "chicken frog", "horse zebra"], ids: "dog cat chicken duck pig cow fish bird rabbit monkey sheep horse bear tiger elephant frog lion giraffe zebra snake".split(" ") },
    monster: { game: "monster", ids: monster.COLORS.concat(monster.PARTS) },
  };
  // Whose turn it is. There are more flavours than colours, so they come twice as often.
  const TURNS = ["burger", "animal", "flavor", "monster", "burger", "animal", "color", "monster", "burger", "animal", "flavor", "monster"];
  const IDS = Array.from(new Set(Object.values(KINDS).flatMap((kind) => kind.ids)));
  const OUT_OF = { chick: "chicken" }; // the pet that asks is not in its own tower; only this one has another name there

  // The colour orange is no card of 學英文 (there orange is the fruit, with the same recording).
  // 「yellow tail」 of 做小怪獸 is two words, said as one.
  const single = (id) => (id === "orange-color" ? "orange" : id);
  const wordOf = (id) => monster.words(id).map(single).join(" ");
  const isCard = (id) => english.isWord(id);
  const zhOf = (id) => (id === "orange-color" ? "橘色" : english.BY_SYM[id].zh);
  // The egg on a burger is a fried one.
  const picOf = (id) => (id === "egg" ? "fried-egg" : isCard(id) ? english.BY_SYM[id].pic : "");

  const TOP = 10; // layers
  const TRIES = 2; // a miss says it again; a second one shows it and adds no layer
  const SAY = 2; // words the child says after the game
  // fresh: how many of the ten may be new. cards: the choices. want: how many things a customer asks for at once.
  // The ten are all different at every level, as soon as the child knows enough words (TY, 2027-01-02:
  // 「動物重複率有點高」, 「漢堡冰淇淋也改」). Only 做小怪獸 has a rule of its own.
  const RULES = {
    1: { fresh: 5, cards: 2, want: 1 },
    2: { fresh: 5, cards: 3, want: 1 },
    3: { fresh: 5, cards: 4, want: 2 },
  };
  const ruleOf = (level) => RULES[Number(level)] || RULES[1];
  const AGAIN = 3; // of the last game in the next one, where there are too few words for ten others

  // Never side by side: close pictures, or words that sound close. Pairs of 學英文's own are in besides().
  const APART = ["lemon banana", "mango peach", "mango honey", "lemon kiwi", "milk white"];
  function besides(a, b, kind) {
    const apart = APART.concat((KINDS[kind] && KINDS[kind].apart) || []).map((pair) => pair.split(" "));
    if (a === b || apart.some((pair) => pair.includes(a) && pair.includes(b))) return false;
    return !isCard(a) || !isCard(b) || english.besides(a, b);
  }

  const LINES = {
    want: "我要",
    find: "我要找",
    and: "還有",
    rule: "聽聽看客人要什麼，選對了，就疊上去！",
    none: "沒關係，下次再一起疊。",
    ruleZoo: "聽聽看要找誰，選對了，牠就會跳上去！",
    fall: "哇，倒下來囉，好好玩！",
    ruleMonster: "聽聽看小怪獸要什麼，選對了，就會變出來！",
    dance: "小怪獸做好了，一起來跳舞！",
    danceTwo: "兩隻小怪獸做好了，一起來跳舞！",
    noneMonster: "沒關係，下次再一起做。",
  };
  const RULE_OF = { zoo: LINES.ruleZoo, monster: LINES.ruleMonster };
  const ruleLine = (game) => RULE_OF[game] || LINES.rule;
  const COUNT = ["", "一", "兩", "三", "四", "五", "六", "七", "八", "九", "十"];
  function endLine(n, game, two) {
    if (game === "monster") return !n ? LINES.noneMonster : two ? LINES.danceTwo : LINES.dance;
    if (!n) return LINES.none;
    if (game === "zoo") return `你疊了${COUNT[n]}隻動物，${n >= TOP ? "摘到星星了！" : n > 4 ? "好高喔！" : "好可愛喔！"}`;
    const what = game === "ice" ? `你疊了${COUNT[n]}球冰淇淋` : `你疊了${COUNT[n]}層漢堡`;
    return n >= TOP ? `${what}，大家一起來吃！` : `${what}，我要吃囉！`;
  }

  // Who comes to eat. At the burger stall nobody is there who could be the meat.
  const GUESTS = ["dog", "rabbit", "panda", "cat", "penguin", "bear", "monkey", "squirrel", "fox", "koala", "elephant", "giraffe", "hamster", "otter", "raccoon", "capybara", "sloth", "owl", "lion", "dino"];

  function shuffle(list, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // When a word was last wanted is kept in 學英文's list of js/played.js, as stack-cheese. An apple on a burger is not the
  // flavour: that one is burger-apple, so that a burger and an ice cream do not hold up each other's words.
  const playKey = (id, kind) => `${kind === "burger" && KINDS.flavor.ids.includes(id) ? "burger" : "stack"}-${id}`;
  const isMet = (id, met, times) => (isCard(id) ? met.includes(id) : played.when(times, playKey(id)) > 0);

  // Some of these words for 做小怪獸: new ones first, in the order of KINDS, then ones met before, those wanted lately last.
  function pickFrom(ids, n, most, met, times, rng) {
    const list = Array.isArray(met) ? met : [];
    const fresh = ids.filter((id) => !isMet(id, list, times));
    const old = ids.filter((id) => !fresh.includes(id));
    const order = played.order(old.map((id) => playKey(id)), times || {}, rng).map((key) => key.slice(playKey("").length));
    const nNew = Math.min(fresh.length, most, n);
    const words = fresh.slice(0, nNew).concat(order.slice(0, n - nNew));
    return { words, fresh: fresh.slice(0, nNew) };
  }

  // The words of one game: the odd foods of a burger and the usual ones by turns. Of each, new ones first, in the order
  // of KINDS, then ones met before: of those wanted longest ago (or never) twice as many as it takes, mixed, so that all
  // come round and no two games are alike. What the last game of this kind had (had, kept by js/app.js in
  // meta.englishStack) comes only when nothing else is left.
  // Of the animals a tower takes half, so with none of the last one the same two tens would come by turns for ever. Once
  // all are met, AGAIN of the last tower are in the next, beside the ones wanted longest ago: none waits for more than
  // two towers. Of the 15 flavours five come again each time; a game of the ten colours has them all.
  function pickWords(kind, level, met, times, rng, had, pet) {
    const rule = ruleOf(level);
    const list = Array.isArray(met) ? met : [];
    const { odd } = KINDS[kind];
    const own = KINDS[kind].game === "zoo" ? OUT_OF[pet] || pet : "";
    const ids = KINDS[kind].ids.filter((id) => id !== own);
    const last = had && Array.isArray(had[kind]) ? had[kind] : [];
    const sets = odd ? [odd, ids.filter((id) => !odd.includes(id))] : [ids];
    const need = TOP / sets.length;
    const since = (id) => (last.includes(id) ? Infinity : played.when(times, playKey(id, kind)));
    const parts = sets.map((some) => {
      const old = shuffle(some.filter((id) => isMet(id, list, times)), rng).sort((a, b) => (since(a) < since(b) ? -1 : since(a) > since(b) ? 1 : 0));
      const others = old.filter((id) => !last.includes(id));
      const few = old.length === some.length && others.length < need * 2;
      const ready = others.slice(0, few ? need - AGAIN : need * 2);
      const again = few ? old.filter((id) => last.includes(id)) : [];
      const rest = old.filter((id) => !ready.includes(id) && !again.includes(id));
      return { fresh: some.filter((id) => !old.includes(id)), old: shuffle(ready, rng).concat(again, rest) };
    });
    const words = [];
    const fresh = [];
    for (let turn = 0, none = 0; words.length < TOP && none < parts.length; turn += 1) {
      const part = parts[turn % parts.length];
      const isNew = fresh.length < rule.fresh && part.fresh.length > 0;
      const id = (isNew ? part.fresh : part.old).shift();
      if (id) words.push(id);
      if (isNew) fresh.push(id);
      none = id ? 0 : none + 1;
    }
    return { words, fresh };
  }

  // Ten wishes of these words: each comes as often as the others, and never twice in a row.
  function wishes(words, rng) {
    let out = [];
    while (out.length < TOP) {
      let next = shuffle(words, rng);
      if (out.length && next[0] === out[out.length - 1]) next = next.slice(1).concat(next[0]);
      out = out.concat(next);
    }
    return out.slice(0, TOP);
  }

  // The pictures to choose from. want: what the customer wants. The others are words of this game first, or before those
  // the ones in first.
  function cards(want, kind, words, n, rng, first) {
    const out = want.slice();
    shuffle(first || [], rng).concat(shuffle(words, rng), shuffle(KINDS[kind].ids, rng)).forEach((id) => {
      if (out.length < n && out.every((have) => besides(have, id, kind))) out.push(id);
    });
    return shuffle(out, rng);
  }

  // What is wanted together must be able to stand together too.
  function orders(list, size, kind) {
    if (size === 1) return list.map((id) => [id]);
    const left = list.slice();
    const out = [];
    while (left.length) {
      const first = left.shift();
      const at = left.findIndex((id) => besides(first, id, kind));
      if (at < 0) return null;
      out.push([first, left.splice(at, 1)[0]]);
    }
    return out;
  }

  const around = (fresh, asked, say) => fresh.map((id) => Object.assign({ type: "st-meet", id }, isCard(id) ? { sym: id } : {}))
    .concat(asked, [{ type: "st-end" }], say.map((sym) => ({ type: "say", sym })));

  // known: every word of this game the child knows. With ten different layers, what lies there is not wanted again. Beside
  // the right one stand others that could still come, or the child would not have to listen. Only when nothing else is
  // left (the last of the ten colours) is it one that lies there.
  function steps(kind, level, words, fresh, rng, known) {
    const rule = ruleOf(level);
    let asked = null;
    for (let i = 0; i < 40 && !asked; i += 1) asked = orders(wishes(words, rng), rule.want, kind);
    if (!asked) asked = wishes(words, rng).map((id) => [id]);
    const say = shuffle(words.filter(isCard), rng).slice(0, SAY);
    return around(fresh, asked.map((want, at) => {
      const open = known.filter((id) => !asked.slice(0, at).flat().includes(id) || asked.slice(at).flat().includes(id));
      return { type: "st-order", want, cards: cards(want, kind, words, rule.cards, rng, open) };
    }), say);
  }

  // A whole round of 學英文 with a game in it. saved: meta.englishStack. pet: the child's own, who asks in 動物疊羅漢 and 做小怪獸.
  function round(saved, level, met, times, rng, pet) {
    const count = Number(saved && saved.count) || 0;
    return game(TURNS[count % TURNS.length], saved, level, met, times, rng, pet);
  }

  // One round of this kind.
  function game(kind, saved, level, met, times, rng, pet) {
    const last = saved && saved.who;
    const own = KINDS[kind].game === "zoo" || KINDS[kind].game === "monster" ? pet : "";
    const who = (own ? [own] : []).concat(shuffle(GUESTS.filter((id) => id !== last && id !== own), rng)).slice(0, 5);
    if (kind === "monster") {
      const rand = typeof rng === "function" ? rng : Math.random;
      const made = monster.round(ruleOf(level) === RULES[1] ? 1 : Number(level), TOP, {
        pick: (ids, n, most) => pickFrom(ids, n, most, met, times, rng), shuffle: (list) => shuffle(list, rng), besides, rng: rand,
      });
      const say = shuffle(made.words.filter(isCard), rng).slice(0, SAY);
      return { kind, game: "monster", words: made.words, steps: around(made.fresh, made.steps, say), who, looks: made.looks, syms: made.words.filter(isCard), say };
    }
    const { words, fresh } = pickWords(kind, level, met, times, rng, saved && saved.had, pet);
    const known = KINDS[kind].ids.filter((id) => words.includes(id) || (isMet(id, met || [], times) && (KINDS[kind].game !== "zoo" || id !== (OUT_OF[pet] || pet))));
    const all = steps(kind, level, words, fresh, rng, known);
    return { kind, game: KINDS[kind].game, words, steps: all, who, syms: words.filter(isCard), say: all.filter((step) => step.type === "say").map((step) => step.sym) };
  }

  // Every second round of 學英文 is a game, the first one too.
  const turn = (saved) => !(saved && saved.last === "stack");

  // A game left halfway is kept for the day with the whole round, as 蓋房子 is.
  function canResume(saved, today, level) {
    const old = saved && saved.round;
    const inGame = (id) => monster.words(id).every((word) => KINDS[old.kind].ids.includes(word));
    return Boolean(old && old.day === today && old.level === level && KINDS[old.kind] && Array.isArray(old.steps) && old.at >= 0 && old.at < old.steps.length
      && Array.isArray(old.layers) && old.layers.length <= TOP && old.layers.every(inGame)
      && Array.isArray(old.who) && old.who.length === 5 && old.who.every((id) => typeof id === "string" && /^[a-z0-9-]+$/.test(id)) && Array.isArray(old.words)
      && (old.kind !== "monster" || (Array.isArray(old.looks) && old.looks.length > 0 && old.looks.every(monster.isLook) && old.steps.every((step) => step.type !== "st-order" || old.looks[step.m])))
      && old.steps.every((step) => step && (step.type === "st-end" || (step.type === "say" && isCard(step.sym)) || (step.type === "st-meet" && IDS.includes(step.id))
        || (step.type === "st-order" && [step.want, step.cards].every((list) => Array.isArray(list) && list.length && list.every(inGame))))));
  }

  const isStep = (step) => Boolean(step) && /^st-/.test(step.type);
  const line = (id) => english.letterLine(wordOf(id));
  const keysOf = (id) => monster.words(id);
  const join = (ids) => ids.flatMap((id, index) => (index ? [LINES.and, line(id)] : [line(id)]));
  // 「我要 cheese，還有 egg。」: what is still wanted.
  const askLines = (left, game) => [game === "zoo" ? LINES.find : LINES.want].concat(join(left));
  // 「起司是 cheese」, as in 學英文. An order never has the Chinese in it: that is what the child has to know.
  // 「yellow tail」 word by word: 「黃色是 yellow，尾巴是 tail」.
  const named = (id) => monster.words(id).flatMap((word) => [english.isLine(zhOf(word)), line(word)]);
  const meetLines = (id) => named(id).concat(english.LINES.repeat, line(id));
  // After a right one: the word once more, and what is still to come.
  const rightLines = (id, left) => [line(id)].concat(left.length ? [LINES.and].concat(join(left)) : []);
  const missLines = (id, left, game) => named(id).concat(askLines(left, game));
  const showLines = (left) => left.flatMap((id) => [line(id), english.LINES.here].concat(named(id)));

  function lines() {
    const out = Object.values(LINES).concat(IDS.filter((id) => !isCard(id)).map((id) => named(id)[0]));
    ["burger", "ice", "zoo"].forEach((game) => { for (let n = 1; n <= TOP; n += 1) out.push(endLine(n, game)); });
    return out;
  }

  // Every colour with every part that has one of its own: what Jenny says at 困難.
  const PHRASES = monster.COLORS.flatMap((color) => monster.PARTS.filter((part) => !monster.FACE.includes(part)).map((part) => `${color} ${part}`));

  return {
    PHRASES, keysOf, ruleLine, monster,
    KINDS, TURNS, IDS, TOP, TRIES, SAY, RULES, LINES, GUESTS, wordOf, zhOf, picOf, isCard, besides, playKey, pickWords, wishes, cards, steps, round, game,
    turn, canResume, isStep, line, named, askLines, meetLines, rightLines, missLines, showLines, endLine, lines,
  };
});
