(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = node ? factory(require("./wear.js"), require("./toys.js")) : factory(root.BOBO.wear, root.BOBO.toys);
  if (node) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.capsule = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (wear, toys) {
  const SPIN_COST = 20;

  // What comes out: ten clothes (js/wear.js) and the toys (js/toys.js). Every id is remembered on the phones
  // that have it: do not use the ids of before again. The six stickers (st-bao, st-bike, st-mango, st-moon,
  // st-tiger, st-capsule) stay in the saved lists for nothing; the old hats and wall colours are in OLD of
  // js/wear.js.
  const items = wear.items.filter((item) => item.from === "capsule").map((item) => Object.assign({ kind: "wear" }, item))
    .concat(toys.items.map((item) => Object.assign({ kind: "toy" }, item)));

  // How often a thing of one, two and three stars comes, in 100, the same as for the eggs. A level with
  // nothing left gives its share to the others.
  const ODDS = { 1: 70, 2: 24, 3: 6 };

  // Places to decorate. 房間 is there from the start; each other place opens once for its price.
  // Each place has its own spots and pieces, so it looks different at once. One pet lives in each
  // place (TY 2026-12-22: 房間要更多間 可以養更多寵物). 院子 60, every other place 80
  // (TY 2026-12-23: 院子以外都 80 枚). The order here is the order on the home
  // picture's ＞ ＜ and in 「全部的家」.
  const ROOMS = [
    { id: "home", name: "房間", price: 0 },
    { id: "yard", name: "院子", price: 60 },
    { id: "beach", name: "海邊", price: 80 },
    { id: "forest", name: "森林", price: 80 },
    { id: "snow", name: "雪地", price: 80 },
    { id: "sea", name: "海底", price: 80 },
    { id: "space", name: "太空", price: 80 },
    { id: "candy", name: "糖果屋", price: 80 },
    { id: "fair", name: "遊樂園", price: 80 },
    { id: "castle", name: "城堡", price: 80 },
    { id: "valley", name: "恐龍谷", price: 80 },
    { id: "market", name: "夜市", price: 80 },
  ];

  // Things to decorate the friend's room. Each sits in one fixed spot of a room, so a
  // child only taps to put it up or away; no dragging.
  const SPOTS = [
    { id: "wall", name: "牆壁", room: "home" },
    { id: "window", name: "窗戶", room: "home" },
    { id: "hang", name: "牆上", room: "home" },
    { id: "ceiling", name: "天花板", room: "home" },
    { id: "left", name: "左邊", room: "home" },
    { id: "right", name: "右邊", room: "home" },
    { id: "rug", name: "地毯", room: "home" },
    { id: "toy", name: "小玩具", room: "home" },
    { id: "sky", name: "天空", room: "yard" },
    { id: "fence", name: "圍籬", room: "yard" },
    { id: "yard-left", name: "左邊", room: "yard" },
    { id: "yard-right", name: "右邊", room: "yard" },
    { id: "lawn", name: "草地", room: "yard" },
    { id: "yard-toy", name: "小東西", room: "yard" },
    { id: "beach-sky", name: "天空", room: "beach" },
    { id: "beach-left", name: "左邊", room: "beach" },
    { id: "beach-right", name: "右邊", room: "beach" },
    { id: "beach-toy", name: "小東西", room: "beach" },
    { id: "forest-sky", name: "天空", room: "forest" },
    { id: "forest-left", name: "左邊", room: "forest" },
    { id: "forest-right", name: "右邊", room: "forest" },
    { id: "forest-toy", name: "小東西", room: "forest" },
    { id: "snow-sky", name: "天空", room: "snow" },
    { id: "snow-left", name: "左邊", room: "snow" },
    { id: "snow-right", name: "右邊", room: "snow" },
    { id: "snow-toy", name: "小東西", room: "snow" },
    { id: "sea-sky", name: "上面", room: "sea" },
    { id: "sea-left", name: "左邊", room: "sea" },
    { id: "sea-right", name: "右邊", room: "sea" },
    { id: "sea-toy", name: "小東西", room: "sea" },
    { id: "space-sky", name: "天空", room: "space" },
    { id: "space-left", name: "左邊", room: "space" },
    { id: "space-right", name: "右邊", room: "space" },
    { id: "space-toy", name: "小東西", room: "space" },
    { id: "candy-sky", name: "天空", room: "candy" },
    { id: "candy-left", name: "左邊", room: "candy" },
    { id: "candy-right", name: "右邊", room: "candy" },
    { id: "candy-toy", name: "小東西", room: "candy" },
    { id: "fair-sky", name: "天空", room: "fair" },
    { id: "fair-left", name: "左邊", room: "fair" },
    { id: "fair-right", name: "右邊", room: "fair" },
    { id: "fair-toy", name: "小東西", room: "fair" },
    { id: "castle-sky", name: "上面", room: "castle" },
    { id: "castle-left", name: "左邊", room: "castle" },
    { id: "castle-right", name: "右邊", room: "castle" },
    { id: "castle-toy", name: "小東西", room: "castle" },
    { id: "valley-sky", name: "天空", room: "valley" },
    { id: "valley-left", name: "左邊", room: "valley" },
    { id: "valley-right", name: "右邊", room: "valley" },
    { id: "valley-toy", name: "小東西", room: "valley" },
    { id: "market-sky", name: "天空", room: "market" },
    { id: "market-left", name: "左邊", room: "market" },
    { id: "market-right", name: "右邊", room: "market" },
    { id: "market-toy", name: "小東西", room: "market" },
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
    { id: "y-sun", spot: "sky", art: "sun", name: "太陽", price: 15 },
    { id: "y-kite", spot: "sky", art: "kite", name: "風箏", price: 20 },
    { id: "y-skybow", spot: "sky", art: "skybow", name: "彩虹", price: 30 },
    { id: "y-fence-wood", spot: "fence", art: "fence-wood", name: "木頭圍籬", price: 25 },
    { id: "y-fence-flower", spot: "fence", art: "fence-flower", name: "小花圍籬", price: 30 },
    { id: "y-tree", spot: "yard-left", art: "tree", name: "大樹", price: 35 },
    { id: "y-appletree", spot: "yard-left", art: "appletree", name: "蘋果樹", price: 40 },
    { id: "y-sunflower", spot: "yard-left", art: "sunflower", name: "向日葵", price: 25 },
    { id: "y-swing", spot: "yard-right", art: "swing", name: "鞦韆", price: 40 },
    { id: "y-slide", spot: "yard-right", art: "slide", name: "溜滑梯", price: 40 },
    { id: "y-flowerbed", spot: "lawn", art: "flowerbed", name: "花圃", price: 25 },
    { id: "y-pond", spot: "lawn", art: "pond", name: "小水池", price: 30 },
    { id: "y-sandbox", spot: "lawn", art: "sandbox", name: "沙坑", price: 30 },
    { id: "y-bucket", spot: "yard-toy", art: "bucket", name: "小水桶", price: 10 },
    { id: "y-wateringcan", spot: "yard-toy", art: "wateringcan", name: "澆花器", price: 15 },
    { id: "y-mushroom", spot: "yard-toy", art: "mushroom", name: "小蘑菇", price: 10 },
    { id: "b-sun", spot: "beach-sky", art: "sun", name: "太陽", price: 15 },
    { id: "b-gull", spot: "beach-sky", art: "gull", name: "海鷗", price: 15 },
    { id: "b-kite", spot: "beach-sky", art: "kite", name: "風箏", price: 20 },
    { id: "b-parasol", spot: "beach-left", art: "parasol", name: "大陽傘", price: 25 },
    { id: "b-surfboard", spot: "beach-left", art: "surfboard", name: "衝浪板", price: 30 },
    { id: "b-palm", spot: "beach-left", art: "palm", name: "椰子樹", price: 40 },
    { id: "b-deckchair", spot: "beach-right", art: "deckchair", name: "躺椅", price: 25 },
    { id: "b-sandcastle", spot: "beach-right", art: "sandcastle", name: "沙堡", price: 30 },
    { id: "b-boat", spot: "beach-right", art: "boat", name: "小帆船", price: 40 },
    { id: "b-shell", spot: "beach-toy", art: "shell", name: "貝殼", price: 10 },
    { id: "b-starfish", spot: "beach-toy", art: "starfish", name: "海星", price: 10 },
    { id: "b-bucket", spot: "beach-toy", art: "bucket", name: "小水桶", price: 10 },
    { id: "fo-bird", spot: "forest-sky", art: "bird", name: "小鳥", price: 15 },
    { id: "fo-butterfly", spot: "forest-sky", art: "butterfly", name: "蝴蝶", price: 15 },
    { id: "fo-moon", spot: "forest-sky", art: "moon", name: "月亮", price: 20 },
    { id: "fo-pine", spot: "forest-left", art: "pine", name: "松樹", price: 30 },
    { id: "fo-bigtree", spot: "forest-left", art: "tree", name: "大樹", price: 35 },
    { id: "fo-treehouse", spot: "forest-left", art: "treehouse", name: "樹屋", price: 40 },
    { id: "fo-logbench", spot: "forest-right", art: "logbench", name: "木頭椅", price: 25 },
    { id: "fo-campfire", spot: "forest-right", art: "campfire", name: "營火", price: 30 },
    { id: "fo-camptent", spot: "forest-right", art: "tent", name: "帳篷", price: 35 },
    { id: "fo-flower", spot: "forest-toy", art: "flower", name: "小花", price: 10 },
    { id: "fo-pinecone", spot: "forest-toy", art: "pinecone", name: "松果", price: 10 },
    { id: "fo-shroom", spot: "forest-toy", art: "mushroom", name: "小蘑菇", price: 10 },
    { id: "s-snowcloud", spot: "snow-sky", art: "snowcloud", name: "下雪的雲", price: 15 },
    { id: "s-moon", spot: "snow-sky", art: "moon", name: "月亮", price: 20 },
    { id: "s-aurora", spot: "snow-sky", art: "aurora", name: "極光", price: 30 },
    { id: "s-snowman", spot: "snow-left", art: "snowman", name: "雪人", price: 30 },
    { id: "s-xmastree", spot: "snow-left", art: "xmastree", name: "聖誕樹", price: 35 },
    { id: "s-igloo", spot: "snow-left", art: "igloo", name: "冰屋", price: 40 },
    { id: "s-stove", spot: "snow-right", art: "stove", name: "暖暖爐", price: 25 },
    { id: "s-sled", spot: "snow-right", art: "sled", name: "雪橇", price: 30 },
    { id: "s-rink", spot: "snow-right", art: "rink", name: "溜冰場", price: 35 },
    { id: "s-snowball", spot: "snow-toy", art: "snowball", name: "雪球", price: 10 },
    { id: "s-mittens", spot: "snow-toy", art: "mittens", name: "手套", price: 10 },
    { id: "s-cocoa", spot: "snow-toy", art: "cocoa", name: "熱可可", price: 15 },
    { id: "u-fish", spot: "sea-sky", art: "fish", name: "小魚", price: 15 },
    { id: "u-jellyfish", spot: "sea-sky", art: "jellyfish", name: "水母", price: 15 },
    { id: "u-bubbles", spot: "sea-sky", art: "bubbles", name: "泡泡", price: 10 },
    { id: "u-seaweed", spot: "sea-left", art: "seaweed", name: "海草", price: 25 },
    { id: "u-coral", spot: "sea-left", art: "coral", name: "珊瑚", price: 30 },
    { id: "u-sub", spot: "sea-left", art: "sub", name: "潛水艇", price: 40 },
    { id: "u-chest", spot: "sea-right", art: "chest", name: "寶箱", price: 30 },
    { id: "u-turtle", spot: "sea-right", art: "turtle", name: "海龜", price: 35 },
    { id: "u-castle", spot: "sea-right", art: "seacastle", name: "海底城堡", price: 40 },
    { id: "u-shell", spot: "sea-toy", art: "shell", name: "貝殼", price: 10 },
    { id: "u-starfish", spot: "sea-toy", art: "starfish", name: "海星", price: 10 },
    { id: "u-crab", spot: "sea-toy", art: "crab", name: "小螃蟹", price: 15 },
    { id: "sp-star", spot: "space-sky", art: "star", name: "星星", price: 15 },
    { id: "sp-comet", spot: "space-sky", art: "comet", name: "流星", price: 20 },
    { id: "sp-planet", spot: "space-sky", art: "planet", name: "行星", price: 25 },
    { id: "sp-flag", spot: "space-left", art: "flag", name: "小旗子", price: 25 },
    { id: "sp-telescope", spot: "space-left", art: "telescope", name: "望遠鏡", price: 30 },
    { id: "sp-rocket", spot: "space-left", art: "rocket", name: "火箭", price: 40 },
    { id: "sp-robot", spot: "space-right", art: "robot", name: "機器人", price: 30 },
    { id: "sp-alien", spot: "space-right", art: "alien", name: "外星朋友", price: 35 },
    { id: "sp-ufo", spot: "space-right", art: "ufo", name: "飛碟", price: 40 },
    { id: "sp-moonrock", spot: "space-toy", art: "moonrock", name: "月亮石頭", price: 10 },
    { id: "sp-helmet", spot: "space-toy", art: "helmet", name: "太空頭盔", price: 15 },
    { id: "sp-moon", spot: "space-toy", art: "moon", name: "小月亮", price: 10 },
    { id: "c-cloud", spot: "candy-sky", art: "cottoncloud", name: "棉花糖雲", price: 15 },
    { id: "c-rainbow", spot: "candy-sky", art: "skybow", name: "彩虹", price: 20 },
    { id: "c-balloons", spot: "candy-sky", art: "balloons", name: "氣球", price: 15 },
    { id: "c-lolli", spot: "candy-left", art: "lolli", name: "棒棒糖", price: 25 },
    { id: "c-cake", spot: "candy-left", art: "cake", name: "大蛋糕", price: 35 },
    { id: "c-house", spot: "candy-left", art: "cakehouse", name: "糖果屋", price: 40 },
    { id: "c-donut", spot: "candy-right", art: "donut", name: "甜甜圈", price: 25 },
    { id: "c-icecream", spot: "candy-right", art: "icecream", name: "冰淇淋", price: 30 },
    { id: "c-jar", spot: "candy-right", art: "candyjar", name: "糖果罐", price: 35 },
    { id: "c-candy", spot: "candy-toy", art: "candy", name: "糖果", price: 10 },
    { id: "c-cookie", spot: "candy-toy", art: "cookie", name: "餅乾", price: 10 },
    { id: "c-cupcake", spot: "candy-toy", art: "cupcake", name: "杯子蛋糕", price: 15 },
    { id: "fa-balloon", spot: "fair-sky", art: "balloon", name: "氣球", price: 15 },
    { id: "fa-bunting", spot: "fair-sky", art: "bunting", name: "彩旗", price: 15 },
    { id: "fa-fireworks", spot: "fair-sky", art: "fireworks", name: "煙火", price: 25 },
    { id: "fa-slide", spot: "fair-left", art: "slide", name: "溜滑梯", price: 30 },
    { id: "fa-teacup", spot: "fair-left", art: "teacup", name: "咖啡杯", price: 35 },
    { id: "fa-ferris", spot: "fair-left", art: "ferris", name: "摩天輪", price: 40 },
    { id: "fa-popcorn", spot: "fair-right", art: "popcorn", name: "爆米花", price: 25 },
    { id: "fa-train", spot: "fair-right", art: "train", name: "小火車", price: 35 },
    { id: "fa-carousel", spot: "fair-right", art: "carousel", name: "旋轉木馬", price: 40 },
    { id: "fa-ticket", spot: "fair-toy", art: "ticket", name: "門票", price: 10 },
    { id: "fa-pinwheel", spot: "fair-toy", art: "pinwheel", name: "風車", price: 10 },
    { id: "fa-cottoncandy", spot: "fair-toy", art: "cottoncandy", name: "棉花糖", price: 15 },
    { id: "ca-flags", spot: "castle-sky", art: "castleflags", name: "城堡旗子", price: 15 },
    { id: "ca-glass", spot: "castle-sky", art: "stainedglass", name: "彩色窗戶", price: 20 },
    { id: "ca-chandelier", spot: "castle-sky", art: "chandelier", name: "水晶燈", price: 25 },
    { id: "ca-fireplace", spot: "castle-left", art: "fireplace", name: "壁爐", price: 30 },
    { id: "ca-armor", spot: "castle-left", art: "armor", name: "盔甲", price: 35 },
    { id: "ca-harp", spot: "castle-left", art: "harp", name: "豎琴", price: 35 },
    { id: "ca-mirror", spot: "castle-right", art: "magicmirror", name: "魔法鏡子", price: 25 },
    { id: "ca-dragon", spot: "castle-right", art: "dragon", name: "小飛龍", price: 35 },
    { id: "ca-throne", spot: "castle-right", art: "throne", name: "國王的椅子", price: 40 },
    { id: "ca-jewel", spot: "castle-toy", art: "jewel", name: "寶石", price: 10 },
    { id: "ca-wand", spot: "castle-toy", art: "wand", name: "魔法棒", price: 10 },
    { id: "ca-crown", spot: "castle-toy", art: "crown", name: "皇冠", price: 15 },
    { id: "v-dragonfly", spot: "valley-sky", art: "dragonfly", name: "大蜻蜓", price: 15 },
    { id: "v-ptero", spot: "valley-sky", art: "ptero", name: "小翼龍", price: 20 },
    { id: "v-balloon", spot: "valley-sky", art: "dinoballoon", name: "恐龍熱氣球", price: 25 },
    { id: "v-nest", spot: "valley-left", art: "dinonest", name: "恐龍窩", price: 30 },
    { id: "v-fossil", spot: "valley-left", art: "dinofossil", name: "恐龍化石", price: 35 },
    { id: "v-slide", spot: "valley-left", art: "dinoslide", name: "恐龍溜滑梯", price: 35 },
    { id: "v-fern", spot: "valley-right", art: "treefern", name: "大樹蕨", price: 25 },
    { id: "v-spring", spot: "valley-right", art: "hotspring", name: "溫泉", price: 35 },
    { id: "v-rocker", spot: "valley-right", art: "trirocker", name: "三角龍搖搖", price: 40 },
    { id: "v-bone", spot: "valley-toy", art: "bone", name: "小骨頭", price: 10 },
    { id: "v-stone", spot: "valley-toy", art: "footstone", name: "腳印石頭", price: 10 },
    { id: "v-egg", spot: "valley-toy", art: "dinoegg", name: "恐龍蛋", price: 15 },
    { id: "m-lantern", spot: "market-sky", art: "redlantern", name: "紅燈籠", price: 15 },
    { id: "m-lights", spot: "market-sky", art: "lampstring", name: "彩色燈泡", price: 20 },
    { id: "m-skylantern", spot: "market-sky", art: "skylantern", name: "天燈", price: 25 },
    { id: "m-tea", spot: "market-left", art: "teastall", name: "珍奶攤", price: 35 },
    { id: "m-tako", spot: "market-left", art: "takostall", name: "章魚燒攤", price: 35 },
    { id: "m-lamps", spot: "market-left", art: "lampstall", name: "燈籠攤", price: 40 },
    { id: "m-rings", spot: "market-right", art: "ringtoss", name: "套圈圈", price: 30 },
    { id: "m-fish", spot: "market-right", art: "fishpool", name: "撈金魚", price: 35 },
    { id: "m-marbles", spot: "market-right", art: "marbles", name: "彈珠台", price: 40 },
    { id: "m-haws", spot: "market-toy", art: "tanghulu", name: "糖葫蘆", price: 10 },
    { id: "m-corn", spot: "market-toy", art: "roastcorn", name: "烤玉米", price: 10 },
    { id: "m-bag", spot: "market-toy", art: "fishbag", name: "一袋金魚", price: 15 },
  ];

  function roomById(id) {
    return ROOMS.find((room) => room.id === id) || null;
  }

  function spotById(id) {
    return SPOTS.find((spot) => spot.id === id) || null;
  }

  function spotsIn(roomId) {
    return SPOTS.filter((spot) => spot.room === roomId);
  }

  function roomOpen(rewards, roomId) {
    const room = roomById(roomId);
    if (!room) return false;
    if (!room.price) return true;
    return Array.isArray(rewards && rewards.rooms) && rewards.rooms.includes(roomId);
  }

  // The room the friend is in now. A room that is not open (or unknown) shows 房間.
  function currentRoom(rewards) {
    const id = rewards && rewards.room;
    return roomOpen(rewards, id) ? id : "home";
  }

  // Open a room with coins; the friend moves there at once.
  //   result.did: "opened" | "open" (already) | "short" | "unknown"
  function openRoom(rewards, roomId) {
    const room = roomById(roomId);
    if (!room) return { did: "unknown", rewards };
    if (roomOpen(rewards, roomId)) return { did: "open", rewards, room };
    const paid = spend(rewards, room.price);
    if (!paid.ok) return { did: "short", rewards, short: paid.short, room };
    const rooms = (Array.isArray(rewards.rooms) ? rewards.rooms : []).concat(roomId);
    return { did: "opened", rewards: Object.assign({}, paid.rewards, { rooms, room: roomId }), room };
  }

  // Go to another room. A room that is not open yet stays shut.
  //   result.did: "moved" | "here" | "shut" | "unknown"
  function goRoom(rewards, roomId) {
    const room = roomById(roomId);
    if (!room) return { did: "unknown", rewards };
    if (!roomOpen(rewards, roomId)) return { did: "shut", rewards, room };
    if (currentRoom(rewards) === roomId) return { did: "here", rewards, room };
    return { did: "moved", rewards: Object.assign({}, rewards, { room: roomId }), room };
  }

  function furnitureById(id) {
    return furniture.find((item) => item.id === id) || null;
  }

  // Tap on a thing in the shop: buy it and put it up, or (once owned) put it up / away for free.
  // Pieces for a room that is not open yet cannot be bought.
  //   result.did: "bought" | "placed" | "removed" | "short" | "shut" | "unknown"
  function tapFurniture(rewards, id) {
    const item = furnitureById(id);
    if (!item) return { did: "unknown", rewards };
    const spot = spotById(item.spot);
    if (!roomOpen(rewards, spot.room)) return { did: "shut", rewards, item };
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

  // What stands in each spot right now (every room): spot id -> furniture item.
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

  // What is still in the machine for this child: things not owned yet, and a toy only once its place is open.
  // The glass of the machine shows one capsule for each, so a child sees how many are left.
  function pool(rewards) {
    const have = haveIds(rewards);
    return items.filter((item) => !have.has(item.id) && (item.kind !== "toy" || roomOpen(rewards, item.room)));
  }

  // Toys that wait until their place is opened.
  function waiting(rewards) {
    const have = haveIds(rewards);
    return items.filter((item) => item.kind === "toy" && !have.has(item.id) && !roomOpen(rewards, item.room));
  }

  // A thing the child has for an old one (js/wear.js) counts as had.
  function haveIds(rewards) {
    return new Set(((rewards && rewards.capsules) || []).concat(...wear.owned(rewards)));
  }

  function pickItem(list, rng) {
    const roll = typeof rng === "function" ? rng : Math.random;
    const levels = [1, 2, 3].filter((stars) => list.some((item) => item.stars === stars));
    if (!levels.length) return null;
    let at = roll() * levels.reduce((sum, stars) => sum + ODDS[stars], 0);
    const stars = levels.find((level) => { at -= ODDS[level]; return at < 0; }) || levels[levels.length - 1];
    const same = list.filter((item) => item.stars === stars);
    return same[Math.min(same.length - 1, Math.floor(roll() * same.length))];
  }

  // One turn. Never a thing the child has already (TY said yes to it, 2026-12-28), so nothing is given back.
  // Paid and kept at once: closing the app before the capsule is open loses nothing.
  //   result.did: "got" | "short" | "empty" (everything is collected: a turn is free, js/capsule-machine.js)
  function turn(rewards, rng) {
    const item = pickItem(pool(rewards), rng);
    if (!item) return { did: "empty", rewards };
    const paid = spend(rewards, SPIN_COST);
    if (!paid.ok) return { did: "short", rewards, short: paid.short };
    return { did: "got", item, rewards: Object.assign({}, paid.rewards, { capsules: (paid.rewards.capsules || []).concat(item.id) }) };
  }

  function byId(id) {
    return items.find((item) => item.id === id) || null;
  }

  return {
    SPIN_COST,
    ODDS,
    items,
    ROOMS,
    SPOTS,
    roomById,
    spotById,
    spotsIn,
    roomOpen,
    currentRoom,
    openRoom,
    goRoom,
    furniture,
    furnitureById,
    tapFurniture,
    roomSetup,
    coinsFor,
    credit,
    spend,
    pool,
    waiting,
    pickItem,
    turn,
    byId,
  };
});
