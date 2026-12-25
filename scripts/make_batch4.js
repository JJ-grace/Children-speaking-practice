// Builds content/batch-004.json: 100 whole sentences for 跟波波說 at 困難 (TY, 2026-12-25: 「跟波波說 為什麼
// 困難這麼少」, 「加 100 句」). They show the pictures 認識注音 already has (img/zhuyin/).
// Run: node scripts/make_batch4.js, then node scripts/inventory.js > /tmp/inv.json and
// scripts/generate_audio.py /tmp/inv.json for the voice.
//
// Writing one:
// - One or two short clauses, 8 to 12 syllables, something a 4–6 year old would say. What it says must be
//   in the picture, and true every time, not only sometimes.
// - The practised sound comes up, more than once where that stays natural.
// - No picture twice. Each focus sound of js/patterns.js got 5, and 6 where there were 5 or fewer before.
// - The zhuyin is 簡編本's (dict.concised.moe.edu.tw), looked up, not from memory. A word with a
//   character that has several readings, or is not in the app yet, goes in SPELL.
// tests/hard-sentences.test.js checks all of this, and tries what the phone may write instead.
const fs = require("fs");
const path = require("path");
const batchPath = path.join(__dirname, "..", "content", "batch-004.json");
if (fs.existsSync(batchPath)) fs.unlinkSync(batchPath);
const data = require("../js/data.js");
const zhuyin = require("../js/zhuyin.js");

// [picture, focus, sentence]
const SENTENCES = [
  // ㄓ
  ["bamboo-copter", "zh", "竹蜻蜓轉啊轉，飛起來了。"],
  ["bubble-tea", "zh", "珍珠奶茶裡有黑黑的珍珠。"],
  ["cardboard-box", "zh", "這個紙箱好重，我搬不動。"],
  ["woodpecker", "zh", "啄木鳥站在樹上，找蟲子吃。"],
  ["origami", "zh", "我會摺紙，摺一隻紙鶴。"],
  // ㄕ
  ["lion", "sh", "獅子大吼一聲，嚇我一跳。"],
  ["snake", "sh", "蛇沒有腳，會在地上爬。"],
  ["cave", "sh", "山洞裡黑黑的，是誰在裡面？"],
  ["comb", "sh", "我用梳子，把頭髮梳一梳。"],
  ["shark", "sh", "鯊魚游過來了，快上船。"],
  // ㄔ
  ["chef", "ch", "廚師在廚房煎荷包蛋。"],
  ["ruler", "ch", "我用長長的尺，畫一條直線。"],
  ["caterpillar", "ch", "毛毛蟲一直吃，吃得好飽。"],
  ["ship", "ch", "大船冒著煙，開出去了。"],
  ["cicada", "ch", "夏天到了，蟬在樹上唱歌。"],
  // ㄖ
  ["gummy", "r", "小熊軟糖軟軟的，我想吃。"],
  ["hot-water-bottle", "r", "熱水袋熱熱的，抱著好舒服。"],
  ["zongzi", "r", "媽媽包的肉粽，有好多肉。"],
  ["ninja", "r", "忍者躲起來了，沒有人看到。"],
  ["hot-air-balloon", "r", "好多人來看熱氣球飛上天。"],
  ["hot-dog", "r", "熱狗熱熱的，我要吹一吹。"],
  // ㄗ
  ["bathtub", "z", "我坐在澡盆裡，玩小鴨子。"],
  ["duck", "z", "小鴨子在池塘裡，自己游泳。"],
  ["automatic-door", "z", "自動門自己打開，我們走進去。"],
  ["grapes", "z", "紫色的葡萄，做成葡萄汁。"],
  ["car-seat", "z", "坐車的時候，要坐安全座椅。"],
  // ㄘ
  ["strawberry", "c", "我們去草莓園採草莓。"],
  ["rainbow", "c", "你猜，彩虹有幾種顏色？"],
  ["hedgehog", "c", "刺蝟的背上都是刺。"],
  ["scallion-pancake", "c", "蔥油餅脆脆的，我吃一片。"],
  ["vegetable-garden", "c", "阿公在菜園裡採青菜。"],
  ["straw-hat", "c", "戴上草帽，我們去草地野餐。"],
  // ㄙ
  ["broom", "s", "我拿掃把，把地上掃乾淨。"],
  ["tricycle", "s", "妹妹三歲，會騎三輪車了。"],
  ["sour-plum", "s", "酸梅好酸，我的臉都皺了。"],
  ["driver", "s", "司機開公車，送我們上學。"],
  ["water-truck", "s", "灑水車開過去，把路灑濕了。"],
  ["sandwich", "s", "我做了三明治，送給媽媽吃。"],
  // ㄐ
  ["scissors", "j", "剪刀尖尖的，要小心拿。"],
  ["mandarin", "j", "姐姐剝了一顆橘子給我。"],
  ["robot", "j", "機器人舉起手，跟我說再見。"],
  ["guitar", "j", "舅舅彈吉他，教我唱歌。"],
  ["police-officer", "j", "警察站得直直的，向大家敬禮。"],
  // ㄑ
  ["penguin", "q", "企鵝走路搖啊搖，好有趣。"],
  ["swing", "q", "妹妹盪鞦韆，我來輕輕推。"],
  ["bridge", "q", "我們牽著手，一起走過橋。"],
  ["soda", "q", "打開汽水，氣泡跑出來了。"],
  ["frog", "q", "青蛙跳起來，跳到水裡去。"],
  ["skirt", "q", "我穿粉紅色的裙子去上學。"],
  // ㄒ
  ["snowman", "x", "雪人戴著帽子，笑嘻嘻的。"],
  ["clown", "x", "小丑的鼻子紅紅的，好好笑。"],
  ["violin", "x", "我想學拉小提琴，給大家聽。"],
  ["sausage", "x", "香腸烤好了，聞起來好香。"],
  ["xiaolongbao", "x", "小籠包好燙，要小口小口吃。"],
  ["shooting-star", "x", "天上有流星，我趕快許願。"],
  // ㄍ
  ["drum", "g", "哥哥打鼓，打得好高興。"],
  ["bullet-train", "g", "高鐵好快，一下就到高雄了。"],
  ["pigeon", "g", "公園裡的鴿子，咕咕叫。"],
  ["snail", "g", "蝸牛爬得好慢，我等牠過來。"],
  ["high-heels", "g", "我偷偷穿媽媽的高跟鞋。"],
  ["king", "g", "國王戴著金色的皇冠。"],
  // ㄎ
  ["dino", "k", "恐龍寶寶好可愛，笑咪咪的。"],
  ["peacock", "k", "孔雀打開尾巴，好漂亮。"],
  ["truck", "k", "卡車開過來了，我們靠邊站。"],
  ["bitter-melon", "k", "苦瓜好苦，我吃了一小口。"],
  ["pocket", "k", "我的口袋裡有棒棒糖，快來看。"],
  // ㄏ
  ["monkey", "h", "猴子和我，都喜歡吃香蕉。"],
  ["butterfly", "h", "蝴蝶飛到花上，喝甜甜的花蜜。"],
  ["hippo", "h", "河馬好胖，好喜歡泡水。"],
  ["rocket", "h", "火箭噴出火，飛到天空上。"],
  ["dolphin", "h", "海豚從海裡跳出來，好厲害。"],
  ["hamburger", "h", "漢堡好大，我和弟弟一起吃。"],
  // ㄈ
  ["bee", "f", "蜜蜂飛來飛去，好忙好忙。"],
  ["windmill", "f", "風一吹，風車就轉起來了。"],
  ["frisbee", "f", "飛盤飛過來，我接到了。"],
  ["chalk", "f", "粉筆用完了，要放回盒子裡。"],
  ["soap", "f", "肥皂放在手上，搓出泡泡。"],
  // ㄌ
  ["tiger", "l", "老虎來了，我們快躲起來。"],
  ["basketball", "l", "哥哥把籃球丟進籃框。"],
  ["roller-skates", "l", "穿上溜冰鞋，我溜來溜去。"],
  ["lantern", "l", "晚上提燈籠，路上亮亮的。"],
  ["bell", "l", "搖一搖鈴鐺，大家都來了。"],
  // ㄋ
  ["baby-bottle", "n", "弟弟拿奶瓶，自己喝牛奶。"],
  ["pumpkin", "n", "奶奶煮南瓜湯，喝了暖暖的。"],
  ["bird-nest", "n", "鳥巢裡有三顆鳥蛋。"],
  ["nian-gao", "n", "過年的時候，我要吃年糕。"],
  ["clay", "n", "我用黏土，捏一隻小鳥。"],
  ["farmer", "n", "農夫在農田裡種菜，好努力。"],
  // ㄣ ㄥ
  ["piano", "nasal", "媽媽彈鋼琴，我認真聽。"],
  ["mailbox", "nasal", "我把信放進信箱裡。"],
  ["popsicle", "nasal", "冰棒冰冰的，吃得好高興。"],
  ["dragonfly", "nasal", "蜻蜓停下來，我輕輕靠近牠。"],
  ["injection", "nasal", "打針的時候，我很勇敢。"],
  ["shadow", "nasal", "影子跟著我，我停它也停。"],
  // 聲調，和 ㄩ
  ["fish-tank", "tone", "小魚住在魚缸裡，游來游去。"],
  ["moon", "tone", "月亮彎彎的，好像小船。"],
  ["corn", "tone", "我愛吃玉米，一粒都不剩。"],
  ["raincoat", "tone", "下雨也可以出去，我有雨衣。"],
  ["white-cloud", "tone", "天上的白雲，好像棉花糖。"],
  ["feather", "tone", "羽毛輕輕的，一吹就飛走。"],
];

// Looked up in 簡編本 on 2026-12-25. The longest match in the sentence wins.
const SPELL = {
  // more than one reading
  轉: "ㄓㄨㄢˋ", 教: "ㄐㄧㄠ", 彈: "ㄊㄢˊ", 背: "ㄅㄟˋ", 長長: "ㄔㄤˊ ㄔㄤˊ", 幾種: "ㄐㄧˇ ㄓㄨㄥˇ", 種菜: "ㄓㄨㄥˋ ㄘㄞˋ",
  掃把: "ㄙㄠˋ ㄅㄚˇ", 掃: "ㄙㄠˇ", 皇冠: "ㄏㄨㄤˊ ㄍㄨㄢ", 尾巴: "ㄨㄟˇ ㄅㄚ", 漂亮: "ㄆㄧㄠˋ ㄌㄧㄤˋ", 亮: "ㄌㄧㄤˋ",
  時候: "ㄕˊ ㄏㄡˋ", 頭髮: "ㄊㄡˊ ㄈㄚˇ", 嚇: "ㄒㄧㄚˋ", 冒: "ㄇㄠˋ", 胖: "ㄆㄤˋ", 啊: "˙ㄚ", 子: "˙ㄗ", 暖: "ㄋㄨㄢˇ",
  奶奶: "ㄋㄞˇ ˙ㄋㄞ", 奶: "ㄋㄞˇ", 媽媽: "ㄇㄚ ˙ㄇㄚ", 妹妹: "ㄇㄟˋ ˙ㄇㄟ", 姐姐: "ㄐㄧㄝˇ ˙ㄐㄧㄝ", 哥哥: "ㄍㄜ ˙ㄍㄜ",
  弟弟: "ㄉㄧˋ ˙ㄉㄧ", 舅舅: "ㄐㄧㄡˋ ˙ㄐㄧㄡ",
  // new to the app
  搬: "ㄅㄢ", 吼: "ㄏㄡˇ", 誰: "ㄕㄟˊ", 煎: "ㄐㄧㄢ", 採: "ㄘㄞˇ", 脆: "ㄘㄨㄟˋ", 戴: "ㄉㄞˋ", 歲: "ㄙㄨㄟˋ", 濕: "ㄕ",
  尖: "ㄐㄧㄢ", 剝: "ㄅㄛ", 盪: "ㄉㄤˋ", 嘻: "ㄒㄧ", 聞: "ㄨㄣˊ", 燙: "ㄊㄤˋ", 就: "ㄐㄧㄡˋ", 咕: "ㄍㄨ", 慢: "ㄇㄢˋ",
  等: "ㄉㄥˇ", 偷: "ㄊㄡ", 靠: "ㄎㄠˋ", 近: "ㄐㄧㄣˋ", 搓: "ㄘㄨㄛ", 丟: "ㄉㄧㄡ", 它: "ㄊㄚ", 彎: "ㄨㄢ", 粒: "ㄌㄧˋ",
  剩: "ㄕㄥˋ", 沒有: "ㄇㄟˊ ㄧㄡˇ", 用: "ㄩㄥˋ", 夏天: "ㄒㄧㄚˋ ㄊㄧㄢ", 舒服: "ㄕㄨ ㄈㄨˊ", 成: "ㄔㄥˊ", 乾淨: "ㄍㄢ ㄐㄧㄥˋ",
  舉: "ㄐㄩˇ", 敬禮: "ㄐㄧㄥˋ ㄌㄧˇ", 有趣: "ㄧㄡˇ ㄑㄩˋ", 趕快: "ㄍㄢˇ ㄎㄨㄞˋ", 許願: "ㄒㄩˇ ㄩㄢˋ", 雄: "ㄒㄩㄥˊ",
  厲害: "ㄌㄧˋ ㄏㄞˋ", 忙: "ㄇㄤˊ", 籃框: "ㄌㄢˊ ㄎㄨㄤ", 努力: "ㄋㄨˇ ㄌㄧˋ", 勇敢: "ㄩㄥˇ ㄍㄢˇ", 皺: "ㄓㄡˋ",
};
const LONGEST = Math.max(...Object.keys(SPELL).map((word) => Array.from(word).length));

const TONES = { "ˊ": 2, "ˇ": 3, "ˋ": 4, "˙": 5 };
function read(spelled) {
  const mark = Object.keys(TONES).find((sign) => spelled.includes(sign));
  const plain = mark ? spelled.replace(mark, "") : spelled;
  const i = /^[ㄅ-ㄙ]/.test(plain) ? plain[0] : "";
  return { i, f: plain.slice(i.length), t: mark ? TONES[mark] : 1 };
}

// Every other character: the reading the app shows for it already, if there is only one.
const known = {};
data.words.forEach((word) => (word.syllables || []).forEach((syl) => {
  known[syl.ch] = known[syl.ch] || {};
  known[syl.ch][`${syl.i}|${syl.f}|${syl.t}`] = { i: syl.i || "", f: syl.f || "", t: syl.t };
}));

const problems = [];
function syllables(text) {
  const chars = Array.from(text).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
  const out = [];
  for (let at = 0; at < chars.length;) {
    let size = Math.min(LONGEST, chars.length - at);
    while (size && !SPELL[chars.slice(at, at + size).join("")]) size -= 1;
    if (size) {
      SPELL[chars.slice(at, at + size).join("")].split(" ").forEach((one, k) => out.push(Object.assign({ ch: chars[at + k] }, read(one))));
      at += size;
    } else {
      const ways = Object.values(known[chars[at]] || {});
      if (ways.length !== 1) problems.push(`${chars[at]} in ${text}: ${ways.length ? "several readings" : "no reading"}`);
      out.push(Object.assign({ ch: chars[at] }, ways[0]));
      at += 1;
    }
  }
  return out;
}

// Each focus sound's group and pattern, as the word list already has them.
const FOCUS = {};
data.words.forEach((word) => {
  if (word.focus && word.pattern && !FOCUS[word.focus]) FOCUS[word.focus] = { group: word.group, pattern: word.pattern };
});
const picWord = {};
zhuyin.WORDS.forEach((entry) => { picWord[entry.pic] = entry.word; });

const words = SENTENCES.map(([pic, focus, text]) => {
  if (!picWord[pic]) problems.push(`no picture word for ${pic}`);
  return {
    id: `b4-sent-${pic}`,
    text,
    emoji: "",
    pic: `zhuyin/${pic}`,
    group: FOCUS[focus].group,
    focus,
    position: "medial",
    pattern: FOCUS[focus].pattern,
    difficulty: 3,
    sentence: true,
    syllables: syllables(text),
    // The word the picture is named by, so the same picture does not come up again on the same day.
    about: picWord[pic],
  };
});
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const batch = {
  id: "batch-004",
  note: "跟波波說的困難 100 句，用認識注音畫好的圖。",
  words,
  comprehension: [],
  expression: [],
};
fs.writeFileSync(batchPath, `${JSON.stringify(batch, null, 2)}\n`);
require("./write_content_data.js")();
console.log(`${words.length} sentences`);
