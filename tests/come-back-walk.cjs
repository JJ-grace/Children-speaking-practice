// Another app and back, in 學數學 on a simulated iPhone (jsdom). TY, 2026-12-31: 「有開聲音的情況下，玩一玩
// 切去其他地方再回來就沒聲音 是為什麼」. The old audio context never says that it is closed and the first new one
// stands still; from a later tap on, the question and the sounds for a pick must both be heard on one that plays.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/come-back-walk.cjs
// What a real iPhone does after another app can only be tried on one.
const { boot, check, sleep } = require("./mic-walk.cjs");

(async () => {
  const p = boot({ mathLevelPick: 1 });
  const { w } = p;
  const all = [];
  const heard = []; // [which context, "voice" | "note"]
  const Base = w.AudioContext;
  w.AudioContext = class extends Base {
    constructor() { super(); this.nr = all.length; all.push(this); }
    get currentTime() { return this.nr === 0 && this.left ? this.left : this.nr === 1 ? 0 : performance.now() / 1000; }
    close() { return new Promise(() => {}); }
    suspend() { return Promise.resolve(); }
    createOscillator() { const node = super.createOscillator(); node.start = () => heard.push([this.nr, "note"]); return node; }
    createBufferSource() {
      const src = super.createBufferSource();
      const { start } = src;
      src.start = (...a) => { if (src.buffer.file) heard.push([this.nr, "voice"]); start(...a); };
      return src;
    }
  };
  const again = () => [...w.document.querySelectorAll("#app [data-act]")].find((el) => /再聽一次/.test(`${el.textContent}${el.getAttribute("aria-label") || ""}`));
  const see = (state) => {
    Object.defineProperty(w.document, "visibilityState", { value: state, configurable: true });
    w.document.dispatchEvent(new w.Event("visibilitychange"));
  };
  await p.until(() => p.q('[data-screen="home"]'));
  p.click('[data-act="math"]');
  await p.until(() => heard.some(([, what]) => what === "voice") && again());
  check(heard.every(([nr]) => nr === 0), "before he leaves, everything is heard on the first context");

  all[0].left = performance.now() / 1000;
  see("hidden");
  await sleep(50);
  see("visible");
  p.tap(again());
  await sleep(1300);
  p.tap(w.document.body); // not 再聽一次: the third one opens the page on sound
  await sleep(100);
  check(all.length === 3, `the one that stands still is replaced at a later tap (${all.length} made)`);
  heard.length = 0;
  p.tap(again());
  await p.until(() => heard.some(([, what]) => what === "voice"));
  check(heard.filter(([, what]) => what === "voice").every(([nr]) => nr === 2), "再聽一次 says the question again");

  heard.length = 0;
  const picks = () => [...w.document.querySelectorAll('#app [data-act="mt-pick"], #app [data-act^="mt-"]:not([disabled])')].filter((el) => el !== again() && !/回|再聽/.test(el.textContent));
  for (let i = 0; i < 12 && !heard.some(([, what]) => what === "note"); i += 1) {
    const list = picks();
    if (list.length) p.tap(list[i % list.length]);
    await sleep(120);
  }
  const notes = heard.filter(([, what]) => what === "note");
  check(notes.length > 0 && notes.every(([nr]) => nr === 2), `the sound for a pick is on the new one too (${notes.length} notes)`);
  process.exit(process.exitCode || 0);
})();
