// For the walks that play one unit many times in a row: the rewards of a child who has played every unit
// today, so 換一個玩 (js/day-stamps.js) has nothing to offer in between.
const stamps = require("../js/day-stamps.js");
const day = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
module.exports = JSON.stringify(stamps.UNITS.reduce((rewards, unit) => stamps.mark(rewards, day, unit), {}));
