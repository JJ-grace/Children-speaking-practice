// 小小探險家 (TY, 2026-12-24: 「還是要往 社會 和 自然 想」「先做自然」「繼續做社會」「可以開發」): guess, then see and hear why.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const explore = require("../js/explore.js");
const art = require("../js/explore-art.js");
const played = require("../js/played.js");
const { createStore } = require("../js/store.js");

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
function everyRound(fn) {
  const states = [{ met: [] }, { met: explore.KEYS.slice(0, 9) }, { met: explore.KEYS.slice() }];
  for (let seed = 1; seed <= 200; seed += 1) {
    const rng = seeded(seed);
    explore.LEVELS.forEach((level) => states.forEach((state) => fn(explore.makeRound(level.id, state, rng), level, state)));
  }
}

// The questions in js/explore.js itself; the later batches bring their own.
const parts = Object.fromEntries(explore.PARTS.map((name) => [name, require(`../js/explore-parts/${name}.js`)]));
const added = (test) => Object.values(parts).flatMap((part) => part.QUESTIONS).filter(test || (() => true)).length;

test("every question has its pictures, one right guess, and a reveal", () => {
  assert.equal(explore.QUESTIONS.length, 282 + added());
  assert.equal(new Set(explore.KEYS).size, explore.KEYS.length);
  explore.QUESTIONS.forEach((row) => {
    const names = row.guesses || row.order;
    assert.deepEqual(Object.keys(art.ART[row.id].guess).sort(), names.slice().sort(), row.id);
    assert.equal(new Set(names).size, names.length, row.id);
    if (row.guesses) assert.equal(row.guesses.filter((name) => name === row.right).length, 1, row.id);
    if (row.turn) assert.ok(row.guesses.includes(row.turn.right) && row.turn.right !== row.right, row.id);
    // Cards beside a scene need one; the others show everything on the cards.
    assert.equal(Boolean(art.stage(row.id)), ["three", "two", "map"].includes(row.layout), row.id);
    assert.match(art.reveal(row.id), /^<svg class="ex-art" viewBox="16 0 343 150"/, row.id);
    ["say", "ask", "now", "why", "theme", "name"].forEach((key) => assert.ok(row[key], `${row.id} ${key}`));
    if (row.ways) assert.deepEqual([row.ways.length, Object.keys(row.nows).sort()], [3, names.slice().sort()], row.id);
    [row.ask].concat(row.turn ? row.turn.say : [], (row.ways || []).map((way) => way.ask || way.say)).forEach((ask) => assert.ok(ask.length <= 14, `${ask} fits one line`));
  });
  assert.deepEqual(Object.keys(art.ART).sort(), explore.KEYS.slice().sort());
});

test("each batch has its own questions, cards and pictures, and the page loads all of them", () => {
  const html = read("index.html");
  Object.entries(parts).forEach(([name, part]) => {
    assert.deepEqual(Object.keys(part.SAYS).sort(), part.QUESTIONS.map((row) => row.id).sort(), name);
    part.NATURE.concat(part.STEAM).forEach((theme) => assert.ok(part.QUESTIONS.some((row) => row.theme === theme), `${name}: ${theme}`));
    const at = (file) => html.indexOf(`src="js/${file}"`);
    assert.ok(at(`explore-parts/${name}.js`) > 0 && at(`explore-parts/${name}.js`) < at("explore.js"), name);
    assert.ok(at(`explore-parts/${name}-art.js`) > 0 && at(`explore-parts/${name}-art.js`) < at("explore-art.js"), name);
  });
});

test("no drawing has a broken number, and every picture it uses is there", () => {
  explore.QUESTIONS.forEach((row) => {
    const all = [art.stage(row.id), art.reveal(row.id)].concat((row.guesses || row.order).map((name) => art.guess(row.id, name, row.layout)));
    all.forEach((svg) => assert.doesNotMatch(svg, /NaN|undefined|Infinity/, row.id));
  });
  art.pictures().forEach((file) => assert.ok(fs.existsSync(path.join(root, file)), file));
  // Whatever moves has its movement in the css.
  const css = read("css/app.css");
  const drawings = ["js/explore-art.js"].concat(explore.PARTS.map((name) => `js/explore-parts/${name}-art.js`)).map(read).join("\n");
  const moves = new Set([...drawings.matchAll(/move\("(ex-[a-z]+)"/g)].map((m) => m[1]));
  moves.forEach((name) => {
    assert.ok(css.includes(`.ex-a.${name} {`), name);
    assert.ok(css.includes(`@keyframes ${name} {`), name);
  });
});

test("the right guess is always among the cards; 簡單 has two, questions that say 這三個 keep all three", () => {
  const flips = new Set();
  const seenFirst = new Set();
  const roads = new Set();
  everyRound((round, level) => {
    assert.equal(round.steps.length, explore.ROUND);
    assert.equal(new Set(round.steps.map((step) => step.id)).size, explore.ROUND);
    round.steps.forEach((step) => {
      const row = explore.byId(step.id);
      if (step.order) {
        assert.equal(step.right, step.order.join());
        assert.deepEqual(step.order.slice(0, step.given).concat(step.cards).sort(), row.order.slice().sort());
        return;
      }
      assert.equal(step.cards.filter((name) => name === step.right).length, 1, step.id);
      const n = row.guesses.length;
      assert.equal(step.cards.length, row.all ? n : Math.min(n, level.guesses), step.id);
      if (/^(這三|三[個張杯])/.test(row.say)) assert.equal(step.cards.length, 3, step.id);
      if (row.id === "side") {
        flips.add(`${step.flip}-${step.say.slice(0, 5)}-${step.right}`);
        assert.deepEqual(step.cards, ["left", "right"]);
      }
      if (row.id === "map") {
        // left, ahead, right of the park: the building that stands there is the answer.
        const way = ["左轉", "一直往前走", "右轉"].findIndex((word) => step.say.includes(word));
        assert.equal(step.right, step.places[way]);
        assert.deepEqual([step.now, step.why], [row.nows[step.right], row.ways[way].why]);
        assert.ok(step.why.startsWith(["左轉", "一直往前走", "右轉"][way]));
        roads.add(`${way}-${step.right}`);
      }
      if (row.id === "melon") seenFirst.add(step.cards.indexOf(step.right));
    });
  });
  assert.deepEqual([...flips].sort(), ["false-太陽在左邊-right", "true-太陽在右邊-left"]);
  // Among this many questions 看地圖 comes up too seldom in the rounds above, so it is also played by itself.
  for (let seed = 1; seed <= 200; seed += 1) {
    const step = explore.makeStep("map", explore.LEVELS[2], seeded(seed));
    roads.add(`${["左轉", "一直往前走", "右轉"].findIndex((word) => step.say.includes(word))}-${step.right}`);
  }
  assert.equal(roads.size, 9, "every way to every building");
  assert.ok(seenFirst.size > 1, "the right card is not always in the same place");
});

test("new questions come first, and nothing comes back soon (TY: 才剛玩完沒多久 又重複出題)", () => {
  assert.ok(played.LISTS.includes("explore"));
  explore.LEVELS.forEach((level) => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const rng = seeded(seed);
      let met = [];
      let times = {};
      const asked = [];
      for (let round = 0; round < 12; round += 1) {
        const ids = explore.makeRound(level.id, { met, times }, rng).steps.map((step) => step.id);
        ids.forEach((id, i) => {
          const ago = asked.length - asked.lastIndexOf(id);
          if (asked.includes(id)) assert.ok(ago > 7, `${id} again after ${ago} (level ${level.id}, round ${round})`);
          times = Object.assign({}, times, { [id]: 1000 + round * 10 + i });
          asked.push(id);
        });
        met = Array.from(new Set(met.concat(ids)));
        // The first rounds bring only new ones.
        if (round < 3) assert.equal(met.length, (round + 1) * 5, `level ${level.id} round ${round}`);
      }
    }
  });
});

test("自然 is doubled and does not crowd out the others: at most three of five from one side", () => {
  assert.equal(explore.QUESTIONS.filter((row) => explore.isNature(row.id)).length, 140 + added((row) => explore.isNature(row.id)));
  // Every level has enough of its own.
  [1, 2, 3].forEach((level) => assert.ok(explore.QUESTIONS.filter((row) => explore.isNature(row.id) && row.level === level).length >= 25));
  explore.LEVELS.forEach((level) => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const rng = seeded(seed);
      let met = [];
      let times = {};
      for (let round = 0; round < 45; round += 1) {
        const ids = explore.makeRound(level.id, { met, times }, rng).steps.map((step) => step.id);
        const nature = ids.filter(explore.isNature).length;
        const society = ids.filter((id) => !explore.isNature(id) && !explore.isSteam(id)).length;
        assert.ok(nature >= 1 && nature <= 3 && society <= 3, `level ${level.id} round ${round}: ${ids}`);
        ids.forEach((id, i) => { times = Object.assign({}, times, { [id]: 1000 + round * 10 + i }); });
        met = Array.from(new Set(met.concat(ids)));
      }
    }
  });
});

// (The scenes of 寵物救援隊 are a game and do come again: tests/explore-rescue.test.js.)
// TY, 2026-12-25: 「計算目前各區域小朋友答題coverage rate，要判斷題目是否不足」, then 「先加探險家」.
test("a child who keeps playing meets no question twice in the first 180, on every level", () => {
  explore.LEVELS.forEach((level) => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const rng = seeded(seed);
      let met = [];
      let times = {};
      for (let round = 0; round < 36; round += 1) {
        const ids = explore.makeRound(level.id, { met, times }, rng).steps.map((step) => step.id);
        ids.forEach((id) => assert.ok(!times[id] || explore.isRescue(id), `${id} again in round ${round} (level ${level.id})`));
        ids.forEach((id, i) => { times = Object.assign({}, times, { [id]: 1000 + round * 10 + i }); });
        met = met.concat(ids);
      }
    }
  });
});

// TY, 2026-12-29, 「好」 to: 「每輪 4 題新的、1 題之前答錯的」.
test("a round has four new questions and one that was missed before", () => {
  // right(id, tries): how the child answers the question the first time, the second time, ...
  function play(levelId, seed, rounds, right, each) {
    const rng = seeded(seed);
    const state = { met: [], known: [], times: {} };
    const asked = {}; // id: the rounds it was asked in
    let at = 1000;
    for (let round = 0; round < rounds; round += 1) {
      const ids = explore.makeRound(levelId, state, rng).steps.map((step) => step.id);
      const missed = ids.filter((id) => state.met.includes(id) && !state.known.includes(id));
      each({ round, ids, missed, state, asked, repeats: ids.filter((id) => state.met.includes(id) && !(explore.isRescue(id) && state.known.includes(id))) });
      ids.forEach((id) => {
        asked[id] = (asked[id] || []).concat(round);
        state.times[id] = at += 1;
        state.met = Array.from(new Set(state.met.concat(id)));
        if (right(id, asked[id].length)) state.known = Array.from(new Set(state.known.concat(id)));
      });
    }
    return asked;
  }
  const third = (id) => explore.KEYS.indexOf(id) % 3 !== 0;
  const places = new Set();
  explore.LEVELS.forEach((level) => {
    for (let seed = 1; seed <= 6; seed += 1) {
      let back = 0;
      play(level.id, seed, 36, (id, tries) => third(id) || tries > 1, ({ round, ids, missed, asked, repeats }) => {
        assert.deepEqual(repeats, missed, "right once: it does not come back while there are new ones");
        assert.ok(missed.length <= 1, `${missed} in round ${round}`);
        assert.equal(new Set(ids).size, explore.ROUND);
        // The sides and the levels are those of any round.
        const nature = ids.filter(explore.isNature).length;
        const steam = ids.filter(explore.isSteam).length;
        assert.ok(nature >= 1 && nature <= 3 && steam <= 2 && 5 - nature - steam <= 3 && ids.filter(explore.isSpace).length <= 3, `${ids}`);
        assert.deepEqual(ids.map((id) => explore.byId(id).level).sort(), level.slots, `${ids}`);
        missed.forEach((id) => {
          back += 1;
          places.add(ids.indexOf(id));
          assert.ok(round - asked[id][asked[id].length - 1] > 4, "four whole rounds without it");
        });
      });
      assert.ok(back >= 20, `level ${level.id}: ${back} came back in 36 rounds`);
    }
  });
  assert.equal(places.size, explore.ROUND, "anywhere in the round");
  // Never right: it does not come every round, and the others get their turn too.
  const never = play(2, 3, 36, third, () => {});
  Object.values(never).forEach((rounds) => rounds.slice(1).forEach((round, i) => assert.ok(round - rounds[i] > 4)));
  // Nothing missed: all five are new.
  play(2, 4, 36, () => true, ({ repeats }) => assert.deepEqual(repeats, []));
});

test("a missed question: which one comes back, and on the family's other phone too", () => {
  const others = explore.KEYS.filter((id) => explore.byId(id).level === 1).slice(0, 40);
  const [older, newer, late] = others;
  const times = Object.fromEntries(others.slice(3).map((id, i) => [id, 200 + i]));
  Object.assign(times, { [older]: 100, [newer]: 150, [late]: 900 });
  const state = { met: others, known: others.slice(3), times };
  const back = (now, level = 1) => explore.makeRound(level, now, seeded(1)).steps.map((step) => step.id).filter((id) => others.includes(id));
  assert.deepEqual(back(state), [newer], "the one missed last, not the one just missed");
  assert.deepEqual(back({ ...state, known: state.known.concat(newer) }), [older], "right once: off the list");
  assert.deepEqual(back(state, 3), [], "困難 asks no easy one again");
  assert.deepEqual(back({ met: others, times }), [], "no record of what was right");
  assert.deepEqual(back({ ...state, met: others.concat("moved"), times: { ...times, moved: 160 } }), [newer], "a question that was taken out");
  // Missed on one phone, right on the other: the record joined by sync says known.
  const sync = require("../js/sync.js");
  const box = (known) => ({ exploreMet: others, exploreKnown: known, played: { explore: times } });
  const a = sync.absorb("meta", null, box(state.known), "A", 1000);
  const b = sync.absorb("meta", null, box(state.known.concat(newer)), "B", 2000);
  const both = sync.value("meta", sync.merge("meta", a, b, 3000));
  assert.deepEqual(back({ met: both.exploreMet, known: both.exploreKnown, times: both.played.explore }), [older]);
});

// TY, 2026-12-25: 「探險家也再找題目 可以往steam想」.
test("STEAM questions: some on every level, and at most two of five in a round so they mix", () => {
  const steam = explore.QUESTIONS.filter((row) => explore.isSteam(row.id));
  assert.equal(steam.length, 35 + added((row) => explore.isSteam(row.id)));
  assert.ok(steam.every((row) => !explore.isNature(row.id)));
  [1, 2, 3].forEach((level) => assert.ok(steam.filter((row) => row.level === level).length >= 8));
  explore.LEVELS.forEach((level) => {
    let seen = 0;
    for (let seed = 1; seed <= 30; seed += 1) {
      const rng = seeded(seed);
      let met = [];
      let times = {};
      for (let round = 0; round < 30; round += 1) {
        const ids = explore.makeRound(level.id, { met, times }, rng).steps.map((step) => step.id);
        const count = ids.filter(explore.isSteam).length;
        assert.ok(count <= 2, `level ${level.id} round ${round}: ${ids}`);
        seen += count;
        ids.forEach((id, i) => { times = Object.assign({}, times, { [id]: 1000 + round * 10 + i }); });
        met = Array.from(new Set(met.concat(ids)));
      }
    }
    assert.ok(seen > 0);
  });
});

// What to do when something is dangerous has to be right, and say to call a grown-up.
test("the questions about danger teach the safe thing", () => {
  assert.match(explore.byId("burn").now + explore.byId("burn").why, /沖冷水.*十五分鐘.*大人/);
  assert.match(explore.byId("drown").why, /119/);
  assert.match(explore.byId("onfire").now + explore.byId("onfire").why, /停下來.*滾.*遮住臉/);
  assert.match(explore.byId("honey").why, /不到一歲的小寶寶不可以吃/);
  assert.match(explore.byId("socket").why, /請大人/);
  assert.match(explore.byId("mysterywater").now, /不要碰.*問大人/);
  assert.match(explore.byId("hammer").why, /請大人/);
  assert.match(explore.byId("dimtorch").why, /請大人/);
});

// TY, 2026-12-25: 「自然多加一些宇宙題目」, 「宇宙再找更多題」, and of how many a round may have: 「改成最多 3 題」.
test("space questions: some in every level, at most three of five in a round", () => {
  [1, 2, 3].forEach((level) => assert.ok(explore.QUESTIONS.filter((row) => row.theme === "宇宙" && row.level === level).length >= 12));
  explore.LEVELS.forEach((level) => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const rng = seeded(seed);
      let met = [];
      let times = {};
      for (let round = 0; round < 45; round += 1) {
        const ids = explore.makeRound(level.id, { met, times }, rng).steps.map((step) => step.id);
        assert.ok(ids.filter(explore.isSpace).length <= 3, `level ${level.id} round ${round}: ${ids}`);
        ids.forEach((id, i) => { times = Object.assign({}, times, { [id]: 1000 + round * 10 + i }); });
        met = Array.from(new Set(met.concat(ids)));
      }
    }
  });
});

// Looking at the sun hurts, and a telescope makes it worse: the question that names the telescope is not enough.
test("the question about the sun says that sunglasses and a telescope do not make it safe", () => {
  const { now, why } = explore.byId("nosun");
  assert.match(now, /不可以直接看太陽/);
  assert.match(why, /太陽眼鏡.*望遠鏡.*不可以/);
  assert.match(explore.byId("sunhide").why, /日食時也不可以直接看太陽/);
});

// TY, 2026-12-25, of 餅乾搬家了: 「這題拿掉 沒有教育意義」. Phones that played it still have it in their records.
test("a record of a question that was taken out does no harm", () => {
  assert.equal(explore.byId("moved"), null);
  const state = { met: ["moved", "melon"], times: { moved: 1, melon: 2 } };
  explore.LEVELS.forEach((level) => {
    for (let seed = 1; seed <= 60; seed += 1) explore.makeRound(level.id, state, seeded(seed)).steps.forEach((step) => assert.ok(explore.byId(step.id)));
  });
});

test("簡單 asks the easy ones first, 困難 the hard ones", () => {
  const share = (id, level) => {
    let sum = 0;
    for (let seed = 1; seed <= 50; seed += 1) sum += explore.makeRound(id, {}, seeded(seed)).steps.filter((step) => explore.byId(step.id).level === level).length;
    return sum / 50;
  };
  assert.equal(share(1, 1), 3);
  assert.equal(share(1, 3), 0);
  assert.equal(share(3, 3), 3);
  assert.equal(share(3, 1), 0);
});

test("every guess gets the same reveal and nothing says it was wrong; a right one hears 你答對了", () => {
  const step = explore.makeStep("melon", explore.LEVELS[1], seeded(1));
  assert.equal(explore.isRight(step, "melon"), true);
  assert.equal(explore.isRight(step, "none"), false);
  assert.deepEqual(explore.revealLines(step, false), ["西瓜浮起來了！", "大的不一定會沉，小的不一定會浮。"]);
  assert.deepEqual(explore.revealLines(step, true), ["西瓜浮起來了！", "你答對了！", "大的不一定會沉，小的不一定會浮。"]);
  explore.lines().forEach((line) => assert.doesNotMatch(line, /錯|不對|答案不是/, line));
  const map = explore.makeStep("map", explore.LEVELS[2], seeded(3));
  assert.deepEqual(explore.revealLines(map, false), [map.now, map.why]);
  const order = explore.makeStep("butterfly", explore.LEVELS[2], seeded(1));
  assert.equal(explore.isRight(order, ["eggs", "caterpillar", "pupa", "butterfly"]), true);
  assert.equal(explore.isRight(order, ["eggs", "pupa", "caterpillar", "butterfly"]), false);
});

test("a question is one short line, asked at once (TY: 語音可以直接出題 … 小朋友會沒耐心)", () => {
  assert.equal(explore.LINES.start, undefined);
  explore.QUESTIONS.forEach((row) => [row.say].concat(row.turn ? row.turn.say : [], (row.ways || []).map((way) => way.say))
    .forEach((line) => assert.ok(line.length <= 18, `${line} (${line.length})`)));
});

test("a question tells what happened by itself (TY: 這個題目沒上問 沒頭沒腦)", () => {
  explore.QUESTIONS.forEach((row) => [row.say, row.ask].concat(Object.values(explore.SAYS[row.id])).forEach((line) => assert.doesNotMatch(line, /小美|小安/, line)));
  explore.QUESTIONS.forEach((row) => [row.say, row.ask].forEach((line) => assert.doesNotMatch(line, /還(?!是)|(?<!吉)他/, line)));
});

test("every line is recorded in HsiaoChen (TY: 你新增題目都要連錄音一起做完)", () => {
  const manifest = JSON.parse(read("audio/manifest.json"));
  explore.lines().forEach((line) => assert.ok(manifest.byText[line] && fs.existsSync(path.join(root, manifest.byText[line])), line));
});

// What the child can really say, picked by TY (2026-12-25), so longer than the cards beside it.
// Who hears it comes first (TY: 「語音改成 和同學說 可以借我鉛筆嗎」, then 「一起改」 for the others).
const TO_SAY = {
  teased: ["tell", "和他說，我不喜歡，請你不要這樣子"],
  toilet: ["tell", "和老師說，我想上廁所"],
  pencil: ["ask", "和同學說，可以借我鉛筆嗎？"],
  join: ["ask", "和同學說，我可以一起玩嗎？"],
  borrow: ["ask", "和同學說，可以借我玩嗎？"],
  bump: ["sorry", "和同學說，對不起，你還好嗎？"],
  thanks: ["thank", "謝謝你幫我"],
  turns: ["turns", "和同學說，你先玩，等一下換我"],
  ouch: ["say", "和同學說，你撞到我了，我會痛"],
  alone: ["invite", "要不要一起玩？"],
  broke: ["tell", "和老師說，我不小心弄壞了"],
};
// 心情, the same way: here the line under the picture says the words again.
const TO_SAY_TOO = { scaredark: "我有點怕", praise: "你畫得好棒", petfish: "我也想念小魚", jealous: "我也想抱抱", leftout: "我也想一起玩" };

test("the right card says the words themselves, and the explanation says the same ones (TY: 10 張都改)", () => {
  Object.entries(TO_SAY).forEach(([id, [name, words]]) => {
    const row = explore.byId(id);
    assert.equal(row.right, name, id);
    assert.equal(explore.SAYS[id][name], words, id);
    if (id !== "teased") assert.ok(row.why.includes(words.replace(/^和(同學|老師)說，/, "")), id);
  });
  Object.entries(TO_SAY_TOO).forEach(([id, words]) => {
    const row = explore.byId(id);
    assert.ok(row.now.includes(words) && explore.SAYS[id][row.right].endsWith(`說，${words}`), id);
  });
  assert.equal(explore.askParts({ ...explore.makeStep("pencil", explore.LEVELS[2], seeded(1)), cards: ["ask"] })[2].text, "和同學說，可以借我鉛筆嗎？");
});

test("排排看 says what goes first and that every picture is put in order (TY: 沒講清楚要排什麼)", () => {
  explore.QUESTIONS.filter((row) => row.order).forEach((row) => {
    assert.match(row.say, /^從.+開始，.+[？，]一張一張排。$|先到的排前面。$/, row.id);
    assert.match(row.ask, /^從.+開始，|先到的.+排前面$/, row.id);
  });
});

// Short names that TY found odd (2026-12-31): 「耳朵裡的水」 sounds like water in the ear, and nobody says 「洗乾淨水的工廠」.
const LONGER = new Set(["dizzy", "toiletgo"]);
test("every card has a short name, said after its number in the order they lie (TY: 把選項也搭配聲音 … 並加上1 2 3)", () => {
  explore.QUESTIONS.forEach((row) => {
    const names = row.guesses || row.order;
    assert.deepEqual(Object.keys(explore.SAYS[row.id]).sort(), names.slice().sort(), row.id);
    const said = names.map((name) => explore.SAYS[row.id][name]);
    assert.equal(new Set(said).size, said.length, row.id);
    if (TO_SAY[row.id] || TO_SAY_TOO[row.id]) return;
    said.forEach((text) => assert.ok(text.length <= (LONGER.has(row.id) ? 10 : 7) && !/最安全|正確|答案/.test(text), text));
    // As long as each other, so the long one does not give itself away (but clear words go first: LONGER).
    assert.ok(LONGER.has(row.id) || Math.max(...said.map((t) => t.length)) - Math.min(...said.map((t) => t.length)) <= 3, said.join());
  });
  // Meant well, so a child may pick them with good reason (TY, 2026-12-25: 「這題1和3感覺都可以」).
  explore.QUESTIONS.filter((row) => row.guesses && /怎麼(做|辦)/.test(row.say)).forEach((row) => row.guesses.filter((name) => name !== row.right)
    .forEach((name) => assert.doesNotMatch(explore.SAYS[row.id][name], /別哭|幫忙|撿|看畫|來畫/, row.id)));
  assert.ok(Object.values(explore.SAYS.noon).every((text) => !text.includes("中午")));
  everyRound((round) => round.steps.forEach((step) => {
    const parts = explore.askParts(step).filter((part) => !part.sound); // 聽聲音: tests/explore-listen.test.js
    assert.deepEqual(parts[0], { text: step.say });
    const cards = step.cards.map((name) => `${explore.SAYS[step.id][name]}。`.replace("？。", "？"));
    if (step.order) assert.deepEqual(parts.slice(1).map((part) => part.text), cards);
    else assert.deepEqual(parts.slice(1).map((part) => part.text), cards.flatMap((text, i) => [explore.NUMBERS[i], text]));
    assert.deepEqual(parts.slice(1).map((part) => part.card), step.order ? step.cards : step.cards.flatMap((name) => [name, name]));
  }));
  const order = explore.makeStep("butterfly", explore.LEVELS[2], seeded(1));
  assert.deepEqual(explore.askParts(order, order.cards.slice(1)).slice(1).map((part) => part.card), order.cards.slice(1));
});

test("the lit card has a frame of its own, also with less motion", () => {
  const css = read("css/app.css");
  const lit = css.match(/\.ex-card\.saying \{([^}]+)\}/)[1];
  assert.match(lit, /box-shadow: 0 0 0 5px #ee7b1c/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\n  \.ex-cards \.ex-card\.saying \{ transform: none; transition: none; \}/);
});

test("four pictures to put in order lie two by two, so 困難 fits an iPhone SE too", () => {
  const css = read("css/app.css");
  assert.match(css, /\.ex-cards\.n2, \.ex-cards\.n4 \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/);
  // header and the question 125 + places 12 + 18svh + 2px gaps, two rows of 17svh with 10px between, buttons 60.
  const svh = 548 / 100;
  assert.match(css, /\.ex-order\.n4 \.ex-card \{ height: min\(140px, 17svh\); \}/);
  assert.ok(125 + 12 + 18 * svh + 8 + 2 * 17 * svh + 10 + 6 + 8 + 60 <= 548);
});

test("自動 goes up after two good rounds and down after a poor one", () => {
  const good = (level) => ({ level, right: 4, total: 5 });
  assert.equal(explore.nextAutoLevel(1, [good(1)]), 1);
  assert.equal(explore.nextAutoLevel(1, [good(1), good(1)]), 2);
  assert.equal(explore.nextAutoLevel(2, [good(1), good(2)]), 2);
  assert.equal(explore.nextAutoLevel(3, [good(3), good(3)]), 3);
  assert.equal(explore.nextAutoLevel(2, [{ level: 2, right: 1, total: 5 }]), 1);
  assert.equal(explore.nextAutoLevel(1, [{ level: 1, right: 0, total: 5 }]), 1);
});

test("the child's record survives a refresh and joins across phones", () => {
  const box = new Map();
  const storage = { getItem: (k) => (box.has(k) ? box.get(k) : null), setItem: (k, v) => box.set(k, String(v)), removeItem: (k) => box.delete(k), key: (i) => [...box.keys()][i], get length() { return box.size; } };
  const store = createStore(storage);
  store.ensureProfiles();
  store.setActive(store.addProfile("小明", "🍊").id);
  const meta = store.loadMeta();
  assert.deepEqual([meta.exploreMet, meta.exploreKnown, meta.exploreLevelPick, meta.exploreAuto], [[], [], 0, 0]);
  Object.assign(meta, { exploreMet: ["melon", "side"], exploreKnown: ["melon"], exploreLevelPick: 2, exploreAuto: 3, exploreRounds: [{ level: 2, right: 4, total: 5 }] });
  store.saveMeta(meta);
  const again = store.loadMeta();
  ["exploreMet", "exploreKnown", "exploreLevelPick", "exploreAuto", "exploreRounds"].forEach((key) => assert.deepEqual(again[key], meta[key], key));
  // A child who has seen every question, and three times as many to come, keeps them all: the list was once
  // cut at 500. The old ones stay in front.
  const many = explore.KEYS.concat(Array.from({ length: explore.KEYS.length * 3 }, (_, i) => `later${i}`));
  Object.assign(again, { exploreMet: many, exploreKnown: many });
  store.saveMeta(again);
  assert.deepEqual(store.loadMeta().exploreMet, many);
  assert.deepEqual(store.loadMeta().exploreKnown, many);
  const sync = require("../js/sync.js");
  const a = sync.absorb("meta", null, { exploreMet: ["melon"], exploreKnown: ["melon"], played: { explore: { melon: 100 } } }, "A", 1000);
  const b = sync.absorb("meta", null, { exploreMet: ["side"], exploreKnown: [], played: { explore: { melon: 200 } } }, "B", 2000);
  const both = sync.value("meta", sync.merge("meta", a, b, 3000));
  assert.deepEqual(both.exploreMet.slice().sort(), ["melon", "side"]);
  assert.deepEqual(both.exploreKnown, ["melon"]);
  assert.equal(both.played.explore.melon, 200);
});
