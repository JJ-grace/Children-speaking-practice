// The shelf under a place (TY, 2026-12-31: 「進到房間大畫面後 小朋友會有點不知道怎麼找東西」, picked drawing 1): 換房間, 買東西, the egg,
// 換衣服, 餵寵物, each page leading back to the same place, and what happens with too few coins.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/room-walk.cjs
const { phone, check, until, ready } = require("./phone.cjs");
const eggs = require("../js/eggs.js");
const { lines } = require("../js/pets.js");
const open = async (rewards, more) => {
  const p = phone({ saved: Object.assign({
    "bobo.profiles.v1": JSON.stringify({ activeId: "k1", profiles: [{ id: "k1", name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    "bobo.meta.v1.k1": JSON.stringify({ helloSeen: true, petChosen: true, petId: "cat", gamesKnown: [] }),
    "bobo.rewards.v1.k1": JSON.stringify(Object.assign({ coins: 200, rooms: ["yard", "beach"], eggs: ["egg-1", "egg-2"], hatched: ["egg-1:dog", "egg-2:rabbit"], room: "home" }, rewards)),
  }, more) });
  await ready(p);
  p.said = (line) => until(() => p.spoken.includes(line));
  p.to = (place) => { if (p.q('.top [data-act="back-place"]')) p.click('.top [data-act="back-place"]'); p.click('[data-act="room-map"]'); p.click(`[data-act="map-go"][data-id="${place}"]`); };
  p.at = (place) => p.screen() === "place" && !!p.q(`.place-room.room-${place}`);
  p.back = () => p.click(".top .home-back");
  return p;
};

(async () => {
  let p = await open();
  p.to("yard");
  const row = p.all(".place-shelf > button").map((el) => el.dataset.act).join();
  check(row === "room-map,shop,hatch,dress-here,nest", `five things on the shelf, the egg in the middle (${row})`);
  check(p.all(".place-shelf > button").every((el) => el.querySelector("svg, img") && el.getAttribute("aria-label")), "each with a picture");

  for (const [sel, screen] of [[".go-shop", "shop"], [".go-dress", "collection"], [".go-feed", "nest"], [".shelf-egg", "hatch"]]) {
    p.click(sel);
    check(p.screen() === screen && /回院子/.test(p.q(".top .home-back").textContent), `${sel}: ${screen}, with 回院子 on top`);
    p.back();
    check(p.at("yard"), "and back in 院子");
  }
  p.click(".go-shop");
  check(!!p.q(".shop-stage.room-yard") && !p.q(".shop-tabs"), "買東西: the things of 院子, no tabs");
  p.click(".shop-room .room-arrow.next");
  p.click('.top [data-act="shop"]');
  check(!!p.q(".shop-stage.room-yard"), "the coins on top lead to 院子 again");
  p.back();
  p.click('.place-friend[data-id="egg-2"]');
  p.click(".go-dress");
  check(!!p.q('.dress-pet img[src*="rabbit"]') && !!p.q(".coll-tab-dress.on"), "換衣服: the friend tapped last");
  p.click('[data-act="home"], .home-back');
  p.click('[data-act="home"]');
  p.click('.home-tiles [data-act="shop"]');
  check(!!p.q(".shop-tabs") && p.q(".home-back").dataset.act === "home", "from the home page the shop is as before: 孵蛋 has its tab, 回家");

  // The row under the picture at home (TY, 2026-12-31: 「首頁的餵寵物拿掉 左邊換成蛋 右邊換成房間切換」, 「7c 白底」).
  const pics = (root) => p.all(`${root} .photo`).map((el) => `${/places\/([a-z]+)-/.exec(el.querySelector(".photo-bg").getAttribute("src"))[1]}:${(/pets\/([a-z]+)-/.exec((el.querySelector(".pet-art img") || { getAttribute: () => "" }).getAttribute("src")) || [])[1] || "lock"}`).join();
  p = await open({ hatched: ["egg-1:dog", "egg-2:penguin"], petHome: { "egg-2": "beach" }, giftMade: { "egg-2": 1 } });
  check(p.all(".home-row > button").map((el) => el.dataset.act).join() === "hatch,stamp-card,room-map" && !p.q(".home-screen .ico-apple"), "at home: the egg, the stamps, the photos; no apple");
  const shown = /room-(?!stage)\w+/.exec(p.q(".home-pic").className)[0].slice(5);
  check(p.all(".home-photos .photo").length === 2 && !pics(".home-photos").includes("lock") && !pics(".home-photos").includes(`${shown === "home" ? "room" : shown}:`), `the photos show the two other places with a friend in each (${shown} above; ${pics(".home-photos")})`);
  check(!!p.q(".home-photos .feed-gift"), "a gift waits: on the photos");
  p.click(".home-photos");
  check(p.all(".place-card .feed-gift").length === 1 && !!p.q('.place-card[data-id="beach"] .feed-gift') && !p.q(".place-card.here") && await p.said(lines.roomMap), "then on 海邊, where 小企鵝 is");
  check(p.all(".place-card").map((el) => el.classList.contains("shut")).join() === "false,false,false,true,true,true,true,true,true,true,true,true", "the open places come first");
  p.click('[data-act="map-go"][data-id="beach"]');
  check(p.at("beach") && !!p.q(".go-feed .feed-gift") && p.all(".go-map .photo").length === 2, "one tap goes in; the gift is on the apple there, and 換房間 has the same two photos");
  p.click(".go-map");
  check(/回海邊/.test(p.q(".place-page .home-back").textContent) && !!p.q('.place-card.here[data-id="beach"]'), "from inside, the page leads back to 海邊");
  p.click('[data-act="map-close"]');
  check(p.at("beach") && !p.q(".place-page"), "and does");
  p = await open({ rooms: [], eggs: [], hatched: [] });
  check(pics(".home-photos") === "yard:lock,room:cat", `one place only: the friend at home, and behind it 院子 with a lock (${pics(".home-photos")})`);
  check(!!p.q(".home-row .shelf-noegg") && /30/.test(p.q(".home-row .shelf-tag").textContent), "no egg yet: a dotted one and its price");
  p.click(".home-row .shelf-egg");
  check(p.screen() === "hatch" && p.q(".home-back").dataset.act === "home", "a tap: the egg's page, which leads home");

  // Too few coins.
  p = await open({ coins: 22 });
  p.to("yard");
  p.click(".go-shop");
  const dear = p.all(".decor-card.dear");
  check(dear.length > 3 && dear.every((el) => Number(/(\d+) 枚/.exec(el.getAttribute("aria-label"))[1]) > 22) && p.all(".decor-card:not(.dear):not(.owned)").every((el) => Number(/(\d+) 枚/.exec(el.getAttribute("aria-label"))[1]) <= 22), "what costs more than 22 is pale, the rest is not");
  p.spoken.length = 0;
  p.tap(dear[0]);
  check(!!p.q(".need-coins") && !p.q(".buy-yes") && /22 \/ \d+/.test(p.q(".need-coins").textContent) && await p.said(lines.needCoins), `a tap: how far the coins go (${p.q(".need-coins").textContent.trim()}), and the line`);
  p.click('[data-act="buy-no"]');
  check(!p.q(".need-coins") && p.get("rewards").coins === 22, "✗ closes it, nothing is spent");
  p.tap(p.all(".decor-card.dear")[0]);
  p.click(".buy-earn");
  check(await until(() => ["item", "intro", "session"].includes(p.screen())), `the orange button starts 說話練習 (${p.screen()})`);
  p = await open({ coins: 22 }, { "bobo.mic.v1": JSON.stringify("off") });
  p.click('.home-tiles [data-act="shop"]');
  p.click('[data-act="shop-tab"][data-id="egg"]');
  p.click('[data-act="buy-egg"]');
  check(!!p.q(".need-coins"), "an egg that is too dear says so too");
  p.click(".buy-earn");
  check(await until(() => p.screen() === "math-play"), `with the microphone off it is 學數學 (${p.screen()})`);

  // The egg on the shelf.
  p = await open();
  p.to("beach");
  check(!!p.q(".shelf-noegg") && /50/.test(p.q(".shelf-tag").textContent) && !p.q(".shelf-bar"), "no egg: a dotted one and its price");
  const care = (ids) => Object.fromEntries(ids.map((id) => [`egg-3.${id}`, 1]));
  const three = { eggs: ["egg-1", "egg-2", "egg-3"] };
  p = await open(Object.assign({ eggCare: care(["nest", "lamp", "blanket"]) }, three));
  p.to("beach");
  check(p.q(".shelf-bar u").getAttribute("style") === "width:60%" && !!p.q(".shelf-shell .egg-crack2, .shelf-shell svg:nth-child(3)") && !!p.q(".shelf-hat") && !p.q(".shelf-egg.ready"), "an egg on the way: its cracks, its hat, the bar at 60");
  p = await open(Object.assign({ eggCare: care(eggs.CARE.map((c) => c.id)) }, three));
  p.to("beach");
  check(!!p.q(".shelf-egg.ready"), "a full bar: it glows");
  p.click(".shelf-egg");
  check(await until(() => p.q(".hatch-ok"), 9000), "a tap and it hatches");
  p.click(".hatch-ok");
  const got = (p.get("rewards").friends || []).concat(p.get("rewards").hatched).find((row) => row.startsWith("egg-3:")).split(":")[1];
  check(p.screen() === "place" && !!p.q(`.place-friend img[src*="${got}"]`), `✓ leads to the new friend (${got})`);
  // With a toy out one friend plays on it: the new one.
  p = await open(Object.assign({ eggCare: care(eggs.CARE.map((c) => c.id)), capsules: require("../js/toys.js").items.map((t) => t.id) }, three));
  p.to("beach");
  p.click(".shelf-egg");
  await until(() => p.q(".hatch-ok"), 9000);
  p.click(".hatch-ok");
  const who = (p.get("rewards").friends || []).concat(p.get("rewards").hatched).find((row) => row.startsWith("egg-3:")).split(":")[1];
  check(!!p.q(".toy-play") && !!p.q(`.toy-play img[src*="${who}-"]`), `a toy is out: the new friend (${who}) plays on it`);
  // Everybody of the open places met, a place still shut.
  const met = eggs.BABIES.filter((b) => b.place === "home" && b.id !== "cat").map((b, i) => [`egg-${i + 1}`, b]);
  p = await open({ rooms: [], eggs: met.map(([e]) => e), friends: met.map(([e, b]) => `${e}:${b.id}`), hatched: [] });
  p.click(".home-pic");
  check(!!p.q(".shelf-tag .ico-lock"), "nobody left in the open places: a lock, a new place comes first");
  p.click(".shelf-egg");
  check(p.screen() === "hatch" && !!p.q(".egg-buy.need-room"), "and the 孵蛋房間 shows which");
  p.click(".egg-buy");
  p.click('[data-act="open-room"]');
  p.click('[data-act="buy-yes"]');
  check(/回院子/.test(p.q(".top .home-back").textContent), "院子 is opened: the way back leads there");
  p.back();
  check(p.at("yard"), "院子");
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.stack); process.exit(1); });
