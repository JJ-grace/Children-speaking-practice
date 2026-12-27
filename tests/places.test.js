// Who stands on the home page, and the paintings of the places (TY, 2026-12-28: 「我以為每次回首頁會隨機出現目前的」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const places = require("../js/places.js");
const { ROOMS } = require("../js/capsule.js");
const file = (rel) => path.join(__dirname, "..", rel);
const src = fs.readFileSync(file("js/app.js"), "utf8");

const seats = ["", "egg-1", "egg-2", "egg-3"].map((egg) => ({ egg }));

test("one of the pets by chance, never the same one twice in a row, each about as often", () => {
  let last = null;
  const seen = {};
  for (let i = 0; i < 4000; i += 1) {
    const now = places.pickSeat(seats, last, null, Math.random).egg;
    assert.notEqual(now, last);
    seen[now] = (seen[now] || 0) + 1;
    last = now;
  }
  for (const seat of seats) assert.ok(seen[seat.egg] > 850 && seen[seat.egg] < 1150, `${seat.egg || "the first friend"}: ${seen[seat.egg]}`);
});

test("a child with one pet always sees that one; a new baby comes first", () => {
  assert.equal(places.pickSeat(seats.slice(0, 1), "", null, () => 0.99).egg, "");
  assert.equal(places.pickSeat(seats, "", "egg-3", () => 0).egg, "egg-3");
  assert.notEqual(places.pickSeat(seats, "egg-3", "egg-9", () => 0.99).egg, "egg-3", "an egg that is not there is passed over");
  assert.equal(places.pickSeat([], null, null, () => 0), null);
  assert.ok(places.pickSeat(seats, null, null, () => 1), "a roll of 1 stays in the list");
});

test("it stays while the child looks at the home page and is picked again on the way back", () => {
  assert.match(src, /if \(S\.route !== "home"\) \{ S\.peek = false; S\.seat = null; \}/);
  assert.match(src, /if \(!homeSeat\(\)\) S\.seat = nextSeat\(\);/);
  assert.match(src, /S\.seat = S\.lastSeat = S\.freshEgg = null;/, "another child starts afresh");
});

test("every place and the 孵蛋房間 has a wide and a tall painting, small enough for a phone", () => {
  let sum = 0;
  for (const id of ROOMS.map((room) => room.id).concat("hatch")) {
    for (const shape of ["wide", "tall"]) {
      const size = fs.statSync(file(places.src(id, shape))).size;
      assert.ok(size > 5000 && size < 60000, `${id} ${shape}: ${size}`);
      sum += size;
    }
    for (const [, img] of places.motion(id).matchAll(/src="([^"]+)"/g)) assert.ok(fs.existsSync(file(img)), img);
  }
  assert.ok(sum < 600000, `all together ${sum}`);
  assert.equal(places.motion("snow"), places.motion("snow"), "the snow does not jump when the page is drawn again");
  for (const [, img] of src.matchAll(/src="(img\/places\/[^"$]+)"/g)) assert.ok(fs.existsSync(file(img)), img);
});

test("a place that fills the screen stays when another phone of the family goes somewhere else", () => {
  const here = src.slice(src.indexOf("  function here() {"), src.indexOf("  function goPlace("));
  assert.match(here, /if \(S\.route === "place" && placeOpen\(S\.at\)\) return S\.at;/);
  assert.match(src, /S\.at = id;\s*S\.route = "place";/);
});
