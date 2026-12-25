(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = factory(node ? require("./capsule.js") : root.BOBO.capsule);
  if (node) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.gifts = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (capsule) {
  // 吃飽的寵物會送金幣或裝飾品給主人 (TY, 2026-12-25). Three hearts make one gift. Most are COINS
  // coins; one in every four is a small thing for the friend's home that the child does not have
  // yet. Only the small things (SMALL coins or less in the shop) are given, so the big furniture
  // stays worth saving for, and nothing from the 扭蛋機 is given.
  //
  // Food comes from small tasks: about 8 a day with both extra rounds, so 2 or 3 gifts a day.
  //
  // Kept in rewards (and in 家庭同步), by pet: "me" is the first friend, the others go by their egg.
  //   giftMade   how many gifts the pet has given (each phone adds its own)
  //   giftOpen   how many were opened (the larger number of two phones)
  //   giftCoins  all the coins that came out of them (the larger number, counted once)
  // The n-th gift of a pet always holds the same thing for the same child, so if two phones open
  // it before they meet, it is still one gift.
  const COINS = 5;
  const EVERY = 4;
  const SMALL = 15;

  const lines = {
    give: "我吃飽了，這個送你！",
    wait: "我有禮物要送你！",
    coins: "送你五個金幣！",
  };

  function keyOf(egg) { return egg || "me"; }
  function count(rewards, box, egg) {
    return Math.max(0, Math.floor(Number(((rewards && rewards[box]) || {})[keyOf(egg)]) || 0));
  }
  function put(rewards, box, egg, n) {
    return Object.assign({}, rewards[box] || {}, { [keyOf(egg)]: n });
  }

  // Gifts this pet has given that are not opened yet.
  function pending(rewards, egg) {
    return Math.max(0, count(rewards, "giftMade", egg) - count(rewards, "giftOpen", egg));
  }

  function make(rewards, egg) {
    return Object.assign({}, rewards, { giftMade: put(rewards, "giftMade", egg, count(rewards, "giftMade", egg) + 1) });
  }

  // 0 to 1, always the same for the same text.
  function roll(text) {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Small things the child does not have, for places that are open: the pet's own place first.
  function pool(rewards, place) {
    const owned = new Set((rewards && rewards.furniture) || []);
    const list = capsule.furniture.filter((item) => item.price <= SMALL && !owned.has(item.id)
      && capsule.roomOpen(rewards, capsule.spotById(item.spot).room));
    const own = list.filter((item) => capsule.spotById(item.spot).room === place);
    return own.length ? own : list;
  }

  // Open one gift. Everything is in the rewards that come back; save them at once.
  //   opts: { egg, place, seed (the child) }
  //   result.did: "coins" | "thing" | "none". result.shown: the thing went up in an empty spot.
  function open(rewards, opts) {
    const o = opts || {};
    if (!pending(rewards, o.egg)) return { did: "none", rewards };
    const n = count(rewards, "giftOpen", o.egg) + 1;
    const next = Object.assign({}, rewards, { giftOpen: put(rewards, "giftOpen", o.egg, n) });
    // One of every EVERY gifts is a thing, at a place in the four that nobody can guess, so a
    // child never waits long for one.
    const seed = `${o.seed || ""}|${keyOf(o.egg)}`;
    const four = Math.floor((n - 1) / EVERY);
    const isThing = (n - 1) % EVERY === Math.floor(roll(`${seed}|four${four}`) * EVERY);
    const things = isThing ? pool(rewards, o.place) : [];
    if (things.length) {
      const item = things[Math.floor(roll(`${seed}|thing${n}`) * things.length)];
      next.furniture = (Array.isArray(rewards.furniture) ? rewards.furniture : []).concat(item.id);
      const shown = !capsule.roomSetup(rewards)[item.spot];
      if (shown) next.placed = Object.assign({}, rewards.placed || {}, { [item.spot]: item.id });
      return { did: "thing", rewards: next, item, shown, room: capsule.spotById(item.spot).room };
    }
    next.giftCoins = put(rewards, "giftCoins", o.egg, count(rewards, "giftCoins", o.egg) + COINS);
    return { did: "coins", rewards: capsule.credit(next, COINS).rewards, coins: COINS };
  }

  function thingLine(item) { return `你拿到${item.name}了！`; }

  function allLines() {
    return Object.values(lines).concat(capsule.furniture.filter((item) => item.price <= SMALL).map(thingLine));
  }

  return { COINS, EVERY, SMALL, lines, pending, make, pool, open, thingLine, allLines };
});
