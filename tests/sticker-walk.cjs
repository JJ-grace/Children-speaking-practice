// Walk through the 貼紙本 and the three 收藏 tabs in a simulated phone (jsdom): earned stickers
// wait with a count on the 收藏 tile, the child sticks them one tap at a time, a full page makes
// the friend dance and gives 20 coins, the next page opens. Every line has a recording.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH).
// Run: node tests/sticker-walk.cjs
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
w.localStorage.setItem(`bobo.rewards.v1.${kid}`, JSON.stringify({ coins: 0, coinsEarned: 0, stickers: ["apple", "pineapple", "banana", "melon", "grape", "berry", "cat"], stuck: ["apple", "pineapple", "banana"] }));
for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
const origOnMissing = w.BOBO.speech.onMissingClip;
w.BOBO.speech.onMissingClip = (fn) => origOnMissing((chunks) => { missing.push(...chunks); if (fn) fn(chunks); });

const doc = w.document;
const book = w.BOBO.stickerBook;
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

(async () => {
  await sleep(200);
  // One child: the app opens straight into that child's home (TY, 2026-12-23).
  if (!w.document.querySelector('[data-screen="home"]')) throw new Error("one child should open straight into home");
  await sleep(100);
  const badge = q('[data-act="collection"] .tile-badge');
  check(badge && badge.textContent === "4", "the 收藏 tile shows 4: stickers waiting to be stuck");

  click('[data-act="collection"]');
  check(await until(() => q(".coll-panel-stickers")), "with stickers waiting, 收藏 opens on the 貼紙 tab");
  check(doc.querySelectorAll(".coll-tab").length === 3 && !!q(".coll-tab-pets .coll-face") && !!q(".coll-tab-dress .ico-hat") && !!q(".coll-tab-stickers .ico-sticker"), "three tabs: the friend's face, a hat, a sticker");
  check(q(".coll-tab.on").classList.contains("coll-tab-stickers"), "the 貼紙 tab is the open, bigger one");
  check(await until(() => spoken.includes(book.lines.fresh)), "「有新貼紙！按一下，貼上去。」");
  check(doc.querySelectorAll(".book-page .book-spot").length === 6 && !!q(".book-page svg.book-scene"), "page 1 is a picture with six places");
  check(doc.querySelectorAll(".book-spot.on").length === 3, "the three stuck before show on the picture");
  check(!!q('.book-spot.target[data-act="stick"]') && !!q('.book-tray[data-act="stick"]'), "the next sticker glows on its place and waits in the tray");
  check(q(".book-tray b").textContent === "🍇", "the tray holds 葡萄, the next one on this page");

  click(".book-tray");
  check(await until(() => spoken.includes(book.lines.stuck)), "tapping it: 「貼上去了！」");
  check(doc.querySelectorAll(".book-spot.on").length === 4 && !!q(".book-spot.pop"), "葡萄 pops onto the picture");
  click(".book-spot.target");
  check(doc.querySelectorAll(".book-spot.on").length === 5, "tapping the glowing place works too");
  check(!q(".page-done"), "no prize before the page is full");
  click(".book-tray");
  check(await until(() => q(".page-done")), "the sixth fills the page: the friend dances");
  check(rewards().coins === 20 && rewards().stickerPages.includes("fruit"), "and gives 20 coins once");
  check(await until(() => spoken.includes(book.lines.pageDone)), "「這一頁貼滿了！給你二十個金幣。」");
  check(!!q('.page-done [data-act="book-next"] .ico-next'), "a big arrow button, no words needed");

  click('[data-act="book-next"]');
  check(await until(() => !q(".page-done") && /池塘邊/.test(q(".book-page").getAttribute("aria-label"))), "the arrow turns to page 2, 池塘邊");
  check(await until(() => spoken.includes(book.lines.nextPage)), "「翻到下一頁，有新的圖。」");
  check(!!q(".book-tray") && q(".book-tray b").textContent === "🐱", "小貓 waits for page 2");
  click(".book-tray");
  check(!q(".book-tray") && /做完小任務/.test(screen()), "nothing left to stick: a note says small tasks give stickers");
  click('.book-arrow[data-id="2"]');
  check(await until(() => spoken.includes(book.lines.pageShut)) && /池塘邊/.test(q(".book-page").getAttribute("aria-label")), "page 3 is still shut: 「這一頁還沒打開。先把前面貼滿。」");
  click('.book-arrow[data-id="0"]');
  check(/果園/.test(q(".book-page").getAttribute("aria-label")) && doc.querySelectorAll(".book-spot.on").length === 6, "＜ goes back to the full 果園");

  click('[data-act="coll-tab"][data-id="pets"]');
  check(await until(() => q(".coll-panel-pets .pet-album")), "the face tab shows the 寵物圖鑑");
  check(await until(() => spoken.includes(book.lines.pets)), "「這是寵物圖鑑。」");
  click('[data-act="coll-tab"][data-id="dress"]');
  check(await until(() => q(".coll-panel-dress .collect-grid")) && doc.querySelectorAll(".coll-panel-dress .collect").length === 14, "the hat tab: 4 clothes + 6 hats, then 4 decorations");
  check(await until(() => spoken.includes(book.lines.dress)), "「這裡有帽子、衣服和布置。按一下，就可以換。」");

  click('[data-act="home"]');
  await until(() => q('[data-screen="home"]'));
  check(!q('[data-act="collection"] .tile-badge'), "with nothing waiting, the 收藏 tile has no count");

  check(missing.length === 0, `every line has a recording${missing.length ? `: ${missing.join(" / ")}` : ""}`);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
