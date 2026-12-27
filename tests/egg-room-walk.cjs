// 有空房間才能買蛋 (TY, 2026-12-27) in a simulated phone: a free room, no room (with and without
// coins), an egg on the way, more babies than rooms, and every room full.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/egg-room-walk.cjs
// SHOTS=<folder> also writes the screens as html, to look at.
const { phone, ready, check, until } = require("./phone.cjs");
const eggs = require("../js/eggs.js");
const { lines } = require("../js/pets.js");
const { needRoom, allHome, needEgg, hatchCare, shopEgg, eggBusy } = eggs.lines;

// n babies; the first ones live in the open rooms, in order, unless homes says otherwise.
function family(n, rooms, coins, extra) {
  const ids = Array.from({ length: n }, (_, i) => `egg-${i + 1}`);
  const kinds = eggs.BABIES.filter((b) => b.id !== "rabbit");
  return Object.assign({
    coins, coinsEarned: 5000, coinsSpent: 0, rooms, room: "home", eggs: ids,
    hatched: ids.map((id, i) => `${id}:${kinds[i % kinds.length].id}`),
    petHome: Object.fromEntries(ids.slice(0, rooms.length).map((id, i) => [id, rooms[i]])),
  }, extra || {});
}

async function open(rewards) {
  const p = phone({ saved: {
    "bobo.profiles.v1": JSON.stringify({ activeId: "k1", profiles: [{ id: "k1", name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    "bobo.meta.v1.k1": JSON.stringify({ helloSeen: true, petChosen: true, petId: "rabbit", gamesKnown: [] }),
    "bobo.rewards.v1.k1": JSON.stringify(rewards),
  } });
  await ready(p);
  p.said = (line) => until(() => p.spoken.includes(line));
  p.eggTab = () => { p.click('[data-act="shop"]'); p.spoken.length = 0; p.click('[data-act="shop-tab"][data-id="egg"]'); };
  p.fresh = () => { p.spoken.length = 0; };
  p.saved = () => p.get("rewards");
  return p;
}
const home = async (p) => { p.click('[data-act="home"], .home-back'); await until(() => p.screen() === "home"); };
const toHatch = async (p) => { p.click('[data-act="room-map"]'); p.fresh(); p.click('[data-act="map-go"][data-id="hatch"]'); await until(() => p.screen() === "hatch"); };

(async () => {
  // A free room: as before.
  let p = await open(family(1, ["yard", "beach"], 300));
  p.eggTab();
  check(await p.said(shopEgg) && !p.q(".need-room") && /100/.test(p.q(".egg-buy").textContent), "a free room: the egg is for sale at its price");
  p.shot("1-free");
  p.click('[data-act="buy-egg"]');
  check(!!p.q(".buy-sheet .egg-egg"), "and a tap asks 買 / 不要");
  p.click('[data-act="buy-yes"]');
  check(await until(() => p.screen() === "hatch") && p.saved().eggs.length === 2, "買 buys it");
  // The egg on the way took the last room.
  await home(p);
  p.eggTab();
  check(!!p.q(".egg-now") && !p.q(".egg-buy") && await p.said(shopEgg), "an egg on the way: the shop shows it, nothing about rooms");
  p.shot("2-on-the-way");

  // No room, enough coins.
  p = await open(family(1, ["yard"], 300));
  p.eggTab();
  check(await p.said(needRoom) && !p.spoken.includes(shopEgg), `no room: the 孵蛋 tab says 「${needRoom}」`);
  check(!!p.q(".egg-buy.need-room .room-beach .thumb-lock") && /80/.test(p.q(".need-room .lock-price").textContent), "the button shows 海邊 with its lock and 80, then a pale egg");
  p.shot("3-no-room-shop");
  p.fresh();
  p.click('[data-act="care"][data-id="lamp"]');
  check(await p.said(needRoom) && !p.spoken.includes(needEgg) && !p.q(".buy-sheet"), "a thing for an egg does not say 先買一顆蛋");
  p.fresh();
  p.click('[data-act="buy-egg"]');
  check(p.screen() === "shop" && !!p.q(".shop-tab.on[data-id=home]") && !!p.q(".shop-room.shut .room-beach") && !!p.q(".room-open-btn.told"), "a tap goes to 布置家, on 海邊, and its button moves");
  check(await p.said(needRoom) && p.spoken.length === 1, "with that one line");
  check(p.saved().coins === 300 && p.saved().eggs.length === 1, "and costs nothing");
  p.shot("4-room-to-open");
  p.click('[data-act="open-room"]');
  p.click('[data-act="buy-yes"]');
  check(p.saved().rooms.includes("beach") && !p.q(".room-open-btn"), "海邊 opens");
  p.click('[data-act="shop-tab"][data-id="egg"]');
  check(!p.q(".need-room") && !!p.q(".egg-buy"), "now the egg is for sale");

  // The same in the 孵蛋房間, and moving the baby there frees nothing.
  p = await open(family(1, ["yard"], 300));
  await toHatch(p);
  check(await p.said(needRoom) && !p.spoken.some((line) => /按金幣/.test(line)), "孵蛋房間 with no egg: not 「按金幣，買一顆蛋」");
  check(!!p.q(".egg-buy.big.need-room"), "the big button shows the room first");
  p.shot("5-no-room-hatch");
  p.click('[data-act="baby-where"]');
  p.click('[data-act="baby-move"][data-to="hatch"]');
  check(p.saved().petHome["egg-1"] === undefined && !!p.q(".need-room"), "the baby back in the 孵蛋房間: still no egg");
  p.click('[data-act="buy-egg"]');
  check(p.screen() === "shop" && !!p.q(".shop-room.shut .room-beach"), "a tap there goes to the shop too");

  // No room and no coins; the very first egg.
  p = await open(family(0, [], 20));
  p.eggTab();
  check(!!p.q(".need-room .room-yard") && /60/.test(p.q(".need-room .lock-price").textContent), "nothing open yet: 院子 comes before the first egg");
  p.click('[data-act="buy-egg"]');
  check(!!p.q(".shop-room.shut .room-yard") && /還差 40/.test(p.q(".room-open-card").textContent), "coins short: 院子 with how many are missing");
  p.shot("6-short");
  p.fresh();
  p.click('[data-act="open-room"]');
  check(await p.said(lines.needCoins) && !p.saved().rooms.length, "its button says the coins are short");

  // From before the change: more babies than rooms, and an egg on the way with no room.
  const old = family(3, ["yard"], 900);
  old.eggs.push("egg-4");
  p = await open(old);
  await toHatch(p);
  check(await p.said(hatchCare) && !!p.q(".care-row") && p.all(".baby-card").length === 3, "an egg from before the change can be looked after; all three babies are there");
  p.shot("7-old-family");
  for (const item of eggs.CARE) { p.click(`[data-act="care"][data-id="${item.id}"]`); p.click('[data-act="buy-yes"]'); }
  check(await until(() => p.q(".hatch-ok"), 8000) && p.saved().hatched.length === 4, "it hatches");
  p.click('[data-act="hatch-ok"]');
  check(p.all(".baby-card").length === 4 && !!p.q(".need-room"), "four babies, one room: the next egg needs a room");
  p.fresh();
  p.click('[data-act="buy-egg"]');
  p.click('[data-act="open-room"]');
  p.click('[data-act="buy-yes"]');
  check(p.saved().petHome["egg-2"] === "beach" && await p.said(eggs.lines.toBeach), "the baby that waited longest moves into the new room: 「寶寶搬到海邊了。」");
  check(!!p.q(".shop-stage.room-beach .bobo-wrap"), "and stands there in the shop's picture");
  p.shot("8-moved-in");

  // A phone from before 城堡 (TY, 2026-12-27: 加一個房間): eight rooms, eight babies.
  p = await open(family(8, eggs.BABY_ROOMS.slice(0, 8), 2000));
  p.eggTab();
  check(!!p.q(".need-room .room-castle .place-bg") && /80/.test(p.q(".need-room .lock-price").textContent), "eight rooms full: 城堡 is the next one, 80");
  p.click('[data-act="buy-egg"]');
  p.shot("12-castle-shut");
  p.click('[data-act="open-room"]');
  p.click('[data-act="buy-yes"]');
  check(p.saved().rooms.includes("castle") && await p.said(lines.castleOpen), `「${lines.castleOpen}」`);
  check(p.all(".decor-card").length === 12, "with 12 things to buy");
  ["ca-glass", "ca-fireplace", "ca-throne", "ca-crown"].forEach((id) => { p.click(`[data-act="decor"][data-id="${id}"]`); p.click('[data-act="buy-yes"]'); });
  check(p.all(".shop-stage.room-castle .piece").length === 4, "each stands in the castle");
  p.shot("13-castle-shop");
  p.click('[data-act="shop-tab"][data-id="egg"]');
  p.click('[data-act="buy-egg"]');
  p.click('[data-act="buy-yes"]');
  for (const item of eggs.CARE) { p.click(`[data-act="care"][data-id="${item.id}"]`); p.click('[data-act="buy-yes"]'); }
  check(await until(() => p.q(".hatch-ok"), 8000) && p.saved().petHome["egg-9"] === "castle" && await p.said(eggs.lines.toCastle), "the ninth baby hatches and lives there: 「寶寶搬到城堡了。」");
  p.click('[data-act="hatch-ok"]');
  p.click('[data-act="baby-where"]');
  check(p.all(".move-sheet .place-card").length === 10, "寶寶要搬去哪裡 has the castle too");
  p.shot("14-move");
  p.click('[data-act="move-close"]');
  await home(p);
  check(!!p.q(".home-pic.room-castle .stand"), "the one that just hatched is the one on the home page, in its castle");
  p.click(".home-pic");
  check(p.screen() === "place" && !!p.q(".place-room.room-castle .place-friend") && p.all(".place-room .piece").length === 4, "a tap: the castle fills the screen, with everything in it");
  p.shot("15-castle-home");
  await home(p);
  p.click('[data-act="collection"]');
  check(p.all(".album-cell").length === 10 && !p.q(".album-cell.missing"), "all ten friends are in the 寵物圖鑑");

  // Every room open and full.
  p = await open(family(9, eggs.BABY_ROOMS.slice(), 2000));
  p.eggTab();
  check(await p.said(allHome) && !!p.q(".egg-buy.all-home .home-face") && !p.q(".egg-buy .lock-price"), `all full: 「${allHome}」, a house with babies, no price`);
  check(!p.q(".care-row"), "the things for an egg are gone: there will be no egg");
  p.shot("9-full-shop");
  p.fresh();
  p.click('[data-act="buy-egg"]');
  check(p.screen() === "home" && p.all(".place-sheet .place-pet").length === 10 && !p.q(".place-card.shut"), "a tap shows 全部的家 with everybody in it");
  check(await p.said(allHome) && p.saved().coins === 2000, "and spends nothing");
  p.shot("10-full-map");
  p.click('[data-act="map-close"]');
  await toHatch(p);
  check(await p.said(allHome) && !!p.q(".egg-buy.big.all-home") && p.all(".baby-card").length === 9, "the 孵蛋房間 says the same");
  p.shot("11-full-hatch");
  check(!p.spoken.includes(eggBusy), "never 「蛋還在孵」 without an egg");
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
