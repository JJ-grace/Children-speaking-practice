(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-lift-art.js") : root.BOBO.mathLiftArt, inNode ? require("./math-till.js") : root.BOBO.mathTill, inNode ? require("./wear-art.js") : root.BOBO.wearArt);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathTillArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, math, clothes) {
  // The board of 寵物開店 (js/math-till.js), seen from behind the counter, as in the sketches TY said yes to on 2027-01-02.
  // Above: the customer, what it wants with its price, and on the counter a long dish. Below: what the child takes from,
  // that is the customer's purse, the goods, the drawer of the till or its keys. What can be taken is a button that lies
  // in one of two places and flies between them (css moves it), so a second tap brings it back.
  // Everything stands in parts of the board, WIDE by HIGH.
  const S = math.SHOP;
  const WIDE = 340;
  const HIGH = 350;
  const EDGE = 134; // the far edge of the counter: customers stand behind it
  const VIEW = 200; // the picture ends here
  const DISH = 167; // the middle of the dish
  const TRAY = 208; // the lower part begins
  const INK = "#7a5a48";
  const pen = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const { part } = base.gameTools;
  const r1 = (v) => Math.round(v * 10) / 10;
  const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");
  const spot = (x, y, w, h) => `left:${part(x, WIDE)};top:${part(y, HIGH)};width:${part(w, WIDE)};height:${part(h, HIGH)}`;
  const layer = (inner, cls) => `<svg class="tl-layer ${cls || ""}" viewBox="0 0 ${WIDE} ${HIGH}" aria-hidden="true">${inner}</svg>`;
  const image = (src, x, y, w, h) => `<image href="img/${src}.webp" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h || w)}"/>`;
  const digit = (x, y, n, size, fill) => `<text x="${r1(x)}" y="${r1(y + size * 0.355)}" text-anchor="middle" font-size="${size}" fill="${fill || "#4a3a2e"}">${n}</text>`;
  const cloud = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><ellipse cx="55" cy="44" rx="50" ry="17"/><circle cx="38" cy="32" r="19"/><circle cx="68" cy="27" r="24"/></g>`;
  const SPARKS = ["#ff9db4", "#ffd95f", "#8fd0f5", "#a5d98a"];
  const confetti = (high) => many(24, (i) => `<rect width="7" height="11" rx="2" transform="translate(${r1(((i * 0.618) % 1) * WIDE)} ${r1((i * high) / 24)}) rotate(${i * 41})" fill="${SPARKS[i % 4]}"/>`);

  // ---------- money ----------
  // Copper for 1, silver for 5 and 10, as in 數錢 (js/math-life-art.js).
  const COIN = { 1: ["#e3ab78", "#b97f4d", 20], 5: ["#dfe5ec", "#9fa9b5", 24], 10: ["#dfe5ec", "#9fa9b5", 29] };
  const coinAt = (n, x, y, k) => { const [fill, rim, r] = COIN[n]; return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k || 1})"><circle r="${r}" cy="2.500" fill="${rim}" ${pen(3)}/><circle r="${r}" fill="${fill}" ${pen(3)}/><circle r="${r - 4.5}" fill="none" stroke="${rim}" stroke-width="1.800"/>${digit(0, 0, n, n === 10 ? 27 : r1(r * 1.12))}</g>`; };
  const sizeOf = (n) => COIN[n][2] * 2 + 9;
  const coinSvg = (n) => { const s = sizeOf(n) / 2; return `<svg viewBox="${-s} ${-s} ${s * 2} ${s * 2}" aria-hidden="true">${coinAt(n, 0, -1)}</svg>`; };
  const ring = (x, y, r, color) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${color}" fill-opacity=".22" stroke="${color}" stroke-width="3" stroke-dasharray="6 5"/>`;
  // The price hangs on a tag. dots: for 簡單 also as coins.
  function tag(x, y, k, n, dots) {
    const w = dots ? Math.max(58, n * 11.5 + 11) : n > 9 ? 66 : 56;
    const low = dots ? 82 : 66;
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0Q-3 7 0 15" fill="none" ${pen(3)}/><path d="M-13 8H13L${w / 2} 22V${low - 8}Q${w / 2} ${low} ${w / 2 - 8} ${low}H${8 - w / 2}Q${-w / 2} ${low} ${-w / 2} ${low - 8}V22Z" fill="#fff6d6" ${pen(3.5)}/><circle cy="17" r="4" fill="#fff" ${pen(2.5)}/>${digit(0, dots ? 41 : 43, n, 36, "#e0602f")}${dots ? many(n, (i) => `<circle cx="${r1((i - (n - 1) / 2) * (n > 3 ? 11.5 : 15))}" cy="69" r="${n > 3 ? 4.9 : 6.4}" fill="#e3ab78" ${pen(2.2)}/>`) : ""}</g>`;
  }
  // Whose it is: a face in a golden ring.
  const badge = (pet, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#ffd25f" stroke-width="${r1(r * 0.18)}"/>${image(`pets/${pet}-happy`, x - r * 0.88, y - r * 0.92, r * 1.76)}`;

  // ---------- pets and what they buy ----------
  const fit = (svg, x, y, w, h) => svg.replace("<svg", `<svg x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" overflow="visible"`);
  function dressed(pet, mood, x, y, size, ids) {
    const on = {};
    ids.filter((id) => S.GOODS[id].wear).forEach((id) => { on[S.GOODS[id].place] = `w-${id}`; });
    const { behind, front } = clothes.layers(pet, mood, on);
    return `${behind ? fit(behind, x, y, size, size) : ""}${image(`pets/${pet}-${mood}`, x, y, size)}${front ? fit(front, x, y, size, size) : ""}`;
  }
  // A thing by itself, in a square with its foot at the lower edge.
  const goodSvg = (id) => {
    const good = S.GOODS[id];
    return good.wear ? clothes.thumb({ id: `w-${id}`, slot: good.place }) : `<svg viewBox="0 0 100 100" aria-hidden="true">${image(good.src, 0, 0, 100)}</svg>`;
  };
  const goodAt = (id, x, y, size) => fit(goodSvg(id), x, y, size, size);
  // How a thing stands with a pet of 100 that has its feet at 0 0: [behind or in front, how wide, its middle, its foot, how much the pet stands higher].
  const STAND = {
    tramp: ["front", 128, 0, 30, 34], pool: ["front", 136, 0, 30, 2], moto: ["front", 132, 4, 32, 26], throne: ["back", 138, 0, 20, 18], swing: ["back", 176, 0, 24, 22],
    balloon: ["back", 92, 46, -52, 16], disco: ["back", 190, 0, 12, 0],
    bubble: ["front", 62, 0, 10], chick: ["front", 62, 0, 10], robot: ["front", 74, 0, 10], pinwheel: ["front", 74, 0, 8], cake: ["front", 74, 0, 12], popcorn: ["front", 72, 0, 10], cotton: ["front", 78, 0, 10], piano: ["front", 86, 0, 10], drum: ["front", 76, 0, 12],
  };
  const SIDES = [74, -74];
  // A pet with everything it bought, in use. x: its middle, y: where it stands, size: how large the pet is.
  // left: what stands beside it goes to the other side first.
  function inUse(pet, ids, x, y, size, cls, left) {
    const k = size / 100;
    const things = ids.filter((id) => !S.GOODS[id].wear);
    let side = 0;
    let lift = 0;
    const put = { back: "", front: "" };
    things.forEach((id) => {
      const [where, wide, mid, foot, up] = STAND[id];
      const beside = S.GOODS[id].place === "side";
      const cx = beside ? SIDES[left ? 1 - side : side] : mid;
      if (beside) side += 1;
      lift += up || 0;
      put[where] += `<g class="tl-good ${id}">${image(S.GOODS[id].src, x + (cx - wide / 2) * k, y + (foot - wide) * k, wide * k)}</g>`;
    });
    const top = y - (lift + 96) * k;
    const bubbles = ids.includes("bubble") ? `<g class="tl-float">${[[-52, -92, 15], [30, -118, 11], [62, -84, 17], [-14, -136, 9], [88, -118, 12]].map(([a, b, r]) => image("toys/bub", x + (a - r) * k, y + (b - r) * k, r * 2 * k)).join("")}</g>` : "";
    const notes = ids.some((id) => ["piano", "drum"].includes(id)) ? `<g class="tl-float">${[["note0", -58, -112], ["note1", 48, -126], ["note2", 84, -96]].map(([src, a, b]) => image(`toys/${src}`, x + a * k, y + b * k, 22 * k)).join("")}</g>` : "";
    return `<g class="tl-use-pet ${cls || ""}">${put.back}<g class="tl-jump">${dressed(pet, "jump", x - size / 2, top, size, ids)}</g>${put.front}${bubbles}${notes}</g>`;
  }
  // Alone on the board: with a thing at its side it moves over, with two it is smaller.
  function alone(pet, ids) {
    const beside = ids.filter((id) => S.GOODS[id].place === "side").length;
    return beside > 1 ? inUse(pet, ids, 170, 304, 132) : beside ? inUse(pet, ids, 124, 304, 160) : inUse(pet, ids, 170, 304, 170);
  }
  // Balloons and hats of 能買幾個.
  const BALLOON = ["#ff8fa8", "#ffd25f", "#7cc4ee", "#9ad58f", "#c9b4f2"];
  const balloonAt = (x, y, r, i) => `<path d="M${r1(x - r * 0.16)} ${r1(y + r * 1.34)}L${r1(x)} ${r1(y + r * 1.1)}L${r1(x + r * 0.16)} ${r1(y + r * 1.34)}Z" fill="${BALLOON[i]}" ${pen(3.4)}/><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(r * 1.17)}" fill="${BALLOON[i]}" ${pen(3.4)}/><ellipse cx="${r1(x - r * 0.35)}" cy="${r1(y - r * 0.45)}" rx="${r1(r * 0.18)}" ry="${r1(r * 0.3)}" fill="#fff" opacity=".75"/>`;
  const string = (x, y, tx, ty) => `<path d="M${r1(x)} ${r1(y)}Q${r1((x + tx) / 2 + 5)} ${r1((y + ty) / 2)} ${r1(tx)} ${r1(ty)}" fill="none" stroke="${INK}" stroke-width="2.400"/>`;
  const hatSvg = (hat) => clothes.thumb({ id: `w-${hat}`, slot: "head" });

  // ---------- the shop ----------
  const room = `<rect width="${WIDE}" height="${HIGH}" fill="#d5efe6"/>${many(8, (i) => `<rect x="${r1((WIDE * (i + 0.2)) / 8)}" width="17" height="${HIGH}" fill="#fff" opacity=".35"/>`)}<image href="img/places/window.webp" x="180" y="8" width="150" height="110" opacity=".5"/>`;
  const counter = `<rect y="${EDGE}" width="${WIDE}" height="${VIEW - EDGE}" fill="#f2d3a3"/><rect y="${EDGE}" width="${WIDE}" height="8" fill="#fbe7c6"/><path d="M0 ${EDGE}H${WIDE}" ${pen(4)}/>`;
  const dish = `<rect x="12" y="149" width="316" height="44" rx="22" fill="#5fa597" ${pen(4)}/><rect x="12" y="145" width="316" height="43" rx="21.500" fill="#8fd3c1" ${pen(4)}/><rect x="18" y="151" width="304" height="31" rx="15.500" fill="#b5e6d9"/>`;

  const view = (inner) => `<div class="tl-view" style="${spot(0, 0, WIDE, VIEW)}"><svg viewBox="0 0 ${WIDE} ${VIEW}" aria-hidden="true">${inner}</svg></div>`;

  // ---------- where everything lies ----------
  const rowOf = (n, mid, gap, i) => mid + (i - (n - 1) / 2) * gap;
  // The i-th of n coins on the dish; kept: 找錢 has the face of the customer and its 10 at the left.
  const dishSpot = (n, i, left) => { const from = left ? 101 : 20; const gap = Math.min(54, (WIDE - 24 - from) / Math.max(n, 1)); return [left ? from + gap / 2 + i * gap : rowOf(n, 170, gap, i), DISH]; };
  function purseSpot(n, i) {
    const top = Math.ceil(n / 2);
    const [row, at, all] = i < top ? [0, i, top] : [1, i - top, n - top];
    return [rowOf(all, 182, 62, at), row ? 312 : 252];
  }
  const DRAWERS = { 5: 142, 1: 256 };
  const shelfOf = (n) => { const gap = n > 4 ? 6 : 8; const wide = (WIDE - gap * (n - 1)) / n; return { wide, x: (i) => i * (wide + gap) + wide / 2 }; };
  const THINGS = { 1: [[200, 92, 291, 24, 1.2]], 2: [[200, 70, 200, 2, 0.84], [292, 70, 292, 2, 0.84]], 3: [[160, 56, 160, 12, 0.78], [228, 56, 228, 12, 0.78], [296, 56, 296, 12, 0.78]] };

  // ---------- the customer ----------
  // small: how large it is, so that there is room beside it.
  function customer(one, pet, state) {
    const n = one.kind === "ten" ? one.n : one.kind === "total" ? 2 : 1;
    const size = one.kind === "many" ? (one.pile === "hat" ? 84 : 96) : n === 3 ? 104 : 128;
    const sad = state.stage === "no";
    return { size, x: n === 3 ? 4 : one.kind === "many" ? 16 : 10, y: EDGE - size * 0.93, mood: sad ? "sleepy" : "happy" };
  }
  const shakes = ({ x, y, size }) => `<path d="M${x + size * 0.04} ${y + size * 0.36}q-8 11 0 22M${x - size * 0.03} ${y + size * 0.3}q-11 16 0 36M${x + size * 0.96} ${y + size * 0.36}q8 11 0 22M${x + size * 1.03} ${y + size * 0.3}q11 16 0 36" fill="none" stroke="#8a7a9a" stroke-width="3.600" stroke-linecap="round"/>`;
  const petSpan = (pet, at, { x, y, size, mood }) => `<span class="tl-pet n${at % 2}" style="${spot(x, y, size, size)}"><img src="img/pets/${pet}-${mood}.webp" alt="" draggable="false"></span>`;

  // ---------- below ----------
  const PURSES = [["#e8a35c", "#9a6237"], ["#7fb6dd", "#47749a"], ["#b7a4e0", "#7a67a8"], ["#f4a6b8", "#b5657c"], ["#8fcbb0", "#4f8a70"]];
  function purse(coins, pet, at) {
    const [out, inside] = PURSES[at % PURSES.length];
    return `<path d="M17 224Q8 346 34 346H306Q332 346 323 224Z" fill="${out}" ${pen(4)}/><rect x="11" y="${TRAY + 4}" width="318" height="126" rx="32" fill="${inside}" ${pen(4)}/><rect x="14" y="${TRAY + 7}" width="312" height="120" rx="29" fill="none" stroke="#ffd25f" stroke-width="4"/>${coins.map((coin, i) => { const [x, y] = purseSpot(coins.length, i); return ring(x, y, COIN[coin][2], "#ffe9c9"); }).join("")}${badge(pet, 32, TRAY + 20, 27)}`;
  }
  const drawer = `<rect x="3" y="${TRAY + 8}" width="334" height="132" rx="22" fill="#6f95bd" ${pen(4)}/><rect x="3" y="${TRAY + 2}" width="334" height="132" rx="22" fill="#8fb7dc" ${pen(4)}/>${[84, 200].map((x) => `<rect x="${x}" y="${TRAY + 14}" width="112" height="92" rx="16" fill="#4d6f92" ${pen(3)}/>`).join("")}<rect x="130" y="${TRAY + 114}" width="80" height="11" rx="5.500" fill="#5b7fa6" ${pen(3)}/><g transform="translate(43 ${TRAY + 58})"><path d="M-22-30V26M-22-30l-9 11M-22-30l9 11" stroke="none"/><circle r="26" fill="#a9c9e6" ${pen(3)}/><path d="M0 12V-13M-11-3L0-14L11-3" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>${[[5, 142], [1, 256]].map(([n, x]) => coinAt(n, x, TRAY + 66, 1.3) + coinAt(n, x, TRAY + 60, 1.3)).join("")}`;
  // Places to put n things on; what was taken leaves a dashed frame.
  function shelf(n, on, prices, small) {
    const { wide, x } = shelfOf(n);
    return many(n, (i) => { const left = x(i) - wide / 2; const off = on.includes(i); return `<rect x="${r1(left + 1.5)}" y="${TRAY + 6}" width="${r1(wide - 3)}" height="134" rx="18" fill="${off ? "#e0902a" : "#dfcdb4"}"/><rect x="${r1(left + 1.5)}" y="${TRAY + 1.5}" width="${r1(wide - 3)}" height="134" rx="18" fill="${off ? "#fff3c4" : "#fffefb"}" stroke="${off ? "#f0a92e" : "#dfcdb4"}" stroke-width="${off ? 4 : 3}"/>${off ? `<rect x="${r1(x(i) - wide / 2 + 9)}" y="${TRAY + 10}" width="${r1(wide - 18)}" height="58" rx="13" fill="none" stroke="#e0b87f" stroke-width="3" stroke-dasharray="7 6"/>` : ""}${tag(x(i), TRAY + 69, small ? 0.84 : 0.92, prices[i])}`; });
  }
  const rack = `<rect x="1.500" y="${TRAY + 6}" width="337" height="134" rx="20" fill="#dfcdb4"/><rect x="1.500" y="${TRAY + 1.5}" width="337" height="134" rx="20" fill="#fffefb" stroke="#dfcdb4" stroke-width="3"/><rect x="16" y="${TRAY + 110}" width="308" height="13" rx="6" fill="#d9a874" ${pen(3.6)}/>`;
  const rackX = (i) => 46 + i * 62;
  function till(one, state) {
    const [a, b] = one.prices;
    const shown = state.value === undefined || state.value === null ? "？" : state.value;
    const wrong = state.stage === "no";
    const color = wrong ? "#ffb8a0" : "#8ff0c0";
    const body = `<rect x="3" y="${TRAY + 8}" width="334" height="132" rx="24" fill="#6f95bd" ${pen(4)}/><rect x="3" y="${TRAY + 2}" width="334" height="132" rx="24" fill="#8fb7dc" ${pen(4)}/><rect x="16" y="${TRAY + 12}" width="308" height="42" rx="12" fill="#2f4a5c" ${pen(3.5)}/>${[[a, 74], ["+", 118], [b, 162], ["=", 208]].map(([t, x]) => digit(x, TRAY + 33, t, 32, color)).join("")}${digit(258, TRAY + 33, shown, 32, shown === "？" ? "#ffd95f" : color)}`;
    const keys = one.keys.map((n, i) => `<button type="button" class="tl-key${state.value === n ? " on" : ""}" data-act="tl-key" data-value="${n}" aria-label="${n} 塊錢" style="${spot(18 + i * 105, TRAY + 62, 94, 62)}">${n}</button>`).join("");
    return layer(body) + keys;
  }

  // ---------- shown on squares, one for each 元 ----------
  const card = `<rect x="1.500" y="${TRAY + 6}" width="337" height="134" rx="20" fill="#dfcdb4"/><rect x="1.500" y="${TRAY + 1.5}" width="337" height="134" rx="20" fill="#fffefb" stroke="#dfcdb4" stroke-width="3"/>`;
  const TINT = ["#ffe08a", "#a9d8f5", "#f7b9c8", "#bfe3ae", "#d8c8f4"];
  // parts: [{ n, fill, dash, top }], `of` squares wide; top is drawn above the middle of its part.
  function strip(parts, of, options) {
    const { y = TRAY + 66, count = true, coins = false } = options || {};
    const u = Math.min(34, 306 / of);
    const left = (WIDE - u * of) / 2;
    const high = 40;
    let at = 0;
    return parts.map((one) => {
      const x = left + at * u;
      const from = at;
      at += one.n;
      return many(one.n, (i) => `<rect x="${r1(x + i * u)}" y="${y}" width="${r1(u)}" height="${high}" fill="${one.fill}" stroke="${INK}" stroke-opacity=".45" stroke-width="1.500"/>${coins ? coinAt(1, x + (i + 0.5) * u, y + high / 2, r1(Math.min(0.78, u / 44) * 100) / 100) : count ? digit(x + (i + 0.5) * u, y + high / 2, from + i + 1, Math.min(22, u * 0.68), one.dash ? "#e0602f" : "") : ""}`)
        + `<rect x="${r1(x + 1)}" y="${y}" width="${r1(u * one.n - 2)}" height="${high}" rx="7" fill="none" ${one.dash ? `stroke="#e0602f" stroke-width="4" stroke-dasharray="7 5"` : pen(3.5)}/>${one.top ? one.top(x + (u * one.n) / 2, y, u * one.n) : ""}`;
    }).join("");
  }
  const over = (draw, size) => (x, y, wide) => { const s = Math.min(size, Math.max(30, wide)); return draw(x, y, s); };
  const goodOver = (id, size) => over((x, y, s) => goodAt(id, x - s / 2, y - s - 5, s), size || 52);
  const coinOver = (n) => (x, y, wide) => coinAt(n, x, y - 31, Math.min(n === 5 ? 1 : 0.9, wide / 40));
  // Under the squares: the money the customer has.
  const money = (n, of) => { const u = Math.min(34, 306 / of); const left = (WIDE - u * of) / 2; const y = TRAY + 112; return `<path d="M${r1(left + 2)} ${y}v8H${r1(left + u * n - 2)}v-8" fill="none" stroke="#9fa9b5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${coinAt(10, left + (u * n) / 2, y + 8, 0.56)}`; };
  function explain(step, state, pet) {
    const one = S.customerOf(step, state.at);
    const goods = S.goodsOf(step, state.at);
    if (one.kind === "pay") return card + strip(state.on.map((i) => one.coins[i]).sort((a, b) => b - a).map((n) => ({ n, fill: n === 1 ? "#f0c49a" : "#dfe5ec", top: coinOver(n) })), one.want);
    if (one.kind === "total") return card + strip(one.prices.map((n, i) => ({ n, fill: TINT[i], top: goodOver(goods[i], 54) })), one.want);
    if (one.kind === "ten") {
      const on = state.on;
      const all = S.valueOf(step, state.at, on);
      const parts = on.map((i, k) => ({ n: one.prices[i], fill: TINT[k], top: goodOver(goods[i], 50) }));
      const of = Math.max(10, all);
      const u = Math.min(34, 306 / of);
      const left = (WIDE - u * of) / 2;
      return card + strip(all < 10 ? parts.concat({ n: 10 - all, fill: "#fff", dash: true }) : parts, of) + money(10, of) + (all > 10 ? `<rect x="${r1(left + u * 10 + 1)}" y="${TRAY + 61}" width="${r1(u * (all - 10) + 3)}" height="50" rx="9" fill="none" stroke="#e0602f" stroke-width="4.500"/>` : "");
    }
    if (one.kind === "change") return card + strip([{ n: one.price, fill: "#ffe08a", top: goodOver(goods[0], 52) }, { n: one.want, fill: "#f7c9a4", top: (x, y) => badge(pet, r1(x), y - 27, 20) }], 10, { coins: true }) + money(10, 10);
    const n = one.want;
    const rest = one.money - n * one.price;
    const head = (i) => (x, y) => (one.pile === "hat" ? goodAt(one.hat, x - 23, y - 48, 46) : string(x, y - 14, x, y - 2) + balloonAt(x, y - 36, 16, i));
    return card + strip(Array.from({ length: n }, (_, i) => ({ n: one.price, fill: BALLOON[i], top: head(i) })).concat(rest ? [{ n: rest, fill: "#fff", dash: true }] : []), one.money, { coins: true });
  }

  // ---------- the pieces that fly ----------
  const piece = (i, inner, x, y, w, h, cls, name) => `<button type="button" class="tl-piece ${cls || ""}" data-act="tl-take" data-value="${i}" aria-label="${name}" style="${spot(x - w / 2, y - h / 2, w, h)}">${inner}</button>`;
  function pieces(step, state) {
    const one = S.customerOf(step, state.at);
    const { on } = state;
    const away = ["paid", "tell"].includes(state.stage) ? " still" : "";
    if (one.coins) {
      const left = one.kind === "change";
      return one.coins.map((coin, i) => {
        const at = on.indexOf(i);
        const k = at < 0 ? (left ? 1.3 : 1) : 0.92;
        const [x, y] = at >= 0 ? dishSpot(on.length, at, left) : left ? [DRAWERS[coin], TRAY + 54] : purseSpot(one.coins.length, i);
        const size = sizeOf(coin) * k;
        return piece(i, coinSvg(coin), x, y, size, size, (at >= 0 ? "on" : "") + away, `${coin} 塊錢`);
      }).join("");
    }
    if (one.kind === "ten") {
      const { wide, x } = shelfOf(one.prices.length);
      const goods = S.goodsOf(step, state.at);
      return goods.map((id, i) => {
        const at = on.indexOf(i);
        const home = Math.min(wide - 10, 62);
        const [cx, size] = at >= 0 ? THINGS[one.n][at] : [x(i), home];
        return piece(i, `<i>${goodSvg(id)}</i>`, cx, at >= 0 ? EDGE - size / 2 - 2 : TRAY + 39, size, size, (at >= 0 ? "on" : "") + away, S.GOODS[id].name);
      }).join("");
    }
    if (one.kind === "many") {
      const hat = one.pile === "hat";
      return many(S.RULES.STOCK, (i) => {
        const at = on.indexOf(i);
        const [x, y, w, h] = at < 0 ? [rackX(i), TRAY + (hat ? 78 : 50), 56, hat ? 52 : 72] : hat ? hatSpot(step, state, at) : [...holdSpot(at), 40, 54];
        return piece(i, hat ? `<i>${hatSvg(one.hat)}</i>` : `<svg viewBox="-28 -32 56 74" aria-hidden="true">${balloonAt(0, 0, 24, i)}</svg>`, x, y, w, h, (at >= 0 ? "on" : "") + away, hat ? "帽子" : "氣球");
      });
    }
    return "";
  }
  // Balloons in the hand, hats on the head.
  const HOLD = [[150, 62], [188, 50], [168, 22], [207, 86], [226, 56]];
  const HAND = [110, 104];
  const holdSpot = (at) => HOLD[at];
  function hatSpot(step, state, at) {
    const pet = state.pets[state.at];
    const [x, y, wide] = clothes.FIT[pet].head;
    const k = 84 / 256;
    const size = Math.max(32, wide * k * 1.25);
    return [16 + x * k, EDGE - 84 * 0.93 + y * k - size * 0.28 - at * 12, size, size * 0.86];
  }
  // 能買幾個: the money lies there in ones; once it is paid, in groups as large as the price.
  function ones(one, state) {
    const paid = ["no", "tell", "paid"].includes(state.stage);
    const groups = paid ? Math.min(state.on.length, Math.floor(one.money / one.price)) : 0;
    const gap = 27;
    const space = (i) => (groups ? Math.min(groups, Math.floor(i / one.price)) * 9 : i > 4 ? 8 : 0);
    const wide = (one.money - 1) * gap + space(one.money - 1);
    const x = (i) => (WIDE - wide) / 2 + i * gap + space(i);
    return many(groups, (g) => `<rect x="${r1(x(g * one.price) - 15.5)}" y="${DISH - 17}" width="${(one.price - 1) * gap + 31}" height="34" rx="17" fill="${BALLOON[g]}" ${pen(2.6)}/>`) + many(one.money, (i) => coinAt(1, x(i), DISH - 1, 0.62));
  }

  // ---------- the board ----------
  const CRATE_LOOK = { dress: ["crown", "star", "scarf"], brave: ["pirate", "hero", "rocket"], funny: ["dino", "nose", "turtle"], toys: ["bubble", "chick", "tramp"], party: ["cake", "drum", "throne"] };
  function openBoard(step, state) {
    const waits = state.pets.slice(0, 3);
    const line = [[1, 74, 104], [2, 266, 104], [0, 170, 120]].map(([i, x, size]) => image(`pets/${waits[i]}-happy`, x - size / 2, EDGE - size * 0.93, size)).join("");
    const shut = state.stage === "shut";
    const crates = step.crates.map((id, i) => {
      const x = i * 115;
      const [a, b, c] = CRATE_LOOK[id];
      const on = step.crate === id;
      return `<button type="button" class="tl-crate${on ? " on" : ""}${shut && !on ? " off" : ""}" data-act="tl-crate" data-value="${id}" aria-label="${S.crateOf(id).name}" style="${spot(x, TRAY, 110, 140)}"><svg viewBox="0 0 110 140" aria-hidden="true">${goodAt(a, 8, 12, 48)}${goodAt(b, 54, 12, 48)}${goodAt(c, 29, 48, 52)}<rect x="10" y="92" width="90" height="40" rx="6" fill="#d9a46a" ${pen(3.6)}/><path d="M12 112H98" stroke="#b98149" stroke-width="3"/><circle cx="55" cy="112" r="14" fill="#fff" ${pen(3)}/>${digit(55, 112, i + 1, 20, "#e0602f")}</svg></button>`;
    }).join("");
    return `<div class="mt-till ${state.stage}" data-at="-1">${view(room + line + counter + dish)}${crates}</div>`;
  }
  const pips = (step, at) => `<span class="tl-pips" aria-hidden="true">${step.customers.map((_, i) => `<i class="${i < at ? "on" : ""}"></i>`).join("")}</span>`;
  // state: { at: which customer, stage, on: what was taken, value: what was given, pets }
  //   open  what is sold today   shut  it was chosen   play  the child's turn   no  a wrong one   tell  it is shown   paid  right   use  the customer uses it
  function tillBoard(step, state) {
    if (state.stage === "open" || state.stage === "shut") return openBoard(step, state);
    const one = S.customerOf(step, state.at);
    const pet = state.pets[state.at];
    const who = customer(one, pet, state);
    const goods = S.goodsOf(step, state.at);
    const { on, stage } = state;
    let wants = "";
    if (one.kind === "pay" || one.kind === "change") { const [x, size, tx, ty, k] = THINGS[1][0]; wants = goodAt(goods[0], x - size / 2, EDGE - size - 2, size) + tag(tx, ty, k, one.price, step.level === 1); }
    if (one.kind === "total") wants = one.prices.map((price, i) => { const [x, size, tx, ty, k] = THINGS[2][i]; return goodAt(goods[i], x - size / 2, EDGE - size - 2, size) + tag(tx, ty, k * 0.95, price); }).join("");
    if (one.kind === "ten") wants = THINGS[one.n].map(([x, size, tx, ty, k], i) => (on[i] === undefined ? `<rect x="${x - size / 2 + 3}" y="${EDGE - size - 1}" width="${size - 6}" height="${size - 6}" rx="14" fill="#fff" fill-opacity=".5" stroke="#8fb9a8" stroke-width="3.500" stroke-dasharray="8 6"/>` : tag(tx, ty, k * 0.95, one.prices[on[i]]))).join("");
    if (one.kind === "many") wants = tag(286, 18, 1.2, one.price) + (one.pile === "balloon" ? on.map((_, i) => string(HOLD[i][0], HOLD[i][1] + 17, ...HAND)).join("") + (on.length ? `<circle cx="${HAND[0]}" cy="${HAND[1]}" r="5" fill="#fff" ${pen(2.5)}/>` : "") : "");
    // On the dish: the 10 the customer has, its ones, and what it paid for two things.
    let lies = "";
    if (one.kind === "ten") lies = coinAt(10, 170, DISH - 1, 0.86);
    if (one.kind === "many") lies = ones(one, state);
    if (one.kind === "change") lies = `<path d="M95 150V183" stroke="#5fa597" stroke-width="3" stroke-dasharray="5 5"/>${badge(pet, 32, DISH - 1, 15)}${coinAt(10, 67, DISH - 1, 0.74)}`;
    if (one.kind === "total" && state.value && ["no", "tell", "paid"].includes(stage)) { const coins = [10, 5, 1].reduce((list, c) => { let left = state.value - S.sum(list); while (left >= c) { list.push(c); left -= c; } return list; }, []); lies = coins.map((c, i) => coinAt(c, rowOf(coins.length, 170, 46, i), DISH - 1, 0.86)).join(""); }
    const showing = stage === "tell" || ((stage === "no") && one.kind === "ten");
    const below = one.kind === "total" && !showing ? till(one, state)
      : layer(showing ? explain(step, state, pet) : one.kind === "pay" ? purse(one.coins, pet, state.at) : one.kind === "ten" ? shelf(one.prices.length, on, one.prices, one.prices.length > 4) : one.kind === "change" ? drawer : one.kind === "many" ? rack : "");
    // While the squares stand there, what is left below waits behind them.
    const flying = pieces(step, state);
    const use = stage === "use" ? `<div class="tl-use"><svg viewBox="0 0 ${WIDE} ${HIGH}" aria-hidden="true">${using(step, state)}</svg></div>` : "";
    return `<div class="mt-till ${stage} ${one.kind}${one.pile === "hat" ? " hats" : ""}${showing ? " showing" : ""}" data-at="${state.at}" data-kind="${one.kind}">${view(room + wants + counter + dish + lies + (stage === "no" ? shakes(who) : ""))}${petSpan(pet, state.at, who)}<div class="tl-below">${below}</div><div class="tl-pieces">${flying}</div>${pips(step, state.at)}${use}</div>`;
  }
  // The whole board: the customer with what it bought.
  const wall = `<rect width="${WIDE}" height="${HIGH}" fill="#d5efe6"/>${many(8, (i) => `<rect x="${r1((WIDE * (i + 0.2)) / 8)}" width="17" height="290" fill="#fff" opacity=".35"/>`)}<image href="img/places/window.webp" x="186" y="12" width="144" height="106" opacity=".6"/><rect y="288" width="${WIDE}" height="62" fill="#f2d3a3"/><path d="M0 288H${WIDE}" ${pen(4)}/>`;
  const sky = `<rect width="${WIDE}" height="${HIGH}" fill="#bfe4f7"/>${cloud(-14, 30, 0.9)}${cloud(238, 84, 0.9)}${cloud(10, 176, 0.7)}<path d="M0 318Q85 290 170 314T340 308V350H0Z" fill="#a9d491"/>${image("zhuyin/shop", 22, 262, 72)}`;
  function using(step, state) {
    const one = S.customerOf(step, state.at);
    const pet = state.pets[state.at];
    if (one.kind !== "many") return `${wall}${confetti(260)}${alone(pet, S.boughtOf(step, state.at, state.on))}`;
    const n = one.want;
    if (one.pile === "balloon") {
      const spots = { 2: [[120, 74], [220, 68]], 3: [[104, 84], [236, 80], [170, 46]], 4: [[84, 100], [256, 96], [132, 50], [208, 48]] }[n];
      return `${sky}<g class="tl-rise">${spots.map(([x, y], i) => string(x, y + 40, 170, 172) + balloonAt(x, y, 32, i)).join("")}${image(`pets/${pet}-jump`, 105, 158, 130)}</g>${confetti(200)}`;
    }
    const size = 150;
    const k = size / 256;
    const [hx, hy, wide] = clothes.FIT[pet].head;
    const w = wide * k * 1.25;
    const [x0, y0] = [170 - size / 2, 300 - size * 0.95];
    return `${wall}${confetti(260)}<g class="tl-sway">${image(`pets/${pet}-happy`, x0, y0, size)}${many(n, (i) => fit(hatSvg(one.hat), x0 + hx * k - w / 2, y0 + hy * k - w * 0.7 - i * w * 0.42, w, w * 0.86))}</g>`;
  }

  // ---------- the end ----------
  const PLACE = [[84, 190, 96], [256, 186, 96], [170, 252, 96], [74, 336, 100], [268, 336, 100]];
  function party(step) {
    const pets = step.guests || step.pets;
    const grass = `<rect width="${WIDE}" height="${HIGH}" fill="#c9e9f7"/><image href="img/places/yard-wide.webp" x="-126" width="592" height="350"/>`;
    return `<div class="mt-till party"><div class="tl-view all"><svg viewBox="0 0 ${WIDE} ${HIGH}" aria-hidden="true">${grass}${confetti(150)}${step.customers.map((one, at) => {
      const [x, y, size] = PLACE[at];
      const on = (step.sold && step.sold[at]) || S.solutionOf(step, at);
      const late = at % 2 ? "late" : "";
      if (one.kind !== "many") return inUse(pets[at], S.boughtOf(step, at, on), x, y, size, late, x > 200);
      const top = y - size * 0.96;
      if (one.pile === "balloon") return `<g class="tl-use-pet ${late}">${many(one.want, (i) => { const bx = x + 34 + [0, 22, 11, 33][i]; const by = top - [2, 8, 30, 36][i]; return string(bx, by + 18, x + 30, top + 46) + balloonAt(bx, by, 14, i); })}<g class="tl-jump">${image(`pets/${pets[at]}-jump`, x - size / 2, top, size)}</g></g>`;
      const k = size / 256;
      const [hx, hy, wide] = clothes.FIT[pets[at]].head;
      const w = wide * k * 1.25;
      return `<g class="tl-use-pet ${late}"><g class="tl-jump">${image(`pets/${pets[at]}-happy`, x - size / 2, top, size)}${many(one.want, (i) => fit(hatSvg(one.hat), x - size / 2 + hx * k - w / 2, top + hy * k - w * 0.7 - i * w * 0.42, w, w * 0.86))}</g></g>`;
    }).join("")}</svg></div></div>`;
  }
  // Every crate that was sold once has its shelf; the new one is lit.
  function shelves(step) {
    const have = step.shelves && step.shelves.length ? step.shelves : [step.crate || "dress"];
    // While there are few, customers stand under them.
    const few = have.length < 4;
    const high = few ? 72 : 66;
    const top = few ? (216 - have.length * high) / 2 : 8 + (5 - have.length) * 30;
    const y = (i) => top + (i + 1) * high;
    return `<div class="mt-till party"><div class="tl-view all"><svg viewBox="0 0 ${WIDE} ${HIGH}" aria-hidden="true"><rect width="${WIDE}" height="${HIGH}" fill="#d5efe6"/>${many(8, (i) => `<rect x="${r1((WIDE * (i + 0.2)) / 8)}" width="17" height="${HIGH}" fill="#fff" opacity=".35"/>`)}${have.map((id, i) => `<g class="${id === step.crate ? "tl-new" : ""}">${id === step.crate ? `<rect x="8" y="${y(i) - high + 7}" width="324" height="${high + 4}" rx="14" fill="#fff3b8" stroke="#f0a92e" stroke-width="5"/>` : ""}${[0, 2, 4, 6, 7].map((at, k) => goodAt(S.crateOf(id).goods[at].id, 24 + k * 60, y(i) - 50, 50)).join("")}<rect x="14" y="${y(i)}" width="312" height="9" rx="4" fill="#d9a874" ${pen(3.4)}/></g>`).join("")}${few ? (step.guests || step.pets).slice(0, 3).map((pet, i) => `<g class="tl-jump">${image(`pets/${pet}-jump`, 18 + i * 103, 236, 98)}</g>`).join("") : ""}</svg></div></div>`;
  }

  const mine = (step) => step.key === "till";
  const scene = (step, show) => (mine(step) ? (show && show.shelf ? shelves(step) : party(step)) : base.scene(step, show));
  // On the card for the parents the first customer stands there already.
  const board = (step) => (mine(step) ? tillBoard(Object.assign({}, step, { crate: step.crates[0] }), { at: 0, stage: "play", on: [], pets: step.pets }) : base.board(step));
  // The green button: the till with a tick. js/app.js puts it between the two others.
  const GO = `<svg viewBox="0 0 64 50" aria-hidden="true"><path d="M16 17H48L55 34H9Z" fill="#fff" stroke="#2c7a5b" stroke-width="3.400" stroke-linejoin="round"/><path d="M21 23h4M30 23h4M39 23h4M18 28.500h4M30 28.500h4M42 28.500h4" stroke="#2c7a5b" stroke-width="3" stroke-linecap="round"/><rect x="5" y="33" width="54" height="14" rx="4" fill="#ffe08a" stroke="#2c7a5b" stroke-width="3.400"/><rect x="17" y="2" width="30" height="16" rx="4" fill="#fff" stroke="#2c7a5b" stroke-width="3.400"/><path d="M26 10l4.500 4 8-8.500" fill="none" stroke="#e0602f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function idea(key) {
    if (key !== "till") return base.idea(key);
    return `<svg viewBox="0 0 100 100"><path d="M24 34H76L88 62H12Z" fill="#8fb7dc" ${pen(5)}/><rect x="28" y="10" width="44" height="24" rx="6" fill="#2f4a5c" ${pen(5)}/><text x="50" y="29" text-anchor="middle" font-size="19" font-weight="800" fill="#8ff0c0">10</text><path d="M31 43h8M46 43h8M61 43h8M27 52h8M46 52h8M65 52h8" stroke="#fff" stroke-width="6" stroke-linecap="round"/><rect x="8" y="61" width="84" height="26" rx="7" fill="#ffe08a" ${pen(5)}/><circle cx="36" cy="74" r="8" fill="#e3ab78" ${pen(3.6)}/><circle cx="60" cy="74" r="8" fill="#dfe5ec" ${pen(3.6)}/></svg>`;
  }
  return Object.assign({}, base, { tillBoard, tillParty: party, tillShelves: shelves, tillGo: GO, tillUse: inUse, scene, board, idea, TILL_HIGH: HIGH });
});
