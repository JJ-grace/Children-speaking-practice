const data = require("../js/data.js");
const slow = require("../js/slow.js");
const pets = require("../js/pets.js");
const capsule = require("../js/capsule.js");
const eggs = require("../js/eggs.js");
const storyTalk = require("../js/story-talk.js");
const zhuyin = require("../js/zhuyin.js");
const zyHouse = require("../js/zy-house.js");
const zyMonster = require("../js/zy-monster.js");
const zyRoad = require("../js/zy-road.js");
const zyLook = require("../js/zy-look.js");
const zyPond = require("../js/zy-pond.js");
const linkApi = require("../js/link.js");
const zyTone = require("../js/zy-tone.js");
const english = require("../js/english.js");
const stack = require("../js/stack.js");
const taigi = require("../js/taigi.js");
const market = require("../js/taigi-market.js");
const math = require("../js/math.js");
const explore = require("../js/explore.js");
const patterns = globalThis.BOBO.patterns;

const say = {
  垃: "勒",
  圾: "色",
  剝: "波", // the voice says ㄅㄠ; ㄅㄛ (簡編本)
};

const lines = new Map();
// Said only one character at a time in 「慢慢說」 (js/slow.js), never as a word: scripts/voice_lines.js.
const slowOnly = new Set();
// Said only in a story told by a voice of its own (js/voices.js, TELLERS), and by whom: 曉臻 has no need of it.
const toldOnly = new Map();
// How many places say a line: scripts/pack_questions.js packs only what a single question says.
const uses = new Map();

function add(text, spoken, slowPart) {
  const value = String(text || "").trim();
  if (value && slowPart && !lines.has(value)) slowOnly.add(value);
  if (!slowPart) slowOnly.delete(value);
  uses.set(value, (uses.get(value) || 0) + 1);
  toldOnly.delete(value);
  if (!value || lines.has(value)) return;
  lines.set(value, spoken || value);
}

data.words.forEach((word) => {
  add(word.text);
  add(`跟我說：${word.text}`);
  slow.parts(word).forEach((part) => add(part, say[part] || slow.spokenOf(part), true));
});

Object.values(patterns.cues).forEach((cue) => add(cue.child));

[
  "你好棒，完成一個小任務了。",
  "這一組玩完了。",
  "再看一看。",
  "扭蛋轉一轉。",
  "金幣還不夠，再練習一下就夠囉。",
  "來我家玩！",
  "有聽到聲音，就請按綠色的按鈕。",
  "買到了，好開心。",
  "看圖片，說一個小故事。",
  "把圖片排成故事的順序。",
  "這一格有誰？",
  "他們在哪裡？",
  "發生什麼事？",
  "為什麼呢？",
  "後來呢？",
  "我是波波。我們來玩！",
  "你答對了，就是這個。",
  "波波告訴你，是這個。",
  "波波現在聽不到麥克風。請爸爸媽媽幫忙聽一聽。",
  "波波這次沒聽清楚。可以再試，或請爸爸媽媽聽。",
  "波波還沒聽到，再按一次說給我聽！",
  "找不到麥克風。請爸爸媽媽幫忙聽一聽。",
  "這支手機還不能聽台灣中文。請爸爸媽媽幫忙聽一聽。",
  "你說得好棒！",
  "我聽到你說話囉！",
  "你說得好棒！",
  "哇，說得真好！",
  "你說得真清楚！",
  "聽問題，說說看。一共四題。",
  "看圖片，說給波波聽。一共四題。",
  "這個聲音平平的。",
  "聲音往上揚，像在問問題。",
  "聲音彎彎的，先下來再上去。",
  "聲音往下降。",
  "最後輕一點、短一點。",
  "再聽一次聲調。",
  "再吐一點氣。",
  "氣少一點點。",
  "再聽一次。",
  "再聽一次完整的。",
  "再聽一次後面的聲音。",
  "我們再聽一次。",
  "嘴巴先閉上，再打開。",
  "嘴巴閉上，吐一點氣。",
  "嘴唇閉起來。",
  "上牙輕輕咬下唇。",
  "舌頭頂一下牙齒後面。",
  "舌頭頂牙齒後面，吐一點氣。",
  "舌頭頂一下，用鼻子出氣。",
  "舌頭輕輕彈一下。",
  "嘴巴打開，聲音在後面。",
  "聲音在後面，再吐一點氣。",
  "嘴巴打開，像在哈氣。",
  "嘴巴扁扁的。",
  "嘴巴扁扁的，吐一點氣。",
  "嘴巴扁扁的，像在笑。",
  "舌頭捲起來一點。",
  "舌頭捲起來，吐一點氣。",
  "舌頭捲起來。",
  "舌頭捲起來，軟軟的。",
  "牙齒輕輕碰上。",
  "牙齒碰上，吐一點氣。",
  "牙齒合上，讓氣出來。",
  "快要說對了！",
  "聽我說：",
  "你說的好像是",
  "。我們再聽一次：",
  "你很勇敢喔，我們再聽一次：",
  "看圖片，說給我聽。一共四題。",
  "肚子",
  "豹子",
  "杯子",
].forEach((text) => add(text));

pets.pets.forEach((pet) => add(pets.helloLine(pet.name, false)));
Object.values(pets.lines).forEach((text) => add(text));
eggs.allLines().forEach((text) => add(text));
require("../js/friends.js").allLines(pets.foods).forEach((text) => add(text));
require("../js/gifts.js").allLines().forEach((text) => add(text));
require("../js/day-stamps.js").allLines().forEach((text) => add(text));
capsule.items.forEach((item) => add(`你拿到${item.name}了！`));
require("../js/toys.js").items.forEach((item) => add(item.name));
require("../js/wear.js").allLines().forEach((text) => add(text));
pets.foods.forEach((food) => add(food.text));
data.gameWords.forEach((word) => add(word.text));

require("../js/find.js").allLines().forEach((line) => add(line));
data.expression.forEach((item) => {
  add(item.speak);
  add(item.model);
});
add(require("../js/flow.js").MODEL_LEAD);
add(require("../js/chimes.js").MISSED);
data.stories.forEach((story) => story.pages.forEach((page) => add(page.text)));
const stories = data.listenStories.concat(data.pictureStories);
storyTalk.lines(stories.filter((story) => !story.voice)).forEach((line) => add(line));
stories.filter((story) => story.voice).forEach((story) => storyTalk.lines([story]).forEach((line) => {
  if (lines.has(line)) return;
  lines.set(line, line);
  toldOnly.set(line, story.voice);
}));
Object.values(pets.gameStart).forEach((line) => add(line));
add(pets.MATCH_CUE);
require("../js/play-time.js").allLines().forEach((line) => add(line));
pets.homeNames.forEach((name) => add(name));
explorePart("grow");
explorePart("wild");
explorePart("feel");
explorePart("daily");
explorePart("roam");
explorePart("rescue");
zhuyin.lines().forEach((line) => add(line, zhuyin.spoken(line)));
// 拼注音蓋房子: each symbol alone, the words, and each syllable in the four tones.
zyHouse.lines().forEach((line) => add(line.text, line.spoken));
zyMonster.lines().forEach((line) => add(line.text, line.spoken));
zyRoad.lines().forEach((line) => add(line.text, line.spoken));
zyLook.lines().forEach((line) => add(line.text, line.spoken));
zyPond.lines().forEach((line) => add(line.text, line.spoken));
linkApi.lines().forEach((line) => add(line.text, line.spoken));
zyTone.lines().forEach((line) => add(line.text, line.spoken));
// 小小探險家, the later batches (js/explore-parts). Each has a place of its own, with the lines of another unit
// between them, so two branches that both record do not change the same spot of audio/manifest.json.
function explorePart(name) {
  explore.lines(require(`../js/explore-parts/${name}.js`).QUESTIONS).forEach((line) => add(line));
}
explorePart.all = new Set(explore.PARTS.flatMap((name) => require(`../js/explore-parts/${name}.js`).QUESTIONS));
explorePart("sea");
// 描注音, 描字母 and 描數字 at 困難: how the right order is shown.
require("../js/trace-judge.js").lines().forEach((line) => add(line));
// 學英文: the pet's Chinese lines, and the English ones (en:…, recorded in Jenny).
english.lines().forEach((line) => add(line, english.SPOKEN[line]));
english.englishLines().forEach((line) => add(line));
stack.lines().forEach((line) => add(line));
stack.PHRASES.forEach((id) => add(stack.line(id)));
require("../js/bubble.js").lines().forEach((line) => add(line));
// 胡說機, a small game of 說話練習: the pictures on the reels, every sentence and its reverse, the pranks.
require("../js/silly.js").lines().forEach((line) => add(line));
explorePart("listen");
// 學台語: the pet's Chinese lines. The 台語 words (tw:…) are not recorded here: they are the
// MOE dictionary's own recordings, kept as they are in audio/taigi/ (see js/taigi.js).
taigi.lines().forEach((line) => add(line));
market.lines().forEach((line) => add(line));
explorePart("body");
// 學數學: every question, count and answer.
math.lines().forEach((line) => add(line));
// 小小探險家: every question, what happened and why.
Object.values(explore.LINES).concat(explore.NUMBERS).forEach((line) => add(line));
explore.lines(explore.QUESTIONS.filter((row) => !explorePart.all.has(row))).forEach((line) => add(line));
explorePart("dino");
["一個", "兩個", "三個", "四個", "幾個"].forEach((count) => {
  data.groups.forEach((group) => add(`${group.hint}。我們來玩${count}詞。`));
});
explorePart("ride");

const list = Array.from(lines, ([text, spoken]) => (toldOnly.has(text) ? { text, spoken, voice: toldOnly.get(text) } : { text, spoken }))
  // The sounds of 聽聲音 (sound:…, docs/sounds.md) and the 台語 words are recordings of others, not made here.
  .concat(explore.soundClips(), taigi.taigiClips().map((clip) => ({ text: clip.text, src: clip.src })));
if (require.main === module) {
  process.stdout.write(JSON.stringify(list, null, 2));
}
module.exports = { list, slowOnly, uses };
