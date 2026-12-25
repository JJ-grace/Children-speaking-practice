(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.houseArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The house of 拼注音蓋房子 (TY, 2026-12-25: 「重點是讓房子開起來很厲害」). Every floor is a room of
  // its own, 300 x 96, in the app's 繪本風: a drawn background with pictures the app already has
  // moving in it. Rooms, roof, castle and the things beside the house are plain HTML and SVG, so
  // the whole tower can be moved and shrunk by one transform (css/zy-house.css).
  const FLOOR_W = 300;
  const FLOOR_H = 96;
  const INK = "#6f5644";
  const box = (inner, w, h, cls) => `<svg class="${cls || "hs-bg"}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${inner}</svg>`;
  const wall = (fill) => `<rect width="300" height="96" fill="${fill}"/>`;
  // A picture in a room: left, top and size in room units; move is one of the hs-m-… motions.
  const pic = (name, x, y, size, move, delay) => `<img class="hs-p${move ? ` hs-m-${move}` : ""}" src="img/${name.includes("/") ? name : `zhuyin/${name}`}.webp" alt="" draggable="false" style="left:${x}px;top:${y}px;width:${size}px${delay ? `;animation-delay:-${delay}s` : ""}">`;
  const dots = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join("");
  const awning = (a, b) => dots(10, (i) => `<path d="M${i * 30} 0h30v11a15 13 0 0 1 -30 0Z" fill="${i % 2 ? a : b}" stroke="${INK}" stroke-width="2"/>`);
  const bulbs = `<path d="M0 6Q75 22 150 8T300 6" fill="none" stroke="${INK}" stroke-width="2"/>${dots(11, (i) => `<circle class="hs-bulb" style="animation-delay:-${i * 0.3}s" cx="${14 + i * 27}" cy="${10 + Math.sin(i * 1.15) * 3 + 3}" r="4.6" fill="${["#ffd64f", "#ff8f7a", "#7fd0f0", "#a6dd84"][i % 4]}" stroke="${INK}" stroke-width="1.4"/>`)}`;
  const starDot = (x, y, r, i) => `<path class="hs-bulb" style="animation-delay:-${(i % 7) * 0.4}s" d="M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3} ${-r * 0.7} ${r * 0.3} ${-r * 0.3} ${r * 0.7} ${-r * 0.3} ${-r * 0.7} ${-r * 0.7} ${-r * 0.3} ${r * 0.7} ${-r * 0.3}Z" fill="#ffe89a"/>`;
  const STARS = [[16, 14, 5], [48, 30, 3], [82, 12, 4], [118, 26, 3], [150, 10, 5], [186, 24, 3], [214, 12, 4], [246, 30, 3], [280, 14, 5], [30, 52, 3], [270, 56, 3], [140, 46, 3]];
  const night = (a, b, id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="300" height="96" fill="url(#${id})"/>${STARS.map((s, i) => starDot(s[0], s[1], s[2], i)).join("")}`;

  const ROOMS = {
    garden: () => box(`${wall("#d3ecf5")}<circle cx="262" cy="20" r="11" fill="#ffe07a"/>${dots(13, (i) => `<path d="M${4 + i * 24} 84V52l7-8 7 8v32Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.8"/>`)}<path d="M0 62H300M0 74H300" stroke="${INK}" stroke-width="4"/><path d="M0 62H300M0 74H300" stroke="#fffaf0" stroke-width="1.6"/><path d="M0 82q15-9 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0V96H0Z" fill="#a9d67f" stroke="${INK}" stroke-width="2"/>`, 300, 96)
      + pic("sunflower", 4, 26, 66, "sway") + pic("tulip", 72, 40, 52, "sway", 0.6) + pic("flower", 122, 34, 58, "sway", 1.1) + pic("rose", 178, 38, 54, "sway", 0.3) + pic("sunflower", 230, 26, 66, "sway", 1.4)
      + pic("butterfly", 60, 4, 34, "flutter") + pic("bee", 176, 4, 32, "flutter", 1.7),
    sweets: () => box(`${wall("#ffdce6")}${dots(10, (i) => `<rect x="${i * 30}" width="15" height="96" fill="#ffe9ef"/>`)}<rect y="82" width="300" height="14" fill="#f3c08a" stroke="${INK}" stroke-width="2"/>${awning("#ff8fab", "#fff")}`, 300, 96)
      + pic("donut", 4, 26, 60, "spin") + pic("cake", 64, 24, 64, "hop", 0.4) + pic("ice-cream", 124, 24, 62, "sway", 0.8) + pic("pudding", 180, 26, 60, "jelly") + pic("macaron", 238, 24, 60, "hop", 1.2),
    aqua: () => box(`<defs><linearGradient id="hs-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aee4f5"/><stop offset="1" stop-color="#5db7de"/></linearGradient></defs><rect width="300" height="96" fill="url(#hs-water)"/><path d="M0 84q40-10 90-2t110 0 100-3V96H0Z" fill="#f4dca4" stroke="${INK}" stroke-width="2"/>${[14, 120, 206, 288].map((x, i) => `<path class="hs-weed" style="animation-delay:-${i * 0.5}s" d="M${x} 90q-8-12 0-22t0-22" fill="none" stroke="#4fae7a" stroke-width="6" stroke-linecap="round"/>`).join("")}${dots(9, (i) => `<circle class="hs-bubble" style="animation-delay:-${i * 0.7}s" cx="${20 + i * 33}" cy="88" r="${3 + (i % 3) * 1.4}" fill="#fff" fill-opacity=".55" stroke="#fff" stroke-width="1"/>`)}`, 300, 96)
      + pic("tropical-fish", 20, 8, 50, "swim") + pic("jellyfish", 92, 6, 52, "bob") + pic("octopus", 142, 28, 58, "bob", 1) + pic("pufferfish", 200, 6, 50, "swim", 1.6) + pic("seahorse", 246, 26, 50, "bob", 0.5),
    train: () => box(`${wall("#e2d8f5")}${[22, 92, 162, 232].map((x) => `<rect x="${x}" y="10" width="46" height="36" rx="8" fill="#bfe3f2" stroke="${INK}" stroke-width="2.4"/><path d="M${x + 23} 10v36" stroke="${INK}" stroke-width="2"/>`).join("")}<rect y="78" width="300" height="18" fill="#c9b79f"/>${dots(16, (i) => `<rect x="${4 + i * 19}" y="82" width="9" height="12" rx="2" fill="#8b6b52"/>`)}<path d="M0 82H300" stroke="${INK}" stroke-width="3.4"/>`, 300, 96)
      + pic("train", 0, -4, 96, "drive"),
    dino: () => box(`${wall("#d7efc0")}<path d="M0 66q36-30 78-6t84-8 78 6 60-14V96H0Z" fill="#b5dc8f"/><path d="M0 84q50-8 100 0t100 0 100 0V96H0Z" fill="#8cc06a" stroke="${INK}" stroke-width="2"/>`, 300, 96)
      + pic("volcano", 2, 18, 70, "puff") + pic("palm-tree", 66, 12, 72, "sway") + pic("dino", 132, 8, 84, "stomp") + pic("egg", 206, 40, 48, "wobble", 0.5) + pic("palm-tree", 240, 26, 60, "sway", 1.2),
    toys: () => box(`${wall("#ffe7a6")}${dots(5, (i) => `<circle cx="${30 + i * 60}" cy="${54 + (i % 2) * 14}" r="5" fill="#ffd673"/>`)}<rect y="84" width="300" height="12" fill="#e8b06f" stroke="${INK}" stroke-width="2"/>${bulbs}`, 300, 96)
      + pic("robot", 4, 26, 62, "stomp") + pic("blocks", 66, 32, 56, "hop", 0.7) + pic("rocking-horse", 122, 26, 62, "rock") + pic("roly-poly-toy", 184, 30, 56, "wobble") + pic("balloons", 240, 20, 58, "bob", 0.6),
    stars: () => box(`${night("#39427a", "#7080c4", "hs-n1")}<path class="hs-shoot" d="M40 8l-26 14" stroke="#fff6c8" stroke-width="3" stroke-linecap="round"/><rect y="86" width="300" height="10" fill="#9a7bc4" stroke="${INK}" stroke-width="2"/>`, 300, 96)
      + pic("moon", 8, 10, 64, "rock") + pic("telescope", 78, 28, 62, "wobble", 0.4) + pic("owl", 146, 26, 62, "hop", 1) + pic("stars", 214, 14, 66, "twirl"),
    snow: () => box(`${wall("#dff1fb")}<path d="M0 60l40-34 34 30 44-40 46 42 40-30 44 34 52-30V96H0Z" fill="#c6e2f3"/><path d="M0 82q40-12 90-2t110-2 100-2V96H0Z" fill="#fff" stroke="${INK}" stroke-width="2"/>${dots(12, (i) => `<circle class="hs-flake" style="animation-delay:-${i * 0.55}s" cx="${10 + i * 25}" cy="-4" r="${2.4 + (i % 3)}" fill="#fff" stroke="#a9cfe4" stroke-width="1"/>`)}`, 300, 96)
      + pic("igloo", 2, 24, 72, "") + pic("pets/penguin-happy", 74, 28, 60, "waddle") + pic("snowman", 134, 22, 66, "sway") + pic("pets/penguin-jump", 196, 26, 60, "hop", 0.6) + pic("christmas-tree", 246, 30, 56, ""),
    circus: () => box(`${dots(10, (i) => `<rect x="${i * 30}" width="30" height="96" fill="${i % 2 ? "#fff3e0" : "#f58f84"}"/>`)}<path d="M0 0q36 34 0 84ZM300 0q-36 34 0 84Z" fill="#d9574f" stroke="${INK}" stroke-width="2.4"/><rect y="82" width="300" height="14" fill="#ffd873" stroke="${INK}" stroke-width="2"/>${bulbs}`, 300, 96)
      + pic("clown", 20, 24, 62, "wobble") + pic("elephant", 84, 24, 64, "stomp", 0.3) + pic("juggling", 150, 22, 64, "hop") + pic("lion", 214, 24, 62, "wobble", 0.8),
    space: () => box(`${night("#2f2458", "#6a4fa3", "hs-n2")}<ellipse cx="60" cy="100" rx="90" ry="22" fill="#b9a5dd" stroke="${INK}" stroke-width="2"/><ellipse cx="236" cy="102" rx="96" ry="22" fill="#a994d3" stroke="${INK}" stroke-width="2"/><circle cx="44" cy="88" r="5" fill="#9b84c8"/><circle cx="250" cy="90" r="6" fill="#8f78bd"/>`, 300, 96)
      + pic("astronaut", 6, 14, 68, "bob") + pic("ufo", 78, 4, 66, "swim", 0.4) + pic("rocket", 150, 12, 68, "launch") + pic("alien", 224, 18, 66, "hop", 0.5),
    music: () => box(`${wall("#cfeae0")}${dots(6, (i) => `<path d="M${i * 52 - 6} 0l26 20 26-20Z" fill="${["#ffd673", "#f7a8a8", "#a9d4ee"][i % 3]}" stroke="${INK}" stroke-width="2"/>`)}<rect y="84" width="300" height="12" fill="#c98f63" stroke="${INK}" stroke-width="2"/>`, 300, 96)
      + pic("piano", 2, 22, 68, "jelly") + pic("drum", 70, 32, 56, "hop", 0.3) + pic("guitar", 124, 22, 64, "rock") + pic("xylophone", 184, 34, 54, "wobble", 0.6) + pic("trumpet", 236, 26, 60, "rock", 0.8)
      + pic("music-note", 52, 8, 24, "rise") + pic("music-note", 176, 8, 24, "rise", 1.2),
    farm: () => box(`${wall("#d6eefa")}<path d="M0 60q50-22 110-4t110-4 80 2V96H0Z" fill="#c9e39b"/><path d="M0 82h300V96H0Z" fill="#e9c98b" stroke="${INK}" stroke-width="2"/>${dots(20, (i) => `<path d="M${6 + i * 15} 90l3-6 3 6" stroke="#b8904e" stroke-width="1.6" fill="none"/>`)}`, 300, 96)
      + pic("barn", 0, 12, 78, "") + pic("cow", 74, 26, 64, "graze") + pic("sheep", 138, 32, 56, "hop", 0.6) + pic("chicken", 194, 36, 50, "peck") + pic("pig", 242, 32, 54, "wobble", 0.4),
    beach: () => box(`${wall("#c4e9f7")}<path class="hs-wave" d="M-40 46q10-8 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0V96H-40Z" fill="#6fc3e4" stroke="#fff" stroke-width="2.4"/><path d="M0 72q70-10 150 0t150-4V96H0Z" fill="#f7dfa6" stroke="${INK}" stroke-width="2"/>`, 300, 96)
      + pic("sun", 8, 2, 46, "twirl") + pic("sandcastle", 54, 24, 70, "") + pic("crab", 124, 44, 48, "scuttle") + pic("palm-tree", 176, 12, 72, "sway") + pic("bucket", 246, 42, 46, "wobble"),
    jungle: () => box(`${wall("#c9ead0")}<path d="M0 0h300v14q-15 12-30 0t-30 0-30 0-30 0-30 0-30 0-30 0-30 0-30 0-30 0Z" fill="#6fb36b" stroke="${INK}" stroke-width="2"/><path d="M112 10v26M226 10v18" stroke="#8b6b52" stroke-width="4"/><path d="M0 84q50-10 100 0t100 0 100 0V96H0Z" fill="#8cc06a" stroke="${INK}" stroke-width="2"/>`, 300, 96)
      + pic("tree", 0, 14, 76, "sway") + pic("monkey", 82, 22, 64, "swing") + pic("snake", 146, 38, 52, "wobble") + pic("parrot", 196, 18, 62, "swing", 0.8) + pic("banana", 252, 42, 44, "hop", 0.4),
  };
  const ROOM_IDS = Object.keys(ROOMS);

  function room(id, index) {
    const draw = ROOMS[id] || ROOMS.garden;
    return `<button type="button" class="hs-room" data-act="hs-room" data-room="${id}" data-floor="${index + 1}" aria-label="第 ${index + 1} 層">${draw()}</button>`;
  }

  const roof = () => box(`<path d="M150 6v30" stroke="${INK}" stroke-width="3"/><path class="hs-flag" d="M150 6h26l-7 7 7 7h-26Z" fill="#ffd64f" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M4 74L44 34H276L316 74Z" fill="#e2725b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M58 34L38 74M102 34L92 74M150 34V74M198 34L208 74M242 34L262 74" stroke="#c95d48" stroke-width="3"/><path d="M28 54H292" stroke="#c95d48" stroke-width="3"/>`, 320, 78, "hs-roof-art");

  function castle() {
    const tower = (x, y, w, h, cap) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d9c6f3" stroke="${INK}" stroke-width="4"/><path d="M${x - 8} ${y}L${x + w / 2} ${y - w * 1.15}L${x + w + 8} ${y}Z" fill="${cap}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${x + w / 2} ${y - w * 1.15}v-24" stroke="${INK}" stroke-width="3"/><path class="hs-flag" d="M${x + w / 2} ${y - w * 1.15 - 24}h20l-6 6 6 6h-20Z" fill="#ffd64f" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x + w / 2 - 9} ${y + 44}v-16a9 9 0 0 1 18 0v16Z" fill="#ffe89a" stroke="${INK}" stroke-width="3"/>`;
    return box(`${tower(16, 84, 54, 86, "#8c7bd6")}${tower(250, 84, 54, 86, "#8c7bd6")}<path d="M70 170V104h20v-16h22v16h24v-16h22v16h24v-16h22v16h24v-16h22v16h0V170Z" fill="#e9dcfa" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${tower(92, 74, 40, 40, "#f48fab")}${tower(188, 74, 40, 40, "#f48fab")}<path d="M132 170v-28a28 28 0 0 1 56 0v28Z" fill="#ffd873" stroke="${INK}" stroke-width="4"/><path d="M160 114v56" stroke="${INK}" stroke-width="2.4"/><path d="M160 78l5 11 12 1.500-9 8 2.500 12-10.500-6-10.500 6 2.500-12-9-8 12-1.500Z" fill="#ffd64f" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`, 320, 172, "hs-castle-art");
  }

  // The slide from the fourth floor to the grass, once the house is that high.
  function slide() {
    const d = "M8 18C92 26 84 120 40 170S20 290 96 372";
    return box(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="34" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ff9d5c" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffd64f" stroke-width="9" stroke-linecap="round"/>`, 130, 392, "hs-slide");
  }

  const cloud = (x, up, k, d) => `<span class="hs-cloud" style="left:${x}px;bottom:${up}px;width:${110 * k}px;animation-delay:-${d}s">${box(`<g fill="#fff"><ellipse cx="55" cy="44" rx="50" ry="17"/><circle cx="38" cy="32" r="19"/><circle cx="68" cy="27" r="24"/></g>`, 110, 62, "")}</span>`;
  // What the house grows past on its way up: grass and flowers, clouds, a balloon, stars, a rocket.
  function around() {
    const thing = (name, x, up, size, move, delay) => `<img class="hs-far hs-m-${move}" src="img/zhuyin/${name}.webp" alt="" draggable="false" style="left:${x}px;bottom:${up}px;width:${size}px;animation-delay:-${delay || 0}s">`;
    return [
      cloud(-70, 210, 0.9, 1), cloud(268, 300, 0.8, 5), cloud(-84, 470, 1, 3), cloud(276, 560, 1, 8), cloud(-66, 720, 0.8, 6), cloud(284, 800, 0.9, 2),
      thing("tree", -78, 22, 92, "sway"), thing("bushes", 296, 20, 62, "sway", 0.7),
      thing("hot-air-balloon", -76, 340, 84, "bob"), thing("airship", 290, 440, 88, "bob", 1.2), thing("bird", 292, 170, 50, "bob", 0.4),
      thing("kite", -70, 600, 62, "sway", 0.5), thing("planet-saturn", -82, 960, 66, "bob", 0.9), thing("rocket", 296, 900, 78, "launch"),
      thing("moon", 300, 1060, 74, "rock"),
    ].join("");
  }

  const meadow = () => box(`<path d="M0 26q60-14 120-4t120-2 120 2 120-4 120 8V60H0Z" fill="#a9d67f"/><path d="M-3 26.500L0 26q60-14 120-4t120-2 120 2 120-4 120 8l3-.6" fill="none" stroke="${INK}" stroke-width="3"/>${dots(15, (i) => `<g transform="translate(${20 + i * 40} ${40 + (i % 3) * 5})"><circle r="4" fill="${["#fff", "#ffd64f", "#ff9fb8"][i % 3]}"/><circle r="1.600" fill="#f0a93a"/></g>`)}`, 600, 60, "hs-ground-art");
  // Wide enough for the far view of a house of ten floors.
  const ground = () => meadow().repeat(4);
  // No floor this time: bricks and a shovel beside the friend, ready for the next house.
  const plot = () => ["brick", "shovel"].map((name, i) => `<img src="img/zhuyin/${name}.webp" alt="" draggable="false" style="left:${i ? 176 : 34}px">`).join("");

  return { FLOOR_W, FLOOR_H, ROOM_IDS, room, roof, castle, slide, around, ground, plot };
});
