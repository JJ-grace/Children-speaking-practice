// The simpler screens (TY, 2026-12-26: 「現在畫面有沒有太複雜但沒必要可以簡化的」, 「除了 3 都做」) in a simulated
// phone: the bar over a question, no pet names, 家長角落 with 家庭碼 on top, and what 家長幫忙 said in 練習紀錄.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/simpler-walk.cjs
// SHOTS=<folder> also writes the screens as html, to look at.
const { phone, ready, check, until, sleep, START } = require("./phone.cjs");
const answerGate = require("./parent-gate.cjs");
const pets = require("../js/pets.js");
const DAY = new Date(START + 8 * 3600000).toISOString().slice(0, 10);
const NAMES = pets.pets.map((pet) => pet.name).concat("小花");
const text = (p) => p.doc.getElementById("app").innerHTML.replace(/說給波波聽/g, "");
const named = (p) => NAMES.filter((name) => text(p).includes(name));
const dots = (p) => p.all(".bar-dots i").map((el) => el.className);
const saved = (meta, rewards, more) => ({ saved: Object.assign({
  "bobo.profiles.v1": JSON.stringify({ activeId: "k1", profiles: [{ id: "k1", name: "安安", avatar: "🍊", color: "#F4A261" }] }),
  "bobo.meta.v1.k1": JSON.stringify(Object.assign({ helloSeen: true, petChosen: true, petId: "dog", petName: "小花", parentTab: "settings", gamesKnown: [] }, meta)),
  "bobo.rewards.v1.k1": JSON.stringify(Object.assign({ coins: 85, coinsEarned: 400, rooms: ["yard"], eggs: ["egg-1"], hatched: ["egg-1:rabbit"], petHome: { "egg-1": "yard" } }, rewards)),
}, more) });
const parent = async (p) => { p.click(".gear"); answerGate(p.doc); await until(() => p.screen() === "parent"); };

const parts = {
  async names() {
    const p = await ready(phone(saved()));
    check(!named(p).length && p.q(".who-mini").textContent.includes("安安"), `home: the child's name, no pet's (${named(p)})`);
    check(p.all(".home-map .place-ico").length === 4, "four small places on the button of 全部的家");
    p.shot("home");
    p.click(".home-map");
    check(p.all(".place-card").length > 5 && !named(p).length, "it opens 全部的家");
    p.click('[data-act="map-close"]');
    p.click(".room-arrow.next");
    p.shot("home-baby");
    check(!named(p).length && !p.q(".pet-stage-wrap").textContent.includes("小兔子"), "a baby's room has no name either");
    await parent(p);
    p.click('[data-act="fold"][data-id="friend"]');
    check(!named(p).length && !p.q("[data-pet-rename]"), "設定: no name to give the friend");
    p.click('[data-act="rechoose-pet"]');
    check(!named(p).length && !p.q("[data-pet-name]"), `選一隻好朋友: kinds only (${named(p)})`);
    p.shot("pick");
    p.click('[data-act="choose-pet"][data-id="cat"]');
    p.click('[data-act="save-pet"]');
    check(p.get("meta").petId === "cat" && p.get("meta").petName === "小花", "a name typed before is kept, only not shown");
    for (const act of ["shop", "collection", "gacha"]) {
      p.click(`.home-tiles [data-act="${act}"]`);
      check(!named(p).length, `${act}: no name (${named(p)})`);
      p.click('.top [data-act="home"]');
    }
  },

  async questions() {
    for (const [unit, sel] of [["math", ".home-math"], ["explore", ".home-ex"], ["zhuyin", ".home-zy"], ["english", ".home-en"], ["taigi", ".home-tw"]]) {
      const p = await ready(phone(saved({ mathLevelPick: 2 })));
      p.click(sel);
      await until(() => p.screen() === `${unit}-play`);
      const bar = [...p.q(".top").children].map((el) => el.className.split(" ")[0]).join();
      check(bar === "icon-btn,bar-dots,coin-chip", `${unit}: 回家, the dots and the coins (${bar})`);
      check(dots(p).filter((one) => one === "now").length === 1 && dots(p)[0] === "now" && dots(p).length >= 5, `${unit}: the first of ${dots(p).length}`);
      check(!p.q(".view .dots") && !named(p).length, `${unit}: no second row of dots, no name`);
      p.shot(`q-${unit}`);
    }
    const p = await ready(phone(saved()));
    p.click(".home-cta");
    await until(() => p.screen() === "item");
    check(dots(p)[0] === "now" && !/家長|小任務/.test(p.q("#app").textContent), "說話練習: dots only, nothing for a parent under it");
    check(!named(p).length, `說話練習: no name (${named(p)})`);
    p.shot("q-say");
  },

  async done() {
    const p = await ready(phone(saved()));
    const plan = p.get("daily");
    plan.tasks.forEach((task, i) => { task.done = i < plan.tasks.length - 1; task.cursor = 99; });
    const q = await ready(phone(saved({}, {}, { "bobo.daily.v1.k1": JSON.stringify(plan) })));
    q.click(".home-cta");
    await until(() => q.screen() === "day-done");
    for (const box of ["shut", "open"]) {
      const acts = q.all('[data-screen="day-done"] .btn').map((el) => el.dataset.act);
      check(acts.join() === "extra-round,stories" && q.all('[data-screen="day-done"] .btn svg').length === 2, `做完了, the box ${box}: 說話練習 and 聽故事, each with a picture (${acts})`);
      check(!named(q).length, "no name there");
      q.shot(`done-${box}`);
      if (box === "shut") q.click('[data-screen="day-done"] .treasure');
    }
  },

  async settings() {
    const p = await ready(phone(saved()));
    await parent(p);
    const heads = p.all('[data-parent-tab="settings"] > .card h2, .fold-head b').map((el) => el.textContent);
    check(heads.slice(0, 3).join() === "家庭碼,孩子,使用時間", `家庭碼 first, then the children, then the time (${heads})`);
    check(p.q('[data-act="sync-create"]') && p.q("[data-family-input]") && !p.q("[data-family-code]"), "家庭碼 is open; no code is made by itself");
    check(p.all(".fold").length === 8 && !p.q(".fold.open"), "the others are one row each");
    check(p.q('[data-fold="kids"]').textContent.includes("安安改名字"), "the row of the children says 改名字");
    p.shot("settings");
    for (const id of p.all(".fold").map((el) => el.dataset.fold)) p.click(`[data-act="fold"][data-id="${id}"]`);
    check(p.all(".fold.open .fold-body").length === 8, "each opens with a tap, and stays open");
    ["rename-profile", "confirm-clear", "rechoose-pet", "play-limit", "speak-level", "mt-pick-level", "focus-toggle", "auto-listen", "analytics-toggle"].forEach((act) => check(p.q(`[data-act="${act}"]`), `still there: ${act}`));
    p.shot("settings-open");
    p.click('[data-act="mt-pick-level"][data-id="3"]');
    p.click('[data-act="play-limit"][data-id="10"]');
    check(p.all(".fold.open").length === 8, "a choice leaves them open");
    check(p.q('[data-fold="levels"] span').textContent === "1 個自己選" && p.q('[data-fold="spins"] span').textContent === "10 次", "and the rows say how they are set now");
    p.q("[data-rename]").value = "小安";
    p.click('[data-act="rename-profile"]');
    check(p.q('[data-fold="kids"] span').textContent.startsWith("小安"), "a new name for the child");
    p.click('[data-act="home"]');
    await parent(p);
    check(!p.q(".fold.open"), "closed again the next time");
  },

  // A phone that does not let the app listen: the line for a grown-up is on the page by itself.
  async mic() {
    const p = await ready(phone(saved()));
    p.w.webkitSpeechRecognition = p.w.SpeechRecognition = class { start() { setTimeout(() => { this.onerror && this.onerror({ error: "not-allowed" }); this.onend && this.onend(); }, 1); } stop() {} abort() {} };
    p.click(".home-cta");
    await until(() => p.screen() === "item");
    for (let i = 0; i < 6 && !p.q(".mic-why"); i += 1) {
      await until(() => p.q(".mic-why") || p.q('.mic-slot [data-act="listen"]'), 2000);
      if (p.q('.mic-slot button[data-act="listen"]')) p.click('.mic-slot button[data-act="listen"]');
      await sleep(60);
    }
    check(p.q(".mic-why") && p.q(".mic-why").textContent.includes("請確認麥克風權限"), "the microphone is not allowed: what a grown-up can do");
    p.shot("mic-why");
  },

  // What 家長幫忙 said under a question is in 練習紀錄.
  async records() {
    const p0 = await ready(phone(saved()));
    const word = Object.values(p0.w.BOBO.data.wordsById).find((one) => one.text === "香蕉");
    const find = Object.values(p0.w.BOBO.data.comprehensionById)[0];
    const row = (id, more) => Object.assign({ id, at: START, date: DAY, level: "try", attempts: 1 }, more);
    const tell = Object.values(p0.w.BOBO.data.expressionById)[0];
    const list = [row("h1", { area: "articulation", itemId: word.id, target: word.text, recognized: "香標" }), row("h2", { area: "comprehension", itemId: find.id, target: "x", recognized: "不知道", recognitionPath: "on-device" }), row("h3", { area: "expression", itemId: tell.id, target: "y", recognized: "狗" })];
    const p = await ready(phone(saved({ parentTab: "report" }, {}, { "bobo.history.v1.k1": JSON.stringify(list) })));
    await parent(p);
    const help = p.all(".help-line").map((el) => el.textContent);
    check(help.length === 2 && /ㄒㄧㄤ.*ㄐㄧㄠ/.test(help[0]) && help[0].length > 14 && help[1].includes(tell.parent), `怎麼幫 under the records, not where the answer is told already: ${help.join(" | ")}`);
    check(!named(p).length, `no name in the records (${named(p)})`);
    p.shot("records");
  },
};

(async () => {
  const pick = process.argv.slice(2);
  await Promise.all(Object.keys(parts).filter((name) => !pick.length || pick.includes(name)).map((name) => parts[name]()));
  await sleep(10);
  process.exit(process.exitCode || 0);
})();
