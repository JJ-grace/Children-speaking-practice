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

  const foods = [
    { id: "pineapple", text: "鳳梨", emoji: "🍍" },
    { id: "melon", text: "西瓜", emoji: "🍉" },
    { id: "banana", text: "香蕉", emoji: "🍌" },
    { id: "apple", text: "蘋果", emoji: "🍎" },
    { id: "berry", text: "草莓", emoji: "🍓" },
    { id: "meatball", text: "地瓜", emoji: "🍠" },
    { id: "mango", text: "芒果", emoji: "🥭" },
    { id: "bun", text: "水餃", emoji: "🥟" },
  ];

  const lines = {
    helloGeneric: "我是你的好朋友。今天有六個小任務。準備好就開始。",
    dayDone: "今天的練習做完了。想再玩，就按說話練習。",
    extraStart: "我們再練一輪。這次換新的題目。",
    extraDone: "又練完一輪了。你真的很認真。",
    levelUp: "你好棒！升級了！",
    taskDone: "你好棒，完成一個小任務了。",
    outfit: "哇，新衣服！好開心。",
    sticker: "哇，又一張貼紙！",
    noMic: "現在聽不到麥克風。請爸爸媽媽幫忙聽一聽。",
    unclear: "這次沒聽清楚。可以再試，或請爸爸媽媽聽。",
    noHear: "還沒有聽到。再按一次，說給我聽。",
    noTaiwan: "這支手機還不能聽台灣中文。請爸爸媽媽幫忙聽一聽。",
    tell: "告訴你，是這個。",
    heardSame: "聽到了，一樣一樣！",
    yummy: "好好吃。",
    full: "吃飽了，好開心。",
    hungry: "想吃水果。",
    jump: "跳過去了！",
    found: "找到了！",
    match: "配對成功！",
    moleHit: "打到了！",
    moleWrong: "不是這隻。",
    moleAway: "地鼠跑掉了，再聽一次。",
    enough: "今天玩夠囉，明天見。",
    spin: "扭蛋轉一轉。",
    dup: "你已經有這個了，換成金幣，也好開心。",
    needCoins: "金幣還不夠，再練習一下就夠囉。",
    goYard: "我們去院子玩。",
    goRoom: "我們回房間。",
    yardOpen: "院子打開了！我們去院子玩。",
    yardShut: "院子還沒打開。去商店，用金幣打開院子。",
    shopFood: "這裡買點心，給好朋友吃。",
    shopRoom: "這裡買東西，布置房間。",
    shopYard: "這裡買東西，布置院子。",
    shopYardShut: "院子還沒打開。按下面的金幣，就可以打開。",
    askBuy: "要買這個嗎？",
    askOpenRoom: "要用金幣打開院子嗎？",
    goBeach: "我們去海邊玩。",
    goForest: "我們去森林玩。",
    goSnow: "我們去雪地玩。",
    beachOpen: "海邊打開了！我們去海邊玩。",
    forestOpen: "森林打開了！我們去森林玩。",
    snowOpen: "雪地打開了！我們去雪地玩。",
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
    seaOpen: "海底打開了！我們去海底玩。",
    seaShut: "海底還沒打開。去商店，用金幣打開海底。",
    shopSea: "這裡買東西，布置海底。",
    shopSeaShut: "海底還沒打開。按下面的金幣，就可以打開。",
    askOpenSea: "要用金幣打開海底嗎？",
    goSpace: "我們去太空玩。",
    spaceOpen: "太空打開了！我們去太空玩。",
    spaceShut: "太空還沒打開。去商店，用金幣打開太空。",
    shopSpace: "這裡買東西，布置太空。",
    shopSpaceShut: "太空還沒打開。按下面的金幣，就可以打開。",
    askOpenSpace: "要用金幣打開太空嗎？",
    goCandy: "我們去糖果屋玩。",
    candyOpen: "糖果屋打開了！我們去糖果屋玩。",
    candyShut: "糖果屋還沒打開。去商店，用金幣打開糖果屋。",
    shopCandy: "這裡買東西，布置糖果屋。",
    shopCandyShut: "糖果屋還沒打開。按下面的金幣，就可以打開。",
    askOpenCandy: "要用金幣打開糖果屋嗎？",
    goFair: "我們去遊樂園玩。",
    fairOpen: "遊樂園打開了！我們去遊樂園玩。",
    fairShut: "遊樂園還沒打開。去商店，用金幣打開遊樂園。",
    shopFair: "這裡買東西，布置遊樂園。",
    shopFairShut: "遊樂園還沒打開。按下面的金幣，就可以打開。",
    askOpenFair: "要用金幣打開遊樂園嗎？",
    roomMap: "這是全部的家。點一個地方，就去那裡。",
    needTask: "先做一個小任務，再來玩。",
    homePractice: "說話練習，點星星開始。",
    homeTreasure: "打開今天的寶盒吧。",
    who: "是誰要玩呢？",
    welcome: "按橘色的大按鈕，我們一起玩。",
    pickPet: "選一隻好朋友，再按綠色的勾勾。",
    effort: "你很努力囉，我們下次再試。",
    sayThis: "跟我說這個。",
    look: "再看一看。",
    round: "這一組玩完了。",
  };

  // What the friend says when a 小遊戲 starts in 說話練習, after 「第三個小任務。」.
  const gameStart = {
    listen: "我們來玩聽聽看找圖。聽一個詞，點對的圖。",
    jump: "我們來玩說對就跳。說對了，我就往前跳。",
    match: "我們來玩翻牌配對。翻開會念，找出一樣的。",
    mole: "我們來玩打地鼠。聽我說，打對的地鼠。",
  };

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
  };

  function roomLine(room, kind) {
    const keys = ROOM_KEYS[room] || {};
    return lines[keys[kind]] || "";
  }

  function helloLine(name, custom) {
    if (!custom && name) return `我是${name}。今天有六個小任務。準備好就開始。`;
    return lines.helloGeneric;
  }

  const listenRounds = [
    { say: "兔子", emoji: "🐰", wrong: [{ say: "肚子", emoji: "⭕" }, { say: "帽子", emoji: "🎩" }] },
    { say: "書包", emoji: "🎒", wrong: [{ say: "豹子", emoji: "🐆" }, { say: "杯子", emoji: "🥤" }] },
    { say: "湯", emoji: "🍲", wrong: [{ say: "糖", emoji: "🍬" }, { say: "書", emoji: "📖" }] },
  ];

  const FULL_MAX = 3;
  const GAME_LIMIT = 5;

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

  function moodFor(fullness) {
    if ((Number(fullness) || 0) <= 0) return "sleepy";
    if (fullness >= FULL_MAX) return "cheer";
    return "happy";
  }

  function gameState(rewards, date, taskStarted, limit) {
    const cap = limit == null ? GAME_LIMIT : Number(limit);
    const plays = rewards && rewards.gameDate === date ? (Number(rewards.gamePlays) || 0) : 0;
    if (!taskStarted) return { ok: false, reason: "task", plays, limit: cap };
    if (cap > 0 && plays >= cap) return { ok: false, reason: "limit", plays, limit: cap };
    return { ok: true, plays, limit: cap };
  }

  return {
    pets,
    foods,
    lines,
    helloLine,
    roomLine,
    gameStart,
    listenRounds,
    FULL_MAX,
    GAME_LIMIT,
    foodById,
    addFood,
    takeFood,
    feed,
    moodFor,
    gameState,
  };
});
