(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mascot = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function eyes(mood) {
    if (mood === "rest") {
      return `
        <path d="M72 86 q10 10 20 0" fill="none" stroke="#2C241C" stroke-width="4" stroke-linecap="round"/>
        <path d="M108 86 q10 10 20 0" fill="none" stroke="#2C241C" stroke-width="4" stroke-linecap="round"/>
      `;
    }
    if (mood === "listen") {
      return `
        <ellipse cx="82" cy="88" rx="11" ry="13" fill="#fff"/>
        <ellipse cx="118" cy="88" rx="11" ry="13" fill="#fff"/>
        <circle cx="84" cy="90" r="5" fill="#2C241C"/>
        <circle cx="120" cy="90" r="5" fill="#2C241C"/>
        <circle cx="86" cy="88" r="2" fill="#fff"/>
        <circle cx="122" cy="88" r="2" fill="#fff"/>
      `;
    }
    return `
      <ellipse cx="82" cy="90" rx="11" ry="12" fill="#fff"/>
      <ellipse cx="118" cy="90" rx="11" ry="12" fill="#fff"/>
      <circle cx="84" cy="92" r="5" fill="#2C241C"/>
      <circle cx="120" cy="92" r="5" fill="#2C241C"/>
      <circle cx="86" cy="90" r="2" fill="#fff"/>
      <circle cx="122" cy="90" r="2" fill="#fff"/>
    `;
  }

  function beak(mood) {
    if (mood === "listen") {
      return `<ellipse cx="100" cy="112" rx="8" ry="7" fill="#F2B533"/>`;
    }
    if (mood === "cheer") {
      return `<path d="M86 108 h28 l-14 16 z" fill="#F2B533"/>`;
    }
    return `<path d="M88 108 h24 l-12 14 z" fill="#F2B533"/>`;
  }

  function accessory(level) {
    if (level >= 5) {
      return `
        <path d="M100 34 l4 9 h9 l-7 6 3 9 -9 -5 -9 5 3 -9 -7 -6 h9 z" fill="#F0B429"/>
        <circle cx="62" cy="58" r="6" fill="#F0B429"/>
        <circle cx="138" cy="56" r="5" fill="#F0B429"/>
      `;
    }
    if (level >= 4) {
      return `<ellipse cx="108" cy="52" rx="28" ry="14" fill="#3E8F78"/><ellipse cx="128" cy="56" rx="10" ry="6" fill="#3E8F78"/>`;
    }
    if (level >= 3) {
      return `<path d="M70 118 q30 18 60 0 q-8 16 -30 16 q-22 0 -30 -16 z" fill="#E07A7A"/>`;
    }
    if (level >= 2) {
      return `<path d="M92 124 l8 6 8 -6 -8 10 z" fill="#E07A7A"/><circle cx="100" cy="128" r="3" fill="#F2B533"/>`;
    }
    return "";
  }

  function worn(outfit) {
    if (outfit === "scarf") {
      return `<path d="M70 118 q30 18 60 0 q-8 16 -30 16 q-22 0 -30 -16 z" fill="#E07A7A"/>`;
    }
    if (outfit === "hat") {
      return `
        <ellipse cx="100" cy="42" rx="26" ry="16" fill="#3E6B4F"/>
        <rect x="60" y="50" width="80" height="12" rx="4" fill="#2F5440"/>
      `;
    }
    if (outfit === "bow") {
      return `
        <path d="M78 56 l16 8 -16 8 z" fill="#E07A7A"/>
        <path d="M122 56 l-16 8 16 8 z" fill="#E07A7A"/>
        <circle cx="100" cy="64" r="5" fill="#F2B533"/>
      `;
    }
    if (outfit === "cape") {
      return `<path d="M46 96 q-16 48 22 64 q22 -30 32 -8 q10 -22 32 8 q36 -16 18 -64 z" fill="#F0B429"/>`;
    }
    return "";
  }

  function boboSvg(level, mood, outfit) {
    const safeLevel = level || 1;
    const safeMood = mood || "happy";
    const extra = worn(outfit) || accessory(safeLevel);
    const dancing = safeMood === "cheer" || safeMood === "dance";
    return `
      <svg class="bobo-svg${dancing ? " dance" : ""}" viewBox="0 0 200 180" aria-hidden="true">
        <ellipse cx="100" cy="166" rx="42" ry="7" fill="#E4D5C6"/>
        <ellipse cx="46" cy="118" rx="16" ry="11" fill="#F0713E" transform="${safeMood === "cheer" ? "rotate(-30 46 118)" : ""}"/>
        <ellipse cx="154" cy="118" rx="16" ry="11" fill="#F0713E" transform="${safeMood === "cheer" ? "rotate(30 154 118)" : ""}"/>
        <ellipse cx="100" cy="104" rx="56" ry="50" fill="#FF8B5A"/>
        <ellipse cx="100" cy="116" rx="34" ry="28" fill="#FFE3C4"/>
        <circle cx="74" cy="104" r="7" fill="#FFB7A3"/>
        <circle cx="126" cy="104" r="7" fill="#FFB7A3"/>
        ${eyes(safeMood)}
        ${beak(safeMood)}
        <ellipse cx="84" cy="152" rx="12" ry="6" fill="#F2B533"/>
        <ellipse cx="116" cy="152" rx="12" ry="6" fill="#F2B533"/>
        ${extra}
      </svg>
    `;
  }

  function faceBits(mood, eyeY) {
    const y = eyeY || 90;
    if (mood === "sleepy" || mood === "rest") {
      return `
        <path d="M72 ${y} q10 8 20 0" fill="none" stroke="#2C241C" stroke-width="4" stroke-linecap="round"/>
        <path d="M108 ${y} q10 8 20 0" fill="none" stroke="#2C241C" stroke-width="4" stroke-linecap="round"/>
      `;
    }
    return `
      <ellipse cx="82" cy="${y}" rx="10" ry="12" fill="#fff"/>
      <ellipse cx="118" cy="${y}" rx="10" ry="12" fill="#fff"/>
      <circle cx="84" cy="${y + 2}" r="5" fill="#2C241C"/>
      <circle cx="120" cy="${y + 2}" r="5" fill="#2C241C"/>
    `;
  }

  function wrapPet(mood, outfit, level, inner) {
    const extra = worn(outfit) || accessory(level || 1);
    const dancing = mood === "cheer" || mood === "dance" || mood === "eat";
    return `
      <svg class="bobo-svg${dancing ? " dance" : ""}${mood === "eat" ? " eat" : ""}" viewBox="0 0 200 180" aria-hidden="true">
        <ellipse cx="100" cy="166" rx="42" ry="7" fill="#E4D5C6"/>
        ${inner}
        ${extra}
      </svg>
    `;
  }

  function petSvg(kind, level, mood, outfit) {
    const safeMood = mood || "happy";
    if (!kind || kind === "bobo") return boboSvg(level, safeMood === "sleepy" ? "rest" : safeMood, outfit);
    if (kind === "dog") {
      return wrapPet(safeMood, outfit, level, `
        <ellipse cx="58" cy="78" rx="18" ry="22" fill="#C4844A"/>
        <ellipse cx="142" cy="78" rx="18" ry="22" fill="#C4844A"/>
        <ellipse cx="100" cy="108" rx="52" ry="46" fill="#E0A15A"/>
        <ellipse cx="100" cy="122" rx="28" ry="20" fill="#F6D7B0"/>
        ${faceBits(safeMood, 96)}
        <ellipse cx="100" cy="118" rx="8" ry="6" fill="#5C3A24"/>
        ${safeMood === "eat" ? `<ellipse cx="100" cy="128" rx="12" ry="8" fill="#5C3A24"/>` : `<path d="M92 126 q8 8 16 0" fill="none" stroke="#5C3A24" stroke-width="3"/>`}
      `);
    }
    if (kind === "cat") {
      return wrapPet(safeMood, outfit, level, `
        <path d="M62 78 L78 40 L96 78 Z" fill="#F2A35A"/>
        <path d="M138 78 L122 40 L104 78 Z" fill="#F2A35A"/>
        <ellipse cx="100" cy="108" rx="50" ry="44" fill="#F6C48A"/>
        ${faceBits(safeMood, 100)}
        <path d="M70 112 h18" stroke="#5C3A24" stroke-width="2"/>
        <path d="M112 112 h18" stroke="#5C3A24" stroke-width="2"/>
        <path d="M96 116 l4 6 4 -6" fill="#E07A7A"/>
      `);
    }
    if (kind === "rabbit") {
      return wrapPet(safeMood, outfit, level, `
        <ellipse cx="78" cy="48" rx="12" ry="28" fill="#F7F1EA"/>
        <ellipse cx="122" cy="48" rx="12" ry="28" fill="#F7F1EA"/>
        <ellipse cx="78" cy="48" rx="6" ry="18" fill="#F3C2C2"/>
        <ellipse cx="122" cy="48" rx="6" ry="18" fill="#F3C2C2"/>
        <ellipse cx="100" cy="112" rx="48" ry="42" fill="#F7F1EA"/>
        ${faceBits(safeMood, 104)}
        <ellipse cx="100" cy="118" rx="6" ry="4" fill="#E07A7A"/>
      `);
    }
    if (kind === "panda") {
      return wrapPet(safeMood, outfit, level, `
        <circle cx="62" cy="70" r="16" fill="#2C241C"/>
        <circle cx="138" cy="70" r="16" fill="#2C241C"/>
        <ellipse cx="100" cy="108" rx="52" ry="46" fill="#F7F4EF"/>
        <ellipse cx="78" cy="100" rx="16" ry="18" fill="#2C241C"/>
        <ellipse cx="122" cy="100" rx="16" ry="18" fill="#2C241C"/>
        <circle cx="80" cy="102" r="5" fill="#fff"/>
        <circle cx="124" cy="102" r="5" fill="#fff"/>
        <ellipse cx="100" cy="118" rx="8" ry="6" fill="#2C241C"/>
      `);
    }
    if (kind === "dino") {
      return wrapPet(safeMood, outfit, level, `
        <path d="M70 70 l8 -16 8 16 8 -14 8 14 8 -16 8 16" fill="#7DCEA0"/>
        <ellipse cx="100" cy="112" rx="54" ry="42" fill="#58B07A"/>
        <ellipse cx="146" cy="96" rx="18" ry="14" fill="#58B07A"/>
        ${faceBits(safeMood, 104)}
        ${safeMood === "eat" ? `<ellipse cx="150" cy="104" rx="8" ry="6" fill="#2C241C"/>` : `<path d="M140 104 h16" stroke="#2C241C" stroke-width="3"/>`}
      `);
    }
    return wrapPet(safeMood, outfit, level, `
      <ellipse cx="64" cy="72" rx="14" ry="16" fill="#E09A45"/>
      <ellipse cx="136" cy="72" rx="14" ry="16" fill="#E09A45"/>
      <ellipse cx="100" cy="110" rx="52" ry="44" fill="#F0B15A"/>
      <circle cx="78" cy="100" r="6" fill="#5C3A24"/>
      <circle cx="118" cy="96" r="5" fill="#5C3A24"/>
      <circle cx="130" cy="112" r="4" fill="#5C3A24"/>
      <circle cx="70" cy="118" r="4" fill="#5C3A24"/>
      ${faceBits(safeMood, 102)}
      <path d="M150 130 q20 10 8 22" fill="none" stroke="#E09A45" stroke-width="8" stroke-linecap="round"/>
    `);
  }

  return { boboSvg, petSvg };
});
