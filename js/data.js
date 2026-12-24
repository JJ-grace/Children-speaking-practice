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

  // 貼紙本 (TY, 2026-12-22): ten pictures, six stickers each. A sticker is earned for a small task
  // and the child taps it to stick it on its place in the picture (x, y: % of the picture).
  // A full page gives coins and opens the next one. The first 20 ids are the old 貼紙 and keep their ids.
  const stickerPages = [
    { id: "fruit", name: "果園", spots: [
      ["apple", "🍎", "蘋果", 24, 31], ["grape", "🍇", "葡萄", 75, 33], ["pineapple", "🍍", "鳳梨", 15, 80],
      ["melon", "🍉", "西瓜", 50, 84], ["banana", "🍌", "香蕉", 84, 80], ["berry", "🍓", "草莓", 50, 60]] },
    { id: "animals", name: "池塘邊", spots: [
      ["cat", "🐱", "小貓", 13, 64], ["fish", "🐟", "小魚", 44, 76], ["tiger", "🐯", "老虎", 86, 47],
      ["bird", "🐦", "小鳥", 24, 19], ["frog", "🐸", "青蛙", 69, 69], ["turtle", "🐢", "烏龜", 84, 88]] },
    { id: "sky", name: "天空", spots: [
      ["star", "⭐", "星星", 57, 14], ["moon", "🌙", "月亮", 84, 19], ["sun", "☀️", "太陽", 16, 20],
      ["rainbow", "🌈", "彩虹", 33, 50], ["cloud", "☁️", "雲朵", 73, 50], ["rocket", "🚀", "火箭", 52, 78]] },
    { id: "trip", name: "出門去", spots: [
      ["balloon", "🎈", "氣球", 14, 17], ["bike", "🚲", "腳踏車", 76, 60], ["taxi", "🚕", "計程車", 17, 86],
      ["bus", "🚌", "公車", 83, 86], ["train", "🚂", "火車", 50, 33], ["firetruck", "🚒", "消防車", 50, 86]] },
    { id: "garden", name: "小花園", spots: [
      ["flower", "🌸", "花朵", 14, 70], ["leaf", "🍀", "葉子", 34, 86], ["cookie", "🍪", "餅乾", 62, 82],
      ["music", "🎵", "音符", 82, 24], ["butterfly", "🦋", "蝴蝶", 38, 24], ["ladybug", "🐞", "瓢蟲", 86, 74]] },
    { id: "beach", name: "海邊", spots: [
      ["whale", "🐳", "鯨魚", 21, 44], ["sailboat", "⛵", "帆船", 78, 36], ["tropical", "🐠", "熱帶魚", 50, 56],
      ["crab", "🦀", "螃蟹", 18, 84], ["shell", "🐚", "貝殼", 50, 88], ["octopus", "🐙", "章魚", 82, 82]] },
    { id: "forest", name: "森林", spots: [
      ["owl", "🦉", "貓頭鷹", 17, 30], ["squirrel", "🐿️", "松鼠", 84, 36], ["bear", "🐻", "小熊", 50, 54],
      ["rabbit", "🐰", "兔子", 22, 82], ["fox", "🦊", "狐狸", 78, 82], ["mushroom", "🍄", "香菇", 50, 88]] },
    { id: "farm", name: "農場", spots: [
      ["horse", "🐴", "小馬", 16, 55], ["cow", "🐮", "乳牛", 42, 55], ["corn", "🌽", "玉米", 80, 52],
      ["pig", "🐷", "小豬", 20, 85], ["chicken", "🐔", "小雞", 50, 86], ["sheep", "🐑", "綿羊", 80, 85]] },
    { id: "party", name: "點心派對", spots: [
      ["cake", "🎂", "蛋糕", 50, 50], ["cupcake", "🧁", "杯子蛋糕", 22, 60], ["donut", "🍩", "甜甜圈", 78, 60],
      ["icecream", "🍦", "冰淇淋", 33, 86], ["lollipop", "🍭", "棒棒糖", 67, 86], ["gift", "🎁", "禮物", 12, 30]] },
    { id: "zoo", name: "動物園", spots: [
      ["giraffe", "🦒", "長頸鹿", 17, 40], ["elephant", "🐘", "大象", 48, 50], ["lion", "🦁", "獅子", 80, 52],
      ["monkey", "🐵", "猴子", 84, 17], ["panda", "🐼", "熊貓", 24, 84], ["zebra", "🦓", "斑馬", 68, 84]] },
  ].map((page) => ({
    id: page.id,
    name: page.name,
    ids: page.spots.map((spot) => spot[0]),
    spots: page.spots.map(([id, emoji, name, x, y]) => ({ id, emoji, name, x, y, page: page.id })),
  }));
  const stickers = stickerPages.reduce((all, page) => all.concat(page.spots), []);
  // Old name: each page is an album.
  const albums = stickerPages;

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

  function zhuyinApi() {
    if (side.zhuyin) return side.zhuyin;
    if (typeof require === "function") {
      try { return require("./zhuyin.js"); } catch (err) { /* browser: loaded before data.js */ }
    }
    const host = typeof globalThis !== "undefined" ? globalThis : {};
    return (host.BOBO && host.BOBO.zhuyin) || null;
  }

  // The pictures of 學台語's words, all everyday things.
  function taigiPics() {
    let api = null;
    if (typeof require === "function") {
      try { api = require("./taigi.js"); } catch (err) { /* browser: loaded before data.js */ }
    }
    const host = typeof globalThis !== "undefined" ? globalThis : {};
    api = api || (host.BOBO && host.BOBO.taigi);
    return api ? Object.values(api.DECKS).flatMap((deck) => deck.items.map((entry) => entry.pic)) : [];
  }

  // Picture words that stay in 認識注音 only: colour swatches and number cards (they show a
  // symbol, not a thing), 喔喔 (the rooster's call, for ㄛ), 兒子 (a mother holding her son) and
  // the family portrait whose ringed person is 媽媽、弟弟、妹妹 or 奶奶.
  const PICTURE_ONLY_ZHUYIN = new Set([
    "color-red", "color-blue", "color-green", "color-yellow", "color-black", "color-white",
    "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "rooster", "son",
    "family-mom", "family-little-brother", "family-little-sister", "family-grandma",
  ]);
  // Fine to say after 波波, but not something a child can name from the picture alone, so they
  // are left out of 「這是什麼？」: people known by who they are to the child (a man is 爸爸 or 叔叔),
  // actions (他在做什麼, not 這是什麼) and things that are hard to tell from a drawing.
  const NOT_FOR_NAMING = new Set([
    "dad", "auntie", "granny", "grandpa", "big-brother", "big-sister", "baby", "girl", "boy",
    "twins", "children",
    "hiking", "crying", "skiing", "eating-rice", "writing", "sleeping", "washing-hands", "drawing",
    "injection", "tug-of-war", "running-fast", "race", "diving", "high-jump", "mailing-letter",
    "picnic", "hide-and-seek", "playing-house", "stilts", "juggling", "human-pyramid", "recycling",
    "judo", "bbq", "courier",
    "universe", "germs", "dust", "wrinkles", "freckles", "fingerprint", "footprints", "shadow",
    "checkered",
  ]);

  // The small games show a word beside two others, so a word for a whole kind of thing (早餐 beside
  // 吐司, 玩具 beside 積木) would have two right pictures.
  const NOT_FOR_GAMES = new Set(["早餐", "水果", "飲料", "餐具", "文具", "樂器", "衣服", "玩具", "昆蟲", "商店", "工具", "雜草"]);
  // Words a 4–6 year old knows well (everyday: true) are the hand-made bank's, 學台語's and these;
  // 簡單 and 中等 keep to them, so the listening game is not about 雉雞 or 銼刀.
  const EVERYDAY_MORE = new Set(["冰淇淋", "布丁", "餅乾", "書包", "杯子", "被子", "葉子", "貼紙", "電風扇", "摩天輪", "漢堡", "薯條",
    "巧克力", "甜甜圈", "禮物", "機器人", "洗衣機", "溜滑梯", "鞦韆", "消防員", "救火車", "筷子", "手機", "手電筒", "雪人", "企鵝",
    "熊貓", "北極熊", "河馬", "無尾熊", "披薩", "壽司", "娃娃", "眼鏡", "吸管", "牙膏", "沙灘", "水桶", "水壺", "背包", "糖葫蘆", "爆米花"]);
  // Every drawn picture word a child can name, for 聽聽看找圖 and 翻牌配對 (js/word-games.js).
  const gameWords = [];

  const INITIAL_FOCUS = {
    ㄅ: ["bpm", "b", "b-p"], ㄆ: ["bpm", "p", "p-b"], ㄇ: ["bpm", "m", ""], ㄈ: ["bpm", "f", "f-b"],
    ㄉ: ["dtnl", "d", "d-g"], ㄊ: ["dtnl", "t", "t-k"], ㄋ: ["dtnl", "n", "n-l"], ㄌ: ["dtnl", "l", "l-n"],
    ㄍ: ["gkh", "g", "g-d"], ㄎ: ["gkh", "k", "k-t"], ㄏ: ["gkh", "h", "h-k"],
    ㄐ: ["jqx", "j", "j-z"], ㄑ: ["jqx", "q", "q-j"], ㄒ: ["jqx", "x", "x-j"],
    ㄓ: ["retro", "zh", "zh-z"], ㄔ: ["retro", "ch", "ch-c"], ㄕ: ["retro", "sh", "sh-s"], ㄖ: ["retro", "r", "r-l"],
    ㄗ: ["dental", "z", "z-d"], ㄘ: ["dental", "c", "c-s"], ㄙ: ["dental", "s", "s-d"],
  };
  const TONE_OF = { "ˊ": 2, "ˇ": 3, "ˋ": 4, "˙": 5 };

  // "ㄅㄧㄥ ㄑㄧˊ" → syllables in the bank's shape; null if the spelling does not fit the word.
  function spellSyllables(text, spell) {
    const chars = Array.from(text || "");
    const parts = String(spell || "").trim().split(/\s+/);
    if (!chars.length || parts.length !== chars.length) return null;
    const out = [];
    for (let k = 0; k < parts.length; k += 1) {
      let part = parts[k];
      let t = 1;
      Array.from("ˊˇˋ˙").forEach((mark) => {
        if (part.includes(mark)) {
          t = TONE_OF[mark];
          part = part.split(mark).join("");
        }
      });
      const i = INITIAL_FOCUS[part[0]] ? part[0] : "";
      const f = part.slice(i.length);
      if (!i && !f) return null;
      out.push({ ch: chars[k], i, f, t });
    }
    return out;
  }

  function addPictureWords() {
    const api = zhuyinApi();
    const list = (api && api.WORDS) || [];
    const haveText = new Set(words.map((item) => item.text));
    const haveKeyword = new Set(expression.map((item) => item.keyword));
    const known = new Set(Array.from(haveText).concat(taigiPics()));
    list.forEach((entry) => {
      if (!entry || !entry.key || !entry.word || PICTURE_ONLY_ZHUYIN.has(entry.key)) return;
      const syllables = spellSyllables(entry.word, entry.spell);
      if (!syllables) return;
      const head = INITIAL_FOCUS[syllables[0].i];
      const firstFinal = syllables[0].f || "";
      const group = head ? head[0] : "vowel";
      const focus = head ? head[1] : (/[ㄣㄥ]$/.test(firstFinal) ? "nasal" : "tone");
      const difficulty = syllables.length >= 3 ? 2 : 1;
      const pic = `zhuyin/${entry.pic}`;
      const shade = tint[group] || "#F8E3B0";
      if (!NOT_FOR_NAMING.has(entry.key) && !NOT_FOR_GAMES.has(entry.word)) {
        gameWords.push({ text: entry.word, pic, syllables, everyday: known.has(entry.word) || known.has(entry.pic) || EVERYDAY_MORE.has(entry.word) });
      }
      if (!haveText.has(entry.word)) {
        haveText.add(entry.word);
        words.push({
          id: `pw-${entry.key}`,
          text: entry.word,
          pic,
          tint: shade,
          group,
          focus,
          position: "initial",
          pattern: head ? head[2] : "",
          difficulty,
          syllables,
          picture: true,
        });
      }
      if (!NOT_FOR_NAMING.has(entry.key) && !haveKeyword.has(entry.word)) {
        haveKeyword.add(entry.word);
        expression.push({
          id: `pn-${entry.key}`,
          pic,
          tint: shade,
          speak: "這是什麼？說給波波聽。",
          parent: `目標是說出「${entry.word}」。`,
          keyword: entry.word,
          accept: [entry.word],
          model: entry.word,
          difficulty,
          focus,
          syllables,
          picture: true,
        });
      }
    });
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

  // TY (2026-12-22): 「說話練習也可以用注音的圖片 增加說話練習的詞彙」. The picture words of 認識注音
  // (js/zhuyin.js, drawn in img/zhuyin/) join 說話練習 twice over: as 跟波波說 words
  // (picture: true, 「跟我說：斑馬」) and, for things a child can name from the picture, as
  // 說一說 items (「這是什麼？說給波波聽。」; a miss gets 「我說一次，你跟著說：斑馬」).
  // daily.js keeps them to two of the four words and one of the two 說一說 items a round, so the
  // hand-made sound bank still comes every day. A word already in the bank keeps its bank entry.
  addPictureWords();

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
    gameWords,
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
    stickerPages,
    albums,
    outfits,
    levels,
    lexicon: words.map((item) => item.text),
  };
});
