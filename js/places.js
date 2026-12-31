(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.places = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The painted backgrounds of the pets' places (scripts/place_art.py), and who stands on the home page.
  //
  // Each place has two paintings in img/places: "wide" for the picture on the home page, the shop and the
  // feeding page, "tall" for the whole screen. The 房間 is see-through above its wall panel, so the wallpaper
  // the child bought shows behind it.
  const PAINTED = { home: "room", yard: "yard", beach: "beach", forest: "forest", snow: "snow", sea: "sea", space: "space", candy: "candy", fair: "fair", castle: "castle", valley: "valley", market: "market", hatch: "hatch" };

  function src(place, shape) {
    return `img/places/${PAINTED[place] || "room"}-${shape === "tall" ? "tall" : "wide"}.webp`;
  }

  function painting(place, shape) {
    return `<img class="place-bg" src="${src(place, shape)}" alt="" aria-hidden="true" draggable="false">`;
  }

  // What moves slowly in a place: [class, how many]. Only on the home page and on the whole screen.
  const MOVES = {
    home: ["mote", 5], yard: ["mote", 5], beach: ["", 0], forest: ["mote", 7], snow: ["flake", 8], sea: ["bubble", 7],
    space: ["twinkle", 8], candy: ["mote", 6], fair: ["mote", 6], castle: ["mote", 6], valley: ["mote", 6], market: ["mote", 7], hatch: ["mote", 5],
  };

  // The same spots each time (not random), so the picture does not change when the page is drawn again.
  function motion(place) {
    const [kind, count] = MOVES[place] || ["", 0];
    let out = "";
    for (let i = 0; i < count; i += 1) {
      const x = (7 + i * 61.8) % 96;
      const y = (12 + i * 38.2) % 62;
      out += `<i class="${kind}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;animation-delay:-${(i * 2.3 % 11).toFixed(1)}s"></i>`;
    }
    const part = (name) => `<img class="mv-${name}" src="img/places/${name}.webp" alt="" draggable="false">`;
    if (place === "beach") out = part("cloud1") + part("cloud2") + part("foam1") + part("foam0");
    if (place === "yard" || place === "fair") out += part("cloud2");
    return out ? `<span class="place-moves" aria-hidden="true">${out}</span>` : "";
  }

  // Who stands on the home page. TY, 2026-12-28: 「我以為每次回首頁會隨機出現目前的」: each time the child comes
  // back, one of the pets this child has, by chance, never the same one twice when there are more. One that
  // just came out of its egg goes first.
  //   seats   [{ egg: "" for the first friend, … }] every pet; last, fresh: an egg or null
  function pickSeat(seats, last, fresh, rng) {
    if (!seats.length) return null;
    const born = fresh == null ? null : seats.find((seat) => seat.egg === fresh);
    if (born) return born;
    const others = seats.filter((seat) => seat.egg !== last);
    const from = others.length ? others : seats;
    const roll = typeof rng === "function" ? rng() : Math.random();
    return from[Math.min(from.length - 1, Math.floor(roll * from.length))];
  }

  // Where the pets of one place stand on the whole screen, the front row last: [middle in %, bottom in %, width
  // in %] of the ground (.place-world). Five live in a place, and a visitor or two may be there.
  const SPOTS = {
    1: [[50, 13, 58]],
    2: [[27, 20, 47], [72, 9, 47]],
    3: [[24, 27, 40], [76, 27, 40], [50, 4, 46]],
    4: [[27, 29, 37], [74, 29, 37], [25, 4, 42], [75, 4, 42]],
    5: [[18, 31, 32], [50, 34, 32], [82, 31, 32], [28, 4, 43], [73, 4, 43]],
    6: [[18, 31, 32], [50, 34, 32], [82, 31, 32], [18, 5, 34], [50, 2, 34], [82, 5, 34]],
    7: [[18, 34, 28], [50, 37, 28], [82, 34, 28], [32, 18, 29], [68, 18, 29], [24, 1, 32], [76, 1, 32]],
    8: [[18, 35, 28], [50, 37, 28], [82, 35, 28], [18, 18, 28], [50, 19, 28], [82, 18, 28], [30, 0, 31], [70, 0, 31]],
  };
  const MOST = 8;
  const spots = (n) => SPOTS[Math.max(1, Math.min(MOST, n))];

  return { PAINTED, src, painting, motion, pickSeat, MOST, spots };
});
