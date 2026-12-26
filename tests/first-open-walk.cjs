// First open on a new phone (TY, 2026-12-23, 做法 2): the welcome page with ▶ 開始玩, then pick a
// friend, then home. Two taps, no typing. Next time the app opens straight into that child's home.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/first-open-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);

function device(storage) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {};
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  const spoken = [];
  if (storage) Object.keys(storage).forEach((k) => w.localStorage.setItem(k, storage[k]));
  for (const src of scripts) {
    w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
    if (src === "js/speech.js") {
      const sp = w.BOBO.speech;
      const raw = sp.speak.bind(sp);
      sp.speak = (text) => { spoken.push(text); return raw(text); };
    }
  }
  return { w, doc: w.document, spoken };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }
function click(d, sel) {
  const el = d.doc.querySelector(sel);
  if (!el) throw new Error(`no ${sel}. Screen: ${d.doc.getElementById("app").textContent.replace(/\s+/g, " ").slice(0, 300)}`);
  el.dispatchEvent(new d.w.MouseEvent("click", { bubbles: true }));
}
const screenName = (d) => (d.doc.querySelector("[data-screen]") || { dataset: {} }).dataset.screen;

(async () => {
  const A = device();
  await sleep(300);
  check(screenName(A) === "welcome", `a new phone opens on the welcome page (${screenName(A)})`);
  const start = A.doc.querySelector('[data-act="guest-start"]');
  check(!!start && !!start.querySelector("svg"), "▶ 開始玩 has a picture, not only words");
  const fam = A.doc.querySelector('[data-act="family"]');
  check(!!fam && !!fam.querySelector("svg"), "the 家庭碼 button has a key picture");
  check(!A.doc.querySelector(".top"), "no top bar with coins on the welcome page");

  click(A, '[data-act="guest-start"]');
  await sleep(50);
  check(screenName(A) === "pick-pet", `▶ 開始玩 goes to 選一隻好朋友 (${screenName(A)})`);
  const kids = A.w.BOBO.store.listProfiles();
  check(kids.length === 1 && kids[0].name === "小朋友", `one child named 小朋友 was made (${kids.map((k) => k.name).join(",")})`);
  check(A.spoken.includes("選一隻好朋友，再按綠色的勾勾。"), "the friend says how to pick");
  const ok = A.doc.querySelector('[data-act="save-pet"]');
  check(!!ok && ok.classList.contains("btn-ok") && !!ok.querySelector("svg"), "就選牠 is the green ✓ button");

  click(A, '[data-act="choose-pet"][data-id="dog"]');
  click(A, '[data-act="save-pet"]');
  await sleep(50);
  check(screenName(A) === "home", `就選牠 goes straight home (${screenName(A)})`);
  check(A.spoken.includes("我是你的好朋友。我們來玩！"), "the chosen friend says hello on the home page, without a name");

  // Next open: the same phone goes straight into 小朋友's home.
  const saved = {};
  for (let i = 0; i < A.w.localStorage.length; i += 1) { const k = A.w.localStorage.key(i); saved[k] = A.w.localStorage.getItem(k); }
  const B = device(saved);
  await sleep(300);
  check(screenName(B) === "home", `opening again goes straight home (${screenName(B)})`);

  // A second child added from 換人: no name needed.
  click(B, '[data-act="who"]');
  await sleep(20);
  check(screenName(B) === "who", "換人 shows 是誰要玩呢？");
  click(B, '[data-act="add-profile"]');
  click(B, '[data-act="save-profile"]');
  await sleep(20);
  check(B.w.BOBO.store.listProfiles().length === 2, "好了 with no name still adds a child");
  check(screenName(B) === "pick-pet", `then picks a friend (${screenName(B)})`);

  // Two children: the next open asks 是誰要玩呢？.
  const saved2 = {};
  for (let i = 0; i < B.w.localStorage.length; i += 1) { const k = B.w.localStorage.key(i); saved2[k] = B.w.localStorage.getItem(k); }
  const C = device(saved2);
  await sleep(300);
  check(screenName(C) === "who", `with two children the app asks who is playing (${screenName(C)})`);
})().catch((err) => { console.log("CRASH", err); process.exitCode = 1; }).finally(() => process.exit());
