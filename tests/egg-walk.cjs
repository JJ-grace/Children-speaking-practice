// Walk through 孵蛋 in a simulated phone (jsdom): buy an egg in the shop (confirm card), look
// after it in the 孵蛋房間 until the bar is full, watch it hatch, see the baby move into 院子,
// find it on the home picture and in the 寵物圖鑑. Every line the friend says has a recording.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH).
// Run: node tests/egg-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");

const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));

const kid = "k1abc-xyz123";
const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const spoken = [];
const missing = [];
w.fetch = async (url) => (String(url).includes("manifest.json")
  ? { ok: true, status: 200, json: async () => manifest }
  : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
w.HTMLMediaElement.prototype.play = function play() {
  const src = this.src || "";
  const text = Object.keys(manifest.byText).find((key) => src.endsWith(manifest.byText[key]));
  if (text) spoken.push(text);
  setTimeout(() => this.dispatchEvent(new w.Event("ended")), 5);
  return Promise.resolve();
};
w.HTMLMediaElement.prototype.pause = () => {};
Object.defineProperty(w, "crypto", { value: globalThis.crypto });
w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
w.console.error = (...a) => console.log("[page error]", ...a);
w.localStorage.setItem("bobo.profiles.v1", JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }));
w.localStorage.setItem(`bobo.meta.v1.${kid}`, JSON.stringify({ helloSeen: true, petChosen: true, petId: "cat" }));
w.localStorage.setItem(`bobo.rewards.v1.${kid}`, JSON.stringify({ coins: 500, coinsEarned: 500, rooms: ["yard"], room: "home" }));
for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
const origOnMissing = w.BOBO.speech.onMissingClip;
w.BOBO.speech.onMissingClip = (fn) => origOnMissing((chunks) => { missing.push(...chunks); if (fn) fn(chunks); });

const doc = w.document;
const eggs = w.BOBO.eggs;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const screen = () => doc.getElementById("app").textContent.replace(/\s+/g, " ");
const q = (sel) => doc.querySelector(sel);
function click(sel) {
  const el = typeof sel === "string" ? q(sel) : sel;
  if (!el) throw new Error(`no ${sel}. Screen: ${screen().slice(0, 300)}`);
  el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
}
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }
async function until(fn, ms = 8000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(20); }
  return false;
}
const rewards = () => JSON.parse(w.localStorage.getItem(`bobo.rewards.v1.${kid}`));

(async () => {
  await sleep(200);
  // One child: the app opens straight into that child's home (TY, 2026-12-23).
  if (!w.document.querySelector('[data-screen="home"]')) throw new Error("one child should open straight into home");
  await sleep(100);
  check(!q('.room-arrow[data-id="hatch"]'), "before any egg there is no 孵蛋房間 on the home picture");

  click('[data-act="shop"]');
  click('[data-act="shop-tab"][data-id="egg"]');
  check(await until(() => spoken.includes(eggs.lines.shopEgg)), "the 孵蛋 tab: 「這裡買蛋，還有照顧蛋的東西。」");
  check(doc.querySelectorAll('.shop-eggs [data-act="care"].off').length === 6, "with no egg the six things for an egg are dimmed");
  click('[data-act="care"][data-id="lamp"]');
  check(await until(() => spoken.includes(eggs.lines.needEgg)) && !q(".buy-sheet"), "tapping one says 「先買一顆蛋，才能照顧蛋。」 and spends nothing");
  click('[data-act="buy-egg"]');
  check(!!q(".buy-sheet .egg-egg") && /50/.test(q(".buy-sheet").textContent), "the confirm card shows the egg and 50 coins");
  check(!!q(".buy-sheet .buy-yes .buy-sym") && !!q(".buy-sheet .buy-no .buy-sym"), "買 is the green ✓ and 不要 the red ✗");
  click('[data-act="buy-yes"]');
  check(await until(() => q('[data-screen="hatch"]')), "after 買 the 孵蛋房間 opens");
  check(rewards().coins === 450 && rewards().eggs.includes("egg-1"), "50 coins spent, egg-1 bought");
  check(await until(() => spoken.includes(eggs.lines.eggBought)), "「買到蛋了，蛋放在孵蛋房間喔！」");
  check(!!q(".hatch-stage .hatch-egg") && !!q(".egg-bar") && q(".egg-bar").getAttribute("aria-valuenow") === "0", "the egg sits on straw and the bar is empty");

  const give = async (id) => {
    click(`[data-act="care"][data-id="${id}"]`);
    if (!q(".buy-sheet")) return false;
    click('[data-act="buy-yes"]');
    return until(() => spoken.includes(eggs.careLines[id]));
  };
  check(await give("nest"), "a 鳥窩: 「蛋坐進鳥窩了。」");
  check(!!q(".hatch-nest") && !!q(".hatch-nest-front") && q(".egg-bar").getAttribute("aria-valuenow") === "30", "the nest is drawn behind and in front of the egg; the bar is at 30");
  check(!!q(".hatch-egg .egg-crack1") && !q(".hatch-egg .egg-crack2"), "past 25 % a small crack shows on the egg");
  check(await until(() => spoken.includes(eggs.stageLines.crack1)), `「${eggs.stageLines.crack1}」`);
  await give("lamp");
  check(!!q(".hatch-egg.wobble-soft") && !!q(".hatch-egg .egg-crack2"), "at 50 % a longer crack and the egg rocks gently");
  await give("blanket");
  check(!!q(".hatch-lamp") && !!q(".hatch-egg .hatch-hat") && q(".egg-bar").getAttribute("aria-valuenow") === "60", "the lamp shows and the egg wears its 毛線帽; bar at 60");
  click('[data-act="care"][data-id="lamp"]');
  check(!q(".buy-sheet") && !!q('[data-act="care"][data-id="lamp"].given .care-check'), "a thing the egg already has: no confirm card, grey with a green ✓");
  check(await until(() => spoken.includes(eggs.lines.careDone)), "「這個已經給蛋了，換別的吧。」");
  await give("pillow");
  check(!!q(".hatch-egg.wobble") && !!q(".hatch-egg .egg-crack3") && !!q(".hatch-pillow"), "at 75 % more cracks, it rocks hard, and the pillow is behind it");
  await give("stars");
  check(!q(".hatch-egg .egg-peek") && !!q(".hatch-stars") && q(".egg-bar").getAttribute("aria-valuenow") === "85", "星星吊飾 hangs over the egg; at 85 % no eyes yet (they come at 90 %)");
  await give("music");
  check(rewards().coins === 450 - 100, "exactly 100 coins for one hatch: the six things once each");
  check(await until(() => q(".hatch-overlay .hatch-big-egg"), 4000), "a full bar: the egg shakes on a big card");
  check(await until(() => spoken.includes(eggs.lines.wiggle)), "「蛋在動了！」");
  check(await until(() => q(".hatch-overlay .hatch-baby-big"), 4000), "the egg opens and a baby jumps out");
  const hatched = rewards().hatched[0].split(":")[1];
  const baby = eggs.babyById(hatched);
  check(hatched !== "cat", `the baby (${baby.name}) is not the cat the child already has`);
  check(q(".hatch-name").textContent.includes(baby.name), "its name is on the card");
  check(await until(() => spoken.includes(eggs.hatchLine(baby))), `「${eggs.hatchLine(baby)}」`);
  check(await until(() => spoken.includes(eggs.lines.toYard), 5000), "院子 was open and empty: 「寶寶搬到院子了。」");
  click('[data-act="hatch-ok"]');
  check(!q(".hatch-overlay") && !!q(".baby-card.in-room"), "the green ✓ closes the card; the baby is listed, living in 院子");
  check(!!q(".egg-buy.big.need-room .room-beach"), "院子 is taken, so 海邊 comes before the next egg (tests/egg-room-walk.cjs)");

  click('[data-act="home"], .home-back');
  await until(() => q('[data-screen="home"]'));
  check(!!q(".home-pic.room-yard .stand") && !q(".room-arrow"), "the new baby is the first one on the home page, in 院子, and there are no arrows");
  click(".home-pic");
  check(await until(() => q('[data-screen="place"] .room-yard .place-friend[data-act="baby-tap"]')) && spoken.includes("來我家玩！"), "a tap: 「來我家玩！」 and 院子 fills the screen");
  click(".place-friend");
  check(await until(() => spoken.includes(baby.name)), "a tap on the baby says what it is");
  click('[data-act="room-map"]');
  check(await until(() => q(".place-sheet")) && doc.querySelectorAll(".place-card").length === 11, "the name tag opens 全部的家 with all eleven places");
  check(!!q('.place-card.here[data-id="yard"]') && doc.querySelectorAll(".place-card.shut").length === 8, "院子 has the green frame; the eight other places are locked");
  check(!!q('.place-card.shut[data-id="fair"] .lock-price') && q('.place-card.shut[data-id="fair"] .lock-price').textContent.includes("80") && !q('.place-card[data-id="fair"] b small'), "a locked place shows its lock and price (遊樂園 80) on the picture");
  check(await until(() => spoken.includes(w.BOBO.pets.lines.roomMap)), "「這是全部的家。點一個地方，就去那裡。」");
  click('[data-act="map-go"][data-id="beach"]');
  check(await until(() => q('[data-screen="shop"]') && q(".shop-room.shut .room-beach")), "a locked place goes to the shop, on that place");
  check(await until(() => spoken.includes(w.BOBO.pets.roomLine("beach", "shut"))), "「海邊還沒打開。去商店，用金幣打開海邊。」");
  click('[data-act="open-room"][data-id="beach"]');
  click('[data-act="buy-yes"]');
  check(await until(() => spoken.includes(w.BOBO.pets.roomLine("beach", "open"))) && rewards().rooms.includes("beach"), "打開海邊 for 80 coins");
  check(doc.querySelectorAll('.decor-card').length === 12, "the shop sells 12 things for 海邊");
  click('[data-act="home"], .home-back');
  await until(() => q('[data-screen="home"]'));
  check(!!q(".home-pic.room-home .stand"), "back on the home page it is the other one's turn: the first friend in the 房間");
  click('[data-act="room-map"]');
  await until(() => q(".place-sheet"));
  click('[data-act="map-go"][data-id="beach"]');
  check(await until(() => q('[data-screen="place"] .room-beach .place-friend[data-act="pet-tap"]')) && spoken.includes(w.BOBO.pets.roomLine("beach", "go")), "全部的家 → 海邊, where nobody lives yet: the first friend visits");
  click('[data-act="room-map"]');
  await until(() => q(".place-sheet"));
  click('[data-act="map-go"][data-id="yard"]');
  check(await until(() => q(".room-yard .place-friend[data-act='baby-tap']")), "全部的家 → 院子, from inside a place");
  click('[data-act="room-map"]');
  await until(() => q(".place-sheet"));
  click('[data-act="map-go"][data-id="hatch"]');
  await until(() => q('[data-screen="hatch"]'));
  click('[data-act="baby-where"]');
  check(await until(() => q(".place-sheet .place-head")) && !!q('.place-card.here[data-to="yard"]'), "the move button opens 寶寶要搬去哪裡, 院子 marked as where it lives");
  check(await until(() => spoken.includes(eggs.lines.pickPlace)), "「寶寶要搬去哪裡？」");
  click('[data-act="baby-move"][data-to="beach"]');
  check(await until(() => spoken.includes(eggs.lines.toBeach)) && rewards().petHome["egg-1"] === "beach", "the baby moves to 海邊");
  click('[data-act="baby-tap"]');
  check(await until(() => spoken.includes(baby.name)), "tapping the baby says its name");

  // 海底 (TY 2026-12-23: 再多幾個房間 → 四個都做): open it from 全部的家, buy a piece, move the baby there.
  click('[data-act="home"], .home-back');
  await until(() => q('[data-screen="home"]'));
  click('[data-act="room-map"]');
  await until(() => q(".place-sheet"));
  click('[data-act="map-go"][data-id="sea"]');
  check(await until(() => q('[data-screen="shop"]') && q(".shop-room.shut .room-sea")), "locked 海底 goes to the shop, on 海底");
  const before = rewards().coins;
  click('[data-act="open-room"][data-id="sea"]');
  click('[data-act="buy-yes"]');
  check(await until(() => spoken.includes(w.BOBO.pets.roomLine("sea", "open"))) && rewards().rooms.includes("sea") && rewards().coins === before - 80, "打開海底 for 80 coins");
  check(doc.querySelectorAll('.decor-card').length === 12, "the shop sells 12 things for 海底");
  click('[data-act="decor"][data-id="u-coral"]');
  click('[data-act="buy-yes"]');
  check(await until(() => (rewards().owned || []).includes("u-coral") || JSON.stringify(rewards()).includes("u-coral")), "bought 珊瑚");
  check(!!q(".shop-stage.room-sea .piece-coral.spot-sea-left.just-put"), "the coral is in the room above right away, and pops once");
  click('[data-act="decor"][data-id="u-coral"]');
  check(!q(".shop-stage .piece-coral"), "a tap puts it away, and the room shows that too");
  click('[data-act="decor"][data-id="u-coral"]');
  check(!!q(".shop-stage .piece-coral.just-put") && !q(".buy-sheet"), "another tap puts it back without asking");
  click(".shop-room .room-arrow.next");
  check(!!q(".shop-room.shut .room-space") && spoken.includes(w.BOBO.pets.roomLine("space", "shopShut")), "› in the shop goes on to 太空, still locked");
  click('.shop-room [data-act="room-map"]');
  check(doc.querySelectorAll(".place-card").length === 10 && !!q('.place-card.here[data-id="space"]') && !q('.place-card[data-id="hatch"]'), "全部的家 in the shop: the ten places to decorate");
  click('[data-act="map-go"][data-id="yard"]');
  check(!q(".place-sheet") && !!q(".shop-room:not(.shut) .room-yard") && !!q('[data-screen="shop"]'), "a tap there stays in the shop and shows 院子");
  click('[data-act="home"], .home-back');
  await until(() => q('[data-screen="home"]'));
  click('[data-act="room-map"]');
  await until(() => q(".place-sheet"));
  click('[data-act="map-go"][data-id="sea"]');
  check(!!q(".place-room.room-sea .place-bg") && !!q(".place-room.room-sea .piece-coral.spot-sea-left"), "海底 fills the screen, with the coral on the left");
  click('[data-act="room-map"]');
  await until(() => q(".place-sheet"));
  click('[data-act="map-go"][data-id="hatch"]');
  await until(() => q('[data-screen="hatch"]'));
  click('[data-act="baby-where"]');
  await until(() => q(".place-sheet .place-head"));
  check(doc.querySelectorAll(".place-sheet .place-card").length === 10 && !!q('.place-card.shut[data-to="fair"]'), "寶寶要搬去哪裡 shows all nine places and the 孵蛋房間; 遊樂園 is still locked");
  click('[data-act="baby-move"][data-to="sea"]');
  check(await until(() => spoken.includes(eggs.lines.toSea)) && rewards().petHome["egg-1"] === "sea", "the baby moves to 海底");

  click('[data-act="collection"]');
  check(await until(() => q(".pet-album")), "收藏冊 has a 寵物圖鑑");
  check(doc.querySelectorAll(".album-cell").length === 10 && doc.querySelectorAll(".album-cell.missing").length === 8, "10 friends, 8 still grey");
  check(doc.querySelectorAll(".album-cell.rare").length === 3, "three egg-only friends with a gold star");

  check(missing.length === 0, `every line has a recording${missing.length ? `: ${missing.join(" / ")}` : ""}`);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.message); process.exit(1); });
