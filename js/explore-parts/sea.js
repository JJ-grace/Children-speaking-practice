(function (root, factory) {
  const part = factory();
  if (typeof module === "object" && module.exports) module.exports = part;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreParts = Object.assign(root.BOBO.exploreParts || {}, { sea: part });
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // More questions of 小小探險家 (大海, 台灣動物, 廚房, 世界). js/explore.js explains the fields and joins them to its own.
  const QUESTIONS = [
  ];
  // What each card is called while it lights up.
  const SAYS = {
  };
  // Which side of a round these themes count as (js/explore.js SIDE_MOST). The rest are 社會.
  const NATURE = [];
  const STEAM = [];
  return { QUESTIONS, SAYS, NATURE, STEAM };
});
