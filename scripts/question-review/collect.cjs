// Everything the review reads, taken from the units' own lists, so a new question is in it as soon as it
// is in the app. Nothing here comes from a child: no record, no name, no usage numbers.
//
// One item: { id, unit, text, picture, cards }
//   text     what is said aloud, the choices, the answer and what is said after it
//   picture  true: the child also sees a picture that the text can't show
//   cards    which cards of js/question-bank.js it covers, as "unit/card" (tests/question-review.test.js
//            checks that every card is read here or left out on purpose)
//
// The same questions always give the same items, in the same order: a run that goes on after a break knows
// by that what has been paid for (review.cjs).
const fs = require("fs");
const path = require("path");
const from = (name) => require(`../../js/${name}.js`);
const data = from("data");
const find = from("find");
const storyTalk = from("story-talk");
const zhuyin = from("zhuyin");
const road = from("zy-road");
const look = from("zy-look");
const pond = from("zy-pond");
const link = from("link");
const tone = from("zy-tone");
const house = from("zy-house");
const english = from("english");
const stack = from("stack");
const bubble = from("bubble");
const taigi = from("taigi");
const math = from("math");
const explore = from("explore");
const chimes = from("chimes");
const { patterns } = globalThis.BOBO;

const LEVEL = { 1: "簡單", 2: "中等", 3: "困難" };

// "question": is there one answer, is it clear, right and natural. "wording": only whether it sounds natural.
// size: how many items go into one request. think: tokens written for one item, thoughts included. That is a
// guess until a trial has been run, which prints the real number. 小小探險家: the trial of 2027-01-02 comes to
// 335 at most, and the notes of the table give it more to say.
const UNITS = [
  { id: "explore", name: "小小探險家", check: "question", size: 8, think: 400 },
  { id: "math", name: "學數學", check: "question", size: 8, think: 500 },
  { id: "find", name: "說話練習・找出來", check: "question", size: 8, think: 500 },
  { id: "tell", name: "說話練習・說一說", check: "question", size: 8, think: 500 },
  { id: "story", name: "故事", check: "question", size: 4, think: 900 },
  { id: "sentence", name: "跟波波說・句子", check: "wording", size: 32, think: 60 },
  { id: "words", name: "詞語（跟波波說、小遊戲、認識注音、蓋房子共用）", check: "wording", size: 4, think: 700 },
  { id: "english", name: "學英文", check: "wording", size: 12, think: 200 },
  { id: "taigi", name: "學台語（只看華語）", check: "wording", size: 12, think: 200 },
  { id: "cues", name: "各單元共用的話", check: "wording", size: 12, think: 300 },
];

// What is not sent, and why.
const LEFT_OUT = [
  ["說一說的「這是什麼？」", "問題都一樣，答案就是那個詞。詞在「詞語」看過，圖文字看不出來。"],
  ["認識注音、描注音、英文字母的題目", "題目是固定的幾句（在「各單元共用的話」），答案是注音或字母本身。"],
  ["注音符號、念得對不對", "文字看不出錄音怎麼念。顯示的注音另外照簡編本查過。"],
  ["台語的漢字和發音", "是教育部辭典的詞和錄音，不能改。"],
  ["數學每一題的每一個數字", "題目是程式現做的，每種只看幾個例子；數字算得對不對由測試檢查。"],
  ["故事裡已經不問的問題", "questions、fills、share 沒有在用。"],
  ["寵物、商店、扭蛋、家長角落的話", "不是題目。"],
];

// The cards that go with the second of these, for the test.
const isLeftOut = (unit, card) => unit === "zhuyin" || (unit === "english" && !english.isWord(card));

const PER_WORDS = 60;
const PER_KIND = 6;   // examples of one kind of math question, at most
const MANY = { pair: 20, stage: 20, basket: 20, odd: 20 };   // kinds whose questions differ in words, not only in numbers
const ROUNDS = 700;

// 「=回家」: right only as the whole answer (js/judge.js); here it is just one of the words.
const uniq = (list) => [...new Set(list.filter(Boolean).map((one) => String(one).replace(/^=/, "")))];
const rowsOf = (rows) => rows.filter(Boolean).join("\n");
const numbered = (list) => list.map((one, i) => `${i + 1}「${one}」`).join(" ");

// What the 題目表 knows about a question of 小小探險家 and the app does not: scripts/question-table/sources.json
// (what each field is stands at the top of build.cjs there). Of the sources only the names are sent, as Claude
// opens no page.
const NOTES = path.join(__dirname, "../question-table/sources.json");
const readNotes = () => JSON.parse(fs.readFileSync(NOTES, "utf8")).questions;
const NO_SOURCE = { common: "沒有，是常識題", clue: "沒有，看題目或圖就知道" };

function notesOf(notes, id) {
  if (!notes) return [];
  const own = Object.hasOwn(notes, id) ? notes[id] : {};
  const names = uniq((own.sources || []).map((one) => (typeof one === "string" ? one : one.name)));
  return [
    `備註・來源：${names.length ? names.join("、") : NO_SOURCE[own.kind] || "沒有"}`,
    own.others && `備註・其他選項為什麼不對：${own.others}`,
    own.doubt && `備註・還不確定的地方：${own.doubt}`,
    own.changed && `備註・查完來源以後，題目改過：${own.changed}`,
  ];
}

function exploreItems(notes) {
  return explore.QUESTIONS.map((row) => {
    const said = (name) => explore.SAYS[row.id][name];
    const cards = row.guesses || row.order;
    return {
      id: `explore:${row.id}`,
      cards: [`explore/${row.id}`],
      picture: true,
      text: rowsOf([
        `主題：${row.theme}（${LEVEL[row.level]}）`,
        `題目：${row.say}`,
        row.sound && "題目後面會放一段真的聲音，聽了才答。",
        row.order ? `要排的圖（正確順序）：${numbered(cards.map(said))}` : `選項（會念出來，也有圖）：${numbered(cards.map(said))}`,
        row.right && `答案：「${said(row.right)}」`,
        `答完先說：${row.now}`,
        `再說明：${row.why}`,
        row.ends && `選別的會先演、先說：${Object.entries(row.ends).map(([name, end]) => `${said(name)}：${end}`).join(" ")}`,
        row.turn && `接著換問：${row.turn.say} 答案：「${said(row.turn.right)}」`,
        row.ways && `也會這樣問：${row.ways.map((way) => `${way.say}（說明：${way.why}）`).join(" ")}`,
        row.nows && `答完說的話：${Object.values(row.nows).join(" ")}`,
        ...notesOf(notes, row.id),
      ]),
    };
  });
}

function findItems() {
  return data.comprehension.map((item) => {
    const others = item.choices.filter((one) => !one.ok).map((one) => one.name);
    return {
      id: `find:${item.id}`,
      cards: [`find/${item.id}`],
      picture: others.length > 0,
      text: rowsOf([
        `（${LEVEL[item.difficulty]}）小朋友用說的回答，沒有選項可以按。`,
        `題目：${item.speak}`,
        others.length ? `一開始就看得到的圖：${numbered(item.choices.map((one) => one.name))}` : "一開始沒有圖。",
        `答案：「${item.answer}」`,
        `說這些也算對：${uniq(item.accept.concat(item.also)).join("、")}`,
        find.follows(item) ? `最後請他跟著說：${item.say}` : "",
      ]),
    };
  });
}

const PLAIN = "這是什麼？";

function tellItems() {
  return data.expression.filter((item) => item.speak !== PLAIN).map((item) => ({
    id: `tell:${item.id}`,
    cards: [`tell/${item.id}`],
    picture: Boolean(item.pic || item.emoji || item.about),
    text: rowsOf([
      `（${LEVEL[item.difficulty]}）小朋友看一張圖，用說的回答。答案可以很多種。`,
      `題目：${item.speak}`,
      `目標：「${item.keyword}」`,
      `說這些也算對：${uniq(item.accept.concat(item.also)).join("、")}`,
      item.model && `示範的句子：${item.model}`,
    ]),
  }));
}

// The words that are right for a picture's question, as the app itself judges them (js/story-talk.js).
const answersOf = (panel) => uniq(panel.keys.flat().concat(panel.also, panel.even)).filter((word) => storyTalk.judgeQuiz(panel, word).level === "got-it");

// 看圖說故事 asks for the child's own sentence first, and only after a miss the question about the picture.
function panelRows(story, panel, i) {
  const right = answersOf(panel).join("、");
  if (story.kind === "listen") return [`第${i + 1}張：${panel.text}`, panel.hint && `　問：${panel.hint}　說到其中一個就算對：${right}`];
  return [
    `第${i + 1}張，示範的句子：${panel.text}`,
    `　問：${storyTalk.stepPrompt(story, { type: "tell", panel: i })}　一句話裡說到其中一樣，或說到故事裡的人，就算對：${uniq(panel.keys.flat().concat(panel.also)).join("、")}`,
    panel.hint && `　沒說到才改問：${panel.hint}　這時候說到其中一個也算對：${right}`,
  ];
}

function storyItems() {
  const told = data.listenStories.concat(data.pictureStories).map((story) => ({
    id: `story:${story.id}`,
    cards: [`story/${story.id}`],
    picture: true,
    text: rowsOf([
      `${story.kind === "listen" ? "聽故事，每張圖念完問一題" : "看圖說故事，先把圖排好再自己說，說不出來才問"}（${LEVEL[story.difficulty]}）`,
      `故事：${story.title}`,
      ...story.panels.flatMap((panel, i) => panelRows(story, panel, i)),
    ]),
  }));
  return told.concat(data.stories.map((story) => ({
    id: `story:page-${story.id}`,
    cards: [],
    picture: true,
    text: rowsOf(["小故事，只聽不問", `故事：${story.title}`, ...story.pages.map((page, i) => `第${i + 1}頁：${page.text}`)]),
  })));
}

function sentenceItems() {
  return data.words.filter((word) => word.sentence).map((word) => ({ id: `sentence:${word.id}`, cards: [`say/${word.id}`], picture: false, text: word.text }));
}

function wordItems() {
  const cards = new Map();
  const add = (text, card) => { if (text) cards.set(text, (cards.get(text) || []).concat(card || [])); };
  data.words.filter((word) => !word.sentence).forEach((word) => { add(word.text, `say/${word.id}`); add(word.text, `game/jump:${word.text}`); add(word.text, `game/mole:${word.text}`); });
  data.gameWords.forEach((word) => add(word.text, `game/listen:${word.text}`));
  data.expression.filter((item) => item.speak === PLAIN).forEach((item) => add(item.keyword, `tell/${item.id}`));
  zhuyin.WORDS.forEach((entry) => add(entry.word, `zyword/${entry.key}`));
  house.TWO.concat(house.THREE, house.DUO).forEach((row) => add(row.word, `house/${row.word}`));
  const all = [...cards.keys()];
  const out = [];
  for (let i = 0; i < all.length; i += PER_WORDS) {
    const part = all.slice(i, i + PER_WORDS);
    out.push({ id: `words:${out.length + 1}`, cards: part.flatMap((text) => cards.get(text)), picture: false, text: part.join("、") });
  }
  return out;
}

function englishItems() {
  return english.WORD_GROUPS.map((group) => {
    const words = english.WORDS.filter((word) => word.group === group.id);
    return {
      id: `english:${group.id}`,
      cards: words.map((word) => `english/${word.sym}`),
      picture: false,
      text: `英文單字和中文意思（${group.name}）：${words.map((word) => `${word.word}＝${word.zh}`).join("、")}`,
    };
  });
}

function taigiItems() {
  return taigi.DECK_ORDER.map((id) => taigi.DECKS[id]).map((deck) => ({
    id: `taigi:${deck.id}`,
    cards: deck.items.map((item) => `taigi/${item.key}`),
    picture: false,
    text: `台語詞和畫面上的華語（${deck.name}）：${deck.items.map((item) => `${item.key}＝${item.zh}${item.say && item.say !== item.zh ? `（念：${item.say}）` : ""}`).join("、")}`,
  }));
}

function cueItems() {
  const lines = (id, name, list) => ({ id: `cues:${id}`, cards: [], picture: false, text: `${name}：\n${uniq(list).join("\n")}` });
  return [
    lines("say", "跟波波說，念不清楚時的提示", Object.values(patterns.cues).map((cue) => cue.child)),
    lines("find", "找出來", Object.values(find.LINES).concat(chimes.MISSED)),
    lines("story", "故事", Object.values(storyTalk.LINES).concat(storyTalk.KINDS.map((kind) => kind.ask))),
    lines("zhuyin", "認識注音", Object.values(zhuyin.LINES)),
    lines("house", "拼注音蓋房子", Object.values(house.LINES)),
    lines("road", "走到哪算哪", road.lines().map((line) => line.text)),
    lines("look", "認識注音簡單：找一樣的", look.lines().map((line) => line.text)),
    lines("pond", "認識注音簡單：走迷宮", Object.values(pond.LINES).concat(pond.askLine("ㄅ"), pond.wrongLines("ㄅ", "ㄋ"))),
    lines("link", "連連看", link.lines().map((line) => line.text)),
    ...[0, 1, 2].map((part) => lines(`tone-${part + 1}`, "認識注音，選聲調（念完題目，從同一個音的四個聲調裡選一個）", Object.values(tone.LINES)
      .concat(tone.ASKED.filter((_, i) => i % 3 === part).map((row) => `${tone.askLine(row)}（${row.base}${row.tone}）`)))),
    lines("english", "學英文", Object.values(english.LINES)),
    lines("stack", "疊漢堡、疊冰淇淋、動物疊羅漢和做小怪獸", stack.lines()),
    lines("bubble", "變身泡泡機", bubble.lines()),
    lines("taigi", "學台語", Object.values(taigi.LINES)),
    lines("math", "學數學", Object.values(math.LINES)),
    lines("explore", "小小探險家", Object.values(explore.LINES)),
  ];
}

// Math questions are made up each time. Of every kind a few examples that say something different, made with
// numbers that are always the same. The parts of the picture go along as the program has them, without the
// ones that are only places on the screen.
const PLACES = new Set(["cl", "note", "teach", "mixed", "spots", "more", "moves", "maze", "seed", "ms", "font", "tint", "points", "base", "homes", "type", "key"]);
const DIGITS = /[0-9一二三四五六七八九十兩]+/g;
const flat = (list) => list.filter((line) => typeof line === "string").join(" ");

function lookOf(step) {
  const place = (name, value) => PLACES.has(name) || (name === "at" && Array.isArray(value)) || (name === "cells" && step.key === "uncover");
  const keep = (name, value) => (place(name, value) ? undefined : value);
  return JSON.stringify(step, keep);
}

function mathItems() {
  let seed = 20261229;
  const rng = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x80000000; };
  const kinds = new Map();
  const nameOf = (key) => { const idea = math.IDEAS.find((one) => one.key === key); return idea ? idea.name : "數一數"; };
  const add = (step, level) => {
    // 「點一點，一起數！」 has nothing to choose; the line is among the shared ones.
    if (math.isTouch(step)) return;
    const kind = math.isNumber(step.key) ? "count" : step.key;
    const said = flat(math.stepPrompt(step));
    const answer = flat(math.answerLines(step));
    const box = kinds.get(kind) || kinds.set(kind, { cards: new Set(), seen: new Set(), steps: [] }).get(kind);
    box.cards.add(`math/${step.key}`);
    const shape = `${said}|${answer}`.replace(DIGITS, "#");
    if (box.steps.length >= (MANY[kind] || PER_KIND) || box.seen.has(shape)) return;
    box.seen.add(shape);
    box.steps.push({ step, said, answer, level });
  };
  // A child who has met every kind, and whose sums are steady enough for the later ones (js/math-sums.js).
  const state = { known: math.KEYS.concat("add-ok1", "add-ok2", "sub-ok1", "sub-ok2"), met: math.KEYS };
  for (let i = 0; i < ROUNDS; i += 1) math.LEVELS.forEach((level) => math.makeRound(level.id, state, rng).steps.forEach((step) => add(step, level)));
  return [...kinds].sort(([a], [b]) => (a < b ? -1 : 1)).flatMap(([kind, box]) => box.steps.map(({ step, said, answer, level }, i) => ({
    id: `math:${kind}-${i + 1}`,
    cards: [...box.cards],
    picture: true,
    text: rowsOf([
      `題型：${nameOf(kind)}（${level.name}）`,
      `題目：${said}`,
      `答案的說明：${uniq([flat(math.whyLines(step)), answer]).join(" ")}`,
      `程式裡的題目：${lookOf(step)}`,
    ]),
  })));
}

const MAKERS = { explore: exploreItems, math: mathItems, find: findItems, tell: tellItems, story: storyItems, sentence: sentenceItems, words: wordItems, english: englishItems, taigi: taigiItems, cues: cueItems };

function collect({ notes = readNotes() } = {}) {
  return UNITS.flatMap((unit) => MAKERS[unit.id](unit.id === "explore" ? notes : undefined).map((item) => ({ ...item, unit: unit.id })));
}

module.exports = { UNITS, LEFT_OUT, isLeftOut, collect };
