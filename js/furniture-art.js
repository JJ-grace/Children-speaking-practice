(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.furnitureArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The furniture a child buys for the pets' places. TY, 2026-12-28: 「照這樣畫」: painted softly like the pets
  // and the backgrounds, one picture each in img/furniture, made by scripts/furniture_art. Wallpapers are CSS
  // patterns (see app.css).
  //
  // [width, height] of each piece. The stylesheet gives a piece its width in the room, and the height follows.
  const SIZE = {
    "curtain-pink": [110, 84], "curtain-yellow": [110, 84], "frame": [54, 46], "clock": [48, 48],
    "bunting": [150, 40], "mobile": [70, 64], "balloons": [70, 96], "pendant": [64, 80], "shelf": [70, 86],
    "toybox": [78, 58], "tent": [96, 86], "sofa": [96, 64], "lamp": [46, 96], "bed": [104, 64],
    "piano": [84, 76], "rainbow": [220, 50], "cloudrug": [220, 50], "grassrug": [220, 50], "ball": [40, 40],
    "blocks": [56, 50], "teddy": [50, 54], "sun": [60, 60], "kite": [60, 92], "skybow": [140, 74],
    "fence-wood": [240, 60], "fence-flower": [240, 60], "tree": [100, 128], "appletree": [100, 128],
    "sunflower": [70, 120], "swing": [108, 112], "slide": [118, 104], "flowerbed": [220, 56],
    "pond": [220, 54], "sandbox": [220, 58], "bucket": [44, 48], "wateringcan": [64, 46],
    "mushroom": [44, 44], "gull": [60, 34], "parasol": [70, 90], "surfboard": [40, 96], "palm": [90, 110],
    "deckchair": [80, 64], "sandcastle": [80, 66], "boat": [96, 70], "shell": [40, 34],
    "starfish": [40, 38], "bird": [48, 40], "butterfly": [50, 40], "moon": [44, 44], "pine": [70, 104],
    "treehouse": [90, 110], "logbench": [84, 46], "campfire": [64, 60], "flower": [40, 50],
    "pinecone": [34, 42], "snowcloud": [70, 50], "aurora": [200, 50], "snowman": [60, 90],
    "xmastree": [70, 100], "igloo": [100, 70], "stove": [60, 76], "sled": [90, 50], "rink": [110, 40],
    "snowball": [60, 34], "mittens": [56, 44], "cocoa": [50, 48], "fish": [60, 40], "jellyfish": [50, 60],
    "bubbles": [40, 60], "seaweed": [70, 100], "coral": [80, 90], "sub": [96, 66], "chest": [80, 62],
    "turtle": [96, 64], "seacastle": [90, 100], "crab": [64, 48], "star": [44, 44], "comet": [80, 44],
    "planet": [80, 56], "flag": [60, 96], "telescope": [80, 90], "rocket": [70, 110], "robot": [64, 92],
    "alien": [60, 76], "ufo": [96, 72], "moonrock": [56, 36], "helmet": [56, 54], "cottoncloud": [70, 44],
    "lolli": [60, 104], "cake": [90, 90], "cakehouse": [100, 104], "donut": [80, 70], "icecream": [56, 92],
    "candyjar": [70, 90], "candy": [60, 30], "cookie": [46, 46], "cupcake": [50, 56], "balloon": [60, 96],
    "fireworks": [90, 60], "teacup": [96, 70], "ferris": [100, 110], "popcorn": [70, 92],
    "train": [110, 70], "carousel": [100, 104], "ticket": [60, 36], "pinwheel": [50, 84],
    "cottoncandy": [44, 80], "castleflags": [150, 56], "stainedglass": [66, 84], "chandelier": [90, 84],
    "fireplace": [100, 96], "armor": [70, 112], "harp": [80, 104], "magicmirror": [64, 108],
    "dragon": [110, 96], "throne": [84, 110], "jewel": [60, 52], "wand": [48, 84], "crown": [62, 46],
    "dragonfly": [84, 72], "ptero": [110, 66], "dinoballoon": [80, 104], "dinonest": [108, 72],
    "dinofossil": [94, 100], "dinoslide": [112, 108], "treefern": [84, 112], "hotspring": [112, 78],
    "trirocker": [116, 96], "bone": [64, 40], "footstone": [68, 46], "dinoegg": [46, 56],
    "redlantern": [64, 88], "lampstring": [150, 46], "skylantern": [56, 80], "teastall": [112, 112],
    "takostall": [112, 112], "lampstall": [112, 116], "ringtoss": [112, 84], "fishpool": [112, 78],
    "marbles": [84, 112], "tanghulu": [40, 72], "roastcorn": [56, 60], "fishbag": [48, 66],
  };

  function pic(name, cls) {
    const size = SIZE[name];
    if (!size) return "";
    return `<img class="${cls || "piece"} piece-${name}" src="img/furniture/${name}.webp" width="${size[0]}" height="${size[1]}" alt="" draggable="false">`;
  }

  // The small line drawings of the places, for the buttons that lead there (placeIcon in app.js). They stand
  // beside the other icons, so they keep the icons' style.
  const ICONS = {
    "tree": {
      "w": 100,
      "h": 128,
      "svg": "<path d=\"M42 126 q4 -26 2 -54 h14 q-2 28 4 54 z\" fill=\"#d9a77c\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M51 96 q-8 -6 -14 -4 M52 84 q8 -6 13 -2\" fill=\"none\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"30\" cy=\"54\" r=\"24\" fill=\"#9fd48d\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"72\" cy=\"54\" r=\"24\" fill=\"#9fd48d\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"51\" cy=\"32\" r=\"28\" fill=\"#a8d59a\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M20 60 q8 10 22 6 M58 62 q12 6 22 -4\" fill=\"none\" stroke=\"#7fae73\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M40 22 q6 -6 14 -4\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\"0.7\"/>"
    },
    "parasol": {
          "w": 70,
          "h": 90,
          "svg": "<path d=\"M35 22 V86\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M4 26 Q35 -6 66 26 Q58 20 50 26 Q42 20 35 26 Q28 20 20 26 Q12 20 4 26Z\" fill=\"#f48f9b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M20 26 Q27 6 35 4 M50 26 Q43 6 35 4\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.4\"/>"
    },
    "pine": {
          "w": 70,
          "h": 104,
          "svg": "<rect x=\"30\" y=\"80\" width=\"10\" height=\"20\" rx=\"2\" fill=\"#c9a07a\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M35 4 L56 34 H46 L62 58 H48 L66 84 H4 L22 58 H8 L24 34 H14Z\" fill=\"#7fbf73\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"28\" cy=\"46\" r=\"2.6\" fill=\"#f48f9b\"/><circle cx=\"44\" cy=\"66\" r=\"2.6\" fill=\"#f6c453\"/>"
    },
    "snowman": {
          "w": 60,
          "h": 90,
          "svg": "<circle cx=\"30\" cy=\"62\" r=\"24\" fill=\"#fff\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"30\" cy=\"26\" r=\"16\" fill=\"#fff\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M18 14 H42 V4 H22Z\" fill=\"#4a3a2e\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M14 14 H46\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"25\" cy=\"24\" r=\"2.2\" fill=\"#3f3029\"/><circle cx=\"35\" cy=\"24\" r=\"2.2\" fill=\"#3f3029\"/><path d=\"M30 28 L40 31 L30 32Z\" fill=\"#f6a85a\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M16 42 Q30 48 44 42 L42 48 Q30 52 18 48Z\" fill=\"#f48f9b\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"30\" cy=\"58\" r=\"2.4\" fill=\"#4a3a2e\"/><circle cx=\"30\" cy=\"70\" r=\"2.4\" fill=\"#4a3a2e\"/>"
    },
    "fish": {
      "w": 60,
      "h": 40,
      "svg": "<ellipse cx=\"26\" cy=\"20\" rx=\"20\" ry=\"13\" fill=\"#f6a85a\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M44 20 L58 8 V32Z\" fill=\"#f6a85a\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M24 8 V32\" stroke=\"#fff\" stroke-width=\"4\"/><path d=\"M24 8 V32\" stroke=\"#7b5a45\" stroke-width=\"1.2\" fill=\"none\" opacity=\".0\"/><circle cx=\"14\" cy=\"17\" r=\"1.8\" fill=\"#3f3029\"/><path d=\"M8 23 q3 2 6 0\" fill=\"none\" stroke=\"#7b5a45\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>"
    },
    "rocket": {
      "w": 70,
      "h": 110,
      "svg": "<path d=\"M35 90 Q28 104 35 108 Q42 104 35 90Z\" fill=\"#f6a85a\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M24 70 L8 92 L24 88Z M46 70 L62 92 L46 88Z\" fill=\"#ec5f5b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M35 4 C58 24 58 66 50 88 H20 C12 66 12 24 35 4Z\" fill=\"#f4f8ff\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M24 18 Q35 10 46 18\" fill=\"#ec5f5b\" stroke=\"none\"/><path d=\"M35 4 C42 10 46 14 47 20 Q35 12 23 20 C24 14 28 10 35 4Z\" fill=\"#ec5f5b\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"35\" cy=\"44\" r=\"10\" fill=\"#9fd3f2\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M30 40 q3 -3 6 -2\" stroke=\"#fff\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M26 88 V96 H44 V88\" fill=\"#9aa8b8\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    "lolli": {
      "w": 60,
      "h": 104,
      "svg": "<path d=\"M30 54 V102\" stroke=\"#7b5a45\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M30 54 V102\" stroke=\"#fff6e6\" stroke-width=\"3.6\" stroke-linecap=\"round\"/><circle cx=\"30\" cy=\"30\" r=\"27\" fill=\"#f7a6c5\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M30 30 m0 -17 a17 17 0 1 1 -17 17 a11 11 0 1 1 11 -11 a5 5 0 1 1 -5 5\" fill=\"none\" stroke=\"#fff\" stroke-width=\"5\" stroke-linecap=\"round\"/>"
    },
    "balloon": {
      "w": 60,
      "h": 96,
      "svg": "<path d=\"M22 46 Q18 70 28 94 M40 40 Q44 66 30 94\" fill=\"none\" stroke=\"#7b5a45\" stroke-width=\"1.8\"/><ellipse cx=\"20\" cy=\"26\" rx=\"16\" ry=\"20\" fill=\"#ec5f5b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"42\" cy=\"20\" rx=\"16\" ry=\"20\" fill=\"#5fb6e0\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M18 46 l4 0 l-2 4z M40 40 l4 0 l-2 4z\" fill=\"#7b5a45\"/><path d=\"M12 18 q3 -6 8 -7 M34 12 q3 -6 8 -7\" stroke=\"#fff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\"/>"
    },
    "castle": {
      "w": 100,
      "h": 100,
      "svg": "<rect x=\"24\" y=\"44\" width=\"52\" height=\"52\" fill=\"#d9c8f0\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M24 44 V34 H34 V40 H45 V34 H55 V40 H66 V34 H76 V44Z\" fill=\"#d9c8f0\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"6\" y=\"38\" width=\"22\" height=\"58\" fill=\"#c5aee6\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"72\" y=\"38\" width=\"22\" height=\"58\" fill=\"#c5aee6\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M2 38 L17 10 L32 38Z\" fill=\"#f48f9b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M68 38 L83 10 L98 38Z\" fill=\"#f48f9b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 34 V10\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 10 L66 16 L50 22Z\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M38 96 V74 A12 12 0 0 1 62 74 V96Z\" fill=\"#a9785a\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"12\" y=\"52\" width=\"10\" height=\"13\" rx=\"5\" fill=\"#fff0b8\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"78\" y=\"52\" width=\"10\" height=\"13\" rx=\"5\" fill=\"#fff0b8\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    "volcano": {
      "w": 72,
      "h": 72,
      "svg": "<path d=\"M4 66 Q18 52 25 26 Q36 22 47 26 Q54 52 68 66 Q36 72 4 66Z\" fill=\"#c08d72\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M25 26 Q36 22 47 26 L50 38 Q45 46 41 37 Q37 52 33 38 Q28 46 22 38Z\" fill=\"#f7955f\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"36\" cy=\"25.5\" rx=\"11\" ry=\"3.6\" fill=\"#ffd27a\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"33\" cy=\"14\" rx=\"6.5\" ry=\"5.5\" fill=\"#fff\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"42\" cy=\"8\" rx=\"5.5\" ry=\"4.8\" fill=\"#fff\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M14 60 q6 -5 9 -12\" fill=\"none\" stroke=\"#dcb49a\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
    },
    "lantern": {
      "w": 72,
      "h": 72,
      "svg": "<path d=\"M36 2 V10 M36 62 V70 M31 62 V68 M41 62 V68\" fill=\"none\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"36\" cy=\"36\" rx=\"30\" ry=\"24\" fill=\"#f2655f\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M36 12 V60 M26 13 Q10 36 26 59 M46 13 Q62 36 46 59\" fill=\"none\" stroke=\"#ffc27a\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><rect x=\"24\" y=\"8\" width=\"24\" height=\"7\" rx=\"2\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"24\" y=\"57\" width=\"24\" height=\"7\" rx=\"2\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M13 30 Q15 22 21 19\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\".8\"/>"
    }
  };

  function icon(name) {
    const art = ICONS[name];
    if (!art) return "";
    return `<svg class="piece-${name}" viewBox="0 0 ${art.w} ${art.h}" aria-hidden="true" focusable="false">${art.svg}</svg>`;
  }

  return { SIZE, pic, icon, names: Object.keys(SIZE), icons: Object.keys(ICONS) };
});
