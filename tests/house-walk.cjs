// Walks through 拼注音蓋房子 in a simulated phone (jsdom): all ten right, some right, none right,
// leaving halfway, and 困難 with its tones.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/house-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const kid = "k1abc-xyz123";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0;
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) { bad += 1; process.exitCode = 1; } }

function boot(saved) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const spoken = [];
  w.fetch = async (url) => (String(url).includes("manifest.json")
    ? { ok: true, status: 200, json: async () => manifest }
    : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
  const textOf = {};
  Object.keys(manifest.byText).forEach((key) => { textOf[manifest.byText[key].split("/").pop()] = key; });
  w.HTMLMediaElement.prototype.play = function play() {
    const text = textOf[(this.src || "").split("/").pop()];
    if (text) spoken.push(text);
    setTimeout(() => this.dispatchEvent(new w.Event("ended")), 3);
    return Promise.resolve();
  };
  w.HTMLMediaElement.prototype.pause = () => {};
  w.HTMLCanvasElement.prototype.getContext = () => null;
  // later(ms): the clock moved on, for taps that come right after an answer in the app's eyes.
  let add = 0;
  const real = w.Date.now;
  w.Date.now = () => real() + add;
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => { console.log("[page error]", ...a); bad += 1; process.exitCode = 1; };
  Object.keys(saved).forEach((key) => w.localStorage.setItem(key, saved[key]));
  for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
  const p = {
    w, spoken, later: (ms) => { add += ms; },
    q: (sel) => w.document.querySelector(sel),
    all: (sel) => Array.from(w.document.querySelectorAll(sel)),
    click(sel) {
      const el = p.q(sel);
      if (!el) throw new Error(`no ${sel}`);
      if (!el.disabled) el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    },
    // 下一題: in a game the first tap only lights up what to play with (js/skip-guard.js).
    skip(sel) { p.click(sel); if (p.q(".look-here") && p.q(sel)) { add += 1100; p.click(sel); } },
    async until(fn, ms = 6000) {
      const end = Date.now() + ms;
      while (Date.now() < end) { if (fn()) return true; await sleep(8); }
      return false;
    },
    meta: () => JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`)),
    coins: () => (JSON.parse(w.localStorage.getItem(`bobo.rewards.v1.${kid}`) || "{}").coins || 0),
    storage: () => Object.fromEntries(Array.from({ length: w.localStorage.length }, (_, i) => w.localStorage.key(i)).map((key) => [key, w.localStorage.getItem(key)])),
    page: () => p.q('[data-screen="zhuyin-play"]'),
    stage: () => (p.page() ? p.page().dataset.hsStage || "" : ""),
    floors: () => p.all(".hs-room").length,
    // The character that is asked: of a word of two, the one in the white window.
    row: () => { const el = p.q(".hs-ask"); return el ? w.BOBO.zyHouse.asked(el.getAttribute("aria-label").split("，")[0], Number((p.q(".hs-word") || { dataset: {} }).dataset.at)) : null; },
    slot: (name) => p.q(`.hs-pane.own .hs-slot.${name}`) || p.q(`.hs-slot.${name}`),
    // What is said for it after the symbols, and before them the other way round.
    said: (row) => (row.base && p.w.BOBO.zyHouse.BY_WORD[row.word].chars ? [row.base + row.tone, row.word] : [row.word]),
    word: () => (p.row() || {}).word,
  };
  return p;
}

const start = (level, more) => ({
  "bobo.profiles.v1": JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }),
  [`bobo.meta.v1.${kid}`]: JSON.stringify(Object.assign({ helloSeen: true, petChosen: true, petId: "bobo", zhuyinLevelPick: level }, more)),
});

async function toHouse(p) {
  await p.until(() => p.q('.home-zy[data-act="zhuyin"]'));
  await sleep(60);
  p.click('.home-zy[data-act="zhuyin"]');
  let before = 0;
  while (!p.q(".hs")) { p.skip('[data-act="zy-next"]'); before += 1; if (before > 5) throw new Error("no house"); await sleep(10); }
  return before;
}

const slotsOf = (p) => [...new Set(p.all(".hs-card").map((el) => el.dataset.slot))];
function spell(p, row, wrong) {
  slotsOf(p).forEach((slot) => {
    const open = p.all(`.hs-card[data-slot="${slot}"]`).filter((el) => !el.disabled).map((el) => el.dataset.sym);
    if (!open.length) return;
    const sym = wrong ? open.find((x) => x !== row[slot]) : row[slot];
    p.click(`.hs-card[data-slot="${slot}"][data-sym="${sym}"]`);
  });
}
function tone(p, row, wrong) {
  const mark = wrong ? p.all(".hs-tone").filter((el) => !el.disabled).map((el) => el.dataset.tone).find((x) => x !== row.tone) : row.tone;
  p.later(1100);
  p.click(`.hs-tone[data-tone="${mark}"]`);
  return mark;
}
const next = (p) => { p.later(1100); p.skip('[data-act="zy-next"]'); };
const told = (p) => p.until(() => !p.q(".zy-skip.waits")); // after a second miss 下一題 waits for the spelling

async function allRight() {
  const p = boot(start(1));
  const before = await toHouse(p);
  check(before === 2, `簡單: two questions come before the house (${before})`);
  check(p.all(".hs-card").length === 3 && slotsOf(p).join() === "fin", "簡單: only the 韻母 is picked, three choices");
  check(!!p.q(".hs-slot.ini.full"), "簡單: the 聲母 is already in the house");
  const first = p.row();
  await p.until(() => p.spoken.includes("拼對了，就蓋一層樓！"));
  const at = p.spoken.lastIndexOf(first.word);
  check(p.spoken.slice(at, at + 3).join() === `${first.word},怎麼拼？,拼對了，就蓋一層樓！`, `the word first, then the question, and the rule once (${p.spoken.slice(at, at + 3)})`);
  check(p.floors() === 0, "the house starts at the ground");
  const words = [];
  const mark = p.spoken.length;
  for (let i = 0; i < 10; i += 1) {
    const row = p.row();
    words.push(row.word);
    spell(p, row);
    if (i === 0) {
      check(p.page().dataset.phase === "feedback" && !!p.q(".hs-window.lit img"), "right: the light goes on with the picture");
      check(!!p.q('.btn-primary[data-act="zy-next"]') && !p.q(".hs-card"), "下一題 is big at once");
      check(await p.until(() => p.stage() === "built"), "then the floor becomes a room by itself");
      check(p.floors() === 1, "one floor");
      const saidAt = p.spoken.indexOf(row.ini, mark);
      check(p.spoken.slice(saidAt, saidAt + 3).join() === [row.ini, row.fin, row.word].join(), `it is spelled aloud (${p.spoken.slice(saidAt, saidAt + 3)})`);
      check(await p.until(() => p.word() && p.word() !== row.word, 5000), "and the next question comes without a tap");
      p.click(".hs-room");
      check(p.q(".hs-room").classList.contains("poke"), "a tap on a room makes it jump");
    } else next(p);
    await sleep(6);
    if (i < 9 && p.floors() !== i + 1) check(false, `after ${i + 1} right words the house has ${p.floors()} floors`);
  }
  check(new Set(words).size === 10, "ten different words");
  check(p.stage() === "end" && p.floors() === 10, "after ten the whole house is shown");
  check(new Set(p.all(".hs-room").map((el) => el.dataset.room)).size === 10, "ten different rooms");
  check(!!p.q(".hs-castle-art"), "ten floors: a castle on top");
  check(await p.until(() => p.spoken.includes("你蓋了十層樓，變成城堡了！")), "the pet says how high it is");
  check(!!p.q('[data-act="hs-fire"]'), "the fireworks can be seen again");
  await sleep(700);
  check(p.stage() === "end", "the fireworks stay until the child goes on");
  p.click('[data-act="hs-fire"]');
  check(p.coins() >= 10, `a coin for each word right at the first try (${p.coins()})`);
  next(p);
  await sleep(20);
  check(p.page().dataset.step === "say", "then the round goes on with another kind of question");
  next(p); await sleep(10); next(p); await sleep(30);
  check(p.page().dataset.phase === "done", "and ends");
  const meta = p.meta();
  check(meta.zhuyinHouse.last === "house" && !meta.zhuyinHouse.round && meta.zhuyinHouse.seen.length === 10, "the house is put away; its rooms are remembered");
  const score = meta.zhuyinRounds[meta.zhuyinRounds.length - 1];
  // This phone cannot listen, so the two speaking questions passed over are not counted.
  check(score.total === 10 && score.right === 10, `the round's score for 自動 counts the ten words (${JSON.stringify(score)})`);
  check(Object.keys(meta.played.house).length === 10, "the ten words are noted as just asked");
  const box = JSON.parse(p.w.localStorage.getItem("bobo.analytics.v1") || "{}");
  check(Object.values(box.days || {})[0].counts.zhuyin === 10, "the parents' numbers count them as 認識注音");
  p.click('[data-act="zy-open"]');
  await sleep(20);
  let house = false;
  for (let i = 0; i < 30 && p.page().dataset.phase !== "done"; i += 1) { house = house || !!p.q(".hs"); next(p); await sleep(6); }
  check(!house, "the round after a house has none");
  p.click('[data-act="zy-open"]');
  await toHouseFrom(p);
  check(p.floors() === 0, "the next house starts at the ground again");
  check(p.q(".hs").classList.contains("hk"), `and it is another kind of building (${p.q(".hs").className})`);
  check(!words.includes(p.word()), "with a word that was not just asked");
}

async function toHouseFrom(p) {
  for (let i = 0; i < 5 && !p.q(".hs"); i += 1) { await sleep(10); next(p); }
}

async function someRight() {
  const p = boot(start(2));
  await toHouse(p);
  check(slotsOf(p).join() === "ini,fin" && p.all(".hs-card").length === 6, "中等: 聲母 and 韻母, three choices each");
  let floors = 0;
  for (let i = 0; i < 10; i += 1) {
    const row = p.row();
    if (i % 3 === 0) {
      // A miss, a hint, then right: still a floor, without a coin.
      const coins = p.coins();
      const said = p.spoken.length;
      p.click(`.hs-card[data-slot="ini"][data-sym="${row.ini}"]`);
      p.click(`.hs-card[data-slot="fin"][data-sym="${p.all('.hs-card[data-slot="fin"]').map((el) => el.dataset.sym).find((x) => x !== row.fin)}"]`);
      await sleep(4);
      if (i === 0) {
        check(p.page().dataset.phase === "prompt" && p.all(".hs-card.off").length === 1, "a miss: that choice is out, the question stays");
        check(p.slot("ini").textContent === row.ini && !p.slot("fin").classList.contains("full"), "the right 聲母 stays in the house");
        check(await p.until(() => p.spoken.slice(said).join().endsWith(`答錯囉，沒關係。,${row.word}`)), "it is said again, kindly");
      }
      spell(p, row);
      await sleep(4);
      if (i === 0) check(p.coins() === coins, "right after a hint: a floor, no coin");
      floors += 1;
    } else if (i % 3 === 1) {
      const said = p.spoken.length;
      spell(p, row, true); await sleep(4); spell(p, row, true); await sleep(4);
      if (i === 1) {
        check(p.stage() === "lit" && p.page().dataset.phase === "feedback" && p.slot("ini").textContent === row.ini && p.slot("fin").textContent === row.fin, "two misses: the pet shows how it is spelled");
        check(await p.until(() => p.spoken.slice(said).join().includes(["我來拼給你看。", row.ini, row.fin].concat(p.said(row)).join())), "and says it");
      }
    } else { spell(p, row); floors += 1; }
    await sleep(4);
    await told(p);
    next(p);
    await sleep(6);
    if (p.floors() !== floors) check(false, `question ${i + 1}: ${p.floors()} floors, not ${floors}`);
  }
  check(p.stage() === "end" && floors === 7 && p.floors() === 7, `only right words add floors (${p.floors()})`);
  check(!p.q(".hs-castle-art") && p.w.BOBO.zyHouse.tierOf(7) === "big", "seven floors: no castle, big fireworks");
  check(p.all(".bar-dots i.on").length === 7 && p.all(".bar-dots i.past").length === 3, "the ten windows show which words made a floor");
}

async function noneRight() {
  const p = boot(start(2));
  await toHouse(p);
  for (let i = 0; i < 10; i += 1) {
    const row = p.row();
    if (i < 8) { spell(p, row, true); await sleep(3); spell(p, row, true); await sleep(3); await told(p); }
    next(p); // the last two are passed without an answer
    await sleep(6);
  }
  check(p.stage() === "end" && p.floors() === 0, "none right: the ten are over, no floor");
  check(await p.until(() => p.spoken.includes("沒關係，下次再一起蓋。")), "a gentle end");
  check(!p.q('[data-act="hs-fire"]') && !!p.q(".hs-plot"), "no fireworks button; bricks wait beside the friend");
  check(!p.spoken.some((line) => /錯/.test(line) && line !== "答錯囉，沒關係。"), "nothing said 錯 but 答錯囉，沒關係。");
  next(p); await sleep(20);
  check(p.page().dataset.step === "say", "the round goes on");
}

async function leaveAndComeBack() {
  let p = boot(start(2));
  await toHouse(p);
  for (let i = 0; i < 3; i += 1) { spell(p, p.row()); await sleep(4); next(p); await sleep(6); }
  spell(p, p.row(), true); await sleep(4);
  const word = p.word();
  const rooms = p.all(".hs-room").map((el) => el.dataset.room).join();
  p.click('[data-act="home"]');
  await sleep(40);
  check(!!p.q('[data-screen="home"]'), "home in the middle of a house");
  p.click('.home-zy[data-act="zhuyin"]');
  await sleep(20);
  check(p.floors() === 3 && p.word() === word, `coming back: the same question and three floors (${p.word()}, ${p.floors()})`);
  check(p.all(".hs-room").map((el) => el.dataset.room).join() === rooms, "the same rooms");
  // Answered, then the app is closed before 下一題: the floor is kept and the question not asked again.
  spell(p, p.row()); await sleep(4);
  const saved = p.storage();
  p = boot(saved);
  await p.until(() => p.q('.home-zy[data-act="zhuyin"]'));
  await sleep(60);
  p.click('.home-zy[data-act="zhuyin"]');
  await sleep(20);
  check(p.floors() === 4 && p.word() !== word, `after a refresh: four floors, the next question (${p.floors()})`);
  check(p.all(".bar-dots i.on").length === 4, "and the windows are right");
  // Saved by the version before there were kinds: it opens, and it is the house.
  const old = JSON.parse(saved[`bobo.meta.v1.${kid}`]);
  delete old.zhuyinHouse.round.kind;
  p = boot(Object.assign({}, saved, { [`bobo.meta.v1.${kid}`]: JSON.stringify(old) }));
  await p.until(() => p.q('.home-zy[data-act="zhuyin"]'));
  await sleep(60);
  p.click('.home-zy[data-act="zhuyin"]');
  await sleep(20);
  check(p.floors() === 4 && !p.q(".hk") && !!p.q(".hs-roof-art"), "a round saved by the older version opens as a house");
  // Another day: a new house.
  const key = `bobo.meta.v1.${kid}`;
  const meta = JSON.parse(saved[key]);
  meta.zhuyinHouse.round.day = "2020-01-01";
  p = boot(Object.assign({}, saved, { [key]: JSON.stringify(meta) }));
  const before = await toHouse(p);
  check(before === 2 && p.floors() === 0, "another day: a new round, from the ground");
}

async function hard() {
  const p = boot(start(3));
  await toHouse(p);
  let three = 0;
  for (let i = 0; i < 10; i += 1) {
    const row = p.row();
    if (row.med) three += 1;
    if (slotsOf(p).join() !== (row.med ? "ini,med,fin" : "ini,fin")) check(false, `困難 ${row.word}: ${slotsOf(p)}`);
    if (p.q(".hs-spell:not(.hs-pane.given *) .hs-tone-in")) check(false, "困難: the tone is not given away");
    const lit = new Set();
    const eye = new p.w.MutationObserver(() => p.all(".hs-tone.say").forEach((el) => lit.add(el.dataset.tone)));
    if (i === 0) eye.observe(p.page(), { subtree: true, attributes: true, attributeFilter: ["class"] });
    spell(p, row);
    const node = p.q(".hs-tone");
    await sleep(4);
    if (p.stage() !== "tone" || p.all(".hs-tone").length !== 4) check(false, `困難 ${row.word}: four tone circles after the symbols`);
    if (i === 0) {
      check(!p.q(".hs-ok"), "no ✓: a tap on a circle answers");
      check(p.all(".hs-tone svg path").length === 3, "the first tone's circle is empty");
      const last = p.all(".hs-tone").find((el) => el.dataset.tone !== row.tone).dataset.tone;
      p.click(`.hs-tone[data-tone="${last}"]`);
      check(p.stage() === "tone" && !p.q(".hs-tone.off"), "the tap that put the last symbol in, once more, answers nothing");
      const ends = (lines) => p.spoken.join().endsWith(lines.join());
      const four = ["", "ˊ", "ˇ", "ˋ"];
      check(await p.until(() => ends([row.word, "是哪一個聲音？"].concat(four.map((mark) => row.base + mark)))), "the word, the question, and the four, once each");
      check(lit.size === 4 && p.q(".hs-tone") === node, `each circle lights up as it is said, and stays the same button under a finger (${[...lit].join()} ${p.q(".hs-tone") === node})`);
      eye.disconnect();
      const mark = tone(p, row, true); await sleep(4);
      check(p.stage() === "tone" && p.all(".hs-tone.off").length === 1, "a wrong tone: that circle is out, one more try");
      check(await p.until(() => ends([row.base + mark, "答錯囉，沒關係。", row.word, "是哪一個聲音？"].concat(four.filter((one) => one !== mark).map((one) => row.base + one)))), "what was tapped is heard, then the question with the three that are left");
      p.later(1100);
      p.click('[data-act="zy-next"]');
      check(p.stage() === "tone" && !!p.q(".hs-tray.look-here"), "下一題 only lights up the circles");
    }
    tone(p, row);
    await sleep(4);
    if (i === 0) {
      p.click('[data-act="zy-next"]');
      check(p.page().dataset.phase === "feedback", "下一題 under the same tap does nothing");
    }
    next(p);
    await sleep(6);
  }
  check(three === 7, `困難: seven words with ㄧㄨㄩ (${three})`);
  check(p.floors() === 10, "困難: ten floors");
  check((p.meta().gamesKnown || []).includes("house"), "the rules are not said again");
}

// Words of two characters (js/zy-house.js, DUO): one window is spelled already, the child spells the other.
async function twoWindows() {
  const p = boot(start(2));
  await toHouse(p);
  check(!p.q(".hs-word") && !p.q(".hs.duo"), "the first question of a house has one character");
  const H = p.w.BOBO.zyHouse;
  let duo = 0;
  let rule = 0;
  for (let i = 0; i < 10; i += 1) {
    const row = p.row();
    const said = p.spoken.length;
    const box = p.q(".hs-word");
    if (box) {
      duo += 1;
      const word = H.BY_WORD[row.word];
      const at = Number(box.dataset.at);
      const panes = p.all(".hs-pane");
      const other = word.chars[1 - at];
      if (panes.length !== 2 || !panes[at].classList.contains("own") || !panes[1 - at].classList.contains("given")) check(false, `${row.word}: the windows stand in the order of the word`);
      if (panes[1 - at].querySelectorAll(".hs-slot.full").length !== [other.ini, other.med, other.fin].filter(Boolean).length || Boolean(panes[1 - at].querySelector(".hs-tone-in")) !== Boolean(other.tone)) check(false, `${row.word}: the other character is spelled whole`);
      if (panes[at].querySelector(".full") || !p.q(".hs.duo")) check(false, `${row.word}: the child's window is empty`);
      if (duo === 1) {
        check(await p.until(() => p.spoken.includes("拼白色窗戶裡的字。")), "the first time: which window is theirs");
        const from = p.spoken.lastIndexOf(row.word);
        check(p.spoken.slice(from, from + 3).join() === [row.word, row.base + row.tone, "拼白色窗戶裡的字。"].join(), `the word, then the character to spell, then the rule (${p.spoken.slice(from, from + 3)})`);
        const wrong = p.spoken.length;
        spell(p, row, true); await sleep(4);
        check(await p.until(() => p.spoken.slice(wrong).join().endsWith(["答錯囉，沒關係。", row.word, row.base + row.tone].join())), "a miss: both are said again");
      }
    }
    spell(p, row); await sleep(4);
    if (box) {
      if (p.page().dataset.phase !== "feedback" || !p.q(".hs-window.lit img")) check(false, `${row.word}: the picture lights up`);
      if (duo === 1) {
        check(await p.until(() => p.spoken.slice(said).join().includes([row.ini, row.fin, row.base + row.tone, row.word].join())), "right: the symbols, the character, the word");
        check(await p.until(() => p.stage() === "built"), "and it becomes a room like the others");
      }
    }
    next(p); await sleep(6);
    rule = p.spoken.filter((line) => line === "拼白色窗戶裡的字。").length;
  }
  check(duo === 8 && p.floors() === 10, `eight words of two characters, ten floors (${duo}, ${p.floors()})`);
  check(rule === 1 && p.meta().gamesKnown.includes("house-duo"), `the rule of the windows is said once (${rule})`);
}

// Each new kind, from the ground to its ending: how many are right of the ten.
async function kindWalk(kind, right) {
  const others = ["house", "tree", "cake", "sea", "rocket"].filter((one) => one !== kind);
  const p = boot(start(1, { gamesKnown: ["house"], zhuyinHouse: { kinds: others } }));
  await toHouse(p);
  check(p.q(".hs").classList.contains(kind), `${kind}: its turn has come`);
  for (let i = 0; i < 10; i += 1) {
    if (i < right) { spell(p, p.row()); await sleep(4); }
    next(p);
    await sleep(6);
    if (i === 3 && right > 3) {
      p.click('[data-act="home"]');
      await sleep(40);
      p.click('.home-zy[data-act="zhuyin"]');
      await sleep(20);
      check(p.q(".hs").classList.contains(kind) && p.floors() === 4, `${kind}: left and come back, the same building`);
    }
  }
  const line = p.w.BOBO.zyHouse.endLine(right, kind);
  check(p.stage() === "end" && p.floors() === right, `${kind}: ${right} floors`);
  check(await p.until(() => p.spoken.includes(line)), `${kind}: ${line}`);
  check(!!p.q('[data-act="hs-fire"]') === right > 0 && !!p.q(".hs-plot") === !right, `${kind} ${right}: ${right ? "it can be seen again" : "things to build with wait"}`);
  if (kind === "rocket" && right) {
    check(p.spoken.includes("三、二、一，發射！") && await p.until(() => p.q(".hk-count b")), "the rocket counts down");
    check(await p.until(() => p.page().dataset.fly === "up"), "and flies");
    if (right < 10) check(await p.until(() => p.page().dataset.fly === "land", 14000), "not full: it comes back down");
    p.click('[data-act="hs-fire"]');
    check(["", "count"].includes(p.page().dataset.fly), "once more from the ground");
  }
  next(p); await sleep(20);
  check(p.page().dataset.step === "say", `${kind}: the round goes on`);
  next(p); await sleep(10); next(p); await sleep(30);
  const box = p.meta().zhuyinHouse;
  check(box.kinds.join() === kind && box.seenBy[kind].length === right, `${kind}: all five were built, the count starts over; its rooms are remembered`);
}

(async () => {
  await Promise.all([["tree", 10], ["cake", 5], ["sea", 10], ["rocket", 6], ["rocket", 10], ["tree", 0], ["rocket", 0]].map(([kind, right]) => kindWalk(kind, right)));
  await Promise.all([allRight(), someRight(), noneRight(), leaveAndComeBack(), hard(), twoWindows()]);
  console.log(bad ? `${bad} FAILED` : "all good");
  process.exit();
})().catch((err) => { console.log("FAIL", err && err.stack); process.exit(1); });
