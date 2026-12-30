(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-games-art.js") : root.BOBO.mathGamesArt, inNode ? require("./math-memory.js") : root.BOBO.mathMemory);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathMemoryArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, memory) {
  // The boards of js/math-memory.js, made like the house of 亮燈順序 (wakeBoard): a sign that tells whether to listen or to
  // tap, the things, and under them a round place for every one that has to be tapped.
  const { WIDE, HIGH } = memory;
  const { part, sign, face } = base.gameTools;
  const INK = "#7b5a45";
  const PAINT = { red: ["#e8574f", "#f59a92"], yellow: ["#f8c63d", "#fde39a"], blue: ["#4c8fdc", "#a5cbf2"] };
  const pen = `stroke="${INK}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`;
  const TOYS = {
    ball: ([dark, light]) => `<circle cx="50" cy="51" r="38" fill="${dark}" ${pen}/><path d="M17 33 Q50 56 83 33 M17 69 Q50 46 83 69" fill="none" stroke="${light}" stroke-width="7"/><circle cx="50" cy="51" r="38" fill="none" ${pen}/><path d="M29 30 Q34 23 42 21" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    car: ([dark, light]) => `<path d="M8 66 V54 Q8 47 16 46 L25 44 L34 28 Q36 25 41 25 H62 Q67 25 70 29 L79 43 L87 46 Q93 48 93 55 V66 Q93 70 88 70 H13 Q8 70 8 66Z" fill="${dark}" ${pen}/><path d="M34 44 L40 32 H50 V44Z M56 32 H63 L70 44 H56Z" fill="#e6f4fc" ${pen}/><path d="M14 57 H87" stroke="${light}" stroke-width="5" stroke-linecap="round"/>${[29, 72].map((x) => `<circle cx="${x}" cy="70" r="11" fill="#5b5550" ${pen}/><circle cx="${x}" cy="70" r="4.4" fill="#e9e2d8"/>`).join("")}`,
    hat: ([dark, light]) => `<path d="M14 63 Q14 24 48 24 Q82 24 82 63Z" fill="${dark}" ${pen}/><path d="M48 25 V62 M31 30 Q26 44 27 62 M65 30 Q70 44 69 62" fill="none" stroke="${light}" stroke-width="3.4"/><path d="M12 62 H84 Q96 66 96 72 Q96 77 88 75 Q60 68 14 71 Q9 70 9 66 Q9 62 12 62Z" fill="${dark}" ${pen}/><circle cx="48" cy="23" r="4.6" fill="${light}" ${pen}/>`,
  };
  const picture = (thing) => (thing.toy ? `<svg class="mm-pic" viewBox="0 0 100 100">${TOYS[thing.toy](PAINT[thing.color])}</svg>` : `<img class="mm-pic" src="img/zhuyin/${thing.pic}.webp" alt="" draggable="false">`);

  const FIELD = { left: 14, wide: 312, top: 56, end: 284 };
  const COLS = { 6: 3, 9: 3, 12: 4 };
  const TICK = `<svg class="mm-tick" viewBox="0 0 26 26"><circle cx="13" cy="13" r="11.6" fill="#2f9478" stroke="#fff" stroke-width="2.4"/><path d="M7 13 L11.5 18 L20 8" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  // The room of 聽指令做, and the shop with its shelves.
  const ROOM = `<svg class="wk-night" viewBox="0 0 ${WIDE} ${HIGH}" aria-hidden="true"><rect width="${WIDE}" height="${HIGH}" fill="#fdf0d5"/><path d="M0 50 H${WIDE} V${HIGH} H0Z" fill="#bfe0cf"/><path d="M0 50 H${WIDE}" stroke="#8cbfa6" stroke-width="4"/>${[26, 62, 278, 314].map((x, i) => `<path d="M${x - 14} 8 H${x + 14} L${x} ${30 - (i % 2) * 2}Z" fill="${["#f6a5a0", "#f8d774", "#a5cbf2", "#f6a5a0"][i]}"/>`).join("")}<path d="M0 8 H112 M228 8 H${WIDE}" stroke="#d9bf9f" stroke-width="3"/></svg>`;
  function shopFront(rows) {
    const high = (FIELD.end - FIELD.top) / rows;
    const planks = Array.from({ length: rows }, (_, i) => `<rect x="8" y="${FIELD.top + (i + 1) * high - 8}" width="${WIDE - 16}" height="9" rx="3" fill="#c79566" stroke="${INK}" stroke-width="2"/>`).join("");
    const stripes = Array.from({ length: 10 }, (_, i) => `<path d="M${i * 34} 6 h34 v36 a17 12 0 0 1 -34 0Z" fill="${i % 2 ? "#fffdf8" : "#ee8a78"}" stroke="${INK}" stroke-width="2"/>`).join("");
    return { back: `<svg class="wk-night" viewBox="0 0 ${WIDE} ${HIGH}" aria-hidden="true"><rect width="${WIDE}" height="${HIGH}" fill="#fbe6c4"/>${planks}<path d="M0 ${FIELD.end + 2} H${WIDE} V${HIGH} H0Z" fill="#d8b48a"/></svg>`, roof: `<svg class="sh-roof" viewBox="0 0 ${WIDE} 60" aria-hidden="true">${stripes}</svg>` };
  }

  // stage, on, count, ok, missed: as in wakeBoard; on is in the order of the taps.
  function thingsBoard(step, { stage, on, count, ok, missed }) {
    const shop = step.key === "shop";
    const cols = COLS[step.things.length];
    const rows = step.things.length / cols;
    const [w, h] = [FIELD.wide / cols, (FIELD.end - FIELD.top) / rows];
    const tiles = step.things.map((thing, i) => {
      const nth = step.order.indexOf(i);
      const told = nth >= 0 && nth < (count || 0);
      const cls = `${on.includes(i) ? " on" : ""}${ok && told ? " ok" : ""}${missed === i ? " missed" : ""}`;
      return `<button type="button" class="mm-tile${cls}" data-act="mt-window" data-value="${i}" aria-label="第 ${i + 1} 個" style="left:${part(FIELD.left + (i % cols) * w + 4, WIDE)};top:${part(FIELD.top + Math.floor(i / cols) * h + 4, HIGH)};width:${part(w - 8, WIDE)};height:${part(h - (shop ? 13 : 8), HIGH)}">${picture(thing)}${told ? (shop ? TICK : `<b class="ex-no">${nth + 1}</b>`) : ""}</button>`;
    }).join("");
    const got = stage === "tell" ? step.order.slice(0, count || 0) : on;
    const places = Array.from({ length: step.n }, (_, i) => `<i class="wk-put">${got.length > i ? picture(step.things[got[i]]) : ""}</i>`).join("");
    const { back, roof } = shop ? shopFront(rows) : { back: ROOM, roof: "" };
    // The door stays shut until all was said; the one who asks stands in front of it.
    const door = shop ? `<span class="sh-shut"><span class="sh-door"></span></span><span class="sh-who">${face(step.pet, "")}<svg class="sh-says" viewBox="0 0 90 60"><path d="M12 4 H78 Q87 4 87 13 V37 Q87 46 78 46 H34 L16 58 L20 46 H12 Q3 46 3 37 V13 Q3 4 12 4Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="25" cy="25" r="5"/><circle cx="45" cy="25" r="5"/><circle cx="65" cy="25" r="5"/></svg></span>` : "";
    return `<div class="mt-game mt-things-game mt-${step.key}-game ${stage}">${back}${tiles}${door}${roof}${sign("hear")}<span class="wk-puts">${places}</span></div>`;
  }

  // While it is played: state is mt.recall of js/app.js.
  const recallBoard = (step, state) => (step.type === "wake" ? base.wakeBoard(step, Object.assign({ put: state.stage === "look" ? 0 : state.on.length }, state)) : thingsBoard(step, state));
  const isMine = (step) => step.key === "follow" || step.key === "shop";
  function scene(step, show) {
    const now = show || {};
    return isMine(step) ? thingsBoard(step, { stage: "tell", on: step.order.slice(0, now.count || 0), count: now.count, ok: now.ok, missed: now.missed }) : base.scene(step, show);
  }
  const board = (step) => (isMine(step) ? thingsBoard(step, { stage: "turn", on: [] }) : base.board(step));
  function idea(key) {
    if (key === "follow") return `<svg viewBox="0 0 100 100"><path d="M8 10 H92 Q96 10 96 14 V56 Q96 60 92 60 H44 L26 74 L29 60 H8 Q4 60 4 56 V14 Q4 10 8 10Z" fill="#fff" ${pen}/><g transform="translate(10 14) scale(.4)">${TOYS.ball(PAINT.red)}</g><g transform="translate(52 14) scale(.4)">${TOYS.car(PAINT.blue)}</g><text x="60" y="94" text-anchor="middle" font-size="28" font-weight="800" fill="#b94570">1 2</text></svg>`;
    if (key === "shop") return `<svg viewBox="0 0 100 100"><path d="M24 44 Q24 12 50 12 Q76 12 76 44" fill="none" ${pen}/><path d="M8 44 H92 L84 90 Q83 94 78 94 H22 Q17 94 16 90Z" fill="#f3c98b" ${pen}/><path d="M30 56 V82 M50 56 V82 M70 56 V82" ${pen}/></svg>`;
    return base.idea(key);
  }
  return Object.assign({}, base, { recallBoard, thingsBoard, thingPicture: picture, scene, board, idea });
});
