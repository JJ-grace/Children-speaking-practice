// Walk through 說話練習 with the 認識注音 picture words in a simulated phone (jsdom):
// 跟波波說 shows a drawn picture word, and 說一說 asks 「這是什麼？」 about a picture, with
// 「我說一次，你跟著說：…」 after a miss.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/picture-walk.cjs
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
const unrecorded = [];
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
const dataNode = require(path.join(repo, "js", "data.js"));
const dailyNode = require(path.join(repo, "js", "daily.js"));
const plan = dailyNode.makePractice(dailyNode.taipeiToday(), dataNode, { profileId: kid });
plan.tasks.forEach((task) => {
  if (task.id !== "say1" && task.id !== "tell") {
    task.done = true;
    task.cursor = task.itemIds.length;
  }
});
plan.usedIds = plan.tasks.flatMap((task) => task.itemIds);
w.localStorage.setItem(`bobo.daily.v1.${kid}`, JSON.stringify(plan));
const say1 = plan.tasks.find((task) => task.id === "say1").itemIds.map((id) => dataNode.wordsById[id]);
const tell = plan.tasks.find((task) => task.id === "tell").itemIds.map((id) => dataNode.expressionById[id]);
for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
const realSpeak = w.BOBO.speech.speak;
let answer = () => "";
w.BOBO.speech.recognitionSupported = () => true;
w.BOBO.speech.listen = () => new Promise((resolve) => {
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
async function until(fn, ms = 8000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(20); }
  return false;
}
const item = () => q('[data-screen="item"]');
const pic = () => (q(".stage img.word-pic") || {}).getAttribute?.("src") || "";

(async () => {
  await sleep(200);
  // One child: the app opens straight into that child's home (TY, 2026-12-23).
  if (!w.document.querySelector('[data-screen="home"]')) throw new Error("one child should open straight into home");
  await sleep(100);
  click('[data-act="start-day"]');
  check(!say1[0].picture && say1[1].picture, `跟波波說: a bank word (${say1[0].text}), then a picture word (${say1[1].text})`);
  answer = () => say1[0].text;
  check(await until(() => item() && q("h1.word") && q("h1.word").dataset.target === say1[1].text, 20000), "the picture word comes second");
  check(pic() === `img/${say1[1].pic}.webp`, `its drawn picture shows: ${pic()}`);
  answer = () => say1[1].text;
  check(await until(() => spoken.includes(`跟我說：${say1[1].text}`), 8000), `the pet says the recorded 「跟我說：${say1[1].text}」`);
  check(await until(() => !q("h1.word") || q("h1.word").dataset.target !== say1[1].text, 20000), "said right, it goes on by itself");
  // On to 說一說 (the tasks in between are done). A reward screen may come between.
  const reached = await until(() => {
    const go = q('[data-act="continue-reward"]') || q('[data-act="begin"]');
    if (go) go.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    return item() && item().dataset.kind === "expression";
  }, 30000);
  check(reached, "then 說一說");
  check(!tell[0].picture && tell[1].picture, `說一說: a bank question, then a picture to name (${tell[1].keyword})`);
  answer = () => (tell[0].accept || [tell[0].keyword])[0];
  let before = spoken.length;
  check(await until(() => {
    if (pic() !== `img/${tell[1].pic}.webp`) before = spoken.length;
    return pic() === `img/${tell[1].pic}.webp`;
  }, 30000), `the picture to name shows: ${pic()}`);
  answer = () => "嗯";
  check(await until(() => spoken.slice(before).includes("這是什麼？說給波波聽。"), 8000), "the pet asks 這是什麼？說給波波聽。");
  check(await until(() => spoken.slice(before).some((line, k, all) => line === "我說一次，你跟著說：" && all[k + 1] === tell[1].model), 20000),
    `a miss: 我說一次，你跟著說：${tell[1].model}`);
  answer = () => tell[1].keyword;
  check(await until(() => !item() || pic() !== `img/${tell[1].pic}.webp`, 20000), "said after the pet, the round goes on");
  check(!/做到了/.test(screen()) || !!q("details"), "no grown-up button for the child");
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
