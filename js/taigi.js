(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.taigi = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played) {
  // 學台語 (TY, 2026-12-23: 「新增台語學習」). Same round as 學英文: one deck, three cards,
  //   meet  看一看，聽一聽   the card and its 台語, said twice; the child just listens
  //   find  聽台語，點圖片   the 台語 is said, the child taps the picture (no microphone)
  //   say   跟著說台語       the 台語 is said, then the microphone listens
  // iPhone cannot understand 台語, so "say" is not judged: a child who says something (the
  // phone hears speech, whatever it writes) gets the praise and the coin.
  //
  // Every 台語 word is a real person's recording from 教育部《臺灣台語常用詞辭典》
  // (sutian.moe.edu.tw), CC BY-ND 3.0 臺灣: credited on the 學台語 page, and the files are
  // kept exactly as the dictionary gives them (audio/taigi/<詞目 id>.mp3, never trimmed or
  // re-levelled). They are louder than HsiaoChen, so speech.js plays them quieter
  // (TAIGI_GAIN) instead. A 台語 clip is keyed "tw:<漢字>" in audio/manifest.json.
  // The pet's Chinese lines stay in HsiaoChen. Pictures are the 認識注音 picture words.

  const TW = "tw:";
  const tw = (hanji) => `${TW}${hanji}`;
  const CREDIT = "台語錄音：教育部《臺灣台語常用詞辭典》，CC BY-ND 3.0 臺灣";

  // [漢字, 台羅, 華語, picture, 詞目 id of the recording, the Chinese HsiaoChen says first (only for
  // a word whose picture alone is unclear, see `say`)]
  // zh is the 華語 word shown big under the picture (TY, 2026-12-24: 「中間藍色字寫中文，例如芒果」);
  // a number shows its 國字 (一 … 十), since the picture already shows the digit.
  // TY, 2026-12-24: 「有些看圖片會不會有點難知道什麼意思 需不需要搭配中文 再說台語」「明顯的不用改 像是水果 數字
  // 這種 看圖片很清楚的不用」. These words' pictures can be taken for something else (額頭 for 頭,
  // 郵局 for 房子, 燕子 for 鳥), so the Chinese is said before the 台語 the first time, and as a hint
  // after a wrong tap. Never in the question itself: that would be finding by Chinese. The other
  // words stay as they were. The list, with the reasons, was shown to TY (「開始做」).
  const UNCLEAR = new Set([
    // 身體的一小塊
    "頭髮", "額頭", "下巴", "脖子", "肚臍", "屁股", "手指", "指甲", "拳頭",
    // 地方
    "公園", "市場", "夜市", "車站", "機場", "圖書館", "派出所", "郵局", "廁所", "廚房", "加油站", "幼稚園",
    // 工作的人
    "警察", "護士", "司機", "郵差", "新娘", "新郎", "工人", "廚師", "歌手", "獸醫", "學生", "校長",
    // 天氣和風景
    "雷", "閃電", "烏雲", "水", "河", "海", "島", "沙漠", "瀑布",
    // 長得像的動物
    "鴿子", "燕子", "麻雀", "烏鴉", "白鷺鷥", "老鷹", "蟋蟀", "蟑螂", "金龜子", "鯉魚", "牡蠣", "蛤蜊", "珊瑚", "驢子", "狼", "豹", "水牛",
    // 長得像的食物和菜
    "豆花", "粉圓", "肉圓", "碗粿", "魚丸", "發糕", "豆漿", "麥芽糖", "臭豆腐", "饅頭", "冬瓜", "苦瓜", "芋頭", "薑", "菠菜", "白菜", "蔥", "蒜頭", "洋蔥",
    // 容易認成別的東西
    "抽屜", "碗", "課本", "字典", "粉筆", "排球", "牛仔褲", "捷運", "飛船", "地毯",
  ]);
  const row = (deck) => ([key, lo, hua, pic, audio, say]) => ({ key, lo, hua, zh: /^\d+$/.test(hua) ? key : hua, pic, audio, deck, say: say || (UNCLEAR.has(hua) ? hua : "") });
  const FRUITS = [
    ["弓蕉", "king-tsio", "香蕉", "banana", 529],
    ["蘋果", "phông-kó", "蘋果", "apple", 13020],
    ["西瓜", "si-kue", "西瓜", "watermelon", 2839],
    ["王梨", "ông-lâi", "鳳梨", "pineapple", 1260],
    ["葡萄", "phû-tô", "葡萄", "grapes", 9985],
    ["檨仔", "suāinn-á", "芒果", "mango", 12189],
    ["菝仔", "pua̍t-á", "芭樂", "guava", 8936],
    ["柑仔", "kam-á", "橘子", "orange", 5084],
  ].map(row("fruits"));
  const ANIMALS = [
    ["狗", "káu", "狗", "dog", 4329],
    ["貓", "niau", "貓", "cat", 11905],
    ["雞", "ke", "雞", "chicken", 12657],
    ["鴨", "ah", "鴨子", "duck", 12089],
    ["豬", "ti", "豬", "pig", 11384],
    ["牛", "gû", "牛", "cow", 1218],
    ["魚", "hî", "魚", "fish", 8084],
    ["鳥仔", "tsiáu-á", "小鳥", "bird", 8093],
    ["兔仔", "thòo-á", "兔子", "rabbit", 3619],
    ["猴", "kâu", "猴子", "monkey", 8571],
  ].map(row("animals"));
  const FAMILY = [
    ["阿公", "a-kong", "爺爺", "grandpa", 4508],
    ["阿媽", "a-má", "奶奶", "granny", 4621],
    ["阿爸", "a-pah", "爸爸", "dad", 4558],
    ["阿母", "a-bú", "媽媽", "mom", 4524],
  ].map(row("family"));
  // 數字 (TY, 2026-12-23: 「學英文 加上數字1-10的英文 台語也是」): the counting readings,
  // 一 it, 二 jī … 八 peh … 十 tsa̍p, each the dictionary's recording of that one reading.
  const NUMBERS = [
    ["一", "it", "1", "one", 2],
    ["二", "jī", "2", "two", 44],
    ["三", "sann", "3", "three", 163],
    ["四", "sì", "4", "four", 1408],
    ["五", "gōo", "5", "five", 565],
    ["六", "la̍k", "6", "six", 578],
    ["七", "tshit", "7", "seven", 40],
    ["八", "peh", "8", "eight", 49],
    ["九", "káu", "9", "nine", 41],
    ["十", "tsa̍p", "10", "ten", 54],
  ].map(row("numbers"));

  // 8 more decks (TY, 2026-12-24: 「台語的題目好少」, then 「全部 8 組」): picture words the app
  // already draws, each with the dictionary's recording of its everyday 白話 reading.
  const BODY = [
    ["頭毛", "thâu-mn̂g", "頭髮", "hair", 12041],
    ["目睭", "ba̍k-tsiu", "眼睛", "eyes", 1975],
    ["鼻", "phīnn", "鼻子", "nose", 10938],
    ["耳仔", "hīnn-á", "耳朵", "ear", 2633],
    ["喙", "tshuì", "嘴巴", "mouth", 8174],
    ["齒", "khí", "牙齒", "tooth", 11570],
    ["手", "tshiú", "手", "hand", 794],
    ["跤", "kha", "腳", "foot", 10059],
  ].map(row("body"));
  const COLORS = [
    ["紅色", "âng-sik", "紅色", "color-red", 5393],
    ["黃色", "n̂g-sik", "黃色", "color-yellow", 9236],
    ["綠色", "li̍k-sik", "綠色", "color-green", 10708],
    ["藍色", "nâ-sik", "藍色", "color-blue", 12602],
    ["烏色", "oo-sik", "黑色", "color-black", 6250],
    ["白色", "pe̍h-sik", "白色", "color-white", 1893],
  ].map(row("colors"));
  const VEHICLES = [
    ["火車", "hué-tshia", "火車", "train", 1242],
    ["飛行機", "hue-lîng-ki", "飛機", "plane", 5591],
    ["跤踏車", "kha-ta̍h-tshia", "腳踏車", "bicycle", 10126],
    ["船", "tsûn", "船", "ship", 7784],
    ["卡車", "khah-tshia", "卡車", "truck", 1478],
    ["救護車", "kiù-hōo-tshia", "救護車", "ambulance", 7426],
    ["計程車", "kè-thîng-tshia", "計程車", "taxi", 5537],
  ].map(row("vehicles"));
  const ZOO = [
    ["羊", "iûnn", "羊", "sheep", 2588],
    ["馬", "bé", "馬", "horse", 6798],
    ["熊", "hîm", "熊", "bear", 10645],
    ["虎", "hóo", "老虎", "tiger", 4482],
    ["象", "tshiūnn", "大象", "elephant", 9033],
    ["水雞", "tsuí-ke", "青蛙", "frog", 1192],
    ["烏龜", "oo-ku", "烏龜", "turtle", 6323],
    ["蝶仔", "ia̍h-á", "蝴蝶", "butterfly", 11357],
    ["狗蟻", "káu-hiā", "螞蟻", "ant", 4367],
    ["鳥鼠", "niáu-tshí", "老鼠", "mouse", 8129],
  ].map(row("zoo"));
  const FOOD = [
    ["白飯", "pe̍h-pn̄g", "白飯", "rice-bowl", 1970],
    ["麵", "mī", "麵條", "noodles", 13053],
    ["卵", "nn̄g", "蛋", "egg", 2953],
    ["麭", "pháng", "麵包", "bread", 13832],
    ["糖仔", "thn̂g-á", "糖果", "candy", 14486],
    ["牛奶", "gû-ling", "牛奶", "milk", 1228],
    ["雞卵糕", "ke-nn̄g-ko", "蛋糕", "cake", 12682],
    ["番麥", "huan-be̍h", "玉米", "corn", 8738],
  ].map(row("food"));
  const HOME = [
    ["桌仔", "toh-á", "桌子", "table", 6101],
    ["椅仔", "í-á", "椅子", "chair", 8492],
    ["眠床", "bîn-tshn̂g", "床", "bed", 6389],
    ["門", "mn̂g", "門", "door", 4495],
    ["電視", "tiān-sī", "電視", "tv", 10326],
    ["雨傘", "hōo-suànn", "傘", "umbrella", 4612],
    ["齒抿仔", "khí-bín-á", "牙刷", "toothbrush", 11579],
    ["冊", "tsheh", "書", "book", 1312],
  ].map(row("home"));
  const CLOTHES = [
    ["衫", "sann", "衣服", "shirt", 5490],
    ["褲", "khòo", "褲子", "pants", 11886],
    ["鞋", "ê", "鞋子", "shoes", 11531],
    ["帽仔", "bō-á", "帽子", "hat", 8327],
    ["襪仔", "bue̍h-á", "襪子", "socks", 13118],
    ["外套", "guā-thò", "外套", "coat", 1507],
  ].map(row("clothes"));
  const NATURE = [
    ["日頭", "ji̍t-thâu", "太陽", "sun", 1168],
    ["月娘", "gue̍h-niû", "月亮", "moon", 1012],
    ["星", "tshenn", "星星", "stars", 4994],
    ["雲", "hûn", "雲", "cloud", 9217],
    ["雨", "hōo", "雨", "rain", 4497],
    ["山", "suann", "山", "mountain", 198],
    ["海", "hái", "海", "sea", 6155],
    ["花", "hue", "花", "flower", 4426],
  ].map(row("nature"));

  // 相反詞, 心情 and 身體的感覺 (TY, 2026-12-24: 「台語還有辦法再更多嗎」, the list and pictures, then
  // 「開始做」), drawn by scripts/taigi_art_b.py. Opposites come two by two, one after the other in
  // the list: they are shown side by side and asked only against each other, since 大 is clear
  // only beside 細 and a big ball is also 懸, 重 or 圓.
  const OPPOSITES = [
    ["大", "tuā", "大", "opp-big", 188, "大大的。"],
    ["細", "sè", "小", "opp-small", 7720, "小小的。"],
    ["懸", "kuân", "高", "opp-high", 12963, "高高的。"],
    ["低", "kē", "低", "opp-low", 170, "低低的。"],
    ["長", "tn̂g", "長", "opp-long", 4493, "長長的。"],
    ["短", "té", "短", "opp-short", 8765, "短短的。"],
    ["重", "tāng", "重", "opp-heavy", 5498, "很重。"],
    ["輕", "khin", "輕", "opp-light", 10853, "很輕。"],
    ["緊", "kín", "快", "opp-fast", 10751, "跑得快。"],
    ["慢", "bān", "慢", "opp-slow", 10498, "走得慢。"],
    ["燒", "sio", "熱", "opp-hot", 11772, "熱熱的。"],
    ["冷", "líng", "冷", "opp-cold", 2874, "冷冷的。"],
    ["澹", "tâm", "濕", "opp-wet", 11738, "濕濕的。"],
    ["焦", "ta", "乾", "opp-dry", 8565, "乾乾的。"],
    ["新", "sin", "新", "opp-new", 9497, "新的。"],
    ["舊", "kū", "舊", "opp-old", 12552, "舊的。"],
    ["甜", "tinn", "甜", "opp-sweet", 7630, "甜甜的。"],
    ["苦", "khóo", "苦", "opp-bitter", 5452, "苦苦的。"],
    ["芳", "phang", "香", "opp-fragrant", 4427, "香香的。"],
    ["臭", "tshàu", "臭", "opp-stinky", 6531, "臭臭的。"],
    ["光", "kng", "亮", "opp-bright", 2054, "亮亮的。"],
    ["暗", "àm", "暗", "opp-dark", 9564, "暗暗的。"],
    ["滿", "muá", "滿", "opp-full", 10569, "滿滿的。"],
    ["空", "khang", "空", "opp-empty", 4379, "空空的。"],
    ["濟", "tsē", "多", "opp-many", 12204, "很多。"],
    ["少", "tsió", "少", "opp-few", 787, "很少。"],
    ["遠", "hn̄g", "遠", "opp-far", 10856, "很遠。"],
    ["近", "kīn", "近", "opp-near", 4488, "很近。"],
    ["厚", "kāu", "厚", "opp-thick", 4769, "厚厚的。"],
    ["薄", "po̍h", "薄", "opp-thin", 12300, "薄薄的。"],
    ["闊", "khuah", "寬", "opp-wide", 12430, "寬寬的。"],
    ["狹", "e̍h", "窄", "opp-narrow", 6230, "窄窄的。"],
    ["軟", "nńg", "軟", "opp-soft", 7893, "軟軟的。"],
    ["硬", "ngē", "硬", "opp-hard", 8769, "硬硬的。"],
    ["清氣", "tshing-khì", "乾淨", "opp-clean", 7543, "很乾淨。"],
    ["垃圾", "lah-sap", "髒", "opp-dirty", 3777, "很髒。"],
    ["直", "ti̍t", "直", "opp-straight", 4373, "直直的。"],
    ["彎", "uan", "彎", "opp-curved", 13192, "彎彎的。"],
    ["開", "khui", "開", "opp-open", 9145, "打開。"],
    ["關", "kuainn", "關", "opp-closed", 12900, "關起來。"],
  ].map(row("opposites"));
  const MOODS = [
    ["歡喜", "huann-hí", "開心", "feel-happy", 13206, "很開心。"],
    ["傷心", "siong-sim", "難過", "feel-sad", 9306, "很難過。"],
    ["受氣", "siū-khì", "生氣", "feel-angry", 3656, "生氣了。"],
    ["驚", "kiann", "害怕", "feel-scared", 13278, "很害怕。"],
    ["歹勢", "pháinn-sè", "不好意思", "feel-shy", 1093, "不好意思。"],
    ["佮意", "kah-ì", "喜歡", "feel-like", 3565, "很喜歡。"],
    ["煩惱", "huân-ló", "煩惱", "feel-worried", 9727, "很煩惱。"],
    ["緊張", "kín-tiunn", "緊張", "feel-nervous", 10769, "很緊張。"],
    ["無聊", "bô-liâu", "無聊", "feel-bored", 24119, "好無聊。"],
    ["好奇", "hònn-kî", "好奇", "feel-curious", 2336, "很好奇。"],
  ].map(row("moods"));
  const FEELS = [
    ["枵", "iau", "肚子餓", "feel-hungry", 5062, "肚子餓了。"],
    ["飽", "pá", "吃飽", "feel-full", 10287, "吃飽了。"],
    ["喙焦", "tshuì-ta", "口渴", "feel-thirsty", 8225, "口渴了。"],
    ["忝", "thiám", "累", "feel-tired", 3879, "好累。"],
    ["愛睏", "ài-khùn", "想睡覺", "feel-sleepy", 9457, "想睡覺。"],
    ["疼", "thiànn", "痛", "feel-pain", 6340, "好痛。"],
    ["癢", "tsiūnn", "癢", "feel-itch", 12971, "好癢。"],
    ["破病", "phuà-pēnn", "生病", "feel-sick", 6401, "生病了。"],
  ].map(row("feels"));
  const PARTNER = {};
  OPPOSITES.forEach((entry, index) => { PARTNER[entry.key] = OPPOSITES[index % 2 ? index - 1 : index + 1].key; });
  // Both words of a pair, in the order of the list, or null for any other word.
  function pairOf(key) {
    if (!PARTNER[key]) return null;
    return OPPOSITES.findIndex((entry) => entry.key === key) % 2 ? [PARTNER[key], key] : [key, PARTNER[key]];
  }

  // Everything else 學台語 can do with a picture the app already draws and the dictionary's
  // recording of its 白話 reading (TY, 2026-12-24: 「能做的都做」), 212 more words in 20 decks.
  const MORE = {
    veg: [
      ["馬鈴薯", "má-lîng-tsî", "馬鈴薯", "potato", 6869],
      ["番薯", "han-tsî", "番薯", "sweet-potato", 8756],
      ["紅菜頭", "âng-tshài-thâu", "紅蘿蔔", "carrot", 5419],
      ["高麗菜", "ko-lê-tshài", "高麗菜", "cabbage", 6902],
      ["菜花", "tshài-hue", "花椰菜", "cauliflower", 8953],
      ["臭柿仔", "tshàu-khī-á", "番茄", "tomato", 6575],
      ["塗豆", "thôo-tāu", "花生", "peanut", 9375],
      ["芋仔", "ōo-á", "芋頭", "taro", 3408],
      ["香菇", "hiunn-koo", "香菇", "shiitake", 5640],
      ["冬瓜", "tang-kue", "冬瓜", "winter-melon", 1458],
    ].map(row("veg")),
    veg2: [
      ["苦瓜", "khóo-kue", "苦瓜", "bitter-melon", 5465],
      ["蔥", "tshang", "蔥", "scallion", 11324],
      ["薑", "kiunn", "薑", "ginger", 12346],
      ["白菜", "pe̍h-tshài", "白菜", "bok-choy", 1966],
      ["菠薐仔", "pue-lîng-á", "菠菜", "spinach", 8974],
      ["大同仔", "tāi-tông-á", "青椒", "green-pepper", 305],
      ["番薑仔", "huan-kiunn-á", "辣椒", "chili", 8757],
      ["蔥頭", "tshang-thâu", "洋蔥", "onion", 11345],
      ["蒜頭", "suàn-thâu", "蒜頭", "garlic", 10798],
      ["荷蘭豆", "huê-liân-tāu", "豌豆", "peas", 7810],
    ].map(row("veg2")),
    fruit2: [
      ["木瓜", "bo̍k-kue", "木瓜", "papaya", 877],
      ["檸檬", "lê-bóng", "檸檬", "lemon", 12515],
      ["梨仔", "lâi-á", "梨子", "pear", 7478],
      ["蓮霧", "lián-bū", "蓮霧", "wax-apple", 11322],
      ["荔枝", "nāi-tsi", "荔枝", "lychee", 6646],
      ["櫻桃", "ing-thô", "櫻桃", "cherries", 13103],
      ["桃仔", "thô-á", "桃子", "peach", 6100],
      ["柚仔", "iū-á", "柚子", "pomelo", 5085],
      ["楊桃", "iûnn-tô", "楊桃", "starfruit", 9599],
      ["甘蔗", "kam-tsià", "甘蔗", "sugarcane", 2004],
    ].map(row("fruit2")),
    fruit3: [
      ["榴槤", "liû-liân", "榴槤", "durian", 10598],
      ["石榴", "sia̍h-liû", "石榴", "pomegranate", 1994],
      ["棗仔", "tsó-á", "棗子", "jujube", 8491],
      ["枇杷", "pî-pê", "枇杷", "loquat", 4220],
      ["椰子", "iâ-tsí", "椰子", "coconut", 9575],
      ["柿", "khī", "柿子", "persimmon", 5076],
      ["橄欖", "kan-ná", "橄欖", "olive", 11735],
    ].map(row("fruit3")),
    snack: [
      ["枝仔冰", "ki-á-ping", "冰棒", "popsicle", 4205],
      ["饅頭", "bán-thô", "饅頭", "steamed-bun", 12937],
      ["豆花", "tāu-hue", "豆花", "douhua", 3437],
      ["粉圓", "hún-înn", "粉圓", "tapioca-pearls", 6456],
      ["泡麵", "phàu-mī", "泡麵", "instant-noodles", 4369],
      ["肉粽", "bah-tsàng", "肉粽", "zongzi", 2775],
      ["肉圓", "bah-uân", "肉圓", "bawan", 2756],
      ["水餃", "tsuí-kiáu", "水餃", "dumplings", 1143],
      ["便當", "piān-tong", "便當", "bento", 4686],
      ["豆腐", "tāu-hū", "豆腐", "tofu", 3490],
    ].map(row("snack")),
    snack2: [
      ["豆奶", "tāu-ling", "豆漿", "soy-milk", 3416],
      ["煙腸", "ian-tshiâng", "香腸", "sausage", 9711],
      ["油炸粿", "iû-tsia̍h-kué", "油條", "youtiao", 4283],
      ["月餅", "gue̍h-piánn", "月餅", "mooncake", 1142],
      ["發粿", "huat-kué", "發糕", "fa-gao", 8749],
      ["碗粿", "uánn-kué", "碗粿", "rice-pudding", 9796],
      ["魚丸", "hî-uân", "魚丸", "fish-balls", 8090],
      ["汽水", "khì-tsuí", "汽水", "soda", 3291],
      ["麥芽膏", "be̍h-gê-ko", "麥芽糖", "maltose-candy", 8112],
      ["臭豆腐", "tshàu-tāu-hū", "臭豆腐", "stinky-tofu", 6565],
    ].map(row("snack2")),
    birds: [
      ["粉鳥", "hún-tsiáu", "鴿子", "pigeon", 6452],
      ["燕仔", "ìnn-á", "燕子", "swallow", 11783],
      ["鸚哥", "ing-ko", "鸚鵡", "parrot", 13421],
      ["鴟鴞", "bā-hio̍h", "老鷹", "eagle", 7881],
      ["孔雀", "khóng-tshiok", "孔雀", "peacock", 1063],
      ["火雞", "hué-ke", "火雞", "turkey", 1290],
      ["鵝", "gô", "鵝", "goose", 12759],
      ["白翎鷥", "pe̍h-līng-si", "白鷺鷥", "egret", 1949],
      ["暗光鳥", "àm-kong-tsiáu", "貓頭鷹", "owl", 9585],
      ["雞仔囝", "ke-á-kiánn", "小雞", "chick", 12669],
      ["粟鳥仔", "tshik-tsiáu-á", "麻雀", "sparrow", 8055],
      ["烏鴉", "oo-a", "烏鴉", "crow", 6315],
    ].map(row("birds")),
    bugs: [
      ["田嬰", "tshân-enn", "蜻蜓", "dragonfly", 2017],
      ["火金蛄", "hué-kim-koo", "螢火蟲", "firefly", 1247],
      ["露螺", "lōo-lê", "蝸牛", "snail", 13163],
      ["草猴", "tsháu-kâu", "螳螂", "mantis", 6589],
      ["杜猴", "tōo-kâu", "蟋蟀", "cricket", 3253],
      ["金龜", "kim-ku", "金龜子", "june-beetle", 4652],
      ["蠓", "báng", "蚊子", "mosquito", 13007],
      ["蜘蛛", "ti-tu", "蜘蛛", "spider", 10809],
      ["刺毛蟲", "tshì-môo-thâng", "毛毛蟲", "caterpillar", 3617],
      ["杜蚓仔", "tōo-kún-á", "蚯蚓", "earthworm", 3245],
      ["虼蚻", "ka-tsua̍h", "蟑螂", "cockroach", 5489],
      ["蜈蚣", "giâ-kang", "蜈蚣", "centipede", 10020],
    ].map(row("bugs")),
    sea: [
      ["海翁", "hái-ang", "鯨魚", "whale", 6189],
      ["海豬", "hái-ti", "海豚", "dolphin", 6215],
      ["鯊魚", "sua-hî", "鯊魚", "shark", 12764],
      ["金魚", "kim-hî", "金魚", "goldfish", 4611],
      ["鯉魚", "lí-hî", "鯉魚", "carp", 12763],
      ["龍蝦", "lîng-hê", "龍蝦", "lobster", 12117],
      ["水母", "tsuí-bó", "水母", "jellyfish", 874],
      ["蚵仔", "ô-á", "牡蠣", "oyster", 7820],
      ["蜊仔", "lâ-á", "蛤蜊", "clam", 10005],
      ["珊瑚", "suan-ôo", "珊瑚", "coral", 5281],
    ].map(row("sea")),
    wild: [
      ["鹿仔", "lo̍k-á", "鹿", "deer", 8094],
      ["斑馬", "pan-bé", "斑馬", "zebra", 8450],
      ["驢仔", "lî-á", "驢子", "donkey", 13400],
      ["駱駝", "lo̍k-tô", "駱駝", "camel", 12079],
      ["犀牛", "sai-gû", "犀牛", "rhino", 8585],
      ["狐狸", "hôo-lî", "狐狸", "fox", 4354],
      ["豹", "pà", "豹", "leopard", 6669],
      ["狼", "lông", "狼", "wolf", 6332],
      ["夜婆", "iā-pô", "蝙蝠", "bat", 3792],
      ["水牛", "tsuí-gû", "水牛", "water-buffalo", 863],
      ["蛇", "tsuâ", "蛇", "snake", 7818],
      ["鱷魚", "kho̍k-hî", "鱷魚", "crocodile", 13407],
    ].map(row("wild")),
    body2: [
      ["尻川", "kha-tshng", "屁股", "bottom", 1665],
      ["肚臍", "tōo-tsâi", "肚臍", "belly-button", 3380],
      ["指頭仔", "tsíng-thâu-á", "手指", "finger", 5054],
      ["指甲", "tsíng-kah", "指甲", "fingernail", 5007],
      ["舌", "tsi̍h", "舌頭", "tongue", 2599],
      ["頭額", "thâu-hia̍h", "額頭", "forehead", 12085],
      ["下頦", "ē-hâi", "下巴", "chin", 526],
      ["頷頸", "ām-kún", "脖子", "neck", 12082],
      ["拳頭", "kûn-thâu", "拳頭", "fist", 5978],
    ].map(row("body2")),
    house2: [
      ["冰箱", "ping-siunn", "冰箱", "fridge", 2247],
      ["電鍋", "tiān-ko", "電鍋", "rice-cooker", 10346],
      ["電話", "tiān-uē", "電話", "telephone", 10333],
      ["電腦", "tiān-náu", "電腦", "computer", 10332],
      ["燈", "ting", "燈", "lamp", 11770],
      ["碗", "uánn", "碗", "bowl", 9775],
      ["湯匙仔", "thng-sî-á", "湯匙", "spoon", 8552],
      ["茶杯", "tê-pue", "茶杯", "teacup", 6567],
      ["面巾", "bīn-kin", "毛巾", "towel", 5576],
      ["雪文", "sap-bûn", "肥皂", "soap", 8021],
      ["捋仔", "lua̍h-á", "梳子", "comb", 6011],
      ["掃帚", "sàu-tshiú", "掃把", "broom", 7350],
    ].map(row("house2")),
    house3: [
      ["鎖匙", "só-sî", "鑰匙", "key", 12701],
      ["窗仔", "thang-á", "窗戶", "window", 8777],
      ["樓梯", "lâu-thui", "樓梯", "stairs", 11172],
      ["電梯", "tiān-thui", "電梯", "elevator", 10321],
      ["地毯", "tē-thán", "地毯", "rug", 2374],
      ["屜仔", "thuah-á", "抽屜", "drawer", 7188],
      ["手錶仔", "tshiú-pió-á", "手錶", "watch", 1164],
      ["衛生紙", "uē-sing-tsuá", "衛生紙", "toilet-paper", 11360],
      ["蠟燭", "la̍h-tsik", "蠟燭", "candle", 13128],
      ["花瓶", "hue-pân", "花瓶", "vase", 4459],
      ["鉸刀", "ka-to", "剪刀", "scissors", 10866],
      ["葵扇", "khuê-sìnn", "扇子", "hand-fan", 9982],
    ].map(row("house3")),
    school: [
      ["鉛筆", "iân-pit", "鉛筆", "pencil", 10273],
      ["原子筆", "guân-tsú-pit", "原子筆", "ballpoint", 5807],
      ["蠟筆", "la̍h-pit", "蠟筆", "crayons", 13124],
      ["粉筆", "hún-pit", "粉筆", "chalk", 6454],
      ["尺", "tshioh", "尺", "ruler", 789],
      ["烏枋", "oo-pang", "黑板", "blackboard", 6260],
      ["課本", "khò-pún", "課本", "textbook", 11358],
      ["字典", "jī-tián", "字典", "dictionary", 2335],
      ["學生", "ha̍k-sing", "學生", "student", 11618],
      ["校長", "hāu-tiúnn", "校長", "principal", 6117],
    ].map(row("school")),
    play: [
      ["球", "kiû", "球", "ball", 7577],
      ["風吹", "hong-tshue", "風箏", "kite", 5592],
      ["干樂", "kan-lo̍k", "陀螺", "top", 513],
      ["鼓", "kóo", "鼓", "drum", 10355],
      ["喇叭", "lá-pah", "喇叭", "trumpet", 8189],
      ["鋼琴", "kǹg-khîm", "鋼琴", "piano", 11977],
      ["口琴", "kháu-khîm", "口琴", "harmonica", 450],
      ["煙火", "ian-hué", "煙火", "fireworks", 9697],
      ["籃球", "nâ-kiû", "籃球", "basketball", 12996],
      ["棒球", "pāng-kiû", "棒球", "baseball", 8504],
      ["排球", "pâi-kiû", "排球", "volleyball", 7379],
      ["象棋", "tshiūnn-kî", "象棋", "xiangqi", 9083],
    ].map(row("play")),
    wear2: [
      ["皮帶", "phuê-tuà", "皮帶", "belt", 1940],
      ["牛仔褲", "gû-á-khòo", "牛仔褲", "jeans", 1226],
      ["短褲", "té-khòo", "短褲", "shorts", 8811],
      ["洋裝", "iûnn-tsong", "洋裝", "dress", 5158],
      ["雨衣", "hōo-i", "雨衣", "raincoat", 4538],
      ["圍巾", "uî-kin", "圍巾", "scarf", 8254],
      ["手囊", "tshiú-lông", "手套", "gloves", 1203],
      ["圍軀裙", "uî-su-kûn", "圍裙", "apron", 8282],
      ["淺拖仔", "tshián-thua-á", "拖鞋", "slippers", 7536],
      ["靴管", "hia-kóng", "雨鞋", "rain-boots", 13792],
      ["笠仔", "le̍h-á", "斗笠", "bamboo-hat", 7696],
      ["領帶", "niá-tuà", "領帶", "necktie", 10931],
    ].map(row("wear2")),
    ride2: [
      ["車", "tshia", "車", "car", 3394],
      ["三輪車", "sann-lián-tshia", "三輪車", "tricycle", 525],
      ["捷運", "tsia̍t-ūn", "捷運", "mrt-train", 7397],
      ["帆船", "phâng-tsûn", "帆船", "sailboat", 2367],
      ["火箭", "hué-tsìnn", "火箭", "rocket", 1280],
      ["飛船", "pue-tsûn", "飛船", "airship", 5630],
      ["怪手", "kuài-tshiú", "怪手", "excavator", 3892],
    ].map(row("ride2")),
    places: [
      ["公園", "kong-hn̂g", "公園", "park", 739],
      ["市場", "tshī-tiûnn", "市場", "market", 1772],
      ["夜市", "iā-tshī", "夜市", "night-market", 3773],
      ["車頭", "tshia-thâu", "車站", "train-station", 3505],
      ["機場", "ki-tiûnn", "機場", "airport", 11721],
      ["圖書館", "tôo-su-kuán", "圖書館", "library", 10430],
      ["派出所", "phài-tshut-sóo", "派出所", "police-station", 5183],
      ["郵局", "iû-kio̍k", "郵局", "post-office", 9111],
      ["便所", "piān-sóo", "廁所", "restroom", 4675],
      ["灶跤", "tsàu-kha", "廚房", "kitchen", 3319],
      ["加油站", "ka-iû-tsām", "加油站", "gas-station", 1485],
      ["幼稚園", "iù-tī-hn̂g", "幼稚園", "kindergarten", 1791],
    ].map(row("places")),
    people: [
      ["警察", "kíng-tshat", "警察", "police-officer", 13035],
      ["護士", "hōo-sū", "護士", "nurse", 13134],
      ["司機", "su-ki", "司機", "driver", 1608],
      ["郵差", "iû-tshai", "郵差", "mail-carrier", 9123],
      ["新娘", "sin-niû", "新娘", "bride", 9522],
      ["新郎", "sin-lông", "新郎", "groom", 9518],
      ["工人", "kang-lâng", "工人", "worker", 218],
      ["廚子", "tôo-tsí", "廚師", "chef", 11019],
      ["歌手", "kua-tshiú", "歌手", "singer", 10570],
      ["獸醫", "siù-i", "獸醫", "vet", 12804],
    ].map(row("people")),
    nature2: [
      ["火", "hué", "火", "fire", 1211],
      ["水", "tsuí", "水", "water", 814],
      ["雷", "luî", "雷", "thunder", 10280],
      ["河", "hô", "河", "river", 4253],
      ["島", "tó", "島", "island", 5887],
      ["樹", "tshiū", "樹", "tree", 11698],
      ["草", "tsháu", "草", "grass", 6538],
      ["火山", "hué-suann", "火山", "volcano", 1222],
      ["沙漠", "sua-bo̍k", "沙漠", "desert", 3320],
      ["爍爁", "sih-nah", "閃電", "lightning", 12803],
      ["烏雲", "oo-hûn", "烏雲", "dark-cloud", 6295],
      ["水沖", "tsuí-tshiâng", "瀑布", "waterfall", 13613],
      ["竹", "tik", "竹子", "bamboo", 2586],
    ].map(row("nature2")),
  };
  const MORE_DECKS = [
    ["veg", "蔬菜", "蔬菜"],
    ["veg2", "更多蔬菜", "更多蔬菜"],
    ["fruit2", "更多水果", "更多水果"],
    ["fruit3", "再多一些水果", "再多一些水果"],
    ["snack", "點心", "點心"],
    ["snack2", "小吃", "小吃"],
    ["birds", "鳥", "鳥"],
    ["bugs", "小蟲", "小蟲"],
    ["sea", "海裡的動物", "海裡動物"],
    ["wild", "動物園", "動物園動物"],
    ["body2", "更多身體", "更多身體"],
    ["house2", "家裡用的東西", "家裡用的東西"],
    ["house3", "房子裡", "房子裡東西"],
    ["school", "學校", "學校"],
    ["play", "玩的東西", "玩的東西"],
    ["wear2", "更多穿的", "更多穿的東西"],
    ["ride2", "更多交通工具", "更多交通工具"],
    ["places", "地方", "地方"],
    ["people", "工作的人", "工作的人"],
    ["nature2", "更多大自然", "更多大自然"],
  ];

  const DECKS = {
    fruits: { id: "fruits", name: "水果", items: FRUITS },
    animals: { id: "animals", name: "動物", items: ANIMALS },
    family: { id: "family", name: "家人", items: FAMILY },
    numbers: { id: "numbers", name: "數字", items: NUMBERS },
    moods: { id: "moods", name: "心情", items: MOODS },
    opposites: { id: "opposites", name: "相反詞", items: OPPOSITES },
    feels: { id: "feels", name: "身體的感覺", items: FEELS },
    body: { id: "body", name: "身體", items: BODY },
    colors: { id: "colors", name: "顏色", items: COLORS },
    vehicles: { id: "vehicles", name: "交通工具", items: VEHICLES },
    zoo: { id: "zoo", name: "更多動物", items: ZOO },
    food: { id: "food", name: "吃的", items: FOOD },
    home: { id: "home", name: "家裡的東西", items: HOME },
    clothes: { id: "clothes", name: "穿的", items: CLOTHES },
    nature: { id: "nature", name: "天空和大自然", items: NATURE },
  };
  MORE_DECKS.forEach(([id, name]) => { DECKS[id] = { id, name, items: MORE[id] }; });
  const DECK_ORDER = ["fruits", "animals", "family", "numbers", "moods", "opposites", "feels", "body", "colors", "vehicles", "zoo", "food", "home", "clothes", "nature"]
    .concat(MORE_DECKS.map(([id]) => id));
  const PER_ROUND = 3;

  const BY_KEY = {};
  DECK_ORDER.forEach((id) => DECKS[id].items.forEach((entry) => { BY_KEY[`${id}:${entry.key}`] = entry; }));
  const item = (deck, key) => BY_KEY[`${deck}:${key}`] || null;
  // A 台語 word is in one deck only, so a mixed round finds a card by its key alone.
  const BY_WORD = {};
  Object.values(BY_KEY).forEach((entry) => { BY_WORD[entry.key] = entry; });
  const word = (key) => BY_WORD[key] || null;

  // The level (TY, 2026-12-24: 「難度變難後，題目可以混著出嗎 就是不是同一組的也全部亂數出」), a
  // parent's pick, 自動 by default, like 認識注音 and 學英文. 簡單 keeps to one deck a round.
  // 中等 and 困難 draw at random from every deck: `fresh` of the three cards are new, the rest
  // were met before. A card not met yet is always shown and heard before it is asked; 困難 asks
  // the ones met before straight away.
  const LEVELS = [
    { id: 1, name: "簡單", mixed: false, cards: 3, meetAll: true },
    { id: 2, name: "中等", mixed: true, cards: 3, meetAll: true, fresh: 2 },
    { id: 3, name: "困難", mixed: true, cards: 4, meetAll: false, fresh: 1 },
  ];
  const levelOf = (id) => LEVELS.find((level) => level.id === Number(id)) || LEVELS[0];

  // Decks about the same kind of thing. A mixed round takes its cards from different themes, and
  // a wrong picture never comes from another deck of the answer's theme (小鳥 beside 燕子).
  const THEMES = [
    ["fruits", "fruit2", "fruit3", "veg", "veg2"], ["animals", "zoo", "birds", "bugs", "sea", "wild"],
    ["family", "people"], ["body", "body2"], ["vehicles", "ride2"], ["food", "snack", "snack2"],
    ["home", "house2", "house3"], ["clothes", "wear2"], ["nature", "nature2"],
    ["moods", "feels"], ["opposites"],
  ];
  // Their pictures hold other things too (肚子餓 thinks of 白飯, 大 is a ball beside a mouse), so they
  // are asked only among themselves and are never a wrong picture for another word.
  const INSIDE = ["moods", "feels", "opposites"];
  const themeOf = (deck) => {
    const at = THEMES.findIndex((decks) => decks.includes(deck));
    return at < 0 ? deck : THEMES[at][0];
  };
  // Pictures that could both be the answer: one 台語 word inside the other (牛 and 水牛, 花 and
  // 花瓶), or two pictures that show the same thing.
  const SAME_PICTURE = ["火 蠟燭", "冊 課本", "冊 字典", "冊 圖書館", "飛行機 機場", "便所 衛生紙", "海 船", "海 帆船", "水 河", "水 海",
    "廚子 圍軀裙", "學生 幼稚園", "雷 爍爁", "雷 烏雲", "爍爁 烏雲", "雨 烏雲", "碗 白飯",
    // faces that look alike, or a child who could be both
    "煩惱 緊張", "煩惱 驚", "緊張 驚", "煩惱 傷心", "煩惱 無聊", "歡喜 佮意", "歡喜 飽", "佮意 飽", "歹勢 歡喜", "歹勢 佮意", "傷心 疼", "傷心 枵", "煩惱 枵", "疼 破病",
    "忝 愛睏", "忝 破病", "忝 無聊", "忝 喙焦", "愛睏 無聊", "愛睏 破病", "驚 疼"].map((pair) => pair.split(" "));
  const core = (key) => key.replace(/仔/g, "") || key;
  function clash(a, b) {
    return a !== b && (core(a).includes(core(b)) || core(b).includes(core(a))
      || SAME_PICTURE.some((pair) => pair.includes(a) && pair.includes(b)));
  }

  // What the pet says in Chinese (HsiaoChen, like every other line).
  const LINES = {
    pick: "我們來學台語！準備好了，就按開始。",
    startFruits: "我們來學水果的台語。先聽一聽。",
    startAnimals: "我們來學動物的台語。先聽一聽。",
    startFamily: "我們來學家人的台語。先聽一聽。",
    startNumbers: "我們來學數字的台語。先聽一聽。",
    startBody: "我們來學身體的台語。先聽一聽。",
    startColors: "我們來學顏色的台語。先聽一聽。",
    startVehicles: "我們來學交通工具的台語。先聽一聽。",
    startZoo: "我們來學更多動物的台語。先聽一聽。",
    startFood: "我們來學吃的東西的台語。先聽一聽。",
    startHome: "我們來學家裡東西的台語。先聽一聽。",
    startClothes: "我們來學穿的東西的台語。先聽一聽。",
    startNature: "我們來學天空和大自然的台語。先聽一聽。",
    startMoods: "我們來學心情的台語。先聽一聽。",
    startOpposites: "我們來學相反的台語，像大和小。先聽一聽。",
    startFeels: "我們來學身體感覺的台語。先聽一聽。",
    toFind: "聽一聽，是哪一張？",
    findAgain: "再聽一次，找找看。",
    here: "在這裡。",
    toSay: "換你說。跟著說台語。",
    sayAgain: "再說一次。",
    tap: "按下麥克風，說給我聽。",
    effort: "你很努力囉！我們看下一個。",
    done: "這一組台語學會了！你好棒！",
    startMixed: "這次混著玩，什麼台語都有喔！",
    doneMixed: "這一輪台語完成了！你好棒！",
  };
  MORE_DECKS.forEach(([id, , say]) => { LINES[`start_${id}`] = `我們來學${say}的台語。先聽一聽。`; });
  const START = {
    fruits: LINES.startFruits, animals: LINES.startAnimals, family: LINES.startFamily, numbers: LINES.startNumbers,
    body: LINES.startBody, colors: LINES.startColors, vehicles: LINES.startVehicles, zoo: LINES.startZoo,
    food: LINES.startFood, home: LINES.startHome, clothes: LINES.startClothes, nature: LINES.startNature,
    moods: LINES.startMoods, opposites: LINES.startOpposites, feels: LINES.startFeels,
  };
  MORE_DECKS.forEach(([id]) => { START[id] = LINES[`start_${id}`]; });
  const FIND_PRAISE = ["對了！就是這個。", "答對了！"];
  const SAY_PRAISE = ["哇，說得真好！", "好棒！你說到了！"];

  const sayLine = (entry) => tw(entry.key);
  // A new card is heard twice, after its Chinese when the picture alone is unclear.
  const cardLines = (entry) => (entry ? (entry.say ? [entry.say] : []).concat([tw(entry.key), tw(entry.key)]) : []);
  // A card opened in 家長: once, with the same Chinese first.
  const lookLines = (entry) => (entry ? (entry.say ? [entry.say] : []).concat([tw(entry.key)]) : []);

  // Every Chinese line 學台語 says, for the recording inventory.
  function lines() {
    const out = Object.values(LINES).concat(FIND_PRAISE, SAY_PRAISE, Object.values(BY_KEY).map((entry) => entry.say).filter(Boolean));
    return out.filter((line, index) => out.indexOf(line) === index);
  }
  // Every 台語 clip: its manifest key and the dictionary's file.
  function taigiClips() {
    const out = [];
    DECK_ORDER.forEach((id) => DECKS[id].items.forEach((entry) => {
      out.push({ text: tw(entry.key), src: `audio/taigi/${entry.audio}.mp3` });
    }));
    return out;
  }

  function shuffle(list, rand) {
    const random = typeof rand === "function" ? rand : Math.random;
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  const choose = (list, rand) => list[Math.floor((typeof rand === "function" ? rand : Math.random)() * list.length)];

  // progress: { next: deck id, fruits: [keys met], animals: [...], family: [...] }.
  function cleanProgress(raw) {
    const p = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    const keep = (deck) => (Array.isArray(p[deck]) ? p[deck].filter((key) => item(deck, key)) : [])
      .filter((key, index, list) => list.indexOf(key) === index);
    const out = { next: DECK_ORDER.includes(p.next) ? p.next : DECK_ORDER[0] };
    DECK_ORDER.forEach((deck) => { out[deck] = keep(deck); });
    return out;
  }

  // 簡單's deck: the one whose turn it is while it still has a round of new cards. Otherwise the
  // round needs cards met before, so it is the deck played longest ago (TY, 2026-12-24: 「台語水果也會
  // 重複 香蕉 芒果 橘子 才剛玩完沒多久」): a round left halfway never moved the turn on, and the same
  // deck came straight back. times: when each word was last asked (played.js).
  function pickDeck(p, times) {
    const left = DECKS[p.next].items.filter((entry) => !p[p.next].includes(entry.key));
    if (left.length >= PER_ROUND) return p.next;
    const at = DECK_ORDER.indexOf(p.next);
    const last = (deck) => Math.max(...DECKS[deck].items.map((entry) => played.when(times, entry.key)));
    return DECK_ORDER.slice(at).concat(DECK_ORDER.slice(0, at)).reduce((best, deck) => (last(deck) < last(best) ? deck : best));
  }

  // The next round: cards not met yet first, in list order, then the ones asked longest ago.
  function pickRound(progress, rand, times) {
    const p = cleanProgress(progress);
    const deck = DECKS[pickDeck(p, times)];
    const met = new Set(p[deck.id]);
    if (deck.id === "opposites") return pickPairs(met, rand, times);
    const fresh = deck.items.filter((entry) => !met.has(entry.key));
    const again = played.order(deck.items.map((entry) => entry.key).filter((key) => met.has(key)), times, rand);
    const cards = fresh.slice(0, PER_ROUND).concat(again.map((key) => word(key))).slice(0, PER_ROUND);
    return { deck: deck.id, keys: cards.map((entry) => entry.key), fresh: cards.filter((entry) => !met.has(entry.key)).length };
  }

  // 相反詞: two whole pairs, new ones first, then the pairs asked longest ago.
  const PAIRS_PER_ROUND = 2;
  function pickPairs(met, rand, times) {
    const firsts = OPPOSITES.filter((entry, index) => index % 2 === 0).map((entry) => entry.key);
    const isNew = (key) => !pairOf(key).every((k) => met.has(k));
    const pairs = firsts.filter(isNew).slice(0, PAIRS_PER_ROUND)
      .concat(played.order(firsts.filter((key) => !isNew(key)), times, rand)).slice(0, PAIRS_PER_ROUND);
    const keys = pairs.flatMap(pairOf);
    return { deck: "opposites", keys, fresh: keys.filter((key) => !met.has(key)).length };
  }

  // 中等 and 困難: three cards at random from every deck, each of another theme. `avoid` is the
  // round before, so 再玩一次 brings other cards. `next` stays where it was, for 簡單. A card met before comes
  // from the ones asked longest ago, never from the last REST cards while there is a new one to
  // take instead.
  const REST = PER_ROUND * 5;
  function pickMixed(progress, levelId, rand, avoid, times) {
    const level = levelOf(levelId);
    const p = cleanProgress(progress);
    const met = new Set(DECK_ORDER.flatMap((deck) => p[deck]));
    const last = Array.isArray(avoid) ? avoid : [];
    const every = shuffle(Object.keys(BY_WORD), rand);
    const isNew = (key) => !met.has(key);
    const keys = [];
    const take = (list, upTo) => list.forEach((key) => {
      if (keys.length >= upTo || keys.includes(key) || last.includes(key)) return;
      if (keys.some((k) => themeOf(word(k).deck) === themeOf(word(key).deck) || clash(k, key))) return;
      keys.push(key);
    });
    const again = played.order(every.filter((key) => !isNew(key)), times, rand);
    const rest = played.latest(again, times, REST);
    take(again.filter((key) => !rest.includes(key)), PER_ROUND - level.fresh);
    take(every.filter(isNew), PER_ROUND);
    take(again, PER_ROUND);
    return { deck: "mixed", keys: shuffle(keys, rand), fresh: keys.filter(isNew).length };
  }

  function nextRound(progress, levelId, rand, avoid, times) {
    return levelOf(levelId).mixed ? pickMixed(progress, levelId, rand, avoid, times) : pickRound(progress, rand, times);
  }

  // Three pictures to tap from: the answer and two others of the same deck.
  function findChoices(deck, key, roundKeys, metKeys, rand) {
    if (pairOf(key)) return shuffle(pairOf(key), rand);
    const items = DECKS[deck].items;
    const others = (list) => shuffle(list.filter((k) => k !== key && !clash(k, key)), rand);
    const pool = [];
    others(roundKeys).concat(others(metKeys || []), others(items.map((entry) => entry.key))).forEach((k) => {
      if (!pool.includes(k) && pool.length < 2) pool.push(k);
    });
    return shuffle([key].concat(pool), rand);
  }

  // The pictures of a mixed round: the answer, one of its own deck when there are four (困難),
  // then the round's others, then cards met before, then any, all of other themes.
  function mixedChoices(key, round, progress, levelId, rand) {
    if (pairOf(key)) return shuffle(pairOf(key), rand);
    const n = levelOf(levelId).cards;
    const mine = word(key).deck;
    const met = DECK_ORDER.flatMap((deck) => progress[deck]);
    const cards = [key];
    const add = (list, upTo) => shuffle(list, rand).forEach((k) => {
      if (cards.length < upTo && !cards.includes(k) && !clash(k, key)) cards.push(k);
    });
    if (INSIDE.includes(mine)) {
      add(DECK_ORDER.filter((id) => themeOf(id) === themeOf(mine)).flatMap((id) => DECKS[id].items.map((entry) => entry.key)), n);
      return shuffle(cards, rand);
    }
    const far = (list) => list.filter((k) => themeOf(word(k).deck) !== themeOf(mine) && !INSIDE.includes(word(k).deck));
    if (n > 3) add(DECKS[mine].items.map((entry) => entry.key), 2);
    add(far(round.keys), n);
    add(far(met), n);
    add(far(Object.keys(BY_WORD)), n);
    return shuffle(cards, rand);
  }

  // meet each card, find each card, say each card; find and say come in a new order.
  // 困難 meets only the cards not met before.
  function steps(round, progress, rand, levelId) {
    const p = cleanProgress(progress);
    const mixed = round.deck === "mixed";
    const level = levelOf(levelId);
    const step = (type, key, more) => Object.assign({ type, deck: mixed ? word(key).deck : round.deck, key }, mixed ? { mixed } : {}, more);
    const out = round.keys.filter((key) => !mixed || level.meetAll || !p[word(key).deck].includes(key)).map((key) => step("meet", key, pairOf(key) ? { pair: pairOf(key) } : {}));
    shuffle(round.keys, rand).forEach((key) => {
      out.push(step("find", key, { cards: mixed ? mixedChoices(key, round, p, level.id, rand) : findChoices(round.deck, key, round.keys, p[round.deck], rand) }));
    });
    shuffle(round.keys, rand).forEach((key) => out.push(step("say", key)));
    return out;
  }

  // What is said when a step starts: a Chinese lead when the part changes, then the 台語.
  function stepLines(prev, step) {
    const entry = item(step.deck, step.key);
    const lead = [];
    if (!prev) lead.push(step.mixed ? LINES.startMixed : START[step.deck]);
    if (!prev && step.type === "find") lead.push(LINES.toFind);
    else if (prev && prev.type !== step.type && step.type === "find") lead.push(LINES.toFind);
    else if (prev && prev.type !== step.type && step.type === "say") lead.push(LINES.toSay);
    if (step.type === "meet") return lead.concat(cardLines(entry));
    return lead.concat([sayLine(entry)]);
  }

  // ---------- after the child speaks ----------
  // The phone listens in zh-TW only to know that the child said something: any words it
  // writes, or "no-match" (it heard a voice but no Mandarin), count. Silence does not.
  const SPOKE_REASONS = ["no-match"];
  function judgeSay(result) {
    const r = result || {};
    const heard = String(r.transcript || "").trim();
    const spoke = (r.ok && !!heard) || (!r.ok && SPOKE_REASONS.includes(r.reason));
    return { level: spoke ? "got-it" : "try", heard };
  }

  // Praise and go on, or say it again and listen again; a second miss goes on with the
  // effort line (TY: 沒聽清楚時，引導兩次就好).
  const SAY_TRIES = 2;
  function respond(step, judged, attempts, canListen, rand) {
    const entry = item(step.deck, step.key);
    if (judged.level === "got-it") return { lines: [choose(SAY_PRAISE, rand)], then: "next", own: attempts === 0 };
    if (attempts + 1 >= SAY_TRIES) return { lines: [LINES.effort], then: "next", own: false };
    if (!canListen) return { lines: [LINES.sayAgain, sayLine(entry)], then: "wait", own: false };
    return { lines: [LINES.sayAgain, sayLine(entry)], then: "listen", own: false };
  }

  // A tap on a picture. A first-try right tap earns a coin; a miss says the 台語 again,
  // and a second miss shows where the picture is.
  function pick(step, tapped, wrongs, rand) {
    const entry = item(step.deck, step.key);
    if (tapped === step.key) return { ok: true, coin: wrongs === 0, lines: [choose(FIND_PRAISE, rand)] };
    if (wrongs >= 1) return { ok: false, hint: true, lines: [LINES.here, sayLine(entry)] };
    // The 台語 again, with the Chinese as a hint when the picture alone is unclear.
    return { ok: false, hint: false, lines: [LINES.findAgain, sayLine(entry)].concat(entry.say ? [entry.say, sayLine(entry)] : []) };
  }

  // After the round: the cards met are kept, and the next deck takes the next turn.
  // A card counts as met once it has been shown (saved right away, so a reload mid-round
  // starts on the next cards instead of the same ones).
  function meetCard(progress, deck, key) {
    const p = cleanProgress(progress);
    if (!item(deck, key) || p[deck].includes(key)) return p;
    return Object.assign({}, p, { [deck]: p[deck].concat([key]) });
  }

  function finishRound(progress, round) {
    const p = cleanProgress(progress);
    // A mixed round keeps each card in its own deck; the next deck of 簡單 does not move.
    if (round.deck === "mixed") return round.keys.reduce((out, key) => (word(key) ? meetCard(out, word(key).deck, key) : out), p);
    const met = p[round.deck].slice();
    round.keys.forEach((key) => { if (!met.includes(key)) met.push(key); });
    const nextIndex = (DECK_ORDER.indexOf(round.deck) + 1) % DECK_ORDER.length;
    return Object.assign({}, p, { [round.deck]: met, next: DECK_ORDER[nextIndex] });
  }

  // 自動, the same rule as 認識注音 and 學英文 (up at 80% first-try answers, down under 40%). Only
  // the taps count: iPhone cannot tell whether the 台語 was said right. A round has just three,
  // so the two rounds that move a level up are counted together (5 of 6 is enough).
  const AUTO_UP = 0.8;
  const AUTO_DOWN = 0.4;
  const AUTO_KEEP = 10;
  function roundScore(log, levelId) {
    const rows = (log || []).filter((row) => row && row.type === "find");
    return { level: levelOf(levelId).id, right: rows.filter((row) => row.own).length, total: rows.length };
  }
  function nextAutoLevel(current, rounds) {
    const level = levelOf(current).id;
    const list = Array.isArray(rounds) ? rounds : [];
    const rate = (rows) => {
      const total = rows.reduce((sum, row) => sum + row.total, 0);
      return total ? rows.reduce((sum, row) => sum + row.right, 0) / total : 0;
    };
    const latest = list[list.length - 1];
    if (latest && latest.level === level && level > 1 && rate([latest]) < AUTO_DOWN) return level - 1;
    const lastTwo = list.slice(-2);
    if (level < 3 && lastTwo.length === 2 && lastTwo.every((row) => row.level === level) && rate(lastTwo) >= AUTO_UP) return level + 1;
    return level;
  }
  function addRound(rounds, score) {
    return (Array.isArray(rounds) ? rounds : []).concat([score]).slice(-AUTO_KEEP);
  }

  return {
    LEVELS, levelOf, themeOf, clash, word, pickMixed, nextRound, mixedChoices, roundScore, nextAutoLevel, addRound,
    TW, tw, CREDIT, FRUITS, ANIMALS, FAMILY, NUMBERS, BODY, COLORS, VEHICLES, ZOO, FOOD, HOME, CLOTHES, NATURE, OPPOSITES, MOODS, FEELS, UNCLEAR, MORE, DECKS, DECK_ORDER, PER_ROUND, LINES, FIND_PRAISE, SAY_PRAISE, SAY_TRIES,
    item, cardLines, lookLines, pairOf, sayLine, lines, taigiClips, cleanProgress, pickRound, findChoices,
    steps, stepLines, judgeSay, respond, pick, meetCard, finishRound,
  };
});
