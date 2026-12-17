const test = require("node:test");
const assert = require("node:assert/strict");
const pets = require("../js/pets.js");
const mascot = require("../js/mascot.js");

test("every animal has art and a default name clip", () => {
  assert.ok(pets.pets.length >= 6);
  pets.pets.forEach((pet) => {
    const html = mascot.petHtml(pet.id, "happy", "hat");
    assert.match(html, new RegExp(`img/pets/${pet.id}-happy\\.webp`));
    assert.match(html, /pet-hat/);
    assert.equal(mascot.artMood("cheer"), "happy");
    assert.equal(mascot.artMood("eat"), "eat");
    assert.equal(mascot.artMood("rest"), "sleepy");
    assert.equal(mascot.artMood("jump"), "jump");
    ["happy", "eat", "sleepy", "jump"].forEach((mood) => {
      assert.equal(require("node:fs").existsSync(require("node:path").join(__dirname, "../img/pets", `${pet.id}-${mood}.webp`)), true);
    });
    assert.equal(pets.helloLine(pet.name, false).startsWith(`我是${pet.name}`), true);
  });
  assert.equal(pets.helloLine("小花", true), pets.lines.helloGeneric);
  assert.match(pets.lines.helloGeneric, /你的好朋友/);
});

test("feeding stays positive and never empties the pet's mood into a loss", () => {
  let basket = {};
  basket = pets.addFood(basket, "pineapple", 2);
  const taken = pets.takeFood(basket, "pineapple");
  assert.equal(taken.ok, true);
  assert.equal(taken.basket.pineapple, 1);
  assert.equal(pets.feed(0), 1);
  assert.equal(pets.feed(3), 3);
  assert.equal(pets.moodFor(0), "sleepy");
  assert.equal(pets.moodFor(3), "cheer");
  assert.equal(pets.takeFood({}, "bun").ok, false);
});

test("games and capsules share a parent cap and wait for a practice task", () => {
  const date = "2026-12-17";
  assert.equal(pets.gameState({ gameDate: "", gamePlays: 0 }, date, false, 5).reason, "task");
  assert.equal(pets.gameState({ gameDate: date, gamePlays: 4 }, date, true, 5).ok, true);
  assert.equal(pets.gameState({ gameDate: date, gamePlays: 5 }, date, true, 5).reason, "limit");
  assert.equal(pets.gameState({ gameDate: date, gamePlays: 9 }, date, true, 0).ok, true);
  assert.equal(pets.GAME_LIMIT, 5);
});

test("listen game uses a minimal pair", () => {
  const first = pets.listenRounds[0];
  assert.equal(first.say, "兔子");
  assert.ok(first.wrong.some((item) => item.say === "肚子"));
});
