(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.napArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 探險家睡覺 (js/day-stamps.js): the magnifying glass of the home button of 小小探險家 (js/icons.js) with a
  // face. A child who cannot read sees on that button, and on the page behind it, that it sleeps and wakes up.
  const L = `stroke="#7b5a45" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  const HANDLE = `<path d="M42 42 L55 55" stroke="#7b5a45" stroke-width="9" stroke-linecap="round"/><path d="M42 42 L55 55" stroke="#f6c453" stroke-width="4.5" stroke-linecap="round"/>`;
  const LENS = `<circle cx="27" cy="27" r="20" fill="#e9f6ff" ${L}/>`;
  const CHEEKS = `<circle cx="16" cy="34" r="3.2" fill="#f7b3ab"/><circle cx="38" cy="34" r="3.2" fill="#f7b3ab"/>`;
  const SHUT = `<path d="M15.5 28 q4 4 8 0 M30.5 28 q4 4 8 0" fill="none" ${L}/><path d="M24.5 37 q2.5 2 5 0" fill="none" ${L}/>`;
  const OPEN = `<circle cx="20" cy="26.5" r="3" fill="#4a3a32"/><circle cx="34" cy="26.5" r="3" fill="#4a3a32"/><circle cx="21" cy="25.5" r="1" fill="#fff"/><circle cx="35" cy="25.5" r="1" fill="#fff"/><path d="M20.5 33 Q27 42 33.5 33 Z" fill="#e8705c" ${L}/>`;
  const CAP = `<path d="M8 18 Q14 2 31 3 Q48 5 53 19 Q47 14 45 19 Q27 10 8 18 Z" fill="#8f9be0" ${L}/><path d="M7 20 Q26 10 46 21" fill="none" stroke="#7b5a45" stroke-width="7.6" stroke-linecap="round"/><path d="M7 20 Q26 10 46 21" fill="none" stroke="#fff6e0" stroke-width="3.8" stroke-linecap="round"/><circle cx="53" cy="22" r="4.4" fill="#ffe08a" ${L}/>`;
  const LEAF = `<path d="M27 8 Q25 2 31 -2" fill="none" ${L}/><path d="M29 1 Q32 -10 46 -8 Q45 4 29 1 Z" fill="#9fd48d" ${L}/>`;
  const z = (x, y, k, n) => `<path class="nap-z z${n}" d="M${x} ${y} h${7 * k} l${-7 * k} ${8 * k} h${7 * k}" fill="none" stroke="#5462b8" stroke-width="${2.6 * Math.min(k, 1.5)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const svg = (cls, box, body) => `<svg class="${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${body}</svg>`;

  // In place of the picture on the button, the same size.
  const asleep = svg("ico ico-explore-nap", "0 0 64 64", `<g transform="translate(1 5) scale(0.92)">${HANDLE}${LENS}${CHEEKS}${SHUT}${CAP}</g>${z(7, 50, 1, 1)}${z(20, 54, 0.7, 2)}`);
  const AWAKE = `${HANDLE}${LENS}${CHEEKS}${OPEN}${LEAF}`;
  const awake = svg("ico ico-explore-awake", "-6 -12 76 76", AWAKE);

  const star = (x, y, r) => `<path d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z" fill="#fff3c0"/>`;
  const tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4 0 V-16 H4 V0 Z" fill="#9a7460" ${L}/><path d="M-22 -12 L0 -58 L22 -12 Z" fill="#7fb98a" ${L}/></g>`;
  // The camp: a tent, and the explorer in a sleeping bag in front of it.
  const scene = svg("nap-scene", "0 0 340 176", `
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
      <g transform="translate(66 92) rotate(-8 27 27) scale(1.28)">${LENS}${CHEEKS}${SHUT}${CAP}</g>
      <path d="M112 160 Q106 142 122 136 Q136 131 146 136 V160 Z" fill="#fff0d6" ${L}/>
      ${z(118, 84, 1.2, 1)}${z(132, 58, 1.7, 2)}
      <g transform="translate(16 124)"><path d="M0 34 V10 Q0 0 14 0 Q28 0 28 10 V34 Z" fill="#7fa8d8" ${L}/><path d="M6 34 V20 H22 V34 Z" fill="#a9c8ec" ${L}/><path d="M9 0 V-5 H19 V0" fill="none" ${L}/></g>
    </g>`);

  const RAYS = Array.from({ length: 10 }, (_, i) => `<path d="M0 -44 V-53" transform="rotate(${i * 36})" stroke="#ffc933" stroke-width="5" stroke-linecap="round"/>`).join("");
  // Awake in the sun: what comes after the other round, and what it looks like when it has come.
  const sunny = svg("nap-sunny", "-58 -58 116 116", `<g class="nap-rays">${RAYS}</g><circle r="40" fill="#fff1b8"/><g transform="translate(-35 -28) scale(1.12)">${AWAKE}</g>`);
  const ARROW = svg("nap-arrow", "0 0 64 40", `<path d="M6 20 H54 M40 7 L54 20 L40 33" fill="none" stroke="#c9820e" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`);

  // One of the other units, finished.
  const ONE = svg("nap-one", "0 0 84 84", `<defs><clipPath id="nap-tile"><rect x="6" y="6" width="62" height="62" rx="17"/></clipPath></defs>
    <g clip-path="url(#nap-tile)"><rect width="84" height="84" fill="#f4845f"/><path d="M28 0 H84 V84 H28 Z" fill="#3f86c9"/><path d="M48 0 H84 V84 H48 Z" fill="#8a6fd6"/></g>
    <rect x="6" y="6" width="62" height="62" rx="17" fill="none" ${L}/>
    <circle cx="60" cy="60" r="19" fill="#5fb56b" stroke="#fff" stroke-width="4"/><path d="M51 60 L58 67 L70 53" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`);

  return { asleep, awake, sunny, scene, ONE, ARROW };
});
