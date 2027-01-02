(function (root, factory) {
  const part = factory();
  if (typeof module === "object" && module.exports) module.exports = part;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreParts = Object.assign(root.BOBO.exploreParts || {}, { feel: part });
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // More questions of 小小探險家 (心情; TY, 2026-12-29: 「額外多15題給情緒」).
  // js/explore.js explains the fields and joins them to its own.
  const QUESTIONS = [
    // 心情
    { id: "angryface", theme: "心情", name: "生氣的臉", level: 1, layout: "tall", say: "哪一張臉，看起來在生氣？", ask: "哪一張臉在生氣？", guesses: ["angry", "smile", "sleepy"], right: "angry", now: "這張臉可能在生氣！", why: "生氣的時候，很多人會皺眉毛，嘴巴閉得緊緊的。" },
    { id: "scaredark", theme: "心情", name: "黑黑的房間", level: 1, layout: "three", say: "晚上房間黑黑的，有點怕，怎麼辦？", ask: "房間黑黑的有點怕，怎麼辦？", guesses: ["tell", "out", "throw"], right: "tell", now: "和爸爸說，我有點怕！", why: "很多人都怕黑，說出來，大人就可以陪一下。" },
    { id: "breatheout", theme: "心情", name: "好生氣怎麼辦", level: 1, layout: "three", say: "好生氣好生氣，可以先怎麼做？", ask: "好生氣，可以先怎麼做？", guesses: ["slow", "hit", "smash"], right: "slow", now: "慢慢吸氣，再慢慢吐氣！", why: "可以生氣，但是不打人。多吸幾次，心裡會比較舒服。" },
    { id: "surprisedface", theme: "心情", name: "嚇一跳的臉", level: 2, layout: "tall", say: "打開盒子，嚇了一跳，是哪一張臉？", ask: "嚇了一跳，是哪一張臉？", guesses: ["wow", "cry", "yawn"], right: "wow", now: "嚇一跳，常常像這樣！", why: "嚇一跳的時候，有的人眉毛會抬高，嘴巴張得圓圓的。" },
    { id: "nervous", theme: "心情", name: "要上台了", level: 2, layout: "three", say: "要上台說話，心跳好快，是什麼心情？", ask: "要上台，心跳好快，怎麼了？", guesses: ["nervous", "bored", "sleepy"], right: "nervous", now: "可能是緊張！", why: "很多人上台都會緊張，先慢慢吸一口氣，再開始說。" },
    { id: "cryok", theme: "心情", name: "可以哭嗎", level: 2, layout: "two", say: "好難過，很想哭，可以哭嗎？", ask: "好難過想哭，可以哭嗎？", guesses: ["yes", "no"], right: "yes", now: "可以哭！", why: "哭沒關係。哭完了，可以和大人說，我為什麼難過。" },
    { id: "praise", theme: "心情", name: "同學得獎了", level: 2, layout: "three", say: "同學畫圖得獎了，好開心，要怎麼說？", ask: "同學得獎了，要怎麼說？", guesses: ["good", "ugly", "tear"], right: "good", now: "說，你畫得好棒！", why: "聽到好聽的話，同學會更開心，我也會跟著開心。" },
    { id: "rainplan", theme: "心情", name: "不能去公園", level: 2, layout: "three", say: "下大雨，不能去公園，好失望，怎麼辦？", ask: "下雨不能去公園，怎麼辦？", guesses: ["indoor", "kick", "rain"], right: "indoor", now: "在家玩積木！", why: "可以說：我好失望。再想一想，在家可以玩什麼。" },
    { id: "quietwait", theme: "心情", name: "同學想靜一靜", level: 3, layout: "three", say: "同學好生氣，說想靜一靜，怎麼做？", ask: "同學說想靜一靜，怎麼做？", guesses: ["wait", "tickle", "laugh"], right: "wait", now: "在旁邊等一等！", why: "生氣要一點時間才會好，等同學不氣了，再和同學說話。" },
    { id: "petfish", theme: "心情", name: "小魚死掉了", level: 3, layout: "three", say: "姐姐的小魚死掉了，好難過，怎麼說？", ask: "小魚死掉了，和姐姐怎麼說？", guesses: ["miss", "laugh", "song"], right: "miss", now: "說，我也想念小魚！", why: "說一說小魚以前的樣子，或畫一張圖，一起想念小魚。" },
    { id: "sayfine", theme: "心情", name: "弟弟說沒事", level: 3, layout: "three", say: "弟弟說沒事，眼睛卻紅紅的，怎麼了？", ask: "說沒事，眼睛紅紅，怎麼了？", guesses: ["sad", "happy", "full"], right: "sad", now: "可能心裡還在難過！", why: "對方看起來很難過的時候，可以問：要不要我陪你？" },
    { id: "jealous", theme: "心情", name: "媽媽抱小寶寶", level: 3, layout: "three", say: "媽媽抱著寶寶，我也要媽媽抱，怎麼辦？", ask: "我也想要媽媽抱，怎麼辦？", guesses: ["tell", "push", "grab"], right: "tell", now: "和媽媽說，我也想抱抱！", why: "很多哥哥姐姐都會這樣想。說出來，媽媽就知道了。" },
    { id: "twofeel", theme: "心情", name: "又開心又害怕", level: 3, layout: "two", say: "第一天上學，又開心又害怕，很奇怪嗎？", ask: "又開心又害怕，很奇怪嗎？", guesses: ["fine", "odd"], right: "fine", now: "一點都不奇怪！", why: "心裡可以同時有兩種心情，很多人都會這樣。" },
    { id: "dogdiffer", theme: "心情", name: "看到大狗", level: 3, layout: "two", say: "看到狗，哥哥笑，弟弟哭，心情一樣嗎？", ask: "哥哥笑，弟弟哭，心情一樣嗎？", guesses: ["differ", "same"], right: "differ", now: "兩個人的心情不一樣！", why: "同一件事，每個人的心情可以不一樣，兩種心情都可以。" },
    { id: "leftout", theme: "心情", name: "好朋友和別人玩", level: 3, layout: "three", say: "好朋友和別人玩，我有點難過，怎麼說？", ask: "好朋友和別人玩，怎麼說？", guesses: ["ask", "never", "snatch"], right: "ask", now: "說，我也想一起玩！", why: "好朋友也可以和別人玩。難過的時候，也能找老師說。" },
  ];
  // What each card is called while it lights up.
  const SAYS = {
    // 心情
    angryface: { angry: "眉毛皺皺的", smile: "嘴巴笑笑的", sleepy: "眼睛閉起來" },
    scaredark: { tell: "和爸爸說，我有點怕", out: "自己跑去外面", throw: "把枕頭丟出去" },
    breatheout: { slow: "慢慢吸氣吐氣", hit: "用力打人", smash: "亂丟玩具" },
    surprisedface: { wow: "眼睛嘴巴大大的", cry: "一直流眼淚", yawn: "一直打哈欠" },
    nervous: { nervous: "緊張", bored: "無聊", sleepy: "想睡覺" },
    cryok: { yes: "可以哭", no: "不可以哭" },
    praise: { good: "和同學說，你畫得好棒", ugly: "和同學說，你畫得好醜", tear: "把同學的畫撕掉" },
    rainplan: { indoor: "在家玩積木", kick: "用力踢門", rain: "一個人跑去淋雨" },
    quietwait: { wait: "在旁邊等一等", tickle: "一直搔同學的癢", laugh: "笑同學臉紅紅" },
    petfish: { miss: "和姐姐說，我也想念小魚", laugh: "和姐姐說，愛哭鬼", song: "大聲唱生日快樂" },
    sayfine: { sad: "心裡難過", happy: "好開心", full: "吃得好飽" },
    jealous: { tell: "和媽媽說，我也想抱抱", push: "把寶寶推開", grab: "搶寶寶的奶瓶" },
    twofeel: { fine: "不奇怪", odd: "很奇怪" },
    dogdiffer: { differ: "不一樣", same: "一樣" },
    leftout: { ask: "和他們說，我也想一起玩", never: "和他們說，不理你們了", snatch: "把他們的球拿走" },
  };
  // Which side of a round these themes count as (js/explore.js SIDE_MOST). The rest are 社會.
  const NATURE = [];
  const STEAM = [];
  return { QUESTIONS, SAYS, NATURE, STEAM };
});
