// Walk through 胡說機, a small game of 說話練習 (js/silly-play.js), in a simulated phone (jsdom): a child who never saw it
// gets it in the first round; three sentences and their reverses are said, heard and acted out; the photos; the album;
// again; on to the next small task. Then the same with a child who stays quiet, without a microphone, and with one that
// is refused. All the while: the microphone opens only when everything has been said, and no sound is made while it is open.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH).
// Run: node tests/silly-walk.cjs            (QUICK times: every wait of more than 50 ms is 25 times shorter)
const { phone, ready, check, until, sleep } = require("./phone.cjs");
const silly = require("../js/silly.js");

const ALL = silly.lines();
const sentences = new Set(silly.PAIRS.flat());

// hears: "words", "voice" (somebody spoke, no words came), "quiet", "refused"
function mic(p, hears) {
  p.mic = { opened: 0, open: false, talkedOver: [] };
  p.w.SpeechRecognition = class {
    start() {
      p.mic.opened += 1;
      p.mic.open = true;
      this.from = p.spoken.length;
      setTimeout(() => {
        if (hears === "refused") { this.onerror({ error: "not-allowed" }); this.end(); return; }
        if (this.onstart) this.onstart();
        if (this.onaudiostart) this.onaudiostart();
        setTimeout(() => {
          if (hears !== "quiet" && this.onspeechstart) this.onspeechstart();
          if (hears === "words") this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: "呱呱呱" }], { isFinal: true })] });
          if (hears !== "words") this.onerror({ error: "no-speech" });
          this.end();
        }, 20);
      }, 5);
    }
    end() {
      if (this.done) return;
      this.done = true;
      p.mic.open = false;
      p.mic.talkedOver.push(...p.spoken.slice(this.from));
      setTimeout(() => this.onend && this.onend(), 0);
    }
    stop() { this.end(); }
    abort() { this.end(); }
  };
}

async function open(options, hears) {
  const p = phone(options);
  if (hears) mic(p, hears);
  const later = p.w.setTimeout.bind(p.w);
  p.w.setTimeout = (fn, ms, ...more) => later(fn, ms > 50 ? ms / 25 : ms, ...more);
  await ready(p);
  if (p.screen() === "who") p.click('[data-act="use-profile"]');
  await until(() => p.screen() === "home");
  return p;
}

const phase = (p) => (p.q(".sil") ? p.q(".sil").dataset.phase : "");

async function toGame(p) {
  p.click(".home-cta, .home-tiles [data-act='start-day']");
  await until(() => phase(p) === "start");
}

// One sentence and its reverse. Gives what was said from the tap on.
async function turn(p, go) {
  const from = p.spoken.length;
  p.click('[data-act="silly-spin"]');
  for (const half of [0, 1]) {
    if (go) { check(await until(() => p.q('[data-act="silly-go"]')), `${half ? "turned round" : "the sentence"}: 開演`); p.click('[data-act="silly-go"]'); }
    check(await until(() => phase(p) === "play"), `${half ? "turned round" : "the sentence"}: it is acted out`);
    check(p.all(".sil .btn").length === 0 && /<g/.test(p.q(".sil-pic").innerHTML), "no button while it plays");
    await until(() => phase(p) !== "play");
  }
  return p.spoken.slice(from);
}

const day = (p) => JSON.parse(p.w.localStorage.getItem("bobo.daily.v1.k1"));

(async () => {
  // ---------- a new child, the microphone works ----------
  let p = await open({}, "words");
  const plan = day(p);
  const at = plan.tasks.findIndex((task) => task.kind === "game");
  check(plan.tasks[at].itemIds[0] === "silly", "the first round of a child who never saw it has 胡說機");
  plan.tasks.forEach((task, i) => { if (i < at) task.done = true; });
  const saved = p.keep();
  saved["bobo.daily.v1.k1"] = JSON.stringify(plan);
  p = await open({ saved }, "words");
  await toGame(p);
  check(await until(() => p.spoken[p.spoken.length - 1] === "按一下，跟我說，演給你看！"), `the rule: ${p.spoken}`);
  for (let i = 0; i < 3; i += 1) {
    const said = await turn(p);
    const whole = said.filter((line) => sentences.has(line));
    const order = said.join(" ");
    check(whole.length === 2 && silly.PAIRS.some(([a, b]) => a === whole[0] && b === whole[1]), `a sentence, then its reverse: ${whole}`);
    check(said.slice(0, 3).join("") + "！" === whole[0], "each reel says its word as it stops");
    check(order.includes("反過來！") && Object.values(silly.PRANK).some((line) => order.includes(line)), "反過來, and the prank is heard");
    check(order.includes("換你說！") === (i === 0), "換你說 only the first time");
  }
  check(await until(() => phase(p) === "photos"), "three sentences: the photos");
  check(p.all(".sil-wall .sil-photo").length === 3 && p.get("meta").sillySeen.length === 3, "three photos, kept in the album");
  check(p.mic.opened === 6 && !p.mic.talkedOver.length, `the microphone was open six times, and nothing was said meanwhile (${p.mic.talkedOver})`);
  check(day(p).tasks[at].done, "the small task is done as soon as the photos are up");
  await until(() => p.spoken.includes("看，今天拍的照片！"));
  check(p.spoken.includes("你說得好棒！"), "praise once, with the photos");
  p.click('[data-act="silly-album"]');
  check(p.all(".sil-cells .sil-photo").length === 16 && p.all(".sil-cells button").length === 1, "a page of the album: one of its photos is there, 15 are still to come");
  const here = p.q(".sil-tab.on").dataset.id;
  p.click(".sil-tab:not(.on)");
  check(p.q(".sil-tab.on").dataset.id !== here, "another page of the album");
  p.click(`.sil-tab[data-id="${here}"]`);
  p.click(".sil-cells button");
  check(phase(p) === "play" && await until(() => phase(p) === "album"), "a tap on a photo plays it again, and back to the album");
  check(p.get("meta").sillySeen.length === 3, "seen again is not kept twice");
  p.click('[data-act="silly-photos"]');
  p.click('[data-act="silly-more"]');
  check(phase(p) === "start", "再玩一次: three new ones");
  await turn(p);
  check(p.get("meta").sillySeen.length === 4, "a new one each time while there are new ones");
  const xp = p.get("rewards").xp;
  p.click('.top [data-act="home"]');
  check(p.screen() === "home", "home from the middle");
  p.click(".home-cta, .home-tiles [data-act='start-day']");
  await sleep(30);
  check(p.screen() !== "game" && p.get("rewards").xp === xp, "the next small task, not the game again");
  check(!p.get("history", "k1").length || p.get("history", "k1").every((row) => row.area !== "game"), "nothing of it is in the records");

  // ---------- nobody speaks; somebody speaks without words; no microphone; refused ----------
  for (const hears of ["quiet", "voice", "off", "refused"]) {
    const store = Object.assign({}, saved);
    if (hears === "off") store["bobo.mic.v1"] = JSON.stringify("off");
    const q = await open({ saved: store }, hears === "off" ? "" : hears);
    await toGame(q);
    if (hears === "refused") {
      q.click('[data-act="silly-spin"]');
      check(await until(() => q.q('[data-act="silly-say"], [data-act="silly-go"]') && !q.q(".mic-ear")), "refused: a button to press");
      if (q.q('[data-act="silly-say"]')) q.click('[data-act="silly-say"]');
      check(await until(() => q.q('[data-act="silly-go"]')), "refused: 開演 comes instead of the microphone");
      q.click('[data-act="silly-go"]');
      check(await until(() => phase(q) === "play"), "refused: it is acted out all the same");
      continue;
    }
    const said = [];
    for (let i = 0; i < 3; i += 1) said.push(...await turn(q, hears === "off"));
    check(await until(() => phase(q) === "photos"), `${hears}: the whole round to the photos`);
    const times = said.filter((line) => sentences.has(line)).length;
    check(times === (hears === "quiet" ? 12 : 6), `${hears}: each sentence is said ${hears === "quiet" ? "once more by the friend" : "once"} (${times})`);
    await until(() => q.spoken.includes("看，今天拍的照片！"));
    check(q.spoken.includes("你說得好棒！") === (hears === "voice"), `${hears}: praise only for who spoke`);
    check(!said.some((line) => /答錯|再試|沒聽/.test(line)), `${hears}: nothing was wrong`);
    check(said.every((line) => ALL.includes(line)), `${hears}: only its own lines`);
    q.click('[data-act="silly-next"]');
    check(await until(() => q.screen() === "reward"), `${hears}: 下一個 goes on`);
  }
  process.exit(process.exitCode || 0);
})();
