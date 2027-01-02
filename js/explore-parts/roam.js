(function (root, factory) {
  const part = factory();
  if (typeof module === "object" && module.exports) module.exports = part;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreParts = Object.assign(root.BOBO.exploreParts || {}, { roam: part });
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // More questions of 小小探險家 (寵物, 植物的本領, 小鳥, 冰雪和沙漠, 農田, 街上, 保護自己; TY, 2027-01-01: 「增加探險家50題」).
  // js/explore.js explains the fields and joins them to its own.
  const QUESTIONS = [
    // 寵物
    { id: "dogpant", theme: "寵物", name: "好熱的小狗", level: 2, layout: "three", say: "好熱的時候，小狗怎麼讓身體涼一點？", ask: "好熱，小狗怎麼讓身體涼？", guesses: ["pant", "sweater", "quilt"], right: "pant", now: "張開嘴巴，吐舌頭喘氣！", why: "舌頭上的水跑到空氣裡，把熱帶走。小狗不能自己留在車子裡。" },
    { id: "catpaws", theme: "寵物", name: "貓咪走路", level: 2, layout: "three", say: "貓咪走路很小聲，因為腳底有什麼？", ask: "貓咪走路很小聲，腳底有什麼？", guesses: ["pads", "bells", "wood"], right: "pads", now: "有軟軟的肉墊！", why: "走路的時候，尖尖的爪子也會收起來，不會敲到地板。" },
    { id: "scratchpost", theme: "寵物", name: "抓貓抓板", level: 3, layout: "three", say: "貓咪為什麼常常抓貓抓板？", ask: "貓咪為什麼常常抓貓抓板？", guesses: ["claw", "eat", "cold"], right: "claw", now: "這樣爪子就尖尖的！", why: "抓一抓，外面舊舊的一層會掉下來，露出裡面新的爪子。" },
    { id: "rabbitteeth", theme: "寵物", name: "兔子的牙齒", level: 3, layout: "three", say: "兔子長大了，牙齒會怎麼樣？", ask: "兔子長大了，牙齒會怎麼樣？", guesses: ["grow", "stop", "fall"], right: "grow", now: "兔子的牙齒一直長！", why: "兔子每天吃很多草，把牙齒磨短，才不會太長。" },
    { id: "hamstercheek", theme: "寵物", name: "倉鼠的臉頰", level: 2, layout: "three", say: "倉鼠的臉頰鼓鼓的，裡面裝了什麼？", ask: "倉鼠臉頰鼓鼓的，裝了什麼？", guesses: ["food", "toy", "water"], right: "food", now: "裝著要帶回家的食物！", why: "倉鼠把食物塞進臉頰的小袋子，搬回家慢慢吃。" },
    { id: "fisheyes", theme: "寵物", name: "金魚睡覺", level: 3, layout: "two", say: "金魚睡覺的時候，眼睛是什麼樣子？", ask: "金魚睡覺，眼睛是什麼樣子？", guesses: ["open", "shut"], right: "open", now: "眼睛是張開的！", why: "金魚沒有眼皮，不能閉眼睛。睡覺的時候，幾乎不會動。" },
    { id: "dogpoop", theme: "寵物", name: "小狗的大便", level: 2, layout: "three", say: "小狗在外面大便了，為什麼要撿起來？", ask: "小狗的大便，為什麼要撿？", guesses: ["germ", "gift", "cold"], right: "germ", now: "裡面可能有細菌！", why: "主人用袋子裝好，丟進垃圾桶，路上才會乾乾淨淨。" },
    { id: "turtlesun", theme: "寵物", name: "烏龜曬太陽", level: 3, layout: "three", say: "烏龜為什麼常常爬到石頭上曬太陽？", ask: "烏龜為什麼爬上石頭曬太陽？", guesses: ["warm", "drink", "bus"], right: "warm", now: "曬太陽，身體變暖了！", why: "烏龜沒辦法像我們一樣自己變暖，要靠太陽幫忙。" },
    // 植物的本領
    { id: "flytrap", theme: "植物的本領", name: "捕蠅草", level: 2, layout: "three", say: "捕蠅草把葉子合起來，是在做什麼？", ask: "捕蠅草合起葉子，在做什麼？", guesses: ["bug", "rain", "sleep"], right: "bug", now: "抓住小蟲了！", why: "小蟲一直碰葉子裡的細毛，葉子就關起來，再慢慢吃掉牠。" },
    { id: "banyan", theme: "植物的本領", name: "榕樹的鬍鬚", level: 2, layout: "three", say: "榕樹上垂下來的鬍鬚，其實是什麼？", ask: "榕樹垂下來的鬍鬚，是什麼？", guesses: ["root", "snake", "rope"], right: "root", now: "是榕樹的根！", why: "有的根長進土裡，會慢慢變粗，像柱子一樣撐住大樹。" },
    { id: "mapleseed", theme: "植物的本領", name: "楓樹的種子", level: 2, layout: "three", say: "楓樹的種子有翅膀，掉下來會怎麼樣？", ask: "楓樹種子掉下來，會怎麼樣？", guesses: ["spin", "drop", "up"], right: "spin", now: "轉圈圈，慢慢飄下來！", why: "轉圈圈會掉得比較慢，風一吹，就可以飛到遠一點的地方。" },
    { id: "coconutfloat", theme: "植物的本領", name: "椰子去旅行", level: 3, layout: "three", say: "椰子掉進大海裡，會怎麼樣？", ask: "椰子掉進大海裡，會怎麼樣？", guesses: ["drift", "sink", "melt"], right: "drift", now: "椰子浮起來，漂走了！", why: "椰子漂到別的沙灘，可能會發芽，長成新的椰子樹。" },
    { id: "waterlily", theme: "植物的本領", name: "睡蓮的葉子", level: 3, layout: "three", say: "睡蓮的葉子為什麼可以浮在水上？", ask: "睡蓮的葉子為什麼會浮起來？", guesses: ["air", "stone", "fish"], right: "air", now: "葉子裡面有空氣！", why: "葉子裡有好多小小的房間，裝著空氣，就浮起來了。" },
    { id: "pinecone", theme: "植物的本領", name: "濕濕的松果", level: 3, layout: "three", say: "松果淋到雨，變得濕濕的，會怎麼樣？", ask: "松果變得濕濕的，會怎麼樣？", guesses: ["shut", "open", "grow"], right: "shut", now: "松果慢慢合起來了！", why: "等到乾乾的時候再打開，裡面的種子才能飛出去。" },
    { id: "climber", theme: "植物的本領", name: "牽牛花爬高高", level: 2, layout: "three", say: "牽牛花的莖軟軟的，怎麼爬得高高的？", ask: "牽牛花軟軟的，怎麼爬高？", guesses: ["twine", "jump", "stairs"], right: "twine", now: "繞著竿子往上爬！", why: "牽牛花的莖一圈一圈繞著竿子。沒有竿子，就趴在地上長。" },
    { id: "dandelion", theme: "植物的本領", name: "蒲公英變身", level: 3, layout: "order", say: "從黃花開始，花會怎麼變？一張一張排。", ask: "從黃花開始，蒲公英怎麼變？", order: ["yellow", "closed", "ball", "fly"], now: "黃花、合起來、毛球、飛走！", why: "蒲公英的種子有白白的毛，像小降落傘，風一吹就飛走。" },
    // 小鳥
    { id: "duckdry", theme: "小鳥", name: "鴨子的羽毛", level: 3, layout: "three", say: "鴨子在水裡游泳，羽毛為什麼不會濕透？", ask: "鴨子游泳，羽毛為什麼不濕？", guesses: ["oil", "coat", "dryer"], right: "oil", now: "羽毛上有一層油！", why: "鴨子用嘴巴把油抹在羽毛上，羽毛又排得很密，水就滑走了。" },
    { id: "geesev", theme: "小鳥", name: "大雁排隊飛", level: 2, layout: "three", say: "大雁一起飛，常常排成什麼樣子？", ask: "大雁一起飛，排成什麼樣子？", guesses: ["arrow", "circle", "square"], right: "arrow", now: "排得像一個箭頭！", why: "前面的大雁拍翅膀，後面的大雁飛起來就比較省力。" },
    { id: "owlquiet", theme: "小鳥", name: "安靜的貓頭鷹", level: 3, layout: "three", say: "貓頭鷹飛的時候，為什麼幾乎沒聲音？", ask: "貓頭鷹飛為什麼幾乎沒聲音？", guesses: ["soft", "sleep", "shoes"], right: "soft", now: "羽毛的邊邊軟軟的！", why: "軟軟的羽毛讓風的聲音變小，小老鼠就不容易聽到。" },
    { id: "peacock", theme: "小鳥", name: "孔雀開屏", level: 2, layout: "two", say: "孔雀爸爸和媽媽，誰會張開大羽毛？", ask: "孔雀爸爸媽媽，誰張開大羽毛？", guesses: ["dad", "mom"], right: "dad", now: "孔雀爸爸張開大羽毛！", why: "孔雀爸爸的羽毛張開，像一把大扇子，給孔雀媽媽看。" },
    { id: "eagleeye", theme: "小鳥", name: "老鷹找兔子", level: 2, layout: "three", say: "老鷹飛得好高，怎麼找到地上的兔子？", ask: "老鷹飛好高，怎麼找到兔子？", guesses: ["eye", "nose", "phone"], right: "eye", now: "老鷹用眼睛看到的！", why: "老鷹的眼睛比人看得更遠、更清楚，小小的兔子也看得到。" },
    { id: "birdbones", theme: "小鳥", name: "小鳥的骨頭", level: 3, layout: "three", say: "會飛的小鳥，很多骨頭裡面是什麼樣子？", ask: "小鳥很多骨頭，裡面怎麼樣？", guesses: ["hollow", "stones", "water"], right: "hollow", now: "中間空空的！", why: "裡面有小小的支架撐著，所以骨頭又輕又牢固。" },
    { id: "pelican", theme: "小鳥", name: "鵜鶘的大嘴巴", level: 2, layout: "three", say: "鵜鶘嘴巴下面有大袋子，用來做什麼？", ask: "鵜鶘嘴巴的大袋子，做什麼用？", guesses: ["fish", "books", "pillow"], right: "fish", now: "用來撈魚吃！", why: "連水帶魚一起撈起來，先讓水流出去，再把魚吞下去。" },
    // 冰雪和沙漠
    { id: "foxwhite", theme: "冰雪和沙漠", name: "北極狐換毛", level: 2, layout: "three", say: "很多北極狐到了冬天，會變什麼顏色？", ask: "北極狐冬天會變什麼顏色？", guesses: ["white", "green", "purple"], right: "white", now: "變成白色了！", why: "夏天是灰灰的咖啡色，到了冬天，就換上白白厚厚的毛。" },
    { id: "bigears", theme: "冰雪和沙漠", name: "耳廓狐的耳朵", level: 3, layout: "three", say: "沙漠裡的耳廓狐，耳朵好大，有什麼用？", ask: "耳廓狐的耳朵好大，有什麼用？", guesses: ["cool", "fly", "shade"], right: "cool", now: "讓身體涼快一點！", why: "身體的熱會從大耳朵跑出去。大耳朵也能聽到沙子下的小蟲。" },
    { id: "blubber", theme: "冰雪和沙漠", name: "海豹不怕冷", level: 2, layout: "three", say: "海水好冰，海豹的身體怎麼保暖？", ask: "海水好冰，海豹怎麼保暖？", guesses: ["fat", "coat", "fire"], right: "fat", now: "皮膚下面有厚厚的脂肪！", why: "脂肪把熱留在身體裡，海豹在冰冰的海裡也不怕冷。" },
    { id: "penguinslide", theme: "冰雪和沙漠", name: "企鵝溜冰", level: 2, layout: "three", say: "企鵝不想走路，在雪地上怎麼前進？", ask: "企鵝不走路，怎麼前進？", guesses: ["slide", "fly", "roll"], right: "slide", now: "趴下來，用肚子滑！", why: "有的企鵝會用腳和翅膀推雪，滑過去比走路省力。" },
    { id: "camellash", theme: "冰雪和沙漠", name: "駱駝的眼睛", level: 2, layout: "three", say: "風沙好大，什麼幫駱駝的眼睛擋沙子？", ask: "什麼幫駱駝的眼睛擋沙子？", guesses: ["lash", "glasses", "hump"], right: "lash", now: "長長的睫毛擋住沙子！", why: "駱駝的鼻子也可以閉起來，不讓沙子跑進去。" },
    { id: "bearskin", theme: "冰雪和沙漠", name: "北極熊的皮膚", level: 3, layout: "three", say: "北極熊白白的毛下面，皮膚是什麼顏色？", ask: "北極熊的皮膚是什麼顏色？", guesses: ["black", "white", "pink"], right: "black", now: "皮膚是黑色的！", why: "北極熊的毛其實是透明的，看起來才白白的。" },
    { id: "snowhouse", theme: "冰雪和沙漠", name: "雪蓋的房子", level: 3, layout: "two", say: "用雪蓋的小房子，裡面比外面暖還是冷？", ask: "雪屋裡面，比外面暖還是冷？", guesses: ["warm", "cold"], right: "warm", now: "裡面比外面暖！", why: "雪裡藏著好多空氣，可以把身體的熱留在屋子裡。" },
    // 農田
    { id: "scarecrow", theme: "農田", name: "不動的稻草人", level: 3, layout: "three", say: "稻草人一直站著不動，小鳥後來會怎樣？", ask: "稻草人都不動，小鳥會怎樣？", guesses: ["bold", "gone", "gift"], right: "bold", now: "小鳥慢慢就不怕了！", why: "稻草人要常常換地方站，小鳥才不會很快發現它是假的。" },
    { id: "harvester", theme: "農田", name: "收稻子", level: 2, layout: "three", say: "稻子變黃了，農夫現在大多用什麼收？", ask: "稻子變黃了，大多用什麼收？", guesses: ["harvester", "digger", "vacuum"], right: "harvester", now: "割稻機開過去，割好了！", why: "割稻機一邊割，一邊把稻穀從稻子上打下來。" },
    { id: "paddywater", theme: "農田", name: "田裡的水", level: 3, layout: "three", say: "剛種好小稻子的田裡，為什麼要加水？", ask: "剛種好的稻田，為什麼要加水？", guesses: ["weed", "swim", "wash"], right: "weed", now: "雜草比較不容易長！", why: "水淺淺的就好。等稻子長大一點，農夫會把水放掉幾天。" },
    { id: "fruitbag", theme: "農田", name: "芭樂穿衣服", level: 2, layout: "three", say: "樹上的芭樂套著袋子，是為了什麼？", ask: "樹上的芭樂為什麼套袋子？", guesses: ["bug", "gift", "dark"], right: "bug", now: "小蟲就咬不到了！", why: "小鳥也啄不到，芭樂可以長得漂漂亮亮的。" },
    { id: "duckfield", theme: "農田", name: "鴨子去稻田", level: 2, layout: "three", say: "有的農夫請鴨子去稻田，要做什麼？", ask: "農夫請鴨子去稻田做什麼？", guesses: ["eat", "sing", "cut"], right: "eat", now: "吃掉小蟲和福壽螺！", why: "福壽螺會咬小小的稻子。鴨子吃掉牠們，稻子就平安長大。" },
    { id: "sheepshear", theme: "農田", name: "綿羊剪毛", level: 2, layout: "two", say: "小心的幫綿羊剪毛，綿羊會痛嗎？", ask: "小心的幫綿羊剪毛，會痛嗎？", guesses: ["no", "yes"], right: "no", now: "小心剪，就不會痛！", why: "就像我們剪頭髮一樣，剪完以後，毛會再長出來。" },
    // 街上
    { id: "hydrant", theme: "街上", name: "紅紅的消防栓", level: 2, layout: "three", say: "紅紅的消防栓旁邊，為什麼不能停車？", ask: "消防栓旁邊為什麼不能停車？", guesses: ["water", "paint", "flower"], right: "water", now: "消防車要在這裡接水！", why: "消防栓裡面有水。失火的時候，消防員才能趕快救火。" },
    { id: "railcross", theme: "街上", name: "噹噹響的平交道", level: 2, layout: "three", say: "平交道噹噹響，柵欄要放下了，怎麼做？", ask: "平交道噹噹響，要怎麼做？", guesses: ["wait", "run", "under"], right: "wait", now: "停在柵欄外面等！", why: "火車快來了。等柵欄全部升起來，才可以過去。" },
    { id: "exitsign", theme: "街上", name: "綠色小牌子", level: 2, layout: "three", say: "綠牌子上有小人在跑，是什麼意思？", ask: "綠牌子上小人在跑，什麼意思？", guesses: ["exit", "race", "toilet"], right: "exit", now: "這裡是緊急出口！", why: "這個燈一直亮著。失火的時候，跟著小人走，就能走到外面。" },
    { id: "mailbox", theme: "街上", name: "兩個郵筒", level: 3, layout: "two", say: "寄普通的信給台灣的阿嬤，投哪個郵筒？", ask: "寄普通的信給阿嬤，投哪個？", guesses: ["green", "red"], right: "green", now: "投進綠色的郵筒！", why: "紅色郵筒收比較急的信，還有要坐飛機去國外的信。" },
    { id: "streetlight", theme: "街上", name: "自己亮的路燈", level: 3, layout: "three", say: "很多路燈，怎麼知道天黑了要亮？", ask: "很多路燈，怎麼知道天黑了？", guesses: ["sense", "moon", "clap"], right: "sense", now: "路燈感應到天黑了！", why: "路燈有感應器，天暗暗的就亮起來，天亮了就關掉。" },
    { id: "manhole", theme: "街上", name: "圓圓的人孔蓋", level: 3, layout: "three", say: "很多人孔蓋做成圓圓的，有什麼好處？", ask: "人孔蓋圓圓的，有什麼好處？", guesses: ["safe", "cake", "drum"], right: "safe", now: "圓圓的蓋子掉不下去！", why: "圓形怎麼轉都一樣寬。方形的轉一下，就可能掉進洞裡。" },
    { id: "busbell", theme: "街上", name: "公車快到站了", level: 2, layout: "three", say: "坐公車要下車，什麼時候站起來最穩？", ask: "坐公車，什麼時候站起來？", guesses: ["stopped", "moving", "turning"], right: "stopped", now: "等公車停好，再站起來！", why: "快到站的時候，先按下車鈴，讓司機知道有人要下車。" },
    // 保護自己
    { id: "strangedog", theme: "保護自己", name: "不認識的狗", level: 3, layout: "three", say: "不認識的狗走過來聞我，要怎麼做？", ask: "不認識的狗來聞我，怎麼做？", guesses: ["still", "run", "pat"], right: "still", now: "像大樹一樣，站好不動！", why: "不要一直看牠的眼睛。等牠走開，再慢慢往後退。" },
    { id: "panhandle", theme: "保護自己", name: "鍋子的把手", level: 2, layout: "two", say: "爐子上的鍋子，把手朝哪邊比較安全？", ask: "鍋子的把手朝哪邊比較安全？", guesses: ["in", "out"], right: "in", now: "把手朝裡面！", why: "這樣才不會撞倒鍋子。這是大人做的，小朋友要離遠一點。" },
    { id: "gassmell", theme: "保護自己", name: "臭臭的瓦斯味", level: 3, layout: "three", say: "家裡聞到臭臭的瓦斯味，先怎麼做？", ask: "家裡有臭臭的瓦斯味，怎麼做？", guesses: ["tell", "light", "fan"], right: "tell", now: "告訴大人，一起去外面！", why: "電燈和電風扇都不要開，也不要關。有小火花會很危險。" },
    { id: "badsecret", theme: "保護自己", name: "不舒服的祕密", level: 3, layout: "three", say: "有個祕密讓我很不舒服，要怎麼辦？", ask: "祕密讓我很不舒服，怎麼辦？", guesses: ["tell", "hide", "fake"], right: "tell", now: "告訴你相信的大人！", why: "說出來，不是你不乖。一個大人沒有聽，就再告訴另一個。" },
    { id: "tabletrest", theme: "保護自己", name: "眼睛要休息", level: 2, layout: "three", say: "看平板看了好久，眼睛要怎麼休息？", ask: "看平板好久，眼睛怎麼休息？", guesses: ["far", "phone", "near"], right: "far", now: "看看遠遠的地方！", why: "每看三十分鐘，就休息十分鐘。也可以去外面玩。" },
    { id: "netask", theme: "保護自己", name: "網路上的人", level: 3, layout: "three", say: "網路上的人問我住在哪裡，怎麼做？", ask: "網路上的人問我住哪，怎麼做？", guesses: ["tell", "answer", "photo"], right: "tell", now: "不要說，去告訴爸爸媽媽！", why: "名字、住址、學校和電話，都不要告訴網路上的人。" },
    { id: "liftstuck", theme: "保護自己", name: "電梯停住了", level: 2, layout: "three", say: "電梯停住，門打不開，要怎麼做？", ask: "電梯停住不動，要怎麼做？", guesses: ["bell", "pry", "climb"], right: "bell", now: "按鈴鐺按鈕，等人來！", why: "電梯裡有空氣，不用怕。會有人來幫忙，不要自己拉門。" },
  ];
  // What each card is called while it lights up.
  const SAYS = {
    // 寵物
    dogpant: { pant: "吐舌頭喘氣", sweater: "穿上毛衣", quilt: "蓋上棉被" },
    catpaws: { pads: "軟軟的肉墊", bells: "小小的鈴鐺", wood: "硬硬的木頭" },
    scratchpost: { claw: "讓爪子尖尖的", eat: "想吃掉板子", cold: "因為好冷" },
    rabbitteeth: { grow: "會一直長", stop: "不會再長", fall: "全部掉光" },
    hamstercheek: { food: "要帶走的食物", toy: "小小的積木", water: "好多好多水" },
    fisheyes: { open: "張開的", shut: "閉起來的" },
    dogpoop: { germ: "可能有細菌", gift: "可以當禮物", cold: "大便會怕冷" },
    turtlesun: { warm: "讓身體變暖", drink: "口渴想喝水", bus: "在等公車來" },
    // 植物的本領
    flytrap: { bug: "抓小蟲來吃", rain: "躲開大雨", sleep: "蓋被子睡覺" },
    banyan: { root: "榕樹的根", snake: "好多小蛇", rope: "綁著的繩子" },
    mapleseed: { spin: "轉圈圈飄下來", drop: "直直掉下來", up: "一直往上飛" },
    coconutfloat: { drift: "浮起來漂走", sink: "沉到海底", melt: "融化不見" },
    waterlily: { air: "裡面有空氣", stone: "下面有石頭", fish: "小魚頂著它" },
    pinecone: { shut: "慢慢合起來", open: "張得更開", grow: "長出葉子" },
    climber: { twine: "繞著竿子爬", jump: "一直往上跳", stairs: "走樓梯上去" },
    dandelion: { yellow: "黃色的花", closed: "合起來", ball: "白色毛球", fly: "種子飛走" },
    // 小鳥
    duckdry: { oil: "羽毛上有油", coat: "穿著雨衣", dryer: "一直吹吹風機" },
    geesev: { arrow: "像一個箭頭", circle: "像一個圓圈", square: "像一個方塊" },
    owlquiet: { soft: "羽毛邊軟軟的", sleep: "邊飛邊睡覺", shoes: "穿著拖鞋" },
    peacock: { dad: "孔雀爸爸", mom: "孔雀媽媽" },
    eagleeye: { eye: "用眼睛看", nose: "用鼻子聞", phone: "打電話問" },
    birdbones: { hollow: "中間空空的", stones: "裝滿小石頭", water: "裝滿了水" },
    pelican: { fish: "撈魚來吃", books: "裝書去上學", pillow: "當枕頭睡" },
    // 冰雪和沙漠
    foxwhite: { white: "白色", green: "綠色", purple: "紫色" },
    bigears: { cool: "讓身體涼快", fly: "拍一拍飛走", shade: "遮住眼睛睡覺" },
    blubber: { fat: "厚厚的脂肪", coat: "穿上外套", fire: "抱著暖爐" },
    penguinslide: { slide: "趴著滑過去", fly: "飛到天上", roll: "滾成大雪球" },
    camellash: { lash: "長長的睫毛", glasses: "太陽眼鏡", hump: "背上的駝峰" },
    bearskin: { black: "黑色", white: "白色", pink: "粉紅色" },
    snowhouse: { warm: "比較暖", cold: "比較冷" },
    // 農田
    scarecrow: { bold: "慢慢不怕了", gone: "永遠不敢來", gift: "送花給稻草人" },
    harvester: { harvester: "割稻機", digger: "挖土機", vacuum: "吸塵器" },
    paddywater: { weed: "讓雜草變少", swim: "給人游泳", wash: "拿來洗衣服" },
    fruitbag: { bug: "不讓小蟲咬", gift: "要送人當禮物", dark: "喜歡黑黑的" },
    duckfield: { eat: "吃小蟲和螺", sing: "唱歌跳舞", cut: "用剪刀割稻" },
    sheepshear: { no: "不會痛", yes: "會很痛" },
    // 街上
    hydrant: { water: "消防車要接水", paint: "油漆沒有乾", flower: "這裡要種花" },
    railcross: { wait: "停在外面等", run: "趕快跑過去", under: "從下面鑽過去" },
    exitsign: { exit: "從這裡逃出去", race: "在這裡賽跑", toilet: "廁所在這裡" },
    mailbox: { green: "綠色郵筒", red: "紅色郵筒" },
    streetlight: { sense: "感應到天黑了", moon: "月亮叫它起床", clap: "有人拍拍手" },
    manhole: { safe: "不會掉進洞裡", cake: "可以切來吃", drum: "可以當鼓打" },
    busbell: { stopped: "公車停好了", moving: "車子正在開", turning: "車子在轉彎" },
    // 保護自己
    strangedog: { still: "站好不動", run: "大叫跑走", pat: "摸狗狗的頭" },
    panhandle: { in: "朝裡面", out: "朝外面" },
    gassmell: { tell: "馬上告訴大人", light: "打開電燈", fan: "打開電風扇" },
    badsecret: { tell: "告訴相信的大人", hide: "藏在心裡", fake: "裝作沒事" },
    tabletrest: { far: "看遠遠的地方", phone: "換手機來看", near: "靠近一點看" },
    netask: { tell: "不說，找爸爸", answer: "馬上告訴對方", photo: "拍家門口傳過去" },
    liftstuck: { bell: "按鈴鐺按鈕", pry: "用力把門拉開", climb: "從上面爬出去" },
  };
  // Which side of a round these themes count as (js/explore.js SIDE_MOST). The rest are 社會.
  const NATURE = ["寵物", "植物的本領", "小鳥", "冰雪和沙漠"];
  const STEAM = [];
  return { QUESTIONS, SAYS, NATURE, STEAM };
});
