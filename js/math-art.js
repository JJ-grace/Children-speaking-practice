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

  // ---------- the logic questions (js/logic.js) ----------
  const FILL = { red: "#f48f9b", blue: "#8fc3ea", yellow: "#f6c453", green: "#9fd48d" };
  const SHAPE = {
    circle: `<circle cx="50" cy="50" r="40"`,
    square: `<rect x="13" y="13" width="74" height="74" rx="9"`,
    triangle: `<path d="M50 9 L93 86 H7 Z"`,
    star: `<path d="M50 6 L62 37 L95 39 L69 60 L78 92 L50 74 L22 92 L31 60 L5 39 L38 37 Z"`,
  };
  // A shape with a small face, always the same way up.
  function shape(name, fill) {
    const y = name === "triangle" ? 60 : name === "star" ? 50 : 47;
    return `<svg class="mt-art mt-shape" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${SHAPE[name] || SHAPE.circle} fill="${FILL[fill] || FILL.red}" ${pen(4)}/>`
      + `<circle cx="39" cy="${y}" r="3.8" fill="${LINE}"/><circle cx="61" cy="${y}" r="3.8" fill="${LINE}"/><path d="M43 ${y + 9} q7 7 14 0" fill="none" ${pen(3)}/></svg>`;
  }

  // A piece made of squares. Every piece is drawn at one scale (box squares across).
  function piece(cells, fill, box) {
    const size = 20;
    const across = box || 4;
    const w = Math.max(...cells.map(([x]) => x)) + 1;
    const h = Math.max(...cells.map(([, y]) => y)) + 1;
    const left = ((across - w) * size) / 2 + 3;
    const top = ((across - h) * size) / 2 + 3;
    return `<svg class="mt-art mt-piece" viewBox="0 0 ${across * size + 6} ${across * size + 6}" aria-hidden="true" focusable="false">${cells.map(([x, y]) => `<rect x="${left + x * size}" y="${top + y * size}" width="${size}" height="${size}" rx="3" fill="${FILL[fill] || FILL.green}" ${pen(1.8)}/>`).join("")}</svg>`;
  }

  // Blocks in a corner. One unit across is A, one step down is A / 2 and a block is A high, so the
  // picture is the one js/logic.js checks. Each layer has its own colour.
  const A = 40;
  const LAYERS = [["#f6c453", "#e8b23d", "#d79c2b"], ["#f7a8a8", "#ea8f8f", "#da7b7b"], ["#8fc3ea", "#74b1de", "#5d9dcc"]];
  const poly = (points, fill, extra) => `<path d="M${points.map(([x, y]) => `${x} ${y}`).join(" L")} Z" fill="${fill}" ${extra || pen(2)}/>`;
  // What is written on a block goes on its top, or on a side when another block stands on it.
  const SPOT = { top: [0, A / 2 + 9], left: [-A / 2, 1.25 * A + 9], right: [A / 2, 1.25 * A + 9] };
  function block(x, y, z, face, side) {
    const X = (x - y) * A;
    const Y = ((x + y) * A) / 2 - (z + 1) * A;
    const [top, left, right] = LAYERS[z % LAYERS.length];
    return poly([[X, Y], [X + A, Y + A / 2], [X, Y + A], [X - A, Y + A / 2]], top)
      + poly([[X - A, Y + A / 2], [X, Y + A], [X, Y + 2 * A], [X - A, Y + 1.5 * A]], left)
      + poly([[X + A, Y + A / 2], [X, Y + A], [X, Y + 2 * A], [X + A, Y + 1.5 * A]], right)
      + (face ? `<text x="${X + SPOT[side || "top"][0]}" y="${Y + SPOT[side || "top"][1]}" text-anchor="middle" font-size="26" font-weight="900" fill="#4a3a2e">${face}</text>` : "");
  }
  // The floor and the two walls behind.
  function corner(nx, ny, high) {
    const up = (high + 0.35) * A;
    const wall = `stroke="#d9c8b2" stroke-width="2" stroke-linejoin="round"`;
    const squares = [];
    for (let x = 0; x < nx; x += 1) {
      for (let y = 0; y < ny; y += 1) {
        const X = (x - y) * A;
        const Y = ((x + y) * A) / 2;
        squares.push(poly([[X, Y], [X + A, Y + A / 2], [X, Y + A], [X - A, Y + A / 2]], "#efe2cf", wall));
      }
    }
    return poly([[0, 0], [0, -up], [nx * A, (nx * A) / 2 - up], [nx * A, (nx * A) / 2]], "#fbf3e6", wall)
      + poly([[0, 0], [0, -up], [-ny * A, (ny * A) / 2 - up], [-ny * A, (ny * A) / 2]], "#f6ead8", wall) + squares.join("");
  }
  function frame(inner, left, top, w, h) {
    return `<svg class="mt-blocks" viewBox="${left - 4} ${top - 4} ${w + 8} ${h + 8}" focusable="false">${inner}</svg>`;
  }
  const highest = (heights) => Math.max(...heights.map((row) => Math.max(...row)));

  // The pile. list: its blocks in drawing order (logic.blocksOf); face(i, block) is what is written
  // on top of a block, wrap(i, svg) lets each one be tapped.
  function pile(heights, list, opts) {
    const o = opts || {};
    const nx = heights.length;
    const ny = heights[0].length;
    const high = highest(heights);
    const at = (x, y) => (heights[x] && heights[x][y]) || 0;
    const drawn = list.map((b, i) => {
      const side = at(b.x, b.y) === b.z + 1 ? "top" : at(b.x, b.y + 1) <= b.z ? "left" : "right";
      const svg = block(b.x, b.y, b.z, o.face ? o.face(i) : "", side);
      return o.wrap ? o.wrap(i, svg) : svg;
    }).join("");
    const up = (high + 0.35) * A;
    return frame(corner(nx, ny, high) + drawn, -ny * A, -up, (nx + ny) * A, up + ((nx + ny) * A) / 2);
  }

  // The pile taken apart: its layers side by side, the top one first, every block numbered.
  function apart(heights) {
    const nx = heights.length;
    const ny = heights[0].length;
    const high = highest(heights);
    const wide = (nx + ny) * A + 16;
    let n = 0;
    let out = "";
    for (let z = high - 1; z >= 0; z -= 1) {
      let layer = "";
      for (let s = 0; s < nx + ny; s += 1) {
        for (let x = 0; x < nx; x += 1) {
          const y = s - x;
          if (y < 0 || y >= ny || heights[x][y] <= z) continue;
          n += 1;
          layer += `<g transform="translate(0 ${z * A})">${block(x, y, z, n)}</g>`;
        }
      }
      out += `<g transform="translate(${(high - 1 - z) * wide} 0)">${layer}</g>`;
    }
    return frame(out, -ny * A, -A, high * wide - 16, A + ((nx + ny) * A) / 2);
  }

  return { shape, piece, pile, apart, long, tall, plate, towerBlocks, LONG_NAMES: Object.keys(LONG_ART), TALL_NAMES: Object.keys(TALL_ART) };
});
