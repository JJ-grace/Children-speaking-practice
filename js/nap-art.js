(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.napArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 單元睡覺 (js/day-stamps.js): the picture on the home button of each unit (js/icons.js) with a face. A child who
  // cannot read sees on that button, and on the page behind it, which unit sleeps and what it looks like awake.
  // Drawn on the 64 x 64 grid of the icons.
  const L = `stroke="#7b5a45" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  const HANDLE = `<path d="M42 42 L55 55" stroke="#7b5a45" stroke-width="9" stroke-linecap="round"/><path d="M42 42 L55 55" stroke="#f6c453" stroke-width="4.5" stroke-linecap="round"/>`;
  const LENS = `<circle cx="27" cy="27" r="20" fill="#e9f6ff" ${L}/>`;
  const svg = (cls, box, body) => `<svg class="${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${body}</svg>`;
  const ink = (w) => `stroke="#7b5a45" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  // A face around x, y; k: its size. Eyes shut, or open with a laughing mouth.
  const shut = (x, y, k) => `<path d="M${x - 11.5 * k} ${y} q${4 * k} ${4 * k} ${8 * k} 0 M${x + 3.5 * k} ${y} q${4 * k} ${4 * k} ${8 * k} 0 M${x - 2.5 * k} ${y + 8 * k} q${2.5 * k} ${2 * k} ${5 * k} 0" fill="none" ${ink(Math.max(1.6, 2.4 * k))}/>`;
  const open = (x, y, k) => `<circle cx="${x - 7 * k}" cy="${y}" r="${3 * k}" fill="#4a3a32"/><circle cx="${x + 7 * k}" cy="${y}" r="${3 * k}" fill="#4a3a32"/><circle cx="${x - 6 * k}" cy="${y - k}" r="${k}" fill="#fff"/><circle cx="${x + 8 * k}" cy="${y - k}" r="${k}" fill="#fff"/><path d="M${x - 5 * k} ${y + 5 * k} Q${x} ${y + 13 * k} ${x + 5 * k} ${y + 5 * k} Z" fill="#e8705c" ${ink(Math.max(1.4, 2.2 * k))}/>`;
  const cheeks = (x, y, k) => `<circle cx="${x - 11 * k}" cy="${y + 6 * k}" r="${3.2 * k}" fill="#f7a8a8" opacity="0.9"/><circle cx="${x + 11 * k}" cy="${y + 6 * k}" r="${3.2 * k}" fill="#f7a8a8" opacity="0.9"/>`;
  const face = (x, y, k, asleep) => cheeks(x, y, k) + (asleep ? shut : open)(x, y, k);
  const CAP = `<path d="M8 18 Q14 2 31 3 Q50 4 53 20 L45 20 Q27 10 8 18 Z" fill="#8f9be0" ${L}/><path d="M7 20 Q26 10 46 21" fill="none" stroke="#7b5a45" stroke-width="7.6" stroke-linecap="round"/><path d="M7 20 Q26 10 46 21" fill="none" stroke="#fff6e0" stroke-width="3.8" stroke-linecap="round"/><circle cx="50.5" cy="23" r="5.2" fill="#ffe08a" ${L}/>`;
  const cap = (x, y, k, turn) => `<g transform="translate(${x} ${y}) rotate(${turn || 0}) scale(${k}) translate(-26 -19)">${CAP}</g>`;
  const LEAF = `<path d="M27 8 Q25 2 31 -2" fill="none" ${L}/><path d="M29 1 Q32 -10 46 -8 Q45 4 29 1 Z" fill="#9fd48d" ${L}/>`;
  const z = (x, y, k, n) => `<path class="nap-z z${n}" d="M${x} ${y} h${7 * k} l${-7 * k} ${8 * k} h${7 * k}" fill="none" stroke="#5462b8" stroke-width="${2.6 * Math.min(k, 1.5)}" stroke-linecap="round" stroke-linejoin="round"/>`;

  const block = (x, y, fill) => `<rect x="${x}" y="${y}" width="17" height="17" rx="3.4" fill="${fill}" ${ink(2.2)}/>`;
  const stairs = (asleep) => block(4, 43, "#f48f9b") + block(23, 43, "#f6c453") + block(23, 26, "#f6c453") + block(42, 43, "#8fc3ea") + block(42, 26, "#8fc3ea") + block(42, 9, "#8fc3ea")
    + [[12.5, 50], [31.5, 33], [50.5, 16]].map(([x, y]) => face(x, y, 0.55, asleep)).join("");
  const letter = (x, y, turn, fill, path, asleep) => `<g transform="rotate(${turn} ${x} ${y})"><rect x="${x - 11}" y="${y - 12}" width="22" height="25" rx="4.4" fill="${fill}" ${ink(2.2)}/><g transform="translate(${x} ${y - 5}) scale(0.66)"><path d="${path}" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>${face(x, y + 5, 0.55, asleep)}</g>`;
  const letters = (asleep) => letter(13, 31, -7, "#f58d92", "M-5 6.5 L0 -6.5 L5 6.5 M-3.4 2.5 H3.4", asleep) + letter(51, 31, 7, "#7db6e4", "M4.6 -4 Q1.5 -7 -1.5 -5.5 Q-4.5 -3.5 -4.5 0 Q-4.5 4 -1.5 5.5 Q1.5 7 4.6 4", asleep) + letter(32, 38, 0, "#f3b63a", "M-4 -6.5 V6.5 H1 Q5 6.5 5 3.2 Q5 0 1 0 H-4 M-4 -6.5 H0.5 Q4 -6.5 4 -3.2 Q4 0 0.5 0", asleep);
  const cards = (asleep) => `<rect x="25" y="9" width="30" height="42" rx="6" transform="rotate(10 40 30)" fill="#a9dcc8" ${L}/><g transform="rotate(-6 26 35)"><rect x="8" y="12" width="36" height="46" rx="6" fill="#fff6e6" ${L}/><g transform="translate(26 29) scale(0.78) translate(-25.5 -35)"><path d="M20 25 L16 33 M19 29 H32 Q34 29 33 32 L29 44 Q27.5 48 23 45" fill="none" stroke="#ec7650" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></g>${face(26, 45, 0.86, asleep)}</g>`;
  const SAY = `<path d="M12 30C10 12 24 6 34 9C47 10 50 21 48 30" fill="#8a6148" ${L}/><circle cx="29" cy="35" r="20" fill="#fde0c4" ${L}/><path d="M9 32C12 18 26 14 34 18C42 18 48 25 49 32C42 30 38 27 35 23C28 29 18 31 9 32Z" fill="#8a6148" ${L}/>`;
  const ISLAND = `<path d="M33 4 C39 3 46 6 48 11 C50 16 48 22 47 28 C46 36 43 43 39 49 C36 54 32 59 29 60 C26 60 24.5 56 23.5 52 C21.5 46 15 41 14 33 C13 25 16 17 21 12 C25 8 29 5 33 4 Z" fill="#8fd07d" ${L}/>`;
  const NAP = {
    say: { asleep: `<g transform="translate(1 6) scale(0.92)">${SAY}${face(29.5, 37, 0.95, true)}${cap(29, 17, 1.02)}</g>`, zs: [[53, 34, 0.85], [56, 46, 0.55]], awake: `${SAY}${face(29.5, 37, 0.95)}`, color: ["#f8a98c", "#fcd0bf"] },
    math: { asleep: `<g transform="translate(0 4) scale(0.94)">${stairs(true)}${cap(50.5, 9, 0.47)}${cap(31.5, 26, 0.47)}${cap(12.5, 43, 0.47)}</g>`, zs: [[8, 20, 1.1], [22, 8, 0.75]], awake: stairs(), color: ["#f08fb0", "#f9c6d8"] },
    explore: { asleep: `<g transform="translate(1 5) scale(0.92)">${HANDLE}${LENS}${face(27, 28, 1, true)}${CAP}</g>`, zs: [[7, 50, 1], [20, 54, 0.7]], awake: `${HANDLE}${LENS}${face(27, 26.5, 1)}${LEAF}`, color: ["#ef8f6c", "#f8b79d"] },
    zhuyin: { asleep: `<g transform="translate(0 4) scale(0.94)">${cards(true)}${cap(23, 15, 0.9, -6)}</g>`, zs: [[53, 52, 0.9], [57, 42, 0.6]], awake: cards(), color: ["#7cc7ae", "#b6e2d3"] },
    english: { asleep: `<g transform="translate(3 10) scale(0.88)">${letters(true)}${cap(12, 19, 0.56, -7)}${cap(32, 26, 0.56)}${cap(52, 19, 0.56, 7)}</g>`, zs: [[24, 11, 0.85], [35, 3, 0.6]], awake: letters(), color: ["#a78fe3", "#cdbff2"] },
    taigi: { asleep: `<g transform="translate(4 6) scale(0.9)">${ISLAND}${face(32, 28, 0.85, true)}${cap(33.5, 12, 0.84, 6)}</g>`, zs: [[4, 16, 0.95], [3, 6, 0.6]], awake: `${ISLAND}${face(32, 27, 0.9)}`, color: ["#74aede", "#b3d5f2"] },
  };
  // In place of the picture on the button, the same size.
  const asleep = (unit) => svg(`ico ico-nap ico-${unit}-nap`, "0 0 64 64", NAP[unit].asleep + NAP[unit].zs.map(([x, y, k], i) => z(x, y, k, i + 1)).join(""));
  const awake = (unit) => svg(`ico ico-${unit}-awake`, unit === "explore" ? "-6 -12 76 76" : "-3 -3 70 70", NAP[unit].awake);

  const star = (x, y, r) => `<path d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z" fill="#fff3c0"/>`;
  const tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4 0 V-16 H4 V0 Z" fill="#9a7460" ${L}/><path d="M-22 -12 L0 -58 L22 -12 Z" fill="#7fb98a" ${L}/></g>`;
  // The camp: a tent, and the explorer in a sleeping bag in front of it.
  const camp = svg("nap-scene", "0 0 340 176", `
    <defs><clipPath id="nap-view"><rect width="340" height="176" rx="24"/></clipPath></defs>
    <g clip-path="url(#nap-view)">
      <rect width="340" height="176" fill="#b9c4f0"/>
      <path d="M0 96 Q70 60 150 88 T340 76 V176 H0 Z" fill="#a6c9b4"/>
      ${tree(24, 112, 0.9)}${tree(310, 108, 1.05)}${tree(282, 112, 0.72)}
      <path d="M0 118 Q110 96 210 112 T340 108 V176 H0 Z" fill="#a9d68f"/>
      <path d="M60 24 A19 19 0 1 0 76 50 A15.5 15.5 0 0 1 60 24 Z" fill="#ffe08a" ${L}/>
      ${star(106, 26, 6)}${star(28, 30, 5)}${star(262, 22, 6)}${star(312, 34, 4.5)}${star(290, 52, 3.5)}
      <path d="M118 126 L186 30 L254 126 Z" fill="#f6c453" ${L}/>
      <path d="M152 126 L186 46 L220 126 Z" fill="#8a6a4f" ${L}/><path d="M152 126 L186 46 L178 126 Z" fill="#ffdf94" ${L}/><path d="M220 126 L186 46 L196 126 Z" fill="#ffdf94" ${L}/>
      <path d="M186 30 V16 L204 21 L186 27" fill="#ec7650" ${L}/>
      <ellipse cx="176" cy="160" rx="122" ry="11" fill="#8fc27a"/>
      <path d="M64 126 Q60 158 76 158 H130 Q142 158 138 126 Q136 114 124 116 H78 Q65 114 64 126 Z" fill="#fffdf8" ${L}/>
      <path d="M280 136 H312" stroke="#7b5a45" stroke-width="15" stroke-linecap="round"/><path d="M280 136 H312" stroke="#f6c453" stroke-width="10" stroke-linecap="round"/>
      <path d="M122 112 H262 Q288 112 288 136 Q288 160 262 160 H122 Z" fill="#ef8f6c" ${L}/>
      <path d="M122 112 H146 V160 H122 Z" fill="#fff0d6" ${L}/>
      <path d="M176 112 V160 M206 112 V160 M236 112 V160" stroke="#f8b79d" stroke-width="8"/><path d="M122 112 H262 Q288 112 288 136 Q288 160 262 160 H122 Z" fill="none" ${L}/>
      <g transform="translate(66 92) rotate(-8 27 27) scale(1.28)">${LENS}${face(27, 28, 1, true)}${CAP}</g>
      <path d="M112 160 Q106 142 122 136 Q136 131 146 136 V160 Z" fill="#fff0d6" ${L}/>
      ${z(118, 84, 1.2, 1)}${z(132, 58, 1.7, 2)}
      <g transform="translate(16 124)"><path d="M0 34 V10 Q0 0 14 0 Q28 0 28 10 V34 Z" fill="#7fa8d8" ${L}/><path d="M6 34 V20 H22 V34 Z" fill="#a9c8ec" ${L}/><path d="M9 0 V-5 H19 V0" fill="none" ${L}/></g>
    </g>`);

  // The others sleep in a bed, under a blanket in the colour of their button.
  const FIT = { say: [1.62, 120, 22], math: [1.62, 118, 12], zhuyin: [1.55, 124, 14], english: [1.9, 110, 6], taigi: [1.75, 114, 8] };
  function bed(unit) {
    const [dark, light] = NAP[unit].color;
    const [k, x, y] = FIT[unit];
    const view = `nap-view-${unit}`;
    return svg("nap-scene", "0 0 340 176", `
      <defs><clipPath id="${view}"><rect width="340" height="176" rx="24"/></clipPath></defs>
      <g clip-path="url(#${view})">
        <rect width="340" height="176" fill="#c6cff5"/>
        <path d="M0 142 H340 V176 H0 Z" fill="#d9b899"/><path d="M0 142 H340" ${L}/>
        <rect x="18" y="20" width="70" height="78" rx="10" fill="#5f6db8" ${ink(3.4)}/>
        <path d="M52 34 A15 15 0 1 0 66 56 A12.5 12.5 0 0 1 52 34 Z" fill="#ffe08a" ${L}/>${star(33, 78, 5)}${star(72, 80, 4)}${star(74, 34, 4)}
        <path d="M12 98 H94" ${ink(6)}/>
        <path d="M276 142 V112 H322 V142" fill="#b98a68" ${ink(3)}/><path d="M290 127 H308" ${L}/>
        <path d="M299 112 V96" ${ink(4)}/><path d="M282 96 L289 70 H309 L316 96 Z" fill="#ffe3a0" ${ink(2.6)}/>
        <path d="M84 160 V62 Q84 40 106 40 H234 Q256 40 256 62 V160 Z" fill="#c99670" ${ink(3)}/>
        <path d="M108 92 Q106 58 132 60 H208 Q234 58 232 92 V126 H108 Z" fill="#fffdf8" ${ink(2.6)}/>
        <g transform="translate(${x} ${y}) scale(${k})">${NAP[unit].asleep}</g>
        <path d="M78 122 Q78 112 90 112 H250 Q262 112 262 122 V168 H78 Z" fill="${dark}" ${ink(3)}/>
        <path d="M110 126 V166 M150 126 V166 M190 126 V166 M230 126 V166" stroke="${light}" stroke-width="11"/>
        <path d="M76 118 Q76 106 90 107 Q170 114 250 107 Q264 106 264 118 Q264 129 250 129 Q170 134 90 129 Q76 129 76 118 Z" fill="#fff6e6" ${ink(3)}/>
        ${z(264, 42, 1.9, 1)}${z(288, 18, 1.3, 2)}
      </g>`);
  }
  const scene = (unit) => (unit === "explore" ? camp : bed(unit));

  const RAYS = Array.from({ length: 10 }, (_, i) => `<path d="M0 -44 V-53" transform="rotate(${i * 36})" stroke="#ffc933" stroke-width="5" stroke-linecap="round"/>`).join("");
  // Awake in the sun: what comes after the other round, and what it looks like when it has come.
  const sunny = (unit) => svg("nap-sunny", "-58 -58 116 116", `<g class="nap-rays">${RAYS}</g><circle r="40" fill="#fff1b8"/><g transform="${unit === "explore" ? "translate(-35 -28) scale(1.12)" : "translate(-35 -35) scale(1.1)"}">${NAP[unit].awake}</g>`);
  const ARROW = svg("nap-arrow", "0 0 64 40", `<path d="M6 20 H54 M40 7 L54 20 L40 33" fill="none" stroke="#c9820e" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`);

  // One of the other units, finished.
  const ONE = svg("nap-one", "0 0 84 84", `<defs><clipPath id="nap-tile"><rect x="6" y="6" width="62" height="62" rx="17"/></clipPath></defs>
    <g clip-path="url(#nap-tile)"><rect width="84" height="84" fill="#f4845f"/><path d="M28 0 H84 V84 H28 Z" fill="#3f86c9"/><path d="M48 0 H84 V84 H48 Z" fill="#8a6fd6"/></g>
    <rect x="6" y="6" width="62" height="62" rx="17" fill="none" ${L}/>
    <circle cx="60" cy="60" r="19" fill="#5fb56b" stroke="#fff" stroke-width="4"/><path d="M51 60 L58 67 L70 53" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`);

  return { asleep, awake, sunny, scene, ONE, ARROW };
});
