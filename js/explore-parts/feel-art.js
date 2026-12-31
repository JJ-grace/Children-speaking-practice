(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreArtParts = Object.assign(root.BOBO.exploreArtParts || {}, { feel: factory });
})(typeof globalThis !== "undefined" ? globalThis : this, function (kit) {
  // The pictures for js/explore-parts/feel.js. kit: everything js/explore-art.js draws with.
  const {
    GOLD, RED, YELLOW, pen, at, pic, move, arrow, no, same, ground, puddle, SKIN, DOTS, ink, PINK, tear,
    MOOD, WHO, headOf, child, says, heart, ask, bang, dash, block, blockTower, pushes, runner, haha, wash,
    beatOf, breeze, heatOf, zzz, voice, rainy, doorOf, roomDoor, room, tick, noteOf,
  } = kit;

  // ---------- 心情 ----------
  const day = (floor, fill) => wash("#dff1fb") + ground(floor, fill);
  const shineOf = (x, y, s) => at(x, y, s, `<path d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3Z" fill="${YELLOW}" stroke="${GOLD}" stroke-width="1.600"/>`);
  // A face that MOOD has not got: how it looks is given here.
  const faceOf = (who, x, y, s, look) => at(x, y, s, `<path d="M-24 50 C-26 28 -14 20 0 20 C14 20 26 28 24 50Z" fill="${WHO[who].shirt}" ${pen()}/><circle r="17" fill="${SKIN}" ${pen()}/>${look}<path d="${WHO[who].cut}" fill="${WHO[who].hair}" ${pen(2)}/>`);
  const WOW = `<circle cx="-6.500" cy="0" r="3.700" fill="#fff" stroke="#4a3a32" stroke-width="1.500"/><circle cx="6.500" cy="0" r="3.700" fill="#fff" stroke="#4a3a32" stroke-width="1.500"/><circle cx="-6.500" cy="0" r="1.700" fill="#4a3a32"/><circle cx="6.500" cy="0" r="1.700" fill="#4a3a32"/><path d="M-10 -6.500 q3.500 -3.600 7 -0.600 M10 -6.500 q-3.500 -3.600 -7 -0.600" stroke="#4a3a32" stroke-width="1.700" fill="none" stroke-linecap="round"/><ellipse cy="9.500" rx="3.300" ry="4.600" fill="#c9593a" stroke="#4a3a32" stroke-width="1.200"/>`;
  const CROSS = `<circle r="15" fill="#f7a08f" opacity=".45"/>` + DOTS + ink("M-11 -7 l7 3.500 M11 -7 l-7 3.500 M-5 8.500 q5 -3.500 10 0", 2.2);
  const YAWN = ink("M-10 0 q3.500 3 7 0 M3 0 q3.500 3 7 0") + `<ellipse cy="8.500" rx="4.600" ry="5.400" fill="#c9593a" stroke="#4a3a32" stroke-width="1.200"/>`;
  const WEEP = ink("M-10 -5 l6 -2 M10 -5 l-6 -2 M-9 0 q3 3 6 0 M3 0 q3 3 6 0 M-4 11 q4 -4 8 0") + `<path d="M-7 3 q-4 7 0 9 q4 -2 0 -9z M7 3 q-4 7 0 9 q4 -2 0 -9z" fill="#8fc9ee" stroke="#5aa9dc" stroke-width="1.200"/>`;
  // Eyes red from crying: with a mouth that tries to smile, and with a sad one.
  const redEyes = (mouth) => `<ellipse cx="-6" cy="0" rx="4.300" ry="3.700" fill="#fbdcd6" stroke="#e8694a" stroke-width="1.300"/><ellipse cx="6" cy="0" rx="4.300" ry="3.700" fill="#fbdcd6" stroke="#e8694a" stroke-width="1.300"/><circle cx="-6" cy="0" r="1.900" fill="#4a3a32"/><circle cx="6" cy="0" r="1.900" fill="#4a3a32"/>` + ink(`M-10 -6 l6 -2 M10 -6 l-6 -2 ${mouth}`);
  const REDEYES = redEyes("M-4 8 q4 2.400 8 0"), REDSAD = redEyes("M-4.500 11 q4.500 -4.500 9 0");
  const darkRoom = (floor) => wash("#4a5580") + `<rect x="-400" y="${floor || 262}" width="1200" height="300" fill="#3b456d"/>`;
  const inBed = (x, y, s, mood) => at(x, y, s, `<rect x="-66" y="-30" width="12" height="78" rx="4" fill="#c98d5b" ${pen(2.6)}/><rect x="-54" y="14" width="124" height="24" rx="5" fill="#fff6e6" ${pen(2.6)}/><rect x="60" y="0" width="12" height="48" rx="4" fill="#c98d5b" ${pen(2.6)}/><ellipse cx="-34" cy="8" rx="20" ry="11" fill="#fff" ${pen(2.2)}/>${at(-32, -8, 0.96, headOf("bro", mood))}<path d="M-46 12 C-30 0 30 2 60 10 V32 H-46Z" fill="#8fc3ea" ${pen(2.6)}/>`);
  const winDark = (x, y, s) => at(x, y, s, `<rect x="-28" y="-32" width="56" height="64" rx="4" fill="#2c365c" ${pen(3)}/>${at(6, -8, 0.5, `<path d="M0 -20 A20 20 0 1 1 -14 14 A22 22 0 0 0 0 -20Z" fill="#ffe27a"/>`)}<path d="M0 -32 V32 M-28 0 H28" ${pen(2.4)}/>`);
  const hearts2 = (x, y, s) => at(x, y, s, `<path d="M0 24 C-46 -6 -24 -38 0 -14Z" fill="${YELLOW}" ${pen(3)}/><path d="M0 24 C46 -6 24 -38 0 -14Z" fill="#8fc3ea" ${pen(3)}/>`);
  const curtain = (y) => wash("#fdf0cf") + `<rect x="-400" y="${y}" width="1200" height="400" fill="#d9a06c"/><path d="M-400 ${y} H800" ${pen(3)}/>` + [[-20, 66], [322, 66]].map(([x, w]) => `<path d="M${x} -200 H${x + w} V${y + 4} H${x}Z" fill="#d9574a" ${pen(3)}/><path d="M${x + 16} -200 V${y + 4} M${x + 33} -200 V${y + 4} M${x + 50} -200 V${y + 4}" stroke="#b8433a" stroke-width="4"/>`).join("");
  const micAt = (x, y, h) => `<path d="M${x} ${y} V${y - h} M${x - 12} ${y} H${x + 12}" ${pen(4)}/><circle cx="${x}" cy="${y - h - 6}" r="8" fill="#6b7685" ${pen(2.4)}/>`;
  const artWork = (x, y, s, how) => at(x, y, s, `<rect x="-30" y="-24" width="60" height="48" rx="3" fill="#fff" ${pen(2.6)}/>${how || `<circle cx="-14" cy="-10" r="6" fill="${YELLOW}" ${pen(1.6)}/><path d="M-22 16 L-6 -2 L4 10 L12 0 L24 16Z" fill="#9fd48d" ${pen(1.8)}/>`}`);
  const thumbUp = (x, y, s, down) => at(x, y, s, `<path d="M-14 -2 H-4 L4 -20 C12 -22 12 -14 9 -5 H20 C27 -5 25 16 17 16 H-14Z" fill="${SKIN}" ${pen(2.6)}/><rect x="-24" y="-5" width="11" height="24" rx="3" fill="#5b9fe0" ${pen(2.4)}/>`, down ? 180 : 0);
  const wetWindow = (x, y, s) => at(x, y, s, `<rect x="-44" y="-44" width="88" height="88" rx="5" fill="#9fb0c4" ${pen(4)}/>${[[-30, -30], [-8, -36], [16, -28], [32, -34], [-24, -4], [4, -8], [26, 2], [-34, 18], [-10, 20], [14, 16], [34, 24]].map(([a, b]) => `<path d="M${a} ${b} l-3 11" stroke="#e6f1fa" stroke-width="3" stroke-linecap="round"/>`).join("")}<path d="M0 -44 V44 M-44 0 H44" ${pen(3)}/>`);
  const kicks = (x, y, s) => child("bro", x, y, s, { mood: "angry", l: [-22, 20], r: [16, 14], legs: "M-7 44 V60 M7 44 L26 40" });
  const tank2 = (x, y, s, inner) => at(x, y, s, `<path d="M-40 -14 C-46 20 -30 34 0 34 C30 34 46 20 40 -14Z" fill="#cfe8f7" ${pen(3)}/><path d="M-46 -16 H46" ${pen(5)}/>${inner || ""}`);
  const songOf = (x, y) => noteOf(x - 14, y, 0.9) + noteOf(x + 14, y - 4, 0.9, "#e8694a");
  const mumBaby = (x, y, w) => pic("mom", x, y, w) + pic("baby", x + w * 0.02, y + w * 0.42, w * 0.5);

  const ART = {
    angryface: {
      guess: { angry: () => faceOf("me", 0, -14, 1.9, CROSS), smile: () => faceOf("me", 0, -14, 1.9, MOOD.happy), sleepy: () => faceOf("me", 0, -14, 1.9, PINK + ink("M-10 1 q3.500 3 7 0 M3 1 q3.500 3 7 0 M-3 8 q3 2 6 0")) + zzz(34, -52, 1) },
      reveal: () => wash("#fdeee6") + faceOf("me", 116, 62, 1.86, CROSS) + move("ex-show", arrow(222, 36, 160, 48, 6) + arrow(238, 104, 144, 82, 6), 0.4) + move("ex-pop", `<path d="M250 26 L276 38 M324 26 L298 38" stroke="#4a3a32" stroke-width="8" stroke-linecap="round"/>`, 0.7) + move("ex-pop", `<path d="M262 112 q25 -18 50 0" stroke="#4a3a32" stroke-width="8" fill="none" stroke-linecap="round"/>`, 1.1),
    },
    scaredark: {
      stage: () => darkRoom() + winDark(300, 186, 1) + inBed(140, 224, 1.24, "worry") + ask(230, 176, 2.2),
      guess: { tell: () => pic("dad", 24, 16, 70) + child("bro", -28, 10, 0.86, { mood: "worry" }) + says(-6, -46, 54, 28, ink("M-14 0 h.1 M0 0 h.1 M14 0 h.1", 6), -1), out: () => wash("#4a5580") + roomDoor(18, -6, 0.86) + runner(-18, 18, 0.7), throw: () => child("bro", -22, 12, 0.9, { mood: "angry", r: [22, -4] }) + pic("pillow", 28, -32, 52) + dash(2, -12, -1, 0.8) },
      reveal: () => darkRoom(126) + `<circle cx="318" cy="84" r="48" fill="#ffe9a8" opacity=".9"/>` + inBed(116, 86, 1.1, "smile") + move("ex-slide", pic("dad", 228, 74, 104), 0.3, 70, 0) + move("ex-pop", heart(176, 30, 1.5), 1) + move("ex-show", pic("desk-lamp", 318, 88, 78), 0.6),
    },
    breatheout: {
      stage: () => wash("#fdeee6") + pic("feel-angry", 150, 214, 150) + heatOf(150, 160, 1) + ask(276, 206, 2.6),
      guess: { slow: () => child("bro", -20, -8, 1.06, { mood: "calm", l: [-12, 30], r: [12, 30] }) + at(26, -6, 1, breeze), hit: () => pushes("an"), smash: () => child("bro", -20, -14, 0.96, { mood: "shout", r: [24, 2] }) + pic("car", 26, 38, 44) + bang(28, 16, 1) },
      reveal: () => wash("#eaf5fb") + move("ex-show", child("bro", 96, 58, 1.24, { mood: "rest", l: [-12, 32], r: [12, 32] }), 0) + move("ex-show", arrow(176, 58, 134, 58, 7), 0.3) + move("ex-pop", child("bro", 240, 58, 1.24, { mood: "smile", l: [-12, 32], r: [12, 32] }), 1.2) + move("ex-gust", at(304, 62, 1.5, breeze), 1.4),
    },
    surprisedface: {
      guess: { wow: () => faceOf("bro", 0, -14, 1.9, WOW), cry: () => faceOf("bro", 0, -14, 1.9, WEEP), yawn: () => faceOf("bro", 0, -14, 1.9, YAWN) },
      reveal: () => day(150, "#fdf3e2") + pic("gift", 78, 92, 92) + move("ex-pop", bang(78, 36, 2), 0.2) + move("ex-pop", faceOf("bro", 206, 60, 1.72, WOW), 0.5) + move("ex-show", `<path d="M264 28 q14 -12 28 -2 M306 28 q14 -12 28 -2" stroke="#4a3a32" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="300" cy="92" rx="17" ry="24" fill="#c9593a" ${pen(3)}/>`, 1),
    },
    nervous: {
      stage: () => curtain(256) + micAt(206, 268, 74) + child("mei", 166, 206, 1.1, { mood: "worry", l: [-10, 32], r: [12, 32] }) + beatOf(272, 186, 0.9, 3) + heart(272, 222, 1.9),
      guess: { nervous: () => pic("feel-nervous", 0, 0, 104), bored: () => pic("feel-bored", 0, 0, 104), sleepy: () => pic("feel-sleepy", 0, 0, 104) },
      reveal: () => curtain(128) + micAt(222, 138, 78) + move("ex-gone", child("mei", 180, 66, 1.12, { mood: "worry", l: [-10, 32], r: [12, 32] }), 1.4) + move("ex-gust", at(122, 66, 1.3, breeze), 0.2) + move("ex-show", child("mei", 180, 66, 1.12, { mood: "happy", l: [-24, 14], r: [24, 14] }), 1.5) + move("ex-show", voice(238, 58, 1, 1), 1.8),
    },
    cryok: {
      stage: () => wash("#e9f1f8") + pic("feel-sad", 150, 214, 148) + ask(276, 206, 2.6),
      guess: { yes: () => child("bro", -22, -10, 1.16, { mood: "cry" }) + tick(44, -8, 1.8), no: () => child("bro", -22, -10, 1.16, { mood: "cry" }) + no(44, -8, 22) },
      reveal: () => wash("#fdf3e2") + pic("mom", 240, 72, 128) + move("ex-slide", child("bro", 142, 70, 1.16, { mood: "cry", r: [28, 18] }), 0.2, -40, 0) + move("ex-pop", heart(186, 26, 1.8), 0.9),
    },
    praise: {
      stage: () => room(268) + artWork(206, 196, 1.2) + pic("medal", 286, 206, 78) + child("an", 104, 206, 1.12, { mood: "happy", l: [-26, 0], r: [26, 4] }),
      guess: { good: () => child("me", -26, 12, 0.86, { mood: "happy", r: [18, 10] }) + child("an", 28, 12, 0.86, { mood: "happy" }) + says(-8, -44, 60, 32, thumbUp(0, 1, 0.66), -1), ugly: () => child("me", -26, 12, 0.86, { mood: "angry", r: [18, 10] }) + child("an", 28, 12, 0.86, { mood: "sad" }) + says(-8, -44, 60, 32, thumbUp(0, 0, 0.66, true), -1), tear: () => at(-26, -34, 0.7, `<path d="M-24 -20 H16 L8 -8 L18 2 L8 12 L14 22 H-24Z" fill="#fff" ${pen(2.6)}/>`, -10) + at(26, -34, 0.7, `<path d="M-14 -20 H24 V22 H-18 L-8 12 L-16 2 L-6 -8Z" fill="#fff" ${pen(2.6)}/><path d="M0 14 L10 0 L22 14Z" fill="#9fd48d" ${pen(1.8)}/>`, 10) + child("me", 0, 14, 0.82, { mood: "angry", l: [-24, 2], r: [24, 2] }) },
      reveal: () => room(136) + artWork(292, 54, 1.1) + child("an", 218, 68, 1.12, { mood: "happy", l: [-22, 8], r: [26, 0] }) + child("me", 84, 68, 1.12, { mood: "happy", r: [24, 10] }) + move("ex-pop", says(144, 30, 76, 42, thumbUp(0, 1, 0.9), -1), 0.3) + move("ex-pop", heart(254, 116, 1.5) + heart(44, 26, 1.3), 1.1),
    },
    rainplan: {
      stage: () => room(272) + wetWindow(252, 208, 1.2) + child("mei", 124, 208, 1.14, { mood: "sad" }) + pic("rubber-ball", 180, 254, 36),
      guess: { indoor: () => child("mei", -26, -2, 0.98, { mood: "happy", sit: true, r: [18, 28] }) + blockTower(30, 36, 19), kick: () => kicks(-20, -2, 0.98) + doorOf(38, 0, 0.72) + bang(16, 34, 0.9), rain: () => rainy([[-46, -50], [-20, -60], [14, -52], [40, -58], [-40, -14], [36, -18], [-46, 26], [44, 22]]) + puddle(0, 56, 80) + child("mei", 0, -4, 1, { mood: "worry", l: [-24, 10], r: [24, 10] }) },
      reveal: () => room(120) + wetWindow(66, 56, 0.9) + child("mei", 156, 62, 1.12, { mood: "happy", sit: true, r: [28, 14] }) + move("ex-pop", block(222, 112, 22, RED) + block(246, 112, 22, "#8fc3ea") + block(270, 112, 22, YELLOW), 0.2) + move("ex-pop", block(234, 88, 22, "#9fd48d") + block(258, 88, 22, "#f7a1c4"), 0.6) + move("ex-pop", block(246, 64, 22, "#c3a9ec"), 1) + move("ex-show", shineOf(292, 44, 1.2) + shineOf(206, 58, 0.9), 1.4),
    },
    quietwait: {
      stage: () => day(276) + child("an", 142, 208, 1.16, { mood: "angry", l: [-20, 18], r: [26, 8] }) + `<path d="M116 170 q-8 -8 0 -16 M166 168 q-8 -8 0 -16" stroke="#e8694a" stroke-width="5" fill="none" stroke-linecap="round"/>` + says(228, 180, 66, 44, pic("hand", 0, 0, 38), -1),
      guess: { wait: () => child("an", -30, 10, 0.78, { mood: "angry" }) + child("me", 32, 10, 0.78, { mood: "calm", l: [-10, 32], r: [10, 32] }) + pic("wall-clock", 2, -38, 44), tickle: () => child("an", -22, 6, 0.9, { mood: "shout" }) + pic("feather", 12, 8, 46) + child("me", 38, 10, 0.72, { mood: "happy", l: [-20, 14] }), laugh: () => child("an", -28, 10, 0.86, { mood: "angry" }) + child("me", 28, 10, 0.86, { mood: "happy", l: [-22, 14] }) + haha(20, -40) },
      reveal: () => day(136) + move("ex-gone", child("an", 90, 68, 1.1, { mood: "angry" }), 1.4) + move("ex-show", child("an", 90, 68, 1.1, { mood: "smile" }), 1.5) + pic("wall-clock", 178, 44, 72) + child("me", 268, 70, 1.1, { mood: "calm", l: [-20, 28] }) + move("ex-pop", says(304, 24, 60, 34, ink("M-15 0 h.1 M0 0 h.1 M15 0 h.1", 7), -1), 1.9),
    },
    petfish: {
      stage: () => room(268) + tank2(236, 226, 1.1) + child("mei", 120, 206, 1.14, { mood: "cry" }) + says(220, 172, 78, 48, pic("goldfish", 0, 0, 42, 0.75), -1, true),
      guess: { miss: () => child("me", -28, 14, 0.82, { mood: "sad", r: [16, 14] }) + child("mei", 30, 14, 0.82, { mood: "sad" }) + says(-4, -44, 66, 34, pic("goldfish", -12, 0, 30) + heart(17, 1, 0.9), -1), laugh: () => child("me", -28, 12, 0.86, { mood: "happy", r: [18, 10] }) + child("mei", 30, 12, 0.86, { mood: "cry" }) + haha(-22, -40), song: () => pic("cake", 24, 20, 56) + child("me", -26, 10, 0.9, { mood: "happy" }) + songOf(0, -42) },
      reveal: () => room(136) + child("mei", 70, 68, 1.08, { mood: "smile", r: [24, 26] }) + child("me", 304, 68, 1.08, { mood: "smile", l: [-24, 26] }) + move("ex-pop", `<rect x="126" y="20" width="122" height="92" rx="5" fill="#fff" ${pen(3)}/>` + pic("goldfish", 187, 64, 78), 0.3) + move("ex-pop", heart(150, 38, 1.1) + heart(226, 92, 1.1), 1.1),
    },
    sayfine: {
      stage: () => wash("#e9f1f8") + faceOf("bro", 142, 206, 2.3, REDEYES) + says(256, 182, 84, 54, tick(0, 0, 1.5), -1),
      guess: { sad: () => pic("feel-sad", 0, 0, 104), happy: () => pic("feel-happy", 0, 0, 104), full: () => pic("feel-full", 0, 0, 104) },
      reveal: () => wash("#fdf3e2") + faceOf("bro", 116, 58, 1.72, REDSAD) + move("ex-pop", at(116, 118, 1, `<path d="M0 14 C-26 -4 -14 -22 0 -8 C14 -22 26 -4 0 14Z" fill="#8fb8dc" ${pen(2.6)}/>`) + tear(142, 112), 0.3) + child("me", 264, 68, 1.1, { mood: "smile", l: [-34, 22] }) + move("ex-pop", says(306, 26, 66, 40, ask(0, 1, 1.1), -1), 1),
    },
    jealous: {
      stage: () => room(272) + mumBaby(240, 202, 128) + child("bro", 100, 212, 1.06, { mood: "sad" }) + ask(150, 170, 2),
      guess: { tell: () => pic("mom", 22, 14, 74) + child("bro", -30, 12, 0.84, { mood: "smile", r: [14, 10] }) + says(-8, -46, 52, 28, heart(0, 1, 1), -1), push: () => child("bro", -26, 8, 0.92, { mood: "angry", r: [24, 20] }) + pic("baby", 28, 26, 52) + bang(4, 10, 0.9), grab: () => pic("baby", 28, 24, 56) + child("bro", -28, 10, 0.88, { mood: "angry", r: [20, 0] }) + pic("baby-bottle", 0, -18, 40) },
      reveal: () => room(140) + pic("mom", 190, 66, 126) + pic("baby", 238, 112, 62) + move("ex-slide", child("bro", 126, 74, 1.04, { mood: "happy", r: [28, 14] }), 0.4, -60, 0) + move("ex-pop", heart(140, 24, 1.8) + heart(280, 40, 1.3), 1.2),
    },
    twofeel: {
      stage: () => day(272) + pic("school", 276, 212, 120) + child("mei", 130, 214, 1.06, { mood: "smile" }) + says(72, 170, 60, 44, at(0, 1, 0.92, headOf("mei", "happy")), 1, true) + says(192, 170, 60, 44, at(0, 1, 0.92, headOf("mei", "worry")), -1, true),
      guess: { fine: () => hearts2(-24, -2, 1.1) + tick(42, 0, 1.7), odd: () => child("mei", -20, -8, 1.1, { mood: "worry", l: [-12, 12], r: [12, 12] }) + ask(38, -20, 1.8) + ask(56, 14, 1.4) + ask(14, -44, 1.2) },
      reveal: () => day(140) + child("mei", 82, 68, 1.12, { mood: "smile" }) + move("ex-pop", hearts2(210, 72, 2), 0.3) + move("ex-show", at(178, 58, 0.9, headOf("mei", "happy")) + at(242, 58, 0.9, headOf("mei", "worry")), 0.8) + move("ex-pop", tick(318, 70, 1.8), 1.4),
    },
    dogdiffer: {
      stage: () => day(274) + pic("dog", 187, 214, 134) + child("me", 74, 214, 1, { mood: "happy", r: [24, 14] }) + child("bro", 306, 220, 0.9, { mood: "cry", l: [-10, 10], r: [10, 10] }),
      guess: { differ: () => at(-36, -6, 1.7, headOf("me", "happy")) + at(38, -6, 1.7, headOf("bro", "cry")), same: () => at(-36, -6, 1.7, headOf("me", "happy")) + at(38, -6, 1.7, headOf("bro", "happy")) },
      reveal: () => day(140) + pic("dog", 187, 82, 104) + move("ex-slide", child("me", 84, 72, 1.06, { mood: "happy", r: [32, 22] }), 0.2, -40, 0) + child("bro", 268, 78, 0.94, { mood: "worry" }) + move("ex-pop", heart(122, 24, 1.4), 0.8) + move("ex-pop", says(222, 22, 48, 32, ask(0, 0, 0.9), 1, true), 1.1) + move("ex-slide", pic("dad", 324, 80, 78), 1.4, 40, 0),
    },
    leftout: {
      stage: () => day(276) + child("an", 214, 212, 0.98, { mood: "happy", r: [22, 18] }) + pic("rubber-ball", 262, 240, 38) + child("mei", 310, 212, 0.98, { mood: "happy", l: [-22, 18] }) + child("me", 82, 214, 1.02, { mood: "sad" }),
      guess: { ask: () => child("me", -30, 14, 0.76, { mood: "smile", r: [16, 14] }) + child("an", 16, 14, 0.76, { mood: "smile" }) + child("mei", 44, 16, 0.7, { mood: "smile" }) + says(-10, -42, 60, 32, pic("rubber-ball", 0, 0, 25), -1), never: () => child("me", -28, 12, 0.84, { mood: "shout" }) + child("an", 26, 14, 0.78, { mood: "sad" }) + says(-6, -44, 54, 32, no(0, 0, 10), -1), snatch: () => runner(-12, 8, 0.86) + pic("rubber-ball", 24, -22, 34) + child("an", 40, 20, 0.6, { mood: "sad" }) },
      reveal: () => day(138) + child("an", 236, 70, 1.04, { mood: "happy", l: [-24, 8], r: [24, 8] }) + child("mei", 320, 70, 1, { mood: "happy", l: [-22, 8] }) + move("ex-slide", child("me", 116, 70, 1.06, { mood: "happy", r: [26, 6] }), 0.4, -60, 0) + move("ex-bob", pic("rubber-ball", 178, 34, 40), 0) + move("ex-pop", heart(278, 26, 1.3), 1.2),
    },
  };
  return ART;
});
