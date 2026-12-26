// 找出來 on a simulated iPhone (jsdom): the question alone, the picture after a miss or a silence, then
// 「跟我說」, and a tap on a picture that chooses nothing (TY, 2026-12-26: 「找出來 如果改成讓他用講的回答呢
// 講錯一次才出現圖片輔助」, 「乙，只放對的那張」).
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/find-walk.cjs [repo]
// SHOTS=dir keeps the pages. The microphone and the sounds are pretend.
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = process.argv[2] || path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => fs.readFileSync(path.join(repo, m[1]), "utf8"));
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const data = require(path.join(repo, "js/data.js"));
const daily = require(path.join(repo, "js/daily.js"));
const kid = "k1abc-fnd01";
const RATE = 24000;
const OPENS = 120; // the pretend phone's own time to open its microphone, ms
const SHOTS = process.env.SHOTS;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

function wave(file) {
  if (!process.env.REAL) {
    const taigi = file.includes("audio/taigi/");
    const out = new Float32Array(Math.round(RATE * (taigi ? 0.65 : 1.4)));
    out.fill(0.3, Math.round(RATE * 0.2), Math.round(RATE * 0.6));
    return Promise.resolve(out);
  }
  return new Promise((resolve, reject) => execFile("ffmpeg", ["-v", "error", "-i", path.join(repo, file), "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { encoding: "buffer", maxBuffer: 1 << 26 }, (err, out) => (err ? reject(err) : resolve(new Float32Array(out.buffer.slice(out.byteOffset, out.byteOffset + out.length))))));
}

function boot(meta, more) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const p = { w, lastSound: 0, recs: [] };
  Object.defineProperty(w.navigator, "userAgent", { value: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_6 like Mac OS X)" });
  w.fetch = async (url) => {
    if (String(url).includes("manifest.json")) return { ok: true, status: 200, json: async () => manifest };
    if (String(url).startsWith("audio/")) return { ok: true, status: 200, arrayBuffer: async () => String(url) };
    return { ok: false, status: 404, json: async () => ({}), text: async () => "" };
  };
  const param = () => ({ value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
  const node = () => ({ connect() {}, disconnect() {}, start() {}, stop() {}, gain: param(), frequency: param(), Q: param(), detune: param() });
  w.AudioContext = class {
    constructor() { this.state = "running"; this.sampleRate = RATE; this.destination = {}; }
    get currentTime() { return performance.now() / 1000; }
    resume() { return Promise.resolve(); }
    createBuffer(c, n) { return { duration: n / RATE, sampleRate: RATE, getChannelData: () => new Float32Array(n) }; }
    createOscillator() { return node(); }
    createGain() { return node(); }
    createBiquadFilter() { return node(); }
    createDynamicsCompressor() { return node(); }
    decodeAudioData(file) { return wave(file).then((all) => ({ duration: all.length / RATE, sampleRate: RATE, getChannelData: () => all })); }
    createBufferSource() {
      let timer = null;
      const src = Object.assign(node(), {
        start(at, from = 0, length = src.buffer.duration) {
          const all = src.buffer.getChannelData(0);
          let last = all.length - 1;
          while (last > 0 && Math.abs(all[last]) < 0.004) last -= 1;
          if (last > 0) p.lastSound = performance.now() + (last / RATE - from) * 1000;
          p.playing = true;
          timer = setTimeout(() => { p.playing = false; if (src.onended) src.onended(); }, length * 1000);
        },
        stop() { clearTimeout(timer); p.playing = false; p.lastSound = performance.now(); if (src.onended) setTimeout(src.onended, 0); },
      });
      return src;
    }
  };
  w.SpeechRecognition = class {
    start() {
      p.recs.push(this);
      this.gap = performance.now() - p.lastSound;
      this.over = p.playing;
      setTimeout(() => {
        if (this.done) return;
        this.live = true;
        if (this.onstart) this.onstart();
        if (this.onaudiostart) this.onaudiostart();
      }, OPENS);
    }
    say(text, isFinal) {
      if (this.onspeechstart) this.onspeechstart();
      if (text) this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal: !!isFinal })] });
    }
    end() { if (this.done) return; this.done = true; setTimeout(() => this.onend && this.onend(), 0); }
    stop() { this.stopped = true; this.end(); }
    abort() { this.end(); }
  };
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.scrollTo = () => {};
  w.console.error = (...a) => { check(false, `page error ${a.join(" ")}`); };
  const seed = Object.assign({
    "bobo.profiles.v1": { activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] },
    [`bobo.meta.v1.${kid}`]: Object.assign({ helloSeen: true, petChosen: true, petId: "bobo", zhuyinHouse: { last: "house" } }, meta),
  }, more);
  Object.keys(seed).forEach((key) => w.localStorage.setItem(key, JSON.stringify(seed[key])));
  scripts.forEach((code) => w.eval(code));
  w.BOBO.zyHouse.turn = () => false;
  p.q = (sel) => w.document.querySelector(sel);
  p.tap = (el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  p.click = (sel) => { if (!p.q(sel)) throw new Error(`no ${sel}: ${p.text()}`); p.tap(p.q(sel)); };
  p.text = () => w.document.getElementById("app").textContent.replace(/\s+/g, " ").slice(0, 200);
  p.until = async (fn, ms = 20000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) { if (fn()) return true; await sleep(4); }
    throw new Error(`waited in vain for ${fn}. Screen: ${p.text()}`);
  };
  p.shot = (name) => { if (SHOTS) fs.writeFileSync(path.join(SHOTS, `${name}.html`), w.document.documentElement.outerHTML); };
  return p;
}

function plan(change) {
  const made = daily.makePractice(daily.taipeiToday(), data, { profileId: kid });
  made.tasks.forEach((task) => { if (change(task) === false) { task.done = true; task.cursor = task.itemIds.length; } });
  made.usedIds = made.tasks.flatMap((task) => task.itemIds);
  return { [`bobo.daily.v1.${kid}`]: made };
}


const day = (ids) => plan((task) => { if (task.kind !== "comprehension") return false; task.itemIds = ids; return true; });
const saved = (p, key) => JSON.parse(p.w.localStorage.getItem(`bobo.${key}.v1.${kid}`));
const scene = (p) => (p.q(".find-scene") || { dataset: {} }).dataset.shows;
const pics = (p) => [...p.w.document.querySelectorAll(".find-pics img, .find-pics b")].map((el) => el.getAttribute("alt") || el.getAttribute("aria-label"));
const record = (p) => (saved(p, "history") || [])[0] || {};

async function start(ids, meta) {
  const p = boot(meta || {}, day(ids));
  await p.until(() => p.q('[data-screen="home"]'));
  await sleep(30);
  p.click('[data-act="start-day"]');
  await p.until(() => p.q('.find [data-mic]'));
  return p;
}
// The next time the microphone is really open.
async function live(p, n) {
  await p.until(() => p.recs[n - 1] && p.recs[n - 1].live && p.q(".listen-cue"));
  return p.recs[n - 1];
}
const answer = (rec, text) => { rec.say(text, true); rec.end(); };

const WALKS = {
  async right() {
    const p = await start(["b1-who-doctor", "find-rain"]);
    check(scene(p) === "question" && !pics(p).length && !!p.q(".mic-ear"), "the question alone, and the ear");
    p.shot("find-1-ear");
    const rec = await live(p, 1);
    check(rec.gap > 50 && rec.gap < 250 && !rec.over, "the microphone opens as soon as the question is said");
    p.shot("find-2-live");
    p.click(".find-scene");
    check(!rec.done && !!p.q(".listen-cue.find-jump") && p.recs.length === 1, "a tap on the thought only makes the microphone jump");
    answer(rec, "依我看是醫生");
    await p.until(() => p.q('[data-level="got-it"]'));
    check(pics(p).join() === "醫生", "right: there is the picture");
    p.shot("find-3-right");
    check(record(p).level === "got-it" && record(p).recognized === "依我看是醫生" && record(p).target === "醫生", "written down with what was heard");
    const next = await live(p, 2);
    check(/下雨/.test(p.q(".prompt").textContent), "the next question comes by itself");
    answer(next, "散");
    await p.until(() => p.q('[data-level="got-it"]'));
    await p.until(() => p.q('[data-screen="reward"]'));
    check(true, "散 is 傘, and the task is done");
    const totals = saved(p, "rewards");
    check(totals.coins >= 6, `coins for both (${totals.coins})`);
  },
  async wrong() {
    const p = await start(["b1-who-doctor", "find-rain"]);
    answer(await live(p, 1), "恐龍");
    await p.until(() => scene(p) === "answer");
    check(pics(p).join() === "醫生" && !p.q(".feedback") && !!p.q(".mic-ear"), "a miss: only the right picture, the same page, the ear");
    check(!/錯/.test(p.text()), "nobody says it was wrong");
    p.click(".find-scene");
    check(!!p.q(".mic-ear.find-jump"), "a tap on the picture while it is asked again: the ear jumps");
    const two = await live(p, 2);
    check(two.gap > 50 && two.gap < 250 && /誰會幫你看病/.test(p.q(".prompt").textContent), "the question again, and the microphone");
    p.shot("find-4-help");
    answer(two, "恐龍");
    const three = await live(p, 3);
    check(p.q(".prompt").textContent === "跟我說：醫生" && !!p.q(".find-scene.says"), "then 跟我說：醫生");
    p.shot("find-5-follow");
    answer(three, "一鬆");
    await p.until(() => p.q(".feedback"));
    check(/跟我一起說/.test(p.q(".feedback-say").textContent), "whatever was said after the friend is enough");
    p.shot("find-6-followed");
    check(record(p).level === "try" && record(p).attempts === 2, "but it is not written down as right");
    await live(p, 4);
    check(/下雨/.test(p.q(".prompt").textContent) && scene(p) === "question", "and on to the next");
  },
  async quiet() {
    const p = await start(["b1-who-doctor", "find-rain"]);
    (await live(p, 1)).end();
    await p.until(() => scene(p) === "answer");
    check(p.q(".caption").textContent === "看看圖，說說看。", "a child who says nothing gets the picture too");
    (await live(p, 2)).end();
    (await live(p, 3)).end();
    await p.until(() => p.q('.mic-slot .btn-primary[data-act="listen"]'));
    await sleep(700);
    check(p.recs.length === 3 && p.q(".prompt").textContent === "跟我說：醫生", "after three silences it waits for the child");
    check(!!p.q('[data-act="next"]'), "with a way on");
    p.click('[data-act="listen"]');
    const rec = await live(p, 4);
    answer(rec, "醫生");
    await p.until(() => p.q('[data-level="got-it"]'));
    check(true, "and goes on when the child speaks");
  },
  async look() {
    const p = await start(["b4-not-fruit", "b4-infer-wet"]);
    check(scene(p) === "all" && pics(p).length === 4 && !p.q(".find-scene button"), "a question about pictures shows them from the start");
    const one = await live(p, 1);
    p.shot("find-7-look");
    [...p.w.document.querySelectorAll(".find-pics *")].forEach((el) => p.tap(el));
    check(!one.done && !record(p).level && p.recs.length === 1, "tapping all of them answers nothing");
    answer(one, "香蕉");
    const two = await live(p, 2);
    check(pics(p).length === 4, "a miss: they stay");
    answer(two, "葡萄");
    const three = await live(p, 3);
    check(pics(p).join() === "紅蘿蔔", "then only the right one");
    p.shot("find-8-look-follow");
    answer(three, "紅蘿蔔");
    await p.until(() => p.q('[data-level="got-it"]'));
    check(true, "said after the friend");
    await live(p, 4);
    p.shot("find-9-long");
  },
  async noAuto() {
    const p = await start(["b1-who-doctor", "find-rain"], { autoListen: false });
    await p.until(() => p.q('.mic-slot .btn-primary[data-act="listen"]'));
    check(p.recs.length === 0, "自動收音 off: the child presses");
    p.click('[data-act="listen"]');
    answer(await live(p, 1), "恐龍");
    await p.until(() => scene(p) === "answer" && p.q('.mic-slot .btn-primary[data-act="listen"]'));
    p.click('[data-act="listen"]');
    answer(await live(p, 2), "醫生");
    await p.until(() => p.q('[data-level="got-it"]'));
    check(true, "the picture, and right the second time");
  },
};

(async () => {
  const only = process.env.ONLY;
  await Promise.all(Object.keys(WALKS).filter((name) => !only || only === name).map((name) => WALKS[name]().catch((err) => check(false, `${name}: ${err.message}`))));
  process.exit(process.exitCode || 0);
})();
