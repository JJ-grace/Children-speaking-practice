// The drawings of the two set-up pages, 聽聲音 and 麥克風 (TY, 2026-12-28), and of the page that shows how to turn
// the sound on. Same warm-brown line as js/icons.js.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.setupArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const LINE = "#7b5a45";
  const open = (box, name) => `<svg class="ico su-${name}" viewBox="${box}" aria-hidden="true" focusable="false">`;
  const horn = `<path d="M6 24 H16 L30 12 V52 L16 40 H6 Z" fill="#fff" stroke="${LINE}" stroke-width="4" stroke-linejoin="round"/>`;
  const speaker = `${open("0 0 64 64", "speaker")}${horn}<path d="M39 25 Q45 32 39 39 M47 18 Q58 32 47 46" fill="none" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/></svg>`;
  const silent = `${open("0 0 64 64", "silent")}${horn}<path d="M42 25 L56 39 M56 25 L42 39" fill="none" stroke="#ec7650" stroke-width="5" stroke-linecap="round"/></svg>`;

  // 先不用 on the 麥克風 page: TY picked the grey round cross (2026-12-29), a pair with the round tick of 同意.
  const notNow = `${open("0 0 64 64", "notnow")}<circle cx="32" cy="32" r="26" fill="#d9cbb8"/><path d="M23 23 L41 41 M41 23 L23 41" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>`;

  // A phone seen from the front, with the three buttons on its left side: the switch, louder, softer.
  // on: the one to use. The bell is what the switch does, the speaker what the volume does.
  function phone(on) {
    const key = (at, y, h) => `<rect x="18" y="${y}" width="10" height="${h}" rx="3.5" fill="${on === at ? "#ec7650" : "#f1e2cc"}"/>`;
    const sign = on === 0
      ? `<path d="M2 28 H11 M7 23 L12 28 L7 33" fill="none" stroke="#ec7650" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="M43 66 C47 62 46 57 47 52 C48 44 64 44 65 52 C66 57 65 62 69 66 Z M53 70 Q56 74 59 70" fill="#fff" stroke-width="2.6"/>`
      : `<path d="M2 48 H12 M7 43 V53" fill="none" stroke="#ec7650" stroke-width="3.6" stroke-linecap="round"/>
         <path d="M43 78 H48 L55 72 V92 L48 86 H43 Z M60 78 Q63 82 60 86 M65 74 Q71 82 65 90" fill="#fff" stroke-width="2.6"/>`;
    return `${open("0 0 90 120", "phone")}<g stroke="${LINE}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${key(0, 22, 13)}${key(1, 40, 18)}${key(2, 62, 18)}<rect x="25" y="5" width="62" height="110" rx="12" fill="#bfe0f5"/>${sign}</g></svg>`;
  }

  return { speaker, silent, notNow, phone };
});
