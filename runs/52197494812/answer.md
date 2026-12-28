1. **`js/wear-art.js`（`BACK.tail` 彩虹尾巴超出 `viewBox`，不確定）**：`tail` 在 `bobo` 等全部 10 隻寵物的正常姿勢下，尾端白球圓心在 `x = nx - 1.21 * b`（`bobo` 為 `-23`、最小 `seal` 也有 `5`），加上半徑 `21.6` 後都超出 `viewBox="0 0 256 256"` 左緣（`x < 0`），`jump` 時在 `bobo` 上也會超出。若 CSS 沒對 `.wear-behind` 設 `overflow: visible`，幫任一隻寵物穿上 `w-tail` 就會看到左側尾巴與白球被切掉。

2. **`js/wear-art.js`（`BACK.chute` 降落傘傘面超出 `viewBox`，不確定）**：`jump` 狀態下傘面上緣在寵物座標 `fit.head[1] - 94`（例如 `bobo` 為 `-54`、`penguin` 為 `-47`），套用 `MOOD[pet].jump` 縮放位移後仍為負值（`bobo` 約 `-15.5`、`penguin` 約 `-34`、`cat` 約 `-30`），超出 `viewBox` 上緣。若 CSS 沒對 `.wear-behind` 設 `overflow: visible`，幫 `bobo`／`penguin`／`cat` 等穿上 `w-chute` 並切換到 `jump` 時，傘面上半部會被裁掉。

3. **`js/wear-art.js`（`BACK.turtle` 烏龜殼在 `bobo` 上超出 `viewBox`，不確定）**：`bobo` 的 `neck` 為 `nx = 127, nh = 100`，烏龜殼外層橢圓 `rx = nh + 36 + 7 = 143`，加上描邊後橫跨 `x ≈ -17.3` 到 `271.3`。若 CSS 沒對 `.wear-behind` 設 `overflow: visible`，讓 `bobo` 穿上 `w-turtle` 時龜殼左右兩側會被切平。

4. **`js/wear.js`（`on` / `tap` 傳入 `"me"` 時忽略舊存檔 `rewards.outfit`）**：`keyOf` 與註解都把 `who = "me"` 與空值視為第一隻寵物，但 `on()` 裡 `rewards && !who && own(OLD, rewards.outfit)` 在 `who === "me"` 時為 `false`，會跳過舊存檔的 `outfit` 轉換，連帶讓 `tap()` 誤判是否已穿上。重現方式：用 `{ ownedOutfits: ["hat"], outfit: "hat" }`（無 `wear`）呼叫 `wear.on(rewards, "me")` 會回傳 `{}` 而非 `{ head: "w-crown" }`，呼叫 `wear.tap(rewards, "me", "w-crown")` 也會回傳 `did: "on"` 而非 `"off"`。

（其餘如 `NaN`、SVG 語法錯誤、多件疊穿的 `mask` ID 衝突與 iOS Safari 不支援寫法皆未發現；`globalThis` 已有 `typeof` 防護，新 10 件的 `BOX` 縮圖範圍也都在框內。）
