(function (root, factory) {
  const part = factory();
  if (typeof module === "object" && module.exports) module.exports = part;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreParts = Object.assign(root.BOBO.exploreParts || {}, { grow: part });
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // More questions of 小小探險家 (水果, 蔬菜, 比一比, 樂器; TY, 2026-12-28: 「探險家再加一百題」).
  // js/explore.js explains the fields and joins them to its own.
  const QUESTIONS = [
    // 水果
    { id: "greenbanana", theme: "水果", name: "還沒熟的香蕉", level: 1, layout: "tall", say: "黃香蕉沒熟的時候，是什麼顏色？", ask: "黃香蕉沒熟，是什麼顏色？", guesses: ["green", "blue", "purple"], right: "green", now: "沒熟的時候是綠色！", why: "放幾天，香蕉皮慢慢變黃，裡面變軟變甜，就好吃了。" },
    { id: "melonvine", theme: "水果", name: "西瓜長在哪裡", level: 1, layout: "three", say: "西瓜長在哪裡？", ask: "西瓜長在哪裡？", guesses: ["vine", "tree", "soil"], right: "vine", now: "長在地上的藤！", why: "西瓜的藤在地上爬，爬得好長，大西瓜就躺在地上。" },
    { id: "mangotree", theme: "水果", name: "芒果長在哪裡", level: 1, layout: "three", say: "芒果長在哪裡？", ask: "芒果長在哪裡？", guesses: ["tree", "soil", "water"], right: "tree", now: "芒果長在樹上！", why: "很多農夫會幫芒果包紙袋，蟲就比較咬不到。" },
    { id: "sourlemon", theme: "水果", name: "檸檬的味道", level: 1, layout: "three", say: "咬一口檸檬，嘴巴覺得怎麼樣？", ask: "咬一口檸檬，覺得怎麼樣？", guesses: ["sour", "salty", "hot"], right: "sour", now: "好酸好酸！", why: "檸檬裡面有很多檸檬酸，所以吃起來酸酸的。" },
    { id: "segments", theme: "水果", name: "剝開橘子", level: 1, layout: "three", say: "把橘子剝開，裡面是什麼樣子？", ask: "剝開橘子，裡面什麼樣子？", guesses: ["seg", "hollow", "stone"], right: "seg", now: "一瓣一瓣的！", why: "每一瓣裡面，有好多裝著果汁的小袋子，咬下去就爆開。" },
    { id: "pineplant", theme: "水果", name: "鳳梨長在哪裡", level: 2, layout: "three", say: "鳳梨長在哪裡？", ask: "鳳梨長在哪裡？", guesses: ["leaf", "tree", "soil"], right: "leaf", now: "長在葉子的中間！", why: "鳳梨不長在大樹上，葉子圍一圈，中間長出一顆鳳梨。" },
    { id: "canesugar", theme: "水果", name: "糖從哪裡來", level: 2, layout: "tall", say: "甜甜的糖，常常是用什麼做的？", ask: "甜甜的糖，常常用什麼做？", guesses: ["cane", "pepper", "garlic"], right: "cane", now: "常常用甘蔗做！", why: "甘蔗榨出甜甜的汁，煮乾了，就變成一粒一粒的糖。" },
    { id: "pitaya", theme: "水果", name: "火龍果的家", level: 3, layout: "three", say: "火龍果長在什麼上面？", ask: "火龍果長在什麼上面？", guesses: ["cactus", "pine", "grass"], right: "cactus", now: "長在一種仙人掌上！", why: "火龍果的花又大又白，晚上才打開，天亮就慢慢謝了。" },
    { id: "bananagrass", theme: "水果", name: "香蕉是大樹嗎", level: 3, layout: "three", say: "香蕉樹看起來像大樹，其實是什麼？", ask: "香蕉樹其實是什麼？", guesses: ["herb", "mushroom", "cactus"], right: "herb", now: "是很大很大的草！", why: "香蕉樹沒有硬硬的木頭，看起來像樹幹的，是捲起來的葉子。" },
    { id: "ripen", theme: "水果", name: "蘋果和綠香蕉", level: 3, layout: "three", say: "綠香蕉和熟蘋果放在同一袋，會怎麼樣？", ask: "綠香蕉和熟蘋果放一起會怎樣？", guesses: ["yellow", "apple", "small"], right: "yellow", now: "香蕉比較快變黃！", why: "熟蘋果會放出一種看不見的氣，讓香蕉快一點熟。" },
    // 蔬菜
    { id: "chili", theme: "蔬菜", name: "辣椒辣辣的", level: 1, layout: "three", say: "吃到辣椒，嘴巴覺得怎麼樣？", ask: "吃到辣椒，覺得怎麼樣？", guesses: ["hot", "cold", "sweet"], right: "hot", now: "辣辣燙燙的！", why: "太辣的時候，喝一點牛奶，比較不辣。摸過辣椒別揉眼睛。" },
    { id: "shoot", theme: "蔬菜", name: "竹筍長大", level: 1, layout: "three", say: "竹筍長大，會變成什麼？", ask: "竹筍長大，會變成什麼？", guesses: ["bamboo", "corn", "radish"], right: "bamboo", now: "變成高高的竹子！", why: "竹筍長高，就變成竹子。有的竹子長得好快，一天長高好多。" },
    { id: "cabbageleaf", theme: "蔬菜", name: "我們吃高麗菜", level: 2, layout: "three", say: "我們吃的高麗菜，是它的哪裡？", ask: "吃高麗菜，是吃它的哪裡？", guesses: ["leaf", "root", "seed"], right: "leaf", now: "是高麗菜的葉子！", why: "一片一片的葉子抱在一起，就變成圓圓的一顆。" },
    { id: "loofah", theme: "蔬菜", name: "乾乾的絲瓜", level: 2, layout: "three", say: "絲瓜變老、變乾以後，可以做什麼？", ask: "絲瓜老了乾了，可以做什麼？", guesses: ["wash", "light", "write"], right: "wash", now: "可以拿來刷碗！", why: "老絲瓜裡面有一條一條硬硬的絲，刷起來好乾淨。" },
    { id: "watery", theme: "蔬菜", name: "小黃瓜裡面", level: 2, layout: "tall", say: "小黃瓜裡面，最多的是什麼？", ask: "小黃瓜裡面，最多的是什麼？", guesses: ["water", "oil", "sand"], right: "water", now: "最多的是水！", why: "小黃瓜幾乎都是水，所以咬起來脆脆的，好多汁。" },
    { id: "redpepper", theme: "蔬菜", name: "青椒變顏色", level: 2, layout: "tall", say: "很多青椒等到熟了，會變什麼顏色？", ask: "很多青椒熟了，變什麼顏色？", guesses: ["red", "blue", "white"], right: "red", now: "很多會變成紅色！", why: "青椒還沒全熟就摘下來。紅了以後，吃起來比較甜。" },
    { id: "tomatorow", theme: "蔬菜", name: "番茄長大", level: 2, layout: "order", say: "從小花開始，怎麼變番茄？一張一張排。", ask: "從小花開始，怎麼變番茄？", order: ["flower", "green", "turn", "red"], now: "小花最後變成紅番茄！", why: "花謝了，長出綠綠的小番茄。很多番茄會慢慢變成紅色。" },
    { id: "yamroot", theme: "蔬菜", name: "地瓜是哪裡", level: 3, layout: "three", say: "我們吃的地瓜，是它的哪裡？", ask: "我們吃地瓜，是吃它的哪裡？", guesses: ["root", "flower", "seed"], right: "root", now: "是胖胖的根！", why: "地瓜把養分存在土裡的根，根就越來越胖。葉子也可以吃。" },
    { id: "broccoli", theme: "蔬菜", name: "綠綠的花椰菜", level: 3, layout: "three", say: "綠綠的花椰菜，上面一粒一粒的是什麼？", ask: "花椰菜上面一粒一粒是什麼？", guesses: ["bud", "egg", "sand"], right: "bud", now: "是沒開的小花！", why: "好多小花苞擠在一起。要是不摘下來，會開出黃色的花。" },
    { id: "spud", theme: "蔬菜", name: "發芽的馬鈴薯", level: 3, layout: "three", say: "馬鈴薯放太久，會長出什麼？", ask: "馬鈴薯放太久，會長出什麼？", guesses: ["sprout", "hair", "wing"], right: "sprout", now: "長出小小的芽！", why: "發芽或變綠的馬鈴薯有毒，不可以吃，請大人丟掉。" },
    // 比一比
    { id: "tallest", theme: "比一比", name: "誰最高", level: 1, layout: "tall", all: true, say: "長頸鹿、大象和馬，誰最高？", ask: "誰最高？", guesses: ["giraffe", "elephant", "horse"], right: "giraffe", now: "長頸鹿最高！", why: "長頸鹿是世界上最高的動物，差不多有兩層樓高。" },
    { id: "heavyland", theme: "比一比", name: "誰最重", level: 1, layout: "tall", all: true, say: "大象、獅子和斑馬，誰最重？", ask: "誰最重？", guesses: ["elephant", "lion", "zebra"], right: "elephant", now: "大象最重！", why: "很大的公大象，差不多和四輛車子一樣重。" },
    { id: "slowest", theme: "比一比", name: "誰走得最慢", level: 1, layout: "tall", all: true, say: "蝸牛、兔子和馬，誰走得最慢？", ask: "誰走得最慢？", guesses: ["snail", "rabbit", "horse"], right: "snail", now: "蝸牛最慢！", why: "蝸牛只有一隻大大的腳，貼在地上，一點一點往前滑。" },
    { id: "antlift", theme: "比一比", name: "螞蟻的力氣", level: 1, layout: "two", say: "小小的螞蟻，搬得動比自己重的東西嗎？", ask: "螞蟻搬得動比自己重的嗎？", guesses: ["yes", "no"], right: "yes", now: "螞蟻搬得動！", why: "螞蟻力氣好大，有的可以搬比自己重十倍的東西。" },
    { id: "farjump", theme: "比一比", name: "誰跳得最遠", level: 1, layout: "tall", all: true, say: "大袋鼠、青蛙和兔子，誰跳得最遠？", ask: "誰跳得最遠？", guesses: ["roo", "frog", "rabbit"], right: "roo", now: "大袋鼠跳得最遠！", why: "大袋鼠用力一跳，可以跳過兩輛接在一起的車子。" },
    { id: "sleepiest", theme: "比一比", name: "誰最愛睡覺", level: 1, layout: "tall", all: true, say: "無尾熊、長頸鹿和馬，誰一天睡最久？", ask: "誰一天睡最久？", guesses: ["koala", "giraffe", "horse"], right: "koala", now: "無尾熊睡最久！", why: "無尾熊吃的葉子沒什麼營養，要睡很久，一天快二十小時。" },
    { id: "sizeline", theme: "比一比", name: "從小排到大", level: 1, layout: "order", say: "從最小開始，排到最大，一張一張排。", ask: "從最小開始，排到最大", order: ["ant", "mouse", "dog", "elephant"], now: "從小排到大了！", why: "螞蟻最小，再來是老鼠、小狗，大象最大。" },
    { id: "speedline", theme: "比一比", name: "從慢排到快", level: 2, layout: "order", say: "從最慢開始，排到最快，一張一張排。", ask: "從最慢開始，排到最快", order: ["walk", "bike", "train", "plane"], now: "從慢排到快了！", why: "走路最慢，再來是腳踏車。高鐵很快，飛機更快。" },
    { id: "tallesttree", theme: "比一比", name: "最高的樹", level: 2, layout: "three", say: "世界上最高的樹，大概有多高？", ask: "世界上最高的樹，有多高？", guesses: ["tower", "house", "lamp"], right: "tower", now: "和大樓一樣高！", why: "最高的紅杉樹有一百多公尺，差不多三十層樓高。" },
    { id: "tinybird", theme: "比一比", name: "最小的鳥", level: 2, layout: "three", say: "世界上最小的鳥，大概有多大？", ask: "世界上最小的鳥，有多大？", guesses: ["thumb", "ball", "shoe"], right: "thumb", now: "像大拇指一樣小！", why: "牠叫吸蜜蜂鳥，好輕好輕，會停在空中喝花蜜。" },
    { id: "ironball", theme: "比一比", name: "一樣大的球", level: 2, layout: "tall", all: true, say: "三顆球一樣大，用什麼做的最重？", ask: "三顆球一樣大，哪顆最重？", guesses: ["iron", "wood", "foam"], right: "iron", now: "鐵做的最重！", why: "一樣大，不一定一樣重。鐵很重，保麗龍好輕好輕。" },
    { id: "oldest", theme: "比一比", name: "誰可以活最久", level: 2, layout: "tall", all: true, say: "大象龜、小狗和兔子，誰可以活最久？", ask: "誰可以活最久？", guesses: ["tortoise", "dog", "rabbit"], right: "tortoise", now: "大象龜可以活最久！", why: "有的大象龜活了一百多年，比人活得更久。" },
    { id: "diamond", theme: "比一比", name: "誰最硬", level: 2, layout: "tall", all: true, say: "鑽石、粉筆和蠟筆，哪一個最硬？", ask: "哪一個最硬？", guesses: ["diamond", "chalk", "crayon"], right: "diamond", now: "鑽石最硬！", why: "在大自然的礦物裡，鑽石最硬，可以用來切很硬的東西。" },
    { id: "lightfast", theme: "比一比", name: "誰最快", level: 2, layout: "tall", all: true, say: "光、高鐵和飛機，誰跑得最快？", ask: "誰跑得最快？", guesses: ["light", "train", "plane"], right: "light", now: "光跑得最快！", why: "光要是可以圍著地球跑，一秒鐘就跑七圈多。" },
    { id: "falcon", theme: "比一比", name: "往下衝的鳥", level: 3, layout: "tall", all: true, say: "遊隼、母雞和鴿子，往下衝誰最快？", ask: "往下衝的時候，誰最快？", guesses: ["falcon", "hen", "pigeon"], right: "falcon", now: "遊隼最快！", why: "遊隼從高高的天上往下衝，比高鐵更快。" },
    { id: "bigflower", theme: "比一比", name: "最大的一朵花", level: 3, layout: "three", say: "世界上最大的一朵花，有多大？", ask: "世界上最大的花，有多大？", guesses: ["umbrella", "plate", "button"], right: "umbrella", now: "像小朋友的傘一樣大！", why: "它叫大王花，聞起來臭臭的，蒼蠅很喜歡，會來幫忙。" },
    { id: "neckbones", theme: "比一比", name: "脖子的骨頭", level: 3, layout: "three", say: "長頸鹿和人，誰的脖子骨頭比較多塊？", ask: "誰的脖子骨頭比較多塊？", guesses: ["same", "giraffe", "human"], right: "same", now: "一樣多，都是七塊！", why: "長頸鹿的脖子好長，是因為每一塊骨頭都很長。" },
    { id: "kilo", theme: "比一比", name: "一公斤比一比", level: 3, layout: "three", say: "一公斤的棉花和一公斤的鐵，哪個重？", ask: "一公斤棉花和鐵，哪個重？", guesses: ["same", "iron", "cotton"], right: "same", now: "一樣重！", why: "都是一公斤，所以一樣重。棉花很輕，要好大一包才夠。" },
    { id: "squideye", theme: "比一比", name: "大眼睛", level: 3, layout: "three", say: "深海的大王魷魚，眼睛有多大？", ask: "大王魷魚的眼睛，有多大？", guesses: ["ball", "marble", "button"], right: "ball", now: "像籃球一樣大！", why: "深深的海裡好暗好暗，大眼睛可以看到一點點光。" },
    { id: "poles", theme: "比一比", name: "南極和北極", level: 3, layout: "two", say: "南極和北極，哪裡比較冷？", ask: "南極和北極，哪裡比較冷？", guesses: ["south", "north"], right: "south", now: "南極比較冷！", why: "南極是很高的陸地，上面蓋著冰。北極的冰下面是海。" },
    // 樂器
    { id: "blowflute", theme: "樂器", name: "用嘴巴吹", level: 1, layout: "tall", say: "哪一種樂器，要用嘴巴吹？", ask: "哪種樂器，要用嘴巴吹？", guesses: ["flute", "drum", "piano"], right: "flute", now: "笛子要用嘴巴吹！", why: "吹一口氣，笛子裡面的空氣會抖動，就有聲音了。" },
    { id: "drumhard", theme: "樂器", name: "打鼓", level: 1, layout: "two", say: "想讓鼓的聲音變大，要怎麼打？", ask: "想讓鼓聲變大，怎麼打？", guesses: ["hard", "soft"], right: "hard", now: "用力打，好大聲！", why: "用力打，鼓皮抖得比較大。太大聲會傷耳朵，要小心。" },
    { id: "violinbow", theme: "樂器", name: "拉小提琴", level: 2, layout: "three", say: "拉小提琴，手上會拿什麼？", ask: "拉小提琴，手上會拿什麼？", guesses: ["bow", "chopsticks", "ruler"], right: "bow", now: "拿長長的琴弓！", why: "很多琴弓上面的毛，是馬尾巴的毛，拉過去就有聲音。" },
    { id: "hitxylo", theme: "樂器", name: "用棒子敲", level: 2, layout: "tall", say: "哪一種樂器，要用棒子敲？", ask: "哪種樂器，要用棒子敲？", guesses: ["xylo", "trumpet", "violin"], right: "xylo", now: "木琴要用棒子敲！", why: "木琴有長長短短的木條，短的聲音高，長的聲音低。" },
    { id: "erhu", theme: "樂器", name: "二胡的弦", level: 2, layout: "three", say: "二胡這種樂器，有幾條弦？", ask: "二胡有幾條弦？", guesses: ["two", "none", "ten"], right: "two", now: "二胡有兩條弦！", why: "弓夾在兩條弦的中間，拉一拉，就有好聽的聲音。" },
    { id: "thickstring", theme: "樂器", name: "粗弦和細弦", level: 3, layout: "two", say: "吉他的粗弦和細弦，哪一條聲音比較低？", ask: "粗弦和細弦，哪條聲音比較低？", guesses: ["thick", "thin"], right: "thick", now: "粗粗的弦比較低！", why: "粗的弦比較重，抖得比較慢，聲音就低低的。" },
    { id: "guitarbox", theme: "樂器", name: "吉他的肚子", level: 3, layout: "three", say: "木吉他的肚子空空的，有什麼用？", ask: "木吉他肚子空空，有什麼用？", guesses: ["loud", "cookie", "bird"], right: "loud", now: "讓聲音變大！", why: "弦一抖，木板和裡面的空氣也跟著抖，聲音就變大了。" },
    { id: "recorder", theme: "樂器", name: "直笛的洞", level: 3, layout: "two", say: "吹直笛，把洞全部按住，聲音會怎麼樣？", ask: "直笛的洞全按住，聲音會怎樣？", guesses: ["low", "high"], right: "low", now: "聲音變低了！", why: "洞都按住，裡面會抖的空氣變長，聲音就變低。" },
  ];
  // What each card is called while it lights up.
  const SAYS = {
    // 水果
    greenbanana: { green: "綠色", blue: "藍色", purple: "紫色" },
    melonvine: { vine: "地上的藤", tree: "高高的樹上", soil: "土裡面" },
    mangotree: { tree: "樹上", soil: "土裡面", water: "水裡面" },
    sourlemon: { sour: "好酸", salty: "好鹹", hot: "好燙" },
    segments: { seg: "一瓣一瓣的", hollow: "空空的", stone: "一顆大石頭" },
    pineplant: { leaf: "葉子的中間", tree: "高高的樹上", soil: "土裡面" },
    canesugar: { cane: "甘蔗", pepper: "青椒", garlic: "大蒜" },
    pitaya: { cactus: "一種仙人掌", pine: "大松樹", grass: "小草" },
    bananagrass: { herb: "很大的草", mushroom: "大香菇", cactus: "仙人掌" },
    ripen: { yellow: "比較快變黃", apple: "變成蘋果", small: "變得好小" },
    // 蔬菜
    chili: { hot: "辣辣燙燙", cold: "冰冰涼涼", sweet: "甜甜的" },
    shoot: { bamboo: "高高的竹子", corn: "玉米", radish: "白蘿蔔" },
    cabbageleaf: { leaf: "葉子", root: "根", seed: "種子" },
    loofah: { wash: "拿來刷碗", light: "拿來點燈", write: "拿來寫字" },
    watery: { water: "水", oil: "油", sand: "沙子" },
    redpepper: { red: "紅色", blue: "藍色", white: "白色" },
    tomatorow: { flower: "黃色小花", green: "綠色小番茄", turn: "慢慢變色", red: "紅紅的番茄" },
    yamroot: { root: "胖胖的根", flower: "小小的花", seed: "硬硬的種子" },
    broccoli: { bud: "沒開的小花", egg: "小蟲的蛋", sand: "綠色的沙子" },
    spud: { sprout: "小小的芽", hair: "長長的頭髮", wing: "一對翅膀" },
    // 比一比
    tallest: { giraffe: "長頸鹿", elephant: "大象", horse: "馬" },
    heavyland: { elephant: "大象", lion: "獅子", zebra: "斑馬" },
    slowest: { snail: "蝸牛", rabbit: "兔子", horse: "馬" },
    antlift: { yes: "搬得動", no: "搬不動" },
    farjump: { roo: "大袋鼠", frog: "青蛙", rabbit: "兔子" },
    sleepiest: { koala: "無尾熊", giraffe: "長頸鹿", horse: "馬" },
    sizeline: { ant: "螞蟻", mouse: "老鼠", dog: "小狗", elephant: "大象" },
    speedline: { walk: "走路", bike: "腳踏車", train: "高鐵", plane: "飛機" },
    tallesttree: { tower: "和大樓一樣高", house: "和小屋一樣高", lamp: "和路燈一樣高" },
    tinybird: { thumb: "像大拇指", ball: "像籃球", shoe: "像鞋子" },
    ironball: { iron: "鐵做的", wood: "木頭做的", foam: "保麗龍做的" },
    oldest: { tortoise: "大象龜", dog: "小狗", rabbit: "兔子" },
    diamond: { diamond: "鑽石", chalk: "粉筆", crayon: "蠟筆" },
    lightfast: { light: "光", train: "高鐵", plane: "飛機" },
    falcon: { falcon: "遊隼", hen: "母雞", pigeon: "鴿子" },
    bigflower: { umbrella: "像小朋友的傘", plate: "像一個盤子", button: "像一顆鈕扣" },
    neckbones: { same: "一樣多", giraffe: "長頸鹿多", human: "人比較多" },
    kilo: { same: "一樣重", iron: "鐵比較重", cotton: "棉花比較重" },
    squideye: { ball: "像籃球", marble: "像彈珠", button: "像鈕扣" },
    poles: { south: "南極", north: "北極" },
    // 樂器
    blowflute: { flute: "笛子", drum: "鼓", piano: "鋼琴" },
    drumhard: { hard: "用力打", soft: "輕輕打" },
    violinbow: { bow: "長長的琴弓", chopsticks: "一雙筷子", ruler: "一把尺" },
    hitxylo: { xylo: "木琴", trumpet: "小喇叭", violin: "小提琴" },
    erhu: { two: "兩條", none: "一條都沒有", ten: "十條" },
    thickstring: { thick: "粗粗的弦", thin: "細細的弦" },
    guitarbox: { loud: "讓聲音變大", cookie: "拿來裝餅乾", bird: "給小鳥住" },
    recorder: { low: "變低", high: "變高" },
  };
  // Which side of a round these themes count as (js/explore.js SIDE_MOST). The rest are 社會.
  const NATURE = ["水果", "蔬菜", "比一比"];
  const STEAM = [];
  return { QUESTIONS, SAYS, NATURE, STEAM };
});
