(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.taigiGames = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The games inside a round of 學台語 (夜市小老闆, js/taigi-market.js): when one comes, which one, and where in the round.
  // A game is one step of the round that runs itself, or a whole round of its own (動物疊羅漢, js/taigi-tower.js). js/app.js lists them in TW_GAMES, in the order in which a child meets them.
  //
  // box: meta.taigiGames = { n: rounds so far that could have had a game, <id>: the round in which that game was last there }.
  // Somebody plays on two phones: whichever box is kept, at worst a game comes one round sooner or later.
  const EVERY = 2; // every second round has a game

  const clean = (box) => Object.fromEntries(Object.entries(box && typeof box === "object" && !Array.isArray(box) ? box : {}).filter(([, v]) => Number.isInteger(v) && v >= 0));

  // ids: the games there are words for now. knows(id): the child has played it to its end. Gives an id, or "".
  // A game the child never played comes in the very next round; otherwise the one that was away longest. Of two that are
  // new also the one that was away longest, so that one left halfway does not keep the other away.
  function pick(box, ids, knows) {
    const now = clean(box);
    const last = (id) => (now[id] === undefined ? -1 : now[id]);
    const longest = (some) => some.reduce((best, id) => (last(id) < last(best) ? id : best));
    const fresh = ids.filter((id) => !knows(id));
    if (fresh.length) return longest(fresh);
    const latest = Math.max(-1, ...Object.keys(now).filter((id) => id !== "n").map(last));
    if (!ids.length || (latest >= 0 && (now.n || 0) + 1 - latest < EVERY)) return "";
    return longest(ids);
  }
  // The box after the round that was just opened, with the game that is in it ("": none).
  function after(box, id) {
    const now = clean(box);
    const n = (now.n || 0) + 1;
    return Object.assign({}, now, { n }, id ? { [id]: n } : {});
  }

  // The round with the game in it: it takes the place of one question to find and one to say, of two cards, so the round
  // does not get longer and every card is still asked. asks: the words the game asks; such a card is rather found there.
  // fresh, new to the child: it comes right after the cards were shown.
  function into(steps, game, asks, fresh, rng) {
    const finds = steps.filter((one) => one.type === "find");
    const find = finds.find((one) => (asks || []).includes(one.key)) || finds[0];
    const say = steps.find((one) => one.type === "say" && (!find || one.key !== find.key));
    const left = steps.filter((one) => one !== find && one !== say);
    const from = left.findIndex((one) => one.type !== "meet");
    const to = left.findIndex((one) => one.type === "say");
    const rand = typeof rng === "function" ? rng : Math.random;
    const at = fresh ? from : from + 1 + Math.floor(rand() * Math.max(1, to - from));
    return left.slice(0, at).concat(game, left.slice(at));
  }

  return { EVERY, pick, after, into };
});
