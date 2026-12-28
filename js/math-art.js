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
  // at, line: a dashed line at the end of the one that is meant (at, 0 to 1 of the longest), as far
  // drawn as line says (0 to 1); js/math-show.js.
  const mark = (path, line) => (line ? `<path d="${path}" fill="none" stroke="#e0662f" stroke-width="5" stroke-dasharray="9 7" stroke-linecap="round" opacity="${two(line)}"/>` : "");
  function long(art, size, colorIndex, at, line) {
    const draw = LONG_ART[art] || LONG_ART.pencil;
    return `<svg class="mt-art mt-long" viewBox="0 0 ${LONG.w} ${LONG.h}" aria-hidden="true" focusable="false">${draw(Math.round(size * (LONG.w - 4)), color(colorIndex))}${mark(`M${Math.round((at || 0) * (LONG.w - 4)) + 1} -16 V${LONG.h + 16}`, line)}</svg>`;
  }

  // Things of 高矮: every picture is as high as the tallest, the thing stands on the ground.
  function tall(art, size, colorIndex, at, line) {
    const draw = TALL_ART[art] || TALL_ART.flower;
    return `<svg class="mt-art mt-tall" viewBox="0 0 ${TALL.w} ${TALL.h}" aria-hidden="true" focusable="false">${draw(Math.round(size * (GROUND - 4)), color(colorIndex))}<path d="M6 ${GROUND + 2} H${TALL.w - 6}" stroke="#c98d5b" stroke-width="6" stroke-linecap="round"/>${mark(`M-10 ${GROUND - Math.round((at || 0) * (GROUND - 4))} H${TALL.w + 10}`, line)}</svg>`;
  }

  // An empty plate; the things on it are pictures laid over it.
  function plate() {
    return `<svg class="mt-plate-art" viewBox="0 0 160 60" aria-hidden="true" focusable="false" preserveAspectRatio="none"><ellipse cx="80" cy="30" rx="77" ry="27" fill="#fff" ${pen()}/><ellipse cx="80" cy="27" rx="60" ry="18" fill="#eaf6ff" stroke="#8fc3ea" stroke-width="2"/></svg>`;
  }

  // ---------- the logic questions (js/logic.js) ----------
  const FILL = { red: "#f48f9b", blue: "#8fc3ea", yellow: "#f6c453", green: "#9fd48d", gray: "#ddd2c4" };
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
  // A colour by itself (two rules in one row).
  const dab = (fill) => `<svg class="mt-art mt-dab" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M22 50 C16 22 50 10 68 24 C92 26 92 60 78 74 C62 96 28 88 22 50 Z" fill="${FILL[fill]}" ${pen(4)}/></svg>`;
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
  // From where it is seen: flat is how deep a square of the floor is drawn (0.5 in the pile of the
  // questions, 1 straight from above), tall how high a block is (1, and 0 from above). seen(t) goes
  // from the one (0) to the other (1) the way a camera would, along a circle.
  const SEEN = { flat: 0.5, tall: 1 };
  function seen(t) {
    if (!(t > 0)) return SEEN;
    if (t >= 1) return { flat: 1, tall: 0 };
    const angle = (Math.PI / 6) * (1 + 2 * t);
    return { flat: Math.sin(angle), tall: Math.cos(angle) / Math.cos(Math.PI / 6) };
  }
  const two = (n) => Math.round(n * 100) / 100;
  function block(x, y, z, face, side, cam, colors) {
    const { flat, tall } = cam || SEEN;
    const X = (x - y) * A;
    const Y = two((x + y) * A * flat - (z + 1) * A * tall);
    const half = two(Y + A * flat);
    const near = two(Y + 2 * A * flat);
    const down = two(A * tall);
    const [top, left, right] = colors || LAYERS[z % LAYERS.length];
    return poly([[X, Y], [X + A, half], [X, near], [X - A, half]], top)
      + (down ? poly([[X - A, half], [X, near], [X, two(near + down)], [X - A, two(half + down)]], left)
        + poly([[X + A, half], [X, near], [X, two(near + down)], [X + A, two(half + down)]], right) : "")
      + (face ? `<text x="${X + SPOT[side || "top"][0]}" y="${Y + SPOT[side || "top"][1]}" text-anchor="middle" font-size="26" font-weight="900" fill="#4a3a2e">${face}</text>` : "");
  }
  // The floor and the two walls behind.
  function corner(nx, ny, high, cam) {
    const { flat, tall } = cam || SEEN;
    const up = two((high + 0.35) * A * tall);
    const wall = `stroke="#d9c8b2" stroke-width="2" stroke-linejoin="round"`;
    const squares = [];
    for (let x = 0; x < nx; x += 1) {
      for (let y = 0; y < ny; y += 1) {
        const X = (x - y) * A;
        const Y = two((x + y) * A * flat);
        const half = two(Y + A * flat);
        squares.push(poly([[X, Y], [X + A, half], [X, two(Y + 2 * A * flat)], [X - A, half]], "#efe2cf", wall));
      }
    }
    const [endX, endY] = [two(nx * A * flat), two(ny * A * flat)];
    return (up ? poly([[0, 0], [0, -up], [nx * A, two(endX - up)], [nx * A, endX]], "#fbf3e6", wall)
      + poly([[0, 0], [0, -up], [-ny * A, two(endY - up)], [-ny * A, endY]], "#f6ead8", wall) : "") + squares.join("");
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
  // 從上面看 explained (TY, 2026-12-24: 「從上面看的解答 可以用動畫解釋嗎」): the same pile while the
  // eye goes up, t from 0 (the pile of the question) to 1 (straight from above, which is the
  // picture on the right card).
  function pileFrom(heights, list, t) {
    const nx = heights.length;
    const ny = heights[0].length;
    const high = highest(heights);
    const cam = seen(t);
    const up = (high + 0.35) * A * cam.tall;
    return frame(corner(nx, ny, high, cam) + list.map((b) => block(b.x, b.y, b.z, "", "top", cam)).join(""), -ny * A, two(-up), (nx + ny) * A, two(up + (nx + ny) * A * cam.flat));
  }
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

  // ---------- the harder logic questions (js/logic-hard.js) ----------
  const GHOST = ["rgba(255,255,255,0.72)", "rgba(255,255,255,0.55)", "rgba(255,255,255,0.4)"];
  const DASH = `stroke="#d9921a" stroke-width="2.4" stroke-dasharray="6 4" stroke-linejoin="round"`;
  function ghost(x, y, z, face) {
    const X = (x - y) * A;
    const Y = ((x + y) * A) / 2 - (z + 1) * A;
    return poly([[X, Y], [X + A, Y + A / 2], [X, Y + A], [X - A, Y + A / 2]], GHOST[0], DASH)
      + poly([[X - A, Y + A / 2], [X, Y + A], [X, Y + 2 * A], [X - A, Y + 1.5 * A]], GHOST[1], DASH)
      + poly([[X + A, Y + A / 2], [X, Y + A], [X, Y + 2 * A], [X + A, Y + 1.5 * A]], GHOST[2], DASH)
      + (face ? `<text x="${X}" y="${Y + A / 2 + 9}" text-anchor="middle" font-size="26" font-weight="900" fill="#d9921a">${face}</text>` : "");
  }

  // 還缺幾塊: a pile in a clear box, block marks on its two walls. With show, the missing blocks
  // are drawn where they go.
  function box(heights, high, show) {
    return boxFill(heights, high, null, show);
  }
  // The missing blocks in the order they are put in: from the bottom up, from the back to the
  // front, so nothing is ever in front of the place the next one goes.
  function gaps(heights, high) {
    const out = [];
    const nx = heights.length;
    const ny = heights[0].length;
    for (let z = 0; z < high; z += 1) {
      for (let s = 0; s < nx + ny; s += 1) {
        for (let x = 0; x < nx; x += 1) {
          const y = s - x;
          if (y >= 0 && y < ny && heights[x][y] <= z) out.push({ x, y, z });
        }
      }
    }
    return out;
  }
  const ADDED = ["#c4ead9", "#9fd6c0", "#7fc2a8"];
  // The answer of 還缺幾塊 (TY, 2026-12-25: 「這個說明也要動畫」). now: count blocks are in, the next
  // one is on its way down (drop, 0 to 1), room above the box for it (room), and at the end the
  // layers slide apart (open, 0 to 1) so that every number can be seen.
  function boxFill(heights, high, now, show) {
    const { count, drop, room, open } = Object.assign({ count: 0, drop: 0, room: 0, open: 0 }, now);
    const nx = heights.length;
    const ny = heights[0].length;
    const mark = `stroke="#e3d3bd" stroke-width="2"`;
    const edge = `fill="none" stroke="#8fb9d6" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    let back = "";
    for (let z = 0; z < high; z += 1) {
      for (let x = 0; x < nx; x += 1) back += poly([[x * A, (x * A) / 2 - z * A], [x * A, (x * A) / 2 - (z + 1) * A], [(x + 1) * A, ((x + 1) * A) / 2 - (z + 1) * A], [(x + 1) * A, ((x + 1) * A) / 2 - z * A]], "#fbf3e6", mark);
      for (let y = 0; y < ny; y += 1) back += poly([[-y * A, (y * A) / 2 - z * A], [-y * A, (y * A) / 2 - (z + 1) * A], [-(y + 1) * A, ((y + 1) * A) / 2 - (z + 1) * A], [-(y + 1) * A, ((y + 1) * A) / 2 - z * A]], "#f6ead8", mark);
    }
    const missing = gaps(heights, high);
    const order = new Map(missing.map((one, i) => [`${one.x},${one.y},${one.z}`, i]));
    const full = (x, y, z) => x < nx && y < ny && z < high && (heights[x][y] > z || order.get(`${x},${y},${z}`) < count);
    const wide = (nx + ny) * A + 16;
    let inner = "";
    for (let z = 0; z < high; z += 1) {
      let layer = "";
      for (let s = 0; s < nx + ny; s += 1) {
        for (let x = 0; x < nx; x += 1) {
          const y = s - x;
          if (y < 0 || y >= ny) continue;
          const at = order.get(`${x},${y},${z}`);
          if (at === undefined) layer += block(x, y, z, "");
          else if (at < count) {
            // The number is on top, or on a side that can be seen.
            const side = open || !full(x, y, z + 1) ? "top" : !full(x, y + 1, z) ? "left" : !full(x + 1, y, z) ? "right" : "";
            layer += block(x, y, z, side && String(at + 1), side, null, ADDED);
          } else if (show || (at === count && drop > 0)) layer += ghost(x, y, z, "");
        }
      }
      inner += open ? `<g transform="translate(${two((high - 1 - z) * wide * open)} ${two(z * A * open)})">${layer}</g>` : layer;
    }
    if (drop > 0 && count < missing.length) {
      const one = missing[count];
      inner += `<g opacity="${two(Math.min(1, drop * 4))}" transform="translate(0 ${two(-(1 - drop) * 0.95 * A)})">${block(one.x, one.y, one.z, String(count + 1), "top", null, ADDED)}</g>`;
    }
    const up = high * A;
    const R = [nx * A, (nx * A) / 2];
    const L = [-ny * A, (ny * A) / 2];
    const F = [(nx - ny) * A, ((nx + ny) * A) / 2];
    const front = `<path d="M${R[0]} ${R[1]} V${R[1] - up} L${F[0]} ${F[1] - up} L${L[0]} ${L[1] - up} V${L[1]} L${F[0]} ${F[1]} Z M${F[0]} ${F[1]} V${F[1] - up} M${R[0]} ${R[1] - up} L0 ${-up} L${L[0]} ${L[1] - up}" ${edge}/>`;
    const whole = open < 1 ? [corner(nx, ny, -0.35) + back, front].map((part) => (open ? `<g opacity="${two(1 - open)}">${part}</g>` : part)) : ["", ""];
    const above = up + room * 0.95 * A;
    const mix = (from, to) => two(from + (to - from) * open);
    const deep = ((nx + ny) * A) / 2;
    return frame(whole[0] + inner + whole[1], -ny * A, mix(-above, -A), mix((nx + ny) * A, high * wide - 16), mix(above + deep, A + deep));
  }

  // 從上面看: the floor squares with the colour of the block on top, the corner at the top.
  // 數積木 explained: open slides the layers from the pile to side by side (apart), count is how
  // many have their number, in the order of apart.
  function pileOpen(heights, now) {
    const { open, count } = Object.assign({ open: 0, count: 0 }, now);
    const nx = heights.length;
    const ny = heights[0].length;
    const high = highest(heights);
    const wide = (nx + ny) * A + 16;
    const layers = [];
    let n = 0;
    for (let z = high - 1; z >= 0; z -= 1) {
      let layer = "";
      for (let s = 0; s < nx + ny; s += 1) {
        for (let x = 0; x < nx; x += 1) {
          const y = s - x;
          if (y < 0 || y >= ny || heights[x][y] <= z) continue;
          n += 1;
          layer += block(x, y, z, n <= count ? String(n) : "");
        }
      }
      layers.unshift(`<g transform="translate(${two((high - 1 - z) * wide * open)} ${two(z * A * open)})">${layer}</g>`);
    }
    const up = (high + 0.35) * A;
    const deep = ((nx + ny) * A) / 2;
    const mix = (from, to) => two(from + (to - from) * open);
    const room = open < 1 ? `<g opacity="${two(1 - open)}">${corner(nx, ny, high)}</g>` : "";
    return frame(room + layers.join(""), -ny * A, mix(-up, -A), mix((nx + ny) * A, high * wide - 16), mix(up + deep, A + deep));
  }
  function topView(tops) {
    const nx = tops.length;
    const ny = tops[0].length;
    const d = 26;
    let out = "";
    for (let x = 0; x < nx; x += 1) {
      for (let y = 0; y < ny; y += 1) {
        const X = (x - y) * d;
        const Y = (x + y) * d;
        const h = tops[x][y];
        out += poly([[X, Y], [X + d, Y + d], [X, Y + 2 * d], [X - d, Y + d]], h ? LAYERS[h - 1][0] : "#efe2cf", h ? pen(2.4) : `stroke="#d9c8b2" stroke-width="2" stroke-linejoin="round"`);
      }
    }
    const all = 3 + 2;
    const left = ((nx - ny) * d) / 2 - (all * d) / 2;
    const down = ((nx + ny) * d) / 2 - (all * d) / 2;
    return `<svg class="mt-art mt-top" viewBox="${left - 3} ${down - 3} ${all * d + 6} ${all * d + 6}" aria-hidden="true" focusable="false">${out}</svg>`;
  }

  // A clear sheet with some coloured squares.
  function sheet(cells) {
    const s = 28;
    const grid = Array.from({ length: 9 }, (_, i) => `<rect x="${8 + (i % 3) * s}" y="${8 + Math.floor(i / 3) * s}" width="${s}" height="${s}" fill="none" stroke="#e3d3bd" stroke-width="1.6"/>`).join("");
    return `<svg class="mt-art mt-sheet" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect x="3" y="3" width="94" height="94" rx="9" fill="#fff" stroke="#c9b59c" stroke-width="3"/>${grid}${cells.map(([x, y, fill]) => `<rect x="${8 + x * s + 1}" y="${8 + y * s + 1}" width="${s - 2}" height="${s - 2}" rx="4" fill="${FILL[fill]}" ${pen(2)}/>`).join("")}</svg>`;
  }

  // Paper with holes, a fold line down the middle. folded: the left half lies on the right one.
  const HOLE_AT = (x, y) => [14 + x * 24, 14 + y * 24];
  const HOLE = (x, y) => `<circle cx="${HOLE_AT(x, y)[0]}" cy="${HOLE_AT(x, y)[1]}" r="7.5" fill="#f7efe3" ${pen(2.4)}/>`;
  // Three sheets: the outer ones slide onto the middle one.
  function overThree(a, [b, c], join) {
    const inner = (cells, clear) => sheet(cells).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/^<rect[^>]*>/, `<rect x="3" y="3" width="94" height="94" rx="9" fill="#fff" fill-opacity="${clear ? two(1 - join) : 1}" stroke="#c9b59c" stroke-width="3"/>`);
    const plus = join < 1 ? [110, 230].map((x) => `<path d="M${x} 41 v18 M${x - 9} 50 h18" stroke="#d9921a" stroke-width="4.5" stroke-linecap="round" opacity="${two(Math.max(0, 1 - join * 3))}"/>`).join("") : "";
    const at = (x) => two(x + (120 - x) * join);
    return `<svg class="mt-art mt-sheets" viewBox="0 0 340 100" aria-hidden="true" focusable="false"><g transform="translate(${at(0)} 0)">${inner(a)}</g>${plus}<g transform="translate(120 0)">${inner(b, true)}</g><g transform="translate(${at(240)} 0)">${inner(c, true)}</g></svg>`;
  }
  // 疊起來 explained: the two sheets slide onto each other (join, 0 to 1).
  function overFrom(a, b, join) {
    if (Array.isArray(b[0][0])) return overThree(a, b, join);
    const inner = (cells) => sheet(cells).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    const plus = join < 1 ? `<path d="M120 38 v24 M108 50 h24" stroke="#d9921a" stroke-width="5" stroke-linecap="round" opacity="${two(Math.max(0, 1 - join * 3))}"/>` : "";
    const above = inner(b).replace(/^<rect[^>]*>/, `<rect x="3" y="3" width="94" height="94" rx="9" fill="#fff" fill-opacity="${two(1 - join)}" stroke="#c9b59c" stroke-width="3"/>`);
    return `<svg class="mt-art mt-sheets" viewBox="0 0 240 100" aria-hidden="true" focusable="false"><g transform="translate(${two(70 * join)} 0)">${inner(a)}</g>${plus}<g transform="translate(${two(140 - 70 * join)} 0)">${above}</g></svg>`;
  }
  // Folded twice, to the right and then down; open goes 0 to 1 (down again) and 1 to 2 (to the left).
  // The hole of the quarter that shows comes back in every quarter.
  function paperTwice([[x, y]], now) {
    const { open, pair } = Object.assign({ open: 0, pair: 0 }, now);
    const up = Math.min(1, open);
    const out = Math.max(0, open - 1);
    const BLUE = "#8fc3ea";
    const BACK = "#a9d3f0";
    const frame = (inner) => `<svg class="mt-art mt-paper" viewBox="0 0 100 100" style="overflow:visible" aria-hidden="true" focusable="false">${inner}</svg>`;
    const outline = `<rect x="2" y="2" width="96" height="96" rx="5" fill="none" stroke="#b9cfdf" stroke-width="2.4" stroke-dasharray="6 5"/>`;
    const arrow = (d, tip) => `<path d="${d}" fill="none" stroke="#f0b429" stroke-width="5" stroke-linecap="round"/><path d="${tip}" fill="none" stroke="#f0b429" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    const [cx, cy] = HOLE_AT(x, y);
    const hole = (hx, hy, rx, ry) => `<ellipse cx="${two(hx)}" cy="${two(hy)}" rx="${two(rx)}" ry="${two(ry)}" fill="#f7efe3" ${pen(2.4)}/>`;
    const sheetAt = (left, top, w, h, fill) => `<rect x="${two(left)}" y="${two(top)}" width="${two(w)}" height="${two(h)}" rx="4" fill="${fill}" ${pen(2.6)}/>`;
    if (!open) {
      return frame(outline + `<path d="M50 4 V96 M4 50 H96" stroke="#b9cfdf" stroke-width="2.4" stroke-dasharray="6 5"/>${sheetAt(50, 50, 48, 48, BLUE)}<path d="M52 94 V52 H94" fill="none" stroke="#5d9dcc" stroke-width="4"/>${hole(cx, cy, 7.5, 7.5)}`
        + arrow("M14 26 C18 8 40 8 48 20", "M37 20 L50 25 L52 11") + arrow("M74 12 C92 16 94 34 82 42", "M84 30 L80 44 L94 45"));
    }
    // First the upper quarter swings up over the fold in the middle.
    const turn = Math.cos(Math.PI * up);
    const tall = 48 * Math.abs(turn);
    const flapTop = turn > 0 ? 50 : 50 - tall;
    let inner = outline + sheetAt(50, 50, 48, 48, BLUE) + hole(cx, cy, 7.5, 7.5) + sheetAt(50, flapTop, 48, tall, turn > 0 ? BLUE : BACK) + hole(cx, 50 + (cy - 50) * turn, 7.5, 7.5 * Math.abs(turn));
    if (out) {
      const side = Math.cos(Math.PI * out);
      const wide = 48 * Math.abs(side);
      const flapLeft = side > 0 ? 50 : 50 - wide;
      inner += sheetAt(flapLeft, 2, wide, 96, side > 0 ? BLUE : BACK) + [cy, 100 - cy].map((hy) => hole(50 + (cx - 50) * side, hy, 7.5 * Math.abs(side), 7.5)).join("");
    }
    if (open >= 2) inner += `<path d="M50 4 V96 M4 50 H96" stroke="#fff" stroke-width="2.4" stroke-dasharray="6 5"/>`;
    if (pair) inner += [[cx, cy], [cx, 100 - cy], [100 - cx, cy], [100 - cx, 100 - cy]].map(([hx, hy]) => `<circle cx="${hx}" cy="${hy}" r="11" fill="none" stroke="#f0b429" stroke-width="3.4" opacity="${two(pair)}"/>`).join("");
    return frame(inner);
  }
  function paper(holes, folded, twice) {
    const sheetOf = (x, w) => `<rect x="${x}" y="2" width="${w}" height="96" rx="5" fill="#8fc3ea" ${pen(2.6)}/>`;
    if (!folded) return `<svg class="mt-art mt-paper" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${sheetOf(2, 96)}<path d="M50 4 V96${twice ? " M4 50 H96" : ""}" stroke="#fff" stroke-width="2.4" stroke-dasharray="6 5"/>${holes.map(([x, y]) => HOLE(x, y)).join("")}</svg>`;
    return `<svg class="mt-art mt-paper" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect x="2" y="2" width="48" height="96" rx="5" fill="none" stroke="#b9cfdf" stroke-width="2.4" stroke-dasharray="6 5"/>${sheetOf(50, 48)}`
      + `<path d="M52 6 V94" stroke="#5d9dcc" stroke-width="4"/>${holes.map(([x, y]) => HOLE(x, y)).join("")}<path d="M16 50 C20 24 34 24 40 40" fill="none" stroke="#f0b429" stroke-width="5" stroke-linecap="round"/><path d="M30 38 L42 44 L46 30" fill="none" stroke="#f0b429" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  // A pile of n flat blocks, for a row that grows.
  // 剪紙 explained: open goes from 0 (the folded paper of the question) to 1 (the sheet laid flat);
  // then pair, 0 to 1, draws from each hole to its twin across the fold.
  function paperFrom(holes, now) {
    const { open, pair } = Object.assign({ open: 0, pair: 0 }, now);
    if (!open) return paper(holes, true);
    const turn = Math.cos(Math.PI * open);
    const lift = 7 * Math.sin(Math.PI * open);
    // The half on top swings over; the nearer edge looks a little bigger.
    const X = (x) => two(50 + (x - 50) * turn);
    const Y = (x, y) => two(50 + (y - 50) * (1 + (lift / 48) * ((x - 50) / 48)));
    const flap = `<path d="M50 2 L${X(98)} ${Y(98, 2)} L${X(98)} ${Y(98, 98)} L50 98 Z" fill="${turn > 0 ? "#8fc3ea" : "#a9d3f0"}" ${pen(2.6)}/>`
      + holes.map(([x, y]) => { const [cx, cy] = HOLE_AT(x, y); return `<ellipse cx="${X(cx)}" cy="${Y(cx, cy)}" rx="${two(7.5 * Math.abs(turn))}" ry="7.5" fill="#f7efe3" ${pen(2.4)}/>`; }).join("");
    const half = `<rect x="50" y="2" width="48" height="96" rx="5" fill="#8fc3ea" ${pen(2.6)}/>${holes.map(([x, y]) => HOLE(x, y)).join("")}`;
    const twins = pair ? holes.map(([x, y]) => {
      const [cx, cy] = HOLE_AT(x, y);
      const reach = (cx - 50 - 9) * pair;
      return `<path d="M${two(50 - reach)} ${cy} H${two(50 + reach)}" stroke="#f0b429" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/>${pair >= 1 ? [cx, 100 - cx].map((at) => `<circle cx="${at}" cy="${cy}" r="11" fill="none" stroke="#f0b429" stroke-width="3.4"/>`).join("") : ""}`;
    }).join("") : "";
    const fold = `<path d="M50 4 V96" stroke="#fff" stroke-width="2.4" stroke-dasharray="6 5"/>`;
    return `<svg class="mt-art mt-paper" viewBox="0 0 100 100" style="overflow:visible" aria-hidden="true" focusable="false">${half}${flap}${open >= 0.5 ? fold : ""}${twins}</svg>`;
  }
  // more: so many at the top are marked as new; less: so many are drawn as gone above it.
  function bars(n, fill, max, more, less) {
    const h = 88 / Math.max(5, max || 10);
    return `<svg class="mt-art mt-bars" viewBox="0 0 80 100" aria-hidden="true" focusable="false">${Array.from({ length: n }, (_, i) => `<rect x="12" y="${95 - (i + 1) * h}" width="56" height="${h}" rx="2.4" fill="${FILL[fill]}" ${i >= n - (more || 0) ? `stroke="#e0662f" stroke-width="4"` : pen(1.8)}/>`).join("")}${Array.from({ length: less || 0 }, (_, i) => `<rect x="12" y="${95 - (n + i + 1) * h}" width="56" height="${h}" rx="2.4" fill="none" stroke="#e0662f" stroke-width="3" stroke-dasharray="6 4"/>`).join("")}</svg>`;
  }

  // A seesaw with a thing on each end; the heavy one is down. it: "heavy" or "light" is the answer.
  function seesaw(heavy, light, flip, it) {
    const put = (spec, x, y) => `<svg x="${x - 26}" y="${y - 52}" width="52" height="52" viewBox="0 0 100 100">${shape(spec.shape, spec.color).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg>`;
    const [a, b] = flip ? [light, heavy] : [heavy, light];
    const [ya, yb] = flip ? [56, 88] : [88, 56];
    const [x, y] = (it === "heavy") === Boolean(flip) ? [166, yb] : [34, ya];
    const mark = it ? `<rect x="${x - 31}" y="${y - 54}" width="62" height="60" rx="14" fill="#eef8f0" stroke="#5fb584" stroke-width="3.5"/>` : "";
    return `<svg class="mt-seesaw" viewBox="0 0 200 116" aria-hidden="true" focusable="false">${mark}<path d="M84 112 L100 76 L116 112 Z" fill="#c98a5e" ${pen(3)}/>`
      + `<path d="M16 ${ya} L184 ${yb}" stroke="${LINE}" stroke-width="13" stroke-linecap="round"/><path d="M16 ${ya} L184 ${yb}" stroke="#f6c453" stroke-width="7.5" stroke-linecap="round"/>${put(a, 34, ya - 1)}${put(b, 166, yb - 1)}</svg>`;
  }

  // ---------- 加法 (js/math-sums.js) ----------
  // Two frames of ten: a red dots and b blue ones, each in its own frame, or joined: the first
  // frame filled up to ten with blue ones, the rest in the second.
  function tens(a, b, joined) {
    const cell = 26;
    const frameOf = (left, fills) => {
      let out = `<rect x="${left}" y="4" width="${cell * 5 + 8}" height="${cell * 2 + 8}" rx="8" fill="#fff" ${pen(2.6)}/>`;
      for (let i = 0; i < 10; i += 1) {
        const x = left + 4 + (i % 5) * cell;
        const y = 8 + Math.floor(i / 5) * cell;
        out += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="none" stroke="#e3d3bd" stroke-width="1.6"/>`;
        if (fills[i]) out += `<circle cx="${x + cell / 2}" cy="${y + cell / 2}" r="9.5" fill="${FILL[fills[i]]}" ${pen(2.2)}/>`;
      }
      return out;
    };
    const red = Array(a).fill("red");
    const blue = Array(b).fill("blue");
    const all = red.concat(blue);
    const [one, two] = joined ? [all.slice(0, 10), all.slice(10)] : [red, blue];
    const right = cell * 5 + 8 + (joined ? 14 : 34);
    const plus = joined ? "" : `<path d="M${cell * 5 + 8 + 17} 25 v18 M${cell * 5 + 8 + 8} 34 h18" fill="none" stroke="#d9921a" stroke-width="5" stroke-linecap="round"/>`;
    return `<svg class="mt-tens" viewBox="-3 1 ${right + cell * 5 + 14} ${cell * 2 + 14}" aria-hidden="true" focusable="false">${frameOf(0, one)}${plus}${frameOf(right, two)}</svg>`;
  }

  // The blue dots fill the empty places of the first frame one after another (moved, 0 to 1), then
  // the ones that stay close up.
  function tensFrom(a, b, moved) {
    const cell = 26;
    const right = cell * 5 + 42;
    const at = (left, i) => [left + 4 + (i % 5) * cell + cell / 2, 8 + Math.floor(i / 5) * cell + cell / 2];
    const box = (left) => `<rect x="${left}" y="4" width="${cell * 5 + 8}" height="${cell * 2 + 8}" rx="8" fill="#fff" ${pen(2.6)}/>${Array.from({ length: 10 }, (_, i) => `<rect x="${left + 4 + (i % 5) * cell}" y="${8 + Math.floor(i / 5) * cell}" width="${cell}" height="${cell}" fill="none" stroke="#e3d3bd" stroke-width="1.6"/>`).join("")}`;
    const dot = ([x, y], fill) => `<circle cx="${two(x)}" cy="${two(y)}" r="9.5" fill="${FILL[fill]}" ${pen(2.2)}/>`;
    const free = 10 - a;
    const step = (j) => Math.max(0, Math.min(1, moved * (free + 1) - Math.min(j, free)));
    const dots = Array.from({ length: a }, (_, i) => dot(at(0, i), "red")).concat(Array.from({ length: b }, (_, j) => {
      const [x1, y1] = at(right, j);
      const [x2, y2] = j < free ? at(0, a + j) : at(right, j - free);
      const p = step(j);
      return dot([x1 + (x2 - x1) * p, y1 + (y2 - y1) * p - (j < free ? 10 * Math.sin(Math.PI * p) : 0)], "blue");
    }));
    const plus = `<path d="M${cell * 5 + 25} 25 v18 M${cell * 5 + 16} 34 h18" fill="none" stroke="#d9921a" stroke-width="5" stroke-linecap="round" opacity="${two(1 - moved)}"/>`;
    return `<svg class="mt-tens" viewBox="-3 1 ${right + cell * 5 + 14} ${cell * 2 + 14}" aria-hidden="true" focusable="false">${box(0)}${plus}${box(right)}${dots.join("")}</svg>`;
  }
  // a − b past ten: the ten in red, the rest in blue; open: b of the ten are taken away.
  // gone: how many of the ten are taken away; count: how many of what is left have their number.
  function tensLess(a, b, open, count) {
    const cell = 26;
    const frame = (left, many, color, gone, before) => {
      let out = `<rect x="${left}" y="4" width="${cell * 5 + 8}" height="${cell * 2 + 8}" rx="8" fill="#fff" ${pen(2.6)}/>`;
      for (let i = 0; i < 10; i += 1) {
        const x = left + 4 + (i % 5) * cell;
        const y = 8 + Math.floor(i / 5) * cell;
        const cx = x + cell / 2;
        const cy = y + cell / 2;
        out += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="none" stroke="#e3d3bd" stroke-width="1.6"/>`;
        if (i >= many) continue;
        if (i >= 10 - gone) out += `<g class="gone"><circle cx="${cx}" cy="${cy}" r="9.5" fill="#fff" stroke="#cdbda6" stroke-width="2.2" stroke-dasharray="4 4"/><path d="M${cx - 5} ${cy - 5} l10 10 m0 -10 l-10 10" stroke="#c9566f" stroke-width="3" stroke-linecap="round" fill="none"/></g>`;
        else out += `<circle cx="${cx}" cy="${cy}" r="9.5" fill="${FILL[color]}" ${pen(2.2)}/>${before + i < (count || 0) ? `<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="900" fill="#4a3a2e">${before + i + 1}</text>` : ""}`;
      }
      return out;
    };
    const gone = open === true ? b : Number(open) || 0;
    const right = cell * 5 + 22;
    return `<svg class="mt-tens" viewBox="-3 1 ${right + cell * 5 + 14} ${cell * 2 + 14}" aria-hidden="true" focusable="false">${frame(0, 10, "red", gone, 0)}${frame(right, a - 10, "blue", 0, 10 - gone)}</svg>`;
  }

  return { tens, tensFrom, tensLess, pileOpen, overFrom, box, boxFill, gaps, topView, sheet, paper, paperFrom, paperTwice, bars, seesaw, shape, dab, piece, pile, pileFrom, apart, long, tall, plate, towerBlocks, LONG_NAMES: Object.keys(LONG_ART), TALL_NAMES: Object.keys(TALL_ART) };
});
