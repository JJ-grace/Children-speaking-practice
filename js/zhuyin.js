(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zhuyin = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played) {
  // 認識注音: the child learns one small group of bopomofo symbols at a time.
  //   meet  聽一聽，跟我說   the pet shows a symbol with its picture word (ㄅ，冰淇淋的ㄅ) and
  //                          the child says the symbol after it
  //   find  聽注音，選字卡   the pet says a symbol, the child taps its card (no microphone)
  //   say   看注音，自己說   the child sees a symbol alone and says its sound
  //   trace 描注音           the child traces the symbol with a finger (js/trace.js); at 困難 (free) without being
  //                          shown the order, which is judged then (js/trace-judge.js)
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
  // 可以參考難發音的詞彙), then five more each (2026-12-22: 我想要更多、多加5個), then ten more
  // each (2026-12-22: 每個注音再增加10個圖), then up to twenty more each (2026-12-22: 再多做20個):
  // about 35 per symbol (fewer where drawable words a child knows run out: ㄖ 26, ㄦ 11). Then words from
  // 一年級首冊/一上 課本 (TY: 把單詞盡量放到注音題目中) and words the two dictionaries spell differently,
  // shown as 簡編本 has them (TY: 不一樣的用簡編本). Then the new words on his child's speech
  // therapist's ㄣ word sheet (TY: 增加單字). Then actions and colours from a 小一常用詞 list TY picked
  // from (顏色畫得出來吧). Then 媽媽、弟弟、妹妹、奶奶 as one family portrait with the asked person ringed
  // (TY: 加這 4 個). The symbol is in the first syllable of each, as
  // with the first word. Spellings of the third batch were looked up in 教育部 簡編本 (or 重編本
  // where 簡編本 lacks the word); words the two give differently were left out. pic: drawn in
  // the same 繪本風 by scripts/zhuyin_art_a.py … _x.py and _aa.py … _ap.py, _ba.py, _bb.py, _ca.py, _da.py, _db.py and _ea.py. Each word: [word, pic, spelling].
  const MORE = {
    ㄅ: [
      ["爸爸", "dad", "ㄅㄚˋ ㄅㄚ˙"], ["板擦", "board-eraser", "ㄅㄢˇ ㄘㄚ"], ["鼻子", "nose", "ㄅㄧˊ ㄗ˙"],
      ["斑馬", "zebra", "ㄅㄢ ㄇㄚˇ"], ["冰箱", "fridge", "ㄅㄧㄥ ㄒㄧㄤ"], ["餅乾", "cookie", "ㄅㄧㄥˇ ㄍㄢ"],
      ["布丁", "pudding", "ㄅㄨˋ ㄉㄧㄥ"],
      ["冰棒", "popsicle", "ㄅㄧㄥ ㄅㄤˋ"], ["鞭炮", "firecrackers", "ㄅㄧㄢ ㄆㄠˋ"], ["冰山", "iceberg", "ㄅㄧㄥ ㄕㄢ"],
      ["蝙蝠", "bat", "ㄅㄧㄢ ㄈㄨˊ"], ["保齡球", "bowling", "ㄅㄠˇ ㄌㄧㄥˊ ㄑㄧㄡˊ"], ["背心", "vest", "ㄅㄟˋ ㄒㄧㄣ"],
      ["冰塊", "ice-cubes", "ㄅㄧㄥ ㄎㄨㄞˋ"], ["筆筒", "pencil-cup", "ㄅㄧˇ ㄊㄨㄥˇ"], ["白雲", "white-cloud", "ㄅㄞˊ ㄩㄣˊ"],
      ["布偶", "puppet", "ㄅㄨˋ ㄡˇ"],
      ["爆米花", "popcorn", "ㄅㄠˋ ㄇㄧˇ ㄏㄨㄚ"], ["不倒翁", "roly-poly-toy", "ㄅㄨˋ ㄉㄠˇ ㄨㄥ"], ["壁虎", "gecko", "ㄅㄧˋ ㄏㄨˇ"],
      ["斑馬線", "crosswalk", "ㄅㄢ ㄇㄚˇ ㄒㄧㄢˋ"], ["報紙", "newspaper", "ㄅㄠˋ ㄓˇ"], ["冰屋", "igloo", "ㄅㄧㄥ ㄨ"],
      ["辮子", "braid", "ㄅㄧㄢˋ ㄗ˙"], ["抱枕", "throw-pillow", "ㄅㄠˋ ㄓㄣˇ"], ["捕蟲網", "bug-net", "ㄅㄨˇ ㄔㄨㄥˊ ㄨㄤˇ"],
      ["包裹", "parcel", "ㄅㄠ ㄍㄨㄛˇ"], ["簸箕", "dustpan", "ㄅㄛˋ ㄐㄧ"], ["冰柱", "icicles", "ㄅㄧㄥ ㄓㄨˋ"],
      ["便利商店", "convenience-store", "ㄅㄧㄢˋ ㄌㄧˋ ㄕㄤ ㄉㄧㄢˋ"], ["壁爐", "fireplace", "ㄅㄧˋ ㄌㄨˊ"], ["布袋戲", "glove-puppet-show", "ㄅㄨˋ ㄉㄞˋ ㄒㄧˋ"],
      ["筆袋", "pencil-case", "ㄅㄧˇ ㄉㄞˋ"], ["寶石", "gemstone", "ㄅㄠˇ ㄕˊ"], ["布告欄", "bulletin-board", "ㄅㄨˋ ㄍㄠˋ ㄌㄢˊ"],
      ["布袋", "cloth-sack", "ㄅㄨˋ ㄉㄞˋ"],
      ["薄荷", "mint", "ㄅㄛˋ ㄏㄜˊ"],
    ],
    ㄆ: [
      ["葡萄", "grapes", "ㄆㄨˊ ㄊㄠˊ"], ["螃蟹", "crab", "ㄆㄤˊ ㄒㄧㄝˋ"], ["披薩", "pizza", "ㄆㄧ ㄙㄚˋ"],
      ["瓢蟲", "ladybug", "ㄆㄧㄠˊ ㄔㄨㄥˊ"], ["盤子", "plate", "ㄆㄢˊ ㄗ˙"], ["泡泡", "bubbles", "ㄆㄠˋ ㄆㄠˋ"],
      ["皮球", "rubber-ball", "ㄆㄧˊ ㄑㄧㄡˊ"],
      ["泡麵", "instant-noodles", "ㄆㄠˋ ㄇㄧㄢˋ"], ["皮包", "handbag", "ㄆㄧˊ ㄅㄠ"], ["皮帶", "belt", "ㄆㄧˊ ㄉㄞˋ"],
      ["瓶子", "bottle", "ㄆㄧㄥˊ ㄗ˙"], ["噴水池", "fountain", "ㄆㄣ ㄕㄨㄟˇ ㄔˊ"], ["拼圖", "jigsaw", "ㄆㄧㄣ ㄊㄨˊ"],
      ["乒乓球", "ping-pong", "ㄆㄧㄥ ㄆㄤ ㄑㄧㄡˊ"], ["披風", "cape", "ㄆㄧ ㄈㄥ"], ["蒲公英", "dandelion", "ㄆㄨˊ ㄍㄨㄥ ㄧㄥ"],
      ["平底鍋", "frying-pan", "ㄆㄧㄥˊ ㄉㄧˇ ㄍㄨㄛ"],
      ["瀑布", "waterfall", "ㄆㄨˋ ㄅㄨˋ"], ["撲滿", "piggy-bank", "ㄆㄨ ㄇㄢˇ"], ["碰碰車", "bumper-car", "ㄆㄥˋ ㄆㄥˋ ㄔㄜ"],
      ["泡泡糖", "bubble-gum", "ㄆㄠˋ ㄆㄠˋ ㄊㄤˊ"], ["泡芙", "cream-puff", "ㄆㄠˋ ㄈㄨˊ"], ["噴壺", "watering-can", "ㄆㄣ ㄏㄨˊ"],
      ["耙子", "rake", "ㄆㄚˊ ㄗ˙"], ["皮蛋", "century-egg", "ㄆㄧˊ ㄉㄢˋ"], ["跑道", "running-track", "ㄆㄠˇ ㄉㄠˋ"],
      ["派出所", "police-station", "ㄆㄞˋ ㄔㄨ ㄙㄨㄛˇ"], ["噴霧器", "spray-bottle", "ㄆㄣ ㄨˋ ㄑㄧˋ"], ["葡萄柚", "grapefruit", "ㄆㄨˊ ㄊㄠˊ ㄧㄡˋ"],
      ["排骨", "pork-ribs", "ㄆㄞˊ ㄍㄨˇ"], ["皮尺", "tape-measure", "ㄆㄧˊ ㄔˇ"], ["平衡木", "balance-beam", "ㄆㄧㄥˊ ㄏㄥˊ ㄇㄨˋ"],
      ["泡菜", "kimchi", "ㄆㄠˋ ㄘㄞˋ"], ["平交道", "railway-crossing", "ㄆㄧㄥˊ ㄐㄧㄠ ㄉㄠˋ"], ["蒲扇", "palm-leaf-fan", "ㄆㄨˊ ㄕㄢˋ"],
      ["皮影戲", "shadow-puppets", "ㄆㄧˊ ㄧㄥˇ ㄒㄧˋ"],
      ["屁股", "bottom", "ㄆㄧˋ ㄍㄨˇ"],
      ["爬山", "hiking", "ㄆㄚˊ ㄕㄢ"],
    ],
    ㄇ: [
      ["帽子", "hat", "ㄇㄠˋ ㄗ˙"], ["蜜蜂", "bee", "ㄇㄧˋ ㄈㄥ"], ["麥克風", "microphone", "ㄇㄞˋ ㄎㄜˋ ㄈㄥ"],
      ["毛巾", "towel", "ㄇㄠˊ ㄐㄧㄣ"], ["麵包", "bread", "ㄇㄧㄢˋ ㄅㄠ"], ["毛毛蟲", "caterpillar", "ㄇㄠˊ ㄇㄠˊ ㄔㄨㄥˊ"],
      ["棉花糖", "cotton-candy", "ㄇㄧㄢˊ ㄏㄨㄚ ㄊㄤˊ"],
      ["馬桶", "toilet", "ㄇㄚˇ ㄊㄨㄥˇ"], ["木馬", "rocking-horse", "ㄇㄨˋ ㄇㄚˇ"], ["螞蟻", "ant", "ㄇㄚˇ ㄧˇ"],
      ["芒果", "mango", "ㄇㄤˊ ㄍㄨㄛˇ"], ["麻雀", "sparrow", "ㄇㄚˊ ㄑㄩㄝˋ"], ["毛衣", "sweater", "ㄇㄠˊ ㄧ"],
      ["迷宮", "maze", "ㄇㄧˊ ㄍㄨㄥ"], ["毛筆", "writing-brush", "ㄇㄠˊ ㄅㄧˇ"], ["眉毛", "eyebrows", "ㄇㄟˊ ㄇㄠˊ"],
      ["麵條", "noodles", "ㄇㄧㄢˋ ㄊㄧㄠˊ"],
      ["饅頭", "steamed-bun", "ㄇㄢˊ ㄊㄡ˙"], ["摩天輪", "ferris-wheel", "ㄇㄛˊ ㄊㄧㄢ ㄌㄨㄣˊ"], ["馬鈴薯", "potato", "ㄇㄚˇ ㄌㄧㄥˊ ㄕㄨˇ"],
      ["木瓜", "papaya", "ㄇㄨˋ ㄍㄨㄚ"], ["魔術師", "magician", "ㄇㄛˊ ㄕㄨˋ ㄕ"], ["馬車", "horse-carriage", "ㄇㄚˇ ㄔㄜ"],
      ["面具", "party-mask", "ㄇㄧㄢˋ ㄐㄩˋ"], ["木頭", "wood-logs", "ㄇㄨˋ ㄊㄡ˙"], ["拇指", "thumb", "ㄇㄨˇ ㄓˇ"],
      ["毛線", "yarn", "ㄇㄠˊ ㄒㄧㄢˋ"], ["麻糬", "mochi", "ㄇㄚˊ ㄕㄨˇ"], ["木琴", "xylophone", "ㄇㄨˋ ㄑㄧㄣˊ"],
      ["木屐", "wooden-clogs", "ㄇㄨˋ ㄐㄧ"], ["馬卡龍", "macaron", "ㄇㄚˇ ㄎㄚˇ ㄌㄨㄥˊ"], ["麵粉", "flour", "ㄇㄧㄢˋ ㄈㄣˇ"],
      ["麵團", "dough", "ㄇㄧㄢˋ ㄊㄨㄢˊ"], ["明信片", "postcard", "ㄇㄧㄥˊ ㄒㄧㄣˋ ㄆㄧㄢˋ"], ["牡蠣", "oyster", "ㄇㄨˇ ㄌㄧˋ"],
      ["牡丹", "peony", "ㄇㄨˇ ㄉㄢ"],
      ["玫瑰", "rose", "ㄇㄟˊ ㄍㄨㄟ"],
      ["媽媽", "family-mom", "ㄇㄚ ㄇㄚ˙"],
    ],
    ㄈ: [
      ["鳳梨", "pineapple", "ㄈㄥˋ ㄌㄧˊ"], ["風箏", "kite", "ㄈㄥ ㄓㄥ"], ["番茄", "tomato", "ㄈㄢ ㄑㄧㄝˊ"],
      ["蜂蜜", "honey", "ㄈㄥ ㄇㄧˋ"], ["飯糰", "rice-ball", "ㄈㄢˋ ㄊㄨㄢˊ"], ["風車", "windmill", "ㄈㄥ ㄔㄜ"],
      ["飛盤", "frisbee", "ㄈㄟ ㄆㄢˊ"],
      ["粉筆", "chalk", "ㄈㄣˇ ㄅㄧˇ"], ["蜂巢", "beehive", "ㄈㄥ ㄔㄠˊ"], ["飛碟", "ufo", "ㄈㄟ ㄉㄧㄝˊ"],
      ["風鈴", "wind-chime", "ㄈㄥ ㄌㄧㄥˊ"], ["斧頭", "axe", "ㄈㄨˇ ㄊㄡ˙"], ["番薯", "sweet-potato", "ㄈㄢ ㄕㄨˇ"],
      ["飛鏢", "darts", "ㄈㄟ ㄅㄧㄠ"], ["肥皂", "soap", "ㄈㄟˊ ㄗㄠˋ"], ["髮夾", "hair-clip", "ㄈㄚˇ ㄐㄧㄚˊ"],
      ["番茄醬", "ketchup", "ㄈㄢ ㄑㄧㄝˊ ㄐㄧㄤˋ"],
      ["方向盤", "steering-wheel", "ㄈㄤ ㄒㄧㄤˋ ㄆㄢˊ"], ["放大鏡", "magnifying-glass", "ㄈㄤˋ ㄉㄚˋ ㄐㄧㄥˋ"], ["販賣機", "vending-machine", "ㄈㄢˋ ㄇㄞˋ ㄐㄧ"],
      ["鳳凰", "phoenix", "ㄈㄥˋ ㄏㄨㄤˊ"], ["服務生", "waiter", "ㄈㄨˊ ㄨˋ ㄕㄥ"], ["粉圓", "tapioca-pearls", "ㄈㄣˇ ㄩㄢˊ"],
      ["方糖", "sugar-cube", "ㄈㄤ ㄊㄤˊ"], ["縫紉機", "sewing-machine", "ㄈㄥˊ ㄖㄣˋ ㄐㄧ"], ["飛魚", "flying-fish", "ㄈㄟ ㄩˊ"],
      ["飛鼠", "flying-squirrel", "ㄈㄟ ㄕㄨˇ"], ["蜂鳥", "hummingbird", "ㄈㄥ ㄋㄧㄠˇ"], ["風琴", "accordion", "ㄈㄥ ㄑㄧㄣˊ"],
      ["浮標", "buoy", "ㄈㄨˊ ㄅㄧㄠ"], ["飛船", "airship", "ㄈㄟ ㄔㄨㄢˊ"], ["楓樹", "maple-tree", "ㄈㄥ ㄕㄨˋ"],
      ["飯店", "hotel", "ㄈㄢˋ ㄉㄧㄢˋ"], ["帆布袋", "canvas-tote", "ㄈㄢˊ ㄅㄨˋ ㄉㄞˋ"], ["法官", "judge", "ㄈㄚˇ ㄍㄨㄢ"],
      ["福利社", "school-shop", "ㄈㄨˊ ㄌㄧˋ ㄕㄜˋ"],
    ],
    ㄉ: [
      ["蛋糕", "cake", "ㄉㄢˋ ㄍㄠ"], ["地球", "earth", "ㄉㄧˋ ㄑㄧㄡˊ"], ["電視", "tv", "ㄉㄧㄢˋ ㄕˋ"],
      ["袋鼠", "kangaroo", "ㄉㄞˋ ㄕㄨˇ"], ["電話", "telephone", "ㄉㄧㄢˋ ㄏㄨㄚˋ"], ["燈籠", "lantern", "ㄉㄥ ㄌㄨㄥˊ"],
      ["獨角獸", "unicorn", "ㄉㄨˊ ㄐㄧㄠˇ ㄕㄡˋ"],
      ["地圖", "map", "ㄉㄧˋ ㄊㄨˊ"], ["燈泡", "light-bulb", "ㄉㄥ ㄆㄠˋ"], ["釣魚竿", "fishing-rod", "ㄉㄧㄠˋ ㄩˊ ㄍㄢ"],
      ["電梯", "elevator", "ㄉㄧㄢˋ ㄊㄧ"], ["電池", "battery", "ㄉㄧㄢˋ ㄔˊ"], ["電風扇", "electric-fan", "ㄉㄧㄢˋ ㄈㄥ ㄕㄢˋ"],
      ["獨木舟", "canoe", "ㄉㄨˊ ㄇㄨˋ ㄓㄡ"], ["刀子", "knife", "ㄉㄠ ㄗ˙"], ["盾牌", "shield", "ㄉㄨㄣˋ ㄆㄞˊ"],
      ["單槓", "monkey-bar", "ㄉㄢ ㄍㄤˋ"],
      ["大猩猩", "gorilla", "ㄉㄚˋ ㄒㄧㄥ ㄒㄧㄥ˙"], ["笛子", "flute", "ㄉㄧˊ ㄗ˙"], ["彈珠", "marbles", "ㄉㄢˋ ㄓㄨ"],
      ["電鍋", "rice-cooker", "ㄉㄧㄢˋ ㄍㄨㄛ"], ["吊床", "hammock", "ㄉㄧㄠˋ ㄔㄨㄤˊ"], ["動物園", "zoo", "ㄉㄨㄥˋ ㄨˋ ㄩㄢˊ"],
      ["豆花", "douhua", "ㄉㄡˋ ㄏㄨㄚ"], ["蛋餅", "egg-crepe", "ㄉㄢˋ ㄅㄧㄥˇ"], ["導盲犬", "guide-dog", "ㄉㄠˇ ㄇㄤˊ ㄑㄩㄢˇ"],
      ["吊橋", "suspension-bridge", "ㄉㄧㄠˋ ㄑㄧㄠˊ"], ["地毯", "rug", "ㄉㄧˋ ㄊㄢˇ"], ["吊燈", "chandelier", "ㄉㄧㄠˋ ㄉㄥ"],
      ["打氣筒", "air-pump", "ㄉㄚˇ ㄑㄧˋ ㄊㄨㄥˇ"], ["肚臍", "belly-button", "ㄉㄨˋ ㄑㄧˊ"], ["電線桿", "utility-pole", "ㄉㄧㄢˋ ㄒㄧㄢˋ ㄍㄢˇ"],
      ["杜鵑花", "azalea", "ㄉㄨˋ ㄐㄩㄢ ㄏㄨㄚ"], ["打字機", "typewriter", "ㄉㄚˇ ㄗˋ ㄐㄧ"], ["緞帶", "ribbon", "ㄉㄨㄢˋ ㄉㄞˋ"],
      ["電扶梯", "escalator", "ㄉㄧㄢˋ ㄈㄨˊ ㄊㄧ"],
      ["弟弟", "family-little-brother", "ㄉㄧˋ ㄉㄧ˙"],
    ],
    ㄊ: [
      ["湯匙", "spoon", "ㄊㄤ ㄔˊ"], ["吐司", "toast", "ㄊㄨˇ ㄙ"], ["太陽", "sun", "ㄊㄞˋ ㄧㄤˊ"],
      ["拖鞋", "slippers", "ㄊㄨㄛ ㄒㄧㄝˊ"], ["甜甜圈", "donut", "ㄊㄧㄢˊ ㄊㄧㄢˊ ㄑㄩㄢ"], ["天鵝", "swan", "ㄊㄧㄢ ㄜˊ"],
      ["梯子", "ladder", "ㄊㄧ ㄗ˙"],
      ["頭盔", "bike-helmet", "ㄊㄡˊ ㄎㄨㄟ"], ["天使", "angel", "ㄊㄧㄢ ㄕˇ"], ["湯圓", "tangyuan", "ㄊㄤ ㄩㄢˊ"],
      ["跳繩", "jump-rope", "ㄊㄧㄠˋ ㄕㄥˊ"], ["推車", "shopping-cart", "ㄊㄨㄟ ㄔㄜ"], ["鴕鳥", "ostrich", "ㄊㄨㄛˊ ㄋㄧㄠˇ"],
      ["拖拉機", "tractor", "ㄊㄨㄛ ㄌㄚ ㄐㄧ"], ["頭髮", "hair", "ㄊㄡˊ ㄈㄚˇ"], ["桃花", "peach-blossom", "ㄊㄠˊ ㄏㄨㄚ"],
      ["跳棋", "chinese-checkers", "ㄊㄧㄠˋ ㄑㄧˊ"],
      ["骰子", "dice", "ㄊㄡˊ ㄗ˙"], ["天竺鼠", "guinea-pig", "ㄊㄧㄢ ㄓㄨˊ ㄕㄨˇ"], ["推土機", "bulldozer", "ㄊㄨㄟ ㄊㄨˇ ㄐㄧ"],
      ["彈簧", "spring", "ㄊㄢˊ ㄏㄨㄤˊ"], ["調色盤", "palette", "ㄊㄧㄠˊ ㄙㄜˋ ㄆㄢˊ"], ["圖書館", "library", "ㄊㄨˊ ㄕㄨ ㄍㄨㄢˇ"],
      ["土撥鼠", "groundhog", "ㄊㄨˇ ㄅㄛ ㄕㄨˇ"], ["頭巾", "headscarf", "ㄊㄡˊ ㄐㄧㄣ"], ["頭燈", "headlamp", "ㄊㄡˊ ㄉㄥ"],
      ["圖釘", "thumbtack", "ㄊㄨˊ ㄉㄧㄥ"], ["天平", "balance-scale", "ㄊㄧㄢ ㄆㄧㄥˊ"], ["體重計", "bathroom-scale", "ㄊㄧˇ ㄓㄨㄥˋ ㄐㄧˋ"],
      ["通心粉", "macaroni", "ㄊㄨㄥ ㄒㄧㄣ ㄈㄣˇ"], ["天橋", "footbridge", "ㄊㄧㄢ ㄑㄧㄠˊ"], ["天線", "antenna", "ㄊㄧㄢ ㄒㄧㄢˋ"],
      ["亭子", "pavilion", "ㄊㄧㄥˊ ㄗ˙"], ["甜不辣", "tempura-fishcake", "ㄊㄧㄢˊ ㄅㄨˋ ㄌㄚˋ"], ["投手", "pitcher", "ㄊㄡˊ ㄕㄡˇ"],
      ["天牛", "longhorn-beetle", "ㄊㄧㄢ ㄋㄧㄡˊ"],
      ["彈塗魚", "mudskipper", "ㄊㄢˊ ㄊㄨˊ ㄩˊ"],
    ],
    ㄋ: [
      ["南瓜", "pumpkin", "ㄋㄢˊ ㄍㄨㄚ"], ["檸檬", "lemon", "ㄋㄧㄥˊ ㄇㄥˊ"], ["鬧鐘", "alarm-clock", "ㄋㄠˋ ㄓㄨㄥ"],
      ["奶瓶", "baby-bottle", "ㄋㄞˇ ㄆㄧㄥˊ"], ["女孩", "girl", "ㄋㄩˇ ㄏㄞˊ"], ["男孩", "boy", "ㄋㄢˊ ㄏㄞˊ"],
      ["尿布", "diaper", "ㄋㄧㄠˋ ㄅㄨˋ"],
      ["鳥巢", "bird-nest", "ㄋㄧㄠˇ ㄔㄠˊ"], ["鳥籠", "birdcage", "ㄋㄧㄠˇ ㄌㄨㄥˊ"], ["年糕", "nian-gao", "ㄋㄧㄢˊ ㄍㄠ"],
      ["牛排", "steak", "ㄋㄧㄡˊ ㄆㄞˊ"], ["黏土", "clay", "ㄋㄧㄢˊ ㄊㄨˇ"], ["農夫", "farmer", "ㄋㄨㄥˊ ㄈㄨ"],
      ["奶油", "butter", "ㄋㄞˇ ㄧㄡˊ"], ["牛角", "horn", "ㄋㄧㄡˊ ㄐㄧㄠˇ"], ["泥巴", "mud", "ㄋㄧˊ ㄅㄚ"],
      ["奶茶", "milk-tea", "ㄋㄞˇ ㄔㄚˊ"],
      ["奶嘴", "pacifier", "ㄋㄞˇ ㄗㄨㄟˇ"], ["暖爐", "space-heater", "ㄋㄨㄢˇ ㄌㄨˊ"], ["女王", "queen", "ㄋㄩˇ ㄨㄤˊ"],
      ["奶粉", "formula-milk", "ㄋㄞˇ ㄈㄣˇ"], ["霓虹燈", "neon-sign", "ㄋㄧˊ ㄏㄨㄥˊ ㄉㄥ"], ["牛車", "ox-cart", "ㄋㄧㄡˊ ㄔㄜ"],
      ["奶昔", "milkshake", "ㄋㄞˇ ㄒㄧˊ"], ["年夜飯", "new-year-dinner", "ㄋㄧㄢˊ ㄧㄝˋ ㄈㄢˋ"], ["農田", "farm-field", "ㄋㄨㄥˊ ㄊㄧㄢˊ"],
      ["濃湯", "corn-soup", "ㄋㄨㄥˊ ㄊㄤ"], ["糯米", "sticky-rice", "ㄋㄨㄛˋ ㄇㄧˇ"], ["牛舌餅", "ox-tongue-pastry", "ㄋㄧㄡˊ ㄕㄜˊ ㄅㄧㄥˇ"],
      ["牛蒡", "burdock", "ㄋㄧㄡˊ ㄅㄤˋ"], ["捏麵人", "dough-figurine", "ㄋㄧㄝ ㄇㄧㄢˋ ㄖㄣˊ"],
      ["泥鰍", "loach", "ㄋㄧˊ ㄑㄧㄡ"], ["農場", "farm", "ㄋㄨㄥˊ ㄔㄤˇ"], ["牛仔褲", "jeans", "ㄋㄧㄡˊ ㄗㄞˇ ㄎㄨˋ"],
      ["奶奶", "family-grandma", "ㄋㄞˇ ㄋㄞ˙"],
    ],
    ㄌ: [
      ["蠟燭", "candle", "ㄌㄚˋ ㄓㄨˊ"], ["老鼠", "mouse", "ㄌㄠˇ ㄕㄨˇ"], ["籃子", "basket", "ㄌㄢˊ ㄗ˙"],
      ["辣椒", "chili", "ㄌㄚˋ ㄐㄧㄠ"], ["梨子", "pear", "ㄌㄧˊ ㄗ˙"], ["龍", "dragon", "ㄌㄨㄥˊ"],
      ["鹿", "deer", "ㄌㄨˋ"],
      ["輪椅", "wheelchair", "ㄌㄨㄣˊ ㄧˇ"], ["老鷹", "eagle", "ㄌㄠˇ ㄧㄥ"], ["臉盆", "washbasin", "ㄌㄧㄢˇ ㄆㄣˊ"],
      ["鈴鼓", "tambourine", "ㄌㄧㄥˊ ㄍㄨˇ"], ["蓮霧", "wax-apple", "ㄌㄧㄢˊ ㄨˋ"], ["荔枝", "lychee", "ㄌㄧˋ ㄓ"],
      ["榴槤", "durian", "ㄌㄧㄡˊ ㄌㄧㄢˊ"], ["鯉魚", "carp", "ㄌㄧˇ ㄩˊ"], ["禮物", "gift", "ㄌㄧˇ ㄨˋ"],
      ["龍蝦", "lobster", "ㄌㄨㄥˊ ㄒㄧㄚ"],
      ["流星", "shooting-star", "ㄌㄧㄡˊ ㄒㄧㄥ"], ["溜冰鞋", "roller-skates", "ㄌㄧㄡ ㄅㄧㄥ ㄒㄧㄝˊ"], ["路燈", "street-lamp", "ㄌㄨˋ ㄉㄥ"],
      ["驢子", "donkey", "ㄌㄩˊ ㄗ˙"], ["酪梨", "avocado", "ㄌㄨㄛˋ ㄌㄧˊ"], ["纜車", "cable-car", "ㄌㄢˇ ㄔㄜ"],
      ["領帶", "necktie", "ㄌㄧㄥˇ ㄉㄞˋ"], ["龍捲風", "tornado", "ㄌㄨㄥˊ ㄐㄩㄢˇ ㄈㄥ"], ["老師", "teacher", "ㄌㄠˇ ㄕ"],
      ["栗子", "chestnut", "ㄌㄧˋ ㄗ˙"], ["滷蛋", "braised-egg", "ㄌㄨˇ ㄉㄢˋ"], ["蓮蓬頭", "shower-head", "ㄌㄧㄢˊ ㄆㄥ˙ ㄊㄡˊ"],
      ["鋁箔包", "juice-box", "ㄌㄩˇ ㄅㄛˊ ㄅㄠ"], ["蘆筍", "asparagus", "ㄌㄨˊ ㄙㄨㄣˇ"], ["螺絲起子", "screwdriver", "ㄌㄨㄛˊ ㄙ ㄑㄧˇ ㄗ˙"],
      ["錄音機", "tape-recorder", "ㄌㄨˋ ㄧㄣ ㄐㄧ"], ["羚羊", "antelope", "ㄌㄧㄥˊ ㄧㄤˊ"], ["李子", "plum", "ㄌㄧˇ ㄗ˙"],
      ["蘆葦", "reeds", "ㄌㄨˊ ㄨㄟˇ"],
      ["藍色", "color-blue", "ㄌㄢˊ ㄙㄜˋ"],
    ],
    ㄍ: [
      ["鼓", "drum", "ㄍㄨˇ"], ["公車", "bus", "ㄍㄨㄥ ㄔㄜ"], ["鍋子", "pot", "ㄍㄨㄛ ㄗ˙"],
      ["骨頭", "bone", "ㄍㄨˊ ㄊㄡ˙"], ["果汁", "juice", "ㄍㄨㄛˇ ㄓ"], ["高麗菜", "cabbage", "ㄍㄠ ㄌㄧˋ ㄘㄞˋ"],
      // 蝸 is read ㄍㄨㄚ in Taiwan (TY: 是ㄍㄨㄚ牛), so 蝸牛 is a ㄍ word, not a ㄨ one.
      ["蝸牛", "snail", "ㄍㄨㄚ ㄋㄧㄡˊ"],
      ["罐頭", "can", "ㄍㄨㄢˋ ㄊㄡ˙"],
      ["狗屋", "doghouse", "ㄍㄡˇ ㄨ"], ["果凍", "jelly", "ㄍㄨㄛˇ ㄉㄨㄥˋ"], ["鍋鏟", "spatula", "ㄍㄨㄛ ㄔㄢˇ"],
      ["高跟鞋", "high-heels", "ㄍㄠ ㄍㄣ ㄒㄧㄝˊ"], ["櫃子", "cabinet", "ㄍㄨㄟˋ ㄗ˙"], ["鍋貼", "potstickers", "ㄍㄨㄛ ㄊㄧㄝ"],
      ["掛鐘", "wall-clock", "ㄍㄨㄚˋ ㄓㄨㄥ"], ["橄欖", "olive", "ㄍㄢˇ ㄌㄢˇ"], ["鉤子", "hook", "ㄍㄡ ㄗ˙"],
      ["古箏", "guzheng", "ㄍㄨˇ ㄓㄥ"],
      ["怪手", "excavator", "ㄍㄨㄞˋ ㄕㄡˇ"], ["國王", "king", "ㄍㄨㄛˊ ㄨㄤˊ"], ["高鐵", "bullet-train", "ㄍㄠ ㄊㄧㄝˇ"],
      ["骨牌", "dominoes", "ㄍㄨˇ ㄆㄞˊ"], ["高爾夫球", "golf-ball", "ㄍㄠ ㄦˇ ㄈㄨ ㄑㄧㄡˊ"], ["光碟", "cd", "ㄍㄨㄤ ㄉㄧㄝˊ"],
      ["光頭", "bald-head", "ㄍㄨㄤ ㄊㄡˊ"], ["槓鈴", "barbell", "ㄍㄤˋ ㄌㄧㄥˊ"], ["工人", "worker", "ㄍㄨㄥ ㄖㄣˊ"],
      ["工廠", "factory", "ㄍㄨㄥ ㄔㄤˇ"], ["果汁機", "blender", "ㄍㄨㄛˇ ㄓ ㄐㄧ"], ["鍋蓋", "pot-lid", "ㄍㄨㄛ ㄍㄞˋ"],
      ["瓜子", "melon-seeds", "ㄍㄨㄚ ㄗˇ"], ["棍子", "stick", "ㄍㄨㄣˋ ㄗ˙"], ["滾筒", "paint-roller", "ㄍㄨㄣˇ ㄊㄨㄥˇ"],
      ["公園", "park", "ㄍㄨㄥ ㄩㄢˊ"], ["穀倉", "barn", "ㄍㄨˇ ㄘㄤ"], ["枸杞", "goji", "ㄍㄡˇ ㄑㄧˇ"],
      ["工具", "toolbox", "ㄍㄨㄥ ㄐㄩˋ"],
    ],
    ㄎ: [
      ["褲子", "pants", "ㄎㄨˋ ㄗ˙"], ["卡車", "truck", "ㄎㄚˇ ㄔㄜ"], ["孔雀", "peacock", "ㄎㄨㄥˇ ㄑㄩㄝˋ"],
      ["扣子", "button", "ㄎㄡˋ ㄗ˙"], ["烤箱", "oven", "ㄎㄠˇ ㄒㄧㄤ"], ["口罩", "mask", "ㄎㄡˇ ㄓㄠˋ"],
      ["卡片", "card", "ㄎㄚˇ ㄆㄧㄢˋ"],
      ["口紅", "lipstick", "ㄎㄡˇ ㄏㄨㄥˊ"], ["咖啡", "coffee", "ㄎㄚ ㄈㄟ"], ["苦瓜", "bitter-melon", "ㄎㄨˇ ㄍㄨㄚ"],
      ["烤肉", "bbq", "ㄎㄠˇ ㄖㄡˋ"], ["口袋", "pocket", "ㄎㄡˇ ㄉㄞˋ"], ["礦泉水", "water-bottle", "ㄎㄨㄤˋ ㄑㄩㄢˊ ㄕㄨㄟˇ"],
      ["課本", "textbook", "ㄎㄜˋ ㄅㄣˇ"], ["孔明燈", "sky-lantern", "ㄎㄨㄥˇ ㄇㄧㄥˊ ㄉㄥ"], ["開心果", "pistachio", "ㄎㄞ ㄒㄧㄣ ㄍㄨㄛˇ"],
      ["空心菜", "water-spinach", "ㄎㄨㄥ ㄒㄧㄣ ㄘㄞˋ"],
      ["咖哩", "curry", "ㄎㄚ ㄌㄧˇ"], ["烤麵包機", "toaster", "ㄎㄠˇ ㄇㄧㄢˋ ㄅㄠ ㄐㄧ"], ["口香糖", "chewing-gum", "ㄎㄡˇ ㄒㄧㄤ ㄊㄤˊ"],
      ["烤鴨", "roast-duck", "ㄎㄠˇ ㄧㄚ"], ["科學家", "scientist", "ㄎㄜ ㄒㄩㄝˊ ㄐㄧㄚ"], ["開關", "light-switch", "ㄎㄞ ㄍㄨㄢ"],
      ["口風琴", "melodica", "ㄎㄡˇ ㄈㄥ ㄑㄧㄣˊ"], ["盔甲", "armor", "ㄎㄨㄟ ㄐㄧㄚˇ"], ["考卷", "test-paper", "ㄎㄠˇ ㄐㄩㄢˋ"],
      ["擴音器", "megaphone", "ㄎㄨㄛˋ ㄧㄣ ㄑㄧˋ"], ["開飲機", "water-dispenser", "ㄎㄞ ㄧㄣˇ ㄐㄧ"], ["開罐器", "can-opener", "ㄎㄞ ㄍㄨㄢˋ ㄑㄧˋ"],
      ["快遞", "courier", "ㄎㄨㄞˋ ㄉㄧˋ"], ["康乃馨", "carnation", "ㄎㄤ ㄋㄞˇ ㄒㄧㄣ"], ["快艇", "speedboat", "ㄎㄨㄞˋ ㄊㄧㄥˇ"],
      ["烤雞", "roast-chicken", "ㄎㄠˇ ㄐㄧ"], ["昆蟲", "insects", "ㄎㄨㄣ ㄔㄨㄥˊ"],
      ["哭泣", "crying", "ㄎㄨ ㄑㄧˋ"],
    ],
    ㄏ: [
      ["蝴蝶", "butterfly", "ㄏㄨˊ ㄉㄧㄝˊ"], ["花", "flower", "ㄏㄨㄚ"], ["河馬", "hippo", "ㄏㄜˊ ㄇㄚˇ"],
      ["紅蘿蔔", "carrot", "ㄏㄨㄥˊ ㄌㄨㄛˊ ㄅㄛ˙"], ["火車", "train", "ㄏㄨㄛˇ ㄔㄜ"], ["海豚", "dolphin", "ㄏㄞˇ ㄊㄨㄣˊ"],
      ["漢堡", "hamburger", "ㄏㄢˋ ㄅㄠˇ"],
      ["火箭", "rocket", "ㄏㄨㄛˇ ㄐㄧㄢˋ"], ["火山", "volcano", "ㄏㄨㄛˇ ㄕㄢ"], ["花生", "peanut", "ㄏㄨㄚ ㄕㄥ"],
      ["紅綠燈", "traffic-light", "ㄏㄨㄥˊ ㄌㄩˋ ㄉㄥ"], ["紅包", "red-envelope", "ㄏㄨㄥˊ ㄅㄠ"], ["滑板", "skateboard", "ㄏㄨㄚˊ ㄅㄢˇ"],
      ["海馬", "seahorse", "ㄏㄞˇ ㄇㄚˇ"], ["河豚", "pufferfish", "ㄏㄜˊ ㄊㄨㄣˊ"], ["花瓶", "vase", "ㄏㄨㄚ ㄆㄧㄥˊ"],
      ["蝴蝶結", "bow", "ㄏㄨˊ ㄉㄧㄝˊ ㄐㄧㄝˊ"],
      ["鬍子", "beard", "ㄏㄨˊ ㄗ˙"], ["海龜", "sea-turtle", "ㄏㄞˇ ㄍㄨㄟ"], ["火雞", "turkey", "ㄏㄨㄛˇ ㄐㄧ"],
      ["花椰菜", "cauliflower", "ㄏㄨㄚ ㄧㄝˊ ㄘㄞˋ"], ["海綿", "sponge", "ㄏㄞˇ ㄇㄧㄢˊ"], ["海盜", "pirate", "ㄏㄞˇ ㄉㄠˋ"],
      ["護士", "nurse", "ㄏㄨˋ ㄕˋ"], ["畫家", "painter", "ㄏㄨㄚˋ ㄐㄧㄚ"], ["滑雪", "skiing", "ㄏㄨㄚˊ ㄒㄩㄝˇ"],
      ["海螺", "conch", "ㄏㄞˇ ㄌㄨㄛˊ"], ["花園", "garden", "ㄏㄨㄚ ㄩㄢˊ"], ["胡椒", "pepper", "ㄏㄨˊ ㄐㄧㄠ"],
      ["火把", "torch", "ㄏㄨㄛˇ ㄅㄚˇ"], ["紅豆", "red-beans", "ㄏㄨㄥˊ ㄉㄡˋ"], ["蝗蟲", "locust", "ㄏㄨㄤˊ ㄔㄨㄥˊ"],
      ["徽章", "badge", "ㄏㄨㄟ ㄓㄤ"], ["滑翔翼", "hang-glider", "ㄏㄨㄚˊ ㄒㄧㄤˊ ㄧˋ"], ["花環", "flower-garland", "ㄏㄨㄚ ㄏㄨㄢˊ"],
      ["烘碗機", "dish-dryer", "ㄏㄨㄥ ㄨㄢˇ ㄐㄧ"],
      ["葫蘆", "gourd", "ㄏㄨˊ ㄌㄨˊ"], ["灰姑娘", "cinderella", "ㄏㄨㄟ ㄍㄨ ㄋㄧㄤ˙"],
      ["黑色", "color-black", "ㄏㄟ ㄙㄜˋ"],
    ],
    ㄐ: [
      ["剪刀", "scissors", "ㄐㄧㄢˇ ㄉㄠ"], ["腳踏車", "bicycle", "ㄐㄧㄠˇ ㄊㄚˋ ㄔㄜ"], ["橘子", "mandarin", "ㄐㄩˊ ㄗ˙"],
      ["積木", "blocks", "ㄐㄧ ㄇㄨˋ"], ["鯨魚", "whale", "ㄐㄧㄥ ㄩˊ"], ["腳", "foot", "ㄐㄧㄠˇ"],
      ["救護車", "ambulance", "ㄐㄧㄡˋ ㄏㄨˋ ㄔㄜ"],
      ["金魚", "goldfish", "ㄐㄧㄣ ㄩˊ"], ["鏡子", "mirror", "ㄐㄧㄥˋ ㄗ˙"], ["戒指", "ring", "ㄐㄧㄝˋ ㄓˇ"],
      ["夾子", "clothes-pin", "ㄐㄧㄚˊ ㄗ˙"], ["警車", "police-car", "ㄐㄧㄥˇ ㄔㄜ"], ["吉他", "guitar", "ㄐㄧˊ ㄊㄚ"],
      ["降落傘", "parachute", "ㄐㄧㄤˋ ㄌㄨㄛˋ ㄙㄢˇ"], ["機器人", "robot", "ㄐㄧ ㄑㄧˋ ㄖㄣˊ"], ["金字塔", "pyramid", "ㄐㄧㄣ ㄗˋ ㄊㄚˇ"],
      ["計程車", "taxi", "ㄐㄧˋ ㄔㄥˊ ㄔㄜ"],
      ["膠帶", "tape", "ㄐㄧㄠ ㄉㄞˋ"], ["獎杯", "trophy", "ㄐㄧㄤˇ ㄅㄟ"], ["警察", "police-officer", "ㄐㄧㄥˇ ㄔㄚˊ"],
      ["膠水", "glue", "ㄐㄧㄠ ㄕㄨㄟˇ"], ["甲蟲", "beetle", "ㄐㄧㄚˇ ㄔㄨㄥˊ"], ["計算機", "calculator", "ㄐㄧˋ ㄙㄨㄢˋ ㄐㄧ"],
      ["鍵盤", "keyboard", "ㄐㄧㄢˋ ㄆㄢˊ"], ["金牌", "gold-medal", "ㄐㄧㄣ ㄆㄞˊ"], ["救火車", "fire-truck", "ㄐㄧㄡˋ ㄏㄨㄛˇ ㄔㄜ"],
      ["加油站", "gas-station", "ㄐㄧㄚ ㄧㄡˊ ㄓㄢˋ"], ["吉普車", "jeep", "ㄐㄧˊ ㄆㄨˇ ㄔㄜ"], ["雞毛撢子", "feather-duster", "ㄐㄧ ㄇㄠˊ ㄉㄢˇ ㄗ˙"],
      ["教堂", "church", "ㄐㄧㄠˋ ㄊㄤˊ"], ["教室", "classroom", "ㄐㄧㄠˋ ㄕˋ"], ["腳趾", "toes", "ㄐㄧㄠˇ ㄓˇ"],
      ["救生員", "lifeguard", "ㄐㄧㄡˋ ㄕㄥ ㄩㄢˊ"], ["巨人", "giant", "ㄐㄩˋ ㄖㄣˊ"], ["轎子", "sedan-chair", "ㄐㄧㄠˋ ㄗ˙"],
      ["菊花", "chrysanthemum", "ㄐㄩˊ ㄏㄨㄚ"],
      ["機場", "airport", "ㄐㄧ ㄔㄤˇ"], ["鋸子", "saw", "ㄐㄩˋ ㄗ˙"],
    ],
    ㄑ: [
      ["青蛙", "frog", "ㄑㄧㄥ ㄨㄚ"], ["鉛筆", "pencil", "ㄑㄧㄢ ㄅㄧˇ"], ["企鵝", "penguin", "ㄑㄧˋ ㄜˊ"],
      ["裙子", "skirt", "ㄑㄩㄣˊ ㄗ˙"], ["旗子", "flag", "ㄑㄧˊ ㄗ˙"], ["鞦韆", "swing", "ㄑㄧㄡ ㄑㄧㄢ"],
      ["橋", "bridge", "ㄑㄧㄠˊ"],
      ["球拍", "racket", "ㄑㄧㄡˊ ㄆㄞ"], ["錢包", "wallet", "ㄑㄧㄢˊ ㄅㄠ"], ["蚯蚓", "earthworm", "ㄑㄧㄡ ㄧㄣˇ"],
      ["汽水", "soda", "ㄑㄧˋ ㄕㄨㄟˇ"], ["鉗子", "pliers", "ㄑㄧㄢˊ ㄗ˙"], ["巧克力", "chocolate", "ㄑㄧㄠˇ ㄎㄜˋ ㄌㄧˋ"],
      ["蹺蹺板", "seesaw", "ㄑㄧㄠ ㄑㄧㄠ ㄅㄢˇ"], ["潛水艇", "submarine", "ㄑㄧㄢˊ ㄕㄨㄟˇ ㄊㄧㄥˇ"], ["青椒", "green-pepper", "ㄑㄧㄥ ㄐㄧㄠ"],
      ["球", "ball", "ㄑㄧㄡˊ"],
      ["奇異果", "kiwi-fruit", "ㄑㄧˊ ㄧˋ ㄍㄨㄛˇ"], ["拳頭", "fist", "ㄑㄩㄢˊ ㄊㄡ˙"], ["球門", "soccer-goal", "ㄑㄧㄡˊ ㄇㄣˊ"],
      ["起重機", "construction-crane", "ㄑㄧˇ ㄓㄨㄥˋ ㄐㄧ"], ["七", "seven", "ㄑㄧ"], ["潛水員", "scuba-diver", "ㄑㄧㄢˊ ㄕㄨㄟˇ ㄩㄢˊ"],
      ["牆壁", "brick-wall", "ㄑㄧㄤˊ ㄅㄧˋ"], ["旗袍", "qipao", "ㄑㄧˊ ㄆㄠˊ"], ["芹菜", "celery", "ㄑㄧㄣˊ ㄘㄞˋ"],
      ["牽牛花", "morning-glory", "ㄑㄧㄢ ㄋㄧㄡˊ ㄏㄨㄚ"], ["旗魚", "swordfish", "ㄑㄧˊ ㄩˊ"], ["麒麟", "qilin", "ㄑㄧˊ ㄌㄧㄣˊ"],
      ["七巧板", "tangram", "ㄑㄧ ㄑㄧㄠˇ ㄅㄢˇ"], ["曲棍球", "field-hockey", "ㄑㄩ ㄍㄨㄣˋ ㄑㄧㄡˊ"], ["泉水", "spring-water", "ㄑㄩㄢˊ ㄕㄨㄟˇ"],
      ["球衣", "sports-jersey", "ㄑㄧㄡˊ ㄧ"], ["蕎麥麵", "soba-noodles", "ㄑㄧㄠˊ ㄇㄞˋ ㄇㄧㄢˋ"], ["簽字筆", "marker-pen", "ㄑㄧㄢ ㄗˋ ㄅㄧˇ"],
      ["潛望鏡", "periscope", "ㄑㄧㄢˊ ㄨㄤˋ ㄐㄧㄥˋ"],
      ["騎士", "knight", "ㄑㄧˊ ㄕˋ"],
    ],
    ㄒ: [
      ["香蕉", "banana", "ㄒㄧㄤ ㄐㄧㄠ"], ["鞋子", "shoes", "ㄒㄧㄝˊ ㄗ˙"], ["蝦子", "shrimp", "ㄒㄧㄚ ㄗ˙"],
      ["雪人", "snowman", "ㄒㄩㄝˇ ㄖㄣˊ"], ["仙人掌", "cactus", "ㄒㄧㄢ ㄖㄣˊ ㄓㄤˇ"], ["小提琴", "violin", "ㄒㄧㄠˇ ㄊㄧˊ ㄑㄧㄣˊ"],
      ["項鍊", "necklace", "ㄒㄧㄤˋ ㄌㄧㄢˋ"],
      ["洗衣機", "washing-machine", "ㄒㄧˇ ㄧ ㄐㄧ"], ["吸管", "straw", "ㄒㄧ ㄍㄨㄢˇ"], ["犀牛", "rhino", "ㄒㄧ ㄋㄧㄡˊ"],
      ["蟋蟀", "cricket", "ㄒㄧ ㄕㄨㄞˋ"], ["小丑", "clown", "ㄒㄧㄠˇ ㄔㄡˇ"], ["象棋", "xiangqi", "ㄒㄧㄤˋ ㄑㄧˊ"],
      ["香腸", "sausage", "ㄒㄧㄤ ㄔㄤˊ"], ["西裝", "suit", "ㄒㄧ ㄓㄨㄤ"], ["小雞", "chick", "ㄒㄧㄠˇ ㄐㄧ"],
      ["香菇", "shiitake", "ㄒㄧㄤ ㄍㄨ"],
      ["新娘", "bride", "ㄒㄧㄣ ㄋㄧㄤˊ"], ["消防員", "firefighter", "ㄒㄧㄠ ㄈㄤˊ ㄩㄢˊ"], ["小籠包", "xiaolongbao", "ㄒㄧㄠˇ ㄌㄨㄥˊ ㄅㄠ"],
      ["吸塵器", "vacuum-cleaner", "ㄒㄧ ㄔㄣˊ ㄑㄧˋ"], ["馴鹿", "reindeer", "ㄒㄩㄣˊ ㄌㄨˋ"], ["蜥蜴", "lizard", "ㄒㄧ ㄧˋ"],
      ["仙女", "fairy", "ㄒㄧㄢ ㄋㄩˇ"], ["膝蓋", "knee", "ㄒㄧ ㄍㄞˋ"], ["繡球花", "hydrangea", "ㄒㄧㄡˋ ㄑㄧㄡˊ ㄏㄨㄚ"],
      ["杏仁", "almond", "ㄒㄧㄥˋ ㄖㄣˊ"], ["項圈", "dog-collar", "ㄒㄧㄤˋ ㄑㄩㄢ"], ["橡皮筋", "rubber-band", "ㄒㄧㄤˋ ㄆㄧˊ ㄐㄧㄣ"],
      ["行星", "planet-saturn", "ㄒㄧㄥˊ ㄒㄧㄥ"], ["漩渦", "whirlpool", "ㄒㄩㄢˊ ㄨㄛ"], ["吸盤", "suction-cup", "ㄒㄧ ㄆㄢˊ"],
      ["香瓜", "oriental-melon", "ㄒㄧㄤ ㄍㄨㄚ"], ["西洋棋", "chess", "ㄒㄧ ㄧㄤˊ ㄑㄧˊ"], ["洗衣粉", "laundry-powder", "ㄒㄧˇ ㄧ ㄈㄣˇ"],
      ["喜餅", "wedding-cookies", "ㄒㄧˇ ㄅㄧㄥˇ"],
      ["喜鵲", "magpie", "ㄒㄧˇ ㄑㄩㄝˋ"],
      ["細菌", "germs", "ㄒㄧˋ ㄐㄩㄣˋ"],
    ],
    ㄓ: [
      ["章魚", "octopus", "ㄓㄤ ㄩˊ"], ["蜘蛛", "spider", "ㄓ ㄓㄨ"], ["竹子", "bamboo", "ㄓㄨˊ ㄗ˙"],
      ["照相機", "camera", "ㄓㄠˋ ㄒㄧㄤˋ ㄐㄧ"], ["桌子", "table", "ㄓㄨㄛ ㄗ˙"], ["珍珠奶茶", "bubble-tea", "ㄓㄣ ㄓㄨ ㄋㄞˇ ㄔㄚˊ"],
      ["帳篷", "tent", "ㄓㄤˋ ㄆㄥˊ"],
      ["爪子", "claw", "ㄓㄨㄚˇ ㄗ˙"], ["竹蜻蜓", "bamboo-copter", "ㄓㄨˊ ㄑㄧㄥ ㄊㄧㄥˊ"], ["蒸籠", "steamer", "ㄓㄥ ㄌㄨㄥˊ"],
      ["直升機", "helicopter", "ㄓˊ ㄕㄥ ㄐㄧ"], ["指南針", "compass", "ㄓˇ ㄋㄢˊ ㄓㄣ"], ["種子", "seeds", "ㄓㄨㄥˇ ㄗˇ"],
      ["珍珠", "pearl", "ㄓㄣ ㄓㄨ"], ["摺紙", "origami", "ㄓㄜˊ ㄓˇ"], ["啄木鳥", "woodpecker", "ㄓㄨㄛˊ ㄇㄨˋ ㄋㄧㄠˇ"],
      ["站牌", "bus-stop", "ㄓㄢˋ ㄆㄞˊ"],
      ["蚱蜢", "grasshopper", "ㄓㄚˋ ㄇㄥˇ"], ["直笛", "recorder", "ㄓˊ ㄉㄧˊ"], ["照片", "photo", "ㄓㄠˋ ㄆㄧㄢˋ"],
      ["竹筏", "bamboo-raft", "ㄓㄨˊ ㄈㄚˊ"], ["撞球", "billiards", "ㄓㄨㄤˋ ㄑㄧㄡˊ"], ["紙箱", "cardboard-box", "ㄓˇ ㄒㄧㄤ"],
      ["紙袋", "paper-bag", "ㄓˇ ㄉㄞˋ"], ["紙牌", "playing-cards", "ㄓˇ ㄆㄞˊ"], ["招牌", "shop-sign", "ㄓㄠ ㄆㄞˊ"],
      ["砧板", "cutting-board", "ㄓㄣ ㄅㄢˇ"], ["豬腳", "pork-knuckle", "ㄓㄨ ㄐㄧㄠˇ"], ["竹竿", "bamboo-pole", "ㄓㄨˊ ㄍㄢ"],
      ["柱子", "pillar", "ㄓㄨˋ ㄗ˙"], ["珠子", "beads", "ㄓㄨ ㄗ˙"], ["制服", "school-uniform", "ㄓˋ ㄈㄨˊ"],
      ["紙扇", "paper-fan", "ㄓˇ ㄕㄢˋ"], ["指揮棒", "baton", "ㄓˇ ㄏㄨㄟ ㄅㄤˋ"], ["指紋", "fingerprint", "ㄓˇ ㄨㄣˊ"],
      ["雉雞", "pheasant", "ㄓˋ ㄐㄧ"],
      ["指甲", "fingernail", "ㄓˇ ㄐㄧㄚˇ"], ["芝麻", "sesame", "ㄓ ㄇㄚˊ"], ["磚頭", "brick", "ㄓㄨㄢ ㄊㄡ˙"],
    ],
    ㄔ: [
      ["長頸鹿", "giraffe", "ㄔㄤˊ ㄐㄧㄥˇ ㄌㄨˋ"], ["船", "ship", "ㄔㄨㄢˊ"], ["城堡", "castle", "ㄔㄥˊ ㄅㄠˇ"],
      ["床", "bed", "ㄔㄨㄤˊ"], ["窗戶", "window", "ㄔㄨㄤ ㄏㄨˋ"], ["尺", "ruler", "ㄔˇ"],
      ["廚師", "chef", "ㄔㄨˊ ㄕ"],
      ["炒飯", "fried-rice", "ㄔㄠˇ ㄈㄢˋ"], ["超人", "superhero", "ㄔㄠ ㄖㄣˊ"], ["池塘", "pond", "ㄔˊ ㄊㄤˊ"],
      ["春捲", "spring-roll", "ㄔㄨㄣ ㄐㄩㄢˇ"], ["吹風機", "hair-dryer", "ㄔㄨㄟ ㄈㄥ ㄐㄧ"], ["窗簾", "curtains", "ㄔㄨㄤ ㄌㄧㄢˊ"],
      ["蟬", "cicada", "ㄔㄢˊ"], ["茶杯", "teacup", "ㄔㄚˊ ㄅㄟ"], ["茶葉蛋", "tea-egg", "ㄔㄚˊ ㄧㄝˋ ㄉㄢˋ"],
      ["插座", "socket", "ㄔㄚ ㄗㄨㄛˋ"],
      ["翅膀", "wings", "ㄔˋ ㄅㄤˇ"], ["廚房", "kitchen", "ㄔㄨˊ ㄈㄤˊ"], ["穿山甲", "pangolin", "ㄔㄨㄢ ㄕㄢ ㄐㄧㄚˇ"],
      ["船長", "ship-captain", "ㄔㄨㄢˊ ㄓㄤˇ"], ["齒輪", "gears", "ㄔˇ ㄌㄨㄣˊ"], ["襯衫", "dress-shirt", "ㄔㄣˋ ㄕㄢ"],
      ["茶包", "tea-bag", "ㄔㄚˊ ㄅㄠ"], ["雛菊", "daisy", "ㄔㄨˊ ㄐㄩˊ"], ["鋤頭", "hoe", "ㄔㄨˊ ㄊㄡ˙"],
      ["臭鼬", "skunk", "ㄔㄡˋ ㄧㄡˋ"], ["長毛象", "woolly-mammoth", "ㄔㄤˊ ㄇㄠˊ ㄒㄧㄤˋ"], ["唱片", "vinyl-record", "ㄔㄤˋ ㄆㄧㄢˋ"],
      ["櫥窗", "shop-window", "ㄔㄨˊ ㄔㄨㄤ"], ["長城", "great-wall", "ㄔㄤˊ ㄔㄥˊ"], ["嫦娥", "change", "ㄔㄤˊ ㄜˊ"],
      ["觸角", "antennae", "ㄔㄨˋ ㄐㄧㄠˇ"], ["敞篷車", "convertible", "ㄔㄤˇ ㄆㄥˊ ㄔㄜ"],
      ["城市", "city", "ㄔㄥˊ ㄕˋ"],
      ["抽屜", "drawer", "ㄔㄡ ㄊㄧˋ"],
      ["吃飯", "eating-rice", "ㄔ ㄈㄢˋ"],
    ],
    ㄕ: [
      ["書", "book", "ㄕㄨ"], ["樹", "tree", "ㄕㄨˋ"], ["沙發", "sofa", "ㄕㄚ ㄈㄚ"],
      ["手錶", "watch", "ㄕㄡˇ ㄅㄧㄠˇ"], ["石頭", "rock", "ㄕˊ ㄊㄡ˙"], ["鯊魚", "shark", "ㄕㄚ ㄩˊ"],
      ["水桶", "bucket", "ㄕㄨㄟˇ ㄊㄨㄥˇ"],
      ["書包", "school-bag", "ㄕㄨ ㄅㄠ"], ["手機", "phone", "ㄕㄡˇ ㄐㄧ"], ["沙漏", "hourglass", "ㄕㄚ ㄌㄡˋ"],
      ["水壺", "kettle", "ㄕㄨㄟˇ ㄏㄨˊ"], ["水槍", "water-gun", "ㄕㄨㄟˇ ㄑㄧㄤ"], ["山羊", "goat", "ㄕㄢ ㄧㄤˊ"],
      ["聖誕樹", "christmas-tree", "ㄕㄥˋ ㄉㄢˋ ㄕㄨˋ"], ["梳子", "comb", "ㄕㄨ ㄗ˙"], ["手電筒", "flashlight", "ㄕㄡˇ ㄉㄧㄢˋ ㄊㄨㄥˇ"],
      ["聖誕老人", "santa", "ㄕㄥˋ ㄉㄢˋ ㄌㄠˇ ㄖㄣˊ"],
      ["十", "ten", "ㄕˊ"], ["柿子", "persimmon", "ㄕˋ ㄗ˙"], ["石榴", "pomegranate", "ㄕˊ ㄌㄧㄡˊ"],
      ["壽司", "sushi", "ㄕㄡˋ ㄙ"], ["薯條", "french-fries", "ㄕㄨˇ ㄊㄧㄠˊ"], ["山洞", "cave", "ㄕㄢ ㄉㄨㄥˋ"],
      ["珊瑚", "coral", "ㄕㄢ ㄏㄨˊ"], ["沙漠", "desert", "ㄕㄚ ㄇㄛˋ"], ["書架", "bookshelf", "ㄕㄨ ㄐㄧㄚˋ"],
      ["收銀機", "cash-register", "ㄕㄡ ㄧㄣˊ ㄐㄧ"], ["生菜", "lettuce", "ㄕㄥ ㄘㄞˋ"], ["沙子", "sand", "ㄕㄚ ㄗ˙"],
      ["書籤", "bookmark", "ㄕㄨ ㄑㄧㄢ"], ["壽桃", "longevity-peach-bun", "ㄕㄡˋ ㄊㄠˊ"], ["燒餅", "sesame-flatbread", "ㄕㄠ ㄅㄧㄥˇ"],
      ["樹枝", "branch", "ㄕㄨˋ ㄓ"], ["十字路口", "crossroads", "ㄕˊ ㄗˋ ㄌㄨˋ ㄎㄡˇ"], ["試管", "test-tube", "ㄕˋ ㄍㄨㄢˇ"],
      ["燒賣", "shumai", "ㄕㄠ ㄇㄞˋ"], ["市場", "market", "ㄕˋ ㄔㄤˇ"], ["書桌", "desk", "ㄕㄨ ㄓㄨㄛ"],
      ["山崖", "cliff", "ㄕㄢ ㄧㄞˊ"],
    ],
    ㄖ: [
      ["肉粽", "zongzi", "ㄖㄡˋ ㄗㄨㄥˋ"], ["日曆", "calendar", "ㄖˋ ㄌㄧˋ"], ["熱氣球", "hot-air-balloon", "ㄖㄜˋ ㄑㄧˋ ㄑㄧㄡˊ"],
      ["肉", "meat", "ㄖㄡˋ"], ["人魚", "mermaid", "ㄖㄣˊ ㄩˊ"], ["日出", "sunrise", "ㄖˋ ㄔㄨ"],
      ["忍者", "ninja", "ㄖㄣˇ ㄓㄜˇ"],
      ["熱水瓶", "thermos", "ㄖㄜˋ ㄕㄨㄟˇ ㄆㄧㄥˊ"], ["軟糖", "gummy", "ㄖㄨㄢˇ ㄊㄤˊ"], ["乳酪", "cheese", "ㄖㄨˇ ㄌㄨㄛˋ"],
      ["肉圓", "bawan", "ㄖㄡˋ ㄩㄢˊ"], ["人偶", "marionette", "ㄖㄣˊ ㄡˇ"], ["人力車", "rickshaw", "ㄖㄣˊ ㄌㄧˋ ㄔㄜ"],
      ["榕樹", "banyan", "ㄖㄨㄥˊ ㄕㄨˋ"], ["乳牛", "dairy-cow", "ㄖㄨˇ ㄋㄧㄡˊ"], ["肉乾", "jerky", "ㄖㄡˋ ㄍㄢ"],
      ["熱帶魚", "tropical-fish", "ㄖㄜˋ ㄉㄞˋ ㄩˊ"],
      ["人行道", "sidewalk", "ㄖㄣˊ ㄒㄧㄥˊ ㄉㄠˋ"], ["肉鬆", "pork-floss", "ㄖㄡˋ ㄙㄨㄥ"], ["熱水袋", "hot-water-bottle", "ㄖㄜˋ ㄕㄨㄟˇ ㄉㄞˋ"],
      ["軟木塞", "cork", "ㄖㄨㄢˇ ㄇㄨˋ ㄙㄞ"], ["人造衛星", "satellite", "ㄖㄣˊ ㄗㄠˋ ㄨㄟˋ ㄒㄧㄥ"], ["潤餅", "runbing-roll", "ㄖㄨㄣˋ ㄅㄧㄥˇ"],
      ["日光燈", "fluorescent-lamp", "ㄖˋ ㄍㄨㄤ ㄉㄥ"], ["柔道", "judo", "ㄖㄡˊ ㄉㄠˋ"],
    ],
    ㄗ: [
      ["足球", "soccer-ball", "ㄗㄨˊ ㄑㄧㄡˊ"], ["鑽石", "diamond", "ㄗㄨㄢˋ ㄕˊ"], ["棕櫚樹", "palm-tree", "ㄗㄨㄥ ㄌㄩˊ ㄕㄨˋ"],
      ["字母", "alphabet", "ㄗˋ ㄇㄨˇ"], ["澡盆", "bathtub", "ㄗㄠˇ ㄆㄣˊ"], ["字典", "dictionary", "ㄗˋ ㄉㄧㄢˇ"],
      ["棗子", "jujube", "ㄗㄠˇ ㄗ˙"],
      ["鑽頭", "drill", "ㄗㄨㄢˋ ㄊㄡˊ"], ["早餐", "breakfast", "ㄗㄠˇ ㄘㄢ"], ["紫羅蘭", "violet", "ㄗˇ ㄌㄨㄛˊ ㄌㄢˊ"],
      ["坐墊", "cushion", "ㄗㄨㄛˋ ㄉㄧㄢˋ"], ["自動鉛筆", "mechanical-pencil", "ㄗˋ ㄉㄨㄥˋ ㄑㄧㄢ ㄅㄧˇ"], ["棕熊", "brown-bear", "ㄗㄨㄥ ㄒㄩㄥˊ"],
      ["自行車", "bike", "ㄗˋ ㄒㄧㄥˊ ㄔㄜ"], ["足跡", "footprints", "ㄗㄨˊ ㄐㄧ"], ["紫菜", "seaweed", "ㄗˇ ㄘㄞˋ"],
      ["走馬燈", "carousel-lamp", "ㄗㄡˇ ㄇㄚˇ ㄉㄥ"],
      ["雜耍", "juggling", "ㄗㄚˊ ㄕㄨㄚˇ"], ["雜誌", "magazine", "ㄗㄚˊ ㄓˋ"], ["簪子", "hairpin", "ㄗㄢ ㄗ˙"],
      ["鬃毛", "mane", "ㄗㄨㄥ ㄇㄠˊ"], ["鑿子", "chisel", "ㄗㄠˊ ㄗ˙"], ["雜貨店", "grocery-store", "ㄗㄚˊ ㄏㄨㄛˋ ㄉㄧㄢˋ"],
      ["走廊", "corridor", "ㄗㄡˇ ㄌㄤˊ"], ["雜草", "weeds", "ㄗㄚˊ ㄘㄠˇ"], ["自助餐", "buffet", "ㄗˋ ㄓㄨˋ ㄘㄢ"],
      ["自動門", "automatic-door", "ㄗˋ ㄉㄨㄥˋ ㄇㄣˊ"], ["紫藤", "wisteria", "ㄗˇ ㄊㄥˊ"], ["座椅", "car-seat", "ㄗㄨㄛˋ ㄧˇ"],
      ["紫水晶", "amethyst", "ㄗˇ ㄕㄨㄟˇ ㄐㄧㄥ"], ["資源回收", "recycling", "ㄗ ㄩㄢˊ ㄏㄨㄟˊ ㄕㄡ"],
    ],
    ㄘ: [
      ["彩虹", "rainbow", "ㄘㄞˇ ㄏㄨㄥˊ"], ["磁鐵", "magnet", "ㄘˊ ㄊㄧㄝˇ"], ["刺蝟", "hedgehog", "ㄘˋ ㄨㄟˋ"],
      ["草", "grass", "ㄘㄠˇ"], ["蒼蠅", "fly", "ㄘㄤ ㄧㄥˊ"], ["彩色筆", "markers", "ㄘㄞˇ ㄙㄜˋ ㄅㄧˇ"],
      ["蔥", "scallion", "ㄘㄨㄥ"],
      ["菜刀", "cleaver", "ㄘㄞˋ ㄉㄠ"], ["蠶寶寶", "silkworm", "ㄘㄢˊ ㄅㄠˇ ㄅㄠˇ"], ["廁所", "restroom", "ㄘㄜˋ ㄙㄨㄛˇ"],
      ["草帽", "straw-hat", "ㄘㄠˇ ㄇㄠˋ"], ["蔥油餅", "scallion-pancake", "ㄘㄨㄥ ㄧㄡˊ ㄅㄧㄥˇ"], ["餐桌", "dining-table", "ㄘㄢ ㄓㄨㄛ"],
      ["菜園", "vegetable-garden", "ㄘㄞˋ ㄩㄢˊ"], ["菜籃", "shopping-basket", "ㄘㄞˋ ㄌㄢˊ"], ["草地", "lawn", "ㄘㄠˇ ㄉㄧˋ"],
      ["村莊", "village", "ㄘㄨㄣ ㄓㄨㄤ"],
      ["菜單", "menu", "ㄘㄞˋ ㄉㄢ"], ["餐具", "cutlery", "ㄘㄢ ㄐㄩˋ"], ["財寶", "treasure", "ㄘㄞˊ ㄅㄠˇ"],
      ["踩高蹺", "stilts", "ㄘㄞˇ ㄍㄠ ㄑㄧㄠ"], ["倉庫", "warehouse", "ㄘㄤ ㄎㄨˋ"], ["翠鳥", "kingfisher", "ㄘㄨㄟˋ ㄋㄧㄠˇ"],
      ["草鞋", "straw-sandals", "ㄘㄠˇ ㄒㄧㄝˊ"], ["菜瓜布", "scrub-sponge", "ㄘㄞˋ ㄍㄨㄚ ㄅㄨˋ"], ["彩球", "pompoms", "ㄘㄞˇ ㄑㄧㄡˊ"],
      ["餐車", "food-truck", "ㄘㄢ ㄔㄜ"], ["餐盒", "meal-box", "ㄘㄢ ㄏㄜˊ"], ["磁磚", "tiles", "ㄘˊ ㄓㄨㄢ"],
      ["瓷器", "porcelain", "ㄘˊ ㄑㄧˋ"], ["裁判", "referee", "ㄘㄞˊ ㄆㄢˋ"], ["草叢", "bushes", "ㄘㄠˇ ㄘㄨㄥˊ"],
      ["蠶繭", "cocoon", "ㄘㄢˊ ㄐㄧㄢˇ"], ["糙米", "brown-rice", "ㄘㄠ ㄇㄧˇ"], ["刺繡", "embroidery", "ㄘˋ ㄒㄧㄡˋ"],
      ["餐巾", "napkin", "ㄘㄢ ㄐㄧㄣ"],
      ["操場", "playground", "ㄘㄠ ㄔㄤˇ"],
    ],
    ㄙ: [
      ["松鼠", "squirrel", "ㄙㄨㄥ ㄕㄨˇ"], ["三明治", "sandwich", "ㄙㄢ ㄇㄧㄥˊ ㄓˋ"], ["鎖", "lock", "ㄙㄨㄛˇ"],
      ["掃把", "broom", "ㄙㄠˋ ㄅㄚˇ"], ["三輪車", "tricycle", "ㄙㄢ ㄌㄨㄣˊ ㄔㄜ"], ["筍子", "bamboo-shoot", "ㄙㄨㄣˇ ㄗ˙"],
      ["塑膠袋", "plastic-bag", "ㄙㄨˋ ㄐㄧㄠ ㄉㄞˋ"],
      ["四", "four", "ㄙˋ"], ["寺廟", "temple", "ㄙˋ ㄇㄧㄠˋ"], ["蒜頭", "garlic", "ㄙㄨㄢˋ ㄊㄡˊ"],
      ["松果", "pinecone", "ㄙㄨㄥ ㄍㄨㄛˇ"], ["松樹", "pine-tree", "ㄙㄨㄥ ㄕㄨˋ"], ["三角錐", "traffic-cone", "ㄙㄢ ㄐㄧㄠˇ ㄓㄨㄟ"],
      ["三角形", "triangle", "ㄙㄢ ㄐㄧㄠˇ ㄒㄧㄥˊ"], ["絲瓜", "loofah", "ㄙ ㄍㄨㄚ"], ["森林", "forest", "ㄙㄣ ㄌㄧㄣˊ"],
      ["三角鐵", "triangle-instrument", "ㄙㄢ ㄐㄧㄠˇ ㄊㄧㄝˇ"],
      ["算盤", "abacus", "ㄙㄨㄢˋ ㄆㄢˊ"], ["隧道", "tunnel", "ㄙㄨㄟˋ ㄉㄠˋ"], ["薩克斯風", "saxophone", "ㄙㄚˋ ㄎㄜˋ ㄙ ㄈㄥ"],
      ["四季豆", "green-beans", "ㄙˋ ㄐㄧˋ ㄉㄡˋ"], ["司機", "driver", "ㄙ ㄐㄧ"], ["桑葚", "mulberry", "ㄙㄤ ㄕㄣˋ"],
      ["嗩吶", "suona", "ㄙㄨㄛˇ ㄋㄚˋ"], ["灑水車", "water-truck", "ㄙㄚˇ ㄕㄨㄟˇ ㄔㄜ"], ["塞子", "stopper", "ㄙㄞ ㄗ˙"],
      ["腮幫子", "cheeks", "ㄙㄞ ㄅㄤ ㄗ˙"], ["酸梅", "sour-plum", "ㄙㄨㄢ ㄇㄟˊ"], ["鬆緊帶", "elastic-band", "ㄙㄨㄥ ㄐㄧㄣˇ ㄉㄞˋ"],
      ["三腳架", "tripod", "ㄙㄢ ㄐㄧㄠˇ ㄐㄧㄚˋ"], ["酸辣湯", "hot-sour-soup", "ㄙㄨㄢ ㄌㄚˋ ㄊㄤ"], ["賽跑", "race", "ㄙㄞˋ ㄆㄠˇ"],
      ["速食店", "fast-food", "ㄙㄨˋ ㄕˊ ㄉㄧㄢˋ"], ["四合院", "courtyard-house", "ㄙˋ ㄏㄜˊ ㄩㄢˋ"], ["松針", "pine-needles", "ㄙㄨㄥ ㄓㄣ"],
      ["三", "three", "ㄙㄢ"],
    ],
    ㄧ: [
      ["椅子", "chair", "ㄧˇ ㄗ˙"], ["眼鏡", "glasses", "ㄧㄢˇ ㄐㄧㄥˋ"], ["牙刷", "toothbrush", "ㄧㄚˊ ㄕㄨㄚ"],
      ["煙火", "fireworks", "ㄧㄢ ㄏㄨㄛˇ"], ["鴨子", "duck", "ㄧㄚ ㄗ˙"], ["牙齒", "tooth", "ㄧㄚˊ ㄔˇ"],
      ["洋蔥", "onion", "ㄧㄤˊ ㄘㄨㄥ"],
      ["牙膏", "toothpaste", "ㄧㄚˊ ㄍㄠ"], ["郵筒", "post-box", "ㄧㄡˊ ㄊㄨㄥˇ"], ["郵票", "stamp", "ㄧㄡˊ ㄆㄧㄠˋ"],
      ["游泳圈", "swim-ring", "ㄧㄡˊ ㄩㄥˇ ㄑㄩㄢ"], ["眼睛", "eyes", "ㄧㄢˇ ㄐㄧㄥ"], ["燕子", "swallow", "ㄧㄢˋ ㄗ˙"],
      ["櫻桃", "cherries", "ㄧㄥ ㄊㄠˊ"], ["鸚鵡", "parrot", "ㄧㄥ ㄨˇ"], ["衣架", "hanger", "ㄧ ㄐㄧㄚˋ"],
      ["油條", "youtiao", "ㄧㄡˊ ㄊㄧㄠˊ"],
      ["一", "one", "ㄧ"], ["醫生", "doctor", "ㄧ ㄕㄥ"], ["魷魚", "squid", "ㄧㄡˊ ㄩˊ"],
      ["音樂盒", "music-box", "ㄧㄣ ㄩㄝˋ ㄏㄜˊ"], ["牙籤", "toothpick", "ㄧㄚˊ ㄑㄧㄢ"], ["啞鈴", "dumbbell", "ㄧㄚˇ ㄌㄧㄥˊ"],
      ["櫻花", "cherry-blossom", "ㄧㄥ ㄏㄨㄚ"], ["印表機", "printer", "ㄧㄣˋ ㄅㄧㄠˇ ㄐㄧ"], ["郵局", "post-office", "ㄧㄡˊ ㄐㄩˊ"],
      ["鴨舌帽", "baseball-cap", "ㄧㄚ ㄕㄜˊ ㄇㄠˋ"], ["衣櫃", "wardrobe", "ㄧ ㄍㄨㄟˋ"], ["眼罩", "sleep-mask", "ㄧㄢˇ ㄓㄠˋ"],
      ["螢幕", "screen", "ㄧㄥˊ ㄇㄨˋ"], ["牙線", "floss", "ㄧㄚˊ ㄒㄧㄢˋ"], ["羊毛", "wool", "ㄧㄤˊ ㄇㄠˊ"],
      ["油燈", "oil-lamp", "ㄧㄡˊ ㄉㄥ"], ["洗髮精", "shampoo", "ㄒㄧˇ ㄈㄚˇ ㄐㄧㄥ"], ["戲院", "theater", "ㄒㄧˋ ㄩㄢˋ"],
      ["枇杷", "loquat", "ㄆㄧˊ ㄆㄚˊ"],
      ["寄信", "mailing-letter", "ㄐㄧˋ ㄒㄧㄣˋ"],
      ["洗手", "washing-hands", "ㄒㄧˇ ㄕㄡˇ"],
    ],
    ㄨ: [
      ["碗", "bowl", "ㄨㄢˇ"], ["襪子", "socks", "ㄨㄚˋ ㄗ˙"], ["瓦斯爐", "gas-stove", "ㄨㄚˇ ㄙ ㄌㄨˊ"],
      ["娃娃", "doll", "ㄨㄚˊ ㄨㄚ˙"], ["王冠", "crown", "ㄨㄤˊ ㄍㄨㄢ"], ["圍巾", "scarf", "ㄨㄟˊ ㄐㄧㄣ"],
      ["烏鴉", "crow", "ㄨ ㄧㄚ"],
      ["五", "five", "ㄨˇ"], ["圍裙", "apron", "ㄨㄟˊ ㄑㄩㄣˊ"], ["蛙鏡", "goggles", "ㄨㄚ ㄐㄧㄥˋ"],
      ["外星人", "alien", "ㄨㄞˋ ㄒㄧㄥ ㄖㄣˊ"], ["萬花筒", "kaleidoscope", "ㄨㄢˋ ㄏㄨㄚ ㄊㄨㄥˇ"], ["豌豆", "peas", "ㄨㄢ ㄉㄡˋ"],
      ["無尾熊", "koala", "ㄨˊ ㄨㄟˇ ㄒㄩㄥˊ"], ["蜈蚣", "centipede", "ㄨˊ ㄍㄨㄥ"], ["烏雲", "dark-cloud", "ㄨ ㄩㄣˊ"],
      ["溫度計", "thermometer", "ㄨㄣ ㄉㄨˋ ㄐㄧˋ"],
      ["王子", "prince", "ㄨㄤˊ ㄗˇ"], ["巫婆", "witch", "ㄨ ㄆㄛˊ"], ["屋頂", "roof", "ㄨ ㄉㄧㄥˇ"],
      ["文具", "stationery", "ㄨㄣˊ ㄐㄩˋ"], ["丸子", "meatballs", "ㄨㄢˊ ㄗ˙"], ["瓦片", "roof-tiles", "ㄨㄚˇ ㄆㄧㄢˋ"],
      ["無花果", "fig", "ㄨˊ ㄏㄨㄚ ㄍㄨㄛˇ"], ["五線譜", "music-staff", "ㄨˇ ㄒㄧㄢˋ ㄆㄨˇ"], ["舞者", "dancer", "ㄨˇ ㄓㄜˇ"],
      ["烏骨雞", "silkie", "ㄨ ㄍㄨˇ ㄐㄧ"], ["碗粿", "rice-pudding", "ㄨㄢˇ ㄍㄨㄛˇ"], ["娃娃車", "school-bus-kids", "ㄨㄚˊ ㄨㄚ˙ ㄔㄜ"],
      ["蛙人", "frogman", "ㄨㄚ ㄖㄣˊ"], ["屋簷", "eaves", "ㄨ ㄧㄢˊ"], ["渡輪", "ferry", "ㄉㄨˋ ㄌㄨㄣˊ"],
      ["竹筒", "bamboo-tube", "ㄓㄨˊ ㄊㄨㄥˇ"], ["竹林", "bamboo-forest", "ㄓㄨˊ ㄌㄧㄣˊ"], ["豬籠草", "pitcher-plant", "ㄓㄨ ㄌㄨㄥˊ ㄘㄠˇ"],
      ["狐狸", "fox", "ㄏㄨˊ ㄌㄧˊ"], ["牧場", "ranch", "ㄇㄨˋ ㄔㄤˇ"], ["醋", "vinegar", "ㄘㄨˋ"],
      ["浣熊", "raccoon", "ㄨㄢˇ ㄒㄩㄥˊ"],
    ],
    ㄩ: [
      ["月亮", "moon", "ㄩㄝˋ ㄌㄧㄤˋ"], ["雲", "cloud", "ㄩㄣˊ"], ["玉米", "corn", "ㄩˋ ㄇㄧˇ"],
      ["羽毛", "feather", "ㄩˇ ㄇㄠˊ"], ["雨衣", "raincoat", "ㄩˇ ㄧ"], ["魚缸", "fish-tank", "ㄩˊ ㄍㄤ"],
      ["月餅", "mooncake", "ㄩㄝˋ ㄅㄧㄥˇ"],
      ["雨鞋", "rain-boots", "ㄩˇ ㄒㄧㄝˊ"], ["鬱金香", "tulip", "ㄩˋ ㄐㄧㄣ ㄒㄧㄤ"], ["圓規", "drawing-compass", "ㄩㄢˊ ㄍㄨㄟ"],
      ["魚竿", "fishing-pole", "ㄩˊ ㄍㄢ"], ["芋頭", "taro", "ㄩˋ ㄊㄡ˙"], ["熨斗", "iron", "ㄩㄣˋ ㄉㄡˇ"],
      ["魚丸", "fish-balls", "ㄩˊ ㄨㄢˊ"], ["原子筆", "ballpoint", "ㄩㄢˊ ㄗˇ ㄅㄧˇ"], ["魚刺", "fish-bone", "ㄩˊ ㄘˋ"],
      ["羽毛球", "shuttlecock", "ㄩˇ ㄇㄠˊ ㄑㄧㄡˊ"],
      ["雲霄飛車", "roller-coaster", "ㄩㄣˊ ㄒㄧㄠ ㄈㄟ ㄔㄜ"], ["運動鞋", "sneakers", "ㄩㄣˋ ㄉㄨㄥˋ ㄒㄧㄝˊ"], ["雨", "rain", "ㄩˇ"],
      ["漁夫", "fisherman", "ㄩˊ ㄈㄨ"], ["漁船", "fishing-boat", "ㄩˊ ㄔㄨㄢˊ"], ["鴛鴦", "mandarin-ducks", "ㄩㄢ ㄧㄤ"],
      ["院子", "yard", "ㄩㄢˋ ㄗ˙"], ["泳衣", "swimsuit", "ㄩㄥˇ ㄧ"], ["宇宙", "universe", "ㄩˇ ㄓㄡˋ"],
      ["雨刷", "wipers", "ㄩˇ ㄕㄨㄚ"], ["浴帽", "shower-cap", "ㄩˋ ㄇㄠˋ"], ["漁網", "fishing-net", "ㄩˊ ㄨㄤˇ"],
      ["園丁", "gardener", "ㄩㄢˊ ㄉㄧㄥ"], ["圓桌", "round-table", "ㄩㄢˊ ㄓㄨㄛ"], ["玉", "jade", "ㄩˋ"],
      ["魚餌", "bait", "ㄩˊ ㄦˇ"], ["浴室", "bathroom", "ㄩˋ ㄕˋ"],
      ["運動場", "sports-field", "ㄩㄣˋ ㄉㄨㄥˋ ㄔㄤˇ"],
      ["綠色", "color-green", "ㄌㄩˋ ㄙㄜˋ"],
    ],
    ㄚ: [
      ["馬", "horse", "ㄇㄚˇ"], ["喇叭", "trumpet", "ㄌㄚˇ ㄅㄚ"], ["叉子", "fork", "ㄔㄚ ㄗ˙"],
      ["茶壺", "teapot", "ㄔㄚˊ ㄏㄨˊ"], ["蠟筆", "crayons", "ㄌㄚˋ ㄅㄧˇ"], ["拉麵", "ramen", "ㄌㄚ ㄇㄧㄢˋ"],
      ["刷子", "brush", "ㄕㄨㄚ ㄗ˙"],
      ["拉鍊", "zipper", "ㄌㄚ ㄌㄧㄢˋ"], ["塔", "tower", "ㄊㄚˇ"], ["八", "eight", "ㄅㄚ"],
      ["芭樂", "guava", "ㄅㄚ ㄌㄜˋ"], ["靶", "target", "ㄅㄚˇ"], ["架子", "shelf", "ㄐㄧㄚˋ ㄗ˙"],
      ["沙灘", "beach", "ㄕㄚ ㄊㄢ"], ["哈密瓜", "cantaloupe", "ㄏㄚ ㄇㄧˋ ㄍㄨㄚ"], ["沙拉", "salad", "ㄕㄚ ㄌㄚ"],
      ["茶葉", "tea-leaves", "ㄔㄚˊ ㄧㄝˋ"],
      ["馬尾", "ponytail", "ㄇㄚˇ ㄨㄟˇ"], ["沙堡", "sandcastle", "ㄕㄚ ㄅㄠˇ"], ["插頭", "plug", "ㄔㄚ ㄊㄡˊ"],
      ["鴨嘴獸", "platypus", "ㄧㄚ ㄗㄨㄟˇ ㄕㄡˋ"], ["啦啦隊", "cheerleaders", "ㄌㄚ ㄌㄚ ㄉㄨㄟˋ"], ["化石", "fossil", "ㄏㄨㄚˋ ㄕˊ"],
      ["馬戲團", "circus", "ㄇㄚˇ ㄒㄧˋ ㄊㄨㄢˊ"], ["壓路機", "road-roller", "ㄧㄚ ㄌㄨˋ ㄐㄧ"], ["滑雪板", "skis", "ㄏㄨㄚˊ ㄒㄩㄝˇ ㄅㄢˇ"],
      ["沙包", "beanbag", "ㄕㄚ ㄅㄠ"], ["柵欄", "picket-fence", "ㄓㄚˋ ㄌㄢˊ"], ["拔河", "tug-of-war", "ㄅㄚˊ ㄏㄜˊ"],
      ["畫架", "easel", "ㄏㄨㄚˋ ㄐㄧㄚˋ"], ["發糕", "fa-gao", "ㄈㄚ ㄍㄠ"], ["假髮", "wig", "ㄐㄧㄚˇ ㄈㄚˇ"],
      ["馬蹄", "horse-hoof", "ㄇㄚˇ ㄊㄧˊ"], ["大提琴", "cello", "ㄉㄚˋ ㄊㄧˊ ㄑㄧㄣˊ"], ["榨汁機", "juicer", "ㄓㄚˋ ㄓ ㄐㄧ"],
      ["下巴", "chin", "ㄒㄧㄚˋ ㄅㄚ"],
      ["打針", "injection", "ㄉㄚˇ ㄓㄣ"],
      ["畫畫", "drawing", "ㄏㄨㄚˋ ㄏㄨㄚˋ"],
    ],
    ㄛ: [
      ["蘑菇", "mushroom", "ㄇㄛˊ ㄍㄨ"], ["魔法棒", "wand", "ㄇㄛˊ ㄈㄚˇ ㄅㄤˋ"], ["摩托車", "scooter", "ㄇㄛˊ ㄊㄨㄛ ㄔㄜ"],
      ["婆婆", "granny", "ㄆㄛˊ ㄆㄛ˙"], ["陀螺", "top", "ㄊㄨㄛˊ ㄌㄨㄛˊ"], ["駱駝", "camel", "ㄌㄨㄛˋ ㄊㄨㄛˊ"],
      ["菠菜", "spinach", "ㄅㄛ ㄘㄞˋ"],
      ["墨水", "ink", "ㄇㄛˋ ㄕㄨㄟˇ"], ["抹布", "rag", "ㄇㄛˇ ㄅㄨˋ"], ["螺絲釘", "screw", "ㄌㄨㄛˊ ㄙ ㄉㄧㄥ"],
      ["鑼", "gong", "ㄌㄨㄛˊ"], ["托盤", "tray", "ㄊㄨㄛ ㄆㄢˊ"], ["拖把", "mop", "ㄊㄨㄛ ㄅㄚˇ"],
      ["火柴", "matches", "ㄏㄨㄛˇ ㄔㄞˊ"], ["火鍋", "hotpot", "ㄏㄨㄛˇ ㄍㄨㄛ"], ["果醬", "jam", "ㄍㄨㄛˇ ㄐㄧㄤˋ"],
      ["火腿", "ham", "ㄏㄨㄛˇ ㄊㄨㄟˇ"],
      ["波浪", "wave", "ㄅㄛ ㄌㄤˋ"], ["脖子", "neck", "ㄅㄛˊ ㄗ˙"], ["火龍果", "dragon-fruit", "ㄏㄨㄛˇ ㄌㄨㄥˊ ㄍㄨㄛˇ"],
      ["魔術方塊", "rubiks-cube", "ㄇㄛˊ ㄕㄨˋ ㄈㄤ ㄎㄨㄞˋ"], ["螺旋槳", "propeller", "ㄌㄨㄛˊ ㄒㄩㄢˊ ㄐㄧㄤˇ"], ["鐲子", "bracelet", "ㄓㄨㄛˊ ㄗ˙"],
      ["撥浪鼓", "pellet-drum", "ㄅㄛ ㄌㄤˋ ㄍㄨˇ"], ["拖車", "tow-truck", "ㄊㄨㄛ ㄔㄜ"], ["火爐", "stove-fire", "ㄏㄨㄛˇ ㄌㄨˊ"],
      ["果園", "orchard", "ㄍㄨㄛˇ ㄩㄢˊ"], ["火星", "mars", "ㄏㄨㄛˇ ㄒㄧㄥ"], ["貨櫃", "shipping-container", "ㄏㄨㄛˋ ㄍㄨㄟˋ"],
      ["橢圓形", "oval", "ㄊㄨㄛˇ ㄩㄢˊ ㄒㄧㄥˊ"], ["博物館", "museum", "ㄅㄛˊ ㄨˋ ㄍㄨㄢˇ"], ["捉迷藏", "hide-and-seek", "ㄓㄨㄛ ㄇㄧˊ ㄘㄤˊ"],
      ["茉莉花", "jasmine", "ㄇㄛˋ ㄌㄧˋ ㄏㄨㄚ"], ["桌布", "tablecloth", "ㄓㄨㄛ ㄅㄨˋ"], ["銼刀", "file-tool", "ㄘㄨㄛˋ ㄉㄠ"],
      ["臥室", "bedroom", "ㄨㄛˋ ㄕˋ"],
      ["玻璃", "glass-pane", "ㄅㄛ ㄌㄧˊ"],
      ["火", "fire", "ㄏㄨㄛˇ"],
    ],
    ㄜ: [
      ["蛇", "snake", "ㄕㄜˊ"], ["盒子", "box", "ㄏㄜˊ ㄗ˙"], ["鴿子", "pigeon", "ㄍㄜ ㄗ˙"],
      ["蝌蚪", "tadpole", "ㄎㄜ ㄉㄡˇ"], ["舌頭", "tongue", "ㄕㄜˊ ㄊㄡ˙"], ["可樂", "cola", "ㄎㄜˇ ㄌㄜˋ"],
      ["哥哥", "big-brother", "ㄍㄜ ㄍㄜ˙"],
      ["荷花", "lotus", "ㄏㄜˊ ㄏㄨㄚ"], ["蛤蜊", "clam", "ㄍㄜˊ ㄌㄧˊ"], ["割草機", "lawn-mower", "ㄍㄜ ㄘㄠˇ ㄐㄧ"],
      ["鱷魚", "crocodile", "ㄜˋ ㄩˊ"], ["河", "river", "ㄏㄜˊ"], ["河狸", "beaver", "ㄏㄜˊ ㄌㄧˊ"],
      ["可可", "cocoa", "ㄎㄜˇ ㄎㄜˇ"], ["鵝毛", "goose-feather", "ㄜˊ ㄇㄠˊ"], ["格子", "checkered", "ㄍㄜˊ ㄗ˙"],
      ["歌手", "singer", "ㄍㄜ ㄕㄡˇ"],
      ["扯鈴", "diabolo", "ㄔㄜˇ ㄌㄧㄥˊ"], ["額頭", "forehead", "ㄜˊ ㄊㄡ˙"], ["荷包蛋", "fried-egg", "ㄏㄜˊ ㄅㄠ ㄉㄢˋ"],
      ["鶴", "crane-bird", "ㄏㄜˋ"], ["垃圾桶", "trash-can", "ㄌㄜˋ ㄙㄜˋ ㄊㄨㄥˇ"], ["車庫", "garage", "ㄔㄜ ㄎㄨˋ"],
      ["和服", "kimono", "ㄏㄜˊ ㄈㄨˊ"], ["閣樓", "attic", "ㄍㄜˊ ㄌㄡˊ"], ["合唱團", "choir", "ㄏㄜˊ ㄔㄤˋ ㄊㄨㄢˊ"],
      ["車票", "train-ticket", "ㄔㄜ ㄆㄧㄠˋ"], ["車站", "train-station", "ㄔㄜ ㄓㄢˋ"], ["歌仔戲", "taiwanese-opera", "ㄍㄜ ㄗˇ ㄒㄧˋ"],
      ["車廂", "train-carriage", "ㄔㄜ ㄒㄧㄤ"], ["車牌", "license-plate", "ㄔㄜ ㄆㄞˊ"], ["垃圾車", "garbage-truck", "ㄌㄜˋ ㄙㄜˋ ㄔㄜ"],
      ["攝影機", "video-camera", "ㄕㄜˋ ㄧㄥˇ ㄐㄧ"],
      ["核桃", "walnut", "ㄏㄜˊ ㄊㄠˊ"],
    ],
    ㄝ: [
      ["椰子", "coconut", "ㄧㄝˊ ㄗ˙"], ["茄子", "eggplant", "ㄑㄧㄝˊ ㄗ˙"], ["貼紙", "stickers", "ㄊㄧㄝ ㄓˇ"],
      ["爺爺", "grandpa", "ㄧㄝˊ ㄧㄝ˙"], ["鐵鎚", "hammer", "ㄊㄧㄝˇ ㄔㄨㄟˊ"], ["學校", "school", "ㄒㄩㄝˊ ㄒㄧㄠˋ"],
      ["姐姐", "big-sister", "ㄐㄧㄝˇ ㄐㄧㄝ˙"],
      ["別針", "safety-pin", "ㄅㄧㄝˊ ㄓㄣ"], ["滅火器", "extinguisher", "ㄇㄧㄝˋ ㄏㄨㄛˇ ㄑㄧˋ"], ["碟子", "saucer", "ㄉㄧㄝˊ ㄗ˙"],
      ["鑷子", "tweezers", "ㄋㄧㄝˋ ㄗ˙"], ["野餐", "picnic", "ㄧㄝˇ ㄘㄢ"], ["鐵軌", "railway", "ㄊㄧㄝˇ ㄍㄨㄟˇ"],
      ["鱉", "softshell-turtle", "ㄅㄧㄝ"], ["雪花", "snowflake", "ㄒㄩㄝˇ ㄏㄨㄚ"], ["靴子", "boots", "ㄒㄩㄝ ㄗ˙"],
      ["雪橇", "sled", "ㄒㄩㄝˇ ㄑㄧㄠ"],
      ["夜市", "night-market", "ㄧㄝˋ ㄕˋ"], ["學生", "student", "ㄒㄩㄝˊ ㄕㄥ"], ["睫毛", "eyelashes", "ㄐㄧㄝˊ ㄇㄠˊ"],
      ["捷運", "mrt-train", "ㄐㄧㄝˊ ㄩㄣˋ"], ["斜坡", "slope", "ㄒㄧㄝˊ ㄆㄛ"], ["樂器", "instruments", "ㄩㄝˋ ㄑㄧˋ"],
      ["學步車", "baby-walker", "ㄒㄩㄝˊ ㄅㄨˋ ㄔㄜ"], ["鞋墊", "insole", "ㄒㄧㄝˊ ㄉㄧㄢˋ"], ["接力棒", "relay-baton", "ㄐㄧㄝ ㄌㄧˋ ㄅㄤˋ"],
      ["鐵板燒", "teppanyaki", "ㄊㄧㄝˇ ㄅㄢˇ ㄕㄠ"], ["疊羅漢", "human-pyramid", "ㄉㄧㄝˊ ㄌㄨㄛˊ ㄏㄢˋ"], ["雀斑", "freckles", "ㄑㄩㄝˋ ㄅㄢ"],
      ["雪地", "snowfield", "ㄒㄩㄝˇ ㄉㄧˋ"], ["協力車", "tandem-bike", "ㄒㄧㄝˊ ㄌㄧˋ ㄔㄜ"], ["野薑花", "ginger-lily", "ㄧㄝˇ ㄐㄧㄤ ㄏㄨㄚ"],
      ["野豬", "wild-boar", "ㄧㄝˇ ㄓㄨ"],
      ["寫字", "writing", "ㄒㄧㄝˇ ㄗˋ"],
    ],
    ㄞ: [
      ["筷子", "chopsticks", "ㄎㄨㄞˋ ㄗ˙"], ["海", "sea", "ㄏㄞˇ"], ["白菜", "bok-choy", "ㄅㄞˊ ㄘㄞˋ"],
      ["外套", "coat", "ㄨㄞˋ ㄊㄠˋ"], ["海星", "starfish", "ㄏㄞˇ ㄒㄧㄥ"], ["賽車", "race-car", "ㄙㄞˋ ㄔㄜ"],
      ["排球", "volleyball", "ㄆㄞˊ ㄑㄧㄡˊ"],
      ["太空人", "astronaut", "ㄊㄞˋ ㄎㄨㄥ ㄖㄣˊ"], ["白板", "whiteboard", "ㄅㄞˊ ㄅㄢˇ"], ["百香果", "passion-fruit", "ㄅㄞˇ ㄒㄧㄤ ㄍㄨㄛˇ"],
      ["拐杖", "cane", "ㄍㄨㄞˇ ㄓㄤˋ"], ["檯燈", "desk-lamp", "ㄊㄞˊ ㄉㄥ"], ["颱風", "typhoon", "ㄊㄞˊ ㄈㄥ"],
      ["白鷺鷥", "egret", "ㄅㄞˊ ㄌㄨˋ ㄙ"], ["麥片", "cereal", "ㄇㄞˋ ㄆㄧㄢˋ"], ["海鷗", "seagull", "ㄏㄞˇ ㄡ"],
      ["怪獸", "monster", "ㄍㄨㄞˋ ㄕㄡˋ"],
      ["太空船", "spaceship", "ㄊㄞˋ ㄎㄨㄥ ㄔㄨㄢˊ"], ["蓋子", "lid", "ㄍㄞˋ ㄗ˙"], ["海獅", "sea-lion", "ㄏㄞˇ ㄕ"],
      ["白飯", "rice-bowl", "ㄅㄞˊ ㄈㄢˋ"], ["海帶", "kelp", "ㄏㄞˇ ㄉㄞˋ"], ["海膽", "sea-urchin", "ㄏㄞˇ ㄉㄢˇ"],
      ["海葵", "sea-anemone", "ㄏㄞˇ ㄎㄨㄟˊ"], ["彩帶", "streamers", "ㄘㄞˇ ㄉㄞˋ"], ["麥芽糖", "maltose-candy", "ㄇㄞˋ ㄧㄚˊ ㄊㄤˊ"],
      ["白蘿蔔", "daikon", "ㄅㄞˊ ㄌㄨㄛˊ ㄅㄛ˙"], ["海報", "poster", "ㄏㄞˇ ㄅㄠˋ"], ["篩子", "sieve", "ㄕㄞ ㄗ˙"],
      ["百合", "lily", "ㄅㄞˇ ㄏㄜˊ"], ["百葉窗", "window-blinds", "ㄅㄞˇ ㄧㄝˋ ㄔㄨㄤ"], ["百貨公司", "department-store", "ㄅㄞˇ ㄏㄨㄛˋ ㄍㄨㄥ ㄙ"],
      ["排水溝", "drain-ditch", "ㄆㄞˊ ㄕㄨㄟˇ ㄍㄡ"], ["麥穗", "wheat-ear", "ㄇㄞˋ ㄙㄨㄟˋ"], ["太陽餅", "sun-cake", "ㄊㄞˋ ㄧㄤˊ ㄅㄧㄥˇ"],
      ["白色", "color-white", "ㄅㄞˊ ㄙㄜˋ"],
    ],
    ㄟ: [
      ["貝殼", "shell", "ㄅㄟˋ ㄎㄜˊ"], ["水", "water", "ㄕㄨㄟˇ"], ["背包", "backpack", "ㄅㄟ ㄅㄠ"],
      ["黑板", "blackboard", "ㄏㄟ ㄅㄢˇ"], ["北極熊", "polar-bear", "ㄅㄟˇ ㄐㄧˊ ㄒㄩㄥˊ"], ["水母", "jellyfish", "ㄕㄨㄟˇ ㄇㄨˇ"],
      ["梅花", "plum-blossom", "ㄇㄟˊ ㄏㄨㄚ"],
      ["被子", "quilt", "ㄅㄟˋ ㄗ˙"], ["雷", "thunder", "ㄌㄟˊ"], ["水龍頭", "faucet", "ㄕㄨㄟˇ ㄌㄨㄥˊ ㄊㄡˊ"],
      ["水管", "hose", "ㄕㄨㄟˇ ㄍㄨㄢˇ"], ["睡衣", "pajamas", "ㄕㄨㄟˋ ㄧ"], ["衛生紙", "toilet-paper", "ㄨㄟˋ ㄕㄥ ㄓˇ"],
      ["微波爐", "microwave", "ㄨㄟˊ ㄅㄛ ㄌㄨˊ"], ["桂圓", "longan", "ㄍㄨㄟˋ ㄩㄢˊ"], ["水餃", "dumplings", "ㄕㄨㄟˇ ㄐㄧㄠˇ"],
      ["黑貓", "black-cat", "ㄏㄟ ㄇㄠ"],
      ["水果", "fruit-basket", "ㄕㄨㄟˇ ㄍㄨㄛˇ"], ["水彩", "watercolors", "ㄕㄨㄟˇ ㄘㄞˇ"], ["睡袋", "sleeping-bag", "ㄕㄨㄟˋ ㄉㄞˋ"],
      ["水牛", "water-buffalo", "ㄕㄨㄟˇ ㄋㄧㄡˊ"], ["水獺", "otter", "ㄕㄨㄟˇ ㄊㄚˋ"], ["圍兜", "bib", "ㄨㄟˊ ㄉㄡ"],
      ["圍棋", "go-game", "ㄨㄟˊ ㄑㄧˊ"], ["對講機", "walkie-talkie", "ㄉㄨㄟˋ ㄐㄧㄤˇ ㄐㄧ"], ["飛行員", "pilot", "ㄈㄟ ㄒㄧㄥˊ ㄩㄢˊ"],
      ["水上摩托車", "jet-ski", "ㄕㄨㄟˇ ㄕㄤˋ ㄇㄛˊ ㄊㄨㄛ ㄔㄜ"], ["培根", "bacon", "ㄆㄟˊ ㄍㄣ"], ["黑面琵鷺", "black-faced-spoonbill", "ㄏㄟ ㄇㄧㄢˋ ㄆㄧˊ ㄌㄨˋ"],
      ["水車", "waterwheel", "ㄕㄨㄟˇ ㄔㄜ"], ["錐子", "awl", "ㄓㄨㄟ ㄗ˙"], ["味噌湯", "miso-soup", "ㄨㄟˋ ㄘㄥ ㄊㄤ"],
      ["圍牆", "wall", "ㄨㄟˊ ㄑㄧㄤˊ"], ["飛蛾", "moth", "ㄈㄟ ㄜˊ"], ["水晶", "crystal", "ㄕㄨㄟˇ ㄐㄧㄥ"],
      ["水草", "water-weed", "ㄕㄨㄟˇ ㄘㄠˇ"],
      ["尾巴", "tail", "ㄨㄟˇ ㄅㄚ"],
      ["灰塵", "dust", "ㄏㄨㄟ ㄔㄣˊ"],
      ["睡覺", "sleeping", "ㄕㄨㄟˋ ㄐㄧㄠˋ"],
      ["妹妹", "family-little-sister", "ㄇㄟˋ ㄇㄟ˙"],
    ],
    ㄠ: [
      ["鳥", "bird", "ㄋㄧㄠˇ"], ["桃子", "peach", "ㄊㄠˊ ㄗ˙"], ["貓頭鷹", "owl", "ㄇㄠ ㄊㄡˊ ㄧㄥ"],
      ["鑰匙", "key", "ㄧㄠˋ ㄕ˙"], ["稻草人", "scarecrow", "ㄉㄠˋ ㄘㄠˇ ㄖㄣˊ"], ["寶寶", "baby", "ㄅㄠˇ ㄅㄠˇ"],
      ["刨冰", "shaved-ice", "ㄅㄠˋ ㄅㄧㄥ"],
      ["豹", "leopard", "ㄅㄠˋ"], ["島", "island", "ㄉㄠˇ"], ["哨子", "whistle", "ㄕㄠˋ ㄗ˙"],
      ["搖椅", "rocking-chair", "ㄧㄠˊ ㄧˇ"], ["腰果", "cashew", "ㄧㄠ ㄍㄨㄛˇ"], ["號角", "bugle", "ㄏㄠˋ ㄐㄧㄠˇ"],
      ["藥", "medicine", "ㄧㄠˋ"], ["包包", "bag", "ㄅㄠ ㄅㄠ"], ["稻子", "rice-plant", "ㄉㄠˋ ㄗ˙"],
      ["羔羊", "lamb", "ㄍㄠ ㄧㄤˊ"],
      ["遙控器", "remote-control", "ㄧㄠˊ ㄎㄨㄥˋ ㄑㄧˋ"], ["搖籃", "cradle", "ㄧㄠˊ ㄌㄢˊ"], ["錨", "anchor", "ㄇㄠˊ"],
      ["笑臉", "smiley-face", "ㄒㄧㄠˋ ㄌㄧㄢˇ"], ["保險箱", "safe", "ㄅㄠˇ ㄒㄧㄢˇ ㄒㄧㄤ"], ["雕像", "statue", "ㄉㄧㄠ ㄒㄧㄤˋ"],
      ["跳箱", "vaulting-box", "ㄊㄧㄠˋ ㄒㄧㄤ"], ["跳水", "diving", "ㄊㄧㄠˋ ㄕㄨㄟˇ"], ["茅屋", "thatched-hut", "ㄇㄠˊ ㄨ"],
      ["保鮮盒", "food-container", "ㄅㄠˇ ㄒㄧㄢ ㄏㄜˊ"], ["鮑魚", "abalone", "ㄅㄠˋ ㄩˊ"], ["跳板", "diving-board", "ㄊㄧㄠˋ ㄅㄢˇ"],
      ["簫", "xiao-flute", "ㄒㄧㄠ"], ["校長", "principal", "ㄒㄧㄠˋ ㄓㄤˇ"], ["沼澤", "swamp", "ㄓㄠˇ ㄗㄜˊ"],
      ["炒麵", "fried-noodles", "ㄔㄠˇ ㄇㄧㄢˋ"], ["草蓆", "straw-mat", "ㄘㄠˇ ㄒㄧˊ"], ["草堆", "haystack", "ㄘㄠˇ ㄉㄨㄟ"],
      ["鈔票", "banknotes", "ㄔㄠ ㄆㄧㄠˋ"],
      ["跳高", "high-jump", "ㄊㄧㄠˋ ㄍㄠ"],
    ],
    ㄡ: [
      ["牛", "cow", "ㄋㄧㄡˊ"], ["樓梯", "stairs", "ㄌㄡˊ ㄊㄧ"], ["溜滑梯", "slide", "ㄌㄧㄡ ㄏㄨㄚˊ ㄊㄧ"],
      ["手套", "gloves", "ㄕㄡˇ ㄊㄠˋ"], ["豆腐", "tofu", "ㄉㄡˋ ㄈㄨˇ"], ["柳丁", "orange", "ㄌㄧㄡˇ ㄉㄧㄥ"],
      ["口琴", "harmonica", "ㄎㄡˇ ㄑㄧㄣˊ"],
      ["漏斗", "funnel", "ㄌㄡˋ ㄉㄡˇ"], ["豆漿", "soy-milk", "ㄉㄡˋ ㄐㄧㄤ"], ["藕", "lotus-root", "ㄡˇ"],
      ["柚子", "pomelo", "ㄧㄡˋ ㄗ˙"], ["九", "nine", "ㄐㄧㄡˇ"], ["粥", "congee", "ㄓㄡ"],
      ["袖子", "sleeve", "ㄒㄧㄡˋ ㄗ˙"], ["六", "six", "ㄌㄧㄡˋ"], ["樓房", "building", "ㄌㄡˊ ㄈㄤˊ"],
      ["斗笠", "bamboo-hat", "ㄉㄡˇ ㄌㄧˋ"],
      ["手指", "finger", "ㄕㄡˇ ㄓˇ"], ["郵差", "mail-carrier", "ㄧㄡˊ ㄔㄞ"], ["游泳池", "swimming-pool", "ㄧㄡˊ ㄩㄥˇ ㄔˊ"],
      ["救生衣", "life-jacket", "ㄐㄧㄡˋ ㄕㄥ ㄧ"], ["收音機", "radio", "ㄕㄡ ㄧㄣ ㄐㄧ"], ["油漆", "paint", "ㄧㄡˊ ㄑㄧ"],
      ["柳樹", "willow-tree", "ㄌㄧㄡˇ ㄕㄨˋ"], ["幼稚園", "kindergarten", "ㄧㄡˋ ㄓˋ ㄩㄢˊ"], ["優格", "yogurt", "ㄧㄡ ㄍㄜˊ"],
      ["豆芽", "bean-sprouts", "ㄉㄡˋ ㄧㄚˊ"], ["守門員", "goalkeeper", "ㄕㄡˇ ㄇㄣˊ ㄩㄢˊ"], ["手臂", "arm", "ㄕㄡˇ ㄅㄧˋ"],
      ["手帕", "handkerchief", "ㄕㄡˇ ㄆㄚˋ"], ["手鐲", "bangle", "ㄕㄡˇ ㄓㄨㄛˊ"], ["皺紋", "wrinkles", "ㄓㄡˋ ㄨㄣˊ"],
      ["手肘", "elbow", "ㄕㄡˇ ㄓㄡˇ"], ["留聲機", "gramophone", "ㄌㄧㄡˊ ㄕㄥ ㄐㄧ"], ["獸醫", "vet", "ㄕㄡˋ ㄧ"],
      ["臭豆腐", "stinky-tofu", "ㄔㄡˋ ㄉㄡˋ ㄈㄨˇ"],
    ],
    ㄢ: [
      ["蛋", "egg", "ㄉㄢˋ"], ["山", "mountain", "ㄕㄢ"], ["扇子", "hand-fan", "ㄕㄢˋ ㄗ˙"],
      ["鏟子", "shovel", "ㄔㄢˇ ㄗ˙"], ["毯子", "blanket", "ㄊㄢˇ ㄗ˙"], ["帆船", "sailboat", "ㄈㄢˊ ㄔㄨㄢˊ"],
      ["籃球", "basketball", "ㄌㄢˊ ㄑㄧㄡˊ"],
      ["便當", "bento", "ㄅㄧㄢˋ ㄉㄤ"], ["板凳", "bench", "ㄅㄢˇ ㄉㄥˋ"], ["短褲", "shorts", "ㄉㄨㄢˇ ㄎㄨˋ"],
      ["劍", "sword", "ㄐㄧㄢˋ"], ["鹽", "salt", "ㄧㄢˊ"], ["欄杆", "railing", "ㄌㄢˊ ㄍㄢ"],
      ["甘蔗", "sugarcane", "ㄍㄢ ㄓㄜˋ"], ["電腦", "computer", "ㄉㄧㄢˋ ㄋㄠˇ"], ["閃電", "lightning", "ㄕㄢˇ ㄉㄧㄢˋ"],
      ["蘭花", "orchid", "ㄌㄢˊ ㄏㄨㄚ"],
      ["玩具", "toys", "ㄨㄢˊ ㄐㄩˋ"], ["圓形", "circle", "ㄩㄢˊ ㄒㄧㄥˊ"], ["鰻魚", "eel", "ㄇㄢˊ ㄩˊ"],
      ["變色龍", "chameleon", "ㄅㄧㄢˋ ㄙㄜˋ ㄌㄨㄥˊ"], ["肩膀", "shoulder", "ㄐㄧㄢ ㄅㄤˇ"], ["煙囪", "chimney", "ㄧㄢ ㄘㄨㄥ"],
      ["元寶", "gold-ingot", "ㄩㄢˊ ㄅㄠˇ"], ["攤子", "food-stall", "ㄊㄢ ㄗ˙"], ["電影院", "cinema", "ㄉㄧㄢˋ ㄧㄥˇ ㄩㄢˋ"],
      ["箭頭", "arrow-sign", "ㄐㄧㄢˋ ㄊㄡˊ"], ["鍊子", "chain", "ㄌㄧㄢˋ ㄗ˙"], ["店員", "shop-clerk", "ㄉㄧㄢˋ ㄩㄢˊ"],
      ["扮家家酒", "playing-house", "ㄅㄢˋ ㄐㄧㄚ ㄐㄧㄚ ㄐㄧㄡˇ"], ["反光鏡", "convex-mirror", "ㄈㄢˇ ㄍㄨㄤ ㄐㄧㄥˋ"], ["顯微鏡", "microscope", "ㄒㄧㄢˇ ㄨㄟˊ ㄐㄧㄥˋ"],
      ["轉椅", "swivel-chair", "ㄓㄨㄢˇ ㄧˇ"], ["傳單", "flyer", "ㄔㄨㄢˊ ㄉㄢ"], ["餐廳", "restaurant", "ㄘㄢ ㄊㄧㄥ"],
      ["棉花", "cotton", "ㄇㄧㄢˊ ㄏㄨㄚ"], ["轉盤", "spinner", "ㄓㄨㄢˇ ㄆㄢˊ"], ["山谷", "valley", "ㄕㄢ ㄍㄨˇ"],
      ["冠軍", "champion", "ㄍㄨㄢˋ ㄐㄩㄣ"],
    ],
    ㄣ: [
      ["枕頭", "pillow", "ㄓㄣˇ ㄊㄡ˙"], ["信封", "envelope", "ㄒㄧㄣˋ ㄈㄥ"], ["盆栽", "potted-plant", "ㄆㄣˊ ㄗㄞ"],
      ["蚊子", "mosquito", "ㄨㄣˊ ㄗ˙"], ["針", "needle", "ㄓㄣ"], ["輪胎", "tire", "ㄌㄨㄣˊ ㄊㄞ"],
      ["春聯", "couplets", "ㄔㄨㄣ ㄌㄧㄢˊ"],
      ["金幣", "gold-coin", "ㄐㄧㄣ ㄅㄧˋ"], ["印章", "seal", "ㄧㄣˋ ㄓㄤ"], ["音符", "music-note", "ㄧㄣ ㄈㄨˊ"],
      ["蚊香", "mosquito-coil", "ㄨㄣˊ ㄒㄧㄤ"], ["本子", "notebook", "ㄅㄣˇ ㄗ˙"], ["盆子", "basin", "ㄆㄣˊ ㄗ˙"],
      ["信箱", "mailbox", "ㄒㄧㄣˋ ㄒㄧㄤ"], ["門鈴", "doorbell", "ㄇㄣˊ ㄌㄧㄥˊ"], ["問號", "question-mark", "ㄨㄣˋ ㄏㄠˋ"],
      ["針筒", "syringe", "ㄓㄣ ㄊㄨㄥˇ"],
      ["金龜子", "june-beetle", "ㄐㄧㄣ ㄍㄨㄟ ㄗˇ"], ["銀行", "bank", "ㄧㄣˊ ㄏㄤˊ"], ["飲料", "drink", "ㄧㄣˇ ㄌㄧㄠˋ"],
      ["軍人", "soldier", "ㄐㄩㄣ ㄖㄣˊ"], ["新郎", "groom", "ㄒㄧㄣ ㄌㄤˊ"], ["鱗片", "fish-scales", "ㄌㄧㄣˊ ㄆㄧㄢˋ"],
      ["溫泉", "hot-spring", "ㄨㄣ ㄑㄩㄢˊ"], ["蚊帳", "mosquito-net", "ㄨㄣˊ ㄓㄤˋ"], ["門牌", "house-number", "ㄇㄣˊ ㄆㄞˊ"],
      ["金針菇", "enoki", "ㄐㄧㄣ ㄓㄣ ㄍㄨ"], ["銀河", "milky-way", "ㄧㄣˊ ㄏㄜˊ"], ["音響", "speaker", "ㄧㄣ ㄒㄧㄤˇ"],
      ["銀杏", "ginkgo", "ㄧㄣˊ ㄒㄧㄥˋ"], ["溫室", "greenhouse", "ㄨㄣ ㄕˋ"], ["粉餅", "powder-compact", "ㄈㄣˇ ㄅㄧㄥˇ"],
      ["偵探", "detective", "ㄓㄣ ㄊㄢˋ"], ["文鳥", "java-sparrow", "ㄨㄣˊ ㄋㄧㄠˇ"], ["運動會", "sports-day", "ㄩㄣˋ ㄉㄨㄥˋ ㄏㄨㄟˋ"],
      ["餛飩", "wonton", "ㄏㄨㄣˊ ㄉㄨㄣˋ"],
      ["奔跑", "running-fast", "ㄅㄣ ㄆㄠˇ"], ["唇膏", "lip-balm", "ㄔㄨㄣˊ ㄍㄠ"], ["人參", "ginseng", "ㄖㄣˊ ㄕㄣ"],
    ],
    ㄤ: [
      ["羊", "sheep", "ㄧㄤˊ"], ["房子", "house", "ㄈㄤˊ ㄗ˙"], ["鋼琴", "piano", "ㄍㄤ ㄑㄧㄣˊ"],
      ["螳螂", "mantis", "ㄊㄤˊ ㄌㄤˊ"], ["狼", "wolf", "ㄌㄤˊ"], ["黃瓜", "cucumber", "ㄏㄨㄤˊ ㄍㄨㄚ"],
      ["箱子", "suitcase", "ㄒㄧㄤ ㄗ˙"],
      ["向日葵", "sunflower", "ㄒㄧㄤˋ ㄖˋ ㄎㄨㄟˊ"], ["橡皮擦", "eraser", "ㄒㄧㄤˋ ㄆㄧˊ ㄘㄚ"], ["楊桃", "starfruit", "ㄧㄤˊ ㄊㄠˊ"],
      ["薑", "ginger", "ㄐㄧㄤ"], ["醬油", "soy-sauce", "ㄐㄧㄤˋ ㄧㄡˊ"], ["網球", "tennis-ball", "ㄨㄤˇ ㄑㄧㄡˊ"],
      ["網子", "net", "ㄨㄤˇ ㄗ˙"], ["棒球", "baseball", "ㄅㄤˋ ㄑㄧㄡˊ"], ["望遠鏡", "telescope", "ㄨㄤˋ ㄩㄢˇ ㄐㄧㄥˋ"],
      ["涼鞋", "sandals", "ㄌㄧㄤˊ ㄒㄧㄝˊ"],
      ["雙胞胎", "twins", "ㄕㄨㄤ ㄅㄠ ㄊㄞ"], ["雙層巴士", "double-decker-bus", "ㄕㄨㄤ ㄘㄥˊ ㄅㄚ ㄕˋ"], 
      ["港口", "harbor", "ㄍㄤˇ ㄎㄡˇ"], ["蟑螂", "cockroach", "ㄓㄤ ㄌㄤˊ"], ["商店", "shop", "ㄕㄤ ㄉㄧㄢˋ"],
      ["洋裝", "dress", "ㄧㄤˊ ㄓㄨㄤ"], ["槳", "paddle", "ㄐㄧㄤˇ"], ["獎牌", "medal", "ㄐㄧㄤˇ ㄆㄞˊ"],
      ["香水", "perfume", "ㄒㄧㄤ ㄕㄨㄟˇ"], ["巷子", "alley", "ㄒㄧㄤˋ ㄗ˙"], ["躺椅", "deck-chair", "ㄊㄤˇ ㄧˇ"],
      ["洋芋片", "potato-chips", "ㄧㄤˊ ㄩˋ ㄆㄧㄢˋ"], ["獎狀", "certificate", "ㄐㄧㄤˇ ㄓㄨㄤˋ"], ["相簿", "photo-album", "ㄒㄧㄤˋ ㄅㄨˋ"],
      ["香爐", "incense-burner", "ㄒㄧㄤ ㄌㄨˊ"], ["香包", "scented-sachet", "ㄒㄧㄤ ㄅㄠ"], ["長袍", "robe", "ㄔㄤˊ ㄆㄠˊ"],
      ["糖葫蘆", "candied-hawthorn", "ㄊㄤˊ ㄏㄨˊ ㄌㄨˊ"], ["廣場", "plaza", "ㄍㄨㄤˇ ㄔㄤˇ"],
      ["黃金", "gold-bars", "ㄏㄨㄤˊ ㄐㄧㄣ"],
      ["黃色", "color-yellow", "ㄏㄨㄤˊ ㄙㄜˋ"],
    ],
    ㄥ: [
      ["星星", "stars", "ㄒㄧㄥ ㄒㄧㄥ"], ["熊", "bear", "ㄒㄩㄥˊ"], ["鈴鐺", "bell", "ㄌㄧㄥˊ ㄉㄤ"],
      ["蜻蜓", "dragonfly", "ㄑㄧㄥ ㄊㄧㄥˊ"], ["公主", "princess", "ㄍㄨㄥ ㄓㄨˇ"], ["繩子", "rope", "ㄕㄥˊ ㄗ˙"],
      ["熊貓", "panda", "ㄒㄩㄥˊ ㄇㄠ"],
      ["燈塔", "lighthouse", "ㄉㄥ ㄊㄚˇ"], ["冬瓜", "winter-melon", "ㄉㄨㄥ ㄍㄨㄚ"], ["龍舟", "dragon-boat", "ㄌㄨㄥˊ ㄓㄡ"],
      ["螢火蟲", "firefly", "ㄧㄥˊ ㄏㄨㄛˇ ㄔㄨㄥˊ"], ["繃帶", "bandage", "ㄅㄥ ㄉㄞˋ"], ["蒙古包", "yurt", "ㄇㄥˊ ㄍㄨˇ ㄅㄠ"],
      ["冷氣機", "air-conditioner", "ㄌㄥˇ ㄑㄧˋ ㄐㄧ"], ["正方形", "square", "ㄓㄥˋ ㄈㄤ ㄒㄧㄥˊ"], ["拱門", "archway", "ㄍㄨㄥˇ ㄇㄣˊ"],
      ["嬰兒車", "stroller", "ㄧㄥ ㄦˊ ㄔㄜ"],
      ["釘子", "nail", "ㄉㄧㄥ ㄗ˙"], ["井", "well", "ㄐㄧㄥˇ"], ["影子", "shadow", "ㄧㄥˇ ㄗ˙"],
      ["營火", "campfire", "ㄧㄥˊ ㄏㄨㄛˇ"], ["蛹", "pupa", "ㄩㄥˇ"], ["屏風", "folding-screen", "ㄆㄧㄥˊ ㄈㄥ"],
      ["捧花", "bouquet", "ㄆㄥˇ ㄏㄨㄚ"], ["中國結", "chinese-knot", "ㄓㄨㄥ ㄍㄨㄛˊ ㄐㄧㄝˊ"], ["藤蔓", "vine", "ㄊㄥˊ ㄇㄢˋ"],
      ["冰雹", "hailstones", "ㄅㄧㄥ ㄅㄠˊ"], ["碰碰船", "bumper-boat", "ㄆㄥˋ ㄆㄥˋ ㄔㄨㄢˊ"],
      ["蘋果派", "apple-pie", "ㄆㄧㄥˊ ㄍㄨㄛˇ ㄆㄞˋ"], ["風浪板", "windsurf-board", "ㄈㄥ ㄌㄤˋ ㄅㄢˇ"], ["風向袋", "windsock", "ㄈㄥ ㄒㄧㄤˋ ㄉㄞˋ"],
      ["鐘樓", "clock-tower", "ㄓㄨㄥ ㄌㄡˊ"], ["城牆", "city-wall", "ㄔㄥˊ ㄑㄧㄤˊ"], ["乘客", "passengers", "ㄔㄥˊ ㄎㄜˋ"],
      ["停車場", "parking-lot", "ㄊㄧㄥˊ ㄔㄜ ㄔㄤˇ"],
      ["紅色", "color-red", "ㄏㄨㄥˊ ㄙㄜˋ"],
    ],
    ㄦ: [
      ["耳機", "headphones", "ㄦˇ ㄐㄧ"], ["耳環", "earrings", "ㄦˇ ㄏㄨㄢˊ"], ["耳罩", "earmuffs", "ㄦˇ ㄓㄠˋ"],
      ["二", "two", "ㄦˋ"], ["二胡", "erhu", "ㄦˋ ㄏㄨˊ"], ["兒童", "children", "ㄦˊ ㄊㄨㄥˊ"],
      ["耳塞", "earplugs", "ㄦˇ ㄙㄞ"], ["耳挖子", "ear-pick", "ㄦˇ ㄨㄚ ㄗ˙"],
      ["耳垂", "earlobe", "ㄦˇ ㄔㄨㄟˊ"], ["兒童樂園", "kids-amusement-park", "ㄦˊ ㄊㄨㄥˊ ㄌㄜˋ ㄩㄢˊ"],
      ["兒子", "son", "ㄦˊ ㄗ˙"],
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
    // 2026-12-22 第三批 (每個注音再增加10個圖)
    ["ice-cubes", "diamond"], ["ice-cubes", "shaved-ice"], ["popsicle", "ice-cream"], ["iceberg", "mountain"], ["white-cloud", "cloud"], ["white-cloud", "dark-cloud"],
    ["dark-cloud", "cloud"], ["dark-cloud", "thunder"], ["thunder", "lightning"], ["lightning", "typhoon"], ["handbag", "bag"], ["handbag", "wallet"],
    ["bag", "wallet"], ["handbag", "backpack"], ["school-bag", "backpack"], ["school-bag", "suitcase"], ["bag", "backpack"], ["instant-noodles", "noodles"],
    ["instant-noodles", "ramen"], ["noodles", "ramen"], ["congee", "bowl"], ["congee", "ramen"], ["milk-tea", "bubble-tea"], ["milk-tea", "milk"],
    ["milk-tea", "juice"], ["soy-milk", "milk"], ["soy-milk", "milk-tea"], ["cocoa", "coffee"], ["cocoa", "cup"], ["coffee", "cup"],
    ["teacup", "cup"], ["teacup", "coffee"], ["soda", "cola"], ["soda", "juice"], ["bottle", "water-bottle"], ["bottle", "baby-bottle"],
    ["kettle", "water-bottle"], ["kettle", "bottle"], ["thermos", "kettle"], ["thermos", "water-bottle"], ["green-pepper", "chili"], ["bike-helmet", "helmet"],
    ["bike-helmet", "hat"], ["straw-hat", "hat"], ["straw-hat", "bamboo-hat"], ["bamboo-hat", "hat"], ["ball", "rubber-ball"], ["ball", "soccer-ball"],
    ["ball", "volleyball"], ["ball", "basketball"], ["ball", "earth"], ["tennis-ball", "ball"], ["baseball", "ball"], ["baseball", "tennis-ball"],
    ["ping-pong", "ball"], ["ping-pong", "tennis-ball"], ["bowling", "ball"], ["racket", "tennis-ball"], ["racket", "ping-pong"], ["racket", "shuttlecock"],
    ["wall-clock", "alarm-clock"], ["wall-clock", "watch"], ["light-bulb", "lamp"], ["desk-lamp", "lamp"], ["desk-lamp", "light-bulb"], ["sky-lantern", "lantern"],
    ["carousel-lamp", "lantern"], ["carousel-lamp", "sky-lantern"], ["dairy-cow", "cow"], ["horn", "cow"], ["brown-bear", "bear"], ["brown-bear", "polar-bear"],
    ["brown-bear", "panda"], ["koala", "bear"], ["bike", "bicycle"], ["bike", "scooter"], ["bike", "tricycle"], ["stroller", "tricycle"],
    ["footprints", "foot"], ["mechanical-pencil", "pencil"], ["mechanical-pencil", "ballpoint"], ["ballpoint", "pencil"], ["ballpoint", "markers"], ["writing-brush", "pencil"],
    ["lawn", "grass"], ["vegetable-garden", "lawn"], ["vegetable-garden", "grass"], ["shopping-basket", "basket"], ["shopping-basket", "bucket"], ["dining-table", "table"],
    ["bench", "chair"], ["bench", "sofa"], ["rocking-chair", "chair"], ["rocking-chair", "sofa"], ["basin", "washbasin"], ["basin", "bucket"],
    ["washbasin", "bucket"], ["washbasin", "bathtub"], ["notebook", "textbook"], ["notebook", "book"], ["textbook", "book"], ["textbook", "dictionary"],
    ["sandals", "slippers"], ["sandals", "shoes"], ["rain-boots", "boots"], ["rain-boots", "shoes"], ["boots", "shoes"], ["high-heels", "shoes"],
    ["four", "two"], ["five", "two"], ["six", "two"], ["eight", "two"], ["nine", "two"], ["four", "five"],
    ["six", "nine"], ["eight", "nine"], ["singer", "microphone"], ["saucer", "plate"], ["tray", "plate"], ["saucer", "tray"],
    ["softshell-turtle", "turtle"], ["goldfish", "fish"], ["tropical-fish", "fish"], ["carp", "fish"], ["goldfish", "tropical-fish"], ["goldfish", "carp"],
    ["tropical-fish", "carp"], ["goldfish", "fish-tank"], ["carp", "fish-tank"], ["pufferfish", "fish"], ["sparrow", "bird"], ["swallow", "bird"],
    ["seagull", "bird"], ["eagle", "bird"], ["egret", "bird"], ["woodpecker", "bird"], ["parrot", "bird"], ["sparrow", "swallow"],
    ["seagull", "pigeon"], ["egret", "swan"], ["egret", "goose"], ["eagle", "owl"], ["chick", "chicken"], ["chick", "duck"],
    ["chick", "egg"], ["lamb", "sheep"], ["goat", "sheep"], ["lamb", "goat"], ["black-cat", "cat"], ["leopard", "cat"],
    ["leopard", "tiger"], ["microwave", "oven"], ["quilt", "blanket"], ["quilt", "bed"], ["mop", "broom"], ["hotpot", "pot"],
    ["frying-pan", "pot"], ["jam", "honey"], ["forest", "tree"], ["pine-tree", "tree"], ["pine-tree", "christmas-tree"], ["christmas-tree", "tree"],
    ["banyan", "tree"], ["forest", "pine-tree"], ["banyan", "forest"], ["orchid", "flower"], ["lotus", "flower"], ["peach-blossom", "flower"],
    ["peach-blossom", "plum-blossom"], ["tulip", "flower"], ["violet", "flower"], ["sunflower", "flower"], ["dandelion", "flower"], ["lighthouse", "tower"],
    ["building", "house"], ["building", "school"], ["village", "house"], ["tower", "castle"], ["temple", "castle"], ["temple", "house"],
    ["yurt", "tent"], ["doghouse", "house"], ["sausage", "ham"], ["youtiao", "bread"], ["potstickers", "dumplings"], ["spring-roll", "potstickers"],
    ["tangyuan", "rice-ball"], ["nian-gao", "cake"], ["gummy", "candy"], ["cheese", "butter"], ["cheese", "cake"], ["butter", "cake"],
    ["pudding", "jelly"], ["jelly", "cake"], ["wax-apple", "chili"], ["wax-apple", "green-pepper"], ["guava", "apple"], ["guava", "pear"],
    ["pomelo", "orange"], ["pomelo", "mandarin"], ["pomelo", "pear"], ["lychee", "strawberry"], ["longan", "grapes"], ["longan", "lychee"],
    ["cantaloupe", "watermelon"], ["winter-melon", "watermelon"], ["winter-melon", "cantaloupe"], ["bitter-melon", "cucumber"], ["loofah", "cucumber"], ["bitter-melon", "loofah"],
    ["taro", "sweet-potato"], ["lotus-root", "sweet-potato"], ["garlic", "onion"], ["mango", "lemon"], ["mango", "pear"], ["passion-fruit", "orange"],
    ["starfruit", "stars"], ["starfish", "starfruit"], ["olive", "grapes"], ["pistachio", "peanut"], ["cashew", "peanut"], ["shiitake", "mushroom"],
    ["seeds", "peanut"], ["clam", "shell"], ["pearl", "shell"], ["seahorse", "dragon"], ["lobster", "crab"], ["crocodile", "dino"],
    ["crocodile", "dragon"], ["centipede", "caterpillar"], ["earthworm", "snake"], ["earthworm", "caterpillar"], ["centipede", "snake"], ["cricket", "ant"],
    ["river", "sea"], ["river", "pond"], ["river", "beach"], ["river", "fountain"], ["firefly", "bee"], ["cicada", "bee"], ["cicada", "fly"], ["silkworm", "caterpillar"], ["beaver", "mouse"],
    ["ostrich", "chicken"], ["ostrich", "goose"], ["goose-feather", "feather"], ["goose-feather", "goose"], ["bird-nest", "egg"], ["birdcage", "bird"],
    ["puppet", "doll"], ["marionette", "doll"], ["puppet", "marionette"], ["angel", "princess"], ["santa", "grandpa"], ["clown", "boy"],
    ["superhero", "boy"], ["farmer", "dad"], ["astronaut", "robot"], ["alien", "robot"], ["monster", "dino"], ["eyes", "nose"],
    ["eyebrows", "nose"], ["eyes", "eyebrows"], ["hair", "girl"], ["earplugs", "ear"], ["ear-pick", "ear"], ["earplugs", "ear-pick"],
    ["earplugs", "earrings"], ["helicopter", "plane"], ["ufo", "plane"], ["rocket", "plane"], ["parachute", "balloons"], ["parachute", "hot-air-balloon"],
    ["police-car", "car"], ["police-car", "ambulance"], ["taxi", "car"], ["taxi", "police-car"], ["tractor", "truck"], ["shopping-cart", "car"],
    ["rickshaw", "car"], ["submarine", "ship"], ["canoe", "ship"], ["canoe", "sailboat"], ["dragon-boat", "ship"], ["dragon-boat", "canoe"],
    ["sled", "scooter"], ["skateboard", "scooter"], ["fishing-rod", "fishing-pole"], ["net", "fishing-rod"], ["cane", "umbrella"], ["whiteboard", "blackboard"],
    ["whiteboard", "board-eraser"], ["eraser", "board-eraser"], ["chalk", "crayons"], ["chalk", "pencil"], ["pencil-cup", "cup"], ["pencil-cup", "pencil"],
    ["drawing-compass", "ruler"], ["triangle", "triangle-instrument"], ["triangle", "traffic-cone"], ["square", "box"], ["checkered", "square"], ["gift", "box"],
    ["red-envelope", "envelope"], ["red-envelope", "card"], ["stamp", "card"], ["stamp", "stickers"], ["post-box", "mailbox"], ["mailbox", "box"],
    ["phone", "computer"], ["air-conditioner", "fridge"], ["washing-machine", "fridge"], ["microwave", "fridge"], ["electric-fan", "wind-chime"], ["socket", "door"],
    ["doorbell", "bell"], ["archway", "door"], ["curtains", "window"], ["railing", "ladder"], ["shelf", "cabinet"], ["shelf", "ladder"],
    ["cabinet", "fridge"], ["cabinet", "door"], ["toilet", "bathtub"], ["restroom", "toilet"], ["toilet-paper", "towel"], ["rag", "towel"],
    ["quilt", "pillow"], ["cushion", "pillow"], ["pajamas", "shirt"], ["sweater", "shirt"], ["sweater", "coat"], ["vest", "shirt"],
    ["sleeve", "shirt"], ["sleeve", "sweater"], ["suit", "coat"], ["apron", "shirt"], ["shorts", "pants"], ["cape", "scarf"],
    ["belt", "rope"], ["jump-rope", "rope"], ["hose", "rope"], ["swim-ring", "tire"], ["swim-ring", "rubber-ball"], ["bandage", "hand"],
    ["seal", "stamp"], ["music-note", "bell"], ["question-mark", "two"], ["whistle", "microphone"], ["bugle", "trumpet"], ["tambourine", "drum"],
    ["gong", "drum"], ["triangle-instrument", "bell"], ["guitar", "violin"], ["guzheng", "erhu"], ["guzheng", "piano"], ["xiangqi", "chinese-checkers"],
    ["chinese-checkers", "blocks"], ["chinese-checkers", "marbles"], ["chinese-checkers", "stars"], ["jigsaw", "blocks"], ["darts", "target"], ["compass", "watch"], ["compass", "alarm-clock"], ["hourglass", "alarm-clock"],
    ["thermometer", "pencil"], ["syringe", "pencil"], ["telescope", "kaleidoscope"], ["iron", "shoes"], ["spatula", "shovel"], ["spatula", "spoon"],
    ["cleaver", "knife"], ["knife", "sword"], ["sword", "axe"], ["axe", "shovel"], ["pliers", "scissors"], ["tweezers", "scissors"],
    ["clothes-pin", "hair-clip"], ["hook", "hanger"], ["safety-pin", "hair-clip"], ["drill", "screw"], ["funnel", "cup"], ["medicine", "candy"],
    ["gummy", "medicine"], ["soap", "blocks"], ["toothpaste", "toothbrush"], ["comb", "toothbrush"], ["hair-dryer", "microphone"], ["fountain", "sea"],
    ["pond", "sea"], ["island", "sea"], ["beach", "sea"], ["volcano", "mountain"], ["iceberg", "sea"], ["fountain", "pond"],
    ["traffic-light", "lamp"], ["traffic-cone", "carrot"], ["bus-stop", "bus"], ["railway", "train"], ["picnic", "sandwich"], ["breakfast", "toast"],
    ["salad", "spinach"], ["seaweed", "spinach"], ["water-spinach", "spinach"], ["water-spinach", "bok-choy"], ["tea-leaves", "leaf"], ["rice-plant", "grass"],
    ["sugarcane", "bamboo"], ["loofah", "bamboo-shoot"], ["bbq", "pot"], ["steak", "bread"], ["fried-rice", "bowl"], ["bento", "box"],
    ["steamer", "pot"], ["steak", "rice-ball"], ["jerky", "cookie"], ["bawan", "pudding"], ["cereal", "bowl"], ["scallion-pancake", "pizza"],
    ["fish-balls", "bubbles"], ["gold-coin", "earth"], ["gold-coin", "moon"], ["white-cloud", "sheep"], ["snowflake", "stars"], ["fireworks", "firecrackers"],
    ["firecrackers", "lantern"], ["wind-chime", "bell"], ["mosquito-coil", "snail"], ["mosquito-coil", "snake"], ["maze", "map"], ["ink", "cola"],
    ["soy-sauce", "cola"], ["soy-sauce", "ink"], ["ketchup", "soy-sauce"], ["ketchup", "tomato"], ["salt", "cotton-candy"], ["eight", "snowflake"],
    // 2026-12-22 第四批 (再多做20個)
    ["popcorn", "cotton-candy"], ["roly-poly-toy", "doll"], ["gecko", "lizard"], ["gecko", "chameleon"], ["lizard", "chameleon"], ["lizard", "crocodile"],
    ["crosswalk", "zebra"], ["crosswalk", "sidewalk"], ["crosswalk", "railway-crossing"], ["sidewalk", "alley"], ["crossroads", "crosswalk"], ["crossroads", "traffic-light"],
    ["newspaper", "magazine"], ["newspaper", "book"], ["magazine", "book"], ["poster", "flyer"], ["poster", "bulletin-board"], ["flyer", "newspaper"],
    ["igloo", "yurt"], ["igloo", "snowman"], ["braid", "ponytail"], ["braid", "hair"], ["ponytail", "hair"], ["wig", "hair"],
    ["throw-pillow", "pillow"], ["throw-pillow", "cushion"], ["bug-net", "net"], ["bug-net", "fishing-net"], ["fishing-net", "net"], ["parcel", "box"],
    ["parcel", "gift"], ["parcel", "cardboard-box"], ["cardboard-box", "box"], ["cardboard-box", "suitcase"], ["dustpan", "shovel"], ["dustpan", "broom"],
    ["icicles", "iceberg"], ["icicles", "ice-cubes"], ["convenience-store", "shop"], ["convenience-store", "grocery-store"], ["grocery-store", "shop"], ["fast-food", "shop"],
    ["restaurant", "shop"], ["school-shop", "shop"], ["department-store", "building"], ["department-store", "shop"], ["fireplace", "stove-fire"], ["fireplace", "space-heater"],
    ["glove-puppet-show", "puppet"], ["glove-puppet-show", "shadow-puppets"], ["shadow-puppets", "marionette"], ["pencil-case", "pencil-cup"], ["pencil-case", "stationery"], ["stationery", "pencil"],
    ["gemstone", "diamond"], ["gemstone", "crystal"], ["crystal", "diamond"], ["amethyst", "crystal"], ["amethyst", "gemstone"], ["jade", "ring"],
    ["jade", "gold-coin"], ["bulletin-board", "blackboard"], ["bulletin-board", "whiteboard"], ["cloth-sack", "bag"], ["cloth-sack", "canvas-tote"], ["canvas-tote", "handbag"],
    ["canvas-tote", "paper-bag"], ["paper-bag", "plastic-bag"], ["waterfall", "fountain"], ["waterfall", "spring-water"], ["spring-water", "river"], ["hot-spring", "pond"],
    ["hot-spring", "bathtub"], ["piggy-bank", "pig"], ["piggy-bank", "safe"], ["bumper-car", "race-car"], ["bumper-car", "bumper-boat"], ["bumper-boat", "canoe"],
    ["bubble-gum", "chewing-gum"], ["bubble-gum", "bubbles"], ["chewing-gum", "candy"], ["cream-puff", "bun"], ["cream-puff", "bread"], ["watering-can", "teapot"],
    ["watering-can", "kettle"], ["rake", "broom"], ["rake", "fork"], ["century-egg", "egg"], ["braised-egg", "egg"], ["fried-egg", "egg"],
    ["fried-egg", "frying-pan"], ["fried-egg", "pudding"], ["braised-egg", "century-egg"], ["running-track", "race"], ["race", "sneakers"], ["police-station", "police-car"],
    ["police-officer", "police-car"], ["police-officer", "firefighter"], ["police-officer", "soldier"], ["spray-bottle", "perfume"], ["spray-bottle", "watering-can"], ["grapefruit", "pomelo"],
    ["grapefruit", "orange"], ["pork-ribs", "meat"], ["pork-ribs", "ham"], ["pork-knuckle", "meat"], ["tape-measure", "ruler"], ["tape-measure", "tape"],
    ["balance-beam", "monkey-bar"], ["kimchi", "cabbage"], ["railway-crossing", "railway"], ["palm-leaf-fan", "hand-fan"], ["paper-fan", "hand-fan"], ["palm-leaf-fan", "paper-fan"],
    ["steamed-bun", "bun"], ["steamed-bun", "dough"], ["xiaolongbao", "bun"], ["xiaolongbao", "potstickers"], ["ferris-wheel", "kids-amusement-park"], ["roller-coaster", "kids-amusement-park"],
    ["potato", "sweet-potato"], ["potato", "taro"], ["papaya", "mango"], ["papaya", "pear"], ["magician", "witch"], ["magician", "clown"],
    ["horse-carriage", "horse"], ["horse-carriage", "ox-cart"], ["ox-cart", "tractor"], ["party-mask", "mask"], ["wood-logs", "stick"], ["wood-logs", "branch"],
    ["stick", "branch"], ["thumb", "finger"], ["thumb", "hand"], ["finger", "hand"], ["toes", "foot"], ["yarn", "rope"],
    ["yarn", "wool"], ["wool", "sheep"], ["mochi", "rice-ball"], ["mochi", "tangyuan"], ["xylophone", "piano"], ["wooden-clogs", "slippers"],
    ["wooden-clogs", "sandals"], ["macaron", "cookie"], ["macaron", "cake"], ["flour", "salt"], ["dough", "clay"], ["postcard", "card"],
    ["postcard", "stamp"], ["oyster", "clam"], ["oyster", "shell"], ["abalone", "shell"], ["abalone", "oyster"], ["peony", "flower"],
    ["steering-wheel", "tire"], ["magnifying-glass", "telescope"], ["magnifying-glass", "microscope"], ["microscope", "telescope"], ["vending-machine", "fridge"], ["phoenix", "peacock"],
    ["phoenix", "bird"], ["waiter", "chef"], ["tapioca-pearls", "bubble-tea"], ["sugar-cube", "ice-cubes"], ["sugar-cube", "blocks"], ["sewing-machine", "typewriter"],
    ["flying-fish", "fish"], ["flying-fish", "swordfish"], ["swordfish", "shark"], ["swordfish", "fish"], ["eel", "snake"], ["eel", "fish"],
    ["flying-squirrel", "squirrel"], ["hummingbird", "bird"], ["hummingbird", "bee"], ["kingfisher", "bird"], ["pheasant", "chicken"], ["pheasant", "rooster"],
    ["silkie", "chicken"], ["silkie", "sheep"], ["java-sparrow", "bird"], ["java-sparrow", "sparrow"], ["crane-bird", "egret"], ["crane-bird", "swan"],
    ["black-faced-spoonbill", "egret"], ["black-faced-spoonbill", "crane-bird"], ["accordion", "piano"], ["melodica", "piano"], ["melodica", "accordion"], ["buoy", "ball"],
    ["airship", "hot-air-balloon"], ["airship", "plane"], ["spaceship", "rocket"], ["spaceship", "ufo"], ["satellite", "rocket"], ["maple-tree", "tree"],
    ["maple-tree", "leaf"], ["willow-tree", "tree"], ["ginkgo", "leaf"], ["ginkgo", "tree"], ["hotel", "building"], ["judge", "king"],
    ["gorilla", "monkey"], ["flute", "recorder"], ["flute", "xiao-flute"], ["recorder", "xiao-flute"], ["flute", "pencil"], ["marbles", "beads"],
    ["marbles", "ball"], ["beads", "necklace"], ["rice-cooker", "pot"], ["rice-cooker", "oven"], ["hammock", "bed"], ["zoo", "lion"],
    ["douhua", "pudding"], ["douhua", "bowl"], ["egg-crepe", "sushi"], ["guide-dog", "dog"], ["suspension-bridge", "bridge"], ["footbridge", "bridge"],
    ["footbridge", "crosswalk"], ["rug", "blanket"], ["rug", "tablecloth"], ["tablecloth", "checkered"], ["chandelier", "lamp"], ["chandelier", "light-bulb"],
    ["air-pump", "bicycle"], ["utility-pole", "street-lamp"], ["azalea", "flower"], ["cherry-blossom", "plum-blossom"], ["cherry-blossom", "peach-blossom"], ["typewriter", "computer"],
    ["typewriter", "keyboard"], ["keyboard", "computer"], ["keyboard", "piano"], ["ribbon", "bow"], ["ribbon", "streamers"], ["streamers", "balloons"],
    ["dice", "blocks"], ["guinea-pig", "mouse"], ["groundhog", "mouse"], ["groundhog", "squirrel"], ["bulldozer", "excavator"], ["bulldozer", "tractor"],
    ["excavator", "tractor"], ["road-roller", "bulldozer"], ["spring", "screw"], ["palette", "watercolors"], ["palette", "paint"], ["watercolors", "crayons"],
    ["paint", "bucket"], ["library", "bookshelf"], ["library", "school"], ["bookshelf", "shelf"], ["headscarf", "scarf"], ["headlamp", "flashlight"],
    ["thumbtack", "safety-pin"], ["macaroni", "noodles"], ["antenna", "satellite"], ["pavilion", "temple"], ["pavilion", "tower"], ["tempura-fishcake", "fish-balls"],
    ["pitcher", "baseball"], ["pitcher", "goalkeeper"], ["longhorn-beetle", "beetle"], ["beetle", "ladybug"], ["june-beetle", "beetle"], ["june-beetle", "ladybug"],
    ["locust", "grasshopper"], ["locust", "cricket"], ["grasshopper", "cricket"], ["pacifier", "baby-bottle"], ["space-heater", "electric-fan"], ["queen", "princess"],
    ["queen", "king"], ["king", "prince"], ["formula-milk", "milk"], ["neon-sign", "lamp"], ["milkshake", "milk"], ["milkshake", "bubble-tea"],
    ["new-year-dinner", "hotpot"], ["farm-field", "rice-plant"], ["farm-field", "lawn"], ["corn-soup", "bowl"], ["corn-soup", "congee"], ["sticky-rice", "rice-bowl"],
    ["sticky-rice", "bowl"], ["rice-bowl", "bowl"], ["brown-rice", "rice-bowl"], ["ox-tongue-pastry", "cookie"], ["burdock", "carrot"], ["burdock", "stick"],
    ["dough-figurine", "doll"], ["shooting-star", "stars"], ["shooting-star", "rocket"], ["roller-skates", "shoes"], ["roller-skates", "skateboard"], ["street-lamp", "lamp"],
    ["donkey", "horse"], ["avocado", "pear"], ["avocado", "guava"], ["cable-car", "hot-air-balloon"], ["cable-car", "ferris-wheel"], ["necktie", "scarf"],
    ["tornado", "typhoon"], ["tornado", "whirlpool"], ["whirlpool", "typhoon"], ["teacher", "principal"], ["chestnut", "peanut"], ["chestnut", "almond"],
    ["shower-head", "faucet"], ["shower-head", "hose"], ["juice-box", "juice"], ["juice-box", "milk"], ["asparagus", "scallion"], ["asparagus", "bamboo-shoot"],
    ["screwdriver", "screw"], ["screwdriver", "drill"], ["tape-recorder", "radio"], ["radio", "speaker"], ["gramophone", "vinyl-record"], ["vinyl-record", "cd"],
    ["cd", "moon"], ["antelope", "deer"], ["antelope", "goat"], ["reindeer", "deer"], ["plum", "cherries"], ["plum", "peach"],
    ["reeds", "grass"], ["reeds", "rice-plant"], ["bullet-train", "train"], ["bullet-train", "mrt-train"], ["mrt-train", "train"], ["mrt-train", "bus"],
    ["train-carriage", "train"], ["train-station", "railway"], ["train-ticket", "stamp"], ["license-plate", "house-number"], ["dominoes", "blocks"], ["golf-ball", "ball"],
    ["golf-ball", "baseball"], ["bald-head", "grandpa"], ["barbell", "dumbbell"], ["worker", "farmer"], ["factory", "building"], ["blender", "juicer"],
    ["blender", "bottle"], ["pot-lid", "pot"], ["melon-seeds", "seeds"], ["park", "forest"], ["barn", "house"], ["goji", "red-beans"],
    ["goji", "cherries"], ["toolbox", "box"], ["curry", "rice-bowl"], ["toaster", "toast"], ["toaster", "oven"], ["roast-duck", "roast-chicken"],
    ["roast-chicken", "chicken"], ["roast-chicken", "turkey"], ["turkey", "chicken"], ["roast-duck", "duck"], ["scientist", "doctor"], ["light-switch", "socket"],
    ["light-switch", "plug"], ["armor", "robot"], ["test-paper", "certificate"], ["megaphone", "microphone"], ["megaphone", "bugle"], ["water-dispenser", "water-bottle"],
    ["can-opener", "can"], ["courier", "mail-carrier"], ["carnation", "flower"], ["speedboat", "ship"], ["speedboat", "sailboat"], ["ferry", "ship"],
    ["fishing-boat", "ship"], ["fishing-boat", "canoe"], ["insects", "ant"], ["insects", "bee"], ["beard", "grandpa"], ["sea-turtle", "turtle"],
    ["sea-turtle", "softshell-turtle"], ["cauliflower", "cabbage"], ["sponge", "cheese"], ["sponge", "scrub-sponge"], ["pirate", "ninja"], ["nurse", "doctor"],
    ["painter", "easel"], ["easel", "palette"], ["skiing", "skis"], ["skiing", "sled"], ["skis", "sled"], ["conch", "shell"],
    ["conch", "snail"], ["garden", "flower"], ["garden", "park"], ["pepper", "salt"], ["torch", "campfire"], ["badge", "medal"],
    ["badge", "gold-coin"], ["hang-glider", "kite"], ["hang-glider", "parachute"], ["flower-garland", "bouquet"], ["dish-dryer", "microwave"], ["tape", "glue"],
    ["trophy", "medal"], ["trophy", "cup"], ["gold-medal", "medal"], ["gold-medal", "gold-coin"], ["medal", "gold-coin"], ["fire-truck", "ambulance"],
    ["fire-truck", "police-car"], ["gas-station", "car"], ["jeep", "car"], ["jeep", "taxi"], ["feather-duster", "broom"], ["feather-duster", "feather"],
    ["church", "house"], ["church", "castle"], ["classroom", "blackboard"], ["classroom", "school"], ["lifeguard", "swimming-pool"], ["sedan-chair", "horse-carriage"],
    ["chrysanthemum", "sunflower"], ["chrysanthemum", "daisy"], ["daisy", "flower"], ["kiwi-fruit", "guava"], ["fist", "hand"], ["soccer-goal", "soccer-ball"],
    ["construction-crane", "crane-bird"], ["scuba-diver", "frogman"], ["scuba-diver", "submarine"], ["brick-wall", "wall"], ["wall", "picket-fence"], ["qipao", "dress"],
    ["dress", "robe"], ["kimono", "robe"], ["kimono", "qipao"], ["celery", "spinach"], ["celery", "bok-choy"], ["lettuce", "cabbage"],
    ["lettuce", "bok-choy"], ["morning-glory", "trumpet"], ["morning-glory", "flower"], ["tangram", "triangle"], ["field-hockey", "golf-ball"], ["sports-jersey", "shirt"],
    ["sports-jersey", "sweater"], ["soba-noodles", "noodles"], ["soba-noodles", "ramen"], ["marker-pen", "markers"], ["periscope", "telescope"], ["bride", "groom"],
    ["bride", "princess"], ["groom", "suit"], ["firefighter", "fire-truck"], ["vacuum-cleaner", "hair-dryer"], ["fairy", "angel"], ["fairy", "princess"],
    ["knee", "foot"], ["hydrangea", "flower"], ["dog-collar", "necklace"], ["rubber-band", "elastic-band"], ["planet-saturn", "earth"], ["planet-saturn", "mars"],
    ["mars", "earth"], ["mars", "moon"], ["suction-cup", "hook"], ["oriental-melon", "cantaloupe"], ["oriental-melon", "winter-melon"], ["chess", "xiangqi"],
    ["chess", "chinese-checkers"], ["go-game", "xiangqi"], ["go-game", "chess"], ["go-game", "chinese-checkers"], ["laundry-powder", "washing-machine"], ["laundry-powder", "shampoo"],
    ["wedding-cookies", "mooncake"], ["wedding-cookies", "sun-cake"], ["sun-cake", "mooncake"], ["sesame-flatbread", "sun-cake"], ["photo", "photo-album"], ["photo", "camera"],
    ["photo-album", "book"], ["bamboo-raft", "canoe"], ["bamboo-pole", "bamboo"], ["bamboo-tube", "bamboo"], ["bamboo-forest", "bamboo"], ["bamboo-forest", "forest"],
    ["billiards", "ball"], ["playing-cards", "card"], ["shop-sign", "house-number"], ["cutting-board", "cleaver"], ["pillar", "tower"], ["school-uniform", "shirt"],
    ["school-uniform", "dress-shirt"], ["dress-shirt", "shirt"], ["fingerprint", "hand"], ["wings", "butterfly"], ["wings", "feather"], ["kitchen", "gas-stove"],
    ["pangolin", "hedgehog"], ["ship-captain", "pirate"], ["gears", "alarm-clock"], ["tea-bag", "teacup"], ["tea-bag", "tea-leaves"], ["skunk", "cat"],
    ["skunk", "squirrel"], ["woolly-mammoth", "elephant"], ["shop-window", "shop"], ["great-wall", "city-wall"], ["city-wall", "castle"], ["city", "building"],
    ["change", "fairy"], ["antennae", "ladybug"], ["convertible", "car"], ["convertible", "race-car"], ["ten", "two"], ["seven", "two"],
    ["one", "two"], ["persimmon", "tomato"], ["persimmon", "orange"], ["pomegranate", "apple"], ["sushi", "rice-ball"], ["french-fries", "potato-chips"],
    ["cave", "mountain"], ["coral", "tree"], ["coral", "sea-anemone"], ["desert", "beach"], ["cash-register", "computer"], ["sand", "sandcastle"],
    ["sand", "beach"], ["bookmark", "ruler"], ["longevity-peach-bun", "peach"], ["longevity-peach-bun", "bun"], ["test-tube", "thermometer"], ["pork-floss", "fried-rice"],
    ["hot-water-bottle", "bottle"], ["cork", "bottle"], ["runbing-roll", "spring-roll"], ["fluorescent-lamp", "lamp"], ["fluorescent-lamp", "light-bulb"], ["juggling", "clown"],
    ["juggling", "circus"], ["circus", "clown"], ["hairpin", "hair-clip"], ["hairpin", "chopsticks"], ["mane", "lion"], ["mane", "horse"],
    ["chisel", "screwdriver"], ["corridor", "stairs"], ["weeds", "grass"], ["weeds", "lawn"], ["buffet", "restaurant"], ["automatic-door", "door"],
    ["wisteria", "grapes"], ["car-seat", "chair"], ["recycling", "trash-can"], ["trash-can", "bucket"], ["garbage-truck", "truck"], ["garbage-truck", "trash-can"],
    ["menu", "book"], ["cutlery", "fork"], ["cutlery", "spoon"], ["treasure", "gold-coin"], ["treasure", "gold-ingot"], ["gold-ingot", "gold-coin"],
    ["stilts", "ladder"], ["warehouse", "barn"], ["warehouse", "factory"], ["straw-sandals", "slippers"], ["straw-sandals", "sandals"], ["pompoms", "flower"],
    ["pompoms", "cheerleaders"], ["food-truck", "bus"], ["food-truck", "food-stall"], ["meal-box", "bento"], ["tiles", "bathroom"], ["porcelain", "vase"],
    ["referee", "whistle"], ["bushes", "grass"], ["cocoon", "silkworm"], ["cocoon", "pupa"], ["pupa", "caterpillar"], ["embroidery", "handkerchief"],
    ["napkin", "handkerchief"], ["napkin", "towel"], ["handkerchief", "towel"], ["abacus", "calculator"], ["tunnel", "cave"], ["saxophone", "trumpet"],
    ["saxophone", "bugle"], ["green-beans", "peas"], ["driver", "bus"], ["mulberry", "grapes"], ["suona", "trumpet"], ["suona", "bugle"],
    ["water-truck", "truck"], ["stopper", "cork"], ["sour-plum", "plum"], ["elastic-band", "rope"], ["tripod", "camera"], ["hot-sour-soup", "congee"],
    ["miso-soup", "hot-sour-soup"], ["corn-soup", "hot-sour-soup"], ["courtyard-house", "house"], ["pine-needles", "pine-tree"], ["squid", "octopus"], ["music-box", "gift"],
    ["toothpick", "chopsticks"], ["printer", "computer"], ["post-office", "post-box"], ["baseball-cap", "hat"], ["wardrobe", "cabinet"], ["sleep-mask", "goggles"],
    ["screen", "computer"], ["screen", "tv"], ["floss", "toothbrush"], ["oil-lamp", "lamp"], ["oil-lamp", "lantern"], ["shampoo", "soap"],
    ["theater", "cinema"], ["roof", "house"], ["roof", "eaves"], ["roof-tiles", "roof"], ["meatballs", "fish-balls"], ["fig", "onion"],
    ["music-staff", "music-note"], ["dancer", "princess"], ["rice-pudding", "pudding"], ["school-bus-kids", "bus"], ["pitcher-plant", "cactus"], ["sneakers", "shoes"],
    ["rain", "cloud"], ["rain", "dark-cloud"], ["fisherman", "fishing-rod"], ["mandarin-ducks", "duck"], ["yard", "garden"], ["swimsuit", "swimming-pool"],
    ["universe", "stars"], ["universe", "milky-way"], ["milky-way", "stars"], ["wipers", "car"], ["shower-cap", "hat"], ["gardener", "farmer"],
    ["round-table", "table"], ["round-table", "dining-table"], ["bait", "earthworm"], ["bathroom", "bathtub"], ["bathroom", "restroom"], ["sandcastle", "castle"],
    ["plug", "socket"], ["platypus", "duck"], ["platypus", "beaver"], ["cheerleaders", "dancer"], ["fossil", "dino"], ["fossil", "fish-bone"],
    ["road-roller", "truck"], ["beanbag", "pillow"], ["picket-fence", "railing"], ["tug-of-war", "rope"], ["fa-gao", "cake"], ["cello", "violin"],
    ["juicer", "orange"], ["wave", "sea"], ["wave", "beach"], ["rubiks-cube", "blocks"], ["propeller", "electric-fan"], ["propeller", "helicopter"],
    ["bracelet", "bangle"], ["bracelet", "watch"], ["bangle", "ring"], ["pellet-drum", "drum"], ["tow-truck", "truck"], ["stove-fire", "gas-stove"],
    ["orchard", "fruit-basket"], ["shipping-container", "box"], ["oval", "egg"], ["oval", "circle"], ["circle", "ball"], ["museum", "castle"],
    ["hide-and-seek", "children"], ["jasmine", "flower"], ["file-tool", "knife"], ["bedroom", "bed"], ["crane-bird", "bird"], ["garage", "house"],
    ["attic", "house"], ["choir", "singer"], ["taiwanese-opera", "singer"], ["taiwanese-opera", "princess"], ["video-camera", "camera"], ["night-market", "food-stall"],
    ["student", "school-bag"], ["student", "children"], ["eyelashes", "eyes"], ["eyelashes", "eyebrows"], ["slope", "slide"], ["instruments", "guitar"],
    ["baby-walker", "stroller"], ["insole", "slippers"], ["relay-baton", "race"], ["teppanyaki", "frying-pan"], ["human-pyramid", "children"], ["snowfield", "snowman"],
    ["snowfield", "snowflake"], ["tandem-bike", "bicycle"], ["tandem-bike", "bike"], ["ginger-lily", "lily"], ["lily", "flower"], ["wild-boar", "pig"],
    ["sea-lion", "otter"], ["lid", "pot-lid"], ["kelp", "seaweed"], ["kelp", "water-weed"], ["sea-urchin", "hedgehog"], ["sea-anemone", "flower"],
    ["maltose-candy", "honey"], ["daikon", "carrot"], ["sieve", "basket"], ["window-blinds", "curtains"], ["drain-ditch", "river"], ["wheat-ear", "rice-plant"],
    ["fruit-basket", "basket"], ["fruit-basket", "shopping-basket"], ["sleeping-bag", "quilt"], ["water-buffalo", "cow"], ["water-buffalo", "dairy-cow"], ["otter", "beaver"],
    ["bib", "apron"], ["walkie-talkie", "phone"], ["pilot", "plane"], ["jet-ski", "speedboat"], ["jet-ski", "scooter"], ["bacon", "ham"],
    ["waterwheel", "tire"], ["awl", "screwdriver"], ["moth", "butterfly"], ["water-weed", "seaweed"], ["remote-control", "phone"], ["remote-control", "calculator"],
    ["cradle", "bed"], ["anchor", "hook"], ["smiley-face", "sun"], ["safe", "box"], ["statue", "doll"], ["vaulting-box", "blocks"],
    ["diving", "diving-board"], ["diving", "swimming-pool"], ["thatched-hut", "house"], ["food-container", "box"], ["food-container", "meal-box"], ["swamp", "pond"],
    ["fried-noodles", "noodles"], ["fried-noodles", "fried-rice"], ["straw-mat", "rug"], ["haystack", "scarecrow"], ["swimming-pool", "pond"], ["life-jacket", "swim-ring"],
    ["life-jacket", "vest"], ["kindergarten", "school"], ["yogurt", "milk"], ["yogurt", "pudding"], ["bean-sprouts", "noodles"], ["goalkeeper", "soccer-ball"],
    ["arm", "elbow"], ["arm", "hand"], ["elbow", "hand"], ["shoulder", "neck"], ["handkerchief", "scarf"], ["wrinkles", "grandpa"],
    ["vet", "doctor"], ["toys", "blocks"], ["chameleon", "dino"], ["chimney", "house"], ["food-stall", "shop"], ["cinema", "tv"],
    ["arrow-sign", "bus-stop"], ["chain", "necklace"], ["shop-clerk", "waiter"], ["playing-house", "doll"], ["convex-mirror", "mirror"], ["swivel-chair", "chair"],
    ["bank", "gold-coin"], ["drink", "juice"], ["drink", "bubble-tea"], ["groom", "dad"], ["fish-scales", "fish"], ["mosquito-net", "tent"],
    ["enoki", "mushroom"], ["enoki", "shiitake"], ["greenhouse", "house"], ["powder-compact", "mirror"], ["detective", "magnifying-glass"], ["sports-day", "race"],
    ["twins", "children"], ["double-decker-bus", "bus"], ["harbor", "ship"], ["cockroach", "ant"], ["cockroach", "beetle"], ["paddle", "canoe"],
    ["perfume", "bottle"], ["deck-chair", "chair"], ["deck-chair", "rocking-chair"], ["potato-chips", "cookie"], ["incense-burner", "pot"], ["scented-sachet", "gift"],
    ["robe", "coat"], ["nail", "screw"], ["well", "bucket"], ["shadow", "cat"], ["campfire", "fireplace"], ["folding-screen", "curtains"],
    ["bouquet", "flower"], ["chinese-knot", "bow"], ["vine", "tree"], ["hailstones", "snowflake"], ["hailstones", "ice-cubes"], 
    ["bumper-boat", "swim-ring"], ["apple-pie", "cake"], ["apple-pie", "pizza"], ["windsurf-board", "sailboat"], ["windsurf-board", "skateboard"], ["windsock", "flag"],
    ["clock-tower", "tower"], ["clock-tower", "wall-clock"], ["passengers", "bus"], ["earlobe", "ear"], ["earlobe", "earrings"], ["kids-amusement-park", "slide"],
    // 2026-12-22 一年級課本的詞、兩本字典不同的詞（用簡編本）
    ["glass-pane", "window"], ["glass-pane", "mirror"], ["mint", "leaf"], ["mint", "spinach"], ["loquat", "mandarin"], ["loquat", "persimmon"],
    ["rose", "flower"], ["rose", "carnation"], ["rose", "peony"],
    ["cotton", "cloud"], ["cotton", "cotton-candy"], ["cotton", "white-cloud"], ["candied-hawthorn", "cherries"], ["candied-hawthorn", "meatballs"], ["walnut", "chestnut"],
    ["walnut", "almond"], ["gourd", "pear"], ["gourd", "vase"], ["fox", "dog"], ["fox", "cat"], ["fox", "squirrel"],
    ["loach", "eel"], ["loach", "fish"], ["chin", "mouth"], ["chin", "cheeks"], ["tail", "dog"], ["tail", "guide-dog"],
    ["fingernail", "hand"], ["fingernail", "fingerprint"], ["fingernail", "finger"], ["sesame", "seeds"], ["sesame", "rice-bowl"], ["drawer", "cabinet"],
    ["drawer", "wardrobe"], ["stinky-tofu", "tofu"], ["shumai", "xiaolongbao"], ["shumai", "steamer"], ["wonton", "dumplings"], ["wonton", "tangyuan"],
    ["ranch", "farm"], ["ranch", "farm-field"], ["ranch", "cow"], ["farm", "barn"], ["farm", "farm-field"], ["parking-lot", "garage"],
    ["parking-lot", "car"], ["airport", "plane"], ["market", "night-market"], ["market", "shop"], ["playground", "running-track"], ["playground", "sports-field"],
    ["playground", "school"], ["sports-field", "running-track"], ["sports-field", "soccer-goal"], ["plaza", "fountain"], ["plaza", "pigeon"], ["plaza", "clock-tower"],
    ["jeans", "pants"], ["jeans", "shorts"], ["knight", "armor"], ["knight", "horse"], ["knight", "prince"], ["saw", "axe"],
    ["saw", "knife"], ["spinner", "ferris-wheel"], ["spinner", "palette"], ["cinderella", "princess"], ["cinderella", "fairy"], ["cinderella", "bride"],
    ["son", "children"], ["son", "boy"], ["brick", "brick-wall"], ["brick", "blocks"], ["vinegar", "soy-sauce"], ["vinegar", "bottle"],
    ["magpie", "crow"], ["magpie", "bird"], ["magpie", "java-sparrow"], ["desk", "table"], ["desk", "dining-table"], ["cliff", "mountain"],
    ["cliff", "cave"], ["banknotes", "gold-coin"], ["banknotes", "wallet"], ["raccoon", "bear"], ["raccoon", "cat"], ["mudskipper", "fish"],
    ["mudskipper", "frog"], ["valley", "mountain"], ["valley", "river"],
    // 2026-12-22 語言治療師的ㄣ詞表
    ["running-fast", "race"], ["running-fast", "running-track"], ["running-fast", "sports-day"], ["lip-balm", "lipstick"], ["lip-balm", "mouth"], ["champion", "trophy"],
    ["champion", "gold-medal"], ["champion", "medal"], ["dust", "cloud"], ["dust", "table"], ["ginseng", "carrot"], ["ginseng", "daikon"],
    ["ginseng", "burdock"], ["mailing-letter", "post-box"], ["mailing-letter", "envelope"], ["mailing-letter", "mailbox"], ["mailing-letter", "mail-carrier"], ["germs", "monster"],
    ["germs", "microscope"], ["germs", "magnifying-glass"], ["injection", "syringe"], ["injection", "nurse"], ["injection", "doctor"], ["gold-bars", "gold-ingot"],
    ["gold-bars", "gold-coin"], ["gold-bars", "treasure"], ["gold-bars", "brick"],
    // 2026-12-22 小一常用詞
    ["hiking", "mountain"], ["hiking", "cliff"], ["hiking", "running-fast"], ["sleeping", "bed"], ["sleeping", "quilt"], ["sleeping", "sleeping-bag"],
    ["sleeping", "pajamas"], ["eating-rice", "rice-bowl"], ["eating-rice", "bowl"], ["eating-rice", "chopsticks"], ["washing-hands", "faucet"], ["washing-hands", "soap"],
    ["washing-hands", "hand"], ["writing", "pencil"], ["writing", "notebook"], ["writing", "desk"], ["writing", "student"], ["crying", "smiley-face"],
    ["three", "two"], ["three", "four"], ["three", "eight"], ["fire", "campfire"], ["fire", "torch"], ["fire", "fireplace"], ["fire", "volcano"], ["high-jump", "diving"], ["high-jump", "vaulting-box"], ["high-jump", "jump-rope"], ["drawing", "painter"], ["drawing", "writing"], ["drawing", "crayons"],
    ["family-mom", "family-little-brother"], ["family-mom", "family-little-sister"], ["family-mom", "family-grandma"], ["family-little-brother", "family-little-sister"], ["family-little-brother", "family-grandma"], ["family-little-sister", "family-grandma"], ["family-mom", "dad"], ["family-mom", "children"], ["family-mom", "twins"], ["family-mom", "grandpa"], ["family-mom", "big-brother"], ["family-mom", "big-sister"], ["family-little-brother", "dad"], ["family-little-brother", "children"], ["family-little-brother", "twins"], ["family-little-brother", "grandpa"], ["family-little-brother", "big-brother"], ["family-little-brother", "big-sister"], ["family-little-sister", "dad"], ["family-little-sister", "children"], ["family-little-sister", "twins"], ["family-little-sister", "grandpa"], ["family-little-sister", "big-brother"], ["family-little-sister", "big-sister"], ["family-grandma", "dad"], ["family-grandma", "children"], ["family-grandma", "twins"], ["family-grandma", "grandpa"], ["family-grandma", "big-brother"], ["family-grandma", "big-sister"], ["family-mom", "auntie"], ["family-mom", "son"], ["family-grandma", "granny"], ["family-little-brother", "boy"], ["family-little-brother", "son"], ["family-little-sister", "girl"], ["family-grandma", "auntie"],
    // 2027-01-02 看圖猜詞：左邊的圖會被說成右邊的詞（右邊的詞有自己的圖）
    ["alley", "scooter"], ["antenna", "house"], ["baby-walker", "baby"], ["badge", "stars"], ["balance-scale", "apple"], ["baton", "wand"],
    ["bawan", "cake"], ["bean-sprouts", "flower"], ["beehive", "bee"], ["bib", "baby"], ["big-sister", "ponytail"], ["black-faced-spoonbill", "bird"],
    ["bookmark", "book"], ["bulletin-board", "drawing"], ["buoy", "lighthouse"], ["burdock", "branch"], ["bushes", "rabbit"], ["cape", "skirt"],
    ["century-egg", "eyes"], ["chandelier", "candle"], ["cherry-blossom", "flower"], ["chinese-knot", "couplets"], ["chisel", "wood-logs"], ["chrysanthemum", "flower"],
    ["city", "house"], ["cliff", "sheep"], ["cocoon", "leaf"], ["color-white", "milk"], ["color-yellow", "stars"], ["corridor", "door"],
    ["cradle", "baby"], ["cushion", "chair"], ["cutting-board", "carrot"], ["dining-table", "eating-rice"], ["dish-dryer", "oven"], ["dough", "bread"],
    ["dress", "skirt"], ["driver", "police-officer"], ["easel", "drawing"], ["eaves", "cat"], ["egg-crepe", "cookie"], ["embroidery", "flower"],
    ["erhu", "instruments"], ["farm-field", "scarecrow"], ["fig", "fruit-basket"], ["finger", "one"], ["fingerprint", "finger"], ["fish-balls", "tangyuan"],
    ["fishing-net", "fish"], ["fist", "rock"], ["floss", "tooth"], ["folding-screen", "door"], ["food-container", "bento"], ["forehead", "stars"],
    ["funnel", "bottle"], ["ginger", "potato"], ["ginger-lily", "flower"], ["grapefruit", "mandarin"], ["great-wall", "castle"], ["groundhog", "bear"],
    ["guzheng", "instruments"], ["hair-clip", "bow"], ["hairpin", "hair"], ["handkerchief", "pillow"], ["haystack", "house"], ["headscarf", "pirate"],
    ["hoe", "shovel"], ["hot-spring", "monkey"], ["hot-water-bottle", "kettle"], ["insole", "shoes"], ["island", "lighthouse"], ["jade", "donut"],
    ["juicer", "juice"], ["jujube", "guava"], ["kaleidoscope", "flashlight"], ["kindergarten", "house"], ["lid", "candy"], ["lotus-root", "cookie"],
    ["matches", "fire"], ["milkshake", "ice-cream"], ["mosquito-net", "bed"], ["mud", "rain-boots"], ["museum", "dino"], ["napkin", "plate"],
    ["neon-sign", "heart"], ["new-year-dinner", "eating-rice"], ["ox-cart", "cow"], ["ox-tongue-pastry", "bread"], ["paddle", "spoon"], ["paint-roller", "brush"],
    ["palette", "drawing"], ["parcel", "suitcase"], ["passengers", "mrt-train"], ["pavilion", "house"], ["periscope", "hose"], ["pitcher-plant", "flower"],
    ["playing-house", "toys"], ["pomelo", "guava"], ["pompoms", "fireworks"], ["porcelain", "cup"], ["poster", "whale"], ["potstickers", "bread"],
    ["principal", "grandpa"], ["propeller", "plane"], ["puppet", "dino"], ["qilin", "dragon"], ["qipao", "shirt"], ["reeds", "leaf"],
    ["river", "fish"], ["robe", "shirt"], ["roof-tiles", "bacon"], ["safety-pin", "clothes-pin"], ["satellite", "spaceship"], ["sesame-flatbread", "cookie"],
    ["shadow", "sun"], ["shipping-container", "blocks"], ["shop-sign", "shop"], ["shop-window", "shirt"], ["shoulder", "hand"], ["sieve", "pot"],
    ["sour-plum", "grapes"], ["space-heater", "oven"], ["speaker", "trumpet"], ["spoon", "mirror"], ["steamer", "xiaolongbao"], ["suction-cup", "towel"],
    ["sugar-cube", "candy"], ["suit", "shirt"], ["sun-cake", "cookie"], ["swamp", "frog"], ["swimsuit", "shirt"], ["tablecloth", "table"],
    ["tangram", "blocks"], ["tapioca-pearls", "pearl"], ["tea-egg", "egg"], ["tempura-fishcake", "bbq"], ["tiles", "flower"], ["toothpick", "fruit-basket"],
    ["tower", "house"], ["tray", "juice"], ["tweezers", "clothes-pin"], ["typhoon", "snail"], ["vase", "flower"], ["vine", "leaf"],
    ["wall", "house"], ["water-bottle", "water"], ["water-weed", "fish-tank"], ["wedding-cookies", "cookie"], ["weeds", "flower"], ["window-blinds", "window"],
    ["wisteria", "flower"], ["yard", "house"], ["yogurt", "ice-cream"], ["youtiao", "french-fries"], ["yurt", "house"], ["rice-pudding", "cake"],
    ["kelp", "bow"], ["mud", "chocolate"], ["typhoon", "rain"], ["pomelo", "lemon"], ["shoulder", "arm"], ["pork-ribs", "bbq"]
  ];
  const LOOK_ALIKE_SET = new Set();
  LOOK_ALIKE.forEach(([x, y]) => { LOOK_ALIKE_SET.add(x + "|" + y); LOOK_ALIKE_SET.add(y + "|" + x); });
  function lookAlike(a, b) {
    return LOOK_ALIKE_SET.has(a + "|" + b);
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
    think: "再想一想，說說看。",
    spellHere: "是這一個，看看它的注音。",
    sayAsk: "這是什麼？說說看。",
    right: "你答對了！",
    got: "對！",
    gotMeet: "你說得好棒！",
    again: "我們再聽一次。",
    look: "再看一看。",
    effort: "你很努力喔，我們看下一個！",
    done: "你好棒，這一組注音練完了！",
    tap: "按下麥克風，說給我聽。",
    askSpell: "是哪一個注音？",
    readPic: "看注音，是哪一張圖？",
    trace: "用手指描描看。",
    write: "自己寫寫看。",
    traced: "你寫得好棒！",
    traceHelp: "看看小手，跟著描。",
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
  // times: when each symbol was last asked (played.js). The half asked most recently waits, so a
  // symbol the child cannot say yet does not come back every round.
  const ROUND = { 1: 4, 2: 4, 3: 4 };

  function pickRound(levelId, rng, known, times) {
    const level = levelOf(levelId);
    const n = ROUND[level.id] || 4;
    const seen = new Set(Array.isArray(known) ? known : []);
    const every = SYMBOLS.map((row) => row.sym);
    const wait = played.held(every, times);
    const ordered = played.order(every, times, rng);
    const fresh = ordered.filter((sym) => !wait.has(sym) && !seen.has(sym));
    const old = ordered.filter((sym) => !wait.has(sym) && seen.has(sym));
    // Mostly new symbols, but a known one now and then so the child also reviews.
    const take = fresh.slice(0, Math.max(n - Math.min(1, old.length), 0));
    const syms = take.concat(old).concat(fresh.slice(take.length), ordered.filter((sym) => wait.has(sym))).slice(0, n);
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
  // ㄊㄨˋ ㄗ˙ not just ㄊ), the child taps its picture. At every level the word is only said with the
  // right picture, never with the question, since it is the answer (TY, 2027-01-01: 「看注音 猜圖片
  // 不能念出注音本身」). A 簡單 child can find it by the symbol they just met: no other choice has
  // it in its first syllable.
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
        cards: shuffle([target].concat(otherWords(target, n, level, rng)), rng).map((entry) => entry.key),
      };
    });
  }

  // TY (2026-12-21): 「注音的玩法，也改成random出題，不自己選玩法」, (2026-12-29): 「一輪10題就好」.
  // 簡單 meets each of the round's four symbols, asks three of them (two places for the kinds that are about
  // what a symbol looks like, js/zy-look.js, and 選字卡 or 看注音選圖片), has the fourth traced, then two said alone.
  // 中等 and 困難 deal each symbol two different questions out of 選字卡, 聽詞語選注音, 看注音選圖片,
  // 看圖片選注音 and 描注音, then two are said alone. The same symbol never comes twice in a row.
  const KINDS = { 1: ["find", "sym2pic"], 2: ["find", "spell", "sym2pic", "pic2sym"], 3: ["find", "spell", "sym2pic", "pic2sym"] };
  // What the four symbols of a round are asked. Picture questions come up most (TY: 增加選圖片 或是
  // 圖片選注音的出現率); 描注音 since TY, 2026-12-29: 「開始做描注音」.
  const DEAL = {
    1: [["look"], ["look"], ["any"], ["trace"]],
    2: [["sym2pic", "pic2sym"], ["sym2pic", "find"], ["pic2sym", "trace"], ["spell", "trace"]],
  };
  const SAYS = 2; // symbols said alone at the end of a round
  // Found by the eye alone: they say nothing about knowing the sounds, so the level does not follow them.
  const BY_EYE = ["twin", "pond"];

  function oneStep(type, sym, round, level, rng, recent) {
    if (type === "trace") return level.id === 3 ? { type, sym, free: true } : { type, sym };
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

  // look: makes the questions of js/zy-look.js, look(n, sym, round, rng), n: 0 or 1; null: none, then a 選字卡 and a 看注音選圖片
  // stand there. The first one stays when a game takes a question's place (must, js/zy-monster.js).
  function randomSteps(round, rng, levelId, recent, look) {
    const level = levelOf(levelId);
    const seen = (Array.isArray(recent) ? recent : []).slice();
    const meet = level.meet ? round.syms.map((sym) => ({ type: "meet", sym })) : [];
    const deal = shuffle((DEAL[level.id] || DEAL[2]).map((kinds) => shuffle(kinds, rng)), rng);
    const asked = [];
    let looks = 0;
    let none = 0;
    const plain = (type, sym) => {
      if (type === "look") {
        const step = look ? look(looks, sym, round, rng) : null;
        if (step) { looks += 1; return Object.assign(step, looks === 1 ? { must: true } : { extra: true }); } // extra: a game takes its place first (js/zy-monster.js)
        none += 1;
        return oneStep(none === 1 ? "find" : "sym2pic", sym, round, level, rng, seen);
      }
      return oneStep(type === "any" ? (none ? "sym2pic" : shuffle(["find", "sym2pic"], rng)[0]) : type, sym, round, level, rng, seen);
    };
    // The places for the looks are dealt first, so that "any" knows what there is already.
    round.syms.map((sym, index) => [sym, deal[index % deal.length]]).sort((a, b) => Number(b[1][0] === "look") - Number(a[1][0] === "look"))
      .forEach(([sym, types]) => types.forEach((type) => asked.push(plain(type, sym))));
    const middle = spread(asked, rng, meet[meet.length - 1]);
    // pickRound puts the symbols not yet said alone first.
    const say = spread(round.syms.slice(0, SAYS).map((sym) => ({ type: "say", sym })), rng, middle[middle.length - 1]);
    return meet.concat(middle, say);
  }

  // Every second round has 拼注音蓋房子 in it (js/zy-house.js): ten words one after another, then the
  // round goes on (TY, 2026-12-25: 「挑戰10題就下個題型」). So that such a round does not get
  // too long, it takes two symbols instead of four: two questions, the house, then the two symbols
  // said alone. It has no 描注音.
  function houseRound(round, rng, levelId, recent) {
    const level = levelOf(levelId);
    const seen = (Array.isArray(recent) ? recent : []).slice();
    const group = { id: round.id, syms: round.syms.slice(0, 2), title: round.syms.slice(0, 2).join("") };
    const kinds = shuffle(KINDS[level.id], rng);
    const before = group.syms.map((sym, index) => (level.meet ? { type: "meet", sym }
      : oneStep(kinds[index % kinds.length], sym, round, level, rng, seen)));
    const after = spread(group.syms.map((sym) => ({ type: "say", sym })), rng);
    return { group, before, after };
  }

  // TY (2026-12-21): 「難度改成家長控制，預設是自動根據答題狀況升級難度」. In 自動, each round
  // counts the questions right on the first try (meeting or tracing a symbol and BY_EYE do not count, writing one alone at 困難 does). Rounds
  // in a row at a level with 80% or more each move it up one; under 40% moves it down one, so a
  // child who is stuck is not left there. A round of ten counts only three or four questions at 簡單 and
  // eight at 中等/困難, so a level changes only after enough of them, not by a few lucky or
  // unlucky taps: up after 15 (two rounds at 中等) or three rounds at 簡單, down after 12.
  const AUTO_UP = 0.8;
  const AUTO_DOWN = 0.4;
  const AUTO_UP_AFTER = 15;
  // With so few questions one miss must not spoil a round: 80% over the three together, and none of them under each.
  const AUTO_UP_EASY = { rounds: 3, total: 9, each: 0.65 };
  const AUTO_DOWN_AFTER = 12;
  const AUTO_KEEP = 10;

  function roundScore(log, levelId) {
    const rows = (log || []).filter((row) => row && !["meet"].concat(row.free ? [] : ["trace"], BY_EYE).includes(row.type));
    return { level: levelOf(levelId).id, right: rows.filter((row) => row.own).length, total: rows.length };
  }

  function nextAutoLevel(current, rounds) {
    const level = levelOf(current).id;
    const list = Array.isArray(rounds) ? rounds : [];
    const rate = (row) => (row && row.total ? row.right / row.total : 0);
    // The latest rounds in a row at this level that fit, from the last one back: how many, their
    // questions and the right ones.
    const run = (fits, enough, least) => {
      const sum = { rounds: 0, right: 0, total: 0 };
      for (let i = list.length - 1; i >= 0 && (sum.total < enough || sum.rounds < least); i -= 1) {
        const row = list[i];
        if (!row || row.level !== level || !fits(row)) break;
        sum.rounds += 1;
        sum.right += row.right;
        sum.total += row.total;
      }
      return sum;
    };
    const latest = list[list.length - 1];
    if (level > 1 && latest && latest.level === level && rate(latest) < AUTO_DOWN) {
      const last = run(() => true, AUTO_DOWN_AFTER, 1);
      if (last.total >= AUTO_DOWN_AFTER && rate(last) < AUTO_DOWN) return level - 1;
    }
    if (level < 3) {
      const good = run((row) => rate(row) >= AUTO_UP, AUTO_UP_AFTER, 2);
      if (good.rounds >= 2 && good.total >= AUTO_UP_AFTER) return level + 1;
      const easy = run((row) => rate(row) >= AUTO_UP_EASY.each, AUTO_UP_EASY.total, AUTO_UP_EASY.rounds);
      if (level === 1 && easy.rounds >= AUTO_UP_EASY.rounds && easy.total >= AUTO_UP_EASY.total && rate(easy) >= AUTO_UP) return level + 1;
    }
    return level;
  }

  // A round of speaking questions with the mic off has nothing scored: it says nothing about the level.
  function addRound(rounds, score) {
    if (score && !score.total) return Array.isArray(rounds) ? rounds : [];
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

  // A tap in a picture question. Right: say its picture word. Wrong: 看圖片選注音 says the word
  // again, 看注音選圖片 asks to look again; at showAt the right choice lights up.
  function pickPic(step, tapped, wrongs, levelId) {
    const sym = step.key || step.sym;
    const showAt = levelOf(levelId).showAt;
    const word = step.word || BY_SYM[step.sym].word;
    if (step.type === "sym2pic") {
      if (tapped === sym) return { ok: true, lines: [LINES.right, word], coin: wrongs === 0, then: "next" };
      if (wrongs + 1 >= showAt) return { ok: false, lines: [word], hint: true, then: "wait" };
      // The word is what the child has to read, so it waits for the right picture to light up
      // (TY, 2026-12-29).
      return { ok: false, lines: [LINES.look], hint: false, then: "wait" };
    }
    if (tapped === sym) return { ok: true, lines: [LINES.right, word], coin: wrongs === 0, then: "next" };
    if (wrongs + 1 >= showAt) return { ok: false, lines: [LINES.spellHere], hint: true, then: "wait" };
    return { ok: false, lines: [LINES.again, word], hint: false, then: "wait" };
  }

  // What 再聽一次 says: the whole question, with what to look for, never the answer (TY,
  // 2026-12-29: 「再聽一次應該是念題目 而不是念出答案」). In 看注音選圖片 the word is what the
  // child has to read, so it is not said.
  function againLines(step) {
    return step ? stepLines(null, step) : [];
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

  // The words the pet says before the child's turn.
  function stepPrompt(step) {
    if (!step) return [];
    if (step.ask) return step.ask;
    if (step.type === "meet") return [isThis(step.sym), keyLine(step.sym), repeatLine(step.sym)];
    if (step.type === "find") return [whereLine(step.sym)];
    if (step.type === "trace") return [isThis(step.sym), step.free ? LINES.write : LINES.trace];
    if (step.type === "spell") return [step.word];
    if (step.type === "sym2pic") return [LINES.readPic];
    if (step.type === "pic2sym") return [step.word || BY_SYM[step.sym].word];
    return [LINES.sayAsk];
  }

  // Everything the pet says when a step starts. The question comes first, with no opening line
  // (TY, 2026-12-24: 「語音可以直接出題 現在前面會講一小段 小朋友會沒耐心」, 「其他單元也這樣改」).
  // A picture word alone does not say what to look for, so when the kind of question changes a
  // short cue follows the word: 是哪一個注音？.
  function askCue(step) {
    if (step.type === "pic2sym" || step.type === "spell") return LINES.askSpell;
    return "";
  }

  function stepLines(prev, step) {
    const cue = step && (!prev || askCue(prev) !== askCue(step)) ? askCue(step) : "";
    return stepPrompt(step).concat(cue || []);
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

  // Stars at the end: one for each symbol the child said alone (say step) before the model, out of
  // those the round (steps) had said.
  function stars(log, group, steps) {
    const says = (steps || []).filter((step) => step.type === "say").length;
    const total = says || (group ? group.syms.length : 0);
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
    houseRound,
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
    stepLines,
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
