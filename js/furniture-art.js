(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.furnitureArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Drawings for the room furniture, in the same 繪本風 as the icons and story pictures.
  // Each piece is drawn in its own w x h box. Wallpapers are CSS patterns (see app.css).
  const ART = {
    "frame": {
      "w": 54,
      "h": 46,
      "svg": "<rect x=\"3\" y=\"3\" width=\"48\" height=\"40\" rx=\"6\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"10\" y=\"10\" width=\"34\" height=\"26\" rx=\"3\" fill=\"#dff1fb\" stroke=\"#7b5a45\" stroke-width=\"1.8\"/><path d=\"M27 30 c-3 -4 -9 -1 -5 4 l5 4 5 -4 c4 -5 -2 -8 -5 -4z\" fill=\"#f48f9b\"/><path d=\"M10 30 l9 -9 7 7\" fill=\"none\" stroke=\"#9fd48d\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
    },
    "clock": {
      "w": 48,
      "h": 48,
      "svg": "<circle cx=\"24\" cy=\"24\" r=\"21\" fill=\"#fff6e6\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"24\" cy=\"24\" r=\"16\" fill=\"none\" stroke=\"#f48f9b\" stroke-width=\"3\"/><path d=\"M24 14 V24 L31 28\" fill=\"none\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"24\" cy=\"24\" r=\"2.2\" fill=\"#7b5a45\"/>"
    },
    "mobile": {
      "w": 70,
      "h": 64,
      "svg": "<path d=\"M35 0 V14 M10 14 H60 M10 14 V30 M35 14 V40 M60 14 V26\" stroke=\"#c9a888\" stroke-width=\"2\"/><path d=\"M10 30 l3.5 7 7.6 1 -5.5 5.3 1.3 7.6 -6.9 -3.6 -6.9 3.6 1.3 -7.6 -5.5 -5.3 7.6 -1z\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"35\" cy=\"46\" r=\"7\" fill=\"#bcd7f5\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M60 26 a8 8 0 1 0 6 13 a6 6 0 1 1 -6 -13z\" fill=\"#fde7c8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    "shelf": {
      "w": 70,
      "h": 86,
      "svg": "<rect x=\"3\" y=\"3\" width=\"64\" height=\"80\" rx=\"6\" fill=\"#e9c39b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M3 30 H67 M3 57 H67\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"12\" y=\"10\" width=\"8\" height=\"19\" rx=\"2\" fill=\"#f48f9b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"21\" y=\"12\" width=\"8\" height=\"17\" rx=\"2\" fill=\"#bcd7f5\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"30\" y=\"9\" width=\"8\" height=\"20\" rx=\"2\" fill=\"#a9dcc8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"52\" cy=\"22\" r=\"6\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"12\" y=\"38\" width=\"22\" height=\"18\" rx=\"3\" fill=\"#fff6e6\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M44 56 q8 -18 16 0\" fill=\"#9fd48d\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    "toybox": {
      "w": 78,
      "h": 58,
      "svg": "<rect x=\"3\" y=\"14\" width=\"72\" height=\"41\" rx=\"7\" fill=\"#f7a8a8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"1\" y=\"8\" width=\"76\" height=\"12\" rx=\"5\" fill=\"#f48f9b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"18\" cy=\"7\" r=\"7\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M54 8 l6 -10 6 10z\" fill=\"#a9dcc8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M28 34 h22\" stroke=\"#fff\" stroke-width=\"4\" stroke-linecap=\"round\"/>"
    },
    "sofa": {
      "w": 96,
      "h": 64,
      "svg": "<rect x=\"12\" y=\"6\" width=\"72\" height=\"34\" rx=\"14\" fill=\"#a9dcc8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"3\" y=\"26\" width=\"90\" height=\"28\" rx=\"12\" fill=\"#bfe6d6\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"3\" y=\"22\" width=\"18\" height=\"32\" rx=\"9\" fill=\"#a9dcc8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"75\" y=\"22\" width=\"18\" height=\"32\" rx=\"9\" fill=\"#a9dcc8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M14 54 v8 M82 54 v8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"48\" cy=\"22\" r=\"7\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    "lamp": {
      "w": 46,
      "h": 96,
      "svg": "<path d=\"M8 30 L16 4 H30 L38 30 Z\" fill=\"#fde7c8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M23 30 V86\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"23\" cy=\"88\" rx=\"16\" ry=\"6\" fill=\"#e9c39b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M14 22 q9 4 18 0\" stroke=\"#f6c453\" stroke-width=\"2.4\" fill=\"none\"/>"
    },
    "rainbow": {
      "w": 220,
      "h": 50,
      "svg": "<ellipse cx=\"110\" cy=\"25\" rx=\"108\" ry=\"23\" fill=\"#f7a8a8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"110\" cy=\"25\" rx=\"88\" ry=\"17\" fill=\"#f6c453\"/><ellipse cx=\"110\" cy=\"25\" rx=\"68\" ry=\"12\" fill=\"#a9dcc8\"/><ellipse cx=\"110\" cy=\"25\" rx=\"46\" ry=\"7\" fill=\"#bcd7f5\"/>"
    },
    "bunting": {
      "w": 150,
      "h": 40,
      "svg": "<path d=\"M2 6 Q75 22 148 6\" fill=\"none\" stroke=\"#c9a888\" stroke-width=\"2\"/><path d=\"M8 11 l10 22 l10 -21 z\" fill=\"#f48f9b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M31 14 l10 22 l10 -21 z\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M54 14 l10 22 l10 -21 z\" fill=\"#a9dcc8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M77 14 l10 22 l10 -21 z\" fill=\"#bcd7f5\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M100 14 l10 22 l10 -21 z\" fill=\"#f7a8a8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M123 11 l10 22 l10 -21 z\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
    },
    "balloons": {
      "w": 70,
      "h": 96,
      "svg": "<path d=\"M20 44 q4 20 14 50 M48 40 q-4 22 -14 54 M34 48 v46\" stroke=\"#c9a888\" stroke-width=\"1.8\" fill=\"none\"/><ellipse cx=\"20\" cy=\"26\" rx=\"15\" ry=\"18\" fill=\"#f48f9b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"24\" rx=\"15\" ry=\"18\" fill=\"#bcd7f5\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"35\" cy=\"34\" rx=\"14\" ry=\"17\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M14 18 q2 -6 8 -7 M44 16 q2 -6 8 -7\" stroke=\"#fff\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/>"
    },
    "pendant": {
      "w": 64,
      "h": 80,
      "svg": "<path d=\"M32 0 V30\" stroke=\"#c9a888\" stroke-width=\"2\"/><path d=\"M8 58 Q8 30 32 30 Q56 30 56 58 Z\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"32\" cy=\"60\" rx=\"10\" ry=\"6\" fill=\"#fff6c8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M16 50 q4 -12 14 -15\" stroke=\"#fff\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/>"
    },
    "tent": {
      "w": 96,
      "h": 86,
      "svg": "<path d=\"M48 4 L92 82 H4 Z\" fill=\"#f7a8a8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M48 4 L36 82 H60 Z\" fill=\"#fff6e6\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M48 4 L48 82\" stroke=\"#7b5a45\" stroke-width=\"2\"/><path d=\"M14 64 H82\" stroke=\"#fff\" stroke-width=\"3\" stroke-dasharray=\"6 6\"/><path d=\"M48 4 l8 -4\" stroke=\"#7b5a45\" stroke-width=\"2\"/><path d=\"M56 0 l10 3 -10 4z\" fill=\"#f6c453\"/>"
    },
    "plant": {
      "w": 40,
      "h": 76,
      "svg": "<path d=\"M20 52 q-12 -30 2 -48 q14 26 -2 48z\" fill=\"#a8d59a\" stroke=\"#7fae73\" stroke-width=\"2\"/><path d=\"M20 52 q-18 -14 -16 -28 q16 6 16 28z\" fill=\"#bfe3ae\" stroke=\"#7fae73\" stroke-width=\"2\"/><rect x=\"6\" y=\"50\" width=\"28\" height=\"24\" rx=\"6\" fill=\"#f29f8c\" stroke=\"#c97b6b\" stroke-width=\"2\"/>"
    },
    "bed": {
      "w": 104,
      "h": 64,
      "svg": "<rect x=\"4\" y=\"4\" width=\"22\" height=\"56\" rx=\"6\" fill=\"#e9c39b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"10\" y=\"28\" width=\"90\" height=\"24\" rx=\"8\" fill=\"#fff6e6\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"10\" y=\"38\" width=\"90\" height=\"16\" rx=\"6\" fill=\"#bcd7f5\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"28\" y=\"20\" width=\"26\" height=\"14\" rx=\"7\" fill=\"#fff\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M16 52 v10 M94 52 v10\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M60 44 h30\" stroke=\"#fff\" stroke-width=\"3\" stroke-dasharray=\"5 5\"/>"
    },
    "piano": {
      "w": 84,
      "h": 76,
      "svg": "<rect x=\"4\" y=\"4\" width=\"76\" height=\"46\" rx=\"8\" fill=\"#f48f9b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"10\" y=\"30\" width=\"64\" height=\"16\" rx=\"2\" fill=\"#fff\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"18\" y=\"30\" width=\"5\" height=\"9\" fill=\"#7b5a45\"/><rect x=\"28\" y=\"30\" width=\"5\" height=\"9\" fill=\"#7b5a45\"/><rect x=\"38\" y=\"30\" width=\"5\" height=\"9\" fill=\"#7b5a45\"/><rect x=\"48\" y=\"30\" width=\"5\" height=\"9\" fill=\"#7b5a45\"/><rect x=\"58\" y=\"30\" width=\"5\" height=\"9\" fill=\"#7b5a45\"/><rect x=\"68\" y=\"30\" width=\"5\" height=\"9\" fill=\"#7b5a45\"/><path d=\"M14 50 v22 M70 50 v22\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M22 14 q6 -4 10 2 M44 12 q6 -4 10 2\" stroke=\"#fff\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/>"
    },
    "cloudrug": {
      "w": 220,
      "h": 50,
      "svg": "<path d=\"M30 40 q-26 0 -22 -16 q4 -14 24 -10 q8 -14 30 -10 q14 -10 40 -6 q20 -10 44 -2 q20 -6 34 6 q24 0 24 16 q0 14 -26 12 z\" fill=\"#ffffff\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M60 30 q40 6 100 0\" stroke=\"#bcd7f5\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/>"
    },
    "grassrug": {
      "w": 220,
      "h": 50,
      "svg": "<ellipse cx=\"110\" cy=\"25\" rx=\"108\" ry=\"23\" fill=\"#bfe3ae\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M40 30 q3 -8 6 0 q3 -8 6 0\" stroke=\"#7fae73\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M64 24 q3 -8 6 0 q3 -8 6 0\" stroke=\"#7fae73\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M88 30 q3 -8 6 0 q3 -8 6 0\" stroke=\"#7fae73\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M112 24 q3 -8 6 0 q3 -8 6 0\" stroke=\"#7fae73\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M136 30 q3 -8 6 0 q3 -8 6 0\" stroke=\"#7fae73\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M160 24 q3 -8 6 0 q3 -8 6 0\" stroke=\"#7fae73\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"70\" cy=\"18\" r=\"3\" fill=\"#f48f9b\"/><circle cx=\"150\" cy=\"30\" r=\"3\" fill=\"#f6c453\"/>"
    },
    "ball": {
      "w": 40,
      "h": 40,
      "svg": "<circle cx=\"20\" cy=\"20\" r=\"17\" fill=\"#fff6e6\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M20 3 A17 17 0 0 1 37 20 L20 20 Z\" fill=\"#f48f9b\"/><path d=\"M3 20 A17 17 0 0 0 20 37 L20 20 Z\" fill=\"#bcd7f5\"/><path d=\"M20 37 A17 17 0 0 0 37 20 L20 20 Z\" fill=\"#f6c453\"/><circle cx=\"20\" cy=\"20\" r=\"17\" fill=\"none\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"20\" cy=\"20\" r=\"3\" fill=\"#fff\" stroke=\"#7b5a45\" stroke-width=\"1.6\"/>"
    },
    "blocks": {
      "w": 56,
      "h": 50,
      "svg": "<rect x=\"3\" y=\"24\" width=\"24\" height=\"24\" rx=\"4\" fill=\"#bcd7f5\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"29\" y=\"24\" width=\"24\" height=\"24\" rx=\"4\" fill=\"#f6c453\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"16\" y=\"2\" width=\"24\" height=\"24\" rx=\"4\" fill=\"#f48f9b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M23 9 l10 10 M33 9 l-10 10\" stroke=\"#fff\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>"
    },
    "teddy": {
      "w": 50,
      "h": 54,
      "svg": "<circle cx=\"12\" cy=\"10\" r=\"7\" fill=\"#d9a77c\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"38\" cy=\"10\" r=\"7\" fill=\"#d9a77c\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"25\" cy=\"40\" rx=\"17\" ry=\"13\" fill=\"#e9c39b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"25\" cy=\"20\" r=\"14\" fill=\"#e9c39b\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"20\" cy=\"18\" r=\"1.8\" fill=\"#7b5a45\"/><circle cx=\"30\" cy=\"18\" r=\"1.8\" fill=\"#7b5a45\"/><ellipse cx=\"25\" cy=\"24\" rx=\"5\" ry=\"3.6\" fill=\"#fff6e6\"/><circle cx=\"25\" cy=\"23\" r=\"1.4\" fill=\"#7b5a45\"/>"
    },
    "curtain-pink": {
      "w": 110,
      "h": 84,
      "svg": "<path d=\"M4 4 H106\" stroke=\"#c9a888\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M8 6 H40 Q30 40 40 80 H8 Z\" fill=\"#f7a8a8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M102 6 H70 Q80 40 70 80 H102 Z\" fill=\"#f7a8a8\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M16 10 v64 M24 10 v62 M94 10 v64 M86 10 v62\" stroke=\"#fff\" stroke-width=\"2\" opacity=\".6\"/>"
    },
    "curtain-yellow": {
      "w": 110,
      "h": 84,
      "svg": "<path d=\"M4 4 H106\" stroke=\"#c9a888\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M8 6 H40 Q30 40 40 80 H8 Z\" fill=\"#f9d77a\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M102 6 H70 Q80 40 70 80 H102 Z\" fill=\"#f9d77a\" stroke=\"#7b5a45\" stroke-width=\"2.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"18\" cy=\"20\" r=\"2.4\" fill=\"#fff\"/><circle cx=\"28\" cy=\"40\" r=\"2.4\" fill=\"#fff\"/><circle cx=\"18\" cy=\"60\" r=\"2.4\" fill=\"#fff\"/><circle cx=\"92\" cy=\"20\" r=\"2.4\" fill=\"#fff\"/><circle cx=\"82\" cy=\"40\" r=\"2.4\" fill=\"#fff\"/><circle cx=\"92\" cy=\"60\" r=\"2.4\" fill=\"#fff\"/>"
    }
  };

  function svg(name, cls) {
    const piece = ART[name];
    if (!piece) return "";
    return `<svg class="${cls || "piece"} piece-${name}" viewBox="0 0 ${piece.w} ${piece.h}" aria-hidden="true" focusable="false">${piece.svg}</svg>`;
  }

  return { svg, names: Object.keys(ART) };
});
