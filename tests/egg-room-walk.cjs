// When an egg is for sale, and the 寵物圖鑑, in a simulated phone: somebody left in the open places, nobody
// left there (with and without coins), an egg on the way, pets from before the guide, and everybody met.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/egg-room-walk.cjs
// SHOTS=<folder> also writes the screens as html, to look at.
const { phone, ready, check, until } = require("./phone.cjs");
const eggs = require("../js/eggs.js");
const { lines } = require("../js/pets.js");
const { needRoom, allHome, needEgg, hatchCare, shopEgg, eggBusy } = eggs.lines;

// Friends from eggs, by id. Those from before the guide are only in hatched.
function family(ids, rooms, coins, extra) {
  const row = (id, i) => `egg-${i + 1}:${id}`;
  const old = (id) => eggs.babyById(id).old;
  return Object.assign({
    coins, coinsEarned: 5000, coinsSpent: 0, rooms, room: "home", eggs: ids.map((_, i) => `egg-${i + 1}`),
    hatched: ids.map((id, i) => row(old(id) ? id : "rabbit", i)), friends: ids.map(row).filter((_, i) => !old(ids[i])), petHome: {},
  }, extra || {});
}
const ROOMS = ["yard", "beach", "forest", "snow", "sea", "space", "candy", "fair", "castle", "valley"];
const ALL = eggs.BABIES.map((b) => b.id).filter((id) => id !== "rabbit"); // 小兔子 is the first friend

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
const home = async (p) => { if (p.q('[data-act="back-place"]')) p.click('[data-act="back-place"]'); p.click('[data-act="home"], .home-back'); await until(() => p.screen() === "home"); };
const toHatch = async (p) => { p.click('[data-act="room-map"]'); p.fresh(); p.click('[data-act="map-go"][data-id="hatch"]'); await until(() => p.screen() === "hatch"); };

(async () => {
  // Somebody left on the beach.
  let p = await open(family(["cat"], ["beach"], 300));
  p.eggTab();
  check(await p.said(shopEgg) && !p.q(".need-room") && /100/.test(p.q(".egg-buy").textContent), "somebody left: the egg is for sale at its price");
  p.click('[data-act="buy-egg"]');
  check(!!p.q(".buy-sheet .egg-egg"), "and a tap asks 買 / 不要");
  p.click('[data-act="buy-yes"]');
  check(await until(() => p.screen() === "hatch") && p.saved().eggs.length === 2, "買 buys it");
  await home(p);
  p.eggTab();
  check(!!p.q(".egg-now") && !p.q(".egg-buy") && await p.said(shopEgg), "an egg on the way: the shop shows it");

  // The very first egg needs no other place: 小貓 lives in the 房間.
  p = await open(family([], [], 60));
  p.eggTab();
  check(!p.q(".need-room") && /50/.test(p.q(".egg-buy").textContent), "nothing open yet: the first egg can be bought");

  // Nobody left in the open places, enough coins.
  const known = eggs.BABIES.filter((b) => ["home", "yard"].includes(b.place)).map((b) => b.id).filter((id) => ALL.includes(id));
  p = await open(family(known, ["yard"], 300));
  p.eggTab();
  check(await p.said(needRoom) && !p.spoken.includes(shopEgg), `everybody of the 房間 and 院子 met: 「${needRoom}」`);
  check(!!p.q(".egg-buy.need-room .room-beach .thumb-lock") && /80/.test(p.q(".need-room .lock-price").textContent), "the button shows 海邊 with its lock and 80, then a pale egg");
  p.fresh();
  p.click('[data-act="care"][data-id="lamp"]');
  check(await p.said(needRoom) && !p.spoken.includes(needEgg) && !p.q(".buy-sheet"), "a thing for an egg does not say 先買一顆蛋");
  p.fresh();
  p.click('[data-act="buy-egg"]');
  check(p.screen() === "shop" && !!p.q(".shop-tab.on[data-id=home]") && !!p.q(".shop-room.shut .room-beach") && !!p.q(".room-open-btn.told"), "a tap goes to 布置家, on 海邊, and its button moves");
  check(await p.said(needRoom) && p.spoken.length === 1, "with that one line");
  check(p.saved().coins === 300 && p.saved().eggs.length === known.length, "and costs nothing");
  p.click('[data-act="open-room"]');
  p.click('[data-act="buy-yes"]');
  check(p.saved().rooms.includes("beach") && !p.q(".room-open-btn"), "海邊 opens");
  p.click('[data-act="shop-tab"][data-id="egg"]');
  check(!p.q(".need-room") && !!p.q(".egg-buy"), "now the egg is for sale");

  // The same in the 孵蛋房間.
  p = await open(family(ALL.filter((id) => id !== "dino"), ROOMS.slice(0, 5), 20));
  await toHatch(p);
  check(await p.said(needRoom) && !p.spoken.some((line) => /按金幣/.test(line)), "孵蛋房間 with no egg: not 「按金幣，買一顆蛋」");
  check(!!p.q(".egg-buy.big.need-room .room-valley"), "only 小恐龍 is left: the button shows 恐龍谷");
  p.click('[data-act="buy-egg"]');
  check(!!p.q(".shop-room.shut .room-valley") && /還差 60/.test(p.q(".room-open-card").textContent), "coins short: 恐龍谷 with how many are missing");
  p.fresh();
  p.click('[data-act="open-room"]');
  check(await p.said(lines.needCoins) && !p.saved().rooms.includes("valley"), "its button says the coins are short");

  // A phone from before the guide: ten pets, one to a room, by the order they hatched, and an egg on the way.
  const nine = ["panda", "bobo", "penguin", "dog", "owl", "cat", "dino", "seal", "leopard"];
  const old = family(nine, ROOMS.slice(0, 9), 900, { petHome: Object.fromEntries(ROOMS.slice(0, 9).map((room, i) => [`egg-${i + 1}`, room])) });
  old.eggs.push("egg-10");
  p = await open(old);
  // Chance is tested in friends.test.js; here 海星星 of 海邊 comes out.
  const hatch = p.w.BOBO.eggs.hatch;
  p.w.BOBO.eggs.hatch = (r, o) => hatch(r, Object.assign({}, o, { openRooms: ["beach"], rng: () => 0.999 }));
  p.click('[data-act="room-map"]');
  const met = JSON.stringify(Object.fromEntries(p.all(".place-card").map((el) => [el.dataset.id, el.querySelectorAll(".place-pet").length])));
  check(met === JSON.stringify({ home: 1, hatch: 0, yard: 3, beach: 0, forest: 3, snow: 1, sea: 1, space: 0, candy: 1, fair: 0, castle: 0, valley: 0 }), `all ten are in 全部的家, each in its own place; 恐龍谷 is shut, so 小恐龍 stays in 糖果屋 (${met})`);
  p.click('[data-act="map-go"][data-id="candy"]');
  check(p.all(".place-friend").length === 1 && !!p.q('.place-friend img[src*="dino"]'), "恐龍谷 is shut: 小恐龍 still stands in 糖果屋");
  p.fresh();
  p.click(".shelf-egg");
  check(await p.said(hatchCare) && !!p.q(".care-row"), "the egg from before can be looked after");
  for (const item of eggs.CARE) { p.click(`[data-act="care"][data-id="${item.id}"]`); p.click('[data-act="buy-yes"]'); }
  check(await until(() => p.q(".hatch-ok"), 9000), "it hatches");
  const got = p.saved().friends[0].split(":")[1];
  check(eggs.babyById(got).place === "beach" && p.saved().hatched.includes("egg-10:rabbit"), `somebody of 海邊 comes out (${got}); older phones see the first friend there`);
  p.click('[data-act="hatch-ok"]');
  check(p.screen() === "place" && !!p.q(`.place-room.room-beach .place-friend img[src*="${got}"]`), "the green ✓ leads to it, in 海邊");
  await home(p);
  check(!!p.q(`.home-pic.room-beach .stand img[src*="${got}"]`), "and it is the one on the home page, in 海邊");
  p.click(".home-map");
  const now = Object.fromEntries(p.all(".place-card").map((el) => [el.dataset.id, Array.from(el.querySelectorAll(".place-pet img")).map((img) => /pets\/([a-z]+)-/.exec(img.getAttribute("src"))[1]).sort().join("+")]));
  check(now.beach === got && now.yard === "bobo+dog+rabbit" && now.candy === "dino" && now.fair === "", `海邊 has its own friend now, and nobody else moved (${JSON.stringify(now)})`);

  // The phone of the screenshots (TY, 2026-12-31: 「為什麼我的院子裡沒有小狗小兔」, 「要，住院子」): 小兔子 came first.
  p = await open(family(["dino", "dog", "panda", "cat"], ["yard", "space", "candy", "fair", "castle"], 4, { petHome: { "egg-1": "yard", "egg-2": "candy", "egg-3": "fair", "egg-4": "castle" } }));
  const who = () => p.all(".place-friend img").map((img) => (/pets\/([a-z]+)-/.exec(img.getAttribute("src")) || [])[1]).filter(Boolean).filter((id, i, all) => all.indexOf(id) === i).sort().join("+");
  const lives = [];
  for (const place of ["yard", "home", "candy", "fair"]) { p.click('[data-act="room-map"]'); p.click(`[data-act="map-go"][data-id="${place}"]`); lives.push(who()); }
  check(lives.join() === "dino+dog+rabbit,cat,rabbit,panda", `院子 has 小狗, 小兔子 and, while 恐龍谷 is shut, 小恐龍; 小貓 is in the 房間; 糖果屋 is empty, so the first friend visits (${lives})`);
  // A new child: 小兔子 is in the 房間 until 院子 opens; then the 房間 still has it as a visitor.
  p = await open({ coins: 60, rooms: [], eggs: [], hatched: [] });
  check(!!p.q('.home-pic.room-home .stand img[src*="rabbit"]'), "first day: in the 房間");
  p.click('[data-act="room-map"]'); p.click('[data-act="map-go"][data-id="yard"]');
  p.click('[data-act="open-room"]'); p.click('[data-act="buy-yes"]');
  await home(p);
  check(!!p.q('.home-pic.room-yard .stand img[src*="rabbit"]'), "院子 opens: it lives there");
  p.click('[data-act="room-map"]'); p.click('[data-act="map-go"][data-id="home"]');
  check(p.screen() === "place" && who() === "rabbit", "and the 房間 is not empty");
  p.click(".go-feed");
  check(!!p.q(".pet-stage.room-home") && /小兔子/.test(p.q(".picnic").getAttribute("aria-label")), "it eats there too");

  // Some places shut: nobody is lost, and a place that opens brings its pet over.
  p = await open(family(["penguin"], ["yard"], 300, { petHome: { "egg-1": "yard" } }));
  p.click('[data-act="room-map"]');
  p.click('[data-act="map-go"][data-id="yard"]');
  check(!!p.q('.place-friend img[src*="penguin"]'), "雪地 is shut: 小企鵝 stays in 院子, where the child knows it");
  p.click('[data-act="room-map"]');
  p.click('[data-act="map-go"][data-id="snow"]');
  p.fresh();
  p.click('[data-act="open-room"]');
  p.click('[data-act="buy-yes"]');
  check(await p.said(eggs.lines.toSnow) && !!p.q('.shop-stage.room-snow .bobo-wrap img[src*="penguin"]'), "雪地 opens: 「寶寶搬到雪地了。」, and it stands there in the shop's picture");

  // 恐龍谷 in the shop.
  p = await open(family(["cat"], [], 2000));
  p.click('[data-act="room-map"]');
  p.click('[data-act="map-go"][data-id="valley"]');
  p.click('[data-act="open-room"]');
  p.click('[data-act="buy-yes"]');
  check(p.saved().rooms.includes("valley") && await p.said(lines.valleyOpen) && !p.spoken.includes(eggs.lines.toValley), `「${lines.valleyOpen}」; nobody moves`);
  check(p.all(".decor-card").length === 12, "with 12 things to buy");
  ["v-ptero", "v-slide", "v-rocker", "v-egg"].forEach((id) => { p.click(`[data-act="decor"][data-id="${id}"]`); p.click('[data-act="buy-yes"]'); });
  check(p.all(".shop-stage.room-valley .piece").length === 4, "each stands in 恐龍谷");

  // Everybody met.
  p = await open(family(ALL, ROOMS, 2000));
  p.eggTab();
  check(await p.said(allHome) && !!p.q(".egg-buy.all-home .home-face") && !p.q(".egg-buy .lock-price"), `everybody met: 「${allHome}」, a house with babies, no price`);
  check(!p.q(".care-row"), "the things for an egg are gone: there will be no egg");
  p.fresh();
  p.click('[data-act="buy-egg"]');
  check(p.screen() === "home" && p.all(".place-card .place-pet").length === 11 * 3 && !p.q(".place-card.shut"), "a tap shows 全部的家, up to three in each place");
  check(await p.said(allHome) && p.saved().coins === 2000, "and spends nothing");
  p.click('[data-act="map-close"]');
  await toHatch(p);
  check(await p.said(allHome) && !!p.q(".egg-buy.big.all-home"), "the 孵蛋房間 says the same");
  check(!p.spoken.includes(eggBusy), "never 「蛋還在孵」 without an egg");

  // ---- 寵物圖鑑 ----
  p = await open(family(["crab", "monkey", "cat", "bobo"], ["beach", "yard"], 50));
  p.click('[data-act="collection"]');
  p.click('[data-act="guide-at"][data-id="beach"]');
  check(await p.said("海邊") && p.all(".guide-card").length === 5 && p.all(".guide-card.missing").length === 3, "海邊: two of five in colour, three shadows");
  check(p.q(".guide-card").textContent.includes("011") && p.q(".guide-card").textContent.includes("水桶蟹") && !/球球龜|海星星/.test(p.q(".guide-cards").textContent), "number and name; a shadow gives no name");
  check(!!p.q(".guide-card.stars-2 .guide-fx i") && !!p.q(".guide-card.stars-3.missing"), "two stars have sparkles, three stars show on the shadow too");
  check(p.q(".guide-all").textContent.trim() === `5 / ${eggs.BABIES.length}`, "5 met, with the first friend");
  check(p.all(".guide-places button").length === 11 && p.all(".guide-places .shut").length === 8, "eleven places with friends; eight are locked");
  p.fresh();
  p.click(".guide-card.missing");
  check(await p.said(eggs.lines.album) && !!p.q(".guide"), "a shadow: 「灰灰的，還沒有孵出來。」");
  p.fresh();
  p.click('[data-act="guide-who"][data-id="crab"]');
  check(await p.said("水桶蟹") && !!p.q('.friend-pic img[src*="crab-happy"]') && p.q(".friend-no").textContent.includes("011"), "a tap on 水桶蟹 opens its page and says its name");
  p.click('[data-act="guide-do"][data-id="call"]');
  check(await p.said("喀喀喀！") && !!p.q('.friend-pic img[src*="crab-jump"]') && p.q(".friend-says").textContent === "喀喀喀！", "叫聲: it hops and says 喀喀喀！");
  p.click('[data-act="guide-do"][data-id="food"]');
  check(await p.said("水桶蟹愛吃蘋果。") && !!p.q('.friend-says img[src*="apple"]'), "愛吃: 「水桶蟹愛吃蘋果。」 with an apple");
  check(await until(() => !p.q(".friend-says"), 4000), "and it calms down by itself");
  const order = [];
  for (let i = 0; i < 5; i += 1) { p.click(".friend-stage .room-arrow.next"); order.push(p.q(".friend-name").textContent.trim()); }
  check(order.join() === "椰子猴,小貓,小鳥,小兔子,水桶蟹", `› goes through the friends the child has, by number (${order.join("、")})`);
  p.click('[data-act="guide-back"]');
  check(!!p.q(".guide") && !!p.q('.guide-places .on[data-id="beach"]'), "the book goes back to the page of that place");
  p.click('[data-act="guide-who"][data-id="crab"]');
  p.fresh();
  p.click('[data-act="guide-do"][data-id="lives"]');
  check(p.screen() === "place" && !!p.q('.room-beach .place-friend img[src*="crab"]') && await p.said("水桶蟹住在海邊。"), "住哪裡: 「水桶蟹住在海邊。」, and we are there");
  await home(p);
  p.click('[data-act="collection"]');
  check(!!p.q(".guide"), "收藏 opens on the book again, not on that friend");
  p.click('[data-act="guide-at"][data-id="yard"]');
  p.fresh();
  p.click('[data-act="guide-who"][data-id="rabbit"]');
  p.click('[data-act="guide-do"][data-id="lives"]');
  check(await p.said("小兔子住在院子。") && !!p.q('.room-yard .place-friend img[src*="rabbit"]'), "the first friend lives in its own place too");
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
