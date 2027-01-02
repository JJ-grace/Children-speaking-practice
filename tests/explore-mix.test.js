// 小小探險家, TY 2027-01-01, 「好，混進簡單題」: when the 中等 and 困難 questions are nearly used up, 簡單 ones the child
// has never met come in, before anything comes back.
const test = require("node:test");
const assert = require("node:assert/strict");
const explore = require("../js/explore.js");
const { createStore } = require("../js/store.js");

function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const levelOf = (id) => explore.byId(id).level;
const EASY = explore.KEYS.filter((id) => levelOf(id) === 1);
const HARDER = explore.KEYS.filter((id) => levelOf(id) > 1);
const FEW = explore.LEVELS[2].few;

// A child who has met all but `left` of the 中等 and 困難 questions and none of the 簡單 ones.
function nearlyDone(left, seed) {
  const rand = seeded(seed + 500);
  const met = HARDER.map((id) => [rand(), id]).sort((a, b) => a[0] - b[0]).map((one) => one[1]).slice(left);
  return { met, known: met.slice(), times: Object.fromEntries(met.map((id, i) => [id, i + 1])) };
}

// 寵物救援隊 is a game: its scenes come again sooner than other questions (tests/explore-rescue.test.js).
const gameAgain = (id, state) => explore.isRescue(id) && state.met.includes(id) && state.known.includes(id);

// Plays round after round. each({ round, steps, left, easy, state }): left and easy are the new ones before it.
function play(levelId, state, rounds, seed, each, right = () => true) {
  const rng = seeded(seed);
  let at = 10000;
  for (let round = 0; round < rounds; round += 1) {
    const isNew = (id) => !state.met.includes(id);
    const left = HARDER.filter(isNew).length;
    const easy = EASY.filter(isNew).length;
    const steps = explore.makeRound(levelId, state, rng).steps;
    each({ round, steps, ids: steps.map((step) => step.id), left, easy, state });
    steps.forEach(({ id }) => {
      state.times[id] = at += 1;
      if (isNew(id)) state.met.push(id);
      if (right(id) && !state.known.includes(id)) state.known.push(id);
    });
  }
}

test("with plenty of 中等 and 困難 left every round is as it was", () => {
  [2, 3].forEach((levelId) => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const { steps } = explore.makeRound(levelId, nearlyDone(HARDER.length, seed), seeded(seed));
      assert.deepEqual(steps.map((step) => levelOf(step.id)), explore.levelOf(levelId).slots);
      assert.ok(steps.every((step) => !step.light));
    }
  });
});

test("nearly used up: two new 簡單 ones a round, and nothing comes back while there is anything new", () => {
  [2, 3].forEach((levelId) => {
    for (let seed = 1; seed <= 3; seed += 1) {
      const places = new Set();
      let hardest = 0;
      play(levelId, nearlyDone(FEW + 10, seed), 55, seed, ({ round, steps, ids, left, easy, state }) => {
        const light = ids.filter((id) => levelOf(id) === 1);
        const where = `level ${levelId}, seed ${seed}, round ${round}, ${left} left: ${ids}`;
        if (left >= FEW) assert.deepEqual(ids.map(levelOf), explore.levelOf(levelId).slots, where);
        else if (left > 10 && levelId === 3) assert.ok(light.length >= 2 && light.length <= 4, where);
        else assert.ok(light.length >= 2, where);
        if (left + easy >= 40) assert.ok(ids.every((id) => !state.met.includes(id) || gameAgain(id, state)), where);
        if (left < FEW) ids.forEach((id, i) => { if (levelOf(id) === 1) places.add(i); });
        if (left < FEW && left > 10) hardest += ids.length - light.length;
        // The rules of any round.
        const nature = ids.filter(explore.isNature).length;
        const steam = ids.filter(explore.isSteam).length;
        assert.ok(nature >= 1 && nature <= 3 && steam <= 2 && 5 - nature - steam <= 3 && ids.filter(explore.isSpace).length <= 3, where);
        assert.equal(new Set(ids).size, explore.ROUND, where);
        // 中等 and 困難 show all the pictures, 簡單 questions too.
        steps.forEach((step) => { if (!step.order) assert.equal(step.cards.length, explore.byId(step.id).guesses.length, where); });
      });
      assert.equal(places.size, explore.ROUND, "the 簡單 ones are anywhere in the round");
      assert.ok(hardest >= 80, "the harder ones are still asked");
    }
  });
});

test("a question missed before still comes back, one a round, also a 簡單 one", () => {
  const miss = (id) => explore.KEYS.indexOf(id) % 3 !== 0;
  let easy = 0;
  let harder = 0;
  play(3, nearlyDone(90, 7), 40, 7, ({ ids, state, left }) => {
    const back = ids.filter((id) => state.met.includes(id) && !gameAgain(id, state));
    if (left > 15) assert.ok(back.length <= 1 && back.every((id) => !state.known.includes(id)), `${back}`);
    back.forEach((id) => { if (levelOf(id) === 1) easy += 1; else harder += 1; });
  }, miss);
  assert.ok(easy >= 3 && harder >= 3, `${easy} 簡單 and ${harder} harder ones came back`);
});

test("困難 picked by a parent stays 困難 (題目難度: 題目較難); 中等 gets them, with three pictures", () => {
  for (let seed = 1; seed <= 20; seed += 1) {
    const levels = (levelId) => explore.makeRound(levelId, { ...nearlyDone(80, seed), fixed: true }, seeded(seed)).steps.map((step) => levelOf(step.id));
    assert.deepEqual(levels(3), explore.LEVELS[2].slots);
    assert.equal(levels(2).filter((level) => level === 1).length, 2);
  }
});

test("when everything was seen, the rounds are those of the level again", () => {
  const state = nearlyDone(0, 1);
  state.met.push(...EASY);
  state.known.push(...EASY);
  const { steps } = explore.makeRound(3, state, seeded(1));
  assert.deepEqual(steps.map((step) => levelOf(step.id)), explore.LEVELS[2].slots);
});

test("自動: the 簡單 ones mixed in move nobody up or down", () => {
  const row = (own, light) => ({ own, light });
  // At 中等 one 簡單 question is always there and counts; the second is the one mixed in.
  const { steps } = explore.makeRound(2, nearlyDone(80, 1), seeded(1));
  assert.deepEqual(steps.filter((step) => step.light).map((step) => levelOf(step.id)), [1]);
  assert.equal(explore.makeRound(3, nearlyDone(80, 1), seeded(1)).steps.filter((step) => step.light).length, 2);

  // Right at all the easy ones, wrong at the others: that is no reason to go up.
  let level = 2;
  let rounds = [];
  const add = (log) => {
    rounds = explore.addRound(rounds, explore.roundScore(log, level));
    level = explore.nextAutoLevel(level, rounds);
  };
  const easyOnly = [row(true, true), row(true, true), row(true, true), row(true, true), row(false, false)];
  for (let i = 0; i < 4; i += 1) add(easyOnly);
  assert.equal(level, 2, "four answers that count say nothing yet");
  assert.equal(rounds.length, 1);
  add(easyOnly);
  assert.equal(level, 1, "five wrong answers that count: one level down");

  // Two wholly good rounds' worth of counting answers go up, in as many rounds as it takes.
  level = 2;
  rounds = [];
  const good = [row(true, true), row(true, true), row(true, false), row(true, false), row(true, false)];
  add(good);
  add(good);
  assert.deepEqual(rounds, [{ level: 2, right: 5, total: 5 }]);
  assert.equal(level, 2);
  add(good);
  add(good);
  assert.equal(level, 3);

  // What is still open is dropped when a whole round comes (new questions were added), or another level.
  const open = explore.roundScore(good, 3);
  assert.deepEqual(open, { level: 3, right: 3, total: 3, more: [true, true, true] });
  const whole = explore.roundScore(Array(5).fill(row(true, false)), 3);
  assert.deepEqual(explore.addRound([whole, open], whole), [whole, whole]);
  assert.deepEqual(explore.addRound([open], explore.roundScore(good, 2)), [{ ...open, level: 2 }]);
  assert.equal(explore.nextAutoLevel(3, [{ level: 3, right: 0, total: 1, more: [false] }]), 3);
});

test("a round that is still open survives a refresh", () => {
  const box = new Map();
  const storage = { getItem: (k) => (box.has(k) ? box.get(k) : null), setItem: (k, v) => box.set(k, String(v)), removeItem: (k) => box.delete(k), key: (i) => [...box.keys()][i], get length() { return box.size; } };
  const store = createStore(storage);
  store.ensureProfiles();
  store.setActive(store.addProfile("小明", "🍊").id);
  const meta = store.loadMeta();
  meta.exploreRounds = [{ level: 3, right: 2, total: 3, more: [true, false, true] }];
  store.saveMeta(meta);
  assert.deepEqual(store.loadMeta().exploreRounds, meta.exploreRounds);
});
