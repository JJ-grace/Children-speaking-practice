(function (root, factory) {
  const part = factory();
  if (typeof module === "object" && module.exports) module.exports = part;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreParts = Object.assign(root.BOBO.exploreParts || {}, { listen: part });
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // More questions of 小小探險家 (聽聲音猜猜看, 放大看是什麼, 裡面有什麼). js/explore.js explains the fields and joins them to its own.
  const QUESTIONS = [
    // 聽聲音: a real sound plays after the question (sound; audio/sounds/, authors and licences in docs/sounds.md).
    // The child picks who or what made it. No card's name imitates the sound.
    { id: "hearrooster", theme: "聽聲音", name: "公雞", level: 1, layout: "three", sound: "rooster", say: "聽一聽，是誰在叫？", ask: "聽一聽，是誰在叫？", guesses: ["rooster", "frog", "sheep"], right: "rooster", now: "是公雞在叫！", why: "公雞常在天快亮時叫，告訴別的雞：這是我家。" },
    { id: "heardog", theme: "聽聲音", name: "小狗", level: 1, layout: "three", sound: "dog", say: "聽一聽，是誰在叫？", ask: "聽一聽，是誰在叫？", guesses: ["dog", "bird", "cow"], right: "dog", now: "是小狗在叫！", why: "狗狗叫，可能是想玩，也可能是說：有人來了！" },
    { id: "hearrain", theme: "聽聲音", name: "下雨", level: 1, layout: "three", sound: "rain", say: "聽一聽，這是什麼聲音？", ask: "聽一聽，這是什麼聲音？", guesses: ["rain", "knock", "train"], right: "rain", now: "是下雨的聲音！", why: "好多小雨滴打在地上和葉子上，就發出聲音。" },
    { id: "hearclock", theme: "聽聲音", name: "時鐘", level: 1, layout: "three", sound: "clock", say: "聽一聽，這是什麼聲音？", ask: "聽一聽，這是什麼聲音？", guesses: ["clock", "piano", "phone"], right: "clock", now: "是時鐘的聲音！", why: "時鐘裡面的小零件一直動，指針就一格一格往前走。" },
    { id: "hearsneeze", theme: "聽聲音", name: "打噴嚏", level: 1, layout: "three", sound: "sneeze", say: "聽一聽，這個人怎麼了？", ask: "聽一聽，這個人怎麼了？", guesses: ["sneeze", "sing", "brush"], right: "sneeze", now: "是打噴嚏！", why: "鼻子癢癢的，就把灰塵噴出去。記得遮住嘴巴和鼻子。" },
    { id: "hearowl", theme: "聽聲音", name: "貓頭鷹", level: 2, layout: "three", sound: "owl", say: "晚上的樹林裡，是誰在叫？", ask: "晚上的樹林裡，是誰在叫？", guesses: ["owl", "rooster", "pig"], right: "owl", now: "是貓頭鷹在叫！", why: "貓頭鷹用叫聲告訴別的貓頭鷹：這是我的地方。" },
    { id: "hearfrog", theme: "聽聲音", name: "青蛙", level: 2, layout: "three", sound: "frog", say: "聽一聽，池塘邊是誰在叫？", ask: "聽一聽，池塘邊是誰在叫？", guesses: ["frog", "dog", "cat"], right: "frog", now: "是青蛙在叫！", why: "大聲叫的，大多是公青蛙，牠想請母青蛙過來。" },
    { id: "hearheli", theme: "聽聲音", name: "直升機", level: 2, layout: "three", sound: "helicopter", say: "聽一聽，是什麼在天上飛？", ask: "聽一聽，是什麼在天上飛？", guesses: ["helicopter", "bird", "kite"], right: "helicopter", now: "是直升機！", why: "頭上長長的葉片轉得好快，拍打空氣，聲音就好大。" },
    { id: "hearwaves", theme: "聽聲音", name: "海邊", level: 2, layout: "three", sound: "waves", say: "聽一聽，這裡是哪裡？", ask: "聽一聽，這裡是哪裡？", guesses: ["sea", "library", "farm"], right: "sea", now: "是海邊，海浪來了！", why: "風吹著海水，變成一波一波的浪，打到沙灘上。" },
    { id: "heartri", theme: "聽聲音", name: "三角鐵", level: 2, layout: "three", sound: "triangle", say: "聽一聽，這是什麼樂器？", ask: "聽一聽，這是什麼樂器？", guesses: ["triangle", "drum", "flute"], right: "triangle", now: "是三角鐵！", why: "三角鐵要吊起來敲。用手抓住，就不會一直響。" },
    { id: "hearcricket", theme: "聽聲音", name: "蟋蟀", level: 3, layout: "three", sound: "cricket", say: "晚上的草地裡，是誰的聲音？", ask: "晚上的草地裡，是誰的聲音？", guesses: ["cricket", "rooster", "sheep"], right: "cricket", now: "是蟋蟀的聲音！", why: "不是用嘴巴叫，是公蟋蟀用兩片翅膀磨出來的。" },
    { id: "hearrattle", theme: "聽聲音", name: "響尾蛇", level: 3, layout: "three", sound: "rattlesnake", say: "聽一聽，是誰搖尾巴的聲音？", ask: "聽一聽，是誰搖尾巴的聲音？", guesses: ["snake", "frog", "bird"], right: "snake", now: "是響尾蛇的尾巴！", why: "響尾蛇搖尾巴是說：不要過來！聽到先別動，再慢慢走開。" },
    { id: "hearharmonica", theme: "聽聲音", name: "口琴", level: 3, layout: "three", sound: "harmonica", say: "聽一聽，這是什麼樂器？", ask: "聽一聽，這是什麼樂器？", guesses: ["harmonica", "drum", "triangle"], right: "harmonica", now: "是口琴！", why: "吹氣或吸氣，口琴裡的小金屬片就會抖，發出聲音。" },
    { id: "hearcrow", theme: "聽聲音", name: "烏鴉", level: 3, layout: "three", sound: "crow", say: "聽一聽，是哪一種鳥在叫？", ask: "聽一聽，是哪一種鳥在叫？", guesses: ["crow", "owl", "rooster"], right: "crow", now: "是烏鴉在叫！", why: "烏鴉很聰明，有的會用小樹枝，把洞裡的蟲勾出來。" },
    { id: "hearwolf", theme: "聽聲音", name: "狼", level: 3, layout: "three", sound: "wolf", say: "聽一聽，森林裡是誰在叫？", ask: "聽一聽，森林裡是誰在叫？", guesses: ["wolf", "cat", "frog"], right: "wolf", now: "是狼在叫！", why: "狼的叫聲長長的，很遠的同伴也聽得到。" },
    // 放大看: a small part, very large. What is asked says what to look for, and it fits only one of the cards.
    { id: "zberry", theme: "放大看", name: "放大看草莓", level: 1, layout: "three", say: "放大看，紅紅的有小點點，是誰？", ask: "紅紅的有小點點，是誰？", guesses: ["strawberry", "tomato", "chili"], right: "strawberry", now: "是草莓！", why: "草莓外面的小點點，每一顆裡面都有一粒種子。" },
    { id: "zzebra", theme: "放大看", name: "放大看斑馬", level: 1, layout: "three", say: "放大看，黑一條白一條，是誰身上的？", ask: "黑一條白一條，是誰？", guesses: ["zebra", "elephant", "pig"], right: "zebra", now: "是斑馬！", why: "每一隻斑馬身上的條紋，都不一樣。" },
    { id: "zladybug", theme: "放大看", name: "放大看瓢蟲", level: 1, layout: "three", say: "放大看，紅紅的背有黑點點，是誰？", ask: "紅紅的背有黑點點，是誰？", guesses: ["ladybug", "ant", "bee"], right: "ladybug", now: "是瓢蟲！", why: "亮亮的紅色告訴小鳥：我不好吃，不要吃我。" },
    { id: "zcorn", theme: "放大看", name: "放大看玉米", level: 1, layout: "three", say: "放大看，黃黃的一粒一粒，是誰？", ask: "黃黃的一粒一粒，是誰？", guesses: ["corn", "banana", "lemon"], right: "corn", now: "是玉米！", why: "每一粒玉米還沒長大的時候，都連著一條玉米鬚。" },
    { id: "zturtle", theme: "放大看", name: "放大看龜殼", level: 1, layout: "three", say: "放大看，硬硬的殼一塊一塊，是誰的？", ask: "殼上一塊一塊，是誰的？", guesses: ["turtle", "snail", "crab"], right: "turtle", now: "是烏龜的殼！", why: "龜殼和骨頭連在一起，烏龜不能把殼脫下來。" },
    { id: "zpine", theme: "放大看", name: "放大看鳳梨", level: 2, layout: "three", say: "放大看，刺刺的一格一格，是誰的皮？", ask: "刺刺的一格一格，是誰的皮？", guesses: ["pineapple", "banana", "watermelon"], right: "pineapple", now: "是鳳梨的皮！", why: "一顆鳳梨，是好多小果實擠在一起長成的。" },
    { id: "zfish", theme: "放大看", name: "放大看魚鱗", level: 2, layout: "three", say: "放大看，一片蓋著一片亮亮的，是誰？", ask: "一片蓋一片亮亮的，是誰？", guesses: ["fish", "frog", "dog"], right: "fish", now: "是魚身上的鱗片！", why: "鱗片一片蓋一片，像穿了盔甲，保護魚的身體。" },
    { id: "zcomb", theme: "放大看", name: "放大看蜂窩", level: 2, layout: "three", say: "放大看，好多六角形的格子，是什麼？", ask: "好多六角形的格子，是什麼？", guesses: ["comb", "nest", "web"], right: "comb", now: "是蜜蜂的蜂窩！", why: "六角形一格貼一格，中間沒有空隙，最省材料。" },
    { id: "zleaf", theme: "放大看", name: "放大看葉子", level: 2, layout: "three", say: "放大看，綠綠的有好多細線，是什麼？", ask: "綠綠的有好多細線，是什麼？", guesses: ["leaf", "balloon", "pepper"], right: "leaf", now: "是葉子！", why: "細線叫葉脈，像小水管，把水送到葉子每個地方。" },
    { id: "zsun", theme: "放大看", name: "放大看向日葵", level: 2, layout: "three", say: "放大看，中間好多小花擠在一起，是誰？", ask: "好多小花擠在一起，是誰？", guesses: ["sunflower", "tulip", "cactus"], right: "sunflower", now: "是向日葵的中間！", why: "中間的每一朵小花，都可以長成一顆瓜子。" },
    { id: "zwing", theme: "放大看", name: "放大看蝴蝶", level: 3, layout: "three", say: "放大看，一小片一小片像瓦片，是誰？", ask: "像瓦片的小鱗片，是誰的？", guesses: ["butterfly", "glass", "stone"], right: "butterfly", now: "是蝴蝶的翅膀！", why: "翅膀的顏色是好多小鱗片排出來的，不要去抓。" },
    { id: "zsalt", theme: "放大看", name: "放大看鹽", level: 3, layout: "three", say: "放大看，一顆一顆方方的，是什麼？", ask: "放大看方方的，是什麼？", guesses: ["salt", "flour", "oil"], right: "salt", now: "是鹽！", why: "鹽是方方的小晶體，用放大鏡看，像好多小箱子。" },
    { id: "zsnow", theme: "放大看", name: "放大看雪花", level: 3, layout: "three", say: "放大看，白白的有六個角，是什麼？", ask: "白白的有六個角，是什麼？", guesses: ["snow", "cotton", "milk"], right: "snow", now: "是雪花！", why: "水在天上結成冰，慢慢長出六個角，變成雪花。" },
    { id: "zeye", theme: "放大看", name: "放大看蜻蜓", level: 3, layout: "three", say: "好多小眼睛合成大眼睛，是誰的？", ask: "好多小眼睛合起來，是誰的？", guesses: ["dragonfly", "cat", "owl"], right: "dragonfly", now: "是蜻蜓的眼睛！", why: "一隻大眼睛裡，小眼睛可以有上萬隻，四周都看得到。" },
    { id: "zcloth", theme: "放大看", name: "放大看布", level: 3, layout: "three", say: "放大看，線一條上一條下，是什麼？", ask: "線一條上一條下，是什麼？", guesses: ["cloth", "paper", "plate"], right: "cloth", now: "是織出來的布！", why: "直的線和橫的線，一上一下穿過去，就織成一塊布。" },
    // 裡面有什麼: what is inside something that is closed.
    { id: "volcano", theme: "裡面有什麼", name: "火山裡面", level: 1, layout: "three", say: "會噴火的火山，裡面紅紅熱熱的是什麼？", ask: "火山裡面，熱熱的是什麼？", guesses: ["magma", "soup", "choco"], right: "magma", now: "是融化的石頭！", why: "地底下有些地方好熱，石頭融化了，這叫岩漿。" },
    { id: "antnest", theme: "裡面有什麼", name: "螞蟻窩裡面", level: 1, layout: "three", say: "土裡的螞蟻窩，裡面是什麼樣子？", ask: "螞蟻窩裡面是什麼樣子？", guesses: ["rooms", "bed", "pool"], right: "rooms", now: "有好多小房間！", why: "有的房間放食物，有的房間住著螞蟻寶寶。" },
    { id: "eggopen", theme: "裡面有什麼", name: "雞蛋裡面", level: 1, layout: "three", say: "打開一顆雞蛋，裡面有什麼？", ask: "打開雞蛋，裡面有什麼？", guesses: ["yolk", "milk", "stones"], right: "yolk", now: "有蛋黃和蛋白！", why: "小雞在蛋裡長大時，蛋黃和蛋白都是牠的食物。" },
    { id: "peapod", theme: "裡面有什麼", name: "豆莢裡面", level: 1, layout: "three", say: "打開綠綠的豌豆莢，裡面有什麼？", ask: "打開豌豆莢，裡面有什麼？", guesses: ["peas", "worm", "flower"], right: "peas", now: "有一排圓圓的豆子！", why: "豆子是豌豆的種子，豆莢像被子，把種子包起來。" },
    { id: "coconut", theme: "裡面有什麼", name: "椰子裡面", level: 1, layout: "three", say: "把硬硬的椰子打開，裡面有什麼？", ask: "打開椰子，裡面有什麼？", guesses: ["water", "sand", "ice"], right: "water", now: "有可以喝的椰子水！", why: "殼裡面還有一層白白的椰肉，也可以吃。" },
    { id: "applestar", theme: "裡面有什麼", name: "蘋果裡的星星", level: 2, layout: "three", say: "蘋果橫著切開，中間像什麼？", ask: "蘋果橫著切，中間像什麼？", guesses: ["star", "moon", "fish"], right: "star", now: "像一顆星星！", why: "星星有五個小房間，種子就住在裡面。請大人切。" },
    { id: "bambooin", theme: "裡面有什麼", name: "竹子裡面", level: 2, layout: "three", say: "把竹子切開，裡面是什麼樣子？", ask: "竹子切開，裡面是什麼樣子？", guesses: ["hollow", "full", "seeds"], right: "hollow", now: "中間空空的！", why: "竹子一節一節，大多中間是空的，所以比較輕。" },
    { id: "onionin", theme: "裡面有什麼", name: "洋蔥裡面", level: 2, layout: "three", say: "洋蔥剝開，裡面是什麼樣子？", ask: "洋蔥剝開，裡面是什麼樣子？", guesses: ["layers", "pit", "empty"], right: "layers", now: "一層包著一層！", why: "一層一層是胖胖的葉子，幫洋蔥存養分。" },
    { id: "pianoin", theme: "裡面有什麼", name: "鋼琴裡面", level: 2, layout: "three", say: "按下鋼琴的琴鍵，裡面是誰在敲？", ask: "按下琴鍵，裡面是誰在敲？", guesses: ["hammer", "bird", "spoon"], right: "hammer", now: "是小小的槌子！", why: "槌子敲到長長的琴弦，琴弦一抖，就有聲音。" },
    { id: "cactusin", theme: "裡面有什麼", name: "仙人掌裡面", level: 2, layout: "three", say: "沙漠很乾，仙人掌的身體存了什麼？", ask: "仙人掌身體裡，存了什麼？", guesses: ["water", "candy", "sand"], right: "water", now: "存了好多水！", why: "下雨的時候趕快喝，存在胖胖的身體裡，慢慢用。" },
    { id: "pencilin", theme: "裡面有什麼", name: "鉛筆的筆芯", level: 3, layout: "three", say: "鉛筆黑黑的筆芯，是用什麼做的？", ask: "鉛筆的筆芯，是什麼做的？", guesses: ["graphite", "choco", "hair"], right: "graphite", now: "石墨加黏土做的！", why: "石墨是黑黑軟軟的石頭，在紙上一畫，就留下黑色。" },
    { id: "earthin", theme: "裡面有什麼", name: "地球的裡面", level: 3, layout: "three", say: "地球的最裡面，是什麼樣子？", ask: "地球的最裡面，是什麼樣子？", guesses: ["core", "water", "hole"], right: "core", now: "有一顆好熱的大鐵球！", why: "地球的最裡面好熱好熱，差不多和太陽的表面一樣熱。" },
    { id: "pearl", theme: "裡面有什麼", name: "珍珠", level: 3, layout: "three", say: "亮亮圓圓的珍珠，是在誰裡面長大的？", ask: "珍珠是在誰裡面長大的？", guesses: ["shell", "crab", "fish"], right: "shell", now: "在貝殼裡面長大的！", why: "有東西跑進去，貝就用亮亮的東西一層一層包住它。" },
    { id: "clockin", theme: "裡面有什麼", name: "時鐘裡面", level: 3, layout: "three", say: "會滴答響的舊時鐘，裡面有什麼在轉？", ask: "滴答響的時鐘，裡面有什麼？", guesses: ["gear", "wheel", "fan"], right: "gear", now: "有好多小齒輪！", why: "一個齒輪推著另一個轉，時針和分針就會慢慢走。" },
    { id: "thermosin", theme: "裡面有什麼", name: "保溫瓶", level: 3, layout: "three", say: "保溫瓶有兩層，中間有什麼？", ask: "保溫瓶的兩層中間，有什麼？", guesses: ["none", "cotton", "water"], right: "none", now: "幾乎什麼都沒有！", why: "空氣被抽走了，熱很難跑出去，湯可以熱很久。" },
  ];
  // What each card is called while it lights up.
  const SAYS = {
    // 聽聲音
    hearrooster: { rooster: "公雞", frog: "青蛙", sheep: "小羊" },
    heardog: { dog: "小狗", bird: "小鳥", cow: "小牛" },
    hearrain: { rain: "下雨", knock: "敲門", train: "火車" },
    hearclock: { clock: "時鐘", piano: "鋼琴", phone: "電話" },
    hearsneeze: { sneeze: "打噴嚏", sing: "在唱歌", brush: "在刷牙" },
    hearowl: { owl: "貓頭鷹", rooster: "大公雞", pig: "小豬" },
    hearfrog: { frog: "青蛙", dog: "小狗", cat: "小貓" },
    hearheli: { helicopter: "直升機", bird: "小鳥", kite: "風箏" },
    hearwaves: { sea: "海邊", library: "圖書館", farm: "養雞場" },
    heartri: { triangle: "三角鐵", drum: "大鼓", flute: "笛子" },
    hearcricket: { cricket: "蟋蟀", rooster: "公雞", sheep: "小羊" },
    hearrattle: { snake: "響尾蛇", frog: "青蛙", bird: "小鳥" },
    hearharmonica: { harmonica: "口琴", drum: "大鼓", triangle: "三角鐵" },
    hearcrow: { crow: "烏鴉", owl: "貓頭鷹", rooster: "公雞" },
    hearwolf: { wolf: "狼", cat: "貓", frog: "青蛙" },
    // 放大看
    zberry: { strawberry: "草莓", tomato: "番茄", chili: "辣椒" },
    zzebra: { zebra: "斑馬", elephant: "大象", pig: "小豬" },
    zladybug: { ladybug: "瓢蟲", ant: "螞蟻", bee: "蜜蜂" },
    zcorn: { corn: "玉米", banana: "香蕉", lemon: "檸檬" },
    zturtle: { turtle: "烏龜", snail: "蝸牛", crab: "螃蟹" },
    zpine: { pineapple: "鳳梨", banana: "香蕉", watermelon: "西瓜" },
    zfish: { fish: "魚", frog: "青蛙", dog: "小狗" },
    zcomb: { comb: "蜂窩", nest: "鳥巢", web: "蜘蛛網" },
    zleaf: { leaf: "葉子", balloon: "氣球", pepper: "青椒" },
    zsun: { sunflower: "向日葵", tulip: "鬱金香", cactus: "仙人掌" },
    zwing: { butterfly: "蝴蝶的翅膀", glass: "透明的玻璃", stone: "硬硬的石頭" },
    zsalt: { salt: "鹽", flour: "麵粉", oil: "沙拉油" },
    zsnow: { snow: "雪花", cotton: "棉花", milk: "牛奶" },
    zeye: { dragonfly: "蜻蜓", cat: "小貓", owl: "貓頭鷹" },
    zcloth: { cloth: "織出來的布", paper: "畫圖的紙", plate: "吃飯的盤子" },
    // 裡面有什麼
    volcano: { magma: "融化的石頭", soup: "番茄湯", choco: "熱巧克力" },
    antnest: { rooms: "好多小房間", bed: "一張大床", pool: "一個游泳池" },
    eggopen: { yolk: "蛋黃和蛋白", milk: "白白的牛奶", stones: "小小的石頭" },
    peapod: { peas: "一排豆子", worm: "一雙襪子", flower: "一朵花" },
    coconut: { water: "可以喝的水", sand: "黃黃的沙子", ice: "冷冷的冰塊" },
    applestar: { star: "星星", moon: "月亮", fish: "小魚" },
    bambooin: { hollow: "中間空空的", full: "塞滿木頭", seeds: "都是種子" },
    onionin: { layers: "一層包一層", pit: "一顆大種子", empty: "中間空空的" },
    pianoin: { hammer: "小小的槌子", bird: "小小的鳥", spoon: "小小的湯匙" },
    cactusin: { water: "好多的水", candy: "好多的糖", sand: "好多的沙" },
    pencilin: { graphite: "石墨和黏土", choco: "巧克力", hair: "黑色頭髮" },
    earthin: { core: "好熱的鐵球", water: "滿滿的水", hole: "空空的大洞" },
    pearl: { shell: "貝殼", crab: "螃蟹", fish: "小魚" },
    clockin: { gear: "好多齒輪", wheel: "汽車輪子", fan: "電風扇" },
    thermosin: { none: "幾乎什麼都沒有", cotton: "塞滿棉花", water: "裝滿熱水" },
  };
  // Which side of a round these themes count as (js/explore.js SIDE_MOST). The rest are 社會.
  const NATURE = ["聽聲音", "放大看", "裡面有什麼"];
  const STEAM = [];
  // Shown under the cards of 小小探險家. CC BY asks for the name; every file is in docs/sounds.md.
  const CREDIT = "聲音：ESC-10（K. J. Piczak，CC BY 3.0，剪短、調過音量）、Breviceps、VCSL、Lisa Redfern、美國國家公園管理局、美國魚類及野生動物管理局";
  return { QUESTIONS, SAYS, NATURE, STEAM, CREDIT };
});
