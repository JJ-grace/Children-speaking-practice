// Walk through one 認識注音 lesson in a simulated phone (jsdom).
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/zhuyin-walk.cjs
// The phone has no microphone here: speech.listen is replaced by one that "hears" the
// answer the walk picks for the symbol on screen.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = process.argv[2] || path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));

const kid = "k1abc-xyz123";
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
const SOUNDS = { ㄅ: "播", ㄆ: "坡", ㄇ: "摸", ㄈ: "佛" };
let answer = () => "";
let listens = 0;
w.BOBO.speech.recognitionSupported = () => true;
w.BOBO.speech.listen = () => new Promise((resolve) => {
  listens += 1;
  setTimeout(() => resolve({ ok: true, transcript: answer() }), 30);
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
async function until(fn, ms = 6000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(20); }
  return false;
}
const stepType = () => (q('[data-screen="zhuyin-play"]') || {}).dataset?.step;
const phase = () => (q('[data-screen="zhuyin-play"]') || {}).dataset?.phase;
const bigSym = () => (q(".zy-big") || {}).textContent;

(async () => {
  await sleep(200);
  click(`[data-act="use-profile"][data-id="${kid}"]`);
  await sleep(100);
  check(!!q('.home-zy[data-act="zhuyin"]'), "home has its own 認識注音 button");
  check(!q('.home-tiles [data-act="zhuyin"]'), "認識注音 is not one of the small tiles");
  check(doc.querySelectorAll(".home-tiles .tile").length === 5, "home keeps five tiles (two wide, three small)");
  click('.home-zy[data-act="zhuyin"]');
  await sleep(50);
  check(doc.querySelectorAll(".zy-group").length === 10, "注音 page lists 10 groups (initials, ㄧㄨㄩ, finals)");
  click('[data-act="zy-open"][data-id="zy-1"]');
  await sleep(50);
  check(stepType() === "meet" && bigSym() === "ㄅ", "lesson starts by meeting ㄅ");
  check(/冰淇淋/.test(screen()), "meeting shows the picture word 冰淇淋");
  check((q(".zy-pic-img") || {}).getAttribute?.("src") === "img/zhuyin/ice-cream.webp", "the picture is the drawn one, not an emoji");
  await until(() => spoken.includes("跟我說：ㄅ"));
  const from = spoken.indexOf("我們來認識注音。先聽一聽，跟我說。");
  check(spoken.slice(from, from + 4).join("|") === "我們來認識注音。先聽一聽，跟我說。|這是ㄅ。|ㄅ，冰淇淋的ㄅ。|跟我說：ㄅ", "meet plays its recorded lines in order");
  // Meet: the microphone opens by itself after each prompt; the child says each one.
  answer = () => SOUNDS[bigSym()] || "";
  await until(() => stepType() === "find", 15000);
  check(stepType() === "find", "after meeting four symbols, 選字卡 starts");
  check(doc.querySelectorAll(".zy-card").length === 4, "four cards to choose from");
  check(!/再找找|在哪裡/.test(screen()), "the asked symbol is not written on the screen");
  // Find: one wrong tap, one more wrong tap (shows the right card), then right.
  const target = () => {
    const said = spoken.filter((line) => /在哪裡？$/.test(line)).pop();
    return said ? said[0] : "";
  };
  await until(() => !!target());
  let want = target();
  const wrong = Array.from(doc.querySelectorAll(".zy-card")).map((el) => el.dataset.sym).filter((s) => s !== want);
  click(`.zy-card[data-sym="${wrong[0]}"]`);
  await sleep(30);
  check(!q(".zy-card.hinted"), "first wrong tap: no hint yet");
  click(`.zy-card[data-sym="${wrong[1]}"]`);
  await sleep(30);
  check(q(".zy-card.hinted") && q(".zy-card.hinted").dataset.sym === want, "second wrong tap shows the right card");
  click(`.zy-card[data-sym="${want}"]`);
  await sleep(30);
  check(phase() === "feedback" && q(".zy-card.ok"), "right card is marked");
  for (let i = 0; i < 3; i += 1) {
    await until(() => stepType() === "find" && phase() === "prompt" && target() !== want, 8000);
    want = target();
    click(`.zy-card[data-sym="${want}"]`);
  }
  await until(() => stepType() === "say", 8000);
  check(stepType() === "say", "after four cards, 看注音自己說 starts");
  check(!q(".zy-pic"), "saying alone shows the symbol without its picture");
  // Say: the first answer is wrong (a picture hint follows), then each one is said right.
  let missed = false;
  answer = () => {
    if (!missed) { missed = true; return "西"; }
    return SOUNDS[bigSym()] || "";
  };
  await until(() => !!q(".zy-pic") && /看看圖片/.test(screen()), 8000);
  check(!!q(".zy-pic") && /看看圖片/.test(screen()), "a miss shows the picture word as a hint");
  await until(() => phase() === "done", 20000);
  check(phase() === "done", "lesson ends with the done screen");
  check(doc.querySelectorAll(".ls-stars i.on").length === 4, "four stars: each symbol said before the pet said it");
  const meta = JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`));
  check(meta.zhuyin && meta.zhuyin["zy-1"] === 4, "best stars kept for the child");
  check(listens === 9, `the microphone opened by itself for every spoken turn (${listens})`);
  click('[data-act="zhuyin"]');
  await sleep(50);
  check(doc.querySelectorAll('[data-id="zy-1"] .zy-group-stars i.on').length === 4, "group list shows the stars");
  // Levels: 簡單 is picked by default; 困難 starts with 選字卡 among six look-alike cards.
  check(doc.querySelectorAll(".zy-level").length === 3 && q(".zy-level.on").dataset.id === "1", "three level chips, 簡單 picked");
  click('[data-act="zy-level"][data-id="3"]');
  await sleep(50);
  check(q(".zy-level.on").dataset.id === "3", "困難 is picked after a tap");
  await until(() => spoken.includes("困難：卡片長得很像，要自己想一想。"));
  check(spoken.includes("困難：卡片長得很像，要自己想一想。"), "the pet says what 困難 is like");
  check(JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`)).zhuyinLevel === 3, "the level is kept for the child");
  check(doc.querySelectorAll('[data-id="zy-1"] .zy-group-stars i.on').length === 0, "困難 has its own stars (none yet)");
  click('[data-act="zy-open"][data-id="zy-1"]');
  await sleep(50);
  check(stepType() === "find", "困難 starts with 選字卡, no meeting");
  check(doc.querySelectorAll(".zy-card").length === 6, "six cards to choose from");
  await until(() => spoken.includes("我們來玩注音。聽一聽，找出注音卡。"));
  check(spoken.includes("我們來玩注音。聽一聽，找出注音卡。"), "the lesson opens with the 選字卡 line");
  // The finals: 簡單 meets ㄢ first, with its drawn picture word.
  click('[data-act="home"]');
  await sleep(50);
  click('.home-zy[data-act="zhuyin"]');
  await sleep(50);
  click('[data-act="zy-level"][data-id="1"]');
  await sleep(50);
  click('[data-act="zy-open"][data-id="zy-10"]');
  await sleep(50);
  check(stepType() === "meet" && bigSym() === "ㄢ", "the finals group starts by meeting ㄢ");
  check((q(".zy-pic-img") || {}).getAttribute?.("src") === "img/zhuyin/helmet.webp" && /安全帽/.test(screen()), "ㄢ shows 安全帽");
  await until(() => spoken.includes("ㄢ，安全帽的ㄢ。"));
  check(spoken.includes("ㄢ，安全帽的ㄢ。"), "ㄢ's recorded line plays");
  process.exit();
})();
