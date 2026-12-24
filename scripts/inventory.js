const data = require("../js/data.js");
const pets = require("../js/pets.js");
const capsule = require("../js/capsule.js");
const eggs = require("../js/eggs.js");
const storyTalk = require("../js/story-talk.js");
const zhuyin = require("../js/zhuyin.js");
const english = require("../js/english.js");
const taigi = require("../js/taigi.js");
const math = require("../js/math.js");
const explore = require("../js/explore.js");
const patterns = globalThis.BOBO.patterns;

const say = {
  垃: "勒",
  圾: "色",
};

const lines = new Map();

function add(text, spoken) {
  const value = String(text || "").trim();
  if (!value || lines.has(value)) return;
  lines.set(value, spoken || value);
}

data.words.forEach((word) => {
  add(word.text);
  add(`跟我說：${word.text}`);
  Array.from(word.text).filter((ch) => /[\u4e00-\u9fff]/.test(ch)).forEach((ch) => add(ch, say[ch] || ch));
});

Object.values(patterns.cues).forEach((cue) => add(cue.child));

[
  "你好棒！波波升級了！",
  "你好棒，完成一個小任務了。",
  "這一組玩完了。",
  "再看一看。",
  "今天的練習做完了。想再玩，就按說話練習。",
  "又練完一輪了。你真的很認真。",
  "扭蛋轉一轉。",
  "你已經有這個了，換成金幣，也好開心。",
  "金幣還不夠，再練習一下就夠囉。",
  "先做一個小任務，再來玩。",
  "來我家玩！",
  "買到了，好開心。",
  "看圖片，說一個小故事。",
  "把圖片排成故事的順序。",
  "你把看到的都說到了。",
  "順序對了，你好棒。",
  "這一格再看看。",
  "這一格有誰？",
  "他們在哪裡？",
  "發生什麼事？",
  "為什麼呢？",
  "後來呢？",
  "我是波波。我們來玩！",
  "對了！就是這個。",
  "波波告訴你，是這個。",
  "好棒！你做到了！",
  "波波現在聽不到麥克風。請爸爸媽媽幫忙聽一聽。",
  "波波這次沒聽清楚。可以再試，或請爸爸媽媽聽。",
  "波波還沒有聽到。再按一次，說給我聽。",
  "找不到麥克風。請爸爸媽媽幫忙聽一聽。",
  "這支手機還不能聽台灣中文。請爸爸媽媽幫忙聽一聽。",
  "好棒！波波聽到了！",
  "波波聽到你說的話了。",
  "好棒！你說到了！",
  "哇，說得真好！",
  "波波聽到了，一樣一樣！",
  "聽一聽，找出圖片。一共四題。",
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
  "再聽完整一次。",
  "後面的聲音再聽一次。",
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
  "好接近！",
  "聽一次：",
  "你說的好像是",
  "。我們再聽一次：",
  "你有說，好勇敢！我們再聽一次：",
  "哇，新衣服！波波好開心。",
  "哇，又一張貼紙！",
  "看圖片，說給我聽。一共四題。",
  "好棒！聽到了！",
  "聽到你說的話了。",
  "肚子",
  "豹子",
  "杯子",
].forEach((text) => add(text));

pets.pets.forEach((pet) => add(pets.helloLine(pet.name, false)));
Object.values(pets.lines).forEach((text) => add(text));
eggs.allLines().forEach((text) => add(text));
require("../js/sticker-book.js").allLines().forEach((text) => add(text));
capsule.items.forEach((item) => add(`開出了${item.name}。`));
pets.foods.forEach((food) => add(food.text));
data.gameWords.forEach((word) => add(word.text));

data.comprehension.forEach((item) => add(item.speak));
data.expression.forEach((item) => {
  add(item.speak);
  add(item.model);
});
add(require("../js/flow.js").MODEL_LEAD);
data.stories.forEach((story) => story.pages.forEach((page) => add(page.text)));
storyTalk.lines(data.listenStories).forEach((line) => add(line));
storyTalk.lines(data.pictureStories).forEach((line) => add(line));
Object.values(pets.gameStart).forEach((line) => add(line));
add(pets.MATCH_CUE);
zhuyin.lines().forEach((line) => add(line, zhuyin.spoken(line)));
// 學英文: the pet's Chinese lines, and the English ones (en:…, recorded in Jenny).
english.lines().forEach((line) => add(line));
english.englishLines().forEach((line) => add(line));
// 學台語: the pet's Chinese lines. The 台語 words (tw:…) are not recorded here: they are the
// MOE dictionary's own recordings, kept as they are in audio/taigi/ (see js/taigi.js).
taigi.lines().forEach((line) => add(line));
// 學數學: every question, count and answer.
math.lines().forEach((line) => add(line));
// 小小探險家: every question, what happened and why.
explore.lines().forEach((line) => add(line));
["一個", "兩個", "三個", "四個", "幾個"].forEach((count) => {
  data.groups.forEach((group) => add(`${group.hint}。我們來玩${count}詞。`));
});

const list = Array.from(lines, ([text, spoken]) => ({ text, spoken }))
  .concat(taigi.taigiClips().map((clip) => ({ text: clip.text, src: clip.src })));
if (require.main === module) {
  process.stdout.write(JSON.stringify(list, null, 2));
}
module.exports = { list };
