// 扭蛋 (TY, 2026-12-28: 「好，照圖做」) in a simulated phone: a turn costs 20 coins, two taps open the capsule, the
// toy is played with and stays in 收藏; too few coins take nothing; what was drawn is kept when the app is
// closed in the middle; with everything collected a turn is free and one of the child's own pets says hello.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/capsule-walk.cjs
const { phone, ready, check, until, sleep } = require("./phone.cjs");
const cap = require("../js/capsule.js");
const lines = require("../js/pets.js").lines;

const ROOMS = cap.ROOMS.map((room) => room.id).filter((id) => id !== "home");
async function open(rewards) {
  const p = phone({ saved: {
    "bobo.profiles.v1": JSON.stringify({ activeId: "k1", profiles: [{ id: "k1", name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    "bobo.meta.v1.k1": JSON.stringify({ helloSeen: true, petChosen: true, petId: "rabbit", gamesKnown: [] }),
    "bobo.rewards.v1.k1": JSON.stringify(rewards),
  } });
  await ready(p);
  p.phase = () => { const el = p.q(".cap-stage"); return el && el.dataset.phase; };
  p.coins = () => p.q(".coin-chip strong").textContent;
  return p;
}
const landed = (p) => until(() => p.phase() === "shut", 8000);

async function toy() {
  // All clothes are there, so the toy of the 房間 is the only thing left.
  const clothes = cap.items.filter((item) => item.kind === "wear").map((item) => item.id);
  const p = await open({ coins: 45, coinsEarned: 45, capsules: clothes, rooms: [] });
  p.click('[data-act="gacha"]');
  check(p.screen() === "gacha" && p.phase() === "idle" && p.all(".cm-ball").length === 1, "one capsule in the glass for the one thing left");
  check(p.all(".cap-stage button").every((el) => el.getAttribute("aria-label")), "every button has a name for the screen reader");
  p.spoken.length = 0;
  p.click(".cm");
  p.click(".cm");
  p.click(".cm-price");
  check(p.get("rewards").coins === 25 && p.get("rewards").capsules.includes("t-tramp") && p.coins() === "25", "paid once for three quick taps, and the toy is kept already");
  check(await landed(p), "the capsule comes to the front");
  check(p.q(".cm-front").dataset.stars === "1" && p.q(".cm-shape .toy-thumb-tramp"), "with the shadow of the trampoline in it");
  check(await until(() => p.spoken.includes(lines.capGuess)), "「猜猜看，裡面是什麼？」");
  p.click(".cm-front");
  check(p.phase() === "lit", "the first tap lets the light out");
  p.click(".cm-front");
  check(p.phase() === "lit", "a second tap too soon does not skip it");
  await sleep(450);
  p.click(".cm-front");
  check(p.phase() === "open" && p.all(".cm-show .tp-pet").length === 1, "the next one opens it: a pet is on the toy");
  check(await until(() => p.spoken.includes("你拿到彈跳床了！")), "「你拿到彈跳床了！」");
  check(p.all(".cm-stars svg").length === 1 && p.q(".cm-use") && !/20/.test(p.q(".cm-more").textContent), "one star; with nothing left the next turn shows no price");
  p.click('[data-act="capsule-use"]');
  check(p.screen() === "collection" && p.q(".coll-tab-toys.on") && p.q('.toy-cell.on[data-id="t-tramp"]') && p.q(".toy-play .tp-pet"), "the green button: played with in 收藏");
  check(p.all(".toy-cell").length === 10 && p.all(".toy-cell.shut .place-ico").length === 9, "the others wait for their places");
  p.spoken.length = 0;
  p.click('.toy-cell.shut[data-id="t-whale"]');
  check(p.screen() === "collection" && await until(() => p.spoken.some((t) => t.startsWith("海邊還沒打開"))), "a tap on one says that 海邊 is not open yet");
  // Everything the open places have is collected: free, one of the pets.
  p.click('[data-act="home"]');
  p.click('[data-act="gacha"]');
  check(!p.q(".cm-price") && p.q(".cm-ball .cm-in"), "all collected: no price, the pets are in the glass");
  p.spoken.length = 0;
  p.click(".cm");
  check(p.get("rewards").coins === 25 && await until(() => p.spoken.includes(lines.capMore)), "free, and it says that new places bring new toys");
  await landed(p);
  p.click(".cm-front");
  await sleep(450);
  p.click(".cm-front");
  check(p.phase() === "open" && p.q('.cm-show [data-pet="rabbit"]') && !p.q(".cm-use") && !p.q(".cm-stars"), "its own pet says hello");
}

async function short() {
  const p = await open({ coins: 19, coinsEarned: 19 });
  p.click('[data-act="gacha"]');
  check(p.q(".cm").dataset.face === "sleep" && p.q(".cm-price.poor"), "too few coins: the machine sleeps");
  p.spoken.length = 0;
  p.click(".cm");
  check(p.phase() === "idle" && p.get("rewards").coins === 19 && !(p.get("rewards").capsules || []).length, "nothing is taken");
  check(await until(() => p.spoken.includes(lines.needCoins)), "and it says why");
}

async function closed() {
  let p = await open({ coins: 20, coinsEarned: 20, rooms: ROOMS });
  p.click('[data-act="gacha"]');
  check(p.all(".cm-ball").length === 20, "twenty capsules for twenty things");
  p.click(".cm");
  const saved = p.keep();
  p = phone({ saved });
  await ready(p);
  check(p.get("rewards").coins === 0 && p.get("rewards").capsules.length === 1, "closed in the middle of a turn: paid and kept");
}

async function pick() {
  const p = await open({ coins: 0, capsules: ["t-tramp", "t-hat", "t-whale"], rooms: ["beach", "castle"], eggs: ["egg-1"], hatched: ["egg-1:dog"], petHome: { "egg-1": "beach" } });
  p.click('[data-act="collection"]');
  p.click('[data-act="coll-tab"][data-id="toys"]');
  check(p.all('.toy-cell[data-act="toy-pick"]').length === 3 && p.q('.toy-cell.on[data-id="t-tramp"]'), "three toys, the first one is out");
  p.click('.toy-cell[data-id="t-hat"]');
  check(p.q('.toy-cell.on[data-id="t-hat"]') && p.all(".toy-play .tp-pet").length === 2 && /dog/.test(p.q(".toy-play").innerHTML) && /rabbit/.test(p.q(".toy-play").innerHTML), "a tap brings the hat, with two pets");
  p.click('.toy-cell[data-id="t-whale"]');
  p.click('[data-act="dress-pet"][data-id="1"]');
  check(p.all(".toy-play .tp-pet").length === 1 && /dog/.test(p.q(".toy-play").innerHTML) && p.q('.toy-cell.on[data-id="t-whale"]'), "the arrow brings another pet to the same toy");
  p.click(".toy-play");
  p.click('.toy-cell.shut[data-id="t-bubble"]');
  check(p.screen() === "collection", "a toy of a shut place stays on the page");
}

(async () => {
  await Promise.all([toy(), short(), closed(), pick()]);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err); process.exit(1); });
