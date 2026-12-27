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
  const PAINTED = { home: "room", yard: "yard", beach: "beach", forest: "forest", snow: "snow", sea: "sea", space: "space", candy: "candy", fair: "fair", castle: "castle", hatch: "hatch" };

  function src(place, shape) {
    return `img/places/${PAINTED[place] || "room"}-${shape === "tall" ? "tall" : "wide"}.webp`;
  }

  function painting(place, shape) {
    return `<img class="place-bg" src="${src(place, shape)}" alt="" aria-hidden="true" draggable="false">`;
  }

  // What moves slowly in a place: [class, how many]. Only on the home page and on the whole screen.
  const MOVES = {
    home: ["mote", 5], yard: ["mote", 5], beach: ["", 0], forest: ["mote", 7], snow: ["flake", 12], sea: ["bubble", 7],
    space: ["twinkle", 8], candy: ["mote", 6], fair: ["mote", 6], castle: ["mote", 6], hatch: ["mote", 5],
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

  return { PAINTED, src, painting, motion, pickSeat };
});
