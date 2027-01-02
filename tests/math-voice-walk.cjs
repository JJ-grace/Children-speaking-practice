// The page that explains a 學數學 answer says every line to its end (TY, 2026-12-25: 「數學的 語音有斷掉的
// 2x2 格子 要選 邏輯的 解釋沒完整」). A simulated phone plays every recording for as long as it really
// is, on a clock that runs faster, through every kind of question, right and wrong answers. It fails
// when a line has no recording, is left out, or is stopped before its end.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/math-voice-walk.cjs
// node tests/math-voice-walk.cjs ask: instead, the question of every kind, also the first time it is met
// (TY, 2026-12-26: 「這題沒有念題目 不知道在說蘋果」): it is said to its end as soon as it opens and
// after 再聽一次, before anything else, and no card glows.
// After it, or after all: only these kinds, by the beginning of their names (node tests/math-voice-walk.cjs all uncover,track).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const math = require(path.join(repo, "js/math.js"));
const games = require(path.join(repo, "js/math-till.js"));
const movies = require(path.join(repo, "js/math-show.js"));
const chimes = require(path.join(repo, "js/chimes.js"));
const textOf = Object.fromEntries(Object.keys(manifest.byText).map((text) => [manifest.byText[text], text]));
const kid = "k1abc-mat001";
const FASTER = 10;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) { failed += 1; process.exitCode = 1; } }

// How long an MP3 is, in ms: its frames, one after another.
const lengths = new Map();
function lengthOf(file) {
  if (lengths.has(file)) return lengths.get(file);
  const b = fs.readFileSync(path.join(repo, file));
  let at = b.toString("latin1", 0, 3) === "ID3" ? 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]) : 0;
  let ms = 0;
  while (at + 4 <= b.length) {
    if (b[at] !== 0xff || (b[at + 1] & 0xe0) !== 0xe0) { at += 1; continue; }
    const v1 = ((b[at + 1] >> 3) & 3) === 3;
    const kbps = (v1 ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160])[b[at + 2] >> 4];
    const rate = [44100, 48000, 32000][(b[at + 2] >> 2) & 3] / (v1 ? 1 : ((b[at + 1] >> 3) & 3) === 2 ? 2 : 4);
    if (!kbps || !rate) { at += 1; continue; }
    ms += ((v1 ? 1152 : 576) / rate) * 1000;
    at += Math.floor(((v1 ? 144 : 72) * kbps * 1000) / rate) + ((b[at + 2] >> 1) & 1);
  }
  lengths.set(file, ms);
  return ms;
}

// Several of every kind, at every level: 缺一塊 with shapes, with things to count and with two rules.
function pickSteps() {
  const per = {};
  const out = [];
  const want = (step) => `${step.type}${step.type === "gap" ? (step.two ? "-two" : `-${step.size}${step.cells[0].k}`) : ""}${step.look ? `-${step.look}` : ""}${step.teach ? "-teach" : ""}${step.type === "compare" ? step.key : ""}${step.hidden ? "-hidden" : ""}${step.second ? "-second" : ""}${step.back ? "-back" : ""}${step.rule ? `-${step.rule}` : ""}${step.blank ? "-blank" : ""}${step.c ? "-three" : ""}${step.twice ? "-twice" : ""}${step.other ? "-mixed" : ""}${step.figure ? `-${step.figure}` : ""}${step.read ? "-read" : ""}${step.half ? "-half" : ""}${step.ask === "four" ? "-four" : ""}${step.small ? "-small" : ""}${step.way && !Array.isArray(step.way) ? `-${step.way}` : ""}${step.sized ? "-sized" : ""}${step.turns ? "-turns" : ""}${["every", "fist"].includes(step.type) ? `-${step.want}` : ""}${step.swaps ? `-${step.swaps.length}` : ""}${step.moves ? `-${step.moves.length}` : ""}${step.type === "sorted" ? `-${step.part}` : ""}`;
  for (let i = 0; i < 6000; i += 1) {
    const round = math.makeRound(1 + (i % 3), { met: i % 4 ? math.KEYS : [], known: i % 2 ? ["add-ok1", "add-ok2", "sub-ok1", "sub-ok2"] : [], deck: i % 5 ? undefined : math.DECKS[i % math.DECKS.length] });
    round.steps.filter((step) => movies.has(step)).forEach((step) => {
      const name = want(step);
      per[name] = (per[name] || 0) + 1;
      if (per[name] <= (step.type === "gap" ? 4 : 2)) out.push([name, step, per[name] % 2 === 1]);
    });
  }
  return out.sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

(async () => {
  const asks = process.argv[2] === "ask";
  const only = (process.argv[3] || "").split(",");
  const picked = pickSteps().filter(([name]) => only.some((one) => name.startsWith(one)));
  const times = {};
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const start = Date.now();
  w.setTimeout = (fn, ms, ...rest) => setTimeout(fn, (ms || 0) / FASTER, ...rest);
  w.clearTimeout = (id) => clearTimeout(id);
  w.Date.now = () => start + (Date.now() - start) * FASTER;
  const clock = performance.now();
  Object.defineProperty(w.performance, "now", { configurable: true, value: () => 1000 + (performance.now() - clock) * FASTER });
  // An iPhone: recordings are played with Web Audio, and the quiet around the words is cut short.
  Object.defineProperty(w.navigator, "userAgent", { configurable: true, value: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1" });
  w.fetch = async (url) => (String(url).includes("manifest.json")
    ? { ok: true, status: 200, json: async () => manifest }
    : { ok: Boolean(textOf[url]), status: textOf[url] ? 200 : 404, arrayBuffer: async () => url, json: async () => ({}), text: async () => "" });
  // What sounds: one clip at a time, for as long as it is played. HsiaoChen's recordings have 0.23 s
  // of quiet before the words and about 0.9 s after.
  let now = null;
  let said = [];
  const RATE = 1000;
  const wordsOf = (file) => { const ms = lengthOf(file); return { from: 230, to: Math.max(480, ms - 900), ms }; };
  w.AudioContext = class {
    constructor() { this.state = "running"; this.destination = {}; }
    get currentTime() { return w.performance.now() / 1000; } // a clock that stands still counts as broken (stuck in js/speech.js)
    resume() { return Promise.resolve(); }
    close() { this.state = "closed"; return Promise.resolve(); }
    createGain() { return { gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, disconnect() {} }; }
    createOscillator() { return { frequency: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, disconnect() {}, start() {}, stop() {} }; }
    decodeAudioData(file) {
      const words = wordsOf(file);
      const wave = new Float32Array(Math.round(words.ms)).map((_, i) => (i >= words.from && i <= words.to ? 0.5 : 0));
      return Promise.resolve({ duration: words.ms / 1000, sampleRate: RATE, getChannelData: () => wave, file, words });
    }
    createBufferSource() {
      const one = { connect() {}, disconnect() {}, buffer: null, onended: null };
      let timer = null;
      let begun = 0;
      let play = null;
      one.start = (_, offset, length) => {
        const from = (offset || 0) * 1000;
        const ms = length === undefined ? one.buffer.duration * 1000 - from : length * 1000;
        play = { text: textOf[one.buffer.file], words: one.buffer.words, from, ms, heard: from, begin: w.Date.now() };
        begun = Date.now();
        said.push(play);
        if (now) play.over = now.text;
        now = play;
        timer = setTimeout(() => { play.heard = from + ms; if (now === play) now = null; if (one.onended) one.onended(); }, ms / FASTER);
      };
      one.stop = () => {
        if (!play || now !== play) return;
        clearTimeout(timer);
        play.heard = from(play) + (Date.now() - begun) * FASTER;
        now = null;
        setTimeout(() => { if (one.onended) one.onended(); }, 0);
      };
      const from = (it) => it.from;
      return one;
    }
  };
  // From its first sound to its last.
  const whole = (one) => one.from <= one.words.from && one.heard >= one.words.to && !one.over;
  w.HTMLMediaElement.prototype.play = function play() { setTimeout(() => this.dispatchEvent(new w.Event("ended")), 1); return Promise.resolve(); };
  w.HTMLMediaElement.prototype.pause = () => {};
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => check(false, `[page error] ${a.join(" ")}`);
  w.localStorage.setItem("bobo.profiles.v1", JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }));
  w.localStorage.setItem(`bobo.rewards.v1.${kid}`, require("./all-played.cjs"));
  w.localStorage.setItem(`bobo.meta.v1.${kid}`, JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo" }));
  for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
  w.BOBO.math.playRound = () => ({ level: 3, deck: "mixed", steps: picked.map(([, step]) => step) });
  const q = (sel) => w.document.querySelector(sel);
  const tap = (el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  const until = async (fn, ms) => { const end = Date.now() + ms; while (Date.now() < end) { if (fn()) return true; await sleep(3); } return false; };
  await sleep(300);
  tap(q('[data-act="math"]'));
  if (asks) {
    for (const [name, step] of picked) {
      const want = math.stepPrompt(step);
      // 停在 7 starts to count as soon as it was asked, so only the question itself is looked at.
      const goes = step.type === "lift";
      // The home button says its name first.
      // So does how a long game is played, after the question and only the first time.
      const heard = () => said.filter((one) => !one.text.startsWith("學數學") && ![games.BRIDGE.LINES.how, games.SORTING.LINES.how, ...Object.values(games.WAITING.HOW), ...Object.values(games.ENTRY.HOW)].includes(one.text)).slice(0, goes ? want.length : undefined);
      const done = () => heard().length === want.length && (goes ? heard().every(whole) : !now);
      const good = () => heard().map((one) => one.text).join("|") === want.join("|") && heard().every(whole) && !q(".mt-stage .hinted");
      const first = await until(done, 6000) && good();
      const early = said.map((one) => `${one.text}${whole(one) ? "" : " (cut)"}`).join("|");
      said = [];
      tap(q('[data-act="mt-again"]'));
      const second = await until(done, 6000) && good();
      check(first && second && (/[？?]$/.test(want[want.length - 1]) || ["uncover", "wake", "follow", "shop", "bridge", "lift", "till", "clocks", "dial"].includes(step.type)), `${name}: ${want.join("")}${first ? "" : ` / not on entry: ${early}`}${second ? "" : ` / not on 再聽一次: ${said.map((one) => one.text).join("")}`}`);
      await sleep(700 / FASTER);
      said = [];
      tap(q('[data-act="mt-next"]'));
      await sleep(5);
    }
    console.log(`${picked.length} questions, ${failed} not said whole`);
    process.exit(process.exitCode || 0);
  }
  for (const [name, step, how] of picked) {
    const right = how || ["uncover", "bridge", "rules", "lift", "till"].includes(step.type); // a board always ends with the whole pet, every bridge gets built and every cookie given
    await sleep(1100 / FASTER);
    said = [];
    const tapped = w.Date.now();
    let tried = null;
    const value = right ? step.right : [...w.document.querySelectorAll('[data-act="mt-pick"]')].map((el) => el.dataset.value).find((one) => one !== step.right);
    if (step.type === "uncover") {
      step.cells.forEach(({ n }) => tap(q(`.un-cell[data-value="${n}"]`)));
      await until(() => q(".mt-explain"), 4000);
    } else if (step.type === "rules") {
      for (let at = 0; at < step.cookies.length; at += 1) {
        await until(() => q(".mt-rules.ask") && q(".mt-rules").dataset.at === String(at), 30000);
        if (at === step.cookies.length - 1) said = [];
        tap(q(`.ck-card[data-value="${step.cookies[at].to}"]`));
      }
      const last = step.cookies[step.cookies.length - 1];
      await until(() => q(".mt-explain"), 30000);
      const heard = said.slice(0, 1);
      check(heard[0].text === games.SORTING.gotLine(last.by, last) && whole(heard[0]), `${name}: ${heard[0].text}`);
      said = said.slice(1);
    } else if (step.type === "lift") {
      const W = games.WAITING;
      for (let at = 0; at < step.goals.length; at += 1) {
        await until(() => q(".mt-lift.go") && q(".mt-lift").dataset.at === String(at) && q(".mt-lift").dataset.i === String(W.aimOf(step, at)), 60000);
        if (at === step.goals.length - 1) said = [];
        tap(q(".lf-stop"));
      }
      await until(() => q(".mt-explain"), 30000);
      const heard = said.slice(0, 1);
      check(heard[0].text === W.tellLine(step, step.goals.length - 1, W.aimOf(step, step.goals.length - 1)) && whole(heard[0]), `${name}: ${heard[0].text}`);
      said = said.slice(1);
    } else if (step.type === "till") {
      const shop = games.SHOP;
      tap(q(`.tl-crate[data-value="${step.crates[0]}"]`));
      const mine = Object.assign({}, step, { crate: step.crates[0] });
      for (let at = 0; at < step.customers.length; at += 1) {
        await until(() => q(".mt-till.play") && q(".mt-till").dataset.at === String(at), 60000);
        const one = step.customers[at];
        const on = one.kind === "total" ? [] : shop.solutionOf(step, at);
        on.forEach((i) => tap(q(`.tl-piece[data-value="${i}"]`)));
        said = [];
        tap(one.kind === "total" ? q(`.tl-key[data-value="${one.want}"]`) : q(".tl-go"));
        const want = [shop.rightLine(mine, at, on), shop.THANKS[at % shop.THANKS.length]];
        await until(() => said.length >= 2 && whole(said[1]), 30000);
        check(said.slice(0, 2).map((line) => line.text).join("|") === want.join("|") && said.slice(0, 2).every(whole), `${name}: ${said.slice(0, 2).map((line) => `${line.text}${whole(line) ? "" : " (cut)"}`).join("")}`);
      }
      await until(() => q(".mt-explain"), 30000);
      said = said.slice(2);
    } else if (step.type === "bridge") {
      for (let at = 0; at < step.rivers.length; at += 1) {
        await until(() => q(".mt-bridge.play") && q(".mt-bridge").dataset.river === String(at), 30000);
        games.BRIDGE.waysOf(step.rivers[at])[0].forEach((i) => tap(q(`.br-tile[data-value="${i}"]`)));
        if (at === step.rivers.length - 1) said = [];
        tap(q('[data-act="mt-go"]'));
      }
      const sum = games.BRIDGE.sumLines(step.rivers[2], games.BRIDGE.waysOf(step.rivers[2])[0]);
      await until(() => q(".mt-explain"), 30000);
      const heard = said.slice(0, sum.length);
      check(heard.map((one) => one.text).join("|") === sum.join("|") && heard.every(whole), `${name}: ${heard.map((one) => `${one.text}${whole(one) ? "" : " (cut)"}`).join("")}`);
    } else if (step.type === "track") {
      // The eggs move by the frames of the real clock.
      await until(() => q(".mt-ask").textContent === games.whereLine(step), 30000);
      if (right) step.homes.forEach((egg) => tap(q(`.tk-egg[data-value="${egg}"]`)));
      else tap([...w.document.querySelectorAll(".tk-egg")].find((el) => !step.homes.includes(Number(el.dataset.value))));
    } else if (["follow", "shop"].includes(step.type)) {
      await until(() => q(".mt-game.turn"), 30000);
      const tile = (at) => tap(q(`.mm-tile[data-value="${at}"]`));
      if (right) step.order.forEach(tile);
      else {
        const other = step.things.findIndex((_, i) => !step.order.includes(i));
        tile(other);
        await until(() => q(".mt-game.look"), 30000);
        await until(() => q(".mt-game.turn"), 30000);
        tried = said.slice(0, -1); // the second try is said to the end too, 換你了 stops with the tap
        tile(other);
      }
      if (right) await until(() => q(".mt-explain"), 4000);
    } else if (step.type === "wake") {
      const win = (at) => q(`.wk-win[data-value="${at}"]`);
      const turn = (n) => until(() => q(".mt-wake.turn") && w.document.querySelectorAll(".wk-put").length === n, 30000);
      await turn(step.lights[0]);
      step.order.slice(0, step.lights[0]).forEach((at) => tap(win(at)));
      await turn(step.lights[1]);
      if (right) step.order.forEach((at) => tap(win(at)));
      else {
        tap(win(step.order[1]));
        await until(() => q(".mt-wake.look"), 30000);
        await turn(step.lights[1]);
        tried = said.slice(0, -1);
        tap(win(step.order[1]));
      }
      if (right) await until(() => q(".mt-explain"), 4000);
    } else if (games.ENTRY.types.includes(step.type)) {
      // Wrong: the next hour, or the last two clocks the other way round.
      const put = (one) => tap(q(`[data-act="mt-put"][data-value="${one}"]`));
      const row = step.type === "clocks" ? step.right.split(",") : [];
      const other = row.slice(0, -2).concat(row.slice(-2).reverse());
      if (step.type === "dial") [right ? step.h : games.nextHour(step.h), step.min].forEach(put);
      else (right ? row : other).forEach(put);
      if (step.type === "dial") { said = []; tap(q('[data-act="mt-put-go"]')); }
      // The last clock gives the answer by itself.
      else await until(() => q(".mt-explain"), 4000);
    } else tap(q(`[data-act="mt-pick"][data-value="${value}"]`));
    if (tried) {
      const second = tried.slice(tried.findIndex((one) => one.text === chimes.MISSED));
      const words = [chimes.MISSED].concat(games.againLines(step));
      check(second.map((one) => one.text).join("|") === words.join("|") && second.every(whole), `${name} second try: ${second.map((one) => `${one.text}${whole(one) ? "" : " (cut)"}`).join("")}`);
    }
    said = said.filter((one) => one === now);
    // 下一題 waits all that time after a wrong answer, and never after a right one.
    let held = true;
    const over = await until(() => { if (q(".mt-explain.told")) return true; if (Boolean(q(".zy-skip.waits")) === right) held = false; return false; }, 4000);
    check(held && !q(".zy-skip.waits"), `${name} ${right ? "right" : "wrong"}: 下一題 ${right ? "can be tapped at once" : "opens when all was said"}`);
    const says = { answer: math.answerLines(step), show: math.showLines(step), why: math.whyLines(step), clash: math.clash(step, value) };
    // In a memory game 答錯囉，沒關係。 was said before the second try.
    const lines = (["uncover", "bridge", "rules", "lift", "till"].includes(step.type) || tried ? [] : [right ? math.LINES.right : chimes.MISSED]).concat(movies.movie(step, says, !right || Boolean(step.teach)).slice(right && !["uncover", "bridge", "rules", "lift", "till"].includes(step.type) ? 1 : 0).flatMap((scene) => scene.say || []));
    const missing = lines.filter((line) => !manifest.byText[line]);
    const stopped = said.filter((one) => !whole(one));
    const took = (w.Date.now() - tapped) / 1000;
    (times[name] = times[name] || {})[right ? "right" : "wrong"] = took;
    check(over && !missing.length && !stopped.length && said.map((one) => one.text).join("|") === lines.join("|"),
      `${name} ${right ? "right" : "wrong"}: ${lines.join("")}${missing.length ? ` / no recording: ${missing.join("")}` : ""}${stopped.length ? ` / stopped: ${stopped.map((one) => `${one.text} at ${Math.round(one.heard)} of ${Math.round(one.words.to)} ms`).join(", ")}` : ""}${over ? "" : " / never came to its end"}${said.map((one) => one.text).join("|") === lines.join("|") ? "" : ` / said: ${said.map((one) => one.text).join("|")}`}`);
    tap(q('[data-act="mt-next"]'));
    await sleep(5);
  }
  Object.keys(times).forEach((name) => console.log(`${name}: ${Object.entries(times[name]).map(([how, s]) => `${how} ${s.toFixed(1)} s`).join(", ")}`));
  console.log(`${picked.length} explanations, ${failed} not said to the end`);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.stack); process.exit(1); });
