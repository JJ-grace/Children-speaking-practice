const test = require("node:test");
const assert = require("node:assert/strict");
const pets = require("../js/pets.js");
const mascot = require("../js/mascot.js");

test("every animal has art and a default name clip", () => {
  assert.ok(pets.pets.length >= 6);
  pets.pets.forEach((pet) => {
    const svg = mascot.petSvg(pet.id, 3, "happy", "hat");
    assert.match(svg, /<svg/);
    assert.match(svg, /3E6B4F|hat|ellipse cx="100" cy="42"/);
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

test("games wait for a daily task and stop after two plays", () => {
  const date = "2026-12-17";
  assert.equal(pets.gameState({ gameDate: "", gamePlays: 0 }, date, false).reason, "task");
  assert.equal(pets.gameState({ gameDate: date, gamePlays: 1 }, date, true).ok, true);
  assert.equal(pets.gameState({ gameDate: date, gamePlays: 2 }, date, true).reason, "limit");
  assert.equal(pets.GAME_LIMIT, 2);
});

test("listen game uses a minimal pair", () => {
  const first = pets.listenRounds[0];
  assert.equal(first.say, "兔子");
  assert.ok(first.wrong.some((item) => item.say === "肚子"));
});
