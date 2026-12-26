// Walk through the 小遊戲 task of 說話練習 in a simulated phone (jsdom), for each of the three
// games (and 打地鼠): the day goes straight into the game, the game ends with the usual 你好棒 screen and
// rewards, and the last small task starts by itself. Home has no 小遊戲 tile.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH).
// Run: node tests/game-walk.cjs            (GAME=listen|jump|match|mole picks one; default all four)
// KNOWN=1: the child has finished that game before, so it starts with the question, no rules.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

if (!process.env.GAME) {
  let failed = false;
  ["listen", "jump", "match", "mole"].forEach((game) => {
    try {
      ["1", ""].forEach((known) => {
        process.stdout.write(execFileSync(process.execPath, [__filename], { env: Object.assign({}, process.env, { GAME: game, KNOWN: known }) }));
      });
    } catch (err) {
      process.stdout.write(err.stdout || "");
      failed = true;
    }
  });
  process.exit(failed ? 1 : 0);
}

const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const GAME = process.env.GAME;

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
w.localStorage.setItem(`bobo.meta.v1.${kid}`, JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo", gamesKnown: process.env.KNOWN ? [GAME] : [] }));
const dataNode = require(path.join(repo, "js", "data.js"));
const dailyNode = require(path.join(repo, "js", "daily.js"));
const plan = dailyNode.makePractice(dailyNode.taipeiToday(), dataNode, { profileId: kid });
const gameTask = plan.tasks.find((task) => task.kind === "game");
gameTask.itemIds = [GAME];
plan.tasks.forEach((task) => {
  if (task.kind === "game" || task.id === "say2") return;
  task.done = true;
  task.cursor = task.itemIds.length;
});
plan.usedIds = plan.tasks.flatMap((task) => task.itemIds);
w.localStorage.setItem(`bobo.daily.v1.${kid}`, JSON.stringify(plan));
for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
const appMissing = [];
const origOnMissing = w.BOBO.speech.onMissingClip;
w.BOBO.speech.onMissingClip = (fn) => origOnMissing((chunks) => { missing.push(...chunks); if (fn) fn(chunks); });
let heard = () => "";
w.BOBO.speech.recognitionSupported = () => true;
let listenMs = 20;
w.BOBO.speech.listen = (opts) => new Promise((resolve) => {
  opts.onOpen(); // the phone is really recording
  opts.onVoice(); // and hears the child
  setTimeout(() => resolve({ ok: true, transcript: heard() }), listenMs);
});

const doc = w.document;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const screen = () => doc.getElementById("app").textContent.replace(/\s+/g, " ");
const q = (sel) => doc.querySelector(sel);
function click(sel) {
  const el = typeof sel === "string" ? q(sel) : sel;
  if (!el) throw new Error(`no ${sel}. Screen: ${screen().slice(0, 300)}`);
  el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
}
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} [${GAME}] ${msg}`); if (!ok) process.exitCode = 1; }
async function until(fn, ms = 8000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(20); }
  return false;
}
const game = () => q('[data-screen="game"]');

(async () => {
  await sleep(200);
  // One child: the app opens straight into that child's home (TY, 2026-12-23).
  if (!w.document.querySelector('[data-screen="home"]')) throw new Error("one child should open straight into home");
  await sleep(100);
  check(!q('[data-act="games"]') && !/小遊戲/.test(q(".home-tiles").textContent), "home has no 小遊戲 tile");
  check(doc.querySelectorAll(".home-tiles .tile").length === 3, "three small tiles left: 商店, 扭蛋, 收藏");
  check(doc.querySelectorAll(".cta-stars i").length === 6, "home shows six stars for six small tasks");
  click('[data-act="start-day"]');
  check(await until(() => game() && game().dataset.game === GAME), "說話練習 goes straight into the game");
  const start = w.BOBO.pets.gameStart[GAME];
  // The words on the button come first, then the game.
  await until(() => spoken.length > 0);
  check(spoken.shift() === "說話練習，", "the button says its name");
  await until(() => spoken.length >= (GAME === "match" ? 1 : process.env.KNOWN ? 1 : 2));
  if (process.env.KNOWN) {
    check(spoken[0] !== start && !/小任務|我們來/.test(spoken[0]), `a game played before starts with its question (${spoken[0]})`);
    if (GAME === "match") check(spoken[0] === "找出一樣的！", "翻牌配對 has no question, so a short cue");
    if (GAME === "mole") await until(() => game().dataset.phase === "up");
    const before = spoken.length;
    click('[data-act="game-again"]');
    check(await until(() => spoken.slice(before).includes(start)), `再聽一次 says how to play again (${spoken.slice(before).join("／")})`);
    process.exit(process.exitCode || 0);
  }
  check(spoken[0] === start, `the first time: how to play, once and short (${spoken.join("／")})`);
  check(!q('[data-act="parent"]') && !/做到了/.test(screen()), "no grown-up button");
  if (GAME === "listen") {
    const picks = () => [...doc.querySelectorAll('[data-act="hear-pick"]')];
    const asked = [];
    for (let i = 0; i < 3; i += 1) {
      await until(() => screen().includes(`第 ${i + 1} / 3 題`));
      const texts = picks().map((el) => el.dataset.say);
      const word = () => spoken.filter((line) => texts.includes(line)).pop();
      check(await until(word), `question ${i + 1} says its word: ${texts.join("、")} → ${word()}`);
      asked.push(word());
      check(picks().length === 3 && picks().every((el) => /^img\/zhuyin\/.+\.webp$/.test(el.querySelector("img").getAttribute("src"))), "three drawn pictures");
      const played = () => (JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`)).played || {}).game || {};
      check(played()[asked[i]] > 0, "the word is saved as played as soon as it is asked");
      if (i === 0) {
        click(picks().find((el) => el.dataset.say !== asked[0]));
        check(screen().includes("再聽一次"), "a wrong picture: 再聽一次");
      }
      click(picks().find((el) => el.dataset.say === asked[i]));
    }
    check(new Set(asked).size === 3, `three different words: ${asked.join("、")}`);
  } else if (GAME === "jump") {
    const word = q(".word").textContent;
    heard = () => word;
    listenMs = 1000;
    for (let i = 0; i < 3; i += 1) {
      await until(() => screen().includes(`跳 ${i} / 3`));
      click('[data-act="jump-say"]');
      if (i === 0) {
        // TY (2026-12-21): 遊戲說的時候不會變成黃色麥克風.
        check(!!q('[data-game="jump"] .listen-cue') && !q('[data-act="jump-stop"]'), "while listening: the yellow microphone with rings, and nothing yet that ends it");
        check(await until(() => q('[data-act="jump-stop"].btn-gold'), 900), "once the child is heard: 「我說完了」");
        check(!q('[data-act="jump-say"]'), "「我來說」 is hidden while the microphone is open");
        await until(() => !q(".listen-cue"), 3000);
        check(!q(".listen-cue"), "the yellow microphone goes away once the child has spoken");
      }
      await until(() => !game() || screen().includes(`跳 ${i + 1} / 3`), 3000);
    }
  } else if (GAME === "mole") {
    const g = () => w.BOBO && game() ? game().dataset.phase : "";
    const rightHole = () => {
      const target = [...doc.querySelectorAll('[data-act="mole-tap"]')];
      const word = spoken.filter((line) => w.BOBO.moles.GROUPS.flat().includes(line)).pop();
      return target.find((el) => el.getAttribute("aria-label") === word);
    };
    check(await until(() => g() === "up"), "the moles come up after the pet says the word");
    check(doc.querySelectorAll('[data-game="mole"] .mole-hole.up').length === 3, "three moles, each holding a picture");
    check(!!q(".mole-time.run i"), "a bar runs out while the moles are up");
    check(!!q('[data-act="game-again"] .btn-ico'), "再聽一次 has the speaker icon");
    // Round 1: a wrong mole, then the time runs out: the pet shows the right one.
    const wrong = [...doc.querySelectorAll('[data-act="mole-tap"]')].find((el) => el !== rightHole());
    click(wrong);
    check(await until(() => spoken.includes(w.BOBO.pets.lines.moleWrong)) && wrong.classList.contains("dizzy") === false
      && q(`[data-act="mole-tap"][data-i="${wrong.dataset.i}"]`).classList.contains("dizzy"), "a wrong mole ducks: 「不是這隻。」");
    check(doc.querySelectorAll(".mole-hole.up").length === 2, "the other two stay up");
    check(await until(() => g() === "help", 9000), "the second miss (time out): the pet shows the right mole");
    check(doc.querySelectorAll(".mole-hole.up").length === 1 && !!q(".mole-hole.help"), "only the right mole is up, glowing");
    check(await until(() => spoken.includes("波波告訴你，是這個。")), "「波波告訴你，是這個。」");
    click(q(".mole-hole.help"));
    check(await until(() => q(".mole-stars i.help")), "a round done with help gets a grey star");
    // Round 2: the time runs out once, the pet says the word again, then a hit.
    check(await until(() => g() === "up", 6000), "round 2 comes up");
    check(await until(() => spoken.includes(w.BOBO.pets.lines.moleAway), 9000), "time out: 「地鼠跑掉了，再聽一次。」");
    check(await until(() => g() === "up", 6000), "the moles come up again");
    click(rightHole());
    check(await until(() => spoken.includes(w.BOBO.pets.lines.moleHit)) && !!q(".mole-hole.hit"), "a hit: 「打到了！」 and the mole is bonked");
    for (let round = 3; round <= 5; round += 1) {
      check(await until(() => g() === "up", 6000), `round ${round} comes up`);
      click(rightHole());
      await until(() => g() !== "up", 3000);
    }
    const marks = JSON.stringify([...doc.querySelectorAll(".mole-stars i")].map((el) => el.className));
    check(!game() || doc.querySelectorAll(".mole-stars i.hit").length === 4, `four gold stars and one grey ${marks}`);
  } else {
    // Flip like a child with a good memory: remember what each card showed.
    const seen = {};
    const cardAt = (i) => q(`[data-act="flip"][data-i="${i}"]`);
    const label = (i) => (cardAt(i) && cardAt(i).querySelector("small") ? cardAt(i).querySelector("small").textContent : "");
    for (let turn = 0; turn < 12 && game(); turn += 1) {
      const open = [...doc.querySelectorAll('[data-act="flip"]:not([disabled])')].map((el) => Number(el.dataset.i));
      const known = Object.entries(seen).find(([, list]) => list.filter((i) => open.includes(i)).length === 2);
      let a1;
      let a2;
      if (known) [a1, a2] = known[1];
      else {
        a1 = open.find((i) => !Object.values(seen).flat().includes(i));
        click(cardAt(a1));
        const t = label(a1);
        (seen[t] = seen[t] || []).push(a1);
        a2 = (seen[t].find((i) => i !== a1 && open.includes(i)));
        if (a2 === undefined) a2 = open.find((i) => i !== a1 && !Object.values(seen).flat().includes(i));
        click(cardAt(a2));
        if (game()) {
          const t2 = label(a2);
          if (t2 && !(seen[t2] || []).includes(a2)) (seen[t2] = seen[t2] || []).push(a2);
        }
        await sleep(800);
        continue;
      }
      click(cardAt(a1));
      click(cardAt(a2));
      await sleep(50);
    }
  }
  check(await until(() => q('[data-screen="reward"]')), "the game ends with the 你好棒 screen of a small task");
  const cheers = ["你好棒，完成一個小任務了。", "你好棒，波波升級了！"];
  check(await until(() => spoken.some((line) => cheers.includes(line))), "the pet cheers as after any small task");
  const saved = JSON.parse(w.localStorage.getItem(`bobo.daily.v1.${kid}`));
  check(saved.tasks.find((task) => task.kind === "game").done, "the game task is done in today's plan");
  const rewards = JSON.parse(w.localStorage.getItem(`bobo.rewards.v1.${kid}`) || "{}");
  check(Object.keys(rewards.granted || {}).some((key) => key.includes("|game")), "it gives the small-task rewards (sticker and growth)");
  check(!(rewards.gamePlays > 0), "it does not use up the parent's daily 扭蛋 count");
  check(JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`)).gamesKnown.join() === GAME, "the game is remembered as played");
  const word = dataNode.wordsById[plan.tasks[plan.tasks.length - 1].itemIds[0]].text;
  check(await until(() => spoken.includes(`跟我說：${word}`), 12000), `說話練習 goes straight to the last small task's first question (${word})`);
  const box = JSON.parse(w.localStorage.getItem("bobo.analytics.v1") || "{}");
  const day = Object.values(box.days || {})[0];
  check(!!day && day.counts.minigame === 1 && !JSON.stringify(day.counts).includes("game-"), "the finished game counts in today's anonymous summary (on by default)");
  check(missing.length === 0, `every line has a recording${missing.length ? `: ${missing.join(" / ")}` : ""}`);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", GAME, err.message); process.exit(1); });
