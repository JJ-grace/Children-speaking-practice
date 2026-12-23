const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const data = require("../js/data.js");
const zhuyin = require("../js/zhuyin.js");
const moles = require("../js/moles.js");
const pets = require("../js/pets.js");
const manifest = require("../audio/manifest.json").byText;

const byText = {};
data.words.forEach((word) => { if (!byText[word.text]) byText[word.text] = word; });

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("every mole word is a picture word of the app with its own recording", () => {
  moles.GROUPS.flat().forEach((text) => {
    const word = byText[text];
    assert.ok(word, `${text} is a word of the app`);
    assert.ok(word.emoji || word.pic, `${text} has a picture`);
    if (word.pic) {
      const file = word.pic.includes("/") ? `img/${word.pic}.webp` : `img/words/${word.pic}.webp`;
      assert.ok(fs.existsSync(path.join(__dirname, "..", file)), `${text}: ${file}`);
    }
    assert.ok(manifest[text], `${text} is recorded`);
  });
});

test("the words of a group differ in one sound only: same finals, same tones", () => {
  moles.GROUPS.forEach((group) => {
    const words = group.map((text) => byText[text]);
    const length = words[0].syllables.length;
    let differ = 0;
    for (let k = 0; k < length; k += 1) {
      words.forEach((word) => {
        assert.equal(word.syllables.length, length, group.join("/"));
        assert.equal(word.syllables[k].f, words[0].syllables[k].f, `${group.join("/")} final ${k}`);
        assert.equal(word.syllables[k].t % 5, words[0].syllables[k].t % 5, `${group.join("/")} tone ${k}`);
      });
      if (new Set(words.map((word) => word.syllables[k].i)).size > 1) differ += 1;
    }
    assert.equal(differ, 1, group.join("/"));
  });
});

test("a game is five rounds of three different moles, the word among them", () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    const rounds = moles.makeRounds(data.words, { rng: seeded(seed), alike: zhuyin.lookAlike });
    assert.equal(rounds.length, moles.ROUNDS);
    const targets = new Set();
    rounds.forEach((round) => {
      assert.equal(round.moles.length, 3, round.target.text);
      assert.ok(round.moles.some((mole) => mole.text === round.target.text));
      assert.equal(new Set(round.moles.map((mole) => mole.text)).size, 3);
      assert.equal(new Set(round.moles.map((mole) => mole.pic || mole.emoji)).size, 3, round.moles.map((m) => m.text).join(" "));
      const alike = round.moles.filter((mole) => moles.GROUPS.some((group) => group.includes(mole.text) && group.includes(round.target.text)));
      assert.ok(alike.length >= 2, `${round.target.text} stands beside its sound-alike`);
      targets.add(round.target.text);
    });
    assert.equal(targets.size, rounds.length, "no word twice in a game");
  }
});

test("the sounds the child mixes up come first", () => {
  for (let seed = 1; seed <= 50; seed += 1) {
    const rounds = moles.makeRounds(data.words, { rng: seeded(seed), focusPairs: [["ㄓ", "ㄕ"]] });
    const trained = rounds.filter((round) => round.sounds.includes("ㄓ") && round.sounds.includes("ㄕ"));
    assert.ok(trained.length >= 2, `seed ${seed}: ${rounds.map((r) => r.target.text).join(" ")}`);
    assert.ok(trained.length <= 3);
  }
});

test("less time as the game goes on, more after the moles ran away", () => {
  for (let i = 1; i < moles.ROUNDS; i += 1) assert.ok(moles.windowFor(i, 0) <= moles.windowFor(i - 1, 0));
  assert.ok(moles.windowFor(moles.ROUNDS - 1, 0) >= 3.5);
  assert.equal(moles.windowFor(2, 1), moles.windowFor(2, 0) + moles.RETRY_EXTRA);
});

test("the mole lines are recorded", () => {
  [pets.gameStart.mole, pets.lines.moleHit, pets.lines.moleWrong, pets.lines.moleAway, pets.lines.found, "波波告訴你，是這個。", pets.lines.tell]
    .forEach((line) => assert.ok(manifest[line], line));
});
