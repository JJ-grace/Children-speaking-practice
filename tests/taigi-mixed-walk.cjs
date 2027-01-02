// Walk through 學台語's levels in a simulated phone (jsdom): a second good 簡單 round moves
// 自動 up to 中等, whose rounds mix every group; then a parent picks 困難 in 家長 (four
// pictures, words met before asked straight away). Nothing met before is lost.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/taigi-mixed-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = process.argv[2] || path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));

const kid = "k1abc-tw0002";
const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const spoken = [];
const volumes = {};
w.fetch = async (url) => (String(url).includes("manifest.json")
  ? { ok: true, status: 200, json: async () => manifest }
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
w.localStorage.setItem(`bobo.meta.v1.${kid}`, JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo", taigi: { next: "animals", fruits: ["弓蕉", "蘋果", "西瓜"] }, taigiRounds: [{ level: 1, right: 3, total: 3 }] }));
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

const tap = (el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
const T = () => w.BOBO.taigi;
const metCount = () => { const p = T().cleanProgress(meta().taigi); return T().DECK_ORDER.reduce((sum, deck) => sum + p[deck].length, 0); };

// Plays a round, every tap right the first time. Returns the words asked and the pictures shown.
async function playRound() {
  const out = { met: [], found: [], cards: [], kinds: [] };
  let at = "";
  for (let guard = 0; guard < 1600; guard += 1) {
    if (q('[data-screen="taigi-play"][data-phase="done"]')) return out;
    const now = String(doc.querySelectorAll(".dots .on").length);
    if (step() && now !== at) {
      at = now;
      // Long enough for the lead and the word to be said, so the last word is this step's.
      await sleep(250);
      const key = spoken.filter((l) => l.startsWith("tw:")).pop().slice(3);
      out.kinds.push(step());
      if (step() === "meet") out.met.push(key);
      if (step() === "find") {
        const cards = [...doc.querySelectorAll(".tw-pick")];
        out.found.push(key);
        out.cards.push(cards.length);
        tap(cards.find((c) => c.dataset.key === key));
      }
    }
    await sleep(20);
  }
  throw new Error(`the round did not end. Screen: ${screen().slice(0, 200)}`);
}

(async () => {
  await sleep(300);
  check(!meta().taigiLevelPick, "學台語 starts at 自動");
  click('[data-act="taigi"]');
  const easy = await playRound();
  check(easy.found.slice().sort().join() === ["狗", "貓", "雞"].sort().join(), `簡單: one group (${easy.found.join(", ")})`);
  check(meta().taigiAuto === 2, `two good rounds: 自動 is at 中等 (${meta().taigiAuto})`);
  check(meta().taigi.next === "family", "簡單's next group is 家人");
  const before = metCount();
  spoken.length = 0;
  click('[data-act="tw-open"]');
  const mid = await playRound();
  check(!/混著玩|我們來/.test(spoken[0]), `中等 starts with its first word, no opening line (${spoken[0]})`);
  const decks = new Set(mid.found.map((key) => T().word(key).deck));
  check(decks.size === 3, `中等: three groups in one round (${mid.found.map((key) => `${T().word(key).zh}/${T().DECKS[T().word(key).deck].name}`).join(", ")})`);
  check(mid.met.length === 3 && mid.cards.every((n, i) => n === (T().pairOf(mid.found[i]) ? 2 : 3)), `all three shown first, 3 pictures (${mid.cards.join()})`);
  check(!mid.found.some((key) => easy.found.includes(key)), "not the words of the round before");
  check(spoken.includes("你好棒，這一輪台語練完了！"), "a mixed round has its own last line");
  check(doc.querySelectorAll(".tw-done-cards img").length === 3, "three pictures at the end");
  check(metCount() === before + 2 && meta().taigi.next === "family", `2 new words kept in their groups (${before} -> ${metCount()}); 簡單's turn did not move`);
  // 困難: a parent's pick.
  const chip = doc.createElement("button");
  chip.dataset.act = "tw-pick-level";
  chip.dataset.id = "3";
  doc.getElementById("app").appendChild(chip);
  tap(chip);
  check(meta().taigiLevelPick === 3, "a parent picks 困難");
  click('[data-act="home"]');
  // Of the eight words met, five were played in the last two rounds, so they wait and only 水果 is
  // left to review: two new words and one of 水果.
  const known = [].concat(...T().DECK_ORDER.map((deck) => meta().taigi[deck] || []));
  click('[data-act="taigi"]');
  const hard = await playRound();
  const back = hard.found.filter((key) => known.includes(key));
  check(hard.found.length === 3 && hard.met.length === 3 - back.length && hard.met.every((key) => !known.includes(key)),
    `困難: only the new words are shown first (${hard.met.join()}), three are asked (${hard.found.join()})`);
  check(back.length === 1 && ["弓蕉", "蘋果", "西瓜"].includes(back[0]) && !mid.found.concat(easy.found).includes(back[0]), `the word that comes back is not one just played (${back.join()})`);
  check(hard.cards.every((n, i) => n === (T().pairOf(hard.found[i]) ? 2 : 4)), `困難 has 4 pictures (${hard.cards.join()})`);
  check(["弓蕉", "蘋果", "西瓜"].every((key) => meta().taigi.fruits.includes(key)) && metCount() === before + 4, "nothing met before is lost");
  const unrecorded = spoken.filter((line) => !manifest.byText[line]);
  check(!unrecorded.length, "every line played is recorded");
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
