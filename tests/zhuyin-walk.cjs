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
  check(doc.querySelectorAll(".home-tiles .tile").length === 3 && !q('.home-tiles [data-act="games"]'), "home keeps three small tiles; 故事 and 小遊戲 moved into 說話練習");
  click('.home-zy[data-act="zhuyin"]');
  await sleep(50);
  check(!q(".zy-group"), "no group to pick: one start button");
  check(doc.querySelectorAll(".zy-known b").length === 37, "the 注音 page shows all 37 symbols");
  check(doc.querySelectorAll(".zy-level").length === 3 && q(".zy-level.on").dataset.id === "1", "three level chips, 簡單 picked");
  click('[data-act="zy-open"]');
  await sleep(50);
  const first = bigSym();
  check(stepType() === "meet" && !!first, `簡單 starts by meeting a symbol (${first})`);
  check(!!q(".zy-pic-img"), "meeting shows the drawn picture word");
  check(!!q('[data-act="zy-next"]'), "下一題 is there while the pet talks");
  await until(() => spoken.includes(`跟我說：${first}`));
  const from = spoken.indexOf("我們來認識注音。先聽一聽，跟我說。");
  check(from >= 0 && spoken[from + 1] === `這是${first}。`, "meet plays its recorded lines in order");
  // Meet: the microphone opens by itself after each prompt; the child says each one.
  answer = () => bigSym() || "";
  await until(() => stepType() === "find", 15000);
  check(stepType() === "find", "after meeting four symbols, 選字卡 starts");
  check(doc.querySelectorAll(".zy-card").length === 4, "four cards to choose from");
  check(!/再找找|在哪裡/.test(screen()), "the asked symbol is not written on the screen");
  const target = () => {
    const said = spoken.filter((line) => /在哪裡？$/.test(line)).pop();
    return said ? said[0] : "";
  };
  await until(() => !!target());
  let want = target();
  const wrong = Array.from(doc.querySelectorAll(".zy-card")).map((el) => el.dataset.sym).filter((x) => x !== want);
  click(`.zy-card[data-sym="${wrong[0]}"]`);
  await sleep(30);
  check(!q(".zy-card.hinted"), "first wrong tap: no hint yet");
  click(`.zy-card[data-sym="${wrong[1]}"]`);
  await sleep(30);
  check(q(".zy-card.hinted") && q(".zy-card.hinted").dataset.sym === want, "second wrong tap shows the right card");
  click(`.zy-card[data-sym="${want}"]`);
  await sleep(30);
  check(phase() === "feedback" && q(".zy-card.ok"), "right card is marked");
  check(!!q('.btn-primary[data-act="zy-next"]'), "a right answer shows a big 下一題 at once (TY: 答對的時候沒有下一題可以按)");
  for (let i = 0; i < 3; i += 1) {
    await until(() => stepType() === "find" && phase() === "prompt" && target() !== want, 8000);
    want = target();
    click(`.zy-card[data-sym="${want}"]`);
  }
  await until(() => stepType() === "say", 8000);
  check(stepType() === "say", "after four cards, 看注音自己說 starts");
  let missed = false;
  answer = () => {
    if (!missed) { missed = true; return "嗯嗯嗯嗯嗯"; }
    return bigSym() || "";
  };
  await until(() => !!q(".zy-pic") && /看看圖片/.test(screen()), 8000);
  check(!!q(".zy-pic") && /看看圖片/.test(screen()), "a miss shows the picture word as a hint");
  await until(() => phase() === "done", 20000);
  check(phase() === "done", "the round ends with the done screen");
  check(doc.querySelectorAll(".ls-stars i.on").length === 4, "four stars: each symbol said before the pet said it");
  const meta = JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`));
  check(Array.isArray(meta.zhuyinKnown) && meta.zhuyinKnown.length === 4, "the symbols said alone are kept for the child");
  check(listens === 9, `the microphone opened by itself for every spoken turn (${listens})`);
  click('[data-act="zhuyin"]');
  await sleep(50);
  check(doc.querySelectorAll(".zy-known b.on").length === 4, "the 注音 page marks the symbols said alone");
  // 困難: no meeting, six cards, then 聽詞語選注音, and 下一題 skips.
  click('[data-act="zy-level"][data-id="3"]');
  await sleep(50);
  check(q(".zy-level.on").dataset.id === "3", "困難 is picked after a tap");
  check(JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`)).zhuyinLevel === 3, "the level is kept for the child");
  click('[data-act="zy-open"]');
  await sleep(50);
  check(stepType() === "find", "困難 starts with 選字卡, no meeting");
  check(doc.querySelectorAll(".zy-card").length === 6, "six cards to choose from");
  await until(() => spoken.includes("我們來玩注音。聽一聽，找出注音卡。"));
  check(spoken.includes("我們來玩注音。聽一聽，找出注音卡。"), "the round opens with the 選字卡 line");
  for (let i = 0; i < 4; i += 1) {
    await until(() => stepType() === "find" && phase() === "prompt", 8000);
    click('[data-act="zy-next"]');
    await sleep(30);
  }
  check(stepType() === "spell", "after 選字卡, 聽詞語選注音 starts");
  check(doc.querySelectorAll(".zy-spell").length === 3, "three spellings to choose from");
  check(!!q(".zy-pic-img") && !q(".zy-spell-word"), "the picture shows, the word itself stays unwritten");
  const choices = Array.from(doc.querySelectorAll(".zy-spell")).map((el) => el.dataset.sym);
  const sayWord = () => spoken[spoken.length - 1];
  await until(() => spoken.includes("聽詞語，選出對的注音。"));
  check(spoken.includes("聽詞語，選出對的注音。"), "the pet says how 聽詞語選注音 goes");
  const zyApi = w.BOBO.zhuyin;
  const word = sayWord();
  const right = zyApi.SPELL[word];
  check(!!right && choices.includes(right), `the pet says the word (${word}) and its spelling is a choice`);
  click(`.zy-spell[data-sym="${choices.find((c) => c !== right)}"]`);
  await sleep(30);
  check(!!q(".zy-spell.miss"), "a wrong spelling is greyed");
  click(`.zy-spell[data-sym="${right}"]`);
  await sleep(30);
  check(phase() === "feedback" && !!q(".zy-spell.ok"), "the right spelling is marked");

  // 玩法: 看注音選圖片 and 看圖片選注音, picked by the child on the 注音 page.
  const toZhuyin = async () => { click('[data-act="home"]'); await sleep(50); click('.home-zy[data-act="zhuyin"]'); await sleep(50); };
  await toZhuyin();
  check(doc.querySelectorAll(".zy-mode").length === 3 && q(".zy-mode.on").dataset.id === "mix", "three 玩法 chips, 混合 picked");
  click('[data-act="zy-level"][data-id="2"]');
  click('[data-act="zy-mode"][data-id="sym2pic"]');
  await sleep(50);
  check(JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`)).zhuyinMode === "sym2pic", "the 玩法 is kept for the child");
  await until(() => spoken[spoken.length - 1] === "看注音，找出對的圖片。");
  check(spoken[spoken.length - 1] === "看注音，找出對的圖片。", "the pet says what the 玩法 is");
  click('[data-act="zy-open"]');
  await sleep(50);
  const zyApi2 = w.BOBO.zhuyin;
  const spellShown = () => Array.from(doc.querySelectorAll(".zy-word-spell span")).map((el) => el.textContent).join(" ");
  const shownSym = () => (zyApi2.WORDS.find((row) => row.spell === spellShown()) || {}).key;
  check(stepType() === "sym2pic" && !!shownSym(), `看注音選圖片 shows a whole word's spelling (${spellShown()})`);
  check(doc.querySelectorAll(".zy-pic-pick").length === 3 && !q(".zy-pic-pick .zy-pic-word"), "three pictures, no words under them");
  const shown = shownSym();
  const before = spoken.length;
  await sleep(300);
  check(!spoken.slice(before).includes(zyApi2.WORDS_BY_KEY[shown].word), "中等 does not read the word out");
  click(`.zy-pic-pick:not([data-sym="${shown}"])`);
  await sleep(30);
  check(!!q(".zy-pic-pick.miss"), "a wrong picture is greyed");
  click(`.zy-pic-pick[data-sym="${shown}"]`);
  await sleep(30);
  check(phase() === "feedback" && !!q(".zy-pic-pick.ok"), "the right picture is marked");
  for (let i = 0; i < 3; i += 1) {
    await until(() => stepType() === "sym2pic" && phase() === "prompt", 8000);
    click(`.zy-pic-pick[data-sym="${shownSym()}"]`);
    await sleep(30);
  }
  await until(() => phase() === "done", 8000);
  check(phase() === "done" && doc.querySelectorAll(".ls-stars i.on").length === 3, "done: a star for each picture found on the first tap");
  click('[data-act="zhuyin"]');
  await sleep(50);
  click('[data-act="zy-mode"][data-id="pic2sym"]');
  click('[data-act="zy-open"]');
  await sleep(50);
  check(stepType() === "pic2sym" && !!q(".zy-pic-img") && !q(".zy-pic-word"), "看圖片選注音 shows a picture without its word");
  check(doc.querySelectorAll(".zy-spell").length === 3 && !q(".zy-card"), "three whole-word spellings to choose from");
  await until(() => spoken[spoken.length - 1] && zyApi.WORDS.some((row) => row.word === spoken[spoken.length - 1]));
  const heard = spoken[spoken.length - 1];
  const asked = zyApi.WORDS.find((row) => row.word === heard);
  const rightBtn = asked && q(`.zy-spell[data-sym="${asked.key}"]`);
  check(!!rightBtn && rightBtn.getAttribute("aria-label") === `注音 ${zyApi.SPELL[heard]}`, `the pet says the word (${heard}) and its spelling is a choice`);
  check(JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`)).zhuyinWords.length === 4, "the 看注音選圖片 round's words are kept as seen");
  click(`.zy-spell[data-sym="${asked.key}"]`);
  await sleep(30);
  check(phase() === "feedback" && !!q(".zy-spell.ok"), "the right spelling is marked");
  const box = JSON.parse(w.localStorage.getItem("bobo.analytics.v1") || "{}");
  const day = Object.values(box.days || {})[0];
  check(!!day && day.counts.zhuyin > 0, "注音 answers count in today's anonymous summary");
  process.exit();
})();
