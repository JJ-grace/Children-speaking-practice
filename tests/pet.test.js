const test = require("node:test");
const assert = require("node:assert/strict");
const pets = require("../js/pets.js");
const wordGames = require("../js/word-games.js");
const mascot = require("../js/mascot.js");
const data = require("../js/data.js");

test("every animal has art and a default name clip", () => {
  assert.ok(pets.pets.length >= 6);
  pets.pets.forEach((pet) => {
    const html = mascot.petHtml(pet.id, "happy", { head: "w-crown", back: "w-cape" });
    assert.match(html, new RegExp(`img/pets/${pet.id}-happy\\.webp`));
    assert.match(html, /wear-behind[\s\S]*<img[\s\S]*wear-front/, "the cape lies behind the pet and the crown in front");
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

test("listen game puts a word that sounds close beside the right one", () => {
  const byText = Object.fromEntries(data.gameWords.map((word) => [word.text, word]));
  let close = 0;
  for (let i = 0; i < 100; i += 1) {
    wordGames.listenRounds(data.gameWords, { level: 1 }).forEach((round) => {
      const target = byText[round.say];
      const best = Math.max(...round.cards.filter((card) => card.text !== round.say).map((card) => wordGames.soundScore(target, byText[card.text])));
      if (best >= 2) close += 1;
    });
  }
  assert.ok(close >= 250, `${close} of 300`);
});
