(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Pictures of 學數學 that need any length or height: 長短 (pencil, crayon, snake) and 高矮 (flower,
  // tree, tower of blocks), in the look of the other pictures (soft fills, a warm brown
  // line). size is 0-1 of the longest. Things to compare always start from the same line, at
  // the left or on the ground, so only the size tells them apart. Also the plate and the
  // train's carriage.
  const LINE = "#7b5a45";
  const SETS = [
    { fill: "#f6c453", dark: "#e0a12c" },
    { fill: "#8fc3ea", dark: "#5f9fd0" },
    { fill: "#f7a8c0", dark: "#e07f9f" },
    { fill: "#a9dcc8", dark: "#74bfa3" },
  ];
  const pen = (width) => `stroke="${LINE}" stroke-width="${width || 2.4}" stroke-linejoin="round" stroke-linecap="round"`;
  const color = (index) => SETS[((Number(index) || 0) % SETS.length + SETS.length) % SETS.length];

  const LONG = { w: 300, h: 46 };
  const TALL = { w: 130, h: 250 };

  const LONG_ART = {
    pencil(len, c) {
      return `<rect x="2" y="9" width="17" height="28" rx="6" fill="#f48f9b" ${pen()}/><rect x="16" y="9" width="11" height="28" fill="#d9e2ea" ${pen()}/>`
        + `<rect x="27" y="9" width="${len - 58}" height="28" fill="${c.fill}" ${pen()}/><path d="M31 18 H${len - 36}" stroke="#fff" stroke-width="3" opacity=".6"/><path d="M29 29 H${len - 33}" stroke="${c.dark}" stroke-width="2"/>`
        + `<path d="M${len - 31} 9 L${len} 23 L${len - 31} 37 Z" fill="#fde7c8" ${pen()}/><path d="M${len - 10} 18.5 L${len} 23 L${len - 10} 27.5 Z" fill="#4a3a2e" ${pen(1.6)}/>`;
    },
    crayon(len, c) {
      return `<rect x="2" y="8" width="${len - 32}" height="30" rx="5" fill="${c.fill}" ${pen()}/><path d="M12 8 V38 M${len - 42} 8 V38" stroke="${c.dark}" stroke-width="4"/>`
        + `<path d="M22 23 q6 -8 12 0 t12 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`
        + `<path d="M${len - 30} 11 L${len - 6} 17 Q${len} 23 ${len - 6} 29 L${len - 30} 35 Z" fill="${c.dark}" ${pen()}/>`;
    },
    snake(len, c) {
      const stripes = [];
      for (let x = 34; x < len - 56; x += 24) stripes.push(`M${x} 13 V33`);
      return `<path d="M3 23 L30 13 H${len - 24} a20 14 0 0 1 0 20 H30 Z" fill="${c.fill}" ${pen()}/>`
        + `<path d="${stripes.join(" ")}" stroke="${c.dark}" stroke-width="6" stroke-linecap="round" fill="none"/>`
        + `<ellipse cx="${len - 24}" cy="22" rx="21" ry="17" fill="${c.fill}" ${pen()}/><circle cx="${len - 20}" cy="17" r="2.6" fill="#4a3a2e"/><circle cx="${len - 10}" cy="17" r="2.6" fill="#4a3a2e"/>`
        + `<path d="M${len - 21} 26 q6 5 12 0" fill="none" ${pen(2)}/><ellipse cx="${len - 28}" cy="25" rx="3.4" ry="2.2" fill="#f48f9b" opacity=".8"/>`;
    },
  };

  const GROUND = 244;
  const TALL_ART = {
    flower(high, c) {
      const top = GROUND - high + 28;
      const petals = [0, 1, 2, 3, 4, 5].map((i) => {
        const a = (Math.PI * 2 * i) / 6;
        return `<circle cx="${(65 + 16 * Math.cos(a)).toFixed(1)}" cy="${(top + 16 * Math.sin(a)).toFixed(1)}" r="12" fill="${c.fill}" ${pen(2.2)}/>`;
      }).join("");
      return `<path d="M65 ${GROUND} V${top}" stroke="${LINE}" stroke-width="11"/><path d="M65 ${GROUND} V${top}" stroke="#7cc06a" stroke-width="6.5"/>`
        + `<path d="M65 ${GROUND - 14} q10 -20 34 -16 q-6 22 -34 16z M65 ${GROUND - 14} q-10 -20 -34 -16 q6 22 34 16z" fill="#9fd48d" ${pen(2.2)}/>${petals}`
        + `<circle cx="65" cy="${top}" r="11.5" fill="#fff0c2" ${pen(2.2)}/><circle cx="61" cy="${top - 2}" r="1.7" fill="${LINE}"/><circle cx="69" cy="${top - 2}" r="1.7" fill="${LINE}"/><path d="M62 ${top + 3} q3 3 6 0" fill="none" ${pen(1.6)}/>`;
    },
    tree(high, c) {
      const top = GROUND - high;
      const crown = 74;
      return `<rect x="55" y="${top + crown - 14}" width="20" height="${high - crown + 14}" fill="#c98d5b" ${pen()}/>`
        + `<path d="M65 ${top + 2} C88 ${top} 98 ${top + 16} 94 ${top + 26} C112 ${top + 34} 108 ${top + 62} 88 ${top + 64} C82 ${top + 76} 48 ${top + 76} 42 ${top + 64} C22 ${top + 62} 18 ${top + 34} 36 ${top + 26} C32 ${top + 16} 42 ${top} 65 ${top + 2} Z" fill="#8fd07d" ${pen()}/>`
        + `<circle cx="48" cy="${top + 44}" r="5.5" fill="${c.fill}" ${pen(1.8)}/><circle cx="80" cy="${top + 38}" r="5.5" fill="${c.fill}" ${pen(1.8)}/><circle cx="64" cy="${top + 56}" r="5.5" fill="${c.fill}" ${pen(1.8)}/><circle cx="62" cy="${top + 22}" r="5.5" fill="${c.fill}" ${pen(1.8)}/>`;
    },
    // A tower's height is a number of whole blocks.
    tower(high, c) {
      const count = towerBlocks(high / (GROUND - 4));
      return Array.from({ length: count }, (_, i) => {
        const y = GROUND - (i + 1) * 30;
        const fill = SETS[(SETS.indexOf(c) + i) % SETS.length].fill;
        return `<rect x="42" y="${y}" width="46" height="30" rx="5" fill="${fill}" ${pen()}/><path d="M49 ${y + 9} q1 -3 6 -3" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`;
      }).join("");
    },
  };
  function towerBlocks(size) {
    return Math.max(1, Math.round(size * 8));
  }

  // Things of 長短: every picture is as wide as the longest, the thing starts at the left.
  function long(art, size, colorIndex) {
    const draw = LONG_ART[art] || LONG_ART.pencil;
    return `<svg class="mt-art mt-long" viewBox="0 0 ${LONG.w} ${LONG.h}" aria-hidden="true" focusable="false">${draw(Math.round(size * (LONG.w - 4)), color(colorIndex))}</svg>`;
  }

  // Things of 高矮: every picture is as high as the tallest, the thing stands on the ground.
  function tall(art, size, colorIndex) {
    const draw = TALL_ART[art] || TALL_ART.flower;
    return `<svg class="mt-art mt-tall" viewBox="0 0 ${TALL.w} ${TALL.h}" aria-hidden="true" focusable="false">${draw(Math.round(size * (GROUND - 4)), color(colorIndex))}<path d="M6 ${GROUND + 2} H${TALL.w - 6}" stroke="#c98d5b" stroke-width="6" stroke-linecap="round"/></svg>`;
  }

  // An empty plate; the things on it are pictures laid over it.
  function plate() {
    return `<svg class="mt-plate-art" viewBox="0 0 160 60" aria-hidden="true" focusable="false" preserveAspectRatio="none"><ellipse cx="80" cy="30" rx="77" ry="27" fill="#fff" ${pen()}/><ellipse cx="80" cy="27" rx="60" ry="18" fill="#eaf6ff" stroke="#8fc3ea" stroke-width="2"/></svg>`;
  }

  return { long, tall, plate, towerBlocks, LONG_NAMES: Object.keys(LONG_ART), TALL_NAMES: Object.keys(TALL_ART) };
});
