// Walk through a 學台語 round in a simulated phone (jsdom): the blue 學台語 button (a smiling Taiwan island)
// beside 學英文 on the home screen, three fruit cards heard (MOE dictionary recordings),
// tapped (a wrong tap first) and said after the recording. iPhone cannot understand 台語,
// so anything said counts; silence twice goes on with the effort line.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/taigi-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const answerGate = require("./parent-gate.cjs");
const repo = process.argv[2] || path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));

const kid = "k1abc-tw0001";
const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const spoken = [];
const volumes = {};
// The list of recordings arrives only when the walk says so (a tap before it is in must wait).
let manifestHere;
const manifestGate = new Promise((resolve) => { manifestHere = resolve; });
w.fetch = async (url) => (String(url).includes("manifest.json")
  ? { ok: true, status: 200, json: async () => { await manifestGate; return manifest; } }
  : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
w.HTMLMediaElement.prototype.play = function play() {
  const src = this.src || "";
  const text = Object.keys(manifest.byText).find((key) => src.endsWith(manifest.byText[key]));
  if (text) { spoken.push(text); volumes[text] = this.volume; }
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
w.BOBO.taigiGames.pick = () => ""; // the usual rounds; the games: tests/market-walk.cjs, tests/taigi-tower-walk.cjs
let answer = () => ({ ok: true, transcript: "講" });
w.BOBO.speech.recognitionSupported = () => true;
w.BOBO.speech.listen = () => new Promise((resolve) => setTimeout(() => resolve(answer()), 30));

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
const play = () => q('[data-screen="taigi-play"]');
const step = () => (play() ? play().dataset.step : "");
const meta = () => JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`) || "{}");
const coins = () => JSON.parse(w.localStorage.getItem(`bobo.rewards.v1.${kid}`) || "{}").coins || 0;
const bigKey = () => { const img = q(".tw-card.en-big img"); const pic = img && img.getAttribute("src").replace(/^img\/zhuyin\/|\.webp$/g, ""); const e = w.BOBO.taigi.FRUITS.find((r) => r.pic === pic); return e ? e.key : ""; };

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
  const learn = [...doc.querySelectorAll(".home-learn > button")].map((b) => b.dataset.act);
  check(learn.length === 6 && learn[5] === "taigi", `home: six buttons, 學台語 last (${learn.join(", ")})`);
  check(!!q('.home-tw .ico-taigi') && !q('.home-tw img'), "學台語 shows the smiling Taiwan island, not 阿公 (TY: 台語是老人不太對吧)");
  check(q('.home-learn > .home-cta b').textContent === "說話練習", "the first button says 說話練習");
  // TY, 2026-12-24: 「按了單元鈕後，台語不需要這頁，可以直接開始」
  const startCoins = coins();
  click('[data-act="taigi"]');
  check(!!play() && step() === "meet" && !q('[data-screen="taigi"]'), "the home button goes straight into the first card, no page in between");
  await sleep(150);
  check(spoken.length === 0, "the list of recordings is not in yet: nothing is skipped in silence");
  manifestHere();
  for (const key of ["弓蕉", "蘋果", "西瓜"]) {
    check(await until(() => step() === "meet" && bigKey() === key), `meet ${key}`);
    check(await until(() => spoken.filter((l) => l === `tw:${key}`).length >= 2), `${key} said twice`);
  }
  check(spoken[0] === "學台語，" && spoken[1].startsWith("tw:"), `after the button's name, the first thing heard is the 台語 (${spoken.slice(0, 2).join(" ")})`);
  check(await until(() => step() === "find", 15000), "then 聽台語，點圖片");
  const lastWord = () => { const words = spoken.filter((l) => l.startsWith("tw:")); return words[words.length - 1].slice(3); };
  for (let i = 0; i < 3; i += 1) {
    check(await until(() => step() === "find" && !q(".tw-pick.ok")), `find ${i + 1}`);
    await sleep(60);
    const key = lastWord();
    const cards = [...doc.querySelectorAll(".tw-pick")];
    check(cards.length === 3 && cards.every((card) => card.querySelector("img")), "three pictures");
    if (i === 0) {
      cards.find((card) => card.dataset.key !== key).dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
      await sleep(40);
      check(spoken.includes("再聽一次，找找看。"), "a wrong tap: 再聽一次，找找看。");
      [...doc.querySelectorAll(".tw-pick")].find((card) => card.dataset.key !== key && !card.classList.contains("miss"))?.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
      await sleep(40);
      check(!!q(`.tw-pick.hinted[data-key="${key}"]`), "a second wrong tap shows the picture");
    }
    q(`.tw-pick[data-key="${key}"]`).dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    check(await until(() => !!q(".tw-pick.ok")), `tapped ${key}`);
  }
  check(await until(() => step() === "say", 15000), "then 跟著說台語");
  check(spoken.includes("換你說！"), "the pet says 換你說！");
  // 1st: says something (the phone writes Mandarin-ish words). 2nd: silence twice. 3rd: a
  // voice the phone could not write ("no-match") after one silence.
  let k = bigKey();
  answer = () => ({ ok: true, transcript: "金咒" });
  check(await until(() => q(".en-big.ok"), 15000), `said ${k}: anything heard counts`);
  check(await until(() => step() === "say" && bigKey() !== k && !q(".en-big.ok"), 15000), "next card");
  k = bigKey();
  answer = () => ({ ok: false, reason: "no-speech" });
  check(await until(() => spoken.includes("你很努力喔，我們看下一個！"), 20000), "silence twice: 你很努力喔，我們看下一個！");
  check(await until(() => step() === "say" && bigKey() !== k, 15000), "goes on by itself");
  let calls = 0;
  answer = () => { calls += 1; return calls === 1 ? { ok: false, reason: "no-speech" } : { ok: false, reason: "no-match" }; };
  check(await until(() => spoken.includes("再說一次。"), 15000), "silence: 再說一次。 and the 台語 again");
  check(await until(() => q('[data-phase="done"]'), 20000), "a voice the phone cannot write counts; the round ends");
  check(spoken.includes("你好棒，這一組台語練完了！"), "done line");
  const m = meta().taigi || {};
  check(JSON.stringify(m.fruits) === JSON.stringify(["弓蕉", "蘋果", "西瓜"]) && m.next === "animals" && Array.isArray(m.numbers), `three fruits kept; animals next (${JSON.stringify(m)})`);
  check(coins() > startCoins, `coins ${startCoins} -> ${coins()}`);
  const unrecorded = spoken.filter((line) => !manifest.byText[line]);
  check(!unrecorded.length, "every line played is recorded");
  click('[data-act="tw-open"]');
  check(await until(() => step() === "meet" && q(".en-big img") && q(".en-big img").getAttribute("src") === "img/zhuyin/dog.webp"), "next round: animals, 狗 first");
  check(await until(() => spoken[spoken.length - 1] && spoken[spoken.length - 1].startsWith("tw:")), "the next round starts with a 台語 word too");
  // Leaving midway goes home, and the button there starts another round.
  click('[data-act="home"]');
  check(!!q('[data-screen="home"]') && !play(), "回家 in the middle of a round goes to the home screen");
  const quiet = spoken.length;
  await sleep(200);
  check(spoken.length === quiet, "and nothing more is said");
  click('[data-act="taigi"]');
  check(step() === "meet" && q(".en-big img").getAttribute("src") !== "img/zhuyin/dog.webp", `the button starts on a card not shown yet (${q(".en-big img").getAttribute("src")})`);
  // The cards, from 家長.
  openCards("taigi");
  const minis = [...doc.querySelectorAll('[data-screen="taigi"] .tw-mini')];
  check(minis.length === 363 && minis.every((b) => b.querySelector('img[loading="lazy"]')), `363 cards in 35 decks, each with its picture, loaded as it scrolls in (${minis.length})`);
  check(minis.filter((b) => b.dataset.deck === "numbers").length === 10, "數字 1 to 10");
  check(!q('[data-screen="taigi"] [data-act="tw-open"]'), "no 開始 on the cards page");
  check(/教育部《臺灣台語常用詞辭典》/.test(screen()), "the page credits the MOE dictionary");
  click('.tw-mini[data-deck="family"][data-key="阿公"]');
  check(q(".tw-look .en-big img").getAttribute("src") === "img/zhuyin/grandpa.webp" && q(".tw-look .tw-word").firstChild.textContent === "爺爺" && q(".tw-look .tw-word small").textContent === "阿公 a-kong", "a tap on 阿公 opens its big card: 爺爺 big, 阿公 a-kong small");
  check(await until(() => spoken.includes("tw:阿公")), "the dictionary's 阿公 plays");
  check(volumes["tw:阿公"] === manifest.gain["audio/taigi/4508.mp3"] && volumes["tw:阿公"] < 1, `and plays quieter, at its own volume (${volumes["tw:阿公"]})`);
  click('[data-act="tw-look-close"]');
  check(!q(".tw-look"), "關起來 closes it");
  click('.tw-mini[data-deck="opposites"][data-key="大"]');
  check(await until(() => spoken.slice(-2).join() === "大大的。,tw:大"), "大: 大大的 in Chinese, then the 台語");
  click('[data-act="tw-look-close"]');
  click('.cards-back');
  check(!!q('[data-screen="parent"]'), "回家長 goes back to 家長");
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
