(function (root, factory) {
  const part = factory();
  if (typeof module === "object" && module.exports) module.exports = part;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreParts = Object.assign(root.BOBO.exploreParts || {}, { wild: part });
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // More questions of 小小探險家 (昆蟲, 四季, 天氣, 山和河, 遊樂場; TY, 2026-12-29: 「探險家加100題」).
  // js/explore.js explains the fields and joins them to its own.
  const QUESTIONS = [
    // 昆蟲
    { id: "cicada", theme: "昆蟲", name: "夏天的歌聲", level: 1, layout: "three", say: "夏天，誰在樹上一直大聲唧唧叫？", ask: "誰在樹上大聲唧唧叫？", guesses: ["cicada", "butterfly", "snail"], right: "cicada", now: "是蟬在叫！", why: "會大聲叫的是男生蟬，牠想請女生蟬飛過來。" },
    { id: "mosqblood", theme: "昆蟲", name: "蚊子叮人", level: 1, layout: "three", say: "蚊子叮人，是想要喝什麼？", ask: "蚊子叮人，想要喝什麼？", guesses: ["blood", "sweat", "tears"], right: "blood", now: "想要一點點血！", why: "只有蚊子媽媽會叮人，牠要用血來生蛋。" },
    { id: "butterflystraw", theme: "昆蟲", name: "蝴蝶的嘴巴", level: 1, layout: "three", say: "蝴蝶喝花蜜的嘴巴，像什麼？", ask: "蝴蝶喝花蜜的嘴巴像什麼？", guesses: ["straw", "spoon", "scissors"], right: "straw", now: "像長長的吸管！", why: "喝完花蜜，長長的嘴巴會捲起來，收成一個小圈圈。" },
    { id: "cicadababy", theme: "昆蟲", name: "蟬寶寶的家", level: 2, layout: "three", say: "蟬寶寶長大以前，住在哪裡？", ask: "蟬寶寶住在哪裡？", guesses: ["soil", "water", "cloud"], right: "soil", now: "蟬寶寶住在土裡面！", why: "蟬寶寶在土裡喝樹根的汁，常常住好幾年，才爬出來。" },
    { id: "dragonbaby", theme: "昆蟲", name: "蜻蜓寶寶", level: 2, layout: "three", say: "蜻蜓寶寶長出翅膀以前，住在哪裡？", ask: "蜻蜓寶寶住在哪裡？", guesses: ["water", "soil", "nest"], right: "water", now: "蜻蜓寶寶住在水裡面！", why: "蜻蜓寶寶在水裡抓蟲吃，長大了爬出來，才有翅膀飛。" },
    { id: "sixlegs", theme: "昆蟲", name: "數一數腳", level: 2, layout: "three", say: "螞蟻、蝴蝶和瓢蟲，都有幾隻腳？", ask: "螞蟻、蝴蝶、瓢蟲幾隻腳？", guesses: ["six", "two", "ten"], right: "six", now: "牠們都有六隻腳！", why: "有六隻腳的小蟲，叫做昆蟲。蜘蛛有八隻腳，不是昆蟲。" },
    { id: "stickbug", theme: "昆蟲", name: "像樹枝的蟲", level: 2, layout: "three", say: "有一種蟲長得像樹枝，有什麼好處？", ask: "蟲長得像樹枝，有什麼好處？", guesses: ["hidden", "sing", "glow"], right: "hidden", now: "小鳥就找不到牠！", why: "這種蟲叫竹節蟲，常常不動，有時候會學樹枝搖一搖。" },
    { id: "queenbee", theme: "昆蟲", name: "蜜蜂的女王", level: 2, layout: "three", say: "蜜蜂的家裡，誰負責生蛋？", ask: "蜜蜂的家裡，誰生蛋？", guesses: ["queen", "worker", "ant"], right: "queen", now: "是大大的女王蜂！", why: "一個家大部分只有一隻女王蜂。別的蜜蜂有的採花蜜，有的照顧寶寶。" },
    { id: "silkcloth", theme: "昆蟲", name: "蠶寶寶的絲", level: 2, layout: "three", say: "蠶寶寶吐的絲，可以做成什麼？", ask: "蠶寶寶的絲，可以做什麼？", guesses: ["scarf", "noodle", "window"], right: "scarf", now: "可以做滑滑的絲巾！", why: "蠶寶寶吐絲把自己包起來。那條絲好長好長，可以織布。" },
    { id: "ladyplay", theme: "昆蟲", name: "瓢蟲遇到危險", level: 2, layout: "three", say: "瓢蟲遇到危險，有時候會怎麼做？", ask: "瓢蟲遇到危險，會怎麼做？", guesses: ["still", "ink", "big"], right: "still", now: "縮起腳，假裝不會動！", why: "瓢蟲還會流出臭臭的水，小鳥就不太想吃牠了。" },
    { id: "molt", theme: "昆蟲", name: "皮太緊了", level: 2, layout: "three", say: "毛毛蟲越長越大，皮太緊了，怎麼辦？", ask: "毛毛蟲的皮太緊了，怎麼辦？", guesses: ["shed", "bath", "sew"], right: "shed", now: "脫掉舊的皮！", why: "舊皮下面有新的皮，比較鬆，毛毛蟲又可以長大了。" },
    { id: "dung", theme: "昆蟲", name: "滾球的蟲", level: 2, layout: "three", say: "有的糞金龜會滾圓圓的球，那是什麼？", ask: "糞金龜滾的球，是什麼？", guesses: ["poop", "choco", "stone"], right: "poop", now: "是動物的大便！", why: "糞金龜把大便滾回家，可以自己吃，也可以在裡面生蛋。" },
    { id: "beetlehorn", theme: "昆蟲", name: "獨角仙的角", level: 3, layout: "three", say: "獨角仙頭上長長的角，用來做什麼？", ask: "獨角仙的角，用來做什麼？", guesses: ["push", "drink", "listen"], right: "push", now: "用來推開別隻獨角仙！", why: "只有男生有長長的角，牠們推來推去，搶樹汁喝。" },
    { id: "cricketear", theme: "昆蟲", name: "蟋蟀的耳朵", level: 3, layout: "three", say: "蟋蟀的耳朵，長在身體的哪裡？", ask: "蟋蟀的耳朵，長在哪裡？", guesses: ["leg", "head", "tail"], right: "leg", now: "長在前面的腳上！", why: "蟋蟀前腳上有小小的耳朵，聽得到別的蟋蟀在唱歌。" },
    { id: "butterflyfeet", theme: "昆蟲", name: "蝴蝶嚐味道", level: 3, layout: "three", say: "蝴蝶停在葉子上，用哪裡嚐味道？", ask: "蝴蝶在葉子上，用哪裡嚐？", guesses: ["feet", "wing", "eye"], right: "feet", now: "用腳嚐味道！", why: "蝴蝶媽媽踩一踩，就知道這片葉子寶寶能不能吃。" },
    { id: "fireflytalk", theme: "昆蟲", name: "螢火蟲的光", level: 3, layout: "three", say: "螢火蟲一閃一閃，是在做什麼？", ask: "螢火蟲一閃一閃，在做什麼？", guesses: ["friend", "warm", "read"], right: "friend", now: "是在找同伴！", why: "不一樣的螢火蟲，閃的方法也不一樣，同伴一看就知道。" },
    { id: "flyrub", theme: "昆蟲", name: "蒼蠅搓搓腳", level: 3, layout: "three", say: "蒼蠅停下來，為什麼一直搓腳？", ask: "蒼蠅為什麼一直搓腳？", guesses: ["clean", "sleep", "clap"], right: "clean", now: "把腳弄乾淨！", why: "腳上有髒東西，牠就搓一搓。蒼蠅還會用腳嚐味道呢。" },
    { id: "antennae", theme: "昆蟲", name: "螞蟻碰一碰", level: 2, layout: "three", say: "兩隻螞蟻碰面，用什麼認出同伴？", ask: "螞蟻碰面，用什麼認同伴？", guesses: ["feeler", "foot", "mouth"], right: "feeler", now: "用頭上的觸角！", why: "觸角碰一碰，聞到味道，就知道是不是同一家的。" },
    { id: "strider", theme: "昆蟲", name: "站在水上的蟲", level: 3, layout: "three", say: "有一種蟲站在水上不會沉，靠什麼？", ask: "蟲站在水上不會沉，靠什麼？", guesses: ["hair", "boat", "swim"], right: "hair", now: "靠腳上好多細毛！", why: "這種蟲叫水黽，身體很輕，腳上的毛不會濕，就站在水面上。" },
    // 四季
    { id: "autumn", theme: "四季", name: "秋天的樹葉", level: 1, layout: "three", say: "秋天到了，很多樹的葉子會怎麼樣？", ask: "秋天，很多樹葉會怎麼樣？", guesses: ["fall", "blue", "ice"], right: "fall", now: "變黃變紅，再掉下來！", why: "別擔心，到了春天，樹上又會長出新的葉子。" },
    { id: "yearrow", theme: "四季", name: "一年怎麼走", level: 2, layout: "order", say: "從春天開始，一年怎麼走？一張一張排。", ask: "從春天開始，一年怎麼走？", order: ["spring", "summer", "autumn", "winter"], now: "春天、夏天、秋天、冬天！", why: "冬天過完，春天又來了，就這樣一直輪下去。" },
    { id: "longday", theme: "四季", name: "白天比較長", level: 2, layout: "two", say: "台灣的夏天和冬天，哪個白天比較長？", ask: "夏天和冬天，哪個白天長？", guesses: ["summer", "winter"], right: "summer", now: "夏天的白天比較長！", why: "夏天的太陽早早出來，晚晚下山，所以天很晚才黑。" },
    // 天氣
    { id: "snowmelt", theme: "天氣", name: "一碗雪", level: 1, layout: "three", say: "把一碗雪拿進溫暖的家，會變成什麼？", ask: "雪拿進溫暖的家，變成什麼？", guesses: ["water", "sugar", "cotton"], right: "water", now: "雪變成水了！", why: "雪是小小的冰做的，遇到熱就融化，變成一點點水。" },
    { id: "thunderin", theme: "天氣", name: "聽到打雷", level: 2, layout: "three", say: "在公園玩，聽到打雷了，要去哪裡？", ask: "在外面聽到打雷，去哪裡？", guesses: ["house", "tree", "pool"], right: "house", now: "快進房子裡面！", why: "大樹和水池都可能被雷打到，很危險，所以不能去。" },
    { id: "sunset", theme: "天氣", name: "太陽下山", level: 2, layout: "tall", say: "太陽下山的時候，天空常常變什麼顏色？", ask: "太陽下山，天空常變什麼色？", guesses: ["orange", "green", "brown"], right: "orange", now: "變得橘橘紅紅的！", why: "太陽低低的，光要走好遠，最後剩下紅色和橘色的光。" },
    { id: "dew", theme: "天氣", name: "早上的水珠", level: 3, layout: "three", say: "晚上沒下雨，葉子上的水珠哪裡來？", ask: "沒下雨，水珠從哪裡來？", guesses: ["air", "star", "ant"], right: "air", now: "是空氣裡的水！", why: "空氣裡有看不見的水，碰到冷冷的葉子，就變成小水珠。" },
    { id: "fog", theme: "天氣", name: "白白的霧", level: 3, layout: "three", say: "走進山上的霧裡，其實是走進什麼裡面？", ask: "走進霧裡，是走進什麼裡面？", guesses: ["cloud", "milk", "cotton"], right: "cloud", now: "是走進雲裡面！", why: "霧和雲都是好多小水滴，雲靠近地面，就叫做霧。" },
    { id: "hail", theme: "天氣", name: "天上掉冰塊", level: 3, layout: "three", say: "有時候天上會掉冰塊，從哪裡掉下來？", ask: "天上的冰塊，從哪裡掉下來？", guesses: ["cloud", "moon", "fridge"], right: "cloud", now: "從很高的雲裡掉下來！", why: "高高的雲裡好冷，水滴結成冰，越來越重，就掉下來了。" },
    { id: "weathercock", theme: "天氣", name: "屋頂的風向雞", level: 3, layout: "three", say: "屋頂上的風向雞，會告訴我們什麼？", ask: "風向雞會告訴我們什麼？", guesses: ["wind", "time", "food"], right: "wind", now: "風從哪裡來！", why: "風一吹，風向雞就轉過去，頭對著風來的那一邊。" },
    { id: "cloudfloat", theme: "天氣", name: "雲為什麼會飄", level: 3, layout: "three", say: "雲裡有好多水，為什麼可以飄著？", ask: "雲裡有水，為什麼能飄著？", guesses: ["tiny", "rope", "wing"], right: "tiny", now: "因為水滴好小好輕！", why: "小水滴碰在一起，變大變重了，就掉下來變成雨。" },
    { id: "seasky", theme: "天氣", name: "海水去旅行", level: 3, layout: "three", say: "太陽曬著大海，有些海水跑去哪裡？", ask: "太陽曬海水，有些水去哪裡？", guesses: ["sky", "shell", "sun"], right: "sky", now: "飛到天空裡！", why: "水變成看不見的水氣，飛上去變成雲，再下雨掉回來。" },
    // 山和河
    { id: "riverend", theme: "山和河", name: "河水去哪裡", level: 1, layout: "three", say: "河裡的水一直流，最後常常流到哪裡？", ask: "河水一直流，最後到哪裡？", guesses: ["sea", "hilltop", "moon"], right: "sea", now: "流到大海裡！", why: "水從高的地方往低的地方流，好多小河合起來，流到大海。" },
    { id: "waterfall", theme: "山和河", name: "河水掉下來", level: 1, layout: "three", say: "河水流到高高的山崖邊，會變成什麼？", ask: "河水流到山崖邊，變成什麼？", guesses: ["fall", "slide", "tree"], right: "fall", now: "變成瀑布！", why: "水從好高的地方一直掉下來，嘩啦嘩啦，聲音好大。" },
    { id: "colder", theme: "山和河", name: "高高的山頂", level: 2, layout: "two", say: "高高的山上，比山下冷還是熱？", ask: "高山上比較冷，還是比較熱？", guesses: ["cold", "hot"], right: "cold", now: "高山上比較冷！", why: "越高的地方，空氣越冷。夏天去高山玩，也要帶外套。" },
    { id: "sandborn", theme: "山和河", name: "沙子從哪裡來", level: 2, layout: "three", say: "沙灘上的沙子，是從哪裡來的？", ask: "沙灘的沙子，從哪裡來？", guesses: ["rock", "sky", "sugar"], right: "rock", now: "是石頭慢慢碎掉的！", why: "石頭和貝殼被水沖來沖去，越碎越小，就變成沙子。" },
    { id: "oasis", theme: "山和河", name: "沙漠裡的大樹", level: 2, layout: "three", say: "沙漠好乾，哪裡會長出好多樹？", ask: "沙漠裡，哪裡會長好多樹？", guesses: ["water", "dune", "bone"], right: "water", now: "在有水的地方！", why: "地底下的水跑出來，樹和草就長大了，這裡叫做綠洲。" },
    { id: "dune", theme: "山和河", name: "沙漠的沙山", level: 3, layout: "three", say: "沙漠裡高高的沙山，是誰堆的？", ask: "沙漠裡的沙山，是誰堆的？", guesses: ["wind", "camel", "digger"], right: "wind", now: "是風堆起來的！", why: "風把沙子吹過來，越堆越高。風一直吹，沙山還會移動。" },
    { id: "stalactite", theme: "山和河", name: "山洞裡的石頭", level: 3, layout: "three", say: "山洞頂上尖尖的石頭，怎麼來的？", ask: "洞頂尖尖的石頭，怎麼來？", guesses: ["drip", "bat", "glue"], right: "drip", now: "水一滴一滴留下的！", why: "每滴水留下一點點石頭，常常要好幾千年，才變這麼長。" },
    { id: "hotspring", theme: "山和河", name: "熱熱的溫泉", level: 3, layout: "three", say: "溫泉的水熱熱的，是誰加熱的？", ask: "溫泉的水，是誰加熱的？", guesses: ["under", "sun", "stove"], right: "under", now: "是很熱的地底下！", why: "地底下的石頭好燙，水在下面變熱，再從地上冒出來。" },
    { id: "shellmount", theme: "山和河", name: "山上的貝殼", level: 3, layout: "three", say: "有的高山，石頭裡有貝殼，為什麼？", ask: "高山的石頭裡為什麼有貝殼？", guesses: ["sea", "crab", "rain"], right: "sea", now: "因為以前這裡是海！", why: "好久好久以前，海底慢慢被往上推，就變成了高山。" },
    { id: "iceberg", theme: "山和河", name: "海上的冰山", level: 3, layout: "two", say: "海上的冰山，哪一邊比較大？", ask: "海上的冰山，哪邊比較大？", guesses: ["below", "above"], right: "below", now: "水下面的比較大！", why: "冰山大部分都躲在水裡，我們只看到上面一小塊。" },
    // 遊樂場
    { id: "steepslide", theme: "遊樂場", name: "最快的溜滑梯", level: 1, layout: "tall", say: "哪一個溜滑梯，溜下來最快？", ask: "哪一個溜滑梯溜最快？", guesses: ["steep", "gentle", "flat"], right: "steep", now: "很陡的最快！", why: "溜滑梯越陡，下來得越快。要坐好，一個一個溜。" },
    { id: "hotslide", theme: "遊樂場", name: "曬太陽的溜滑梯", level: 1, layout: "three", say: "大太陽一直曬，鐵的溜滑梯會怎麼樣？", ask: "太陽曬，鐵溜滑梯會怎樣？", guesses: ["hot", "ice", "soft"], right: "hot", now: "變得好燙！", why: "溜以前，先請大人摸摸看，不燙了才可以溜。" },
    { id: "swingaway", theme: "遊樂場", name: "有人盪鞦韆", level: 1, layout: "three", say: "有人在盪鞦韆，走路要走哪裡？", ask: "有人盪鞦韆，要走哪裡？", guesses: ["around", "front", "under"], right: "around", now: "離遠一點，繞過去！", why: "鞦韆會盪過來，靠太近會被撞到。繞遠一點最安全。" },
    { id: "swinghigh", theme: "遊樂場", name: "鞦韆盪高高", level: 2, layout: "two", say: "鞦韆往前盪，腳怎麼做會盪更高？", ask: "往前盪，腳怎麼做會更高？", guesses: ["out", "in"], right: "out", now: "腳往前伸直！", why: "往前盪的時候伸直，往後盪的時候彎起來，就越盪越高。" },
    { id: "trampoline", theme: "遊樂場", name: "跳跳床", level: 2, layout: "three", say: "在跳跳床上，是誰把我們往上推？", ask: "跳跳床上，誰把我們往上推？", guesses: ["spring", "wind", "hand"], right: "spring", now: "是旁邊的彈簧！", why: "一踩下去，彈簧就拉長。彈簧想縮回去，就把人往上推。" },
    { id: "sandcastle", theme: "遊樂場", name: "堆沙堡", level: 2, layout: "three", say: "堆沙堡，沙子要怎麼樣才不會散？", ask: "堆沙堡，沙子怎樣才不會散？", guesses: ["damp", "dry", "flood"], right: "damp", now: "加一點點水！", why: "一點點水會把沙子黏在一起，水太多，沙堡就塌下來了。" },
    { id: "spinedge", theme: "遊樂場", name: "旋轉盤", level: 3, layout: "two", say: "坐在旋轉盤上，坐哪裡跑得比較快？", ask: "坐旋轉盤，坐哪裡比較快？", guesses: ["edge", "middle"], right: "edge", now: "坐最外面比較快！", why: "一樣轉一圈，外面要跑好大一圈，中間只動一點點。" },
    { id: "coaster", theme: "遊樂場", name: "雲霄飛車", level: 3, layout: "three", say: "雲霄飛車到了最高點，怎麼衝下來？", ask: "雲霄飛車怎麼從最高點衝下？", guesses: ["roll", "jet", "horse"], right: "roll", now: "是自己滑下來的！", why: "很多雲霄飛車用鍊子拉到最高，再放開，地球就把車往下拉。" },
    { id: "ferris", theme: "遊樂場", name: "摩天輪", level: 3, layout: "two", say: "摩天輪轉到最上面，座位會倒過來嗎？", ask: "摩天輪轉到上面，會倒過來嗎", guesses: ["upright", "flipped"], right: "upright", now: "不會倒過來！", why: "座位是掛在輪子上的，輪子怎麼轉，座位都會自己擺正。" },
  ];
  // What each card is called while it lights up.
  const SAYS = {
    // 昆蟲
    cicada: { cicada: "蟬", butterfly: "蝴蝶", snail: "蝸牛" },
    mosqblood: { blood: "一點點血", sweat: "汗水", tears: "眼淚" },
    butterflystraw: { straw: "長長的吸管", spoon: "湯匙", scissors: "剪刀" },
    cicadababy: { soil: "土裡面", water: "水裡面", cloud: "雲上面" },
    dragonbaby: { water: "水裡面", soil: "土裡面", nest: "鳥巢裡" },
    sixlegs: { six: "六隻", two: "兩隻", ten: "十隻" },
    stickbug: { hidden: "小鳥找不到", sing: "會唱歌", glow: "會發光" },
    queenbee: { queen: "女王蜂", worker: "採蜜的蜜蜂", ant: "螞蟻" },
    silkcloth: { scarf: "滑滑的絲巾", noodle: "麵條", window: "玻璃窗" },
    ladyplay: { still: "縮起腳不動", ink: "噴出墨汁", big: "變得好大" },
    molt: { shed: "脫掉舊皮", bath: "去洗泡泡澡", sew: "用針線縫" },
    dung: { poop: "動物的大便", choco: "巧克力", stone: "石頭" },
    beetlehorn: { push: "推別隻獨角仙", drink: "拿來喝水", listen: "拿來聽聲音" },
    cricketear: { leg: "前面的腳上", head: "頭頂上", tail: "尾巴上" },
    butterflyfeet: { feet: "用腳", wing: "用翅膀", eye: "用眼睛" },
    fireflytalk: { friend: "找同伴", warm: "讓身體變暖", read: "看書" },
    flyrub: { clean: "把腳弄乾淨", sleep: "想要睡覺", clap: "想要拍手" },
    antennae: { feeler: "頭上的觸角", foot: "後面的腳", mouth: "大聲說話" },
    strider: { hair: "腳上好多細毛", boat: "小小的船", swim: "游泳圈" },
    // 四季
    autumn: { fall: "變黃掉下來", blue: "變成藍色", ice: "變成冰塊" },
    yearrow: { spring: "春天，花開了", summer: "夏天，去玩水", autumn: "秋天，葉子掉了", winter: "冬天，圍圍巾" },
    longday: { summer: "夏天", winter: "冬天" },
    // 天氣
    snowmelt: { water: "水", sugar: "糖", cotton: "棉花" },
    thunderin: { house: "房子裡面", tree: "大樹下面", pool: "水池裡面" },
    sunset: { orange: "橘橘紅紅的", green: "綠綠的", brown: "咖啡色" },
    dew: { air: "空氣裡的水", star: "星星掉下來", ant: "螞蟻搬來的" },
    fog: { cloud: "雲", milk: "一杯牛奶", cotton: "棉花" },
    hail: { cloud: "很高的雲裡", moon: "月亮上", fridge: "冰箱裡" },
    weathercock: { wind: "風從哪裡來", time: "現在幾點", food: "晚餐吃什麼" },
    cloudfloat: { tiny: "水滴好小好輕", rope: "有繩子綁著", wing: "雲有翅膀" },
    seasky: { sky: "飛到天空裡", shell: "躲進貝殼裡", sun: "跑到太陽上" },
    // 山和河
    riverend: { sea: "大海", hilltop: "山頂", moon: "月亮" },
    waterfall: { fall: "瀑布", slide: "溜滑梯", tree: "大樹" },
    colder: { cold: "比較冷", hot: "比較熱" },
    sandborn: { rock: "石頭慢慢碎掉", sky: "從天上掉下來", sugar: "糖倒出來的" },
    oasis: { water: "有水的地方", dune: "沙山的上面", bone: "乾乾的石頭上" },
    dune: { wind: "風", camel: "駱駝", digger: "挖土機" },
    stalactite: { drip: "水滴留下來的", bat: "蝙蝠咬出來的", glue: "有人黏上去的" },
    hotspring: { under: "很熱的地底下", sun: "天上的太陽", stove: "廚房的爐子" },
    shellmount: { sea: "以前這裡是海", crab: "螃蟹爬上來", rain: "貝殼像雨掉下來" },
    iceberg: { below: "水下面", above: "水上面" },
    // 遊樂場
    steepslide: { steep: "很陡的", gentle: "有點斜的", flat: "平平的" },
    hotslide: { hot: "變得好燙", ice: "變成冰塊", soft: "變得軟軟的" },
    swingaway: { around: "離遠一點繞過去", front: "鞦韆的前面", under: "鞦韆的下面" },
    swinghigh: { out: "往前伸直", in: "縮在下面" },
    trampoline: { spring: "旁邊的彈簧", wind: "大大的風", hand: "別人的手" },
    sandcastle: { damp: "加一點點水", dry: "曬得乾乾的", flood: "加好多好多水" },
    spinedge: { edge: "最外面", middle: "正中間" },
    coaster: { roll: "自己滑下來", jet: "後面會噴火", horse: "有馬在拉" },
    ferris: { upright: "不會倒過來", flipped: "會倒過來" },
  };
  // Which side of a round these themes count as (js/explore.js SIDE_MOST). The rest are 社會.
  const NATURE = ["昆蟲", "四季", "山和河"];
  const STEAM = ["遊樂場"];
  return { QUESTIONS, SAYS, NATURE, STEAM };
});
