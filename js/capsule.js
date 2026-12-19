(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.capsule = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const SPIN_COST = 20;
  const REFUND = 8;
  const PLAY_LIMITS = [3, 5, 10, 0];

  const items = [
    { id: "cap-beret", kind: "hat", name: "圓圓帽", emoji: "🎩", tier: "common", weight: 8 },
    { id: "cap-ribbon", kind: "hat", name: "小蝴蝶結", emoji: "🎀", tier: "common", weight: 8 },
    { id: "cap-sprout", kind: "hat", name: "小芽芽", emoji: "🌱", tier: "common", weight: 8 },
    { id: "cap-cloud", kind: "hat", name: "雲朵帽", emoji: "☁️", tier: "rare", weight: 4 },
    { id: "cap-star", kind: "hat", name: "星星帽", emoji: "⭐", tier: "rare", weight: 4 },
    { id: "cap-hood", kind: "hat", name: "果凍兜帽", emoji: "🫧", tier: "special", weight: 1 },
    { id: "room-sunny", kind: "decor", name: "暖暖窗", emoji: "🌤️", tier: "common", weight: 8 },
    { id: "room-flower", kind: "decor", name: "花草地", emoji: "🌸", tier: "common", weight: 8 },
    { id: "room-night", kind: "decor", name: "小夜燈", emoji: "🌙", tier: "rare", weight: 4 },
    { id: "room-shop", kind: "decor", name: "小店櫃", emoji: "🏪", tier: "special", weight: 1 },
    { id: "st-bao", kind: "sticker", name: "水餃貼紙", emoji: "🥟", tier: "common", weight: 8 },
    { id: "st-bike", kind: "sticker", name: "腳踏車貼紙", emoji: "🚲", tier: "common", weight: 8 },
    { id: "st-mango", kind: "sticker", name: "芒果貼紙", emoji: "🥭", tier: "common", weight: 8 },
    { id: "st-moon", kind: "sticker", name: "月亮貼紙", emoji: "🌕", tier: "rare", weight: 4 },
    { id: "st-tiger", kind: "sticker", name: "石虎貼紙", emoji: "🐆", tier: "rare", weight: 4 },
    { id: "st-capsule", kind: "sticker", name: "扭蛋貼紙", emoji: "🥚", tier: "special", weight: 1 },
  ];

  const shop = [
    { id: "shop-apple", kind: "food", ref: "apple", name: "蘋果", emoji: "🍎", price: 8 },
    { id: "shop-bun", kind: "food", ref: "bun", name: "水餃", emoji: "🥟", price: 8 },
    { id: "shop-mango", kind: "food", ref: "mango", name: "芒果", emoji: "🥭", price: 10 },
  ];

  // Things to decorate the friend's room. Each sits in one fixed spot of the room, so a
  // child only taps to put it up or away; no dragging.
  const SPOTS = [
    { id: "wall", name: "牆壁" },
    { id: "window", name: "窗戶" },
    { id: "hang", name: "牆上" },
    { id: "ceiling", name: "天花板" },
    { id: "left", name: "左邊" },
    { id: "right", name: "右邊" },
    { id: "rug", name: "地毯" },
    { id: "toy", name: "小玩具" },
  ];

  const furniture = [
    { id: "f-wall-dots", spot: "wall", art: "wall-dots", name: "粉色點點", price: 30 },
    { id: "f-wall-stripes", spot: "wall", art: "wall-stripes", name: "薄荷條紋", price: 30 },
    { id: "f-wall-stars", spot: "wall", art: "wall-stars", name: "夜空星星", price: 40 },
    { id: "f-curtain-pink", spot: "window", art: "curtain-pink", name: "粉紅窗簾", price: 20 },
    { id: "f-curtain-yellow", spot: "window", art: "curtain-yellow", name: "黃點窗簾", price: 20 },
    { id: "f-frame", spot: "hang", art: "frame", name: "小相框", price: 15 },
    { id: "f-clock", spot: "hang", art: "clock", name: "時鐘", price: 20 },
    { id: "f-bunting", spot: "hang", art: "bunting", name: "彩色小旗", price: 20 },
    { id: "f-mobile", spot: "ceiling", art: "mobile", name: "星星吊飾", price: 15 },
    { id: "f-balloons", spot: "ceiling", art: "balloons", name: "氣球", price: 15 },
    { id: "f-pendant", spot: "ceiling", art: "pendant", name: "小吊燈", price: 25 },
    { id: "f-shelf", spot: "left", art: "shelf", name: "小書櫃", price: 25 },
    { id: "f-toybox", spot: "left", art: "toybox", name: "玩具箱", price: 20 },
    { id: "f-tent", spot: "left", art: "tent", name: "小帳篷", price: 35 },
    { id: "f-sofa", spot: "right", art: "sofa", name: "小沙發", price: 35 },
    { id: "f-lamp", spot: "right", art: "lamp", name: "小檯燈", price: 20 },
    { id: "f-bed", spot: "right", art: "bed", name: "小床", price: 40 },
    { id: "f-piano", spot: "right", art: "piano", name: "小鋼琴", price: 40 },
    { id: "f-rainbow", spot: "rug", art: "rainbow", name: "彩虹地毯", price: 30 },
    { id: "f-cloudrug", spot: "rug", art: "cloudrug", name: "雲朵地毯", price: 30 },
    { id: "f-grassrug", spot: "rug", art: "grassrug", name: "草地地毯", price: 25 },
    { id: "f-ball", spot: "toy", art: "ball", name: "小皮球", price: 10 },
    { id: "f-blocks", spot: "toy", art: "blocks", name: "積木", price: 15 },
    { id: "f-teddy", spot: "toy", art: "teddy", name: "小熊", price: 20 },
  ];

  function furnitureById(id) {
    return furniture.find((item) => item.id === id) || null;
  }

  // Tap on a thing in the shop: buy it and put it up, or (once owned) put it up / away for free.
  //   result.did: "bought" | "placed" | "removed" | "short" | "unknown"
  function tapFurniture(rewards, id) {
    const item = furnitureById(id);
    if (!item) return { did: "unknown", rewards };
    const owned = Array.isArray(rewards.furniture) ? rewards.furniture : [];
    const placed = Object.assign({}, rewards.placed || {});
    if (owned.includes(id)) {
      if (placed[item.spot] === id) {
        delete placed[item.spot];
        return { did: "removed", rewards: Object.assign({}, rewards, { placed }), item };
      }
      placed[item.spot] = id;
      return { did: "placed", rewards: Object.assign({}, rewards, { placed }), item };
    }
    const paid = spend(rewards, item.price);
    if (!paid.ok) return { did: "short", rewards, short: paid.short, item };
    placed[item.spot] = id;
    return { did: "bought", rewards: Object.assign({}, paid.rewards, { furniture: owned.concat(id), placed }), item };
  }

  // What stands in each spot right now: spot id -> furniture item.
  function roomSetup(rewards) {
    const out = {};
    const placed = (rewards && rewards.placed) || {};
    const owned = (rewards && rewards.furniture) || [];
    SPOTS.forEach((spot) => {
      const item = furnitureById(placed[spot.id]);
      if (item && item.spot === spot.id && owned.includes(item.id)) out[spot.id] = item;
    });
    return out;
  }

  function coinsFor(level, attempts, effortGiven) {
    if (level === "got-it" && !(Number(attempts) > 0)) return 3;
    if (level === "got-it") return 2;
    if ((level === "try" || level === "close" || level === "none") && (Number(effortGiven) || 0) < 2) return 1;
    return 0;
  }

  function credit(rewards, amount) {
    const add = Math.max(0, Number(amount) || 0);
    const next = Object.assign({}, rewards);
    next.coins = (Number(next.coins) || 0) + add;
    next.coinsEarned = (Number(next.coinsEarned) || 0) + add;
    return { rewards: next, added: add };
  }

  function spend(rewards, price) {
    const cost = Math.max(0, Number(price) || 0);
    const have = Number(rewards.coins) || 0;
    if (have < cost) return { ok: false, rewards, short: cost - have };
    const next = Object.assign({}, rewards, {
      coins: have - cost,
      coinsSpent: (Number(rewards.coinsSpent) || 0) + cost,
    });
    return { ok: true, rewards: next };
  }

  function playGate(rewards, date, taskStarted, limit) {
    const cap = PLAY_LIMITS.includes(limit) ? limit : 5;
    const plays = rewards && rewards.gameDate === date ? (Number(rewards.gamePlays) || 0) : 0;
    if (!taskStarted) return { ok: false, reason: "task", plays, limit: cap };
    if (cap > 0 && plays >= cap) return { ok: false, reason: "limit", plays, limit: cap };
    return { ok: true, plays, limit: cap };
  }

  function pickItem(rng) {
    const roll = (typeof rng === "function" ? rng() : Math.random()) * items.reduce((sum, item) => sum + item.weight, 0);
    let cursor = 0;
    for (let i = 0; i < items.length; i += 1) {
      cursor += items[i].weight;
      if (roll < cursor) return items[i];
    }
    return items[items.length - 1];
  }

  function openCapsule(owned, rng) {
    const item = pickItem(rng);
    const have = Array.isArray(owned) ? owned : [];
    const duplicate = have.includes(item.id);
    return {
      item,
      duplicate,
      refund: duplicate ? REFUND : 0,
      owned: duplicate ? have.slice() : have.concat(item.id),
    };
  }

  function byId(id) {
    return items.find((item) => item.id === id) || shop.find((item) => item.id === id) || null;
  }

  return {
    SPIN_COST,
    REFUND,
    PLAY_LIMITS,
    DAY_BONUS: 8,
    items,
    shop,
    SPOTS,
    furniture,
    furnitureById,
    tapFurniture,
    roomSetup,
    coinsFor,
    credit,
    spend,
    playGate,
    pickItem,
    openCapsule,
    byId,
  };
});
