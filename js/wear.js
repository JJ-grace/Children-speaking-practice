(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.wear = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 打扮: what a pet can wear (TY, 2026-12-28: 「這區我覺得很弱 穿戴效果也不好」, picked the drawings with
  // 「照這樣做」). 16 things, four for each place: head, face, neck, back. One thing in a place, so a hat, a
  // scarf and a cape go together. The drawings and where they sit on each pet are in js/wear-art.js.
  //
  // from: "treasure" comes out of the day's treasure box, "capsule" out of the 扭蛋機 (js/capsule.js puts
  // them in, with tier and weight).
  const SLOTS = ["head", "face", "neck", "back"];
  const items = [
    { id: "w-crown", slot: "head", name: "皇冠", from: "treasure" },
    { id: "w-fire", slot: "head", name: "消防帽", from: "capsule", tier: "common", weight: 8 },
    { id: "w-knit", slot: "head", name: "毛球帽", from: "capsule", tier: "common", weight: 8 },
    { id: "w-straw", slot: "head", name: "小花草帽", from: "treasure" },
    { id: "w-round", slot: "face", name: "紅眼鏡", from: "treasure" },
    { id: "w-star", slot: "face", name: "星星眼鏡", from: "capsule", tier: "common", weight: 8 },
    { id: "w-dive", slot: "face", name: "潛水鏡", from: "capsule", tier: "rare", weight: 4 },
    { id: "w-hero", slot: "face", name: "英雄眼罩", from: "capsule", tier: "rare", weight: 4 },
    { id: "w-scarf", slot: "neck", name: "紅圍巾", from: "treasure" },
    { id: "w-bow", slot: "neck", name: "大蝴蝶結", from: "capsule", tier: "common", weight: 8 },
    { id: "w-bell", slot: "neck", name: "小鈴鐺", from: "treasure" },
    { id: "w-medal", slot: "neck", name: "金牌", from: "capsule", tier: "rare", weight: 4 },
    { id: "w-cape", slot: "back", name: "星星披風", from: "treasure" },
    { id: "w-wings", slot: "back", name: "蝴蝶翅膀", from: "capsule", tier: "common", weight: 8 },
    { id: "w-rocket", slot: "back", name: "火箭背包", from: "capsule", tier: "special", weight: 1 },
    { id: "w-bag", slot: "back", name: "小書包", from: "capsule", tier: "special", weight: 1 },
  ];

  // The ten emoji clothes and the four 扭蛋 background colours are gone (TY, 2026-12-28: 「已經拿到的砍掉
  // 也沒關係」). A child who had one has a new thing for it. It is worked out each time from the old list and
  // never written back, so a phone with an older version can only add new things, not bring old ones back.
  const OLD = {
    scarf: "w-scarf", hat: "w-crown", bow: "w-bow", cape: "w-cape",
    "cap-beret": "w-fire", "cap-ribbon": "w-bell", "cap-sprout": "w-straw", "cap-cloud": "w-knit", "cap-star": "w-star", "cap-hood": "w-dive",
    "room-sunny": "w-round", "room-flower": "w-wings", "room-night": "w-hero", "room-shop": "w-medal",
  };

  const own = (box, key) => Object.prototype.hasOwnProperty.call(box, key);
  const byId = (id) => items.find((item) => item.id === id) || null;

  // The ids this child has.
  function owned(rewards) {
    const r = rewards || {};
    const out = new Set();
    [].concat(r.ownedOutfits || [], r.capsules || []).forEach((id) => {
      const now = own(OLD, id) ? OLD[id] : id;
      if (byId(now)) out.add(now);
    });
    return out;
  }

  // Each pet keeps its own clothes. who: "me" is the first friend, the others go by their egg.
  // Kept in rewards.wear, one entry for each pet and place ("me.head": "w-crown"), "" when it was
  // taken off, so 家庭同步 puts two phones together place by place.
  const keyOf = (who, slot) => `${who || "me"}.${slot}`;

  // What this pet has on: { head: "w-crown", … }. The first friend starts with what it wore before.
  function on(rewards, who) {
    const box = (rewards && rewards.wear) || {};
    const out = {};
    SLOTS.forEach((slot) => {
      const key = keyOf(who, slot);
      const before = rewards && !who && own(OLD, rewards.outfit) ? OLD[rewards.outfit] : "";
      const item = byId(own(box, key) ? box[key] : before);
      if (item && item.slot === slot) out[slot] = item.id;
    });
    return out;
  }

  // Put a thing on, or take it off when the pet has it on. result.did: "on" | "off" | "none".
  function tap(rewards, who, id) {
    const item = byId(id);
    if (!item || !owned(rewards).has(id)) return { did: "none", rewards };
    const off = on(rewards, who)[item.slot] === id;
    const wear = Object.assign({}, rewards.wear || {}, { [keyOf(who, item.slot)]: off ? "" : id });
    return { did: off ? "off" : "on", rewards: Object.assign({}, rewards, { wear }), item };
  }

  // The things of the treasure box this child does not have yet.
  function treasures(rewards) {
    const have = owned(rewards);
    return items.filter((item) => item.from === "treasure" && !have.has(item.id));
  }

  const lines = { dress: "這裡有帽子和衣服。按一下，就穿上去。" };

  // The pet's clothes say their name when they go on. 「你拿到…了！」 of the 扭蛋機 comes with js/capsule.js.
  function allLines() { return Object.values(lines).concat(items.map((item) => item.name)); }

  return { SLOTS, items, lines, OLD, byId, owned, on, tap, treasures, allLines };
});
