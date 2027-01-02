const test = require("node:test");
const assert = require("node:assert/strict");
const { createStore } = require("../js/store.js");
const syncApi = require("../js/sync.js");

function memoryBox(initial) {
  const bag = Object.assign({}, initial || {});
  return {
    getItem(key) { return Object.prototype.hasOwnProperty.call(bag, key) ? bag[key] : null; },
    setItem(key, value) { bag[key] = String(value); },
    removeItem(key) { delete bag[key]; },
    bag,
  };
}

// Same rules as supabase/migrations/20261219020000_family_sync.sql.
function fakeServer() {
  const rows = {};
  const server = {
    rows,
    online: true,
    calls: 0,
    fetch: async (url, opts) => {
      server.calls += 1;
      if (!server.online) throw new Error("offline");
      const name = url.split("/rpc/")[1];
      const body = JSON.parse(opts.body);
      let out;
      if (name === "family_pull") {
        out = Object.keys(rows)
          .filter((k) => rows[k].family === body.p_family)
          .filter((k) => rows[k].version !== (body.p_known || {})[rows[k].doc_key])
          .map((k) => ({ doc_key: rows[k].doc_key, version: rows[k].version, blob: rows[k].blob }));
      } else if (name === "family_push") {
        assert.match(body.p_family, /^[0-9a-f]{64}$/);
        assert.match(body.p_doc_key, /^[A-Za-z0-9:._-]{1,80}$/);
        const id = `${body.p_family}|${body.p_doc_key}`;
        const cur = rows[id];
        // 20261225060000_size_limits.sql: no room, nothing written, the server's own copy comes back.
        if (server.full && server.full(body, cur)) {
          server.refused = (server.refused || 0) + 1;
          out = { ok: false, version: cur ? cur.version : 0, blob: cur ? cur.blob : null };
          if (!server.oldAnswer) out.full = true;
        } else if (!body.p_version) {
          if (!cur) {
            rows[id] = { family: body.p_family, doc_key: body.p_doc_key, version: 1, blob: body.p_blob };
            out = { ok: true, version: 1 };
          }
        } else if (cur && cur.version === body.p_version) {
          cur.version += 1;
          cur.blob = body.p_blob;
          out = { ok: true, version: cur.version };
        }
        if (!out) out = { ok: false, version: cur ? cur.version : 0, blob: cur ? cur.blob : null };
      } else {
        return { ok: false, status: 404, json: async () => ({}) };
      }
      return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(out)) };
    },
  };
  return server;
}

let clock = Date.UTC(2026, 11, 19, 2, 0, 0);

function device(server, opts) {
  const box = memoryBox(opts && opts.initial);
  const store = createStore(box);
  store.ensureProfiles();
  const dev = { box, store, remote: [], busy: false };
  dev.sync = syncApi.createSync({
    store,
    storage: box,
    fetch: server.fetch,
    crypto: globalThis.crypto,
    now: () => { clock += 1000; return clock; },
    busy: () => dev.busy,
    onRemote: (keys) => { dev.remote.push(...keys); },
    timers: { set: () => 0, clear: () => {} },
  });
  return dev;
}

function addKid(dev, name, coins) {
  const kid = dev.store.addProfile(name, "🍊");
  dev.store.setActive(kid.id);
  const rewards = dev.store.loadRewards();
  rewards.coins = coins || 0;
  rewards.coinsEarned = coins || 0;
  dev.store.saveRewards(rewards);
  return kid;
}

function earn(dev, kidId, amount) {
  dev.store.setActive(kidId);
  const rewards = dev.store.loadRewards();
  rewards.coins += amount;
  rewards.coinsEarned += amount;
  dev.store.saveRewards(rewards);
}

function coinsOf(dev, kidId) {
  dev.store.setActive(kidId);
  return dev.store.loadRewards().coins;
}

test("family codes are 12 characters with no look-alike letters", () => {
  const seen = new Set();
  for (let i = 0; i < 200; i += 1) {
    const code = syncApi.makeCode((n) => globalThis.crypto.getRandomValues(new Uint8Array(n)));
    assert.equal(code.length, 12);
    assert.ok(syncApi.validCode(code));
    assert.doesNotMatch(code, /[01ILO]/);
    seen.add(code);
  }
  assert.equal(seen.size, 200);
  assert.equal(syncApi.formatCode("abcd efgh-jkmn"), "ABCD-EFGH-JKMN");
  assert.ok(syncApi.validCode("abcd-efgh-jkmn"));
  assert.ok(!syncApi.validCode("ABCD-EFGH-JKM0"));
  assert.ok(!syncApi.validCode("ABCD-EFGH"));
});

test("first device uploads what it has; second device sees the same children and coins", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 10);
  const code = await a.sync.create();
  assert.match(code, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  // The server only ever holds a hash and ciphertext: no names, no code.
  Object.values(server.rows).forEach((row) => {
    assert.ok(!row.blob.includes("小明"));
    assert.ok(!JSON.stringify(row).includes(code.replace(/-/g, "")));
  });

  const b = device(server);
  const kids = await b.sync.preview(code.toLowerCase());
  assert.deepEqual(kids.map((k) => k.name), ["小明"]);
  await b.sync.join(code, {});
  assert.deepEqual(b.store.listProfiles().map((p) => p.name), ["小明"]);
  assert.equal(b.store.listProfiles()[0].id, kid.id);
  assert.equal(coinsOf(b, kid.id), 10);
});

test("a wrong code is not found and does not create a family", async () => {
  const server = fakeServer();
  const b = device(server);
  await assert.rejects(b.sync.preview("2345-6789-ABCD"), /notfound/);
  await assert.rejects(b.sync.preview("1234"), /badcode/);
  assert.equal(Object.keys(server.rows).length, 0);
});

test("the same child on two devices: coins add up, nothing is overwritten", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 10);
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});

  earn(a, kid.id, 3); // offline-style: both change before either syncs
  earn(b, kid.id, 5);
  await a.sync.syncNow();
  await b.sync.syncNow();
  await a.sync.syncNow();
  assert.equal(coinsOf(a, kid.id), 18);
  assert.equal(coinsOf(b, kid.id), 18);

  // A buys a sofa (spends 4 coins, owns and places it); B picks another pet.
  a.store.setActive(kid.id);
  const r = a.store.loadRewards();
  r.coins -= 4; r.coinsSpent += 4; r.furniture.push("f-sofa"); r.placed = { right: "f-sofa" };
  r.stickers.push("apple");
  a.store.saveRewards(r);
  b.store.setActive(kid.id);
  const meta = b.store.loadMeta();
  meta.petId = "cat"; meta.petChosen = true;
  b.store.saveMeta(meta);
  const rb = b.store.loadRewards();
  rb.stickers.push("star");
  b.store.saveRewards(rb);

  await b.sync.syncNow();
  await a.sync.syncNow();
  await b.sync.syncNow();
  for (const dev of [a, b]) {
    dev.store.setActive(kid.id);
    const rr = dev.store.loadRewards();
    assert.equal(rr.coins, 14);
    assert.equal(rr.coinsSpent, 4);
    assert.deepEqual(rr.furniture, ["f-sofa"]);
    assert.deepEqual(rr.placed, { right: "f-sofa" });
    assert.deepEqual(rr.stickers.slice().sort(), ["apple", "star"]);
    assert.equal(dev.store.loadMeta().petId, "cat");
  }
});

test("院子 opened on one device is open on the other, and its coins are spent once", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 100);
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});

  a.store.setActive(kid.id);
  const cap = require("../js/capsule.js");
  let r = cap.openRoom(a.store.loadRewards(), "yard").rewards;
  r = cap.tapFurniture(r, "y-tree").rewards;
  a.store.saveRewards(r);
  await a.sync.syncNow();
  await b.sync.syncNow();
  for (const dev of [a, b]) {
    dev.store.setActive(kid.id);
    const rr = dev.store.loadRewards();
    assert.deepEqual(rr.rooms, ["yard"]);
    assert.equal(rr.room, "yard");
    assert.equal(rr.coins, 100 - 60 - 35);
    assert.deepEqual(rr.placed, { "yard-left": "y-tree" });
  }

  // B goes back to 房間; A sees it too, and 院子 stays open.
  b.store.setActive(kid.id);
  b.store.saveRewards(cap.goRoom(b.store.loadRewards(), "home").rewards);
  await b.sync.syncNow();
  await a.sync.syncNow();
  a.store.setActive(kid.id);
  const ra = a.store.loadRewards();
  assert.equal(ra.room, "home");
  assert.deepEqual(ra.rooms, ["yard"]);
  assert.equal(ra.coins, 5);
});

test("different children on two devices at the same time", async () => {
  const server = fakeServer();
  const a = device(server);
  const ming = addKid(a, "小明", 0);
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});
  const hua = addKid(b, "小華", 0);
  earn(a, ming.id, 6);
  earn(b, hua.id, 2);
  b.store.setActive(hua.id);
  b.store.addHistory({ at: "2026-12-19T02:00:00.000Z", date: "2026-12-19", area: "articulation", level: "got-it" });
  await a.sync.syncNow();
  await b.sync.syncNow();
  await a.sync.syncNow();
  assert.deepEqual(a.store.listProfiles().map((p) => p.name).sort(), ["小明", "小華"]);
  assert.equal(coinsOf(a, hua.id), 2);
  assert.equal(coinsOf(b, ming.id), 6);
  a.store.setActive(hua.id);
  assert.equal(a.store.loadHistory().length, 1);
  // Which child each device is using stays local.
  assert.notEqual(a.store.activeProfile().id, undefined);
});

test("offline changes are kept and sent later", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 1);
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});
  server.online = false;
  earn(b, kid.id, 4);
  assert.equal(await b.sync.syncNow(), false);
  assert.equal(b.sync.status().lastError, "offline");
  assert.equal(coinsOf(b, kid.id), 5);
  server.online = true;
  await b.sync.syncNow();
  await a.sync.syncNow();
  assert.equal(coinsOf(a, kid.id), 5);
});

for (const oldAnswer of [false, true]) {
  test(`no room on the server${oldAnswer ? " (an app that only knows ok:false)" : ""}: the phone keeps everything, the rest syncs, and it goes up later`, async () => {
    const server = fakeServer();
    const a = device(server);
    const one = addKid(a, "小明", 1);
    const two = addKid(a, "小華", 2);
    const code = await a.sync.create();
    const b = device(server);
    await b.sync.join(code, {});
    // 小明's coins no longer fit; the other phone earned some first, which must still arrive.
    earn(b, one.id, 10);
    await b.sync.syncNow();
    server.oldAnswer = oldAnswer;
    server.full = (body) => body.p_doc_key === `p.${one.id}.rewards`;
    earn(a, one.id, 4);
    earn(a, two.id, 5);
    assert.equal(await a.sync.syncNow(), true);
    assert.equal(a.sync.status().lastError, oldAnswer ? "" : "full");
    assert.ok(server.refused <= 4, "it does not keep knocking");
    assert.equal(coinsOf(a, one.id), 15, "own coins and the other phone's");
    await b.sync.syncNow();
    assert.equal(coinsOf(b, two.id), 7, "the other child still syncs");
    assert.equal(coinsOf(b, one.id), 11, "nothing is taken from the other phone");
    await a.sync.syncNow();
    assert.equal(coinsOf(a, one.id), 15);
    server.full = null;
    await a.sync.syncNow();
    await b.sync.syncNow();
    assert.equal(a.sync.status().lastError, "");
    assert.equal(coinsOf(b, one.id), 15);
  });
}

test("no room for a new family: no code is made and the phone keeps its children", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 3);
  server.full = () => true;
  await assert.rejects(a.sync.create(), /full/);
  assert.equal(a.sync.status().on, false);
  assert.equal(coinsOf(a, kid.id), 3);
});

test("joining with a child already on this device: same child adds coins, family keeps its pet and name", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 10);
  a.store.setActive(kid.id);
  a.store.saveMeta(Object.assign(a.store.loadMeta(), { petId: "dog", petChosen: true }));
  const code = await a.sync.create();

  const c = device(server);
  const local = addKid(c, "明明", 7);
  c.store.setActive(local.id);
  c.store.saveMeta(Object.assign(c.store.loadMeta(), { petId: "cat", petChosen: true }));
  c.store.addHistory({ at: "2026-12-18T02:00:00.000Z", date: "2026-12-18", area: "expression", level: "got-it" });
  const other = addKid(c, "小美", 3);
  await c.sync.join(code, { [local.id]: kid.id });

  await a.sync.syncNow();
  for (const dev of [a, c]) {
    assert.deepEqual(dev.store.listProfiles().map((p) => p.name).sort(), ["小明", "小美"]);
    assert.equal(coinsOf(dev, kid.id), 17);
    assert.equal(dev.store.loadMeta().petId, "dog");
    assert.equal(dev.store.loadHistory().length, 1);
    assert.equal(coinsOf(dev, other.id), 3);
  }
});

test("clearing a child's data on one device clears it everywhere and it does not come back", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 10);
  a.store.setActive(kid.id);
  a.store.addHistory({ at: "2026-12-19T01:00:00.000Z", date: "2026-12-19", area: "articulation", level: "got-it" });
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});
  assert.equal(coinsOf(b, kid.id), 10);

  a.store.setActive(kid.id);
  a.store.clearAll();
  earn(b, kid.id, 1); // B did not know yet
  await a.sync.syncNow();
  await b.sync.syncNow();
  await a.sync.syncNow();
  for (const dev of [a, b]) {
    dev.store.setActive(kid.id);
    assert.equal(dev.store.loadHistory().length, 0);
    assert.ok(dev.store.loadRewards().coins <= 1);
  }
  assert.equal(coinsOf(a, kid.id), coinsOf(b, kid.id));
});

test("deleting a child on one device removes it on the other", async () => {
  const server = fakeServer();
  const a = device(server);
  const ming = addKid(a, "小明", 1);
  const hua = addKid(a, "小華", 2);
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});
  b.store.deleteProfile(hua.id);
  await b.sync.syncNow();
  await a.sync.syncNow();
  assert.deepEqual(a.store.listProfiles().map((p) => p.id), [ming.id]);
  assert.equal(a.box.getItem(a.store.slotKey("rewards", hua.id)), null);
  // Renames travel too.
  a.store.renameProfile(ming.id, "阿明");
  await a.sync.syncNow();
  await b.sync.syncNow();
  assert.equal(b.store.listProfiles()[0].name, "阿明");
});

test("while a child is playing, that child's data waits; other children still sync", async () => {
  const server = fakeServer();
  const a = device(server);
  const ming = addKid(a, "小明", 1);
  const hua = addKid(a, "小華", 1);
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});
  earn(b, ming.id, 5);
  earn(b, hua.id, 5);
  await b.sync.syncNow();
  a.store.setActive(ming.id);
  a.busy = true;
  await a.sync.syncNow();
  assert.equal(coinsOf(a, hua.id), 6);
  a.store.setActive(ming.id);
  assert.equal(a.store.loadRewards().coins, 1);
  a.busy = false;
  await a.sync.syncNow();
  assert.equal(coinsOf(a, ming.id), 6);
});

test("basket food, stamps and granted flags merge sensibly", () => {
  const dev = "aaa";
  let doc = syncApi.absorb("rewards", syncApi.emptyDoc(), { basket: { apple: 2 }, stamps: ["2026-12-18"], granted: { "effort|2026-12-18|x": true, "effort|2025-01-01|old": true } }, dev, clock, 0);
  let other = syncApi.absorb("rewards", doc, { basket: { apple: 1 }, stamps: ["2026-12-18", "2026-12-19"], granted: { "effort|2026-12-18|x": true } }, "bbb", clock, 0);
  doc = syncApi.absorb("rewards", doc, { basket: { apple: 2, pear: 1 }, stamps: ["2026-12-18"], granted: {} }, dev, clock, 0);
  const merged = syncApi.value("rewards", syncApi.merge("rewards", doc, other, clock));
  assert.deepEqual(merged.basket, { apple: 1, pear: 1 });
  assert.deepEqual(merged.stamps, ["2026-12-18", "2026-12-19"]);
  assert.deepEqual(Object.keys(merged.granted), ["effort|2026-12-18|x"]);
  // Spending more than there is never shows a negative number.
  other = syncApi.absorb("rewards", syncApi.emptyDoc(), { coins: 3 }, "aaa", clock, 0);
  const spentA = syncApi.absorb("rewards", other, { coins: 0 }, "aaa", clock, 0);
  const spentB = syncApi.absorb("rewards", other, { coins: 0 }, "bbb", clock, 0);
  assert.equal(syncApi.value("rewards", syncApi.merge("rewards", spentA, spentB, clock)).coins, 0);
});

test("each baby's hearts are kept on their own when two phones each feed one", () => {
  const start = syncApi.absorb("rewards", syncApi.emptyDoc(), { fullness: 2, babyFull: { "egg-1": 3 } }, "aaa", clock, 0);
  const a = syncApi.absorb("rewards", start, { fullness: 2, babyFull: { "egg-1": 0 } }, "aaa", clock + 5, 0);
  const b = syncApi.absorb("rewards", start, { fullness: 2, babyFull: { "egg-1": 3, "egg-2": 1 } }, "bbb", clock + 9, 0);
  const both = syncApi.value("rewards", syncApi.merge("rewards", a, b, clock + 10));
  assert.deepEqual(both.babyFull, { "egg-1": 0, "egg-2": 1 }, "the restart on one phone and the food on the other both stay");
  assert.equal(both.fullness, 2, "the first friend's hearts are untouched");
  // A phone whose app was older has no babyFull yet: it must not wipe the others'.
  const late = syncApi.absorb("rewards", b, { fullness: 1 }, "ccc", clock + 20, 0);
  assert.deepEqual(syncApi.value("rewards", late).babyFull, { "egg-1": 3, "egg-2": 1 });
  assert.equal(syncApi.value("rewards", late).fullness, 1);
});

test("when nothing changed, a sync is one small read and no uploads", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 4);
  a.store.setActive(kid.id);
  a.store.addHistory({ at: "2026-12-19T01:00:00.000Z", date: "2026-12-19", area: "articulation", level: "got-it" });
  a.store.saveRewards(Object.assign(a.store.loadRewards(), { granted: { "effort|2026-12-19|a": true, "effort|2020-01-01|old": true }, stickers: ["b", "a"] }));
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});
  await a.sync.syncNow();
  await b.sync.syncNow();
  for (const dev of [a, b]) {
    const before = server.calls;
    await dev.sync.syncNow();
    assert.equal(server.calls - before, 1);
  }
});

test("a device that left and joins again does not count its coins twice", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 10);
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});
  earn(b, kid.id, 3);
  await b.sync.syncNow();
  b.sync.leave();
  assert.equal(coinsOf(b, kid.id), 13);
  const family = await b.sync.preview(code);
  await b.sync.join(code, {}, family.map((k) => k.id));
  await a.sync.syncNow();
  assert.equal(coinsOf(b, kid.id), 13);
  assert.equal(coinsOf(a, kid.id), 13);
});

// TY 2026-12-24: 「檢查每個紀錄方式是否一致」. What a child met in 認識注音, 學英文 and 學台語
// is put together from both devices, never covered by the one that saved last.
test("the same child learns on two devices: 注音、英文、台語 lists are put together", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 0);
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});

  a.store.setActive(kid.id);
  const ma = a.store.loadMeta();
  ma.englishMet = ["A", "B", "C"]; ma.englishKnown = ["A"]; ma.zhuyinKnown = ["ㄅ"]; ma.zhuyinWords = ["apple"];
  ma.taigi = { next: "animals", fruits: ["蘋果"], animals: [], family: [], numbers: [], veg: ["芋仔"], nature2: ["火"] };
  a.store.saveMeta(ma);
  b.store.setActive(kid.id);
  const mb = b.store.loadMeta();
  mb.englishMet = ["A", "D"]; mb.englishKnown = ["D"]; mb.zhuyinKnown = ["ㄆ"]; mb.zhuyinWords = ["cat"];
  mb.taigi = { next: "fruits", fruits: ["香蕉"], animals: ["狗"], family: [], numbers: [], veg: ["香菇"] };
  b.store.saveMeta(mb);

  await a.sync.syncNow();
  await b.sync.syncNow();
  await a.sync.syncNow();
  for (const dev of [a, b]) {
    dev.store.setActive(kid.id);
    const m = dev.store.loadMeta();
    assert.deepEqual(m.englishMet.slice().sort(), ["A", "B", "C", "D"]);
    assert.deepEqual(m.englishKnown.slice().sort(), ["A", "D"]);
    assert.deepEqual(m.zhuyinKnown.slice().sort(), ["ㄅ", "ㄆ"]);
    assert.deepEqual(m.zhuyinWords.slice().sort(), ["apple", "cat"]);
    assert.deepEqual(m.taigi.fruits.slice().sort(), ["蘋果", "香蕉"]);
    assert.deepEqual(m.taigi.animals, ["狗"]);
    // Every group's list, the 28 later ones too (a mixed round adds to any of them).
    assert.deepEqual(m.taigi.veg.slice().sort(), ["芋仔", "香菇"]);
    assert.deepEqual(m.taigi.nature2, ["火"]);
    assert.equal(typeof m.taigi.next, "string");
  }
});

test("two devices: when a word was last asked is the later time of the two, word by word", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 0);
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});
  a.store.setActive(kid.id);
  a.store.saveMeta(Object.assign(a.store.loadMeta(), { played: { taigi: { 弓蕉: 100, 檨仔: 300 }, game: { 湯: 5 } } }));
  b.store.setActive(kid.id);
  b.store.saveMeta(Object.assign(b.store.loadMeta(), { played: { taigi: { 弓蕉: 200, 檨仔: 250 }, zhuyin: { ㄅ: 7 } } }));
  await a.sync.syncNow();
  await b.sync.syncNow();
  await a.sync.syncNow();
  for (const dev of [a, b]) {
    dev.store.setActive(kid.id);
    assert.deepEqual(dev.store.loadMeta().played, { taigi: { 弓蕉: 200, 檨仔: 300 }, game: { 湯: 5 }, zhuyin: { ㄅ: 7 } });
  }
  const calls = server.calls;
  await a.sync.syncNow();
  assert.equal(server.calls, calls + 1, "nothing left to send: one small read");
});

test("reading the settings keeps every unit's record, 學台語's too", () => {
  const store = createStore(memoryBox());
  store.ensureProfiles();
  const kid = store.addProfile("小明", "🍊");
  store.setActive(kid.id);
  const meta = store.loadMeta();
  meta.taigi = { next: "animals", fruits: ["蘋果"] };
  store.saveMeta(meta);
  assert.deepEqual(store.loadMeta().taigi, { next: "animals", fruits: ["蘋果"] });
  store.saveMeta(store.loadMeta());
  assert.deepEqual(store.loadMeta().taigi, { next: "animals", fruits: ["蘋果"] });
});

// The sync used to write back what it had read before it asked the server: what was earned or counted in that
// second was gone (and so were minutes of play).
test("what the child does while the network answers is kept", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 10);
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});
  earn(a, kid.id, 5);
  await a.sync.syncNow();
  earn(b, kid.id, 1);
  const real = server.fetch;
  const slow = { done: false };
  const b2 = createStore(b.box);
  b2.setActive(kid.id);
  server.fetch = null;
  const engine = syncApi.createSync({
    store: b.store, storage: b.box, crypto: globalThis.crypto, now: () => { clock += 1000; return clock; }, timers: { set: () => 0, clear: () => {} },
    fetch: async (url, opts) => {
      if (/push/.test(url) && JSON.parse(opts.body).p_doc_key.endsWith("rewards") && !slow.done) { slow.done = true; earn(b, kid.id, 2); }
      return real(url, opts);
    },
  });
  await engine.syncNow();
  assert.ok(slow.done);
  assert.equal(coinsOf(b, kid.id), 18);
  await engine.syncNow();
  server.fetch = real;
  await a.sync.syncNow();
  assert.equal(coinsOf(a, kid.id), 18);
});

test("the play time is shared while the child is in a unit, and sent in the moment the app is closed", async () => {
  const server = fakeServer();
  const a = device(server);
  const kid = addKid(a, "小明", 10);
  const code = await a.sync.create();
  const b = device(server);
  await b.sync.join(code, {});
  a.busy = true;
  b.busy = true;
  const day = new Date(clock + 8 * 3600000).toISOString().slice(0, 10);
  const mine = (sec, at) => ({ day, sec, spans: [[clock / 1000 - sec, clock / 1000]], at: at || 0, rest: { until: 0, len: 10, cut: 0, bye: "" } });
  a.sync.sharePlay(kid.id, mine(600));
  await a.sync.syncNow();
  await b.sync.syncNow();
  const seen = () => Object.values((b.sync.playOf(kid.id).secs || {})[day] || {});
  assert.deepEqual(seen(), [600]);
  // Ten seconds more are not worth a message of their own; they wait for the minute, or for the end.
  a.sync.sharePlay(kid.id, mine(610));
  await new Promise((resolve) => setTimeout(resolve, 30));
  const calls = server.calls;
  a.sync.partWith(kid.id);
  assert.equal(server.calls, calls + 1, "asked at once, without waiting for anything");
  await b.sync.syncNow();
  assert.deepEqual(seen(), [610]);
  // A rest goes out at once.
  a.sync.sharePlay(kid.id, mine(610, clock));
  await new Promise((resolve) => setTimeout(resolve, 30));
  await b.sync.syncNow();
  assert.ok(b.sync.playOf(kid.id).rest);
  assert.ok(!Object.values(server.rows).some((row) => row.blob.includes(day)), "encrypted like the rest");
  // Cleared on one device: gone on both. Deleted: nothing is left on the other.
  a.busy = false;
  b.busy = false;
  a.store.setActive(kid.id);
  a.store.clearAll();
  await a.sync.syncNow();
  await b.sync.syncNow();
  assert.deepEqual(seen(), []);
  a.store.deleteProfile(kid.id);
  await a.sync.syncNow();
  await b.sync.syncNow();
  assert.equal(b.box.getItem(`bobo.sync.v1.doc.p.${kid.id}.play`), null);
});

test("a browser that refuses to send while it closes still shares the time, and the rest of the sync goes on", async () => {
  const server = fakeServer();
  const real = server.fetch;
  server.fetch = async (url, opts) => { if (opts.keepalive) throw new TypeError("not allowed"); return real(url, opts); };
  const a = device(server);
  const kid = addKid(a, "小明", 10);
  await a.sync.create();
  const day = new Date(clock + 8 * 3600000).toISOString().slice(0, 10);
  a.sync.sharePlay(kid.id, { day, sec: 60, spans: [[clock / 1000 - 60, clock / 1000]], at: 0, rest: {} });
  await new Promise((resolve) => setTimeout(resolve, 30));
  a.sync.partWith(kid.id);
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(Object.values(server.rows).filter((row) => row.doc_key.endsWith(".play")).length, 1);
  assert.equal(await a.sync.syncNow(), true);
  assert.equal(a.sync.status().lastError, "");
});
