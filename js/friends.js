(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.friends = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 寵物圖鑑 (TY, 2026-12-28: 「我比較想要像是寶可夢圖鑑的感覺」): every friend an egg can give, with its own
  // number and the place it lives in: sixty, five in each of twelve places (list: docs/pet-guide.md).
  //
  //   no      number in the guide. 001–005 房間, 006–010 院子, 011–015 海邊, 016–020 森林, 021–025 雪地,
  //           026–030 海底, 031–035 太空, 036–040 糖果屋, 041–045 遊樂園, 046–050 城堡, 051–055 恐龍谷, 056–060 夜市
  //   stars   how rare it is: 1, 2 or 3 (js/eggs.js has the odds)
  //   call    what it says in the guide; food: one of the foods in js/pets.js
  //   old     known to app versions from before the guide (js/eggs.js, hatch)
  //
  // What a new friend needs: docs/pet-guide.md.
  const PLACES = [
    { id: "home", name: "房間" }, { id: "yard", name: "院子" }, { id: "beach", name: "海邊" }, { id: "forest", name: "森林" },
    { id: "snow", name: "雪地" }, { id: "sea", name: "海底" }, { id: "space", name: "太空" }, { id: "candy", name: "糖果屋" },
    { id: "fair", name: "遊樂園" }, { id: "castle", name: "城堡" }, { id: "valley", name: "恐龍谷" },
    { id: "market", name: "夜市" },
  ];
  const PER_PLACE = 5;

  const FRIENDS = [
    { no: 1, id: "cat", name: "小貓", stars: 1, call: "喵喵！", food: "bun", old: true },
    { no: 2, id: "pig", name: "枕頭豬", stars: 1, call: "噗噗！", food: "apple" },
    { no: 3, id: "chick", name: "鬧鐘雞", stars: 1, call: "鈴鈴鈴！", food: "berry" },
    { no: 4, id: "snake", name: "襪子蛇", stars: 2, call: "嘶嘶！", food: "meatball" },
    { no: 5, id: "elephant", name: "棉被象", stars: 2, call: "叭叭！", food: "banana" },
    { no: 6, id: "bobo", name: "小鳥", stars: 1, call: "啾啾！", food: "banana", old: true },
    { no: 7, id: "dog", name: "小狗", stars: 1, call: "汪汪！", food: "meatball", old: true },
    { no: 8, id: "rabbit", name: "小兔子", stars: 1, call: "蹦蹦蹦！", food: "apple", old: true },
    { no: 9, id: "snail", name: "花盆蝸牛", stars: 2, call: "慢慢慢！", food: "melon" },
    { no: 10, id: "butterfly", name: "彩虹蝶", stars: 3, call: "閃閃閃！", food: "mango" },
    { no: 11, id: "crab", name: "水桶蟹", stars: 1, call: "喀喀喀！", food: "apple" },
    { no: 12, id: "turtle", name: "球球龜", stars: 1, call: "咚咚咚！", food: "melon" },
    { no: 13, id: "duck", name: "游泳鴨", stars: 1, call: "呱呱！", food: "mango" },
    { no: 14, id: "monkey", name: "椰子猴", stars: 2, call: "吱吱！", food: "banana" },
    { no: 15, id: "star", name: "海星星", stars: 3, call: "叮叮叮！", food: "berry" },
    { no: 16, id: "panda", name: "熊貓寶寶", stars: 1, call: "喀滋喀滋！", food: "melon", old: true },
    { no: 17, id: "leopard", name: "小石虎", stars: 1, call: "嗷嗚！", food: "meatball", old: true },
    { no: 18, id: "squirrel", name: "松果鼠", stars: 1, call: "啃啃啃！", food: "berry" },
    { no: 19, id: "deer", name: "香菇鹿", stars: 2, call: "呦呦！", food: "apple" },
    { no: 20, id: "owl", name: "小貓頭鷹", stars: 2, call: "咕咕！", food: "berry", old: true },
    { no: 21, id: "sheep", name: "雲朵羊", stars: 1, call: "咩咩！", food: "melon" },
    { no: 22, id: "bear", name: "冰棒熊", stars: 1, call: "涼涼涼！", food: "pineapple" },
    { no: 23, id: "fox", name: "圍巾狐狸", stars: 1, call: "暖呼呼！", food: "meatball" },
    { no: 24, id: "hamster", name: "雪球鼠", stars: 2, call: "滾呀滾！", food: "bun" },
    { no: 25, id: "penguin", name: "小企鵝", stars: 2, call: "嘎嘎！", food: "pineapple", old: true },
    { no: 26, id: "fish", name: "泡泡魚", stars: 1, call: "咕嘟咕嘟！", food: "berry" },
    { no: 27, id: "ray", name: "飛毯魚", stars: 1, call: "飛呀飛！", food: "mango" },
    { no: 28, id: "shrimp", name: "鈴鐺蝦", stars: 1, call: "叮噹叮噹！", food: "pineapple" },
    { no: 29, id: "octopus", name: "麵條章魚", stars: 2, call: "呼嚕呼嚕！", food: "bun" },
    { no: 30, id: "seal", name: "小海豹", stars: 2, call: "嗷嗷！", food: "pineapple", old: true },
    { no: 31, id: "frog", name: "火箭蛙", stars: 1, call: "咻咻咻！", food: "pineapple" },
    { no: 32, id: "cow", name: "月亮牛", stars: 1, call: "哞哞！", food: "melon" },
    { no: 33, id: "worm", name: "星星蟲", stars: 1, call: "扭扭扭！", food: "apple" },
    { no: 34, id: "alien", name: "外星寶寶", stars: 2, call: "嗶嗶嗶！", food: "banana" },
    { no: 35, id: "whale", name: "流星鯨魚", stars: 3, call: "噗咻！", food: "mango" },
    { no: 36, id: "hog", name: "草莓刺蝟", stars: 1, call: "嗅嗅嗅！", food: "berry" },
    { no: 37, id: "hippo", name: "麻糬河馬", stars: 1, call: "嘟嘟！", food: "bun" },
    { no: 38, id: "croc", name: "餅乾鱷魚", stars: 1, call: "啊嗚啊嗚！", food: "meatball" },
    { no: 39, id: "bee", name: "糖果蜜蜂", stars: 2, call: "嗡嗡嗡！", food: "mango" },
    { no: 40, id: "lion", name: "蛋糕獅子", stars: 3, call: "吼嗚！", food: "pineapple" },
    { no: 41, id: "horse", name: "小木馬", stars: 1, call: "叩叩叩！", food: "apple" },
    { no: 42, id: "roo", name: "彈簧袋鼠", stars: 1, call: "跳跳跳！", food: "banana" },
    { no: 43, id: "peacock", name: "風車孔雀", stars: 1, call: "呼呼呼！", food: "berry" },
    { no: 44, id: "koala", name: "爆米花無尾熊", stars: 2, call: "砰砰砰！", food: "melon" },
    { no: 45, id: "shark", name: "氣球鯊魚", stars: 2, call: "飄呀飄！", food: "bun" },
    { no: 46, id: "raccoon", name: "鑰匙浣熊", stars: 1, call: "喀啦喀啦！", food: "apple" },
    { no: 47, id: "rhino", name: "騎士犀牛", stars: 1, call: "哼哼！", food: "melon" },
    { no: 48, id: "bat", name: "披風蝙蝠", stars: 1, call: "啪噠啪噠！", food: "mango" },
    { no: 49, id: "pigeon", name: "送信鴿子", stars: 2, call: "咕嚕咕嚕！", food: "bun" },
    { no: 50, id: "swan", name: "皇冠天鵝", stars: 3, call: "啦啦啦！", food: "berry" },
    { no: 51, id: "dino", name: "小恐龍", stars: 1, call: "吼吼！", food: "mango", old: true },
    { no: 52, id: "slide", name: "滑梯龍", stars: 1, call: "咻溜！", food: "banana" },
    { no: 53, id: "drum", name: "鼓槌龍", stars: 1, call: "咚隆咚隆！", food: "apple" },
    { no: 54, id: "sail", name: "帆船龍", stars: 2, call: "嘩啦嘩啦！", food: "melon" },
    { no: 55, id: "ptero", name: "彩翼龍", stars: 3, call: "呀呼！", food: "mango" },
    { no: 56, id: "otter", name: "珍奶水獺", stars: 1, call: "啵啵啵！", food: "mango" },
    { no: 57, id: "capybara", name: "撈魚水豚", stars: 1, call: "噗通噗通！", food: "melon" },
    { no: 58, id: "giraffe", name: "套圈長頸鹿", stars: 1, call: "圈圈圈！", food: "apple" },
    { no: 59, id: "pangolin", name: "章魚燒穿山甲", stars: 2, call: "燙燙燙！", food: "bun" },
    { no: 60, id: "sloth", name: "燈籠樹懶", stars: 3, call: "亮亮亮！", food: "pineapple" },
  ].map((friend) => Object.assign(friend, { place: PLACES[Math.floor((friend.no - 1) / PER_PLACE)].id }));

  const byId = (id) => FRIENDS.find((friend) => friend.id === id) || null;
  const inPlace = (place) => FRIENDS.filter((friend) => friend.place === place);
  const label = (friend) => String(friend.no).padStart(3, "0");
  // The places that have somebody, in the order of the guide.
  const guidePlaces = () => PLACES.filter((place) => inPlace(place.id).length);
  const placeName = (id) => (PLACES.find((place) => place.id === id) || {}).name || "";

  // Said on a friend's page. where: the place it lives in now, for one whose own
  // place is still shut.
  const homeLine = (friend, where) => `${friend.name}住在${placeName(where || friend.place)}。`;
  const foodLine = (friend, food) => `${friend.name}愛吃${food}。`;

  function allLines(foods) {
    return PLACES.map((place) => place.name).concat(FRIENDS.flatMap((friend) => [
      friend.name,
      friend.call,
      homeLine(friend),
      ...(friend.old && friend.place !== "home" ? [homeLine(friend, "home")] : []),
      foodLine(friend, foods.find((food) => food.id === friend.food).text),
    ]));
  }

  return { PLACES, PER_PLACE, FRIENDS, byId, inPlace, label, guidePlaces, placeName, homeLine, foodLine, allLines };
});
