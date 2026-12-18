(function (root, factory) {
  const api = factory();
  root.BOBO = root.BOBO || {};
  root.BOBO.bank = api.words;
  root.BOBO.bankAssign = api.assign;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const tint = {
    bpm: "#F8D3C4",
    dtnl: "#F8E3B0",
    gkh: "#D5EBD4",
    jqx: "#D4E6F8",
    retro: "#E4D9F6",
    dental: "#D5F0E6",
  };

  function syl(ch, i, f, t) {
    return { ch, i, f, t };
  }

  function w(id, text, emoji, group, focus, position, pattern, syllables, extra) {
    return Object.assign({
      id,
      text,
      emoji,
      tint: tint[group],
      group,
      focus,
      position,
      pattern,
      syllables,
    }, extra || {});
  }

  // Existing words keep their ids. This only adds the focus the daily plan uses.
  const assign = {
    pig: { focus: "zh", position: "initial", pattern: "zh-z" },
    car: { focus: "ch", position: "initial", pattern: "ch-c" },
    bug: { focus: "ch", position: "initial", pattern: "ch-c" },
    taxi: { focus: "ch", position: "medial", pattern: "ch-c" },
    book: { focus: "sh", position: "initial", pattern: "sh-s" },
    water: { focus: "sh", position: "initial", pattern: "sh-s" },
    person: { focus: "r", position: "initial", pattern: "r-l" },
    morning: { focus: "z", position: "initial", pattern: "z-d" },
    grass: { focus: "c", position: "initial", pattern: "c-s" },
    veg: { focus: "c", position: "initial", pattern: "c-s" },
    three: { focus: "s", position: "initial", pattern: "s-d" },
    umbrella: { focus: "s", position: "initial", pattern: "s-d" },
    four: { focus: "s", position: "initial", pattern: "s-d" },
    trash: { focus: "s", position: "initial", pattern: "s-d" },
    chicken: { focus: "j", position: "initial", pattern: "j-z" },
    bike: { focus: "j", position: "initial", pattern: "j-z" },
    ball: { focus: "q", position: "initial", pattern: "q-j" },
    balloon: { focus: "q", position: "initial", pattern: "q-j" },
    banana: { focus: "x", position: "initial", pattern: "x-j" },
    melon: { focus: "x", position: "initial", pattern: "x-j" },
    stars: { focus: "x", position: "initial", pattern: "x-j" },
    dog: { focus: "g", position: "initial", pattern: "g-d" },
    drum: { focus: "g", position: "initial", pattern: "g-d" },
    pants: { focus: "k", position: "initial", pattern: "k-t" },
    flower: { focus: "h", position: "initial", pattern: "h-k" },
    fire: { focus: "h", position: "initial", pattern: "h-k" },
    monkey: { focus: "h", position: "initial", pattern: "h-k" },
    tiger: { focus: "l", position: "initial", pattern: "l-n" },
    bird: { focus: "n", position: "initial", pattern: "n-l" },
    milk: { focus: "n", position: "initial", pattern: "n-l" },
    pineapple: { focus: "f", position: "initial", pattern: "f-b" },
    ice: { focus: "nasal", position: "final", pattern: "eng-en" },
    candy: { focus: "tone", position: "initial", pattern: "" },
    apple: { focus: "p", position: "initial", pattern: "p-b" },
    egg: { focus: "d", position: "initial", pattern: "d-g" },
    rabbit: { focus: "t", position: "initial", pattern: "t-k" },
  };

  const words = [
    w("zh-desk", "章魚", "🐙", "retro", "zh", "initial", "zh-z", [syl("章", "ㄓ", "ㄤ", 1), syl("魚", "", "ㄩ", 2)]),
    w("zh-bamboo", "竹子", "🎋", "retro", "zh", "initial", "zh-z", [syl("竹", "ㄓ", "ㄨ", 2), syl("子", "ㄗ", "", 5)]),
    w("zh-paper", "紙", "📄", "retro", "zh", "initial", "zh-z", [syl("紙", "ㄓ", "", 3)]),
    w("zh-spider", "蜘蛛", "🕷️", "retro", "zh", "initial", "zh-z", [syl("蜘", "ㄓ", "", 1), syl("蛛", "ㄓ", "ㄨ", 1)]),
    w("zh-porridge", "粥", "🥣", "retro", "zh", "initial", "zh-z", [syl("粥", "ㄓ", "ㄡ", 1)]),
    w("zh-needle", "針", "🪡", "retro", "zh", "initial", "zh-z", [syl("針", "ㄓ", "ㄣ", 1)]),
    w("zh-noon", "中午", "🕛", "retro", "zh", "initial", "zh-z", [syl("中", "ㄓ", "ㄨㄥ", 1), syl("午", "", "ㄨ", 3)]),

    w("ch-tea", "茶", "🍵", "retro", "ch", "initial", "ch-c", [syl("茶", "ㄔ", "ㄚ", 2)]),
    w("ch-bed", "床", "🛏️", "retro", "ch", "initial", "ch-c", [syl("床", "ㄔ", "ㄨㄤ", 2)]),
    w("ch-eat", "吃", "😋", "retro", "ch", "initial", "ch-c", [syl("吃", "ㄔ", "", 1)]),
    w("ch-window", "窗戶", "🪟", "retro", "ch", "initial", "ch-c", [syl("窗", "ㄔ", "ㄨㄤ", 1), syl("戶", "ㄏ", "ㄨ", 4)]),
    w("ch-kitchen", "廚房", "🍳", "retro", "ch", "initial", "ch-c", [syl("廚", "ㄔ", "ㄨ", 2), syl("房", "ㄈ", "ㄤ", 2)]),
    w("ch-ruler", "尺子", "📏", "retro", "ch", "initial", "ch-c", [syl("尺", "ㄔ", "", 3), syl("子", "ㄗ", "", 5)]),
    w("ch-blow", "吹", "💨", "retro", "ch", "initial", "ch-c", [syl("吹", "ㄔ", "ㄨㄟ", 1)]),

    w("sh-hand", "手", "✋", "retro", "sh", "initial", "sh-s", [syl("手", "ㄕ", "ㄡ", 3)]),
    w("sh-tree", "樹", "🌳", "retro", "sh", "initial", "sh-s", [syl("樹", "ㄕ", "ㄨ", 4)]),
    w("sh-lion", "獅子", "🦁", "retro", "sh", "initial", "sh-s", [syl("獅", "ㄕ", "", 1), syl("子", "ㄗ", "", 5)]),
    w("sh-mouse", "老鼠", "🐭", "retro", "sh", "medial", "sh-s", [syl("老", "ㄌ", "ㄠ", 3), syl("鼠", "ㄕ", "ㄨ", 3)]),
    w("sh-rock", "石頭", "🪨", "retro", "sh", "initial", "sh-s", [syl("石", "ㄕ", "", 2), syl("頭", "ㄊ", "ㄡ", 2)]),
    w("sh-brush", "刷牙", "🪥", "retro", "sh", "initial", "sh-s", [syl("刷", "ㄕ", "ㄨㄚ", 1), syl("牙", "", "ㄧㄚ", 2)]),
    w("sh-ten", "十", "🔟", "retro", "sh", "initial", "sh-s", [syl("十", "ㄕ", "", 2)]),

    w("r-meat", "肉", "🥩", "retro", "r", "initial", "r-l", [syl("肉", "ㄖ", "ㄡ", 4)]),
    w("r-hot", "熱", "🥵", "retro", "r", "initial", "r-l", [syl("熱", "ㄖ", "ㄜ", 4)]),
    w("r-diary", "日記", "📔", "retro", "r", "initial", "r-l", [syl("日", "ㄖ", "", 4), syl("記", "ㄐ", "ㄧ", 4)]),
    w("r-soft", "軟", "🧸", "retro", "r", "initial", "r-l", [syl("軟", "ㄖ", "ㄨㄢ", 3)]),
    w("r-birthday", "生日", "🎂", "retro", "r", "medial", "r-l", [syl("生", "ㄕ", "ㄥ", 1), syl("日", "ㄖ", "", 4)]),
    w("r-ball", "牛肉麵", "🍜", "retro", "r", "medial", "r-l", [syl("牛", "ㄋ", "ㄧㄡ", 2), syl("肉", "ㄖ", "ㄡ", 4), syl("麵", "ㄇ", "ㄧㄢ", 4)]),
    w("r-water", "熱水", "☕", "retro", "r", "initial", "r-l", [syl("熱", "ㄖ", "ㄜ", 4), syl("水", "ㄕ", "ㄨㄟ", 3)]),

    w("z-mouth", "嘴巴", "👄", "dental", "z", "initial", "z-d", [syl("嘴", "ㄗ", "ㄨㄟ", 3), syl("巴", "ㄅ", "ㄚ", 5)]),
    w("z-walk", "走路", "🚶", "dental", "z", "initial", "z-d", [syl("走", "ㄗ", "ㄡ", 3), syl("路", "ㄌ", "ㄨ", 4)]),
    w("z-purple", "紫色", "🟣", "dental", "z", "initial", "z-d", [syl("紫", "ㄗ", "", 3), syl("色", "ㄙ", "ㄜ", 4)]),
    w("z-ball", "足球", "⚽", "dental", "z", "initial", "z-d", [syl("足", "ㄗ", "ㄨ", 2), syl("球", "ㄑ", "ㄧㄡ", 2)]),
    w("z-left", "左手", "🤚", "dental", "z", "initial", "z-d", [syl("左", "ㄗ", "ㄨㄛ", 3), syl("手", "ㄕ", "ㄡ", 3)]),
    w("z-sit", "坐", "🪑", "dental", "z", "initial", "z-d", [syl("坐", "ㄗ", "ㄨㄛ", 4)]),
    w("z-char", "字", "🔤", "dental", "z", "initial", "z-d", [syl("字", "ㄗ", "", 4)]),

    w("c-wipe", "擦", "🧽", "dental", "c", "initial", "c-s", [syl("擦", "ㄘ", "ㄚ", 1)]),
    w("c-vinegar", "醋", "🫙", "dental", "c", "initial", "c-s", [syl("醋", "ㄘ", "ㄨ", 4)]),
    w("c-onion", "洋蔥", "🧅", "dental", "c", "medial", "c-s", [syl("洋", "", "ㄧㄤ", 2), syl("蔥", "ㄘ", "ㄨㄥ", 1)]),
    w("c-berry", "草莓", "🍓", "dental", "c", "initial", "c-s", [syl("草", "ㄘ", "ㄠ", 3), syl("莓", "ㄇ", "ㄟ", 2)]),
    w("c-restroom", "廁所", "🚽", "dental", "c", "initial", "c-s", [syl("廁", "ㄘ", "ㄜ", 4), syl("所", "ㄙ", "ㄨㄛ", 3)]),
    w("c-thorn", "刺", "🌵", "dental", "c", "initial", "c-s", [syl("刺", "ㄘ", "", 4)]),

    w("s-lock", "鎖", "🔒", "dental", "s", "initial", "s-d", [syl("鎖", "ㄙ", "ㄨㄛ", 3)]),
    w("s-sweep", "掃地", "🧹", "dental", "s", "initial", "s-d", [syl("掃", "ㄙ", "ㄠ", 3), syl("地", "ㄉ", "ㄧ", 4)]),
    w("s-squirrel", "松鼠", "🐿️", "dental", "s", "initial", "s-d", [syl("松", "ㄙ", "ㄨㄥ", 1), syl("鼠", "ㄕ", "ㄨ", 3)]),
    w("s-silk", "絲", "🧵", "dental", "s", "initial", "s-d", [syl("絲", "ㄙ", "", 1)]),

    w("j-sister", "姐姐", "👧", "jqx", "j", "initial", "j-z", [syl("姐", "ㄐ", "ㄧㄝ", 3), syl("姐", "ㄐ", "ㄧㄝ", 5)]),
    w("j-scissors", "剪刀", "✂️", "jqx", "j", "initial", "j-z", [syl("剪", "ㄐ", "ㄧㄢ", 3), syl("刀", "ㄉ", "ㄠ", 1)]),
    w("j-orange", "橘子", "🍊", "jqx", "j", "initial", "j-z", [syl("橘", "ㄐ", "ㄩ", 2), syl("子", "ㄗ", "", 5)]),
    w("j-foot", "腳", "🦶", "jqx", "j", "initial", "j-z", [syl("腳", "ㄐ", "ㄧㄠ", 3)]),
    w("j-family", "家人", "👨‍👩‍👧", "jqx", "j", "initial", "j-z", [syl("家", "ㄐ", "ㄧㄚ", 1), syl("人", "ㄖ", "ㄣ", 2)]),
    w("j-today", "今天", "📅", "jqx", "j", "initial", "j-z", [syl("今", "ㄐ", "ㄧㄣ", 1), syl("天", "ㄊ", "ㄧㄢ", 1)]),
    w("j-juice", "果汁", "🧃", "gkh", "g", "initial", "g-d", [syl("果", "ㄍ", "ㄨㄛ", 3), syl("汁", "ㄓ", "", 1)]),

    w("q-frog", "青蛙", "🐸", "jqx", "q", "initial", "q-j", [syl("青", "ㄑ", "ㄧㄥ", 1), syl("蛙", "", "ㄨㄚ", 1)]),
    w("q-pencil", "鉛筆", "✏️", "jqx", "q", "initial", "q-j", [syl("鉛", "ㄑ", "ㄧㄢ", 1), syl("筆", "ㄅ", "ㄧ", 3)]),
    w("q-flag", "旗子", "🚩", "jqx", "q", "initial", "q-j", [syl("旗", "ㄑ", "ㄧ", 2), syl("子", "ㄗ", "", 5)]),
    w("q-autumn", "秋天", "🍂", "jqx", "q", "initial", "q-j", [syl("秋", "ㄑ", "ㄧㄡ", 1), syl("天", "ㄊ", "ㄧㄢ", 1)]),
    w("q-up", "起床", "⏰", "jqx", "q", "initial", "q-j", [syl("起", "ㄑ", "ㄧ", 3), syl("床", "ㄔ", "ㄨㄤ", 2)]),
    w("q-money", "錢", "🪙", "jqx", "q", "initial", "q-j", [syl("錢", "ㄑ", "ㄧㄢ", 2)]),

    w("x-rain", "下雨", "🌧️", "jqx", "x", "initial", "x-j", [syl("下", "ㄒ", "ㄧㄚ", 4), syl("雨", "", "ㄩ", 3)]),
    w("x-wash", "洗手", "🧼", "jqx", "x", "initial", "x-j", [syl("洗", "ㄒ", "ㄧ", 3), syl("手", "ㄕ", "ㄡ", 3)]),
    w("x-shoe", "鞋子", "👟", "jqx", "x", "initial", "x-j", [syl("鞋", "ㄒ", "ㄧㄝ", 2), syl("子", "ㄗ", "", 5)]),
    w("x-bear", "小熊", "🧸", "jqx", "x", "initial", "x-j", [syl("小", "ㄒ", "ㄧㄠ", 3), syl("熊", "ㄒ", "ㄩㄥ", 2)]),
    w("x-snow", "雪", "❄️", "jqx", "x", "initial", "x-j", [syl("雪", "ㄒ", "ㄩㄝ", 3)]),
    w("x-rest", "休息", "😴", "jqx", "x", "initial", "x-j", [syl("休", "ㄒ", "ㄧㄡ", 1), syl("息", "ㄒ", "ㄧ", 2)]),

    w("g-brother", "哥哥", "👦", "gkh", "g", "initial", "g-d", [syl("哥", "ㄍ", "ㄜ", 1), syl("哥", "ㄍ", "ㄜ", 5)]),
    w("g-mountain", "高山", "⛰️", "gkh", "g", "initial", "g-d", [syl("高", "ㄍ", "ㄠ", 1), syl("山", "ㄕ", "ㄢ", 1)]),
    w("g-park", "公園", "🏞️", "gkh", "g", "initial", "g-d", [syl("公", "ㄍ", "ㄨㄥ", 1), syl("園", "", "ㄩㄢ", 2)]),
    w("g-cake", "蛋糕", "🎂", "gkh", "g", "medial", "g-d", [syl("蛋", "ㄉ", "ㄢ", 4), syl("糕", "ㄍ", "ㄠ", 1)]),
    w("g-close", "關門", "🚪", "gkh", "g", "initial", "g-d", [syl("關", "ㄍ", "ㄨㄢ", 1), syl("門", "ㄇ", "ㄣ", 2)]),
    w("g-sing", "唱歌", "🎵", "gkh", "g", "medial", "g-d", [syl("唱", "ㄔ", "ㄤ", 4), syl("歌", "ㄍ", "ㄜ", 1)]),

    w("k-open", "開門", "🚪", "gkh", "k", "initial", "k-t", [syl("開", "ㄎ", "ㄞ", 1), syl("門", "ㄇ", "ㄣ", 2)]),
    w("k-cry", "哭", "😢", "gkh", "k", "initial", "k-t", [syl("哭", "ㄎ", "ㄨ", 1)]),
    w("k-pocket", "卡車", "🚚", "gkh", "k", "initial", "k-t", [syl("卡", "ㄎ", "ㄚ", 3), syl("車", "ㄔ", "ㄜ", 1)]),
    w("k-card", "卡片", "🃏", "gkh", "k", "initial", "k-t", [syl("卡", "ㄎ", "ㄚ", 3), syl("片", "ㄆ", "ㄧㄢ", 4)]),
    w("k-tadpole", "恐龍", "🦖", "gkh", "k", "initial", "k-t", [syl("恐", "ㄎ", "ㄨㄥ", 3), syl("龍", "ㄌ", "ㄨㄥ", 2)]),
    w("k-air", "空氣", "💨", "gkh", "k", "initial", "k-t", [syl("空", "ㄎ", "ㄨㄥ", 1), syl("氣", "ㄑ", "ㄧ", 4)]),
    w("k-look", "看", "👀", "gkh", "k", "initial", "k-t", [syl("看", "ㄎ", "ㄢ", 4)]),

    w("f-plane", "飛機", "✈️", "bpm", "f", "initial", "f-b", [syl("飛", "ㄈ", "ㄟ", 1), syl("機", "ㄐ", "ㄧ", 1)]),
    w("f-kite", "風箏", "🪁", "bpm", "f", "initial", "f-b", [syl("風", "ㄈ", "ㄥ", 1), syl("箏", "ㄓ", "ㄥ", 1)]),
    w("f-rice", "飯", "🍚", "bpm", "f", "initial", "f-b", [syl("飯", "ㄈ", "ㄢ", 4)]),
    w("f-honey", "蜂蜜", "🍯", "bpm", "f", "initial", "f-b", [syl("蜂", "ㄈ", "ㄥ", 1), syl("蜜", "ㄇ", "ㄧ", 4)]),
    w("f-hair", "頭髮", "💇", "bpm", "f", "medial", "f-b", [syl("頭", "ㄊ", "ㄡ", 2), syl("髮", "ㄈ", "ㄚ", 3)]),
    w("f-fly", "飛", "🕊️", "bpm", "f", "initial", "f-b", [syl("飛", "ㄈ", "ㄟ", 1)]),
    w("f-letter", "信封", "✉️", "bpm", "f", "medial", "f-b", [syl("信", "ㄒ", "ㄧㄣ", 4), syl("封", "ㄈ", "ㄥ", 1)]),

    w("h-red", "紅色", "🔴", "gkh", "h", "initial", "h-k", [syl("紅", "ㄏ", "ㄨㄥ", 2), syl("色", "ㄙ", "ㄜ", 4)]),
    w("h-drink", "喝水", "🥤", "gkh", "h", "initial", "h-k", [syl("喝", "ㄏ", "ㄜ", 1), syl("水", "ㄕ", "ㄨㄟ", 3)]),
    w("h-sea", "海", "🌊", "gkh", "h", "initial", "h-k", [syl("海", "ㄏ", "ㄞ", 3)]),
    w("h-butterfly", "蝴蝶", "🦋", "gkh", "h", "initial", "h-k", [syl("蝴", "ㄏ", "ㄨ", 2), syl("蝶", "ㄉ", "ㄧㄝ", 2)]),
    w("h-river", "河", "🏞️", "gkh", "h", "initial", "h-k", [syl("河", "ㄏ", "ㄜ", 2)]),

    w("l-blue", "藍色", "🔵", "dtnl", "l", "initial", "l-n", [syl("藍", "ㄌ", "ㄢ", 2), syl("色", "ㄙ", "ㄜ", 4)]),
    w("l-green", "綠色", "🟢", "dtnl", "l", "initial", "l-n", [syl("綠", "ㄌ", "ㄩ", 4), syl("色", "ㄙ", "ㄜ", 4)]),
    w("l-six", "六", "6️⃣", "dtnl", "l", "initial", "l-n", [syl("六", "ㄌ", "ㄧㄡ", 4)]),
    w("l-road", "路", "🛣️", "dtnl", "l", "initial", "l-n", [syl("路", "ㄌ", "ㄨ", 4)]),
    w("l-horn", "喇叭", "📢", "dtnl", "l", "initial", "l-n", [syl("喇", "ㄌ", "ㄚ", 1), syl("叭", "ㄅ", "ㄚ", 5)]),
    w("l-pear", "梨", "🍐", "dtnl", "l", "initial", "l-n", [syl("梨", "ㄌ", "ㄧ", 2)]),
    w("l-two", "兩", "✌️", "dtnl", "l", "initial", "l-n", [syl("兩", "ㄌ", "ㄧㄤ", 3)]),

    w("n-grandma", "奶奶", "👵", "dtnl", "n", "initial", "n-l", [syl("奶", "ㄋ", "ㄞ", 3), syl("奶", "ㄋ", "ㄞ", 5)]),
    w("n-cow", "牛", "🐄", "dtnl", "n", "initial", "n-l", [syl("牛", "ㄋ", "ㄧㄡ", 2)]),
    w("n-girl", "女孩", "👧", "dtnl", "n", "initial", "n-l", [syl("女", "ㄋ", "ㄩ", 3), syl("孩", "ㄏ", "ㄞ", 2)]),
    w("n-pumpkin", "南瓜", "🎃", "dtnl", "n", "initial", "n-l", [syl("南", "ㄋ", "ㄢ", 2), syl("瓜", "ㄍ", "ㄨㄚ", 1)]),
    w("n-mud", "檸檬", "🍋", "dtnl", "n", "initial", "n-l", [syl("檸", "ㄋ", "ㄧㄥ", 2), syl("檬", "ㄇ", "ㄥ", 2)]),
    w("n-you", "你", "🫵", "dtnl", "n", "initial", "n-l", [syl("你", "ㄋ", "ㄧ", 3)]),

    w("na-light", "燈", "💡", "dtnl", "nasal", "final", "eng-en", [syl("燈", "ㄉ", "ㄥ", 1)]),
    w("na-wind", "風", "🌬️", "bpm", "nasal", "final", "eng-en", [syl("風", "ㄈ", "ㄥ", 1)]),
    w("na-bee", "蜜蜂", "🐝", "bpm", "nasal", "final", "eng-en", [syl("蜜", "ㄇ", "ㄧ", 4), syl("蜂", "ㄈ", "ㄥ", 1)]),
    w("na-friend", "朋友", "🤝", "bpm", "nasal", "final", "eng-en", [syl("朋", "ㄆ", "ㄥ", 2), syl("友", "", "ㄧㄡ", 3)]),
    w("na-cold", "冷", "🥶", "dtnl", "nasal", "final", "eng-en", [syl("冷", "ㄌ", "ㄥ", 3)]),
    w("na-cloud", "雲", "☁️", "jqx", "nasal", "final", "en-eng", [syl("雲", "", "ㄩㄣ", 2)]),
    w("na-door", "門", "🚪", "bpm", "nasal", "final", "en-eng", [syl("門", "ㄇ", "ㄣ", 2)]),
    w("na-book", "本子", "📓", "bpm", "nasal", "final", "en-eng", [syl("本", "ㄅ", "ㄣ", 3), syl("子", "ㄗ", "", 5)]),

    w("tn-soup", "湯", "🍲", "dtnl", "tone", "initial", "", [syl("湯", "ㄊ", "ㄤ", 1)]),
    w("tn-fish", "魚", "🐟", "jqx", "tone", "initial", "yu-i", [syl("魚", "", "ㄩ", 2)]),
    w("tn-rain", "雨", "🌧️", "jqx", "tone", "initial", "yu-i", [syl("雨", "", "ㄩ", 3)]),
    w("tn-moon", "月", "🌙", "jqx", "tone", "initial", "yu-i", [syl("月", "", "ㄩㄝ", 4)]),
    w("tn-sheep", "羊", "🐑", "dtnl", "tone", "initial", "", [syl("羊", "", "ㄧㄤ", 2)]),
    w("tn-buy", "買", "🛒", "bpm", "tone", "initial", "", [syl("買", "ㄇ", "ㄞ", 3)]),
    w("tn-sell", "賣", "🏪", "bpm", "tone", "initial", "", [syl("賣", "ㄇ", "ㄞ", 4)]),
  ];

  return { words, assign };
});
