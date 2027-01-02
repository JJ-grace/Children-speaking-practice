// The games of 學數學 in js/math-games.js: 點數字 and 躲蛋裡 (TY, 2026-12-29: 「兩個都做」), and 亮燈順序 (TY, 2026-12-31:
// 「數學增加訓練工作記憶的遊戲，記憶亮光的順序」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const games = require("../js/math-games.js");
const art = require("../js/math-games-art.js");
const show = require("../js/math-show.js");
const { ONCE, TURN, MEMORY_KEYS } = require("../js/math-till.js"); // all games, also those of js/math-memory.js, js/math-bridge.js and js/math-rules.js

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function many(key, fn, times = 80) {
  const rng = seeded(29);
  math.LEVELS.forEach((level) => { for (let i = 0; i < times; i += 1) fn(games.make(key, math.maker(rng, {}), level, i % 20 === 0), i % 20 === 0 ? 1 : level.id); });
}

test("點數字: every cell is large enough for a finger at iPhone SE, with its number inside", () => {
  // The board there is 337 points wide (css .mt-game, measured), for a field of 340.
  const scale = 337 / games.WIDE;
  many("uncover", (step, level) => {
    assert.equal(step.cells.length, { 1: 6, 2: 10, 3: 20 }[level]);
    assert.deepEqual(step.cells.map((cell) => cell.n), step.cells.map((_, i) => i + 1));
    step.cells.forEach(({ n, at, points }) => {
      const room = games.roomAt(points, at) * scale;
      assert.ok(room * 2 >= 44, `${n}: a circle of ${room * 2}`);
      // All four corners of the number.
      [-1, 1].forEach((a) => [-1, 1].forEach((b) => assert.ok(games.roomAt(points, [at[0] + (a * games.digitWide(n, step.font)) / 2, at[1] + b * step.font * 0.36]) > 0.5, `${n} at level ${level}`)));
      points.forEach(([x, y]) => assert.ok(x >= 0 && x <= games.WIDE && y >= 0 && y <= games.HIGH));
    });
    // Together they are the whole board.
    const area = step.cells.reduce((sum, { points }) => sum + Math.abs(points.reduce((s, a, i) => { const b = points[(i + 1) % points.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2, 0);
    assert.ok(Math.abs(area - games.WIDE * games.HIGH) < 60, String(area));
    // The numbers all stand upright, so 6 and 9 are never taken for each other.
    assert.ok(!/<text[^>]*(rotate|transform)/.test(art.uncoverBoard(step, { next: 1 })));
  });
});

test("點數字: the next number lies beside the last one only now and then, and boards differ", () => {
  const seen = new Set();
  const share = { 1: [], 2: [], 3: [] };
  many("uncover", (step, level) => {
    const beside = step.cells.slice(1).filter((cell, i) => games.besides(cell.points, step.cells[i].points)).length;
    assert.ok(beside <= Math.round(step.n * 0.3) + 1, `${beside} of ${step.n}`);
    share[level].push(beside);
    seen.add(JSON.stringify(step.cells));
  });
  assert.ok(seen.size > 200);
  [1, 2, 3].forEach((level) => assert.ok(share[level].some((n) => n > 0), "sometimes it does"));
});

test("點數字: the open ones are open, the glow is on the one to find, and one slip does not count", () => {
  const step = games.make("uncover", math.maker(seeded(4), {}), math.levelOf(2));
  const drawn = art.uncoverBoard(step, { next: 4, hint: true });
  assert.equal((drawn.match(/un-cell open/g) || []).length, 3);
  assert.match(drawn, /class="un-cell hint" data-act="mt-cell" data-value="4"/);
  assert.equal((art.scene(step, {}).match(/un-cell open/g) || []).length, 10, "all open at the end");
  assert.deepEqual([1, 2, 3].map((id) => games.make("uncover", math.maker(seeded(4), {}), math.levelOf(id)).slips), [1, 1, 2]);
});

test("躲蛋裡: the eggs stay on the board, and none goes behind another one", () => {
  many("track", (step, level) => {
    assert.deepEqual([step.eggs, step.pets.length, step.homes.length], { 1: [4, 1, 1], 2: [6, 2, 2], 3: [8, 2, 2] }[level]);
    const nest = games.nestOf(step);
    const [w, h] = [nest.wide, nest.wide * games.TALL];
    // 44 points for a finger at iPhone SE.
    assert.ok(w * (337 / games.WIDE) >= 44);
    let last = null;
    for (let go = 0; go <= step.moves.length + 1e-9; go += 0.05) {
      const spots = games.eggsAt(step, go);
      spots.forEach(([x, y], i) => {
        assert.ok(x - w / 2 >= 4 && x + w / 2 <= games.WIDE - 4 && y - h / 2 >= 4 && y + h / 2 <= games.HIGH - 4, `${x} ${y}`);
        spots.slice(i + 1).forEach((other) => assert.ok(games.gapOf(nest, [x, y], other) >= 0.78, `${games.gapOf(nest, [x, y], other)}`));
        // No jumps.
        if (last) assert.ok(Math.hypot(x - last[i][0], y - last[i][1]) < 24, `${i} at ${go}`);
      });
      last = spots;
    }
    // At the end everyone stands on a place of its own again.
    assert.equal(new Set(games.standsAfter(step, 99)).size, step.eggs);
  }, 40);
});

test("躲蛋裡: every pet's egg moves at least twice and does not end where a pet began", () => {
  const seen = new Set();
  many("track", (step) => {
    const ends = games.standsAfter(step, step.moves.length);
    step.homes.forEach((egg) => {
      assert.ok(!step.homes.includes(ends[egg]));
      const moved = step.moves.filter((pairs, i) => { const at = games.standsAfter(step, i)[egg]; return pairs.some(([a, b]) => a === at || b === at); }).length;
      assert.ok(moved >= 2, String(moved));
    });
    seen.add(JSON.stringify([step.homes, step.moves]));
  });
  assert.ok(seen.size > 200, String(seen.size));
  // Harder: more eggs, and a turn takes less time.
  const time = [1, 2, 3].map((id) => games.GAME_RULES.track[id].ms);
  assert.ok(time[0] > time[1] && time[1] > time[2] && time[2] >= 1000);
});

test("躲蛋裡: once closed all eggs look the same, and with less motion the same question goes one pair at a time", () => {
  many("track", (step) => {
    const eggs = [...art.trackBoard(step, { go: 1.5, open: [] }).matchAll(/<button[^]*?<\/button>/g)].map((m) => m[0].replace(/<img[^>]*>/, "").replace(/data-value="\d+"/, "").replace(/style="[^"]*"/, ""));
    assert.equal(eggs.length, step.eggs);
    assert.equal(new Set(eggs).size, 1);
    const calm = games.gentle(step);
    assert.ok(calm.moves.every((pairs) => pairs.length === 1) && calm.ms > step.ms);
    assert.deepEqual(games.standsAfter(calm, 99), games.standsAfter(step, 99));
    assert.equal(games.gentle(calm), calm);
  }, 20);
  // The pet in a closed egg cannot be seen.
  assert.match(read("css/app.css"), /\.tk-pet \{[^}]*opacity: 0;/);
});

test("a miss shows the same turns again, slower and see-through, and ends with where they are", () => {
  many("track", (step) => {
    const says = { answer: games.answer(step), show: games.show(step) };
    const scenes = show.movie(step, says, true);
    const moving = scenes.filter((scene) => scene.at);
    assert.equal(moving.length, step.moves.length);
    assert.ok(moving.every((scene) => scene.ms > step.ms));
    assert.ok(scenes[0].set.see && scenes[0].set.go === 0);
    assert.deepEqual(scenes.flatMap((scene) => scene.say || []), [games.watchLine(step), ...games.answer(step)]);
    [show.last(step, says), Object.assign({}, scenes[scenes.length - 1].set)].forEach((now) => assert.ok(now.ok && now.go === step.moves.length));
    // After a right answer there is nothing to watch again.
    assert.ok(show.movie(step, says, false).every((scene) => !scene.at && scene.set.go !== 0));
  }, 10);
});

test("亮燈順序: more windows and lights at each level, no window twice, and hardly ever simply along the rows", () => {
  const seen = new Set();
  many("wake", (step, level) => {
    assert.deepEqual([step.pets.length, step.lights], { 1: [4, [2, 3]], 2: [6, [3, 4]], 3: [9, [4, 5]] }[level]);
    assert.equal(new Set(step.pets).size, step.pets.length, "every window has a pet of its own");
    assert.equal(new Set(step.order).size, step.order.length);
    assert.ok(step.order.every((at) => at >= 0 && at < step.pets.length));
    // The first time is the same order without its last light.
    const [first, second] = [0, 1].map((time) => games.lit(games.wakeTime(step, time)));
    assert.deepEqual(second.slice(0, -1), first);
    [first, second].filter((order) => order.length > 2).forEach((order) => [1, -1].forEach((way) => assert.ok(!order.every((at, i) => !i || (at - order[i - 1]) * way > 0), order.join())));
    seen.add(JSON.stringify([step.pets, step.order]));
    // Slow enough for a small child to see each one.
    assert.ok(step.on >= 700 && step.gap >= 300);
  });
  assert.ok(seen.size > 200, String(seen.size));
});

test("亮燈順序: a lit window differs by more than its color, and nothing on the screen tells the order while the child taps", () => {
  const css = read("css/app.css");
  assert.match(css, /\.mt-wake\.look \.wk-win\.on \{ transform: scale/, "larger");
  many("wake", (step) => {
    const look = art.wakeBoard(step, { stage: "look", on: [step.order[0]], put: 0 });
    assert.equal((look.match(/wk-win on/g) || []).length, 1);
    step.pets.forEach((pet) => ["happy", "sleepy"].forEach((mood) => { assert.ok(look.includes(`img/pets/${pet}-${mood}.webp`)); assert.ok(fs.existsSync(path.join(root, `img/pets/${pet}-${mood}.webp`))); }));
    const turn = art.wakeBoard(step, { stage: "turn", on: [], put: 0 });
    assert.ok(!/ex-no|wk-win on/.test(turn) && !/wk-put"><img/.test(turn));
    assert.equal((turn.match(/class="wk-put"/g) || []).length, step.n, "how many there are");
    // 44 points for a finger at iPhone SE, where the board is 337 wide.
    [...turn.matchAll(/width:([\d.]+)%;height:([\d.]+)%/g)].forEach(([, w, h]) => assert.ok((w / 100) * 337 >= 44 && (h / 100) * 327 >= 44, `${w} ${h}`));
  }, 20);
});

test("亮燈順序: a miss shows the same lights again, slower, each with its number, which is also said", () => {
  many("wake", (step) => {
    [0, 1].forEach((time) => {
      const now = games.wakeTime(step, time);
      const says = { answer: games.answer(now), show: games.show(now) };
      const scenes = show.movie(now, says, true);
      const lights = scenes.filter((scene) => scene.set.count > 0);
      assert.equal(lights.length, now.n);
      assert.ok(lights.every((scene) => scene.ms > now.on));
      assert.deepEqual(scenes.flatMap((scene) => scene.say || []), [games.watchLine(now), ...lights.map((_, i) => math.numberLine(i + 1)), ...games.answer(now)]);
      const last = art.scene(now, show.last(now, says));
      now.order.slice(0, now.n).forEach((at, i) => assert.match(last, new RegExp(`wk-win on ok" data-act="mt-window" data-value="${at}"[^]*?<b class="ex-no">${i + 1}</b>`)));
      assert.equal((last.match(/ex-no/g) || []).length, now.n);
      assert.ok(show.lasts(now, says, false) < 3000, "a right answer is not told slowly");
    });
  }, 10);
});

test("a game comes at most once a round, without a taught one before it, and a round gets no longer", () => {
  const seen = new Set();
  for (let i = 0; i < 1500; i += 1) {
    const level = 1 + (i % 3);
    const round = math.makeRound(level, { met: i % 2 ? math.KEYS : [], deck: math.DECKS[i % math.DECKS.length], times: level > 1 ? {} : Object.fromEntries(MEMORY_KEYS.map((key, k) => [key, ((i * 7 + k * 3) % 5) + 1])) }, seeded(i));
    assert.ok(round.steps.filter((step) => MEMORY_KEYS.includes(step.key)).length <= 1, "one memory game a round");
    ONCE.forEach((key) => {
      const all = round.steps.filter((step) => step.key === key);
      assert.ok(all.length <= 1 && all.every((step) => !step.teach), key);
      if (all.length) seen.add(`${key}${level}`);
    });
  }
  assert.equal(seen.size, 3 * ONCE.length, [...seen].join());
  assert.equal(math.makeRound(1, { deck: "look" }, seeded(1)).steps.length, 9);
  assert.equal(math.makeRound(1, { deck: "hands" }, seeded(1)).steps.length, 8);
});

test("all games come in the first rounds, one a round, however many rounds the child played before they were there", () => {
  const GAMES = TURN.KEYS.concat(ONCE.filter((key) => !TURN.KEYS.includes(key))); // the newest one first
  [1, 2, 3].forEach((level) => {
    // A child who played `past` rounds with the app before the games: what was met and known then, and whose turn it is.
    const st = { met: [], known: [], times: {}, deck: "count" };
    const take = (round, at) => {
      round.steps.forEach((step) => {
        if (!st.met.includes(step.key)) st.met.push(step.key);
        if (!step.teach && !st.known.includes(step.key)) st.known.push(step.key);
        st.times[step.key] = at;
      });
    };
    for (let past = 0; past <= 45; past += 1) {
      if (st.met.length >= 4) {
        const child = { ...st, met: st.met.slice(), known: st.known.slice(), times: { ...st.times } };
        const seen = GAMES.map(() => {
          const round = math.makeRound(level, child);
          round.steps.forEach((step) => { if (!child.met.includes(step.key)) child.met.push(step.key); });
          if (round.deck !== "mixed") child.deck = math.nextDeck(round.deck, child.known, child.met);
          return round.steps.map((step) => step.key).filter((key) => GAMES.includes(key));
        });
        assert.deepEqual(seen[0], GAMES.slice(0, 1), `level ${level}, after ${past} rounds, the first`);
        // With few kinds met yet, one that was played can come again beside the new one.
        GAMES.slice(1).forEach((key, i) => assert.equal(seen[i + 1].filter((one) => one === key).length, 1, `level ${level}, after ${past} rounds, ${key}: ${seen[i + 1]}`));
      }
      // The old app had no games: as if they were met, and their questions left out.
      const round = math.makeRound(level, { ...st, met: st.met.concat(GAMES) });
      take({ steps: round.steps.filter((step) => !GAMES.includes(step.key)) }, 1000 + past);
      if (round.deck !== "mixed") st.deck = math.nextDeck(round.deck, st.known, st.met.concat(GAMES));
    }
    assert.ok(st.met.length > 30, `level ${level}: a long history was played`);
  });
});

test("中等 and 困難 bring three new kinds a round while there are any, still 8 questions, and all are met in good time", () => {
  [[2, 30], [3, 35]].forEach(([level, most]) => {
    const st = { met: [], known: [], times: {} };
    const open = math.IDEAS.filter((idea) => !(idea.from > level) && !(idea.to < level) && !math.isSum(idea.key)).map((idea) => idea.key);
    let rounds = 0;
    while (open.some((key) => !st.met.includes(key))) {
      rounds += 1;
      assert.ok(rounds <= most, `level ${level}: ${open.filter((key) => !st.met.includes(key))} not met after ${most} rounds`);
      const left = open.filter((key) => !st.met.includes(key)).length;
      const round = math.makeRound(level, st);
      const fresh = round.keys.filter((key) => !st.met.includes(key));
      if (left >= 3) assert.equal(fresh.length, 3, `level ${level}, round ${rounds}: ${fresh}`);
      assert.ok(fresh.length <= 3, `level ${level}, round ${rounds}: ${fresh}`);
      const shown = fresh.filter((key) => !ONCE.includes(key)).length;
      assert.equal(round.steps.length, 8 + shown, `level ${level}, round ${rounds}: 8 questions and one page for each new kind`);
      round.steps.forEach((step) => {
        if (!st.met.includes(step.key)) st.met.push(step.key);
        if (!step.teach && !st.known.includes(step.key)) st.known.push(step.key);
        st.times[step.key] = rounds;
      });
    }
  });
});

test("a child who has only just begun gets the first kinds first, then the games, one a round", () => {
  [1, 2, 3].forEach((level) => {
    const st = { met: [], known: [], times: {}, deck: "count" };
    const at = {};
    for (let n = 1; n <= ONCE.length + 2; n += 1) {
      const round = math.makeRound(level, st);
      round.steps.forEach((step) => {
        if (math.IDEAS.find((idea) => idea.key === step.key && idea.once) && !at[step.key]) at[step.key] = n;
        if (!st.met.includes(step.key)) st.met.push(step.key);
      });
      if (round.deck !== "mixed") st.deck = math.nextDeck(round.deck, st.known, st.met);
    }
    assert.ok(at[TURN.KEYS[0]] > 1 && TURN.KEYS.concat(ONCE.filter((key) => !TURN.KEYS.includes(key))).every((key, i, all) => !i || at[key] > at[all[i - 1]]), `level ${level}: ${JSON.stringify(at)}`);
  });
});

test("every line is recorded and short enough for the screen, every pet has its picture and the app's own name", () => {
  const clips = JSON.parse(read("audio/manifest.json")).byText;
  const known = new Set(math.lines());
  games.GAME_KEYS.forEach((key) => many(key, (step) => {
    const said = [games.prompt(step), games.answer(step), games.miss(step), games.show(step)].flat();
    if (key === "track") said.push(games.whereLine(step), games.GAME_LINES.oneMore);
    else if (key === "wake") said.push(games.GAME_LINES.wakeTurn, games.GAME_LINES.wakeMore, ...step.order.map((_, i) => math.numberLine(i + 1)));
    else step.cells.forEach(({ n }) => said.push(math.numberLine(n), games.findLine(n)));
    said.concat(games.GAME_LINES.here).forEach((line) => assert.ok(known.has(line) && clips[line] && fs.existsSync(path.join(root, clips[line])), line));
    [games.askText(step), math.answerText(step)].concat(key === "track" ? [games.whereLine(step), games.followText(step), games.watchLine(step)] : key === "wake" ? [games.GAME_LINES.wakeTurn, games.watchLine(step)] : []).forEach((line) => assert.ok(line.length <= 16, line));
  }, 40));
  games.GAME_PETS.forEach((pet) => {
    assert.ok(fs.existsSync(path.join(root, "img/pets", `${pet}-happy.webp`)), pet);
    assert.ok(known.has(`你點完了，是${require("../js/friends.js").byId(pet).name}！`), pet);
  });
});

test("their cards open in 學數學, and a finger that slides on a board does not move the page", () => {
  games.GAME_KEYS.forEach((key) => {
    const look = math.look(key);
    assert.deepEqual(look.lines, games.ask(look.step));
    assert.ok(art.board(look.step).includes("mt-game") && art.idea(key).startsWith("<svg"));
  });
  assert.match(read("css/app.css").match(/\n\.mt-game \{[^}]*\}/)[0], /touch-action: none;/);
});
