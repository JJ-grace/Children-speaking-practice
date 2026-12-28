// What the pet says is heard to its end (TY, 2026-12-29: 「語音 現在聽不到麥克風那句不完整」: the example 「跟我說：蠟筆」
// began 1.1 s after the line did). On the simulated iPhone of mic-walk.cjs: when the microphone is refused, in the
// small games, and with an egg that is ready to hatch. Nobody taps anything while a line is being said.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/whole-lines-walk.cjs
const path = require("path");
const { boot, plan, LONG, manifest, check, sleep, kid } = require("./mic-walk.cjs");
const pets = require(path.join(__dirname, "../js/pets.js")).lines;
const eggs = require(path.join(__dirname, "../js/eggs.js"));
const file = (text) => manifest.byText[text];
const textOf = Object.fromEntries(Object.entries(manifest.byText).map(([text, src]) => [src, text]));
const heard = (p) => (p.played || []).map((src) => textOf[src]).filter(Boolean);
const whole = (p, what) => check(!p.cut.length, `${what}: every line is heard to its end${p.cut.length ? `, not 「${p.cut.map((src) => textOf[src]).join("」「")}」` : ""}`);
const after = (p, one, next) => { const all = heard(p); return all.some((text, i) => text === one && all[i + 1] === next); };
const home = async (p) => { await p.until(() => p.q('[data-act="start-day"]')); await sleep(30); };
LONG[file(pets.noMic)] = 3;

const only = (kind) => {
  let one = false;
  return plan((task) => { if (one || task.kind !== kind) return false; one = true; return true; });
};
const game = (id) => plan((task) => { if (task.kind !== "game") return false; task.itemIds = [id]; return true; });

// The phone says no to the microphone: the line, then the example.
async function refused(kind) {
  const p = boot({}, only(kind));
  let no = "not-allowed";
  const Real = p.w.SpeechRecognition;
  p.w.SpeechRecognition = class extends Real {
    start() {
      if (!no) { super.start(); return; }
      setTimeout(() => { this.onerror({ error: no }); if (this.onend) this.onend(); }, 20);
    }
  };
  await home(p);
  p.click('[data-act="start-day"]');
  await p.until(() => p.q('.btn-primary[data-act="listen"]'));
  p.cut.length = 0;
  p.click('.btn-primary[data-act="listen"]');
  await p.until(() => heard(p).includes(pets.noMic));
  const next = p.q('.btn-row [data-act="next"], .dock-pair [data-act="next"]');
  check(!!next, `${kind}: 下一個 is beside another button, not in a row below`);
  const before = heard(p).length;
  await p.until(() => heard(p).length > before, 9000);
  check(true, `${kind}: 「${pets.noMic}」, then 「${heard(p).slice(before)[0]}」`);
  whole(p, kind);
  if (kind !== "comprehension") return;
  // It was refused once and works now: a tap is heard, and the next question opens the microphone by itself again.
  await sleep(1500);
  no = "";
  p.click('.btn-primary[data-act="listen"]');
  await p.until(() => p.recs.length === 1 && p.recs[0].live);
  p.recs[0].say("不知道", true);
  p.recs[0].end();
  await p.until(() => p.recs.length === 2, 15000);
  check(true, "after a tap that was heard, the microphone opens by itself again");
}

async function games(id, play) {
  const p = boot({ gamesKnown: [id] }, game(id));
  await home(p);
  p.click('[data-act="start-day"]');
  await p.until(() => p.q(`[data-game="${id}"]`));
  await p.until(() => p.playing || heard(p).length > 1);
  await p.until(() => !p.playing);
  await sleep(300);
  p.cut.length = 0;
  const end = await play(p);
  await p.until(() => p.q('[data-screen="say-done"], [data-screen="reward"]'));
  await p.until(() => heard(p).includes(pets.sayDone), 9000);
  check(after(p, end, pets.sayDone), `${id}: 「${end}」 is heard before the cheer`);
  whole(p, id);
}
const quiet = async (p) => { await sleep(120); await p.until(() => !p.playing); await sleep(250); await p.until(() => !p.playing); };

const plays = {
  async listen(p) {
    while (p.q('[data-game="listen"]')) {
      const say = heard(p).slice(-1)[0];
      p.click(`[data-act="hear-pick"][data-say="${say}"]`);
      if (p.q('[data-game="listen"]')) await quiet(p);
    }
    check(heard(p).filter((text) => text === pets.found).length >= 1, "listen: 「找到了！」 is said for a right pick");
    return pets.found;
  },
  async jump(p) {
    for (let i = 0; i < 3; i += 1) { p.click('[data-act="jump-help"]'); if (i < 2) await quiet(p); }
    return pets.jump;
  },
  async match(p) {
    const cards = () => [...p.w.document.querySelectorAll('[data-act="flip"]')];
    const seen = {};
    let word = "";
    for (let turn = 0; turn < 40 && p.q('[data-game="match"]'); turn += 1) {
      const shut = cards().map((el, i) => i).filter((i) => !cards()[i].disabled && !cards()[i].classList.contains("up"));
      const pair = shut.find((i) => seen[i] && shut.some((j) => j !== i && seen[j] === seen[i]));
      const first = pair !== undefined ? pair : shut.find((i) => !seen[i]);
      const flip = (i) => { p.tap(cards()[i]); const el = cards()[i]; if (el) { seen[i] = el.textContent || seen[i]; word = seen[i]; } };
      flip(first);
      await quiet(p);
      const mate = shut.find((j) => j !== first && seen[j] === seen[first]);
      flip(mate !== undefined ? mate : shut.find((j) => j !== first && !seen[j]));
      if (p.q('[data-game="match"]')) { await quiet(p); await sleep(500); }
    }
    await p.until(() => heard(p).includes(pets.sayDone), 9000);
    check(after(p, word, pets.match), `match: the last card (${word}) is read, then 「${pets.match}」`);
    return pets.match;
  },
};

async function egg() {
  const last = "stars";
  const care = Object.fromEntries(["nest", "lamp", "blanket", "pillow", "music"].map((id) => [`egg-1.${id}`, 1]));
  const p = boot({}, { [`bobo.rewards.v1.${kid}`]: { coins: 200, coinsEarned: 200, eggs: ["egg-1"], eggCare: care, hatched: [] } });
  eggs.allLines().filter((line) => /是|哇/.test(line)).forEach((line) => { if (file(line)) LONG[file(line)] = 3.9; });
  await home(p);
  p.click('[data-act="shop"]');
  p.click('[data-act="shop-tab"][data-id="egg"]');
  p.click('[data-act="hatch"]');
  await quiet(p);
  p.cut.length = 0;
  p.click(`[data-act="care"][data-id="${last}"]`);
  p.click('[data-act="buy-yes"]');
  await p.until(() => p.q(".hatch-overlay .hatch-baby-big"));
  await p.until(() => /^哇|是/.test(heard(p).slice(-2)[0]) && p.playing); // 「哇，是…！」, and now where it lives
  whole(p, `egg (${heard(p).slice(-5).join(" ")})`);
}

(async () => {
  const walks = [["articulation", () => refused("articulation")], ["comprehension", () => refused("comprehension")], ["expression", () => refused("expression")]]
    .concat(Object.keys(plays).map((id) => [id, () => games(id, plays[id])]), [["egg", egg]]);
  await Promise.all(walks.map(([name, walk]) => walk().catch((err) => check(false, `${name}: ${err.message}`))));
  process.exit(process.exitCode || 0);
})();
