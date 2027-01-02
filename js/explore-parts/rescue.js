(function (root, factory) {
  const part = factory();
  if (typeof module === "object" && module.exports) module.exports = part;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreParts = Object.assign(root.BOBO.exploreParts || {}, { rescue: part });
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 寵物救援隊 (TY, 2027-01-02: 「再想其他的 魔法畫筆沒什麼變化」, 「三個都畫」, 「123」). Somebody is in trouble and the
  // child picks a tool. The same tools come in every scene, and each of them has an ending of its own.
  // js/explore.js explains the fields, and says how often a scene comes (RESCUE). One more here:
  //   ends  what happens with each of the other tools: funny, never harmful. It is shown and said first, then
  //         the right one (js/app.js exReveal), and the page of the explanation has a small button for each.
  const SINGLE = ["soap", "fan", "magnet"];
  const QUESTIONS = [
    { id: "resring", name: "泳圈裡的熊貓", level: 1, say: "熊貓卡在泳圈裡，用什麼救牠？", ask: "熊貓卡住了，用什麼救牠？", guesses: SINGLE, right: "soap", now: "熊貓出來了！", why: "肥皂水滑滑的，抹一圈，泳圈就不會卡得那麼緊。", ends: { fan: "搧一搧，熊貓好涼，可是還是卡住！", magnet: "泳圈不是鐵做的，磁鐵吸不動，只吸來一個鐵鍋！" } },
    { id: "resboat", name: "不會動的帆船", level: 1, say: "沒有風，小帆船不動了，用什麼救它？", ask: "帆船不動了，用什麼救它？", guesses: SINGLE, right: "fan", now: "帆船往前走了！", why: "扇子搧出風，風推著帆，小帆船就往前走。", ends: { soap: "小帆船長出泡泡鬍子，還是不會走！", magnet: "帆船是木頭做的，磁鐵吸不動，只吸來一個鐵罐！" } },
    { id: "resrobot", name: "水盆裡的機器人", level: 1, say: "鐵做的小機器人掉進水盆，用什麼救它？", ask: "機器人掉進水盆，用什麼救？", guesses: SINGLE, right: "magnet", now: "機器人上來了！", why: "機器人是鐵做的，磁鐵會吸住鐵，在水裡也可以。", ends: { soap: "水裡都是泡泡，機器人看不見了！", fan: "只搧出小小的波浪，機器人還在水裡！" } },
    { id: "resbubble", name: "快碰到刺的泡泡", level: 1, say: "泡泡快要飄到仙人掌了，用什麼救它？", ask: "泡泡快碰到刺了，用什麼救？", guesses: SINGLE, right: "fan", now: "泡泡飄走了，沒有破！", why: "泡泡很輕，扇子搧出風，風就推著泡泡飄走。", ends: { soap: "又多了好多泡泡，可是那一顆還是碰到刺，破掉了！", magnet: "泡泡不是鐵，磁鐵吸不走，碰到刺就破掉了！" } },
    { id: "rescape", name: "濕濕的披風", level: 2, say: "小兔子披風濕了，用什麼讓它快點乾？", ask: "披風濕濕的，用什麼快點乾？", guesses: SINGLE, right: "fan", now: "披風乾了！", why: "風會把披風上的水氣帶走，所以乾得比較快。", ends: { soap: "變得更濕，還長出好多泡泡！", magnet: "磁鐵吸不走水，披風還是濕濕的！" } },
    { id: "resnails", name: "沙子裡的鐵釘", level: 2, say: "好多鐵釘掉進沙子裡，用什麼找最快？", ask: "鐵釘掉進沙子，用什麼找？", guesses: SINGLE, right: "magnet", now: "鐵釘都吸上來了！", why: "磁鐵會吸住鐵釘，手不用伸進沙子裡。真的釘子要請大人撿。", ends: { soap: "沙子都是泡泡，鐵釘還在裡面！", fan: "沙子飛起來了，鐵釘還在裡面！" } },
    { id: "resduck", name: "身上有油的小鴨", level: 2, say: "小鴨身上沾到好多油，用什麼救牠？", ask: "小鴨身上有油，用什麼救牠？", guesses: SINGLE, right: "soap", now: "小鴨變乾淨了！", why: "只用水很難洗掉油，肥皂水可以把油帶走，救鳥的人也這樣做。", ends: { fan: "羽毛吹得翹翹的，可是油還在！", magnet: "磁鐵吸不走油，小鴨還是油油的！" } },
    { id: "reswell", name: "井裡的鐵水桶", level: 3, say: "鐵水桶掉進深深的井裡，要用哪兩樣？", ask: "水桶掉進井裡，用哪兩樣？", guesses: ["ropemagnet", "fanmagnet", "ropesoap"], right: "ropemagnet", now: "水桶拉上來了！", why: "磁鐵吸住鐵水桶，長長的繩子把它拉上來。井很危險，不要自己靠近。", ends: { fanmagnet: "沒有繩子，磁鐵放不到那麼深！", ropesoap: "繩子放下去了，可是吸不住水桶，只有好多泡泡！" } },
    { id: "resducky", name: "乾淨又蓬蓬的小鴨", level: 3, say: "小鴨油油的，洗乾淨再弄乾，用哪兩樣？", ask: "洗乾淨再弄乾，用哪兩樣？", guesses: ["soapfan", "soapmagnet", "ropefan"], right: "soapfan", now: "小鴨乾淨又蓬蓬的！", why: "肥皂水把油帶走，用水沖一沖，扇子再搧出風，羽毛就乾得比較快。", ends: { soapmagnet: "油洗掉了，可是羽毛還是濕濕的！", ropefan: "羽毛吹得翹翹的，可是油還在！" } },
    { id: "rescar", name: "掉進水裡的小鐵車", level: 3, say: "鐵車掉進水盆，拿出來弄乾，用哪兩樣？", ask: "拿出來再弄乾，用哪兩樣？", guesses: ["fanmagnet", "ropemagnet", "soapfan"], right: "fanmagnet", now: "小鐵車乾了！", why: "磁鐵把小鐵車吸上來，扇子搧出風，就乾得比較快。鐵濕濕的很容易生鏽。", ends: { ropemagnet: "拿出來了，可是小鐵車還是濕濕的！", soapfan: "泡泡飛來飛去，小鐵車還在水裡！" } },
  ].map((row) => ({ theme: "救援隊", layout: "three", all: true, ...row }));
  // What each card is called while it lights up.
  const TOOLS = {
    soap: "肥皂水", fan: "扇子", magnet: "磁鐵",
    ropemagnet: "繩子和磁鐵", fanmagnet: "扇子和磁鐵", ropesoap: "繩子和肥皂水",
    soapfan: "肥皂水和扇子", soapmagnet: "肥皂水和磁鐵", ropefan: "繩子和扇子",
  };
  const SAYS = Object.fromEntries(QUESTIONS.map((row) => [row.id, Object.fromEntries(row.guesses.map((name) => [name, TOOLS[name]]))]));
  return { QUESTIONS, SAYS, NATURE: [], STEAM: ["救援隊"] };
});
