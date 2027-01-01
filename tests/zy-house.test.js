const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const house = require("../js/zy-house.js");
const art = require("../js/house-art.js");
const kinds = require("../js/house-kinds.js");
const fire = require("../js/fireworks.js");
const zhuyin = require("../js/zhuyin.js");
const played = require("../js/played.js");

const repo = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio", "manifest.json"), "utf8")).byText;

function seeded(seed) {
  let x = seed * 2654435761 % 4294967296;
  return () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296; };
}

test("every word: one character, a picture the app has, a spelling made of a 聲母 and a 韻母", () => {
  assert.equal(new Set(house.WORDS.map((row) => row.word)).size, house.WORDS.length);
  assert.equal(new Set(house.WORDS.map((row) => row.pic)).size, house.WORDS.length);
  house.WORDS.forEach((row) => {
    assert.equal(Array.from(row.word).length, 1, row.word);
    assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${row.pic}.webp`)), row.pic);
    assert.ok(house.INITIALS.includes(row.ini), row.word);
    assert.ok(house.FINALS.concat(house.MEDIALS).includes(row.fin), row.word);
    assert.equal(row.ini + row.med + row.fin + row.tone, row.spell);
    assert.ok(house.TONES.includes(row.tone), `${row.word}: no neutral tone`);
  });
  assert.ok(house.TWO.every((row) => !row.med) && house.THREE.every((row) => house.MEDIALS.includes(row.med)));
  assert.ok(house.TWO.length >= 30 && house.THREE.length >= 30, "enough words for many rounds");
});

test("a word that is also a picture word of 認識注音 is spelled the same there", () => {
  house.WORDS.forEach((row) => {
    if (zhuyin.SPELL[row.word]) assert.equal(row.spell, zhuyin.SPELL[row.word], row.word);
  });
});

test("words of two characters: two spelled characters, one that can be asked at each level, a picture of their own", () => {
  assert.ok(house.DUO.length >= 200);
  const all = house.WORDS.concat(house.DUO);
  assert.equal(new Set(all.map((row) => row.word)).size, all.length);
  assert.equal(new Set(all.map((row) => row.pic)).size, all.length, "no picture twice");
  house.DUO.forEach((row) => {
    assert.equal(Array.from(row.word).length, 2, row.word);
    assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${row.pic}.webp`)), row.pic);
    assert.equal(row.spell, zhuyin.SPELL[row.word], row.word);
    assert.ok(!/[一不]/.test(row.word) && !row.spell.includes("˙"), row.word);
    row.chars.forEach((part) => assert.equal(part.ini + part.med + part.fin, part.base, row.word));
    assert.equal(row.chars.map((part) => part.base + part.tone).join(" "), row.spell);
    assert.ok(!row.chars.every((part) => part.tone === "ˇ"), `${row.word}: two third tones are said another way than they are spelled`);
    assert.notEqual(row.chars[0].base, row.chars[1].base, `${row.word}: one window would give the other away`);
    assert.ok(house.canAsk(row, 2).length || house.canAsk(row, 3, true).length, `${row.word} can be asked`);
  });
  assert.ok(house.DUO_TWO.length >= 150 && house.DUO_THREE.length >= 100 && house.DUO_TONE.length >= 40);
  for (let seed = 1; seed <= 40; seed += 1) {
    [[house.DUO_TWO, 1, 2], [house.DUO_TWO, 2, 2], [house.DUO_THREE, 3, 3], [house.DUO_TONE, 3, 2]].forEach(([rows, level, size]) => rows.forEach((row) => {
      const step = house.question(row, level, seeded(seed), size);
      const part = row.chars[step.at];
      assert.deepEqual(step.mate, row.chars[1 - step.at], row.word);
      assert.equal(step.ini + step.med + step.fin + step.tone, part.base + part.tone);
      assert.equal(Boolean(step.med), size === 3);
      assert.deepEqual(step.slots, level === 1 ? ["fin"] : size === 3 ? ["ini", "med", "fin"] : ["ini", "fin"]);
      step.slots.forEach((slot) => {
        assert.equal(new Set(step.cards[slot]).size, 3, row.word);
        assert.ok(step.cards[slot].includes(step[slot]), row.word);
      });
      assert.deepEqual(house.wordLines(step), [row.word, part.base + part.tone]);
    }));
  }
});

test("a house has two words of one character, the first question among them, and words never asked come first", () => {
  [1, 2, 3].forEach((level) => {
    let book = {};
    const seen = new Set();
    for (let round = 1; round <= 15; round += 1) {
      const steps = house.steps(level, seeded(round * 31 + level), played.times(book, "house")).slice(0, 10);
      assert.equal(steps.filter((step) => !step.mate).length, 2);
      assert.ok(!steps[0].mate);
      steps.forEach((step, i) => {
        assert.ok(!seen.has(step.word), `level ${level}, round ${round}: ${step.word} again`);
        seen.add(step.word);
        book = played.note(book, "house", [step.word], (round * 1000 + i) * 1000);
      });
    }
  });
});

test("the choices: the right symbol once, never two that sound alike, and no other name of the picture", () => {
  for (let seed = 1; seed <= 60; seed += 1) {
    [1, 2, 3].forEach((level) => {
      (level === 3 ? house.THREE.concat(house.TONE_TWO) : house.TWO).forEach((row) => {
        const step = house.question(row, level, seeded(seed));
        assert.deepEqual(step.slots, level === 1 ? ["fin"] : row.med ? ["ini", "med", "fin"] : ["ini", "fin"]);
        step.slots.forEach((slot) => {
          const list = step.cards[slot];
          assert.equal(list.length, 3, `${row.word} ${slot}`);
          assert.equal(new Set(list).size, 3);
          assert.ok(list.includes(row[slot]));
          if (slot !== "med") list.forEach((a) => list.forEach((b) => assert.ok(!house.tooClose(a, b), `${row.word}: ${a}${b}`)));
        });
        step.cards.ini.forEach((ini) => (step.cards.med || [""]).forEach((med) => step.cards.fin.forEach((fin) => {
          assert.ok(!(house.ALSO[row.word] || []).includes(ini + med + fin), `${row.word} could also be ${ini}${med}${fin}`);
        })));
        assert.equal(step.askTone, level === 3);
      });
    });
  }
});

test("one house: ten different words, the ones asked lately wait; 困難 has ㄧㄨㄩ words and plain ones", () => {
  [1, 2, 3].forEach((level) => {
    let book = {};
    let last = [];
    for (let round = 1; round <= 8; round += 1) {
      const steps = house.steps(level, seeded(round * 7 + level), played.times(book, "house"));
      assert.equal(steps.length, 11);
      assert.equal(steps[10].type, "house-end");
      const words = steps.slice(0, 10).map((step) => step.word);
      assert.equal(new Set(words).size, 10);
      if (level === 3) assert.equal(steps.filter((step) => step.med).length, 7);
      else assert.ok(steps.slice(0, 10).every((step) => !step.med));
      assert.ok(words.every((word) => !last.includes(word)), `level ${level}: nothing from the house before`);
      words.forEach((word, i) => { book = played.note(book, "house", [word], (round * 1000 + i) * 1000); });
      last = words;
    }
  });
});

test("the round with a house: two questions, ten words and the finish, then two symbols said alone", () => {
  [1, 2, 3].forEach((level) => {
    const round = zhuyin.pickRound(level, seeded(level), [], {});
    const plan = zhuyin.houseRound(round, seeded(level), level, []);
    assert.equal(plan.group.syms.length, 2);
    assert.equal(plan.before.length, 2);
    assert.ok(plan.before.every((step) => (level === 1 ? step.type === "meet" : ["find", "spell", "sym2pic", "pic2sym"].includes(step.type))));
    assert.deepEqual(plan.after.map((step) => step.type), ["say", "say"]);
    assert.ok(plan.before.every((step) => plan.group.syms.includes(step.sym)));
  });
  assert.ok(house.turn({}) && house.turn({ last: "" }) && !house.turn({ last: "house" }), "every second round");
});

test("the fireworks follow the height, and each show is plainly bigger than the one below", () => {
  const tiers = Array.from({ length: 11 }, (_, floors) => house.tierOf(floors));
  assert.deepEqual(tiers, ["none", "sparkler", "sparkler", "sparkler", "small", "small", "small", "big", "big", "big", "sky"]);
  const { small, big, sky } = fire.SHOWS;
  assert.ok(small.r[1] < big.r[0] && big.r[1] < sky.r[1]);
  assert.ok(small.sparks < big.sparks && big.sparks < sky.sparks);
  assert.ok(small.at_once < big.at_once && big.at_once < sky.at_once);
  ["ball", "ring", "double", "willow", "heart", "star"].forEach((kind) => {
    const sparks = fire.shape(kind, 40, seeded(3));
    assert.equal(sparks.length, 40);
    sparks.forEach(([x, y]) => assert.ok(Math.hypot(x, y) <= 1.1, kind));
  });
  assert.equal(house.endLine(0), "沒關係，下次再一起蓋。");
  assert.equal(house.endLine(2), "你蓋了兩層樓，點仙女棒囉！");
  assert.equal(house.endLine(10), "你蓋了十層樓，變成城堡了！");
});

test("rooms: fourteen, all pictures exist, ten different ones a house, the unseen ones first", () => {
  assert.ok(art.ROOM_IDS.length >= 10);
  const html = art.ROOM_IDS.map((id, i) => art.room(id, i)).join("") + art.around() + art.plot();
  Array.from(html.matchAll(/src="([^"]+)"/g)).forEach((m) => assert.ok(fs.existsSync(path.join(repo, m[1])), m[1]));
  for (let seed = 1; seed <= 40; seed += 1) {
    const first = house.pickRooms(art.ROOM_IDS, [], seeded(seed));
    assert.equal(new Set(first).size, 10);
    const next = house.pickRooms(art.ROOM_IDS, first.slice(0, 4), seeded(seed + 1));
    assert.ok(next.every((id) => !first.slice(0, 4).includes(id)), "a low house comes back with other rooms");
  }
});

test("every kind of building: ten rooms or more with pictures the app has, and its own parts", () => {
  assert.deepEqual(Object.keys(kinds.KINDS), house.KINDS);
  assert.equal(kinds.get(undefined).id, "house", "a round saved before there were kinds is a house");
  house.KINDS.forEach((id) => {
    const drawing = kinds.get(id);
    assert.equal(drawing.id, id);
    assert.ok(new Set(drawing.ROOM_IDS).size >= 10, id);
    const html = drawing.ROOM_IDS.map((room, i) => drawing.room(room, i % 10)).join("") + drawing.roof(0, 300) + drawing.crown() + drawing.around() + drawing.ground() + drawing.plot()
      + (id === "house" ? "" : [1, 4, 7, 10].map((n) => drawing.extra(n) + drawing.pad(n)).join("") + drawing.foot());
    assert.ok(!/undefined|NaN/.test(html), id);
    const pics = Array.from(html.matchAll(/src="([^"]+)"/g)).map((m) => m[1]);
    assert.ok(pics.length > 20, id);
    pics.forEach((pic) => assert.ok(fs.existsSync(path.join(repo, pic)), `${id}: ${pic}`));
    drawing.ROOM_IDS.forEach((room, i) => assert.match(drawing.room(room, i % 10), new RegExp(`data-act="hs-room" data-room="${room}"`)));
    assert.match(drawing.room("no-such-room", 0), /data-act="hs-room"/, "a room it does not know does not break the page");
    assert.equal(new Set(house.pickRooms(drawing.ROOM_IDS, [], seeded(3))).size, 10, id);
  });
});

test("the buildings take turns: all five before one comes again, never twice in a row", () => {
  for (let seed = 1; seed <= 30; seed += 1) {
    const rng = seeded(seed);
    let seen = [];
    const order = [];
    for (let i = 0; i < 25; i += 1) {
      const kind = house.pickKind(seen, rng);
      seen = house.kindsAfter(seen, kind);
      order.push(kind);
    }
    order.forEach((kind, i) => assert.ok(house.KINDS.includes(kind) && kind !== order[i - 1]));
    assert.equal(new Set(order.slice(0, 5)).size, 5);
  }
  assert.ok(house.KINDS.includes(house.pickKind(undefined)) && house.KINDS.includes(house.pickKind(["old", "names"])));
  assert.equal(house.kindOf("castle"), "house");
});

test("each building says its own ending, a happy one at every height", () => {
  assert.equal(house.endLine(3, "rocket"), "你蓋了三節火箭，飛過大樹了！");
  assert.equal(house.endLine(10, "rocket"), "你蓋了十節火箭，飛上太空了！");
  assert.equal(house.endLine(10, "sea"), "你蓋了十層海底大樓，衝出海面了！");
  assert.equal(house.endLine(2, "house"), house.endLine(2));
  house.KINDS.forEach((kind) => {
    assert.equal(house.endLine(0, kind), house.LINES.none);
    const ends = Array.from({ length: 10 }, (_, i) => house.endLine(i + 1, kind));
    assert.equal(new Set(ends).size, 10, kind);
  });
});

test("every line, symbol, word and tone of the house has a recording", () => {
  house.lines().forEach(({ text }) => {
    assert.ok(manifest[text], text);
    assert.ok(fs.existsSync(path.join(repo, manifest[text])), text);
  });
  // Every character of a two-character word that can be asked is said alone too, never by a made tone.
  house.DUO.forEach((row) => [[2, false], [2, true], [3, true]].forEach(([size, toned]) => house.canAsk(row, size, toned).forEach((at) => {
    const part = row.chars[at];
    assert.ok(manifest[part.base + part.tone], `${row.word}: ${part.base}${part.tone}`);
    if (house.TONE_CHARS[part.base]) assert.notEqual(Array.from(house.TONE_CHARS[part.base])[house.TONES.indexOf(part.tone)], "~", row.word);
    if (toned) house.TONES.forEach((tone) => assert.ok(manifest[part.base + tone], part.base + tone));
  })));
  // The four tones of every word that asks for its tone, and the right one is the word itself.
  house.THREE.concat(house.TONE_TWO).forEach((row) => {
    const chars = Array.from(house.TONE_CHARS[row.base]);
    assert.equal(chars.length, 4, row.word);
    assert.equal(chars[house.TONES.indexOf(row.tone)] === "~", false, `${row.word}: never a made tone`);
    house.TONES.forEach((tone) => assert.ok(manifest[house.toneLine(row, tone)], row.base + tone));
  });
});

test("no line keeps the child waiting or says it was wrong", () => {
  Object.values(house.LINES).forEach((line) => {
    assert.ok(!/[！。？].+/.test(line), `one sentence without a stop inside: ${line}`);
    assert.ok(!/錯/.test(line), line);
  });
  const step = house.question(house.BY_WORD.馬, 2, seeded(1));
  assert.deepEqual(house.askLines(null, step, true), ["馬", "怎麼拼？", "拼對了，就蓋一層樓！"], "the question first, the rule once");
  assert.deepEqual(house.askLines({ type: "house" }, step, false), ["馬"]);
  assert.deepEqual(house.spellLines(house.question(house.BY_WORD.熊, 3, seeded(1))), ["ㄒ", "ㄩ", "ㄥ", "熊"]);
  const duo = house.question(house.BY_WORD.飛機, 2, () => 0, 2);
  const alone = duo.at ? "ㄐㄧ" : "ㄈㄟ";
  assert.deepEqual(house.askLines({ type: "house" }, duo, false, false), ["飛機", alone], "the word, then the one to spell");
  assert.deepEqual(house.askLines({ type: "house" }, duo, false, true), ["飛機", alone, "拼白色窗戶裡的字。"]);
  assert.deepEqual(house.spellLines(duo), Array.from(alone).concat(alone, "飛機"));
});

test("a round left halfway comes back the same day only, and only when it is whole", () => {
  const steps = house.steps(2, seeded(5), {});
  const round = { day: "2026-12-25", steps, rooms: house.pickRooms(art.ROOM_IDS, [], seeded(1)), at: 4, floors: 3 };
  assert.ok(house.canResume({ round }, "2026-12-25"));
  assert.ok(!house.canResume({ round }, "2026-12-26"));
  assert.ok(!house.canResume({}, "2026-12-25"));
  assert.ok(!house.canResume({ round: Object.assign({}, round, { at: 99 }) }, "2026-12-25"));
  assert.ok(!house.canResume({ round: Object.assign({}, round, { rooms: [] }) }, "2026-12-25"));
});

test("the picture to spell keeps a layer of its own, so Safari can't put it behind the roof", () => {
  const css = fs.readFileSync(path.join(repo, "css", "zy-house.css"), "utf8");
  assert.match(css.match(/\n\.hs-ask \{([^}]*)\}/)[1], /will-change: transform/);
});

test("the house's own css touches nothing else", () => {
  const css = fs.readFileSync(path.join(repo, "css", "zy-house.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*[^}]*\}/g, "");
  Array.from(css.matchAll(/(?:^|[{}])\s*([^{}@]+)\{/g)).forEach((m) => m[1].split(",").forEach((sel) => {
    if (sel.trim() && !sel.includes("(")) assert.match(sel.trim(), /^\.hs/, sel);
  }));
  assert.match(css, /prefers-reduced-motion/);
  const more = fs.readFileSync(path.join(repo, "css", "zy-kinds.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*[^}]*\}/g, "");
  Array.from(more.matchAll(/(?:^|[{}])\s*([^{}@]+)\{/g)).forEach((m) => assert.match(m[1].trim(), /^\.h[sk]/, m[1]));
});
