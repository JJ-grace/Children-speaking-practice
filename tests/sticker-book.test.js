// 貼紙本 (TY, 2026-12-22): 貼紙太少、一下就集滿、集滿不知道能做什麼 → 「貼到圖上」.
const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const book = require("../js/sticker-book.js");
const art = require("../js/sticker-art.js");

const empty = () => ({ stickers: [], stuck: [], shiny: [], shinyStuck: [], stickerPages: [], coins: 0 });

test("ten pictures with six places each; the 20 old stickers keep their ids", () => {
  assert.equal(data.stickerPages.length, 10);
  data.stickerPages.forEach((page) => {
    assert.equal(page.spots.length, 6, page.id);
    assert.ok(art.scene(page.id).startsWith("<svg"), `${page.id} has a picture`);
    page.spots.forEach((spot) => {
      assert.ok(spot.x >= 8 && spot.x <= 92 && spot.y >= 8 && spot.y <= 92, `${spot.id} stays inside the picture`);
    });
  });
  assert.equal(new Set(data.stickers.map((s) => s.id)).size, 60);
  ["apple", "pineapple", "banana", "melon", "cat", "fish", "tiger", "bird", "star", "moon", "sun", "rainbow",
    "balloon", "bike", "taxi", "bus", "flower", "leaf", "cookie", "music"].forEach((id) => assert.ok(data.stickersById[id], id));
});

test("places on one page do not cover each other", () => {
  data.stickerPages.forEach((page) => {
    page.spots.forEach((a, i) => page.spots.slice(i + 1).forEach((b) => {
      // a place is 17% of the width wide; the picture is 4:3, so y counts 3/4 as much
      const d = Math.hypot(a.x - b.x, (a.y - b.y) * 0.75);
      assert.ok(d >= 17, `${page.id}: ${a.id} and ${b.id} overlap (${d.toFixed(1)})`);
    }));
  });
});

test("a sticker waits until it is stuck; a full page pays once and opens the next page", () => {
  let r = empty();
  assert.equal(book.pageOpen(data, r, 1), false);
  for (let i = 0; i < 6; i += 1) r = book.earn(data, r, `k${i}`).rewards;
  assert.equal(book.waitingCount(data, r), 6);
  let last;
  for (let i = 0; i < 6; i += 1) { last = book.stick(data, r); r = last.rewards; }
  assert.equal(last.pageDone.id, "fruit");
  assert.equal(book.waitingCount(data, r), 0);
  assert.equal(book.pageOpen(data, r, 1), true);
  assert.equal(book.startPage(data, r), 1);
  assert.deepEqual(r.stickerPages, ["fruit"]);
});

test("about ten days to fill the book at six or seven a day, then shiny copies, never nothing for a long while", () => {
  let r = empty();
  let pages = 0;
  let day = 0;
  while (r.stuck.length < 60) {
    day += 1;
    for (let i = 0; i < 6; i += 1) {
      r = book.earn(data, r, `d${day}-${i}`).rewards;
      const got = book.stick(data, r);
      r = got.rewards;
      if (got.pageDone) pages += 1;
    }
  }
  assert.equal(day, 10);
  assert.equal(pages, 10);
  const next = book.earn(data, r, "after");
  assert.equal(next.shiny, true);
  assert.ok(next.sticker);
  assert.equal(book.waiting(data, next.rewards).shiny, true);
  // shiny copies never repeat until all 60 have one
  let s = next.rewards;
  for (let i = 0; i < 59; i += 1) s = book.earn(data, s, `x${i}`).rewards;
  assert.equal(new Set(s.shiny).size, 60);
  assert.equal(book.earn(data, s, "end").sticker, null);
});

test("stickers earned before the 貼紙本 count as already stuck, so nothing piles up", () => {
  const { createStore } = require("../js/store.js");
  const load = (raw) => {
    const bag = { "bobo.rewards.v1": JSON.stringify(raw) };
    const box = {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(bag, k) ? bag[k] : null),
      setItem: (k, v) => { bag[k] = String(v); },
      removeItem: (k) => { delete bag[k]; },
    };
    const store = createStore(box);
    const profiles = store.ensureProfiles();
    store.setActive(profiles.profiles[0].id);
    return store.loadRewards();
  };
  const old = load({ stickers: ["apple", "cat", "star"] });
  assert.deepEqual(old.stuck, ["apple", "cat", "star"]);
  assert.equal(book.waitingCount(data, old), 0);
  const fresh = load({ stickers: ["apple"], stuck: [] });
  assert.equal(book.waitingCount(data, fresh), 1);
});
