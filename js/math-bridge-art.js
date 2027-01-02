(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-memory-art.js") : root.BOBO.mathMemoryArt, inNode ? require("./math-bridge.js") : root.BOBO.mathBridge);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathBridgeArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, math) {
  // The board of 幫寵物搭橋 (js/math-bridge.js): the river with its bridge, and under it the planks and the go button.
  // Everything stands in parts of the board, WIDE by HIGH; css moves the pet from one stage to the next.
  const B = math.BRIDGE;
  const { WIDE } = B;
  const HIGH = 372;
  const VIEW = 250; // the river ends here, the tray begins
  const DECK = 128; // the top of the bridge and of both banks
  const WATER = 176;
  const POOL = 218; // where a pet in the water sinks to
  const POST = 52;
  const THICK = 23;
  const INK = "#7b5a45";
  const pen = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const { part, face } = base.gameTools;
  const spot = (x, y, w, h) => `left:${part(x, WIDE)};top:${part(y, HIGH)};width:${part(w, WIDE)};height:${part(h, HIGH)}`;
  const r1 = (v) => Math.round(v * 10) / 10;

  // ---------- a plank ----------
  const COLORS = { 1: ["#fffaf0", "#d6c8b0"], 2: ["#ffd766", "#dfa92f"], 3: ["#a5db8a", "#6fae52"], 4: ["#ffb0c4", "#e47b99"], 5: ["#8fc9f5", "#5596d2"], 6: ["#cdb0f2", "#9a78ce"] };
  // squares: the lines between them show; without them only the number tells how long it is.
  function plank(n, unit, squares) {
    const [light, dark] = COLORS[n];
    const wide = n * unit;
    const lines = squares ? Array.from({ length: n - 1 }, (_, i) => `<path d="M${r1((i + 1) * unit)} 1.5V${THICK - 1.5}" stroke="${INK}" stroke-width="2.2" opacity=".75"/>`).join("") : "";
    const grain = Array.from({ length: n }, (_, i) => `<path d="M${r1((i + 0.3) * unit)} ${THICK * 0.36}h${r1(unit * 0.34)}" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>`).join("");
    return `<rect x="1.5" y="1.5" width="${r1(wide - 3)}" height="${THICK - 3}" rx="6" fill="${light}"/><path d="M5 ${THICK - 5}H${r1(wide - 5)}" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>${grain}${lines}<rect x="1.5" y="1.5" width="${r1(wide - 3)}" height="${THICK - 3}" rx="6" fill="none" ${pen(3)}/>`;
  }

  // ---------- the river ----------
  // Where its banks are, for a river of this many squares.
  function riverOf(gap) {
    const unit = B.unitOf(gap);
    const left = (WIDE - gap * unit) / 2;
    return { unit, left, right: WIDE - left };
  }
  const wave = (y, color, from) => { let d = `M${from} ${y}`; for (let x = from; x < WIDE + 30; x += 32) d += "q8-8 16 0t16 0"; return `<path d="${d}V${VIEW}H${from}Z" fill="${color}"/>`; };
  const cloud = (x, y, k, color) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k})" fill="${color || "#fff"}"><ellipse cx="55" cy="44" rx="50" ry="17"/><circle cx="38" cy="32" r="19"/><circle cx="68" cy="27" r="24"/></g>`;
  // One bank; the other one is the same turned over.
  const both = (left, draw) => draw(left) + `<g transform="translate(${WIDE} 0) scale(-1 1)">${draw(left)}</g>`;
  const earth = (x, top) => `<path d="M-4 ${top}H${x}Q${x - 7} ${DECK + 46} ${x - 3} ${DECK + 78}T${x - 8} ${VIEW}H-4Z" fill="#dcb288" ${pen(3)}/><ellipse cx="${x - 20}" cy="${DECK + 46}" rx="5" ry="3.4" fill="#c4956a"/><ellipse cx="${x - 33}" cy="${DECK + 84}" rx="5" ry="3.4" fill="#c4956a"/>`;
  const grass = (x) => `<path d="M-4 ${DECK}H${x - 5}Q${x + 3} ${DECK} ${x + 3} ${DECK + 9}q-7 12-14 2${"q-8 10-15 0".repeat(Math.ceil(x / 15))}V${DECK}Z" fill="#a3d986" ${pen(3)}/>`;
  const post = (x) => `<rect x="${x - 9}" y="${DECK - POST}" width="12" height="${POST + 6}" rx="4" fill="#c58f5f" ${pen(3)}/><ellipse cx="${x - 3}" cy="${DECK - POST - 2}" rx="8.4" ry="7.4" fill="#f47b78" ${pen(3)}/>`;
  const leaf = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-26 2C-26-12 26-12 26 2C26 14-26 14-26 2Z" fill="#7fc96a" ${pen(3)}/><path d="M2 2L14-9" ${pen(2.2)}/><g transform="translate(-10 -9)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-7" rx="4" ry="7" fill="#ffb8cf" transform="rotate(${a})"/>`).join("")}<circle r="3.6" fill="#ffd95f"/></g></g>`;
  const fish = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(-20)"><path d="M16 0L32-11V11Z" fill="#f57f2e" ${pen(3)}/><ellipse rx="20" ry="13" fill="#ffb061" ${pen(3)}/><ellipse cx="-9" cy="-3" rx="2.6" ry="3" fill="#4a342a"/></g>`;
  const SPLASH = `<path d="M-58 6C-62-24-50-38-47-54C-38-38-32-32-28-20C-26-44-17-58-10-72C-2-54 2-43 4-24C12-43 22-52 34-62C34-43 34-36 32-20C40-32 48-38 60-43C54-24 56-8 58 6Z" fill="#d9f2fb" stroke="#4ea6d3" stroke-width="3.6" stroke-linejoin="round"/>${[[-66, -36, 6], [-32, -72, 5.4], [14, -84, 7], [54, -70, 5.4], [70, -28, 6]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="#d9f2fb" stroke="#4ea6d3" stroke-width="3"/>`).join("")}`;
  const sky = `<rect width="${WIDE}" height="${VIEW}" fill="#cfe9f8"/><rect y="70" width="${WIDE}" height="70" fill="#e4f4fb"/>${cloud(34, 2, 0.62)}${cloud(216, 8, 0.66)}<path d="M0 ${DECK - 18}Q85 ${DECK - 62} 170 ${DECK - 24}T${WIDE} ${DECK - 34}V${VIEW}H0Z" fill="#d4efba"/>`;
  const water = wave(WATER, "#8fd3ee", 0) + wave(WATER + 17, "#74c3e6", -12);

  // ---------- where the pet is ----------
  // x, y: its feet; turn: degrees; ms: how long it takes to get there.
  const STEP_MS = 190; // a square
  function slopeOf(river, on) {
    const { unit, left } = riverOf(river.gap);
    const laid = B.laidOf(river, on);
    const last = laid[laid.length - 1];
    const open = (river.gap - laid.slice(0, -1).reduce((sum, n) => sum + n, 0)) * unit;
    const long = last * unit;
    const up = Math.min(POST - 2, Math.sqrt(long * long - open * open) - 3);
    return { x: left + river.gap * unit - open, angle: Math.atan2(up, open), long };
  }
  function petAt(step, { at, stage, on }) {
    const river = step.rivers[at];
    const { unit, left, right } = riverOf(river.gap);
    const home = { x: Math.max(30, left - 42), y: DECK, turn: 0, ms: 0 };
    const end = left + B.laidOf(river, on).reduce((sum, n) => sum + n, 0) * unit;
    const walk = (far) => Math.max(500, Math.round((far / unit) * STEP_MS));
    if (stage === "walk") return { x: end - 6, y: DECK, turn: 0, ms: walk(end - home.x) };
    if (stage === "splash") return { x: Math.min(right - 50, Math.max(left + 50, end + 12)), y: POOL + 26, turn: 0, ms: 420, fall: true };
    if (stage === "over" || stage === "joy") return { x: WIDE - 66, y: DECK, turn: 0, ms: stage === "joy" ? 0 : walk(WIDE - 66 - home.x) };
    if (stage === "up" || stage === "down") {
      const { x, angle, long } = slopeOf(river, on);
      if (stage === "down") return { x: Math.max(home.x + 6, x - 40), y: DECK, turn: 0, ms: 520, slide: true };
      // Never so high that its head leaves the board.
      const far = Math.min(long * 0.62, (DECK - 74 - Math.cos(angle) * (THICK - 3)) / Math.sin(angle));
      return { x: x + Math.cos(angle) * far - Math.sin(angle) * THICK, y: DECK - Math.sin(angle) * far - Math.cos(angle) * (THICK - 3), turn: (-angle * 180) / Math.PI, ms: walk(x + far - home.x) };
    }
    return home;
  }

  // ---------- the board ----------
  const PAW = "<svg class=\"br-paw\" viewBox=\"0 0 64 76\" aria-hidden=\"true\"><g fill=\"#fff\"><ellipse cx=\"32\" cy=\"27\" rx=\"12\" ry=\"9.5\"/><circle cx=\"17\" cy=\"15\" r=\"5.4\"/><circle cx=\"27\" cy=\"8\" r=\"5.4\"/><circle cx=\"38\" cy=\"8\" r=\"5.4\"/><circle cx=\"48\" cy=\"15\" r=\"5.4\"/><path d=\"M14 52h20v-9l18 15-18 15v-9H14Z\" stroke=\"#fff\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/></g></svg>";
  const pips = (at, all) => `<span class="br-pips" aria-hidden="true">${Array.from({ length: all }, (_, i) => `<i class="${i < at ? "on" : ""}"></i>`).join("")}</span>`;
  const jump = (pet, cls) => `<img class="${cls}" src="img/pets/${pet}-jump.webp" alt="" draggable="false">`;
  const figure = (cls, pet, style) => `<span class="${cls}" style="${style}"><span class="br-hop">${face(pet, "br-calm")}${jump(pet, "br-glad")}</span></span>`;
  // state: { at: which river, stage, on: the planks that lie there (js/math-bridge.js), clear: no mist any more, pet }
  //   play    the child puts planks down          walk, splash  too short
  //   up, down  too long                          tell          it is shown how
  //   over, joy  exactly right
  function bridgeBoard(step, state) {
    const { at, stage, on } = state;
    const river = step.rivers[at];
    const { unit, left } = riverOf(river.gap);
    const mist = step.fog && !state.clear;
    const pet = state.pet || "rabbit";
    const friend = step.friend === pet ? (pet === "dog" ? "rabbit" : "dog") : step.friend;
    const laid = B.laidOf(river, on);
    const tilted = B.openOf(river, on) < 0;
    let x = left;
    const starts = laid.map((n) => { const from = x; x += n * unit; return from; });
    const deck = laid.map((n, i) => {
      const last = i === laid.length - 1;
      const slope = last && tilted ? slopeOf(river, on) : null;
      const place = slope ? `translate(${r1(slope.x)} ${DECK}) rotate(${r1((-slope.angle * 180) / Math.PI)}) translate(0 ${-THICK + 3})` : `translate(${r1(starts[i])} ${DECK})`;
      return `<g transform="${place}"><g class="${i < river.laid.length ? "" : "br-drop"}">${plank(n, unit, !mist)}</g></g>`;
    }).join("");
    const open = Math.max(0, B.openOf(river, on));
    const squares = mist ? "" : Array.from({ length: open }, (_, i) => `<rect x="${r1(x + i * unit + 2.5)}" y="${DECK + 1.5}" width="${r1(unit - 5)}" height="${THICK - 3}" rx="5"/>`).join("");
    const back = `<svg class="br-view" viewBox="0 0 ${WIDE} ${VIEW}" aria-hidden="true">${sky}${water}${leaf(WIDE / 2 - 12, 209, 0.8)}${fish(WIDE / 2 + 46, 205, 0.66)}${both(left, (b) => earth(b, DECK + 2) + grass(b))}<path d="M${left} ${DECK + THICK}H${WIDE - left}" stroke="${INK}" stroke-width="6"/><path d="M${left} ${DECK + THICK}H${WIDE - left}" stroke="#e8cfa4" stroke-width="2.8" stroke-dasharray="6 3"/>${both(left, post)}<g class="br-open">${squares}</g>${deck}</svg>`;
    const now = petAt(step, state);
    const splash = petAt(step, { at, stage: "splash", on });
    const front = `<svg class="br-view br-front" viewBox="0 0 ${WIDE} ${VIEW}" aria-hidden="true">${wave(POOL, "#62b6df", -4)}<path d="M${r1(splash.x - 50)} ${POOL + 7}Q${r1(splash.x)} ${POOL + 22} ${r1(splash.x + 50)} ${POOL + 7}" class="br-ring"/><svg y="${POOL - 14}" width="${WIDE}" height="${VIEW - POOL + 14}" viewBox="0 ${POOL - 14} ${WIDE} ${VIEW - POOL + 14}">${both(left, (b) => earth(b, DECK + 2))}</svg></svg>`;
    const pool = `<svg class="br-view br-splash" viewBox="0 0 ${WIDE} ${VIEW}" aria-hidden="true"><g transform="translate(${r1(splash.x)} ${POOL + 4}) scale(.84)"><g class="br-burst">${SPLASH}</g></g></svg>`;
    const mid = WIDE / 2;
    const fog = step.fog ? `<svg class="br-view br-mist" viewBox="0 0 ${WIDE} ${VIEW}" aria-hidden="true">${[[-118, -26, 1.1], [-58, -44, 1.25], [8, -30, 1.15], [-104, 8, 1.15], [-40, 14, 1.3], [26, 4, 1]].map(([a, b, k]) => cloud(mid + a, DECK + b, k, "#f1f5fb")).join("")}${[[-98, -12, 1], [-42, -20, 1.2], [18, -10, 1]].map(([a, b, k]) => cloud(mid + a, DECK + b, k)).join("")}${mist ? laid.map((n, i) => `<g class="br-drop" transform="translate(${r1(mid + (i - (laid.length - 1) / 2) * 44)} ${DECK + 22})"><circle r="18" fill="${COLORS[n][0]}" ${pen(3)}/><text y="8.5" text-anchor="middle" font-size="24">${n}</text></g>`).join("") : ""}</svg>` : "";
    const sign = step.fog ? `<svg class="br-view br-sign" viewBox="0 0 ${WIDE} ${VIEW}" aria-hidden="true"><path d="M${mid - 18} 34V56M${mid + 18} 34V56" ${pen(3)}/><rect x="${mid - 36}" y="44" width="72" height="46" rx="12" fill="#ffe3a6" ${pen(3.4)}/><text x="${mid}" y="79" text-anchor="middle" font-size="35">${river.gap}</text></svg>${face("owl", "br-owl")}` : "";
    const held = stage === "play";
    // What lies there can be taken back; large enough for a finger.
    const take = held ? on.map((i, k) => { const from = starts[river.laid.length + k]; const wide = river.planks[i] * unit; const more = Math.max(0, B.FINGER - wide) / 2; return `<button type="button" class="br-take" data-act="mt-plank" data-value="${i}" aria-label="拿回來" style="${spot(from - more, DECK - 12, wide + 2 * more, 48)}"></button>`; }).join("") : "";
    const { rows } = B.rowsOf(river.planks, river.gap);
    const high = 50;
    const tiles = rows.map((row, line) => {
      let from = 6 + (B.TRAY - B.rowWide(row.map((i) => river.planks[i]), unit)) / 2;
      return row.map((i) => {
        const n = river.planks[i];
        const wide = B.tileWide(n, unit);
        const style = spot(from, VIEW + 8 + line * (high + 7), wide, high);
        from += wide + B.GAP;
        const box = `<svg viewBox="0 0 ${r1(n * unit)} ${THICK}" style="width:${part(n * unit, wide)}">${plank(n, unit, !mist)}</svg>`;
        return `<button type="button" class="br-tile${on.includes(i) ? " used" : ""}" data-act="mt-plank" data-value="${i}" aria-label="${n} 格的木板" style="${style}">${box}${step.fog ? `<b>${n}</b>` : ""}</button>`;
      }).join("");
    }).join("");
    const go = `<button type="button" class="br-go${held && on.length ? " ready" : ""}" data-act="mt-go" aria-label="走過去" style="${spot(WIDE - 66, VIEW + 8, 60, 107)}">${PAW}</button>`;
    return `<div class="mt-bridge ${stage}${mist ? " mist" : ""}" data-river="${at}">${back}${figure("br-friend", friend, `left:${part(WIDE - Math.max(24, left - 40), WIDE)};top:${part(DECK, HIGH)}`)}${pool}${figure(`br-pet${now.fall ? " fall" : now.slide ? " slide" : ""}`, pet, `left:${part(now.x, WIDE)};top:${part(now.y, HIGH)};--turn:${r1(now.turn)}deg;--ms:${now.ms}ms`)}${front}${fog}${sign}${pips(at + (stage === "joy" ? 1 : 0), step.rivers.length)}<span class="br-tray"></span>${tiles}${go}${take}</div>`;
  }

  // ---------- the end ----------
  // Everybody jumps in: three on the bridge, three in the water.
  const SWIM = [["duck", 97, 198], ["capybara", 171, 240], ["frog", 245, 200]];
  function party(step, pet) {
    const mine = pet || "rabbit";
    const river = step.rivers[step.rivers.length - 1];
    // The widest river there is, also after a narrow one: three have to fit into the water.
    const left = B.BANK;
    const unit = (WIDE - 2 * left) / river.gap;
    const way = B.waysOf(river)[0] || [];
    let x = left;
    const deck = B.laidOf(river, way).map((n) => { const from = x; x += n * unit; return `<g transform="translate(${r1(from)} ${DECK + 20})">${plank(n, unit, true)}</g>`; }).join("");
    const others = B.FRIENDS.filter((one) => one !== mine && one !== step.friend).slice(0, 2);
    const friend = step.friend === mine ? others[0] : step.friend;
    const high = HIGH - VIEW;
    const back = `<svg class="br-whole" viewBox="0 0 ${WIDE} ${HIGH}" aria-hidden="true">${sky}<g transform="translate(0 20)">${water}${wave(POOL - 2, "#62b6df", -4)}<rect y="${VIEW - 2}" width="${WIDE}" height="${high}" fill="#62b6df"/>${both(left, (b) => earth(b, DECK + 2) + `<path d="M-4 ${VIEW - 2}H${b - 8}Q${b - 4} ${VIEW + 50} ${b - 9} ${HIGH}H-4Z" fill="#dcb288"/><path d="M${b - 8} ${VIEW - 2}Q${b - 4} ${VIEW + 50} ${b - 9} ${HIGH}" fill="none" ${pen(3)}/>` + grass(b) + post(b))}</g>${deck}${SWIM.map(([, a, b]) => `<g transform="translate(${a} ${b + 44}) scale(.62)">${SPLASH}</g>`).join("")}</svg>`;
    const one = (name, a, b, size, cls) => `<span class="br-guest ${cls || ""}" style="left:${part(a, WIDE)};top:${part(b, HIGH)};width:${part(size, WIDE)}">${jump(name, "")}</span>`;
    return `<div class="mt-bridge party">${back}${one(others[1] || "panda", 25, DECK + 20, 70)}${one(friend, 122, DECK - 10, 76, "fly")}${one(mine, 214, DECK - 34, 92, "fly late")}${SWIM.map(([name, a, b]) => one(name, a, b + 62, 78, "swim")).join("")}<svg class="br-whole br-pool" viewBox="0 0 ${WIDE} ${HIGH}" aria-hidden="true">${SWIM.map(([, a, b]) => `<path d="M${a - 44} ${b + 48}Q${a} ${b + 62} ${a + 44} ${b + 48}V${b + 70}H${a - 44}Z" fill="#62b6df"/><path d="M${a - 44} ${b + 48}Q${a} ${b + 62} ${a + 44} ${b + 48}M${a - 30} ${b + 60}Q${a} ${b + 70} ${a + 30} ${b + 60}" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" opacity=".85"/>`).join("")}</svg></div>`;
  }

  const mine = (step) => step.key === "bridge";
  const scene = (step, show) => (mine(step) ? party(step, show && show.pet) : base.scene(step, show));
  const board = (step) => (mine(step) ? bridgeBoard(step, { at: 0, stage: "play", on: [] }) : base.board(step));
  function idea(key) {
    if (key !== "bridge") return base.idea(key);
    return `<svg viewBox="0 0 100 100"><path d="M4 62q8-7 16 0t16 0t16 0t16 0t16 0t12 0V92Q96 96 92 96H8Q4 96 4 92Z" fill="#74c3e6"/><path d="M2 40H20V96H8Q2 96 2 90Z M98 40H80V96H92Q98 96 98 90Z" fill="#dcb288" ${pen(3.4)}/><rect x="18" y="38" width="38" height="15" rx="4" fill="#8fc9f5" ${pen(3.4)}/><rect x="56" y="38" width="26" height="15" rx="4" fill="#ffd766" ${pen(3.4)}/><path d="M30 38V53M43 38V53M69 38V53" ${pen(2.4)}/><path d="M18 40V16M82 40V16" ${pen(5)}/><circle cx="18" cy="13" r="6" fill="#f47b78" ${pen(3)}/><circle cx="82" cy="13" r="6" fill="#f47b78" ${pen(3)}/></svg>`;
  }
  return Object.assign({}, base, { bridgeBoard, bridgeParty: party, petAt, scene, board, idea, BRIDGE_HIGH: HIGH });
});
