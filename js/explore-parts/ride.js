(function (root, factory) {
  const part = factory();
  if (typeof module === "object" && module.exports) module.exports = part;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreParts = Object.assign(root.BOBO.exploreParts || {}, { ride: part });
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // More questions of 小小探險家 (交通工具, 動物的家, 動物寶寶, 運動; TY, 2026-12-28: 「探險家再加一百題」).
  // js/explore.js explains the fields and joins them to its own.
  const QUESTIONS = [
    // 交通工具
    { id: "digger", theme: "交通工具", name: "挖大洞的車", level: 1, layout: "tall", say: "要挖一個大洞，請哪一輛車來？", ask: "要挖大洞，請哪一輛車來？", guesses: ["digger", "bus", "taxi"], right: "digger", now: "挖土機來了！", why: "挖土機的手臂前面有挖斗，一次可以挖好多土。" },
    { id: "siren", theme: "交通工具", name: "消防車的聲音", level: 1, layout: "three", say: "消防車去救火，為什麼一路嗚嗚叫？", ask: "消防車為什麼一路嗚嗚叫？", guesses: ["way", "sing", "wake"], right: "way", now: "請大家讓路！", why: "車子聽到聲音，會靠旁邊停，讓消防車趕快去救人。" },
    { id: "rails", theme: "交通工具", name: "火車的路", level: 1, layout: "three", say: "火車在什麼上面跑？", ask: "火車在什麼上面跑？", guesses: ["rail", "river", "sand"], right: "rail", now: "火車在鐵軌上跑！", why: "火車輪子的裡面有一圈凸凸的邊，幫忙讓火車留在鐵軌上。" },
    { id: "rotor", theme: "交通工具", name: "直升機飛起來", level: 1, layout: "three", say: "直升機靠什麼飛起來？", ask: "直升機靠什麼飛起來？", guesses: ["rotor", "balloons", "wings"], right: "rotor", now: "靠上面轉的大葉片！", why: "葉片轉得好快，把空氣往下推，直升機就往上飛。" },
    { id: "subdive", theme: "交通工具", name: "會潛水的船", level: 1, layout: "tall", say: "哪一種船可以潛到水裡面？", ask: "哪種船可以潛到水裡面？", guesses: ["sub", "sail", "ferry"], right: "sub", now: "潛水艇潛下去了！", why: "潛水艇關得緊緊的，水跑不進去，裡面有氧氣可以呼吸。" },
    { id: "pedal", theme: "交通工具", name: "自己踩的車", level: 1, layout: "tall", say: "哪一種車，要自己用力踩才會走？", ask: "哪種車，自己用力踩才會走？", guesses: ["bike", "bus", "moto"], right: "bike", now: "腳踏車要自己踩！", why: "腳踩踏板，鏈條就帶著後面的輪子轉，車子往前走。" },
    { id: "handbrake", theme: "交通工具", name: "停下腳踏車", level: 1, layout: "three", say: "騎腳踏車要停下來，手要按什麼？", ask: "腳踏車要停，手要按什麼？", guesses: ["brake", "bell", "light"], right: "brake", now: "按煞車，停下來了！", why: "很多煞車會夾住輪子，輪子越轉越慢，就停下來。" },
    { id: "runway", theme: "交通工具", name: "飛機要起飛", level: 2, layout: "three", say: "飛機要起飛，先在哪裡跑得很快？", ask: "飛機起飛前，在哪裡快跑？", guesses: ["runway", "pool", "park"], right: "runway", now: "在長長的跑道上！", why: "跑得夠快，風吹過翅膀，就能把飛機托起來。" },
    { id: "gearup", theme: "交通工具", name: "飛機的輪子", level: 2, layout: "two", say: "大飛機飛上天以後，輪子會怎麼樣？", ask: "飛機飛上天，輪子會怎樣？", guesses: ["fold", "left"], right: "fold", now: "輪子收進去了！", why: "收起來，風就比較不會擋住飛機。要降落再放下來。" },
    { id: "hotair", theme: "交通工具", name: "熱氣球", level: 2, layout: "three", say: "熱氣球為什麼會飛起來？", ask: "熱氣球為什麼會飛起來？", guesses: ["hot", "push", "wings"], right: "hot", now: "熱熱的空氣往上飄！", why: "一樣大的一團空氣，熱的比冷的輕，就帶著氣球往上飛。" },
    { id: "beacon", theme: "交通工具", name: "燈塔的光", level: 2, layout: "three", say: "晚上，海邊的燈塔發光給誰看？", ask: "晚上，燈塔發光給誰看？", guesses: ["ship", "fish", "moon"], right: "ship", now: "給海上的船看！", why: "船看到光，就知道岸邊在哪裡，小心不要撞到石頭。" },
    { id: "cableway", theme: "交通工具", name: "天上的纜車", level: 2, layout: "three", say: "纜車在半空中走，掛在什麼上面？", ask: "纜車掛在什麼上面？", guesses: ["cable", "cloud", "branch"], right: "cable", now: "掛在粗粗的鋼索上！", why: "好多條鋼絲扭在一起，就變成很牢很牢的鋼索。" },
    { id: "shipanchor", theme: "交通工具", name: "停在海上的船", level: 2, layout: "three", say: "船停在海上，丟下什麼才不會漂走？", ask: "丟下什麼，船才不會漂走？", guesses: ["anchor", "pillow", "ball"], right: "anchor", now: "丟下重重的船錨！", why: "船錨勾住海底的泥沙，拉住船，船就不會漂走。" },
    { id: "evcharge", theme: "交通工具", name: "電動車跑累了", level: 2, layout: "three", say: "電動車跑累了，要幫它加什麼？", ask: "電動車跑累了，要加什麼？", guesses: ["power", "juice", "sand"], right: "power", now: "幫它充電！", why: "電動車裡有大電池，電讓馬達轉，車子就會跑。" },
    { id: "mixer", theme: "交通工具", name: "轉轉的大桶子", level: 3, layout: "three", say: "水泥車後面的大桶子，為什麼一直轉？", ask: "水泥車的大桶子為什麼轉？", guesses: ["soft", "wash", "music"], right: "soft", now: "水泥才不會太快變硬！", why: "裡面有水泥、沙子、石頭和水，一直攪，到了才能用。" },
    { id: "planebank", theme: "交通工具", name: "飛機轉彎", level: 3, layout: "two", say: "飛機在天上轉彎，翅膀會怎麼樣？", ask: "飛機轉彎，翅膀會怎麼樣？", guesses: ["tilt", "flat"], right: "tilt", now: "一邊高，一邊低！", why: "飛機斜斜的，翅膀就會把飛機往旁邊拉，慢慢轉彎。" },
    { id: "subtank", theme: "交通工具", name: "潛水艇往下沉", level: 3, layout: "three", say: "潛水艇要往下潛，會讓什麼跑進來？", ask: "潛水艇往下潛，讓什麼進來？", guesses: ["water", "air", "feather"], right: "water", now: "讓海水跑進來！", why: "水艙裝滿海水就變重，往下沉。把水擠出去，就浮上來。" },
    { id: "tracksoft", theme: "交通工具", name: "軟軟的泥巴", level: 3, layout: "two", say: "軟軟的泥巴地，哪一台比較不會陷下去？", ask: "泥巴地上，哪台比較不會陷？", guesses: ["belt", "wheel"], right: "belt", now: "有履帶的比較不會陷！", why: "履帶又寬又長，把重量分到一大片地上，就不容易陷。" },
    { id: "treads", theme: "交通工具", name: "輪胎的溝", level: 3, layout: "three", say: "輪胎上一條一條的溝，有什麼用？", ask: "輪胎上的溝，有什麼用？", guesses: ["water", "ants", "candy"], right: "water", now: "讓雨水跑出去！", why: "下雨天，水從溝裡跑掉，輪胎才抓得住地面。" },
    { id: "shipscrew", theme: "交通工具", name: "大船往前走", level: 3, layout: "three", say: "很多大船，靠水裡的什麼往前走？", ask: "大船靠水裡的什麼往前走？", guesses: ["prop", "wheel", "legs"], right: "prop", now: "靠會轉的螺旋槳！", why: "螺旋槳把水往後推，船就往前走。" },
    // 動物的家
    { id: "makenest", theme: "動物的家", name: "小鳥要生蛋", level: 1, layout: "three", say: "很多小鳥生蛋以前，會先做什麼？", ask: "很多鳥生蛋前，先做什麼？", guesses: ["nest", "ladder", "cake"], right: "nest", now: "先做一個鳥巢！", why: "用樹枝和草圍成一圈，蛋才不容易掉下去。" },
    { id: "burrow", theme: "動物的家", name: "土撥鼠的家", level: 1, layout: "three", say: "土撥鼠的家在哪裡？", ask: "土撥鼠的家在哪裡？", guesses: ["hole", "nest", "sea"], right: "hole", now: "在地下的洞裡！", why: "土撥鼠用爪子挖洞，裡面有房間，可以睡覺和養寶寶。" },
    { id: "treehole", theme: "動物的家", name: "大樹的樹洞", level: 1, layout: "tall", say: "誰會住在大樹的樹洞裡？", ask: "誰會住在大樹的樹洞裡？", guesses: ["squirrel", "whale", "elephant"], right: "squirrel", now: "松鼠住在樹洞裡！", why: "有的松鼠在樹洞睡覺、養寶寶，風吹不到，也比較安全。" },
    { id: "pecker", theme: "動物的家", name: "啄木鳥挖洞", level: 1, layout: "three", say: "啄木鳥在樹上挖洞，用身體的哪裡？", ask: "啄木鳥挖樹洞，用哪裡？", guesses: ["beak", "tail", "wing"], right: "beak", now: "用硬硬的嘴巴！", why: "咚咚咚，啄木鳥敲出一個洞，當作自己的家。" },
    { id: "lodge", theme: "動物的家", name: "河狸蓋房子", level: 2, layout: "three", say: "河狸在水裡蓋房子，用什麼蓋？", ask: "河狸在水裡用什麼蓋房子？", guesses: ["sticks", "brick", "ice"], right: "sticks", now: "用樹枝和泥巴！", why: "河狸用大牙齒咬斷小樹。門藏在水裡，敵人不容易進來。" },
    { id: "mudnest", theme: "動物的家", name: "燕子的窩", level: 2, layout: "three", say: "燕子在屋簷下做窩，用什麼做？", ask: "燕子在屋簷下用什麼做窩？", guesses: ["mud", "sock", "cookie"], right: "mud", now: "用濕濕的泥巴！", why: "燕子用嘴巴一口一口搬泥巴，乾了就變成硬硬的窩。" },
    { id: "winterden", theme: "動物的家", name: "熊的冬天", level: 2, layout: "three", say: "冷冷的冬天，很多熊在哪裡睡好久？", ask: "冬天好冷，很多熊在哪裡睡？", guesses: ["den", "sea", "cloud"], right: "den", now: "在洞裡睡好久！", why: "冬天食物很少，熊躲在洞裡，靠身體的脂肪過日子。" },
    { id: "cuckoo", theme: "動物的家", name: "杜鵑鳥的蛋", level: 3, layout: "three", say: "有一種杜鵑鳥，把蛋生在哪裡？", ask: "有一種杜鵑鳥把蛋生在哪？", guesses: ["other", "water", "hat"], right: "other", now: "生在別種鳥的巢裡！", why: "別種鳥不知道，會幫忙孵蛋，還餵杜鵑寶寶吃東西。" },
    { id: "mound", theme: "動物的家", name: "好高的土堆", level: 3, layout: "three", say: "草原上比人更高的土堆，可能是誰蓋的？", ask: "比人更高的土堆，是誰蓋的？", guesses: ["termite", "rabbit", "giraffe"], right: "termite", now: "是小小的白蟻！", why: "好多好多白蟻一起用土和口水蓋，裡面還有通風的路。" },
    // 動物寶寶
    { id: "ducklings", theme: "動物寶寶", name: "小鴨子散步", level: 1, layout: "three", say: "小鴨子出去走走，會跟在誰後面？", ask: "小鴨子會跟在誰後面？", guesses: ["mom", "cat", "car"], right: "mom", now: "跟在鴨媽媽後面！", why: "小鴨子孵出來不久，就認得媽媽，會一直跟著走。" },
    { id: "koalaback", theme: "動物寶寶", name: "無尾熊寶寶", level: 1, layout: "three", say: "無尾熊寶寶長大一點，坐在媽媽的哪裡？", ask: "無尾熊寶寶坐在媽媽哪裡？", guesses: ["back", "foot", "nose"], right: "back", now: "坐在媽媽的背上！", why: "寶寶先住在媽媽肚子的袋子裡，長大一點才出來讓媽媽背。" },
    { id: "brood", theme: "動物寶寶", name: "坐在蛋上面", level: 1, layout: "three", say: "母雞坐在蛋上面，是在做什麼？", ask: "母雞坐在蛋上面，做什麼？", guesses: ["warm", "chair", "ball"], right: "warm", now: "讓蛋暖暖的！", why: "蛋要一直暖暖的，小雞才會長大，大約二十一天孵出來。" },
    { id: "cygnet", theme: "動物寶寶", name: "灰灰的小天鵝", level: 2, layout: "three", say: "很多天鵝寶寶灰灰的，長大變什麼顏色？", ask: "灰灰的小天鵝長大變什麼色？", guesses: ["white", "green", "purple"], right: "white", now: "變成白色了！", why: "灰灰的羽毛慢慢換掉，長出白白的新羽毛。" },
    { id: "pandababy", theme: "動物寶寶", name: "剛出生的熊貓", level: 2, layout: "three", say: "剛出生的熊貓寶寶，大概有多大？", ask: "剛出生的熊貓，有多大？", guesses: ["phone", "chair", "fridge"], right: "phone", now: "像手機一樣小！", why: "剛出生粉紅粉紅的，沒有什麼毛。媽媽比寶寶重好幾百倍。" },
    { id: "frogspawn", theme: "動物寶寶", name: "像果凍的蛋", level: 2, layout: "three", say: "水裡一顆一顆像果凍的，是誰的蛋？", ask: "水裡像果凍的，是誰的蛋？", guesses: ["frog", "hen", "ostrich"], right: "frog", now: "是青蛙的蛋！", why: "果凍裡包著小黑點，小黑點會變成蝌蚪，游出來。" },
    { id: "huddle", theme: "動物寶寶", name: "小企鵝好冷", level: 2, layout: "three", say: "好冷好冷，小企鵝們怎麼取暖？", ask: "好冷，小企鵝們怎麼取暖？", guesses: ["hug", "fire", "sweater"], right: "hug", now: "大家擠在一起！", why: "擠在一起就比較暖。皇帝企鵝的爸爸們也會這樣做。" },
    { id: "giraffecalf", theme: "動物寶寶", name: "長頸鹿寶寶", level: 3, layout: "three", say: "長頸鹿寶寶剛出生，大概有多高？", ask: "長頸鹿寶寶剛出生，多高？", guesses: ["adult", "cat", "house"], right: "adult", now: "和一個大人差不多高！", why: "長頸鹿寶寶生下來，大約一個小時就會站起來。" },
    { id: "joey", theme: "動物寶寶", name: "袋鼠寶寶", level: 3, layout: "three", say: "剛出生的袋鼠寶寶，和什麼差不多大？", ask: "剛出生的袋鼠寶寶，有多大？", guesses: ["bean", "ball", "dog"], right: "bean", now: "和一顆軟糖差不多大！", why: "寶寶自己爬進媽媽的口袋，在裡面喝奶好幾個月。" },
    { id: "crocmom", theme: "動物寶寶", name: "鱷魚媽媽", level: 3, layout: "three", say: "鱷魚媽媽用什麼帶寶寶去水裡？", ask: "鱷魚媽媽怎麼帶寶寶去水裡？", guesses: ["mouth", "basket", "cart"], right: "mouth", now: "輕輕含在嘴巴裡！", why: "鱷魚媽媽聽到寶寶叫，就來幫忙，不會咬牠們。" },
    { id: "firstbreath", theme: "動物寶寶", name: "海豚寶寶", level: 3, layout: "three", say: "海豚寶寶剛出生，要先游去哪裡？", ask: "海豚寶寶出生，先游去哪？", guesses: ["up", "deep", "beach"], right: "up", now: "去水面上吸氣！", why: "海豚不是魚，和我們一樣用肺呼吸，要到水面上換氣。" },
    // 運動
    { id: "bounce", theme: "運動", name: "彈得高高的", level: 1, layout: "tall", say: "丟到地上，哪一個會彈得高高的？", ask: "丟到地上，哪個彈得高？", guesses: ["ball", "bag"], right: "ball", now: "籃球彈起來了！", why: "籃球裡面裝滿空氣，壓扁一點點，馬上又彈回來。" },
    { id: "heavyball", theme: "運動", name: "最重的球", level: 1, layout: "tall", all: true, say: "保齡球、網球、桌球，哪一顆最重？", ask: "哪一顆球最重？", guesses: ["bowling", "tennis", "pingpong"], right: "bowling", now: "保齡球最重！", why: "桌球裡面是空的，好輕。保齡球很重，要小心砸到腳。" },
    { id: "warmup", theme: "運動", name: "比賽以前", level: 1, layout: "three", say: "跑步比賽以前，先做什麼？", ask: "跑步比賽以前，先做什麼？", guesses: ["stretch", "eat", "sleep"], right: "stretch", now: "先動一動，暖身！", why: "身體暖了，肌肉準備好，比較不容易受傷。" },
    { id: "sipwater", theme: "運動", name: "流好多汗", level: 1, layout: "three", say: "運動流了好多汗，要喝什麼？", ask: "運動流好多汗，要喝什麼？", guesses: ["water", "soysauce", "paint"], right: "water", now: "喝水！", why: "汗是從身體裡跑出來的水，所以要喝水補回去。" },
    { id: "baton", theme: "運動", name: "接力賽", level: 1, layout: "three", say: "跑接力賽，要把什麼交給下一個人？", ask: "接力賽要把什麼交出去？", guesses: ["baton", "shoe", "cap"], right: "baton", now: "把接力棒交過去！", why: "一個人跑一段，把棒子交給下一個人，大家一起跑完。" },
    { id: "flatball", theme: "運動", name: "軟軟的籃球", level: 2, layout: "two", say: "籃球沒有氣，拍下去會怎麼樣？", ask: "籃球沒氣了，拍下去會怎樣？", guesses: ["low", "high"], right: "low", now: "彈不太起來！", why: "裡面的空氣太少，球就軟軟的。打氣進去，又會彈了。" },
    { id: "goalie", theme: "運動", name: "誰可以用手", level: 2, layout: "two", say: "踢足球的時候，誰可以用手接球？", ask: "踢足球，誰可以用手接球？", guesses: ["keeper", "player"], right: "keeper", now: "守門員可以！", why: "守門員也只有在球門前面那一區，才可以用手。" },
    { id: "medal", theme: "運動", name: "第一名的獎牌", level: 2, layout: "tall", all: true, say: "奧運比賽第一名，拿哪一面獎牌？", ask: "奧運第一名，拿哪一面獎牌？", guesses: ["gold", "silver", "bronze"], right: "gold", now: "第一名拿金牌！", why: "第二名拿銀牌，第三名拿銅牌。" },
    { id: "tug", theme: "運動", name: "拔河", level: 2, layout: "three", say: "拔河的時候，身體怎麼做最有力？", ask: "拔河的時候，怎麼做最有力？", guesses: ["back", "front", "jump"], right: "back", now: "身體往後倒！", why: "身體往後，腳用力踩地板，就不容易被拉過去。" },
    { id: "blowout", theme: "運動", name: "臉放進水裡", level: 2, layout: "three", say: "學游泳，臉放進水裡，嘴巴要做什麼？", ask: "臉在水裡，嘴巴要做什麼？", guesses: ["out", "in", "drink"], right: "out", now: "慢慢吐氣！", why: "在水裡吐氣，頭出來再吸氣。玩水一定要有大人看著。" },
    { id: "shuttle", theme: "運動", name: "羽毛球", level: 3, layout: "two", say: "羽毛球打出去，哪一邊飛在前面？", ask: "羽毛球哪一邊飛在前面？", guesses: ["cork", "skirt"], right: "cork", now: "圓圓的球頭在前面！", why: "球頭比較重，羽毛會被空氣擋住，球頭就跑到前面。" },
    { id: "runup", theme: "運動", name: "跳遠", level: 3, layout: "two", say: "先跑再跳，和站著跳，哪個跳得遠？", ask: "先跑再跳，還是站著跳得遠？", guesses: ["run", "stand"], right: "run", now: "先跑再跳，跳得遠！", why: "跑的時候身體已經往前衝，跳起來就飛得比較遠。" },
  ];
  // What each card is called while it lights up.
  const SAYS = {
    // 交通工具
    digger: { digger: "挖土機", bus: "公車", taxi: "計程車" },
    siren: { way: "請大家讓路", sing: "唱歌給大家聽", wake: "叫大家起床" },
    rails: { rail: "長長的鐵軌", river: "河流", sand: "沙灘" },
    rotor: { rotor: "上面轉的大葉片", balloons: "一大把氣球", wings: "兩隻拍拍的翅膀" },
    subdive: { sub: "潛水艇", sail: "帆船", ferry: "渡輪" },
    pedal: { bike: "腳踏車", bus: "公車", moto: "摩托車" },
    handbrake: { brake: "煞車", bell: "鈴鐺", light: "車燈" },
    runway: { runway: "長長的跑道", pool: "游泳池", park: "停車場" },
    gearup: { fold: "收進肚子裡", left: "掉在跑道上" },
    hotair: { hot: "裡面空氣熱熱的", push: "有人在下面推", wings: "長了兩隻翅膀" },
    beacon: { ship: "海上的船", fish: "水裡的魚", moon: "天上的月亮" },
    cableway: { cable: "粗粗的鋼索", cloud: "白白的雲", branch: "樹枝" },
    shipanchor: { anchor: "重重的船錨", pillow: "枕頭", ball: "皮球" },
    evcharge: { power: "電", juice: "果汁", sand: "沙子" },
    mixer: { soft: "讓水泥慢點變硬", wash: "在幫忙洗衣服", music: "在放音樂跳舞" },
    planebank: { tilt: "一邊高一邊低", flat: "兩邊一樣高" },
    subtank: { water: "海水", air: "空氣", feather: "羽毛" },
    tracksoft: { belt: "有長長履帶的", wheel: "有四個輪子的" },
    treads: { water: "讓雨水跑出去", ants: "讓螞蟻走路", candy: "把糖果藏起來" },
    shipscrew: { prop: "會轉的螺旋槳", wheel: "圓圓的輪子", legs: "鴨子的腳" },
    // 動物的家
    makenest: { nest: "做一個鳥巢", ladder: "做一把梯子", cake: "做一個蛋糕" },
    burrow: { hole: "地下的洞裡", nest: "樹上的鳥巢", sea: "大海裡" },
    treehole: { squirrel: "松鼠", whale: "鯨魚", elephant: "大象" },
    pecker: { beak: "硬硬的嘴巴", tail: "尾巴", wing: "翅膀" },
    lodge: { sticks: "樹枝和泥巴", brick: "紅色的磚塊", ice: "冰塊" },
    mudnest: { mud: "濕濕的泥巴", sock: "襪子", cookie: "餅乾" },
    winterden: { den: "洞裡", sea: "大海裡", cloud: "雲上面" },
    cuckoo: { other: "別的鳥巢裡", water: "池塘的水裡", hat: "大人的帽子裡" },
    mound: { termite: "小小的白蟻", rabbit: "兔子", giraffe: "長頸鹿" },
    // 動物寶寶
    ducklings: { mom: "鴨媽媽", cat: "貓咪", car: "一輛汽車" },
    koalaback: { back: "背上", foot: "腳底下", nose: "鼻子上" },
    brood: { warm: "讓蛋暖暖的", chair: "把蛋當椅子", ball: "和蛋玩球" },
    cygnet: { white: "白色", green: "綠色", purple: "紫色" },
    pandababy: { phone: "像手機一樣小", chair: "像椅子一樣大", fridge: "像冰箱一樣大" },
    frogspawn: { frog: "青蛙", hen: "母雞", ostrich: "鴕鳥" },
    huddle: { hug: "大家擠在一起", fire: "生一堆火", sweater: "穿上毛衣" },
    giraffecalf: { adult: "像一個大人高", cat: "像一隻小貓高", house: "像一棟大樓高" },
    joey: { bean: "一顆軟糖", ball: "一顆籃球", dog: "一隻小狗" },
    crocmom: { mouth: "輕輕含在嘴巴裡", basket: "放在籃子裡", cart: "放在推車上" },
    firstbreath: { up: "水面上吸氣", deep: "深深的海底", beach: "沙灘上" },
    // 運動
    bounce: { ball: "籃球", bag: "沙包" },
    heavyball: { bowling: "保齡球", tennis: "網球", pingpong: "桌球" },
    warmup: { stretch: "動一動暖身", eat: "吃好多東西", sleep: "躺下來睡覺" },
    sipwater: { water: "水", soysauce: "醬油", paint: "辣椒醬" },
    baton: { baton: "接力棒", shoe: "鞋子", cap: "帽子" },
    flatball: { low: "彈不太起來", high: "彈得更高" },
    goalie: { keeper: "守門員", player: "踢球的人" },
    medal: { gold: "金色的", silver: "銀色的", bronze: "銅色的" },
    tug: { back: "身體往後倒", front: "身體往前倒", jump: "一直跳起來" },
    blowout: { out: "慢慢吐氣", in: "用力吸氣", drink: "大口喝水" },
    shuttle: { cork: "圓圓的球頭", skirt: "白白的羽毛" },
    runup: { run: "先跑再跳", stand: "站著就跳" },
  };
  // Which side of a round these themes count as (js/explore.js SIDE_MOST). The rest are 社會.
  const NATURE = ["動物的家", "動物寶寶"];
  const STEAM = ["交通工具"];
  return { QUESTIONS, SAYS, NATURE, STEAM };
});
