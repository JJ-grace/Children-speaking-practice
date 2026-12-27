const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const eggs = require("../js/eggs.js");
const sync = require("../js/sync.js");
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const rich = (extra) => Object.assign({ coins: 1000, coinsSpent: 0, eggs: [], eggCare: {}, hatched: [], petHome: {} }, extra || {});

function careToFull(r) {
  let rewards = r;
  let result;
  for (const item of eggs.CARE) {
    result = eggs.careEgg(rewards, item.id);
    rewards = result.rewards;
    if (result.did === "ready") break;
  }
  return rewards;
}

test("eggs cost more each time: 50, 100, 150 (TY: 蛋要用買的 後面越來越貴)", () => {
  let r = rich();
  assert.equal(eggs.eggPrice(r), 50);
  r = eggs.buyEgg(r).rewards;
  assert.equal(r.coins, 950);
  assert.equal(eggs.currentEgg(r), "egg-1");
  assert.equal(eggs.buyEgg(r).did, "busy", "one egg at a time");
  r = eggs.hatch(careToFull(r), { rng: () => 0.5 }).rewards;
  assert.equal(eggs.eggPrice(r), 100);
  r = eggs.buyEgg(r).rewards;
  r = eggs.hatch(careToFull(r), { rng: () => 0.5 }).rewards;
  assert.equal(eggs.eggPrice(r), 150);
  assert.equal(eggs.buyEgg(rich({ coins: 49 })).did, "short");
});

test("the 孵蛋房間 opens with the first egg", () => {
  assert.equal(eggs.hatchOpen(rich()), false);
  assert.equal(eggs.hatchOpen(eggs.buyEgg(rich()).rewards), true);
});

test("six things for the egg, each once per egg, add up to exactly 100 % (TY: 1和3)", () => {
  assert.equal(eggs.careEgg(rich(), "lamp").did, "none", "no egg yet");
  assert.equal(eggs.CARE.length, 6);
  assert.equal(eggs.CARE.reduce((sum, item) => sum + item.price, 0), 100);
  eggs.CARE.forEach((item) => assert.equal(item.price, item.gain, "1 coin per 1 %"));
  assert.deepEqual(eggs.CARE.map((item) => item.name), ["毛線帽", "音樂盒", "暖暖燈", "鳥窩", "星星吊飾", "小枕頭"]);
  let r = eggs.buyEgg(rich()).rewards;
  r = eggs.careEgg(r, "nest").rewards;
  r = eggs.careEgg(r, "lamp").rewards;
  assert.equal(eggs.progress(r), 50);
  const again = eggs.careEgg(r, "lamp");
  assert.equal(again.did, "given", "the same thing twice for one egg is refused");
  assert.equal(again.rewards.coins, r.coins, "and costs nothing");
  ["blanket", "music", "stars"].forEach((id) => { r = eggs.careEgg(r, id).rewards; });
  assert.equal(eggs.progress(r), 85);
  const last = eggs.careEgg(r, "pillow");
  assert.equal(last.did, "ready", "giving all six hatches the egg");
  assert.equal(eggs.progress(last.rewards), 100);
  assert.equal(last.rewards.coins, 1000 - 50 - 100);
  // The next egg can have all six again.
  const next = eggs.buyEgg(eggs.hatch(last.rewards, { rng: () => 0.5 }).rewards).rewards;
  assert.equal(eggs.careEgg(next, "lamp").did, "cared");
});

test("the egg shows how far along it is: cracks at 25, 50, 75 %, eyes peeking at 90 %", () => {
  assert.deepEqual(eggs.stagesAt(0), []);
  assert.deepEqual(eggs.stagesAt(24), []);
  assert.deepEqual(eggs.stagesAt(25), ["crack1"]);
  assert.deepEqual(eggs.stagesAt(75), ["crack1", "crack2", "crack3"]);
  assert.deepEqual(eggs.stagesAt(90), ["crack1", "crack2", "crack3", "peek"]);
  let r = eggs.buyEgg(rich()).rewards;
  let out = eggs.careEgg(r, "nest"); // 0 -> 30
  assert.equal(out.stage, "crack1");
  assert.equal(out.gain, 30);
  out = eggs.careEgg(out.rewards, "lamp"); // 30 -> 50
  assert.equal(out.stage, "crack2");
  out = eggs.careEgg(out.rewards, "stars"); // 50 -> 60
  assert.equal(out.stage, "", "no new stage, no stage line");
  out = eggs.careEgg(out.rewards, "pillow"); // 60 -> 75
  assert.equal(out.stage, "crack3");
  out = eggs.careEgg(out.rewards, "music"); // 75 -> 90
  assert.equal(out.stage, "peek");
  Object.values(eggs.stageLines).forEach((line) => assert.ok(eggs.allLines().includes(line)));
  // An egg from before this change that got one thing twice still counts it, and can still be finished.
  const old = rich({ eggs: ["egg-1"], eggCare: { "egg-1.lamp": 2, "egg-1.music": 2 } });
  assert.equal(eggs.progress(old), 70);
  assert.equal(eggs.careEgg(old, "lamp").did, "given");
  assert.equal(eggs.careEgg(old, "nest").did, "ready");
});

test("no friend comes twice until all ten are collected; the first friend counts", () => {
  let r = rich();
  const seen = ["dog"];
  // Nine eggs: more than there are rooms now, as a child may have from before 2026-12-27.
  const egg = (from) => Object.assign({}, from, { eggs: from.eggs.concat(`egg-${from.eggs.length + 1}`) });
  for (let i = 0; i < 9; i += 1) {
    r = careToFull(egg(r));
    const out = eggs.hatch(r, { firstPet: "dog", rng: Math.random });
    assert.equal(out.did, "hatched");
    assert.ok(!seen.includes(out.baby.id), `${out.baby.id} came twice`);
    seen.push(out.baby.id);
    r = Object.assign(out.rewards, { coins: 1000 });
  }
  assert.equal(new Set(seen).size, 10);
  assert.equal(eggs.collected(r, "dog").size, 10);
  r = careToFull(egg(r));
  assert.equal(eggs.hatch(r, { firstPet: "dog" }).did, "hatched", "after all ten, any friend can come again");
});

test("about one egg in five gives an egg-only friend; there are three, 小企鵝 among them", () => {
  const rare = eggs.BABIES.filter((b) => b.rare).map((b) => b.name);
  assert.deepEqual(rare, ["小企鵝", "小貓頭鷹", "小海豹"]);
  const pets = require("../js/pets.js").pets.map((p) => p.id);
  eggs.BABIES.filter((b) => !b.rare).forEach((b) => assert.ok(pets.includes(b.id), b.id));
  eggs.BABIES.filter((b) => b.rare).forEach((b) => assert.ok(!pets.includes(b.id), `${b.id} is new`));
  assert.equal(eggs.pickBaby(new Set(), () => 0.1).rare, true);
  assert.equal(eggs.pickBaby(new Set(), () => 0.5).rare, undefined);
  let n = 0;
  let seed = 7;
  const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 4000; i += 1) if (eggs.pickBaby(new Set(["bobo"]), rng).rare) n += 1;
  assert.ok(n > 650 && n < 950, `${n} of 4000`);
  // Only egg-only friends left: the next egg gives one of them.
  const common = eggs.BABIES.filter((b) => !b.rare).map((b) => b.id);
  assert.equal(eggs.pickBaby(new Set(common), () => 0.9).rare, true);
});

test("a baby moves into 院子 when it is open and empty, otherwise it waits in the 孵蛋房間", () => {
  let r = careToFull(eggs.buyEgg(rich()).rewards);
  let out = eggs.hatch(r, { yardOpen: false, rng: () => 0.5 });
  assert.equal(out.where, "hatch");
  r = careToFull(eggs.buyEgg(rich()).rewards);
  out = eggs.hatch(r, { yardOpen: true, rng: () => 0.5 });
  assert.equal(out.where, "yard");
  r = careToFull(eggs.buyEgg(out.rewards).rewards);
  const second = eggs.hatch(r, { yardOpen: true, rng: () => 0.5 });
  assert.equal(second.where, "hatch", "院子 already has a baby");
  const list = eggs.babies(second.rewards, true);
  assert.deepEqual(list.map((b) => b.where), ["yard", "hatch"]);
  // Moving the waiting baby to 院子 sends the other one to the 孵蛋房間 (one pet per room).
  const moved = eggs.moveBaby(second.rewards, "egg-2", "yard", true);
  assert.equal(moved.did, "moved");
  assert.deepEqual(eggs.babies(moved.rewards, true).map((b) => b.where), ["hatch", "yard"]);
  assert.equal(eggs.moveBaby(second.rewards, "egg-2", "yard", false).did, "shut");
  // With 院子 shut (for example on a phone that has not synced yet), nobody shows in it.
  assert.equal(eggs.yardBaby(moved.rewards, false), null);
});

test("family sync keeps eggs, the care given, the babies and where they live", () => {
  const plain = Object.assign(sync.emptyRewards ? sync.emptyRewards() : {}, {
    eggs: ["egg-1", "egg-2"],
    eggCare: { "egg-1.nest": 2, "egg-2.blanket": 1 },
    hatched: ["egg-1:owl"],
    petHome: { "egg-1": "yard" },
  });
  const doc = sync.absorb("rewards", null, plain, "dev-a", 1000);
  const back = sync.value("rewards", doc);
  assert.deepEqual(back.eggs.sort(), ["egg-1", "egg-2"]);
  assert.deepEqual(back.eggCare, { "egg-1.nest": 2, "egg-2.blanket": 1 });
  assert.deepEqual(back.hatched, ["egg-1:owl"]);
  assert.deepEqual(back.petHome, { "egg-1": "yard" });
  // Two phones each give the egg a blanket: both count.
  const a = sync.absorb("rewards", doc, Object.assign({}, back, { eggCare: { "egg-1.nest": 2, "egg-2.blanket": 2 } }), "dev-a", 2000);
  const b = sync.absorb("rewards", doc, Object.assign({}, back, { eggCare: { "egg-1.nest": 2, "egg-2.blanket": 2 } }), "dev-b", 2000);
  assert.equal(sync.value("rewards", sync.merge("rewards", a, b)).eggCare["egg-2.blanket"], 3);
});

test("the store keeps the egg fields and drops bad ones", () => {
  const src = read("js/store.js");
  ["eggs: []", "eggCare: {}", "hatched: []", "petHome: {}"].forEach((line) => assert.ok(src.includes(line), line));
});

test("every egg line, hatch line and baby name has a HsiaoChen recording (TY: 新增題目都要連錄音一起做完)", () => {
  const manifest = JSON.parse(read("audio/manifest.json")).byText;
  eggs.allLines().forEach((line) => {
    assert.ok(manifest[line], line);
    assert.ok(fs.statSync(path.join(root, manifest[line])).size > 400, line);
  });
});

test("the three egg-only friends have all four pictures", () => {
  ["penguin", "owl", "seal"].forEach((id) => ["happy", "eat", "sleepy", "jump"].forEach((mood) => {
    assert.ok(fs.statSync(path.join(root, "img", "pets", `${id}-${mood}.webp`)).size > 2000, `${id}-${mood}`);
  }));
});

test("buying an egg or a thing for it goes through the shop's confirm card; buttons read without words", () => {
  const src = read("js/app.js");
  assert.match(src, /askBuy\("egg", "egg"\)/);
  assert.match(src, /askBuy\("care", id\)/);
  const yes = src.slice(src.indexOf('if (act === "buy-yes")'), src.indexOf('if (act === "shop-tab")'));
  assert.match(yes, /ask\.kind === "egg"\) buyEggNow\(\)/);
  assert.match(yes, /ask\.kind === "care"\) careNow\(ask\.id\)/);
  // The confirm card can show over the 孵蛋房間 too.
  assert.match(src, /S\.route !== "shop" && S\.route !== "hatch"\) S\.buyAsk = null/);
  const hatch = src.slice(src.indexOf("function renderHatch("), src.indexOf("function renderHatching("));
  assert.match(hatch, /renderBuyAsk\(\)/);
  // Care buttons are pictures with a coin; moving a baby is a tree (院子) or a nest (孵蛋房間);
  // closing the hatch card is the green ✓.
  const care = src.slice(src.indexOf("function careButtons("), src.indexOf("function buyEggButton("));
  assert.match(care, /eggArt\.svg\(item\.art \|\| item\.id/);
  // A thing this egg already has: grey with the big green ✓ in place of its price.
  assert.match(care, /given\[item\.id\] \? " given"/);
  assert.match(care, /care-check[^`]*\$\{BUY_YES\}/);
  assert.match(care, /icons\.svg\("coin"\)/);
  const row = src.slice(src.indexOf("function babyRow("), src.indexOf("function renderHatch("));
  assert.match(row, /placeIcon\(b\.where/, "the move button shows where the baby lives");
  const pick = src.slice(src.indexOf("function renderMovePick("), src.indexOf("function renderRoomMap("));
  assert.match(pick, /placeIcon\(id/);
  assert.match(pick, /class="buy-no"[^>]*>\$\{BUY_NO\}/, "closing is the red ✗");
  const show = src.slice(src.indexOf("function renderHatching("), src.indexOf("function shopEggs("));
  assert.match(show, /class="buy-yes hatch-ok"[^>]*>\$\{BUY_YES\}/);
});

test("the 孵蛋房間 is in 全部的家 after the first egg, and opens its own page", () => {
  const src = read("js/app.js");
  const map = src.slice(src.indexOf("function renderRoomMap("), src.indexOf("function renderHatch("));
  assert.match(map, /eggsApi\.hatchOpen\(S\.rewards\) \? \["hatch"\]/);
  const go = src.slice(src.indexOf("function goPlace("), src.indexOf("function enterPlace("));
  assert.match(go, /if \(id === "hatch"\) \{\s*if \(eggsApi\.hatchOpen\(S\.rewards\)\) openHatch\(\);/);
  assert.match(read("index.html"), /js\/eggs\.js[\s\S]*js\/egg-art\.js[\s\S]*js\/app\.js/);
});

test("the egg sits inside the nest: nest back behind it, only the nest's front over its bottom (TY: 蛋跑到籃子後面了)", () => {
  const css = read("css/app.css");
  const rule = (sel) => {
    const m = css.match(new RegExp(`(^|\\n)${sel.replace(/[.~ ]/g, (c) => (c === " " ? "\\s+" : `\\${c}`))}\\s*\\{([^}]*)\\}`));
    assert.ok(m, sel);
    return m[2];
  };
  const z = (sel) => Number(rule(sel).match(/z-index:\s*(\d+)/)[1]);
  const bottom = (sel) => Number(rule(sel).match(/bottom:\s*([\d.]+)%/)[1]);
  assert.match(rule(".hatch-spot"), /aspect-ratio:\s*110 \/ 150/, "the spot keeps one shape on every screen");
  assert.ok(z(".hatch-nest") < z(".hatch-egg") && z(".hatch-egg") < z(".hatch-nest-front"));
  // 毛線帽 is part of the egg's box, so it rocks with the egg (TY: 毛毯看起來像口罩 → 毛線帽).
  const scene0 = read("js/app.js");
  const eggBox = scene0.slice(scene0.indexOf('<span class="egg-piece hatch-egg'), scene0.indexOf("</span>` : \"\"}", scene0.indexOf('<span class="egg-piece hatch-egg')));
  assert.match(eggBox, /eggArt\.svg\("hat"/);
  assert.equal(eggs.careById("blanket").name, "毛線帽");
  assert.doesNotMatch(read("js/egg-art.js"), /\bblanket: \{/, "no more blanket drawing");
  // In the nest's picture (110 x 44) the front rim is at y 20: the egg's bottom must be below it
  // (inside the bowl) but no more than 10 units, so most of the egg shows.
  const spotH = 150;
  const eggBottomY = 44 - (bottom(".hatch-nest ~ .hatch-egg") / 100) * spotH;
  assert.ok(eggBottomY > 20 && eggBottomY < 30, `egg bottom at nest y ${eggBottomY.toFixed(1)}`);
  const src = read("js/app.js");
  const scene = src.slice(src.indexOf("function hatchScene("), src.indexOf("function waitingBabies("));
  assert.ok(scene.indexOf('"nest-front"') > scene.indexOf('"egg"'), "the nest's front is drawn after the egg");
  assert.ok(require("../js/egg-art.js").names.includes("nest-front"));
});

test("babies live in 院子、海邊、森林、雪地, one in each; moving into a full place swaps the two (TY: 有幾個房間 就可以養幾個寵物)", () => {
  const open = ["yard", "beach", "forest"];
  let r = rich();
  const where = [];
  for (let i = 0; i < 4; i += 1) {
    r = careToFull(eggs.buyEgg(r).rewards);
    const out = eggs.hatch(r, { openRooms: open, rng: () => 0.5 });
    where.push(out.where);
    r = Object.assign(out.rewards, { coins: 1000 });
  }
  assert.deepEqual(where, ["yard", "beach", "forest", "hatch"], "each new baby takes the next empty open place, then waits");
  // The waiting baby moves into 海邊: the one there goes to the 孵蛋房間.
  let m = eggs.moveBaby(r, "egg-4", "beach", open);
  assert.equal(m.did, "moved");
  assert.equal(m.swapped.egg, "egg-2");
  assert.deepEqual(eggs.babies(m.rewards, open).map((b) => b.where), ["yard", "hatch", "forest", "beach"]);
  // 院子's baby moves into 森林: the two swap places.
  m = eggs.moveBaby(m.rewards, "egg-1", "forest", open);
  assert.deepEqual(eggs.babies(m.rewards, open).map((b) => b.where), ["forest", "hatch", "yard", "beach"]);
  assert.equal(eggs.moveBaby(m.rewards, "egg-2", "snow", open).did, "shut", "雪地 is not open");
  assert.equal(eggs.babyIn(m.rewards, "yard", open).egg, "egg-3");
  assert.equal(eggs.moveLine("snow"), "寶寶搬到雪地了。");
});

// Children with n babies, all in the 孵蛋房間 unless homes says otherwise.
const withBabies = (n, extra) => rich(Object.assign({
  eggs: Array.from({ length: n }, (_, i) => `egg-${i + 1}`),
  hatched: Array.from({ length: n }, (_, i) => `egg-${i + 1}:${eggs.BABIES[i % eggs.BABIES.length].id}`),
}, extra || {}));

test("an egg needs a room for its baby (TY, 2026-12-27: 改成要有空房間)", () => {
  // No place open yet: not even the first egg. The first friend's 房間 is not for a baby.
  assert.equal(eggs.buyEgg(rich(), []).did, "no-room");
  assert.equal(eggs.buyEgg(rich(), ["home", "hatch"]).did, "no-room");
  assert.equal(eggs.buyEgg(rich(), ["yard"]).did, "bought");
  // No coins and no room: the room comes first.
  assert.equal(eggs.buyEgg(rich({ coins: 0 }), []).did, "no-room");
  assert.equal(eggs.buyEgg(rich({ coins: 0 }), ["yard"]).did, "short");
  // One baby in 院子: a second egg needs a second place, also when the baby goes back to the 孵蛋房間.
  const one = withBabies(1, { petHome: { "egg-1": "yard" } });
  assert.equal(eggs.buyEgg(one, ["yard"]).did, "no-room");
  const back = eggs.moveBaby(one, "egg-1", "hatch", ["yard"]).rewards;
  assert.equal(eggs.babyIn(back, "yard", ["yard"]), null, "院子 stands empty");
  assert.equal(eggs.buyEgg(back, ["yard"]).did, "no-room", "but there are still as many babies as places");
  assert.equal(eggs.buyEgg(back, ["yard", "beach"]).did, "bought");
});

test("nothing a child has is lost: more babies than places stay, and so does an egg on the way", () => {
  const many = withBabies(4, { petHome: { "egg-1": "yard" } });
  assert.equal(eggs.buyEgg(many, ["yard"]).did, "no-room");
  assert.equal(eggs.buyEgg(many, ["yard"]).rewards, many, "a refusal changes nothing");
  assert.equal(eggs.babies(many, ["yard"]).length, 4);
  // An egg bought before the change, with no room: it can be looked after and hatches.
  let r = withBabies(1, { petHome: { "egg-1": "yard" } });
  r = Object.assign(r, { eggs: ["egg-1", "egg-2"], eggCare: { "egg-2.nest": 1 } });
  assert.equal(eggs.progress(r), 30);
  assert.equal(eggs.buyEgg(r, ["yard"]).did, "busy");
  const out = eggs.hatch(careToFull(r), { openRooms: ["yard"], rng: () => 0.5 });
  assert.equal(out.did, "hatched");
  assert.equal(out.where, "hatch");
  assert.equal(eggs.babies(out.rewards, ["yard"]).length, 2);
});

test("all nine places open and full: no more eggs, and the 寵物圖鑑 is full too (TY, 2026-12-27: 加一個房間)", () => {
  const all = eggs.BABY_ROOMS.slice();
  assert.equal(eggs.roomFor(withBabies(8), all), "yes");
  assert.equal(eggs.roomFor(withBabies(9), all), "full");
  assert.equal(eggs.buyEgg(withBabies(9), all).did, "full");
  assert.equal(eggs.roomFor(withBabies(11), all.slice(0, 8)), "no", "a place can still be opened");
  // The first friend and one baby for each place are all ten.
  let r = rich({ coins: 9000 });
  while (eggs.roomFor(r, all) === "yes") r = eggs.hatch(careToFull(eggs.buyEgg(r, all).rewards), { firstPet: "dog", openRooms: all }).rewards;
  assert.equal(eggs.collected(r, "dog").size, eggs.BABIES.length);
  assert.ok(eggs.babies(r, all).every((b) => b.where !== "hatch"), "everybody has a room");
  // Every place in the shop but the first friend's is one for a baby.
  assert.deepEqual(require("../js/capsule.js").ROOMS.map((r) => r.id).filter((id) => id !== "home"), all);
});

test("a place that opens is for the baby that has waited longest", () => {
  const r = withBabies(3, { petHome: { "egg-1": "yard" } });
  const out = eggs.settle(r, "beach", ["yard", "beach"]);
  assert.equal(out.did, "moved");
  assert.deepEqual(eggs.babies(out.rewards, ["yard", "beach"]).map((b) => b.where), ["yard", "beach", "hatch"]);
  assert.equal(eggs.settle(out.rewards, "yard", ["yard", "beach"]).did, "none", "somebody lives there");
  assert.equal(eggs.settle(withBabies(1, { petHome: { "egg-1": "yard" } }), "beach", ["yard", "beach"]).did, "none", "nobody waits");
});

test("two phones of a family: rooms and eggs add up, and the rule holds after they meet", () => {
  const base = Object.assign(sync.emptyRewards ? sync.emptyRewards() : {}, withBabies(1, { petHome: { "egg-1": "yard" }, rooms: ["yard"] }));
  const doc = sync.absorb("rewards", null, base, "dev-a", 1000);
  const now = sync.value("rewards", doc);
  // One phone opens 海邊 and buys an egg; the other, not yet in step, still says no.
  const a = sync.absorb("rewards", doc, Object.assign({}, now, { rooms: ["yard", "beach"], eggs: ["egg-1", "egg-2"] }), "dev-a", 2000);
  assert.equal(eggs.buyEgg(rich(now), ["yard"]).did, "no-room");
  const met = sync.value("rewards", sync.merge("rewards", a, doc));
  assert.deepEqual(met.rooms.slice().sort(), ["beach", "yard"]);
  assert.deepEqual(met.eggs.slice().sort(), ["egg-1", "egg-2"]);
  assert.equal(eggs.currentEgg(met), "egg-2", "the egg on the way stays");
});
