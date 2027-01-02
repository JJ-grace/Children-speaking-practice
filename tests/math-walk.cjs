// Walk through 學數學 in a simulated phone (jsdom): the pink 學數學 button on the home screen, the
// number and idea cards, then 簡單 rounds of 數一數, 比一比, 順序, 積木和拼圖 and 動動腦, a 中等 and a 困難 round, answered
// by tapping what is asked, with one wrong tap in each round, and a refresh halfway.
// node tests/math-walk.cjs each [keys] goes only through the kinds of js/math-life.js and what follows it (or those of js/logic.js that are named, but blocks and fill), every
// one of them at every level it has, taught and asked (a round takes just a few of them, so the walk above misses some).
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/math-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const answerGate = require("./parent-gate.cjs");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const math = require("../js/math.js");
const logic = require(path.join(repo, "js/logic-hard.js"));
const art = require(path.join(repo, "js/math-art.js"));
const life = require(path.join(repo, "js/math-till.js"));
const lifeArt = require(path.join(repo, "js/math-till-art.js"));
const movies = require(path.join(repo, "js/math-show.js"));
const textOf = Object.fromEntries(Object.keys(manifest.byText).map((text) => [manifest.byText[text], text]));
const kid = "k1abc-mat001";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

// One phone; saved holds its localStorage, so a second one is the same phone after a refresh.
function phone(saved) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const spoken = []; // emptied now and then, to hear what comes next
  const ever = new Set();
  w.fetch = async (url) => (String(url).includes("manifest.json")
    ? { ok: true, status: 200, json: async () => manifest }
    : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = function play() {
    const src = this.src || "";
    const file = src.slice(src.indexOf("audio/"));
    if (textOf[file]) { spoken.push(textOf[file]); ever.add(textOf[file]); }
    setTimeout(() => this.dispatchEvent(new w.Event("ended")), 3);
    return Promise.resolve();
  };
  w.HTMLMediaElement.prototype.pause = () => {};
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => check(false, `[page error] ${a.join(" ")}`);
  Object.keys(saved).forEach((key) => w.localStorage.setItem(key, saved[key]));
  for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
  w.BOBO.mathTill.TURN.CHANCE.fill(0); // the games with a turn of their own come by chance once they were met, and would take the place of what is looked for here
  // 停在 7 takes half a minute at its own pace; here it runs faster (tests/math-lift.test.js has the clock).
  Object.assign(w.BOBO.mathLift.WAITING.CLOCK, { PACE: { 1: 420, 2: 400, 3: 380 }, ASK: 200, DOORS: 150, RIGHT: 250, WRONG: 250 });
  Object.assign(w.BOBO.mathTill.SHOP.MS, { paid: 150, use: 250, hint: 250, tell: 250, open: 150 }); // the customers of 寵物開店 too
  const doc = w.document;
  const q = (sel) => doc.querySelector(sel);
  const all = (sel) => [...doc.querySelectorAll(sel)];
  const tap = (el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  const click = (sel) => { if (!q(sel)) throw new Error(`no ${sel}: ${doc.getElementById("app").textContent.replace(/\s+/g, " ").slice(0, 200)}`); tap(q(sel)); };
  const get = (name) => JSON.parse(w.localStorage.getItem(`bobo.${name}.v1.${kid}`) || "{}");
  const keep = () => Object.fromEntries(Array.from({ length: w.localStorage.length }, (_, i) => w.localStorage.key(i)).map((key) => [key, w.localStorage.getItem(key)]));
  return { w, spoken, ever, doc, q, all, tap, click, meta: () => get("meta"), coins: () => get("rewards").coins || 0, keep };
}
async function until(fn, ms = 6000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(10); }
  return false;
}

// The rules of css/app.css that give a width (or a largest one), outside of @media.
const widths = fs.readFileSync(path.join(repo, "css/app.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@(?:media|keyframes|supports)[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "")
  .split("}").map((rule) => rule.split("{")).filter(([names, body]) => body && /(?:^|[;\s])(?:max-)?width:(?!\s*auto)/.test(body)).map(([names]) => names.trim()).filter((names) => names && !/::/.test(names));
const unsized = new Set();
// A picture without a size of its own is shown as big as the file (a bird over the whole screen,
// TY, 2026-12-25: 「這頁壞了」).
function checkPictures(p, kind) {
  p.all('[data-screen="math-play"] img, [data-screen="math-play"] .mt-stage svg').forEach((el) => {
    if (!el.hasAttribute("width") && !el.style.width && !widths.some((names) => el.matches(names))) unsized.add(`${kind}: ${el.parentElement.className || el.parentElement.nodeName} > ${el.nodeName} ${el.getAttribute("class") || ""}`);
  });
}
// The door from which the house can be reached without going through a wall, found in the drawing itself.
function mazeWay(svg) {
  const field = [...svg.querySelectorAll("rect")][0];
  const [left, top, wide, high] = ["x", "y", "width", "height"].map((name) => Number(field.getAttribute(name)));
  const walls = [...svg.querySelectorAll("path")].map((el) => el.getAttribute("d")).sort((a, b) => b.length - a.length)[0];
  const lines = [...walls.matchAll(/M([\d.]+) ([\d.]+) ([HV])([\d.]+)/g)].map(([, x, y, way, to]) => (way === "H" ? [Number(x), Number(y), Number(to), Number(y)] : [Number(x), Number(y), Number(x), Number(to)]));
  const doors = [...svg.innerHTML.matchAll(/translate\(([\d.]+) ([\d.]+)\)"><path d="M-13 17/g)].map((m) => Number(m[1]));
  const house = [...svg.querySelectorAll("image")].find((el) => el.getAttribute("href").includes("/house.webp"));
  const homeX = Number(house.getAttribute("x")) + Number(house.getAttribute("width")) / 2;
  const free = (x1, y1, x2, y2) => !lines.some(([a, b, c, d]) => (b === d ? Math.abs(x1 - x2) < 0.01 && x1 >= a - 0.2 && x1 <= c + 0.2 && Math.min(y1, y2) <= b && Math.max(y1, y2) >= b : Math.abs(y1 - y2) < 0.01 && y1 >= b - 0.2 && y1 <= d + 0.2 && Math.min(x1, x2) <= a && Math.max(x1, x2) >= a));
  const g = 5.3;
  return doors.findIndex((x) => {
    // In small steps from below the door up, home is above the upper edge.
    const seen = new Set();
    const todo = [[x, top + high + 3]];
    while (todo.length) {
      const [a, b] = todo.pop();
      if (b < top && Math.abs(a - homeX) < 20) return true;
      [[g, 0], [-g, 0], [0, g], [0, -g]].forEach(([dx, dy]) => {
        const next = [a + dx, b + dy];
        const key = next.map((v) => Math.round(v)).join();
        if (seen.has(key) || next[1] > top + high || next[0] < left || next[0] > left + wide || next[1] < top - g || b < top || !free(a, b, ...next)) return;
        seen.add(key);
        todo.push(next);
      });
    }
    return false;
  });
}
const clean = (text) => text.replace(/\s*\/>/g, "/>").replace(/><\/(path|rect|circle|ellipse|image)>/g, "/>");
// What a child who looks at the screen would tap.
function rightAnswer(p, kind) {
  const ask = p.q(".mt-ask").textContent;
  if (kind === "sum") {
    // The pictures at 簡單, the numbers above it.
    const eq = p.all(".mt-eq b").map((el) => el.textContent);
    const things = p.all(".mt-side").map((el) => el.querySelectorAll("img").length);
    if (eq.length && things.length) check(things.join() === eq.slice(0, 2).join(), `sum: ${things.join(" and ")} things, ${eq.slice(0, 2).join(" + ")}`);
    const [a, b] = eq.length ? eq : things;
    // 困難: 3 + ？ = 8, or three numbers.
    if (b === "？") return String(Number(eq[2]) - Number(a));
    if (eq.length === 4) return String(Number(a) + Number(b) + Number(eq[2]));
    return String(Number(a) + Number(b));
  }
  if (kind === "minus") {
    const eq = p.all(".mt-eq b").map((el) => el.textContent);
    const things = p.all(".mt-board .mt-thing").length;
    const gone = p.all(".mt-board .mt-thing.eaten").length;
    if (eq.length && things) check(things === Number(eq[0]) && gone === Number(eq[1]), `minus: ${gone} of ${things} eaten, ${eq.slice(0, 2).join(" − ")}`);
    if (eq[1] === "？") return String(Number(eq[0]) - Number(eq[2]));
    return String(eq.length ? Number(eq[0]) - Number(eq[1]) : things - gone);
  }
  const named = (text) => Object.keys(math.NAMES).filter((pic) => text.includes(math.NAMES[pic])).sort((a, b) => text.indexOf(math.NAMES[a]) - text.indexOf(math.NAMES[b]));
  const shown = (pic) => p.all(".mt-stage img").filter((img) => img.getAttribute("src").includes(`/${pic}.webp`)).length;
  if (kind === "diff") { const [more, few] = named(ask); return String(shown(more) - shown(few)); }
  if (kind === "count" && named(ask).length) return String(shown(named(ask)[0]));
  if (kind === "count") return String(p.all(".mt-board .mt-things img, .mt-board .mt-loose img").length);
  if (kind === "nth" && ask.includes("從最後")) return String(p.all(".mt-friend").length + 1 - Number(ask.match(/\d+/)[0]));
  if (kind === "match" || kind === "nth") return ask.match(/\d+/)[0];
  if (kind === "next") {
    const cars = p.all(".mt-car-face").map((el) => el.textContent);
    const at = cars.indexOf("？");
    // As much more (or less) as between two that stand next to each other.
    const i = cars.findIndex((n, k) => k > 0 && k !== at && k - 1 !== at);
    return String(Number(cars[at - 1]) + Number(cars[i]) - Number(cars[i - 1]));
  }
  const view = p.q('[data-screen="math-play"]');
  const svgIn = (el) => el.querySelector("svg").innerHTML;
  const inside = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, "");
  // Drawings are read back by drawing every pile there is.
  if (life.KEYS.includes(kind)) {
    const options = () => p.all('[data-act="mt-pick"]');
    // Read back from the drawing alone: the numbers and lengths in it, or every card there is drawn again.
    const said = (sel) => p.all(`${sel} text`).map((el) => Number(el.textContent));
    const same = (el, spec) => clean(svgIn(el)) === clean(inside(lifeArt.spec(spec)));
    if (kind === "money") return String(said(".mt-life-board").reduce((a, b) => a + b, 0));
    if (kind === "tens") {
      const drawn = p.q(".mt-life-board svg").innerHTML;
      const bands = (drawn.match(/#d9584f/g) || []).length;
      return String(bands * 10 + (drawn.match(/<rect/g) || []).length - bands * 11);
    }
    if (kind === "bignum") return String(Math[ask.includes("最小") ? "min" : "max"](...options().map((el) => Number(el.dataset.value))));
    if (kind === "share") {
      const board = p.q(".mt-life-board").innerHTML;
      const party = life.PARTIES.find((one) => board.includes(`/${one.friend}.webp`));
      const friends = board.split(`/${party.friend}.webp`).length - 1;
      return String((party.food === "cookie" ? (board.match(/#e6b577/g) || []).length : board.split(`/${party.food}.webp`).length - 1) / friends);
    }
    const moments = life.HOURS.flatMap((h) => life.MINUTES.map((min) => [h, min]));
    if (kind === "clock") return String(life.HOURS.find((h) => clean(p.q(".mt-life-board svg").innerHTML) === clean(inside(lifeArt.board({ type: "clock", key: "clock", h })))));
    if (kind === "dial") return life.digital(...moments.find(([h, min]) => clean(p.q(".mt-life-board svg").innerHTML) === clean(inside(lifeArt.board({ type: "dial", key: "dial", h, min })))));
    if (kind === "pointer") return String(options().findIndex((el) => same(el, { k: "pointer", long: ask.includes("長針") })));
    if (kind === "alarm") {
      const [h, min] = moments.find((time) => ask === `${life.timeOf(...time)}的鬧鐘是哪一個？`);
      return String(options().findIndex((el) => same(el, { k: "alarm", h, min })));
    }
    if (kind === "clocks") {
      const when = p.all(".clk-card svg").map((el) => moments.findIndex(([h, min]) => clean(el.innerHTML).includes(clean(lifeArt.clockFace(46, h, min)))));
      check(when.every((n) => n >= 0) && new Set(when).size === when.length, `clocks: every clock can be read, no two alike (${when.join(", ")})`);
      const day = life.DAYS[ask.includes("早上") ? "am" : "pm"][1];
      check(when.every((n) => day.includes(moments[n][0])), "clocks: all in the same part of the day");
      return when.map((_, i) => i).sort((a, b) => when[a] - when[b]).join();
    }
    if (kind === "lasts") {
      const board = clean(p.q(".mt-life-board svg").innerHTML).replace(/mt-say lit/g, "mt-say");
      const stories = Object.keys(life.TALES).filter((name) => life.TALES[name][4] === ask);
      for (const story of stories) for (const [h, min] of life.WHOLE.concat(life.HALF)) {
        const ends = min ? life.HALF : life.WHOLE.concat(life.BITS.map((bit) => [h, bit]));
        for (const to of ends) {
          if (clean(inside(lifeArt.board({ type: "lasts", key: "lasts", story, from: [h, min], to }))) !== board) continue;
          return String(ask.includes("分鐘") ? to[1] - min : (to[0] - h + 12) % 12);
        }
      }
      return "not read";
    }
    if (kind === "figure") {
      const name = life.FIGURE_NAMES.find((one) => ask.includes(life.FIGURES[one]));
      const outline = (el) => el.querySelector("svg path").getAttribute("d");
      const looks = life.LOOKS[name].map((look) => lifeArt.spec({ k: "fig", look, color: "red", turn: 0 }).match(/<path d="([^"]+)"/)[1]);
      return String(options().findIndex((el) => looks.includes(outline(el))));
    }
    if (kind === "half") {
      const cuts = ask.includes("四塊") ? ["cross", "slants"] : ["across", "down", "slant"];
      return String(options().findIndex((el) => cuts.some((cut) => ["circle", "square"].some((shape) => same(el, { k: "cake", shape, cut })))));
    }
    const boardIs = (step) => clean(p.q(".mt-life-board svg").innerHTML) === clean(inside(lifeArt.board(step)));
    const pictures = () => p.all(".mt-life-board image").length;
    const colors = logic.COLORS;
    if (kind === "where") {
      const [thing, places] = Object.entries(life.PLACES).find(([, one]) => ask.includes(one.name));
      const who = ask.split("，").map((part) => [Object.keys(life.WHO).find((name) => part.includes(life.WHO[name])), Object.keys(places).find((place) => place !== "name" && part.includes(places[place]))]);
      return String(options().findIndex((el) => same(el, { k: "where", thing, who })));
    }
    if (kind === "solid") {
      const { form } = life.THINGS.find((row) => ask.includes(`和${row.name}的`));
      return String(options().findIndex((el) => (el.querySelector("img") ? life.THINGS.some((row) => row.form === form && el.querySelector("img").getAttribute("src").includes(`/${row.thing}.webp`)) : colors.some((color) => same(el, { k: "solid", form, color })))));
    }
    if (kind === "both") {
      const of = (names) => Object.keys(names).find((name) => ask.includes(names[name]));
      return String(options().findIndex((el) => same(el, { k: "both", color: of(life.COLOR_NAMES), shape: of(life.SHAPE_NAMES), big: !ask.includes("小的") })));
    }
    if (kind === "chart") {
      // One face, one circle this large: which row it is in by how far down it is.
      const rows = p.all(".mt-life-board svg > rect").map((el) => Number(el.getAttribute("y")));
      const row = (y) => rows.filter((top) => top <= y).length - 1;
      const foods = p.all(".mt-life-board image").map((el) => el.getAttribute("href").match(/([\w-]+)\.webp/)[1]);
      const faces = p.all(".mt-life-board circle").filter((el) => Number(el.getAttribute("r")) > 15).map((el) => row(Number(el.getAttribute("cy"))));
      const n = (food) => faces.filter((one) => one === foods.indexOf(food)).length;
      const named = foods.filter((food) => ask.includes(life.LIKED[food])).sort((a, b) => ask.indexOf(life.LIKED[a]) - ask.indexOf(life.LIKED[b]));
      if (named.length) return String(n(named[0]) - (named[1] ? n(named[1]) : 0));
      const it = foods.slice().sort((a, b) => (n(b) - n(a)) * (ask.includes("最多") ? 1 : -1))[0];
      return String(options().findIndex((el) => el.querySelector("img").getAttribute("src").includes(`/${it}.webp`)));
    }
    if (kind === "land") {
      const sizes = options().map((el) => el.querySelectorAll("svg rect").length);
      return String(sizes.indexOf(Math.max(...sizes)));
    }
    if (kind === "patch") {
      const one = life.PUZZLES.find((puzzle) => colors.some((color) => boardIs({ key: "patch", type: "patch", target: puzzle.target, base: puzzle.base, color, right: "0", options: [{ points: puzzle.piece }] })));
      return String(options().findIndex((el) => colors.some((color) => same(el, { k: "tile", points: one.piece, color }))));
    }
    const board = () => clean(p.q(".mt-life-board svg").innerHTML);
    const drawn = () => options().map((el) => (el.querySelector("img") ? el.querySelector("img").getAttribute("src").match(/([\w-]+)\.webp/)[1] : clean(svgIn(el))));
    const card = (spec) => clean(inside(lifeArt.spec(spec)));
    const colorIn = () => Object.keys(life.COLOR_NAMES).find((color) => ask.includes(life.COLOR_NAMES[color]));
    // js/math-hands.js
    const texts = () => p.all(".mt-life-board text").map((el) => ({ said: el.textContent, x: Number(el.getAttribute("x")), y: Number(el.getAttribute("y")) }));
    const nameOf = (el) => (el.getAttribute("href") || el.getAttribute("src")).match(/([\w-]+)\.webp/)[1];
    const pictured = () => p.all(".mt-life-board image").map((el) => ({ name: nameOf(el), x: Number(el.getAttribute("x")) + Number(el.getAttribute("width")) / 2, y: Number(el.getAttribute("y")) + Number(el.getAttribute("height")) / 2 }));
    const places = () => p.all(".mt-life-board circle").filter((el) => el.getAttribute("r") === "5.4").map((el) => [Number(el.getAttribute("cx")), Number(el.getAttribute("cy"))]);
    const corners = (el) => el.getAttribute("d").match(/-?[\d.]+/g).map(Number).reduce((all, n, i, d) => (i % 2 ? all.concat([[d[i - 1], n]]) : all), []);
    if (kind === "link") {
      // The dots in the order of the numbers beside them; the same way round, on a card, whatever corner it begins at.
      const dots = places();
      const named = dots.map((_, i) => texts().find((one) => Number(one.said) === i + 1));
      check(named.every((one, i) => one && dots.every((dot, k) => k === i || Math.hypot(one.x - dots[i][0], one.y - 7 - dots[i][1]) < Math.hypot(one.x - dot[0], one.y - 7 - dot[1]))), "link: every number is nearest to its own dot");
      const lines = (points) => { const [x0, y0] = [0, 1].map((k) => Math.min(...points.map((one) => one[k]))); const s = Math.max(...points.map((one) => one[0])) - x0; const at = points.map(([x, y]) => `${Math.round(((x - x0) / s) * 20)},${Math.round(((y - y0) / s) * 20)}`); return at.map((one, i) => [one, at[(i + 1) % at.length]].sort().join(" ")).sort().join("|"); };
      const found = options().map((el, i) => [lines(corners(el.querySelector("path"))), i]).filter(([one]) => one === lines(dots));
      check(found.length === 1, "link: just one card has the same lines");
      return String(found[0][1]);
    }
    if (kind === "cave") {
      const [, wide, high] = Object.values(life.CAVE_RIDES).find(([name]) => ask.includes(name));
      const fits = options().map((el) => { const [, left, top] = el.querySelectorAll("path")[1].getAttribute("d").match(/^M(-[\d.]+) 0 V(-[\d.]+)/).map(Number); return -2 * left > wide && 9 - top > high; });
      check(fits.filter((one) => one !== ask.includes("不去")).length === 1, `cave: just one (${fits})`);
      return String(fits.indexOf(!ask.includes("不去")));
    }
    if (kind === "twos") {
      const odd = options().map((el) => el.querySelectorAll("image").length % 2 === 1);
      check(odd.filter((one) => one !== ask.includes("分完")).length === 1, `twos: just one (${odd})`);
      return String(odd.indexOf(!ask.includes("分完")));
    }
    if (kind === "grab") {
      const color = Object.keys(life.COLOR_NAMES).find((name) => ask.includes(`${life.COLOR_NAMES[name][0]}球`));
      const part = options().map((el) => { const balls = [...el.querySelectorAll("circle")].map((one) => one.getAttribute("fill")); return balls.filter((fill) => fill === lifeArt.kit.FILL[color]).length / balls.length; });
      const want = ask.includes("一定") ? 1 : ask.includes("拿不到") ? 0 : Math.max(...part);
      check(part.filter((one) => one === want).length === 1, `grab: just one (${part})`);
      return String(part.indexOf(want));
    }
    if (kind === "measure") {
      // From its first to its last point, in blocks.
      const block = Number(p.q(".mt-life-board svg > rect").getAttribute("width"));
      const drawn = p.q(".mt-life-board svg > g").innerHTML;
      const n = [3, 4, 5, 6, 7].find((one) => Object.keys(life.LONGS).some((thing) => clean(lifeArt.board({ key: "measure", type: "measure", thing, n: one, all: block === 30 ? 10 : 8, start: 0 })).includes(clean(drawn))));
      return String(n);
    }
    if (kind === "build") {
      const it = Object.keys(life.BUILDS).find((one) => ask.includes(life.BUILDS[one][0]));
      const forms = (paths) => paths.map((el) => el.getAttribute("d")).sort().join("|");
      const whole = forms([...p.all(".mt-life-board path")].slice(0, life.BUILDS[it][1].length));
      const found = options().map((el, i) => [forms([...el.querySelectorAll("path")]), i]).filter(([one]) => one === whole);
      check(found.length === 1, `build: just one set has the pieces of ${it}`);
      return String(found[0][1]);
    }
    if (kind === "snip") {
      const found = life.CUTS.filter((one) => [true, false].some((flip) => boardIs(Object.assign({ key: "snip", type: "snip", flip }, one))));
      check(found.length === 1, "snip: a rope that is known");
      return String(life.piecesOf(found[0]));
    }
    // js/math-wide.js
    const whole = (n) => Array.from({ length: n }, (_, i) => i + 1);
    // js/math-moves.js
    const moveNames = Object.keys(life.ANIMAL_NAMES);
    // The one place in all(); says so when there are more.
    const just = (all, word) => { const at = all.map((one, i) => (one ? i : -1)).filter((i) => i >= 0); check(at.length === 1, `${kind}: ${word} (${at})`); return String(at[0]); };
    const centre = (el) => { const m = (el.getAttribute("transform") || "").match(/translate\((-?[\d.]+) (-?[\d.]+)\)/); return m ? [Number(m[1]), Number(m[2])] : null; };
    if (kind === "every") {
      const have = options().map((el) => { const all = [...el.querySelectorAll("image")].filter((one) => moveNames.includes(nameOf(one))).length; return [all, el.querySelectorAll("image").length - all + el.querySelectorAll("ellipse").length]; });
      const fits = ask.includes("只有一隻沒有") ? ([all, n]) => n === all - 1 : ask.includes("只有一隻有") ? ([, n]) => n === 1 : ask.includes("都沒有") ? ([, n]) => n === 0 : ([all, n]) => n === all;
      return just(have.map(fits), "just one picture is like that");
    }
    if (kind === "stars") {
      // The squares by the form on them, then from the flag's square on; a home is reached from the square beside it.
      const cells = p.all(".mt-life-board svg > rect").filter((el) => el.nextElementSibling && el.nextElementSibling.tagName === "g" && el.nextElementSibling.querySelector("g path"));
      const names = ["star", "moon", "heart", "circle", "triangle"];
      const formOf = (el) => names.find((name) => clean(lifeArt.startTools.shape(name, "x")).match(/ d="([^"]+)"/)[1] === el.nextElementSibling.querySelector("path").getAttribute("d"));
      const g = Number(cells[0].getAttribute("width"));
      const field = cells.map((el) => ({ el, x: Number(el.getAttribute("x")) + g / 2, y: Number(el.getAttribute("y")) + g / 2, form: formOf(el) }));
      const next = (one, dx, dy) => field.find((to) => Math.abs(to.x - one.x - dx * g) < 1 && Math.abs(to.y - one.y - dy * g) < 1);
      const from = field.find((one) => one.el.getAttribute("fill") === lifeArt.kit.START);
      const on = new Set([from]);
      const turns = ask.includes("輪流");
      on.forEach((one) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const to = next(one, dx, dy); if (to && to.form === (turns ? { star: "moon", moon: "star" }[one.form] : "star")) on.add(to); }));
      check(from.form === "star", "stars: it begins on a star");
      return just(drawn().map((name) => { const home = pictured().find((one) => one.name === name); return [...on].some((one) => Math.abs(one.y - home.y) < g / 2 && Math.abs(one.x - home.x) < g / 2 + 34); }), "just one home can be got to");
    }
    if (kind === "fist") {
      const hands = Object.keys(life.HANDS_NAMES);
      if (/石頭|剪刀|布/.test(ask)) {
        const shown = hands.find((one) => ask.includes(life.HANDS_NAMES[one]));
        const mine = options().map((el) => hands.find((hand) => same(el, { k: "hand", hand })));
        return just(mine.map((one) => (ask.includes("輸") ? life.BEATS[shown] === one : life.BEATS[one] === shown)), "just one hand does it");
      }
      const mine = options().map((el) => hands.find((hand) => same(el, { k: "player", who: nameOf(el.querySelector("image")), hand })));
      return just(mine.map((one, i) => mine.every((other, k) => k === i || (ask.includes("輸") ? life.BEATS[other] === one : life.BEATS[one] === other))), `just one of ${mine}`);
    }
    if (kind === "seats") {
      const inRow = (el) => [...el.querySelectorAll("image")].map((one) => [nameOf(one), Number(one.getAttribute("x"))]).sort((a, b) => a[1] - b[1]).map(([name]) => name);
      const row = inRow(p.q(".mt-life-board svg"));
      // Which two change is said, and lights up meanwhile: who stands on the light.
      const swaps = p.all(".mt-life-board .mt-say").map((el) => [...el.querySelectorAll("rect")].map((one) => pictured().find(({ x }) => Math.abs(x - Number(one.getAttribute("x")) - 33) < 2).name));
      check(swaps.every((pair) => pair.length === 2 && pair.every((who) => row.includes(who))), `seats: ${swaps.join(" and ")} sit there`);
      const end = swaps.reduce(life.swapped, row).join();
      return just(options().map((el) => inRow(el).join() === end), "just one card is how they sit then");
    }
    if (kind === "lamps") {
      const windows = (el) => [...el.querySelectorAll("rect")].map((one) => `${one.getAttribute("x")},${one.getAttribute("y")},${one.getAttribute("width")} ${one.getAttribute("fill")}`);
      const looks = [2, 3].flatMap((cols) => whole(2 ** (cols * 3)).map((n) => ({ cols, on: Array.from({ length: cols * 3 }, (_, i) => ((n - 1) >> i) & 1) })));
      const read = options().map((el) => looks.find((one) => same(el, Object.assign({ k: "lamps" }, one))));
      const before = looks.find((one) => one.cols === read[0].cols && boardIs(Object.assign({ key: "lamps", type: "lamps", right: "0", options: [] }, one)));
      check(!!before && windows(options()[0]).length > 0, "lamps: the house above can be read");
      return just(read.map((one) => one.on.every((lit, i) => lit !== before.on[i])), "just one is the other way round");
    }
    if (kind === "ferris") {
      // From the lowest cabin on, against the way the arrow goes: that one comes next.
      const all = pictured();
      const low = all.slice().sort((a, b) => b.y - a.y)[0];
      const mid = [0, 1].map((k) => all.reduce((sum, one) => sum + (k ? one.y : one.x), 0) / all.length);
      const turned = all.slice().sort((a, b) => { const deg = (one) => (Math.atan2(one.y - mid[1], one.x - mid[0]) - Math.atan2(low.y - mid[1], low.x - mid[0]) + 4 * Math.PI + 0.01) % (2 * Math.PI); return deg(a) - deg(b); }).map((one) => one.name);
      const by = { 一: 1, 兩: 2, 三: 3, 四: 4 }[ask.match(/轉(.)格/)[1]];
      const ways = [1, -1].map((way) => [way, way > 0 ? [turned[0]].concat(turned.slice(1).reverse()) : turned]).filter(([way, riders]) => boardIs({ key: "ferris", type: "ferris", riders, by, way, right: "0", options: [] }));
      check(ways.length === 1, `ferris: the arrow goes one way (${ways.map(([way]) => way)})`);
      return just(drawn().map((name) => name === ways[0][1][by]), "just one comes to the lowest place");
    }
    if (kind === "park") {
      const body = (el) => el.querySelectorAll('rect[width="68"]')[0].getAttribute("fill");
      const cars = p.all(".mt-life-board g").filter((el) => centre(el) && [...el.children].some((one) => one.getAttribute("width") === "68")).map((el) => {
        const [x, y] = centre(el);
        const down = el.getAttribute("transform").includes("rotate(90)");
        return { color: body(el), down, x: Math.round((x - 24) / 39 - (down ? 0.5 : 1)), y: Math.round((y - 8) / 39 - (down ? 1 : 0.5)) };
      });
      const red = cars.find((one) => one.color === lifeArt.kit.FILL.red);
      check(cars.length === options().length + 1 && red.x === 0 && red.y === life.EXIT, `park: ${cars.length} cars are drawn, the red one on the way out`);
      const ways = life.waysOut(cars.map((one) => (one === red ? Object.assign({}, one, { color: "red" }) : one)));
      const firsts = new Set(ways.map((way) => way[0].color));
      return just(options().map((el) => firsts.has(body(el))), "just one car can go first");
    }
    if (kind === "pipe") {
      const PIECES = ["lr", "ud", "lu", "ld", "ru", "rd"];
      const grid = p.all(".mt-life-board svg > rect").map((el) => ({ x: Number(el.getAttribute("x")), y: Number(el.getAttribute("y")), g: Number(el.getAttribute("width")), gap: el.getAttribute("stroke-width") === "4" }));
      const { g } = grid[0];
      const [left, top] = [Math.min(...grid.map((one) => one.x)), Math.min(...grid.map((one) => one.y))];
      const cell = (x, y) => `${Math.floor((x - left) / g)},${Math.floor((y - top) / g)}`;
      const D = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
      const openOf = (d) => { const n = d.match(/-?[\d.]+/g).map(Number); return [[n[0], n[1]], [n[4], n[5]]].map(([x, y]) => (Math.abs(x) > Math.abs(y) ? (x < 0 ? "l" : "r") : y < 0 ? "u" : "d")).join(""); };
      const laid = new Map(p.all(".mt-life-board svg > g").filter((el) => centre(el) && centre(el)[0] > left && el.children.length === 3).map((el) => [cell(...centre(el)), openOf(el.querySelector("path").getAttribute("d"))]));
      const gap = grid.find((one) => one.gap);
      const bucket = pictured().find((one) => one.name === "bucket");
      const flows = (piece) => {
        const all = new Map(laid).set(cell(gap.x + g / 2, gap.y + g / 2), piece);
        let [x, y, from] = [0, 0, "l"];
        for (let i = 0; i < 20; i += 1) {
          if (`${x},${y}` === cell(bucket.x, bucket.y - 4)) return from === "u";
          const open = all.get(`${x},${y}`);
          if (!open || !open.includes(from)) return false;
          const out = [...open].find((side) => side !== from);
          [x, y, from] = [x + D[out][0], y + D[out][1], { l: "r", r: "l", u: "d", d: "u" }[out]];
        }
        return false;
      };
      return just(options().map((el) => flows(PIECES.find((open) => same(el, { k: "tube", open })))), "just one piece lets the water into the bucket");
    }
    if (kind === "sorted") {
      const token = (el) => { const one = el.querySelector("path"); return [one.getAttribute("fill"), one.getAttribute("d"), String(el.querySelectorAll("circle").length)]; };
      const tokens = (el) => [...el.querySelectorAll("g")].filter((one) => one.firstElementChild.tagName === "path" && one.querySelector("circle")).map(token);
      const [it] = tokens(p.q(".mt-life-board svg"));
      const plates = options().map(tokens);
      const alike = plates.map((things) => [0, 1, 2].filter((k) => things.every((one) => one[k] === things[0][k])));
      check(plates.every((things) => things.length === 3) && alike.every((one) => one.length === 1 && one[0] === alike[0][0]), `sorted: one thing alike on every plate (${alike.join(" ")})`);
      return just(plates.map((things) => things[0][alike[0][0]] === it[alike[0][0]]), "it goes on just one plate");
    }
    if (kind === "roll") {
      // The boards and the ball as they are drawn; the card of a cup stands where the cup does.
      const boards = p.all(".mt-life-board path").filter((el) => el.getAttribute("stroke-width") === "10").map((el) => el.getAttribute("d").match(/-?[\d.]+/g).map(Number));
      const ball = p.all(".mt-life-board circle").find((el) => Number(el.getAttribute("r")) === life.BALL);
      const cups = p.all(".mt-life-board path").filter((el) => el.getAttribute("d").startsWith("M-27 0")).map((el) => [Number(el.parentElement.getAttribute("transform").match(/[\d.]+/)[0]), el.getAttribute("fill")]).sort((a, b) => a[0] - b[0]);
      check(cups.map((one) => one[1]).join() === options().map((el) => el.querySelector("path").getAttribute("fill")).join(), "roll: the cards stand as the cups do");
      return String(life.rollWay(boards, cups.length, Number(ball.getAttribute("cx")), 15).cup);
    }
    if (kind === "photo") {
      const inPhoto = (thing, view) => board().includes(clean(lifeArt.seenFrom(thing, view)));
      const thing = life.PHOTO_THINGS.find((one) => ["front", "back", "sideL", "sideR"].some((view) => inPhoto(one, view)));
      const turn = [0, 1, 2, 3].find((one) => board().includes(clean(lifeArt.turning.thing(thing, one * 90, 0))));
      const seen = pictured().filter(({ x, y }) => inPhoto(thing, life.viewFrom(turn, Math.abs(x - 103) > 20 ? (x > 103 ? 0 : 2) : y > 103 ? 1 : 3)));
      check(seen.length === 1, `photo: just one sees the ${thing} like that`);
      return String(drawn().indexOf(seen[0].name));
    }
    if (kind === "meet") {
      // Who stands beside the squares walks along them, who stands above or below walks up or down.
      const cells = p.all(".mt-life-board svg > rect").map((el) => ({ el, x: Number(el.getAttribute("x")), y: Number(el.getAttribute("y")), size: Number(el.getAttribute("width")) }));
      const [left, right] = [Math.min(...cells.map((one) => one.x)), Math.max(...cells.map((one) => one.x + one.size))];
      const beside = pictured().find((one) => one.x < left || one.x > right);
      const other = pictured().find((one) => one.name !== beside.name);
      const it = cells.find((one) => other.x > one.x && other.x < one.x + one.size && beside.y > one.y && beside.y < one.y + one.size);
      const form = it.el.nextElementSibling.firstElementChild.innerHTML;
      return String(options().findIndex((el) => el.querySelector("svg g g").innerHTML === form));
    }
    if (kind === "clue") {
      const spot = (name) => p.all(`.mt-life-board [data-say^="${name}"] circle`).map((el) => Number(texts().filter((one) => one.said !== "？").sort((a, b) => Math.hypot(a.x - el.getAttribute("cx"), a.y - el.getAttribute("cy")) - Math.hypot(b.x - el.getAttribute("cx"), b.y - el.getAttribute("cy")))[0].said));
      const left = whole(20).filter((n) => n > spot("over")[0] && n < spot("under")[0] && !spot("not").includes(n));
      check(left.length === 1, `clue: just one number is left (${left})`);
      return String(left[0]);
    }
    if (kind === "mill") {
      const [a, b, c, d, e] = texts().map((one) => Number(one.said));
      const fits = Object.values(life.MILL_RULES).filter(([does]) => does(a) === b && does(c) === d);
      check(fits.length === 1 && ask.startsWith(`${e} 放進去`), `mill: ${a} to ${b}, ${c} to ${d}`);
      return String(fits[0][0](e));
    }
    if (kind === "hoops") {
      const { FILL } = lifeArt.kit;
      const color = Object.keys(FILL).find((name) => FILL[name] === p.all(".mt-life-board path").find((el) => el.getAttribute("d").startsWith("M0 -19 C5")).getAttribute("fill"));
      const shape = Object.keys(life.HOOP_FORMS).find((name) => board().includes(`<g transform="scale(.72)">${clean(lifeArt.startTools.shape(name, "#fffdf8", `stroke="${lifeArt.kit.LINE}" stroke-width="3.4" stroke-linejoin="round"`))}</g>`));
      const zone = life.zoneOf({ color: colorIn(), shape: Object.keys(life.HOOP_FORMS).find((name) => ask.includes(life.HOOP_FORMS[name])) }, color, shape);
      check(!!color && !!shape, `hoops: ${color}, ${shape}`);
      return String(options().findIndex((el) => same(el, { k: "zone", zone })));
    }
    if (kind === "worth") {
      // The pictures by their colours, two in every sum.
      const fills = { star: lifeArt.kit.FILL.yellow, moon: lifeArt.kit.FILL.blue, heart: lifeArt.kit.FILL.red };
      const signs = [...board().matchAll(/fill="(#\w+)"/g)].map((m) => Object.keys(fills).find((name) => fills[name] === m[1])).filter(Boolean);
      const sums = texts().map((one) => one.said).filter((one) => /\d/.test(one)).map(Number);
      check(signs.length === sums.length * 2, `worth: ${signs} make ${sums}`);
      const value = { [signs[0]]: sums[0] / 2 };
      sums.slice(1).forEach((n, i) => { value[signs[i * 2 + 3]] = n - value[signs[i * 2 + 2]]; });
      return String(value[Object.keys(life.SIGNS).find((name) => ask.includes(life.SIGNS[name]))]);
    }
    if (kind === "grid") {
      const to = texts().find((one) => one.said === "？");
      const found = new Set(texts().filter((one) => one !== to && one.said !== "？").map((one) => Number(one.said) + Math.round((to.x - one.x) / 70) + 10 * Math.round((to.y - one.y) / 54)));
      check(found.size === 1, `grid: every number there leads to the same one (${[...found]})`);
      return String([...found][0]);
    }
    // The rabbit above is drawn just as on its card.
    // js/math-start.js
    if (kind === "hole") {
      const block = p.q(".mt-life-board path").getAttribute("d");
      return String(options().findIndex((el) => [...el.querySelectorAll("path")].some((one) => one.getAttribute("d") === block)));
    }
    if (kind === "rest") return String(options().findIndex((el) => nameOf(el.querySelector("image")) === pictured()[0].name));
    if (kind === "hide") return String(drawn().indexOf(pictured()[0].name));
    if (kind === "fence") {
      // Who stands inside the line as it is drawn.
      const wall = [...p.q(".mt-life-board path").getAttribute("d").matchAll(/(?:[ML]|Q[\d.]+ [\d.]+ )([\d.]+) ([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
      const inside = ({ x, y }) => wall.reduce((odd, [x1, y1], i) => { const [x2, y2] = wall[(i + 1) % wall.length]; return (y1 > y) !== (y2 > y) && x < x1 + ((x2 - x1) * (y - y1)) / (y2 - y1) ? !odd : odd; }, false);
      const found = pictured().filter((one) => inside(one) !== ask.includes("外面"));
      check(found.length === 1, `fence: just one ${ask.includes("外面") ? "outside" : "inside"} (${found.map((one) => one.name)})`);
      return String(drawn().indexOf(found[0].name));
    }
    if (kind === "floor") {
      const numbers = [...ask.matchAll(/([一二兩三四五])[樓層]/g)].map((m) => ({ 一: 1, 二: 2, 兩: 2, 三: 3, 四: 4, 五: 5 })[m[1]]);
      const homes = pictured().sort((a, b) => b.y - a.y).map((one) => one.name);
      return String(drawn().indexOf(homes[(numbers.length > 1 ? numbers[0] + (ask.includes("往上") ? 1 : -1) * numbers[1] : numbers[0]) - 1]));
    }
    if (kind === "lack") {
      const [who, , cl] = life.MEALS.find((meal) => pictured()[0].name === meal[0]);
      check(ask.endsWith(`還少幾${cl}？`), `lack: ${ask}`);
      const some = pictured().filter((one) => one.name === who).length;
      return String(some * (ask[2] === "兩" ? 2 : 1) - (pictured().length - some));
    }
    if (kind === "sizes") return String(options().findIndex((el) => {
      const row = [...el.querySelectorAll("image")].map((one) => [Number(one.getAttribute("x")), Number(one.getAttribute("width"))]).sort((a, b) => a[0] - b[0]).map((one) => one[1]);
      return row.slice(1).every((size, i) => (ask.includes("從大") ? size < row[i] : size > row[i]));
    }));
    if (kind === "stage") {
      const story = Object.keys(life.STORIES).find((one) => ask.startsWith(life.STORIES[one]));
      const at = options().map((el) => [0, 1, 2, 3].findIndex((n) => clean(svgIn(el)) === card({ k: "stage", story, at: n })));
      const order = at.slice().sort();
      return String(at.indexOf(ask.includes("一開始") ? order[0] : ask.includes("最後") ? order[order.length - 1] : ask.includes("第二") ? order[1] : order[2]));
    }
    if (kind === "basket") {
      const [kind] = Object.keys(life.THINGS_OF).filter((one) => ask.includes(life.THINGS_OF[one][0]));
      check(pictured().length === 3 && pictured().every((one) => life.THINGS_OF[kind][1][one.name]), `basket: all in it are ${kind}`);
      return String(drawn().findIndex((one) => life.THINGS_OF[kind][1][one]));
    }
    if (kind === "water") {
      // How wide the water is, times how high it stands.
      const much = options().map((el) => { const [, x, y] = el.querySelector("path").getAttribute("d").match(/^M(-?[\d.]+) (-?[\d.]+)/).map(Number); return -x * (44 - y); });
      return String(much.indexOf((ask.includes("最少") ? Math.min : Math.max)(...much)));
    }
    if (kind === "hop") {
      const [frog] = pictured();
      const on = p.all(".mt-life-board text").map((el) => [Math.abs(Number(el.getAttribute("x")) - frog.x), Number(el.textContent)]).sort((a, b) => a[0] - b[0])[0][1];
      const jumps = { 一: 1, 兩: 2, 三: 3, 四: 4 }[ask.match(/跳(.)下/)[1]];
      return String(on + jumps * (ask.includes("一次兩格") ? 2 : 1) * (ask.includes("往後") ? -1 : 1));
    }
    if (kind === "boxes") {
      const tints = Object.keys(life.COLOR_NAMES);
      const left = options().flatMap((el, i) => tints.flatMap((color) => [undefined, 0, 1].filter((size) => clean(svgIn(el)) === card({ k: "gift", color, size })).map((size) => ({ i, color, size }))))
        .filter((one) => !ask.includes(life.COLOR_NAMES[one.color]) && (!/^[大小]的/.test(ask) || one.size === (ask[0] === "大" ? 1 : 0)));
      check(new Set(left.map((one) => one.i)).size === 1, `boxes: one is left (${ask})`);
      return String(left[0].i);
    }
    if (kind === "topple") {
      const down = options().map((el) => { const all = [...el.querySelectorAll("rect")]; const w = Number(all[0].getAttribute("width")); return life.falls(all.map((one) => Number(one.getAttribute("x")) / w)); });
      check(down.filter((one) => one !== ask.includes("不會")).length === 1, "topple: just one of them");
      return String(down.indexOf(!ask.includes("不會")));
    }
    if (kind === "ten") return String(10 - (board().match(/fill="#fff6ea"/g) || []).length);
    if (kind === "code") {
      const digits = p.all(".mt-life-board text").map((el) => Number(el.textContent));
      const names = Object.values(lifeArt.kit.FILL);
      const signs = [...board().matchAll(/fill="(#\w+)"/g)].map((m) => m[1]).filter((fill) => names.includes(fill));
      const list = signs.slice(digits.length).map((one) => digits[signs.indexOf(one)]);
      check(list.length === 3, "code: three signs");
      return String(drawn().indexOf(card({ k: "code", list })));
    }
    if (kind === "spin") {
      const piles = life.spinPiles().filter((pile) => pile.turns.some((cells) => boardIs({ key: "spin", type: "spin", cells })));
      const found = drawn().map((one, i) => [one, i]).filter(([one]) => piles.some((pile) => pile.turns.some((cells) => card({ k: "spun", cells }) === one)));
      check(piles.length && found.length === 1, "spin: just one is the same pile");
      return String(found[0][1]);
    }
    if (kind === "same") { const bare = (svg) => svg.replace(/translate\([^)]*\)/, ""); return String(drawn().findIndex((one) => bare(one) === bare(board()))); }
    if (kind === "shadow") return String(drawn().indexOf(board().match(/shadow\/([\w-]+)\.webp/)[1]));
    if (kind === "top") {
      // The one drawn last lies on top, the first one at the bottom.
      const fills = [...board().matchAll(/<rect[^>]*fill="(#\w+)"/g)].map((m) => m[1]);
      return String(drawn().findIndex((one) => one.includes(fills[ask.includes("最下面") ? 0 : fills.length - 1])));
    }
    if (kind === "mirror") {
      const who = Object.keys(life.LOOKERS).find((name) => board().includes(`/${name}.webp`));
      return String(drawn().indexOf(card({ k: "looker", who, flip: true, down: false })));
    }
    if (kind === "string") {
      // From the balloon along its string to who is nearest to its end.
      const balloons = [...board().matchAll(/translate\(([\d.]+) 22\)[^]*?<ellipse[^>]*fill="(#\w+)"/g)].map((m) => [Number(m[1]), m[2]]);
      const from = balloons.find(([, fill]) => fill === lifeArt.kit.FILL[colorIn()])[0];
      const ends = [...board().matchAll(/d="M([\d.]+) 44 [^"]*L([\d.]+) 150"/g)].map((m) => [Number(m[1]), Number(m[2])]);
      const x = ends.find(([start]) => Math.abs(start - from) < 1)[1];
      const holders = p.all(".mt-life-board image").map((el) => [el.getAttribute("href").match(/([\w-]+)\.webp/)[1], Number(el.getAttribute("x")) + Number(el.getAttribute("width")) / 2]);
      return String(drawn().indexOf(holders.sort((a, b) => Math.abs(a[1] - x) - Math.abs(b[1] - x))[0][0]));
    }
    if (kind === "maze") return String(mazeWay(p.q(".mt-life-board svg")));
    if (kind === "front") {
      const side = board().includes("rotate(-28)") ? "left" : "right";
      const { heights } = logic.piles().find((pile) => pile.heights.every((row) => row.every((h) => h)) && boardIs({ key: "front", type: "front", heights: pile.heights, side }));
      return String(drawn().indexOf(card({ k: "front", cols: life.columns(heights, side) })));
    }
    // The water is level where two corners of it are at the same height and all else is lower.
    if (kind === "cup") return String(options().findIndex((el) => {
      const water = [...el.querySelectorAll("path")].find((one) => one.getAttribute("fill") === "#8fc3ea").getAttribute("d").match(/-?[\d.]+ -?[\d.]+/g).map((pair) => Number(pair.split(" ")[1]));
      return water.filter((y) => Math.abs(y - Math.min(...water)) < 0.3).length === 2;
    }));
    if (kind === "change") {
      // What the machine can do that makes the first one what it became; then the same to the next one.
      const names = Object.keys(life.CHANGE_THINGS);
      const tints = Object.keys(life.COLOR_NAMES);
      const things = names.flatMap((shape) => tints.map((color) => ({ k: "thing", shape, color, size: 1 })));
      const next = things.filter((thing) => ask.includes(life.CHANGE_THINGS[thing.shape]));
      for (const size of ["", ...Object.keys(life.SIZES)]) for (const color of ["", ...tints]) for (const first of things) for (const then of next) {
        if ((size || color) && first.shape !== then.shape && boardIs({ key: "change", type: "change", first, next: then, size, color }) && first.color !== color && then.color !== color) return String(drawn().indexOf(card(life.changed(then, size, color))));
      }
    }
    if (kind === "pair") {
      const row = life.MATCHES.find((one) => one[5].endsWith(ask));
      return String(row[3] === "kennel" ? drawn().indexOf(card({ k: "kennel" })) : drawn().indexOf(row[3]));
    }
    if (kind === "net") return String(options().findIndex((el) => {
      const at = [...el.querySelectorAll("rect")].map((one) => ["x", "y", "width"].map((name) => Number(one.getAttribute(name))));
      const [left, top] = [0, 1].map((k) => Math.min(...at.map((one) => one[k])));
      return life.folds(at.map(([x, y, size]) => [Math.round((x - left) / size), Math.round((y - top) / size)]));
    }));
    if (kind === "gear") {
      const three = ask.includes("黃色");
      const way = [1, -1].find((one) => boardIs({ key: "gear", type: "gear", way: one, three }));
      return String(drawn().indexOf(card({ k: "turns", ways: three ? [-way, way] : [-way] })));
    }
    if (kind === "swap") return String(p.all('.mt-life-board image[href*="candy"]').length * (p.all('.mt-life-board image[href*="apple"]').length - 1));
    if (kind === "times") return String(pictures());
    if (kind === "bus") {
      const [on, off, more] = life.RIDES.find(([a, b, c]) => boardIs({ key: "bus", type: "bus", on: a, off: b, more: c, n: a - b + c }));
      return String(on - off + more);
    }
    // 照箭頭走: from the walker's square along the arrows.
    const pics = [...p.all(".mt-life-board image")].map((el) => ({ name: el.getAttribute("href").match(/([\w-]+)\.webp/)[1], x: Number(el.getAttribute("x")) + Number(el.getAttribute("width")) / 2, y: Number(el.getAttribute("y")) + Number(el.getAttribute("height")) / 2 }));
    const cell = Number(p.q(".mt-life-board rect").getAttribute("width"));
    const ways = [...p.q(".mt-life-board svg").innerHTML.matchAll(/M-11 0 H9[^>]*?rotate\((\d+)\)/g)].map((m) => Number(m[1]));
    // Who begins is drawn at the flag in the grid, and once more at the beginning of the row of arrows.
    const [walker, first] = pics.splice(-2);
    check(first.name === walker.name && first.y > walker.y && ways.length === p.all(".mt-life-board .mt-nth").length, "route: who begins stands before the arrows too");
    check(ask.startsWith(`${life.WALKERS[walker.name]}從旗子出發`), `route: ${ask}`);
    ways.forEach((turn) => { walker.x += { 0: cell, 180: -cell }[turn] || 0; walker.y += { 90: cell, 270: -cell }[turn] || 0; });
    const there = pics.find((one) => Math.hypot(one.x - walker.x, one.y - walker.y) < 2);
    return String(options().findIndex((el) => el.querySelector("img").getAttribute("src").includes(`/${there.name}.webp`)));
  }
  if (kind === "blocks") {
    const drawn = clean(p.q(".mt-pile svg").innerHTML);
    const n = logic.piles().find(({ heights }) => clean(inside(art.pile(heights, logic.blocksOf(heights)))) === drawn).n;
    return String(n);
  }
  const looks = (el) => (el.querySelectorAll("img").length ? [...el.querySelectorAll("img")].map((img) => img.getAttribute("src")).join() : el.querySelector("svg") ? el.querySelector("svg").innerHTML : "？");
  const options = p.all('[data-act="mt-pick"]');
  const find = (test) => String(options.findIndex(test));
  if (kind === "pattern") {
    const row = p.all(".mt-row .mt-slot").map(looks);
    const at = row.indexOf("？");
    for (let period = 1; period < row.length; period += 1) {
      const same = row.every((thing, i) => i === at || i < period || i - period === at || row[i - period] === thing);
      const thing = row[at - period] || row[at + period];
      if (same && thing) return find((el) => looks(el) === thing);
    }
  }
  if (kind === "view") {
    const pile = logic.piles().find(({ heights }) => clean(p.q(".mt-view > svg").innerHTML) === clean(inside(art.pile(heights, logic.blocksOf(heights)))));
    return find((el) => clean(svgIn(el)) === clean(inside(art.topView(pile.heights))));
  }
  if (kind === "fill") {
    // Blocks drawn have 3 faces; the box has 2 walls, its marks and its floor.
    const drawn = clean(p.q(".mt-pile svg").innerHTML);
    let missing = 0;
    logic.piles().forEach(({ heights, n }) => [2, 3].forEach((high) => {
      if (heights.flat().some((h) => h > high) || clean(inside(art.box(heights, high))) !== drawn) return;
      missing = heights.flat().length * high - n;
    }));
    return String(missing);
  }
  const squares = (el) => [...el.querySelectorAll("rect")].slice(10).map((rect) => `${rect.getAttribute("x")},${rect.getAttribute("y")},${rect.getAttribute("fill")}`);
  if (kind === "over") {
    const both = p.all(".mt-over-one").flatMap(squares).sort().join();
    return find((el) => squares(el).sort().join() === both);
  }
  if (kind === "fold") {
    const round = (n) => Math.round(Number(n) * 10) / 10;
    const holes = (el) => [...el.querySelectorAll("circle")].map((c) => [round(c.getAttribute("cx")), round(c.getAttribute("cy"))]);
    const cut = holes(p.q(".mt-over-one"));
    const half = cut.length ? cut : [...p.q(".mt-over-one").querySelectorAll("ellipse")].map((c) => [round(c.getAttribute("cx")), round(c.getAttribute("cy"))]).flatMap(([x, y]) => [[x, y], [x, round(100 - y)]]);
    const open = half.concat(half.map(([x, y]) => [round(100 - x), y])).map(String).sort().join("|");
    return find((el) => holes(el).map(String).sort().join("|") === open);
  }
  if (kind === "grow") {
    const cells = p.all(".mt-row .mt-slot");
    const at = cells.findIndex((el) => el.classList.contains("ask"));
    if (cells[0].querySelector("rect") && cells[0].querySelector(".mt-bars")) {
      const count = (el) => el.querySelectorAll("rect").length;
      const i = cells.findIndex((_, k) => k > 0 && k !== at && k - 1 !== at);
      const by = count(cells[i]) - count(cells[i - 1]);
      return find((el) => count(el) === count(cells[at ? 0 : 1]) + at * by);
    }
    const body = (el) => (el.classList.contains("ask") ? null : svgIn(el).replace(/fill="[^"]+"/, ""));
    const paint = (el) => (el.classList.contains("ask") ? null : svgIn(el).match(/fill="([^"]+)"/)[1]);
    const next = (list) => { for (let k = 1; k < list.length - 1; k += 1) if (list.every((v, i) => i < k || i === at || i - k === at || list[i - k] === v)) return list[at - k] || list[at + k]; return null; };
    const bodyNext = next(cells.map(body));
    const paintNext = next(cells.map(paint));
    return find((el) => body(el) === bodyNext && paint(el) === paintNext);
  }
  if (kind === "weigh") {
    const fill = (el) => svgIn(el).match(/fill="([^"]+)"/)[1];
    const pairs = p.all(".mt-seesaw").map((svg) => {
      const [a, b] = [...svg.querySelectorAll("svg")].map((el) => ({ y: Number(el.getAttribute("y")), fill: el.innerHTML.match(/fill="([^"]+)"/)[1] }));
      return a.y > b.y ? [a.fill, b.fill] : [b.fill, a.fill];
    });
    const heavy = ask.includes("重");
    return find((el) => pairs.every(([down, up]) => (heavy ? up : down) !== fill(el)));
  }
  if (kind === "line") {
    const names = options.map((el) => el.querySelector("img").getAttribute("src").match(/([\w-]+)\.webp/)[1]);
    const said = p.all(".mt-line-clue small").map((el) => el.textContent);
    const clues = names.flatMap((a) => [{ is: "first", a }, { is: "last", a }].concat(names.filter((b) => b !== a).map((b) => ({ is: "before", a, b })))).filter((clue) => said.includes(logic.lineClue(clue)));
    const fits = logic.orders(names).filter((order) => clues.every((clue) => logic.holds(order, clue)));
    check(clues.length === said.length && fits.length === 1, `line: ${said.join("")}`);
    const place = { 第一個: 0, 中間: 1, 最後一個: names.length - 1 }[ask.match(/第一個|中間|最後一個/)[0]];
    return String(names.indexOf(fits[0][place]));
  }
  if (kind === "sudo") {
    const cells = p.all(".mt-table .mt-slot");
    const size = Math.sqrt(cells.length);
    const at = cells.findIndex((el) => el.classList.contains("ask"));
    const near = cells.filter((_, i) => i !== at && (i % size === at % size || Math.floor(i / size) === Math.floor(at / size))).map(looks);
    return find((el) => !near.includes(looks(el)));
  }
  if (kind === "gap") {
    const cells = p.all(".mt-table .mt-slot");
    const size = Math.sqrt(cells.length);
    const at = cells.findIndex((el) => el.classList.contains("ask"));
    const shape = (el) => (el.querySelector("img") ? el.querySelector("img").getAttribute("src") : el.querySelector("svg").innerHTML.replace(/fill="[^"]+"/, ""));
    const paint = (el) => (el.querySelector("img") ? el.querySelectorAll("img").length : el.querySelector("svg").innerHTML.match(/fill="([^"]+)"/)[1]);
    if (size === 3) {
      // Either rule: the one card that keeps every row and column alike with the others.
      const lines = [0, 1, 2].flatMap((n) => [cells.filter((_, i) => Math.floor(i / 3) === n), cells.filter((_, i) => i % 3 === n)]);
      const full = lines.filter((line) => !line.includes(cells[at]));
      const all = (line, part, put) => new Set(line.map((el) => part(el === cells[at] ? put : el))).size;
      if (full.every((line) => all(line, shape) === 3 && all(line, paint) === 3)) return find((el) => lines.every((line) => all(line, shape, el) === 3 && all(line, paint, el) === 3));
    }
    const col = cells.find((_, i) => i !== at && i % size === at % size);
    const row = cells.find((_, i) => i !== at && Math.floor(i / size) === Math.floor(at / size));
    return find((el) => shape(el) === shape(col) && paint(el) === paint(row));
  }
  const cellsOf = (el) => [...el.querySelectorAll("rect")].map((rect) => [Math.round(Number(rect.getAttribute("x")) / 20 * 2) / 2, Math.round(Number(rect.getAttribute("y")) / 20 * 2) / 2]);
  const turns = (cells) => [0, 1, 2, 3].map((q) => JSON.stringify(logic.turned(logic.settle(cells), q)));
  if (kind === "turn") {
    const all = turns(cellsOf(p.q(".mt-turn-piece")));
    return find((el) => all.includes(turns(cellsOf(el))[0]));
  }
  if (kind === "odd") {
    const key = (el) => (el.querySelector("img") ? el.querySelector("img").getAttribute("src").match(/([\w-]+)\.webp/)[1] : turns(cellsOf(el)).sort()[0]);
    const keys = options.map(key);
    const once = keys.filter((value) => keys.filter((other) => other === value).length === 1);
    if (once.length === 1) return String(keys.indexOf(once[0]));
    const groups = keys.map((name) => logic.groupOf(name));
    return String(groups.findIndex((group) => groups.filter((other) => other === group).length === 1));
  }
  if (kind === "who") {
    const said = [...view.querySelectorAll(".mt-clues p span")].map((el) => el.textContent);
    const keys = Object.values(logic.CLUES).flatMap(({ key }) => [{ key, yes: true }, { key, yes: false }]).filter((clue) => said.includes(logic.clueLine(clue)));
    check(keys.length === said.length, `who: ${said.join("")}`);
    return find((el) => !keys.some((clue) => logic.outBy(el.querySelector("img").getAttribute("src").match(/([\w-]+)\.webp/)[1], clue)));
  }
  const size = (el) => {
    if (el.querySelector(".mt-plate")) return el.querySelectorAll(".mt-things img").length;
    // The longest or highest point drawn.
    const svg = el.querySelector("svg");
    const numbers = (svg.outerHTML.match(/viewBox="0 0 300/) ? [...svg.innerHTML.matchAll(/ (?:H|L|a?cx=")(\d+)/g)].map((m) => Number(m[1])) : [...svg.innerHTML.matchAll(/(?:M65 |cy="|y=")(\d+(?:\.\d+)?)/g)].map((m) => 250 - Number(m[1])));
    return Math.max(...numbers);
  };
  const sizes = p.all('[data-act="mt-pick"]').map(size);
  const word = ask.match(/(長|高|多|短|矮|少)/)[1];
  const target = sizes.slice().sort((a, b) => ("長高多".includes(word) ? b - a : a - b))[ask.includes("第二") ? 1 : 0];
  check(sizes.filter((value) => value === target).length === 1, `${ask} one picture is it (${sizes.join(", ")})`);
  return String(sizes.indexOf(target));
}

const rowed = new Set();
const acted = new Set();
const traced = []; // 描數字, not among the kinds of a round
// sumsRight: the wrong tap of the round is not at a sum.
// 下一題 of a question that is begun does not skip at the first tap (js/skip-guard.js): sel lights up.
async function held(p, kind, sel) {
  const dots = p.q(".bar-dots").innerHTML;
  // In the first second of a question 下一題 does nothing at all.
  const lit = await until(() => { p.click('[data-act="mt-next"]'); return !!p.q(`${sel}.look-here`); }, 2000);
  check(p.q(".bar-dots").innerHTML === dots && lit, `${kind}: begun, a tap on 下一題 only lights up ${sel}`);
}
async function playRound(p, stopAt, sumsRight) {
  const kinds = [];
  const counts = new Set();
  let missed = false;
  for (let guard = 0; guard < 400; guard += 1) {
    const view = p.q('[data-screen="math-play"]');
    if (!view) break;
    if (view.dataset.phase === "done") return { kinds, counts };
    if (view.dataset.phase === "feedback") { await sleep(10); continue; }
    if (stopAt && kinds.length === stopAt) return { kinds, counts };
    const kind = view.dataset.step;
    if (kind === "trace") traced.push(p.q(".tr-board").getAttribute("aria-label").slice(-1));
    else kinds.push(kind);
    const title = p.q(".bar-dots").innerHTML;
    let right = "";
    checkPictures(p, kind);
    if (kind === "trace") {
      // 描數字: the finger goes along every stroke. jsdom lays nothing out, so one unit of the board is one pixel.
      const digit = p.q(".tr-board").getAttribute("aria-label").slice(-1);
      const name = math.digitName(digit);
      check(await until(() => [`這是${name}。用手指描描看。`, `這是${name}。自己寫寫看。`].includes(p.spoken.slice(-2).join(""))), `描 ${digit}: ${p.spoken.slice(-2).join("")}`);
      const before = p.coins();
      const finger = (type, [x, y]) => {
        const e = new p.w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y });
        Object.defineProperty(e, "pointerId", { value: 1 });
        (p.q(".tr-spot") || p.doc.body).dispatchEvent(e);
      };
      p.w.BOBO.trace.strokesOf(digit).forEach(({ pts, long }) => {
        finger("pointerdown", pts[0]);
        for (let i = 6; i < long; i += 6) finger("pointermove", pts[i]);
        finger("pointermove", pts[long]);
        finger("pointerup", pts[long]);
      });
      check(p.q('[data-screen="math-play"]').dataset.phase === "feedback" && !!p.q(".tr-done .tr-board") && p.coins() === before + 1, `描 ${digit}: traced to the end, one coin`);
      check(await until(() => p.spoken.slice(-2).join("") === `你寫得好棒！${name}`), `描 ${digit}: 你寫得好棒！ and its name`);
      check(!(p.meta().mathMet || []).some((key) => key.startsWith("trace")), "描數字 is not one of the kinds that were met");
    } else if (["touch", "queue", "train", "stack", "join"].includes(kind)) {
      const n = p.all('[data-act="mt-touch"]').length;
      if (kind === "queue" || kind === "train") {
        p.tap(p.all('[data-act="mt-touch"]')[2]);
        check(!p.q(".counted"), `${kind}: only the next one in the line counts`);
      }
      for (let i = 0; i < n; i += 1) { p.tap(p.all('[data-act="mt-touch"]')[i]); await sleep(4); }
      check(p.q('[data-screen="math-play"]').dataset.phase === "feedback", `${kind}: all ${n} tapped, then it goes on by itself`);
    } else if (kind === "eat") {
      const [a, b] = p.all(".mt-eq b").map((el) => Number(el.textContent));
      check(p.all('[data-act="mt-touch"]').length === a, `eat: ${a} things`);
      // From the last one, and one of them twice.
      for (let i = 0; i < b; i += 1) { p.tap(p.all('[data-act="mt-touch"]')[a - 1 - i]); if (!i && b > 1) p.tap(p.all('[data-act="mt-touch"]')[a - 1]); await sleep(4); }
      check(p.q('[data-screen="math-play"]').dataset.phase === "feedback" && p.all(".mt-thing.eaten").length === b && p.q(".mt-eq .got").textContent === String(a - b), `eat: ${b} eaten, ${a - b} left, then it goes on by itself`);
    } else if (kind === "uncover") {
      const cell = (n) => p.q(`.un-cell[data-value="${n}"]`);
      const n = p.all(".un-cell").length;
      const before = p.coins();
      const slips = missed ? 1 : n > 10 ? 3 : 2; // the first board has more than count as a good one
      missed = true;
      for (let i = 1; i <= n; i += 1) {
        if (i <= slips) {
          p.tap(cell(i + 1).querySelector("path"));
          check(cell(i + 1).classList.contains("shake") && !cell(i + 1).classList.contains("open"), `uncover: ${i + 1} before ${i} shakes and stays`);
          check(!cell(i).classList.contains("hint"), "uncover: no glow after one slip");
        }
        if (i === 1) {
          await until(() => p.spoken.includes("現在找一。"), 3000);
          check(p.spoken.includes("現在找一。"), "uncover: it says which number to find");
          for (let k = 0; k < 2; k += 1) p.tap(cell(2));
          check(cell(1).classList.contains("hint"), "uncover: the right one glows after some wrong taps");
        }
        p.tap(cell(i));
        check(cell(i).classList.contains("open"), `uncover: ${i} opens`);
        if (i === 2) { p.click('[data-act="mt-again"]'); check(p.all(".un-cell.open").length === 2, "uncover: 再聽一次 leaves the open ones open"); }
      }
      check(await until(() => p.q(".mt-explain"), 4000) && p.all(".un-cell.open").length === n, "uncover: after the last one the whole pet shows");
      check(p.coins() === before + 1, "uncover: a board that is finished gives its coin");
    } else if (kind === "track") {
      const open = () => p.all(".tk-egg.open").map((el) => el.dataset.value);
      const spots = () => p.all(".tk-egg").map((el) => el.style.transform);
      const ready = () => /哪裡/.test(p.q(".mt-ask") ? p.q(".mt-ask").textContent : "");
      const homes = open();
      check(homes.length === (p.all(".tk-egg").length > 4 ? 2 : 1), `track: ${homes.length} pets show at first`);
      p.tap(p.all(".tk-egg")[0]);
      check(!p.q(".mt-explain") && open().join() === homes.join(), "track: a tap before they stand still does nothing");
      const from = spots();
      await until(() => !open().length && spots().some((one, i) => one !== from[i]), 12000);
      check(!open().length, "track: closed while they move");
      if (!acted.has("track-again")) {
        acted.add("track-again");
        p.click('[data-act="mt-again"]');
        check(open().join() === homes.join() && spots().join() === from.join(), "track: 再看一次 begins again from the start");
      }
      check(await until(ready, 25000) && spots().join() !== from.join() && !open().length, "track: they stand still somewhere else, still closed");
      const before = p.coins();
      const wrong = !acted.has("track-miss");
      acted.add("track-miss");
      homes.forEach((egg, i) => {
        if (wrong && i === homes.length - 1) p.tap(p.all(".tk-egg").find((el) => !homes.includes(el.dataset.value)));
        else p.tap(p.q(`.tk-egg[data-value="${egg}"]`));
        if (i < homes.length - 1) check(open().join() === egg && !p.q(".mt-explain"), "track: the first one found stays open, one more to find");
      });
      check(p.coins() === before + (wrong ? 0 : 1), "track: a coin only when all were right");
      if (wrong) {
        check(!!p.q(".mt-track.see") && !!p.q(".zy-skip.waits"), "track: after a miss the eggs are see-through and 下一題 waits");
        const start = spots();
        await until(() => spots().join() !== start.join(), 8000);
        check(p.all(".tk-egg.open").length === homes.length, "track: the pets can be seen while the same turns come again");
      }
      check(await until(() => p.q(".mt-explain.told"), 40000) && p.all(".tk-egg.ok").length === homes.length && p.all(".tk-egg.missed").length === (wrong ? 1 : 0), "track: at the end their eggs are marked");
    } else if (kind === "bridge") {
      const board = () => p.q(".mt-bridge");
      const river = () => Number(board().dataset.river);
      const ready = async (at) => check(await until(() => board() && board().classList.contains("play") && river() === at && !p.all(".br-tile.used").length, 15000), `bridge: river ${at + 1}, and all the planks are in the tray`);
      // What a child sees: how wide the river is, what lies there and how long the planks are.
      const look = () => {
        const wide = Number(p.q(".mt-ask").textContent.match(/\d+/)[0]);
        const planks = p.all(".br-tile").map((el) => ({ el: () => p.q(`.br-tile[data-value="${el.dataset.value}"]`), n: Number(el.getAttribute("aria-label").match(/\d+/)[0]) }));
        const open = p.all(".br-open rect").length || wide;
        const sets = Array.from({ length: (1 << planks.length) - 1 }, (_, i) => planks.filter((_one, k) => ((i + 1) >> k) & 1)).sort((a, b) => a.length - b.length);
        const total = (set) => set.reduce((sum, one) => sum + one.n, 0);
        return { wide, open, right: sets.find((set) => total(set) === open), short: planks.find((one) => one.n < open), long: sets.find((set) => total(set) > open && total(set.slice(0, -1)) < open) };
      };
      const go = () => p.click('[data-act="mt-go"]');
      const before = p.coins();
      let wrong = false;
      const rivers = p.all(".br-pips i").length;
      check(rivers === 3, "bridge: three rivers");
      const fresh = !p.meta().mathMet.includes("bridge");
      await until(() => p.spoken.some((line) => line.startsWith("點木板")), fresh ? 3000 : 60);
      check(p.spoken.some((line) => line.startsWith("點木板")) === fresh, `bridge: the rules are said the first time, ${fresh}`);
      for (let at = 0; at < rivers; at += 1) {
        await ready(at);
        const now = look();
        check(!!now.right, `bridge: ${now.open} squares can be filled`);
        go();
        check(board().classList.contains("play"), "bridge: the go button does nothing without a plank");
        if (!acted.has("bridge-miss") && now.short && now.long) {
          acted.add("bridge-miss");
          wrong = true;
          // Down and back again, then too short, then too long: it is shown.
          p.tap(now.short.el());
          check(p.all(".br-tile.used").length === 1 && p.all(".br-take").length === 1, "bridge: a plank lies on the river");
          await held(p, "bridge", ".mt-bridge");
          p.click(".br-take");
          check(!p.all(".br-tile.used").length, "bridge: and can be taken back");
          p.tap(now.short.el());
          p.spoken.length = 0;
          go();
          p.tap(now.short.el());
          check(await until(() => board().classList.contains("splash"), 8000) && p.all(".br-open rect").length === now.open - now.short.n, `bridge: too short, the pet falls into the water and the missing squares light up, ${p.all(".br-open rect").length} of ${now.open}, less ${now.short.n}`);
          await ready(at);
          check(!board().classList.contains("mist") && p.spoken.slice(0, 2).join("") === `答錯囉，沒關係。${life.BRIDGE.missLine({ gap: now.open, laid: [], planks: [now.short.n] }, [0])}`, `bridge: ${p.spoken.join("")}`);
          p.spoken.length = 0;
          now.long.forEach((one) => p.tap(one.el()));
          check(await until(() => board().classList.contains("down"), 8000), "bridge: too long goes by itself, and the pet slides back");
          check(await until(() => board().classList.contains("over"), 15000) && /^太長了/.test(p.spoken[0]) && p.spoken.includes("你看，這樣剛剛好。"), `bridge: the second miss is shown, ${p.spoken.join("")}`);
          continue;
        }
        p.spoken.length = 0;
        now.right.slice(0, -1).forEach((one) => p.tap(one.el()));
        if (now.right.length > 1) { await sleep(60); check(board().classList.contains("play") && p.q(".br-go.ready"), "bridge: not full yet, the pet waits"); }
        p.tap(now.right[now.right.length - 1].el());
        const spare = p.q(".br-tile:not(.used)");
        if (spare) p.tap(spare);
        p.click(".br-take");
        check(p.all(".br-tile.used").length === now.right.length, "bridge: a full river takes no more planks and gives none back");
        check(await until(() => board().classList.contains("over"), 2000), "bridge: exactly right, and over it goes by itself");
        check(await until(() => p.spoken.some((line) => line.startsWith("剛好")), 3000), `bridge: ${p.spoken.join("")}`);
      }
      check(await until(() => p.q(".mt-explain .mt-bridge.party"), 15000) && p.all(".br-guest").length === 6, "bridge: at the end everybody jumps into the water");
      check(p.coins() === before + (wrong ? 0 : 1), "bridge: a coin with one miss at most");
    } else if (kind === "rules") {
      const board = () => p.q(".mt-rules");
      const at = () => Number(board().dataset.at);
      const stage = (name) => board() && board().classList.contains(name);
      // What a child sees: which sign hangs there, what lies on the belt and what the pets wish for.
      const WORDS = [["color", "看顏色"], ["shape", "看形狀"], ["many", "看有幾顆糖"]];
      const seen = (svg) => { const paths = [...svg.querySelectorAll('path[stroke-width="2.6"]')]; return { color: paths[0].getAttribute("fill"), shape: paths[0].getAttribute("d"), many: svg.querySelectorAll('circle[r="6.8"]').length }; };
      const pips = p.all(".ck-pips i").length;
      const before = p.coins();
      const fresh = !p.meta().mathMet.includes("rules");
      check(await until(() => p.spoken.some((line) => line.startsWith("點一隻寵物")), fresh ? 3000 : 60) === fresh, `rules: how it is played is said the first time, ${fresh}`);
      let wrong = false;
      let old = "";
      let swaps = 0;
      let clash = 0;
      for (let i = 0; i < pips; i += 1) {
        check(await until(() => board() && at() === i && stage("ask"), 15000), `rules: cookie ${i + 1} of ${pips}`);
        const words = p.q(".mt-ask").textContent;
        const [by] = WORDS.find(([, word]) => words.startsWith(word));
        const cookie = seen(p.q(".ck-now"));
        const wishes = p.all(".ck-wish").map(seen);
        const to = wishes.findIndex((wish) => wish[by] === cookie[by]);
        check(to >= 0 && wishes[1 - to][by] !== cookie[by], `rules: one pet wants it by ${by}`);
        if (old && old !== by) {
          swaps += 1;
          check(p.spoken.some((line) => line === `換規則囉，現在${WORDS.find(([key]) => key === by)[1]}。`), `rules: the change is said, ${by}`);
          if (wishes.findIndex((wish) => wish[old] === cookie[old]) !== to) clash += 1;
        }
        old = by;
        const card = (side) => p.q(`.ck-card[data-value="${side}"]`);
        if (!acted.has("rules-miss") && swaps) {
          acted.add("rules-miss");
          wrong = true;
          p.spoken.length = 0;
          p.tap(card(1 - to));
          check(stage("no") && card(1 - to).classList.contains("no") && card(to).classList.contains("hinted"), "rules: the pet shakes its head, and the right one lights up");
          check(await until(() => p.spoken.length === 2, 3000) && p.spoken[0] === "答錯囉，沒關係。" && /^現在看.+的給牠。$/.test(p.spoken[1]), `rules: ${p.spoken.join("")}`);
          check(await until(() => stage("ask"), 3000) && at() === i, "rules: the same cookie once more");
          p.spoken.length = 0;
          p.click(".ck-sign");
          check(await until(() => p.spoken[0] && p.spoken[0].endsWith("餅乾要給誰？"), 2000), "rules: the sign says the rule");
        }
        p.tap(card(to));
        p.tap(card(1 - to));
        check(stage("fly"), "rules: it flies to the pet, and a second tap does nothing");
      }
      check(swaps >= 1 && clash === swaps, `rules: ${swaps} changes, and each time the old rule would be wrong`);
      check(await until(() => p.q(".mt-explain .mt-rules.party"), 15000) && p.all(".ck-guest").length === 2, "rules: the cookies became something");
      check(p.coins() === before + 1, `rules: a coin, also with one miss (${wrong})`);
    } else if (kind === "lift") {
      const board = () => p.q(".mt-lift");
      const stage = (name) => board() && board().classList.contains(name);
      const at = () => Number(board().dataset.at);
      const count = () => Number(board().dataset.i);
      const dress = ["lift", "tea", "rocket"].find((name) => stage(name) && p.q(`.lf-stop.${name}`));
      const press = () => { const el = p.q(".lf-stop"); el.dispatchEvent(new p.w.MouseEvent("pointerdown", { bubbles: true })); p.tap(el); };
      const before = p.coins();
      check(p.all(".lf-pips i").length === 3 && p.q(".lf-stop.off"), `lift: ${dress}, three times, and the button waits`);
      press();
      check(stage("ask"), "lift: a tap while it is asked does nothing");
      const miss = !acted.has(`lift-${dress}`);
      acted.add(`lift-${dress}`);
      if (miss) check(await until(() => p.spoken.some((line) => line.includes("先等一等")), 3000), "lift: how it goes is said the first time");
      for (let n = 0; n < 3; n += 1) {
        check(await until(() => board() && at() === n && stage("go"), 15000), `lift: number ${n + 1} of 3 goes`);
        // What a child sees: the number that is asked for, and how far it has come.
        const goal = Number(p.q(".lf-tag b").textContent);
        if (miss && n === 0) {
          p.spoken.length = 0;
          press();
          check(stage("stop") && stage("early"), "lift: pressed at once it is too soon, and the click after the finger does nothing");
          check(await until(() => stage("scene"), 2000) && !/jump|eat/.test(p.q(".lf-view").innerHTML), "lift: nobody cheers");
          check(await until(() => p.spoken.length >= 2, 2000) && p.spoken[0] === "答錯囉，沒關係。" && /太早了|太少了/.test(p.spoken[1]), `lift: ${p.spoken.slice(0, 2).join("")}`);
          check(await until(() => stage("go"), 5000) && at() === 0, "lift: the same one once more");
          p.click('[data-act="mt-again"]');
          check(stage("ask"), "lift: 再聽一次 starts it again");
          check(await until(() => stage("go"), 5000) && at() === 0, "lift: and it goes");
        }
        const aim = dress === "lift" ? goal - 1 : dress === "tea" ? goal : Number((p.q(".lf-layer text") || {}).textContent) + count();
        check(await until(() => count() === aim, 8000) && stage("go"), `lift: it comes to ${goal}`);
        press();
        check(stage("stop") && stage("right"), "lift: pressed in time it stops there");
        check(await until(() => stage("scene"), 2000) && /-(jump|eat)\.webp/.test(p.q(".lf-view").innerHTML), "lift: and the friend is glad");
      }
      check(await until(() => p.q(".mt-explain .mt-lift.party"), 8000) && p.all(".lf-pet").length === 4, "lift: at the end all of them are there");
      check(p.coins() === before + 1, `lift: a coin, also with one miss (${miss})`);
    } else if (kind === "till") {
      const board = () => p.q(".mt-till");
      const stage = (name) => board() && board().classList.contains(name);
      const at = () => Number(board().dataset.at);
      const texts = (sel) => p.all(`${sel} text`).map((el) => Number(el.textContent));
      const pieces = () => p.all(".tl-piece");
      const press = () => p.click(".tl-go");
      const before = p.coins();
      check(stage("open") && p.all(".tl-crate").length === 3 && p.q(".tl-go.off"), "till: three crates, and no green button yet");
      const miss = !acted.has("till");
      acted.add("till");
      p.tap(p.all(".tl-crate")[1]);
      check(stage("shut") && p.all(".tl-crate.off").length === 2, "till: one is chosen");
      const met = new Set();
      for (let n = 0; n < 5; n += 1) {
        check(await until(() => stage("play") && at() === n, 15000), `till: customer ${n + 1} of 5`);
        const what = board().dataset.kind;
        met.add(what);
        // What a child sees: the price, the 10 of the customer, its coins, and what can be taken.
        const seen = texts(".tl-view");
        const worth = pieces().map((el) => Number(el.getAttribute("aria-label").replace(/ .*/, "")));
        const reach = (want, list) => { let left = want; return list.map((c, i) => [c, i]).sort((a, b) => b[0] - a[0]).filter(([c]) => { if (c > left) return false; left -= c; return true; }).map(([, i]) => i); };
        const pick = (list) => list.forEach((i) => p.tap(pieces()[i]));
        let good = [];
        if (what === "pay") good = reach(seen[0], worth);
        if (what === "change") { check(seen[1] === 10, "till: the 10 that was paid lies there"); good = reach(10 - seen[0], worth); }
        if (what === "many") good = Array.from({ length: Math.floor(seen.slice(1).reduce((a, b) => a + b, 0) / seen[0]) }, (_, i) => i);
        if (what === "ten") {
          const prices = texts(".tl-below");
          const many = p.all(".tl-view rect[stroke-dasharray]").length;
          const ways = (from, left, sum) => { if (!left) return sum ? null : []; for (let i = from; i < prices.length; i += 1) { const rest = prices[i] <= sum ? ways(i + 1, left - 1, sum - prices[i]) : null; if (rest) return [i].concat(rest); } return null; };
          good = ways(0, many, 10);
        }
        if (what === "total") p.click(`.tl-key[data-value="${seen[0] + seen[1]}"]`);
        else {
          check(p.q(".tl-go") && !p.q(".tl-go.ready") && !p.q(".tl-go.off"), `till: ${what}, the green button waits`);
          if (miss && n === 0) {
            p.spoken.length = 0;
            pick([0, 1, 2, 3, 4, 5].slice(0, good.length === 1 ? 2 : 1));
            check(p.q(".tl-go.ready") && p.all(".tl-piece.on").length >= 1, "till: something lies there, and the button is ready");
            await held(p, "till", ".tl-go");
            press();
            check(stage("no") && at() === 0, "till: a wrong one");
            check(await until(() => p.spoken.includes("答錯囉，沒關係。") && p.spoken.some((line) => /^(還少|多拿了|拿太多了)/.test(line)), 3000), `till: ${p.spoken.join("")}`);
            check(await until(() => stage("play"), 5000) && at() === 0 && p.all(".tl-piece.on").length >= 1, "till: once more, the coins still lie there");
            p.all(".tl-piece.on").forEach((el) => p.tap(el));
            check(!p.all(".tl-piece.on").length, "till: and can be put back");
          }
          pick(good);
          check(p.all(".tl-piece.on").length === good.length && p.q(".tl-go.ready"), `till: ${what}, ${good.length} lie there`);
          press();
        }
        check(stage("paid"), `till: ${what}, right`);
        check(await until(() => stage("use") && at() === n && p.q(".tl-use svg"), 5000), "till: and it is used at once");
      }
      check(await until(() => p.q(".mt-explain .mt-till.party"), 15000) && p.all(".tl-use-pet, .tl-sway").length >= 4, `till: all of them play together (${[...met].join(", ")})`);
      check(p.coins() === before + 1, `till: a coin, also with one miss (${miss})`);
    } else if (kind === "follow" || kind === "shop") {
      const tiles = () => p.all(".mm-tile");
      const on = () => p.all(".mm-tile.on").map((el) => el.dataset.value);
      const nameAt = (el) => {
        const img = el.querySelector("img");
        if (img) { const pic = img.getAttribute("src").match(/([\w-]+)\.webp/)[1]; return life.ANIMALS[pic] || life.FOODS[pic]; }
        return Object.keys(life.TOYS).flatMap((toy) => Object.keys(life.COLORS).map((color) => ({ toy, color }))).filter((thing) => clean(lifeArt.thingPicture(thing)).includes(clean(el.querySelector("svg").innerHTML))).map(life.thingName)[0];
      };
      // What a child hears, found again among the pictures.
      const heard = async () => {
        await until(() => p.q(".mt-game.turn"), 15000);
        const said = p.spoken.filter((line) => /^(先|再|然後|最後)點.|^請幫我買|^和.+。$|^[^，。]+，$/.test(line)).slice(-p.all(".wk-put").length);
        return said.map((line) => { const name = line.replace(/^(先點|再點|然後點|最後點|請幫我買|和)/, "").replace(/[，。]$/, ""); return tiles().find((el) => nameAt(el) === name).dataset.value; });
      };
      const tile = (at) => p.q(`.mm-tile[data-value="${at}"]`);
      check(new Set(tiles().map(nameAt)).size === tiles().length, `${kind}: every thing has a name of its own`);
      p.tap(tiles()[0]);
      check(!on().length && !p.q(".mt-explain") && !!p.q(".mt-game.look"), `${kind}: a tap while it is said does nothing`);
      const before = p.coins();
      // The first time missed twice, the second time missed once and then right, later right at once.
      const wrong = !acted.has(`${kind}-miss`);
      const second = !wrong && !acted.has(`${kind}-second`);
      let order = await heard();
      const names = order.map((at) => nameAt(tile(at)));
      check(!names.some((name) => p.q('[data-screen="math-play"]').textContent.includes(name)), `${kind}: what to remember is not on the screen`);
      if (!acted.has(`${kind}-again`)) {
        acted.add(`${kind}-again`);
        p.tap(tile(order[0]));
        check(on().join() === order[0], `${kind}: a right one is marked`);
        p.click('[data-act="mt-again"]');
        check(!on().length && !!p.q(".mt-game.look"), `${kind}: 再聽一次 begins again`);
        check((await heard()).join() === order.join(), `${kind}: with the same words`);
      }
      acted.add(`${kind}-miss`);
      // In the shop from the last to the first: the order does not matter there.
      if (kind === "shop") order = order.reverse();
      const slip = () => p.tap(kind === "follow" ? tile(order[1]) : tiles().find((el) => !order.includes(el.dataset.value)));
      if (wrong || second) {
        if (second) acted.add(`${kind}-second`);
        if (kind === "shop") p.tap(tile(order[0]));
        p.spoken.length = 0;
        slip();
        check(!p.q(".mt-explain") && p.all(".mt-game.miss .mm-tile.missed").length === 1, `${kind}: the first miss is shown and not explained yet`);
        const marked = on().join();
        p.tap(tile(order[order.length - 1]));
        check(on().join() === marked && !p.q(".mt-explain"), `${kind}: a tap then does nothing`);
        const again = await heard();
        check(again.slice().sort().join() === order.slice().sort().join() && (kind === "shop" || again.join() === order.join()) && p.spoken.slice(0, 2).join("") === "答錯囉，沒關係。再聽一次。", `${kind}: the same is said once more, ${p.spoken.join("")}`);
        check(!on().length && !p.q(".mm-tile.missed") && !p.all(".wk-put svg, .wk-put img").length, `${kind}: and it starts over`);
        p.spoken.length = 0;
      }
      if (wrong) slip();
      else order.forEach((at) => p.tap(tile(at)));
      if (wrong) check(!!p.q(".mt-explain .mm-tile.missed") && !!p.q(".zy-skip.waits") && !p.spoken.includes("答錯囉，沒關係。"), `${kind}: the second miss is explained at once and 下一題 waits`);
      check(await until(() => p.q(".mt-explain.told"), 40000), `${kind}: explained to the end`);
      check(p.all(".mm-tile.ok").length === order.length && order.every((at) => tile(at).classList.contains("ok")), `${kind}: the ones that were said are marked`);
      if (kind === "follow") check(order.every((at, i) => tile(at).querySelector(".ex-no").textContent === String(i + 1)), "follow: with their numbers");
      check(p.coins() === before + (wrong ? 0 : 1), `${kind}: a coin when all were right`);
    } else if (kind === "wake") {
      const win = (at) => p.q(`.wk-win[data-value="${at}"]`);
      const on = () => p.all(".wk-win.on").map((el) => el.dataset.value);
      const turn = () => !!p.q(".mt-wake.turn");
      // What a child sees: which window is lit, one after another.
      const watch = async () => {
        const order = [];
        await until(() => { const [now] = on(); if (now && order[order.length - 1] !== now) order.push(now); return turn(); }, 15000);
        return order;
      };
      const before = p.coins();
      p.tap(win(0));
      check(!on().length && !p.q(".mt-explain"), "wake: a tap before the lights does nothing");
      // The first time missed twice, the second time missed once and then right, later right at once.
      const wrong = !acted.has("wake-miss");
      const second = !wrong && !acted.has("wake-second");
      const tryAgain = async (order) => {
        p.spoken.length = 0;
        const lit = on().join();
        p.tap(p.all(".wk-win").find((el) => !order.includes(el.dataset.value)));
        check(!p.q(".mt-explain") && p.all(".mt-wake.miss .wk-win.missed").length === 1 && on().join() === lit, "wake: the first miss is shown and not explained yet");
        p.tap(win(order[0]));
        check(on().join() === lit, "wake: a tap then does nothing");
        check(await until(() => p.q(".mt-wake.look"), 15000) && !on().length && !p.q(".wk-win.missed"), "wake: and it starts over");
        check((await watch()).join() === order.join() && p.spoken.slice(0, 2).join("") === "答錯囉，沒關係。再看一次燈亮的順序。", `wake: the same lights once more, ${p.spoken.join("")}`);
      };
      let order = await watch();
      if (!acted.has("wake-again")) {
        acted.add("wake-again");
        p.tap(win(order[0]));
        check(on().join() === order[0], "wake: a window that was right stays lit");
        p.tap(win(order[0]));
        check(!p.q(".mt-explain"), "wake: tapped twice it is no mistake");
        p.click('[data-act="mt-again"]');
        check(!on().length && !turn(), "wake: 再看一次 begins again");
        check((await watch()).join() === order.join(), "wake: with the same lights");
      }
      check(!on().length && order.length === p.all(".wk-put").length, `wake: ${order.length} lights, a round place for each`);
      // Once in the first time, and once in the second.
      if (second) { acted.add("wake-second"); p.tap(win(order[0])); await tryAgain(order); }
      order.forEach((at) => p.tap(win(at)));
      check(await until(() => !turn() && p.all(".wk-put").length === order.length + 1, 4000), "wake: then once more with one light more");
      check(p.coins() === before, "wake: no coin yet");
      const longer = await watch();
      check(longer.slice(0, -1).join() === order.join(), `wake: the same order and one more, ${longer.join()}`);
      order = longer;
      acted.add("wake-miss");
      if (wrong) {
        p.tap(win(order[0]));
        await tryAgain(order);
        p.spoken.length = 0;
        p.tap(p.all(".wk-win").find((el) => !order.includes(el.dataset.value)));
        check(!!p.q(".mt-explain .wk-win.missed") && !!p.q(".zy-skip.waits"), "wake: the second miss is explained at once and 下一題 waits");
        check(!p.spoken.includes("答錯囉，沒關係。"), "wake: 答錯囉，沒關係。 is said only at the first miss");
      } else order.forEach((at) => p.tap(win(at)));
      check(await until(() => p.q(".mt-explain.told"), 40000), "wake: explained to the end");
      check(order.every((at, i) => win(at).querySelector(".ex-no").textContent === String(i + 1) && win(at).classList.contains("ok")) && p.all(".wk-win .ex-no").length === order.length, "wake: the windows have their numbers");
      check(p.coins() === before + (wrong ? 0 : 1), "wake: a coin when all were right");
    } else if (life.ENTRY.types.includes(kind)) {
      right = rightAnswer(p, kind);
      const before = p.coins();
      const put = (value) => p.tap(p.q(`[data-act="mt-put"][data-value="${value}"]`));
      const go = () => p.click('[data-act="mt-put-go"]');
      const asks = () => !!p.q('[data-screen="math-play"][data-phase="prompt"]') && !p.q(".mt-explain");
      const wrong = !missed;
      if (wrong) missed = true;
      if (kind === "dial") { go(); check(asks() && !p.q(".clk-go.ready"), "dial: the green button does nothing before anything was put in"); }
      else check(!p.q(".clk-go"), "clocks: no green button, the last clock gives the answer");
      if (kind === "dial") {
        const [h, min] = right.split(":").map(Number);
        const box = (name) => p.q(`.clk-box.${name} b`).textContent;
        const keys = () => p.all(".clk-key").map((el) => Number(el.dataset.value)).join();
        check(keys() === life.HOURS.join() && !!p.q(".clk-box.h.at"), "dial: the hour first, 1 to 12");
        // The wrong hour first, and then changed.
        const other = (h % 12) + 1;
        p.spoken.length = 0;
        put(other);
        check(box("h") === String(other) && !!p.q(".clk-box.min.at") && keys() === life.MINUTES.join(), "dial: then the minutes, by fives");
        check(await until(() => p.spoken.includes(`${life.timeOf(other, 0)}。`), 1000), `dial: ${life.timeOf(other, 0)} is said back`);
        go();
        check(asks(), "dial: the green button waits for the minutes too");
        await held(p, "dial", ".clk-box.at");
        put(min);
        check(box("min") === String(min).padStart(2, "0") && !!p.q(".clk-go.ready") && asks(), "dial: nothing counts before the green button");
        if (!wrong) {
          put("h");
          check(!!p.q(".clk-box.h.at") && box("h") === String(other), "dial: the red box opens again");
          put(h);
          check(box("h") === String(h) && box("min") === String(min).padStart(2, "0"), "dial: the hour is changed, the minutes stay");
        }
      } else {
        const order = right.split(",").map(Number);
        const numbers = () => p.all(".clk-card").map((el) => (el.querySelector(".ex-no") ? Number(el.querySelector(".ex-no").textContent) : 0));
        const at = p.q(".bar-dots").innerHTML;
        const next = () => p.click('[data-act="mt-next"]');
        // A miss first, for which the first two are changed round.
        const taps = wrong ? [order[1], order[0], ...order.slice(2)] : order;
        put(taps[0]);
        next();
        check(asks() && p.q(".bar-dots").innerHTML === at, "clocks: 下一題 does not count right after a clock");
        put(taps[0]);
        check(numbers().every((n) => !n), "clocks: tapped again its number goes away");
        if (taps.length > 2) {
          put(taps[1]);
          put(taps[0]);
          check(numbers()[taps[1]] === 1 && numbers()[taps[0]] === 2, "clocks: numbered as they are tapped");
          put(taps[1]);
          check(numbers()[taps[1]] === 0 && numbers()[taps[0]] === 1, "clocks: one is taken back, the others move up");
          taps.slice(1, -1).forEach(put);
        } else put(taps[0]);
        await sleep(40);
        check(asks(), "clocks: nothing is given before the last clock");
        put(taps[taps.length - 1]);
        check(asks() && numbers().join() === taps.map((_, i) => taps.indexOf(i) + 1).join(), "clocks: the last number is seen first");
        put(taps[taps.length - 1]);
        next();
        check(asks() && p.q(".bar-dots").innerHTML === at && numbers().every((n) => n), "clocks: then no other tap counts, 下一題 neither");
        check(await until(() => !asks(), 3000), "clocks: and it is given by itself");
        check(p.q(".bar-dots").innerHTML === at, "clocks: the same question, explained");
      }
      checkPictures(p, `${kind} put in`);
      const good = !wrong;
      if (asks()) go();
      check(!asks() && p.coins() === before + (good ? 1 : 0), `${kind}: a coin for the right answer only`);
      checkPictures(p, `${kind} answered`);
    } else {
      right = rightAnswer(p, kind);
      const cards = p.all('[data-act="mt-pick"]');
      if (kind === "sudo" && !acted.has(kind)) {
        acted.add(kind);
        const lit = () => p.all(".mt-table .mt-slot").map((el, i) => (el.classList.contains("lit") ? i : -1)).filter((i) => i >= 0);
        const size = Math.sqrt(p.all(".mt-table .mt-slot").length);
        check(await until(() => lit().length === size && lit()[1] - lit()[0] === 1, 1200), "sudo: the row lights up while it is said");
        check(await until(() => lit().length === size && lit()[1] - lit()[0] === size, 4500), "sudo: then the column");
        check(await until(() => !lit().length, 4500), "sudo: then the light goes out");
      }
      if ((kind === "route" || kind === "code") && !rowed.has(kind)) {
        const row = p.all(".mt-life-board .mt-nth");
        const inOrder = async () => {
          for (let i = 0; i < row.length; i += 1) if (!await until(() => row.every((el, k) => el.classList.contains("lit") === (k === i)), 4000)) return false;
          return until(() => row.every((el) => !el.classList.contains("lit")), 1500);
        };
        check(await inOrder(), `${kind}: the row lights up from its first one to its last once the question is said`);
        p.click('[data-act="mt-again"]');
        check(await inOrder(), `${kind}: again after 再聽一次`);
        rowed.add(kind);
      }
      if (["clue", "mill", "hoops", "worth", "grid", "seats", "lasts"].includes(kind) && !rowed.has(kind)) {
        // A question in parts: what each part is about lights up, one after the other, and goes out at the end.
        const parts = p.all(".mt-life-board .mt-say").map((el) => el.dataset.say);
        const lit = () => p.all(".mt-life-board .mt-say.lit").map((el) => el.dataset.say);
        const seen = [];
        // A part lasts only a moment here, so every change is noted.
        const eyes = new p.w.MutationObserver(() => lit().forEach((name) => { if (!seen.includes(name)) seen.push(name); }));
        eyes.observe(p.q(".mt-life-board"), { subtree: true, attributes: true, attributeFilter: ["class"] });
        p.click('[data-act="mt-again"]');
        await until(() => seen.length >= new Set(parts).size, 9000);
        check(seen.length === new Set(parts).size, `${kind}: lights up ${seen.join(", ")} of ${parts.join(", ")}`);
        check(await until(() => !lit().length, 4000), `${kind}: then the light goes out`);
        rowed.add(kind);
      }
      if (["count", "match", "next", "blocks", "fill", "sum", "minus", "diff", "money", "tens", "bignum", "share"].includes(kind)) counts.add(cards.length);
      check(cards.filter((el) => el.dataset.value === right).length === 1, `${kind}: the right answer is there once (${right})`);
      // The number of 小小探險家 on every choice that looks like the question, never on an amount.
      const amounts = cards.some((el) => el.querySelectorAll("img").length > 1) || (kind === "grow" && !cards.some((el) => /circle|polygon|path/.test(el.innerHTML))) || (kind === "chart" && !cards[0].querySelector("img"));
      const numbers = cards.map((el) => (el.querySelector(".ex-no") ? Number(el.querySelector(".ex-no").textContent) : 0));
      if (["weigh", "line", "sudo", "gap", "pattern", "turn", "view", "over", "fold", "odd", "who", "figure", "half", "route", "where", "solid", "both", "chart", "land", "patch", "same", "shadow", "top", "mirror", "string", "maze", "front", "cup", "change", "pair", "net", "gear", "hole", "rest", "hide", "fence", "roll", "photo", "meet", "hoops", "link", "cave", "twos", "grab", "build", "sizes", "stage", "every", "stars", "fist", "seats", "lamps", "ferris", "park", "pipe", "sorted", "pointer", "alarm"].includes(kind) && !amounts && !/第二|第 ?三/.test(p.q(".mt-ask").textContent)) check(numbers.every((n, i) => n === i + 1), `${kind}: the choices are numbered (${numbers})`);
      if (amounts || ["count", "match", "next", "blocks", "fill", "sum", "minus", "nth", "diff", "money", "tens", "bignum", "share", "times", "bus", "swap", "lack", "clue", "mill", "worth", "grid", "measure", "snip", "clock", "lasts"].includes(kind)) check(numbers.every((n) => !n), `${kind}: no number on a choice that is an amount`);
      const before = p.coins();
      // Also the first time of a kind (TY, 2026-12-26).
      check(!cards.some((el) => el.classList.contains("hinted")), `${kind}: the answer does not glow before a tap`);
      const wrong = !missed && !(sumsRight && (kind === "sum" || kind === "minus"));
      if (wrong) missed = true;
      p.tap(cards.find((el) => (el.dataset.value === right) !== wrong));
      check(p.coins() === before + (wrong ? 0 : 1), `${kind}: a coin for the right answer only`);
      checkPictures(p, `${kind} answered`);
    }
    if (life.isGame({ type: kind })) {
      checkPictures(p, `${kind} answered`);
      check(p.all(".btn-row button").map((el) => el.textContent.trim()).join() === "再看一次,下一題", `${kind}: 再看一次 and 下一題`);
      await until(() => !p.q(".zy-skip.waits") && p.q(".mt-explain.told"), 20000);
      await sleep(1000);
      p.click('[data-act="mt-next"]');
    } else if (movies.has({ type: kind })) {
      // Like 小小探險家: straight to the page that explains it, which stays until ➡️.
      const explain = p.q(".mt-explain");
      check(!!explain && explain.dataset.phase === "reveal" && !p.q('[data-act="mt-pick"]'), `${kind}: any tap goes straight to the page that explains it`);
      const shown = explain.querySelector(".mt-right");
      check(shown ? !!shown.querySelector("svg, img, b") && (!["count", "next", "blocks", "fill", "sum", "minus", "diff", "money", "tens", "bignum", "share", "times", "bus", "swap", "lack", "clue", "mill", "worth", "grid", "measure", "snip", "clock", "lasts"].includes(kind) || shown.textContent === right) : ["gap", "sudo"].includes(kind) && explain.querySelectorAll(".mt-why .mt-sc").length >= 2, `${kind}: that page shows the right answer`);
      const buttons = p.all(".btn-row button").map((el) => el.textContent.trim());
      check(buttons.join() === "再看一次,下一題" && p.all(".btn-row button svg").length === 2, `${kind}: 再看一次 and 下一題, each with a picture`);
      p.click('[data-act="mt-next"]');
      check(!!p.q(".mt-explain") && p.q(".bar-dots").innerHTML === title, `${kind}: a second quick tap does not skip the page`);
      if (!acted.has(kind)) {
        acted.add(kind);
        const picture = () => p.q(".mt-stage").innerHTML;
        const from = picture();
        check(await until(() => picture() !== from, 2500), `${kind}: the picture moves`);
        const over = () => until(() => !!p.q(".mt-explain.told .ex-go.told"), 20000);
        check(await over(), `${kind}: once all is said the arrow bounces`);
        await sleep(1700);
        check(!!p.q(".mt-explain"), `${kind}: it stays, nothing goes on by itself`);
        const end = picture();
        p.click('[data-act="mt-again"]');
        check(await until(() => picture() !== end && !p.q(".ex-go.told"), 1500) && await over() && picture() === end, `${kind}: 再看一次 plays it again`);
        if (kind === "gap" || kind === "sudo") check(p.all(".mt-why .mt-sc.out").length === p.all(".mt-why .mt-sc").length - 1 && p.all(".mt-why .mt-sc").findIndex((el) => el.classList.contains("ok")) === Number(right), `${kind}: the ones that cannot be it are crossed out, the right one is left`);
        if (kind === "who") check(p.all(".mt-cards .out").length === p.all(".mt-cards .mt-sc").length - 1 && !!p.q(".mt-cards .ok"), "who: the clues leave one");
        if (kind === "count") check(p.all(".mt-scene .mt-count").map((el) => Number(el.textContent)).sort((x, y) => x - y).pop() === Number(right), "count: every thing has its number");
        if (kind === "sum" || kind === "minus") check(p.q(".mt-scene .mt-eq .got").textContent === right, `${kind}: the sum is filled in`);
        if (kind === "fill") check(p.all(".mt-moving text").map((el) => Number(el.textContent)).sort((x, y) => x - y).join() === Array.from({ length: Number(right) }, (_, i) => i + 1).join(), "fill: at the end every number can be seen");
      } else await sleep(1000);
      check(await until(() => !p.q(".zy-skip.waits"), 20000), `${kind}: 下一題 can be tapped`);
      p.click('[data-act="mt-next"]');
    }
    await until(() => !p.q('[data-screen="math-play"]') || p.q('[data-screen="math-play"]').dataset.phase === "done" || p.q(".bar-dots").innerHTML !== title);
  }
  return { kinds, counts };
}

// A child who has met the pet already.
const first = {
  "bobo.profiles.v1": JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }),
  [`bobo.rewards.v1.${kid}`]: require("./all-played.cjs"),
  [`bobo.meta.v1.${kid}`]: JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo" }),
};

// Rounds of just these kinds, made by js/math.js itself.
async function eachKind(keys) {
  const p = phone(first);
  await sleep(300);
  const api = p.w.BOBO.math;
  const home = (key) => (logic.KEYS.includes(key) ? p.w.BOBO.logicHard : p.w.BOBO.mathTill);
  const steps = keys.flatMap((key) => math.LEVELS.filter((level) => level.id >= (life.IDEAS.concat(logic.IDEAS).find((idea) => idea.key === key).from || 1) && level.id <= (life.IDEAS.concat(logic.IDEAS).find((idea) => idea.key === key).to || 3)).flatMap((level) => [true, false, false, false].map((teach) => [key, level.id, teach])));
  const seen = new Set();
  for (let i = 0; i < steps.length; i += 8) {
    const part = steps.slice(i, i + 8);
    const m = api.maker(Math.random, {});
    api.playRound = () => ({ level: 3, deck: "mixed", keys: part.map(([key]) => key), steps: part.map(([key, id, teach], at) => {
      // The lift comes first; its two others only once it was played.
      const one = key === "lift" ? api.maker(Math.random, [{}, { "lift:lift": 2, "lift:tea": 1, "lift:rocket": 3 }, { "lift:lift": 2, "lift:tea": 3, "lift:rocket": 1 }, {}][at % 4]) : m;
      return home(key).make(key, one, api.levelOf(id), teach);
    }) });
    p.click(i ? '[data-act="mt-open"]' : '[data-act="math"]');
    (await playRound(p)).kinds.forEach((kind) => seen.add(kind));
  }
  check(keys.every((key) => seen.has(key)), `each kind was there: ${[...seen].join(", ")}`);
  check(!unsized.size, `every picture of a question has a size of its own ${[...unsized].join(" | ")}`);
  process.exit(process.exitCode || 0);
}
if (process.argv[2] === "each") eachKind(process.argv[3] ? process.argv[3].split(",") : life.KEYS).catch((err) => { console.log("FAIL", err.stack); process.exit(1); });
else (async () => {
  let p = phone(first);
  await sleep(300);
  check(p.all(".home-learn > button").map((b) => b.dataset.act).slice(1).join() === "math,explore,zhuyin,english,taigi", "home: 學數學 beside 說話練習, 小小探險家, then 注音, 英文, 台語");
  check(!!p.q('.home-math .ico-math'), "學數學 shows the steps of blocks");
  const coins = p.coins();
  p.click('[data-act="math"]');
  check(!p.q('[data-screen="math"]'), "the home button goes straight into a round");
  const a = await playRound(p);
  check([...new Set(a.kinds)].join() === "touch,count,match", `簡單, first round: ${a.kinds.join(", ")}`);
  check([...a.counts].join() === "2", "簡單 has 2 cards");
  check(p.coins() > coins + 3, `coins ${coins} -> ${p.coins()}`);
  check(p.meta().mathMet.join() === "1,2,3" && p.meta().mathNext === "compare", "1 2 3 are met, 比一比 is next");
  p.click('[data-act="mt-open"]');
  const b = await playRound(p, 2);
  check(p.meta().mathMet.includes("long"), `halfway through 比一比, 長短 is kept already (${b.kinds.join(", ")})`);
  p = phone(p.keep());
  await sleep(300);
  check(p.meta().mathMet.includes("long") && p.meta().mathNext === "compare", "after a refresh the record is there");
  // Four things were met by now, so the games come first, then the other kinds.
  const trio = async (name, kinds, act = "mt-open") => {
    p.click(`[data-act="${act}"]`);
    const round = await playRound(p);
    // A round without a game of its own has one of the memory games.
    const games = round.kinds.filter((kind) => life.MEMORY_KEYS.includes(kind));
    check(games.length === (kinds.some((kind) => ["uncover", "track", "bridge", "rules", "lift", "till"].includes(kind)) ? 0 : 1), `${name}: ${games.join(", ") || "no"} memory game`);
    check([...new Set(round.kinds)].filter((kind) => !games.includes(kind) || kinds.includes(kind)).sort().join() === kinds.slice().sort().join() && round.kinds.length >= 8, `${name}: ${round.kinds.join(", ")}`);
    return round;
  };
  const named = async (name, kinds) => {
    p.click('[data-act="mt-open"]');
    const f = await playRound(p);
    check(kinds.every((kind) => f.kinds.includes(kind)), `${name}: ${f.kinds.join(", ")}`);
    check(p.spoken.includes(`你好棒，${name}的題目做完了！`), `${name} has its own last line`);
  };
  const more = async (next) => {
    p.click('[data-act="mt-open"]');
    const again = await playRound(p);
    check(again.kinds.includes("count") && p.meta().mathNext === next, `數一數 once more: ${again.kinds.join(", ")}`);
  };
  await trio("大小、一開始、水、開店", ["sizes", "stage", "water", "till"], "math");
  await trio("踩星星、換位子、停得剛好", ["stars", "seats", "lift"]);
  check(p.spoken.includes("你好棒，踩星星和換位子的題目做完了！"), "踩星星和換位子 has its own last line");
  await trio("洞、一半、躲起來、換規則", ["hole", "rest", "hide", "rules"]);
  await trio("圍牆、幾樓、還少幾個、搭橋", ["fence", "floor", "lack", "bridge"]);
  await trio("連連看、過山洞、點數字", ["link", "cave", "uncover"]);
  await trio("看一看", ["same", "shadow", "top", "track"]);
  check(p.spoken.includes("你好棒，看一看的題目做完了！"), "看一看 has its own last line");
  await trio("放一起、青蛙跳、球、亮燈順序", ["basket", "hop", "boxes", "wake"]);
  await trio("洞、一半、躲起來、聽指令做", ["hole", "rest", "hide", "follow"]);
  await trio("大小、一開始、水、幫忙買東西", ["sizes", "stage", "water", "shop"]);
  await more("reason");
  await named("動動腦", ["pattern", "odd", "who"]);
  await named("都有嗎和猜拳", ["every", "fist"]);
  await named("時鐘", ["pointer", "clock"]);
  await named("加法", ["join", "sum"]);
  p.click('[data-act="mt-open"]');
  const c = await playRound(p);
  check(c.kinds.filter((kind) => kind === "show").length === 3 && c.kinds.filter((kind) => kind === "compare").length === 6, `比一比: ${c.kinds.join(", ")}`);
  p.click('[data-act="mt-open"]');
  const shapes = await playRound(p);
  check([...new Set(shapes.kinds)].join() === "figure,where" && shapes.kinds.length === 9, `形狀和位置: ${shapes.kinds.join(", ")}`);
  p.click('[data-act="mt-open"]');
  const d = await playRound(p);
  check(["queue", "nth", "train", "next"].every((kind) => d.kinds.includes(kind)), `順序: ${d.kinds.join(", ")}`);
  await named("積木和拼圖", ["stack", "blocks", "gap", "turn"]);
  check(p.meta().mathNext === "row", "then all go on by turns, or a mixed round when 自動 goes up");
  const seen = new Set();
  for (const [level, cards] of [[2, "3"], [2, "3"], [2, "3"], [2, "3"], [3, "4"], [3, "4"], [3, "4"]]) {
    const chip = p.doc.createElement("button");
    chip.dataset.act = "mt-pick-level";
    chip.dataset.id = String(level);
    p.doc.getElementById("app").appendChild(chip);
    p.tap(chip);
    p.click('[data-act="mt-open"]');
    const e = await playRound(p, 0, true);
    check(e.kinds.length >= 8 && new Set(e.kinds).size >= 5, `level ${level} mixes: ${e.kinds.join(", ")}`);
    e.kinds.forEach((kind) => seen.add(kind));
    // The first time of a kind has 2.
    check(e.counts.has(Number(cards)) && [...e.counts].every((n) => n === 2 || n === Number(cards)), `level ${level} has ${cards} cards`);
  }
  check(p.spoken.includes("你好棒，這一輪數學做完了！"), "a mixed round has its own last line");
  check((p.meta().mathKnown || []).filter((key) => key.startsWith("add-ok")).length === 2, "two rounds of additions right at the first try leave two marks");
  check((p.meta().mathKnown || []).filter((key) => key.startsWith("sub-ok")).length === 2, "then 減法 comes, and two rounds of it leave two marks");
  check(["addten", "subten"].every((key) => p.meta().mathMet.includes(key)), "then 困難 goes past ten, both ways");
  check(["加", "是多少？"].every((part) => [...p.ever].some((line) => line.includes(part))), "additions are asked in HsiaoChen's voice");
  // Steady at 加法: 減法 takes its turn at 簡單.
  const kept = p.keep();
  kept[`bobo.meta.v1.${kid}`] = JSON.stringify(Object.assign(JSON.parse(kept[`bobo.meta.v1.${kid}`]), { mathLevelPick: 1, mathNext: "add" }));
  p = phone(kept);
  await sleep(300);
  p.click('[data-act="math"]');
  await playRound(p);
  check(p.meta().mathNext === "sub", "減法 comes after 加法");
  p.click('[data-act="mt-open"]');
  const less = await playRound(p);
  check([...new Set(less.kinds)].join() === "eat,minus" && [...less.counts].join() === "2", `減法: ${less.kinds.join(", ")}`);
  check(p.spoken.includes("你好棒，減法的題目做完了！") && p.meta().mathNext === "count", "減法 has its own last line, then it starts again");
  const hard = logic.HARD.map((idea) => idea.key);
  // One a round, and the new kinds of 中等 and 困難 go first (that none is crowded out: tests/math-life.test.js).
  check(hard.filter((kind) => seen.has(kind)).length >= 3, `the harder logic questions come at the harder levels too: ${[...seen].join(", ")}`);
  check((p.meta().mathRounds || []).length >= 5, "the rounds are scored for 自動");
  check(!unsized.size, `every picture of a question has a size of its own ${[...unsized].join(" | ")}`);
  const parent = p.doc.createElement("button");
  parent.dataset.act = "parent";
  p.doc.getElementById("app").appendChild(parent);
  p.tap(parent);
  answerGate(p.doc);
  p.click('[data-act="fold"][data-id="cards"]');
  p.click('[data-act="unit-cards"][data-id="math"]');
  check(p.all(".mt-mini").length === 116 && !p.q('[data-screen="math"] [data-act="mt-open"]'), "家長: 10 number cards and 106 idea cards, no 開始");
  for (const key of ["7", "long", "tall", "more", "nth", "next", "blocks", "gap", "turn", "pattern", "odd", "who", "view", "fill", "over", "fold", "grow", "weigh", "line", "sudo", "add", "addten", "sub", "subten"].concat(life.KEYS)) {
    p.click(`[data-act="mt-look"][data-key="${key}"]`);
    check(!!p.q(".mt-look") && !!p.q(key === "7" ? ".mt-look .en-num-pic" : ".mt-look .mt-still"), `card ${key} opens big`);
    p.click('[data-act="mt-look-close"]');
  }
  p.click('.cards-back');
  check(!!p.q('[data-screen="parent"]'), "回家長 goes back to 家長");
  p.click('[data-act="fold"][data-id="score-math"]');
  const card = p.q('[data-fold="score-math"]').textContent.replace(/\s+/g, " ");
  check(/\d+% ?\d+ \/ \d+.*答對過 \d+ \/ 116 種題目/.test(card), `家長 shows 學數學 (${card.slice(0, 120)})`);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.stack); process.exit(1); });
