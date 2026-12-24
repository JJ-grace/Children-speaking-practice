// 餵寵物 in a simulated phone (TY, 2026-12-24, 做法 1 野餐墊): one tap, many quick taps, an empty
// basket, and going away in the middle of eating.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/feed-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

const kid = "k1abc-xyz123";
function phone(rewards) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  w.HTMLMediaElement.prototype.pause = () => {};
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.localStorage.setItem("bobo.profiles.v1", JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小安", avatar: "🍊", color: "#F4A261" }] }));
  w.localStorage.setItem(`bobo.meta.v1.${kid}`, JSON.stringify({ helloSeen: true, petId: "rabbit", petChosen: true }));
  w.localStorage.setItem(`bobo.rewards.v1.${kid}`, JSON.stringify(rewards));
  const spoken = [];
  for (const src of scripts) {
    w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
    if (src === "js/speech.js") w.BOBO.speech.speak = (text) => { spoken.push(text); return Promise.resolve(true); };
  }
  const doc = w.document;
  const tap = (sel) => {
    const el = doc.querySelector(sel);
    if (!el) throw new Error(`no ${sel}`);
    el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  };
  return {
    doc, spoken, tap,
    saved: () => JSON.parse(w.localStorage.getItem(`bobo.rewards.v1.${kid}`)),
    hearts: () => doc.querySelectorAll(".hearts .on").length,
    screen: () => (doc.querySelector("[data-screen]") || { dataset: {} }).dataset.screen,
    mood: () => doc.querySelector(".bobo-wrap .pet-art").dataset.mood,
    plate: (id) => doc.querySelector(`.plate[data-id="${id}"]`),
  };
}

async function oneTap() {
  const p = phone({ basket: { apple: 2, bun: 1 }, fullness: 1 });
  await sleep(150);
  p.tap(".feed-badge");
  check(p.screen() === "nest", "the apple button opens the feeding page");
  check(p.doc.querySelectorAll(".plate").length === 8, "all 8 foods have a place");
  check(!p.doc.querySelector(".room-btn, .food-row"), "no room buttons on this page");
  const page = p.doc.querySelector('[data-screen="nest"]');
  const before = p.spoken.length;
  p.tap('.plate[data-id="apple"]');
  check(p.plate("apple").querySelector("b").textContent === "1", "the count goes down at once");
  check(p.spoken[before] === "蘋果", "the food's name is said at once");
  await sleep(480);
  check(!!p.doc.querySelector('.food-bite img[src*="apple"]'), "the friend bites the food that was tapped");
  await sleep(850);
  check(p.hearts() === 2 && p.mood() === "jump", `one more heart and a jump (${p.hearts()}, ${p.mood()})`);
  check(p.spoken[before + 1] === "好好吃。", `then 好好吃 (${p.spoken.slice(before).join("|")})`);
  await sleep(1400);
  check(p.mood() === "happy" && !p.doc.querySelector(".food-bite, .food-fly"), "back to waiting, nothing left over");
  check(page.isConnected, "the page was never drawn again");
  const said = p.spoken.length;
  p.tap('.plate[data-id="mango"]');
  await sleep(100);
  check(p.spoken.length === said && p.plate("mango").classList.contains("shake"), "a food that is gone only shakes");
}

async function quickTaps() {
  const p = phone({ basket: { apple: 3, bun: 2, melon: 1 }, fullness: 0 });
  await sleep(150);
  p.tap(".feed-badge");
  const before = p.spoken.length;
  for (const id of ["apple", "bun", "apple", "apple", "apple", "bun"]) { p.tap(`.plate[data-id="${id}"]`); await sleep(40); }
  check(JSON.stringify(p.saved().basket) === JSON.stringify({ melon: 1 }), `five quick taps are all counted and saved, a sixth on an empty plate is not (${JSON.stringify(p.saved().basket)})`);
  check(p.saved().care === 5, "care counts five");
  await sleep(3200);
  check(p.hearts() === 3, "three hearts: full");
  const lines = p.spoken.slice(before);
  check(lines.filter((t) => t === "吃飽了，好開心。").length === 1 && !lines.includes("好好吃。"), `吃飽了 is said once, at the end (${lines.join("|")})`);
  p.tap('.plate[data-id="melon"]');
  await sleep(300);
  check(!p.doc.querySelector(".food-earn"), "no button under a finger that is still tapping");
  await sleep(2700);
  const earn = p.doc.querySelector(".food-earn");
  check(!!earn && !!earn.querySelector("svg") && !!earn.querySelector("img"), "an empty basket shows star → apple");
  p.tap('[data-act="home"]');
  p.tap(".feed-badge");
  check(p.hearts() === 0 && p.spoken[p.spoken.length - 1] === "想吃水果。", "the next visit starts the hearts again");
  p.tap(".food-earn");
  await sleep(50);
  check(p.screen() !== "nest" && p.screen() !== "home", `star → apple starts the small tasks (${p.screen()})`);
}

async function leaveMidway() {
  const p = phone({ basket: { apple: 3 }, fullness: 0 });
  await sleep(150);
  p.tap(".pet-stage");
  await sleep(600);
  check(p.screen() === "nest", "tapping the friend opens the page too");
  p.tap('.plate[data-id="apple"]');
  p.tap('.plate[data-id="apple"]');
  await sleep(420);
  p.tap('[data-act="home"]');
  const said = p.spoken.length;
  await sleep(1800);
  check(p.screen() === "home" && p.spoken.length === said, "nothing is said after going home");
  p.tap(".feed-badge");
  check(p.hearts() === 2 && p.plate("apple").querySelector("b").textContent === "1", "both foods counted");
  p.tap('.plate[data-id="apple"]');
  await sleep(1300);
  check(p.hearts() === 3, "feeding works again after coming back");
}

(async () => {
  await Promise.all([oneTap(), quickTaps(), leaveMidway()]);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.error(err); process.exit(1); });
