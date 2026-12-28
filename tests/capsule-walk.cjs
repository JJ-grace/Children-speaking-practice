// 扭蛋 (TY, 2026-12-28: 「好，照圖做」) in a simulated phone: a turn costs 20 coins, one tap opens the capsule, the
// toy stands in its place with the pet on it, can be put away there, and is in 收藏; too few coins take nothing; what was drawn is kept when the app is
// closed in the middle; with everything collected a turn is free and one of the child's own pets says hello.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/capsule-walk.cjs
const { phone, ready, check, until } = require("./phone.cjs");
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
const opened = (p) => until(() => p.phase() === "open", 3000);
const usable = (p) => until(() => !p.q(".cm-more").disabled, 3000);
const landed = (p) => until(() => p.phase() === "shut", 8000);

async function toy() {
  // All clothes and the other toy are there, so the trampoline of the 房間 is the only thing left.
  const clothes = cap.items.filter((item) => item.kind === "wear").map((item) => item.id).concat("t-pool");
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
  check(p.phase() === "lit", "one tap lets the light out");
  p.click(".cm-front");
  check(p.phase() === "lit", "a quick second tap changes nothing");
  check(await opened(p) && p.all(".cm-show .tp-pet").length === 1, "then it opens by itself: a pet is on the toy");
  check(p.q(".cm-use").disabled && p.q(".cm-more").disabled, "the buttons wait a moment, so a quick tap does not skip the toy or pay again");
  check(await usable(p), "and then they can be pressed");
  check(await until(() => p.spoken.includes("你拿到彈跳床了！")), "「你拿到彈跳床了！」");
  check(p.all(".cm-stars svg").length === 1 && p.q(".cm-use") && !/20/.test(p.q(".cm-more").textContent), "one star; with nothing left the next turn shows no price");
  p.click('[data-act="capsule-use"]');
  check(p.screen() === "place" && p.q(".room-home .toy-play .tp-pet") && !p.q(".place-friend"), "the green button: the pet plays on it in the 房間");
  p.click('[data-act="home"]');
  p.click('[data-act="collection"]');
  p.click('[data-act="coll-tab"][data-id="toys"]');
  check(p.q(".coll-tab-toys.on") && p.q('.toy-cell.on[data-id="t-tramp"]') && p.q(".toy-play .tp-pet"), "and in 收藏");
  check(p.all(".toy-cell").length === 20 && p.all(".toy-cell.shut .place-ico").length === 18, "the others wait for their places");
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
  check(await opened(p) && p.q('.cm-show [data-pet="rabbit"]') && !p.q(".cm-use") && !p.q(".cm-stars"), "its own pet says hello");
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
  check(p.all(".cm-ball").length === 40, "forty capsules for forty things");
  p.click(".cm");
  const saved = p.keep();
  // Home and back before it is open: the capsule still waits, and nothing is paid again.
  await landed(p);
  const kept = p.get("rewards").capsules[0];
  p.click('[data-act="home"]');
  p.click('[data-act="gacha"]');
  check(p.phase() === "shut" && p.q(".cm-front"), "home and back: the capsule waits, still shut");
  p.click(".cm-front");
  check(await opened(p) && p.get("rewards").capsules.join() === kept, "and opens, with the same thing");
  await usable(p);
  p.spoken.length = 0;
  p.click(".cm-more");
  check(p.phase() === "open" && p.q(".cm-use") && await until(() => p.spoken.includes(lines.needCoins)), "too few coins for another turn: it says so, and what came out stays");
  p.click('[data-act="home"]');
  p.click('[data-act="gacha"]');
  check(p.phase() === "idle", "an open one is gone after that");
  p = phone({ saved });
  await ready(p);
  check(p.get("rewards").coins === 0 && p.get("rewards").capsules.length === 1, "closed in the middle of a turn: paid and kept");
}

async function pick() {
  const p = await open({ coins: 0, capsules: ["t-tramp", "t-hat", "t-whale"], rooms: ["beach", "castle"], eggs: ["egg-1"], hatched: ["egg-1:dog"] });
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

// In the places: a toy stands out in its own place only, with the pet that lives there; the capsule button puts it
// away and brings it back, and it stays that way when the app is opened again.
async function places() {
  let p = await open({ coins: 0, capsules: ["t-tramp", "t-whale", "w-knit"], rooms: ["yard", "beach"], placed: { rug: "f-rainbow" }, furniture: ["f-rainbow"], eggs: ["egg-1", "egg-2"], hatched: ["egg-1:cat", "egg-2:cat"], friends: ["egg-1:crab", "egg-2:duck"] });
  const go = (id) => { if (p.screen() !== "place") p.click('[data-act="see-place"]'); p.click('[data-act="room-map"]'); p.click(`[data-act="map-go"][data-id="${id}"]`); };
  go("yard");
  check(p.screen() === "place" && p.q(".place-friend") && !p.q(".go-toy"), "a place without a toy: no capsule button, the pet as always");
  go("beach");
  check(p.q(".place-screen.playing .toy-play .tp-pet") && /crab/.test(p.q(".toy-play").innerHTML) && !p.q(".place-friend"), "水桶蟹 of the 海邊 plays with the whale");
  p.click(".toy-play");
  check(/duck/.test(p.q(".toy-play").innerHTML), "a tap: now it is the turn of 游泳鴨");
  p.click(".toy-play");
  p.click(".toy-play");
  check(p.q(".toy-play .tp-pet"), "a tap on the toy starts it again");
  p.click(".go-toy");
  check(!p.q(".toy-play") && p.q(".place-friend") && p.q(".go-toy .toy-thumb-whale") && p.get("rewards").toyAt.beach === "none", "the capsule button puts it away, and shows what it brings back");
  const saved = p.keep();
  p = phone({ saved });
  await ready(p);
  go("beach");
  check(!p.q(".toy-play") && p.q(".go-toy"), "still away when the app is opened again");
  p.spoken.length = 0;
  p.click(".go-toy");
  check(p.q(".toy-play .tp-pet") && await until(() => p.spoken.includes("噴水鯨魚")), "one tap brings it back and says its name");
  // Two toys in one place: one after the other, then none.
  p = await open({ coins: 0, capsules: ["t-whale", "t-surf"], rooms: ["beach"] });
  go("beach");
  const now = () => p.q(".toy-play") && /img\/toys\/surf/.test(p.q(".toy-play").innerHTML) ? "surf" : p.q(".toy-play") ? "whale" : "none";
  const seen = [now()];
  for (let i = 0; i < 3; i += 1) { p.click(".go-toy"); seen.push(now()); }
  check(seen.join() === "whale,surf,none,whale", `the button goes through both toys, then puts them away (${seen.join()})`);
  p = await open({ coins: 0, capsules: ["t-tramp"], rooms: [] });
  go("home");
  check(p.q(".toy-play") && /rabbit/.test(p.q(".toy-play").innerHTML), "the 房間 has its own toy, with the first pet");
  check(p.all(".place-screen button").every((el) => el.getAttribute("aria-label")), "every button has a name for the screen reader");
}

(async () => {
  await Promise.all([toy(), short(), closed(), pick(), places()]);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err); process.exit(1); });
