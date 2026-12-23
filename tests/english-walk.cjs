// Walk through a 學英文 round in a simulated phone (jsdom): the purple 學英文 button on the home
// screen, three letter cards heard, tapped (a wrong tap first) and said after Jenny (en-US),
// the cards met kept, and the next round taking the fruits.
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

(async () => {
  await sleep(200);
  click(`[data-act="use-profile"][data-id="${kid}"]`);
  await sleep(100);
  check(!!q('.home-learn > .home-cta') && !!q('.home-learn [data-act="zhuyin"]') && !!q('.home-learn [data-act="english"] .ico-abc'), "home: 說話練習, 認識注音 and 學英文 (ABC blocks) two to a row");
  click('[data-act="english"]');
  check(!!q('[data-screen="english"] [data-act="en-open"]'), "the 學英文 screen has a big 開始");
  const minis = [...doc.querySelectorAll('[data-screen="english"] .en-mini')];
  check(minis.filter((b) => b.dataset.deck === "letters").length === 26 && minis.every((b) => b.querySelector("img")), "26 letter cards (and the fruits), each with its picture");
  q('.en-mini[data-deck="letters"][data-key="Z"]').dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  check(!!q(".en-look .en-big .en-letter") && q(".en-look .en-big img").getAttribute("src") === "img/zhuyin/zebra.webp", "a tap on Z opens its big card");
  check(await until(() => spoken.includes("en:Z is for zebra.")), "Jenny: Z is for zebra.");
  click('[data-act="en-look-close"]');
  check(!q(".en-look"), "關起來 closes it");
  check(await until(() => spoken.includes("我們來學英文！準備好了，就按開始。")), "the pet says its recorded line");
  const startCoins = coins();
  click('[data-act="en-open"]');
  // Three letter cards, heard one after another (A, B, C on the first round).
  for (const letter of ["A", "B", "C"]) {
    check(await until(() => step() === "meet" && q(".en-big .en-letter") && q(".en-big .en-letter").textContent.startsWith(letter)), `meet ${letter}`);
    check(await until(() => spoken.includes(`en:${letter} is for ${w.BOBO.english.item("letters", letter).word}.`)), `Jenny: ${letter} is for …`);
  }
  check(await until(() => step() === "find", 15000), "then 聽英文，點字卡");
  check(spoken.includes("聽一聽，是哪一張？"), "the pet says 聽一聽，是哪一張？");
  // A wrong tap first, then a second wrong tap shows where the card is.
  const findKey = () => {
    const words = spoken.filter((line) => /^en:[A-Z]$/.test(line));
    return words[words.length - 1].slice(3);
  };
  for (let i = 0; i < 3; i += 1) {
    check(await until(() => step() === "find" && !q(".en-pick.ok")), `find ${i + 1}`);
    await sleep(60);
    const key = findKey();
    const cards = [...doc.querySelectorAll(".en-pick")];
    check(cards.length === 3 && cards.every((card) => !card.querySelector("img")), "three letter cards, letters only");
    if (i === 0) {
      cards.find((card) => card.dataset.key !== key).dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
      await sleep(40);
      check(spoken.includes("再聽一次，找找看。"), "a wrong tap: 再聽一次，找找看。");
      [...doc.querySelectorAll(".en-pick")].find((card) => card.dataset.key !== key && !card.classList.contains("miss"))?.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
      await sleep(40);
      check(!!q(`.en-pick.hinted[data-key="${key}"]`), "a second wrong tap shows the card");
    }
    q(`.en-pick[data-key="${key}"]`).dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    check(await until(() => !!q(".en-pick.ok")), `tapped ${key}`);
  }
  check(await until(() => step() === "say", 15000), "then 跟著說英文");
  check(spoken.includes("換你說。跟著說英文。"), "the pet says 換你說。跟著說英文。");
  const sayKey = () => q(".en-big .en-letter").textContent.slice(0, 1);
  // 1st: said right away. 2nd: missed twice, the effort line. 3rd: right after one miss.
  let k = sayKey();
  answer = () => ({ A: "hey", B: "bee", C: "see" })[k];
  check(await until(() => q(".en-big.ok"), 15000), `said ${k} (heard as a sound-alike) counts`);
  check(langs.every((lang) => lang === "en-US"), "the microphone listens in en-US");
  check(await until(() => step() === "say" && sayKey() !== k && !q(".en-big.ok"), 15000), "next card");
  k = sayKey();
  answer = () => "banana";
  check(await until(() => spoken.includes("你很努力囉！我們看下一個。"), 20000), "two misses: 你很努力囉！我們看下一個。");
  check(await until(() => step() === "say" && sayKey() !== k, 15000), "goes on by itself");
  k = sayKey();
  let calls = 0;
  answer = () => { calls += 1; return calls === 1 ? "um" : k.toLowerCase(); };
  check(await until(() => spoken.includes("再說一次。"), 15000), "a miss: 再說一次。 and Jenny again");
  check(await until(() => q('[data-phase="done"]'), 20000), "the round ends");
  check(spoken.includes("這一組英文學會了！你好棒！"), "done line");
  const m = meta().english || {};
  check(JSON.stringify(m.letters) === JSON.stringify(["A", "B", "C"]) && m.next === "fruits", `A, B, C kept; fruits next (${JSON.stringify(m)})`);
  check(coins() > startCoins, `coins ${startCoins} -> ${coins()}`);
  const missing = spoken.filter((line) => line.startsWith("en:") && !manifest.byText[line]);
  check(!missing.length, "every English line is recorded");
  click('[data-act="en-open"]');
  check(await until(() => step() === "meet" && q(".en-big img") && q(".en-big img").getAttribute("src") === "img/zhuyin/apple.webp"), "next round: fruits, apple first");
  check(!q(".en-big .en-letter"), "a fruit card is its picture");
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
