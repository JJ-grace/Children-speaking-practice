// Walk through 學英文 in a simulated phone (jsdom). It is built like 認識注音 (TY: 我想要的是和學習
// 注音一樣的, 用問題的方式學): the purple 學英文 button on the home screen, a card for every letter on
// the 學英文 page, then a 簡單 round (meet, 找字母卡, 看字母找圖片, say) and a 中等 round (看圖片找字母,
// 找小寫 too), answered by tapping and by voice (en-US), with a wrong tap and a missed letter.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/english-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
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
w.localStorage.setItem(`bobo.meta.v1.${kid}`, JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo" }));
for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
let answer = () => "";
const langs = [];
w.BOBO.speech.recognitionSupported = () => true;
w.BOBO.speech.listen = (opts) => new Promise((resolve) => {
  langs.push(opts && opts.lang);
  setTimeout(() => resolve({ ok: true, transcript: answer(), alternatives: [] }), 30);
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

// Answers whatever the screen asks, right away, until the round ends. Returns the kinds asked.
async function playRound(opts) {
  const o = opts || {};
  const kinds = [];
  let missedTap = false;
  let missedSay = false;
  for (let guard = 0; guard < 80; guard += 1) {
    if (q('[data-screen="english-play"][data-phase="done"]')) return kinds;
    const kind = step();
    const phase = play() ? play().dataset.phase : "";
    if (!kind || phase === "feedback") { await sleep(30); continue; }
    const big = q(".en-big-letter");
    const sym = big ? big.textContent.trim() : "";
    if (kind === "meet" || kind === "say") {
      if (phase !== "prompt" && phase !== "wait") { await sleep(30); continue; }
      const here = sym;
      if (!kinds.includes(kind)) kinds.push(kind);
      if (kind === "say" && !missedSay && o.missSay) {
        missedSay = true;
        answer = () => "banana";
        check(await until(() => spoken.includes("看看圖片。") && !!q(".zy-hero img"), 8000), "a missed letter: 看看圖片。 and its picture");
      }
      answer = () => (/^[0-9]+$/.test(here) ? E().BY_SYM[here].word : here.toLowerCase());
      if (phase === "wait") tap(q('[data-act="en-mic"]'));
      await until(() => !play() || step() !== kind || (q(".en-big-letter") && q(".en-big-letter").textContent.trim() !== here) || play().dataset.phase === "done", 8000);
      continue;
    }
    await sleep(40);
    let right = "";
    if (kind === "find") {
      const said = lastEnglish(/^en:Where is [A-Za-z]+\?$/).slice("en:Where is ".length, -1);
      right = /^[A-Z]$/.test(said) ? said : String(E().NUMBERS.findIndex((row) => row.word === said) + 1);
    }
    if (kind === "sym2count") right = sym;
    if (kind === "count2sym") right = String(q(".en-count-ask .en-count").children.length);
    if (kind === "case") right = sym.toLowerCase();
    if (kind === "sym2pic") right = [...doc.querySelectorAll('[data-act="en-card"]')].map((b) => b.dataset.value).find((key) => E().WORDS_BY_KEY[key].sym === sym);
    if (kind === "pic2sym") right = E().WORDS_BY_KEY[[...Object.keys(E().WORDS_BY_KEY)].find((key) => q(".en-pic-ask img").getAttribute("src").endsWith(`/${key}.webp`))].sym;
    if (!kinds.includes(kind)) kinds.push(kind);
    const cards = [...doc.querySelectorAll('[data-act="en-card"]')];
    check(cards.some((b) => b.dataset.value === right), `${kind}: the right card is there (${right})`);
    if (!missedTap) {
      missedTap = true;
      tap(cards.find((b) => b.dataset.value !== right));
      await sleep(40);
      check(!!q('[data-act="en-card"].miss'), `${kind}: a wrong tap is marked`);
    }
    tap(q(`[data-act="en-card"][data-value="${right}"]`));
    await until(() => !!q('[data-act="en-card"].ok'), 4000);
    await until(() => !q('[data-act="en-card"].ok'), 8000);
  }
  return kinds;
}

(async () => {
  await sleep(200);
  // One child: the app opens straight into that child's home (TY, 2026-12-23).
  if (!w.document.querySelector('[data-screen="home"]')) throw new Error("one child should open straight into home");
  await sleep(100);
  check(!!q('.home-learn > .home-cta') && !!q('.home-learn [data-act="zhuyin"]') && !!q('.home-learn [data-act="english"] .ico-abc'), "home: 說話練習, 認識注音 and 學英文 (ABC blocks) two to a row");
  click('[data-act="english"]');
  check(!!q('[data-screen="english"] [data-act="en-open"]'), "the 學英文 screen has a big 開始");
  const minis = [...doc.querySelectorAll('[data-screen="english"] .en-mini:not(.en-mini-num)')];
  check(minis.length === 26 && minis.every((b) => b.querySelector("img")), "26 letter cards, each with its picture");
  q('.en-mini[data-sym="Z"]').dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  check(!!q(".en-look .en-big .en-letter") && q(".en-look .en-big img").getAttribute("src") === "img/zhuyin/zebra.webp", "a tap on Z opens its big card");
  check(await until(() => spoken.includes("en:Z is for zebra.")), "Jenny: Z is for zebra.");
  click('[data-act="en-look-close"]');
  check(!q(".en-look"), "關起來 closes it");
  check(await until(() => spoken.includes("我們來學英文！準備好了，就按開始。")), "the pet says its recorded line");
  const startCoins = coins();
  click('[data-act="en-open"]');
  check(await until(() => step() === "meet"), "簡單 starts by meeting the letters");
  check(await until(() => spoken.some((line) => /^en:[A-Z] is for /.test(line))), "Jenny: … is for …");
  const easy = await playRound({ missSay: true });
  check(["meet", "find", "sym2pic", "say"].every((kind) => easy.includes(kind)), `簡單 asks meet, 找字母卡, 看字母找圖片, say (${easy.join(", ")})`);
  check(langs.length > 0 && langs.every((lang) => lang === "en-US"), "the microphone listens in en-US");
  check(!!q('[data-phase="done"]') && spoken.includes("這一組字母學會了！你好棒！"), "the round ends with its line");
  const known = meta().englishKnown || [];
  check(known.length >= 3, `letters said alone are kept (${known.join("")})`);
  check(coins() > startCoins, `coins ${startCoins} -> ${coins()}`);
  // 中等: a parent's pick in 家長.
  // (the same button as in 家長 → 設定 → 題目難度 → 學英文)
  const chip = doc.createElement("button");
  chip.dataset.act = "en-pick-level";
  chip.dataset.id = "2";
  doc.getElementById("app").appendChild(chip);
  tap(chip);
  check(meta().englishLevelPick === 2, "a parent picks 中等");
  click('[data-act="english"]');
  await sleep(50);
  check(/中等/.test(q('[data-screen="english"] .whisper').textContent), "the 學英文 page shows 中等");
  click('[data-act="en-open"]');
  check(await until(() => !!step() && step() !== "meet"), "中等 goes straight to the questions");
  const mid = await playRound({});
  check(mid.includes("say") && mid.filter((kind) => kind !== "say").length >= 3, `中等 mixes the questions (${mid.join(", ")})`);
  // The next round: numbers, as letters and numbers take turns (TY: 學英文 加上數字1-10的英文).
  check(meta().englishNext === "letters", "letters, then numbers, then letters again");
  click('[data-act="english"]');
  await sleep(50);
  check(doc.querySelectorAll(".en-mini-num").length === 10, "the 學英文 page has a card for each number 1–10");
  click('[data-act="en-open"]');
  check(await until(() => !!step()), "the next round starts");
  const third = await playRound({});
  check(third.includes("say"), `third round (${third.join(", ")})`);
  check((meta().englishKnown || []).some((sym) => /^[0-9]+$/.test(sym)), "numbers said alone are kept");
  const missing = spoken.filter((line) => !manifest.byText[line]);
  check(!missing.length, `every line is recorded${missing.length ? `: ${missing.slice(0, 5).join(" | ")}` : ""}`);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
