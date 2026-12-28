(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mapArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The map of 全部的家: the land, and where each place is on it (in % of the picture). art: drawings of
  // js/furniture-art.js, the big one first. The 房間 and the 孵蛋房間 have icons of their own (js/app.js).
  const SPOTS = [
    { id: "space", x: 70, y: 10.5, art: ["rocket", "planet"] },
    { id: "snow", x: 22, y: 29, art: ["igloo", "snowman"] },
    { id: "castle", x: 78, y: 31.5, art: ["castle"] },
    { id: "forest", x: 16, y: 50, art: ["pine", "tree"] },
    { id: "candy", x: 50, y: 51.5, art: ["cakehouse"] },
    { id: "fair", x: 84, y: 50.5, art: ["ferris"] },
    { id: "yard", x: 17, y: 70.5, art: ["appletree", "sunflower"] },
    { id: "home", x: 50, y: 69.5 },
    { id: "hatch", x: 83, y: 69.5 },
    { id: "beach", x: 24, y: 90, art: ["parasol", "sandcastle"] },
    { id: "sea", x: 77, y: 91, art: ["seacastle", "fish"] },
  ];

  // Night sky on top, a snow mountain and the castle's hill, meadows, sand and sea below. Drawn for the
  // size of the screen, so circles stay round.
  function land(width, height) {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const X = (p) => Math.round((w * p) / 10) / 10;
    const Y = (p) => Math.round((h * p) / 10) / 10;
    const wave = (y, a, n, color) => `<path d="M0 ${Y(y)}${`q${w / n / 2} ${-a} ${w / n} 0`.repeat(n)}V${h}H0Z" fill="${color}"/>`;
    const STARS = [[8, 5, 2.6], [20, 11, 1.8], [33, 4, 2], [45, 12, 1.6], [72, 13, 1.8], [88, 18, 2], [14, 17, 1.6], [60, 3, 2]];
    return `<svg class="map-bg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs><linearGradient id="map-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#343d78"/><stop offset=".16" stop-color="#6d7dc0"/><stop offset=".3" stop-color="#cfe6fa"/><stop offset=".5" stop-color="#e6f3fd"/></linearGradient>
      <linearGradient id="map-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ea"/><stop offset="1" stop-color="#4d9fce"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#map-sky)"/>
      ${STARS.map(([x, y, r]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${r}" fill="#fff4c4"/>`).join("")}
      <g fill="#fff" opacity=".9" transform="translate(${X(50)} ${Y(25)}) scale(${w / 380})"><ellipse rx="30" ry="9"/><circle cx="-11" cy="-5" r="11"/><circle cx="10" cy="-8" r="13"/></g>
      <path d="M${X(-8)} ${Y(56)}L${X(18)} ${Y(20)}Q${X(22)} ${Y(17)} ${X(26)} ${Y(20)}L${X(56)} ${Y(56)}Z" fill="#c4d6ea" stroke="#9db4cd" stroke-width="2"/>
      <path d="M${X(4)} ${Y(39.5)}L${X(18)} ${Y(20)}Q${X(22)} ${Y(17)} ${X(26)} ${Y(20)}L${X(43)} ${Y(40)}L${X(36)} ${Y(37)}L${X(30)} ${Y(41)}L${X(22)} ${Y(37)}L${X(14)} ${Y(41)}Z" fill="#fff"/>
      <path d="M${X(48)} ${Y(56)}Q${X(56)} ${Y(33)} ${X(78)} ${Y(34)}Q${X(98)} ${Y(33)} ${X(110)} ${Y(56)}Z" fill="#cbbbe8" stroke="#a694cc" stroke-width="2"/>
      ${wave(46, 14, 3, "#bfe0a4")}
      <path d="M0 ${Y(43)}Q${X(16)} ${Y(38)} ${X(34)} ${Y(45)}Q${X(40)} ${Y(56)} ${X(20)} ${Y(61)}L0 ${Y(62)}Z" fill="#93c77f"/>
      <ellipse cx="${X(50)}" cy="${Y(56)}" rx="${X(17)}" ry="${Y(6)}" fill="#ffd6e4"/><ellipse cx="${X(85)}" cy="${Y(56)}" rx="${X(18)}" ry="${Y(6.5)}" fill="#ffe7a8"/>
      ${wave(65, 10, 2, "#cdeab0")}
      <path d="M0 ${Y(82)}Q${X(30)} ${Y(77)} ${X(56)} ${Y(83)}Q${X(66)} ${Y(92)} ${X(50)} ${h}H0Z" fill="#f7e1a8" stroke="#e6c67c" stroke-width="2"/>
      <path d="M${X(52)} ${Y(82)}Q${X(76)} ${Y(77)} ${w} ${Y(81)}V${h}H${X(47)}Q${X(64)} ${Y(92)} ${X(52)} ${Y(82)}Z" fill="url(#map-sea)"/>
      <path d="M${X(53)} ${Y(82.5)}Q${X(76)} ${Y(77.5)} ${w} ${Y(81.5)}" fill="none" stroke="#fff" stroke-width="4"/>
    </svg>`;
  }

  return { SPOTS, land };
});
