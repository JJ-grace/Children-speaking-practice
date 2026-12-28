// 收藏 without the sticker book (TY, 2026-12-28: 「貼紙拿掉」) in a simulated phone (jsdom): a phone that
// has stickers waiting shows none of it and keeps its saved lists. Every line has a recording.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH).
// Run: node tests/collection-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");

const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));

const kid = "k1abc-xyz123";
const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const spoken = [];
const missing = [];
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
w.localStorage.setItem(`bobo.meta.v1.${kid}`, JSON.stringify({ helloSeen: true, petChosen: true, petId: "cat" }));
w.localStorage.setItem(`bobo.rewards.v1.${kid}`, JSON.stringify({ coins: 0, coinsEarned: 0, xp: 300, stickers: ["apple", "cat"], stuck: ["apple"], capsules: ["st-bao", "cap-beret"], ownedOutfits: ["scarf", "hat", "bow", "cape", "w-straw", "w-round", "w-bell"] }));
for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
const origOnMissing = w.BOBO.speech.onMissingClip;
w.BOBO.speech.onMissingClip = (fn) => origOnMissing((chunks) => { missing.push(...chunks); if (fn) fn(chunks); });

const doc = w.document;
const lines = w.BOBO.pets.lines;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const screen = () => doc.getElementById("app").textContent.replace(/\s+/g, " ");
const q = (sel) => doc.querySelector(sel);
function click(sel) {
  const el = typeof sel === "string" ? q(sel) : sel;
  if (!el) throw new Error(`no ${sel}. Screen: ${screen().slice(0, 300)}`);
  el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
}
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }
async function until(fn, ms = 8000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(20); }
  return false;
}
const rewards = () => JSON.parse(w.localStorage.getItem(`bobo.rewards.v1.${kid}`));

const shot = (name) => { if (process.env.SHOTS) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); fs.writeFileSync(path.join(process.env.SHOTS, `${name}.html`), doc.documentElement.outerHTML); } };

(async () => {
  await sleep(200);
  if (!q('[data-screen="home"]')) throw new Error("one child should open straight into home");
  check(!/貼紙/.test(doc.body.innerHTML) && !q(".tile-badge"), "home: no count for stickers that wait from before");
  shot("home");

  click('[data-act="collection"]');
  check(await until(() => q(".coll-panel-pets .guide")), "收藏 opens on the pets");
  check(doc.querySelectorAll(".coll-tab").length === 3 && !!q(".coll-tab-pets .coll-face") && !!q(".coll-tab-dress .ico-hat") && !!q(".coll-tab-toys .coll-toy"), "three tabs: the friend's face, a hat and a toy");
  check(await until(() => spoken.includes(lines.collPets)), "「這是寵物圖鑑。」");
  shot("coll-pets");
  click('[data-act="coll-tab"][data-id="dress"]');
  check(await until(() => doc.querySelectorAll(".coll-panel-dress .dress-thing").length === 7), "the hat tab shows the clothes");
  check(await until(() => spoken.includes(lines.collDress)), "「這裡有帽子和衣服。按一下，就穿上去。」");
  check(!/貼紙/.test(doc.body.innerHTML), "no sticker anywhere, though this phone has one from the 扭蛋");
  shot("coll-dress");

  check(JSON.stringify(rewards().stickers) === '["apple","cat"]' && JSON.stringify(rewards().stuck) === '["apple"]' && rewards().capsules.includes("st-bao"), "the saved stickers of before are untouched");

  check(missing.length === 0, `every line has a recording${missing.length ? `: ${missing.join(" / ")}` : ""}`);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
