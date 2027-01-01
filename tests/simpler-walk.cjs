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
    check(p.all(".home-photos .photo").length === 2, "two photos of places on the button of 全部的家");
    p.shot("home");
    p.click(".home-photos");
    check(p.all(".place-card").length > 5 && !named(p).length, "it opens 全部的家");
    p.click('[data-act="map-close"]');
    p.click(".home-photos");
    p.click('[data-act="map-go"][data-id="yard"]');
    p.shot("home-baby");
    check(!named(p).length && p.screen() === "place" && !p.q(".place-screen").textContent.includes("小兔子"), "a baby's place has no name either");
    p.click(".go-map");
    p.click('[data-act="map-go"][data-id="home"]'); // the shop opens on the place visited last; 院子 sells 小花圍籬
    p.click('[data-act="home"]');
    // The friend is chosen once, the first time a child plays.
    const first = await ready(phone(saved({ petChosen: false, helloSeen: false, petId: "" })));
    if (first.screen() !== "pick-pet") first.click('[data-act="use-profile"]');
    check(first.screen() === "pick-pet" && !named(first).length && !first.q("[data-pet-name]"), `選一隻好朋友: kinds only (${named(first)})`);
    first.shot("pick");
    first.click('[data-act="choose-pet"][data-id="cat"]');
    first.click('[data-act="save-pet"]');
    check(first.get("meta").petId === "cat" && first.get("meta").petName === "小花", "a name typed before is kept, only not shown");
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
      // 小小探險家 asks about round (圓圓) things and small flowers (小花): words there, not names.
      check(!p.q(".view .dots") && !named(p).filter((name) => unit !== "explore" || !["圓圓", "小花"].includes(name)).length, `${unit}: no second row of dots, no name`);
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
    await until(() => q.screen() === "say-done");
    const acts = q.all('[data-screen="say-done"] .btn').map((el) => el.dataset.act);
    check(acts.join() === "start-day,stories,home" && q.all('[data-screen="say-done"] .btn svg').length === 3, `a round is over: 再玩一次, 聽故事 and 回首頁, each with a picture (${acts})`);
    check(!named(q).length, "no name there");
    const line = "你好棒，這一輪說話練習做完了！";
    check(await until(() => q.spoken.includes(line)), "and it is said");
    q.shot("say-done");
    q.click('[data-screen="say-done"] [data-act="stories"]');
    check(q.screen() === "stories", "聽故事 from there");
    q.click('.top [data-act="home"]');
    const cta = (one) => [one.q(".home-cta").dataset.act, Boolean(one.q(".home-cta .ico-say"))].join();
    check(cta(q) === "start-day,true", "home: the same button as before the round");
    q.click(".home-cta");
    check(["item", "game", "listen-story"].includes(q.screen()) && q.get("daily").round === 1, `and it starts another round (${q.screen()})`);

    // A phone that got the new version in the middle of the day, with the box of before still shut or open.
    for (const [box, celebrated] of [["", false], ["", true], [plan.date, true]]) {
      const done = JSON.parse(JSON.stringify(plan));
      done.tasks.forEach((task) => { task.done = true; });
      done.celebrated = celebrated;
      const own = { coins: 33, openedTreasure: box, stamps: ["2026-12-24", "2026-12-25"], streak: 2, lastStamp: "2026-12-25", ownedOutfits: ["w-crown"], wear: { "me.head": "w-crown" } };
      const old = await ready(phone(saved({}, own, { "bobo.daily.v1.k1": JSON.stringify(done) })));
      check(cta(old) === "start-day,true" && !/寶盒/.test(old.doc.body.innerHTML), `the day was done, the box ${box ? "open" : "shut"}: the same button, no box`);
      old.click(".home-cta");
      await sleep(30);
      const now = old.get("rewards");
      check(old.get("daily").round === 1 && old.screen() !== "home", "a tap plays on");
      check(now.coins >= 33 && now.streak === 2 && now.stamps.length === 2 && now.ownedOutfits.includes("w-crown") && now.wear["me.head"] === "w-crown", "nothing is lost");
    }
    // Open over midnight: the button starts the new day's own practice.
    const late = JSON.parse(JSON.stringify(plan));
    late.tasks.forEach((task) => { task.done = true; });
    const night = await ready(phone(saved({}, {}, { "bobo.daily.v1.k1": JSON.stringify(late) })));
    night.now += 86400000;
    night.click(".home-cta");
    check(night.get("daily").date !== plan.date && (night.get("daily").round || 0) === 0, `the next day begins (${night.get("daily").date})`);
  },

  // 「孩子的那個看不出能改名字，家長頁再思考一下排版，好朋友 也可以拿掉了」, 「扭蛋次數不限」, 「聲音好像也可以拿掉」.
  async settings() {
    const kids = [["k1", "安安"], ["k2", "樂樂🍉"], ["k3", "小花小草妹妹"]];
    const p = await ready(phone(saved({ gameLimit: 3, autoListen: false }, {}, { "bobo.profiles.v1": JSON.stringify({ activeId: "k1", profiles: kids.map(([id, name]) => ({ id, name, avatar: "🍊", color: "#F4A261" })) }) })));
    if (p.screen() === "who") p.click('[data-act="use-profile"][data-id="k1"]');
    await parent(p);
    const heads = p.all('[data-parent-tab="settings"] h2').map((el) => el.firstChild.textContent);
    check(heads.join() === "家庭碼,孩子,安安的設定,使用時間,其他", `家庭碼 first, then the children, then whose settings these are (${heads})`);
    check(p.q('[data-act="sync-create"]') && p.q("[data-family-input]") && !p.q("[data-family-code]"), "家庭碼 is open; no code is made by itself");
    const rows = p.all(".fold").map((el) => el.dataset.fold);
    check(rows.join() === "every,rest,limit,nap,levels,focus,consent,privacy,clear" && !p.q(".fold.open"), `the others are one row each (${rows})`);
    check(p.all(".kid-row").length === 3 && p.all(".kid-row").every((el, i) => el.querySelector("b").textContent === kids[i][1] && el.querySelector('[data-act="name-kid"]').textContent === "修改綽號"), "each child has a line with 改綽號 beside the name");
    check(p.all(".kid-row small").length === 1 && p.q('[data-kid="k1"] small'), "the child who plays now is marked");
    check(!p.q('[data-act="ask-delete"]') && !p.q("[data-rename]"), "nothing to delete or type before 改綽號");
    p.shot("settings");
    p.click('[data-act="name-kid"][data-id="k2"]');
    check(p.all("[data-rename]").length === 1 && p.q("[data-rename]").value === "樂樂🍉" && p.doc.activeElement === p.q("[data-rename]") && p.all(".kid-row").length === 2, "改綽號: the name can be typed there");
    p.shot("settings-name");
    p.click('[data-act="name-cancel"]');
    check(p.all(".kid-row").length === 3, "不改了");
    p.click('[data-act="name-kid"][data-id="k2"]');
    p.q("[data-rename]").value = "小樂";
    p.click('[data-act="rename-profile"]');
    check(p.all(".kid-row b")[1].textContent === "小樂" && !p.q("[data-rename]"), "a new name for the child");
    const look = p.all(".kids-card .face").map((el) => el.style.background);
    check(look.length === 3 && new Set(look).size === 3, `the three children look different (${look})`);
    p.click('[data-act="name-kid"][data-id="k3"]');
    p.click('[data-act="ask-delete"]');
    check(p.screen() === "confirm-delete" && p.q("#app").textContent.includes("小花小草妹妹"), "刪除 asks first");
    p.click('.view [data-act="parent"]');
    p.click('[data-act="name-cancel"]');
    for (const id of rows) p.click(`[data-act="fold"][data-id="${id}"]`);
    check(p.all(".fold.open .fold-body").length === 9, "each opens with a tap, and stays open");
    ["rest-every", "rest-for", "day-limit", "nap-toggle", "speak-level", "mt-pick-level", "focus-toggle", "analytics-toggle", "confirm-clear"].forEach((act) => check(p.q(`[data-act="${act}"]`), `still there: ${act}`));
    check(!p.q('[data-act="rechoose-pet"], [data-act="play-limit"], [data-act="auto-listen"]'), "好朋友, 扭蛋次數 and 聲音 are gone");
    check(/不會收到或保存錄音/.test(p.q('[data-fold="privacy"]').textContent) && /Apple 或 Google/.test(p.q('[data-fold="privacy"]').textContent), "隱私: where a voice may go");
    const NOTE = "這是在家玩的練習，不能代替專業評估。";
    const noted = () => p.q('[data-screen="parent"]').textContent.split("不能代替").length - 1 === 1 && p.q('[data-screen="parent"]').lastElementChild.textContent === NOTE;
    check(noted(), "the note for parents stands once, at the very bottom");
    p.click('[data-act="parent-tab"][data-id="report"]');
    check(noted(), "and under 孩子的表現 too");
    p.click('[data-act="parent-tab"][data-id="settings"]');
    p.shot("settings-open");
    p.click('[data-act="mt-pick-level"][data-id="3"]');
    p.click('[data-act="day-limit"][data-id="30"]');
    check(p.all(".fold.open").length === 9, "a choice leaves them open");
    check(p.q('[data-fold="levels"] span').textContent === "1 項自訂" && p.q('[data-fold="limit"] span').textContent === "30 分", "and the rows say how they are set now");
    check(p.get("meta").gameLimit === 3 && p.get("meta").autoListen === false, "what was picked in the old settings is not touched");
    p.click('[data-act="home"]');
    await parent(p);
    check(!p.q(".fold.open") && !p.q("[data-rename]"), "closed again the next time");
  },

  // The code of the family, short.
  async family() {
    const p = await ready(phone(saved({}, {}, { "bobo.sync.v1": JSON.stringify({ code: "ABCD2345WXYZ", lastOk: START - 60000, docs: {} }) })));
    await parent(p);
    check(p.q("[data-family-code]").textContent === "ABCD-2345-WXYZ" && p.q("[data-sync-line]") && p.q('[data-act="sync-now"]'), "家庭碼: the code, when it was last shared, and 現在同步");
    p.shot("settings-code");
    p.click('[data-act="sync-leave"]');
    check(p.q('[data-act="sync-leave-yes"]') && p.q('[data-act="sync-cancel"]'), "這台停止同步 asks first");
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
    p.click('[data-act="fold"][data-id="records"]');
    const rows = p.all(".say-row").map((el) => el.textContent.replace(/\s+/g, " ").trim());
    check(rows.length === 3 && /^香蕉 ?聽到「香標」 ?未答對 ?練習方式$/.test(rows[0]) && rows[1].startsWith(`${find.speak}（${find.answer}）`) && !p.q(".help-line"), `a line for each question, with what was asked: ${rows.join(" | ")}`);
    const help = [0, 1].map((i) => { p.all('.say-row [data-act="fold"]')[i].click(); const said = p.q(".help-line").textContent; p.all('.say-row [data-act="fold"]')[i].click(); return said; });
    check(p.all('.say-row [data-act="fold"]').length === 2 && /ㄒㄧㄤ.*ㄐㄧㄠ/.test(help[0]) && help[0].length > 14 && help[1].includes(tell.parent), `怎麼幫 after a tap, not where the answer is told already: ${help.join(" | ")}`);
    check(p.all(".say-day").length === 1 && !/好朋友|標記|做到了|手機/.test(rows.join()), "the day once, and none of the long lines");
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
