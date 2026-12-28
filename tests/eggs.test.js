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

test("eggs cost more each time: 50, 100, 150 (TY: 蛋要用買的 後面越來越貴), never more than 300 (TY: 蛋價最貴就300元)", () => {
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
  const with_ = (n) => eggs.eggPrice({ eggs: Array.from({ length: n }, (_, i) => `egg-${i + 1}`) });
  assert.deepEqual([4, 5, 6, 40].map(with_), [250, 300, 300, 300]);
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

test("nobody comes twice; the first friend counts; an egg too many still hatches", () => {
  let r = rich();
  const seen = ["dog"];
  const egg = (from) => Object.assign({}, from, { eggs: from.eggs.concat(`egg-${from.eggs.length + 1}`) });
  for (let i = 1; i < eggs.BABIES.length; i += 1) {
    r = careToFull(egg(r));
    const out = eggs.hatch(r, { firstPet: "dog", rng: Math.random });
    assert.equal(out.did, "hatched");
    assert.ok(!seen.includes(out.baby.id), `${out.baby.id} came twice`);
    seen.push(out.baby.id);
    r = Object.assign(out.rewards, { coins: 1000 });
  }
  assert.equal(eggs.collected(r, "dog").size, eggs.BABIES.length);
  // Two phones could have bought one more.
  r = careToFull(egg(r));
  assert.equal(eggs.hatch(r, { firstPet: "dog" }).did, "hatched");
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
  ["eggs: []", "eggCare: {}", "hatched: []", "friends: []", "petHome: {}"].forEach((line) => assert.ok(src.includes(line), line));
});

test("every egg line, hatch line and baby name has a HsiaoChen recording (TY: 新增題目都要連錄音一起做完)", () => {
  const manifest = JSON.parse(read("audio/manifest.json")).byText;
  eggs.allLines().forEach((line) => {
    assert.ok(manifest[line], line);
    assert.ok(fs.statSync(path.join(root, manifest[line])).size > 400, line);
  });
});

test("every friend has all four pictures", () => {
  eggs.BABIES.forEach(({ id }) => ["happy", "eat", "sleepy", "jump"].forEach((mood) => {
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
  // Care buttons are pictures with a coin; closing the hatch card is the green ✓.
  const care = src.slice(src.indexOf("function careButtons("), src.indexOf("function buyEggButton("));
  assert.match(care, /eggArt\.svg\(item\.art \|\| item\.id/);
  // A thing this egg already has: grey with the big green ✓ in place of its price.
  assert.match(care, /given\[item\.id\] \? " given"/);
  assert.match(care, /care-check[^`]*\$\{BUY_YES\}/);
  assert.match(care, /icons\.svg\("coin"\)/);
  const show = src.slice(src.indexOf("function renderHatching("), src.indexOf("function shopEggs("));
  assert.match(show, /class="buy-yes hatch-ok"[^>]*>\$\{BUY_YES\}/);
});

test("the 孵蛋房間 is in 全部的家 after the first egg, and opens its own page", () => {
  const src = read("js/app.js");
  const map = src.slice(src.indexOf("function renderRoomMap("), src.indexOf("function renderHatch("));
  assert.match(map, /if \(hatch && \(shop \|\| !eggsApi\.hatchOpen\(S\.rewards\)\)\) return "";/);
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
  const scene = src.slice(src.indexOf("function hatchScene("), src.indexOf("function eaterAt("));
  assert.ok(scene.indexOf('"nest-front"') > scene.indexOf('"egg"'), "the nest's front is drawn after the egg");
  assert.ok(require("../js/egg-art.js").names.includes("nest-front"));
});

