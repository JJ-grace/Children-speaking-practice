(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-moves-art.js") : root.BOBO.mathMovesArt, inNode ? require("./math-clock.js") : root.BOBO.mathClock);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathClockArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, clock) {
  // The pictures of js/math-clock.js: spec, board, scene and idea as in js/math-moves-art.js, and entry(step, state), what
  // the child taps to put in an answer. The face is the one of js/math-life-art.js: the short hand red, the long one blue,
  // and so are the two boxes of 輸入時間. Only 長針短針 has both in one dark colour, so that their length has to tell.
  const { LINE, INK, GOLD, pen, r1, svg, pic, text, badge, at } = base.kit;
  const { mix, ARROW } = base.tools;
  const { OK } = base.startTools;
  const { clockFace } = base;
  const RED = "#c9364f";
  const BLUE = "#3f7fb0";
  const spot = (r, n) => { const a = ((n * 30 - 90) * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a)]; };
  // A face at a moment in minutes, so that its hands can go round.
  const faceAt = (r, when, show) => { const all = ((when % 720) + 720) % 720; return clockFace(r, Math.floor(all / 60) || 12, all % 60, show); };
  const minutesOf = ([h, min]) => (h % 12) * 60 + min;
  const dark = (face) => face.replace(new RegExp(`${RED}|${BLUE}`, "g"), INK);

  // ---------- 長針短針 ----------
  // A hand by itself, standing up, as long as on a face of this size.
  const WIDTH = { true: 0.055, false: 0.11 };
  const REACH = { true: 0.64, false: 0.36 };
  const pointer = (r, long, color, lit) => {
    const line = (width, fill, more) => `<path d="M0 0 V${r1(-r * REACH[long])}" stroke="${fill}" stroke-width="${r1(width)}" stroke-linecap="round"${more || ""}/>`;
    return `${lit ? line(r * (WIDTH[long] + 0.1), GOLD, ' opacity=".6"') : ""}${line(r * WIDTH[long], color || INK)}<circle r="${r1(r * 0.075)}" fill="${LINE}"/>`;
  };
  // part 0: both hands side by side; 1: on the face. turn: how far the long hand has gone round.
  function pointerScene(step, now) {
    if (!now.part) {
      const high = (long) => 176 - 150 * REACH[long] * (now.line || 0);
      const one = (long, x) => at(x, 176, pointer(150, long, now.lit && long === step.long ? (long ? BLUE : RED) : INK, now.lit && long === step.long));
      const level = now.line ? `<path d="M70 ${r1(high(true))} H250" stroke="#e0862a" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/><path d="M70 ${r1(high(false))} H250" stroke="#e0862a" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>` : "";
      return svg(320, 205, `${level}<path d="M60 184 H260" stroke="#eadbc6" stroke-width="5" stroke-linecap="round"/>${one(true, 115)}${one(false, 205)}`);
    }
    return svg(320, 205, at(160, 102, faceAt(97, step.h * 60 + 60 * (now.turn || 0), { long: step.long && now.lit && !(now.turn % 1), short: !step.long && now.lit })));
  }

  // ---------- 找鬧鐘 ----------
  // Round (0, 0), 100 wide and 106 high.
  const bell = (side) => `<g transform="rotate(${side * 36})"><path d="M-15 -45 A15 14 0 0 1 15 -45 Z" fill="#f6c453" ${pen(2.4)}/><path d="M0 -59 v-4" ${pen(3)} fill="none"/></g>`;
  const alarm = (h, min, show) => `<path d="M-24 34 L-33 49 M24 34 L33 49" ${pen(6)} fill="none"/>${bell(-1)}${bell(1)}<path d="M0 -44 V-53" ${pen(3)} fill="none"/><circle cx="0" cy="-55" r="4.5" fill="#f47a7a" ${pen(2)}/><circle r="43" fill="#7cc4b6" ${pen(2.4)}/>${typeof h === "number" ? clockFace(38, h, min, show) : h}`;
  const alarmCard = ({ h, min }) => svg(96, 114, at(48, 62, alarm(h, min)));
  const alarmScene = (step, now) => svg(320, 212, at(160, 117, alarm(faceAt(38, step.h * 60 + step.min - 60 * (1 - (now.turn === undefined ? 1 : now.turn)), now)), "scale(1.78)"));

  // ---------- 輸入時間 ----------
  // The two boxes as on a digital clock. Above each the hand it is for.
  const handIcon = (long) => `<svg class="clk-hand" viewBox="0 0 30 44" aria-hidden="true">${at(15, 40, pointer(58, long, long ? BLUE : RED))}</svg>`;
  const shown = (value) => (value === null || value === undefined ? "" : value);
  const two = (min) => String(min).padStart(2, "0");
  function dialScene(step, now) {
    const box = (x, color, value, on) => `<rect x="${x}" y="175" width="66" height="44" rx="12" fill="${on ? "#fff6df" : "#fff"}" stroke="${color}" stroke-width="${on ? 5 : 3}"/>${text(value, x + 33, 197, 32, color)}`;
    const when = step.h * 60 + step.min * (now.sweep === undefined ? 1 : now.sweep) - 60 * (1 - (now.turn === undefined ? 1 : now.turn));
    // What the numbers stand for when the long hand points at them, as far as it has come.
    const passed = now.five ? Array.from({ length: now.five }, (_, i) => { const [x, y] = spot(77, i + 1); return `<g>${badge((i + 1) * 5, 160 + x, 84 + y, 11)}</g>`; }).join("") : "";
    return svg(320, 223, `${at(160, 84, faceAt(63, when, now))}${passed}${box(84, RED, now.hour ? step.h : "", now.short)}<circle cx="160" cy="188" r="3.6" fill="${INK}"/><circle cx="160" cy="206" r="3.6" fill="${INK}"/>${box(170, BLUE, now.minutes ? two(step.min) : "", now.long)}`);
  }

  // ---------- 過了多久 ----------
  // The story over its clock: who, an arrow, with what; at the end the other way round.
  const story = (step, end) => {
    const [who, what] = clock.TALES[step.story];
    const row = end ? [what, who] : [who, what];
    return `${pic(row[0], -66, 0, 50)}${at(0, 26, ARROW(18))}${pic(row[1], 16, 0, 50)}`;
  };
  const frame = (x, more) => `<rect x="${x}" y="3" width="146" height="196" rx="20" fill="#fff3cf" stroke="${GOLD}" stroke-width="5"${more}/>`;
  function lastsBoard(step) {
    const one = (x, time, end, name) => `<g class="mt-say" data-say="${name}">${frame(x, "")}</g>${at(x + 73, 7, story(step, end))}${at(x + 73, 130, clockFace(62, ...time))}`;
    return svg(320, 202, `${one(2, step.from, false, "from")}${one(172, step.to, true, "to")}${at(160, 130, ARROW(20), "scale(1.25)")}`);
  }
  // The 大格 the long hand has gone through, each by itself.
  const slices = (r, count) => Array.from({ length: count }, (_, i) => { const [x0, y0] = spot(r * 0.72, i); const [x1, y1] = spot(r * 0.72, i + 1); return `<path d="M0 0 L${r1(x0)} ${r1(y0)} A${r1(r * 0.72)} ${r1(r * 0.72)} 0 0 1 ${r1(x1)} ${r1(y1)} Z" fill="${BLUE}" opacity="${i % 2 ? 0.16 : 0.32}"/>`; }).join("");
  // go: how many hours (or five minutes) have gone by; each of them gets its number where the hand is by then.
  function lastsScene(step, now) {
    const go = now.go === undefined ? step.n : now.go;
    const brief = step.unit === "min";
    const when = minutesOf(step.from) + go * (brief ? 5 : 60);
    const count = Math.floor(go + 0.0001);
    const half = step.from[1] ? 0.5 : 0;
    const marks = Array.from({ length: count }, (_, i) => { const [x, y] = spot(82, brief ? i + 1 : step.from[0] + half + i + 1); return badge(brief ? (i + 1) * 5 : i + 1, 160 + x, 103 + y, 12); }).join("");
    const small = (x, time, end, on) => `${on ? `<rect x="${x - 32}" y="58" width="64" height="112" rx="14" fill="#fff3cf" stroke="${GOLD}" stroke-width="3.4"/>` : ""}${at(x, 62, story(step, end), "scale(.46)")}${at(x, 130, clockFace(28, ...time))}`;
    return svg(320, 206, `${small(34, step.from, false, go === 0)}${small(286, step.to, true, count >= (brief ? step.n / 5 : step.n))}${at(160, 103, `${faceAt(66, when, { long: brief, short: !brief })}${brief ? slices(66, count) : ""}`)}${marks}`);
  }

  // ---------- 排時鐘 ----------
  const RAY = (turn) => `<path d="M0 -20 V-26" stroke="#f0a92e" stroke-width="4" stroke-linecap="round" transform="rotate(${turn})"/>`;
  const SUN = `<circle r="15" fill="#ffd95f" ${pen(2)}/>${[0, 45, 90, 135, 180, 225, 270, 315].map(RAY).join("")}`;
  const SUNRISE = `<path d="M-15 0 A15 15 0 0 1 15 0 Z" fill="#ffd95f" ${pen(2)}/>${[-64, -32, 0, 32, 64].map(RAY).join("")}`;
  const faceCard = ([h, min]) => svg(100, 100, at(50, 50, clockFace(46, h, min)));
  // go: 0 to 1, they move from where they were to their place in the row; lit: how many of them were named.
  function clocksScene(step, now) {
    const n = step.clocks.length;
    const order = clock.orderOf(step);
    const wide = 320 / n;
    const r = Math.min(46, wide / 2 - 6);
    const go = now.go === undefined ? 1 : now.go;
    return svg(320, 170, `<path d="M14 150 H296 M284 139 L298 150 L284 161" fill="none" stroke="#f0b96b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${order.map((from, place) => {
      const x = mix(wide * (from + 0.5), wide * (place + 0.5), go);
      // Over each other in two heights while they pass.
      const y = 74 + (from < place ? -26 : from > place ? 26 : 0) * Math.sin(Math.PI * go);
      const on = place < (now.lit || 0);
      return `${on ? `<rect x="${r1(x - wide / 2 + 2)}" y="${r1(70 - r)}" width="${r1(wide - 4)}" height="${r1(r * 2 + 8)}" rx="14" fill="#eef8f0" stroke="${OK}" stroke-width="3"/>` : ""}${at(x, y, clockFace(r, ...step.clocks[from]))}${on ? badge(place + 1, x, 150, 14) : ""}`;
    }).join("")}`);
  }

  // ---------- what is tapped ----------
  const TICK = '<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M8 21 L19 32 L41 8" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const button = (cls, value, label, inner) => `<button type="button" class="${cls}" data-act="mt-put" data-value="${value}" aria-label="${label}">${inner}</button>`;
  // state: js/math-clock.js ENTRY. hint: the card of the 學數學 page, filled in.
  function entry(step, state) {
    const now = state || (step.type === "dial" ? { h: step.h, min: step.min, at: "" } : { on: clock.orderOf(step) });
    const ready = clock.ENTRY.ready(step, now);
    const go = `<button type="button" class="clk-go${ready ? " ready" : ""}" data-act="mt-put-go" aria-label="好了">${TICK}</button>`;
    if (step.type === "clocks") {
      return `<div class="clk-row n${step.clocks.length}">${step.clocks.map((time, i) => {
        const nth = now.on.indexOf(i);
        return button(`zy-card clk-card${nth >= 0 ? " on" : ""}`, i, `第 ${i + 1} 個時鐘`, `${faceCard(time)}${nth >= 0 ? `<b class="ex-no">${nth + 1}</b>` : ""}`);
      }).join("")}</div><div class="clk-end"><span class="clk-day">${daySign(step)}</span></div>`;
    }
    const long = now.at === "min";
    const box = (name, value, label) => button(`clk-box ${name}${now.at === name ? " at" : ""}`, name, label, `${handIcon(name === "min")}<b>${shown(value)}</b>`);
    const keys = long ? clock.MINUTES : clock.WHOLE.map(([h]) => h);
    return `<div class="clk-dial">
      <div class="clk-time">${box("h", now.h, "幾點")}<i class="clk-dots"></i>${box("min", now.min === null ? null : two(now.min), "幾分")}${go}</div>
      <div class="clk-keys ${long ? "min" : "h"}">${keys.map((n) => button(`clk-key${now[now.at] === n ? " on" : ""}`, n, long ? `${n} 分` : `${n} 點`, long ? two(n) : n)).join("")}</div>
    </div>`;
  }

  // ---------- all kinds ----------
  const CARDS = { pointer: ({ long }) => svg(60, 100, at(30, 88, pointer(124, long))), alarm: alarmCard };
  const KINDS = base.KINDS.concat(Object.keys(CARDS));
  const spec = (option) => (CARDS[option.k] ? CARDS[option.k](option) : base.spec(option));
  const BOARD = {
    pointer: (step) => svg(200, 200, at(100, 100, dark(clockFace(96, step.h, 0)))),
    alarm: () => "",
    dial: (step) => svg(200, 200, at(100, 100, clockFace(96, step.h, step.min))),
    lasts: lastsBoard,
    clocks: () => "",
  };
  // Early in the morning, or high up: which part of the day the clocks of 排時鐘 show.
  const daySign = (step) => svg(120, 48, step.day === "am" ? `${at(60, 41, SUNRISE, "scale(1.2)")}<path d="M8 42 H112" ${pen(4)}/>` : at(60, 24, SUN, "scale(.78)"));
  const SCENE = { pointer: pointerScene, alarm: alarmScene, dial: dialScene, lasts: lastsScene, clocks: clocksScene };
  const board = (step) => (BOARD[step.key] ? BOARD[step.key](step) : base.board(step));
  const scene = (step, show) => (SCENE[step.key] ? SCENE[step.key](step, show || {}) : base.scene(step, show));
  // 排時鐘 on the page that explains it, small, in their order.
  const rowArt = (step) => svg(step.clocks.length * 50, 50, clock.orderOf(step).map((i, place) => at(25 + place * 50, 25, clockFace(22, ...step.clocks[i]))).join(""));
  function idea(key) {
    if (key === "pointer") return svg(70, 60, at(24, 54, pointer(76, true)) + at(48, 54, pointer(76, false)));
    if (key === "alarm") return alarmCard({ h: 5, min: 30 });
    if (key === "clocks") return svg(128, 62, at(30, 31, clockFace(28, 7, 0)) + at(98, 31, clockFace(28, 10, 0)));
    if (key === "dial") return svg(100, 46, `<rect x="3" y="3" width="42" height="40" rx="10" fill="#fff" stroke="${RED}" stroke-width="4"/>${text(5, 24, 23, 27, RED)}<rect x="55" y="3" width="42" height="40" rx="10" fill="#fff" stroke="${BLUE}" stroke-width="4"/>${text(30, 76, 23, 25, BLUE)}`);
    if (key === "lasts") return svg(150, 60, at(30, 30, clockFace(28, 2, 0)) + at(75, 30, ARROW(20)) + at(120, 30, clockFace(28, 4, 0)));
    return base.idea(key);
  }
  return Object.assign({}, base, { KINDS, spec, board, scene, idea, entry, rowArt });
});
