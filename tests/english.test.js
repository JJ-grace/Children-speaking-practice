const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
require("../js/zhuyin.js");
const english = require("../js/english.js");
const stack = require("../js/stack.js");

const repo = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio", "manifest.json"), "utf8"));
const app = fs.readFileSync(path.join(repo, "js", "app.js"), "utf8");
// What Jenny may say: a letter, a number or one of the words, never a sentence.
const isEnglish = (line) => /^en:([A-Z]|one|two|three|four|five|six|seven|eight|nine|ten)$/.test(line)
  || english.WORD_SYMS.includes(line.replace(/^en:/, ""))
  || stack.PHRASES.some((id) => stack.line(id) === line); // 「yellow tail」 of 做小怪獸
const seq = (values) => { let i = 0; return () => values[i++ % values.length]; };

test("26 letters and 10 numbers, each card with its picture", () => {
  assert.equal(english.LETTERS.join(""), "ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  english.SYMBOLS.concat(english.NUMBERS).forEach((row) => assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${row.pic}.webp`)), row.pic));
  assert.deepEqual(english.NUMBERS.map((row) => row.word), ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]);
  // One picture is one thing; the 蛋 picture has two eggs (TY 2026-12-24: 兩個都做).
  assert.ok(!english.COUNT_ITEMS.includes("egg"));
  english.COUNT_ITEMS.forEach((item) => assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${item}.webp`)), item));
});

test("questions in Chinese by HsiaoChen; Jenny says only the word, letter or number (TY: 英文問問題時 要用中文問…Y在哪裡；照改，Jenny念Y加曉臻)", () => {
  english.englishLines().forEach((line) => {
    assert.ok(isEnglish(line), line);
    assert.ok(manifest.byText[line] && fs.existsSync(path.join(repo, manifest.byText[line])), `recorded: ${line}`);
  });
  english.lines().forEach((line) => {
    assert.doesNotMatch(line, /[A-Za-z]{2,}/, `no English sentence: ${line}`);
    assert.ok(manifest.byText[line] && fs.existsSync(path.join(repo, manifest.byText[line])), `recorded: ${line}`);
  });
  assert.deepEqual(english.stepPrompt({ type: "find", sym: "Y" }), ["en:Y", "在哪裡？"]);
  assert.deepEqual(english.stepPrompt({ type: "meet", sym: "A" }), ["這是", "en:A", "跟我說", "en:A"]);
  assert.deepEqual(english.stepPrompt({ type: "meet", sym: "3" }), ["三是", "en:three", "跟我說", "en:three"]);
  assert.deepEqual(english.stepPrompt({ type: "say", sym: "B" }), ["這是什麼？用英文說說看。"]);
  assert.deepEqual(english.stepPrompt({ type: "case", sym: "G" }), ["這是大寫的", "en:G", "小寫的在哪裡？"]);
  assert.deepEqual(english.stepPrompt({ type: "count", sym: "4" }), ["數一數，有幾個？"]);
  assert.deepEqual(english.stepPrompt({ type: "meet", sym: "apple" }), ["蘋果是", "en:apple", "跟我說", "en:apple"]);
  assert.deepEqual(english.stepPrompt({ type: "find", sym: "apple" }), ["en:apple", "在哪裡？"]);
  // Every English clip on the branch is the word, letter or number alone.
  Object.keys(manifest.byText).filter((key) => key.startsWith("en:")).forEach((key) => assert.ok(isEnglish(key), key));
  assert.match(fs.readFileSync(path.join(repo, "scripts", "generate_audio.py"), "utf8"), /ENGLISH_VOICE = "en-US-JennyNeural"/);
});

test("rounds go in order: A B C, then D E F; 1 2 3, then 4 5 6; letters and numbers take turns", () => {
  assert.deepEqual(english.pickRound("letters", [], []).syms, ["A", "B", "C"]);
  assert.deepEqual(english.pickRound("letters", ["A", "B", "C"], []).syms, ["D", "E", "F"]);
  assert.deepEqual(english.pickRound("letters", english.LETTERS.slice(0, 24), []).syms.slice(0, 2), ["Y", "Z"]);
  assert.deepEqual(english.pickRound("numbers", [], []).syms, ["1", "2", "3"]);
  assert.deepEqual(english.pickRound("numbers", ["1", "2", "3", "4", "5", "6", "7", "8", "9"], []).syms.slice(0, 1), ["10"]);
  // All met: the ones not said alone yet come first.
  const all = english.pickRound("letters", english.LETTERS, english.LETTERS.filter((s) => !"QXZ".includes(s)), seq([0.2, 0.7]));
  assert.deepEqual(all.syms.slice().sort(), ["Q", "X", "Z"]);
  assert.equal(english.nextDeck("letters"), "numbers");
  assert.equal(english.nextDeck("numbers"), "letters");
  assert.match(app, /S\.meta\.englishNext = englishApi\.nextDeck\(round\.deck\)/);
  assert.match(app, /round\.syms\.forEach\(\(sym\) => met\.add\(sym\)\)/, "a round moves on even when the phone did not hear the child");
});

test("簡單: meet 3, find with 2 cards, then say; no 看圖找字母 (TY: 小朋友根本還沒學會單字)", () => {
  const round = english.pickRound("letters", [], []);
  const steps = english.steps(round, 1, seq([0.3, 0.6, 0.2, 0.9]));
  assert.deepEqual(steps.map((s) => s.type), ["meet", "meet", "meet", "find", "find", "find", "say", "say", "say"]);
  assert.deepEqual(steps.slice(0, 3).map((s) => s.sym), ["A", "B", "C"]);
  steps.filter((s) => s.type === "find").forEach((s) => {
    assert.equal(s.cards.length, 2);
    assert.ok(s.cards.includes(s.sym));
    assert.ok(s.cards.every((c) => round.syms.includes(c)), "the other card is one just met");
  });
  for (let i = 1; i < steps.length; i += 1) assert.notEqual(steps[i].sym, steps[i - 1].sym, "never the same one twice in a row");
  assert.ok(!("pickPic" in english), "看字母找圖片 and 看圖片找字母 are gone");
});

test("中等: 3 cards (numbers count); 困難: 4 look-alike cards and 找小寫 / 數一數", () => {
  const letters = english.pickRound("letters", [], []);
  const numbers = english.pickRound("numbers", [], []);
  const mid = english.steps(letters, 2, seq([0.3, 0.6, 0.2, 0.9]));
  assert.deepEqual(mid.map((s) => s.type), ["meet", "meet", "meet", "find", "find", "find", "say", "say", "say"]);
  mid.filter((s) => s.cards).forEach((s) => assert.equal(s.cards.length, 3));
  const midNum = english.steps(numbers, 2, seq([0.3, 0.6, 0.2, 0.9]));
  assert.deepEqual(midNum.map((s) => s.type), ["meet", "meet", "meet", "count", "count", "count", "say", "say", "say"]);
  midNum.filter((s) => s.cards).forEach((s) => { assert.equal(s.cards.length, 3); assert.ok(s.cards.includes(s.sym)); });
  const hard = english.steps(english.pickRound("letters", ["A", "B", "C"], []), 3, seq([0.3, 0.6, 0.2, 0.9]));
  assert.deepEqual(hard.map((s) => s.type), ["find", "find", "find", "case", "case", "case", "say", "say", "say"]);
  hard.filter((s) => s.type === "find").forEach((s) => {
    assert.equal(s.cards.length, 4);
    assert.ok(Array.from(english.ALIKE[s.sym]).some((c) => s.cards.includes(c)), `look-alikes beside ${s.sym}`);
  });
  hard.filter((s) => s.type === "case").forEach((s) => { assert.equal(s.right, s.sym.toLowerCase()); assert.ok(s.cards.includes(s.right)); });
  const hardNum = english.steps(numbers, 3, seq([0.3, 0.6, 0.2, 0.9]));
  assert.deepEqual(hardNum.map((s) => s.type), ["find", "find", "find", "count", "count", "count", "say", "say", "say"]);
  hardNum.filter((s) => s.cards).forEach((s) => assert.ok(english.nearNumbers(s.sym).some((n) => s.cards.includes(n)), "the numbers next to it"));
});

test("taps: right says 你答對了！ and the English; wrong says 這是 B，A 在哪裡？; at the level's limit the answer is shown", () => {
  const step = { type: "find", sym: "A", cards: ["A", "B"] };
  assert.deepEqual(english.pick(step, "A", 0, 1), { ok: true, lines: ["你答對了！", "en:A"], coin: true });
  assert.equal(english.pick(step, "A", 1, 1).coin, false);
  assert.deepEqual(english.pick(step, "B", 0, 1), { ok: false, lines: ["這是", "en:B", "en:A", "在哪裡？"], hint: false });
  assert.deepEqual(english.pick(step, "B", 1, 1), { ok: false, lines: ["en:A", "在這裡。"], hint: true });
  assert.equal(english.pick(step, "B", 1, 3).hint, false, "困難 shows it after the third miss");
  assert.deepEqual(english.pickCount({ type: "count", sym: "4" }, "4", 0, 2).lines, ["你答對了！", "en:four"]);
  assert.deepEqual(english.pickCount({ type: "count", sym: "4" }, "5", 0, 2).lines, ["再數一數。"]);
  assert.deepEqual(english.pickCase({ type: "case", sym: "G", right: "g" }, "q", 0, 3).lines, ["再找找看。"]);
});

test("showing or explaining a word or a number says the Chinese first, a question never does (TY, 2027-01-02: 玉米是corn)", () => {
  const withChinese = english.WORDS.concat(english.NUMBERS);
  withChinese.forEach((row) => {
    const [is, x] = [`${row.zh}是`, `en:${row.say}`];
    const say = { type: "say", sym: row.sym };
    assert.deepEqual(english.named(row.sym), [is, x]);
    assert.ok(english.lines().includes(is), is);
    assert.deepEqual(english.stepPrompt({ type: "meet", sym: row.sym }), [is, x, "跟我說", x]);
    assert.deepEqual(english.againLines(say), [is, x, "跟我說", x]);
    assert.deepEqual(english.respond(say, { level: "try" }, 1, { then: "listen" }).lines, [is, x, "跟我說", x]);
    assert.deepEqual(english.respond(say, { level: "try" }, 2, { then: "listen" }).lines, ["跟我說", x]);
    assert.deepEqual(english.respond({ type: "meet", sym: row.sym }, { level: "try" }, 1, { then: "listen" }).lines, ["跟我說", x]);
    assert.deepEqual(english.respond(say, { level: "try" }, 3, { then: "advance" }).lines, [is, x, "你很努力喔，我們看下一個！"]);
    assert.deepEqual(english.respond(say, { level: "none" }, 1, { then: "wait" }).lines, [is, x]);
    ["find", "say", "count"].forEach((type) => assert.ok(!english.stepPrompt({ type, sym: row.sym }).some((line) => line.includes(row.zh) && !line.startsWith("數一數")), `${type} ${row.sym}`));
  });
  const corn = { type: "find", sym: "corn" };
  assert.deepEqual(english.pick(corn, "banana", 0, 1).lines, ["香蕉是", "en:banana", "en:corn", "在哪裡？"]);
  assert.deepEqual(english.pick(corn, "banana", 1, 1).lines, ["en:corn", "在這裡。", "玉米是", "en:corn"]);
  assert.deepEqual(english.pick({ type: "find", sym: "3" }, "5", 0, 1).lines, ["五是", "en:five", "en:three", "在哪裡？"]);
  // A letter has no Chinese.
  assert.deepEqual(english.LETTERS.map((sym) => english.named(sym)[0]).filter((line) => line !== "這是"), []);
  // 一 before 是 is the number, ㄧ and not ㄧˊ.
  assert.equal(english.SPOKEN["一是"], "衣是");
});

test("saying: judged generously; a miss is always 跟我說 and the English (TY: 先跟著說)", () => {
  assert.equal(english.judgeSay("B", "bee").level, "got-it");
  assert.equal(english.judgeSay("Y", "why").level, "got-it");
  assert.equal(english.judgeSay("3", "tree").level, "got-it");
  assert.equal(english.judgeSay("2", "too").level, "got-it");
  assert.equal(english.judgeSay("6", "seven").level, "try");
  const step = { type: "say", sym: "C" };
  assert.deepEqual(english.respond(step, { level: "try" }, 1, { then: "listen" }).lines, ["跟我說", "en:C"]);
  assert.deepEqual(english.respond(step, { level: "try" }, 3, { then: "advance" }).lines, ["這是", "en:C", "你很努力喔，我們看下一個！"]);
  assert.deepEqual(english.respond(step, { level: "got-it" }, 0, { then: "advance" }), { lines: ["你說對了！", "en:C"], then: "next", own: true });
  assert.equal(english.respond(step, { level: "got-it" }, 2, { then: "advance" }).own, false, "said after hearing it twice is not alone");
  assert.deepEqual(english.againLines(step), ["跟我說", "en:C"]);
  assert.deepEqual(english.stars([{ type: "say", own: true }, { type: "find", own: true }, { type: "say", own: false }], { syms: ["A", "B", "C"] }), { own: 1, total: 3 });
});

test("自動 moves up after two good rounds and down after a poor one", () => {
  assert.equal(english.nextAutoLevel(1, [{ level: 1, right: 7, total: 8 }, { level: 1, right: 8, total: 8 }]), 2);
  assert.equal(english.nextAutoLevel(2, [{ level: 2, right: 2, total: 12 }]), 1);
  assert.equal(english.nextAutoLevel(2, [{ level: 2, right: 6, total: 12 }]), 2);
  assert.deepEqual(english.roundScore([{ type: "meet", own: true }, { type: "find", own: true }, { type: "say", own: false }], 1), { level: 1, right: 1, total: 2 });
});

test("the microphone listens in en-US only for 學英文; an English line is never read by the Taiwan voice", () => {
  const speech = require("../js/speech.js");
  assert.deepEqual(speech.recognitionAttempts(true, "en-US").map((a) => a.lang), ["en-US", "en-US"]);
  assert.deepEqual(speech.recognitionAttempts(false).map((a) => a.lang), ["zh-TW"]);
  assert.match(fs.readFileSync(path.join(repo, "js", "speech.js"), "utf8"), /startsWith\("en:"\)\) return rest\(\)/);
  assert.match(app, /lang: "en-US"/);
});

test("home: 學英文 is one of the small buttons, purple with ABC blocks (TY: 多放英文和台語；設計按鈕都要考慮小朋友看不懂字)", () => {
  const css = fs.readFileSync(path.join(repo, "css", "app.css"), "utf8");
  const home = app.slice(app.indexOf("function renderHome"), app.indexOf("function renderSession"));
  assert.match(home, /say: `<button type="button" class="home-cta[\s\S]*data-act="zhuyin"[\s\S]*data-act="english"[\s\S]*face\("english"\)[\s\S]*<div class="home-learn">/);
  assert.match(app, /english: \{ act: "english", icon: "abc"/);
  assert.match(css, /\.home-learn \{ display: grid; grid-template-columns: repeat\(6, minmax\(0, 1fr\)\)/);
  assert.match(css, /\.home-en \{[\s\S]*?background: #8a6fd6/);
  const block = (css.match(/@media \(max-height: 620px\) \{([\s\S]*?)\n\}/) || [])[1] || "";
  assert.match(block, /\.home-learn > button \{ min-height: 70px;/, "same height as 認識注音 on iPhone SE");
  const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
  assert.ok(html.indexOf("js/english.js") > html.indexOf("js/zhuyin.js") && html.indexOf("js/english.js") < html.indexOf("js/app.js"));
});

test("every letter has its own card on the 學英文 page, and a tap opens it with Jenny (TY: 每個字母都要有字卡)", () => {
  const page = app.slice(app.indexOf("function renderEnglish()"), app.indexOf("function enLook"));
  assert.match(page, /englishApi\.SYMBOLS\.map/, "all 26, not only the ones said");
  assert.match(page, /data-act="en-look"[\s\S]*?<img src="img\/zhuyin\//, "each card has its picture");
  assert.match(app, /function enLook[\s\S]*?speech\.speakSeq\(englishApi\.named\(sym\)\)/);
});

test("a parent sets the level for 學英文 like 認識注音; progress is kept per child", () => {
  assert.match(app, /chips\("en-pick-level"/);
  assert.match(app, /act === "en-pick-level"/);
  const store = fs.readFileSync(path.join(repo, "js", "store.js"), "utf8");
  ["englishLevelPick", "englishAuto", "englishRounds", "englishKnown", "englishMet", "englishNext", "englishWords"].forEach((key) => assert.match(store, new RegExp(`${key}:`), key));
});


// TY 2026-12-24: 「難度變難後，題目可以混著出嗎 就是不是同一組的也全部亂數出」.
test("中等 and 困難 mix words, letters and numbers at random in one round; 簡單 keeps to one kind in order", () => {
  assert.deepEqual(english.nextRound(1, "letters", [], []).syms, ["A", "B", "C"]);
  assert.deepEqual(english.nextRound(1, "numbers", ["1", "2", "3"], []).syms, ["4", "5", "6"]);
  const met = ["A", "B", "C", "D", "1", "2", "3", "4", "apple", "banana", "cat", "dog", "sun", "red"];
  [2, 3].forEach((level) => {
    const all = new Set();
    let last = [];
    for (let i = 0; i < 3000; i += 1) {
      const round = english.nextRound(level, "letters", met, [], null, last);
      assert.equal(round.deck, "mixed");
      assert.equal(new Set(round.syms).size, 3);
      const count = round.syms.filter((sym) => english.isWord(sym)).length;
      assert.ok(count === 1 || count === 2, round.syms.join());
      assert.equal(round.syms.filter((sym) => !met.includes(sym)).length, level === 2 ? 2 : 1);
      assert.ok(!round.syms.some((sym) => last.includes(sym)), "not the same ones as the round before");
      last = round.syms;
      round.syms.forEach((sym) => all.add(sym));
      const steps = english.steps(round, level);
      let gone = 0;
      // One question gave way to the letter to trace.
      const traced = steps.filter((s) => s.type === "trace");
      assert.equal(traced.length, 1);
      assert.equal(steps.length, english.steps(Object.assign({}, round, { trace: "" }), level).length, "no question more");
      const kinds = (sym) => steps.filter((s) => s.sym === sym && s.type !== "trace").map((s) => s.type).join();
      round.syms.forEach((sym) => {
        const num = english.isNumber(sym);
        const ask = english.isWord(sym) ? "find" : level === 2 ? (num ? "count" : "find") : (num ? "find,count" : "find,case");
        const meet = level === 2 || !met.includes(sym) ? "meet," : "";
        const whole = `${meet}${ask},say`;
        if (kinds(sym) !== whole) {
          gone += 1;
          assert.ok(ask.split(",").some((one) => `${meet}${ask.split(",").filter((k) => k !== one).concat("say").join()}` === kinds(sym)), `${sym} at ${level}: ${kinds(sym)}`);
        }
      });
      assert.equal(gone, 1);
      steps.filter((s) => s.cards).forEach((s) => assert.equal(new Set(s.cards).size, level === 2 ? 3 : 4));
      assert.ok(steps.every((s) => ["meet", "find", "case", "count", "trace", "say"].includes(s.type)), "no 看圖找字母");
    }
    assert.equal(all.size, 141, "every word, letter and number comes up");
  });
  const fresh = english.nextRound(3, "letters", [], []);
  assert.equal(english.steps(fresh, 3).filter((s) => s.type === "meet").length, 3, "none is asked before it is shown");
  const done = english.nextRound(3, "letters", english.LETTERS.concat(english.NUMBER_SYMS, english.WORD_SYMS), []);
  assert.equal(english.steps(done, 3).filter((s) => s.type === "meet").length, 0);
});

test("a mixed round's ending is its own, and recorded", () => {
  assert.equal(english.doneLine({ deck: "mixed" }), "你好棒，這一輪英文練完了！");
  assert.equal(english.doneLine({ deck: "numbers" }), english.LINES.doneNum);
  const said = JSON.parse(fs.readFileSync(path.join(repo, "audio", "manifest.json"), "utf8")).byText;
  assert.ok(said[english.LINES.doneMixed]);
});

// TY 2026-12-25: 「學英文增加簡單的英文 蘋果 香蕉 這種」.
test("words: 105 in 10 groups, a clear picture and a recording each; threes, so a round stays in its group", () => {
  assert.equal(english.WORDS.length, 105);
  assert.equal(new Set(english.WORD_SYMS).size, 105);
  assert.equal(new Set(english.WORDS.map((row) => row.pic)).size, 105);
  assert.deepEqual(english.WORD_SYMS.slice(0, 3), ["apple", "banana", "orange"]);
  english.WORD_GROUPS.forEach((group) => assert.equal(group.items.length % 3, 0, group.name));
  english.WORDS.forEach((row) => {
    assert.ok(row.zh && fs.existsSync(path.join(repo, "img", "zhuyin", `${row.pic}.webp`)), row.sym);
    assert.ok(!english.LETTERS.includes(row.sym) && !english.isNumber(row.sym));
  });
  assert.equal(english.doneLine({ deck: "words" }), "你好棒，這一組單字練完了！");
});

test("簡單: words every other round, from the first one, also for a child who played before there were words", () => {
  const meta = { next: undefined, words: undefined };
  const seen = [];
  for (let i = 0; i < 6; i += 1) {
    const deck = english.deckNow(meta.next, meta.words);
    seen.push(deck);
    meta.words = deck !== "words";
    if (deck !== "words") meta.next = english.nextDeck(deck);
  }
  assert.deepEqual(seen, ["words", "letters", "words", "numbers", "words", "letters"]);
  assert.match(app, /S\.meta\.englishWords = round\.deck !== "words"/);
  assert.deepEqual(english.nextRound(1, "words", ["A", "B", "C", "1"], []).syms, ["apple", "banana", "orange"]);
  assert.deepEqual(english.nextRound(1, "words", ["apple", "banana", "orange"], []).syms, ["grapes", "watermelon", "strawberry"]);
});

test("a word is met before it is asked, found among pictures that cannot be mixed up, then said", () => {
  let met = [];
  while (met.length < 105) {
    const round = english.nextRound(1, "words", met, []);
    const steps = english.steps(round, 1);
    assert.deepEqual(steps.map((s) => s.type), ["meet", "meet", "meet", "find", "find", "find", "say", "say", "say"]);
    met = met.concat(round.syms);
  }
  const group = (sym) => english.BY_SYM[sym].group;
  [1, 2, 3].forEach((id) => english.WORD_SYMS.forEach((sym) => {
    for (let i = 0; i < 20; i += 1) {
      const cards = english.wordCards(sym, { syms: [sym, "apple", "sun"] }, english.levelOf(id));
      assert.equal(cards.length, id + 1, `${sym}: ${cards}`);
      assert.equal(new Set(cards).size, cards.length);
      assert.ok(cards.includes(sym));
      cards.forEach((a) => cards.forEach((b) => { if (a !== b) assert.ok(english.besides(a, b) && english.besides(b, a), `${a} beside ${b}`); }));
      if (group(sym) === "colors") assert.ok(cards.every((c) => group(c) === "colors"), "a colour only beside colours");
      if (id === 3 && !["body"].includes(group(sym))) assert.ok(cards.filter((c) => group(c) === group(sym)).length >= 3, `困難: ${cards}`);
    }
  }));
  [["duck", "bird"], ["chicken", "bird"], ["juice", "orange"], ["monkey", "banana"], ["bike", "apple"], ["sun", "star"], ["red", "apple"], ["ear", "rabbit"]]
    .forEach(([a, b]) => assert.ok(!english.besides(a, b) && !english.besides(b, a), `${a} beside ${b}`));
});

test("saying a word: near misses count, another word taught here never does", () => {
  const said = (sym, text) => english.judgeSay(sym, text).level;
  assert.equal(said("apple", "An apple."), "got-it");
  assert.equal(said("apple", "a pole"), "got-it");
  assert.equal(said("ice cream", "i scream"), "got-it");
  assert.equal(said("ice cream", "ice cream"), "got-it");
  assert.equal(said("watermelon", "water melon"), "got-it");
  assert.equal(said("sheep", "ship"), "got-it");
  assert.equal(said("tree", "three"), "got-it");
  assert.equal(said("apple", ""), "none");
  english.WORD_SYMS.forEach((sym) => english.WORD_SYMS.forEach((other) => {
    assert.equal(said(sym, other), sym === other ? "got-it" : "try", `${other} for ${sym}`);
  }));
});

test("progress on words fits the saved lists (105 words, 26 letters, 10 numbers) and syncs like the rest", () => {
  const store = fs.readFileSync(path.join(repo, "js", "store.js"), "utf8");
  ["englishKnown", "englishMet"].forEach((key) => {
    const max = Number((store.match(new RegExp(`saved\\.${key}\\.filter\\(.*?slice\\(0, (\\d+)\\)`)) || [])[1]);
    assert.ok(max >= 141, `${key} keeps ${max}`);
  });
  const page = app.slice(app.indexOf("function renderEnglish()"), app.indexOf("function enLook"));
  assert.match(page, /englishApi\.WORD_GROUPS\.map/, "every word has its card in 家長");
});

// TY 2026-12-29: 「用描注音的方式 新增英文字母版的」.
test("描字母: one letter a round, one the child has met; capitals at 簡單 and 中等, small letters at 困難; the round gets no longer", () => {
  const met = ["A", "B", "C", "D", "1", "2", "apple", "banana", "orange"];
  assert.equal(english.nextRound(1, "words", ["apple"], []).trace, "", "no letter met yet: nothing to trace");
  assert.deepEqual(english.steps(english.nextRound(1, "words", [], []), 1).map((s) => s.type), ["meet", "meet", "meet", "find", "find", "find", "say", "say", "say"]);
  [1, 2, 3].forEach((level) => ["letters", "numbers", "words"].forEach((deck) => {
    for (let i = 0; i < 300; i += 1) {
      const round = english.nextRound(level, deck, met, []);
      const own = round.syms.filter((sym) => english.LETTERS.includes(sym));
      const steps = english.steps(round, level);
      const at = steps.findIndex((s) => s.type === "trace");
      const step = steps[at];
      assert.equal(steps.filter((s) => s.type === "trace").length, 1);
      assert.equal(step.glyph, level === 3 ? step.sym.toLowerCase() : step.sym);
      assert.ok((own.length ? own : met).includes(step.sym), `${step.sym} of ${own}`);
      assert.ok(steps.slice(0, at).some((s) => s.type === "meet" && s.sym === step.sym) || met.includes(step.sym), "met before it is traced");
      for (let k = 1; k < steps.length; k += 1) assert.ok(steps[k].sym !== steps[k - 1].sym || (level > 1 && ["case", "count"].includes(steps[k].type)) || (level === 3 && own.length && steps[k].type === "trace" && steps[k - 1].type === "find"), `${level} ${deck}: ${steps.map((s) => `${s.type} ${s.sym}`)}`);
      if (level === 1) assert.equal(steps.length, 9);
      assert.equal(steps.slice(-3).map((s) => s.type).join(), "say,say,say");
    }
  }));
  // The ones traced lately wait.
  const times = { "trace-A": 50, "trace-B": 40 };
  for (let i = 0; i < 100; i += 1) assert.ok(["C", "D"].includes(english.nextRound(1, "words", ["A", "B", "C", "D"], [], null, [], times).trace));
  assert.match(app, /step\.type === "trace" \? englishApi\.traceKey\(step\.glyph\) : step\.sym/);
});

test("描字母: the whole question first and again on 再聽一次; never right or wrong", () => {
  const big = { type: "trace", sym: "G", glyph: "G" };
  const small = { type: "trace", sym: "G", glyph: "g" };
  assert.deepEqual(english.stepPrompt(big), ["這是大寫的", "en:G", "用手指描描看。"]);
  assert.deepEqual(english.stepPrompt(small), ["這是小寫的", "en:G", "用手指描描看。"]);
  assert.deepEqual(english.againLines(small), english.stepPrompt(small));
  assert.deepEqual(english.roundScore([{ type: "trace", own: true }, { type: "find", own: false }], 3), { level: 3, right: 0, total: 1 });
  const done = app.slice(app.indexOf("function enTraced("), app.indexOf("function enAgain("));
  assert.doesNotMatch(done, /countAnswer|countSpoken/);
  assert.match(done, /giveCoins\(1\)/);
  assert.match(done, /LINES\.traced, englishApi\.letterLine\(step\.sym\)/, "Jenny says the letter");
  const zhuyin = globalThis.BOBO.zhuyin;
  ["trace", "traced", "traceHelp"].forEach((key) => assert.equal(english.LINES[key], zhuyin.LINES[key], "the lines of 描注音"));
});

test("the small a on the cards is the round one that is traced", () => {
  assert.match(app, /const enGlyph = \(text\) => \(text === "a" \? traceApi\.glyph\("a"\) : esc\(text\)\)/);
  assert.match(app, /<small>\$\{enGlyph\(sym\.toLowerCase\(\)\)\}<\/small>/);
  assert.match(app, /aria-label="\$\{esc\(value\)\}">\$\{enGlyph\(value\)\}<\/button>/);
});
