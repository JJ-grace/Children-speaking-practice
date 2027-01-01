const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const cap = require("../js/capsule.js");
const places = require("../js/places.js");
const storeApi = require("../js/store.js");
const art = require("../js/furniture-art.js");

function freshStore() {
  const memory = {};
  const box = storeApi.createStore({
    getItem(key) { return memory[key] || null; },
    setItem(key, value) { memory[key] = String(value); },
    removeItem(key) { delete memory[key]; },
  });
  box.ensureProfiles();
  box.setActive(box.addProfile("安安").id);
  return box;
}
const loadAs = (saved) => { const box = freshStore(); box.saveRewards(saved); return box.loadRewards(); };
const rich = () => loadAs({ coins: 100 });

test("the room has 24 pieces across 8 spots, 院子 16 across 6, and each other place 12 across 4", () => {
  const count = (room) => cap.furniture.filter((f) => cap.spotById(f.spot).room === room).length;
  assert.equal(cap.furniture.length, 160);
  assert.equal(count("home"), 24);
  assert.equal(count("yard"), 16);
  for (const room of ["beach", "forest", "snow", "sea", "space", "candy", "fair", "castle", "valley", "market"]) {
    assert.equal(count(room), 12, room);
    assert.equal(cap.spotsIn(room).length, 4, room);
  }
  assert.equal(cap.spotsIn("home").length, 8);
  assert.equal(cap.spotsIn("yard").length, 6);
  const spots = cap.SPOTS.map((spot) => spot.id);
  assert.equal(new Set(spots).size, 54);
  for (const spot of spots) {
    assert.ok(cap.furniture.filter((f) => f.spot === spot).length >= 2, spot);
  }
  const ids = new Set(cap.furniture.map((f) => f.id));
  assert.equal(ids.size, 160);
  for (const f of cap.furniture) {
    assert.ok(f.price > 0 && f.price <= 40 && f.name, f.id);
    assert.ok(cap.spotById(f.spot), f.id);
    if (f.spot === "wall") continue;
    assert.match(art.pic(f.art), new RegExp(`<img class="piece piece-${f.art}" src="img/furniture/${f.art}\\.webp" width="\\d+" height="\\d+"`), f.art);
  }
});

test("every piece has a painted picture in its own shape, and none is left over", () => {
  const dir = path.join(__dirname, "..", "img", "furniture");
  const sold = new Set(cap.furniture.filter((f) => f.spot !== "wall").map((f) => f.art));
  assert.deepEqual([...sold].sort(), art.names.slice().sort());
  assert.deepEqual(fs.readdirSync(dir).sort(), art.names.map((name) => `${name}.webp`).sort());
  for (const name of art.names) {
    // The canvas size stands in the VP8X header of a see-through webp.
    const file = fs.readFileSync(path.join(dir, `${name}.webp`));
    assert.equal(file.toString("latin1", 12, 16), "VP8X", name);
    const [w, h] = [file.readUIntLE(24, 3) + 1, file.readUIntLE(27, 3) + 1];
    assert.equal(Math.max(w, h), 400, name);
    assert.ok(Math.abs(w / h - art.SIZE[name][0] / art.SIZE[name][1]) < 0.03, `${name} ${w}x${h}`);
    assert.ok(file.length < 40000, `${name} ${file.length}`);
  }
});

test("the buttons that lead to the places keep their small line drawings", () => {
  const app = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const used = [...app.match(/const art = \{ yard: [^}]*\}/)[0].matchAll(/: "(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(used.slice().sort(), art.icons.slice().sort());
  for (const name of used) assert.match(art.icon(name), /<svg[^>]*viewBox/, name);
});

test("院子 60 and every other place 80 open like 院子, and each new spot has a place in the stylesheet (TY: 房間要更多間, 再多幾個房間, 院子以外都 80 枚)", () => {
  assert.deepEqual(cap.ROOMS.map((r) => [r.id, r.price]), [["home", 0], ["yard", 60], ["beach", 80], ["forest", 80], ["snow", 80], ["sea", 80], ["space", 80], ["candy", 80], ["fair", 80], ["castle", 80], ["valley", 80], ["market", 80]]);
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "app.css"), "utf8");
  for (const room of ["beach", "forest", "snow", "sea", "space", "candy", "fair", "castle", "valley", "market"]) {
    for (const shape of ["wide", "tall"]) assert.ok(fs.statSync(path.join(__dirname, "..", places.src(room, shape))).size > 5000, `${room} ${shape}`);
    for (const spot of cap.spotsIn(room)) assert.match(css, new RegExp(`\\.room-stage \\.spot-${spot.id}[ ,]`), spot.id);
    let r = loadAs({ coins: 500 });
    const opened = cap.openRoom(r, room);
    assert.equal(opened.did, "opened");
    assert.equal(opened.rewards.coins, 500 - cap.roomById(room).price);
    assert.equal(cap.currentRoom(opened.rewards), room);
    r = opened.rewards;
    const piece = cap.furniture.find((f) => cap.spotById(f.spot).room === room);
    const bought = cap.tapFurniture(r, piece.id);
    assert.equal(bought.did, "bought");
    assert.equal(cap.roomSetup(bought.rewards)[piece.spot].id, piece.id);
    assert.equal(cap.tapFurniture(loadAs({ coins: 500 }), piece.id).did, "shut", "a shut place sells nothing");
  }
  const pets = require("../js/pets.js");
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "audio", "manifest.json"), "utf8")).byText;
  for (const room of ["yard", "beach", "forest", "snow", "sea", "space", "candy", "fair", "castle", "valley", "market"]) {
    for (const kind of ["go", "open", "shut", "shop", "shopShut", "ask"]) {
      const line = pets.roomLine(room, kind);
      assert.ok(line && manifest[line], `${room} ${kind}`);
    }
  }
});

test("every 院子 spot has a place in the stylesheet", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "app.css"), "utf8");
  for (const spot of cap.spotsIn("yard")) {
    assert.match(css, new RegExp(`\\.room-stage \\.spot-${spot.id} \\{`), spot.id);
  }
});

test("wallpapers have a pattern in the stylesheet", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "app.css"), "utf8");
  for (const f of cap.furniture.filter((row) => row.spot === "wall")) {
    assert.match(css, new RegExp(`\\.room-stage\\.${f.art}`), f.art);
  }
});

test("buying spends coins once and puts the piece in its spot", () => {
  const sofa = cap.furniture.find((f) => f.id === "f-sofa");
  const first = cap.tapFurniture(rich(), "f-sofa");
  assert.equal(first.did, "bought");
  assert.equal(first.rewards.coins, 100 - sofa.price);
  assert.deepEqual(first.rewards.furniture, ["f-sofa"]);
  assert.equal(first.rewards.placed[sofa.spot], "f-sofa");
  assert.equal(cap.roomSetup(first.rewards)[sofa.spot].id, "f-sofa");

  const off = cap.tapFurniture(first.rewards, "f-sofa");
  assert.equal(off.did, "removed");
  assert.equal(off.rewards.coins, first.rewards.coins);
  assert.equal(cap.roomSetup(off.rewards)[sofa.spot], undefined);

  const back = cap.tapFurniture(off.rewards, "f-sofa");
  assert.equal(back.did, "placed");
  assert.equal(back.rewards.coins, first.rewards.coins);
});

test("a second piece for the same spot swaps the first one out", () => {
  const a = cap.tapFurniture(rich(), "f-sofa").rewards;
  const b = cap.tapFurniture(a, "f-piano");
  assert.equal(b.did, "bought");
  assert.equal(cap.roomSetup(b.rewards).right.id, "f-piano");
  assert.deepEqual(b.rewards.furniture.sort(), ["f-piano", "f-sofa"]);
});

test("too few coins buys nothing; unknown ids are ignored", () => {
  const poor = loadAs({ coins: 1 });
  const short = cap.tapFurniture(poor, "f-bed");
  assert.equal(short.did, "short");
  assert.equal(short.rewards.coins, 1);
  assert.deepEqual(short.rewards.furniture, []);
  assert.equal(cap.tapFurniture(rich(), "f-nope").did, "unknown");
});

test("the room ignores pieces that were placed but never bought or are in the wrong spot", () => {
  const r = Object.assign(rich(), { furniture: ["f-sofa"], placed: { right: "f-piano", left: "f-sofa" } });
  assert.deepEqual(cap.roomSetup(r), {});
});

test("old saves without furniture still load", () => {
  const r = loadAs({ coins: 5 });
  assert.deepEqual(r.furniture, []);
  assert.deepEqual(r.placed, {});
  const bad = loadAs({ furniture: "x", placed: [1] });
  assert.deepEqual(bad.furniture, []);
  assert.deepEqual(bad.placed, {});
});

test("院子 is shut at first and opens once for 60 coins; the friend moves there", () => {
  const yard = cap.roomById("yard");
  assert.equal(yard.price, 60);
  const start = loadAs({ coins: 100 });
  assert.equal(cap.roomOpen(start, "home"), true);
  assert.equal(cap.roomOpen(start, "yard"), false);
  assert.equal(cap.currentRoom(start), "home");

  const opened = cap.openRoom(start, "yard");
  assert.equal(opened.did, "opened");
  assert.equal(opened.rewards.coins, 40);
  assert.equal(opened.rewards.coinsSpent, 60);
  assert.deepEqual(opened.rewards.rooms, ["yard"]);
  assert.equal(cap.currentRoom(opened.rewards), "yard");

  const again = cap.openRoom(opened.rewards, "yard");
  assert.equal(again.did, "open");
  assert.equal(again.rewards.coins, 40);
  assert.equal(cap.openRoom(start, "attic").did, "unknown");
});

test("too few coins keeps 院子 shut", () => {
  const poor = loadAs({ coins: 59 });
  const tried = cap.openRoom(poor, "yard");
  assert.equal(tried.did, "short");
  assert.equal(tried.short, 1);
  assert.equal(tried.rewards.coins, 59);
  assert.deepEqual(tried.rewards.rooms, []);
});

test("院子 things cannot be bought before 院子 is open", () => {
  const shut = cap.tapFurniture(rich(), "y-swing");
  assert.equal(shut.did, "shut");
  assert.equal(shut.rewards.coins, 100);
  assert.deepEqual(shut.rewards.furniture, []);
});

test("院子 and 房間 keep their own things; switching rooms costs nothing", () => {
  let r = cap.openRoom(loadAs({ coins: 200 }), "yard").rewards;
  r = cap.tapFurniture(r, "y-swing").rewards;
  r = cap.tapFurniture(r, "f-sofa").rewards;
  assert.equal(r.coins, 200 - 60 - 40 - 35);
  const setup = cap.roomSetup(r);
  assert.equal(setup["yard-right"].id, "y-swing");
  assert.equal(setup.right.id, "f-sofa");

  const home = cap.goRoom(r, "home");
  assert.equal(home.did, "moved");
  assert.equal(cap.currentRoom(home.rewards), "home");
  assert.equal(home.rewards.coins, r.coins);
  assert.equal(cap.goRoom(home.rewards, "home").did, "here");
  const back = cap.goRoom(home.rewards, "yard");
  assert.equal(back.did, "moved");
  assert.equal(cap.roomSetup(back.rewards)["yard-right"].id, "y-swing");
});

test("a shut room cannot be entered, and a saved room that is not open shows 房間", () => {
  const r = loadAs({ coins: 5, room: "yard" });
  assert.equal(cap.goRoom(r, "yard").did, "shut");
  assert.equal(cap.currentRoom(r), "home");
  assert.equal(cap.goRoom(r, "attic").did, "unknown");
});

test("old saves without rooms still load, in 房間", () => {
  const r = loadAs({ coins: 5 });
  assert.deepEqual(r.rooms, []);
  assert.equal(r.room, "home");
  const bad = loadAs({ rooms: "yard", room: 3 });
  assert.deepEqual(bad.rooms, []);
  assert.equal(bad.room, "home");
});

test("the new 院子 sentences have HsiaoChen recordings", () => {
  const pets = require("../js/pets.js");
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "audio", "manifest.json"), "utf8")).byText;
  for (const key of ["goYard", "goRoom", "yardOpen", "yardShut", "shopRoom", "shopYard", "shopYardShut", "askBuy", "askOpenRoom"]) {
    const line = pets.lines[key];
    assert.ok(manifest[line], line);
    assert.ok(fs.statSync(path.join(__dirname, "..", manifest[line])).size > 400, line);
  }
});

test("全部的家 changes place, not the feeding page, and the shop can open 院子", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const nest = src.slice(src.indexOf("function renderNest()"), src.indexOf("function moleArt("));
  assert.doesNotMatch(nest, /roomSwitch|go-room/, "feeding keeps to one screen");
  assert.match(src, /data-act="map-go"/);
  assert.match(src, /data-act="open-room"/);
  assert.match(src, /act === "map-go"/);
  assert.match(src, /act === "open-room"/);
});

test("the shop has two levels that look different: folder tabs, then one big picture of the place", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "app.css"), "utf8");
  const shop = src.slice(src.indexOf("function renderShop()"), src.indexOf("// Open 院子 with coins"));
  assert.match(shop, /class="shop-tabs"/);
  assert.match(shop, /class="shop-panel/);
  assert.match(shop, /roomInner\(room\.id\)/, "the place is shown as a picture of itself");
  assert.doesNotMatch(shop, /seg-btn/, "no two rows of the same buttons");
  assert.match(css, /\.shop-tab\.on \{/);
  const tap = src.slice(src.indexOf('act === "shop-tab"'), src.indexOf('act === "open-room"'));
  assert.match(tap, /speech\.speak\(shopLine\(\)\)/, "the friend says where the child is");
});

// TY, 2026-12-25: 「商店佈置的時候 可以房間釘選在螢幕顯示上半嗎 這樣比較能直接看到買東西的影響」
test("布置家 keeps the room in the upper half of the screen while the furniture slides under it", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "app.css"), "utf8");
  const rule = (sel) => (css.match(new RegExp(`\\n${sel.replace(/\./g, "\\.")} \\{([^}]*)\\}`)) || [])[1] || "";
  const pin = rule(".shop-room");
  assert.match(pin, /position: sticky/);
  assert.match(pin, /top: calc\(62px \+ env\(safe-area-inset-top\)\)/, "right under the top bar, notch or not");
  assert.match(pin, /background: var\(--card\)/, "nothing shows through it");
  const z = (block) => Number((block.match(/z-index: (\d+)/) || [])[1] || 0);
  const bar = css.slice(css.indexOf("---------- Top bar stays put"));
  assert.ok(z(pin) > 0 && z(pin) < z(bar.slice(bar.indexOf(".top {"), bar.indexOf(".top::after"))), "over the furniture, under the top bar");
  assert.match(rule(".shop-stage"), /height: clamp\(180px, calc\(50svh - 76px - env\(safe-area-inset-top\)\)/, "it ends at half the screen");
  const shop = src.slice(src.indexOf("function shopRoomStage("), src.indexOf("// Open 院子 with coins"));
  assert.match(shop, /data-swipe="room"/, "a swipe changes place, as on the home screen");
  assert.match(shop, /data-act="room-map"/, "全部的家 is one tap away");
  assert.match(shop, /arrow\(-1, "prev", "‹"\)\}\$\{arrow\(1, "next", "›"\)/);
  assert.match(shop, /class="decor-row" data-row=/);
  const draw = src.slice(src.indexOf("const slid = slidRows(app)"), src.indexOf("hsMount();"));
  assert.ok(draw.indexOf("app.innerHTML") > 0 && draw.indexOf("slideBack(app, slid)") > draw.indexOf("app.innerHTML"), "a row the child slid stays where it was after a tap");
});

test("the shop sells no 點心 and opens on 布置家 (TY, 2026-12-24)", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "audio", "manifest.json"), "utf8")).byText;
  const shop = src.slice(src.indexOf("function renderShop()"), src.indexOf("function buyThing("));
  assert.deepEqual([...shop.matchAll(/\$\{shopTab\("(\w+)"/g)].map((hit) => hit[1]), ["home", "egg"]);
  assert.match(src, /act === "shop"\) \{ S\.route = "shop"; S\.shopTab = "home";/);
  assert.doesNotMatch(src, /buyShop|askBuy\("food"|data-act="buy"/);
  assert.equal(cap.shop, undefined);
  assert.equal(manifest["這裡買點心，給好朋友吃。"], undefined);
  // Feeding stays, with whatever is in the basket, bought or given.
  const nest = src.slice(src.indexOf("function foodPlate("), src.indexOf("function moleArt("));
  assert.match(nest, /data-act="feed"/);
});

// TY, 2026-12-28: one big pet on the home page, nothing to press on the picture; the ＜ ＞ on it are gone.
test("the home picture has no buttons on it: a tap opens the place, the egg, the stamps and the way to the places are in the row under it", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "app.css"), "utf8");
  const home = src.slice(src.indexOf("function renderHome()"), src.indexOf("function renderSession()"));
  const wrap = home.slice(home.indexOf('class="pet-stage-wrap"'), home.indexOf('class="home-row"'));
  assert.equal((wrap.match(/<button/g) || []).length, 1, "only the picture itself");
  assert.match(wrap, /data-act="see-place"/);
  assert.doesNotMatch(src, /roomArrow|roomDots|room-dot|go-room/);
  const row = home.slice(home.indexOf('class="home-row"'), home.indexOf('class="home-learn"'));
  assert.match(row, /shelfEgg\(\)[\s\S]*stampPill\(\)[\s\S]*data-act="room-map"/);
  assert.doesNotMatch(row, /apple/, "feeding is in the place itself (TY, 2026-12-31: 「首頁的餵寵物拿掉」)");
  assert.match(src, /el\.dataset\.swipe\) \{ swipedAt = 0; return; \}/, "in the shop a swipe is not also a tap");
  assert.match(css, /\.shop-stage \{[^}]*touch-action: pan-y/);
});

test("the shop asks once before spending coins: a new piece, or opening 院子", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const tap = src.slice(src.indexOf('act === "decor"'), src.indexOf('act === "shop-tab"'));
  assert.match(tap, /askBuy\("decor"/, "a new piece asks first");
  assert.match(tap, /owned \|\| shut\) tapDecor/, "a piece already bought is put up or away without asking");
  assert.match(src, /askBuy\("room"/, "opening 院子 asks first");
  const yes = tap.slice(tap.indexOf('act === "buy-yes"'));
  assert.match(yes, /tapDecor\(ask\.id\)/);
  const ask = src.slice(src.indexOf("function askBuy("), src.indexOf("function renderBuyAsk("));
  assert.match(ask, /needCoins/, "too few coins says so and shows no question");
  const sheet = src.slice(src.indexOf("function renderBuyAsk("), src.indexOf("function shopRoomPicked("));
  assert.match(sheet, /data-act="buy-yes"/);
  assert.match(sheet, /data-act="buy-no"/);
});

test("買 and 不要 differ by colour and symbol, not only by words", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "app.css"), "utf8");
  const sheet = src.slice(src.indexOf("function renderBuyAsk("), src.indexOf("function shopRoomPicked("));
  assert.match(sheet, /class="buy-yes"[^>]*>\$\{BUY_YES\}/);
  assert.match(sheet, /class="buy-no"[^>]*>\$\{BUY_NO\}/);
  const bg = (cls) => (css.match(new RegExp(`\\.buy-btns \\.${cls} \\{ background: (#[0-9a-f]{6})`)) || [])[1];
  assert.ok(bg("buy-yes") && bg("buy-no") && bg("buy-yes") !== bg("buy-no"));
});

test("全部的家 is three to a row and a shut place shows its price on the picture (fits an iPhone SE)", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "app.css"), "utf8");
  const appJs = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  assert.match(css, /\.place-grid \{[^}]*grid-template-columns: repeat\(3,/);
  assert.match(appJs, /class="lock-price">\$\{icons\.svg\("coin"\)\}\$\{price\}/);
  // The rows share the height of the page, so twelve places never scroll.
  assert.match(css, /\.place-page \{[^}]*position: fixed; inset: 0;/);
  assert.match(css, /\.place-grid \{[^}]*grid-template-rows: repeat\(4, minmax\(0, 1fr\)\)/);
  // Without it the photos are 0 wide in Safari before 26 (TY: 「iPad在選房間時 都看不到圖片 只有字」).
  assert.match(css, /^button \{[^}]*align-items: normal;/m);
});
