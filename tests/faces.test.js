// The round picture of a child: the face of the friend this child picked (js/faces.js).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const faces = require("../js/faces.js");
const pets = require("../js/pets.js");
const { createStore } = require("../js/store.js");

const PETS = pets.pets.map((pet) => pet.id);
const OLD = ["🍊", "🌸", "⭐", "🐸"];
function box(bag = {}) {
  return { getItem: (key) => (key in bag ? bag[key] : null), setItem: (key, value) => { bag[key] = String(value); }, removeItem: (key) => { delete bag[key]; } };
}

test("each friend a child can pick has a face", () => {
  assert.deepEqual(Object.keys(faces.FACES).sort(), PETS.slice().sort());
  PETS.forEach((id) => {
    assert.ok(fs.existsSync(path.join(__dirname, "..", "img", "pets", `${id}-happy.webp`)), id);
    assert.ok(faces.html(id).includes(`img/pets/${id}-happy.webp`));
  });
  ["", undefined, "constructor", "<b>"].forEach((id) => assert.equal(faces.html(id), faces.html("bobo"), "no friend yet, or not one of these"));
  const colours = PETS.map((id) => faces.FACES[id].back).concat(faces.SPARE);
  assert.equal(new Set(colours).size, colours.length);
});

test("no two children look the same, and each looks the same on every phone of the family", () => {
  const some = PETS.concat("");
  some.forEach((a) => some.forEach((b) => some.forEach((c) => some.forEach((d) => {
    const kids = [a, b, c, d].map((pet, i) => ({ id: `k${i}`, pet }));
    const now = faces.backs(kids);
    assert.equal(new Set(kids.map((kid) => now[kid.id])).size, 4, [a, b, c, d].join());
    assert.deepEqual(faces.backs(kids.slice().reverse()), now, "the order in the list does not matter");
  }))));
});

test("the friend of a child is read without making that child the one who plays", () => {
  const profiles = OLD.map((avatar, i) => ({ id: `k${i}`, name: "安安", avatar, color: "#F4A261" }));
  const store = createStore(box({
    "bobo.profiles.v1": JSON.stringify({ activeId: "k0", profiles }),
    "bobo.meta.v1.k0": JSON.stringify({ petId: "dog", petChosen: true }),
    "bobo.meta.v1.k1": JSON.stringify({ petId: "cat", petChosen: true }),
    "bobo.meta.v1.k2": "null",
  }));
  store.ensureProfiles();
  assert.deepEqual(profiles.map((kid) => store.petOf(kid.id)), ["dog", "cat", "", ""]);
  assert.equal(store.activeProfile().id, "k0");
  assert.deepEqual(store.listProfiles(), profiles, "children of an older version stay as they were saved");
});

test("a picked friend is saved for that child only, with an emoji for an older phone", () => {
  const store = createStore(box({ "bobo.profiles.v1": JSON.stringify({ activeId: "k0", profiles: [{ id: "k0", name: "安安", avatar: "🍊", color: "#F4A261" }] }) }));
  store.ensureProfiles();
  store.saveMeta(Object.assign(store.loadMeta(), { petId: "dog", petChosen: true }));
  const kid = store.addProfile("小宇");
  assert.ok(kid.avatar, "a valid emoji from the start");
  store.givePet(kid.id, "panda", "🐼");
  assert.deepEqual(store.listProfiles().map((item) => `${item.name} ${item.avatar} ${store.petOf(item.id)}`), ["安安 🍊 dog", "小宇 🐼 panda"]);
  assert.equal(store.activeProfile().id, "k0", "nobody is switched");
  store.setActive(kid.id);
  const meta = store.loadMeta();
  assert.ok(meta.petChosen && meta.helloSeen && meta.petId === "panda", "this child starts at home");
  store.saveMeta(Object.assign(meta, { speakLevel: 2 }));
  store.givePet(kid.id, "cat", "🐱");
  assert.ok(store.loadMeta().speakLevel === 2 && store.loadMeta().petId === "cat", "nothing else of the child changes");
  pets.pets.forEach((pet) => assert.match(pet.emoji, /^\p{Extended_Pictographic}$/u));
});

test("what children are called: the nickname, else the friend, and never two the same", () => {
  const called = (...rows) => { const kids = rows.map(([name, pet], i) => ({ id: `k${i}`, name, pet })); const now = faces.labels(kids); return kids.map((kid) => now[kid.id]); };
  assert.deepEqual(called(["小朋友", "rabbit"]), ["小朋友"], "alone");
  assert.deepEqual(called(["小安", "rabbit"], ["小朋友", "dino"]), ["小安", "小恐龍"]);
  assert.deepEqual(called(["小朋友", "rabbit"], ["小朋友", "rabbit"], ["小安", "rabbit"]), ["兔子 1", "兔子 2", "小安"]);
  assert.deepEqual(called(["小朋友", ""], ["小朋友", "bobo"]), ["小鳥 1", "小鳥 2"]);
  assert.deepEqual(called(["兔子", "cat"], ["小朋友", "rabbit"], ["兔子 1", "dog"], ["安安", "dog"]), ["兔子 2", "兔子 3", "兔子 1", "安安"]);
  assert.deepEqual(called(["安安", "cat"], ["安安", "dog"]), ["安安 1", "安安 2"]);
  assert.equal(new Set(called(["兔子 1", ""], ["兔子 1", ""], ["小朋友", "rabbit"], ["小朋友", "rabbit"])).size, 4);
});

test("a round with nothing scored (the mic off) leaves the automatic level alone", () => {
  for (const unit of ["zhuyin", "english", "taigi"]) {
    const api = require(`../js/${unit}.js`);
    const before = api.addRound([], { level: 2, right: 6, total: 10 });
    const after = api.addRound(before, api.roundScore([], 2));
    assert.deepEqual(after, before, unit);
    assert.equal(api.nextAutoLevel(2, after), 2, unit);
    assert.equal(api.nextAutoLevel(2, api.addRound([], api.roundScore([], 2))), 2, unit);
  }
});
