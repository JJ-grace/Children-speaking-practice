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

  // On the page that explains it.
  function scene(step, show) {
    const now = show || {};
    if (step.key === "uncover") return uncoverBoard(step, { next: step.n + 1 });
    if (step.key === "track") return trackBoard(step, { go: now.go === undefined ? step.moves.length : now.go, open: step.homes, see: now.see, ok: now.ok, missed: now.missed });
    return base.scene(step, show);
  }
  // On the card of the 學數學 page.
  function board(step) {
    if (step.key === "uncover") return uncoverBoard(step, { next: 4 });
    if (step.key === "track") return trackBoard(step, { go: 0, open: step.homes });
    return base.board(step);
  }
  function idea(key) {
    if (key === "uncover") return `<svg viewBox="0 0 100 100"><path d="M6 6 H50 L44 46 L6 52Z M50 6 H94 V50 L44 46Z M6 52 L44 46 L52 94 H6Z M44 46 L94 50 V94 H52Z" fill="#fffdf8" stroke="#7b5a45" stroke-width="3.4" stroke-linejoin="round"/>${[["2", 26, 38], ["3", 71, 38], ["1", 26, 84], ["4", 73, 84]].map(([n, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="32" font-weight="800" fill="#b94570">${n}</text>`).join("")}</svg>`;
    if (key === "track") return `${shell}${face("rabbit", "")}`;
    return base.idea(key);
  }
  return Object.assign({}, base, { uncoverBoard, trackBoard, eggMove, board, scene, idea });
});
