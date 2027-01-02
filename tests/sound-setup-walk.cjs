// 聲音和麥克風 (TY, 2026-12-28) on a simulated iPhone: the two pages of the first set-up, every speaking unit with
// the microphone left off, and 再聽一次 pressed three times. The phone is the one of tests/mic-walk.cjs.
// Run: node tests/sound-setup-walk.cjs (ONLY=setup, refused, thrice, settings or off-<unit> for one part)
const fs = require("fs");
const path = require("path");
const { boot, plan, UNITS, check, sleep, kid } = require("./mic-walk.cjs");
const answerGate = require("./parent-gate.cjs");
const byText = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
const textOf = Object.fromEntries(Object.keys(byText).map((text) => [byText[text], text]));

const screen = (p) => (p.q("[data-screen]") || { dataset: {} }).dataset.screen;
const saved = (p, key) => JSON.parse(p.w.localStorage.getItem(key));
const said = (p) => (p.played || []).map((file) => textOf[String(file).split("?")[0]] || file);
const NEW = { "bobo.profiles.v1": undefined, [`bobo.meta.v1.${kid}`]: undefined };
const quiet = (p) => p.until(() => !p.playing).then(() => sleep(60)).then(() => p.until(() => !p.playing));

async function firstTime(p) {
  await p.until(() => screen(p) === "welcome");
  p.click('[data-act="guest-start"]');
  p.click('[data-act="save-pet"]');
}

const PARTS = {
  async setup() {
    const p = boot({}, NEW);
    await firstTime(p);
    check(screen(p) === "set-sound" && !p.recs.length, "after the friend: 請先確認聲音已開啟, and no question of the phone yet");
    await quiet(p);
    p.played = [];
    p.click('[data-act="su-hear"]');
    await p.until(() => p.playing);
    check(said(p).join() === "有聽到聲音，就請按綠色的按鈕。", `播放測試 says a line (${said(p)})`);
    p.click('[data-act="su-silent"]');
    check(screen(p) === "sound-help" && p.text().includes("關閉靜音") && p.text().includes("鈴鐺") && p.text().includes("音量鍵"), "沒聽到 shows how to turn the sound on");
    p.click('[data-act="su-hear"]');
    await p.until(() => p.playing);
    p.click('[data-act="su-heard"]');
    check(screen(p) === "set-mic" && ["說話練習需允許麥克風權限", "遊戲中有練習說話的單元，會用手機的語音辨識，將聲音轉成文字後比對。", "麥克風只在孩子回答時開啟，我們不會收到或保存錄音。"].every((t) => p.text().includes(t)), "有聽到: the page on the microphone, with what it is for");
    p.click('[data-act="su-mic-yes"]');
    check(p.recs.length === 1 && !p.playing, "同意 opens the microphone in the same tap, with nothing playing");
    const rec = p.recs[0];
    await p.until(() => rec.live && p.text().includes("正在聽"));
    check(!p.q(".su-go"), "nothing on the page can cut it short");
    rec.say("你好", true);
    await sleep(300);
    check(!rec.stopped && screen(p) === "set-mic", "it is left to end by itself");
    rec.end();
    await p.until(() => p.text().includes("聽到了"));
    await p.until(() => screen(p) === "home");
    check(saved(p, "bobo.mic.v1") === "on" && !rec.stopped, "then home, with the microphone on");
    await quiet(p);
    p.click('[data-act="zhuyin"]');
    await p.until(() => p.recs.length === 2 || p.q('[data-act="zy-pick"]') || p.q(".zy"));
    check(true, "and on to a unit");
  },

  async refused() {
    const p = boot({}, NEW);
    await firstTime(p);
    p.click('[data-act="su-heard"]');
    p.click('[data-act="su-mic-yes"]');
    p.recs[0].onerror({ error: "not-allowed" });
    await p.until(() => screen(p) === "home");
    check(saved(p, "bobo.mic.v1") === "off", "不允許 on the phone's own question: home, as with 先不用, and no error page");
    const q = boot({}, NEW);
    await firstTime(q);
    q.click('[data-act="su-heard"]');
    q.click('[data-act="su-mic-no"]');
    check(screen(q) === "home" && saved(q, "bobo.mic.v1") === "off" && !q.recs.length, "先不用: home, and the phone asked nothing");
  },

  async settings() {
    const p = boot({}, { "bobo.mic.v1": "off" });
    await p.until(() => screen(p) === "home");
    check(!p.q('[data-act="su-hear"]'), "a family that plays already is not sent through the set-up");
    p.click('[data-act="parent-hold"]');
    answerGate(p.w.document, true);
    p.click('[data-act="parent-tab"][data-id="settings"]');
    check(p.q('[data-fold="mic"]').textContent.includes("已關閉"), "設定 says that the microphone is off");
    p.click('[data-act="fold"][data-id="mic"]');
    p.click('[data-act="mic-on"]');
    p.click('[data-act="su-mic-yes"]');
    p.recs[0].end();
    await p.until(() => screen(p) === "parent");
    check(p.q('[data-fold="mic"] .fold-head').textContent.includes("已開啟") && saved(p, "bobo.mic.v1") === "on", "打開麥克風 asks the phone and comes back to 設定");
    p.click('[data-act="mic-off"]');
    check(saved(p, "bobo.mic.v1") === "off", "and off again");
  },

  async thrice() {
    const p = boot({}, { "bobo.mic.v1": "off" });
    await p.until(() => screen(p) === "home");
    p.click('[data-act="math"]');
    await p.until(() => p.q('[data-act="mt-again"]'));
    const question = p.q(".view").textContent;
    p.click('[data-act="mt-again"]');
    p.click('[data-act="mt-again"]');
    check(screen(p) === "math-play", "two presses only say it again");
    p.click('[data-act="mt-again"]');
    check(screen(p) === "sound-help" && !p.playing, "the third opens the page on sound");
    await sleep(200);
    p.played = [];
    p.click('[data-act="su-heard"]');
    check(screen(p) === "math-play" && p.q(".view").textContent === question, "有聽到: back on the same question");
    await p.until(() => p.playing);
    check(said(p).length > 0, `which is said again (${said(p)[0]})`);
    [1, 2, 3, 4].forEach(() => p.click('[data-act="mt-again"]'));
    check(screen(p) === "math-play", "it comes only once while the app is open");
  },
};

// With the microphone off: the question, a while for the child, the example, 下一個. The phone is never asked.
Object.keys(UNITS).forEach((name) => {
  PARTS[`off-${name}`] = async () => {
    const u = UNITS[name];
    const p = boot({}, Object.assign({ "bobo.mic.v1": "off" }, u.more && u.more()));
    await p.until(() => screen(p) === "home");
    await sleep(30);
    p.click(u.open);
    const steps = { session: "[data-act=next]", ls: "[data-act=ls-next]", zy: "[data-act=zy-next]", en: "[data-act=en-next]", tw: "[data-act=tw-next]" };
    const alone = () => /自己說說看，再按下一[個題]。/.test(p.text());
    let seen = 0;
    const start = Date.now();
    let shown = !["ls", "zy", "en"].includes(name);
    for (let i = 0; i < 30 && (!seen || !shown) && Date.now() - start < 60000; i += 1) {
      if (name === "session") { await p.until(alone); await quiet(p); }
      else await p.until(() => alone() || (p.q(steps[name]) && !p.q("[data-mic]") && !p.playing) || p.q('[data-phase="done"], [data-act="ls-place"], [data-act="zy-pick"], [data-act="en-pick"]'));
      if (alone()) {
        seen += 1;
        const type = (p.q("[data-step]") || { dataset: {} }).dataset.step || "";
        if (seen === 1) {
          check(!p.q(".mic-slot .btn-primary, .listen-cue"), `${name}: nothing to press for the microphone`);
          check(!!p.q(`.btn-primary${steps[name]}`), `${name}: 下一個 is the big button`);
          p.shot(`off-${name}`);
        }
        if (!["meet"].includes(type) && name !== "tw" && name !== "session") {
          await quiet(p);
          p.played = [];
          await p.until(() => p.playing, 5000);
          check(said(p).length > 0, `${name} ${type}: the example comes after a while (${said(p)[0]})`);
          await quiet(p);
          check(alone(), `${name} ${type}: and waits for 下一個`);
          shown = true;
        }
      }
      if (p.q('[data-phase="done"]')) break;
      const go = p.q(steps[name]);
      if (go) p.tap(go);
      if (go && p.q(".look-here")) { await sleep(720); p.tap(p.q(steps[name])); } // a game: js/skip-guard.js
      await sleep(40);
    }
    check(seen > 0, `${name}: ${seen} questions said alone`);
    check(!p.recs.length, `${name}: the phone was never asked for the microphone`);
    const score = Object.keys((saved(p, `bobo.rewards.v1.${kid}`) || {}).score || {});
    check(!score.length, `${name}: nothing is counted as wrong (${score})`);
    check(shown, `${name}: an example was heard`);
  };
});

// 找出來 and 說一說: the answer is said when the child has had time.
["comprehension", "expression"].forEach((kind) => {
  PARTS[`off-${kind}`] = async () => {
    const p = boot({}, Object.assign({ "bobo.mic.v1": "off" }, plan((task) => task.kind === kind)));
    await p.until(() => screen(p) === "home");
    await sleep(30);
    p.click('[data-act="start-day"]');
    await p.until(() => p.q(`[data-kind="${kind}"]`));
    await p.until(() => said(p).some((line) => /^(跟我說：|我說一次，你跟著說：)/.test(line)));
    check(!!p.q("[data-act=next].btn-primary") && !p.recs.length, `${kind}: the question, then the example, and 下一個 (${said(p).slice(-2)})`);
    p.shot(`off-${kind}`);
    p.click("[data-act=next]");
    await sleep(50);
    check(!!p.q(`[data-kind="${kind}"]`), `${kind}: 下一個 goes on`);
  };
});

(async () => {
  const only = process.env.ONLY;
  await Promise.all(Object.keys(PARTS).filter((name) => !only || only === name).map((name) => PARTS[name]().catch((err) => check(false, `${name}: ${err.message}`))));
  process.exit(process.exitCode || 0);
})();
