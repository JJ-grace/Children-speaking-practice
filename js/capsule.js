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
    { id: "st-bao", kind: "sticker", name: "包子貼紙", emoji: "🥟", tier: "common", weight: 8 },
    { id: "st-bike", kind: "sticker", name: "腳踏車貼紙", emoji: "🚲", tier: "common", weight: 8 },
    { id: "st-mango", kind: "sticker", name: "芒果貼紙", emoji: "🥭", tier: "common", weight: 8 },
    { id: "st-moon", kind: "sticker", name: "月亮貼紙", emoji: "🌕", tier: "rare", weight: 4 },
    { id: "st-tiger", kind: "sticker", name: "石虎貼紙", emoji: "🐆", tier: "rare", weight: 4 },
    { id: "st-capsule", kind: "sticker", name: "扭蛋貼紙", emoji: "🥚", tier: "special", weight: 1 },
  ];

  const shop = [
    { id: "shop-apple", kind: "food", ref: "apple", name: "蘋果", emoji: "🍎", price: 8 },
    { id: "shop-bun", kind: "food", ref: "bun", name: "包子", emoji: "🥟", price: 8 },
    { id: "shop-mango", kind: "food", ref: "mango", name: "芒果", emoji: "🥭", price: 10 },
  ];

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
    coinsFor,
    credit,
    spend,
    playGate,
    pickItem,
    openCapsule,
    byId,
  };
});
