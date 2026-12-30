// 餵寵物 in a simulated phone (TY, 2026-12-24, 做法 1 野餐墊): one tap, many quick taps, an empty
// basket, and going away in the middle of eating.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/feed-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

const kid = "k1abc-xyz123";
// who: the place of the pet that is to stand on the home page (js/places.js picks one by chance).
function phone(rewards, who) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  w.HTMLMediaElement.prototype.pause = () => {};
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.localStorage.setItem("bobo.profiles.v1", JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小安", avatar: "🍊", color: "#F4A261" }] }));
  w.localStorage.setItem(`bobo.meta.v1.${kid}`, JSON.stringify({ helloSeen: true, petId: "rabbit", petChosen: true }));
  w.localStorage.setItem(`bobo.rewards.v1.${kid}`, JSON.stringify(rewards));
  const spoken = [];
  for (const src of scripts) {
    w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
    if (src === "js/places.js" && who) w.BOBO.places.pickSeat = (seats) => (who === "last" ? seats[seats.length - 1] : seats.find((seat) => seat.where === who) || seats[0]);
    if (src === "js/speech.js") w.BOBO.speech.speak = (text) => { spoken.push(text); return Promise.resolve(true); };
  }
  const doc = w.document;
  const tap = (sel) => {
    const el = doc.querySelector(sel);
    if (!el) throw new Error(`no ${sel}`);
    el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  };
  const api = {
    doc, spoken, tap,
    name: () => doc.querySelector(".picnic").getAttribute("aria-label").replace("點食物餵", ""),
    pic: () => doc.querySelector(".bobo-wrap .pet-art .pet-body > img").getAttribute("src"),
    room: () => (doc.querySelector(".pet-stage").className.match(/room-(?!stage)\w+/) || ["room-home"])[0],
    saved: () => JSON.parse(w.localStorage.getItem(`bobo.rewards.v1.${kid}`)),
    hearts: () => doc.querySelectorAll(".hearts .on").length,
    screen: () => (doc.querySelector("[data-screen]") || { dataset: {} }).dataset.screen,
    mood: () => doc.querySelector(".bobo-wrap .pet-art").dataset.mood,
    // From the home page by way of the place in the picture, and back the same way.
    feed: () => { if (doc.querySelector("[data-screen]").dataset.screen === "home") api.tap(".home-pic"); api.tap(".go-feed"); },
    home: () => { if (doc.querySelector('.top [data-act="back-place"]')) api.tap('.top [data-act="back-place"]'); api.tap('[data-act="home"]'); },
    plate: (id) => doc.querySelector(`.plate[data-id="${id}"]`),
  };
  return api;
}

async function oneTap() {
  const p = phone({ basket: { apple: 2, bun: 1 }, fullness: 1 });
  await sleep(150);
  p.feed();
  check(p.screen() === "nest", "the apple in the place opens the feeding page");
  check(p.doc.querySelectorAll(".plate").length === 8, "all 8 foods have a place");
  check(!p.doc.querySelector(".room-btn, .food-row"), "no room buttons on this page");
  const page = p.doc.querySelector('[data-screen="nest"]');
  const before = p.spoken.length;
  p.tap('.plate[data-id="apple"]');
  check(p.plate("apple").querySelector("b").textContent === "1", "the count goes down at once");
  check(p.spoken[before] === "蘋果", "the food's name is said at once");
  await sleep(480);
  check(!!p.doc.querySelector('.food-bite img[src*="apple"]'), "the friend bites the food that was tapped");
  await sleep(850);
  check(p.hearts() === 2 && p.mood() === "jump", `one more heart and a jump (${p.hearts()}, ${p.mood()})`);
  check(p.spoken[before + 1] === "好好吃。", `then 好好吃 (${p.spoken.slice(before).join("|")})`);
  await sleep(1400);
  check(p.mood() === "happy" && !p.doc.querySelector(".food-bite, .food-fly"), "back to waiting, nothing left over");
  check(page.isConnected, "the page was never drawn again");
  const said = p.spoken.length;
  p.tap('.plate[data-id="mango"]');
  await sleep(100);
  check(p.spoken.length === said && p.plate("mango").classList.contains("shake"), "a food that is gone only shakes");
}

async function quickTaps() {
  const p = phone({ basket: { apple: 3, bun: 2, melon: 1 }, fullness: 0 });
  await sleep(150);
  p.feed();
  const before = p.spoken.length;
  for (const id of ["apple", "bun", "apple", "apple", "apple", "bun"]) { p.tap(`.plate[data-id="${id}"]`); await sleep(40); }
  check(JSON.stringify(p.saved().basket) === JSON.stringify({ melon: 1 }), `five quick taps are all counted and saved, a sixth on an empty plate is not (${JSON.stringify(p.saved().basket)})`);
  check(p.saved().care === 5, "care counts five");
  await sleep(3200);
  check(p.hearts() === 3, "three hearts: full");
  const lines = p.spoken.slice(before);
  check(lines.filter((t) => t === "我吃飽了，這個送你！").length === 1 && !lines.includes("好好吃。"), `吃飽了 is said once, at the end (${lines.join("|")})`);
  p.tap('.plate[data-id="melon"]');
  await sleep(300);
  check(!p.doc.querySelector(".food-earn"), "no button under a finger that is still tapping");
  await sleep(2700);
  const earn = p.doc.querySelector(".food-earn");
  check(!!earn && !!earn.querySelector("svg.ico-say") && !!earn.querySelector("img"), "an empty basket shows 說話練習 → apple");
  p.home();
  p.feed();
  check(p.hearts() === 0 && p.spoken[p.spoken.length - 1] === "我有禮物要送你！" && !!p.doc.querySelector(".gift-box"), "the next visit starts the hearts again, and the gift still waits");
  p.tap(".food-earn");
  await sleep(50);
  check(p.screen() !== "nest" && p.screen() !== "home", `it starts the small tasks (${p.screen()})`);
}

async function leaveMidway() {
  const p = phone({ basket: { apple: 3 }, fullness: 0 });
  await sleep(150);
  p.tap(".pet-stage");
  check(p.screen() === "place" && p.spoken.includes("來我家玩！"), "tapping the picture opens the friend's place");
  p.tap(".go-feed");
  check(p.screen() === "nest", "the apple there opens the page too");
  p.tap('.plate[data-id="apple"]');
  p.tap('.plate[data-id="apple"]');
  await sleep(420);
  p.tap('[data-act="back-place"]');
  check(p.screen() === "place", "the button on top goes back to the place, not to the home page");
  p.home();
  const said = p.spoken.length;
  await sleep(1800);
  check(p.screen() === "home" && p.spoken.length === said, "nothing is said after going home");
  p.feed();
  check(p.hearts() === 2 && p.plate("apple").querySelector("b").textContent === "1", "both foods counted");
  p.tap('.plate[data-id="apple"]');
  await sleep(1300);
  check(p.hearts() === 3, "feeding works again after coming back");
}

// TY, 2026-12-25: 「切換到其他房間餵食，但還是第一個房間的寵物吃」. Every open place, fed once.
const ROOMS = ["yard", "beach", "forest", "snow", "sea", "valley"]; // nobody lives in 城堡 yet
const LIVES = { yard: ["bobo", "小鳥"], beach: ["crab", "水桶蟹"], forest: ["panda", "熊貓寶寶"], snow: ["penguin", "小企鵝"], sea: ["seal", "小海豹"], valley: ["dino", "小恐龍"] };
const NEW = ["crab", "monkey"];
function hatchedAs(ids) {
  return {
    eggs: ids.map((_, i) => `egg-${i + 1}`),
    hatched: ids.map((id, i) => `egg-${i + 1}:${NEW.includes(id) ? "rabbit" : id}`),
    friends: ids.map((id, i) => `egg-${i + 1}:${id}`).filter((row) => NEW.includes(row.split(":")[1])),
  };
}
function family(room, more) {
  return Object.assign({ basket: { apple: 3, bun: 1 }, fullness: 2, coins: 5, room, rooms: [...ROOMS, "fair"] }, hatchedAs(ROOMS.map((r) => LIVES[r][0])), more || {});
}

async function eachRoom(room) {
  const p = phone(family(room), room);
  await sleep(150);
  const at = ROOMS.indexOf(room);
  const [id, name] = LIVES[room] || ["rabbit", "小兔子"];
  if (room === "fair") { p.tap(".home-photos"); p.tap('[data-act="map-go"][data-id="fair"]'); } // nobody lives there: the first friend visits
  const shown = p.doc.querySelector(".stand .pet-body > img").getAttribute("src");
  p.feed();
  check(p.pic().includes(`/${id}-`) && p.pic() === shown && p.name() === name && p.room() === `room-${room}`, `${room}: the one in the home picture eats, in its own place (${p.name()}, ${p.room()})`);
  check(p.doc.querySelectorAll(".pet-stage .pet-art").length === 1, `${room}: nobody else is there`);
  p.tap('.plate[data-id="apple"]');
  await sleep(480);
  check(!!p.doc.querySelector(".bobo-wrap .food-bite") && p.pic().includes(`/${id}-`), `${room}: ${name} bites`);
  await sleep(850);
  const saved = p.saved();
  check(p.mood() === "jump" && p.pic().includes(`/${id}-jump`), `${room}: ${name} jumps`);
  if (at >= 0) check(p.hearts() === 1 && saved.fullness === 2 && JSON.stringify(saved.babyFull) === `{"egg-${at + 1}":1}`, `${room}: only its own hearts change (${saved.fullness}, ${JSON.stringify(saved.babyFull)})`);
  else check(p.hearts() === 3 && saved.fullness === 3 && !Object.keys(saved.babyFull).length, `${room}: the first friend's old hearts go on (${saved.fullness})`);
  check(saved.basket.apple === 2, `${room}: the food comes from the shared basket`);
  p.home();
  check(p.screen() === "home", `${room}: 回家 goes home`);
}

async function together() {
  const egg = phone(family("hatch", { rooms: [], eggs: ["egg-1"], hatched: [], friends: [] }));
  await sleep(150);
  check(egg.room() === "room-home" && !!egg.doc.querySelector(".home-row .shelf-egg") && egg.doc.querySelectorAll(".home-photos .photo").length === 2, "with only an egg the first friend is on the home page");
  // Several live in one place: the one from the picture eats, the others sit beside it.
  const five = ["leopard", "panda", "owl", "bobo"];
  const p = phone(family("forest", Object.assign({ rooms: ["forest", "yard"] }, hatchedAs(five))), "forest");
  await sleep(150);
  p.feed();
  check(p.name() === "小石虎" && p.room() === "room-forest", `森林: the one of the home page eats (${p.name()})`);
  const met = [p.name()];
  for (let i = 0; i < 2; i += 1) { p.tap(".nest-other"); met.push(p.name()); }
  check(new Set(met).size === 3, `a tap on the next one reaches everybody there (${met.join("、")})`);
  check(p.spoken[p.spoken.length - 1] === p.name(), "its name is said");
  p.tap('.plate[data-id="bun"]');
  await sleep(1300);
  check(JSON.stringify(p.saved().babyFull) === '{"egg-3":1}' && p.saved().fullness === 2, `the one that was picked got the heart (${JSON.stringify(p.saved().babyFull)})`);
}

// TY, 2026-12-25: 「吃飽的寵物會送金幣或裝飾品給主人」. Opened for a few pets in turn, so both kinds come.
async function gift(room, n) {
  const at = ROOMS.indexOf(room);
  const key = at >= 0 ? `egg-${at + 1}` : "me";
  const made = { [key]: n };
  const p = phone(family(room, { fullness: 2, babyFull: at >= 0 ? { [key]: 2 } : {}, giftMade: made, giftOpen: made }), room);
  await sleep(150);
  check(!p.doc.querySelector(".feed-gift"), `${room} ${n}: no gift on the photos yet`);
  p.feed();
  p.tap('.plate[data-id="apple"]');
  check(p.saved().giftMade[key] === n + 1, `${room} ${n}: the gift is kept from the third heart on`);
  check(!p.doc.querySelector(".gift-box"), `${room} ${n}: the box waits for the bite`);
  await sleep(1650);
  check(!!p.doc.querySelector(".gift-box") && p.spoken.includes("我吃飽了，這個送你！"), `${room} ${n}: the box comes out`);
  p.home();
  check(!!p.doc.querySelector(".feed-gift") && p.saved().coins === 5, `${room} ${n}: left closed, home shows it on the photos`);
  p.feed();
  check(!!p.doc.querySelector(".gift-box") && p.spoken[p.spoken.length - 1] === "我有禮物要送你！", `${room} ${n}: it still waits on the next visit`);
  p.tap(".gift-box");
  p.tap(".gift-box");
  const after = p.saved();
  check(after.giftOpen[key] === n + 1, `${room} ${n}: two quick taps open it once, saved at once`);
  const thing = (after.furniture || [])[0];
  if (!thing) {
    check(after.coins === 10 && p.spoken[p.spoken.length - 1] === "送你五個金幣！", `${room} ${n}: 5 coins (${after.coins})`);
    await sleep(1650);
  } else {
    await sleep(800);
    const sheet = p.doc.querySelector(".gift-sheet");
    check(!!sheet && !!sheet.querySelector("img.buy-art") && after.coins === 5, `${room} ${n}: a thing, shown big (${thing})`);
    check(/^你拿到.+了！$/.test(p.spoken[p.spoken.length - 1]), `${room} ${n}: its name is said (${p.spoken[p.spoken.length - 1]})`);
    p.tap('[data-act="gift-ok"]');
    check(!p.doc.querySelector(".gift-sheet") && Object.values(after.placed).includes(thing) && !!p.doc.querySelector(".piece"), `${room} ${n}: it stands in the room`);
  }
  check(!p.doc.querySelector(".gift-box") && p.screen() === "nest", `${room} ${n}: the box is gone and the meal can go on`);
  p.home();
  check(!p.doc.querySelector(".feed-gift"), `${room} ${n}: nothing waits any more`);
  return thing ? "thing" : "coins";
}

(async () => {
  await Promise.all([oneTap(), quickTaps(), leaveMidway(), together(), ...["home", ...ROOMS, "fair"].map(eachRoom)]);
  const kinds = await Promise.all([0, 1, 2, 3].map((n) => gift("yard", n)).concat([gift("home", 0), gift("fair", 1)]));
  check(kinds.slice(0, 4).filter((k) => k === "thing").length === 1, `four gifts in a row: one thing, three times coins (${kinds.slice(0, 4).join("、")})`);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.error(err); process.exit(1); });
