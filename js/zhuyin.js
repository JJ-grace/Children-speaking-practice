(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zhuyin = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 認識注音: the child learns one small group of bopomofo symbols at a time.
  //   meet  聽一聽，跟我說   the pet shows a symbol with its picture word (ㄅ，冰淇淋的ㄅ) and
  //                          the child says the symbol after it
  //   find  聽注音，選字卡   the pet says a symbol, the child taps its card (no microphone)
  //   say   看注音，自己說   the child sees a symbol alone and says its sound
  // The child goes on alone, like 聽故事再說: a miss gets a hint (the picture word), then the
  // pet says the symbol to repeat, then praise and the next one.

  // say: what the voice is given for the symbol's name: the symbol itself, the way TY picked on
  // 2026-12-20 after listening (「ㄅ」 alone, bə, not 玻 bō nor a drawn-out ㄅㄛ). He found every
  // symbol alone too short, so spoken() sends each one as {~ㄅ}: scripts/generate_audio.py
  // records the symbol and holds that syllable 1.8 times longer.
  // pic: the picture word, drawn in the app's 繪本風 by scripts/zhuyin_art.py (img/zhuyin/).
  // sound: characters a phone may write for the symbol's sound said alone (any tone), so
  // 「ㄅ」 heard as 「播」 still counts. py: the same sound in pinyin, for a phone that writes
  // letters.
  const SYMBOLS = [
    { sym: "ㄅ", say: "ㄅ", py: "bo", word: "冰淇淋", pic: "ice-cream", sound: "波玻播撥剝菠缽伯博柏薄駁勃脖搏泊" },
    { sym: "ㄆ", say: "ㄆ", py: "po", word: "蘋果", pic: "apple", sound: "坡潑頗婆破迫魄粕珀" },
    { sym: "ㄇ", say: "ㄇ", py: "mo", word: "貓咪", pic: "cat", sound: "摸魔磨模蘑膜末莫墨默沫抹漠陌寞饃麼" },
    { sym: "ㄈ", say: "ㄈ", py: "fo", word: "飛機", pic: "plane", sound: "佛" },
    { sym: "ㄉ", say: "ㄉ", py: "de", word: "大象", pic: "elephant", sound: "德得的嘚" },
    { sym: "ㄊ", say: "ㄊ", py: "te", word: "兔子", pic: "rabbit", sound: "特忑忒慝" },
    { sym: "ㄋ", say: "ㄋ", py: "ne", word: "牛奶", pic: "milk", sound: "訥呢" },
    { sym: "ㄌ", say: "ㄌ", py: "le", word: "老虎", pic: "tiger", sound: "勒了樂肋垃" },
    { sym: "ㄍ", say: "ㄍ", py: "ge", word: "狗", pic: "dog", sound: "哥歌個格各隔鴿割擱革閣戈胳葛" },
    { sym: "ㄎ", say: "ㄎ", py: "ke", word: "恐龍", pic: "dino", sound: "科可課客顆渴殼咳棵刻克柯苛磕蝌瞌" },
    { sym: "ㄏ", say: "ㄏ", py: "he", word: "猴子", pic: "monkey", sound: "喝和河何合盒賀荷禾核鶴赫呵" },
    { sym: "ㄐ", say: "ㄐ", py: "ji", word: "雞", pic: "chicken", sound: "基雞幾機己記及急擠級寄計吉即極積激集肌飢跡技季紀既" },
    { sym: "ㄑ", say: "ㄑ", py: "qi", word: "氣球", pic: "balloons", sound: "7七起氣其期騎奇棋旗器汽妻漆企啟齊戚欺泣棄" },
    { sym: "ㄒ", say: "ㄒ", py: "xi", word: "西瓜", pic: "watermelon", sound: "西洗系喜戲息習希吸席細溪惜夕稀膝錫昔襲" },
    { sym: "ㄓ", say: "ㄓ", py: "zhi", word: "豬", pic: "pig", sound: "知只之紙指直止至志汁枝支值植治智置製質織職蜘姪" },
    { sym: "ㄔ", say: "ㄔ", py: "chi", word: "車", pic: "car", sound: "吃持遲尺齒池赤翅恥匙痴" },
    { sym: "ㄕ", say: "ㄕ", py: "shi", word: "獅子", pic: "lion", sound: "是十時師事使世市式試室視濕詩獅食石實識史始士示適釋勢屍施" },
    { sym: "ㄖ", say: "ㄖ", py: "ri", word: "熱狗", pic: "hot-dog", sound: "日" },
    { sym: "ㄗ", say: "ㄗ", py: "zi", word: "嘴巴", pic: "mouth", sound: "資字子自紫姿仔滋籽咨" },
    { sym: "ㄘ", say: "ㄘ", py: "ci", word: "草莓", pic: "strawberry", sound: "疵次此詞刺磁辭慈瓷雌賜" },
    { sym: "ㄙ", say: "ㄙ", py: "si", word: "傘", pic: "umbrella", sound: "4思四死絲司私寺似斯撕嘶飼" },
    { sym: "ㄧ", say: "ㄧ", py: "yi", word: "衣服", pic: "shirt", sound: "1衣一依醫以已意義易億藝椅移姨宜疑儀遺乙亦異譯役益伊" },
    { sym: "ㄨ", say: "ㄨ", py: "wu", word: "烏龜", pic: "turtle", sound: "5屋五無烏吳午舞物誤悟霧務武伍污巫嗚吾" },
    { sym: "ㄩ", say: "ㄩ", py: "yu", word: "魚", pic: "fish", sound: "迂魚雨於語玉餘與遇預育欲域羽宇愉娛愚漁余浴裕寓御" },
    // 韻母 (TY: 「13 個全做」). Said as the symbols themselves, like ㄅㄆ. Few drawable words
    // start with a final alone, so a picture word may instead have the final at the end of its
    // first syllable (end: true): 葉子 ㄧㄝ, 杯子 ㄅㄟ, 包子 ㄅㄠ, 手 ㄕㄡ, 門 ㄇㄣ, 糖果 ㄊㄤ, 燈 ㄉㄥ.
    { sym: "ㄚ", say: "ㄚ", py: "a", word: "阿姨", pic: "auntie", sound: "啊阿吖呵" },
    { sym: "ㄛ", say: "ㄛ", py: "o", word: "喔喔", pic: "rooster", sound: "喔哦噢" },
    { sym: "ㄜ", say: "ㄜ", py: "e", word: "鵝", pic: "goose", sound: "鵝額餓俄惡婀厄扼" },
    { sym: "ㄝ", say: "ㄝ", py: "eh", word: "葉子", pic: "leaf", end: true, sound: "欸誒" },
    { sym: "ㄞ", say: "ㄞ", py: "ai", word: "愛心", pic: "heart", sound: "愛哀挨唉矮艾礙埃癌" },
    { sym: "ㄟ", say: "ㄟ", py: "ei", word: "杯子", pic: "cup", end: true, sound: "欸誒" },
    { sym: "ㄠ", say: "ㄠ", py: "ao", word: "包子", pic: "bun", end: true, sound: "凹熬奧傲襖敖遨" },
    { sym: "ㄡ", say: "ㄡ", py: "ou", word: "手", pic: "hand", end: true, sound: "歐偶藕嘔毆鷗" },
    { sym: "ㄢ", say: "ㄢ", py: "an", word: "安全帽", pic: "helmet", sound: "安暗按岸案俺鞍庵" },
    { sym: "ㄣ", say: "ㄣ", py: "en", word: "門", pic: "door", end: true, sound: "恩嗯摁" },
    { sym: "ㄤ", say: "ㄤ", py: "ang", word: "糖果", pic: "candy", end: true, sound: "昂盎骯" },
    { sym: "ㄥ", say: "ㄥ", py: "eng", word: "燈", pic: "lamp", end: true, sound: "鞥" },
    { sym: "ㄦ", say: "ㄦ", py: "er", word: "耳朵", pic: "ear", sound: "兒耳二而爾餌洱" },
  ];

  // How each picture word is spelled, for 聽詞語，選注音 (TY: 聽到「蘋果」要選 ㄆㄧㄥˊ ㄍㄨㄛˇ).
  // Spelled the standard way, with tone marks (first tone unmarked); one syllable per space.
  const SPELL = {
    冰淇淋: "ㄅㄧㄥ ㄑㄧˊ ㄌㄧㄣˊ", 蘋果: "ㄆㄧㄥˊ ㄍㄨㄛˇ", 貓咪: "ㄇㄠ ㄇㄧ", 飛機: "ㄈㄟ ㄐㄧ",
    大象: "ㄉㄚˋ ㄒㄧㄤˋ", 兔子: "ㄊㄨˋ ㄗ˙", 牛奶: "ㄋㄧㄡˊ ㄋㄞˇ", 老虎: "ㄌㄠˇ ㄏㄨˇ",
    狗: "ㄍㄡˇ", 恐龍: "ㄎㄨㄥˇ ㄌㄨㄥˊ", 猴子: "ㄏㄡˊ ㄗ˙", 雞: "ㄐㄧ", 氣球: "ㄑㄧˋ ㄑㄧㄡˊ",
    西瓜: "ㄒㄧ ㄍㄨㄚ", 豬: "ㄓㄨ", 車: "ㄔㄜ", 獅子: "ㄕ ㄗ˙", 熱狗: "ㄖㄜˋ ㄍㄡˇ",
    嘴巴: "ㄗㄨㄟˇ ㄅㄚ", 草莓: "ㄘㄠˇ ㄇㄟˊ", 傘: "ㄙㄢˇ", 衣服: "ㄧ ㄈㄨˊ", 烏龜: "ㄨ ㄍㄨㄟ",
    魚: "ㄩˊ", 阿姨: "ㄚ ㄧˊ", 喔喔: "ㄛ ㄛ", 鵝: "ㄜˊ", 葉子: "ㄧㄝˋ ㄗ˙", 愛心: "ㄞˋ ㄒㄧㄣ",
    杯子: "ㄅㄟ ㄗ˙", 包子: "ㄅㄠ ㄗ˙", 手: "ㄕㄡˇ", 安全帽: "ㄢ ㄑㄩㄢˊ ㄇㄠˋ", 門: "ㄇㄣˊ",
    糖果: "ㄊㄤˊ ㄍㄨㄛˇ", 燈: "ㄉㄥ", 耳朵: "ㄦˇ ㄉㄨㄛˇ",
  };

  const BY_SYM = {};
  SYMBOLS.forEach((row) => { BY_SYM[row.sym] = row; });

  // More picture words for 看注音選圖片 and 看圖片選注音 (TY, 2026-12-21: 太少了 多錄一些題目
  // 可以參考難發音的詞彙), then five more each (2026-12-22: 我想要更多、多加5個): seven per
  // symbol beyond the first, many of them from the 說話練習 banks (ㄦ has six: few drawable
  // words start with it). The symbol is in the first syllable of each, as with the first word. pic: drawn in the same
  // 繪本風 by scripts/zhuyin_art_a.py … _l.py. Each word: [word, pic, spelling].
  const MORE = {
    ㄅ: [
      ["爸爸", "dad", "ㄅㄚˋ ㄅㄚ˙"], ["板擦", "board-eraser", "ㄅㄢˇ ㄘㄚ"], ["鼻子", "nose", "ㄅㄧˊ ㄗ˙"],
      ["斑馬", "zebra", "ㄅㄢ ㄇㄚˇ"], ["冰箱", "fridge", "ㄅㄧㄥ ㄒㄧㄤ"], ["餅乾", "cookie", "ㄅㄧㄥˇ ㄍㄢ"],
      ["布丁", "pudding", "ㄅㄨˋ ㄉㄧㄥ"],
    ],
    ㄆ: [
      ["葡萄", "grapes", "ㄆㄨˊ ㄊㄠˊ"], ["螃蟹", "crab", "ㄆㄤˊ ㄒㄧㄝˋ"], ["披薩", "pizza", "ㄆㄧ ㄙㄚˋ"],
      ["瓢蟲", "ladybug", "ㄆㄧㄠˊ ㄔㄨㄥˊ"], ["盤子", "plate", "ㄆㄢˊ ㄗ˙"], ["泡泡", "bubbles", "ㄆㄠˋ ㄆㄠˋ"],
      ["皮球", "rubber-ball", "ㄆㄧˊ ㄑㄧㄡˊ"],
    ],
    ㄇ: [
      ["帽子", "hat", "ㄇㄠˋ ㄗ˙"], ["蜜蜂", "bee", "ㄇㄧˋ ㄈㄥ"], ["麥克風", "microphone", "ㄇㄞˋ ㄎㄜˋ ㄈㄥ"],
      ["毛巾", "towel", "ㄇㄠˊ ㄐㄧㄣ"], ["麵包", "bread", "ㄇㄧㄢˋ ㄅㄠ"], ["毛毛蟲", "caterpillar", "ㄇㄠˊ ㄇㄠˊ ㄔㄨㄥˊ"],
      ["棉花糖", "cotton-candy", "ㄇㄧㄢˊ ㄏㄨㄚ ㄊㄤˊ"],
    ],
    ㄈ: [
      ["鳳梨", "pineapple", "ㄈㄥˋ ㄌㄧˊ"], ["風箏", "kite", "ㄈㄥ ㄓㄥ"], ["番茄", "tomato", "ㄈㄢ ㄑㄧㄝˊ"],
      ["蜂蜜", "honey", "ㄈㄥ ㄇㄧˋ"], ["飯糰", "rice-ball", "ㄈㄢˋ ㄊㄨㄢˊ"], ["風車", "windmill", "ㄈㄥ ㄔㄜ"],
      ["飛盤", "frisbee", "ㄈㄟ ㄆㄢˊ"],
    ],
    ㄉ: [
      ["蛋糕", "cake", "ㄉㄢˋ ㄍㄠ"], ["地球", "earth", "ㄉㄧˋ ㄑㄧㄡˊ"], ["電視", "tv", "ㄉㄧㄢˋ ㄕˋ"],
      ["袋鼠", "kangaroo", "ㄉㄞˋ ㄕㄨˇ"], ["電話", "telephone", "ㄉㄧㄢˋ ㄏㄨㄚˋ"], ["燈籠", "lantern", "ㄉㄥ ㄌㄨㄥˊ"],
      ["獨角獸", "unicorn", "ㄉㄨˊ ㄐㄧㄠˇ ㄕㄡˋ"],
    ],
    ㄊ: [
      ["湯匙", "spoon", "ㄊㄤ ㄔˊ"], ["吐司", "toast", "ㄊㄨˇ ㄙ"], ["太陽", "sun", "ㄊㄞˋ ㄧㄤˊ"],
      ["拖鞋", "slippers", "ㄊㄨㄛ ㄒㄧㄝˊ"], ["甜甜圈", "donut", "ㄊㄧㄢˊ ㄊㄧㄢˊ ㄑㄩㄢ"], ["天鵝", "swan", "ㄊㄧㄢ ㄜˊ"],
      ["梯子", "ladder", "ㄊㄧ ㄗ˙"],
    ],
    ㄋ: [
      ["南瓜", "pumpkin", "ㄋㄢˊ ㄍㄨㄚ"], ["檸檬", "lemon", "ㄋㄧㄥˊ ㄇㄥˊ"], ["鬧鐘", "alarm-clock", "ㄋㄠˋ ㄓㄨㄥ"],
      ["奶瓶", "baby-bottle", "ㄋㄞˇ ㄆㄧㄥˊ"], ["女孩", "girl", "ㄋㄩˇ ㄏㄞˊ"], ["男孩", "boy", "ㄋㄢˊ ㄏㄞˊ"],
      ["尿布", "diaper", "ㄋㄧㄠˋ ㄅㄨˋ"],
    ],
    ㄌ: [
      ["蠟燭", "candle", "ㄌㄚˋ ㄓㄨˊ"], ["老鼠", "mouse", "ㄌㄠˇ ㄕㄨˇ"], ["籃子", "basket", "ㄌㄢˊ ㄗ˙"],
      ["辣椒", "chili", "ㄌㄚˋ ㄐㄧㄠ"], ["梨子", "pear", "ㄌㄧˊ ㄗ˙"], ["龍", "dragon", "ㄌㄨㄥˊ"],
      ["鹿", "deer", "ㄌㄨˋ"],
    ],
    ㄍ: [
      ["鼓", "drum", "ㄍㄨˇ"], ["公車", "bus", "ㄍㄨㄥ ㄔㄜ"], ["鍋子", "pot", "ㄍㄨㄛ ㄗ˙"],
      ["骨頭", "bone", "ㄍㄨˊ ㄊㄡ˙"], ["果汁", "juice", "ㄍㄨㄛˇ ㄓ"], ["高麗菜", "cabbage", "ㄍㄠ ㄌㄧˊ ㄘㄞˋ"],
      // 蝸 is read ㄍㄨㄚ in Taiwan (TY: 是ㄍㄨㄚ牛), so 蝸牛 is a ㄍ word, not a ㄨ one.
      ["蝸牛", "snail", "ㄍㄨㄚ ㄋㄧㄡˊ"],
      ["罐頭", "can", "ㄍㄨㄢˋ ㄊㄡ˙"],
    ],
    ㄎ: [
      ["褲子", "pants", "ㄎㄨˋ ㄗ˙"], ["卡車", "truck", "ㄎㄚˇ ㄔㄜ"], ["孔雀", "peacock", "ㄎㄨㄥˇ ㄑㄩㄝˋ"],
      ["扣子", "button", "ㄎㄡˋ ㄗ˙"], ["烤箱", "oven", "ㄎㄠˇ ㄒㄧㄤ"], ["口罩", "mask", "ㄎㄡˇ ㄓㄠˋ"],
      ["卡片", "card", "ㄎㄚˇ ㄆㄧㄢˋ"],
    ],
    ㄏ: [
      ["蝴蝶", "butterfly", "ㄏㄨˊ ㄉㄧㄝˊ"], ["花", "flower", "ㄏㄨㄚ"], ["河馬", "hippo", "ㄏㄜˊ ㄇㄚˇ"],
      ["紅蘿蔔", "carrot", "ㄏㄨㄥˊ ㄌㄨㄛˊ ㄅㄛ˙"], ["火車", "train", "ㄏㄨㄛˇ ㄔㄜ"], ["海豚", "dolphin", "ㄏㄞˇ ㄊㄨㄣˊ"],
      ["漢堡", "hamburger", "ㄏㄢˋ ㄅㄠˇ"],
    ],
    ㄐ: [
      ["剪刀", "scissors", "ㄐㄧㄢˇ ㄉㄠ"], ["腳踏車", "bicycle", "ㄐㄧㄠˇ ㄊㄚˋ ㄔㄜ"], ["橘子", "mandarin", "ㄐㄩˊ ㄗ˙"],
      ["積木", "blocks", "ㄐㄧ ㄇㄨˋ"], ["鯨魚", "whale", "ㄐㄧㄥ ㄩˊ"], ["腳", "foot", "ㄐㄧㄠˇ"],
      ["救護車", "ambulance", "ㄐㄧㄡˋ ㄏㄨˋ ㄔㄜ"],
    ],
    ㄑ: [
      ["青蛙", "frog", "ㄑㄧㄥ ㄨㄚ"], ["鉛筆", "pencil", "ㄑㄧㄢ ㄅㄧˇ"], ["企鵝", "penguin", "ㄑㄧˋ ㄜˊ"],
      ["裙子", "skirt", "ㄑㄩㄣˊ ㄗ˙"], ["旗子", "flag", "ㄑㄧˊ ㄗ˙"], ["鞦韆", "swing", "ㄑㄧㄡ ㄑㄧㄢ"],
      ["橋", "bridge", "ㄑㄧㄠˊ"],
    ],
    ㄒ: [
      ["香蕉", "banana", "ㄒㄧㄤ ㄐㄧㄠ"], ["鞋子", "shoes", "ㄒㄧㄝˊ ㄗ˙"], ["蝦子", "shrimp", "ㄒㄧㄚ ㄗ˙"],
      ["雪人", "snowman", "ㄒㄩㄝˇ ㄖㄣˊ"], ["仙人掌", "cactus", "ㄒㄧㄢ ㄖㄣˊ ㄓㄤˇ"], ["小提琴", "violin", "ㄒㄧㄠˇ ㄊㄧˊ ㄑㄧㄣˊ"],
      ["項鍊", "necklace", "ㄒㄧㄤˋ ㄌㄧㄢˋ"],
    ],
    ㄓ: [
      ["章魚", "octopus", "ㄓㄤ ㄩˊ"], ["蜘蛛", "spider", "ㄓ ㄓㄨ"], ["竹子", "bamboo", "ㄓㄨˊ ㄗ˙"],
      ["照相機", "camera", "ㄓㄠˋ ㄒㄧㄤˋ ㄐㄧ"], ["桌子", "table", "ㄓㄨㄛ ㄗ˙"], ["珍珠奶茶", "bubble-tea", "ㄓㄣ ㄓㄨ ㄋㄞˇ ㄔㄚˊ"],
      ["帳篷", "tent", "ㄓㄤˋ ㄆㄥˊ"],
    ],
    ㄔ: [
      ["長頸鹿", "giraffe", "ㄔㄤˊ ㄐㄧㄥˇ ㄌㄨˋ"], ["船", "ship", "ㄔㄨㄢˊ"], ["城堡", "castle", "ㄔㄥˊ ㄅㄠˇ"],
      ["床", "bed", "ㄔㄨㄤˊ"], ["窗戶", "window", "ㄔㄨㄤ ㄏㄨˋ"], ["尺", "ruler", "ㄔˇ"],
      ["廚師", "chef", "ㄔㄨˊ ㄕ"],
    ],
    ㄕ: [
      ["書", "book", "ㄕㄨ"], ["樹", "tree", "ㄕㄨˋ"], ["沙發", "sofa", "ㄕㄚ ㄈㄚ"],
      ["手錶", "watch", "ㄕㄡˇ ㄅㄧㄠˇ"], ["石頭", "rock", "ㄕˊ ㄊㄡ˙"], ["鯊魚", "shark", "ㄕㄚ ㄩˊ"],
      ["水桶", "bucket", "ㄕㄨㄟˇ ㄊㄨㄥˇ"],
    ],
    ㄖ: [
      ["肉粽", "zongzi", "ㄖㄡˋ ㄗㄨㄥˋ"], ["日曆", "calendar", "ㄖˋ ㄌㄧˋ"], ["熱氣球", "hot-air-balloon", "ㄖㄜˋ ㄑㄧˋ ㄑㄧㄡˊ"],
      ["肉", "meat", "ㄖㄡˋ"], ["人魚", "mermaid", "ㄖㄣˊ ㄩˊ"], ["日出", "sunrise", "ㄖˋ ㄔㄨ"],
      ["忍者", "ninja", "ㄖㄣˇ ㄓㄜˇ"],
    ],
    ㄗ: [
      ["足球", "soccer-ball", "ㄗㄨˊ ㄑㄧㄡˊ"], ["鑽石", "diamond", "ㄗㄨㄢˋ ㄕˊ"], ["棕櫚樹", "palm-tree", "ㄗㄨㄥ ㄌㄩˊ ㄕㄨˋ"],
      ["字母", "alphabet", "ㄗˋ ㄇㄨˇ"], ["澡盆", "bathtub", "ㄗㄠˇ ㄆㄣˊ"], ["字典", "dictionary", "ㄗˋ ㄉㄧㄢˇ"],
      ["棗子", "jujube", "ㄗㄠˇ ㄗ˙"],
    ],
    ㄘ: [
      ["彩虹", "rainbow", "ㄘㄞˇ ㄏㄨㄥˊ"], ["磁鐵", "magnet", "ㄘˊ ㄊㄧㄝˇ"], ["刺蝟", "hedgehog", "ㄘˋ ㄨㄟˋ"],
      ["草", "grass", "ㄘㄠˇ"], ["蒼蠅", "fly", "ㄘㄤ ㄧㄥˊ"], ["彩色筆", "markers", "ㄘㄞˇ ㄙㄜˋ ㄅㄧˇ"],
      ["蔥", "scallion", "ㄘㄨㄥ"],
    ],
    ㄙ: [
      ["松鼠", "squirrel", "ㄙㄨㄥ ㄕㄨˇ"], ["三明治", "sandwich", "ㄙㄢ ㄇㄧㄥˊ ㄓˋ"], ["鎖", "lock", "ㄙㄨㄛˇ"],
      ["掃把", "broom", "ㄙㄠˋ ㄅㄚˇ"], ["三輪車", "tricycle", "ㄙㄢ ㄌㄨㄣˊ ㄔㄜ"], ["筍子", "bamboo-shoot", "ㄙㄨㄣˇ ㄗ˙"],
      ["塑膠袋", "plastic-bag", "ㄙㄨˋ ㄐㄧㄠ ㄉㄞˋ"],
    ],
    ㄧ: [
      ["椅子", "chair", "ㄧˇ ㄗ˙"], ["眼鏡", "glasses", "ㄧㄢˇ ㄐㄧㄥˋ"], ["牙刷", "toothbrush", "ㄧㄚˊ ㄕㄨㄚ"],
      ["煙火", "fireworks", "ㄧㄢ ㄏㄨㄛˇ"], ["鴨子", "duck", "ㄧㄚ ㄗ˙"], ["牙齒", "tooth", "ㄧㄚˊ ㄔˇ"],
      ["洋蔥", "onion", "ㄧㄤˊ ㄘㄨㄥ"],
    ],
    ㄨ: [
      ["碗", "bowl", "ㄨㄢˇ"], ["襪子", "socks", "ㄨㄚˋ ㄗ˙"], ["瓦斯爐", "gas-stove", "ㄨㄚˇ ㄙ ㄌㄨˊ"],
      ["娃娃", "doll", "ㄨㄚˊ ㄨㄚ˙"], ["王冠", "crown", "ㄨㄤˊ ㄍㄨㄢ"], ["圍巾", "scarf", "ㄨㄟˊ ㄐㄧㄣ"],
      ["烏鴉", "crow", "ㄨ ㄧㄚ"],
    ],
    ㄩ: [
      ["月亮", "moon", "ㄩㄝˋ ㄌㄧㄤˋ"], ["雲", "cloud", "ㄩㄣˊ"], ["玉米", "corn", "ㄩˋ ㄇㄧˇ"],
      ["羽毛", "feather", "ㄩˇ ㄇㄠˊ"], ["雨衣", "raincoat", "ㄩˇ ㄧ"], ["魚缸", "fish-tank", "ㄩˊ ㄍㄤ"],
      ["月餅", "mooncake", "ㄩㄝˋ ㄅㄧㄥˇ"],
    ],
    ㄚ: [
      ["馬", "horse", "ㄇㄚˇ"], ["喇叭", "trumpet", "ㄌㄚˇ ㄅㄚ"], ["叉子", "fork", "ㄔㄚ ㄗ˙"],
      ["茶壺", "teapot", "ㄔㄚˊ ㄏㄨˊ"], ["蠟筆", "crayons", "ㄌㄚˋ ㄅㄧˇ"], ["拉麵", "ramen", "ㄌㄚ ㄇㄧㄢˋ"],
      ["刷子", "brush", "ㄕㄨㄚ ㄗ˙"],
    ],
    ㄛ: [
      ["蘑菇", "mushroom", "ㄇㄛˊ ㄍㄨ"], ["魔法棒", "wand", "ㄇㄛˊ ㄈㄚˇ ㄅㄤˋ"], ["摩托車", "scooter", "ㄇㄛˊ ㄊㄨㄛ ㄔㄜ"],
      ["婆婆", "granny", "ㄆㄛˊ ㄆㄛ˙"], ["陀螺", "top", "ㄊㄨㄛˊ ㄌㄨㄛˊ"], ["駱駝", "camel", "ㄌㄨㄛˋ ㄊㄨㄛˊ"],
      ["菠菜", "spinach", "ㄅㄛ ㄘㄞˋ"],
    ],
    ㄜ: [
      ["蛇", "snake", "ㄕㄜˊ"], ["盒子", "box", "ㄏㄜˊ ㄗ˙"], ["鴿子", "pigeon", "ㄍㄜ ㄗ˙"],
      ["蝌蚪", "tadpole", "ㄎㄜ ㄉㄡˇ"], ["舌頭", "tongue", "ㄕㄜˊ ㄊㄡ˙"], ["可樂", "cola", "ㄎㄜˇ ㄌㄜˋ"],
      ["哥哥", "big-brother", "ㄍㄜ ㄍㄜ˙"],
    ],
    ㄝ: [
      ["椰子", "coconut", "ㄧㄝˊ ㄗ˙"], ["茄子", "eggplant", "ㄑㄧㄝˊ ㄗ˙"], ["貼紙", "stickers", "ㄊㄧㄝ ㄓˇ"],
      ["爺爺", "grandpa", "ㄧㄝˊ ㄧㄝ˙"], ["鐵鎚", "hammer", "ㄊㄧㄝˇ ㄔㄨㄟˊ"], ["學校", "school", "ㄒㄩㄝˊ ㄒㄧㄠˋ"],
      ["姐姐", "big-sister", "ㄐㄧㄝˇ ㄐㄧㄝ˙"],
    ],
    ㄞ: [
      ["筷子", "chopsticks", "ㄎㄨㄞˋ ㄗ˙"], ["海", "sea", "ㄏㄞˇ"], ["白菜", "bok-choy", "ㄅㄞˊ ㄘㄞˋ"],
      ["外套", "coat", "ㄨㄞˋ ㄊㄠˋ"], ["海星", "starfish", "ㄏㄞˇ ㄒㄧㄥ"], ["賽車", "race-car", "ㄙㄞˋ ㄔㄜ"],
      ["排球", "volleyball", "ㄆㄞˊ ㄑㄧㄡˊ"],
    ],
    ㄟ: [
      ["貝殼", "shell", "ㄅㄟˋ ㄎㄜˊ"], ["水", "water", "ㄕㄨㄟˇ"], ["背包", "backpack", "ㄅㄟ ㄅㄠ"],
      ["黑板", "blackboard", "ㄏㄟ ㄅㄢˇ"], ["北極熊", "polar-bear", "ㄅㄟˇ ㄐㄧˊ ㄒㄩㄥˊ"], ["水母", "jellyfish", "ㄕㄨㄟˇ ㄇㄨˇ"],
      ["梅花", "plum-blossom", "ㄇㄟˊ ㄏㄨㄚ"],
    ],
    ㄠ: [
      ["鳥", "bird", "ㄋㄧㄠˇ"], ["桃子", "peach", "ㄊㄠˊ ㄗ˙"], ["貓頭鷹", "owl", "ㄇㄠ ㄊㄡˊ ㄧㄥ"],
      ["鑰匙", "key", "ㄧㄠˋ ㄕ˙"], ["稻草人", "scarecrow", "ㄉㄠˋ ㄘㄠˇ ㄖㄣˊ"], ["寶寶", "baby", "ㄅㄠˇ ㄅㄠˇ"],
      ["刨冰", "shaved-ice", "ㄅㄠˋ ㄅㄧㄥ"],
    ],
    ㄡ: [
      ["牛", "cow", "ㄋㄧㄡˊ"], ["樓梯", "stairs", "ㄌㄡˊ ㄊㄧ"], ["溜滑梯", "slide", "ㄌㄧㄡ ㄏㄨㄚˊ ㄊㄧ"],
      ["手套", "gloves", "ㄕㄡˇ ㄊㄠˋ"], ["豆腐", "tofu", "ㄉㄡˋ ㄈㄨˇ"], ["柳丁", "orange", "ㄌㄧㄡˇ ㄉㄧㄥ"],
      ["口琴", "harmonica", "ㄎㄡˇ ㄑㄧㄣˊ"],
    ],
    ㄢ: [
      ["蛋", "egg", "ㄉㄢˋ"], ["山", "mountain", "ㄕㄢ"], ["扇子", "hand-fan", "ㄕㄢˋ ㄗ˙"],
      ["鏟子", "shovel", "ㄔㄢˇ ㄗ˙"], ["毯子", "blanket", "ㄊㄢˇ ㄗ˙"], ["帆船", "sailboat", "ㄈㄢˊ ㄔㄨㄢˊ"],
      ["籃球", "basketball", "ㄌㄢˊ ㄑㄧㄡˊ"],
    ],
    ㄣ: [
      ["枕頭", "pillow", "ㄓㄣˇ ㄊㄡ˙"], ["信封", "envelope", "ㄒㄧㄣˋ ㄈㄥ"], ["盆栽", "potted-plant", "ㄆㄣˊ ㄗㄞ"],
      ["蚊子", "mosquito", "ㄨㄣˊ ㄗ˙"], ["針", "needle", "ㄓㄣ"], ["輪胎", "tire", "ㄌㄨㄣˊ ㄊㄞ"],
      ["春聯", "couplets", "ㄔㄨㄣ ㄌㄧㄢˊ"],
    ],
    ㄤ: [
      ["羊", "sheep", "ㄧㄤˊ"], ["房子", "house", "ㄈㄤˊ ㄗ˙"], ["鋼琴", "piano", "ㄍㄤ ㄑㄧㄣˊ"],
      ["螳螂", "mantis", "ㄊㄤˊ ㄌㄤˊ"], ["狼", "wolf", "ㄌㄤˊ"], ["黃瓜", "cucumber", "ㄏㄨㄤˊ ㄍㄨㄚ"],
      ["箱子", "suitcase", "ㄒㄧㄤ ㄗ˙"],
    ],
    ㄥ: [
      ["星星", "stars", "ㄒㄧㄥ ㄒㄧㄥ"], ["熊", "bear", "ㄒㄩㄥˊ"], ["鈴鐺", "bell", "ㄌㄧㄥˊ ㄉㄤ"],
      ["蜻蜓", "dragonfly", "ㄑㄧㄥ ㄊㄧㄥˊ"], ["公主", "princess", "ㄍㄨㄥ ㄓㄨˇ"], ["繩子", "rope", "ㄕㄥˊ ㄗ˙"],
      ["熊貓", "panda", "ㄒㄩㄥˊ ㄇㄠ"],
    ],
    ㄦ: [
      ["耳機", "headphones", "ㄦˇ ㄐㄧ"], ["耳環", "earrings", "ㄦˇ ㄏㄨㄢˊ"], ["耳罩", "earmuffs", "ㄦˇ ㄓㄠˋ"],
      ["二", "two", "ㄦˋ"], ["二胡", "erhu", "ㄦˋ ㄏㄨˊ"], ["兒童", "children", "ㄦˊ ㄊㄨㄥˊ"],
    ],
  };

  // Every picture word, the first one of each symbol (its key line, 冰淇淋的ㄅ) and MORE.
  // key: the picture's name, which is unique.
  const WORDS = [];
  const WORDS_BY_KEY = {};
  SYMBOLS.forEach(({ sym, word, pic }) => {
    [{ word, pic, spell: SPELL[word] }].concat((MORE[sym] || []).map(([w, p, sp]) => ({ word: w, pic: p, spell: sp })))
      .forEach((row, index) => {
        const entry = { key: row.pic, sym, word: row.word, pic: row.pic, spell: row.spell, first: index === 0 };
        WORDS.push(entry);
        WORDS_BY_KEY[entry.key] = entry;
        if (!SPELL[row.word]) SPELL[row.word] = row.spell;
      });
  });
  const WORDS_OF = {};
  WORDS.forEach((entry) => { (WORDS_OF[entry.sym] = WORDS_OF[entry.sym] || []).push(entry); });

  // Pictures that look alike enough that they never stand side by side as choices.
  const LOOK_ALIKE = [
    ["wand", "stars"], ["moon", "banana"], ["earth", "soccer-ball"], ["hat", "helmet"], ["shoes", "socks"],
    ["bus", "truck"], ["bus", "car"], ["truck", "car"], ["ship", "sea"], ["sheep", "cloud"], ["mouse", "cat"],
    ["peach", "apple"], ["egg", "chicken"], ["bowl", "cup"], ["toast", "sandwich"], ["bird", "chicken"],
    ["bird", "rooster"], ["goose", "chicken"], ["calendar", "book"], ["mountain", "sea"], ["leaf", "tree"],
    ["zebra", "horse"], ["unicorn", "horse"], ["zebra", "unicorn"], ["tomato", "apple"], ["tomato", "strawberry"], ["slippers", "shoes"],
    ["slippers", "socks"], ["baby-bottle", "milk"], ["pot", "bowl"], ["pot", "cup"], ["gas-stove", "pot"], ["pigeon", "bird"], ["pigeon", "goose"],
    ["pigeon", "crow"], ["crow", "bird"], ["owl", "bird"], ["peacock", "bird"], ["duck", "goose"], ["duck", "chicken"],
    ["swan", "goose"], ["swan", "duck"], ["swan", "pigeon"], ["granny", "auntie"], ["granny", "dad"], ["grandpa", "dad"],
    ["grandpa", "granny"], ["big-sister", "auntie"], ["big-sister", "girl"], ["big-brother", "boy"], ["girl", "children"], ["boy", "children"],
    ["girl", "princess"], ["doll", "girl"], ["baby", "doll"], ["chef", "dad"], ["ninja", "boy"], ["big-brother", "dad"],
    ["big-sister", "princess"], ["mermaid", "princess"], ["scarecrow", "boy"], ["scooter", "bicycle"], ["tricycle", "bicycle"], ["tricycle", "scooter"],
    ["race-car", "car"], ["ambulance", "truck"], ["ambulance", "bus"], ["train", "bus"], ["hot-air-balloon", "balloons"], ["coat", "shirt"],
    ["raincoat", "coat"], ["raincoat", "shirt"], ["blackboard", "board-eraser"], ["gloves", "hand"], ["slide", "stairs"], ["slide", "ladder"],
    ["ladder", "stairs"], ["mosquito", "bee"], ["fly", "bee"], ["fly", "mosquito"], ["dragonfly", "butterfly"], ["fork", "spoon"],
    ["teapot", "cup"], ["bed", "pillow"], ["blanket", "pillow"], ["blanket", "towel"], ["towel", "scarf"], ["castle", "house"],
    ["school", "house"], ["school", "castle"], ["scallion", "spinach"], ["scallion", "bamboo"], ["bamboo-shoot", "bamboo"], ["bamboo-shoot", "zongzi"],
    ["palm-tree", "tree"], ["palm-tree", "coconut"], ["bok-choy", "cabbage"], ["bok-choy", "spinach"], ["spinach", "leaf"], ["feather", "leaf"],
    ["grass", "leaf"], ["kangaroo", "rabbit"], ["hippo", "elephant"], ["fireworks", "stars"], ["sofa", "chair"], ["table", "chair"],
    ["shovel", "spoon"], ["mandarin", "orange"], ["mandarin", "lemon"], ["orange", "lemon"], ["pear", "lemon"], ["pear", "apple"],
    ["jujube", "apple"], ["jujube", "pear"], ["tomato", "peach"], ["dolphin", "whale"], ["dolphin", "fish"], ["whale", "fish"],
    ["shark", "fish"], ["shark", "dolphin"], ["shark", "whale"], ["fish-tank", "fish"], ["sunrise", "sun"], ["sunrise", "sea"],
    ["sunrise", "mountain"], ["sun", "stars"], ["rubber-ball", "soccer-ball"], ["rubber-ball", "volleyball"], ["rubber-ball", "basketball"], ["volleyball", "soccer-ball"],
    ["basketball", "soccer-ball"], ["rubber-ball", "earth"], ["basketball", "earth"], ["polar-bear", "bear"], ["panda", "bear"], ["polar-bear", "panda"],
    ["wolf", "dog"], ["deer", "giraffe"], ["dragon", "dino"], ["dragon", "snake"], ["caterpillar", "snake"], ["bread", "toast"],
    ["bread", "bun"], ["rice-ball", "zongzi"], ["rice-ball", "bun"], ["tent", "zongzi"], ["cookie", "mooncake"], ["pudding", "cake"],
    ["shaved-ice", "ice-cream"], ["shaved-ice", "bowl"], ["ramen", "bowl"], ["markers", "crayons"], ["markers", "pencil"], ["crayons", "pencil"],
    ["ruler", "pencil"], ["dictionary", "book"], ["dictionary", "calendar"], ["alphabet", "blocks"], ["card", "envelope"], ["card", "stickers"],
    ["juice", "milk"], ["cola", "juice"], ["bubble-tea", "juice"], ["bubble-tea", "milk"], ["bubble-tea", "cola"], ["bubble-tea", "cup"],
    ["bucket", "cup"], ["bathtub", "bucket"], ["tongue", "mouth"], ["nose", "mouth"], ["foot", "hand"], ["bubbles", "balloons"],
    ["necklace", "earrings"], ["earmuffs", "headphones"], ["watch", "alarm-clock"], ["lantern", "lamp"], ["bell", "lantern"], ["window", "door"],
    ["suitcase", "box"], ["suitcase", "backpack"], ["erhu", "violin"], ["starfish", "stars"], ["starfish", "shell"], ["jellyfish", "octopus"],
    ["snail", "shell"], ["plum-blossom", "flower"], ["potted-plant", "cactus"], ["potted-plant", "tree"], ["sailboat", "ship"], ["chili", "carrot"],
    ["plastic-bag", "box"], ["duck", "bathtub"], ["scarf", "socks"], ["tire", "rubber-ball"], ["two", "stars"],
  ];
  function lookAlike(a, b) {
    return LOOK_ALIKE.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  }

  // Groups follow where the sound is made, the order Taiwan's first grade teaches them.
  const GROUPS = [
    { id: "zy-1", syms: ["ㄅ", "ㄆ", "ㄇ", "ㄈ"] },
    { id: "zy-2", syms: ["ㄉ", "ㄊ", "ㄋ", "ㄌ"] },
    { id: "zy-3", syms: ["ㄍ", "ㄎ", "ㄏ"] },
    { id: "zy-4", syms: ["ㄐ", "ㄑ", "ㄒ"] },
    { id: "zy-5", syms: ["ㄓ", "ㄔ", "ㄕ", "ㄖ"] },
    { id: "zy-6", syms: ["ㄗ", "ㄘ", "ㄙ"] },
    { id: "zy-7", syms: ["ㄧ", "ㄨ", "ㄩ"] },
    { id: "zy-8", syms: ["ㄚ", "ㄛ", "ㄜ", "ㄝ"] },
    { id: "zy-9", syms: ["ㄞ", "ㄟ", "ㄠ", "ㄡ"] },
    { id: "zy-10", syms: ["ㄢ", "ㄣ", "ㄤ", "ㄥ", "ㄦ"] },
  ].map((group) => Object.assign(group, { title: group.syms.join("") }));

  const GROUPS_BY_ID = {};
  GROUPS.forEach((group) => { GROUPS_BY_ID[group.id] = group; });

  // How hard a lesson is. The child (or a parent) picks it on the 注音 screen; 簡單 is for a
  // child who knows no symbols yet and is what a lesson was before levels existed.
  //   meet:    the pet first says each symbol with its picture word, the child repeats it
  //   extra:   cards other than the group's own on 選字卡 ("review": from groups before this
  //            one; "alike": symbols that look or sound like the group's), up to `cards`
  //   showAt:  wrong taps before the right card lights up
  //   picHint: on 自己說, the first miss shows the picture word (else 「再想一想」)
  const LEVELS = [
    { id: 1, name: "簡單", meet: true, extra: "", cards: 0, showAt: 2, picHint: true,
      note: "先聽我念、跟著說，再找注音卡，最後自己說。" },
    { id: 2, name: "中等", meet: false, extra: "review", cards: 6, showAt: 2, picHint: true,
      note: "不先念，直接找注音卡，還會出現學過的注音。" },
    { id: 3, name: "困難", meet: false, extra: "alike", cards: 6, showAt: 3, picHint: false,
      note: "卡片長得很像，說不出來時不給圖片提示。" },
  ];
  const LEVELS_BY_ID = {};
  LEVELS.forEach((level) => { LEVELS_BY_ID[level.id] = level; });
  function levelOf(id) {
    return LEVELS_BY_ID[Number(id)] || LEVELS[0];
  }

  // Symbols a child easily mixes up with each one, by shape or by sound (困難's extra cards).
  const ALIKE = {
    ㄅ: "ㄆㄉ", ㄆ: "ㄅㄊ", ㄇ: "ㄋㄈ", ㄈ: "ㄏㄇ", ㄉ: "ㄊㄅ", ㄊ: "ㄉㄆ", ㄋ: "ㄌㄇ", ㄌ: "ㄋㄖ",
    ㄍ: "ㄎㄐ", ㄎ: "ㄍㄑ", ㄏ: "ㄈㄒ", ㄐ: "ㄓㄗ", ㄑ: "ㄔㄘ", ㄒ: "ㄕㄙ", ㄓ: "ㄗㄐ", ㄔ: "ㄘㄑ",
    ㄕ: "ㄙㄒ", ㄖ: "ㄌㄧ", ㄗ: "ㄓㄐ", ㄘ: "ㄔㄑ", ㄙ: "ㄕㄒ", ㄧ: "ㄩㄖ", ㄨ: "ㄩㄧ", ㄩ: "ㄧㄨ",
    ㄚ: "ㄞㄠ", ㄛ: "ㄡㄜ", ㄜ: "ㄦㄛ", ㄝ: "ㄟㄜ", ㄞ: "ㄟㄚ", ㄟ: "ㄝㄞ", ㄠ: "ㄡㄚ", ㄡ: "ㄠㄛ",
    ㄢ: "ㄤㄣ", ㄣ: "ㄥㄢ", ㄤ: "ㄢㄥ", ㄥ: "ㄣㄤ", ㄦ: "ㄜㄖ",
  };

  const LINES = {
    // The 注音 screen: the child picks a way to play and a level; the symbols come at random
    // (TY, 2026-12-21: 沒得選注音 是亂數選的).
    pick: "我們來認識注音！準備好了，就按開始。",
    start: "我們來認識注音。先聽一聽，跟我說。",
    startFind: "我們來玩注音。聽一聽，找出注音卡。",
    think: "再想一想，說說看。",
    toSpell: "聽詞語，選出對的注音。",
    spellHere: "是這一個，看看它的注音。",
    toFind: "聽一聽，找出注音卡。",
    toSay: "換你說。看到注音，說出它的聲音。",
    sayAsk: "這是什麼？說說看。",
    right: "對了！",
    got: "對！",
    gotMeet: "好棒！你說到了！",
    again: "我們再聽一次。",
    effort: "你很努力囉！我們看下一個。",
    done: "這一組注音學會了！你好棒！",
    tap: "按下麥克風，說給我聽。",
    startPic: "看注音，找出對的圖片。",
    startSym: "看圖片，找出對的注音。",
  };


  const isThis = (sym) => `這是${sym}。`;
  const keyLine = (sym) => `${sym}，${BY_SYM[sym].word}的${sym}。`;
  const repeatLine = (sym) => `跟我說：${sym}`;
  const whereLine = (sym) => `${sym}在哪裡？`;
  const findAgain = (sym) => `再找找${sym}。`;
  const hereLine = (sym) => `${sym}在這裡。`;
  const hintLine = (sym) => `看看圖片，${BY_SYM[sym].word}的……`;

  // Every line the unit says, for the recording inventory.
  function lines() {
    const out = Object.values(LINES);
    SYMBOLS.forEach(({ sym, word }) => {
      out.push(isThis(sym), keyLine(sym), repeatLine(sym), whereLine(sym), findAgain(sym), hereLine(sym), hintLine(sym), word);
    });
    WORDS.forEach((entry) => { if (!entry.first) out.push(entry.word); });
    return out;
  }

  // What the voice is given for a line: each symbol as its say above, and
  // the trailing 「……」 of a hint left out so the line simply stops for the child.
  function spoken(text) {
    return Array.from(String(text || ""))
      .map((ch) => (BY_SYM[ch] ? `{~${BY_SYM[ch].say}}` : ch))
      .join("")
      .replace(/…+$/, "");
  }

  function shuffle(list, rng) {
    const out = list.slice();
    const rand = typeof rng === "function" ? rng : Math.random;
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // One lesson: meet every symbol in order, then find each one by its sound, then say each
  // one alone. The finding and saying go in a new order so the answer is never "the next one".
  // The cards of 選字卡 beyond the group's own, for one lesson.
  function extraCards(group, level, rng) {
    const room = Math.max(0, (level.cards || 0) - group.syms.length);
    if (!room || !level.extra) return [];
    const own = new Set(group.syms);
    let pool = [];
    if (level.extra === "alike") {
      // Look-alikes of the group's symbols, the closest one of each symbol first.
      [0, 1].forEach((rank) => group.syms.forEach((sym) => {
        const other = Array.from(ALIKE[sym] || "")[rank];
        if (other && !own.has(other) && !pool.includes(other)) pool.push(other);
      }));
      return pool.slice(0, room);
    }
    // review: symbols from the groups before this one; the first group borrows from the next.
    const at = GROUPS.findIndex((g) => g.id === group.id);
    const before = GROUPS.slice(0, Math.max(at, 0)).flatMap((g) => g.syms);
    pool = before.length ? before : (GROUPS[at + 1] ? GROUPS[at + 1].syms : []);
    return shuffle(pool.filter((sym) => !own.has(sym)), rng).slice(0, room);
  }

  // TY (2026-12-20): no picking a group; every round mixes symbols from all 37. A round takes
  // `round` symbols at random, preferring ones the child has not said alone yet (best: the
  // symbols said alone before, from meta). 簡單 meets each one first and finds it among the
  // round's own cards; 中等 and 困難 go straight to finding and saying, with the level's cards.
  const ROUND = { 1: 4, 2: 4, 3: 4 };

  function pickRound(levelId, rng, known) {
    const level = levelOf(levelId);
    const n = ROUND[level.id] || 4;
    const seen = new Set(Array.isArray(known) ? known : []);
    const fresh = shuffle(SYMBOLS.map((row) => row.sym).filter((sym) => !seen.has(sym)), rng);
    const old = shuffle(SYMBOLS.map((row) => row.sym).filter((sym) => seen.has(sym)), rng);
    // Mostly new symbols, but a known one now and then so the child also reviews.
    const take = fresh.slice(0, Math.max(n - Math.min(1, old.length), 0));
    const syms = take.concat(old).concat(fresh.slice(take.length)).slice(0, n);
    return { id: "mix", syms, title: syms.join("") };
  }

  // The cards of one 選字卡 step in a mixed round.
  function mixedCards(sym, round, level, rng) {
    const max = level.cards || round.syms.length;
    if (level.extra !== "alike") {
      const others = shuffle(SYMBOLS.map((row) => row.sym).filter((other) => !round.syms.includes(other)), rng);
      return shuffle(round.syms.concat(others).slice(0, Math.max(max, round.syms.length)), rng);
    }
    const deck = [sym];
    Array.from(ALIKE[sym] || "").forEach((other) => { if (deck.length < max && !deck.includes(other)) deck.push(other); });
    shuffle(round.syms, rng).forEach((other) => { if (deck.length < max && !deck.includes(other)) deck.push(other); });
    // When the look-alikes are already in the round, other symbols fill the deck up.
    shuffle(SYMBOLS.map((row) => row.sym), rng).forEach((other) => { if (deck.length < max && !deck.includes(other)) deck.push(other); });
    return shuffle(deck, rng);
  }

  // 聽詞語，選注音: the picture word's spelling and two near misses, made by putting a
  // look-alike (ALIKE) in place of the symbol being learned.
  function spellChoices(sym, rng) {
    const right = SPELL[BY_SYM[sym].word];
    const wrong = [];
    Array.from(ALIKE[sym] || "").forEach((other) => {
      const miss = right.split(sym).join(other);
      if (miss !== right && !wrong.includes(miss)) wrong.push(miss);
    });
    return { right, choices: shuffle([right].concat(wrong.slice(0, 2)), rng) };
  }

  // 中等 and 困難 also hear each round's picture words and pick their spelling, between
  // 選字卡 and 自己說. 簡單 is for a child who cannot read spellings yet, so it has none.
  function mixedSteps(round, rng, levelId) {
    const level = levelOf(levelId);
    const out = steps(round, rng, level.id).map((step) => (step.type === "find"
      ? Object.assign({}, step, { cards: mixedCards(step.sym, round, level, rng) }) : step));
    if (level.id === 1) return out;
    const firstSay = out.findIndex((step) => step.type === "say");
    const spell = shuffle(round.syms, rng).map((sym) => Object.assign({ type: "spell", sym, word: BY_SYM[sym].word }, spellChoices(sym, rng)));
    return out.slice(0, firstSay).concat(spell, out.slice(firstSay));
  }

  // How many choices a picture question shows, by level.
  const PIC_CHOICES = { 1: 3, 2: 3, 3: 4 };

  // Does the first syllable of a picture word have the sound of `sym`? 冰淇淋 (ㄅㄧㄥ) has ㄧ in
  // it, so the 冰淇淋 picture can't stand beside the ㄧ question as a wrong choice.
  function firstHas(entry, sym) {
    return String(entry.spell || "").split(" ")[0].includes(sym);
  }

  // The picture word asked for `sym` this time: one the child has not seen lately (recent:
  // picture keys, oldest first), else the one seen longest ago (TY: 讓一輪換不同的詞).
  function pickWord(sym, rng, recent) {
    const list = WORDS_OF[sym] || [];
    const seen = Array.isArray(recent) ? recent : [];
    const fresh = list.filter((entry) => !seen.includes(entry.key));
    if (fresh.length) return shuffle(fresh, rng)[0];
    return list.slice().sort((a, b) => seen.indexOf(a.key) - seen.indexOf(b.key))[0];
  }

  // Wrong choices beside `target`: words of other symbols (their look-alikes first on 困難),
  // none with the asked symbol in its first syllable, the same spelling, or a look-alike picture.
  function otherWords(target, n, level, rng) {
    const syms = [];
    if (level.extra === "alike") Array.from(ALIKE[target.sym] || "").forEach((other) => syms.push(other));
    shuffle(SYMBOLS.map((row) => row.sym), rng).forEach((other) => { if (!syms.includes(other)) syms.push(other); });
    const out = [];
    syms.forEach((other) => {
      if (out.length >= n || other === target.sym) return;
      const pick = shuffle(WORDS_OF[other] || [], rng).find((entry) => !firstHas(entry, target.sym)
        && entry.spell !== target.spell && entry.word !== target.word
        && [target].concat(out).every((shown) => !lookAlike(shown.pic, entry.pic)));
      if (pick) out.push(pick);
    });
    return out;
  }

  // 看注音選圖片 (sym2pic): the picture word's whole spelling is shown (TY: 注音要是完整的,
  // ㄊㄨˋ ㄗ˙ not just ㄊ), the child taps its picture. 簡單 also hears the word; 中等 and 困難
  // read it (再聽一次 says it).
  // 看圖片選注音 (pic2sym): a picture and its word are given, the child taps its whole
  // spelling among other words' spellings (TY: 看圖片選注音也是).
  // Each symbol has three picture words; recent (picture keys, oldest first) steers each
  // question to one the child has not had lately. Cards are picture keys.
  function modeSteps(round, rng, levelId, modeId, recent) {
    const level = levelOf(levelId);
    const mode = { id: modeId === "sym2pic" || modeId === "pic2sym" ? modeId : "mix" };
    if (mode.id === "mix") return mixedSteps(round, rng, level.id);
    const n = (PIC_CHOICES[level.id] || 3) - 1;
    return shuffle(round.syms, rng).map((sym) => {
      const target = pickWord(sym, rng, recent);
      return {
        type: mode.id,
        sym,
        key: target.key,
        word: target.word,
        pic: target.pic,
        spell: target.spell,
        quiet: mode.id === "sym2pic" && level.id > 1,
        cards: shuffle([target].concat(otherWords(target, n, level, rng)), rng).map((entry) => entry.key),
      };
    });
  }

  // TY (2026-12-21): 「注音的玩法，也改成random出題，不自己選玩法」. A round mixes every kind of
  // question the level allows: 簡單 meets each symbol, then one question each (選字卡 or
  // 看注音選圖片, both said aloud, since a 簡單 child cannot read spellings yet), then says each
  // alone; 中等 and 困難 ask two different questions for each symbol out of 選字卡, 聽詞語選注音,
  // 看注音選圖片 and 看圖片選注音, then say each alone. The kinds are dealt round-robin so each
  // comes up about as often, and the same symbol never comes twice in a row.
  const KINDS = { 1: ["find", "sym2pic"], 2: ["find", "spell", "sym2pic", "pic2sym"], 3: ["find", "spell", "sym2pic", "pic2sym"] };
  // 中等/困難: the question pairs of a round (3 看注音選圖片, 3 看圖片選注音, 1 選字卡, 1 聽詞語選注音).
  const MIX_PAIRS = [["sym2pic", "pic2sym"], ["sym2pic", "pic2sym"], ["sym2pic", "find"], ["pic2sym", "spell"]];

  function oneStep(type, sym, round, level, rng, recent) {
    if (type === "find") return { type, sym, cards: mixedCards(sym, round, level, rng) };
    if (type === "spell") return Object.assign({ type, sym, word: BY_SYM[sym].word }, spellChoices(sym, rng));
    const n = (PIC_CHOICES[level.id] || 3) - 1;
    const target = pickWord(sym, rng, recent);
    recent.push(target.key);
    return {
      type,
      sym,
      key: target.key,
      word: target.word,
      pic: target.pic,
      spell: target.spell,
      quiet: type === "sym2pic" && level.id > 1,
      cards: shuffle([target].concat(otherWords(target, n, level, rng)), rng).map((entry) => entry.key),
    };
  }

  // Put the steps in an order where no symbol follows itself (after `before`, the step ahead).
  function spread(list, rng, before) {
    const left = shuffle(list, rng);
    const out = [];
    let last = before ? before.sym : "";
    // The symbol with the most steps left goes first, so the last ones are never all the same.
    const count = (sym) => left.filter((step) => step.sym === sym).length;
    while (left.length) {
      const most = Math.max(...left.filter((step) => step.sym !== last).map((step) => count(step.sym)), 0);
      let at = left.findIndex((step) => step.sym !== last && count(step.sym) === most);
      if (at < 0) at = 0;
      const [step] = left.splice(at, 1);
      out.push(step);
      last = step.sym;
    }
    return out;
  }

  function randomSteps(round, rng, levelId, recent) {
    const level = levelOf(levelId);
    const seen = (Array.isArray(recent) ? recent : []).slice();
    const meet = level.meet ? round.syms.map((sym) => ({ type: "meet", sym })) : [];
    // Picture questions come up most (TY: 增加選圖片 或是 圖片選注音的出現率): 簡單 asks
    // three 看注音選圖片 and one 選字卡; 中等/困難 give each symbol two different questions,
    // six of the eight with pictures.
    const pairs = level.id === 1
      ? shuffle([["find"], ["sym2pic"], ["sym2pic"], ["sym2pic"]], rng)
      : shuffle(MIX_PAIRS.map((pair) => shuffle(pair, rng)), rng);
    const asked = [];
    shuffle(round.syms, rng).forEach((sym, index) => {
      pairs[index % pairs.length].forEach((type) => asked.push(oneStep(type, sym, round, level, rng, seen)));
    });
    const middle = spread(asked, rng, meet[meet.length - 1]);
    const say = spread(round.syms.map((sym) => ({ type: "say", sym })), rng, middle[middle.length - 1]);
    return meet.concat(middle, say);
  }

  // TY (2026-12-21): 「難度改成家長控制，預設是自動根據答題狀況升級難度」. In 自動, each round
  // counts the questions right on the first try (meeting a symbol does not count). Two rounds
  // in a row at a level with 80% or more move it up one; a round under 40% moves it down one,
  // so a child who is stuck is not left there.
  const AUTO_UP = 0.8;
  const AUTO_DOWN = 0.4;
  const AUTO_KEEP = 10;

  function roundScore(log, levelId) {
    const rows = (log || []).filter((row) => row && row.type !== "meet");
    return { level: levelOf(levelId).id, right: rows.filter((row) => row.own).length, total: rows.length };
  }

  function nextAutoLevel(current, rounds) {
    const level = levelOf(current).id;
    const list = Array.isArray(rounds) ? rounds : [];
    const rate = (row) => (row && row.total ? row.right / row.total : 0);
    const latest = list[list.length - 1];
    if (latest && latest.level === level && level > 1 && rate(latest) < AUTO_DOWN) return level - 1;
    const lastTwo = list.slice(-2);
    if (level < 3 && lastTwo.length === 2 && lastTwo.every((row) => row.level === level && rate(row) >= AUTO_UP)) return level + 1;
    return level;
  }

  function addRound(rounds, score) {
    return (Array.isArray(rounds) ? rounds : []).concat([score]).slice(-AUTO_KEEP);
  }

  // The picture keys a round showed as answers, added to the child's recent list (meta.zhuyinWords).
  const RECENT_WORDS = 200;
  function seenWords(recent, steps) {
    const out = (Array.isArray(recent) ? recent : []).filter((key) => WORDS_BY_KEY[key]);
    (steps || []).forEach((step) => {
      if (!step || !step.key) return;
      const at = out.indexOf(step.key);
      if (at >= 0) out.splice(at, 1);
      out.push(step.key);
    });
    return out.slice(-RECENT_WORDS);
  }

  // A tap in a picture question. Right: say the symbol with its picture word. Wrong: say it
  // again (or the word again); at showAt the right choice lights up with the symbol's line.
  function pickPic(step, tapped, wrongs, levelId) {
    const sym = step.key || step.sym;
    const showAt = levelOf(levelId).showAt;
    const word = step.word || BY_SYM[step.sym].word;
    if (step.type === "sym2pic") {
      if (tapped === sym) return { ok: true, lines: [LINES.right, word], coin: wrongs === 0, then: "next" };
      if (wrongs + 1 >= showAt) return { ok: false, lines: [word], hint: true, then: "wait" };
      return { ok: false, lines: [LINES.again, word], hint: false, then: "wait" };
    }
    if (tapped === sym) return { ok: true, lines: [LINES.right, word], coin: wrongs === 0, then: "next" };
    if (wrongs + 1 >= showAt) return { ok: false, lines: [LINES.spellHere], hint: true, then: "wait" };
    return { ok: false, lines: [LINES.again, word], hint: false, then: "wait" };
  }

  // What 再聽一次 says: the prompt, or for a quiet 看注音 question the word itself.
  function againLines(step) {
    if (!step) return [];
    if (step.type === "sym2pic") return [step.word || BY_SYM[step.sym].word];
    return stepPrompt(step);
  }

  // A tap on a spelling in 聽詞語，選注音: same steps as a card (named, then the right one shown).
  function pickSpell(step, tapped, wrongs, levelId) {
    const showAt = levelOf(levelId).showAt;
    if (tapped === step.right) {
      return { ok: true, lines: [LINES.right], coin: wrongs === 0, then: "next" };
    }
    if (wrongs + 1 >= showAt) return { ok: false, lines: [LINES.spellHere], hint: true, then: "wait" };
    return { ok: false, lines: [LINES.again, step.word], hint: false, then: "wait" };
  }

  function steps(group, rng, levelId) {
    if (!group) return [];
    const level = levelOf(levelId);
    const meet = level.meet ? group.syms.map((sym) => ({ type: "meet", sym })) : [];
    let findOrder = shuffle(group.syms, rng);
    let sayOrder = shuffle(group.syms, rng);
    // Never ask for the symbol that was just shown, right after it.
    if (level.meet && findOrder[0] === group.syms[group.syms.length - 1] && findOrder.length > 1) findOrder = findOrder.slice(1).concat(findOrder[0]);
    if (sayOrder[0] === findOrder[findOrder.length - 1] && sayOrder.length > 1) sayOrder = sayOrder.slice(1).concat(sayOrder[0]);
    const deck = group.syms.concat(extraCards(group, level, rng));
    const find = findOrder.map((sym) => ({ type: "find", sym, cards: shuffle(deck, rng) }));
    const say = sayOrder.map((sym) => ({ type: "say", sym }));
    return meet.concat(find, say);
  }

  // The words the pet says before the child's turn, and the lead line when a new part starts.
  function stepPrompt(step) {
    if (!step) return [];
    if (step.type === "meet") return [isThis(step.sym), keyLine(step.sym), repeatLine(step.sym)];
    if (step.type === "find") return [whereLine(step.sym)];
    if (step.type === "spell") return [step.word];
    if (step.type === "sym2pic") return step.quiet ? [] : [step.word || BY_SYM[step.sym].word];
    if (step.type === "pic2sym") return [step.word || BY_SYM[step.sym].word];
    return [LINES.sayAsk];
  }

  function partLead(prev, step) {
    if (!step) return "";
    if ((!prev || prev.type !== step.type) && step.type === "sym2pic") return LINES.startPic;
    if ((!prev || prev.type !== step.type) && step.type === "pic2sym") return LINES.startSym;
    if (!prev) return step.type === "meet" ? LINES.start : LINES.startFind;
    if (prev.type !== step.type && step.type === "find") return LINES.toFind;
    if (prev.type !== step.type && step.type === "say") return LINES.toSay;
    if (prev.type !== step.type && step.type === "spell") return LINES.toSpell;
    return "";
  }

  function strip(text) {
    return String(text || "")
      .normalize("NFKC")
      .replace(/[，。！？、,.!?\s~～「」"'“”‘’（）()・…—\-：:；;]/g, "");
  }

  // Heard the symbol's sound: the symbol itself, a same-sound character, the pinyin, or the
  // picture word (a child who says 「冰淇淋」 for ㄅ knows which one it is).
  const SHORT_ANSWER = 3;

  function judgeSay(sym, transcript, opts) {
    const row = BY_SYM[sym];
    const o = opts || {};
    const raw = typeof o.normalize === "function" ? o.normalize(transcript) : transcript;
    const heard = strip(raw);
    if (!row || !heard) return { level: heard ? "try" : "none", heard };
    const lower = heard.toLowerCase();
    const latin = lower.replace(/[^a-z]/g, "");
    // A same-sound character counts only in a short answer: in a whole sentence almost any
    // common character (是、的、一) could turn up by chance.
    const short = Array.from(heard).length <= SHORT_ANSWER;
    const got = heard.includes(sym)
      || (short && Array.from(row.sound).some((ch) => heard.includes(ch)))
      || heard.includes(row.word)
      || (latin && latin === row.py)
      || (latin && latin === `${row.py}${row.py}`);
    return { level: got ? "got-it" : "try", heard };
  }

  // What the pet says after a spoken answer.
  //   self: flow.selfPacedStep's answer (then advance / retry / wait, effort)
  //   attempts: misses so far on this step, this one included
  // then: "next" (go on by itself), "listen" (open the microphone again), "wait" (buttons)
  // own: the child said it before the pet said the symbol for them
  // pic: show the picture word under the symbol on the say step
  function respond(step, judged, attempts, self, levelId) {
    const level = levelOf(levelId);
    const sym = step.sym;
    const got = judged.level === "got-it";
    if (step.type === "meet") {
      if (got) return { lines: [LINES.gotMeet], then: "next", own: true };
      if (self.then === "advance") return { lines: [LINES.effort], then: "next", own: false };
      if (self.then === "wait") return { lines: [keyLine(sym)], then: "wait", own: false };
      return { lines: [LINES.again, repeatLine(sym)], then: "listen", own: false };
    }
    if (got) return { lines: [LINES.got], then: "next", own: attempts < 2, pic: true };
    if (self.then === "advance") return { lines: [isThis(sym), LINES.effort], then: "next", own: false, pic: true };
    if (self.then === "wait") return { lines: [isThis(sym), keyLine(sym)], then: "wait", own: false, pic: true };
    if (attempts <= 1 && !level.picHint) return { lines: [LINES.think], then: "listen", own: false, pic: false };
    if (attempts <= 1) return { lines: [hintLine(sym)], then: "listen", own: false, pic: true };
    return { lines: [isThis(sym), repeatLine(sym)], then: "listen", own: false, pic: true };
  }

  // A tap on a card in 聽注音，選字卡.
  //   wrongs: wrong taps on this step before this one
  // ok: this tap was right. hint: show the right card. coin: right on the first tap.
  function pick(step, tapped, wrongs, levelId) {
    const sym = step.sym;
    const showAt = levelOf(levelId).showAt;
    if (tapped === sym) {
      return { ok: true, lines: wrongs >= showAt ? [isThis(sym)] : [LINES.right, isThis(sym)], coin: wrongs === 0, then: "next" };
    }
    if (wrongs + 1 >= showAt) return { ok: false, lines: [isThis(tapped), hereLine(sym)], hint: true, then: "wait" };
    return { ok: false, lines: [isThis(tapped), findAgain(sym)], hint: false, then: "wait" };
  }

  // Stars at the end: one for each symbol the child said alone (say step) before the model.
  function stars(log, group) {
    const total = group ? group.syms.length : 0;
    // A picture round has nothing to say: its stars are the symbols found on the first tap.
    const rows = log || [];
    const kind = rows.some((row) => row.type === "say") ? ["say"] : ["sym2pic", "pic2sym"];
    const own = rows.filter((row) => kind.includes(row.type) && row.own).length;
    return { own: Math.min(own, total), total };
  }

  // Where a level's best stars are kept in the child's settings: 簡單 keeps meta.zhuyin, as
  // before levels existed, and the others their own box, so each level fills up on its own.
  function starsKey(levelId) {
    const id = levelOf(levelId).id;
    return id === 1 ? "zhuyin" : `zhuyin${id}`;
  }

  // Best stars per group, kept in the child's settings (meta.zhuyin).
  function bestStars(saved) {
    const out = {};
    const box = saved && typeof saved === "object" ? saved : {};
    GROUPS.forEach((group) => {
      const n = Number(box[group.id]);
      if (Number.isFinite(n) && n > 0) out[group.id] = Math.min(Math.floor(n), group.syms.length);
    });
    return out;
  }

  function withStars(saved, groupId, own) {
    const box = bestStars(saved);
    if (!GROUPS_BY_ID[groupId]) return box;
    if ((Number(own) || 0) > (box[groupId] || 0)) box[groupId] = Math.min(Number(own), GROUPS_BY_ID[groupId].syms.length);
    return box;
  }

  return {
    SYMBOLS,
    BY_SYM,
    GROUPS,
    GROUPS_BY_ID,
    LEVELS,
    ALIKE,
    ROUND,
    modeSteps,
    randomSteps,
    KINDS,
    roundScore,
    nextAutoLevel,
    addRound,
    MORE,
    WORDS,
    WORDS_BY_KEY,
    WORDS_OF,
    pickWord,
    lookAlike,
    seenWords,
    pickPic,
    againLines,
    pickRound,
    mixedSteps,
    SPELL,
    spellChoices,
    pickSpell,
    levelOf,
    starsKey,
    extraCards,
    LINES,
    lines,
    spoken,
    steps,
    stepPrompt,
    partLead,
    keyLine,
    isThis,
    repeatLine,
    judgeSay,
    respond,
    pick,
    stars,
    bestStars,
    withStars,
    shuffle,
  };
});
