(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.find = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  // 說話練習・找出來: a question the child answers by saying it.
  // TY, 2026-12-26: 「找出來 如果改成讓他用講的回答呢 講錯一次才出現圖片輔助」, 「但要討論怎麼讓他不要以為可以用選的」,
  // and of the two sketches 「乙，只放對的那張」: one picture leaves nothing to choose from.
  //
  //   1. The question alone.
  //   2. Not right, or nothing said: the picture of the answer in the friend's thought, and the question again.
  //   3. Still not: 「跟我說：醫生」. Whatever the child says then is enough, the phone mishears often.
  //
  // A question about the pictures themselves (「哪一個不是水果？」) shows them from the start, in the same
  // thought, without frames or numbers. A tap on a picture only makes the microphone jump.
  //
  // One row: id, level, question, answer, picture (img/zhuyin/<name>.webp, or an emoji), other answers
  // that are right too, then for a question about pictures the other pictures [name, picture], and
  // last what to say after the friend when that is a sentence.
  // Without pictures a question has many right answers: list every one a child may well give. More ways to
  // say them (baby words, short names) are in js/say-also.js.
  const QUESTIONS = [
    ["find-eat", 1, "哪一個可以吃？", "蘋果", "apple", [], [["車", "car"], ["鞋子", "shoes"]]],
    ["b1-cat-food", 1, "哪一個可以吃？", "飯", "rice-bowl", [], [["車", "car"], ["書", "book"]]],
    ["find-drink", 1, "哪一個可以喝？", "果汁", "juice", ["飲料"], [["帽子", "hat"], ["書", "book"]]],
    ["b1-cat-drink", 1, "哪一個可以喝？", "牛奶", "milk", ["鮮奶", "奶奶"], [["帽子", "hat"], ["球", "ball"]]],
    ["find-fly", 1, "誰會飛？", "鳥", "bird", [], [["魚", "fish"], ["狗", "dog"]]],
    ["find-night", 1, "晚上天空上的是哪一個？", "月亮", "moon", ["月"], [["太陽", "sun"], ["麵包", "bread"]]],
    ["find-shoe", 1, "哪一個穿在腳上？", "鞋子", "shoes", ["鞋"], [["帽子", "hat"], ["杯子", "cup"]]],
    ["find-big", 1, "哪一個很大？", "大象", "elephant", ["象"], [["螞蟻", "ant"], ["花", "flower"]]],
    ["find-red", 1, "哪一個是紅色的？", "蘋果", "apple", [], [["檸檬", "lemon"], ["高麗菜", "cabbage"]]],
    ["find-fruit", 1, "哪一個是水果？", "香蕉", "banana", [], [["車", "car"], ["鞋子", "shoes"]]],
    ["b1-cat-fruit", 1, "哪一個是水果？", "橘子", "mandarin", ["柳丁", "柳橙", "橙"], [["公車", "bus"], ["鞋子", "shoes"]]],
    ["b1-cat-animal", 1, "哪一個是動物？", "狗", "dog", [], [["鉛筆", "pencil"], ["傘", "umbrella"]]],
    ["b1-cat-clothes", 1, "哪一個可以穿？", "褲子", "pants", ["褲"], [["飯", "rice-bowl"], ["樹", "tree"]]],
    ["b2-find-brush", 1, "哪一個可以刷牙？", "牙刷", "toothbrush", [], [["湯匙", "spoon"], ["襪子", "socks"]]],
    ["b2-find-phone", 1, "哪一個可以打電話？", "手機", "phone", ["電話"], [["電視", "tv"], ["鬧鐘", "alarm-clock"]]],
    ["b2-find-yellow", 1, "哪一個是黃色的？", "檸檬", "lemon", [], [["葡萄", "grapes"], ["花椰菜", "cauliflower"]]],
    ["b2-find-ear", 1, "哪一個可以聽聲音？", "耳朵", "ear", ["耳"], [["眼睛", "eyes"], ["嘴巴", "mouth"]]],
    ["find-rain", 1, "下雨的時候用什麼？", "傘", "umbrella", ["雨衣", "雨鞋"]],
    ["f-elephant", 1, "誰的鼻子長長的，會噴水？", "大象", "elephant", ["象"]],
    ["f-giraffe", 1, "動物園裡，誰的脖子最長？", "長頸鹿", "giraffe", ["長脖子鹿"]],
    ["f-panda", 1, "誰黑黑白白的，最愛吃竹子？", "熊貓", "panda", ["貓熊"]],
    ["f-cow", 1, "誰會哞哞叫，最愛吃草？", "牛", "dairy-cow", []],
    ["f-rooster", 1, "天亮了，誰會喔喔叫？", "公雞", "rooster", ["雞"]],
    ["f-sheep", 1, "誰會咩咩叫？", "羊", "sheep", []],
    ["f-comb", 1, "梳頭髮要用什麼？", "梳子", "comb", ["扁梳"]],
    ["f-spoon", 1, "喝湯要用什麼？", "湯匙", "spoon", ["湯瓢", "勺", "杓", "調羹", "碗"]],
    ["f-watermelon", 1, "什麼水果大大的，外面綠綠的，裡面紅紅的？", "西瓜", "watermelon", []],
    ["f-grape", 1, "什麼水果小小的，紫紫的，一串一串的？", "葡萄", "grapes", []],
    ["f-icecream", 1, "什麼冰冰甜甜的，放太久會融化？", "冰淇淋", "ice-cream", ["冰棒", "雪糕", "霜淇淋", "聖代", "剉冰", "刨冰", "冰塊", "冰沙", "吃冰", "冰"]],
    ["f-bike", 1, "什麼車有兩個輪子，要用腳踩？", "腳踏車", "bicycle", ["自行車", "單車", "滑步車"]],
    ["f-train", 1, "什麼車在長長的鐵軌上跑？", "火車", "train", ["高鐵", "捷運", "列車", "電車", "台鐵", "區間車", "自強號", "普悠瑪", "太魯閣"]],
    ["f-sun", 1, "白天，天上圓圓亮亮的是什麼？", "太陽", "sun", []],
    ["f-plane", 1, "要坐什麼，才能飛到天上？", "飛機", "plane", ["直升機", "熱氣球", "火箭", "飛船", "太空船", "纜車"]],
    ["f-balloon", 1, "什麼東西吹一吹，會變得大大的？", "氣球", "balloons", ["泡泡", "球"]],
    ["f-eyes", 1, "我們用臉上的什麼看東西？", "眼睛", "eyes", ["眼"]],
    ["f-nose", 1, "聞聞香香的花，要用什麼？", "鼻子", "nose", ["鼻"]],
    ["f-pillow", 1, "睡覺的時候，頭下面放什麼？", "枕頭", "pillow", ["枕"]],
    ["f-quilt", 1, "睡覺的時候，身上要蓋什麼？", "被子", "quilt", ["棉被", "被被", "毯子", "毛毯", "涼被", "小被", "被單"]],
    ["f-broom", 1, "掃地要用什麼？", "掃把", "broom", ["掃帚", "機器人", "吸塵器", "畚斗", "畚箕"]],
    ["f-egg", 1, "母雞會生什麼？", "蛋", "egg", ["小雞"]],
    ["f-mirror", 1, "想看看自己的臉，要照什麼？", "鏡子", "mirror", ["鏡"]],
    ["b1-dir-sit", 2, "哪一個可以坐？", "椅子", "chair", ["椅"], [["門", "door"], ["香蕉", "banana"]]],
    ["b1-dir-light", 2, "天黑了，哪一個會亮？", "燈", "lamp", [], [["襪子", "socks"], ["石頭", "rock"]]],
    ["b1-cat-ride", 2, "哪一個是可以坐著去學校的？", "公車", "bus", ["巴士", "車"], [["蘋果", "apple"], ["貓", "cat"]]],
    ["b1-cat-sky", 2, "哪一個在天空？", "星星", "stars", ["星"], [["魚", "fish"], ["鞋子", "shoes"]]],
    ["b1-cat-home", 2, "哪一個在家裡？", "床", "bed", [], [["飛機", "plane"], ["鯨魚", "whale"]]],
    ["b1-pos-on", 2, "誰站在大樹上面？", "小鳥", "bird", ["鳥"], [["魚", "fish"], ["烏龜", "turtle"]]],
    ["b1-pos-under", 2, "哪一個可以放在床的下面？", "鞋子", "shoes", ["鞋"], [["雲", "cloud"], ["月亮", "moon"]]],
    ["b1-pos-beside", 2, "哪一個長在臉的旁邊？", "耳朵", "ear", ["耳"], [["腳", "foot"], ["鞋子", "shoes"]]],
    ["b1-what-eat", 2, "肚子餓了吃什麼？", "飯", "rice-bowl", ["麵", "水餃", "餅", "水果", "粥", "菜", "肉", "蛋", "湯", "餐", "漢堡", "薯條", "披薩", "便當", "飯糰", "蘋果", "香蕉", "點心", "零食", "糖", "地瓜", "雞", "吐司", "三明治", "包子", "饅頭", "鍋貼", "壽司", "麥當勞"]],
    ["b1-what-drink", 2, "渴了喝什麼？", "水", "water", ["牛奶", "果汁", "豆漿", "茶", "飲料", "奶", "汽水", "多多", "養樂多", "湯", "可樂"]],
    ["b1-what-write", 2, "寫字用什麼？", "鉛筆", "pencil", ["筆"]],
    ["b1-what-cut", 2, "剪紙用什麼？", "剪刀", "scissors", []],
    ["b1-what-sleep", 2, "想睡覺了，要躺在哪裡？", "床", "bed", ["沙發", "被子", "枕頭", "房間", "墊子", "地墊", "榻榻米", "被窩"]],
    ["b1-what-head", 2, "頭上戴什麼？", "帽子", "hat", ["帽", "髮夾", "髮箍", "皇冠", "頭盔", "蝴蝶結", "頭巾"]],
    ["b1-what-foot", 2, "腳上穿什麼？", "鞋子", "shoes", ["鞋", "襪", "靴"]],
    ["b1-what-clock", 2, "牆上圓圓會報時的是什麼？", "時鐘", "wall-clock", ["鐘"]],
    ["b1-who-bark", 2, "誰會汪汪叫？", "狗", "dog", []],
    ["b1-who-meow", 2, "誰會喵喵叫？", "貓", "cat", ["喵喵"]],
    ["b1-who-fly", 2, "誰有翅膀、會飛？", "鳥", "bird", ["蝴蝶", "蜜蜂", "蜻蜓", "飛機", "老鷹", "燕子", "鴿子", "麻雀", "鸚鵡", "蚊子", "蒼蠅", "瓢蟲", "貓頭鷹", "烏鴉", "天使", "小飛俠", "蝙蝠", "鴨", "獨角獸", "飛龍", "翼龍", "蛾", "甲蟲"]],
    ["b1-who-water", 2, "誰住在水裡？", "魚", "fish", ["蝦", "螃蟹", "章魚", "烏龜", "海豚", "鯊", "鯨", "青蛙", "蝌蚪", "烏賊", "水母", "海星", "海馬", "鱷魚", "河馬", "美人魚", "鴨"]],
    ["b1-where-fish", 2, "魚住在哪裡？", "海裡", "sea", ["海", "水", "河", "池", "湖", "溪", "魚缸"]],
    ["b1-where-bird", 2, "小鳥常常停在哪裡？", "樹上", "tree", ["樹", "電線", "屋頂", "鳥巢", "窩", "天空", "草地", "地上", "陽台", "窗", "葉子"]],
    ["b1-where-book", 2, "要看書，可以坐在哪裡？", "椅子", "chair", ["椅", "沙發", "床", "地上", "地板", "書桌", "桌", "圖書館", "教室", "腿上", "房間", "客廳", "家", "樹下", "書房", "地墊", "墊子", "板凳", "書店"]],
    ["b1-where-sun", 2, "太陽在哪裡？", "天上", "white-cloud", ["天空", "上面", "外面", "太空", "雲", "宇宙", "高高", "山"]],
    ["b1-where-park", 2, "想跑跑跳跳，去哪裡？", "公園", "park", ["操場", "遊樂場", "遊樂園", "外面", "學校", "草地", "運動場", "球場", "體育館", "海邊", "戶外", "幼稚園", "幼兒園", "廣場", "院子", "親子館", "樂園"]],
    ["b1-opp-hot", 2, "熱的相反是什麼？", "冷", "opp-cold", ["冰", "涼"]],
    ["b1-opp-big", 2, "大的相反是什麼？", "小", "ant", []],
    ["b1-opp-day", 2, "白天的相反是什麼？", "晚上", "moon", ["夜", "天黑", "黑天"]],
    ["b1-opp-up", 2, "上面的相反是什麼？", "下面", "⬇️", ["下", "底"]],
    ["b1-opp-open", 2, "開門的相反是什麼？", "關門", "opp-closed", ["關"]],
    ["b1-opp-fast", 2, "快的相反是什麼？", "慢", "opp-slow", []],
    ["b1-opp-clean", 2, "乾淨的相反是什麼？", "髒", "opp-dirty", ["臭", "不乾淨"]],
    ["b1-opp-full", 2, "吃飽的相反是什麼？", "肚子餓", "feel-hungry", ["餓", "沒吃飽", "吃不飽", "不飽"]],
    ["f-towel", 2, "洗完澡，要用什麼把身體擦乾？", "毛巾", "towel", ["浴巾"]],
    ["f-chopsticks", 2, "吃麵的時候，要用什麼夾麵？", "筷子", "chopsticks", ["叉子", "夾子", "叉"]],
    ["f-key", 2, "門鎖起來了，要用什麼打開？", "鑰匙", "key", ["鎖匙", "密碼", "磁卡", "指紋", "卡片", "感應"]],
    ["f-bag", 2, "去上學的時候，東西要放在什麼裡面？", "書包", "school-bag", ["背包", "包包", "袋", "包"]],
    ["f-rainshoes", 2, "下雨天，穿什麼鞋子才不會濕？", "雨鞋", "rain-boots", ["雨靴", "靴"]],
    ["f-eraser", 2, "鉛筆字寫錯了，要用什麼擦掉？", "橡皮擦", "eraser", ["擦布", "擦子", "橡皮", "擦擦"]],
    ["f-ruler", 2, "想畫直直的線，要用什麼？", "尺", "ruler", []],
    ["f-tape", 2, "紙破掉了，要用什麼黏起來？", "膠帶", "tape", ["膠", "貼紙", "漿糊", "黏土"]],
    ["f-mail", 2, "誰會把信送到我們家？", "郵差", "mail-carrier", ["郵局", "郵務"]],
    ["f-driver", 2, "公車是誰開的？", "司機", "driver", ["運將", "駕駛", "開車的人"]],
    ["f-scarf", 2, "天氣好冷，脖子要圍什麼？", "圍巾", "scarf", ["脖圍", "圍脖"]],
    ["f-mask", 2, "感冒的時候，嘴巴要戴什麼？", "口罩", "mask", []],
    ["f-trash", 2, "糖果的包裝紙，要丟到哪裡？", "垃圾桶", "trash-can", ["垃圾", "回收"]],
    ["f-fries", 2, "薯條是用什麼做的？", "馬鈴薯", "potato", ["洋芋", "土豆", "地瓜", "番薯"]],
    ["f-zoo", 2, "想看獅子、大象，要去哪裡？", "動物園", "zoo", ["非洲", "草原", "馬戲團", "六福村"]],
    ["f-toothpaste", 2, "刷牙的時候，牙刷上要擠什麼？", "牙膏", "toothpaste", []],
    ["f-soap", 2, "洗手的時候，抹什麼會有泡泡？", "肥皂", "soap", ["香皂", "洗手乳", "洗手液", "洗手慕斯", "沐浴乳"]],
    ["f-swim", 2, "想游泳，可以去哪裡？", "游泳池", "swimming-pool", ["泳池", "海", "溪", "河", "湖", "水上樂園", "水池", "湯屋", "溫泉"]],
    ["b4-not-fruit", 3, "哪一個不是水果？", "紅蘿蔔", "carrot", ["胡蘿蔔", "蘿蔔"], [["香蕉", "banana"], ["葡萄", "grapes"], ["草莓", "strawberry"]]],
    ["b4-not-fly", 3, "哪一個有翅膀，可是不會飛？", "企鵝", "penguin", [], [["小鳥", "bird"], ["蝴蝶", "butterfly"], ["蜜蜂", "bee"]]],
    ["b4-not-wear", 3, "哪一個不能穿在身上？", "椅子", "chair", ["椅"], [["衣服", "shirt"], ["襪子", "socks"], ["外套", "coat"]]],
    ["b4-not-hot", 3, "哪一個不是熱的？", "冰塊", "ice-cubes", ["冰"], [["火", "fire"], ["太陽", "sun"], ["熱茶", "teacup"]]],
    ["b4-not-water", 3, "哪一個不是住在水裡？", "大象", "elephant", ["象"], [["魚", "fish"], ["章魚", "octopus"], ["螃蟹", "crab"]]],
    ["b4-and-swim-fly", 3, "哪一個會飛，也會游泳？", "鴨子", "duck", ["鴨"], [["小鳥", "bird"], ["魚", "fish"], ["狗", "dog"]]],
    ["b4-and-red-eat", 3, "哪一個是紅色的，又可以吃？", "草莓", "strawberry", [], [["消防車", "fire-truck"], ["香蕉", "banana"], ["花椰菜", "cauliflower"]]],
    ["b4-and-wing", 3, "哪一個有翅膀，可是不是鳥？", "蝴蝶", "butterfly", [], [["小鳥", "bird"], ["貓頭鷹", "owl"], ["鸚鵡", "parrot"]]],
    ["b4-and-cold", 3, "哪一個動物住在冷冷的地方？", "企鵝", "penguin", [], [["駱駝", "camel"], ["獅子", "lion"], ["猴子", "monkey"]]],
    ["b4-cat-sea", 3, "哪一個是在海上走的？", "船", "ship", [], [["火車", "train"], ["直升機", "helicopter"], ["汽車", "car"]]],
    ["b4-cat-veg", 3, "哪一個是蔬菜？", "花椰菜", "cauliflower", ["花菜"], [["蘋果", "apple"], ["麵包", "bread"], ["起司", "cheese"]]],
    ["b4-size-horse", 3, "哪一個比狗大，可是比鯨魚小？", "馬", "horse", [], [["老鼠", "mouse"], ["貓", "cat"], ["鯨魚", "whale"]]],
    ["b4-heavy", 3, "哪一個最重？", "石頭", "rock", ["石"], [["羽毛", "feather"], ["氣球", "balloons"], ["報紙", "newspaper"]]],
    ["b4-count-legs", 3, "哪一個有八隻腳？", "章魚", "octopus", [], [["狗", "dog"], ["雞", "chicken"], ["魚", "fish"]]],
    ["b2-not-animal", 3, "哪一個不是動物？", "樹", "tree", [], [["狗", "dog"], ["小鳥", "bird"], ["魚", "fish"]]],
    ["b2-not-eat", 3, "哪一個不能吃？", "襪子", "socks", ["襪"], [["麵包", "bread"], ["蘋果", "apple"], ["紅蘿蔔", "carrot"]]],
    ["b2-and-sky-light", 3, "哪一個在天上，晚上會亮亮的？", "星星", "stars", ["星"], [["燈", "lamp"], ["手電筒", "flashlight"], ["雲", "cloud"]]],
    ["b2-and-yellow-eat", 3, "哪一個是黃色的，又可以吃？", "香蕉", "banana", [], [["蘋果", "apple"], ["星星", "stars"], ["葡萄", "grapes"]]],
    ["b2-size-mouse", 3, "哪一個比貓小？", "老鼠", "mouse", ["鼠"], [["大象", "elephant"], ["馬", "horse"], ["牛", "cow"]]],
    ["b2-use-power", 3, "哪一個要插電才能用？", "電視", "tv", [], [["風箏", "kite"], ["娃娃", "doll"], ["書", "book"]]],
    ["b1-dir-wash", 3, "吃飯前要做什麼？", "洗手", "washing-hands", ["洗", "擺碗", "拿碗"]],
    ["b1-who-mom", 3, "誰最常說晚安、陪你睡？", "媽媽", "family-mom", ["媽", "爸", "奶奶", "阿嬤", "阿公", "爺爺", "外婆", "外公", "姊姊", "姐姐", "哥哥", "弟弟", "妹妹", "阿姨", "娃娃", "熊", "兔", "保母", "自己", "家人"]],
    ["b1-who-teacher", 3, "誰在學校教小朋友？", "老師", "teacher", ["師", "校長"]],
    ["b1-who-doctor", 3, "生病的時候，誰會幫你看病？", "醫生", "doctor", ["醫師", "護士", "護理師", "醫"]],
    ["b1-where-cook", 3, "煮飯在家裡的哪裡？", "廚房", "kitchen", ["瓦斯爐", "電鍋", "流理台"]],
    ["b1-why-umbrella", 3, "為什麼要撐傘？", "下雨", "rain", ["雨", "太陽", "淋濕", "會濕", "濕掉", "曬", "很熱"],null,"因為下雨了。"],
    ["b1-why-wash", 3, "為什麼吃飯前要洗手？", "有細菌", "germs", ["細菌", "髒", "乾淨", "病毒", "生病", "肚子痛", "拉肚子", "蟲", "黑黑"],null,"因為手上有細菌。"],
    ["b1-why-coat", 3, "為什麼要穿外套？", "天氣冷", "🥶", ["冷", "感冒", "著涼", "生病", "風", "暖", "冬天", "保暖"],null,"因為天氣冷。"],
    ["b1-why-light", 3, "為什麼晚上要開燈？", "天黑了", "moon", ["黑", "暗", "看不到", "看不見", "看不清楚", "看得到", "看得見", "跌倒", "怕", "亮"],null,"因為天黑了。"],
    ["b1-why-quiet", 3, "為什麼圖書館要小聲？", "別人在看書", "library", ["看書", "吵", "讀書", "別人", "安靜", "大家", "有人", "專心", "禮貌", "睡覺"],null,"因為別人在看書。"],
    ["b1-why-hungry", 3, "為什麼肚子咕嚕咕嚕？", "肚子餓", "feel-hungry", ["餓", "想吃", "要吃", "沒吃", "沒有吃", "還沒吃"],null,"因為肚子餓了。"],
    ["b4-infer-wet", 3, "地上濕濕的，剛剛可能怎麼了？", "下雨", "rain", ["雨", "灑水", "潑水", "倒水", "打翻", "倒了", "洗地", "拖地", "澆水", "澆花", "水", "尿", "洗車", "玩水"]],
    ["b4-infer-yawn", 3, "小朋友一直打哈欠，他可能想做什麼？", "睡覺", "sleeping", ["睡", "累", "休息", "躺", "床"]],
    ["b4-infer-tooth", 3, "牙齒好痛，要去哪裡？", "看牙醫", "doctor", ["醫", "診所"]],
    ["b4-infer-fire", 3, "房子著火了，要請誰來？", "消防員", "firefighter", ["消防", "救火", "打火", "119", "一一九"]],
    ["b4-infer-lost", 3, "在路上找不到媽媽，可以請誰幫忙？", "警察", "police-officer", ["警", "店員", "老師", "大人", "阿姨", "叔叔", "服務台", "警衛", "保全", "志工", "爸爸", "姊姊", "哥哥", "阿嬤", "阿公", "路人", "別人"]],
    ["b4-infer-seed", 3, "種子要長成大樹，需要什麼？", "水", "water", ["太陽", "陽光", "土", "肥料", "空氣", "澆花"]],
    ["b4-infer-dark", 3, "晚上停電，房間黑黑的，要拿什麼？", "手電筒", "flashlight", ["手電", "蠟燭", "燈", "手機", "電燈", "發電機"]],
    ["b4-feel-drop", 3, "冰淇淋掉在地上了，小朋友會覺得怎樣？", "難過", "crying", ["傷心", "哭", "生氣", "不開心", "不高興", "可惜", "失望", "心情不好", "不快樂", "想要"]],
    ["b4-feel-gift", 3, "收到生日禮物，小朋友會覺得怎樣？", "開心", "smiley-face", ["高興", "快樂", "喜歡", "驚喜", "興奮", "很棒", "好棒", "幸福", "笑", "謝謝", "感動", "心情好"]],
    ["b4-seq-chick", 3, "小雞是從哪裡出來的？", "蛋", "egg", ["母雞", "雞媽媽", "殼"]],
    ["b4-seq-sock", 3, "出門前先穿襪子，再穿什麼？", "鞋子", "shoes", ["鞋", "靴"]],
    ["b4-seq-butterfly", 3, "毛毛蟲長大會變成什麼？", "蝴蝶", "butterfly", ["蛾", "蛹", "繭"]],
    ["b4-seq-frog", 3, "蝌蚪長大會變成什麼？", "青蛙", "frog", ["蛙", "蟾蜍", "蛤蟆"]],
    ["b4-use-temp", 3, "生病發燒，要用什麼量體溫？", "溫度計", "thermometer", ["體溫計", "額溫", "耳溫", "體溫槍", "溫度槍", "槍"]],
    ["b4-use-nail", 3, "要把釘子敲進木頭，要用什麼？", "鐵鎚", "hammer", ["鎚", "錘", "槌", "榔頭", "鎯頭", "鐵捶"]],
    ["b4-use-time", 3, "想知道現在幾點，要看什麼？", "時鐘", "wall-clock", ["鐘", "錶", "手表", "手機", "電腦", "時間"]],
    ["b4-use-far", 3, "想看很遠很遠的星星，要用什麼？", "望遠鏡", "telescope", []],
    ["b4-snow", 3, "下雪的時候，出門要穿什麼？", "外套", "coat", ["大衣", "羽絨", "厚", "毛衣", "雪衣", "靴", "手套", "圍巾", "帽", "衣服", "夾克", "暖", "雪鞋"]],
    ["b2-find-pilot", 3, "誰會開飛機？", "機長", "pilot", ["飛行", "機師", "駕駛", "飛官", "空軍"]],
    ["b2-find-farmer", 3, "誰在田裡種菜？", "農夫", "farmer", ["農", "阿公", "阿嬤", "爺爺", "奶奶", "外公", "外婆"]],
    ["b2-find-cook", 3, "誰在廚房煮好吃的菜？", "廚師", "chef", ["媽", "爸", "阿嬤", "奶奶", "阿公", "爺爺", "外婆", "外公", "老闆", "阿姨", "主廚", "師傅"]],
    ["b2-find-shop", 3, "要買東西，要去哪裡？", "商店", "shop", ["店", "超市", "全聯", "賣場", "市場", "百貨", "家樂福", "好市多", "夜市", "大潤發", "全家", "seven", "7eleven", "711"]],
    ["b2-find-dark", 3, "天黑了，要打開什麼？", "燈", "lamp", ["手電筒"]],
    ["b2-find-draw", 3, "要畫畫，要用什麼？", "蠟筆", "crayons", ["筆", "水彩", "顏料", "紙"]],
    ["b2-find-snow", 3, "下雪了，手要戴什麼？", "手套", "gloves", ["暖暖包"]],
    ["b2-find-hungry", 3, "肚子餓了，要做什麼？", "吃飯", "eating-rice", ["吃", "煮", "點心", "買"]],
    ["b2-find-tidy", 3, "玩完玩具，要把玩具放到哪裡？", "玩具箱", "toys", ["箱", "盒", "櫃", "籃", "架", "收", "桶", "抽屜", "袋", "原位", "原來", "房間"]],
    ["b2-find-cross", 3, "過馬路的時候，要看什麼？", "紅綠燈", "traffic-light", ["車", "小綠人", "小紅人", "左右", "左邊", "右邊", "綠燈", "紅燈", "斑馬線", "燈", "兩邊", "號誌"]],
    ["b2-find-birthday", 3, "生日的時候，大家會一起吃什麼？", "蛋糕", "cake", ["豬腳", "麵線", "壽桃", "大餐", "布丁", "糖果"]],
    ["b2-find-swim", 3, "去游泳的時候，要穿什麼？", "泳衣", "swimsuit", ["泳裝", "泳褲", "游泳衣", "游泳褲", "泳帽", "蛙鏡", "泳鏡", "游泳圈", "救生衣", "水母衣"]],
    ["b2-find-sea", 3, "誰住在海裡？", "章魚", "octopus", ["魚", "鯊", "鯨", "海豚", "蟹", "蝦", "烏賊", "水母", "海龜", "烏龜", "海星", "海馬", "貝", "海獅", "海豹", "珊瑚", "龍王", "花枝"]],
    ["b2-find-rainbow", 3, "雨停了，天上可能會出現什麼？", "彩虹", "rainbow", ["太陽", "白雲", "藍天"]],
    ["b2-find-glasses", 3, "看不清楚的時候，可以戴什麼？", "眼鏡", "glasses", []],
    ["b2-find-bedtime", 3, "睡覺前要先做什麼？", "刷牙", "toothbrush", ["牙", "洗澡", "洗臉", "故事", "尿尿", "廁所", "晚安", "關燈", "睡衣", "喝奶", "洗", "書", "上床"]],
    ["b2-find-why-hat", 3, "為什麼出去玩要戴帽子？", "太陽很大", "sun", ["太陽", "曬", "熱", "中暑", "陽光", "遮"],null,"因為太陽很大。"],
    ["b2-find-why-water", 3, "為什麼要喝水？", "口渴了", "feel-thirsty", ["渴", "健康", "身體", "生病", "流汗", "乾", "便便", "尿尿", "長大"],null,"因為口渴了。"],
    ["b2-find-why-cry", 3, "小寶寶在哭，可能是怎麼了？", "肚子餓了", "baby-bottle", ["餓", "睡", "尿", "便便", "大便", "媽媽", "不舒服", "痛", "奶", "生病", "累", "怕", "抱", "冷", "熱", "難過", "跌倒", "撞"]],
    ["b2-find-bath", 3, "洗澡要在哪裡洗？", "浴室", "bathroom", ["廁所", "浴缸", "澡盆", "洗手間", "澡間"]],
    ["b2-find-owl", 3, "誰會在晚上咕咕叫？", "貓頭鷹", "owl", []],
    ["b2-find-dolphin", 3, "誰會游泳，也會跳出水面？", "海豚", "dolphin", ["鯨", "飛魚", "海獅", "虎鯨", "魚"]],
    ["b2-find-wipe", 3, "吃完東西，嘴巴要用什麼擦？", "衛生紙", "toilet-paper", ["紙", "面紙", "餐巾", "毛巾", "手帕", "濕巾", "抹布"]],
    ["b2-infer-knee", 3, "小朋友跌倒了，膝蓋流血，要拿什麼？", "OK繃", "🩹", ["ok", "繃帶", "藥", "紗布", "棉花", "棉棒", "衛生紙", "優碘"]],
    ["b2-home-bird", 3, "小鳥住在哪裡？", "鳥巢", "bird-nest", ["巢", "窩", "樹"]],
    ["b2-seq-hen", 3, "小雞長大，會變成什麼？", "雞", "chicken", ["公雞", "母雞", "大雞"]],
    ["f-ambulance", 3, "有人受傷很嚴重，什麼車會趕快來？", "救護車", "ambulance", []],
    ["f-magnifier", 3, "想把小小的蟲看得更清楚，要用什麼？", "放大鏡", "magnifying-glass", ["放大", "顯微鏡", "眼鏡"]],
  ];

  const LINES = {
    look: "看看圖，再說一次。",
    quiet: "看看圖，說說看。",
    together: "我們一起說。",
    followed: "你有跟我一起說，好棒！",
    praise: "你說得好棒！",
  };
  const FOLLOW = 2; // tries before 「跟我說」

  const judgeApi = () => {
    if (typeof require === "function") {
      try { return require("./judge.js"); } catch (err) { /* the page has loaded it */ }
    }
    return root.BOBO.judge;
  };
  const alsoOf = (() => {
    if (typeof require === "function") {
      try { return require("./say-also.js").find; } catch (err) { /* the page has loaded it */ }
    }
    return (root.BOBO.sayAlso && root.BOBO.sayAlso.find) || {};
  })();

  const picture = (pic) => (/^[a-z0-9-]+$/.test(pic) ? { img: `img/zhuyin/${pic}.webp` } : { emoji: pic });

  const items = QUESTIONS.map(([id, difficulty, speak, answer, pic, also, others, say]) => ({
    id,
    difficulty,
    speak,
    answer,
    say: say || answer,
    accept: [answer].concat(also),
    also: (alsoOf[id] || "").split(" ").filter(Boolean),
    look: Boolean(others),
    parent: `答案是「${answer}」。${also.length ? `說「${also.slice(0, 4).join("」「")}」也算對。` : ""}`,
    choices: [Object.assign({ name: answer, ok: true }, picture(pic))]
      .concat((others || []).map(([name, one]) => Object.assign({ name, ok: false }, picture(one)))),
  }));

  // ---------- was it right ----------
  // 「不是冰的」 is not 冰, but an answer with its own 不 (「不開心」) counts as it is.
  const NOT = /(?:^|[^才就])(不|不是|不會|不用|不能|沒|沒有)$/;
  function says(heard, answer) {
    for (let at = heard.indexOf(answer); at !== -1; at = heard.indexOf(answer, at + 1)) {
      if (!NOT.test(heard.slice(0, at))) return true;
    }
    return false;
  }

  // The phone writes what it hears with any character of that sound (散 for 傘, 依生 for 醫生), and a small
  // child's ㄕ and ㄙ, ㄋ and ㄌ, ㄥ and ㄣ are close. What counts here is that the answer was said, not how well.
  const NEAR = { "ㄓ": "ㄗ", "ㄔ": "ㄘ", "ㄕ": "ㄙ", "ㄋ": "ㄌ", "ㄖ": "ㄌ", "ㄥ": "ㄣ", "ㄧㄥ": "ㄧㄣ", "ㄨㄛ": "ㄡ" };
  const near = (part) => NEAR[part] || part;
  const soundsOf = (ch, phones) => (phones[ch] || []).map((one) => `${near(one.i)}|${near(one.f)}`);
  function sounds(heard, answer, phones, most) {
    const want = Array.from(answer).map((ch) => soundsOf(ch, phones));
    if (want.some((one) => !one.length)) return false;
    const got = Array.from(heard);
    // One syllable sounds like too many other words to look for it inside a sentence.
    if (want.length === 1 && got.length > most) return false;
    for (let at = 0; at + want.length <= got.length; at += 1) {
      const same = want.every((one, i) => got[at + i] === answer[i] || soundsOf(got[at + i], phones).some((sound) => one.includes(sound)));
      if (same && !NOT.test(got.slice(0, at).join(""))) return true;
    }
    return false;
  }

  function right(item, transcript) {
    const { normalizeHeard, SOUNDS, heardAnswer, saysNothing } = judgeApi();
    // 「小雞」 in an answer to 「小雞長大，會變成什麼？」 is the question again, not 雞.
    const clean = (text) => (item.id === "b2-seq-hen" ? normalizeHeard(text).replace(/小雞/g, "") : normalizeHeard(text));
    const heard = clean(transcript);
    if (!heard || saysNothing(heard, item.speak)) return false;
    const wrong = item.look ? item.choices.filter((one) => !one.ok && heard.includes(one.name)) : [];
    // Saying every picture aloud is not an answer.
    if (wrong.length > 1 && wrong.length === item.choices.length - 1) return false;
    const asked = clean(item.speak);
    if (!wrong.length && item.also.some((one) => one && !(one.length > 1 && asked.includes(one)) && heardAnswer(heard, one))) return true;
    return item.accept.map(normalizeHeard).some((one) => {
      // A word of the question itself (「冰冰甜甜的」) counts only when it is all the child says.
      if (says(heard, one)) return !asked.includes(one) || heard.length <= 3;
      return !wrong.length && !sounds(asked, one, SOUNDS, 0) && sounds(heard, one, SOUNDS, one === item.answer ? 2 : 1);
    });
  }

  // attempts: tries before this one. over: the question ends here, right or not.
  // alternatives: what else the phone may have heard.
  function judge(item, transcript, attempts, alternatives) {
    const heard = judgeApi().normalizeHeard(transcript);
    const parent = heard ? `聽到「${heard}」。` : "";
    if ([transcript].concat(alternatives || []).some((text) => right(item, text))) {
      return { level: "got-it", child: LINES.praise, parentHint: `${parent}答案說對了。`, heard };
    }
    if (heard && attempts >= FOLLOW) {
      return { level: "try", over: true, child: LINES.followed, parentHint: `${parent}看了圖，也跟著說了「${item.answer}」。`, heard };
    }
    return {
      level: heard ? "try" : "none",
      child: attempts >= FOLLOW - 1 ? LINES.together : heard ? LINES.look : LINES.quiet,
      parentHint: `${parent || "還沒聽到聲音。"}答案是「${item.answer}」，接著會出現圖片幫忙。手機有時會聽錯。`,
      heard,
    };
  }

  // What is in the friend's thought. attempts: tries so far; done: the question is over.
  function shows(item, attempts, done) {
    if (done || attempts >= FOLLOW) return "answer";
    if (item.look) return "all";
    return attempts > 0 ? "answer" : "question";
  }

  const follows = (attempts) => attempts >= FOLLOW;
  const followLine = (item) => `跟我說：${item.say}`;
  const allLines = () => Object.values(LINES).concat(items.flatMap((item) => [item.speak, followLine(item)]));

  return { items, LINES, FOLLOW, right, judge, shows, follows, followLine, allLines };
});
