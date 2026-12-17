(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mascot = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const INK = "#8A7468";

  function face(mood, y) {
    const eye = y || 98;
    const sleepy = mood === "sleepy" || mood === "rest";
    const eyes = sleepy
      ? `<path d="M78 ${eye} q8 5 14 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
         <path d="M108 ${eye} q8 5 14 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
      : `<g class="blink">
           <ellipse cx="86" cy="${eye}" rx="3.4" ry="4.2" fill="${INK}"/>
           <ellipse cx="114" cy="${eye}" rx="3.4" ry="4.2" fill="${INK}"/>
         </g>`;
    const mouth = mood === "eat"
      ? `<ellipse cx="100" cy="${eye + 16}" rx="7" ry="5" fill="#E7A0A8"/>`
      : `<path d="M94 ${eye + 14} q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
    return `
      ${eyes}
      <circle cx="70" cy="${eye + 8}" r="7" fill="#F6C3CE" opacity="0.9"/>
      <circle cx="130" cy="${eye + 8}" r="7" fill="#F6C3CE" opacity="0.9"/>
      ${mouth}
    `;
  }

  function nubs(color, mood) {
    const up = mood === "cheer" || mood === "dance";
    return `
      <ellipse cx="46" cy="124" rx="16" ry="11" fill="${color}" stroke="${INK}" stroke-width="2.5" transform="${up ? "rotate(-36 46 124)" : ""}"/>
      <ellipse cx="154" cy="124" rx="16" ry="11" fill="${color}" stroke="${INK}" stroke-width="2.5" transform="${up ? "rotate(36 154 124)" : ""}"/>
      <ellipse cx="78" cy="156" rx="16" ry="9" fill="${color}" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="122" cy="156" rx="16" ry="9" fill="${color}" stroke="${INK}" stroke-width="2.5"/>
    `;
  }

  function worn(outfit) {
    if (outfit === "scarf") {
      return `<path d="M68 126 q32 16 64 0 q-10 14 -32 14 q-22 0 -32 -14 z" fill="#F0A3A8" stroke="${INK}" stroke-width="2"/>`;
    }
    if (outfit === "hat" || outfit === "cap-beret") {
      return `
        <ellipse cx="100" cy="48" rx="34" ry="16" fill="#3E6B4F" stroke="${INK}" stroke-width="2"/>
        <rect x="64" y="54" width="72" height="10" rx="5" fill="#2F5440"/>
      `;
    }
    if (outfit === "bow" || outfit === "cap-ribbon") {
      return `
        <path d="M78 58 l18 8 -18 8 z" fill="#F3A7C2" stroke="${INK}" stroke-width="2"/>
        <path d="M122 58 l-18 8 18 8 z" fill="#F3A7C2" stroke="${INK}" stroke-width="2"/>
        <circle cx="100" cy="66" r="5" fill="#F7D38A" stroke="${INK}" stroke-width="2"/>
      `;
    }
    if (outfit === "cape") {
      return `<path d="M52 100 q-8 46 24 52 q18 -24 24 -6 q8 -18 24 6 q32 -6 24 -52 z" fill="#F6D98A" stroke="${INK}" stroke-width="2" opacity="0.95"/>`;
    }
    if (outfit === "cap-sprout") {
      return `
        <path d="M100 58 q-16 -18 -8 -28 q10 8 8 28 z" fill="#A9D7A4" stroke="${INK}" stroke-width="2"/>
        <path d="M100 58 q16 -16 10 -28 q-12 8 -10 28 z" fill="#C6E6B4" stroke="${INK}" stroke-width="2"/>
      `;
    }
    if (outfit === "cap-cloud") {
      return `<ellipse cx="86" cy="50" rx="16" ry="12" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="108" cy="48" rx="18" ry="13" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="124" cy="54" rx="12" ry="9" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
    }
    if (outfit === "cap-star") {
      return `<path d="M100 34 l4 10 h10 l-8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 h10 z" fill="#F7D38A" stroke="${INK}" stroke-width="2"/>`;
    }
    if (outfit === "cap-hood") {
      return `<path d="M62 78 q0 -46 38 -46 q38 0 38 46 q-18 -16 -38 -8 q-20 -8 -38 8 z" fill="#C9D7F2" stroke="${INK}" stroke-width="2" opacity="0.95"/>`;
    }
    return "";
  }

  function shell(mood, outfit, body) {
    const jumping = mood === "cheer" || mood === "dance";
    const eating = mood === "eat";
    return `
      <svg class="bobo-svg${jumping ? " jump" : ""}${eating ? " eat" : ""}" viewBox="0 0 200 180" aria-hidden="true">
        <ellipse cx="100" cy="168" rx="46" ry="7" fill="#E7D9CC"/>
        <g class="pet-bob">
          ${body}
          ${worn(outfit)}
        </g>
      </svg>
    `;
  }

  function blob(mood, outfit, fill, belly, extra) {
    return shell(mood, outfit, `
      ${nubs(fill, mood)}
      <ellipse cx="100" cy="108" rx="58" ry="48" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="100" cy="120" rx="34" ry="26" fill="${belly}"/>
      ${extra || ""}
      ${face(mood)}
    `);
  }

  function petSvg(kind, level, mood, outfit) {
    const safe = mood || "happy";
    const who = kind || "bobo";
    if (who === "dog") {
      return blob(safe, outfit, "#F3C98E", "#FBE6C8", `
        <ellipse cx="58" cy="78" rx="16" ry="18" fill="#E7B56E" stroke="${INK}" stroke-width="2.5"/>
        <ellipse cx="142" cy="78" rx="16" ry="18" fill="#E7B56E" stroke="${INK}" stroke-width="2.5"/>
        <ellipse cx="100" cy="112" rx="8" ry="5" fill="#8C6A58"/>
      `);
    }
    if (who === "cat") {
      return blob(safe, outfit, "#F6C9A6", "#FFE6D4", `
        <path d="M66 78 L80 50 L96 80 Z" fill="#F3B48A" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M134 78 L120 50 L104 80 Z" fill="#F3B48A" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="100" cy="112" r="3.5" fill="#E7A0A8"/>
      `);
    }
    if (who === "rabbit") {
      return blob(safe, outfit, "#FFF8F3", "#FFF8F3", `
        <ellipse cx="78" cy="52" rx="12" ry="26" fill="#FFF8F3" stroke="${INK}" stroke-width="2.5"/>
        <ellipse cx="122" cy="52" rx="12" ry="26" fill="#FFF8F3" stroke="${INK}" stroke-width="2.5"/>
        <ellipse cx="78" cy="56" rx="6" ry="16" fill="#F6C9D2"/>
        <ellipse cx="122" cy="56" rx="6" ry="16" fill="#F6C9D2"/>
      `);
    }
    if (who === "panda") {
      return blob(safe, outfit, "#FFFDFC", "#FFFDFC", `
        <circle cx="62" cy="74" r="14" fill="#6E645C" stroke="${INK}" stroke-width="2"/>
        <circle cx="138" cy="74" r="14" fill="#6E645C" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="84" cy="100" rx="12" ry="10" fill="#6E645C"/>
        <ellipse cx="116" cy="100" rx="12" ry="10" fill="#6E645C"/>
      `);
    }
    if (who === "dino") {
      return blob(safe, outfit, "#B7E2C8", "#E5F6EA", `
        <path d="M78 70 l6 -14 8 12 8 -16 8 16 8 -12 6 14" fill="#8FCFB0" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="150" cy="128" rx="14" ry="10" fill="#B7E2C8" stroke="${INK}" stroke-width="2.5"/>
      `);
    }
    if (who === "leopard") {
      return blob(safe, outfit, "#F6D7A8", "#FFF0D8", `
        <ellipse cx="64" cy="76" rx="14" ry="12" fill="#E7C08A" stroke="${INK}" stroke-width="2.5"/>
        <ellipse cx="136" cy="76" rx="14" ry="12" fill="#E7C08A" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="78" cy="118" r="4" fill="#E0B07A"/>
        <circle cx="118" cy="112" r="3.5" fill="#E0B07A"/>
        <circle cx="108" cy="128" r="3" fill="#E0B07A"/>
        <circle cx="90" cy="126" r="2.5" fill="#E0B07A"/>
      `);
    }
    return blob(safe === "sleepy" ? "rest" : safe, outfit, "#F7B58A", "#FFE7D2", `
      <ellipse cx="100" cy="114" rx="8" ry="6" fill="#F2C14D" stroke="${INK}" stroke-width="2"/>
    `);
  }

  return { petSvg, boboSvg: (level, mood, outfit) => petSvg("bobo", level, mood, outfit) };
});
