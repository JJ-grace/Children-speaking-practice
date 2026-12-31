(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.wearArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The clothes of 打扮 (js/wear.js), in the style of the pets, and where they sit on each pet. Everything is
  // drawn in the box of the pet's own picture, 256 x 256, so it grows, breathes and jumps with the pet.
  //
  // A new pet needs a line in FIT, one in MOOD, and one in FOOD; without them it simply wears nothing.
  // FIT says, for the happy picture, where things sit:
  // head [x, y, width, tilt] rim of a hat; eyes [x1, y1, x2, y2]; neck [x, y, half width, sag];
  // back [half width at the bottom, y of the bottom]. A friend with no shoulders also has [… x, y, half width] of
  // the thing on its back, which is then only behind it, with no straps in front. nose [x, y]: for one whose eyes
  // sit on top of its head, so that a red nose or a moustache is not on its forehead.
  const FIT = {
    bobo:    { head: [128, 40, 108, -3], eyes: [85, 108, 151, 110], neck: [127, 141, 100, 20], back: [124, 226] },
    rabbit:  { head: [115, 86, 84, -3],  eyes: [84, 136, 133, 139], neck: [119, 170, 60, 12],  back: [98, 232] },
    cat:     { head: [114, 40, 94, -3],  eyes: [74, 110, 134, 113], neck: [118, 146, 66, 14],  back: [104, 228] },
    dog:     { head: [130, 36, 104, -3], eyes: [85, 108, 144, 111], neck: [124, 150, 68, 13],  back: [104, 228] },
    dino:    { head: [114, 47, 98, -5],  eyes: [68, 104, 126, 109], neck: [114, 145, 66, 14],  back: [108, 224] },
    panda:   { head: [130, 37, 96, -2],  eyes: [89, 101, 148, 102], neck: [127, 146, 70, 14],  back: [112, 226] },
    leopard: { head: [114, 44, 94, -3],  eyes: [77, 108, 134, 111], neck: [117, 146, 63, 13],  back: [102, 228] },
    owl:     { head: [128, 50, 94, 0],   eyes: [102, 97, 154, 97],  neck: [128, 134, 78, 15],  back: [104, 212] },
    penguin: { head: [128, 47, 100, 0],  eyes: [106, 89, 150, 89],  neck: [128, 128, 79, 16],  back: [104, 216] },
    seal:    { head: [129, 63, 92, 0],   eyes: [106, 97, 150, 97],  neck: [126, 140, 71, 14],  back: [100, 214] },
    crab:    { head: [150, 46, 86, 9],   eyes: [104, 180, 152, 180], neck: [128, 214, 60, 8],  back: [86, 236, 128, 156, 72] },
    turtle:  { head: [77, 106, 88, -3],  eyes: [52, 146, 96, 146],  neck: [78, 190, 46, 10],   back: [80, 230, 160, 122, 84] },
    duck:    { head: [128, 50, 108, 0],  eyes: [98, 94, 158, 94],   neck: [128, 136, 60, 14],  back: [96, 220] },
    monkey:  { head: [128, 64, 110, 0],  eyes: [104, 108, 152, 108], neck: [128, 156, 62, 10], back: [90, 228] },
    star:    { head: [118, 36, 46, -5],  eyes: [102, 138, 150, 138], neck: [126, 186, 62, 8],  back: [84, 244, 124, 140, 66] },
    frog:    { head: [128, 62, 60, 0],   eyes: [91, 62, 165, 62],   neck: [128, 156, 62, 10],  back: [100, 230], nose: [128, 93] },
    cow:     { head: [128, 48, 92, 0],   eyes: [99, 101, 157, 101], neck: [128, 158, 60, 10],  back: [90, 228] },
    worm:    { head: [94, 78, 80, -2],   eyes: [67, 136, 117, 136], neck: [100, 204, 50, 8],   back: [70, 236, 170, 150, 60] },
    alien:   { head: [128, 48, 80, 0],   eyes: [90, 102, 166, 102], neck: [128, 152, 46, 8],   back: [70, 204] },
    whale:   { head: [100, 104, 80, 0],  eyes: [61, 163, 119, 163], neck: [92, 194, 52, 8],    back: [70, 232, 130, 150, 70] },
    hog:     { head: [128, 66, 88, 0],   eyes: [104, 146, 152, 146], neck: [128, 203, 50, 8],  back: [84, 232, 128, 140, 84] },
    hippo:   { head: [128, 66, 100, 0],  eyes: [93, 116, 163, 116], neck: [128, 198, 64, 8],   back: [96, 224, 128, 150, 90], nose: [128, 146] },
    croc:    { head: [126, 58, 60, 0],   eyes: [89, 62, 163, 62],   neck: [126, 162, 60, 10],  back: [96, 230], nose: [126, 112] },
    bee:     { head: [128, 50, 94, 0],   eyes: [102, 103, 154, 103], neck: [128, 152, 58, 10], back: [72, 226] },
    lion:    { head: [128, 68, 84, 0],   eyes: [103, 112, 153, 112], neck: [128, 160, 56, 10], back: [82, 230] },
    horse:   { head: [82, 44, 84, -4],   eyes: [61, 95, 111, 95],   neck: [86, 156, 50, 8],    back: [70, 214, 150, 150, 60] },
    roo:     { head: [128, 50, 86, 0],   eyes: [100, 90, 156, 90],  neck: [128, 140, 56, 10],  back: [78, 204] },
    peacock: { head: [128, 88, 72, 0],   eyes: [105, 121, 151, 121], neck: [128, 152, 50, 9],  back: [74, 222] },
    koala:   { head: [128, 42, 104, 0],  eyes: [92, 92, 164, 92],   neck: [128, 150, 66, 10],  back: [84, 236, 128, 130, 80] },
    shark:   { head: [88, 96, 76, -10],  eyes: [80, 143, 139, 143], neck: [108, 196, 58, 8],   back: [74, 232, 130, 150, 76] },
    raccoon: { head: [128, 60, 96, 0],   eyes: [97, 107, 159, 107], neck: [128, 162, 62, 10],  back: [96, 230] },
    rhino:   { head: [128, 68, 100, 0],  eyes: [92, 104, 164, 104], neck: [128, 166, 62, 10],  back: [98, 232], nose: [128, 134] },
    bat:     { head: [128, 62, 90, 0],   eyes: [101, 106, 155, 106], neck: [128, 156, 58, 10], back: [84, 226] },
    pigeon:  { head: [130, 68, 94, 0],   eyes: [105, 104, 155, 104], neck: [130, 148, 56, 10], back: [88, 222] },
    swan:    { head: [129, 76, 80, 0],   eyes: [105, 112, 153, 112], neck: [129, 160, 46, 8],  back: [90, 228, 129, 170, 80] },
    pig:     { head: [128, 87, 80, 0], eyes: [92, 117, 164, 117], neck: [128, 169, 80, 8], back: [86, 218] },
    chick:   { head: [128, 68, 63, 0], eyes: [98, 104, 158, 104], neck: [128, 135, 72, 8], back: [86, 218] },
    snake:   { head: [121, 58, 86, 0], eyes: [89, 110, 153, 110], neck: [121, 163, 56, 9], back: [66, 219, 130, 172, 75] },
    elephant:{ head: [128, 58, 83, 0], eyes: [94, 103, 162, 103], neck: [128, 161, 56, 10], back: [92, 225] },
    snail:   { head: [81, 95, 80, 0], eyes: [52, 133, 111, 133], neck: [82, 192, 57, 8], back: [63, 235, 177, 158, 57] },
    butterfly:{ head: [128, 76, 75, 0], eyes: [104, 114, 152, 114], neck: [128, 163, 45, 9], back: [98, 231] },
    squirrel:{ head: [104, 73, 77, 0], eyes: [75, 112, 133, 112], neck: [104, 166, 52, 10], back: [65, 227] },
    deer:    { head: [128, 82, 61, 0], eyes: [97, 123, 159, 123], neck: [128, 172, 55, 10], back: [93, 231] },
    sheep:   { head: [128, 45, 80, 0], eyes: [103, 117, 153, 117], neck: [128, 165, 53, 9], back: [86, 222] },
    bear:    { head: [128, 49, 86, 0], eyes: [96, 103, 160, 103], neck: [128, 148, 78, 8], back: [87, 209] },
    fox:     { head: [126, 67, 79, 0], eyes: [94, 109, 158, 109], neck: [126, 165, 66, 10], back: [90, 229] },
    hamster: { head: [129, 51, 80, 0], eyes: [98, 108, 158, 108], neck: [128, 165, 61, 9], back: [82, 224] },
    fish:    { head: [109, 84, 74, 0], eyes: [76, 142, 135, 142], neck: [109, 200, 60, 8], back: [65, 222, 128, 153, 71] },
    ray:     { head: [128, 77, 61, 0], eyes: [103, 121, 153, 121], neck: [128, 167, 48, 8], back: [92, 206, 128, 138, 77] },
    shrimp:  { head: [106, 69, 75, 0], eyes: [76, 125, 136, 125], neck: [106, 185, 56, 8], back: [87, 223, 171, 161, 56] },
    octopus: { head: [128, 43, 91, 0], eyes: [96, 106, 160, 106], neck: [128, 152, 66, 8], back: [92, 229, 128, 114, 86] },
    slide:   { head: [77, 43, 75, 0], eyes: [53, 86, 108, 86], neck: [79, 144, 41, 8], back: [77, 232, 143, 155, 56] },
    drum:    { head: [128, 82, 74, 0], eyes: [97, 118, 159, 118], neck: [128, 168, 55, 8], back: [88, 223] },
    sail:    { head: [110, 70, 78, 0], eyes: [82, 111, 143, 111], neck: [111, 167, 50, 9], back: [85, 215, 130, 148, 65] },
    ptero:   { head: [126, 72, 80, 0], eyes: [98, 106, 158, 106], neck: [128, 165, 49, 9], back: [98, 230] },
    otter:   { head: [128, 53, 86, 0], eyes: [97, 90, 159, 90], neck: [128, 146, 50, 8], back: [87, 235, 128, 137, 67] },
    capybara: { head: [128, 57, 82, 0], eyes: [92, 91, 164, 91], neck: [128, 153, 63, 9], back: [86, 237, 128, 136, 72] },
    giraffe: { head: [128, 55, 64, 0], eyes: [101, 86, 155, 86], neck: [128, 179, 40, 8], back: [92, 236] },
    pangolin: { head: [126, 58, 85, 0], eyes: [97, 131, 155, 131], neck: [126, 181, 50, 8], back: [73, 233, 126, 128, 85] },
    sloth:   { head: [128, 57, 85, 0], eyes: [98, 102, 158, 102], neck: [128, 153, 54, 8], back: [96, 219] },
  };
  // How each other picture differs from the happy one: [scale, turn, dx, dy].
  const MOOD = {
    bobo: { eat: [1, 0, -4, 0], sleepy: [1, 0, -1, 0], jump: [0.75, 8, 34, 24] },
    rabbit: { eat: [1, 0, 5, -4], sleepy: [1, 0, 0, -3], jump: [0.85, 4, 26, 4] },
    cat: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, -1], jump: [0.75, 4, 38, 10] },
    dog: { eat: [1, 0, 0, 0], sleepy: [1, 0, -1, -2], jump: [0.75, 4, 30, 20] },
    dino: { eat: [1, 0, 1, 0], sleepy: [1, 0, -1, 1], jump: [0.8, 4, 32, 18] },
    panda: { eat: [1, 0, 2, 2], sleepy: [1, 0, 0, 1], jump: [0.75, 4, 30, 22] },
    leopard: { eat: [1, 0, 1, 0], sleepy: [1, 0, 0, 0], jump: [0.75, 4, 34, 14] },
    owl: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [0.85, 0, 20, 6] },
    penguin: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [0.85, 0, 20, 6] },
    seal: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [0.85, 0, 20, 6] },
    crab: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    turtle: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    duck: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    monkey: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    star: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    frog: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    cow: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    worm: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    alien: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    whale: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    hog: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    hippo: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    croc: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    bee: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    lion: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    horse: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    roo: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    peacock: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    koala: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    shark: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    raccoon: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    rhino: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    bat: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    pigeon: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    swan: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    pig: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    chick: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    snake: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    elephant: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    snail: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    butterfly: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    squirrel: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    deer: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    sheep: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    bear: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    fox: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    hamster: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    fish: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    ray: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    shrimp: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    octopus: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    slide: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    drum: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    sail: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    ptero: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    otter: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    capybara: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    giraffe: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    pangolin: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
    sloth: { eat: [1, 0, 0, 0], sleepy: [1, 0, 0, 0], jump: [1, 0, 0, 0] },
  };
  // The strawberry and paw of the eating picture stay in front: [x, y, rx, ry]. The friends of the guide open
  // their mouth without one.
  const FOOD = {
    bobo: [[92, 150, 23, 27], [64, 162, 20, 22]], rabbit: [[98, 164, 18, 21], [74, 178, 15, 15], [124, 176, 16, 15]],
    cat: [[88, 152, 23, 26], [62, 170, 21, 18]], dog: [[96, 151, 22, 26], [66, 168, 20, 19]],
    dino: [[85, 154, 21, 25], [58, 166, 17, 18]], panda: [[93, 146, 21, 25], [70, 163, 21, 21]],
    leopard: [[88, 152, 21, 26], [64, 168, 18, 21], [112, 166, 19, 17]], owl: [[128, 146, 16, 21]], penguin: [[128, 126, 16, 22]], seal: [[128, 146, 16, 22]],
    crab: [], turtle: [], duck: [], monkey: [], star: [],
    frog: [], cow: [], worm: [], alien: [], whale: [], hog: [], hippo: [], croc: [],
    bee: [], lion: [], horse: [], roo: [], peacock: [], koala: [], shark: [],
    raccoon: [], rhino: [], bat: [], pigeon: [], swan: [],
    pig: [], chick: [], snake: [], elephant: [], snail: [], butterfly: [], squirrel: [], deer: [], sheep: [], bear: [],
    fox: [], hamster: [], fish: [], ray: [], shrimp: [], octopus: [], slide: [], drum: [], sail: [], ptero: [],
    otter: [], capybara: [], giraffe: [], pangolin: [], sloth: [],
  };

  const L = "#7a5643";
  const S = (w) => `stroke="${L}" stroke-width="${w || 2.6}" stroke-linejoin="round" stroke-linecap="round"`;
  const star = (x, y, r, turn) => {
    let d = "";
    for (let i = 0; i < 10; i += 1) {
      const a = ((i * 36 - 90 + (turn || 0)) * Math.PI) / 180;
      const q = i % 2 ? r * 0.52 : r;
      d += `${i ? "L" : "M"}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`;
    }
    return d + "Z";
  };

  // ---- head: (0,0) is the middle of the rim, the rim is 100 wide ----
  const HEAD = {
    crown: () => `
      <path d="M-40 2 L-46 -44 L-23 -24 L0 -56 L23 -24 L46 -44 L40 2 Q0 14 -40 2Z" fill="#ffd257" ${S()}/>
      <path d="M-40 2 L-42 -13 Q0 0 42 -13 L40 2 Q0 14 -40 2Z" fill="#f6b73c" ${S(2.2)}/>
      <path d="M-37 -30 L-34 -18 M-1 -44 L-9 -29" stroke="#fff3c4" stroke-width="4" stroke-linecap="round" fill="none"/>
      <circle cx="-46" cy="-46" r="6.5" fill="#f48f9b" ${S(2.2)}/><circle cx="0" cy="-58" r="7.5" fill="#7cc4ee" ${S(2.2)}/><circle cx="46" cy="-46" r="6.5" fill="#f48f9b" ${S(2.2)}/>
      <ellipse cx="0" cy="1" rx="7" ry="5.5" fill="#ef6b78" ${S(2)}/><circle cx="-24" cy="-2.5" r="4" fill="#8fd6b5" ${S(1.8)}/><circle cx="24" cy="-2.5" r="4" fill="#8fd6b5" ${S(1.8)}/>`,
    fire: () => `
      <path d="M-58 4 Q-52 -8 -40 -8 L40 -8 Q52 -8 58 4 Q30 17 0 17 Q-30 17 -58 4Z" fill="#d9434a" ${S()}/>
      <path d="M-41 -4 Q-42 -52 0 -54 Q42 -52 41 -4 Q0 8 -41 -4Z" fill="#ef5d5d" ${S()}/>
      <path d="M-7 -53 Q0 -62 7 -53 L7 -40 L-7 -40Z" fill="#d9434a" ${S(2.2)}/>
      <path d="M-31 -14 Q-32 -36 -18 -43" stroke="#ffb3ae" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M0 -40 Q10 -34 18 -35 Q20 -13 0 -2 Q-20 -13 -18 -35 Q-10 -34 0 -40Z" fill="#ffd257" ${S(2.2)}/>
      <path d="M0 -31 C8 -23 9 -18 6 -13 C4 -9 -4 -9 -6 -13 C-9 -18 -3 -21 0 -31Z" fill="#ef6b3f" ${S(1.6)}/>`,
    knit: () => `
      <path d="M-42 -4 Q-44 -52 0 -54 Q44 -52 42 -4 Q0 8 -42 -4Z" fill="#8cc9ef" ${S()}/>
      <path d="M-41 -20 Q-28 -30 -20 -22 T0 -22 T20 -22 T41 -20 L38 -34 Q28 -28 19 -34 T0 -35 T-19 -34 T-38 -34Z" fill="#fff" opacity=".9"/>
      <path d="M-46 -8 Q0 7 46 -8 Q51 0 47 10 Q0 24 -47 10 Q-51 0 -46 -8Z" fill="#fff8ea" ${S()}/>
      <path d="M-30 -1 L-31 13 M-15 2 L-15 16 M0 3 L0 17 M15 2 L15 16 M30 -1 L31 13" stroke="#e3cdb2" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="0" cy="-60" r="14" fill="#fff8ea" ${S()}/><path d="M-7 -64 l4 4 M3 -68 l0 5 M7 -58 l-5 1 M-4 -53 l3 -4" stroke="#e3cdb2" stroke-width="2.4" stroke-linecap="round"/>`,
    straw: () => `
      <ellipse cx="0" cy="2" rx="66" ry="17" fill="#f7d98b" ${S()}/>
      <path d="M-55 3 Q0 19 55 3 M-44 -5 Q0 8 44 -5" stroke="#dcb25c" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M-36 -2 Q-36 -44 0 -45 Q36 -44 36 -2 Q0 9 -36 -2Z" fill="#fbe3a0" ${S()}/>
      <path d="M-24 -33 Q0 -26 24 -33 M-31 -22 Q0 -13 31 -22" stroke="#dcb25c" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M-37 -13 Q0 0 37 -13 L36 -2 Q0 9 -36 -2Z" fill="#f48f9b" ${S(2.2)}/>
      <g transform="translate(24 -8)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-9" rx="6.5" ry="8" transform="rotate(${a})" fill="#fff" ${S(1.8)}/>`).join("")}<circle r="5.5" fill="#ffd257" ${S(1.8)}/></g>`,
  };

  Object.assign(HEAD, {
    dino: () => `
      ${[[-37, -28, -52], [-21, -45, -24], [2, -53, 2], [25, -44, 28], [40, -25, 56]].map(([x, y, r]) => `<path d="M-13 5 Q-3 -14 0 -21 Q3 -14 13 5Z" transform="translate(${x} ${y}) rotate(${r})" fill="#ff9f5a" ${S()}/>`).join("")}
      <path d="M-46 4 Q-48 -52 0 -53 Q48 -52 46 4 Q0 18 -46 4Z" fill="#8fd08a" ${S()}/>
      <path d="M-32 -14 Q-32 -36 -17 -43" stroke="#d3f0c6" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M-45 -1 L-35 12 L-26 2 L-15 15 L-5 4 L5 16 L15 4 L25 14 L34 1 L45 -1 Q46 4 45 6 Q0 20 -45 6Z" fill="#fff" ${S(2)}/>
      ${[-1, 1].map((s) => `<circle cx="${s * 19}" cy="-22" r="9.5" fill="#fff" ${S(2)}/><circle cx="${s * 17}" cy="-21" r="4.6" fill="#46322a"/><circle cx="${s * 17 + 1.6}" cy="-23" r="1.6" fill="#fff"/>`).join("")}
      <circle cx="-5" cy="-7" r="1.9" fill="${L}"/><circle cx="5" cy="-7" r="1.9" fill="${L}"/>`,
    chef: () => `
      <path d="M-38 -12 C-66 -16 -66 -56 -38 -56 C-36 -80 -8 -84 2 -70 C18 -84 44 -76 42 -54 C66 -50 62 -16 38 -12 Q0 2 -38 -12Z" fill="#fffdf6" ${S()}/>
      <path d="M-22 -14 Q-28 -34 -20 -46 M0 -10 V-44 M22 -14 Q28 -34 20 -46" stroke="#e3d6c2" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      <path d="M-42 -18 Q0 -4 42 -18 L41 4 Q0 18 -41 4Z" fill="#fff" ${S()}/>
      <path d="M-41 -7 Q0 7 41 -7" stroke="#f48f9b" stroke-width="5" fill="none"/>`,
    pirate: () => `
      <path d="M34 -30 Q46 -78 84 -74 Q82 -66 74 -62 Q82 -58 74 -52 Q76 -44 64 -42 Q56 -28 40 -22Z" fill="#f48f9b" ${S()}/><path d="M39 -28 Q52 -54 74 -66" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M-64 0 Q-60 -26 -40 -30 Q-28 -58 0 -58 Q28 -58 40 -30 Q60 -26 64 0 Q34 16 0 16 Q-34 16 -64 0Z" fill="#4f5f9e" ${S()}/>
      <path d="M-62 -3 Q-32 -14 0 -14 Q32 -14 62 -3" stroke="#ffd257" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M-36 -30 Q-26 -48 -10 -51" stroke="#8c9cd8" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="${star(0, -33, 14)}" fill="#ffd257" ${S(2.2)}/>`,
  });

  // ---- face: eyes at (-30,0) and (30,0) ----
  const rim = (d, color, glass) => `<path d="${d}" fill="${glass}" stroke="${L}" stroke-width="9" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="4.6" stroke-linejoin="round"/>`;
  const both = (fn) => fn(-30) + fn(30);
  const FACE = {
    round: () => `<path d="M-9 -3 Q0 -10 9 -3" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round"/><path d="M-9 -3 Q0 -10 9 -3" fill="none" stroke="#ef6b78" stroke-width="3.6" stroke-linecap="round"/>
      ${both((x) => rim(`M${x - 21} 0a21 21 0 1 0 42 0a21 21 0 1 0 -42 0Z`, "#ef6b78", "none") + `<path d="M${x - 13} -5 Q${x - 11} -12 ${x - 5} -14" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none"/>`)}`,
    star: () => `<path d="M-8 -3 Q0 -9 8 -3" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round"/><path d="M-8 -3 Q0 -9 8 -3" fill="none" stroke="#ffc53d" stroke-width="3.6" stroke-linecap="round"/>
      ${both((x) => rim(star(x, 1, 29, x < 0 ? -6 : 6), "#ffc53d", "rgba(255,226,130,.32)"))}`,
    dive: () => `<path d="M-60 -6 L-78 -12 M60 -6 L78 -12" stroke="${L}" stroke-width="13"/><path d="M-60 -6 L-78 -12 M60 -6 L78 -12" stroke="#ffb14a" stroke-width="8"/>
      <path d="M-46 -25 H46 Q62 -25 62 -8 V4 Q62 23 44 23 H22 Q12 23 8 14 Q0 4 -8 14 Q-12 23 -22 23 H-44 Q-62 23 -62 4 V-8 Q-62 -25 -46 -25Z" fill="rgba(190,232,255,.34)" stroke="${L}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M-46 -25 H46 Q62 -25 62 -8 V4 Q62 23 44 23 H22 Q12 23 8 14 Q0 4 -8 14 Q-12 23 -22 23 H-44 Q-62 23 -62 4 V-8 Q-62 -25 -46 -25Z" fill="none" stroke="#ffb14a" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-51 -4 L-41 -16 M-48 8 L-35 -7" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
    hero: () => `<path fill-rule="evenodd" d="M0 -14 Q-16 -30 -40 -27 Q-62 -26 -74 -38 Q-72 -2 -54 14 Q-34 26 -14 14 Q-6 8 0 8 Q6 8 14 14 Q34 26 54 14 Q72 -2 74 -38 Q62 -26 40 -27 Q16 -30 0 -14Z M-46 0 a16 14.5 0 1 0 32 0 a16 14.5 0 1 0 -32 0Z M14 0 a16 14.5 0 1 0 32 0 a16 14.5 0 1 0 -32 0Z" fill="#6f8fe0" ${S()}/>
      <path d="M-62 -23 Q-48 -17 -36 -20 M62 -23 Q48 -17 36 -20" stroke="#b9cbf7" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
  };

  Object.assign(FACE, {
    nose: () => `<circle cx="0" cy="16" r="15.5" fill="#ef5d5d" ${S()}/><path d="M-8.5 10 Q-6 4 0 3.5" stroke="#ffc1bc" stroke-width="4.5" stroke-linecap="round" fill="none"/>`,
    stache: () => `<path d="M0 26 C-6 16 -22 16 -30 25 C-37 33 -48 30 -46 20 C-45 13 -55 12 -57 21 C-59 36 -42 45 -26 41 C-14 39 -5 35 0 30 C5 35 14 39 26 41 C42 45 59 36 57 21 C55 12 45 13 46 20 C48 30 37 33 30 25 C22 16 6 16 0 26Z" fill="#8a5a3c" ${S()}/><path d="M-27 27 Q-20 21 -11 24 M27 27 Q20 21 11 24" stroke="#c08a63" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  });

  // ---- neck: a band from edge to edge of the pet, and the thing in the middle ----
  // f = { x, y, h (half width), g (sag) }
  const band = (f, up, down, fill, ex) => {
    const h = f.h + (ex || 0);
    return `<path d="M${-h} ${-up} Q0 ${f.g * 2 - up} ${h} ${-up} Q${h + up * 0.45} ${(down - up) / 2} ${h - 2} ${down} Q0 ${f.g * 2 + down} ${-h + 2} ${down} Q${-h - up * 0.45} ${(down - up) / 2} ${-h} ${-up}Z" fill="${fill}" ${S()}/>`;
  };
  const NECK = {
    scarf: (f) => {
      const k = Math.min(1.15, f.h / 66);
      return `
      <g transform="translate(${f.h * 0.42} ${f.g * 0.82}) scale(${k}) rotate(-8)">
        <path d="M-11 4 L-15 50 Q0 56 15 51 L12 4Z" fill="#e2545a" ${S()}/>
        <path d="M-14 34 Q0 39 14 35 L14.5 43 Q0 47 -14.6 42Z" fill="#fff3df"/>
        <path d="M-11 52 l-1 8 M-4 54 l0 8 M4 54 l1 8 M11 52 l2 8" ${S(3)} fill="none"/>
      </g>
      ${band(f, 9, 10, "#ef6a6a", 3)}
      ${[-0.72, -0.32, 0.06].map((t) => { const x = f.h * t; const y = f.g * (1 - t * t); return `<path d="M${x} ${y - 8} l9 1 l-1 17 l-9 -1Z" fill="#fff3df"/>`; }).join("")}
      <g transform="translate(${f.h * 0.42} ${f.g * 0.82}) scale(${k})"><path d="M-14 -11 Q0 -17 14 -10 Q19 1 12 12 Q0 17 -13 11 Q-18 0 -14 -11Z" fill="#ef6a6a" ${S()}/><path d="M-8 -5 Q0 -9 7 -5" stroke="#ffb3ae" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
    },
    bow: (f) => {
      const k = Math.min(1.2, f.h / 62);
      return `${band(f, 4, 4, "#ffd257", 1)}
      <g transform="translate(0 ${f.g + 2}) scale(${k})">
        <path d="M-6 0 Q-26 -28 -45 -20 Q-52 0 -44 20 Q-26 26 -6 0Z" fill="#ffd257" ${S()}/><path d="M6 0 Q26 -28 45 -20 Q52 0 44 20 Q26 26 6 0Z" fill="#ffd257" ${S()}/>
        ${[[-34, -9], [-24, 5], [-37, 8], [34, -9], [24, 5], [37, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff"/>`).join("")}
        <path d="M-9 -9 Q0 -13 9 -9 Q12 0 9 9 Q0 13 -9 9 Q-12 0 -9 -9Z" fill="#f6b73c" ${S()}/>
      </g>`;
    },
    bell: (f) => {
      const k = Math.min(1.15, f.h / 62);
      return `${band(f, 6, 6, "#58bfa6", 2)}
      <g transform="translate(0 ${f.g + 17 * k}) scale(${k})">
        <circle r="17" fill="#ffd257" ${S()}/><path d="M-17 1 Q0 8 17 1" fill="none" ${S(2.4)}/><circle cy="8" r="3.4" fill="${L}"/><path d="M0 9 V16" ${S(2.4)}/>
        <path d="M-10 -6 Q-7 -12 -1 -12" stroke="#fff3c4" stroke-width="4" stroke-linecap="round" fill="none"/>
      </g>`;
    },
    medal: (f) => {
      const k = Math.min(1.1, f.h / 66);
      const e = f.h * 0.82;
      const y = f.g * 0.35 - 4;
      return `<path d="M${-e} ${y} L0 ${f.g + 26 * k} L${e} ${y} L${e - 15} ${y - 2} L0 ${f.g + 10 * k} L${-e + 15} ${y - 2}Z" fill="#7aa5ea" ${S()}/>
      <g transform="translate(0 ${f.g + 38 * k}) scale(${k})">
        <circle r="21" fill="#ffd257" ${S()}/><circle r="15" fill="#ffe28e" ${S(1.8)}/><path d="${star(0, 0.5, 11)}" fill="#f6a93c" ${S(1.8)}/>
      </g>`;
    },
  };

  Object.assign(NECK, {
    lei: (f) => {
      const k = Math.min(1.45, f.h / 50);
      const colours = ["#f48f9b", "#ffd257", "#c9b4f2", "#fff", "#ff9f5a", "#7cc4ee", "#f48f9b"];
      const flower = (x, y, c) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-7.5" rx="6.2" ry="7.5" transform="rotate(${a})" fill="${c}" ${S(1.8)}/>`).join("")}<circle r="4.6" fill="${c === "#ffd257" ? "#ff9f5a" : "#ffd257"}" ${S(1.6)}/></g>`;
      return `${band(f, 3, 3, "#8fd08a", 1)}${colours.map((c, i) => { const t = -1 + i / 3; return flower(f.h * t * 0.98, f.g * (1 - t * t) + 5, c); }).join("")}`;
    },
    camera: (f) => {
      const k = Math.min(1.1, f.h / 66);
      const e = f.h * 0.84;
      const y = f.g * 0.35 - 4;
      const drop = f.g + Math.min(34 * k, Math.max(4, f.d - 20 * k)); // higher on a pet with a low neck
      const flash = f.mood === "jump" ? `<g class="wear-flash" transform="translate(21 -14)"><path d="${star(0, 0, 24, 9)}" fill="#fff6c4" opacity=".95"/><path d="${star(0, 0, 12)}" fill="#fff"/></g>` : "";
      return `<path d="M${-e} ${y} L${-22 * k} ${drop - 14 * k} M${e} ${y} L${22 * k} ${drop - 14 * k}" fill="none" ${S(8)}/><path d="M${-e} ${y} L${-22 * k} ${drop - 14 * k} M${e} ${y} L${22 * k} ${drop - 14 * k}" fill="none" stroke="#ff9f5a" stroke-width="4" stroke-linecap="round"/>
      <g transform="translate(0 ${drop}) scale(${k})">
        <path d="M-15 -17 L-11 -26 H7 L11 -17Z" fill="#6fa8dc" ${S(2.2)}/>
        <path d="M-32 -12 Q-32 -19 -25 -19 H25 Q32 -19 32 -12 V13 Q32 20 25 20 H-25 Q-32 20 -32 13Z" fill="#8cc9ef" ${S()}/><path d="M-32 7 H32 V13 Q32 20 25 20 H-25 Q-32 20 -32 13Z" fill="#6fa8dc"/>
        <circle cy="1" r="14.5" fill="#fff8ea" ${S(2.2)}/><circle cy="1" r="9.5" fill="#4f5f9e" ${S(1.8)}/><circle cx="-3" cy="-2.5" r="3" fill="#fff"/>
        <rect x="15" y="-15" width="11" height="7" rx="2" fill="#ffe28e" ${S(1.6)}/><circle cx="-23" cy="-11" r="3" fill="#ef6b78"/>
        ${flash}
      </g>`;
    },
  });

  // ---- back: behind the pet, plus what shows in front (a tie, straps) ----
  // f = { x, y, h, g, b (half width at the bottom), d (length) }
  const straps = (f, color) => [-1, 1].map((s) => {
    const x = s * f.h * 0.62;
    return `<path d="M${x - s * 2} ${f.g * 0.3 - 6} Q${x + s * 1} ${f.g + 24} ${s * f.h * 0.98} ${f.g + 46}" fill="none" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M${x - s * 2} ${f.g * 0.3 - 6} Q${x + s * 1} ${f.g + 24} ${s * f.h * 0.98} ${f.g + 46}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"/>`;
  }).join("");
  const BACK = {
    cape: {
      behind: (f) => {
        const { h, b, d } = f;
        const w = (b * 2) / 5;
        let hem = "";
        for (let i = 0; i < 5; i += 1) hem += `Q${b - w * (i + 0.5)} ${d + 13} ${b - w * (i + 1)} ${d - (i === 4 ? 4 : 0)} `;
        return `<path d="M${-h * 0.8} -14 Q${-h - 14} 10 ${-b} ${d - 4} L${b} ${d - 4} Q${h + 14} 10 ${h * 0.8} -14Z" fill="#6c7fd8"/>
        <path d="M${-h * 0.8} -14 Q${-h - 14} 10 ${-b} ${d - 4} Q${-b + w * 0.5} ${d + 13} ${-b + w} ${d} Q${-b + w * 1.5} ${d + 13} ${-b + w * 2} ${d} Q0 ${d + 13} ${b - w * 2} ${d} Q${b - w * 1.5} ${d + 13} ${b - w} ${d} Q${b - w * 0.5} ${d + 13} ${b} ${d - 4} Q${h + 14} 10 ${h * 0.8} -14Z" fill="#6c7fd8" ${S()}/>
        ${[-1, 1].map((s) => `<path d="${star(s * (b - 14), d * 0.78, 8.5, s * 10)}" fill="#ffd257"/><path d="${star(s * (h + (b - h) * 0.5 + 1), d * 0.42, 6, -s * 8)}" fill="#ffd257"/>`).join("")}`;
      },
      front: (f, covered) => `${band(f, 5, 5, "#8c9cec", 2)}${covered ? "" : `<path d="${star(0, f.g + 2, 15)}" fill="#ffd257" ${S(2.4)}/>`}`,
    },
    wings: {
      behind: (f) => [-1, 1].map((s) => `<g transform="translate(${s * f.h * 0.72} ${f.g + 22}) scale(${s} 1)">
        <path d="M0 0 Q14 -62 58 -58 Q88 -48 72 -14 Q56 8 0 6Z" fill="#ffb7cf" ${S()}/>
        <path d="M0 4 Q52 6 64 28 Q62 56 36 50 Q12 40 0 10Z" fill="#c9b4f2" ${S()}/>
        <path d="M34 -18 Q44 -44 60 -44 Q70 -36 60 -20 Q48 -10 34 -18Z" fill="#ffe3ec"/><circle cx="46" cy="30" r="8" fill="#efe6ff"/>
      </g>`).join(""),
      front: () => "",
    },
    rocket: {
      behind: (f) => [-1, 1].map((s) => `<g transform="translate(${s * (f.h + 12)} ${f.g - 6})">
        <path d="M-11 62 Q-13 84 0 98 Q13 84 11 62Z" fill="#ffb14a" ${S()}/><path d="M-5 64 Q-6 76 0 84 Q6 76 5 64Z" fill="#fff0a8"/>
        <path d="M-14 56 L-10 66 H10 L14 56Z" fill="#9aa7b8" ${S()}/>
        <path d="M-18 2 Q-18 -26 0 -34 Q18 -26 18 2 V52 Q0 60 -18 52Z" fill="#f4f7fb" ${S()}/>
        <path d="M-17 -7 Q-14 -28 0 -34 Q14 -28 17 -7 Q0 0 -17 -7Z" fill="#ef6a6a" ${S()}/>
        <path d="M-18 34 Q0 41 18 34 V44 Q0 51 -18 44Z" fill="#7cc4ee" ${S(2)}/>
        <path d="M-10 6 V26" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      </g>`).join(""),
      front: (f) => straps(f, "#ef6a6a"),
    },
    bag: {
      behind: (f) => { const w = f.h + 24; const t = f.g - 14; const e = f.d - 14; return `
        ${[-1, 1].map((s) => `<path d="M${s * (w - 4)} ${e - 40} Q${s * (w + 17)} ${e - 40} ${s * (w + 17)} ${e - 24} Q${s * (w + 17)} ${e - 7} ${s * (w - 4)} ${e - 7}Z" fill="#ffd257" ${S()}/>`).join("")}
        <path d="M${-w} ${t + 26} Q${-w} ${t} ${-w + 26} ${t} H${w - 26} Q${w} ${t} ${w} ${t + 26} V${e - 14} Q${w} ${e} ${w - 14} ${e} H${-w + 14} Q${-w} ${e} ${-w} ${e - 14}Z" fill="#ff9f5a" ${S()}/>
        <path d="M${-w} ${t + 30} Q0 ${t + 54} ${w} ${t + 30}" fill="none" ${S()}/>`; },
      front: (f) => straps(f, "#ff9f5a"),
    },
  };

  const RAINBOW = ["#f48f9b", "#ffb14a", "#ffd257", "#8fd08a", "#7cc4ee", "#c9b4f2"];
  // Six stripes along one curve, from the body to the tip.
  const swish = (x, y, dx, dy, wide) => {
    const p = [[x, y], [x + dx * 0.5, y + 16], [x + dx * 0.95, y + dy * 0.35], [x + dx, y + dy]];
    const line = (off) => {
      let d = "";
      for (let i = 0; i <= 14; i += 1) {
        const t = i / 14;
        const u = 1 - t;
        const at = (k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k];
        const to = (k) => u * u * (p[1][k] - p[0][k]) + 2 * u * t * (p[2][k] - p[1][k]) + t * t * (p[3][k] - p[2][k]);
        const far = Math.hypot(to(0), to(1)) || 1;
        d += `${i ? "L" : "M"}${(at(0) - (to(1) / far) * off).toFixed(1)} ${(at(1) + (to(0) / far) * off).toFixed(1)}`;
      }
      return d;
    };
    const step = wide / 6;
    return `<path d="${line(0)}" fill="none" stroke="${L}" stroke-width="${wide + 6}" stroke-linejoin="round"/>${RAINBOW.map((c, i) => `<path d="${line((i - 2.5) * step)}" fill="none" stroke="${c}" stroke-width="${(step + 0.8).toFixed(1)}" stroke-linejoin="round"/>`).join("")}<circle cx="${x + dx}" cy="${y + dy}" r="${wide * 0.54}" fill="#fff" ${S()}/>`;
  };
  // The canopy of the 降落傘: (0,0) is the middle of its lower edge.
  const canopy = `<path d="M-92 0 Q-92 -84 0 -86 Q92 -84 92 0 Q77 -14 61 0 Q46 -14 31 0 Q15 -14 0 0 Q-15 -14 -31 0 Q-46 -14 -61 0 Q-77 -14 -92 0Z" fill="#ef6a6a" ${S()}/>
        <path d="M-61 0 Q-54 -62 0 -86 Q-24 -62 -31 0 Q-46 -14 -61 0Z M61 0 Q54 -62 0 -86 Q24 -62 31 0 Q46 -14 61 0Z" fill="#fff8ea" ${S(2)}/><path d="M0 0 V-86" ${S(2)}/><path d="M-78 -26 Q-72 -50 -52 -64" stroke="#ffb3ae" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  Object.assign(BACK, {
    turtle: {
      behind: (f) => { const w = f.h + 36; const y = f.d * 0.46; const h = f.d * 0.6; return `
        <ellipse cx="0" cy="${y}" rx="${w + 7}" ry="${h + 6}" fill="#f3d9a0" ${S()}/><ellipse cx="0" cy="${y}" rx="${w}" ry="${h}" fill="#7cc48a" ${S()}/>
        ${[-1, 1].map((s) => [-0.5, 0, 0.5].map((v) => `<ellipse cx="${s * (w - 14 - Math.abs(v) * 14)}" cy="${y + v * h * 1.05}" rx="11" ry="${h * 0.2}" transform="rotate(${s * v * 50} ${s * (w - 14 - Math.abs(v) * 14)} ${y + v * h * 1.05})" fill="#a9dcb0" ${S(2)}/>`).join("")).join("")}`; },
      front: (f) => straps(f, "#5fae72"),
    },
    chute: {
      behind: (f) => { const w = f.h + 22; const t = f.g - 10; const e = f.d - 18; const open = f.mood === "jump"; return `
        ${open ? `<g class="wear-canopy">${[-92, -61, -31, 31, 61, 92].map((x) => `<path d="M${x} ${-f.top - 8} L${Math.sign(x) * f.h * 0.6} 4" ${S(2)} fill="none"/>`).join("")}<g transform="translate(0 ${-f.top - 8})">${canopy}</g></g>` : ""}
        <path d="M${-w} ${t + 22} Q${-w} ${t} ${-w + 22} ${t} H${w - 22} Q${w} ${t} ${w} ${t + 22} V${e - 14} Q${w} ${e} ${w - 14} ${e} H${-w + 14} Q${-w} ${e} ${-w} ${e - 14}Z" fill="#ef6a6a" ${S()}/>
        ${[-1, 1].map((s) => `<path d="M${s * (w - 9)} ${t + 3} V${e - 3}" stroke="#fff8ea" stroke-width="9"/>`).join("")}`; },
      front: (f) => straps(f, "#ef6a6a"),
    },
    tail: {
      // On the left, where the pets' own tails are not; on the right for one that looks to the left.
      behind: (f) => `<g${f.right ? ` transform="scale(-1 1)"` : ""}><g class="wear-tail">${f.mood === "jump" ? swish(-f.b * 0.35, f.d - 34, -f.b * 0.98, -86, 40) : swish(-f.b * 0.35, f.d - 30, -f.b * 0.86, -44, 40)}</g></g>`,
      front: () => "",
    },
  });

  // Where a thing comes from, on a thing the child does not have yet: the gift for three stamps.
  const GIFT = `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${L}" stroke-width="3.5" stroke-linejoin="round"><rect x="10" y="28" width="44" height="28" rx="4" fill="#f48f9b"/><rect x="6" y="18" width="52" height="13" rx="4" fill="#f7aab5"/><path d="M27 18h10v38H27z" fill="#ffd257"/><path d="M32 18C20 20 14 6 22 6c6 0 10 8 10 12 0-4 4-12 10-12 8 0 2 14-10 12z" fill="#ffd257"/></g></svg>`;

  const DRAW = { head: HEAD, face: FACE, neck: NECK, back: BACK };

  let uid = 0;
  // wear = { head, face, neck, back } of ids (js/wear.js). Returns { behind, front } as svg strings.
  function layers(pet, mood, ids) {
    const fit = Object.prototype.hasOwnProperty.call(FIT, pet) ? FIT[pet] : null;
    const wear = {};
    Object.keys(DRAW).forEach((slot) => {
      const key = String((ids && ids[slot]) || "").replace(/^w-/, "");
      if (Object.prototype.hasOwnProperty.call(DRAW[slot], key)) wear[slot] = key;
    });
    if (!fit || !Object.keys(wear).length) return { behind: "", front: "" };
    const m = (MOOD[pet] || {})[mood] || [1, 0, 0, 0];
    const at = `translate(${m[2]} ${m[3]}) scale(${m[0]}) rotate(${m[1]} 128 90)`;
    const [nx, ny, nh, ng] = fit.neck;
    const nf = { h: nh, g: ng, b: fit.back[0], d: fit.back[1] - ny, top: ny - fit.head[1], mood };
    const neckAt = `translate(${nx} ${ny})`;
    const wrap = (cls, body) => (body ? `<svg class="${cls}" viewBox="0 0 256 256" aria-hidden="true"><g transform="${at}">${body}</g></svg>` : "");
    const back = wear.back ? BACK[wear.back] : null;
    let mid = "";
    const [backHalf, backEnd, bx, by, bh] = fit.back;
    const own = by != null; // no shoulders
    if (back && !own) mid += back.front(nf, Boolean(wear.neck));
    if (wear.neck) mid += NECK[wear.neck](nf);
    if (mid) mid = `<g transform="${neckAt}">${mid}</g>`;
    const underFood = (body) => {
      if (!body || mood !== "eat" || !FOOD[pet]) return body;
      uid += 1;
      const inv = `scale(${1 / m[0]}) translate(${-m[2]} ${-m[3]})`;
      return `<mask id="wf${uid}" maskUnits="userSpaceOnUse" x="-80" y="-80" width="420" height="420"><rect x="-80" y="-80" width="420" height="420" fill="#fff"/><g transform="${inv}">${FOOD[pet].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#000"/>`).join("")}</g></mask><g mask="url(#wf${uid})">${body}</g>`;
    };
    mid = underFood(mid);
    let top = "";
    if (wear.face) {
      const [x1, y1, x2, y2] = fit.eyes;
      const k = Math.min(1.04, Math.hypot(x2 - x1, y2 - y1) / 60);
      const onNose = wear.face === "nose" || wear.face === "stache"; // these sit at the mouth
      const [fx, fy] = onNose && fit.nose ? [fit.nose[0], fit.nose[1] - 16 * k] : [(x1 + x2) / 2, (y1 + y2) / 2];
      const face = `<g transform="translate(${fx} ${fy}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI}) scale(${k})">${FACE[wear.face]()}</g>`;
      top += onNose ? underFood(face) : face;
    }
    if (wear.head) {
      const [x, y, w, r] = fit.head;
      top += `<g transform="translate(${x} ${y}) rotate(${r}) scale(${w / 100})">${HEAD[wear.head]()}</g>`;
    }
    return { behind: back ? wrap("wear-behind", own ? `<g transform="translate(${bx} ${by})">${back.behind({ h: bh, g: 0, b: backHalf, d: backEnd - by, top: by - Math.min(fit.head[1], 60), mood, right: bx > 140 })}</g>` : `<g transform="${neckAt}">${back.behind(nf)}</g>`) : "", front: wrap("wear-front", mid + top) };
  }

  // The thing by itself, for its button.
  const BOX = { crown: [-58, -72, 116, 92], fire: [-64, -66, 128, 88], knit: [-60, -80, 120, 108], straw: [-72, -54, 144, 80],
    round: [-62, -32, 124, 64], star: [-66, -36, 132, 72], dive: [-86, -42, 172, 78], hero: [-80, -46, 160, 74],
    scarf: [-62, -22, 124, 100], bow: [-64, -20, 128, 62], bell: [-64, -18, 128, 72], medal: [-60, -14, 120, 96],
    dino: [-68, -82, 136, 106], chef: [-70, -90, 140, 112], pirate: [-74, -88, 168, 112], nose: [-24, -8, 48, 48], stache: [-66, 6, 132, 46], lei: [-68, -20, 136, 56], camera: [-54, -12, 108, 86] };
  function thumb(item) {
    const key = item.id.replace(/^w-/, "");
    const slot = item.slot;
    const f = { h: 50, g: 12, b: 66, d: 92 };
    if (slot === "head") return `<svg class="wear-thumb" aria-hidden="true" viewBox="${BOX[key].join(" ")}">${HEAD[key]()}</svg>`;
    if (slot === "face") return `<svg class="wear-thumb" aria-hidden="true" viewBox="${BOX[key].join(" ")}">${FACE[key]()}</svg>`;
    if (slot === "neck") return `<svg class="wear-thumb" aria-hidden="true" viewBox="${BOX[key].join(" ")}">${NECK[key](f)}</svg>`;
    return THUMB_BACK[key];
  }
  const THUMB_BACK = {
    cape: `<svg class="wear-thumb" aria-hidden="true" viewBox="-66 -30 132 112"><path d="M-22 -8 Q-44 2 -58 66 Q-46 80 -35 70 Q-23 82 -12 72 Q0 82 12 72 Q23 82 35 70 Q46 80 58 66 Q44 2 22 -8Z" fill="#6c7fd8" ${S()}/><path d="M-20 -6 Q-10 40 -12 71 M20 -6 Q10 40 12 71" stroke="#5566bd" stroke-width="2.6" fill="none"/><path d="${star(-32, 48, 9, 8)}" fill="#ffd257"/><path d="${star(32, 48, 9, -8)}" fill="#ffd257"/><path d="${star(0, 50, 7)}" fill="#ffd257"/><path d="${star(-27, 20, 6)}" fill="#ffd257"/><path d="${star(27, 20, 6)}" fill="#ffd257"/><path d="M0 -4 L-30 -24 Q-36 -6 -22 6 Q-8 8 0 2 Q8 8 22 6 Q36 -6 30 -24Z" fill="#8c9cec" ${S()}/><path d="${star(0, 1, 11)}" fill="#ffd257" ${S(2.2)}/></svg>`,
    wings: `<svg class="wear-thumb" aria-hidden="true" viewBox="-84 -66 168 128">${BACK.wings.behind({ h: 6, g: -22 })}<ellipse cx="0" cy="4" rx="6" ry="20" fill="#fff3df" ${S()}/></svg>`,
    rocket: `<svg class="wear-thumb" aria-hidden="true" viewBox="-52 -46 104 152">${BACK.rocket.behind({ h: 10, g: 6 })}<path d="M-6 14 H6 V34 H-6Z" fill="#9aa7b8" ${S()}/></svg>`,
    bag: `<svg class="wear-thumb" aria-hidden="true" viewBox="-56 -44 112 128"><path d="M-14 -18 Q0 -44 14 -18" fill="none" stroke="${L}" stroke-width="10"/><path d="M-14 -18 Q0 -44 14 -18" fill="none" stroke="#ffd257" stroke-width="5"/><path d="M-38 10 Q-38 -20 -10 -22 H10 Q38 -20 38 10 V66 Q38 76 28 76 H-28 Q-38 76 -38 66Z" fill="#ff9f5a" ${S()}/><path d="M-26 38 H26 V64 Q26 68 22 68 H-22 Q-26 68 -26 64Z" fill="#ffd257" ${S()}/><path d="M-38 12 Q0 30 38 12" fill="none" ${S()}/><path d="M-6 16 h12 v12 h-12Z" fill="#fff3df" ${S(2.2)}/><path d="M-44 34 Q-52 36 -50 58 L-38 58 V34Z M44 34 Q52 36 50 58 L38 58 V34Z" fill="#ffd257" ${S()}/></svg>`,
  };

  Object.assign(THUMB_BACK, {
    turtle: `<svg class="wear-thumb" aria-hidden="true" viewBox="-66 -56 132 116"><ellipse cx="0" cy="4" rx="60" ry="50" fill="#f3d9a0" ${S()}/><ellipse cx="0" cy="0" rx="54" ry="46" fill="#7cc48a" ${S()}/><path d="M-17 -19 L17 -19 L30 2 L17 23 L-17 23 L-30 2Z" fill="#a9dcb0" ${S()}/><path d="M-17 -19 L-27 -39 M17 -19 L27 -39 M30 2 L54 2 M17 23 L26 40 M-17 23 L-26 40 M-30 2 L-54 2" ${S()} fill="none"/><path d="M-12 -11 L6 -11" stroke="#dff3df" stroke-width="5" stroke-linecap="round"/></svg>`,
    chute: `<svg class="wear-thumb" aria-hidden="true" viewBox="-100 -94 200 176"><path d="M-92 0 L-16 50 M-61 0 L-10 48 M-31 0 L-5 48 M31 0 L5 48 M61 0 L10 48 M92 0 L16 50" ${S(2.4)} fill="none"/>${canopy}<path d="M-26 52 Q-26 42 -16 42 H16 Q26 42 26 52 V68 Q26 78 16 78 H-16 Q-26 78 -26 68Z" fill="#ffd257" ${S()}/></svg>`,
    tail: `<svg class="wear-thumb" aria-hidden="true" viewBox="-66 -62 132 116">${swish(44, 26, -82, -56, 40)}</svg>`,
  });

  // What the pet has on in the round button of each place. One with a long back hides a cape: it gets wings.
  function shown(pet, slot) {
    if (slot === "back" && FIT[pet] && FIT[pet].back[2] != null) return "w-wings";
    return { head: "w-crown", face: "w-round", neck: "w-scarf", back: "w-cape" }[slot];
  }

  // The close-up on the round buttons of 打扮: which square of the pet's happy picture shows the place, with
  // the thing for it on. [middle x, middle y, side], in the box of the picture. Worked out from FIT, so a new
  // pet has it as soon as it has its line there.
  function closeUp(pet, slot) {
    const fit = FIT[pet];
    if (!fit) return [128, 128, 256];
    const [hx, hy, hw] = fit.head;
    const [x1, y1, x2, y2] = fit.eyes;
    const [nx, ny, nw] = fit.neck;
    const [ex, ey, apart] = [(x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1)];
    const between = (top, bottom, x, least) => [x, (top + bottom) / 2, Math.max(bottom - top, least)];
    if (slot === "head") return between(hy - 0.79 * hw, Math.max(ey + 0.55 * apart, hy + 20) + 5, hx * 0.6 + ex * 0.4, hw * 1.5);
    if (slot === "face") return [ex, ey + 4, Math.max(apart * 2.7, 130)];
    if (slot === "neck") return between(ey - 0.55 * apart, ny + 1.15 * nw, (nx + ex) / 2, nw * 2.35);
    const side = fit.back[0] * 2 + 60;
    // A friend with a long back: the whole picture, or its face would be cut off.
    return fit.back[2] == null ? [nx, (fit.back[1] + ny) / 2 - side * 0.12, side] : [128, 136, 276];
  }

  return { FIT, MOOD, FOOD, layers, thumb, shown, closeUp, GIFT };
});
