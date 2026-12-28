const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const friends = require("../js/friends.js");
const eggs = require("../js/eggs.js");
const pets = require("../js/pets.js");
const places = require("../js/places.js");
const capsule = require("../js/capsule.js");
const sync = require("../js/sync.js");
const { createStore } = require("../js/store.js");
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const ALL = friends.PLACES.map((place) => place.id);
const OLD = ["bobo", "dog", "cat", "rabbit", "panda", "dino", "leopard", "penguin", "owl", "seal"];
const CARE = Object.fromEntries(eggs.CARE.map((item) => [item.id, 1]));
const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// A child with these friends from eggs; one more egg that is ready to open when ready is true.
function child(ids, ready, extra) {
  const r = Object.assign({ coins: 5000, eggs: ids.map((_, i) => `egg-${i + 1}`), hatched: ids.map((id, i) => `egg-${i + 1}:${id}`), petHome: {}, eggCare: {} }, extra || {});
  if (ready) {
    const egg = `egg-${ids.length + 1}`;
    r.eggs.push(egg);
    r.eggCare = Object.fromEntries(Object.keys(CARE).map((id) => [`${egg}.${id}`, 1]));
  }
  return r;
}

test("the guide: own numbers, five to a place, three kinds of stars", () => {
  const list = friends.FRIENDS;
  assert.equal(new Set(list.map((f) => f.no)).size, list.length);
  assert.equal(new Set(list.map((f) => f.id)).size, list.length);
  assert.equal(new Set(list.map((f) => f.name)).size, list.length);
  assert.deepEqual(list.map((f) => f.no), list.map((f) => f.no).sort((a, b) => a - b));
  list.forEach((f) => {
    assert.ok(f.no >= 1 && f.no <= 55 && [1, 2, 3].includes(f.stars), f.name);
    assert.ok(pets.foodById(f.food), `${f.name} likes a food of the picnic`);
  });
  assert.equal(friends.byId("crab").place, "beach");
  assert.equal(friends.label(friends.byId("cat")), "001");
  assert.deepEqual(friends.PLACES.map((p) => [p.id, p.name]), capsule.ROOMS.map((r) => [r.id, r.name]), "the same places as in the shop");
  assert.deepEqual(list.filter((f) => f.old).map((f) => f.id).sort(), OLD.slice().sort());
  assert.equal(friends.inPlace("beach").length, 5);
  assert.ok(friends.guidePlaces().every((p) => friends.inPlace(p.id).length), "no empty page");
});

test("every line of the guide has a recording (TY: 新增題目都要連錄音一起做完), and 小熊貓 is 熊貓寶寶 now", () => {
  const manifest = JSON.parse(read("audio/manifest.json")).byText;
  friends.allLines(pets.foods).forEach((line) => {
    assert.ok(manifest[line], line);
    assert.ok(fs.statSync(path.join(root, manifest[line])).size > 400, line);
  });
  assert.equal(friends.byId("panda").name, "熊貓寶寶");
  assert.ok(!Object.keys(manifest).some((line) => line.includes("小熊貓")));
});

test("how rare is chance alone, the same for every egg: 70, 24 and 6 in a hundred (TY: 控制抽籤率就好)", () => {
  assert.deepEqual(eggs.ODDS, { 1: 70, 2: 24, 3: 6 });
  const next = rng(7);
  const count = { 1: 0, 2: 0, 3: 0 };
  for (let i = 0; i < 20000; i += 1) count[eggs.pickBaby(new Set(), ALL, next).stars] += 1;
  [[1, 0.7], [2, 0.24], [3, 0.06]].forEach(([stars, share]) => assert.ok(Math.abs(count[stars] / 20000 - share) < 0.012, `${stars} stars: ${count[stars] / 200} %`));
  // Within one kind everybody has the same chance.
  const who = {};
  for (let i = 0; i < 100000; i += 1) { const b = eggs.pickBaby(new Set(), ALL, next); if (b.stars === 1) who[b.id] = (who[b.id] || 0) + 1; }
  const per = 70000 / friends.FRIENDS.filter((f) => f.stars === 1).length;
  Object.entries(who).forEach(([id, n]) => assert.ok(Math.abs(n - per) < per * 0.12, `${id} ${n}`));
  // A kind with nobody left passes its share on.
  const twos = friends.FRIENDS.filter((f) => f.stars === 2).map((f) => f.id);
  const left = { 1: 0, 3: 0 };
  for (let i = 0; i < 20000; i += 1) left[eggs.pickBaby(new Set(twos), ALL, next).stars] += 1;
  assert.ok(Math.abs(left[3] / 20000 - 6 / 76) < 0.012);
});

test("only from places that are open; the 房間 always is", () => {
  const next = rng(11);
  for (let i = 0; i < 500; i += 1) assert.ok(["home", "beach"].includes(eggs.pickBaby(new Set(["dog"]), ["beach"], next).place));
  assert.equal(eggs.pickBaby(new Set(["dog"]), [], next).place, "home");
  // Nobody left there: an egg that is on the way hatches all the same.
  assert.ok(eggs.pickBaby(new Set(["dog", ...friends.inPlace("home").map((f) => f.id)]), [], next));
  assert.ok(eggs.pickBaby(new Set(friends.FRIENDS.map((f) => f.id)), ALL, next));
});

test("an egg is for sale while there is somebody left in the open places; no empty room is needed", () => {
  assert.equal(eggs.buyEgg(child([]), [], "dog").did, "bought", "the very first egg: 小貓 lives in the 房間");
  const beach = ["crab", "turtle", "duck", "monkey", "star"];
  const home = friends.inPlace("home").map((f) => f.id);
  const has = (ids) => Object.assign(child([]), { eggs: ids.map((_, i) => `egg-${i + 1}`), friends: ids.map((id, i) => `egg-${i + 1}:${id}`) });
  assert.equal(eggs.buyEgg(has(["crab", ...home]), ["beach"], "dog").did, "bought", "four more on the beach");
  assert.equal(eggs.buyEgg(has([...beach, ...home]), ["beach"], "dog").did, "no-room", "a new place first");
  assert.deepEqual(eggs.placesLeft(has([...beach, ...home]), "dog"), ["yard", "forest", "snow", "sea", "space", "candy", "fair", "castle", "valley"], "places with somebody new");
  assert.equal(eggs.buyEgg(has([...beach, ...home]), ["beach", "yard"], "dog").did, "bought");
  assert.equal(eggs.buyEgg(has(friends.FRIENDS.map((f) => f.id)), ALL).did, "full");
  assert.equal(eggs.buyEgg(has(friends.FRIENDS.map((f) => f.id).filter((id) => id !== "dog")), ["beach"], "dog").did, "full", "nobody is left, open or not");
});

test("everybody lives in its own place; one from before the guide stays in its old room until somebody who belongs there comes", () => {
  const nine = OLD.filter((id) => id !== "dog");
  // Ten pets as the versions before had them: one to a room, by the order they hatched.
  const rooms = ["yard", "beach", "forest", "snow", "sea", "space", "candy", "fair", "castle"];
  const r = child(nine, false, { petHome: Object.fromEntries(rooms.map((room, i) => [`egg-${i + 1}`, room])) });
  const open = eggs.babies(r, [...rooms, "valley"]);
  assert.equal(open.length, 9, "nobody is lost");
  assert.deepEqual(open.map((b) => r.petHome[b.egg]).sort(), rooms.slice().sort());
  rooms.forEach((room) => assert.equal(open.filter((b) => b.where === room).length, 1, `${room} does not empty itself`));
  eggs.babies(child(nine, false), [...rooms, "valley"]).forEach((b) => assert.equal(b.where, friends.byId(b.id).place, `${b.name}, without an old room`));
  const some = eggs.babies(child(nine, false), ["yard", "beach"]);
  assert.equal(some.length, 9);
  const at = (id) => some.find((b) => b.id === id).where;
  assert.equal(at("bobo"), "yard");
  assert.equal(at("rabbit"), "yard");
  assert.equal(at("cat"), "home");
  assert.equal(at("panda"), "home", "森林 is shut, and so is the room it was in");
  const before = eggs.babies(r, rooms).find((b) => b.id === "dino");
  assert.equal(before.where, r.petHome[before.egg], "恐龍谷 is shut: 小恐龍 stays in the room it had");
  const penguin = child(["penguin"], false, { petHome: { "egg-1": "beach" } });
  assert.equal(eggs.babies(penguin, ["beach"])[0].where, "beach", "雪地 is shut: it stays where the child knows it");
  assert.equal(eggs.babies(eggs.moveIn(penguin, "snow"), ["beach", "snow"])[0].where, "snow", "the child opens 雪地: it goes there");
  assert.equal(penguin.petHome["egg-1"], "beach", "the saved list itself is not changed");
  const crab = Object.assign({}, penguin, { eggs: ["egg-1", "egg-2"], friends: ["egg-2:crab"] });
  assert.deepEqual(eggs.babies(crab, ["beach", "snow"]).map((b) => b.where), ["snow", "beach"], "水桶蟹 comes to 海邊: 小企鵝 goes to its own place");
  assert.deepEqual(eggs.babies(crab, ["beach"]).map((b) => b.where), ["beach", "beach"], "雪地 is shut: they share");
  // The child of the screenshot (2026-12-28): 小兔子 first, 小恐龍 in 院子, 小狗 in 糖果屋, 熊貓寶寶 in 遊樂園, 小貓 in 城堡.
  const theirs = child(["dino", "dog", "panda", "cat"], false, { petHome: { "egg-1": "yard", "egg-2": "candy", "egg-3": "fair", "egg-4": "castle" } });
  const five = ["yard", "space", "candy", "fair", "castle"];
  const stand = (rewards, places) => Object.fromEntries(eggs.babies(rewards, places).map((b) => [b.id, b.where]));
  assert.deepEqual(stand(theirs, five), { dino: "yard", dog: "candy", panda: "fair", cat: "castle" }, "nobody moves because of the update");
  const hog = Object.assign({}, theirs, { eggs: [...theirs.eggs, "egg-5"], friends: ["egg-5:hog"] });
  assert.deepEqual(stand(hog, five), { dino: "yard", dog: "yard", panda: "fair", cat: "castle", hog: "candy" }, "草莓刺蝟 comes to 糖果屋: 小狗 goes home to 院子");
  const bird = Object.assign({}, theirs, { eggs: [...theirs.eggs, "egg-5"], hatched: [...theirs.hatched, "egg-5:bobo"] });
  assert.deepEqual(stand(bird, five), { dino: "yard", dog: "candy", panda: "fair", cat: "castle", bobo: "yard" }, "小鳥 comes to 院子, and 小恐龍 shares it while 恐龍谷 is shut");
  const valley = [...five, "valley"];
  assert.deepEqual(stand(eggs.moveIn(theirs, "valley"), valley), { dino: "valley", dog: "candy", panda: "fair", cat: "castle" }, "the child opens 恐龍谷: 小恐龍 comes over");
  assert.deepEqual(stand(bird, valley), { dino: "valley", dog: "candy", panda: "fair", cat: "castle", bobo: "yard" });
  assert.equal(r.petHome["egg-1"], "yard", "and nothing saved is changed by looking");
});

test("a new friend never looks like an egg that has not hatched to an older version of the app", () => {
  const oldMap = (r) => Object.fromEntries((r.hatched || []).slice().sort().reverse().map((e) => e.split(":")).filter(([, pet]) => OLD.includes(pet)));
  const oldCurrent = (r) => eggs.eggList(r).filter((egg) => !oldMap(r)[egg]).pop() || "";
  const store = () => { const box = {}; return createStore({ getItem: (k) => (k in box ? box[k] : null), setItem: (k, v) => { box[k] = v; }, removeItem: (k) => { delete box[k]; } }); };
  assert.ok(store());
  const r = child(["bobo"], true, { petHome: { "egg-1": "yard" } });
  const got = eggs.hatch(r, { firstPet: "dog", openRooms: ["beach"], rng: () => 0.999 });
  assert.equal(got.baby.id, "star");
  assert.equal(got.where, "beach");
  assert.deepEqual(got.rewards.friends, ["egg-2:star"]);
  assert.equal(oldMap(got.rewards)["egg-2"], "dog", "the older phone sees the child's own first friend there");
  assert.equal(oldCurrent(got.rewards), "");
  assert.equal(eggs.currentEgg(got.rewards), "");
  // Through 家庭同步 and back, with an older phone that saves its own list in between.
  const T = 1798400000000;
  const a = sync.absorb("rewards", null, got.rewards, "new", T);
  const older = Object.assign({}, sync.value("rewards", a));
  delete older.friends;
  older.coins -= 20;
  const b = sync.absorb("rewards", a, older, "old", T + 10);
  const back = sync.value("rewards", sync.merge("rewards", a, b));
  assert.deepEqual(back.friends, ["egg-2:star"]);
  assert.deepEqual(eggs.babies(back, ["beach", "yard"]).map((p) => p.id), ["bobo", "star"]);
  // A friend of a later version: this one shows the stand-in, and does not hatch the egg again.
  const later = Object.assign({}, got.rewards, { friends: ["egg-2:cloudsheep"] });
  assert.equal(eggs.currentEgg(later), "");
  assert.equal(eggs.babies(later, ALL).length, 2);
  // An old friend is written as before, with the room older versions put it in.
  const plain = eggs.hatch(child([], true), { firstPet: "dog", openRooms: ["yard"], rng: () => 0.65 });
  assert.ok(plain.baby.old);
  assert.deepEqual(plain.rewards.hatched, [`egg-1:${plain.baby.id}`]);
  assert.equal(plain.rewards.friends, undefined);
});

test("the store keeps the new friends", () => {
  const box = {};
  const store = createStore({ getItem: (k) => (k in box ? box[k] : null), setItem: (k, v) => { box[k] = v; }, removeItem: (k) => { delete box[k]; } });
  store.ensureProfiles();
  store.setActive(store.addProfile("小明").id);
  store.saveRewards(Object.assign(store.loadRewards(), { friends: ["egg-1:crab", 7] }));
  assert.deepEqual(store.loadRewards().friends, ["egg-1:crab"]);
});

test("up to eight pets stand in a place, inside the screen, the front ones lower", () => {
  for (let n = 1; n <= places.MOST; n += 1) {
    const spots = places.spots(n);
    assert.equal(spots.length, n);
    spots.forEach(([x, y, w]) => {
      assert.ok(x - w / 2 >= -1 && x + w / 2 <= 101, `${n}: ${x} ${w}`);
      assert.ok(y >= 0 && y <= 40);
      assert.ok(w * 4.02 >= 100, "big enough for a finger");
    });
    // Nobody stands on somebody else: middles at least 60 % of a width apart (the ground is 402 x 680).
    spots.forEach((a, i) => spots.slice(i + 1).forEach((b) => {
      const away = Math.hypot((a[0] - b[0]) * 4.02, (a[1] - b[1]) * 6.8);
      assert.ok(away > 0.6 * 4.02 * Math.min(a[2], b[2]), `${n}: ${a} ${b}`);
    }));
  }
  assert.ok(places.MOST >= friends.PER_PLACE + 2);
});
