// The solid things of 學數學 that turn in the explanations (TY, 2026-12-28: 「這種立體題的說明要有動畫」, 「這題也是」):
// what is seen when the turn is over is the right card, for everything a question can show.
const test = require("node:test");
const assert = require("node:assert/strict");
const turning = require("../js/math-turn-art.js");
const art = require("../js/math-hands-art.js");
const wide = require("../js/math-hands.js");
const logic = require("../js/logic.js");
const show = require("../js/math-show.js");

const PILES = logic.piles().filter(({ heights }) => heights.every((row) => row.every((h) => h > 0)));
const SIDES = ["left", "right"];
const within = (points, [x, y]) => points.reduce((inside, [x1, y1], i) => {
  const [x2, y2] = points[(i + 1) % points.length];
  return (y1 > y) !== (y2 > y) && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1) ? !inside : inside;
}, false);
// The one drawn last covers the others.
const onTop = (faces, spot) => faces.filter((face) => within(face.points, spot)).pop();

test("從前面看: the pile, turned to the bear's side, is the card, square by square, for every pile and both sides", () => {
  assert.ok(PILES.length > 50);
  PILES.forEach(({ heights }) => SIDES.forEach((side) => {
    const faces = art.turnedFaces({ heights, side }, 27, true, 1, 30);
    const cols = wide.columns(heights, side);
    const card = [...art.spec({ k: "front", cols }).matchAll(/<rect [^>]*fill="(#\w+)"/g)].map((m) => m[1]);
    let n = 0;
    for (let i = -1; i <= cols.length; i += 1) {
      for (let z = 0; z <= logic.HIGH; z += 1) {
        const seen = onTop(faces, [(i - cols.length / 2 + 0.5) * 30 + 0.3, -(z + 0.5) * 30 + 0.3]);
        const there = i >= 0 && i < cols.length && z < cols[i];
        assert.equal(Boolean(seen), there, `${JSON.stringify(heights)} ${side} ${i} ${z}`);
        if (!there) continue;
        // The whole square of one block, in the colour it has on the card.
        assert.equal(seen.fill, card[n], `${JSON.stringify(heights)} ${side}`);
        assert.equal(seen.name, side);
        assert.deepEqual([0, 1].map((k) => Math.round(Math.max(...seen.points.map((p) => p[k])) - Math.min(...seen.points.map((p) => p[k])))), [30, 30]);
        n += 1;
      }
    }
    assert.equal(n, card.length);
  }));
});

test("從前面看: nothing shines through while it turns", () => {
  // What is really nearest at a spot: the side whose plane is met first by the look into the picture.
  const nearest = (face, spot, go, side) => {
    const round = ((45 + (side === "left" ? -45 : 45) * go) * Math.PI) / 180;
    const down = ((30 * (1 - go)) * Math.PI) / 180;
    const near = ([x, y, z]) => (x * Math.sin(round) + y * Math.cos(round)) * Math.cos(down) + z * Math.sin(down);
    // From three corners to anywhere on the side.
    const [a, b, , d] = face.points;
    const [u, v, w] = [[b[0] - a[0], b[1] - a[1]], [d[0] - a[0], d[1] - a[1]], [spot[0] - a[0], spot[1] - a[1]]];
    const whole = u[0] * v[1] - u[1] * v[0];
    const [s, t] = [(w[0] * v[1] - w[1] * v[0]) / whole, (u[0] * w[1] - u[1] * w[0]) / whole];
    const [na, nb, nd] = [face.corners[0], face.corners[1], face.corners[3]].map(near);
    return na + s * (nb - na) + t * (nd - na);
  };
  PILES.filter((_, i) => i % 2 === 0).forEach(({ heights }) => SIDES.forEach((side) => [0, 0.3, 0.7, 0.93].forEach((go) => {
    const faces = art.turnedFaces({ heights, side }, 27, true, go, 30);
    for (let x = -80; x <= 80; x += 11.3) {
      for (let y = -118; y <= 40; y += 10.7) {
        const here = faces.filter((face) => within(face.points, [x, y]));
        if (here.length < 2) continue;
        const last = nearest(here[here.length - 1], [x, y], go, side);
        assert.ok(here.every((face) => nearest(face, [x, y], go, side) <= last + 0.02), `${JSON.stringify(heights)} ${side} ${go}`);
      }
    }
  })));
});

test("從前面看: the explanation begins with the pile of the question and ends with it beside the card", () => {
  const step = { type: "front", key: "front", heights: [[3, 1], [2, 1], [1, 1]], side: "left", options: [{ k: "front", cols: [3, 2, 1] }, { k: "front", cols: [1, 2, 3] }], right: "0" };
  const says = { answer: ["a"], show: [] };
  assert.deepEqual([show.last(step, says).go, show.last(step, says).ok], [1, true]);
  const first = art.scene(step, {});
  const end = art.scene(step, show.last(step, says));
  assert.equal((first.match(/<rect/g) || []).length, 0, "the card is not there before the turn is over");
  assert.equal((end.match(/<rect/g) || []).length, 1 + 6);
});

test("誰拍的照片: seen from where that one stands, the thing is the photo, for every thing, turn and place", () => {
  const { eyeFrom, VIEW_SPIN } = turning;
  // Its front comes to the one who looks (front), goes away (back), or points to the right or left hand.
  const seen = Object.fromEntries(Object.keys(VIEW_SPIN).map((view) => [view, eyeFrom(VIEW_SPIN[view], 90)([1, 0, 0]).map((v) => Math.round(v) + 0)]));
  assert.deepEqual(seen, { front: [0, 0, 1], back: [0, 0, -1], sideR: [1, 0, 0], sideL: [-1, 0, 0] });
  const names = ["bear", "cat", "dog", "rabbit"];
  const photos = new Set();
  wide.PHOTO_THINGS.forEach((thing) => [0, 1, 2, 3].forEach((turn) => [0, 1, 2, 3].forEach((place) => {
    const view = wide.viewFrom(turn, place);
    const spots = names.map((who, i) => ({ who, place: i, view: wide.viewFrom(turn, i) }));
    const step = { type: "photo", key: "photo", thing, turn, spots, view, it: names[place], options: names.map((who) => logic.pic(who)), right: String(place) };
    const photo = turning.seenFrom(thing, view);
    photos.add(photo);
    const times = (svg) => svg.split(photo).length - 1;
    const end = art.scene(step, show.last(step, { answer: ["a", "b"], show: [] }));
    assert.equal(times(art.board(step)), 1, "in the question only the photo shows it like that");
    assert.equal(times(end), 2, `${thing} turned ${turn} from ${place}: the turned thing is the photo`);
    assert.ok(art.board(step).includes(turning.thing(thing, turn * 90, 0)), "the question shows it from above");
    // Only the one who took it is left, in front.
    assert.deepEqual([...end.matchAll(/zhuyin\/(\w+)\.webp/g)].map((m) => m[1]), [names[place]]);
  })));
  assert.equal(photos.size, 16);
});

test("立體形狀: head over heels once, and as before; on the way other sides are seen", () => {
  ["cylinder", "cone", "box", "ball"].forEach((form) => {
    const at = (over) => turning.form(form, "blue", over);
    assert.equal(at(1), at(0));
    assert.equal(new Set([0, 0.2, 0.45, 0.7].map(at)).size, 4, form);
    assert.ok(![0, 0.13, 0.25, 0.5, 0.75, 1].map(at).join("").match(/NaN|undefined|Infinity/));
  });
});

test("nothing of the drawings is broken at any turn and tilt", () => {
  turning.THINGS.forEach((thing) => {
    for (let spin = 0; spin < 360; spin += 23) for (let tilt = 0; tilt <= 90; tilt += 15) assert.ok(!/NaN|undefined|Infinity/.test(turning.stood(thing, spin, tilt, 1)), `${thing} ${spin} ${tilt}`);
  });
  assert.deepEqual(turning.THINGS.slice().sort(), wide.PHOTO_THINGS.slice().sort());
});
