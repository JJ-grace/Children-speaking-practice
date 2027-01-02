(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./stack-zoo.js") : root.BOBO.stackZoo);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.taigiMarketArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (zoo) {
  // The drawings of 夜市小老闆 (js/taigi-market.js), as in the sketches TY said yes to on 2027-01-02. What stands behind the
  // stall is placed in parts of the board, WIDE by HIGH, which lies at the foot of the picture; at the end the picture grows
  // upwards by MORE. css/market.css moves it. The street is the 夜市 of the pets' rooms.
  const { INK, E, P } = zoo;
  const WIDE = 340;
  const HIGH = 330;
  const MORE = 96;
  const COUNTER = 236; // its top: a customer stands behind it
  const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");
  const part = (v, of) => `${Math.round((v / of) * 10000) / 100}%`;
  const spot = (x, y, w, h) => `left:${part(x, WIDE)};top:${part(y, HIGH)};width:${part(w, WIDE)};height:${part(h, HIGH)}`;
  const svg = (box, inner, cls) => `<svg${cls ? ` class="${cls}"` : ""} viewBox="${box}" aria-hidden="true" focusable="false">${inner}</svg>`;
  const star = (x, y, r, c) => `<path transform="translate(${x} ${y}) scale(${r})" d="M0-1L.3-.3 1 0 .3.3 0 1-.3.3-1 0-.3-.3Z" fill="${c}"/>`;

  const STREET = (WIDE * 1.02 * 1760) / 804;
  const back = svg(`0 ${-MORE} ${WIDE} ${HIGH + MORE}`, `<defs><linearGradient id="mk-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4388"/><stop offset=".72" stop-color="#8d5d9f"/><stop offset="1" stop-color="#c47a9c" stop-opacity="0"/></linearGradient></defs>`
    + `<rect y="${-MORE}" width="${WIDE}" height="${HIGH + MORE}" fill="#4a4388"/><image href="img/places/market-tall.webp" x="-3" y="-250" width="${WIDE * 1.02}" height="${STREET.toFixed(1)}"/><rect y="${-MORE}" width="${WIDE}" height="270" fill="url(#mk-night)"/>`
    + many(20, (i) => star(((i * 0.618) % 1) * WIDE, -70 + ((i * 0.37) % 1) * 190, 2 + (i % 3), "#ffe9b0")), "mk-back");

  // ---------- lanterns ----------
  const line = (d, color, w) => P(d, "none", `stroke="${color}" stroke-width="${w}" stroke-linecap="round"`);
  const LAMP = "M-22 18C-22 2-10-1 0-1S22 2 22 18 10 37 0 37-22 34-22 18Z";
  const cap = (y, fill) => `<rect x="-11" y="${y}" width="22" height="7" rx="2.5" fill="${fill}" stroke="${INK}" stroke-width="3"/>`;
  const lit = (on) => { const [body, rib, gold] = on ? ["#ff7a5c", "#ffc36b", "#ffd166"] : ["#8d86a8", "#a8a2bf", "#b9b3cc"]; return `<path d="M0-12V0" stroke="${INK}" stroke-width="3"/>${P(LAMP, body, `stroke="${INK}" stroke-width="3.6"`)}${line("M-9 1Q-15 18-9 35M9 1Q15 18 9 35", rib, 3)}${cap(-5, gold)}${cap(34, gold)}${line("M0 41v12", body, 4)}${on ? '<circle cy="18" r="8" fill="#fff3c4" opacity=".9"/>' : ""}`; };
  const drop = (x) => 14 * (1 - ((x - 170) / 170) ** 2);
  // on: how many are lit, from the left.
  const lamps = (on) => `<div class="mk-lamps" role="img" aria-label="亮了 ${on} 盞燈籠，共 5 盞">${svg(`0 0 ${WIDE} 84`, `<path d="M-4 8Q170 40 344 8" fill="none" stroke="${INK}" stroke-width="3"/>${many(5, (i) => { const x = 34 + 68 * i; return `<g transform="translate(${x} ${(22 + drop(x)).toFixed(1)}) scale(.82)"><g class="mk-lamp${i < on ? " on" : ""}"><circle class="mk-glow" cy="18" r="40" fill="#ffd98a"/><g class="mk-dark">${lit(false)}</g><g class="mk-lit">${lit(true)}</g></g></g>`; })}`)}</div>`;

  // ---------- the stall ----------
  const counter = svg(`0 0 ${WIDE} ${HIGH - COUNTER + 4}`, `<rect x="-6" y="24" width="${WIDE + 12}" height="90" fill="#fffaf0" stroke="${INK}" stroke-width="4"/>${many(6, (i) => `<path d="M${(i * WIDE) / 5.5} 26h${WIDE / 11}v72h${-WIDE / 11}Z" fill="#f47b78"/>`)}<rect x="-6" y="4" width="${WIDE + 12}" height="26" rx="7" fill="#e3b280" stroke="${INK}" stroke-width="4"/>${line(`M8 13H130M178 17H324`, "#c9935f", 3)}`, "mk-counter");
  const RING = 54;
  const plateWide = (n) => n * (RING + 8) + 30;
  const plateX = (n) => (n === 1 ? 216 : n === 2 ? 226 : 228); // its middle
  const plate = (n) => { const w = plateWide(n); return `<span class="mk-plate" style="${spot(plateX(n) - w / 2 - 8, COUNTER - 14, w + 16, 46)}">${svg(`0 0 ${w + 16} 46`, E(w / 2 + 8, 26, w / 2 + 5, 15, "#c98d5a") + E(w / 2 + 8, 19, w / 2 + 5, 14, "#f0cd9d"))}</span>`; };
  // Where the i-th of n things lies, as style.
  const place = (n, i) => { const x = plateX(n) + (i - (n - 1) / 2) * (RING + 8); return spot(x - RING / 2, COUNTER - RING + 12, RING, RING); };

  // The order, one speaker for each thing wanted, at the customer's mouth. Gives [place, drawing].
  const SPEAKER = `<path d="M6 18h9l12-10v32L15 30H6Z" fill="#8fd0b5" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M33 16q6 8 0 16M38 10q11 14 0 28" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  const CARD = 'fill="#fff" stroke="#e6d6c1" stroke-width="3"';
  const bubble = (n) => {
    const w = 46 * n + 8 * (n - 1) + 14;
    const plus = many(n - 1, (i) => `<path d="M${50.5 + 54 * i} 28h9m-4.5-4.5v9" fill="none" stroke="#b9a48f" stroke-width="3" stroke-linecap="round"/>`);
    return [spot(n === 1 ? 190 : 334 - w - 12, 96, w + 14, 58), svg(`-12 0 ${w + 14} 58`, `<rect x="1.5" y="1.5" width="${w - 3}" height="52" rx="22" ${CARD}/><path d="M3 20L-10 28 3 36Z" fill="#fff"/>${plus}${many(n, (i) => `<g transform="translate(${8 + 54 * i} 8) scale(.84)"><g class="mk-speak">${SPEAKER}</g></g>`)}`)];
  };
  // What was served, for the grown-up beside the child: [台語, small] for each.
  const tags = (list) => {
    const big = list.length > 1 ? 18 : 23;
    const size = (t, px) => [...t].reduce((sum, c) => sum + (c.charCodeAt(0) > 0x2e80 ? 1 : 0.56), 0) * px;
    const cards = list.map(([a, b]) => ({ a, b, w: Math.max(size(a, big), size(b, big * 0.74)) + 18 }));
    const high = big * 2 + 14;
    const rows = [[]];
    cards.forEach((card) => { const line = rows[rows.length - 1]; if (line.length && line.concat(card).reduce((sum, one) => sum + one.w + 5, 0) > 188) rows.push([card]); else line.push(card); });
    const inner = rows.map((line, r) => { let x = 97 - line.reduce((sum, one) => sum + one.w + 5, -5) / 2; return line.map(({ a, b, w }) => { const at = x; x += w + 5; return `<g transform="translate(${at.toFixed(1)} ${r * (high + 5) + 2})"><rect width="${w.toFixed(1)}" height="${high}" rx="13" ${CARD}/><text x="${(w / 2).toFixed(1)}" y="${big * 1.08 + 2}" text-anchor="middle" font-size="${big}" fill="#4a3a2e">${a}</text><text x="${(w / 2).toFixed(1)}" y="${(big * 2 + 3).toFixed(1)}" text-anchor="middle" font-size="${big * 0.74}" fill="#3b82c4">${b}</text></g>`; }).join(""); }).join("");
    return `<span class="mk-tags" style="${spot(142, 92, 194, 130)}">${list.length ? svg("0 0 194 130", inner) : ""}</span>`;
  };
  const bell = svg("0 0 60 48", '<path d="M30 6a5 5 0 0 1 5 5C45 14 50 22 50 33H10C10 22 15 14 25 11a5 5 0 0 1 5-5Z" fill="#ffd95f" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"/><rect x="5" y="34" width="50" height="8" rx="4" fill="#fff"/><path d="M4 14q-4 6-3 12M56 14q4 6 3 12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>');
  const heart = svg("-24 -4 48 40", `<path d="M0 8C-4-8-24-4-18 12-14 22 0 30 0 30S14 22 18 12C24-4 4-8 0 8Z" fill="#ff8fa8" stroke="${INK}" stroke-width="3.4"/>`);
  const note = (c) => svg("-20 -38 46 52", `${[[INK, 8, 8.5, 7], [c, 4.5, 6.5, 5]].map(([f, w, rx, ry]) => `<path d="M0 0V-26L18-31V-6" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="-5" cy="1" rx="${rx}" ry="${ry}" fill="${f}"/><ellipse cx="13" cy="-5" rx="${rx}" ry="${ry}" fill="${f}"/>`).join("")}`);
  const foam = svg("-30 -30 60 60", [[0, 0, 11], [-16, 8, 8], [15, 7, 9], [-6, -16, 7], [11, -14, 6], [22, -12, 4], [-21, -10, 5]].map(([x, y, r]) => E(x, y, r, r, "#e6f7fc", 0, 'stroke="#6fb9dd" stroke-width="3"')).join(""));
  const spark = svg("-10 -10 20 20", star(0, 0, 9, "#ffe89a"));

  // Three bursts behind everybody at the end.
  const BURSTS = [[82, -2, 34, "#ffd95f"], [252, -10, 40, "#ff9db4"], [170, 46, 26, "#8fd0f5"]];
  const fireworks = svg(`0 ${-MORE} ${WIDE} ${HIGH + MORE}`, BURSTS.map(([x, y, r, c], i) => `<g transform="translate(${x} ${y})"><g class="mk-burst b${i}">${many(12, (k) => { const a = (k / 12) * 6.283; const p = (d, t = 0) => `${(Math.cos(a + t) * r * d).toFixed(1)} ${(Math.sin(a + t) * r * d).toFixed(1)}`; const [cx, cy] = p(0.72, 0.26).split(" "); return `<path d="M${p(0.35)}L${p(1)}" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="3" fill="#fff3c4"/>`; })}</g></g>`).join(""), "mk-fire");

  // Where somebody stands: [middle, foot, size].
  const STAND = { now: [96, 250, 158], now3: [72, 250, 146], next: [304, 246, 92], off: [400, 246, 92], gone: [-110, 250, 158] };
  const END = [[68, 218, 116], [178, 210, 126], [274, 226, 114], [104, 322, 134], [244, 324, 134]];
  const stand = ([x, y, s]) => spot(x - s / 2, y - s, s, s);
  const HAND = `<svg viewBox="-20 -6 74 88" aria-hidden="true" focusable="false"><path d="M-9 8C-9-5 9-5 9 8V34Q13 27 20 30 24 32 23 37 30 31 36 37 38 40 37 44 45 41 48 49 52 62 44 76 40 82 34 82H8Q0 82-5 74L-17 54C-21 45-10 40-5 47L-9 50Z" fill="#ffe0c2" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/><path d="M9 34V46M23 37V48M37 44V52" stroke="${INK}" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`;

  return { WIDE, HIGH, MORE, COUNTER, back, lamps, counter, plate, place, bubble, tags, bell, heart, note, foam, spark, fireworks, STAND, END, stand, HAND, spot, part };
});
