(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.toys = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The toys of the 扭蛋機 (TY, 2026-12-28: 「重新設計扭蛋的圖片 動畫 和 出來的東西」, picked the drawings with
  // 「好，照圖做」). They only come out of the machine, never out of the shop, and they do something: the pet
  // comes and plays (js/toy-play.js). Each belongs to one place, 40 things in all are planned with the
  // clothes of js/wear.js: 20 toys, two for each place, and 20 clothes. This is the first toy of each place.
  // room: the place of js/capsule.js it stands in. It is only in the machine once that place is open, so a
  // child never gets a toy without a place for it. stars: how rare, 1 to 3, as for the eggs.
  const items = [
    { id: "t-tramp", art: "tramp", room: "home", name: "彈跳床", stars: 1 },
    { id: "t-bubble", art: "bubble", room: "yard", name: "泡泡機", stars: 1 },
    { id: "t-whale", art: "whale", room: "beach", name: "噴水鯨魚", stars: 1 },
    { id: "t-fly", art: "fly", room: "forest", name: "螢火蟲罐", stars: 2 },
    { id: "t-snow", art: "snow", room: "snow", name: "造雪機", stars: 1 },
    { id: "t-horse", art: "horse", room: "sea", name: "海馬搖搖", stars: 1 },
    { id: "t-floaty", art: "floaty", room: "space", name: "飄飄機", stars: 2 },
    { id: "t-candy", art: "candy", room: "candy", name: "糖果雨機", stars: 1 },
    { id: "t-balloon", art: "balloon", room: "fair", name: "熱氣球", stars: 2 },
    { id: "t-hat", art: "hat", room: "castle", name: "魔術帽", stars: 3 },
  ];

  const byId = (id) => items.find((item) => item.id === id) || null;

  // The toys this child has, in the order above. They are kept with the clothes in rewards.capsules.
  function owned(rewards) {
    const have = new Set((rewards && rewards.capsules) || []);
    return items.filter((item) => have.has(item.id));
  }

  return { items, byId, owned };
});
