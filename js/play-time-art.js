(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.playTimeArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The pictures of 眼睛休息 and of the day's end (js/play-time.js). Dim, and nothing in them moves:
  // the child should look away from the phone. The sleeping friend is laid over the right side in app.js.
  const LINE = `stroke="#2a2f45" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const tree = (x, y, k, leaf) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-3 0 V-14 H3 V0 Z" fill="#6d5647"/><circle cx="0" cy="-26" r="15" fill="${leaf}"/><circle cx="-10" cy="-18" r="10" fill="${leaf}"/><circle cx="10" cy="-18" r="10" fill="${leaf}"/></g>`;
  const star = (x, y, r) => `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z" fill="#e9d9a4"/>`;

  const DAY = `<rect x="24" y="16" width="312" height="150" fill="#9dbccb"/>
    <circle cx="286" cy="52" r="17" fill="#f1dda6"/>
    <path d="M24 112 L78 66 L112 96 L160 52 L214 104 L258 76 L336 116 V166 H24 Z" fill="#7d9fb0"/>
    <path d="M24 130 Q92 100 176 122 T336 118 V166 H24 Z" fill="#83a98a"/>
    ${tree(196, 126, 0.55, "#5f8c6b")}${tree(222, 128, 0.7, "#668f68")}${tree(172, 126, 0.45, "#5f8c6b")}
    <path d="M24 150 Q120 128 226 146 T336 142 V166 H24 Z" fill="#6c9770"/>
    <path d="M132 40 q7 -8 13 0 q7 -8 13 0 M168 30 q5 -6 10 0 q5 -6 10 0" fill="none" stroke="#51687c" stroke-width="2.4" stroke-linecap="round"/>`;
  const NIGHT = `<rect x="24" y="16" width="312" height="150" fill="#2c3a63"/>
    <path d="M118 36 A32 32 0 1 0 146 82 A26 26 0 0 1 118 36 Z" fill="#f1dda6"/>
    ${star(188, 44, 7)}${star(232, 74, 5)}${star(268, 38, 6)}${star(306, 78, 5)}${star(172, 92, 4)}${star(52, 104, 5)}${star(50, 44, 5)}
    <path d="M24 134 Q100 106 190 128 T336 122 V166 H24 Z" fill="#26324f"/>`;

  const frame = (view) => `<rect x="0" y="0" width="360" height="250" rx="22" fill="#454c69"/>
    ${view}
    <path d="M24 16 H336 V166 H24 Z M180 16 V166" fill="none" stroke="#8d7766" stroke-width="9" stroke-linejoin="round"/>
    <rect x="12" y="164" width="336" height="13" rx="5" fill="#9c8573"/>
    <path d="M0 212 H360 V228 a22 22 0 0 1 -22 22 H22 a22 22 0 0 1 -22 -22 Z" fill="#59506a"/>
    <ellipse cx="272" cy="232" rx="72" ry="13" fill="#a4788a" ${LINE}/>`;

  // A child seen from behind, looking out at the far trees: the dots go from the eyes to them.
  const KID = `<path d="M100 104 Q136 84 176 104" fill="none" stroke="#fff6d8" stroke-width="4" stroke-linecap="round" stroke-dasharray="0.1 10"/>
    <path d="M42 246 V206 Q42 172 80 172 Q118 172 118 206 V246 Z" fill="#6f9fb5" ${LINE}/>
    <path d="M43 214 H117 M43 232 H117" stroke="#e6e2d2" stroke-width="7"/>
    <path d="M42 246 V206 Q42 172 80 172 Q118 172 118 206 V246" fill="none" ${LINE}/>
    <path d="M70 160 H90 V178 Q80 184 70 178 Z" fill="#e3b795"/>
    <circle cx="48" cy="136" r="8" fill="#e3b795" ${LINE}/><circle cx="112" cy="136" r="8" fill="#e3b795" ${LINE}/>
    <path d="M48 136 Q46 98 80 98 Q114 98 112 136 Q112 168 80 168 Q48 168 48 136 Z" fill="#54423c" ${LINE}/>
    <path d="M80 98 Q78 88 86 86" fill="none" stroke="#54423c" stroke-width="4" stroke-linecap="round"/>`;

  function scene(kind) {
    return `<svg class="brk-art" viewBox="0 0 360 250" aria-hidden="true" focusable="false">${kind === "bye" ? frame(NIGHT) : `${frame(DAY)}${KID}`}</svg>`;
  }

  // The child of the picture above gives the phone to a grown-up.
  const HANDOVER = `<svg class="brk-hand" viewBox="0 0 260 130" aria-hidden="true" focusable="false">
    <path d="M168 130 V88 Q168 62 198 62 Q230 62 230 88 V130 Z" fill="#8f86ad" ${LINE}/>
    <path d="M176 80 Q160 92 146 84" fill="none" stroke="#2a2f45" stroke-width="17" stroke-linecap="round"/><path d="M176 80 Q160 92 146 84" fill="none" stroke="#8f86ad" stroke-width="12" stroke-linecap="round"/>
    <circle cx="142" cy="83" r="7.5" fill="#e3b795" ${LINE}/>
    <path d="M190 50 H206 V66 Q198 72 190 66 Z" fill="#e3b795"/>
    <path d="M168 34 Q166 2 198 2 Q230 2 228 34 Q230 52 222 56 H174 Q166 52 168 34 Z" fill="#6d5647" ${LINE}/>
    <path d="M175 30 Q198 26 212 16 Q221 24 221 34 Q221 57 198 57 Q175 57 175 30 Z" fill="#e3b795" ${LINE}/>
    <circle cx="188" cy="38" r="2.6" fill="#2a2f45"/><circle cx="207" cy="38" r="2.6" fill="#2a2f45"/><path d="M191 46 Q198 51 205 46" fill="none" ${LINE}/>
    <path d="M44 130 V108 Q44 88 66 88 Q88 88 88 108 V130 Z" fill="#6f9fb5" ${LINE}/><path d="M45 114 H87" stroke="#e6e2d2" stroke-width="6"/><path d="M44 130 V108 Q44 88 66 88 Q88 88 88 108 V130" fill="none" ${LINE}/>
    <path d="M82 104 Q96 104 106 94" fill="none" stroke="#2a2f45" stroke-width="15" stroke-linecap="round"/><path d="M82 104 Q96 104 106 94" fill="none" stroke="#6f9fb5" stroke-width="10" stroke-linecap="round"/>
    <circle cx="110" cy="91" r="6.5" fill="#e3b795" ${LINE}/>
    <circle cx="40" cy="64" r="5" fill="#e3b795" ${LINE}/><circle cx="92" cy="64" r="5" fill="#e3b795" ${LINE}/>
    <path d="M41 62 Q39 34 66 34 Q93 34 91 62 Q91 88 66 88 Q41 88 41 62 Z" fill="#54423c" ${LINE}/>
    <path d="M46 62 Q66 58 78 48 Q86 54 86 64 Q86 84 66 84 Q46 84 46 62 Z" fill="#e3b795" ${LINE}/>
    <path d="M66 34 Q64 26 71 24" fill="none" stroke="#54423c" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="58" cy="67" r="2.6" fill="#2a2f45"/><circle cx="76" cy="67" r="2.6" fill="#2a2f45"/><path d="M61 74 Q67 79 73 74" fill="none" ${LINE}/>
    <g transform="rotate(12 126 78)"><rect x="113" y="56" width="26" height="44" rx="5" fill="#e6e2d2" ${LINE}/><rect x="117" y="62" width="18" height="30" rx="2" fill="#454c69"/></g>
    <path d="M108 38 Q126 26 144 34 M137 26 L146 35 L134 40" fill="none" stroke="#e8bf73" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

  // What is left of the rest: a yellow piece that gets smaller, and is gone when the friend wakes up.
  // Small and dim, for the grown-up who holds the phone: the child should not sit and watch it.
  function clock(part) {
    const p = Math.max(0, Math.min(1, Number(part) || 0));
    const from = (1 - p) * 2 * Math.PI;
    const x = (50 + 40 * Math.sin(from)).toFixed(2);
    const y = (50 - 40 * Math.cos(from)).toFixed(2);
    const piece = p >= 0.999 ? `<circle cx="50" cy="50" r="40" fill="#e8bf73"/>`
      : p <= 0.001 ? "" : `<path d="M50 50 L${x} ${y} A40 40 0 ${p > 0.5 ? 1 : 0} 1 50 10 Z" fill="#e8bf73"/>`;
    return `<svg class="brk-clock-art" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="46" fill="#333a55" stroke="#8b93b3" stroke-width="4"/>${piece}<circle cx="50" cy="50" r="5" fill="#8b93b3"/></svg>`;
  }

  const ARROW = `<svg class="brk-arrow" viewBox="0 0 40 24" aria-hidden="true" focusable="false"><path d="M4 12 H34 M25 4 L34 12 L25 20" fill="none" stroke="#8b93b3" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const MOON = `<svg class="brk-sky" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M62 14 A38 38 0 1 0 88 66 A31 31 0 0 1 62 14 Z" fill="#e8d59a"/></svg>`;
  const SUN = `<svg class="brk-sky" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M50 6 V18 M50 82 V94 M6 50 H18 M82 50 H94 M19 19 L27 27 M73 73 L81 81 M81 19 L73 27 M27 73 L19 81" stroke="#e8bf73" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="50" r="22" fill="#e8bf73"/></svg>`;

  return { scene, clock, HANDOVER, ARROW, MOON, SUN };
});
