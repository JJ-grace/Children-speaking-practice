// Walk through 學英文 in a simulated phone (jsdom), for a child just starting English (TY: 英文問問題時
// 要用中文問…請用非母語一開始學英文的小朋友立場設計流程): the purple 學英文 button on the home screen, a
// card for every word, letter and number, then a 簡單 round of apple banana orange (TY: 增加簡單的英文 蘋果
// 香蕉 這種) and one of A B C (meet, A 在哪裡？ with 2 cards, say), a 中等 and a 困難 round that mix words,
// letters and numbers (count, 4 cards, 找小寫), answered by tapping and by voice
// (en-US), with a wrong tap and a missed letter, and one letter traced with a finger in every round once the child
// has met one (TY, 2026-12-29: 「用描注音的方式 新增英文字母版的」).
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/english-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const answerGate = require("./parent-gate.cjs");
const linkArt = require("../js/link-art.js");
const repo = process.argv[2] || path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));

const kid = "k1abc-eng001";
const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const spoken = [];
w.fetch = async (url) => (String(url).includes("manifest.json")
  ? { ok: true, status: 200, json: async () => manifest }
  : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
w.HTMLMediaElement.prototype.play = function play() {
  const src = this.src || "";
  const text = Object.keys(manifest.byText).find((key) => src.endsWith(manifest.byText[key]));
  if (text) spoken.push(text);
  setTimeout(() => this.dispatchEvent(new w.Event("ended")), 5);
  return Promise.resolve();
};
w.HTMLMediaElement.prototype.pause = () => {};
Object.defineProperty(w, "crypto", { value: globalThis.crypto });
w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
w.console.error = (...a) => console.log("[page error]", ...a);
w.localStorage.setItem("bobo.profiles.v1", JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }));
w.localStorage.setItem(`bobo.rewards.v1.${kid}`, require("./all-played.cjs"));
w.localStorage.setItem(`bobo.meta.v1.${kid}`, JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo" }));
for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
w.BOBO.stack.turn = () => false; // the usual rounds of 學英文; its games: tests/stack-walk.cjs
let answer = () => "";
const langs = [];
w.BOBO.speech.recognitionSupported = () => true;
w.BOBO.speech.listen = (opts) => new Promise((resolve) => {
  langs.push(opts && opts.lang);
  setTimeout(opts.onOpen, 60); // the phone is really recording
  setTimeout(() => resolve({ ok: true, transcript: answer(), alternatives: [] }), 90);
});

const doc = w.document;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const screen = () => doc.getElementById("app").textContent.replace(/\s+/g, " ");
const q = (sel) => doc.querySelector(sel);
function click(sel) {
  const el = q(sel);
  if (!el) throw new Error(`no ${sel}. Screen: ${screen().slice(0, 300)}`);
  el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
}
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }
async function until(fn, ms = 8000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(20); }
  return false;
}
const play = () => q('[data-screen="english-play"]');
const step = () => (play() ? play().dataset.step : "");
const meta = () => JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`) || "{}");
const coins = () => JSON.parse(w.localStorage.getItem(`bobo.rewards.v1.${kid}`) || "{}").coins || 0;

const E = () => w.BOBO.english;
const lastEnglish = (re) => { const hits = spoken.filter((line) => re.test(line)); return hits[hits.length - 1] || ""; };
const tap = (el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));

// 描字母: the finger goes along every stroke. jsdom lays nothing out, so one unit of the board is one pixel.
function finger(kind, [x, y]) {
  const e = new w.MouseEvent(kind, { bubbles: true, cancelable: true, clientX: x, clientY: y });
  Object.defineProperty(e, "pointerId", { value: 1 });
  (q(".tr-spot") || doc.body).dispatchEvent(e);
}
const traced = [];
async function trace() {
  const glyph = q(".tr-board").getAttribute("aria-label").slice(-1);
  const line = `en:${glyph.toUpperCase()}`;
  const ask = (glyph === glyph.toUpperCase() ? ["這是大寫的", line, "用手指描描看。"] : ["這是小寫的", line, "自己寫寫看。"]).join("|"); // small letters come at 困難
  check(await until(() => spoken.slice(-3).join("|") === ask), `描 ${glyph}: ${ask}`);
  check((meta().englishMet || []).includes(glyph.toUpperCase()) && !q('[data-act="en-mic"]'), `${glyph} was met before, no microphone`);
  if (!traced.length) {
    const from = spoken.length;
    click('[data-act="en-again"]');
    check(await until(() => spoken.slice(from).join("|") === ask), "再聽一次 says the whole question again");
  }
  const had = coins();
  w.BOBO.trace.strokesOf(glyph).forEach(({ pts, long }) => {
    finger("pointerdown", pts[0]);
    for (let i = 6; i < long; i += 6) finger("pointermove", pts[i]);
    if (long) finger("pointermove", pts[long]);
    finger("pointerup", pts[long]);
  });
  check(play().dataset.phase === "feedback" && !!q(".tr-done .tr-board") && !!q(".en-traced .en-letter") && !!q('.btn-primary[data-act="en-next"]'), `${glyph}: traced to the end, its card beside it and a big 下一題`);
  check(await until(() => spoken.slice(-2).join("|") === `你寫得好棒！|${line}`), "你寫得好棒！, then Jenny says the letter");
  check(coins() === had + 1, "one coin");
  traced.push(glyph);
}

// Answers whatever the screen asks, right away, until the round ends. Returns the kinds asked.
let cardCounts = [];
let wordAsked = 0;
async function playRound(opts) {
  const o = opts || {};
  const kinds = [];
  let missedTap = false;
  let missedSay = false;
  cardCounts = [];
  for (let guard = 0; guard < 80; guard += 1) {
    if (q('[data-screen="english-play"][data-phase="done"]')) return kinds;
    const kind = step();
    const phase = play() ? play().dataset.phase : "";
    if (!kind || phase === "feedback") { await sleep(30); continue; }
    const big = q('.en-big-letter, .en-big[data-act="en-again"]');
    const sym = big ? big.getAttribute("aria-label").split("，")[0] : "";
    if (kind === "meet" || kind === "say") {
      if (phase !== "prompt" && phase !== "wait") { await sleep(30); continue; }
      const here = sym;
      if (!kinds.includes(kind)) kinds.push(kind);
      if (kind === "say" && !missedSay && o.missSay) {
        missedSay = true;
        answer = () => "telephone";
        check(await until(() => spoken.slice(-2).join("|") === `跟我說|en:${here}` && (!E().isWord(here) || spoken.slice(-4).join("|") === `${E().BY_SYM[here].zh}是|en:${here}|跟我說|en:${here}`) && !!q(E().isWord(here) ? ".en-word-card .en-pic" : ".en-big .en-letter"), 8000), `a miss: ${here} shown (a word with its Chinese first), 跟我說, with its card`);
        if (E().isWord(here)) check(q(".en-word").textContent.trim() === here, "and the word is written under its picture");
      }
      answer = () => (/^[0-9]+$/.test(here) ? E().BY_SYM[here].word : here.toLowerCase());
      if (kind === "say" && E().isWord(here) && phase === "prompt" && !q(".en-word").textContent.trim()) wordAsked += 1;
      if (phase === "wait") tap(q('[data-act="en-mic"]'));
      await until(() => !play() || step() !== kind || (q('.en-big-letter, .en-big[data-act="en-again"]') && q('.en-big-letter, .en-big[data-act="en-again"]').getAttribute("aria-label").split("，")[0] !== here) || play().dataset.phase === "done", 8000);
      continue;
    }
    if (kind === "trace") {
      if (!kinds.includes(kind)) kinds.push(kind);
      await trace();
      await until(() => !q(".tr-done"), 8000);
      continue;
    }
    if (kind === "link") {
      // 大小寫連連看: tap each balloon and then its basket.
      if (!kinds.includes(kind)) kinds.push(kind);
      const [tops, lows] = ["top", "low"].map((side) => [...doc.querySelectorAll(`.lk-${side}`)].map((el) => el.dataset[side]));
      check(await until(() => spoken.includes("大寫和小寫，連連看！")), `link: 大寫和小寫，連連看！ (${tops.join("")})`);
      tops.forEach((sym, i) => [linkArt.topSpot(i, tops.length), linkArt.lowSpot(lows.indexOf(sym), tops.length)].forEach(([clientX, clientY]) => ["pointerdown", "pointerup"].forEach((name) => {
        const e = new w.MouseEvent(name, { bubbles: true, cancelable: true, clientX, clientY });
        Object.defineProperty(e, "pointerId", { value: 1 });
        q(".lk-stage").dispatchEvent(e);
      })));
      check(await until(() => play().dataset.phase === "feedback" && !!q('.btn-primary[data-act="en-next"]')), "link: all linked, with a big 下一題");
      check(await until(() => spoken.slice(-2).join("|") === `你答對了！|en:${tops[tops.length - 1]}`), "你答對了！, then Jenny says the last letter");
      await until(() => step() !== "link", 8000);
      continue;
    }
    await sleep(40);
    let right = "";
    if (kind === "find") {
      const said = spoken[spoken.lastIndexOf("在哪裡？") - 1] || "";
      check(/^en:/.test(said), `find: Jenny says it, then 在哪裡？ (${said})`);
      const word = said.slice(3);
      right = /^[A-Z]$/.test(word) || E().isWord(word) ? word : String(E().NUMBERS.findIndex((row) => row.word === word) + 1);
    }
    if (kind === "count") right = String(q(".en-count-ask .en-count").children.length);
    if (kind === "case") right = sym.toLowerCase();
    cardCounts.push(doc.querySelectorAll('[data-act="en-card"]').length);
    // TY, 2027-01-02: 「英文 M在哪裡 題目文字把M打出來了」.
    if (kind === "find") check(q(".en-find").textContent === "在哪裡？" && !!q('.en-hear[data-act="en-again"] svg'), `find: ${right} is heard, not written: a loudspeaker and 在哪裡？`);
    if (kind === "find") check([...doc.querySelectorAll('[data-act="en-card"]')].every((b) => !!b.querySelector("img") === E().isWord(right)), `find: ${E().isWord(right) ? "pictures for a word" : "letters or numbers"} (${right})`);
    if (!kinds.includes(kind)) kinds.push(kind);
    const cards = [...doc.querySelectorAll('[data-act="en-card"]')];
    check(cards.some((b) => b.dataset.value === right), `${kind}: the right card is there (${right})`);
    if (!missedTap) {
      missedTap = true;
      tap(cards.find((b) => b.dataset.value !== right));
      await sleep(40);
      check(!!q('[data-act="en-card"].miss'), `${kind}: a wrong tap is marked`);
      if (kind === "find") check(q(".en-find").textContent === (q(".hinted") ? `${right} 在哪裡？` : "在哪裡？"), "find: after a miss it is written only when the right card is shown");
    }
    tap(q(`[data-act="en-card"][data-value="${right}"]`));
    await until(() => !!q('[data-act="en-card"].ok'), 4000);
    if (kind === "find") check(q(".en-find").textContent === right, `find: once answered, ${right} is written`);
    await until(() => !q('[data-act="en-card"].ok'), 8000);
  }
  return kinds;
}

// The cards of a unit: 家長 → 孩子的表現 → 看全部字卡 (tap a stand-in for the 家長 button).
const openCards = (unit) => {
  const button = doc.createElement("button");
  button.dataset.act = "parent";
  doc.getElementById("app").appendChild(button);
  button.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  check(answerGate(doc), "家長 asks the multiplication first");
  click('[data-act="fold"][data-id="cards"]');
  check(doc.querySelectorAll('.unit-cards [data-act="unit-cards"]').length === 5, "家長 has the cards of all five units");
  click(`[data-act="unit-cards"][data-id="${unit}"]`);
};

(async () => {
  await sleep(200);
  // One child: the app opens straight into that child's home (TY, 2026-12-23).
  if (!w.document.querySelector('[data-screen="home"]')) throw new Error("one child should open straight into home");
  await sleep(100);
  check(!!q('.home-learn > .home-cta') && !!q('.home-learn [data-act="zhuyin"]') && !!q('.home-learn [data-act="english"] .ico-abc'), "home: 說話練習, 認識注音 and 學英文 (ABC blocks)");
  // The first round is words (TY, 2026-12-25: 「學英文增加簡單的英文 蘋果 香蕉 這種」), the next one letters.
  click('.home-learn [data-act="english"]');
  check(await until(() => step() === "meet"), "簡單 starts by meeting the words");
  check(await until(() => spoken.join("|").includes("蘋果是|en:apple|跟我說|en:apple")), "蘋果是 apple，跟我說 apple");
  check(q(".en-word").textContent.trim() === "apple" && q(".en-word-card img").getAttribute("src") === "img/zhuyin/apple.webp", "its picture, with apple under it");
  const first = await playRound({ missSay: true });
  check(first.join() === "meet,find,say", `words: meet, find, say (${first.join(", ")})`);
  check(cardCounts.length === 3 && cardCounts.every((n) => n === 2), `2 pictures (${cardCounts.join(",")})`);
  check(wordAsked >= 2, "when asked 這是什麼, the word is not written yet");
  check(spoken.includes("你好棒，這一組單字練完了！") && doc.querySelectorAll(".en-done-word img").length === 3, "the round ends with its line and the three pictures");
  check((meta().englishMet || []).join() === "apple,banana,orange" && meta().englishWords === false, "the three words are met, letters are next");
  click('.en [data-act="home"]');
  await sleep(100);
  spoken.length = 0;
  const startCoins = coins();
  click('[data-act="english"]');
  check(!q('[data-screen="english"]'), "the home button goes straight into a round");
  check(await until(() => step() === "meet"), "簡單 starts by meeting the letters");
  check(await until(() => spoken.join("|").includes("這是|en:A|跟我說|en:A")) && spoken.slice(0, 2).join() === "學英文，,這是", "after the button's name, the first thing heard is 這是 A，跟我說 A");
  const easy = await playRound({ missSay: true });
  check(easy.filter((kind) => !["trace", "link"].includes(kind)).join() === "meet,find,say", `簡單 asks meet, find, say (${easy.join(", ")})`);
  check(cardCounts.every((n) => n === 2), `簡單 has 2 cards (${cardCounts.join(",")})`);
  check(langs.length > 0 && langs.every((lang) => lang === "en-US"), "the microphone listens in en-US");
  check(!!q('[data-phase="done"]') && spoken.includes("你好棒，這一組字母練完了！"), "the round ends with its line");
  check((meta().englishMet || []).slice(3).join("") === "ABC" && meta().englishNext === "numbers" && meta().englishWords === true, `A B C are met (${(meta().englishMet || []).join("")})`);
  check((meta().englishKnown || []).length >= 2, `letters said alone are kept (${(meta().englishKnown || []).join("")})`);
  check(coins() > startCoins, `coins ${startCoins} -> ${coins()}`);
  check(spoken.includes("你說得好棒！"), "meeting a letter: the child repeats it and hears 你說得好棒！");
  check(!spoken.some((line) => /^en:.* /.test(line)), "Jenny never says an English sentence");
  // 中等: a parent's pick in 家長 (the same button as in 家長 → 設定 → 題目難度 → 學英文).
  const chip = doc.createElement("button");
  chip.dataset.act = "en-pick-level";
  chip.dataset.id = "2";
  doc.getElementById("app").appendChild(chip);
  tap(chip);
  check(meta().englishLevelPick === 2, "a parent picks 中等");
  click('[data-act="home"]');
  openCards("english");
  const minis = [...doc.querySelectorAll('[data-screen="english"] .en-mini:not(.en-mini-num):not(.en-mini-word)')];
  check(minis.length === 26 && minis.every((b) => b.querySelector("img")), "家長: 26 letter cards, each with its picture");
  check(doc.querySelectorAll(".en-mini-num").length === 10, "and a card for each number 1–10");
  click('.en-mini[data-sym="Z"]');
  check(!!q(".en-look .en-big .en-letter") && q(".en-look .en-big img").getAttribute("src") === "img/zhuyin/zebra.webp", "a tap on Z opens its big card");
  check(await until(() => spoken.slice(-2).join("|") === "這是|en:Z"), "這是 Z (Jenny says only Z)");
  click('[data-act="en-look-close"]');
  check(doc.querySelectorAll(".en-mini-word img").length === 105, "and a card for each of the 105 words");
  click('.en-mini[data-sym="ice cream"]');
  check(await until(() => spoken.slice(-2).join("|") === "冰淇淋是|en:ice cream") && q(".en-look .en-word").textContent === "ice cream冰淇淋", "a tap on a word opens it, with its Chinese for a parent");
  click('[data-act="en-look-close"]');
  check(!q(".en-look"), "關起來 closes it");
  click('.cards-back');
  check(!!q('[data-screen="parent"]'), "回家長 goes back to 家長");
  doc.querySelector('[data-act="home"]') ? click('[data-act="home"]') : 0;
  click('[data-act="english"]');
  // 中等 mixes letters and numbers (TY: 難度變難後，題目可以混著出嗎).
  check(await until(() => spoken.length > 1) && spoken[0] === "學英文，" && (/^[^，]+是$/.test(spoken[1]) || ["數一數，有幾個？"].concat(spoken[1].startsWith("en:") ? spoken[1] : []).includes(spoken[1])), `中等 starts with its first question (${spoken.slice(0, 2).join(" ")})`);
  const mid = await playRound({});
  check(mid[0] === "meet" && (mid.includes("find") || mid.includes("link")) && mid[mid.length - 1] === "say", `中等: meet, then 找一找 and 數一數 mixed, say (${mid.join(", ")})`);
  check(cardCounts.every((n) => n === 3), `中等 has 3 cards (${cardCounts.join(",")})`);
  const midMet = (meta().englishMet || []).slice(6);
  check((meta().englishMet || []).slice(0, 6).join() === "apple,banana,orange,A,B,C" && midMet.length >= 2, `new ones met, A B C kept (${midMet.join(",")})`);
  check(spoken.includes("你好棒，這一輪英文練完了！"), "a mixed round has its own last line");
  // 困難.
  chip.dataset.id = "3";
  doc.getElementById("app").appendChild(chip);
  tap(chip);
  click('[data-act="home"]');
  click('[data-act="english"]');
  const hard = await playRound({});
  check(hard.includes("find") && hard.includes("say") && (hard.includes("case") || hard.includes("count") || hard.includes("trace")), `困難: find, 找小寫, 數一數 or 描字母, say in one round (${hard.join(", ")})`);
  check(cardCounts.every((n) => n === 4), `困難 has 4 cards (${cardCounts.join(",")})`);
  check(traced.length === 3 && "ABC".includes(traced[0]) && /^[A-Z]$/.test(traced[1]) && /^[a-z]$/.test(traced[2]), `one letter traced in every round after the first letters; capitals, then a small one at 困難 (${traced.join(" ")})`);
  check(["apple", "A", "B", "C"].concat(midMet).every((sym) => meta().englishMet.includes(sym)), "nothing met before is lost");
  // A phone that cannot play the question: then it is written, the only way left to know what to find.
  w.HTMLMediaElement.prototype.play = () => Promise.reject(new Error("refused"));
  click('.en [data-act="home"]');
  click('[data-act="english"]');
  for (let i = 0; i < 20 && step() !== "find"; i += 1) { click('[data-act="en-next"]'); await sleep(30); }
  check(await until(() => /^\S.* 在哪裡？$/.test(q(".en-find").textContent)), `a question that cannot be played is written (${q(".en-find").textContent})`);
  const missing = spoken.filter((line) => !manifest.byText[line]);
  check(!missing.length, `every line is recorded${missing.length ? `: ${missing.slice(0, 5).join(" | ")}` : ""}`);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
