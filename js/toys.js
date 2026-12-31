(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.toys = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The toys of the 扭蛋機 (TY, 2026-12-28: 「重新設計扭蛋的圖片 動畫 和 出來的東西」, picked the drawings with
  // 「好，照圖做」). They only come out of the machine, never out of the shop, and they do something: the pet
  // comes and plays (js/toy-play.js). Each belongs to one place, two for each place. With the 20 clothes of
  // js/wear.js that are 44 things.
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
    { id: "t-pool", art: "pool", room: "home", name: "球池", stars: 1 },
    { id: "t-chick", art: "chick", room: "yard", name: "發條小雞", stars: 1 },
    { id: "t-surf", art: "surf", room: "beach", name: "海浪機", stars: 2 },
    { id: "t-log", art: "log", room: "forest", name: "滾木頭", stars: 1 },
    { id: "t-moto", art: "moto", room: "snow", name: "雪地摩托車", stars: 2 },
    { id: "t-shell", art: "shell", room: "sea", name: "唱歌貝殼", stars: 2, sound: "sing" },
    { id: "t-disco", art: "disco", room: "space", name: "跳舞燈", stars: 2 },
    { id: "t-jelly", art: "jelly", room: "candy", name: "抖抖果凍", stars: 1 },
    { id: "t-bump", art: "bump", room: "fair", name: "碰碰車", stars: 2 },
    { id: "t-cannon", art: "cannon", room: "castle", name: "彩帶砲", stars: 3, sound: "bang" },
    { id: "t-rex", art: "rex", room: "valley", name: "暴龍跑跑", stars: 1 },
    { id: "t-lift", art: "lift", room: "valley", name: "長頸龍電梯", stars: 2 },
    { id: "t-ride", art: "ride", room: "market", name: "搖搖車", stars: 1 },
    { id: "t-lantern", art: "lantern", room: "market", name: "走馬燈", stars: 2 },
  ];

  const byId = (id) => items.find((item) => item.id === id) || null;

  // The toys this child has, in the order above. They are kept with the clothes in rewards.capsules.
  function owned(rewards) {
    const have = new Set((rewards && rewards.capsules) || []);
    return items.filter((item) => have.has(item.id));
  }

  // Which toy stands out in a place: rewards.toyAt, by place, the id of the toy or "none" when the child put
  // it away. A place that is not in it has its first toy out. One at a time, in the middle.
  function inRoom(rewards, room) {
    return owned(rewards).filter((item) => item.room === room);
  }

  function out(rewards, room) {
    const list = inRoom(rewards, room);
    const at = ((rewards && rewards.toyAt) || {})[room];
    if (at === "none") return null;
    return list.find((item) => item.id === at) || list[0] || null;
  }

  // What the capsule button of a place does next: the other toys one by one, then nothing out, then the first.
  function next(rewards, room) {
    const list = inRoom(rewards, room);
    const now = out(rewards, room);
    return now ? list[list.indexOf(now) + 1] || null : list[0] || null;
  }

  function putOut(rewards, room, item) {
    return Object.assign({}, rewards, { toyAt: Object.assign({}, rewards.toyAt, { [room]: item ? item.id : "none" }) });
  }

  return { items, byId, owned, inRoom, out, next, putOut };
});
