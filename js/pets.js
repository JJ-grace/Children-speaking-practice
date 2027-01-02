(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.pets = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const pets = [
    { id: "bobo", name: "波波", emoji: "🐦", blurb: "橘色小鳥" },
    { id: "dog", name: "旺旺", emoji: "🐶", blurb: "小狗" },
    { id: "cat", name: "咪咪", emoji: "🐱", blurb: "小貓" },
    { id: "rabbit", name: "跳跳", emoji: "🐰", blurb: "兔子" },
    { id: "panda", name: "圓圓", emoji: "🐼", blurb: "熊貓" },
    { id: "dino", name: "奇奇", emoji: "🦕", blurb: "小恐龍" },
    { id: "leopard", name: "小虎", emoji: "🐆", blurb: "石虎" },
  ];

  // pic: the food's picture in img/zhuyin, drawn like the rest of the app.
  const foods = [
    { id: "pineapple", text: "鳳梨", emoji: "🍍", pic: "pineapple" },
    { id: "melon", text: "西瓜", emoji: "🍉", pic: "watermelon" },
    { id: "banana", text: "香蕉", emoji: "🍌", pic: "banana" },
    { id: "apple", text: "蘋果", emoji: "🍎", pic: "apple" },
    { id: "berry", text: "草莓", emoji: "🍓", pic: "strawberry" },
    { id: "meatball", text: "地瓜", emoji: "🍠", pic: "sweet-potato" },
    { id: "mango", text: "芒果", emoji: "🥭", pic: "mango" },
    { id: "bun", text: "水餃", emoji: "🥟", pic: "dumplings" },
  ];

  const lines = {
    helloGeneric: "我是你的好朋友。我們來玩！",
    sayDone: "你好棒，這一輪說話練習做完了！",
    taskDone: "你好棒，完成一個小任務了。",
    collPets: "這是寵物圖鑑。",
    collDress: "這裡有帽子和衣服。按一下，就穿上去。",
    collToys: "這裡是你的玩具。按一下，就可以玩。",
    noMic: "現在聽不到麥克風。請爸爸媽媽幫忙聽一聽。",
    unclear: "這次沒聽清楚。可以再試，或請爸爸媽媽聽。",
    noHear: "我還沒聽到，再按一次說給我聽！",
    noTaiwan: "這支手機還不能聽台灣中文。請爸爸媽媽幫忙聽一聽。",
    tell: "告訴你，是這個。",
    yummy: "好好吃。",
    full: "吃飽了，好開心。",
    hungry: "想吃水果。",
    jump: "跳過去了！",
    found: "找到了！",
    match: "找到一樣的了！",
    moleHit: "打到了！",
    moleWrong: "不是這隻。",
    moleAway: "地鼠跑掉了，再聽一次。",
    spin: "扭蛋轉一轉。",
    capGuess: "猜猜看，裡面是什麼？",
    capDone: "全部收齊了！",
    capMore: "全部收齊了！打開新的地方，還會有新玩具喔。",
    needCoins: "金幣還不夠，再練習一下就夠囉。",
    goYard: "我們去院子玩。",
    goRoom: "我們回房間。",
    yardOpen: "院子打開了，我們去院子玩吧！",
    yardShut: "院子還沒打開。去商店，用金幣打開院子。",
    shopRoom: "這裡買東西，布置房間。",
    shopYard: "這裡買東西，布置院子。",
    shopYardShut: "院子還沒打開。按下面的金幣，就可以打開。",
    askBuy: "要買這個嗎？",
    askOpenRoom: "要用金幣打開院子嗎？",
    goBeach: "我們去海邊玩。",
    goForest: "我們去森林玩。",
    goSnow: "我們去雪地玩。",
    beachOpen: "海邊打開了，我們去海邊玩吧！",
    forestOpen: "森林打開了，我們去森林玩吧！",
    snowOpen: "雪地打開了，我們去雪地玩吧！",
    beachShut: "海邊還沒打開。去商店，用金幣打開海邊。",
    forestShut: "森林還沒打開。去商店，用金幣打開森林。",
    snowShut: "雪地還沒打開。去商店，用金幣打開雪地。",
    shopBeach: "這裡買東西，布置海邊。",
    shopForest: "這裡買東西，布置森林。",
    shopSnow: "這裡買東西，布置雪地。",
    shopBeachShut: "海邊還沒打開。按下面的金幣，就可以打開。",
    shopForestShut: "森林還沒打開。按下面的金幣，就可以打開。",
    shopSnowShut: "雪地還沒打開。按下面的金幣，就可以打開。",
    askOpenBeach: "要用金幣打開海邊嗎？",
    askOpenForest: "要用金幣打開森林嗎？",
    askOpenSnow: "要用金幣打開雪地嗎？",
    goSea: "我們去海底玩。",
    seaOpen: "海底打開了，我們去海底玩吧！",
    seaShut: "海底還沒打開。去商店，用金幣打開海底。",
    shopSea: "這裡買東西，布置海底。",
    shopSeaShut: "海底還沒打開。按下面的金幣，就可以打開。",
    askOpenSea: "要用金幣打開海底嗎？",
    goSpace: "我們去太空玩。",
    spaceOpen: "太空打開了，我們去太空玩吧！",
    spaceShut: "太空還沒打開。去商店，用金幣打開太空。",
    shopSpace: "這裡買東西，布置太空。",
    shopSpaceShut: "太空還沒打開。按下面的金幣，就可以打開。",
    askOpenSpace: "要用金幣打開太空嗎？",
    goCandy: "我們去糖果屋玩。",
    candyOpen: "糖果屋打開了，我們去糖果屋玩吧！",
    candyShut: "糖果屋還沒打開。去商店，用金幣打開糖果屋。",
    shopCandy: "這裡買東西，布置糖果屋。",
    shopCandyShut: "糖果屋還沒打開。按下面的金幣，就可以打開。",
    askOpenCandy: "要用金幣打開糖果屋嗎？",
    goFair: "我們去遊樂園玩。",
    fairOpen: "遊樂園打開了，我們去遊樂園玩吧！",
    fairShut: "遊樂園還沒打開。去商店，用金幣打開遊樂園。",
    shopFair: "這裡買東西，布置遊樂園。",
    shopFairShut: "遊樂園還沒打開。按下面的金幣，就可以打開。",
    askOpenFair: "要用金幣打開遊樂園嗎？",
    goCastle: "我們去城堡玩。",
    castleOpen: "城堡打開了，我們去城堡玩吧！",
    castleShut: "城堡還沒打開。去商店，用金幣打開城堡。",
    shopCastle: "這裡買東西，布置城堡。",
    shopCastleShut: "城堡還沒打開。按下面的金幣，就可以打開。",
    askOpenCastle: "要用金幣打開城堡嗎？",
    goValley: "我們去恐龍谷玩。",
    valleyOpen: "恐龍谷打開了，我們去恐龍谷玩吧！",
    valleyShut: "恐龍谷還沒打開。去商店，用金幣打開恐龍谷。",
    shopValley: "這裡買東西，布置恐龍谷。",
    shopValleyShut: "恐龍谷還沒打開。按下面的金幣，就可以打開。",
    askOpenValley: "要用金幣打開恐龍谷嗎？",
    goMarket: "我們去夜市玩。",
    marketOpen: "夜市打開了，我們去夜市玩吧！",
    marketShut: "夜市還沒打開。去商店，用金幣打開夜市。",
    shopMarket: "這裡買東西，布置夜市。",
    shopMarketShut: "夜市還沒打開。按下面的金幣，就可以打開。",
    askOpenMarket: "要用金幣打開夜市嗎？",
    roomMap: "這是全部的家。點一個地方，就去那裡。",
    who: "是誰要玩呢？",
    welcome: "按橘色的大按鈕，我們一起玩。",
    pickPet: "選一隻好朋友，再按綠色的勾勾。",
    effort: "你很努力喔，我們下次再試！",
    look: "再看一看。",
    round: "這一組玩完了。",
  };

  // How each 小遊戲 is played. Said before the game only until the child has finished it once
  // (meta.gamesKnown); 再聽一次 says it again after the question (TY, 2026-12-24, saying yes to
  // 「小遊戲只在第一次玩時說明」).
  const gameStart = {
    listen: "聽一聽，點對的圖。",
    jump: "說對了，我就往前跳。",
    match: "翻開兩張，找出一樣的。",
    mole: "聽我說，打對的地鼠。",
    silly: "按一下，跟我說，演給你看！",
  };
  // 翻牌配對 has no question of its own, so later games start with this instead of silence.
  const MATCH_CUE = "找出一樣的！";

  // What the friend says about each place: go there, it just opened, it is still shut, the shop's
  // part for it, the shop when it is shut, and the confirm card for opening it.
  const ROOM_KEYS = {
    home: { go: "goRoom", shop: "shopRoom" },
    yard: { go: "goYard", open: "yardOpen", shut: "yardShut", shop: "shopYard", shopShut: "shopYardShut", ask: "askOpenRoom" },
    beach: { go: "goBeach", open: "beachOpen", shut: "beachShut", shop: "shopBeach", shopShut: "shopBeachShut", ask: "askOpenBeach" },
    forest: { go: "goForest", open: "forestOpen", shut: "forestShut", shop: "shopForest", shopShut: "shopForestShut", ask: "askOpenForest" },
    snow: { go: "goSnow", open: "snowOpen", shut: "snowShut", shop: "shopSnow", shopShut: "shopSnowShut", ask: "askOpenSnow" },
    sea: { go: "goSea", open: "seaOpen", shut: "seaShut", shop: "shopSea", shopShut: "shopSeaShut", ask: "askOpenSea" },
    space: { go: "goSpace", open: "spaceOpen", shut: "spaceShut", shop: "shopSpace", shopShut: "shopSpaceShut", ask: "askOpenSpace" },
    candy: { go: "goCandy", open: "candyOpen", shut: "candyShut", shop: "shopCandy", shopShut: "shopCandyShut", ask: "askOpenCandy" },
    fair: { go: "goFair", open: "fairOpen", shut: "fairShut", shop: "shopFair", shopShut: "shopFairShut", ask: "askOpenFair" },
    castle: { go: "goCastle", open: "castleOpen", shut: "castleShut", shop: "shopCastle", shopShut: "shopCastleShut", ask: "askOpenCastle" },
    valley: { go: "goValley", open: "valleyOpen", shut: "valleyShut", shop: "shopValley", shopShut: "shopValleyShut", ask: "askOpenValley" },
    market: { go: "goMarket", open: "marketOpen", shut: "marketShut", shop: "shopMarket", shopShut: "shopMarketShut", ask: "askOpenMarket" },
  };

  // The words on the home buttons, said when one is tapped (TY, 2026-12-25: 「首頁點按鈕時講按鈕的文字」).
  // The 「，」 keeps only 0.2 s of quiet after the name (RUN_ON in scripts/generate_audio.py), so the
  // first question follows at once. js/app.js reads the name off the button itself.
  const homeNames = ["說話練習，", "學數學，", "小小探險家，", "認識注音，", "學英文，", "學台語，", "商店，", "扭蛋，", "收藏，"];

  function roomLine(room, kind) {
    const keys = ROOM_KEYS[room] || {};
    return lines[keys[kind]] || "";
  }

  function helloLine(name, custom) {
    if (!custom && name) return `我是${name}。我們來玩！`;
    return lines.helloGeneric;
  }

  const FULL_MAX = 3;

  function foodById(id) {
    return foods.find((item) => item.id === id) || null;
  }

  function addFood(basket, id, count) {
    const next = Object.assign({}, basket || {});
    next[id] = (next[id] || 0) + (count || 1);
    return next;
  }

  function takeFood(basket, id) {
    const next = Object.assign({}, basket || {});
    if (!next[id]) return { basket: next, ok: false };
    next[id] -= 1;
    if (next[id] <= 0) delete next[id];
    return { basket: next, ok: true };
  }

  function feed(fullness) {
    const now = Math.max(0, Number(fullness) || 0);
    return Math.min(FULL_MAX, now + 1);
  }

  // How full each one is, 0 to FULL_MAX. The first friend's hearts stay where they always were
  // (fullness); each baby has its own, by its egg (babyFull). egg "" is the first friend.
  function fullOf(rewards, egg) {
    const n = egg ? ((rewards && rewards.babyFull) || {})[egg] : rewards && rewards.fullness;
    return Math.max(0, Math.min(FULL_MAX, Number(n) || 0));
  }

  function setFull(rewards, egg, n) {
    const full = Math.max(0, Math.min(FULL_MAX, Number(n) || 0));
    if (!egg) return Object.assign({}, rewards, { fullness: full });
    return Object.assign({}, rewards, { babyFull: Object.assign({}, rewards.babyFull || {}, { [egg]: full }) });
  }

  function moodFor(fullness) {
    if ((Number(fullness) || 0) <= 0) return "sleepy";
    if (fullness >= FULL_MAX) return "cheer";
    return "happy";
  }

  return {
    pets,
    foods,
    lines,
    helloLine,
    roomLine,
    gameStart,
    MATCH_CUE,
    homeNames,
    FULL_MAX,
    foodById,
    addFood,
    takeFood,
    feed,
    fullOf,
    setFull,
    moodFor,
  };
});
