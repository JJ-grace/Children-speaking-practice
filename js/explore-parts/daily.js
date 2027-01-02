(function (root, factory) {
  const part = factory();
  if (typeof module === "object" && module.exports) module.exports = part;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreParts = Object.assign(root.BOBO.exploreParts || {}, { daily: part });
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // More questions of 小小探險家 (玩具, 日用品, 台灣走走; TY, 2026-12-29: 「探險家加100題」).
  // js/explore.js explains the fields and joins them to its own.
  const QUESTIONS = [
    // 玩具
    { id: "spintop", theme: "玩具", name: "陀螺站起來", level: 1, layout: "three", say: "陀螺怎麼樣，才會站著不倒？", ask: "陀螺怎麼樣才不會倒？", guesses: ["fast", "stop", "wet"], right: "fast", now: "轉得好快就不倒！", why: "陀螺越轉越慢，就會開始搖，最後就倒下來了。" },
    { id: "domino", theme: "玩具", name: "推倒骨牌", level: 1, layout: "three", say: "推倒第一塊骨牌，後面的會怎麼樣？", ask: "推倒第一塊，後面會怎樣？", guesses: ["all", "stand", "fly"], right: "all", now: "一塊一塊倒下！", why: "前面那塊倒了，就推倒下一塊，一直傳到最後一塊。" },
    { id: "hourglass", theme: "玩具", name: "沙漏漏完了", level: 1, layout: "three", say: "沙漏的沙子漏完了，怎麼再玩一次？", ask: "沙漏漏完了，怎麼再玩？", guesses: ["flip", "water", "blow"], right: "flip", now: "把沙漏倒過來放！", why: "沙子又會慢慢漏下來。每次漏完的時間都差不多。" },
    { id: "kiterun", theme: "玩具", name: "沒有風的風箏", level: 2, layout: "three", say: "風很小，怎麼讓風箏飛起來？", ask: "風很小，風箏怎麼飛起來？", guesses: ["run", "sit", "cut"], right: "run", now: "拉著線跑一跑！", why: "跑的時候，空氣會推風箏，風箏就飛起來。別靠近電線。" },
    { id: "copter", theme: "玩具", name: "竹蜻蜓飛了", level: 2, layout: "three", say: "竹蜻蜓要飛起來，要怎麼玩？", ask: "竹蜻蜓怎麼玩才會飛？", guesses: ["twist", "water", "shout"], right: "twist", now: "用手搓一搓，再放開！", why: "翅膀斜斜的，轉起來把空氣往下推，就飛上去了。" },
    { id: "pullback", theme: "玩具", name: "往後拉的小車", level: 2, layout: "three", say: "迴力車往後拉，再放開，會怎麼樣？", ask: "迴力車往後拉再放開會怎樣？", guesses: ["forward", "still", "back"], right: "forward", now: "一下子往前衝！", why: "往後拉，裡面的彈簧會捲緊。放開手，彈簧就推車子走。" },
    { id: "marble", theme: "玩具", name: "彈珠撞彈珠", level: 2, layout: "three", say: "彈珠滾過去，撞到另一顆，會怎麼樣？", ask: "彈珠撞到另一顆，會怎樣？", guesses: ["roll", "glue", "grow"], right: "roll", now: "另一顆滾走了！", why: "滾過來的彈珠，把力氣傳給另一顆，另一顆就滾出去。" },
    { id: "doughdry", theme: "玩具", name: "忘記蓋的黏土", level: 2, layout: "three", say: "彩色黏土忘記蓋起來，會怎麼樣？", ask: "黏土忘記蓋，會怎麼樣？", guesses: ["hard", "melt", "grow"], right: "hard", now: "變得硬硬的！", why: "很多黏土裡面有水，水跑到空氣裡，就變乾變硬，玩完要蓋好。" },
    { id: "tumbler", theme: "玩具", name: "不倒翁", level: 3, layout: "three", say: "不倒翁推不倒，因為哪裡很重？", ask: "不倒翁推不倒，哪裡很重？", guesses: ["bottom", "head", "hand"], right: "bottom", now: "因為最下面很重！", why: "重重的在下面，推歪了，又會自己站回來。" },
    { id: "kaleido", theme: "玩具", name: "萬花筒", level: 3, layout: "three", say: "萬花筒裡好多漂亮的花，靠什麼變的？", ask: "萬花筒的花，靠什麼變的？", guesses: ["mirror", "seed", "paint"], right: "mirror", now: "靠裡面的鏡子！", why: "幾片小紙片，被鏡子照來照去，看起來就有好多好多。" },
    { id: "paperfall", theme: "玩具", name: "兩張紙比一比", level: 3, layout: "two", say: "兩張一樣的紙，哪一張掉得比較慢？", ask: "一樣的紙，哪張掉得慢？", guesses: ["flat", "ball"], right: "flat", now: "攤開的紙比較慢！", why: "攤開的紙大大一片，空氣會擋住它，就慢慢飄下來。" },
    { id: "remote", theme: "玩具", name: "遙控車", level: 3, layout: "three", say: "很多遙控車沒有線，怎麼知道要轉彎？", ask: "遙控車怎麼知道要轉彎？", guesses: ["wave", "look", "hear"], right: "wave", now: "收到看不見的電波！", why: "按下按鈕，遙控器送出電波，車子收到就照著做。" },
    // 日用品
    { id: "umbrella", theme: "日用品", name: "雨傘上的雨", level: 1, layout: "three", say: "雨滴掉到雨傘上，會怎麼樣？", ask: "雨滴掉到傘上，會怎麼樣？", guesses: ["slide", "through", "stay"], right: "slide", now: "從傘上滑下去！", why: "雨傘的布不會吸水，雨滴站不住，就一直滑下去。" },
    { id: "mask", theme: "日用品", name: "戴好口罩", level: 1, layout: "tall", say: "戴口罩，要蓋住哪裡才對？", ask: "戴口罩，要蓋住哪裡？", guesses: ["both", "chin", "eyes"], right: "both", now: "鼻子和嘴巴都要蓋住！", why: "打噴嚏的小水滴不容易跑進去，也不容易噴到別人。" },
    { id: "fever", theme: "日用品", name: "量一量體溫", level: 1, layout: "three", say: "覺得身體好燙，用什麼量體溫？", ask: "身體好燙，用什麼量？", guesses: ["thermo", "ruler", "scale"], right: "thermo", now: "用體溫計量一量！", why: "體溫計會告訴我們身體有多熱。發燒了，要告訴大人。" },
    { id: "zipper", theme: "日用品", name: "拉鍊的小牙齒", level: 2, layout: "three", say: "拉鍊拉起來，兩排小齒會怎麼樣？", ask: "拉鍊拉起來，小齒會怎樣？", guesses: ["hook", "drop", "melt"], right: "hook", now: "一個勾住一個！", why: "拉頭把兩排小齒推在一起，扣得緊緊的，就不會打開。" },
    { id: "soapoil", theme: "日用品", name: "油油的手", level: 2, layout: "three", say: "手上油油的，怎麼洗最乾淨？", ask: "手油油的，怎麼洗最乾淨？", guesses: ["soap", "water", "shirt"], right: "soap", now: "用肥皂和水！", why: "油不喜歡水，肥皂會抓住油，再和水一起沖走。" },
    { id: "toothbrush", theme: "日用品", name: "牙刷開花了", level: 2, layout: "three", say: "牙刷的毛歪來歪去，要怎麼辦？", ask: "牙刷的毛歪了，怎麼辦？", guesses: ["new", "comb", "share"], right: "new", now: "換一支新的！", why: "毛歪了就刷不乾淨，大概三四個月就要換一支。" },
    { id: "clocksec", theme: "日用品", name: "最快的一支針", level: 2, layout: "tall", all: true, say: "時鐘有三支針，哪一支走得最快？", ask: "時鐘三支針，哪支最快？", guesses: ["second", "minute", "hour"], right: "second", now: "細細的秒針最快！", why: "秒針走一圈，剛好是一分鐘。時針走得最慢。" },
    { id: "glueclear", theme: "日用品", name: "白膠乾了", level: 2, layout: "tall", say: "白白的白膠，乾了以後常常變怎樣？", ask: "白膠乾了，常常變怎樣？", guesses: ["clear", "blue", "black"], right: "clear", now: "變成透明的！", why: "白膠裡的水跑到空氣裡，剩下透明的膠，把紙黏住。" },
    { id: "wickpaper", theme: "日用品", name: "紙巾喝水", level: 2, layout: "three", say: "紙巾的一角碰到水，水會怎麼樣？", ask: "紙巾一角碰到水，會怎樣？", guesses: ["climb", "stop", "jump"], right: "climb", now: "水慢慢往上爬！", why: "紙巾裡有好多小小的縫，水會鑽進去，越爬越高。" },
    { id: "elevator", theme: "日用品", name: "電梯上樓", level: 2, layout: "three", say: "高樓的電梯，大部分是誰拉上去的？", ask: "高樓的電梯，是誰拉上去？", guesses: ["cable", "man", "balloon"], right: "cable", now: "是粗粗的鋼索！", why: "上面的馬達轉一轉，好幾條鋼索就把電梯拉上去。" },
    { id: "vacuum", theme: "日用品", name: "吸塵器", level: 2, layout: "three", say: "吸塵器怎麼把灰塵吃進去？", ask: "吸塵器怎麼吃掉灰塵？", guesses: ["suck", "hand", "water"], right: "suck", now: "用力吸空氣！", why: "裡面的風扇轉得好快，空氣跑進去，灰塵也跟著進去。" },
    { id: "eraser", theme: "日用品", name: "橡皮擦", level: 3, layout: "three", say: "橡皮擦怎麼把鉛筆字變不見？", ask: "橡皮擦怎麼把字變不見？", guesses: ["stick", "paint", "cut"], right: "stick", now: "把黑黑的粉帶走！", why: "鉛筆的黑粉跑到橡皮擦的屑屑上，再一起拍掉。" },
    { id: "nearsight", theme: "日用品", name: "近視的眼睛", level: 3, layout: "two", say: "近視的人沒戴眼鏡，看哪裡會模糊？", ask: "近視的人，看哪裡會模糊？", guesses: ["far", "near"], right: "far", now: "遠遠的地方看不清楚！", why: "戴上眼鏡就看清楚了。每天去戶外玩，眼睛比較健康。" },
    { id: "scissors", theme: "日用品", name: "剪厚厚的紙", level: 3, layout: "two", say: "要剪厚厚的紙，紙放在剪刀哪裡最好剪？", ask: "厚紙放在剪刀哪裡，最好剪？", guesses: ["inner", "tip"], right: "inner", now: "放在最裡面！", why: "靠近中間那顆釘子，力氣最大，厚厚的紙也剪得動。" },
    { id: "microwave", theme: "日用品", name: "微波爐", level: 3, layout: "tall", all: true, say: "哪一個碗放進微波爐，可能會冒火花？", ask: "放進微波爐，哪個可能冒火花？", guesses: ["metal", "glass", "china"], right: "metal", now: "是鐵碗，不可以放進去！", why: "鐵碗放進去可能會冒火花，很危險，加熱要請大人來。" },
    { id: "keyteeth", theme: "日用品", name: "開門的鑰匙", level: 3, layout: "three", say: "我家的鑰匙，為什麼打不開別人家？", ask: "鑰匙為什麼打不開別人家？", guesses: ["teeth", "color", "tired"], right: "teeth", now: "凹凹凸凸的地方不一樣！", why: "鑰匙的凹凸，要剛好對上鎖裡面的小針，鎖才會打開。" },
    { id: "coatwarm", theme: "日用品", name: "厚厚的外套", level: 3, layout: "three", say: "穿上厚外套，為什麼會暖暖的？", ask: "穿厚外套，為什麼會暖？", guesses: ["keep", "fire", "sun"], right: "keep", now: "留住身體的熱！", why: "外套自己不會發熱，是把身體的熱包起來，不讓熱跑掉。" },
    { id: "toiletgo", theme: "日用品", name: "沖馬桶的水", level: 3, layout: "three", say: "在很多城市，沖馬桶的水流去哪裡？", ask: "沖馬桶的水，流去哪裡？", guesses: ["plant", "tap", "sky"], right: "plant", now: "流去污水處理廠！", why: "髒水也叫污水，在地底下的水管走，到污水處理廠變乾淨，再流回河和海。" },
    { id: "glasssand", theme: "日用品", name: "亮亮的玻璃", level: 3, layout: "three", say: "亮亮的玻璃，是用什麼做的？", ask: "亮亮的玻璃，用什麼做的？", guesses: ["sand", "ice", "paper"], right: "sand", now: "是用沙子做的！", why: "把很多白白的沙子燒得好燙好燙，就融化變成玻璃。" },
    { id: "claybowl", theme: "日用品", name: "吃飯的碗", level: 3, layout: "three", say: "吃飯的瓷碗，是用什麼燒出來的？", ask: "吃飯的瓷碗，用什麼燒的？", guesses: ["clay", "wood", "salt"], right: "clay", now: "是用泥土燒出來的！", why: "把軟軟的泥土捏成碗，放進好燙的窯裡燒，就變硬了。" },
    { id: "rubbertree", theme: "日用品", name: "橡皮筋", level: 3, layout: "three", say: "很多橡皮筋的橡膠，從哪裡來？", ask: "橡皮筋的橡膠，從哪裡來？", guesses: ["sap", "cow", "sea"], right: "sap", now: "是樹流出來的白汁！", why: "這種樹叫橡膠樹，割開一點樹皮，就會流出白白的汁，叫乳膠。" },
    // 台灣走走
    { id: "nightmarket", theme: "台灣走走", name: "逛夜市", level: 1, layout: "two", say: "台灣的夜市，大部分什麼時候開？", ask: "夜市大部分什麼時候開？", guesses: ["night", "morning"], right: "night", now: "大部分是晚上開！", why: "太陽下山，攤子的燈一個一個亮起來，有好吃的，也有遊戲。" },
    { id: "mrtfood", theme: "台灣走走", name: "捷運上肚子餓", level: 1, layout: "three", say: "坐捷運的時候肚子餓了，怎麼辦？", ask: "坐捷運肚子餓，怎麼辦？", guesses: ["after", "eat", "drink"], right: "after", now: "出站以後再吃！", why: "捷運上不可以吃東西、喝飲料，車子才會乾乾淨淨。" },
    { id: "yushan", theme: "台灣走走", name: "台灣最高的山", level: 2, layout: "three", say: "台灣最高的是玉山，冬天山頂會有什麼？", ask: "玉山冬天，山頂會有什麼？", guesses: ["snow", "whale", "beach"], right: "snow", now: "會有白白的雪！", why: "玉山好高，冬天很冷，有時候整個山頂都變成白色。" },
    { id: "puppet", theme: "台灣走走", name: "布袋戲", level: 2, layout: "three", say: "布袋戲的戲偶，要怎麼讓它動？", ask: "布袋戲的戲偶，怎麼動？", guesses: ["hand", "foot", "wind"], right: "hand", now: "把手伸進去！", why: "一根手指頭撐住頭，別的手指頭當它的兩隻手。" },
    { id: "tealeaf", theme: "台灣走走", name: "喝茶", level: 2, layout: "three", say: "大人喝的茶，是用茶樹的哪裡做的？", ask: "茶是用茶樹的哪裡做的？", guesses: ["leaf", "root", "trunk"], right: "leaf", now: "是用葉子做的！", why: "農夫摘下嫩嫩的茶葉，弄乾了，再用熱水泡成茶。" },
    { id: "mazu", theme: "台灣走走", name: "媽祖出門", level: 2, layout: "three", say: "神明媽祖出門繞一繞，坐在什麼裡面？", ask: "神明媽祖出門，坐在什麼裡面？", guesses: ["sedan", "plane", "tub"], right: "sedan", now: "坐在大家抬的轎子裡！", why: "很多人跟著轎子走好幾天，路邊還有人請他們吃東西。" },
    { id: "stonelions", theme: "台灣走走", name: "廟門口的石頭", level: 2, layout: "three", say: "很多廟的門口，左右兩邊是誰在看門？", ask: "很多廟的門口，誰在看門？", guesses: ["lion", "rabbit", "fish"], right: "lion", now: "是兩隻石獅子！", why: "常常一隻玩球，一隻帶著小獅子，一起保護大家。" },
    { id: "sunmoon", theme: "台灣走走", name: "日月潭", level: 2, layout: "three", say: "日月潭一邊像太陽，另一邊像什麼？", ask: "日月潭另一邊像什麼？", guesses: ["moon", "star", "heart"], right: "moon", now: "像彎彎的月亮！", why: "日是太陽，月是月亮，大家常說名字就是這樣來的。" },
    { id: "queenhead", theme: "台灣走走", name: "女王頭", level: 3, layout: "three", say: "這塊石頭像女王，是什麼把它變這樣？", ask: "什麼把石頭變成女王的樣子？", guesses: ["sea", "crab", "bird"], right: "sea", now: "是風和海水刻的！", why: "風吹、日曬、浪打，過了好久才變這樣，不可以摸喔。" },
    { id: "boba", theme: "台灣走走", name: "珍珠奶茶", level: 3, layout: "three", say: "奶茶裡黑黑的珍珠，大多用什麼做？", ask: "奶茶裡的珍珠，用什麼做？", guesses: ["root", "shell", "grape"], right: "root", now: "大多用樹薯粉做！", why: "樹薯是胖胖的根，磨成粉，搓成小球，煮一煮就變Q了。" },
    { id: "taoboat", theme: "台灣走走", name: "蘭嶼的船", level: 3, layout: "three", say: "蘭嶼的達悟族，划漂亮的船去做什麼？", ask: "達悟族划著船，去做什麼？", guesses: ["fish", "sell", "race"], right: "fish", now: "去抓飛魚！", why: "他們用好多塊木板拼成船，很多船還畫上漂亮的花紋。" },
    { id: "leicha", theme: "台灣走走", name: "客家擂茶", level: 3, layout: "three", say: "做客家擂茶，茶葉和花生要怎麼樣？", ask: "做擂茶，茶葉花生要怎樣？", guesses: ["grind", "freeze", "paint"], right: "grind", now: "磨得碎碎的！", why: "用木棒在大碗裡一直磨，再倒熱水，就是香香的擂茶。" },
    { id: "tungflower", theme: "台灣走走", name: "五月的山路", level: 3, layout: "three", say: "到了五月，有的山路白白一片，是什麼？", ask: "五月山路上白白的，是什麼？", guesses: ["flower", "snow", "salt"], right: "flower", now: "是掉下來的油桐花！", why: "好多小白花掉下來，像下雪一樣，大家叫它五月雪。" },
    { id: "easycard", theme: "台灣走走", name: "嗶一下就開門", level: 3, layout: "three", say: "搭捷運嗶一下，卡片靠什麼和機器說話？", ask: "卡片靠什麼和機器說話？", guesses: ["chip", "coin", "photo"], right: "chip", now: "卡片裡小小的晶片！", why: "晶片會用看不見的電波，告訴機器可以開門了。" },
    { id: "alishan", theme: "台灣走走", name: "阿里山小火車", level: 3, layout: "three", say: "阿里山小火車上山，鐵軌怎麼走？", ask: "小火車上山，鐵軌怎麼走？", guesses: ["loop", "straight", "lift"], right: "loop", now: "繞著山轉圈圈！", why: "山太陡了，火車爬不動，所以有一段要一圈一圈慢慢繞上去。" },
    { id: "shihu", theme: "台灣走走", name: "海裡的石頭愛心", level: 3, layout: "three", say: "澎湖海邊用石頭圍成愛心，做什麼用？", ask: "澎湖海邊的石頭牆做什麼？", guesses: ["fish", "car", "flower"], right: "fish", now: "用來抓魚！", why: "海水變高，魚游進來。海水變低，魚就出不去了。" },
    { id: "oyster", theme: "台灣走走", name: "海邊的竹架子", level: 3, layout: "three", say: "海邊一排排的竹架子，常常在養什麼？", ask: "海邊的竹架子，在養什麼？", guesses: ["oyster", "chicken", "bee"], right: "oyster", now: "常常在養牡蠣！", why: "牡蠣掛在繩子上，泡在海水裡，慢慢就長大了。" },
  ];
  // What each card is called while it lights up.
  const SAYS = {
    // 玩具
    spintop: { fast: "轉得好快", stop: "停下來不動", wet: "放進水裡" },
    domino: { all: "一塊一塊倒下", stand: "站好不動", fly: "飛到天上" },
    hourglass: { flip: "倒過來放", water: "倒水進去", blow: "吹一口氣" },
    kiterun: { run: "拉著線跑", sit: "坐著等", cut: "把線剪斷" },
    copter: { twist: "用手搓一搓", water: "倒水在上面", shout: "大聲叫它飛" },
    pullback: { forward: "往前衝", still: "停著不動", back: "一直往後跑" },
    marble: { roll: "另一顆滾走了", glue: "兩顆黏在一起", grow: "變得好大顆" },
    doughdry: { hard: "變得硬硬的", melt: "變成水", grow: "長出葉子" },
    tumbler: { bottom: "最下面", head: "頭頂上", hand: "兩隻手" },
    kaleido: { mirror: "裡面的鏡子", seed: "種下去的花", paint: "一直滴顏料" },
    paperfall: { flat: "攤開的紙", ball: "揉成球的紙" },
    remote: { wave: "收到電波", look: "看到我們的手", hear: "聽到我們說話" },
    // 日用品
    umbrella: { slide: "滑下去", through: "穿過去", stay: "變成石頭" },
    mask: { both: "鼻子和嘴巴", chin: "只有下巴", eyes: "兩隻眼睛" },
    fever: { thermo: "體溫計", ruler: "一把尺", scale: "體重計" },
    zipper: { hook: "一個勾住一個", drop: "全部掉下來", melt: "融化在一起" },
    soapoil: { soap: "用肥皂和水", water: "只用水沖", shirt: "擦在衣服上" },
    toothbrush: { new: "換一支新的", comb: "拿來梳頭髮", share: "拿別人的來用" },
    clocksec: { second: "細細的秒針", minute: "長長的分針", hour: "短短的時針" },
    glueclear: { clear: "變透明", blue: "變成藍色", black: "變成黑色" },
    wickpaper: { climb: "慢慢往上爬", stop: "停著不動", jump: "跳來跳去" },
    elevator: { cable: "粗粗的鋼索", man: "大力士", balloon: "好多氣球" },
    vacuum: { suck: "用力吸空氣", hand: "用手抓", water: "用水沖" },
    eraser: { stick: "把黑粉帶走", paint: "塗上白色", cut: "把紙剪掉" },
    nearsight: { far: "遠遠的地方", near: "近近的地方" },
    scissors: { inner: "最裡面", tip: "最前面的尖尖" },
    microwave: { metal: "鐵碗", glass: "玻璃碗", china: "瓷碗" },
    keyteeth: { teeth: "凹凹凸凸不一樣", color: "顏色不一樣", tired: "鑰匙累了" },
    coatwarm: { keep: "留住身體的熱", fire: "外套裡有火", sun: "太陽躲在裡面" },
    toiletgo: { plant: "把髒水變乾淨的工廠", tap: "家裡的水龍頭", sky: "天上的雲" },
    glasssand: { sand: "沙子", ice: "冰塊", paper: "白紙" },
    claybowl: { clay: "黏黏的泥土", wood: "撿來的木頭", salt: "白白的鹽" },
    rubbertree: { sap: "樹流出的白汁", cow: "冰冰的牛奶", sea: "鹹鹹的海水" },
    // 台灣走走
    nightmarket: { night: "晚上", morning: "早上" },
    mrtfood: { after: "出站以後再吃", eat: "在車上吃便當", drink: "在車上喝果汁" },
    yushan: { snow: "白白的雪", whale: "大鯨魚", beach: "沙灘" },
    puppet: { hand: "把手伸進去", foot: "用腳踢", wind: "用風吹" },
    tealeaf: { leaf: "葉子", root: "根", trunk: "樹幹" },
    mazu: { sedan: "大家抬的轎子", plane: "大大的飛機", tub: "洗澡的澡盆" },
    stonelions: { lion: "石獅子", rabbit: "石兔子", fish: "石頭魚" },
    sunmoon: { moon: "彎彎的月亮", star: "星星", heart: "愛心" },
    queenhead: { sea: "風和海水", crab: "一隻小螃蟹", bird: "一隻小鳥" },
    boba: { root: "樹薯粉", shell: "貝殼裡的珍珠", grape: "黑葡萄" },
    taoboat: { fish: "抓飛魚", sell: "賣冰淇淋", race: "追飛機" },
    leicha: { grind: "磨得碎碎的", freeze: "放進冷凍庫", paint: "塗上顏色" },
    tungflower: { flower: "油桐花", snow: "冷冷的雪", salt: "白白的鹽" },
    easycard: { chip: "小小的晶片", coin: "好多硬幣", photo: "我的照片" },
    alishan: { loop: "繞著山轉圈圈", straight: "直直衝上去", lift: "坐電梯上去" },
    shihu: { fish: "抓魚", car: "停車", flower: "種花" },
    oyster: { oyster: "牡蠣", chicken: "小雞", bee: "蜜蜂" },
  };
  // Which side of a round these themes count as (js/explore.js SIDE_MOST). The rest are 社會.
  const NATURE = [];
  const STEAM = ["玩具"];
  return { QUESTIONS, SAYS, NATURE, STEAM };
});
