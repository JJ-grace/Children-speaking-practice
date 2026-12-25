// 小小探險家, 聽聲音 in a simulated phone (jsdom): the sound plays after the question; the whole scene is a
// button that plays only the sound, again and again, and lights up meanwhile.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/explore-listen-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const textOf = Object.fromEntries(Object.keys(manifest.byText).map((text) => [manifest.byText[text], text]));
const explore = require("../js/explore.js");
const kid = "k1abc-exp001";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

// One phone; saved holds its localStorage, so a second one is the same phone after a refresh.
function phone(saved) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const spoken = [];
  const lit = []; // [what is said, the card that is lit at that moment]
  let slow = 3; // how long a recording plays here, in ms
  w.fetch = async (url) => (String(url).includes("manifest.json")
    ? { ok: true, status: 200, json: async () => manifest }
    : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = function play() {
    const src = this.src || "";
    const file = src.slice(src.indexOf("audio/"));
    const text = textOf[file];
    if (text) spoken.push(text);
    const play = {};
    this.now = play;
    setTimeout(() => {
      if (this.now !== play) return; // cut off by another line
      if (text) lit.push([text, [...w.document.querySelectorAll(".ex-card.saying")].map((el) => el.dataset.value).join("+")]);
      this.dispatchEvent(new w.Event("ended"));
    }, slow);
    // As in a browser: a play that is cut off by the next one is rejected.
    return new Promise((resolve, reject) => { queueMicrotask(() => { if (this.now === play) resolve(); else reject(new Error("aborted")); }); });
  };
  w.HTMLMediaElement.prototype.pause = function pause() { this.now = null; };
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => check(false, `[page error] ${a.join(" ")}`);
  Object.keys(saved).forEach((key) => w.localStorage.setItem(key, saved[key]));
  for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
  const doc = w.document;
  const q = (sel) => doc.querySelector(sel);
  const all = (sel) => [...doc.querySelectorAll(sel)];
  const tap = (el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  const click = (sel) => { if (!q(sel)) throw new Error(`no ${sel}: ${doc.getElementById("app").textContent.replace(/\s+/g, " ").slice(0, 200)}`); tap(q(sel)); };
  const get = (name) => JSON.parse(w.localStorage.getItem(`bobo.${name}.v1.${kid}`) || "{}");
  const keep = () => Object.fromEntries(Array.from({ length: w.localStorage.length }, (_, i) => w.localStorage.key(i)).map((key) => [key, w.localStorage.getItem(key)]));
  return { w, spoken, lit, pace: (ms) => { slow = ms; }, doc, q, all, tap, click, meta: () => get("meta"), coins: () => get("rewards").coins || 0, keep };
}
async function until(fn, ms = 6000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(10); }
  return false;
}

function shot(p, name) {
  if (!process.env.SHOTS) return;
  fs.mkdirSync(process.env.SHOTS, { recursive: true });
  fs.writeFileSync(path.join(process.env.SHOTS, `${name}.html`), p.doc.body.innerHTML);
}

(async () => {
  // Everything else was seen just now, so the round is made of 聽聲音.
  const others = explore.KEYS.filter((id) => !explore.byId(id).sound);
  const p = phone({
    "bobo.profiles.v1": JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    [`bobo.meta.v1.${kid}`]: JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo", exploreMet: others, exploreKnown: others, played: { explore: Object.fromEntries(others.map((id) => [id, 1])) } }),
  });
  await sleep(300);
  p.pace(60);
  p.click('[data-act="explore"]');
  const view = () => p.q('[data-screen="explore-play"]');
  const row = explore.byId(view().dataset.id);
  check(Boolean(row.sound), `the round starts with ${row.id}`);
  const key = `sound:${row.sound}`;
  check(!!p.q('button.ex-play[data-act="ex-sound"] svg'), "the scene is a button");
  check(await until(() => p.spoken.includes(key)) && p.spoken[p.spoken.indexOf(key) - 1] === row.say, `${row.say} then ${key}`);
  check(await until(() => !!p.q(".ex-play.playing")), "it glows while the sound is heard");
  check(await until(() => !!p.q(".ex-card.saying") && !p.q(".ex-play.playing")), "then the cards are named, and the light moves to them");
  const from = p.spoken.length;
  p.click(".ex-play");
  await sleep(20);
  check(!p.q(".ex-card.saying"), "a tap stops the cards");
  await until(() => p.spoken.slice(from).includes(key));
  p.click(".ex-play");
  await sleep(400);
  check(p.spoken.slice(from).every((text) => text === key) && p.spoken.length >= from + 2, `only the sound, every time: ${p.spoken.slice(from).join(" ")}`);
  check(!p.q(".ex-play.playing") && view().dataset.phase === "guess", "it goes dark again, and the question waits");
  const at = p.spoken.length;
  p.click(`[data-act="ex-guess"][data-value="${row.right}"]`);
  check(await until(() => p.spoken.slice(at).includes(key)), `after the answer: ${p.spoken.slice(at).join(" ")}`);
  check(p.spoken.slice(at).indexOf(key) > p.spoken.slice(at).indexOf(row.why), "the sound comes last");
  process.exit();
})().catch((error) => { console.log("FAIL", error); process.exit(1); });
