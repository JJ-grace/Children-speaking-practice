(function (root, factory) {
  const wear = () => (typeof require === "function" ? require("../wear-art.js") : root.BOBO.wearArt);
  const part = (kit) => factory(kit, wear);
  if (typeof module === "object" && module.exports) module.exports = part;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreArtParts = Object.assign(root.BOBO.exploreArtParts || {}, { rescue: part });
})(typeof globalThis !== "undefined" ? globalThis : this, function (kit, wearArt) {
  // The pictures for js/explore-parts/rescue.js (寵物救援隊). kit: everything js/explore-art.js draws with.
  // One function a scene: how(pet, tool) draws it, tool = "" for the question. The child's own pet is the helper,
  // with the fire helmet on. All of it is 343 x 150 (from 16,0), the question too.
  const { LINE, GOLD, RED, round, pen, at, pic, move, drops, puffy, ground, wash, waterLine } = kit;

  const WATER = "#8fc9ee";
  const day = (floor, fill) => wash("#dff1fb") + puffy(330, 2, 0.5) + puffy(150, -6, 0.4) + ground(floor, fill);
  const shade = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${round(rx * 0.16)}" fill="#3c6b3a" opacity=".2"/>`;
  // Somebody who stands with both feet on y.
  const stands = (name, x, y, size, mood) => pic(`pets/${name}-${mood || "happy"}`, x, y - size * 0.46, size);
  function helper(pet, x, y, size, mood) {
    const name = String(pet).split("/").pop().replace(/-\w+$/, "");
    const how = mood || "happy";
    const hat = wearArt().layers(name, how, { head: "w-fire" }).front;
    const top = y - size * 0.96;
    return pic(`pets/${name}-${how}`, x, top + size / 2, size)
      + hat.replace("<svg ", `<svg x="${round(x - size / 2)}" y="${round(top)}" width="${size}" height="${size}" overflow="visible" style="position:static" `);
  }
  const star = (x, y, s) => at(x, y, s, `<path d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3Z" fill="#ffd95f" stroke="${GOLD}" stroke-width="1.600"/>`);

  // ---------- the tools ----------
  const sudsOf = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".86" stroke="#7fc3e8" stroke-width="2"/><path d="M${round(x - r * 0.55)} ${round(y - r * 0.05)} A${round(r * 0.55)} ${round(r * 0.55)} 0 0 1 ${round(x - r * 0.05)} ${round(y - r * 0.55)}" stroke="#7fc3e8" stroke-width="2" fill="none" stroke-linecap="round"/>`).join("");
  // One after the other, so they grow out of each other.
  const popping = (list, from) => list.map((one, i) => move("ex-pop", sudsOf([one]), round((from || 0) + i * 0.12))).join("");
  const soapOf = (x, y, s) => pic("bucket", x, y, s) + sudsOf([[x - s * 0.17, y - s * 0.24, s * 0.12], [x + s * 0.02, y - s * 0.31, s * 0.15], [x + s * 0.2, y - s * 0.24, s * 0.12]]);
  const fanOf = (x, y, s, turn) => `<g transform="rotate(${turn || 0} ${x} ${y})">${pic("hand-fan", x, y, s)}</g>`;
  const magnetOf = (x, y, s, turn) => at(x, y, s, `<path d="M-30 30 V-4 A30 30 0 0 1 30 -4 V30 H12 V-4 A12 12 0 0 0 -12 -4 V30Z" fill="${RED}" ${pen(3.4)}/><path d="M-30 15 H-12 V30 H-30Z M12 15 H30 V30 H12Z" fill="#dfe6ee" ${pen(3)}/><path d="M-22 -8 A22 22 0 0 1 -8 -25" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`, turn);
  const ropeOf = (x, y, s) => pic("rope", x, y, s);
  // The wind of the fan: d = 1 to the right, -1 to the left.
  const windAt = (x, y, w, d, delay) => [0, 1, 2].map((i) => `<g transform="translate(${x},${y + (i - 1) * 13}) scale(${d},1)">${move("ex-gust", `<path d="M0 0 h${w * (i === 1 ? 1 : 0.72)} q11 0 9 -9 q-4 -6 -9 -1" stroke="#6bb3e0" stroke-width="4" fill="none" stroke-linecap="round"/>`, round((delay || 0) + i * 0.15))}</g>`).join("");
  const pulls = (x, y, turn) => at(x, y, 1, [-13, 13].map((a) => `<path d="M${a} 0 q5 5 0 10 q-5 5 0 10" stroke="#f0a92e" stroke-width="3.400" fill="none" stroke-linecap="round"/>`).join(""), turn);
  const shakes = (x, y, w) => [-1, 1].map((d) => `<path d="M${x + d * w} ${y - 10} q${d * 7} 10 0 20" stroke="#f0a92e" stroke-width="4" fill="none" stroke-linecap="round"/>`).join("");
  const cord = (x, y, to) => `<path d="M${x} ${y} V${to}" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/><path d="M${x} ${y} V${to}" stroke="#e2b26c" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 3"/>`;

  // ---------- 熊貓卡在泳圈裡 ----------
  // The far half lies behind the tummy, the near half in front of it.
  function swimRing(x, y, rx, near) {
    const ry = rx * 0.34;
    const t = rx * 0.46;
    const p = (a, k) => `${round(x + Math.cos(a) * (rx + k))} ${round(y + Math.sin(a) * (ry + k * 0.55))}`;
    let out = "";
    for (let i = 0; i < 12; i += 1) {
      const a = (i * Math.PI) / 6;
      const b = a + Math.PI / 6;
      if (near === (Math.sin((a + b) / 2) > 0)) out += `<path d="M${p(a, t / 2)} A${round(rx + t / 2)} ${round(ry + t * 0.27)} 0 0 1 ${p(b, t / 2)} L${p(b, -t / 2)} A${round(rx - t / 2)} ${round(ry - t * 0.27)} 0 0 0 ${p(a, -t / 2)}Z" fill="${i % 4 < 2 ? "#ff7f79" : "#fffdf6"}"/>`;
    }
    const way = near ? 0 : 1;
    const edge = (k) => `M${round(x - rx - k)} ${y} A${round(rx + k)} ${round(ry + k * 0.54)} 0 0 ${way} ${round(x + rx + k)} ${y}`;
    return `${out}<path d="${edge(t / 2)} ${edge(-t / 2)}" fill="none" ${pen(2.6)}/>`;
  }
  function stuck(x, y, s, mood, turn) {
    const at0 = y - s * 0.28;
    return `<g transform="rotate(${turn || 0} ${x} ${round(y - s * 0.4)})">${swimRing(x, at0, s * 0.36, false)}${stands("panda", x, y, s, mood)}${swimRing(x, at0, s * 0.36, true)}</g>`;
  }
  function ring(pet, tool) {
    const back = day(104) + shade(238, 142, 58);
    const sweat = drops([[178, 48], [300, 44], [308, 68]]);
    if (!tool) return back + stuck(238, 142, 122) + sweat + helper(pet, 76, 142, 86);
    if (tool === "fan") return back + helper(pet, 70, 142, 86) + fanOf(128, 84, 62, 40) + windAt(150, 66, 26, 1) + move("ex-slide", stuck(244, 142, 118, "sleepy", 7), 0.2, -14, 0) + move("ex-show", shakes(244, 108, 74), 1.1);
    if (tool === "magnet") return back + helper(pet, 66, 142, 86) + magnetOf(132, 68, 0.9, -90) + pulls(150, 68, -90) + stuck(278, 142, 112) + move("ex-slide", pic("frying-pan", 194, 62, 62), 0.3, 150, -60) + move("ex-show", shakes(278, 108, 68), 1.2);
    return back + swimRing(238, 126, 44, false) + swimRing(238, 126, 44, true) + move("ex-slide", stands("panda", 238, 106, 112, "jump"), 0.5, 0, 34) + popping([[196, 128, 10], [282, 124, 12], [222, 138, 11], [256, 140, 9], [300, 88, 7], [178, 92, 7]], 0) + helper(pet, 66, 142, 86, "jump") + soapOf(128, 118, 58) + move("ex-pop", star(310, 34, 0.9) + star(166, 40, 0.8), 1.2);
  }

  // ---------- 沒有風的帆船 ----------
  const sea = () => wash("#dff1fb") + puffy(300, 4, 0.5) + puffy(130, -4, 0.42) + waterLine(92) + `<path d="M-400 112 Q40 100 92 122 T140 170 V500 H-400Z" fill="#f6dca4" ${pen(2)}/>`;
  const sailor = (x, y, s, mood, turn) => `<g transform="rotate(${turn || 0} ${x} ${y})">${pic(`pets/sail-${mood || "happy"}`, x, y, s)}</g>`;
  function boat(pet, tool) {
    const back = sea();
    if (!tool) return back + sailor(238, 78, 122) + helper(pet, 66, 142, 84);
    if (tool === "soap") return back + sailor(238, 72, 120) + popping([[190, 118, 13], [214, 126, 15], [240, 124, 17], [266, 127, 15], [288, 118, 13], [203, 104, 8], [278, 103, 8], [306, 70, 7], [174, 76, 7]], 0.1) + helper(pet, 62, 142, 84) + soapOf(122, 120, 54);
    if (tool === "magnet") return back + sailor(276, 78, 116) + helper(pet, 62, 142, 84) + magnetOf(140, 46, 0.86, 180) + move("ex-slide", pic("can", 140, 8, 54), 0.3, 40, 90) + move("ex-show", drops([[120, 30], [164, 34]]) + shakes(276, 96, 66), 1.2);
    return back + move("ex-slide", sailor(262, 74, 124, "jump", -4) + `<path d="M196 124 h-34 M200 136 h-50 M192 112 h-22" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`, 0.2, -60, 0) + helper(pet, 62, 142, 84, "jump") + fanOf(120, 84, 62, 40) + windAt(146, 58, 34, 1);
  }

  // ---------- 掉進水盆的鐵機器人、小鐵車 ----------
  // A wide basin one can look into. inner: what lies in the water.
  function basin(x, y, inner, wave) {
    const top = wave ? `M${x - 86} ${y - 44} q16 -20 32 -2 t32 0 t34 -6 t34 6 t40 0` : `M${x - 86} ${y - 42} q14 -8 29 0 t29 0 t29 0 t29 0 t29 0 t27 0`;
    const water = (o) => `<path d="${top} L${x + 70} ${y - 4} Q${x + 68} ${y} ${x + 62} ${y} H${x - 62} Q${x - 68} ${y} ${x - 70} ${y - 4}Z" fill="${WATER}" opacity="${o}"/>`;
    return `<path d="M${x - 92} ${y - 58} L${x - 74} ${y - 2} Q${x - 72} ${y + 4} ${x - 64} ${y + 4} H${x + 64} Q${x + 72} ${y + 4} ${x + 74} ${y - 2} L${x + 92} ${y - 58}Z" fill="#f7fbfe"/>${water(0.62)}${inner || ""}${water(0.22)}<path d="${top}" stroke="#5aa9dc" stroke-width="2.600" fill="none"/><path d="M${x - 92} ${y - 58} L${x - 74} ${y - 2} Q${x - 72} ${y + 4} ${x - 64} ${y + 4} H${x + 64} Q${x + 72} ${y + 4} ${x + 74} ${y - 2} L${x + 92} ${y - 58}" fill="none" ${pen(3.4)}/><path d="M${x - 100} ${y - 58} H${x - 84} M${x + 84} ${y - 58} H${x + 100}" ${pen(7)}/>`;
  }
  const robot = (x, y, s, turn) => `<g transform="rotate(${turn || 0} ${x} ${y})">${pic("robot", x, y, s)}</g>`;
  const foam = [[176, 78, 13], [200, 68, 17], [230, 60, 20], [262, 66, 18], [290, 76, 14], [214, 92, 14], [246, 90, 16], [276, 96, 12], [188, 100, 10], [232, 112, 11], [262, 114, 10], [306, 46, 8], [172, 48, 7], [248, 32, 9]];
  const hanging = (x, y, thing) => cord(x, -60, y - 24) + magnetOf(x, y, 0.78) + thing;
  function robotIn(pet, tool) {
    const back = day(104) + shade(236, 142, 84);
    const low = robot(236, 104, 68, -12);
    if (!tool) return back + basin(236, 138, low) + helper(pet, 72, 142, 86);
    if (tool === "soap") return back + basin(236, 138, low) + popping(foam, 0) + helper(pet, 62, 142, 84) + soapOf(122, 118, 54);
    if (tool === "fan") return back + basin(236, 138, low, true) + move("ex-show", drops([[318, 54], [300, 36], [170, 48], [206, 38]]), 0.6) + helper(pet, 62, 142, 84) + fanOf(118, 82, 60, 40) + windAt(142, 56, 30, 1);
    return back + basin(236, 138) + move("ex-slide", hanging(236, 20, robot(236, 70, 72)), 0.2, 0, 42) + move("ex-show", drops([[212, 104], [258, 108], [236, 116]]) + star(300, 40, 1) + star(172, 30, 0.9), 1.1) + helper(pet, 72, 142, 86, "jump");
  }
  function carIn(pet, tool) {
    const back = day(104);
    const low = `<g transform="rotate(10 250 112)">${pic("car", 250, 110, 66)}</g>`;
    if (!tool) return back + shade(250, 142, 84) + basin(250, 138, low) + helper(pet, 72, 142, 86);
    if (tool === "soapfan") return back + shade(250, 142, 84) + basin(250, 138, low, true) + popping(foam.map(([x, y, r], i) => [x + 14, y - (i % 3) * 8, r]), 0) + helper(pet, 60, 142, 84) + soapOf(44, 124, 46) + fanOf(118, 78, 58, 40) + windAt(140, 50, 26, 1);
    if (tool === "ropemagnet") return back + shade(250, 142, 84) + basin(250, 138) + move("ex-slide", hanging(250, 16, pic("car", 250, 62, 76)), 0.2, 0, 50) + move("ex-show", drops([[222, 92], [248, 98], [276, 92], [234, 110], [264, 112]]), 1) + helper(pet, 72, 142, 86) + ropeOf(140, 124, 44);
    return back + shade(262, 140, 56) + move("ex-slide", pic("car", 262, 104, 104), 0.2, 30, -50) + helper(pet, 62, 142, 84, "jump") + fanOf(122, 82, 62, 40) + windAt(148, 62, 36, 1) + magnetOf(330, 28, 0.7) + move("ex-gone", drops([[236, 60], [262, 50], [290, 62], [312, 88]]), 1.1) + move("ex-pop", star(210, 52, 1) + star(316, 66, 0.9), 1.5);
  }

  // ---------- 泡泡和仙人掌 ----------
  const ball = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e9f7ff" fill-opacity=".9" stroke="#7fc3e8" stroke-width="3"/><path d="M${x - r * 0.62} ${y - r * 0.1} A${round(r * 0.64)} ${round(r * 0.64)} 0 0 1 ${x - r * 0.08} ${round(y - r * 0.62)}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x + r * 0.5} ${y + r * 0.46} q${r * 0.14} ${-r * 0.1} ${r * 0.16} ${-r * 0.3}" stroke="#f7a8c8" stroke-width="4" fill="none" stroke-linecap="round"/>${kit.face(x, y + 2, r / 24)}`;
  const burst = (x, y) => at(x, y, 1, [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -12 V-22" stroke="#e8694a" stroke-width="4.600" stroke-linecap="round" transform="rotate(${a})"/>`).join(""));
  const cactusAt = (x, y, s) => pic("cactus", x, y, s);
  // The helper stands on the side of the cactus, so the wind blows away from it.
  function bubbleOff(pet, tool) {
    const back = day(104) + shade(208, 140, 34);
    if (!tool) return back + cactusAt(208, 94, 104) + ball(104, 62, 29) + `<path d="M140 62 h14 m-7 -7 l8 7 l-8 7" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + helper(pet, 304, 142, 86);
    if (tool === "soap") return back + cactusAt(208, 94, 104) + move("ex-pop", burst(168, 62), 0.9) + popping([[60, 40, 14], [94, 84, 18], [128, 34, 12], [56, 104, 12], [132, 112, 15], [90, 20, 10], [250, 30, 11], [34, 70, 10]], 0.1) + helper(pet, 308, 142, 84) + soapOf(256, 122, 50);
    if (tool === "magnet") return back + cactusAt(208, 94, 104) + move("ex-gone", move("ex-slide", ball(140, 62, 27), 0.1, -40, 0), 1.1) + move("ex-pop", burst(162, 62), 1.2) + helper(pet, 308, 142, 84) + magnetOf(262, 40, 0.8, -90) + `<g transform="rotate(180 236 40)">${pulls(236, 40, -90)}</g>`;
    return back + cactusAt(208, 94, 104) + move("ex-slide", ball(78, 48, 30), 0.3, 62, 16) + move("ex-pop", star(36, 92, 0.9) + star(122, 92, 0.8), 1.4) + helper(pet, 312, 142, 84, "jump") + fanOf(258, 62, 58, -40) + windAt(168, 26, 34, -1);
  }

  // ---------- 濕濕的披風 ----------
  const line = `<path d="M166 14 Q246 24 326 14" ${pen(4)} fill="none"/><path d="M166 8 V150 M326 8 V150" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M166 8 V150 M326 8 V150" stroke="#c98d5b" stroke-width="5" stroke-linecap="round"/>`;
  const pegs = `<path d="M226 12 v14 M252 12 v14" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/><path d="M226 13 v12 M252 13 v12" stroke="#f9d04b" stroke-width="4.500" stroke-linecap="round"/>`;
  const cape = (wet) => pic("cape", 238, 62, 96) + (wet ? `<path d="M206 104 L222 46 Q240 38 256 46 L274 100 Q240 112 206 104Z" fill="#2f5f9e" opacity=".22"/>` : "");
  const drips = drops([[212, 118], [232, 126], [252, 120], [270, 128]]);
  function capeDry(pet, tool) {
    const back = day(104) + line;
    const rabbit = (mood) => stands("rabbit", 298, 142, 74, mood);
    if (!tool) return back + cape(true) + pegs + drips + rabbit() + helper(pet, 76, 142, 86);
    if (tool === "soap") return back + cape(true) + pegs + drips + drops([[206, 138], [242, 142]]) + popping([[204, 92, 12], [226, 104, 14], [252, 100, 13], [272, 90, 12], [222, 66, 10], [254, 60, 11], [240, 82, 12]], 0) + rabbit("sleepy") + helper(pet, 62, 142, 84) + soapOf(122, 120, 52);
    if (tool === "magnet") return back + cape(true) + pegs + drips + rabbit("sleepy") + helper(pet, 62, 142, 84) + magnetOf(146, 66, 0.86, -90) + pulls(164, 66, -90);
    return back + move("ex-sway", cape(false), 0) + pegs + move("ex-gone", drips, 1) + rabbit("jump") + helper(pet, 62, 142, 84, "jump") + fanOf(118, 82, 60, 40) + windAt(142, 62, 38, 1) + move("ex-pop", star(196, 40, 0.9) + star(282, 36, 0.9), 1.4);
  }

  // ---------- 沙子裡的鐵釘 ----------
  const nail = (x, y, s, turn) => at(x, y, s, `<path d="M0 -14 V12 L0 18" ${pen(7)}/><path d="M0 -14 V12 L0 17" stroke="#b6c0cc" stroke-width="3.400" stroke-linecap="round"/><path d="M-7 -15 H7" ${pen(7)}/><path d="M-7 -15 H7" stroke="#d5dce4" stroke-width="3.400" stroke-linecap="round"/>`, turn);
  const sandBox = (nails) => `<path d="M156 128 Q196 72 238 72 Q280 72 320 128Z" fill="#edcf92" ${pen(3)}/>${[[186, 116], [214, 84], [246, 82], [268, 92], [298, 114], [240, 112], [212, 120], [262, 122]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.200" fill="#b98a3a"/>`).join("")}${nails ? nail(202, 110, 0.9, -24) + nail(230, 92, 0.9, 12) + nail(256, 106, 0.9, 30) + nail(280, 120, 0.9, -12) + `<path d="M190 124 q12 -10 24 0 M218 106 q12 -10 24 0 M246 120 q12 -10 22 0 M270 134 q10 -9 22 0" fill="#edcf92" stroke="#c9a05a" stroke-width="2"/>` : ""}<path d="M150 124 H326 V146 H150Z" fill="#c98d5b" ${pen(3)}/>`;
  function nailsOut(pet, tool) {
    const back = day(104);
    if (!tool) return back + sandBox(true) + helper(pet, 76, 142, 86);
    if (tool === "soap") return back + sandBox(true) + popping([[190, 110, 13], [214, 94, 15], [240, 84, 17], [266, 96, 15], [290, 110, 13], [226, 112, 12], [256, 114, 12], [306, 74, 8], [178, 78, 8]], 0) + helper(pet, 62, 142, 84) + soapOf(122, 120, 50);
    if (tool === "fan") return back + sandBox(true) + move("ex-slide", `<path d="M176 92 Q166 40 216 46 Q226 12 268 30 Q318 18 318 60 Q346 78 312 96 Q290 74 262 88 Q232 66 206 92 Q192 84 176 92Z" fill="#edcf92" opacity=".92" stroke="#c9a05a" stroke-width="2.600"/>${[[200, 66], [226, 50], [250, 62], [276, 46], [298, 70], [236, 76], [214, 80], [286, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.400" fill="#b98a3a"/>`).join("")}`, 0.1, -30, 40) + helper(pet, 58, 142, 84, "sleepy") + fanOf(114, 84, 60, 40) + windAt(138, 62, 24, 1);
    return back + sandBox(false) + cord(238, -60, 2) + move("ex-slide", magnetOf(238, 24, 0.9) + nail(212, 66, 0.9, 8) + nail(226, 70, 0.9, -10) + nail(250, 70, 0.9, 12) + nail(264, 66, 0.9, -6) + nail(238, 62, 0.9, 88), 0.3, 0, 40) + move("ex-pop", star(294, 40, 1) + star(178, 34, 0.9), 1.4) + helper(pet, 76, 142, 86, "jump");
  }

  // ---------- 身上有油的小鴨 ----------
  const OIL = `<g fill="#6b5a4a" opacity=".86"><path d="M-22 6 C-30 -6 -10 -14 -4 -4 C4 -10 14 2 4 10 C4 20 -18 20 -22 6Z"/><path d="M14 -40 C8 -52 28 -54 30 -44 C38 -36 22 -28 14 -40Z"/><path d="M24 14 C22 4 40 4 38 16 C40 28 24 28 24 14Z"/></g><path d="M-14 2 q5 -5 10 -2 M19 -45 q4 -3 7 -1" stroke="#cdbfae" stroke-width="2.600" fill="none" stroke-linecap="round"/>`;
  const duck = (x, y, s, mood, oil) => stands("duck", x, y, s, mood) + (oil ? at(x - s * 0.04, y - s * 0.44, s / 110, OIL) : "");
  const fluff = (x, y) => at(x, y, 1, `<path d="M-52 -6 l-15 -5 M-51 6 l-16 2 M52 -6 l15 -5 M51 6 l16 2 M-34 -40 l-9 -10 M34 -40 l9 -10 M-12 -52 l-3 -11 M12 -52 l3 -11" ${pen(4)}/>`);
  function duckWash(pet, tool) {
    const back = day(104) + shade(240, 142, 50);
    if (!tool) return back + duck(240, 142, 120, "sleepy", true) + helper(pet, 76, 142, 86);
    if (tool === "fan" || tool === "ropefan") return back + duck(246, 142, 116, "happy", true) + move("ex-show", fluff(246, 88), 0.4) + helper(pet, 62, 142, 84) + (tool === "ropefan" ? ropeOf(132, 126, 42) : "") + fanOf(118, 78, 60, 40) + windAt(142, 56, 32, 1);
    if (tool === "magnet") return back + duck(262, 142, 114, "sleepy", true) + helper(pet, 62, 142, 84) + magnetOf(144, 70, 0.9, -90) + pulls(163, 70, -90) + move("ex-show", shakes(262, 90, 66), 0.9);
    const soapy = popping([[196, 128, 11], [284, 126, 12], [204, 92, 9], [280, 90, 10], [240, 136, 12], [262, 138, 9], [218, 138, 10], [300, 58, 7], [180, 62, 7]], 0);
    const oilGone = move("ex-gone", at(238, 142 - 120 * 0.44, 120 / 110, OIL), 1);
    if (tool === "soapmagnet") return back + duck(246, 142, 116, "sleepy") + move("ex-show", drops([[196, 64], [296, 62], [190, 100], [304, 98], [226, 28], [266, 28], [214, 142], [280, 142]]), 0.5) + helper(pet, 62, 142, 84) + soapOf(122, 122, 48) + magnetOf(134, 54, 0.66, -90);
    if (tool === "soapfan") return back + duck(246, 142, 120, "jump") + move("ex-show", fluff(246, 86), 0.8) + helper(pet, 62, 142, 84, "jump") + soapOf(126, 126, 44) + fanOf(118, 66, 56, 40) + windAt(142, 46, 30, 1) + move("ex-pop", star(188, 26, 0.9) + star(312, 30, 1), 1.3);
    return back + duck(240, 142, 120, "jump") + oilGone + soapy + helper(pet, 62, 142, 84, "jump") + soapOf(124, 120, 54) + move("ex-pop", star(184, 30, 0.9) + star(304, 30, 1), 1.3);
  }

  // ---------- 井裡的鐵水桶 ----------
  // The ground is cut open, so one sees how deep it is.
  const pail = (x, y, s) => at(x, y, s, `<path d="M-16 -12 Q0 -40 16 -12" ${pen(4)} fill="none"/><path d="M-18 -12 H18 L13 18 H-13Z" fill="#aeb8c4" ${pen(3)}/><ellipse cy="-12" rx="18" ry="5" fill="#dfe6ee" ${pen(2.6)}/><path d="M-10 -2 L-8 12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`);
  const shaft = () => wash("#dff1fb") + puffy(150, -20, 0.4) + `<rect x="-400" y="56" width="1200" height="500" fill="#c89a6a"/><rect x="-400" y="52" width="1200" height="12" fill="#9fd48d"/>${[[40, 90], [120, 120], [60, 136], [160, 84], [330, 100], [344, 134], [140, 146]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="#a97c50"/>`).join("")}<path d="M206 56 V300 H286 V56Z" fill="#7d6b60"/><path d="M206 132 H286 V300 H206Z" fill="#5b9fc8"/><path d="M206 132 q10 -6 20 0 t20 0 t20 0 t20 0" stroke="#dff1fb" stroke-width="2.600" fill="none"/>${[70, 90, 110].map((y) => `<path d="M206 ${y} h10 M276 ${y} h10" stroke="#a99a8e" stroke-width="3"/>`).join("")}<path d="M192 34 H210 V64 H192Z M282 34 H300 V64 H282Z" fill="#c7ccd6" ${pen(2.8)}/>`;
  function wellOut(pet, tool) {
    const back = shaft();
    const low = pail(246, 128, 0.94);
    if (!tool) return back + low + helper(pet, 92, 60, 61);
    if (tool === "fanmagnet") return back + low + helper(pet, 88, 60, 61) + fanOf(40, 40, 46, -20) + `<path d="M136 20 H232" ${pen(4)} fill="none"/>` + magnetOf(232, 38, 0.56) + move("ex-show", `<path d="M232 66 V100" stroke="#ffd95f" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/><path d="M224 72 l8 -9 l8 9 M224 94 l8 9 l8 -9" stroke="#ffd95f" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 0.7);
    if (tool === "ropesoap") return back + low + `<path d="M130 24 Q232 -10 232 40" ${pen(6)} fill="none"/><path d="M130 24 Q232 -10 232 40" stroke="#e2b26c" stroke-width="3" fill="none"/>` + cord(232, 40, 108) + popping([[224, 116, 9], [262, 112, 10], [246, 104, 8], [270, 92, 7], [218, 92, 7], [254, 76, 6], [240, 60, 5]], 0.3) + helper(pet, 92, 60, 61) + soapOf(36, 40, 44);
    return back + `<path d="M130 24 Q246 -24 246 8" ${pen(6)} fill="none"/><path d="M130 24 Q246 -24 246 8" stroke="#e2b26c" stroke-width="3" fill="none"/>` + move("ex-slide", cord(246, 4, 10) + magnetOf(246, 22, 0.56) + pail(246, 60, 0.94), 0.3, 0, 62) + move("ex-show", drops([[232, 98], [256, 104], [244, 116]]) + star(322, 20, 1) + star(178, 18, 0.9), 1.3) + helper(pet, 92, 60, 61, "jump");
  }

  // ---------- the cards ----------
  const ONE = { soap: () => soapOf(0, 6, 92), fan: () => fanOf(0, 0, 98, 0), magnet: () => magnetOf(0, 0, 1.25) };
  const SMALL = { soap: (x, y) => soapOf(x, y + 3, 60), fan: (x, y) => fanOf(x, y, 66, 0), magnet: (x, y) => magnetOf(x, y, 0.84), rope: (x, y) => ropeOf(x, y, 64) };
  const both = (a, b) => () => SMALL[a](-16, -32) + SMALL[b](16, 32);
  const CARDS = { ...ONE, ropemagnet: both("rope", "magnet"), fanmagnet: both("fan", "magnet"), ropesoap: both("rope", "soap"), soapfan: both("soap", "fan"), soapmagnet: both("soap", "magnet"), ropefan: both("rope", "fan") };

  const scene = (how, right, others) => ({
    box: "16 0 343 150",
    stage: (pet) => how(pet, ""),
    guess: Object.fromEntries([right].concat(others).map((name) => [name, CARDS[name]])),
    ends: others,
    reveal: (pet, step, end) => how(pet, end || right),
  });
  return {
    resring: scene(ring, "soap", ["fan", "magnet"]),
    resboat: scene(boat, "fan", ["soap", "magnet"]),
    resrobot: scene(robotIn, "magnet", ["soap", "fan"]),
    resbubble: scene(bubbleOff, "fan", ["soap", "magnet"]),
    rescape: scene(capeDry, "fan", ["soap", "magnet"]),
    resnails: scene(nailsOut, "magnet", ["soap", "fan"]),
    resduck: scene(duckWash, "soap", ["fan", "magnet"]),
    reswell: scene(wellOut, "ropemagnet", ["fanmagnet", "ropesoap"]),
    resducky: scene(duckWash, "soapfan", ["soapmagnet", "ropefan"]),
    rescar: scene(carIn, "fanmagnet", ["ropemagnet", "soapfan"]),
  };
});
