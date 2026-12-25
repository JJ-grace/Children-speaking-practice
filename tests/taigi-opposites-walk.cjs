// 相反詞 in a simulated phone (jsdom): two pairs side by side, each word lit as it is said (its
// Chinese, then the 台語 twice), asked only against each other by the 台語 alone, the Chinese as
// a hint after a wrong tap. Needs jsdom as taigi-walk.cjs. Run: node tests/taigi-opposites-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = process.argv[2] || path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));

const kid = "k1abc-tw0001";
const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const spoken = [];
const volumes = {};
w.fetch = async (url) => (String(url).includes("manifest.json")
  ? { ok: true, status: 200, json: async () => { return manifest; } }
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
w.localStorage.setItem(`bobo.meta.v1.${kid}`, JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo", taigi: { next: process.env.DECK || "opposites" } }));
for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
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

(async () => {
  await sleep(300);
  click('[data-act="taigi"]');
  const dump = (name) => { if (process.env.DUMP) fs.writeFileSync(path.join(process.env.DUMP, `${name}.html`), doc.getElementById("app").innerHTML); };
  for (const [key, line] of [["大", "大大的。"], ["細", "小小的。"], ["懸", "高高的。"], ["低", "低低的。"]]) {
    check(await until(() => step() === "meet" && q(`.tw-pair-one.on .tw-pick.lit`) && q(".tw-pair-one.on img").getAttribute("src") === `img/zhuyin/${w.BOBO.taigi.word(key).pic}.webp`), `${key}: lit, its other half beside it`);
    check(doc.querySelectorAll(".tw-pair .tw-pick").length === 2 && doc.querySelectorAll(".tw-pair .lit").length === 1, "two pictures, one lit");
    dump(`meet-${key}`);
    check(await until(() => spoken.slice(-3).join() === `${line},tw:${key},tw:${key}`), `${line} then ${key} twice`);
  }
  check(spoken.slice(0, 2).join() === "學台語，,大大的。", `after the button's name, the first thing heard is the first word (${spoken.slice(0, 2).join(" ")})`);
  for (let i = 0; i < 4; i += 1) {
    check(await until(() => step() === "find" && !q(".tw-pick.ok"), 15000), `question ${i + 1}`);
    await sleep(80);
    const key = spoken.filter((line) => line.startsWith("tw:")).pop().slice(3);
    const cards = [...doc.querySelectorAll(".tw-pick")];
    check(cards.map((c) => c.dataset.key).sort().join() === w.BOBO.taigi.pairOf(key).slice().sort().join(), `${key}: only its own pair to choose from`);
    if (i === 0) dump("find");
    if (i === 0) {
      const from = spoken.length;
      cards.find((c) => c.dataset.key !== key).dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
      check(await until(() => spoken.length >= from + 5), "a wrong tap is answered");
      check(spoken.slice(from).join() === ["答錯囉，沒關係。", "再聽一次，找找看。", `tw:${key}`, w.BOBO.taigi.word(key).say, `tw:${key}`].join(), `the Chinese as a hint: ${spoken.slice(from).join(" ")}`);
    }
    q(`.tw-pick[data-key="${key}"]`).dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    check(await until(() => !!q(".tw-pick.ok")), `tapped ${key}`);
  }
  check(await until(() => step() === "say", 15000), "then 跟著說台語");
  dump("say");
  check(await until(() => q('[data-phase="done"]'), 40000), "the round ends");
  dump("done");
  check((meta().taigi.opposites || []).join("") === "大細懸低" && meta().taigi.next === "feels", `kept: ${meta().taigi.opposites}; next ${meta().taigi.next}`);
  check(!spoken.some((line) => !manifest.byText[line]), "every line played is recorded");
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
