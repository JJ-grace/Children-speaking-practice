(function (root, factory) {
  const part = factory();
  if (typeof module === "object" && module.exports) module.exports = part;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreParts = Object.assign(root.BOBO.exploreParts || {}, { sea: part });
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // More questions of 小小探險家 (大海, 台灣動物, 廚房, 世界). js/explore.js explains the fields and joins them to its own.
  // Every answer and explanation was read on two pages each (TY, 2026-12-25: 「答案要驗證」); what is only mostly true says so
  // (大部分, 很多, 有的, 常常).
  const QUESTIONS = [
    // 大海
    { id: "clownfish", theme: "大海", name: "小丑魚的家", level: 1, layout: "three", say: "小丑魚住在誰的身上？", ask: "小丑魚住在誰的身上？", guesses: ["shark", "anemone", "turtle"], right: "anemone", now: "小丑魚住在海葵身上！", why: "海葵會刺別的魚，小丑魚不怕，躲在裡面很安全。" },
    { id: "eightarms", theme: "大海", name: "章魚的腳", level: 1, layout: "tall", all: true, say: "章魚有幾隻長長的腳？", ask: "章魚有幾隻長長的腳？", guesses: ["four", "eight", "two"], right: "eight", now: "章魚有八隻腳！", why: "腳上有好多吸盤，可以抓緊東西。" },
    { id: "crabwalk", theme: "大海", name: "螃蟹走路", level: 1, layout: "two", say: "大部分的螃蟹，怎麼走路？", ask: "大部分的螃蟹，怎麼走路？", guesses: ["ahead", "side"], right: "side", now: "大部分的螃蟹橫著走！", why: "螃蟹的腳往旁邊彎，橫著走比較快。" },
    { id: "puffer", theme: "大海", name: "河豚變變變", level: 1, layout: "three", say: "河豚遇到危險，會變成怎麼樣？", ask: "河豚遇到危險，會變成怎麼樣？", guesses: ["round", "flat", "thin"], right: "round", now: "變得圓圓鼓鼓的！", why: "河豚喝進好多水，變得好大，別的魚就很難吞下牠。" },
    { id: "bluewhale", theme: "大海", name: "最大的動物", level: 1, layout: "tall", say: "世界上最大的動物是誰？", ask: "世界上最大的動物是誰？", guesses: ["elephant", "giraffe", "whale"], right: "whale", now: "藍鯨最大！", why: "藍鯨住在大海裡，有的比兩輛公車接起來還長。" },
    { id: "ink", theme: "大海", name: "章魚噴墨", level: 2, layout: "three", say: "很多章魚遇到危險，會噴出什麼？", ask: "章魚遇到危險，會噴出什麼？", guesses: ["juice", "ink", "fire"], right: "ink", now: "噴出黑黑的墨汁！", why: "水變得黑黑的，敵人看不清楚，章魚就趕快逃走。" },
    { id: "plasticsea", theme: "大海", name: "海裡的塑膠袋", level: 2, layout: "three", say: "海龜可能把塑膠袋，當成什麼吃掉？", ask: "海龜把塑膠袋當成什麼吃掉？", guesses: ["jelly", "stone", "shoe"], right: "jelly", now: "當成水母了！", why: "海龜吃到塑膠袋會生病。垃圾不可以丟進海裡。" },
    { id: "turtleegg", theme: "大海", name: "海龜生蛋", level: 2, layout: "three", say: "海龜媽媽去哪裡生蛋？", ask: "海龜媽媽去哪裡生蛋？", guesses: ["sea", "sand", "tree"], right: "sand", now: "爬到沙灘上生蛋！", why: "海龜媽媽在沙灘挖一個洞，生完蛋，再用沙蓋起來。" },
    { id: "coral", theme: "大海", name: "珊瑚是什麼", level: 3, layout: "three", say: "海裡的珊瑚，其實是什麼？", ask: "海裡的珊瑚，其實是什麼？", guesses: ["flowers", "animals", "branch"], right: "animals", now: "是好多小動物！", why: "好多小小的珊瑚蟲住在一起，有的長得像一棵樹。" },
    { id: "deeplight", theme: "大海", name: "深海的小燈", level: 3, layout: "three", say: "深海好黑，有的魚頭上有什麼？", ask: "深海好黑，有的魚頭上有什麼？", guesses: ["hat", "flower", "lamp"], right: "lamp", now: "有會發光的小燈！", why: "小魚看到光游過來，就被牠吃掉了。" },
    // 台灣動物
    { id: "blackbear", theme: "台灣動物", name: "台灣黑熊", level: 1, layout: "three", say: "台灣黑熊的胸前，白白的毛像什麼？", ask: "黑熊胸前白白的毛，像什麼？", guesses: ["sun", "moon", "star"], right: "moon", now: "像彎彎的月亮！", why: "台灣黑熊全身黑黑的，胸前有一塊彎彎的白毛。" },
    { id: "bluemagpie", theme: "台灣動物", name: "台灣藍鵲", level: 1, layout: "tall", say: "台灣藍鵲的尾巴，是什麼樣子？", ask: "台灣藍鵲的尾巴，是什麼樣子？", guesses: ["short", "long", "none"], right: "long", now: "尾巴長長的！", why: "藍藍的身體，紅紅的嘴巴，只有台灣才有這種鳥。" },
    { id: "sikadeer", theme: "台灣動物", name: "梅花鹿", level: 1, layout: "three", say: "夏天，梅花鹿的身上有什麼？", ask: "夏天，梅花鹿的身上有什麼？", guesses: ["dots", "stripes", "stars"], right: "dots", now: "有白色的點點！", why: "點點像一朵一朵的梅花，所以叫梅花鹿。" },
    { id: "treefrog", theme: "台灣動物", name: "樹蛙爬高高", level: 1, layout: "three", say: "樹蛙爬得高高的，靠什麼才不會掉？", ask: "樹蛙爬高高，靠什麼不會掉？", guesses: ["shoes", "pads", "glue"], right: "pads", now: "靠圓圓的吸盤！", why: "樹蛙用吸盤貼住葉子，爬高高也不容易掉下來。" },
    { id: "spoonbill", theme: "台灣動物", name: "黑面琵鷺", level: 2, layout: "three", say: "黑面琵鷺的嘴巴，像什麼？", ask: "黑面琵鷺的嘴巴，像什麼？", guesses: ["spoon", "needle", "hook"], right: "spoon", now: "像扁扁的湯匙！", why: "嘴巴在水裡左右掃一掃，碰到小魚就夾起來。" },
    { id: "leopardcat", theme: "台灣動物", name: "石虎", level: 2, layout: "three", say: "台灣的石虎，長得很像誰？", ask: "台灣的石虎，長得很像誰？", guesses: ["rabbit", "pig", "cat"], right: "cat", now: "石虎長得很像小貓！", why: "石虎身上有斑點。山邊的路，車子要開慢一點。" },
    { id: "pangolin", theme: "台灣動物", name: "穿山甲", level: 2, layout: "three", say: "穿山甲遇到危險，會怎麼做？", ask: "穿山甲遇到危險，會怎麼做？", guesses: ["fly", "ball", "sing"], right: "ball", now: "把自己捲成一顆球！", why: "身上有硬硬的鱗片，像穿了盔甲，可以保護自己。" },
    { id: "birdwinter", theme: "台灣動物", name: "飛來過冬", level: 3, layout: "three", say: "黑面琵鷺冬天為什麼飛來台灣？", ask: "黑面琵鷺冬天為什麼來台灣？", guesses: ["snow", "shop", "fish"], right: "fish", now: "來找小魚吃！", why: "北方冬天好冷。飛到暖一點的台灣，小魚比較好找。" },
    { id: "glide", theme: "台灣動物", name: "飛鼠滑翔", level: 3, layout: "three", say: "飛鼠怎麼從這棵樹，滑到那棵樹？", ask: "飛鼠怎麼滑到另一棵樹？", guesses: ["wings", "skin", "umbrella"], right: "skin", now: "張開身上的皮！", why: "手和腳中間有一大片皮，張開來，像一張小毯子。" },
    { id: "coldsalmon", theme: "台灣動物", name: "櫻花鉤吻鮭", level: 3, layout: "three", say: "櫻花鉤吻鮭這種魚，住在台灣哪裡？", ask: "櫻花鉤吻鮭這種魚，住哪裡？", guesses: ["stream", "spring", "sea"], right: "stream", now: "住在山上冷冷的溪水裡！", why: "以前剩很少，大家保護牠們，現在慢慢變多了。" },
    // 廚房
    { id: "boiledegg", theme: "廚房", name: "煮雞蛋", level: 1, layout: "three", say: "雞蛋煮熟了，蛋白變成什麼顏色？", ask: "雞蛋煮熟，蛋白變什麼顏色？", guesses: ["white", "blue", "green"], right: "white", now: "變成白色了！", why: "生的蛋白透明水水的，煮熟就變白變硬。請大人煮。" },
    { id: "popcorn", theme: "廚房", name: "砰，爆米花", level: 1, layout: "three", say: "有一種乾玉米粒，加熱後會變成什麼？", ask: "乾玉米粒加熱後，變成什麼？", guesses: ["lolly", "popcorn", "noodles"], right: "popcorn", now: "變成爆米花了！", why: "裡面的水變成水蒸氣，把硬硬的殼撐破。請大人做。" },
    { id: "noodles", theme: "廚房", name: "煮麵條", level: 1, layout: "two", say: "硬硬的麵條放進熱水煮，會怎麼樣？", ask: "麵條放進熱水煮，會怎麼樣？", guesses: ["soft", "hard"], right: "soft", now: "麵條變軟了！", why: "麵條在熱水裡吸了水，就變軟。要請大人煮。" },
    { id: "ricewater", theme: "廚房", name: "煮白飯", level: 1, layout: "three", say: "把米煮成白飯，要加什麼？", ask: "把米煮成白飯，要加什麼？", guesses: ["water", "mud", "sand"], right: "water", now: "要加水！", why: "米一邊煮，一邊吸水，就變得又胖又軟。" },
    { id: "icepop", theme: "廚房", name: "做冰棒", level: 1, layout: "three", say: "果汁放進冷凍庫，會變成什麼？", ask: "果汁放進冷凍庫，會變成什麼？", guesses: ["soup", "ice", "cookie"], right: "ice", now: "變成硬硬的冰！", why: "果汁裡有很多水，變得很冷很冷，就會結成冰。" },
    { id: "raisin", theme: "廚房", name: "曬葡萄", level: 1, layout: "three", say: "葡萄曬得乾乾的，會變成什麼？", ask: "葡萄曬得乾乾的，會變成什麼？", guesses: ["cherry", "raisin", "melon"], right: "raisin", now: "變成葡萄乾了！", why: "葡萄裡的水跑掉了，就變得小小的、皺皺的。" },
    { id: "toast", theme: "廚房", name: "烤吐司", level: 1, layout: "three", say: "白吐司放進烤麵包機，會怎麼樣？", ask: "白吐司放進烤麵包機會怎樣？", guesses: ["crisp", "wet", "pink"], right: "crisp", now: "變黃，也變脆了！", why: "熱把吐司烤得黃黃脆脆。機器很燙，請大人幫忙。" },
    { id: "applebrown", theme: "廚房", name: "切開的蘋果", level: 2, layout: "three", say: "蘋果切開放一會兒，會變什麼顏色？", ask: "切開的蘋果，會變什麼顏色？", guesses: ["blue", "purple", "brown"], right: "brown", now: "變成咖啡色了！", why: "切開的蘋果碰到空氣，就會慢慢變色。" },
    { id: "dough", theme: "廚房", name: "麵團變胖", level: 2, layout: "two", say: "做麵包的麵團放一會兒，會怎麼樣？", ask: "麵團放一會兒，會怎麼樣？", guesses: ["small", "big"], right: "big", now: "麵團變胖了！", why: "裡面的酵母會吐出小氣泡，把麵團撐得鼓鼓的。" },
    { id: "jelly", theme: "廚房", name: "做果凍", level: 2, layout: "three", say: "煮好的果凍水放進冰箱，會變成什麼？", ask: "果凍水放冰箱，會變成什麼？", guesses: ["soup", "jelly", "stone"], right: "jelly", now: "變成軟軟的果凍！", why: "果凍粉在熱水裡化開，變冷以後，就會凝固。" },
    { id: "onion", theme: "廚房", name: "切洋蔥", level: 2, layout: "three", say: "切洋蔥的時候，為什麼會流眼淚？", ask: "切洋蔥為什麼會流眼淚？", guesses: ["sorry", "gas", "sleepy"], right: "gas", now: "因為有刺刺的氣！", why: "切開的洋蔥跑出刺刺的氣，眼淚幫忙把它洗掉。" },
    { id: "eggfoam", theme: "廚房", name: "打蛋白", level: 3, layout: "three", say: "用打蛋器一直打蛋白，會變成什麼？", ask: "一直打蛋白，會變成什麼？", guesses: ["foam", "oil", "sand"], right: "foam", now: "變成白白的泡泡！", why: "打進好多空氣，就像雲一樣，可以拿來做蛋糕。" },
    { id: "soysauce", theme: "廚房", name: "醬油怎麼來", level: 3, layout: "three", say: "黑黑的醬油，常常是用什麼做的？", ask: "醬油常常是用什麼做的？", guesses: ["soy", "cola", "ink"], right: "soy", now: "常常是用黃豆做的！", why: "老方法把黃豆、小麥和鹽水放好幾個月，變成醬油。" },
    { id: "yogurt", theme: "廚房", name: "做優格", level: 3, layout: "three", say: "牛奶加了好的細菌，會變成什麼？", ask: "牛奶加好的細菌，會變什麼？", guesses: ["juice", "yogurt", "oil"], right: "yogurt", now: "變成優格了！", why: "好的細菌讓牛奶變酸，也變得濃濃的。" },
    { id: "redcabbage", theme: "廚房", name: "紫色變變變", level: 3, layout: "three", say: "紫色高麗菜水加檸檬汁，變什麼顏色？", ask: "加了檸檬汁，變什麼顏色？", guesses: ["pink", "green", "black"], right: "pink", now: "變成粉紅色了！", why: "檸檬汁酸酸的。紫色的菜汁碰到酸，就變粉紅色。" },
    // 世界
    { id: "seaaround", theme: "世界", name: "台灣在哪裡", level: 1, layout: "three", say: "台灣的四周，都是什麼？", ask: "台灣的四周，都是什麼？", guesses: ["desert", "snow", "sea"], right: "sea", now: "台灣的四周都是大海！", why: "台灣是一個島，往哪邊一直走，都會走到海邊。" },
    { id: "farplane", theme: "世界", name: "去很遠的國家", level: 1, layout: "three", say: "要去很遠的國家，坐什麼最快？", ask: "要去很遠的國家，坐什麼最快？", guesses: ["ship", "plane", "bike"], right: "plane", now: "坐飛機最快！", why: "大船要走好幾天，飛機不用一天就飛到了。" },
    { id: "icehome", theme: "世界", name: "企鵝的家", level: 1, layout: "three", say: "最大的企鵝，住在什麼樣的地方？", ask: "最大的企鵝，住在哪裡？", guesses: ["desert", "ice", "forest"], right: "ice", now: "住在冰冰的南極！", why: "皇帝企鵝是最大的企鵝。南極到處都是冰和雪。" },
    { id: "watercity", theme: "世界", name: "水上的城市", level: 2, layout: "three", say: "有個城市用水當馬路，大家坐什麼？", ask: "用水當馬路的城市，坐什麼？", guesses: ["bus", "boat", "train"], right: "boat", now: "大家坐船！", why: "義大利的威尼斯有好多水道，船就像那裡的公車。" },
    { id: "pyramid", theme: "世界", name: "埃及的沙漠", level: 2, layout: "three", say: "去埃及的沙漠，可以看到什麼？", ask: "去埃及的沙漠，可以看到什麼？", guesses: ["wheel", "snowman", "pyramid"], right: "pyramid", now: "看到好大的金字塔！", why: "很久以前的人用大石頭蓋的，是國王的墳墓。" },
    { id: "yurt", theme: "世界", name: "帶得走的房子", level: 2, layout: "tall", say: "草原上，哪種房子可以拆下來帶走？", ask: "哪種房子可以拆下來帶走？", guesses: ["yurt", "brick", "tower"], right: "yurt", now: "蒙古包可以帶走！", why: "有些養羊的人會搬家，房子拆下來，再搭起來。" },
    { id: "aussie", theme: "世界", name: "澳洲的季節", level: 3, layout: "three", say: "台灣是夏天，澳洲是什麼季節？", ask: "台灣是夏天，澳洲是什麼季節？", guesses: ["summer", "spring", "winter"], right: "winter", now: "澳洲是冬天！", why: "澳洲在地球的南半邊，季節和台灣相反。" },
    { id: "farnight", theme: "世界", name: "紐約現在幾點", level: 3, layout: "two", say: "台灣早上九點，美國紐約是什麼時候？", ask: "台灣早上，紐約是什麼時候？", guesses: ["day", "night"], right: "night", now: "紐約是晚上！", why: "地球圓圓的，這時候太陽照著台灣，照不到紐約。" },
    { id: "everest", theme: "世界", name: "最高的山", level: 3, layout: "three", say: "世界上最高的山，是哪一座？", ask: "世界上最高的山，是哪一座？", guesses: ["yushan", "everest", "fuji"], right: "everest", now: "聖母峰最高！", why: "聖母峰有八千多公尺高。台灣最高的山是玉山。" },
    { id: "longwall", theme: "世界", name: "萬里長城", level: 3, layout: "three", say: "中國的萬里長城，以前用來做什麼？", ask: "萬里長城以前用來做什麼？", guesses: ["enemy", "laundry", "slide"], right: "enemy", now: "用來擋住敵人！", why: "士兵看到敵人來，就點火、放煙，告訴大家。" },
  ];
  // What each card is called while it lights up.
  const SAYS = {
    clownfish: { anemone: "海葵", shark: "鯊魚", turtle: "海龜" },
    eightarms: { eight: "八隻", four: "四隻", two: "兩隻" },
    crabwalk: { side: "橫著走", ahead: "往前走" },
    puffer: { round: "圓圓鼓鼓的", flat: "扁扁平平的", thin: "細細長長的" },
    bluewhale: { whale: "藍鯨", elephant: "大象", giraffe: "長頸鹿" },
    ink: { ink: "黑黑的墨汁", juice: "甜甜的果汁", fire: "紅紅的火" },
    plasticsea: { jelly: "水母", stone: "石頭", shoe: "鞋子" },
    turtleegg: { sand: "沙灘上", sea: "大海裡", tree: "大樹上" },
    coral: { animals: "好多小動物", flowers: "彩色的花朵", branch: "大樹的樹枝" },
    deeplight: { lamp: "發光的小燈", hat: "紅色的帽子", flower: "漂亮的花朵" },
    blackbear: { moon: "彎彎的月亮", sun: "圓圓的太陽", star: "小小的星星" },
    bluemagpie: { long: "長長的", short: "短短的", none: "沒有尾巴" },
    sikadeer: { dots: "白色的點點", stripes: "藍色的條紋", stars: "黃色的星星" },
    treefrog: { pads: "圓圓的吸盤", shoes: "小小的鞋子", glue: "一瓶膠水" },
    spoonbill: { spoon: "扁扁的湯匙", needle: "尖尖的針", hook: "彎彎的鉤子" },
    leopardcat: { cat: "小貓", rabbit: "兔子", pig: "小豬" },
    pangolin: { ball: "捲成一顆球", fly: "飛到天上", sing: "大聲唱歌" },
    birdwinter: { fish: "來找小魚吃", snow: "想要玩雪", shop: "來買衣服" },
    glide: { skin: "張開身上的皮", wings: "揮動大翅膀", umbrella: "拿著小雨傘" },
    coldsalmon: { stream: "冷冷的溪水", spring: "熱熱的溫泉", sea: "鹹鹹的大海" },
    boiledegg: { white: "白色", blue: "藍色", green: "綠色" },
    popcorn: { popcorn: "爆米花", lolly: "棒棒糖", noodles: "長麵條" },
    noodles: { soft: "變得軟軟的", hard: "變得更硬" },
    ricewater: { water: "水", mud: "泥巴", sand: "沙子" },
    icepop: { ice: "硬硬的冰", soup: "熱熱的湯", cookie: "脆脆的餅乾" },
    raisin: { raisin: "葡萄乾", cherry: "櫻桃", melon: "西瓜" },
    toast: { crisp: "變黃變脆", wet: "變濕變軟", pink: "變成粉紅色" },
    applebrown: { brown: "咖啡色", blue: "藍色", purple: "紫色" },
    dough: { big: "變得胖胖的", small: "變得小小的" },
    jelly: { jelly: "軟軟的果凍", soup: "熱熱的湯", stone: "硬硬的石頭" },
    onion: { gas: "有刺刺的氣", sorry: "洋蔥好可憐", sleepy: "太想睡覺了" },
    eggfoam: { foam: "白白的泡泡", oil: "黃黃的油", sand: "乾乾的沙子" },
    soysauce: { soy: "黃豆", cola: "可樂", ink: "墨水" },
    yogurt: { yogurt: "優格", juice: "橘子汁", oil: "沙拉油" },
    redcabbage: { pink: "粉紅色", green: "綠色", black: "黑色" },
    seaaround: { sea: "大海", desert: "沙漠", snow: "雪地" },
    farplane: { plane: "飛機", ship: "大船", bike: "腳踏車" },
    icehome: { ice: "冰冰的南極", desert: "熱熱的沙漠", forest: "熱熱的森林" },
    watercity: { boat: "船", bus: "公車", train: "火車" },
    pyramid: { pyramid: "金字塔", wheel: "摩天輪", snowman: "大雪人" },
    yurt: { yurt: "蒙古包", brick: "磚頭房子", tower: "高高的大樓" },
    aussie: { winter: "冬天", summer: "夏天", spring: "春天" },
    farnight: { night: "晚上", day: "早上" },
    everest: { everest: "聖母峰", yushan: "玉山", fuji: "富士山" },
    longwall: { enemy: "擋住敵人", laundry: "曬衣服", slide: "當溜滑梯" },
  };
  // Which side of a round these themes count as (js/explore.js SIDE_MOST). The rest are 社會.
  const NATURE = ["台灣動物", "廚房"];
  const STEAM = [];
  return { QUESTIONS, SAYS, NATURE, STEAM };
});
