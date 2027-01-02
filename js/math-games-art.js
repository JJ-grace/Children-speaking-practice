(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-moves-art.js") : root.BOBO.mathMovesArt, inNode ? require("./math-games.js") : root.BOBO.mathGames, inNode ? require("./egg-art.js") : root.BOBO.eggArt);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathGamesArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, games, eggArt) {
  // The boards of js/math-games.js, with the app's own pets (img/pets) and egg (js/egg-art.js). A board is the same
  // while it is played and on the page that explains it, so nothing jumps.
  const { WIDE, HIGH, TALL } = games;
  const face = (pet, cls) => `<img class="${cls}" src="img/pets/${pet}-happy.webp" alt="" draggable="false">`;
  const TINTS = ["#cfe6f7", "#fde3c4", "#d9ecd9", "#f9dbe3"];

  // ---------- 點數字 ----------
  // next: the number to find now, the ones before it are open; hint: it glows.
  function uncoverBoard(step, { next, hint }) {
    const cells = step.cells.map(({ n, at: [x, y], points }) => `<g class="un-cell${n < next ? " open" : ""}${hint && n === next ? " hint" : ""}" data-act="mt-cell" data-value="${n}" role="button" aria-label="${n}"><path d="M${points.map((p) => p.join(" ")).join("L")}Z"/><text x="${x}" y="${Math.round((y + step.font * 0.36) * 10) / 10}" text-anchor="middle" font-size="${step.font}">${n}</text></g>`).join("");
    return `<div class="mt-game mt-uncover${next > step.n ? " whole" : ""}" style="--tint:${TINTS[step.tint]}"><i></i><i></i><i></i>${face(step.pet, "un-pet")}<svg class="un-cells" viewBox="0 0 ${WIDE} ${HIGH}">${cells}</svg></div>`;
  }

  // ---------- 躲蛋裡 ----------
  const shell = eggArt.svg("egg", "tk-shell"); // every egg is the same drawing
  // In parts of the egg's own size, so it is right at any size of the board and moves without a new layout.
  function eggMove(step, [x, y]) {
    const { wide } = games.nestOf(step);
    const r = (v) => Math.round(v * 100) / 100;
    return `translate3d(${r((x / wide - 0.5) * 100)}%, ${r((y / (wide * TALL) - 0.5) * 100)}%, 0)`;
  }
  // open: the eggs whose pet shows; see: all are see-through; ok: their eggs are marked; missed: the one tapped by mistake.
  function trackBoard(step, { go, open, see, ok, missed }) {
    const { wide } = games.nestOf(step);
    const eggs = games.eggsAt(step, go).map((spot, egg) => {
      const pet = step.pets[step.homes.indexOf(egg)];
      const cls = `${open.includes(egg) ? " open" : ""}${ok && pet ? " ok" : ""}${ok && missed === egg ? " missed" : ""}`;
      return `<button type="button" class="tk-egg${cls}" data-act="mt-egg" data-value="${egg}" aria-label="蛋" style="transform:${eggMove(step, spot)}"><i class="tk-ring"></i>${shell}${pet ? face(pet, "tk-pet") : ""}</button>`;
    }).join("");
    return `<div class="mt-game mt-track${see ? " see" : ""}" style="--w:${Math.round((wide / WIDE) * 10000) / 100}%;--h:${Math.round(((wide * TALL) / HIGH) * 10000) / 100}%">${eggs}</div>`;
  }

  // ---------- 亮燈順序 ----------
  // In parts of the field: the house, its windows between HOUSE.top and HOUSE.end, and under it a round place for every light.
  const HOUSE = { left: 16, wide: 308, top: 56, end: 284 };
  const NIGHT = `<svg class="wk-night" viewBox="0 0 ${WIDE} ${HIGH}" aria-hidden="true"><rect width="${WIDE}" height="${HIGH}" fill="#34407a"/><circle cx="312" cy="25" r="15" fill="#ffe9a8"/><circle cx="305" cy="20" r="13" fill="#34407a"/>${[[20, 18, 2.4], [38, 36, 1.8], [44, 12, 1.8], [284, 14, 1.8], [330, 50, 1.8], [8, 48, 1.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6d8"/>`).join("")}<path d="M0 ${HOUSE.end - 4} H${WIDE} V${HIGH} H0Z" fill="#4f7a5e"/><rect x="${HOUSE.left - 6}" y="48" width="${HOUSE.wide + 12}" height="${HOUSE.end - 44}" rx="8" fill="#a897cf" stroke="#4a3a5e" stroke-width="3"/><path d="M2 54 L52 7 Q55 4 60 4 H280 Q285 4 288 7 L338 54 Q339 58 334 58 H6 Q1 58 2 54Z" fill="#b5617a" stroke="#4a3a5e" stroke-width="3" stroke-linejoin="round"/></svg>`;
  const EYE = `<svg class="wk-eye" viewBox="0 0 40 40"><path d="M3 20 Q20 2 37 20 Q20 38 3 20Z" fill="#fff" stroke="#4a3a2e" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="20" r="8" fill="#4a3a2e"/><circle cx="23" cy="17" r="2.8" fill="#fff"/></svg>`;
  const HAND = `<svg class="wk-hand" viewBox="0 0 40 40"><path d="M14 21 V7 A3.6 3.6 0 0 1 21.2 7 V17 L31 19 Q35 20 34.4 24 L32.6 33 Q32 37 28 37 H18.6 Q16 37 14.4 35 L6.4 25.4 Q4.6 23 6.8 21.2 Q9 19.6 11 21.4 L14 24Z" fill="#ffe3cc" stroke="#4a3a2e" stroke-width="3" stroke-linejoin="round"/></svg>`;
  const EAR = `<svg class="wk-ear" viewBox="0 0 64 64"><path d="M14 27 A16 17 0 0 1 46 27 C46 37 37 39 35 46 C33.5 53 30 57 24.5 56 C19 55 17 50 17 45" fill="#ffe3cc" stroke="#4a3a2e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M21.5 28 A8.5 9.5 0 0 1 38.5 28 C38.5 33 33 33.5 32 37.5 C31 41 27.5 41.5 26 39" fill="none" stroke="#4a3a2e" stroke-width="3.6" stroke-linecap="round"/><path d="M51.5 20 q4 7 0 14 M57 15 q7 12 0 24" fill="none" stroke="#3b8fb5" stroke-width="4" stroke-linecap="round"/></svg>`;
  // Watch (or, with "hear", listen), and your turn: css shows the hand in the stage "turn".
  const sign = (hear) => `<span class="wk-sign">${hear ? EAR : EYE}${HAND}</span>`;
  const part = (v, all) => `${Math.round((v / all) * 10000) / 100}%`;
  // stage: "look" while the lights are shown, "turn" while the child taps, "miss" for a moment after the first wrong tap, "tell" on the page that explains it; on: the
  // windows that are lit; put: the pets in the round places; count: how many of the order have their number; ok, missed as above.
  function wakeBoard(step, { stage, on, put, count, ok, missed }) {
    const cols = games.COLS[step.pets.length];
    const [w, h] = [HOUSE.wide / cols, (HOUSE.end - HOUSE.top) / (step.pets.length / cols)];
    const windows = step.pets.map((pet, i) => {
      const nth = step.order.indexOf(i);
      const no = nth >= 0 && nth < (count || 0) ? `<b class="ex-no">${nth + 1}</b>` : "";
      const cls = `${on.includes(i) ? " on" : ""}${ok && no ? " ok" : ""}${missed === i ? " missed" : ""}`;
      return `<button type="button" class="wk-win${cls}" data-act="mt-window" data-value="${i}" aria-label="第 ${i + 1} 扇窗戶" style="left:${part(HOUSE.left + (i % cols) * w + 5, WIDE)};top:${part(HOUSE.top + Math.floor(i / cols) * h + 5, HIGH)};width:${part(w - 10, WIDE)};height:${part(h - 10, HIGH)}"><img class="wk-sleep" src="img/pets/${pet}-sleepy.webp" alt="" draggable="false">${face(pet, "wk-wake")}${no}</button>`;
    }).join("");
    const places = Array.from({ length: step.n }, (_, i) => `<i class="wk-put">${put > i ? face(step.pets[step.order[i]], "") : ""}</i>`).join("");
    return `<div class="mt-game mt-wake ${stage}">${NIGHT}${sign()}${windows}<span class="wk-puts">${places}</span></div>`;
  }

  // On the page that explains it.
  function scene(step, show) {
    const now = show || {};
    if (step.key === "uncover") return uncoverBoard(step, { next: step.n + 1 });
    if (step.key === "track") return trackBoard(step, { go: now.go === undefined ? step.moves.length : now.go, open: step.homes, see: now.see, ok: now.ok, missed: now.missed });
    if (step.key === "wake") return wakeBoard(step, { stage: "tell", on: games.lit(step).slice(0, now.count || 0), put: now.count || 0, count: now.count, ok: now.ok, missed: now.missed });
    return base.scene(step, show);
  }
  // On the card of the 學數學 page.
  function board(step) {
    if (step.key === "uncover") return uncoverBoard(step, { next: 4 });
    if (step.key === "track") return trackBoard(step, { go: 0, open: step.homes });
    if (step.key === "wake") return wakeBoard(step, { stage: "look", on: step.order.slice(0, 1), put: 0 });
    return base.board(step);
  }
  function idea(key) {
    if (key === "uncover") return `<svg viewBox="0 0 100 100"><path d="M6 6 H50 L44 46 L6 52Z M50 6 H94 V50 L44 46Z M6 52 L44 46 L52 94 H6Z M44 46 L94 50 V94 H52Z" fill="#fffdf8" stroke="#7b5a45" stroke-width="3.4" stroke-linejoin="round"/>${[["2", 26, 38], ["3", 71, 38], ["1", 26, 84], ["4", 73, 84]].map(([n, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="32" font-weight="800" fill="#b94570">${n}</text>`).join("")}</svg>`;
    if (key === "track") return `${shell}${face("rabbit", "")}`;
    if (key === "wake") return `<svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="14" fill="#34407a"/>${[[14, 14, 1], [54, 14, 0], [14, 54, 0], [54, 54, 2]].map(([x, y, n]) => `<rect x="${x}" y="${y}" width="32" height="32" rx="6" fill="${n ? "#ffd84d" : "#5d6b98"}" stroke="#fffdf8" stroke-width="3"/>${n ? `<text x="${x + 16}" y="${y + 25}" text-anchor="middle" font-size="26" font-weight="800" fill="#7b4a12">${n}</text>` : ""}`).join("")}</svg>`;
    return base.idea(key);
  }
  return Object.assign({}, base, { uncoverBoard, trackBoard, wakeBoard, eggMove, board, scene, idea, gameTools: { part, sign, face } });
});
