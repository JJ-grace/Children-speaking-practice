const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const english = require("../js/english.js");

const repo = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio", "manifest.json"), "utf8"));
const seq = (values) => { let i = 0; return () => values[i++ % values.length]; };

test("學英文 starts with letter cards A–Z and simple fruits, each with a drawn picture (TY: 英文先用字母的字卡 和簡單的水果)", () => {
  assert.equal(english.LETTERS.length, 26);
  assert.deepEqual(english.LETTERS.map((row) => row.key).join(""), "ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  assert.ok(english.FRUITS.length >= 10);
  english.LETTERS.concat(english.FRUITS).forEach((row) => {
    assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${row.pic}.webp`)), row.pic);
  });
  english.LETTERS.forEach((row) => assert.ok(row.word.toLowerCase().startsWith(row.key.toLowerCase()), `${row.key} is for ${row.word}`));
});

test("every English line is recorded in Jenny and every Chinese line in HsiaoChen (TY: 語音用Jenny)", () => {
  english.englishLines().forEach((line) => {
    assert.ok(line.startsWith("en:"), line);
    const file = manifest.byText[line];
    assert.ok(file && fs.existsSync(path.join(repo, file)), `recorded: ${line}`);
  });
  english.lines().forEach((line) => {
    assert.ok(!line.startsWith("en:"));
    assert.ok(manifest.byText[line] && fs.existsSync(path.join(repo, manifest.byText[line])), `recorded: ${line}`);
  });
  const gen = fs.readFileSync(path.join(repo, "scripts", "generate_audio.py"), "utf8");
  assert.match(gen, /ENGLISH_VOICE = "en-US-JennyNeural"/);
  assert.match(fs.readFileSync(path.join(repo, "scripts", "inventory.js"), "utf8"), /english\.englishLines\(\)/);
});

test("rounds take turns: three letters in order, then three fruits; a deck all met is asked at random", () => {
  let p = english.cleanProgress(null);
  const r1 = english.pickRound(p, seq([0.3]));
  assert.deepEqual(r1, { deck: "letters", keys: ["A", "B", "C"], fresh: 3 });
  p = english.finishRound(p, r1);
  const r2 = english.pickRound(p, seq([0.3]));
  assert.equal(r2.deck, "fruits");
  assert.deepEqual(r2.keys, ["apple", "banana", "orange"]);
  p = english.finishRound(p, r2);
  assert.deepEqual(english.pickRound(p).keys, ["D", "E", "F"]);
  const all = { next: "letters", letters: english.LETTERS.map((row) => row.key), fruits: [] };
  const r = english.pickRound(all, seq([0.1, 0.7, 0.4, 0.9]));
  assert.equal(r.keys.length, 3);
  assert.equal(r.fresh, 0);
  assert.equal(new Set(r.keys).size, 3);
  assert.deepEqual(english.cleanProgress({ next: "x", letters: ["A", "A", "??"], fruits: "no" }), { next: "letters", letters: ["A"], fruits: [] });
});

test("a round: hear the 3 cards, tap each by its English (3 cards to pick from), then say each", () => {
  const round = { deck: "letters", keys: ["D", "E", "F"] };
  const steps = english.steps(round, { letters: ["A", "B", "C"] }, seq([0.2, 0.8, 0.5]));
  assert.deepEqual(steps.map((s) => s.type), ["meet", "meet", "meet", "find", "find", "find", "say", "say", "say"]);
  steps.filter((s) => s.type === "find").forEach((s) => {
    assert.equal(s.cards.length, 3);
    assert.ok(s.cards.includes(s.key));
    assert.equal(new Set(s.cards).size, 3);
  });
  // A new card is said twice; a letter also with its picture word.
  assert.deepEqual(english.stepLines(null, steps[0]), ["我們來認識英文字母。先聽一聽。", "en:D", "en:D is for dog.", "en:D"]);
  assert.deepEqual(english.stepLines(steps[2], steps[3]).slice(0, 1), ["聽一聽，是哪一張？"]);
  assert.deepEqual(english.stepLines(steps[5], steps[6])[0], "換你說。跟著說英文。");
  const fruit = english.stepLines(null, { type: "meet", deck: "fruits", key: "pear" });
  assert.deepEqual(fruit, ["我們來學水果的英文。先聽一聽。", "en:pear", "en:pear"]);
});

test("judging a child's English is generous: sound-alikes for a letter, near words for a fruit", () => {
  const say = (deck, key, heard, alts) => english.judgeSay({ type: "say", deck, key }, heard, alts).level;
  assert.equal(say("letters", "A", "hey"), "got-it");
  assert.equal(say("letters", "B", "Bee."), "got-it");
  assert.equal(say("letters", "C", "", ["sea"]), "got-it");
  assert.equal(say("letters", "I", "eye"), "got-it");
  assert.equal(say("letters", "W", "double you"), "got-it");
  assert.equal(say("letters", "A", "banana"), "try");
  assert.equal(say("letters", "A", ""), "try");
  assert.equal(say("fruits", "apple", "Apple!"), "got-it");
  assert.equal(say("fruits", "apple", "apples"), "got-it");
  assert.equal(say("fruits", "apple", "I want an aple"), "got-it");
  assert.equal(say("fruits", "cherries", "cherry"), "got-it");
  assert.equal(say("fruits", "watermelon", "water melon"), "got-it");
  assert.equal(say("fruits", "pear", "pair"), "got-it");
  assert.equal(say("fruits", "lemon", "banana"), "try");
  assert.equal(say("fruits", "pear", "dog"), "try");
});

test("after a miss Jenny says it again and listens; the second miss goes on (TY: 沒聽清楚時，引導兩次就好)", () => {
  const step = { type: "say", deck: "fruits", key: "mango" };
  const got = english.respond(step, { level: "got-it" }, 0, true, () => 0);
  assert.deepEqual(got, { lines: ["en:Good job!"], then: "next", own: true });
  assert.equal(english.respond(step, { level: "got-it" }, 1, true).own, false);
  assert.deepEqual(english.respond(step, { level: "try" }, 0, true), { lines: ["再說一次。", "en:mango"], then: "listen", own: false });
  assert.equal(english.respond(step, { level: "try" }, 0, false).then, "wait");
  assert.deepEqual(english.respond(step, { level: "try" }, 1, true), { lines: ["你很努力囉！我們看下一個。"], then: "next", own: false });
});

test("a tap: right on the first try earns a coin; a miss says it again; a second miss shows the card", () => {
  const step = { type: "find", deck: "letters", key: "K", cards: ["K", "L", "M"] };
  assert.deepEqual(english.pick(step, "K", 0, () => 0.5), { ok: true, coin: true, lines: ["en:Great!"] });
  assert.equal(english.pick(step, "K", 1).coin, false);
  assert.deepEqual(english.pick(step, "L", 0), { ok: false, hint: false, lines: ["再聽一次，找找看。", "en:K"] });
  assert.deepEqual(english.pick(step, "M", 1), { ok: false, hint: true, lines: ["在這裡。", "en:K"] });
});

test("the microphone listens in en-US only for 學英文; an English line is never read by the Taiwan voice", () => {
  const src = fs.readFileSync(path.join(repo, "js", "speech.js"), "utf8");
  const speech = require("../js/speech.js");
  assert.deepEqual(speech.recognitionAttempts(true, "en-US").map((a) => a.lang), ["en-US", "en-US"]);
  assert.deepEqual(speech.recognitionAttempts(false).map((a) => a.lang), ["zh-TW"]);
  assert.match(src, /startsWith\("en:"\)\) return rest\(\)/);
  const app = fs.readFileSync(path.join(repo, "js", "app.js"), "utf8");
  assert.match(app, /lang: "en-US"/);
});

test("home: 說話練習 and 認識注音 at half width with 學英文 beside them, purple with ABC blocks (TY: 原本的兩個縮一半寬度 多放英文和台語；設計按鈕都要考慮小朋友看不懂字)", () => {
  const app = fs.readFileSync(path.join(repo, "js", "app.js"), "utf8");
  const css = fs.readFileSync(path.join(repo, "css", "app.css"), "utf8");
  const home = app.slice(app.indexOf("function renderHome"), app.indexOf("function renderSession"));
  assert.match(home, /<div class="home-learn">\s*<button type="button" class="home-cta"[\s\S]*data-act="zhuyin"[\s\S]*data-act="english"[\s\S]*icons\.svg\("abc"\)/);
  assert.match(css, /\.home-learn \{ display: grid; grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\)/);
  assert.match(css, /\.home-en \{[\s\S]*?background: #8a6fd6/);
  const block = (css.match(/@media \(max-height: 620px\) \{([\s\S]*?)\n\}/) || [])[1] || "";
  assert.match(block, /\.home-en \{ min-height: 60px; \}/, "same height as 認識注音 on iPhone SE");
  const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
  assert.ok(html.indexOf("js/english.js") > 0 && html.indexOf("js/english.js") < html.indexOf("js/app.js"));
});

test("the cards met are kept per child", () => {
  const store = fs.readFileSync(path.join(repo, "js", "store.js"), "utf8");
  assert.match(store, /english: saved\.english/);
});

test("every letter has its own card with a picture on the 學英文 page, and a tap opens it with Jenny (TY: 每個字母都要有字卡)", () => {
  const app = fs.readFileSync(path.join(repo, "js", "app.js"), "utf8");
  const page = app.slice(app.indexOf("function renderEnglish()"), app.indexOf("function enLook"));
  assert.match(page, /DECKS\[deck\]\.items\.map/, "all cards, not only the ones met");
  assert.match(page, /data-act="en-look"[\s\S]*?<img src="img\/zhuyin\//, "each card has its picture");
  assert.match(app, /act === "en-look"\) \{ enLook\(/);
  assert.match(app, /function enLook[\s\S]*?speech\.speakSeq\(englishApi\.cardLines\(entry\)\)/);
});

test("taking turns with fruits, the letter rounds reach every letter A to Z", () => {
  let p = english.cleanProgress(null);
  const seen = [];
  for (let i = 0; i < 18; i += 1) {
    const round = english.pickRound(p, () => 0.5);
    if (round.deck === "letters") seen.push(...round.keys);
    p = english.finishRound(p, round);
  }
  assert.equal(seen.slice(0, 26).join(""), "ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  assert.equal(p.letters.length, 26);
  assert.equal(p.fruits.length, 12);
});
