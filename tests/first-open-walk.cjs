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
  check(!!fam && !!fam.querySelector("svg"), "the button for a second phone has a picture");
  check(!fam.textContent.includes("家庭碼") && fam.getAttribute("aria-label") === "和別支手機同步進度，每支手機都能繼續玩", `it says what it does (${fam.textContent})`);
  const page = A.doc.querySelector('[data-screen="welcome"]');
  check(page.querySelector("h1 img").alt === "大瓜小瓜" && !/不能代替|評估/.test(page.textContent), "the name of the app is there; the note for parents is not (it stands in 家長角落)");
  check(["rabbit", "bobo", "dino"].every((id) => page.querySelector(`[data-pet="${id}"] img`)), "three friends are there");
  click(A, '[data-act="family"]');
  const where = A.doc.getElementById("app").textContent;
  check(["家庭碼在別支手機裡", "首頁右上的齒輪 → 設定 → 最上面"].every((t) => where.includes(t)), "the page behind it says where the code is");
  check(A.doc.querySelector("[data-family-input]") && !A.doc.querySelector('[data-act="sync-create"]'), "and only takes a code");
  click(A, '[data-act="who"]');
  check(!A.doc.querySelector(".top"), "no top bar with coins on the welcome page");

  click(A, '[data-act="guest-start"]');
  await sleep(50);
  const kidsOf = (d) => d.w.BOBO.store.listProfiles();
  const big = (d) => d.doc.querySelector(".pick-big [data-pet]").dataset.pet;
  const nick = (d, id = "") => d.doc.querySelector(`[data-nick="${id}"]`);
  const type = (d, name, id) => { nick(d, id).value = name; nick(d, id).dispatchEvent(new d.w.Event("input", { bubbles: true })); };
  const pale = (d) => d.doc.querySelector('[data-act="save-pet"]').classList.contains("wait");
  check(screenName(A) === "pick-pet" && !A.doc.querySelector(".top"), `▶ 開始玩 goes to 選一隻好朋友 (${screenName(A)})`);
  check(kidsOf(A).length === 0 && !A.doc.querySelector('[data-act="who"]'), "no child is made yet, and there is no 先不要");
  check(A.spoken.includes("選一隻好朋友，再按綠色的勾勾。"), "the friend says how to pick");
  const ok = A.doc.querySelector('[data-act="save-pet"]');
  check(!!ok && ok.classList.contains("btn-ok") && !!ok.querySelector("svg"), "好了 is the green ✓ button");
  check(A.doc.querySelectorAll('[data-act="choose-pet"] img').length === 7 && big(A) === "bobo", "seven friends, 波波 to start with");

  check(!pale(A) && A.doc.querySelector(".pick-names").textContent.includes("可以不填"), "the first child can do without a nickname");
  type(A, "小安");
  click(A, '[data-act="choose-pet"][data-id="dog"]');
  check(big(A) === "dog" && A.doc.querySelector(".pick-pet.on").dataset.id === "dog" && nick(A).value === "小安", "the picked friend is shown large, and the typed name stays");
  click(A, '[data-act="save-pet"]');
  await sleep(50);
  check(screenName(A) === "set-sound", `好了 goes to the page on sound, only this first time (${screenName(A)})`);
  click(A, '[data-act="su-heard"]'); // this phone cannot listen: no page on the microphone
  check(screenName(A) === "home", `then home (${screenName(A)})`);
  check(kidsOf(A).map((k) => `${k.name} ${k.avatar}`).join() === "小安 🐶" && A.w.BOBO.store.loadMeta().petId === "dog", "one child with that name and friend, and an emoji for a phone with an older version");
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
  check(screenName(B) === "pick-pet" && big(B) === "bobo", "加小朋友 opens the same page, with a friend 小安 does not have");
  check(B.doc.querySelector("h1").textContent === "再加一個小朋友", "and says so");
  click(B, '.pick-go [data-act="who"]');
  check(screenName(B) === "who" && kidsOf(B).length === 1, "先不要 goes back and adds nobody");
  click(B, '[data-act="add-profile"]');
  check(pale(B) && nick(B).classList.contains("empty") && !B.doc.querySelector(".pick-names").textContent.includes("可以不填"), "a second child needs a nickname: 好了 is pale and the box is marked");
  click(B, '[data-act="save-pet"]');
  check(screenName(B) === "pick-pet" && kidsOf(B).length === 1 && B.doc.activeElement === nick(B), "好了 without it goes to the box");
  ["  ", "小朋友"].forEach((text) => { type(B, text); check(pale(B), `「${text}」 is no nickname`); });
  type(B, "小宇");
  check(!pale(B) && !nick(B).classList.contains("empty"), "with one, 好了 is green");
  click(B, '[data-act="choose-pet"][data-id="dog"]');
  click(B, '[data-act="save-pet"]');
  await sleep(20);
  check(screenName(B) === "home" && kidsOf(B).map((k) => k.name).join() === "小安,小宇", `好了 adds 小宇 and goes home (${screenName(B)})`);

  // Two children: the next open asks 是誰要玩呢？.
  const saved2 = {};
  for (let i = 0; i < B.w.localStorage.length; i += 1) { const k = B.w.localStorage.key(i); saved2[k] = B.w.localStorage.getItem(k); }
  const C = device(saved2);
  await sleep(300);
  check(screenName(C) === "who", `with two children the app asks who is playing (${screenName(C)})`);
  const look = [...C.doc.querySelectorAll(".who-card .face")].map((el) => `${el.dataset.pet} ${el.style.background}`);
  check(look.length === 2 && look.every((one) => one.startsWith("dog ")) && look[0] !== look[1], `two children with the same friend have two colours (${look})`);
  const order = [...C.doc.querySelectorAll('[data-screen="who"] button')].map((el) => el.dataset.act).join();
  check(order === "use-profile,use-profile,add-profile,family", `the children come first (${order})`);

  // A child without a friend yet (its data was cleared): the same page, with the name in it.
  const id = kidsOf(C)[0].id;
  C.w.BOBO.store.removeRaw(`bobo.meta.v1.${id}`);
  click(C, `[data-act="use-profile"][data-id="${id}"]`);
  check(screenName(C) === "pick-pet" && nick(C).value === "小安", "a child without a friend picks one, and keeps the name");
  click(C, '[data-act="choose-pet"][data-id="cat"]');
  click(C, '[data-act="save-pet"]');
  check(screenName(C) === "home" && kidsOf(C).length === 2 && C.w.BOBO.store.petOf(id) === "cat", "no third child is made");

  // A first child without a nickname: asked for when a second one comes.
  const D = device();
  await sleep(300);
  click(D, '[data-act="guest-start"]');
  click(D, '[data-act="save-pet"]');
  click(D, '[data-act="su-heard"]');
  check(screenName(D) === "home" && kidsOf(D)[0].name === "小朋友" && D.doc.querySelector(".who-mini").textContent.includes("小朋友"), "好了 without a nickname goes home");
  const one = kidsOf(D)[0].id;
  click(D, '[data-act="who"]');
  click(D, '[data-act="add-profile"]');
  check(nick(D, one) && nick(D, one).closest("label").querySelector('.face[data-pet="bobo"]'), "the first child's box is there too, beside its friend");
  type(D, "小美");
  check(pale(D), "one of two is not enough");
  type(D, "小安", one);
  click(D, '[data-act="choose-pet"][data-id="cat"]');
  check(!pale(D) && nick(D).value === "小美" && nick(D, one).value === "小安", "both stay when another friend is picked");
  click(D, '[data-act="save-pet"]');
  check(kidsOf(D).map((k) => `${k.name} ${D.w.BOBO.store.petOf(k.id)}`).join() === "小安 bobo,小美 cat" && D.w.BOBO.store.activeProfile().name === "小美", "both nicknames are kept, and the new child plays");

  // Children of an older version without nicknames.
  const E = device({ "bobo.profiles.v1": JSON.stringify({ activeId: "", profiles: ["k1", "k2", "k3"].map((k) => ({ id: k, name: "小朋友", avatar: "🍊", color: "#F4A261" })) }),
    ...Object.fromEntries([["k1", "rabbit"], ["k2", "dino"], ["k3", "rabbit"]].map(([k, pet]) => [`bobo.meta.v1.${k}`, JSON.stringify({ petId: pet, petChosen: true, helloSeen: true })])) });
  await sleep(300);
  const called = [...E.doc.querySelectorAll(".who-card strong")].map((el) => el.textContent).join();
  check(called === "兔子 1,小恐龍,兔子 2" && kidsOf(E).every((k) => k.name === "小朋友"), `they are called by their friends, and nothing is saved over (${called})`);
})().catch((err) => { console.log("CRASH", err); process.exitCode = 1; }).finally(() => process.exit());
