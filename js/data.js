(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.data = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  try {
    if (typeof require === "function") {
      require("./bank.js");
      require("./patterns.js");
    }
  } catch (err) { /* already loaded in the browser */ }

  const side = typeof globalThis !== "undefined" && globalThis.BOBO ? globalThis.BOBO : {};
  const groups = [
    { id: "bpm", name: "ㄅㄆㄇ", hint: "嘴唇的聲音", note: "嘴巴輕輕碰上，再打開。" },
    { id: "dtnl", name: "ㄉㄊㄋㄌ", hint: "舌尖的聲音", note: "舌頭頂一頂牙齒後面。" },
    { id: "gkh", name: "ㄍㄎㄏ", hint: "舌根的聲音", note: "嘴巴打開，聲音在後面。" },
    { id: "jqx", name: "ㄐㄑㄒ", hint: "扁扁嘴的聲音", note: "嘴巴扁扁的，像在笑。" },
    { id: "retro", name: "ㄓㄔㄕㄖ", hint: "捲捲舌的聲音", note: "可以慢慢玩，舌頭輕輕捲一下。" },
    { id: "dental", name: "ㄗㄘㄙ", hint: "齒邊的聲音", note: "牙齒輕輕碰上。" },
  ];

  const tint = {
    bpm: "#F8D3C4",
    dtnl: "#F8E3B0",
    gkh: "#D5EBD4",
    jqx: "#D4E6F8",
    retro: "#E4D9F6",
    dental: "#D5F0E6",
  };

  function w(id, text, emoji, group, focus, syllables, extra) {
    return Object.assign({ id, text, emoji, tint: tint[group], group, focus, syllables }, extra || {});
  }

  const words = [
    w("dad", "爸爸", "👨", "bpm", "ㄅ", [
      { ch: "爸", i: "ㄅ", f: "ㄚ", t: 4 },
      { ch: "爸", i: "ㄅ", f: "ㄚ", t: 5 },
    ]),
    w("ice", "冰", "🧊", "bpm", "ㄅ", [{ ch: "冰", i: "ㄅ", f: "ㄧㄥ", t: 1 }]),
    w("apple", "蘋果", "🍎", "bpm", "ㄆ", [
      { ch: "蘋", i: "ㄆ", f: "ㄧㄥ", t: 2 },
      { ch: "果", i: "ㄍ", f: "ㄨㄛ", t: 3 },
    ]),
    w("cat", "貓", "🐱", "bpm", "ㄇ", [{ ch: "貓", i: "ㄇ", f: "ㄠ", t: 1 }]),
    w("bread", "麵包", "🍞", "bpm", "ㄇ", [
      { ch: "麵", i: "ㄇ", f: "ㄧㄢ", t: 4 },
      { ch: "包", i: "ㄅ", f: "ㄠ", t: 1 },
    ]),
    w("hat", "帽子", "🎩", "bpm", "ㄇ", [
      { ch: "帽", i: "ㄇ", f: "ㄠ", t: 4 },
      { ch: "子", i: "ㄗ", f: "", t: 5 },
    ]),
    w("egg", "蛋", "🥚", "dtnl", "ㄉ", [{ ch: "蛋", i: "ㄉ", f: "ㄢ", t: 4 }]),
    w("candy", "糖", "🍬", "dtnl", "ㄊ", [{ ch: "糖", i: "ㄊ", f: "ㄤ", t: 2 }]),
    w("rabbit", "兔子", "🐰", "dtnl", "ㄊ", [
      { ch: "兔", i: "ㄊ", f: "ㄨ", t: 4 },
      { ch: "子", i: "ㄗ", f: "", t: 5 },
    ]),
    w("bird", "鳥", "🐦", "dtnl", "ㄋ", [{ ch: "鳥", i: "ㄋ", f: "ㄧㄠ", t: 3 }]),
    w("milk", "牛奶", "🥛", "dtnl", "ㄋ", [
      { ch: "牛", i: "ㄋ", f: "ㄧㄡ", t: 2 },
      { ch: "奶", i: "ㄋ", f: "ㄞ", t: 3 },
    ]),
    w("tiger", "老虎", "🐯", "dtnl", "ㄌ", [
      { ch: "老", i: "ㄌ", f: "ㄠ", t: 3 },
      { ch: "虎", i: "ㄏ", f: "ㄨ", t: 3 },
    ]),
    w("dog", "狗", "🐶", "gkh", "ㄍ", [{ ch: "狗", i: "ㄍ", f: "ㄡ", t: 3 }]),
    w("drum", "鼓", "🥁", "gkh", "ㄍ", [{ ch: "鼓", i: "ㄍ", f: "ㄨ", t: 3 }]),
    w("flower", "花", "🌸", "gkh", "ㄏ", [{ ch: "花", i: "ㄏ", f: "ㄨㄚ", t: 1 }]),
    w("fire", "火", "🔥", "gkh", "ㄏ", [{ ch: "火", i: "ㄏ", f: "ㄨㄛ", t: 3 }]),
    w("pants", "褲子", "👖", "gkh", "ㄎ", [
      { ch: "褲", i: "ㄎ", f: "ㄨ", t: 4 },
      { ch: "子", i: "ㄗ", f: "", t: 5 },
    ]),
    w("monkey", "猴子", "🐵", "gkh", "ㄏ", [
      { ch: "猴", i: "ㄏ", f: "ㄡ", t: 2 },
      { ch: "子", i: "ㄗ", f: "", t: 5 },
    ]),
    w("chicken", "雞", "🐔", "jqx", "ㄐ", [{ ch: "雞", i: "ㄐ", f: "ㄧ", t: 1 }]),
    w("ball", "球", "⚽", "jqx", "ㄑ", [{ ch: "球", i: "ㄑ", f: "ㄧㄡ", t: 2 }]),
    w("balloon", "氣球", "🎈", "jqx", "ㄑ", [
      { ch: "氣", i: "ㄑ", f: "ㄧ", t: 4 },
      { ch: "球", i: "ㄑ", f: "ㄧㄡ", t: 2 },
    ]),
    w("banana", "香蕉", "🍌", "jqx", "ㄒ", [
      { ch: "香", i: "ㄒ", f: "ㄧㄤ", t: 1 },
      { ch: "蕉", i: "ㄐ", f: "ㄧㄠ", t: 1 },
    ]),
    w("melon", "西瓜", "🍉", "jqx", "ㄒ", [
      { ch: "西", i: "ㄒ", f: "ㄧ", t: 1 },
      { ch: "瓜", i: "ㄍ", f: "ㄨㄚ", t: 1 },
    ]),
    w("stars", "星星", "⭐", "jqx", "ㄒ", [
      { ch: "星", i: "ㄒ", f: "ㄧㄥ", t: 1 },
      { ch: "星", i: "ㄒ", f: "ㄧㄥ", t: 1 },
    ]),
    w("pig", "豬", "🐷", "retro", "ㄓ", [{ ch: "豬", i: "ㄓ", f: "ㄨ", t: 1 }]),
    w("car", "車", "🚗", "retro", "ㄔ", [{ ch: "車", i: "ㄔ", f: "ㄜ", t: 1 }]),
    w("book", "書", "📖", "retro", "ㄕ", [{ ch: "書", i: "ㄕ", f: "ㄨ", t: 1 }]),
    w("water", "水", "💧", "retro", "ㄕ", [{ ch: "水", i: "ㄕ", f: "ㄨㄟ", t: 3 }]),
    w("bug", "蟲", "🐛", "retro", "ㄔ", [{ ch: "蟲", i: "ㄔ", f: "ㄨㄥ", t: 2 }]),
    w("person", "人", "🧑", "retro", "ㄖ", [{ ch: "人", i: "ㄖ", f: "ㄣ", t: 2 }]),
    w("morning", "早上", "🌅", "dental", "ㄗ", [
      { ch: "早", i: "ㄗ", f: "ㄠ", t: 3 },
      { ch: "上", i: "ㄕ", f: "ㄤ", t: 4 },
    ]),
    w("grass", "草", "🌿", "dental", "ㄘ", [{ ch: "草", i: "ㄘ", f: "ㄠ", t: 3 }]),
    w("veg", "菜", "🥬", "dental", "ㄘ", [{ ch: "菜", i: "ㄘ", f: "ㄞ", t: 4 }]),
    w("three", "三", "3️⃣", "dental", "ㄙ", [{ ch: "三", i: "ㄙ", f: "ㄢ", t: 1 }]),
    w("umbrella", "傘", "☂️", "dental", "ㄙ", [{ ch: "傘", i: "ㄙ", f: "ㄢ", t: 3 }]),
    w("four", "四", "4️⃣", "dental", "ㄙ", [{ ch: "四", i: "ㄙ", f: "", t: 4 }]),
    w("potato", "馬鈴薯", "🥔", "bpm", "ㄇ", [
      { ch: "馬", i: "ㄇ", f: "ㄚ", t: 3 },
      { ch: "鈴", i: "ㄌ", f: "ㄧㄥ", t: 2 },
      { ch: "薯", i: "ㄕ", f: "ㄨ", t: 3 },
    ], { taiwan: true, note: "台灣用「馬鈴薯」。" }),
    w("pineapple", "鳳梨", "🍍", "bpm", "ㄈ", [
      { ch: "鳳", i: "ㄈ", f: "ㄥ", t: 4 },
      { ch: "梨", i: "ㄌ", f: "ㄧ", t: 2 },
    ], { taiwan: true, note: "台灣用「鳳梨」。" }),
    w("bike", "腳踏車", "🚲", "jqx", "ㄐ", [
      { ch: "腳", i: "ㄐ", f: "ㄧㄠ", t: 3 },
      { ch: "踏", i: "ㄊ", f: "ㄚ", t: 4 },
      { ch: "車", i: "ㄔ", f: "ㄜ", t: 1 },
    ], { taiwan: true, note: "台灣用「腳踏車」。" }),
    w("taxi", "計程車", "🚕", "retro", "ㄔ", [
      { ch: "計", i: "ㄐ", f: "ㄧ", t: 4 },
      { ch: "程", i: "ㄔ", f: "ㄥ", t: 2 },
      { ch: "車", i: "ㄔ", f: "ㄜ", t: 1 },
    ], { taiwan: true, note: "台灣用「計程車」。" }),
    w("trash", "垃圾", "🗑️", "dental", "ㄙ", [
      { ch: "垃", i: "ㄌ", f: "ㄜ", t: 4 },
      { ch: "圾", i: "ㄙ", f: "ㄜ", t: 4 },
    ], { note: "台灣國語念 ㄌㄜˋ ㄙㄜˋ。" }),
  ];

  const bankAssign = side.bankAssign || {};
  words.forEach((word) => {
    if (bankAssign[word.id]) Object.assign(word, bankAssign[word.id]);
  });
  (side.bank || []).forEach((word) => words.push(word));

  const comprehension = [
    {
      id: "find-cat",
      speak: "哪一個是貓？找出貓。",
      parent: "哪一個是貓？",
      choices: [
        { emoji: "🐱", ok: true, name: "貓", tint: "#F8D3C4" },
        { emoji: "🐶", ok: false, name: "狗", tint: "#D5EBD4" },
        { emoji: "🐦", ok: false, name: "鳥", tint: "#F8E3B0" },
      ],
    },
    {
      id: "find-eat",
      speak: "哪一個可以吃？找出可以吃的。",
      parent: "哪一個可以吃？",
      choices: [
        { emoji: "🚗", ok: false, name: "車", tint: "#E4D9F6" },
        { emoji: "🍎", ok: true, name: "蘋果", tint: "#F8D3C4" },
        { emoji: "👟", ok: false, name: "鞋子", tint: "#D4E6F8" },
      ],
    },
    {
      id: "find-fly",
      speak: "誰會飛？找出會飛的。",
      parent: "誰會飛？",
      choices: [
        { emoji: "🐟", ok: false, name: "魚", tint: "#D4E6F8" },
        { emoji: "🐶", ok: false, name: "狗", tint: "#D5EBD4" },
        { emoji: "🐦", ok: true, name: "鳥", tint: "#F8E3B0" },
      ],
    },
    {
      id: "find-drink",
      speak: "哪一個是喝的？找出喝的。",
      parent: "哪一個是喝的？",
      choices: [
        { emoji: "🥛", ok: true, name: "牛奶", tint: "#F8E3B0" },
        { emoji: "🎩", ok: false, name: "帽子", tint: "#F8D3C4" },
        { emoji: "📖", ok: false, name: "書", tint: "#E4D9F6" },
      ],
    },
    {
      id: "find-night",
      speak: "晚上天空上的是哪一個？",
      parent: "晚上天空上的是哪一個？",
      choices: [
        { emoji: "☀️", ok: false, name: "太陽", tint: "#F8E3B0" },
        { emoji: "🌙", ok: true, name: "月亮", tint: "#D4E6F8" },
        { emoji: "🍞", ok: false, name: "麵包", tint: "#F8D3C4" },
      ],
    },
    {
      id: "find-shoe",
      speak: "哪一個穿在腳上？",
      parent: "哪一個穿在腳上？",
      choices: [
        { emoji: "🎩", ok: false, name: "帽子", tint: "#F8D3C4" },
        { emoji: "👟", ok: true, name: "鞋子", tint: "#D4E6F8" },
        { emoji: "🥤", ok: false, name: "杯子", tint: "#D5F0E6" },
      ],
    },
    {
      id: "find-big",
      speak: "哪一個很大？找出大的。",
      parent: "哪一個很大？",
      choices: [
        { emoji: "🐜", ok: false, name: "螞蟻", tint: "#D5F0E6" },
        { emoji: "🌸", ok: false, name: "花", tint: "#F8D3C4" },
        { emoji: "🐘", ok: true, name: "大象", tint: "#D4E6F8" },
      ],
    },
    {
      id: "find-red",
      speak: "哪一個是紅色的？",
      parent: "哪一個是紅色的？",
      choices: [
        { emoji: "🍋", ok: false, name: "檸檬", tint: "#F8E3B0" },
        { emoji: "🍎", ok: true, name: "蘋果", tint: "#F8D3C4" },
        { emoji: "🥬", ok: false, name: "菜", tint: "#D5EBD4" },
      ],
    },
    {
      id: "find-rain",
      speak: "下雨的時候用什麼？",
      parent: "下雨的時候用什麼？",
      choices: [
        { emoji: "🍦", ok: false, name: "冰淇淋", tint: "#F8D3C4" },
        { emoji: "⚽", ok: false, name: "球", tint: "#D4E6F8" },
        { emoji: "☂️", ok: true, name: "傘", tint: "#D5F0E6" },
      ],
    },
    {
      id: "find-fruit",
      speak: "哪一個是水果？",
      parent: "哪一個是水果？",
      choices: [
        { emoji: "🍌", ok: true, name: "香蕉", tint: "#F8E3B0" },
        { emoji: "🚗", ok: false, name: "車", tint: "#E4D9F6" },
        { emoji: "👟", ok: false, name: "鞋子", tint: "#D4E6F8" },
      ],
    },
    {
      id: "find-bike",
      speak: "哪一個是腳踏車？找出腳踏車。",
      parent: "哪一個是腳踏車？",
      choices: [
        { emoji: "🚕", ok: false, name: "計程車", tint: "#E4D9F6" },
        { emoji: "🚲", ok: true, name: "腳踏車", tint: "#D4E6F8" },
        { emoji: "🚌", ok: false, name: "公車", tint: "#F8E3B0" },
      ],
    },
    {
      id: "find-potato",
      speak: "哪一個是馬鈴薯？找出馬鈴薯。",
      parent: "哪一個是馬鈴薯？",
      choices: [
        { emoji: "🥔", ok: true, name: "馬鈴薯", tint: "#F8D3C4" },
        { emoji: "🍎", ok: false, name: "蘋果", tint: "#F8E3B0" },
        { emoji: "🥕", ok: false, name: "紅蘿蔔", tint: "#D5EBD4" },
      ],
    },
  ];

  const expression = [
    {
      id: "say-dog",
      emoji: "🐶",
      tint: "#D5EBD4",
      speak: "這是什麼？說給波波聽。",
      parent: "目標是說出「狗」。孩子說「狗」或「這是狗」都可以。",
      keyword: "狗",
      accept: ["狗", "小狗", "狗狗", "這是狗", "一隻狗"],
    },
    {
      id: "say-apple",
      emoji: "🍎",
      tint: "#F8D3C4",
      speak: "這是什麼？說給波波聽。",
      parent: "目標是說出「蘋果」。",
      keyword: "蘋果",
      accept: ["蘋果", "這是蘋果", "蘋果果"],
    },
    {
      id: "say-cat",
      emoji: "🐱",
      tint: "#F8D3C4",
      speak: "你看到什麼？說給波波聽。",
      parent: "目標是「貓」或「我看到貓」。",
      keyword: "貓",
      accept: ["貓", "小貓", "這是貓", "我看到貓", "看到貓"],
    },
    {
      id: "say-fly",
      emoji: "🕊️",
      tint: "#F8E3B0",
      speak: "小鳥在做什麼？說給波波聽。",
      parent: "目標是「飛」或「鳥在飛」。",
      keyword: "飛",
      accept: ["飛", "在飛", "鳥在飛", "小鳥在飛"],
    },
    {
      id: "say-red",
      emoji: "🍎",
      tint: "#F8D3C4",
      speak: "這顆蘋果是什麼顏色？",
      parent: "目標是「紅色」。孩子如果說「蘋果」，可以再問一次顏色。",
      keyword: "紅",
      accept: ["紅", "紅色", "紅色的", "紅的", "蘋果是紅色"],
    },
    {
      id: "say-banana",
      emoji: "🍌",
      tint: "#F8E3B0",
      speak: "你想吃什麼？說給波波聽。",
      parent: "目標是「香蕉」或「我想吃香蕉」。",
      keyword: "香蕉",
      accept: ["香蕉", "我想吃香蕉", "吃香蕉", "要香蕉"],
    },
    {
      id: "say-rain",
      emoji: "🌧️",
      tint: "#D4E6F8",
      speak: "天氣怎麼樣？說給波波聽。",
      parent: "目標是「下雨」。",
      keyword: "雨",
      accept: ["雨", "下雨", "在下雨", "雨天"],
    },
    {
      id: "say-shoe",
      emoji: "👟",
      tint: "#D4E6F8",
      speak: "這是什麼？說給波波聽。",
      parent: "目標是「鞋子」。",
      keyword: "鞋",
      accept: ["鞋", "鞋子", "鞋鞋", "這是鞋子"],
    },
    {
      id: "say-taxi",
      emoji: "🚕",
      tint: "#F8E3B0",
      speak: "這是什麼？說給波波聽。",
      parent: "目標是說出「計程車」。台灣用計程車。",
      keyword: "計程車",
      accept: ["計程車", "這是計程車"],
    },
    {
      id: "say-pineapple",
      emoji: "🍍",
      tint: "#F8E3B0",
      speak: "這是什麼？說給波波聽。",
      parent: "目標是說出「鳳梨」。台灣用鳳梨。",
      keyword: "鳳梨",
      accept: ["鳳梨", "這是鳳梨"],
    },
  ];

  const stories = [
    {
      id: "apple",
      title: "波波的紅蘋果",
      emoji: "🍎",
      pages: [
        { emoji: "🍎", text: "波波看到一顆紅蘋果。" },
        { emoji: "🌳", text: "蘋果在樹上，圓圓的。" },
        { emoji: "🐦", text: "波波說：蘋果，我想吃。" },
        { emoji: "😊", text: "大家笑了，波波也笑了。" },
      ],
    },
    {
      id: "rain",
      title: "下雨天",
      emoji: "🌧️",
      pages: [
        { emoji: "🌧️", text: "天空下雨了。" },
        { emoji: "☂️", text: "波波打開小傘。" },
        { emoji: "🐸", text: "雨聲說：嘩啦嘩啦。" },
        { emoji: "🌈", text: "雨停了，天邊有彩虹。" },
      ],
    },
    {
      id: "moon",
      title: "月亮晚安",
      emoji: "🌙",
      pages: [
        { emoji: "🌙", text: "晚上，月亮出來了。" },
        { emoji: "⭐", text: "星星一閃一閃。" },
        { emoji: "🐦", text: "波波說：月亮晚安。" },
        { emoji: "😴", text: "波波閉上眼睛，睡覺了。" },
      ],
    },
    {
      id: "park",
      title: "一起去公園",
      emoji: "🌳",
      pages: [
        { emoji: "🚲", text: "波波騎腳踏車去公園。" },
        { emoji: "🏀", text: "波波拍皮球。" },
        { emoji: "🐶", text: "小狗也來玩。" },
        { emoji: "👋", text: "玩完了，波波說：再見！" },
      ],
    },
    {
      id: "fruit",
      title: "波波的水果園",
      emoji: "🍍",
      unlockXp: 30,
      pages: [
        { emoji: "🍍", text: "波波走進水果園。" },
        { emoji: "🍓", text: "紅紅的草莓，甜甜的。" },
        { emoji: "🍊", text: "橘子圓圓的，波波好喜歡。" },
        { emoji: "😊", text: "波波說：水果，謝謝你。" },
      ],
    },
    {
      id: "kite",
      title: "風箏飛起來",
      emoji: "🪁",
      unlockXp: 90,
      pages: [
        { emoji: "🌬️", text: "公園裡有風。" },
        { emoji: "🪁", text: "波波的風箏飛高高。" },
        { emoji: "🐝", text: "蜜蜂也在旁邊飛。" },
        { emoji: "😄", text: "波波笑著說：我們一起飛。" },
      ],
    },
  ];

  const stickers = [
    { id: "apple", emoji: "🍎", name: "蘋果" },
    { id: "pineapple", emoji: "🍍", name: "鳳梨" },
    { id: "banana", emoji: "🍌", name: "香蕉" },
    { id: "melon", emoji: "🍉", name: "西瓜" },
    { id: "cat", emoji: "🐱", name: "小貓" },
    { id: "fish", emoji: "🐟", name: "小魚" },
    { id: "tiger", emoji: "🐯", name: "老虎" },
    { id: "bird", emoji: "🐦", name: "小鳥" },
    { id: "star", emoji: "⭐", name: "星星" },
    { id: "moon", emoji: "🌙", name: "月亮" },
    { id: "sun", emoji: "☀️", name: "太陽" },
    { id: "rainbow", emoji: "🌈", name: "彩虹" },
    { id: "balloon", emoji: "🎈", name: "氣球" },
    { id: "bike", emoji: "🚲", name: "腳踏車" },
    { id: "taxi", emoji: "🚕", name: "計程車" },
    { id: "bus", emoji: "🚌", name: "公車" },
    { id: "flower", emoji: "🌸", name: "花朵" },
    { id: "leaf", emoji: "🍀", name: "葉子" },
    { id: "cookie", emoji: "🍪", name: "餅乾" },
    { id: "music", emoji: "🎵", name: "音符" },
  ];

  const albums = [
    { id: "fruit", name: "水果園", ids: ["apple", "pineapple", "banana", "melon"] },
    { id: "animals", name: "小動物", ids: ["cat", "fish", "tiger", "bird"] },
    { id: "sky", name: "天空", ids: ["star", "moon", "sun", "rainbow"] },
    { id: "trip", name: "出門去", ids: ["balloon", "bike", "taxi", "bus"] },
    { id: "garden", name: "小花園", ids: ["flower", "leaf", "cookie", "music"] },
  ];

  const outfits = [
    { id: "scarf", name: "紅圍巾", emoji: "🧣" },
    { id: "hat", name: "小帽子", emoji: "🎩" },
    { id: "bow", name: "蝴蝶結", emoji: "🎀" },
    { id: "cape", name: "星星披風", emoji: "✨" },
  ];

  const levels = [
    { level: 1, xp: 0, name: "小不點" },
    { level: 2, xp: 15, name: "會打招呼", storyId: "apple" },
    { level: 3, xp: 60, name: "愛說話", storyId: "rain" },
    { level: 4, xp: 130, name: "會講故事", storyId: "moon" },
    { level: 5, xp: 210, name: "閃亮亮", storyId: "park" },
  ];

  function contentBatches() {
    if (typeof require === "function") {
      try {
        const fs = require("fs");
        const path = require("path");
        const dir = path.join(__dirname, "..", "content");
        if (fs.existsSync(dir)) {
          return fs.readdirSync(dir).filter((name) => name.endsWith(".json")).sort().map((name) => {
            return JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
          });
        }
      } catch (err) { /* browser bundle is used instead */ }
    }
    const host = typeof globalThis !== "undefined" ? globalThis : {};
    return (host.BOBO && host.BOBO.contentBatches) || [];
  }

  contentBatches().forEach((batch) => {
    (batch.words || []).forEach((word) => {
      if (!word || !word.id || words.some((item) => item.id === word.id || item.text === word.text)) return;
      word.tint = word.tint || tint[word.group] || "#F8E3B0";
      words.push(word);
    });
    (batch.comprehension || []).forEach((item) => {
      if (item && item.id && !comprehension.some((have) => have.id === item.id)) comprehension.push(item);
    });
    (batch.expression || []).forEach((item) => {
      if (item && item.id && !expression.some((have) => have.id === item.id)) expression.push(item);
    });
  });

  words.forEach((word) => {
    if (!word.difficulty) word.difficulty = 1;
    if (!word.tint) word.tint = tint[word.group] || "#F8E3B0";
  });
  comprehension.forEach((item) => { if (!item.difficulty) item.difficulty = 1; });
  expression.forEach((item) => { if (!item.difficulty) item.difficulty = 1; });

  const wordsById = Object.fromEntries(words.map((item) => [item.id, item]));
  const comprehensionById = Object.fromEntries(comprehension.map((item) => [item.id, item]));
  const expressionById = Object.fromEntries(expression.map((item) => [item.id, item]));
  function pictureStories() {
    if (typeof require === "function") {
      try {
        const fs = require("fs");
        const path = require("path");
        const file = path.join(__dirname, "..", "content", "picture-stories.json");
        if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));
      } catch (err) { /* browser uses the bundled list */ }
    }
    const host = typeof globalThis !== "undefined" ? globalThis : {};
    return (host.BOBO && host.BOBO.pictureStories) || [];
  }

  // 看圖說故事: four drawn pictures (img/stories/<id>-1..4.webp) to put in order and tell.
  const pictureList = pictureStories().map((story) => Object.assign({ kind: "picture" }, story, {
    panels: story.panels.map((panel, index) => Object.assign({ img: `img/stories/${story.id}-${index + 1}.webp` }, panel)),
  }));
  const pictureStoriesById = Object.fromEntries(pictureList.map((item) => [item.id, item]));

  // 聽故事再說: picture stories with real scenes (img/stories), questions and retelling.
  function listenStoryList() {
    let list = null;
    if (typeof require === "function") {
      try {
        const fs = require("fs");
        const path = require("path");
        const file = path.join(__dirname, "..", "content", "listen-stories.json");
        if (fs.existsSync(file)) list = JSON.parse(fs.readFileSync(file, "utf8"));
      } catch (err) { /* browser uses the bundled list */ }
    }
    if (!list) {
      const host = typeof globalThis !== "undefined" ? globalThis : {};
      list = (host.BOBO && host.BOBO.listenStories) || [];
    }
    return list.map((story) => Object.assign({ kind: "listen" }, story, {
      panels: story.panels.map((panel, index) => Object.assign({ img: `img/stories/${story.id}-${index + 1}.webp` }, panel)),
    }));
  }

  const listenStories = listenStoryList();
  const listenStoriesById = Object.fromEntries(listenStories.map((item) => [item.id, item]));
  const storiesById = Object.fromEntries(stories.map((item) => [item.id, item]));
  const stickersById = Object.fromEntries(stickers.map((item) => [item.id, item]));

  return {
    disclaimer: "這是家裡的練習小幫手，不能代替語言治療師的評估或治療。",
    tips: [
      "坐在孩子旁邊，一起看就好。孩子想自己按，也可以讓孩子玩。",
      "先聽一次模範，再請孩子說。一個音還沒清楚，不必一直打斷。",
      "孩子願意開口就稱讚。說得接近時，再玩一次就好。",
    ],
    groups,
    words,
    wordsById,
    comprehension,
    comprehensionById,
    expression,
    expressionById,
    stories,
    listenStories,
    listenStoriesById,
    storiesById,
    pictureStories: pictureList,
    pictureStoriesById,
    stickers,
    stickersById,
    albums,
    outfits,
    levels,
    lexicon: words.map((item) => item.text),
  };
});
