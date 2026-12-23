const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
require("../js/zhuyin.js");
const english = require("../js/english.js");

const repo = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio", "manifest.json"), "utf8"));
const app = fs.readFileSync(path.join(repo, "js", "app.js"), "utf8");
const seq = (values) => { let i = 0; return () => values[i++ % values.length]; };

test("26 letters, each with picture words that start with it, the simple fruits among them", () => {
  assert.equal(english.LETTERS.join(""), "ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  english.WORDS.forEach((entry) => {
    assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${entry.pic}.webp`)), entry.pic);
    assert.equal(entry.word[0].toUpperCase(), entry.sym, `${entry.word} starts with ${entry.sym}`);
  });
  english.LETTERS.forEach((sym) => assert.ok(english.WORDS_OF[sym].length >= 1, sym));
  english.FRUITS.forEach((fruit) => assert.ok(english.WORDS_BY_KEY[fruit], fruit));
});

test("every English line is recorded in Jenny and every Chinese line in HsiaoChen (TY: 語音用Jenny)", () => {
  english.englishLines().forEach((line) => {
    assert.ok(line.startsWith("en:"), line);
    assert.ok(manifest.byText[line] && fs.existsSync(path.join(repo, manifest.byText[line])), `recorded: ${line}`);
  });
  english.lines().forEach((line) => {
    assert.ok(manifest.byText[line] && fs.existsSync(path.join(repo, manifest.byText[line])), `recorded: ${line}`);
  });
  assert.match(fs.readFileSync(path.join(repo, "scripts", "generate_audio.py"), "utf8"), /ENGLISH_VOICE = "en-US-JennyNeural"/);
  assert.match(fs.readFileSync(path.join(repo, "scripts", "inventory.js"), "utf8"), /english\.englishLines\(\)/);
});

test("like 認識注音: a round mixes 4 letters at random, new ones first with one known letter to review", () => {
  const r = english.pickRound(1, seq([0.1, 0.5, 0.9, 0.3]), []);
  assert.equal(r.syms.length, 4);
  assert.equal(new Set(r.syms).size, 4);
  const known = english.LETTERS.filter((sym) => sym !== "Q" && sym !== "Z");
  const r2 = english.pickRound(2, seq([0.2, 0.7]), known);
  assert.ok(r2.syms.includes("Q") && r2.syms.includes("Z"), "the letters not said yet come first");
  assert.equal(r2.syms.filter((sym) => known.includes(sym)).length, 2);
});

test("questions, not a lesson (TY: 用問題的方式學): 簡單 meets the letters, then 找字母卡 and 看字母找圖片, then says each", () => {
  const round = { id: "mix", syms: ["B", "D", "M", "S"] };
  const steps = english.randomSteps(round, seq([0.21, 0.67, 0.43, 0.88, 0.05]), 1, []);
  assert.deepEqual(steps.slice(0, 4).map((s) => s.type), ["meet", "meet", "meet", "meet"]);
  const middle = steps.slice(4, 8);
  assert.deepEqual(middle.map((s) => s.type).sort(), ["find", "sym2pic", "sym2pic", "sym2pic"]);
  assert.deepEqual(steps.slice(8).map((s) => s.type), ["say", "say", "say", "say"]);
  const find = middle.find((s) => s.type === "find");
  assert.deepEqual(find.cards.slice().sort(), ["B", "D", "M", "S"]);
  middle.filter((s) => s.type === "sym2pic").forEach((s) => {
    assert.equal(s.cards.length, 3);
    assert.ok(s.cards.includes(s.key));
    assert.equal(s.cards.filter((key) => english.WORDS_BY_KEY[key].sym === s.sym).length, 1, "one picture starts with the letter");
    assert.equal(s.quiet, false, "簡單 hears the letter");
  });
  steps.forEach((s, i) => { if (i > 0 && s.type !== "meet" && steps[i - 1].type !== "meet") assert.notEqual(s.sym, steps[i - 1].sym); });
});

test("中等 and 困難 give each letter two questions: 找字母卡, 看字母找圖片, 看圖片找字母, 找小寫", () => {
  const round = { id: "mix", syms: ["B", "E", "P", "W"] };
  const steps = english.randomSteps(round, seq([0.3, 0.6, 0.1, 0.8, 0.45]), 2, []);
  assert.ok(!steps.some((s) => s.type === "meet"));
  const asked = steps.filter((s) => s.type !== "say");
  assert.equal(asked.length, 8);
  assert.deepEqual([...new Set(asked.map((s) => s.type))].sort(), ["case", "find", "pic2sym", "sym2pic"]);
  round.syms.forEach((sym) => assert.equal(asked.filter((s) => s.sym === sym).length, 2));
  asked.filter((s) => s.type === "find").forEach((s) => assert.equal(s.cards.length, 6));
  asked.filter((s) => s.type === "pic2sym").forEach((s) => assert.ok(s.cards.includes(s.sym) && s.cards.length === 3));
  asked.filter((s) => s.type === "case").forEach((s) => assert.ok(s.cards.includes(s.sym.toLowerCase())));
  asked.filter((s) => s.type === "sym2pic").forEach((s) => assert.equal(s.quiet, true, "中等 reads the letter"));
  const hard = english.randomSteps(round, seq([0.3, 0.6, 0.1, 0.8, 0.45]), 3, []);
  hard.filter((s) => s.type === "find").forEach((s) => {
    assert.ok(Array.from(english.ALIKE[s.sym]).some((other) => s.cards.includes(other)), "困難: look-alike letters beside it");
  });
  hard.filter((s) => s.type === "sym2pic" || s.type === "pic2sym").forEach((s) => assert.equal(s.cards.length, 4));
});

test("what Jenny and the pet say for each question", () => {
  assert.deepEqual(english.stepPrompt({ type: "meet", sym: "D" }), ["en:D", "en:D is for dog.", "跟著說一次。", "en:D"]);
  assert.deepEqual(english.stepPrompt({ type: "find", sym: "K" }), ["en:Where is K?"]);
  assert.deepEqual(english.stepPrompt({ type: "sym2pic", sym: "K", quiet: true }), []);
  assert.deepEqual(english.stepPrompt({ type: "pic2sym", sym: "K", key: "koala" }), ["en:koala"]);
  assert.deepEqual(english.stepPrompt({ type: "say", sym: "K" }), ["這是什麼？說說看。"]);
  assert.equal(english.partLead(null, { type: "meet" }), "我們來認識英文字母。先聽一聽，跟我說。");
  assert.equal(english.partLead({ type: "meet" }, { type: "sym2pic" }), "看字母，找出這個字母開頭的圖片。");
  assert.equal(english.partLead({ type: "find" }, { type: "case" }), "找出一樣的小寫字母。");
  assert.equal(english.partLead({ type: "case" }, { type: "say" }), "換你說。看到字母，說出它的名字。");
});

test("taps: right on the first try earns a coin; a miss says it again; at the level's limit the answer is shown", () => {
  const find = { type: "find", sym: "G", cards: ["G", "C", "Q"] };
  assert.deepEqual(english.pick(find, "G", 0, 1, () => 0), { ok: true, lines: ["en:Good job!", "en:This is G."], coin: true, then: "next" });
  assert.deepEqual(english.pick(find, "C", 0, 1), { ok: false, lines: ["en:This is C.", "en:Where is G?"], hint: false, then: "wait" });
  assert.equal(english.pick(find, "C", 1, 1).hint, true);
  assert.equal(english.pick(find, "C", 1, 3).hint, false, "困難 shows it one try later");
  const pic = { type: "pic2sym", sym: "P", key: "pear", cards: ["P", "B", "R"] };
  assert.deepEqual(english.pickPic(pic, "P", 0, 2, () => 0.5).lines, ["en:Great!", "en:P is for pear."]);
  assert.deepEqual(english.pickPic(pic, "B", 0, 2).lines, ["我們再聽一次。", "en:pear"]);
  const pic2 = { type: "sym2pic", sym: "L", key: "lemon", cards: ["lemon", "cat", "sun"] };
  assert.equal(english.pickPic(pic2, "lemon", 1, 1).coin, false);
  const kase = { type: "case", sym: "B", right: "b", cards: ["b", "d", "p"] };
  assert.equal(english.pickCase(kase, "b", 0, 3).ok, true);
  assert.deepEqual(english.pickCase(kase, "d", 0, 3).lines, ["我們再聽一次。", "en:B"]);
});

test("saying a letter is judged generously: the letter, a sound-alike, or its key word", () => {
  const say = (sym, heard, alts) => english.judgeSay(sym, heard, alts).level;
  assert.equal(say("A", "hey"), "got-it");
  assert.equal(say("B", "Bee."), "got-it");
  assert.equal(say("C", "", ["sea"]), "got-it");
  assert.equal(say("I", "eye"), "got-it");
  assert.equal(say("W", "double you"), "got-it");
  assert.equal(say("A", "apple"), "got-it");
  assert.equal(say("A", "banana"), "try");
  assert.equal(say("A", ""), "none");
});

test("after a miss: a picture hint, then the letter to repeat, then on (like 認識注音)", () => {
  const step = { type: "say", sym: "M" };
  const retry = { then: "retry", effort: false };
  assert.deepEqual(english.respond(step, { level: "got-it" }, 0, { then: "advance" }, 1, () => 0).lines, ["en:Good job!"]);
  assert.deepEqual(english.respond(step, { level: "try" }, 1, retry, 1), { lines: ["看看圖片。", "en:monkey"], then: "listen", own: false, pic: true });
  assert.deepEqual(english.respond(step, { level: "try" }, 1, retry, 3).lines, ["再想一想，說說看。"], "困難: no picture hint");
  assert.deepEqual(english.respond(step, { level: "try" }, 2, retry, 1).lines, ["en:This is M.", "跟著說一次。", "en:M"]);
  assert.deepEqual(english.respond(step, { level: "try" }, 3, { then: "advance", effort: true }, 1).lines, ["en:This is M.", "你很努力囉！我們看下一個。"]);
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

test("home: 說話練習 and 認識注音 at half width with 學英文 beside them, purple with ABC blocks (TY: 原本的兩個縮一半寬度 多放英文和台語；設計按鈕都要考慮小朋友看不懂字)", () => {
  const css = fs.readFileSync(path.join(repo, "css", "app.css"), "utf8");
  const home = app.slice(app.indexOf("function renderHome"), app.indexOf("function renderSession"));
  assert.match(home, /<div class="home-learn">\s*<button type="button" class="home-cta"[\s\S]*data-act="zhuyin"[\s\S]*data-act="english"[\s\S]*icons\.svg\("abc"\)/);
  assert.match(css, /\.home-learn \{ display: grid; grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\)/);
  assert.match(css, /\.home-en \{[\s\S]*?background: #8a6fd6/);
  const block = (css.match(/@media \(max-height: 620px\) \{([\s\S]*?)\n\}/) || [])[1] || "";
  assert.match(block, /\.home-en \{ min-height: 60px; \}/, "same height as 認識注音 on iPhone SE");
  const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
  assert.ok(html.indexOf("js/english.js") > html.indexOf("js/zhuyin.js") && html.indexOf("js/english.js") < html.indexOf("js/app.js"));
});

test("every letter has its own card on the 學英文 page, and a tap opens it with Jenny (TY: 每個字母都要有字卡)", () => {
  const page = app.slice(app.indexOf("function renderEnglish()"), app.indexOf("function enLook"));
  assert.match(page, /englishApi\.SYMBOLS\.map/, "all 26, not only the ones said");
  assert.match(page, /data-act="en-look"[\s\S]*?<img src="img\/zhuyin\//, "each card has its picture");
  assert.match(app, /function enLook[\s\S]*?speech\.speakSeq\([\s\S]*?\[englishApi\.letterLine\(sym\), englishApi\.keyLine\(sym\)\]\)/);
});

test("a parent sets the level for 學英文 like 認識注音; progress is kept per child", () => {
  assert.match(app, /chips\("en-pick-level"/);
  assert.match(app, /act === "en-pick-level"/);
  const store = fs.readFileSync(path.join(repo, "js", "store.js"), "utf8");
  ["englishLevelPick", "englishAuto", "englishRounds", "englishKnown", "englishWords"].forEach((key) => assert.match(store, new RegExp(`${key}:`), key));
});

test("numbers 1–10 in English, learned with questions like the letters (TY: 學英文 加上數字1-10的英文)", () => {
  assert.deepEqual(english.NUMBERS.map((row) => row.word), ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]);
  english.NUMBERS.forEach((row) => assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${row.pic}.webp`)), row.pic));
  english.COUNT_ITEMS.forEach((item) => assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${item}.webp`)), item));
  // Letters and numbers take turns.
  assert.equal(english.nextDeck("letters"), "numbers");
  assert.equal(english.nextDeck("numbers"), "letters");
  const round = english.pickRound(1, seq([0.4, 0.1, 0.8]), [], "numbers");
  assert.equal(round.deck, "numbers");
  assert.ok(round.syms.every((sym) => english.NUMBER_SYMS.includes(sym)));
  const easy = english.randomSteps(round, seq([0.3, 0.6, 0.2, 0.9]), 1, []);
  assert.deepEqual(easy.slice(0, 4).map((s) => s.type), ["meet", "meet", "meet", "meet"]);
  assert.deepEqual(easy.slice(4, 8).map((s) => s.type).sort(), ["count2sym", "count2sym", "find", "sym2count"]);
  easy.filter((s) => s.cards).forEach((s) => {
    assert.ok(s.cards.includes(s.sym));
    assert.ok(s.cards.every((c) => english.NUMBER_SYMS.includes(c)), "only numbers beside a number");
  });
  const hard = english.randomSteps(round, seq([0.3, 0.6, 0.2, 0.9]), 3, []);
  hard.filter((s) => s.type === "sym2count" || s.type === "count2sym").forEach((s) => {
    assert.equal(s.cards.length, 4);
    assert.ok(english.nearNumbers(s.sym).some((n) => s.cards.includes(n)), "困難: the numbers next to it");
  });
  assert.deepEqual(english.stepPrompt({ type: "meet", sym: "3" }), ["en:three", "跟著說一次。", "en:three"]);
  assert.deepEqual(english.stepPrompt({ type: "find", sym: "7" }), ["en:Where is seven?"]);
  assert.deepEqual(english.stepPrompt({ type: "count2sym", sym: "4", item: "duck" }), ["en:How many?"]);
  assert.equal(english.partLead(null, { type: "meet", sym: "2" }), "我們來學英文數字。先聽一聽，跟我說。");
  assert.equal(english.partLead({ type: "find", sym: "2" }, { type: "count2sym", sym: "5" }), "數一數，有幾個？");
  assert.equal(english.judgeSay("3", "tree").level, "got-it");
  assert.equal(english.judgeSay("8", "8").level, "got-it");
  assert.equal(english.judgeSay("2", "too").level, "got-it");
  assert.equal(english.judgeSay("6", "seven").level, "try");
  assert.deepEqual(english.pickCount({ type: "count2sym", sym: "4" }, "4", 0, 1, () => 0).lines, ["en:Good job!", "en:four"]);
  assert.deepEqual(english.pickCount({ type: "count2sym", sym: "4" }, "5", 0, 1).lines, ["我們再聽一次。", "en:How many?"]);
  // The counting pictures show that many things, and the 學英文 page has a card for each number.
  assert.match(app, /function enCount\(n, item\)[\s\S]*?Array\.from\(\{ length: Number\(n\)/);
  assert.match(app, /englishApi\.NUMBERS\.map/);
  assert.match(app, /S\.meta\.englishNext = englishApi\.nextDeck\(round\.deck\)/);
});
