(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./house-art.js") : root.BOBO.houseArt);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.houseKinds = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (houseArt) {
  // The other buildings of 拼注音蓋房子 (TY, 2026-12-28: 「可以在原本的增加2」, 換大樓 = 每次蓋的不一樣):
  // a tree house, a cake, a tower under the sea and a rocket. A floor is as big as one of the
  // house (js/house-art.js, 300 x 96), so the page and the rules are the same for all of them.
  // Every kind has its own ending, also when the ten were not all right (css/zy-kinds.css moves it).
  const INK = "#6f5644";
  const svg = (inner, w, h, cls, style) => `<svg class="${cls || ""}" viewBox="0 0 ${w} ${h}"${style ? ` style="${style}"` : ""} aria-hidden="true" focusable="false">${inner}</svg>`;
  const rep = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join("");
  const src = (name) => `img/${name.includes("/") ? name : `zhuyin/${name}`}.webp`;
  const img = (name, cls, style) => `<img class="${cls}" src="${src(name)}" alt="" draggable="false" style="${style}">`;
  // A row of pictures standing on the floor of a room: "name:move:size:up", evenly spread.
  function row(list, x0, x1, foot) {
    const wide = (x1 - x0) / list.length;
    return list.map((one, i) => {
      const [name, move, size, up] = one.split(":");
      const s = Number(size) || 56;
      const x = x0 + wide * (i + 0.5) - s / 2;
      return img(name, `hs-p${move ? ` hs-m-${move}` : ""}`, `left:${x.toFixed(1)}px;top:${(foot - s - (Number(up) || 0)).toFixed(1)}px;width:${s}px;animation-delay:-${(i * 0.7).toFixed(1)}s`);
    }).join("");
  }
  const twinkle = (list, color) => list.map(([x, y, r], i) => `<circle class="hs-bulb" style="animation-delay:-${(i % 7) * 0.4}s" cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`).join("");
  const DOTS = [[44, 22, 2.4], [78, 38, 1.7], [104, 18, 2.6], [134, 30, 1.8], [160, 16, 2.4], [192, 36, 1.7], [220, 20, 2.6], [252, 34, 1.8], [62, 54, 1.6], [240, 56, 1.6]];
  // Round leaves, cream or clouds with one outline around all of them.
  const blob = (balls, fill, light, ink) => `<g fill="${ink || INK}">${balls.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 3.4}"/>`).join("")}</g><g fill="${fill}">${balls.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>${light ? `<g fill="${light}">${balls.map(([x, y, r]) => `<circle cx="${(x - r * 0.22).toFixed(1)}" cy="${(y - r * 0.26).toFixed(1)}" r="${(r * 0.56).toFixed(1)}"/>`).join("")}</g>` : ""}`;
  const petals = (x, y, r, color) => `<g stroke="${INK}" stroke-width="1.6">${rep(5, (i) => `<circle cx="${(x + Math.cos(i * 1.2566 - 1.57) * r).toFixed(1)}" cy="${(y + Math.sin(i * 1.2566 - 1.57) * r).toFixed(1)}" r="${r * 0.74}" fill="${color}"/>`)}</g>${rep(5, (i) => `<circle cx="${(x + Math.cos(i * 1.2566 - 1.57) * r).toFixed(1)}" cy="${(y + Math.sin(i * 1.2566 - 1.57) * r).toFixed(1)}" r="${r * 0.66}" fill="${color}"/>`)}<circle cx="${x}" cy="${y}" r="${r * 0.52}" fill="#ffd64f" stroke="${INK}" stroke-width="1.4"/>`;
  const thing = (name, x, up, size, move, delay) => img(name, `hs-far${move ? ` hs-m-${move}` : ""}`, `left:${x}px;bottom:${up}px;width:${size}px;animation-delay:-${delay || 0}s`);
  const art = (inner, w, h, x, up, wide, move, delay) => `<span class="hs-far${move ? ` hs-m-${move}` : ""}" style="left:${x}px;bottom:${up}px;width:${wide}px;animation-delay:-${delay || 0}s">${svg(inner, w, h)}</span>`;
  const cloud = (x, up, k, d, fill) => `<span class="hs-cloud" style="left:${x}px;bottom:${up}px;width:${110 * k}px;animation-delay:-${d}s">${svg(`<g fill="${fill || "#fff"}"><ellipse cx="55" cy="44" rx="50" ry="17"/><circle cx="38" cy="32" r="19"/><circle cx="68" cy="27" r="24"/></g>`, 110, 62)}</span>`;

  // ---------- 樹屋 ----------
  const LEAF = "#7fbf5f";
  const LEAF2 = "#a3d67c";
  const FLOWERS = ["#ff9fbd", "#fff", "#ffc56b", "#d9b3ff"];
  // What lives in the hollow of each floor: [wall, floor, things, extra].
  const TREE = {
    squirrel: ["#ffe9bd", "#d9a566", ["squirrel:hop:62", "chestnut::52", "pinecone:wobble:50", "squirrel:sway:58"]],
    owl: ["#5a5f9c", "#8b6b52", ["bookshelf::60", "owl:hop:64", "book:wobble:46", "desk-lamp::54"], twinkle(DOTS, "#ffe89a")],
    honey: ["#ffe08a", "#f0b04a", ["beehive:sway:62", "bee:flutter:44:16", "honey:jelly:58", "bee:flutter:40:22"]],
    bear: ["#cfe0f7", "#b98a63", ["bed::64", "bear:wobble:64", "alarm-clock:rock:44", "slippers::44"]],
    tea: ["#ffdfe6", "#e0a07a", ["rabbit:hop:60", "teapot:jelly:54", "cake::52", "rabbit:sway:56"]],
    moss: ["#d6efd0", "#7db868", ["mushroom::60", "hedgehog:waddle:56", "snail:scuttle:50", "ladybug:hop:46"]],
    nest: ["#dff2fb", "#a9c77a", ["bird-nest::62", "sparrow:hop:54", "cherry-blossom:sway:58", "bird:hop:54"]],
    swing: ["#e8f3c4", "#8fbf66", ["swing::66", "monkey:swing:58", "banana:hop:44", "parrot:swing:60"]],
    camp: ["#3f4a80", "#6d8a58", ["tent::66", "campfire:puff:54", "fox:wobble:58", "raccoon:hop:58"], twinkle(DOTS, "#fff")],
    music: ["#ffe2c4", "#c98f63", ["frog:hop:58", "drum:hop:52", "violin:rock:54", "mouse:stomp:56"]],
    koala: ["#dcebd0", "#9a7a56", ["koala:sway:62", "leaf:sway:46", "koala:sway:56", "deer:hop:62"]],
  };
  function treeRoom(id, index) {
    const [wall, floor, things, extra] = TREE[id];
    const bark = `<path d="M8 -3Q-4 24 6 48T2 100H298Q290 74 296 48T292 -3Z" fill="#b9855a" stroke="${INK}" stroke-width="4"/><path d="M15 6q-6 20 0 40t-2 46M285 8q7 18 0 38t3 44M22 60q-4 14 0 30M279 4q-3 12 0 22" fill="none" stroke="#94643f" stroke-width="3" stroke-linecap="round"/>`;
    const hole = `<rect x="27" y="7" width="246" height="84" rx="34" fill="${wall}"/><g clip-path="url(#hk-hole)">${extra || ""}<rect x="20" y="80" width="260" height="20" fill="${floor}"/></g>`;
    const rim = `<rect x="27" y="7" width="246" height="84" rx="34" fill="none" stroke="#e0b184" stroke-width="9"/><rect x="31.5" y="11.5" width="237" height="75" rx="30" fill="none" stroke="${INK}" stroke-width="3"/><rect x="22.5" y="2.5" width="255" height="93" rx="38" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
    return `<span class="hk-out">${branch(index)}</span>${svg(`<defs><clipPath id="hk-hole"><rect x="27" y="7" width="246" height="84" rx="34"/></clipPath></defs>${bark}${hole}`, 300, 96, "hk-bg")}<span class="hk-in">${row(things, 36, 264, 84)}</span>${svg(rim, 300, 96, "hk-bg")}`;
  }
  // A branch on each side in turn, with leaves and something hanging from it.
  function branch(index) {
    const left = index % 2 === 0;
    const hang = [
      `<path d="M52 62v26" stroke="${INK}" stroke-width="3"/><path d="M34 92l18-14 18 14v28H34Z" fill="#ffd873" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="52" cy="103" r="8" fill="#6f5644"/><path d="M28 94l24-19 24 19" fill="none" stroke="#e2725b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<path d="M36 60v44M76 60v44" stroke="${INK}" stroke-width="3"/><rect x="28" y="102" width="56" height="9" rx="4" fill="#e2a65f" stroke="${INK}" stroke-width="3"/>`,
      `<path d="M52 62v18" stroke="${INK}" stroke-width="3"/><circle class="hs-bulb" cx="52" cy="96" r="24" fill="#ffe89a" fill-opacity=".45"/><rect x="40" y="80" width="24" height="32" rx="9" fill="#ffd64f" stroke="${INK}" stroke-width="3"/><path d="M38 82h28M38 110h28" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
      rep(3, (i) => `<path d="M${30 + i * 24} 60v${20 + (i % 2) * 14}" stroke="${INK}" stroke-width="2.4"/><circle cx="${30 + i * 24}" cy="${88 + (i % 2) * 14}" r="10" fill="${["#e84f4f", "#ffb03b", "#e84f4f"][i]}" stroke="${INK}" stroke-width="2.6"/>`),
    ][Math.floor(index / 2 + (left ? 0 : 1)) % 4];
    const inner = `<path d="M178 74Q120 40 40 58" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M180 74Q120 40 40 58" fill="none" stroke="#b9855a" stroke-width="15" stroke-linecap="round"/><g class="hk-hang">${hang}</g>${blob([[30, 44, 21], [58, 28, 25], [90, 34, 20], [16, 60, 13]], LEAF, LEAF2)}${petals(44, 34, 6.5, FLOWERS[index % 4])}${petals(80, 26, 5.5, FLOWERS[(index + 1) % 4])}`;
    return svg(inner, 180, 124, "hk-branch", left ? "left:-158px" : "right:-158px;transform:scaleX(-1)");
  }
  const treeRoof = () => svg(`${blob([[52, 84, 34], [98, 56, 42], [156, 40, 44], [214, 38, 46], [274, 54, 42], [326, 84, 34], [120, 92, 34], [190, 88, 40], [260, 92, 34]], LEAF, LEAF2)}${petals(82, 72, 8, "#ff9fbd")}${petals(150, 96, 8, "#fff")}${petals(232, 70, 8, "#ffc56b")}${petals(302, 84, 8, "#ff9fbd")}`, 378, 128, "hk-roof hk-tree-roof");
  function treeCrown() {
    const balls = [[70, 214, 52], [128, 146, 62], [204, 92, 68], [300, 66, 72], [396, 92, 68], [472, 146, 62], [530, 214, 52], [150, 224, 56], [234, 178, 70], [366, 178, 70], [450, 224, 56], [300, 170, 74], [300, 236, 50]];
    const blooms = [[70, 200], [120, 126], [196, 76], [262, 130], [340, 60], [408, 104], [486, 146], [534, 216], [150, 220], [228, 200], [310, 196], [384, 200], [452, 226], [170, 160], [430, 60 + 110], [300, 116], [104, 246], [494, 246]];
    return svg(`${blob(balls, LEAF, LEAF2)}${blooms.map(([x, y], i) => petals(x, y, 12, FLOWERS[i % 4])).join("")}${[[96, 176], [250, 90], [360, 140], [450, 118], [206, 142], [512, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#e84f4f" stroke="${INK}" stroke-width="3"/><path d="M${x} ${y - 12}q2-9 10-10" stroke="${INK}" stroke-width="3" fill="none"/><circle cx="${x - 4}" cy="${y - 4}" r="3" fill="#fff" fill-opacity=".8"/>`).join("")}`, 600, 290, "hk-roof hk-tree-crown");
  }
  const treeBase = () => `<span class="hk-roots">${svg(`<path d="M106 0Q104 34 30 50Q4 56 2 66H498Q496 56 470 50Q396 34 394 0Z" fill="#b9855a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M130 10q-4 26-50 42M170 14q0 24-20 42M370 10q4 26 50 42M330 14q0 24 20 42" fill="none" stroke="#94643f" stroke-width="4" stroke-linecap="round"/><path d="M218 64V34a32 30 0 0 1 64 0v30Z" fill="#e2a65f" stroke="${INK}" stroke-width="4"/><path d="M250 6v58" stroke="${INK}" stroke-width="2.4"/><circle cx="268" cy="38" r="4" fill="#ffd64f" stroke="${INK}" stroke-width="2"/>`, 500, 68)}</span>`;
  const treeAround = () => [
    cloud(-190, 420, 1.1, 1), cloud(380, 330, 1, 5), cloud(-300, 690, 1.2, 3), cloud(440, 760, 1.2, 8), cloud(-260, 1010, 1.1, 6), cloud(430, 1080, 1, 2),
    thing("mushroom", -128, 16, 72), thing("rabbit", 352, 14, 76, "hop", 0.6), thing("deer", 440, 20, 120, "hop"), thing("hedgehog", -218, 10, 74, "waddle"), thing("bushes", -300, 14, 90, "sway"),
    thing("butterfly", -140, 330, 54, "flutter"), thing("hummingbird", 452, 470, 78, "bob", 0.5), thing("hot-air-balloon", -300, 480, 104, "bob", 1), thing("kite", 470, 900, 90, "sway"), thing("moon", -290, 1130, 100, "rock"),
  ].join("");
  // Lights in the leaves at the end: more of them the higher the tree is.
  function fireflies(floors) {
    const n = 8 + floors * 4;
    return `<span class="hk-glow">${rep(n, (i) => { const side = i % 2 ? 1 : -1; const x = side * (168 + ((i * 97) % 260)); const y = 50 + ((i * 151) % (120 + floors * 100)); return `<i class="hs-bulb" style="left:${x}px;bottom:${y}px;animation-delay:-${((i * 0.37) % 2.1).toFixed(2)}s"></i>`; })}</span>`;
  }

  // ---------- 蛋糕 ----------
  // [cake, top cream, things beside the window, who lives there, pattern].
  const CAKE = {
    strawberry: ["#ffb3c7", "#fff6f0", "strawberry", "rabbit", "dot"],
    chocolate: ["#a8714c", "#6b4027", "chocolate", "bear", "dot"],
    lemon: ["#ffe57a", "#fffdf0", "lemon", "chick", "line"],
    mint: ["#a6e3cb", "#7a4d33", "mint", "koala", "chip"],
    orange: ["#ffc07a", "#fff3dc", "orange", "fox", "line"],
    grape: ["#cdb2f0", "#fff", "grapes", "mouse", "dot"],
    melon: ["#ff8f86", "#6fbf6a", "watermelon", "frog", "seed"],
    honey: ["#ffd98f", "#eb9d2b", "honey", "bee", "comb"],
    cookie: ["#f6dfb8", "#8b5a3a", "cookie", "dog", "chip"],
    donut: ["#fff1f5", "#ff9fc0", "donut", "cat", "candy"],
    cloud: ["#bfe0fb", "#ffc2dc", "cotton-candy", "elephant", "dot"],
    kiwi: ["#cbe58b", "#fffbe8", "kiwi-fruit", "monkey", "seed"],
  };
  const CAKE_W = (index) => (index < 3 ? 300 : index < 6 ? 270 : 240);
  const CANDY = ["#ff7f9f", "#ffd24f", "#6fc3f0", "#8fd06f", "#b48cf0"];
  const drip = (w, color) => {
    const n = Math.round(w / 30);
    const step = w / n;
    return `<path d="M0 -2H${w}V14${rep(n, (i) => { const x = w - i * step; const deep = [16, 28, 12, 22, 32, 14][i % 6]; return `V${10 + deep}A${step / 2} ${step / 2} 0 0 1 ${(x - step).toFixed(1)} ${10 + deep}V14`; })}Z" fill="${color}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
  };
  function cakeRoom(id, index) {
    const [cake, cream, food, who, look] = CAKE[id];
    const w = CAKE_W(index);
    const spots = rep(16, (i) => {
      const x = 16 + ((i * 53) % (w - 32));
      const y = 44 + ((i * 29) % 38);
      if (look === "line") return `<path d="M${x} ${y}v12" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>`;
      if (look === "chip") return `<path d="M${x} ${y}l5 3-2 6-6-1Z" fill="#6b4027"/>`;
      if (look === "seed") return `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="4.4" fill="#5a4030"/>`;
      if (look === "comb") return `<path d="M${x} ${y}l6 3.5v7l-6 3.5-6-3.5v-7Z" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.4"/>`;
      if (look === "candy") return `<rect x="${x}" y="${y}" width="10" height="4.5" rx="2.2" fill="${CANDY[i % 5]}" transform="rotate(${i * 47} ${x} ${y})"/>`;
      return `<circle cx="${x}" cy="${y}" r="3.4" fill="#fff" fill-opacity=".7"/>`;
    });
    const beads = rep(Math.floor(w / 20), (i) => `<circle cx="${(i + 0.5) * (w / Math.floor(w / 20))}" cy="93" r="${w / Math.floor(w / 20) / 2}" fill="#fffaf2" stroke="${INK}" stroke-width="2.2"/>`);
    const mid = w / 2;
    const face = `<rect x="2" y="-4" width="${w - 4}" height="104" rx="6" fill="${cake}" stroke="${INK}" stroke-width="4"/><rect x="4" y="54" width="${w - 8}" height="7" fill="#fff" fill-opacity=".45"/>${spots}`;
    const front = `<circle cx="${mid}" cy="56" r="33" fill="none" stroke="#fffaf2" stroke-width="9"/><circle cx="${mid}" cy="56" r="37.5" fill="none" stroke="${INK}" stroke-width="2.4"/><circle cx="${mid}" cy="56" r="28.5" fill="none" stroke="${INK}" stroke-width="2.4"/>`;
    const side = 54;
    const at = (x, k) => img(food, `hs-p hs-m-${["sway", "hop"][k % 2]}`, `left:${x}px;top:36px;width:${side}px;animation-delay:-${k * 0.6}s`);
    const gap = (mid - 38 - 8) / 2;
    return `${ledge(index)}${svg(`${face}${beads}${drip(w, cream)}<circle cx="${mid}" cy="56" r="33" fill="#fff4d6"/>`, w, 96, "hk-bg")}<span class="hk-in">${at(gap - side / 2 + 8, 0)}${at(mid + 38 + gap - side / 2, 1)}</span><span class="hk-peep" style="left:${mid - 29}px">${img(who, "hs-p hs-m-hop", "left:3px;top:5px;width:52px")}</span>${svg(front, w, 96, "hk-bg")}`;
  }
  // Strawberries and cream on the step where the cake gets narrower.
  function ledge(index) {
    if (index !== 3 && index !== 6) return "";
    const w = CAKE_W(index);
    const under = CAKE_W(index - 1);
    const one = (x) => `<circle cx="${x}" cy="88" r="11" fill="#fffaf2" stroke="${INK}" stroke-width="2.4"/><path d="M${x - 9} 74q9-11 18 0q1 12-9 17q-10-5-9-17Z" fill="#ef4f5f" stroke="${INK}" stroke-width="2.2"/><path d="M${x - 6} 70l6 4 6-4" stroke="#5fae5a" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    const pad = (under - w) / 2;
    return svg(`${one(pad / 2)}${one(under - pad / 2)}`, under, 100, "hk-ledge", `left:${-pad}px;width:${under}px`);
  }
  const candle = (x, y, i, h) => `<rect x="${x - 5}" y="${y - h}" width="10" height="${h}" rx="2.5" fill="${CANDY[i % 5]}" stroke="${INK}" stroke-width="2.2"/><path d="M${x - 5} ${y - h * 0.62}l10-6M${x - 5} ${y - h * 0.26}l10-6" stroke="#fff" stroke-width="2.6"/><circle class="hs-bulb" style="animation-delay:-${i * 0.3}s" cx="${x}" cy="${y - h - 13}" r="15" fill="#ffe27a" fill-opacity=".5"/><path class="hk-flame" style="animation-delay:-${i * 0.23}s" d="M${x} ${y - h - 24}q9 12 5 18q-5 6-10 0q-4-6 5-18Z" fill="#ffb52e" stroke="${INK}" stroke-width="1.8"/><circle cx="${x}" cy="${y - h - 7}" r="2.6" fill="#fff3b0"/>`;
  // Cream on the top, with a candle for each floor once the cake is finished.
  function cakeRoof(floors, wide) {
    const w = wide || 300;
    const lit = Math.max(0, Math.min(10, Number(floors) || 0));
    const spots = [];
    for (let i = 0; i < lit; i += 1) spots.push(w / 2 + (i % 2 ? 1 : -1) * (56 + Math.floor(i / 2) * ((w / 2 - 66) / 4)));
    const n = Math.round(w / 34);
    const swirl = rep(n, (i) => { const x = 17 + i * ((w - 34) / (n - 1)); return `<path d="M${x - 19} 100q-3-15 9-18q-2-11 10-15q12 4 10 15q12 3 9 18Z" fill="#fffaf2" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${x - 9} 84q9 5 18 0" stroke="#ead9c4" stroke-width="2.6" fill="none"/>`; });
    const cherry = lit ? "" : `<circle cx="${w / 2 - 62}" cy="56" r="15" fill="#e8394d" stroke="${INK}" stroke-width="2.8"/><path d="M${w / 2 - 62} 42q4-18 20-22" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${w / 2 - 67}" cy="51" r="4" fill="#fff" fill-opacity=".85"/><circle cx="${w / 2 + 62}" cy="56" r="15" fill="#e8394d" stroke="${INK}" stroke-width="2.8"/><path d="M${w / 2 + 62} 42q-4-18-20-22" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${w / 2 + 57}" cy="51" r="4" fill="#fff" fill-opacity=".85"/>`;
    return svg(`${spots.map((x, i) => candle(x, 82, i, 38)).join("")}${cherry}${swirl}`, w, 102, "hk-roof hk-cake-roof", `width:${w}px`);
  }
  // Ten floors: one more little rainbow cake, a star and all ten candles.
  function cakeCrown() {
    const bow = ["#ff9fb0", "#ffd08a", "#fff0a0", "#b7e6a0", "#a5d8f7", "#d3b8f5"];
    const lights = [[-103, 176], [-82, 176], [103, 176], [82, 176], [-61, 176], [61, 176], [-58, 82], [-42, 82], [42, 82], [58, 82]].map(([x, y], i) => candle(150 + x, y, i, 40)).join("");
    const cream = (from, to, y, n) => rep(n, (i) => { const x = from + i * ((to - from) / (n - 1)); return `<path d="M${x - 17} ${y}q-3-14 8-17q-2-10 9-14q11 4 9 14q11 3 8 17Z" fill="#fffaf2" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`; });
    return svg(`${lights}<rect x="78" y="92" width="144" height="92" rx="5" fill="#fff" stroke="${INK}" stroke-width="4"/>${bow.map((c, i) => `<rect x="80" y="${100 + i * 13}" width="140" height="13.5" fill="${c}"/>`).join("")}<path d="M150 112l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3Z" fill="#ffd64f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${cream(90, 210, 98, 5)}${cream(47, 253, 192, 8)}`, 300, 196, "hk-roof hk-cake-crown");
  }
  const cakeBase = () => svg(`<path d="M150 22h120l16 48H134Z" fill="#ffd9e4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M4 6h412q-6 24-60 24H64Q10 30 4 6Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M22 14h376" stroke="#ffb3c7" stroke-width="5" stroke-linecap="round"/>`, 420, 70, "hk-stand");
  const cakeAround = () => [
    cloud(-190, 420, 1.1, 1, "#ffe0ec"), cloud(370, 330, 1, 5, "#e4e9ff"), cloud(-300, 690, 1.2, 3, "#ffe0ec"), cloud(420, 760, 1.2, 8, "#ffe0ec"), cloud(-270, 1010, 1.1, 6, "#e4e9ff"), cloud(410, 1080, 1, 2, "#ffe0ec"),
    thing("teapot", -260, 40, 96, "jelly"), thing("macaron", 470, 40, 96, "wobble"),
    thing("balloons", -170, 470, 110, "bob"), thing("balloons", 370, 560, 110, "bob", 1), thing("candy", -250, 800, 80, "rock"), thing("popsicle", 400, 930, 84, "sway"), thing("moon", -290, 1130, 100, "rock"),
  ].join("");
  // Friends who come for the cake once it is finished.
  const cakeFriends = (floors) => [["pets/rabbit-jump", -146, 88], ["pets/dog-jump", 358, 88], ["pets/panda-jump", -232, 84], ["pets/cat-jump", 446, 84], ["pets/dino-jump", -316, 88], ["pets/penguin-jump", 530, 84]]
    .slice(0, floors < 4 ? 2 : 6).map(([name, x, size], i) => thing(name, x, 30, size, "hop", i * 0.4)).join("");
  const cloth = () => svg(`${rep(30, (i) => `<rect x="${i * 20}" y="0" width="20" height="60" fill="${i % 2 ? "#fff" : "#ff9fb4"}"/>`)}<g fill="#ff7f9c">${rep(15, (i) => `<rect x="${i * 40}" y="20" width="20" height="20"/>`)}</g><g fill="#ffc3d0">${rep(15, (i) => `<rect x="${i * 40 + 20}" y="20" width="20" height="20"/>`)}</g><path d="M0 1.5H600" stroke="${INK}" stroke-width="3"/>`, 600, 60);

  // ---------- 海底 ----------
  // [frame, water, things, night?]
  const SEA = {
    pearl: ["#f7a6b8", "#d9f1fa", ["shell:hop:56", "pearl:bob:58", "clam::56", "starfish:rock:54"]],
    band: ["#ffc66b", "#bfe8f5", ["octopus:bob:62", "drum:hop:52", "trumpet:rock:54", "octopus:hop:56"]],
    crab: ["#ff9b7a", "#fff0c9", ["crab:scuttle:58", "sandcastle::60", "bucket:wobble:46", "crab:scuttle:50"]],
    glow: ["#9f8fe0", "#2f3f7c", ["jellyfish:bob:58", "jellyfish:bob:50:12", "jellyfish:bob:62", "jellyfish:bob:48:10"]],
    treasure: ["#e8b45a", "#8fd3e8", ["treasure:jelly:62", "gold-coin:spin:42:14", "anchor:rock:54", "tropical-fish:swim:50:10"]],
    mermaid: ["#7fd6c2", "#e3f6fb", ["mermaid:sway:64", "mirror:wobble:50", "crown:hop:46", "seahorse:bob:58"]],
    school: ["#8fc7f0", "#fff7da", ["blackboard::62", "goldfish:swim:50:4", "pufferfish:bob:50:4", "book:wobble:44"]],
    party: ["#f7a6d0", "#ffe9f2", ["lobster:hop:60", "cake::54", "shrimp:rock:52", "gift:hop:50"]],
    sleep: ["#8c9be6", "#465799", ["bed::62", "squid:bob:54", "moon:rock:48:10", "pufferfish:jelly:52"], true],
    seals: ["#7ec8ea", "#d6f1fb", ["pets/seal-happy:wobble:62", "rubber-ball:hop:44:12", "pets/seal-jump:hop:62", "swim-ring:rock:48"]],
    ice: ["#b9dcf2", "#e9f7ff", ["pets/penguin-happy:waddle:58", "iceberg::58", "pets/penguin-jump:hop:58", "fish:swim:46:8"]],
  };
  const bubbles = (n, d) => rep(n, (i) => `<circle class="hs-bubble" style="animation-delay:-${(i * 0.7 + (d || 0)).toFixed(1)}s" cx="${40 + i * (220 / n)}" cy="84" r="${3 + (i % 3) * 1.4}" fill="#fff" fill-opacity=".6"/>`);
  function seaRoom(id, index) {
    const [frame, water, things, dark] = SEA[id];
    const shellRow = rep(2, (k) => `<circle cx="${k ? 283 : 17}" cy="48" r="6" fill="#fff6d8" stroke="${INK}" stroke-width="2.2"/>`);
    return `<span class="hk-out">${reef(index)}</span>${svg(`<defs><clipPath id="hk-pod"><rect x="29" y="8" width="242" height="80" rx="36"/></clipPath></defs><rect x="60" y="-6" width="180" height="108" fill="#e9d9b8" stroke="${INK}" stroke-width="3"/><rect x="2" y="1" width="296" height="94" rx="46" fill="${frame}" stroke="${INK}" stroke-width="4"/><path d="M46 7H250" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/><rect x="29" y="8" width="242" height="80" rx="36" fill="${water}"/><g clip-path="url(#hk-pod)">${id === "glow" || dark ? twinkle(DOTS, "#bfe9ff") : ""}<path d="M0 78q40-10 90-2t110 0 100-3V100H0Z" fill="#f4dca4" stroke="${INK}" stroke-width="2"/>${bubbles(7, index * 0.4)}</g>${shellRow}`, 300, 96, "hk-bg")}<span class="hk-in">${row(things, 38, 262, 83)}</span>${svg(`<rect x="29" y="8" width="242" height="80" rx="36" fill="none" stroke="${INK}" stroke-width="3.4"/><path d="M48 30q8-12 24-13" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="6" stroke-linecap="round"/>`, 300, 96, "hk-bg")}`;
  }
  const coral = (x, y, k, color) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0V-46M0 -18Q-22 -22 -22 -44M0 -26Q20 -30 20 -54M-22 -34Q-34 -38 -34 -50M20 -40Q32 -44 32 -58" stroke="${INK}" stroke-width="17"/><path d="M0 0V-46M0 -18Q-22 -22 -22 -44M0 -26Q20 -30 20 -54M-22 -34Q-34 -38 -34 -50M20 -40Q32 -44 32 -58" stroke="${color}" stroke-width="11"/></g>`;
  // Corals growing on the outside of the tower, left and right in turn.
  function reef(index) {
    const left = index % 2 === 0;
    const color = ["#ff8f9f", "#ffb35c", "#b48cf0", "#6fd0b5", "#ff9fd0"][index % 5];
    return svg(`<g transform="translate(66 78) rotate(-62)">${coral(0, 0, 1.1, color)}</g><g transform="translate(70 96) rotate(-96)">${coral(0, 0, 0.62, ["#ffe07a", "#ff8f9f", "#6fd0b5"][index % 3])}</g>`, 80, 120, "hk-reef", left ? "left:-62px" : "right:-62px;transform:scaleX(-1)");
  }
  const scallop = (w, h) => {
    const mid = w / 2;
    const n = 7;
    const pts = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - (i / n) * Math.PI; return [mid + Math.cos(a) * mid * 0.94, h - 16 - Math.sin(a) * (h - 34)]; });
    const lobes = pts.slice(1).map(([x, y], i) => { const [px, py] = pts[i]; const r = Math.hypot(x - px, y - py) / 1.75; return `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`; }).join("");
    return `<path d="M${mid - 34} ${h - 4}L${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}${lobes}L${mid + 34} ${h - 4}Z" fill="#ff9fb8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${pts.slice(1, -1).map(([x, y]) => `<path d="M${mid} ${h - 8}L${(mid + (x - mid) * 0.93).toFixed(1)} ${(h - 8 + (y - h + 8) * 0.93).toFixed(1)}" stroke="#e87a99" stroke-width="4" stroke-linecap="round"/>`).join("")}`;
  };
  const seaRoof = () => svg(`${scallop(320, 100)}<rect x="96" y="88" width="128" height="14" rx="7" fill="#ffd873" stroke="${INK}" stroke-width="3.4"/>`, 320, 104, "hk-roof hk-sea-roof");
  const seaCrown = () => svg(`${blob([[40, 196, 17], [74, 202, 15], [108, 198, 18], [142, 203, 15], [180, 200, 18], [218, 203, 15], [252, 198, 18], [286, 202, 15], [320, 196, 17]], "#fff", "#d8f1fb", "#7fc4e4")}<g transform="translate(20 0)">${scallop(320, 190)}</g><circle cx="180" cy="152" r="30" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="170" cy="142" r="9" fill="#ffe3ee"/>${rep(6, (i) => `<path class="hs-bulb" style="animation-delay:-${i * 0.3}s" d="M${[30, 76, 128, 232, 284, 330][i]} ${[64, 22, -2, -2, 22, 64][i]}l5 11 11 5-11 5-5 11-5-11-11-5 11-5Z" fill="#fff3b0" stroke="${INK}" stroke-width="2"/>`)}`, 360, 216, "hk-roof hk-sea-crown");
  const weed = (x, h, color, d) => `<path class="hs-weed" style="animation-delay:-${d}s" d="M${x} 300q-22-${h / 5} 0-${h / 3}t0-${h / 3} 0-${h / 3}" fill="none" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path class="hs-weed" style="animation-delay:-${d}s" d="M${x} 300q-22-${h / 5} 0-${h / 3}t0-${h / 3} 0-${h / 3}" fill="none" stroke="${color}" stroke-width="13" stroke-linecap="round"/>`;
  const whale = () => `<path d="M8 74Q8 22 84 20Q150 20 176 58Q196 60 204 34Q184 30 182 14Q202 10 212 26Q220 8 242 12Q240 32 220 38Q216 92 168 106Q120 124 62 116Q10 108 8 74Z" fill="#6fa8e0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M12 84Q60 106 130 96Q120 118 62 116Q16 108 12 84Z" fill="#e6f3fb" stroke="${INK}" stroke-width="3"/><circle cx="52" cy="62" r="6" fill="#4a3a2e"/><circle cx="54" cy="60" r="2" fill="#fff"/><circle cx="38" cy="74" r="6" fill="#ff9fb8" fill-opacity=".7"/><path d="M104 92q18 20 38 14q-6-18-20-20Z" fill="#5a93cc" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`;
  const turtle = () => `<path d="M40 74Q14 96 24 108Q46 108 62 86M112 80Q122 108 142 104Q144 88 128 72" fill="#9ed28a" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M128 48Q158 28 170 46Q174 66 138 70Z" fill="#9ed28a" stroke="${INK}" stroke-width="3.4"/><circle cx="156" cy="46" r="3.6" fill="#4a3a2e"/><path d="M22 72Q24 20 82 18Q138 20 142 70Q84 92 22 72Z" fill="#5fae7a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M60 38l22-10 22 10v20l-22 10-22-10ZM60 38L36 46M104 38l24 8M60 58L42 74M104 58l16 14M82 68v14M82 28V18" fill="none" stroke="#3f8a5a" stroke-width="3.4"/>`;
  const shoal = (color, n) => rep(n, (i) => { const x = 20 + (i % 4) * 44 + (Math.floor(i / 4) % 2) * 20; const y = 18 + Math.floor(i / 4) * 30; return `<path d="M${x} ${y}q14-13 28 0l10-8v16l-10-8q-14 13-28 0Z" fill="${color}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="${x + 7}" cy="${y - 1}" r="1.8" fill="#4a3a2e"/>`; });
  const rainbow = () => ["#ff8f8f", "#ffc36b", "#fff08a", "#9fe08a", "#8fcff5", "#c3a5f0"].map((c, i) => `<path d="M${14 + i * 13} 320A${306 - i * 13} ${300 - i * 13} 0 0 1 ${626 - i * 13} 320" fill="none" stroke="${c}" stroke-width="13.5"/>`).join("");
  const seaAround = () => [
    `<span class="hs-far" style="left:-300px;bottom:14px;width:230px">${svg(`${weed(60, 230, "#5fbf8a", 0)}${weed(110, 160, "#8fd06f", 0.6)}${weed(20, 130, "#4fae9a", 1)}${coral(210, 298, 1.9, "#ff8f9f")}${coral(276, 298, 1.1, "#ffc36b")}`, 300, 300)}</span>`,
    `<span class="hs-far" style="left:372px;bottom:14px;width:230px">${svg(`${coral(60, 298, 1.5, "#b48cf0")}${weed(150, 250, "#5fbf8a", 0.4)}${weed(200, 170, "#8fd06f", 1.2)}${coral(270, 298, 2, "#ff9fd0")}`, 300, 300)}</span>`,
    thing("starfish", 306, 10, 58),
    art(shoal("#ffb35c", 7), 190, 80, -262, 380, 150, "swim"), art(shoal("#ff8fae", 7), 190, 80, 390, 300, 150, "swim", 2),
    thing("jellyfish", 385, 440, 96, "bob"), art(turtle(), 176, 116, -290, 520, 170, "swim", 1), art(whale(), 250, 130, 366, 610, 270, "swim", 0.5),
    thing("seahorse", -180, 700, 78, "bob"), art(shoal("#ffe07a", 11), 190, 110, -290, 830, 170, "swim", 3), thing("tropical-fish", 400, 850, 84, "swim"),
  ].join("");
  // Lights in the dark water at the end: jellyfish and shining bubbles.
  function seaLights(floors) {
    const glow = (x, up, size, d) => `<span class="hk-jelly" style="left:${x + 150 - size / 2}px;bottom:${up}px;width:${size}px;height:${size}px">${img("jellyfish", "hs-m-bob", `width:100%;animation-delay:-${d}s`)}</span>`;
    const spots = [[-215, 330], [225, 300], [-230, 560], [235, 520], [-240, 860], [240, 800]].slice(0, floors < 4 ? 2 : floors < 7 ? 4 : 6);
    return `${spots.map(([x, up], i) => glow(x, up, 92, i * 0.5)).join("")}<span class="hk-glow blue">${rep(10 + floors * 4, (i) => `<i class="hs-bulb" style="left:${(i % 2 ? 1 : -1) * (164 + ((i * 97) % 250))}px;bottom:${60 + ((i * 151) % (140 + floors * 100))}px;animation-delay:-${((i * 0.37) % 2.1).toFixed(2)}s"></i>`)}</span>`;
  }
  // The top of the sea, seen when the tower comes out of it.
  const seaSurface = () => `<div class="hk-air">${svg(rainbow(), 640, 330, "hk-rainbow")}${cloud(-400, 250, 1.1, 1)}${thing("sun", 320, 250, 120, "twirl")}${thing("swallow", -290, 190, 84, "bob")}${thing("dolphin", -330, -16, 150, "launch")}${thing("whale", 200, -26, 190, "bob")}<span class="hk-waves">${svg(`<path d="M0 26${rep(30, () => "q20-22 40 0t40 0")}V44H0Z" fill="#8fd6f2"/><path d="M0 26${rep(30, () => "q20-22 40 0t40 0")}" fill="none" stroke="#fff" stroke-width="7"/>`, 2400, 44)}</span></div>`;
  const sand = () => svg(`<path d="M0 18q60-14 120-4t120-2 120 2 120-4 120 8V60H0Z" fill="#f4dca4"/><path d="M-3 18.5L0 18q60-14 120-4t120-2 120 2 120-4 120 8l3-.6" fill="none" stroke="${INK}" stroke-width="3"/>${rep(20, (i) => `<circle cx="${14 + i * 30}" cy="${34 + (i % 3) * 7}" r="${2 + (i % 2)}" fill="${["#e3bf7a", "#ff9fb8", "#fff"][i % 3]}"/>`)}`, 600, 60);

  // ---------- 火箭 ----------
  const ROCKET = {
    control: ["#cfe6f7", "#8fa6bd", ["computer:jelly:60", "astronaut:bob:62", "radio:hop:50", "gears:spin:50"]],
    sleep: ["#3d4a86", "#7a86c4", ["sleeping-bag:jelly:62", "pets/cat-sleepy::58", "moon:rock:48:8", "sleeping-bag:jelly:58"], true],
    garden: ["#dff4d2", "#8b6b52", ["sunflower:sway:62", "rabbit:hop:56", "carrot:wobble:46", "tulip:sway:54"]],
    gym: ["#ffe3a8", "#e08a5a", ["bear:stomp:62", "dumbbell:hop:50", "jump-rope:rock:48", "panda:hop:58"]],
    dinner: ["#ffd9cf", "#c97a5a", ["dog:hop:58", "pizza:rock:52", "noodles:jelly:54", "pets/bobo-eat:hop:58"]],
    lab: ["#d9d2f5", "#8c7bd6", ["monster:hop:62", "microscope:wobble:56", "crystal:bob:46", "scientist:wobble:60"]],
    robots: ["#ffe9a8", "#9aa7b5", ["robot:stomp:62", "gears:spin:48:8", "robot:hop:54", "screwdriver:rock:46"]],
    aliens: ["#34306a", "#7f6fc4", ["alien:hop:60", "ufo:swim:60:8", "alien:wobble:52", "gift:hop:46"], true],
    window: ["#2c3368", "#8b6b52", ["telescope:wobble:58", "owl:hop:58", "earth:spin:46:10", "stars:twirl:52:8"], true],
    party: ["#ffd3e4", "#f08fb0", ["balloons:bob:60", "elephant:stomp:60", "cake::50", "clown:wobble:58"]],
    pool: ["#c4ecf7", "#5db7de", ["pets/seal-jump:hop:60", "swim-ring:rock:50", "duck:bob:52", "rubber-ball:hop:44:10"]],
    music: ["#cfeae0", "#c98f63", ["piano:jelly:60", "lion:wobble:60", "trumpet:rock:50", "drum:hop:50"]],
  };
  const STRIPES = ["#f2705d", "#ffc93c", "#5fb3e6", "#7ccf86", "#b48cf0"];
  function rocketRoom(id, index) {
    const [wall, floor, things, dark] = ROCKET[id];
    const color = STRIPES[index % STRIPES.length];
    const rivets = rep(2, (k) => rep(3, (i) => `<circle cx="${k ? 285 : 15}" cy="${24 + i * 26}" r="3.4" fill="#b8c3d1" stroke="${INK}" stroke-width="1.6"/>`));
    return `${svg(`<defs><clipPath id="hk-port"><rect x="31" y="13" width="238" height="74" rx="26"/></clipPath><linearGradient id="hk-metal" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#c3cedb"/><stop offset=".16" stop-color="#fff"/><stop offset=".8" stop-color="#f4f7fb"/><stop offset="1" stop-color="#b3bfce"/></linearGradient></defs><rect x="2" y="-4" width="296" height="104" fill="url(#hk-metal)" stroke="${INK}" stroke-width="4"/><rect x="4" y="-2" width="292" height="9" fill="${color}"/><path d="M4 8H296" stroke="${INK}" stroke-width="2.2"/>${rivets}<rect x="31" y="13" width="238" height="74" rx="26" fill="${wall}"/><g clip-path="url(#hk-port)">${dark ? twinkle(DOTS, "#ffe89a") : ""}<rect x="20" y="78" width="260" height="20" fill="${floor}"/></g>`, 300, 96, "hk-bg")}<span class="hk-in">${row(things, 38, 262, 83)}</span>${svg(`<rect x="31" y="13" width="238" height="74" rx="26" fill="none" stroke="#dbe3ec" stroke-width="8"/><rect x="27" y="9" width="246" height="82" rx="30" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="35" y="17" width="230" height="66" rx="22" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M50 38q6-13 20-14" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="6" stroke-linecap="round"/>`, 300, 96, "hk-bg")}`;
  }
  // The nose: the child's pet looks out of its round window (css puts the pet there).
  const rocketRoof = () => svg(`<path d="M160 6V-6" stroke="${INK}" stroke-width="5"/><path d="M12 198Q18 84 160 10Q302 84 308 198Z" fill="#f2705d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M34 180Q46 104 122 50" fill="none" stroke="#ff9c8a" stroke-width="13" stroke-linecap="round"/><rect x="12" y="184" width="296" height="16" fill="#ffc93c" stroke="${INK}" stroke-width="3.4"/><circle cx="160" cy="124" r="52" fill="#dbe3ec" stroke="${INK}" stroke-width="4"/><circle cx="160" cy="124" r="42" fill="#bfe6f7" stroke="${INK}" stroke-width="3.4"/>`, 320, 202, "hk-roof hk-rocket-roof");
  const rocketBase = () => svg(`<g class="hk-flames"><path d="M110 104Q90 210 150 300Q170 250 180 262Q200 330 250 400Q300 330 320 262Q330 250 350 300Q410 210 390 104Z" fill="#ff8a3c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M150 104Q140 190 180 230Q214 260 250 330Q286 260 320 230Q360 190 350 104Z" fill="#ffc93c"/><path d="M200 104Q196 170 250 236Q304 170 300 104Z" fill="#fff6c8"/></g><path d="M104 -2Q20 40 12 118L104 92ZM396 -2Q480 40 488 118L396 92Z" fill="#5fb3e6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${rep(3, (i) => `<path d="M${136 + i * 84} 60h60l12 44h-84Z" fill="#8a96a8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${142 + i * 84} 78h48" stroke="#c3cedb" stroke-width="5"/>`)}<path d="M102 -4H398L380 66H120Z" fill="#dbe3ec" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M112 26H388" stroke="#f2705d" stroke-width="13"/>`, 500, 400, "hk-engine");
  // The launch tower on the left grows with the rocket.
  const gantry = (floors) => rep(Math.max(1, floors) + 1, (i) => svg(`<path d="M20 0V96M100 0V96M20 0H100M20 0L100 96M100 0L20 96" fill="none" stroke="${INK}" stroke-width="10"/><path d="M20 0V96M100 0V96M20 0H100M20 0L100 96M100 0L20 96" fill="none" stroke="#e86a5a" stroke-width="5"/>${i % 2 ? `<path d="M100 40h70" stroke="${INK}" stroke-width="14"/><path d="M100 40h70" stroke="#ffc93c" stroke-width="8"/>` : ""}`, 172, 96, "", `bottom:${i * 95}px`));
  const pad = () => svg(`<path d="M0 22H600V60H0Z" fill="#a9d67f"/><path d="M0 22H600" stroke="${INK}" stroke-width="3"/>${rep(15, (i) => `<g transform="translate(${20 + i * 40} ${42 + (i % 3) * 4})"><circle r="4" fill="${["#fff", "#ffd64f", "#ff9fb8"][i % 3]}"/></g>`)}`, 600, 60);
  const rocketAround = () => [
    cloud(-160, 560, 1, 1), cloud(370, 330, 1, 5), cloud(-310, 690, 1.2, 3), cloud(430, 740, 1.2, 8), cloud(-300, 1010, 1.1, 6),
    thing("dog", 392, 22, 80, "hop"), thing("rabbit", 470, 22, 74, "hop", 0.5), thing("cat", 545, 22, 76, "hop", 1), thing("bushes", -300, 14, 100, "sway"),
    thing("airship", 380, 500, 110, "bob"), thing("satellite", 420, 900, 110, "bob"), thing("moon", 410, 1120, 110, "rock"),
  ].join("");
  // How far it flies: over the trees, into the clouds, above the clouds, and with all ten floors
  // out into space. What it meets there. Not full, it comes back down on its parachute.
  const puff = (n, spread) => blob(Array.from({ length: n }, (_, i) => [40 + i * spread, 70 + ((i * 37) % 26), 30 + ((i * 23) % 18)]), "#fff", "#eef2f7", "#b9c4d2");
  const smoke = () => `<span class="hs-far hk-smoke" style="left:-150px;bottom:14px;width:600px">${svg(puff(13, 44), 600, 130)}</span>`;
  const FLIGHT = {
    sparkler: () => [thing("tree", -300, 26, 150, "sway"), thing("tree", 372, 26, 130, "sway", 1), thing("swallow", -130, 360, 84, "bob"), thing("butterfly", 400, 300, 50, "flutter")].join(""),
    small: () => [cloud(-250, 20, 2.2, 1), cloud(60, -40, 2.6, 4), cloud(330, 40, 2.2, 2), cloud(-240, 420, 1.4, 5), cloud(370, 560, 1.5, 7), cloud(-200, 800, 1.2, 3), thing("hang-glider", 370, 380, 120, "bob"), thing("hot-air-balloon", -210, 560, 130, "bob"), thing("airship", 370, 760, 140, "bob", 1)].join(""),
    big: () => [cloud(-300, 60, 2.4, 1), cloud(20, -30, 3, 4), cloud(330, 70, 2.6, 2), cloud(-120, 160, 1.3, 3), cloud(420, 260, 1.2, 5), `<span class="hs-far" style="left:-420px;bottom:760px;width:330px">${moonArt()}</span>`, thing("plane", 390, 430, 150, "bob"), thing("stars", 420, 960, 130, "twirl")].join(""),
    sky: () => [`<span class="hs-far" style="left:-330px;bottom:-560px;width:960px">${earthArt()}</span>`, `<span class="hs-far" style="left:-470px;bottom:820px;width:330px">${moonArt()}</span>`, art(saturn(), 260, 170, 440, 1010, 290, "bob"), thing("ufo", 470, 520, 190, "swim"), thing("astronaut", -390, 420, 180, "bob"), thing("alien", 560, 330, 130, "hop"), art(planet("#ff9a6b", "#e8764a"), 100, 100, -450, 190, 120, "bob", 1), art(planet("#9fd8c2", "#74b89e"), 100, 100, 470, 820, 90, "bob", 2)].join(""),
  };
  const planet = (a, b) => `<circle cx="50" cy="50" r="44" fill="${a}" stroke="${INK}" stroke-width="4"/><g fill="${b}"><circle cx="34" cy="36" r="9"/><circle cx="64" cy="58" r="12"/><circle cx="40" cy="70" r="6"/><circle cx="66" cy="28" r="5"/></g>`;
  const saturn = () => `<ellipse cx="130" cy="88" rx="118" ry="30" fill="none" stroke="${INK}" stroke-width="22" transform="rotate(-14 130 88)"/><ellipse cx="130" cy="88" rx="118" ry="30" fill="none" stroke="#ffd98a" stroke-width="15" transform="rotate(-14 130 88)"/><circle cx="130" cy="84" r="60" fill="#ffb86b" stroke="${INK}" stroke-width="4"/><path d="M75 66q55 20 110-6M71 90q58 22 118-6M82 118q50 12 96-8" fill="none" stroke="#f29a4a" stroke-width="7" stroke-linecap="round"/><path d="M16 116A118 30 -14 0 0 244 60" fill="none" stroke="${INK}" stroke-width="22"/><path d="M16 116A118 30 -14 0 0 244 60" fill="none" stroke="#ffd98a" stroke-width="15"/>`;
  // The moon with a rabbit making mochi, as children in Taiwan hear it.
  const moonArt = () => `${svg(`<circle cx="200" cy="200" r="190" fill="#fff3c4" stroke="${INK}" stroke-width="5"/><g fill="#f2dc97"><circle cx="110" cy="120" r="30"/><circle cx="290" cy="110" r="22"/><circle cx="90" cy="230" r="20"/><circle cx="310" cy="270" r="34"/><circle cx="180" cy="330" r="24"/><circle cx="210" cy="70" r="14"/></g>`, 400, 400)}${img("pets/rabbit-jump", "hk-on hs-m-hop", "left:27%;top:36%;width:34%")}${img("mochi", "hk-on", "left:55%;top:50%;width:24%")}`;
  const earthArt = () => svg(`<circle cx="400" cy="400" r="392" fill="#d9f3ff" fill-opacity=".28"/><circle cx="400" cy="400" r="372" fill="#7cc4ea" stroke="${INK}" stroke-width="5"/><g fill="#93cf7c" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"><path d="M190 130Q260 70 340 90Q380 120 330 160Q340 220 270 230Q200 220 180 260Q130 230 190 130Z"/><path d="M470 70Q560 80 640 160Q690 230 640 250Q590 230 570 190Q500 200 480 150Q440 110 470 70Z"/><path d="M400 250Q470 240 500 300Q480 370 420 360Q370 300 400 250Z"/></g><g fill="#fff" fill-opacity=".85"><ellipse cx="300" cy="190" rx="70" ry="14"/><ellipse cx="540" cy="130" rx="60" ry="12"/><ellipse cx="420" cy="60" rx="50" ry="10"/></g>`, 800, 800);

  const chute = () => svg(`<path d="M22 118L128 244M94 128L138 244M186 128L142 244M258 118L152 244" fill="none" stroke="${INK}" stroke-width="3.4"/><path d="M10 122Q14 10 140 8Q266 10 270 122Q248 100 226 120Q204 98 182 122Q160 100 140 122Q118 100 98 122Q76 98 54 120Q32 100 10 122Z" fill="#ffc93c" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M54 120Q56 40 140 8Q92 50 98 122Q76 98 54 120ZM182 122Q188 50 140 8Q224 40 226 120Q204 98 182 122Z" fill="#f2705d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`, 280, 246, "hk-chute-art");

  // Nothing right this time: things to build with stand beside the friend for the next one.
  const plotOf = (names) => () => names.map((name, i) => `<img src="${src(name)}" alt="" draggable="false" style="left:${i ? 190 : 20}px">`).join("");

  // view: how much room the page's camera leaves for each part, in the drawing's own size.
  const HOUSE = {
    id: "house", ROOM_IDS: houseArt.ROOM_IDS, room: houseArt.room, roof: houseArt.roof, crown: houseArt.castle, plot: houseArt.plot,
    around: houseArt.around, ground: houseArt.ground, slide: houseArt.slide, width: () => 300,
    view: { base: 0, roof: 40, crown: 146, pet: 70 },
  };
  const kind = (id, drawing, room, more) => Object.assign({
    id, ROOM_IDS: Object.keys(drawing), width: () => 300, foot: () => "", extra: () => "", pad: () => "",
    room: (name, index) => {
      const known = drawing[name] ? name : Object.keys(drawing)[0];
      const w = more.width ? more.width(index) : 300;
      return `<button type="button" class="hs-room" data-act="hs-room" data-room="${known}" data-floor="${index + 1}" aria-label="第 ${index + 1} 層" style="--hk-w:${w}px">${room(known, index)}</button>`;
    },
  }, more);
  const tier = (floors) => (floors > 9 ? "sky" : floors > 6 ? "big" : floors > 3 ? "small" : "sparkler");
  const KINDS = {
    house: HOUSE,
    tree: kind("tree", TREE, treeRoom, {
      roof: treeRoof, crown: treeCrown, foot: treeBase, around: treeAround, ground: houseArt.ground, extra: fireflies, plot: plotOf(["seeds", "watering-can"]),
      view: { base: 26, build: 152, roof: 74, crown: 222, pet: 44, wide: 600 },
    }),
    cake: kind("cake", CAKE, cakeRoom, {
      width: CAKE_W, roof: cakeRoof, crown: cakeCrown, foot: cakeBase, around: cakeAround, ground: () => cloth().repeat(4), extra: cakeFriends, plot: plotOf(["egg", "flour"]),
      view: { base: 62, roof: 53, crown: 182, pet: 70 },
    }),
    sea: kind("sea", SEA, seaRoom, {
      roof: seaRoof, crown: seaCrown, around: seaAround, ground: () => sand().repeat(4), extra: (floors) => (floors > 9 ? seaSurface() : seaLights(floors)), plot: plotOf(["shell", "bucket"]),
      view: { base: 0, build: 153, roof: 74, crown: 154, pet: 70 },
    }),
    // fly: how high it goes up in the picture while the ground (or the clouds) goes by.
    rocket: kind("rocket", ROCKET, rocketRoom, {
      roof: rocketRoof, crown: rocketRoof, foot: rocketBase, around: rocketAround, ground: () => pad().repeat(4), pad: (floors) => `<span class="hk-gantry">${gantry(floors)}</span>${smoke()}`,
      extra: (floors) => FLIGHT[tier(floors)](), chute, fly: 270, plot: plotOf(["gears", "screwdriver"]),
      view: { base: 104, roof: 198, ask: 140, crown: 198, pet: 0 },
    }),
  };
  return { KINDS, get: (id) => KINDS[id] || HOUSE };
});
