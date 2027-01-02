// TY 2026-12-24: 「檢查每個紀錄方式是否一致」. Every unit keeps what the child did after each
// question, so closing or refreshing the app in the middle of a round does not bring the same
// questions back. This walk plays part of a 學英文 and a 認識注音 round, "refreshes" (a new page
// with the same storage) and checks the next round goes on from there.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/progress-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const answerGate = require("./parent-gate.cjs");
const repo = process.argv[2] || path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const kid = "k1abc-prog01";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

function boot(saved) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const page = { w, doc: w.document, spoken: [], answer: () => "" };
  w.fetch = async (url) => (String(url).includes("manifest.json")
    ? { ok: true, status: 200, json: async () => manifest }
    : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = function play() {
    const src = this.src || "";
    const text = Object.keys(manifest.byText).find((key) => src.endsWith(manifest.byText[key]));
    if (text) page.spoken.push(text);
    setTimeout(() => this.dispatchEvent(new w.Event("ended")), 5);
    return Promise.resolve();
  };
  w.HTMLMediaElement.prototype.pause = () => {};
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => console.log("[page error]", ...a);
  Object.keys(saved).forEach((key) => w.localStorage.setItem(key, saved[key]));
  for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
  w.BOBO.stack.turn = () => false; // the usual rounds of 學英文; its games: tests/stack-walk.cjs
  w.BOBO.taigiGames.pick = () => ""; // nor those of 學台語: tests/market-walk.cjs, tests/taigi-tower-walk.cjs
  w.BOBO.speech.recognitionSupported = () => true;
  w.BOBO.speech.listen = () => new Promise((resolve) => setTimeout(() => resolve({ ok: true, transcript: page.answer(), alternatives: [] }), 30));
  page.q = (sel) => page.doc.querySelector(sel);
  page.click = (sel) => {
    const el = page.q(sel);
    if (!el) throw new Error(`no ${sel}. Screen: ${page.doc.getElementById("app").textContent.replace(/\s+/g, " ").slice(0, 300)}`);
    el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  };
  page.meta = () => JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`) || "{}");
  page.storage = () => {
    const out = {};
    for (let i = 0; i < w.localStorage.length; i += 1) { const key = w.localStorage.key(i); out[key] = w.localStorage.getItem(key); }
    return out;
  };
  page.until = async (fn, ms = 8000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) { if (fn()) return true; await sleep(20); }
    return false;
  };
  return page;
}

(async () => {
  const start = {
    "bobo.profiles.v1": JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    [`bobo.meta.v1.${kid}`]: JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo", taigi: { next: "animals", fruits: ["蘋果"] }, zhuyinHouse: { last: "house" } }),
  };

  // 學英文: meet apple, then the app is closed.
  let p = boot(start);
  await sleep(200);
  p.click('[data-act="english"]');
  check(await p.until(() => p.spoken.includes("en:apple")), "學英文 starts with apple");
  p.answer = () => "apple";
  check(await p.until(() => p.spoken.includes("en:banana")), "the child says apple and banana comes next");
  check((p.meta().englishMet || []).includes("apple"), `apple is kept as met at once (${(p.meta().englishMet || []).join()})`);
  check(!(p.meta().englishMet || []).includes("orange"), "orange is not met yet");
  check(JSON.stringify(p.meta().taigi) === JSON.stringify({ next: "animals", fruits: ["蘋果"] }), "學台語's record is still there after 學英文 saves");

  // Refresh: a new page with the same storage.
  p = boot(p.storage());
  await sleep(200);
  check(JSON.stringify(p.meta().taigi) === JSON.stringify({ next: "animals", fruits: ["蘋果"] }), "學台語's record is still there after a refresh");
  p.click('[data-act="english"]');
  check(await p.until(() => p.spoken.some((line) => /^en:/.test(line))), "學英文 starts again");
  const first = p.spoken.find((line) => /^en:/.test(line));
  check(first === "en:banana", `after a refresh 學英文 goes on with banana, not apple again (${first})`);

  // 認識注音: pass questions until a picture word has been asked, then refresh.
  p.click('[data-act="home"]');
  await sleep(50);
  p.click('[data-act="zhuyin"]');
  const before = (p.meta().zhuyinWords || []).length;
  let grew = false;
  for (let i = 0; i < 12 && !grew; i += 1) {
    await p.until(() => !!p.q('[data-act="zy-next"]'), 4000);
    if (!p.q('[data-act="zy-next"]')) break;
    p.click('[data-act="zy-next"]');
    if (p.q(".look-here")) { await sleep(720); p.click('[data-act="zy-next"]'); }
    await sleep(60);
    grew = (p.meta().zhuyinWords || []).length > before;
  }
  check(grew, `認識注音 keeps the picture words asked so far in the middle of a round (${(p.meta().zhuyinWords || []).length})`);
  const kept = (p.meta().zhuyinWords || []).slice();
  p = boot(p.storage());
  await sleep(200);
  check(JSON.stringify(p.meta().zhuyinWords || []) === JSON.stringify(kept), "they are still there after a refresh");

  // 學台語: a card shown, then its questions count in today's summary as 學英文's do.
  p.click('[data-act="taigi"]');
  await sleep(300);
  for (let i = 0; i < 3; i += 1) {
    if (p.q('[data-act="tw-next"]')) p.click('[data-act="tw-next"]');
    await sleep(200);
  }
  const box = JSON.parse(p.w.localStorage.getItem("bobo.analytics.v1") || "{}");
  const today = Object.values(box.days || {}).sort((x, y) => String(y.date).localeCompare(String(x.date)))[0];
  check(!!today && today.counts.english > 0, `學英文 counts in today's anonymous summary (${today && today.counts.english})`);
  check(!!today && today.counts.taigi > 0, `學台語 counts in today's anonymous summary (${today && today.counts.taigi})`);

  // 家長: 注音・英文・台語 progress (TY 2026-12-24: 家長紀錄要算進去).
  const btn = p.doc.createElement("button");
  btn.dataset.act = "parent";
  p.doc.getElementById("app").appendChild(btn);
  btn.dispatchEvent(new p.w.MouseEvent("click", { bubbles: true }));
  answerGate(p.doc);
  await sleep(50);
  const row = (id) => { p.click(`[data-act="fold"][data-id="score-${id}"]`); return p.q(`[data-fold="score-${id}"]`).textContent.replace(/\s+/g, " "); };
  check(/認識 1 \/ 105 個單字、0 \/ 26 字母/.test(row("english")), "家長 shows 學英文");
  check(/學過 4 \/ \d+ 個詞/.test(row("taigi")), "家長 shows 學台語");
  check(/會說 \d+ \/ 37 個注音/.test(row("zhuyin")), "家長 shows 認識注音");
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
