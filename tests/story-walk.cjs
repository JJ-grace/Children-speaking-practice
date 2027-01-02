// Walk through the story task of 說話練習 in a simulated phone (jsdom): 看圖說故事
// (排排看, then tell each picture) and 聽故事再說, then on to the last small task.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/story-walk.cjs
// The phone has no microphone here: speech.listen is replaced by one that "hears" the
// answer the walk picks for the symbol on screen.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = process.argv[2] || path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
// A voice that tells stories (js/voices.js, TELLERS): here each of her lines has a file of its own, recorded or
// not, so that the walk can tell who said what.
const { TELLERS } = require(path.join(repo, "js", "voices.js"));
const { linesOf } = require(path.join(repo, "scripts", "voice_lines.js"));
manifest.voices = Object.fromEntries(TELLERS.map(({ id }) => [id, Object.fromEntries(linesOf(id).map(({ text, file }) => [text, `audio/voices/${id}/${file}`]))]));
Object.values(manifest.voices).forEach((table) => Object.entries(table).forEach(([text, src]) => {
  if (!/^audio\/clips\//.test(manifest.byText[text] || "")) manifest.byText[text] = src;
}));

const kid = "k1abc-xyz123";
const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const spoken = [];
const speakers = []; // who said each of them: "" for 曉臻, or the id of a voice that tells stories
w.fetch = async (url) => (String(url).includes("manifest.json")
  ? { ok: true, status: 200, json: async () => manifest }
  : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
w.HTMLMediaElement.prototype.play = function play() {
  const src = this.src || "";
  const said = (table) => Object.keys(table).find((key) => src.endsWith(table[key]));
  const by = Object.keys(manifest.voices).find((id) => said(manifest.voices[id])) || "";
  const text = said(by ? manifest.voices[by] : manifest.byText);
  if (text) { spoken.push(text); speakers.push(by); }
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
const STORY = process.env.STORY || "pic-camp";
function todayPlan(storyId) {
  const plan = dailyNode.makePractice(dailyNode.taipeiToday(), dataNode, { profileId: kid });
  plan.tasks.forEach((task) => {
    if (task.kind === "story") {
      task.itemIds = [storyId];
      task.title = dataNode.pictureStoriesById[storyId] ? "看圖說故事" : "聽故事再說";
    } else if (task.id !== "say2") {
      task.done = true;
      task.cursor = task.itemIds.length;
    }
  });
  plan.usedIds = plan.tasks.flatMap((task) => task.itemIds);
  return plan;
}
w.localStorage.setItem(`bobo.daily.v1.${kid}`, JSON.stringify(todayPlan(STORY)));
for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
let answer = () => "";
let listens = 0;
w.BOBO.speech.recognitionSupported = () => true;
w.BOBO.speech.listen = (opts) => new Promise((resolve) => {
  listens += 1;
  opts.onOpen(); // the phone is really recording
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
const ls = () => q('[data-screen="listen-story"]');
const stepType = () => (ls() || {}).dataset?.step;
const phase = () => (ls() || {}).dataset?.phase;
const story = dataNode.pictureStoriesById[STORY];
// TY, 2026-12-28: 「只有故事用新的聲音」: all of a story by one voice, and the task after it by 曉臻 again.
const teller = (story || dataNode.listenStoriesById[STORY]).voice || "";
const oneVoice = () => check(speakers.length > 4 && speakers.every((by) => by === teller),
  `every word of it is said by ${teller || "曉臻"}: ${spoken.filter((_, i) => speakers[i] !== teller).slice(0, 5).join("|") || "all"}`);

(async () => {
  await sleep(200);
  // One child: the app opens straight into that child's home (TY, 2026-12-23).
  if (!w.document.querySelector('[data-screen="home"]')) throw new Error("one child should open straight into home");
  await sleep(100);
  check(!q('.home-tiles [data-act="stories"]'), "home has no 故事 tile: the talking stories come in 說話練習");
  click('[data-act="start-day"]');
  if (!story) {
    // 聽故事再說 (STORY=kite): the same task starts by reading the first picture.
    check(await until(() => stepType() === "listen"), "說話練習 goes straight to 聽故事再說: the pet reads first");
    check(await until(() => spoken.length > 1) && spoken[0] === "說話練習，" && spoken[1] === dataNode.listenStoriesById[STORY].panels[0].text, "after the button's name, the first thing heard is the story's first sentence");
    // 聽完回答問題: each picture is read, then one question about it; 8 steps in all.
    const ls = dataNode.listenStoriesById[STORY];
    // By the picture on the screen: the answer to one is still on its way when the next turn of this loop begins.
    const texts = [ls.panels[0].text, "歐拉拉比布吧", "嗯", ls.panels[3].text];
    answer = () => texts[ls.panels.findIndex((panel) => panel.img === q(".ls-scene").getAttribute("src"))];
    for (let i = 0; i < 4; i += 1) {
      check(await until(() => stepType() === "quiz" && phase() === "listening" && q(".ls-scene").getAttribute("src") === ls.panels[i].img, 20000), `picture ${i + 1}: read, then its question`);
      check(spoken.includes(ls.panels[i].hint), `picture ${i + 1} asks: ${ls.panels[i].hint}`);
      if (i === 1) {
        // TY, 2027-01-02: 「小朋友已經講得很好 但還是判斷錯」: the phone heard words it cannot place.
        check(await until(() => spoken.includes(ls.panels[2].text), 25000) && spoken.includes("再多說一點。")
          && spoken[spoken.indexOf("謝謝你告訴我！") + 1] === ls.panels[1].text && !spoken.some((line) => /錯|再想一想|沒關係/.test(line)), "an answer the phone could not make out is never called wrong: 再多說一點。, then 謝謝你告訴我！ and the sentence");
        const score = JSON.parse(w.localStorage.getItem(`bobo.rewards.v1.${kid}`) || "{}").score || {};
        check(Object.keys(score).filter((key) => /\|say\|\d\|n$/.test(key)).reduce((sum, key) => sum + score[key], 0) === 1, "and it is not in 答題正確率");
      }
      if (i === 2) {
        check(await until(() => spoken.includes(ls.panels[3].text), 25000) && spoken.includes(ls.panels[2].text), "a question missed twice is said together, then the story goes on");
      }
    }
    check(await until(() => phase() === "done", 30000), "the story ends after the 4 pictures and their questions");
    check(!spoken.some((line) => line === "故事說完了，換你回答問題囉！" || line === "現在換你當說故事的人。一張一張說給波波聽。"), "no separate question round and no telling back from the start");
    await until(() => spoken.includes("故事說完了，你是說故事高手！"));
    oneVoice();
    process.exit(process.exitCode || 0);
  }
  check(await until(() => stepType() === "order"), "說話練習 goes straight to the story task: 排排看 first");
  check(doc.querySelectorAll(".ls-slot").length === 4 && doc.querySelectorAll(".ls-pick-card").length === 4, "four numbered spots and four pictures to tap");
  check(!q('[data-act="parent"]') && !/做到了/.test(screen()), "no grown-up button");
  check(!!q('[data-act="ls-next"]') && /下一個/.test(q('[data-act="ls-next"]').textContent), "排排看 has a 下一個 button (TY: 看圖說故事沒有下一個的鈕)");
  check(await until(() => spoken.includes("是哪一張圖？")), "then 是哪一張圖？");
  check(await until(() => spoken.includes(story.panels[0].text)), "聽一句找一張: the pet says the first picture's sentence (TY picked 聽一句找一張)");
  check(spoken[0] === "說話練習，" && spoken[1] === story.panels[0].text, "after the button's name, the first thing heard is that sentence");
  const tapImg = (n) => {
    const card = [...doc.querySelectorAll(".ls-pick-card")].find((el) => Number(el.dataset.index) === n);
    card.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  };
  const filled = () => doc.querySelectorAll(".ls-slot.filled").length;
  // Picture 1: a wrong tap hears the sentence again, then the right one goes in spot 1.
  tapImg(2);
  check(filled() === 0 && spoken.includes("答錯囉，沒關係。") && q(".ls-pick-card.wrong"), "a wrong picture: 答錯囉，沒關係。 and the sentence again");
  tapImg(0);
  check(filled() === 1 && await until(() => spoken.includes(story.panels[1].text), 4000), "the right picture goes in spot 1, then the next sentence");
  // Picture 2: two wrong taps and the pet shows it (two tries, then on).
  tapImg(3);
  tapImg(2);
  check(filled() === 2 && spoken.includes("是這一張。"), "two wrong taps: 是這一張。 and it is put in spot 2");
  tapImg(2);
  tapImg(3);
  check(screen().includes("排對了") && [...doc.querySelectorAll(".ls-slot.filled img")].map((img) => img.getAttribute("src")).join() === story.panels.map((p) => p.img).join(), "all four in story order: 排對了！");
  check(!!q('.btn-primary[data-act="ls-next"]'), "the right order shows a big 下一個 at once");
  check(await until(() => stepType() === "tell"), "then the child tells the pictures");
  check(await until(() => phase() === "prompt" && !!q('[data-act="ls-next"]'), 6000), "telling a picture has a 下一個 button too");
  for (let i = 0; i < 4; i += 1) {
    answer = () => (i === 1 || i === 2 ? "嗯" : story.panels[i].text);
    const ok = await until(() => q(".ls-scene") && q(".ls-scene").getAttribute("src") === story.panels[i].img && phase() === "listening", 15000);
    check(ok, `picture ${i + 1} listens by itself`);
    if (i === 0) {
      check(await until(() => phase() === "feedback", 6000) && !!q('.btn-primary[data-act="ls-next"]') && !q('[data-act="ls-mic"]') && !q('[data-act="ls-again"]'),
        "a right answer shows only a big 下一個 (TY: 答對的時候，應該要馬上跳出下一題的鈕)");
    }
    if (i === 1) {
      // A miss gets a hint; then the child tells it.
      await until(() => phase() === "feedback", 6000);
      answer = () => story.panels[1].text;
    }
    if (i === 2) {
      // Not caught twice: the pet guides twice, then says it together and goes on.
      const moved = await until(() => q(".ls-scene") && q(".ls-scene").getAttribute("src") === story.panels[3].img, 20000);
      const together = spoken.findIndex((line, k) => line === "沒關係，我們一起說：" && spoken[k + 1] === story.panels[2].text);
      check(moved && together > 0, "a picture not caught twice is said together, then the story goes on (引導兩次就好)");
    }
  }
  check(await until(() => phase() === "done", 30000), "the story ends with stars");
  check(doc.querySelectorAll(".ls-stars i").length === 5, "five stars to earn: 排排看 and four pictures");
  check(spoken.includes(story.panels[1].hint), "a picture the child could not tell gets a question about it first (TY: 引導要用問問題的)");
  const saved = JSON.parse(w.localStorage.getItem(`bobo.daily.v1.${kid}`));
  check(saved.tasks.find((task) => task.id === "story").done, "the story task is done in today's plan");
  oneVoice();
  const told = spoken.length;
  check(await until(() => q('[data-screen="item"]') && spoken.some((line) => line.startsWith("跟我說：")), 12000), "說話練習 goes straight to the last small task's first question by itself");
  check(speakers.slice(told).some((by, i) => spoken[told + i].startsWith("跟我說：") && !by), "and that one is said by 曉臻");
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
