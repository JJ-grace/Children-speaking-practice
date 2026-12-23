// 學台語 keeps what a child has met across a reload (TY, 2026-12-24: 「有記錄台語玩過的紀錄嗎
// 我重新整理後，題目又都重複了」). Boots the app in a simulated phone (jsdom), hears the first
// card of a round, reloads mid-round, and checks the next round starts on new cards.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/taigi-reload.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = process.argv[2] || path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const kid = "k1abc-tw0002";
const metaKey = `bobo.meta.v1.${kid}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

// One page load, with the phone's storage as it was.
function boot(storage) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.fetch = async (url) => (String(url).includes("manifest.json")
    ? { ok: true, status: 200, json: async () => manifest }
    : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = function play() { setTimeout(() => this.dispatchEvent(new w.Event("ended")), 5); return Promise.resolve(); };
  w.HTMLMediaElement.prototype.pause = () => {};
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => console.log("[page error]", ...a);
  Object.keys(storage).forEach((key) => w.localStorage.setItem(key, storage[key]));
  for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
  w.BOBO.speech.recognitionSupported = () => true;
  w.BOBO.speech.listen = () => new Promise(() => {});
  const q = (sel) => w.document.querySelector(sel);
  const click = (sel) => q(sel).dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  const bigKey = () => { const img = q(".tw-card.en-big img"); const pic = img && img.getAttribute("src").replace(/^img\/zhuyin\/|\.webp$/g, ""); const e = w.BOBO.taigi.FRUITS.find((r) => r.pic === pic); return e ? e.key : ""; };
  const snapshot = () => { const out = {}; for (let i = 0; i < w.localStorage.length; i += 1) { const k = w.localStorage.key(i); out[k] = w.localStorage.getItem(k); } return out; };
  const meta = () => JSON.parse(w.localStorage.getItem(metaKey) || "{}");
  return { w, q, click, bigKey, snapshot, meta };
}
async function until(fn, ms = 8000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(20); }
  return false;
}

(async () => {
  let page = boot({
    "bobo.profiles.v1": JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    [metaKey]: JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo" }),
  });
  await sleep(50);
  page.click('[data-act="taigi"]');
  page.click('[data-act="tw-open"]');
  check(await until(() => page.bigKey() === "弓蕉"), "first round starts on 弓蕉");
  check(await until(() => JSON.stringify((page.meta().taigi || {}).fruits) === JSON.stringify(["弓蕉"])), `弓蕉 is saved as soon as it is shown (${JSON.stringify(page.meta().taigi)})`);
  check(await until(() => page.bigKey() === "蘋果"), "then 蘋果");
  const saved = page.snapshot();


  // Reload in the middle of the round.
  page = boot(saved);
  await sleep(50);
  const kept = page.w.BOBO.taigi.cleanProgress(JSON.parse(saved[metaKey]).taigi);
  check(JSON.stringify(kept.fruits) === JSON.stringify(["弓蕉", "蘋果"]), `the record survives the reload (${JSON.stringify(kept.fruits)})`);
  page.click('[data-act="taigi"]');
  page.click('[data-act="tw-open"]');
  check(await until(() => page.bigKey() === "西瓜"), `after the reload the round starts on a new card, 西瓜 (${page.bigKey()})`);
  // Something else saving the child's settings must not drop the 台語 record.
  page.w.BOBO.store && page.w.BOBO.store.saveMeta && page.w.BOBO.store.saveMeta(page.w.BOBO.store.loadMeta());
  check((page.meta().taigi || {}).fruits.includes("弓蕉"), "loading and saving the child's settings keeps it");

  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
