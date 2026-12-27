### 1. 首頁大圖缺少 `position: relative` 與 `overflow: hidden`，導致所有絕對定位元素脫離容器並溢出
* **檔案和函式**：`css/app.css`（`.home-screen .pet-stage`、`.home-pic`）
* **怎麼重現**：在 iPhone Safari 開啟首頁。
* **為什麼錯**：此分支將 `.home-screen .pet-stage` 原本的樣式覆蓋，移除了 `position: relative;` 與 `overflow: hidden;`，新加入的 `.home-pic` 也未宣告這兩項屬性。但其子元素（`.place-bg`、`.place-moves`、`.stand`、`.pet-shadow`、`.room-window` 等）全為 `position: absolute`。失去定位上下文後，背景圖與寵物會相對於上層甚至整個頁面定位；且圓角（`border-radius: 30px`）無法裁切內容，浮動粒子與背景會直接溢出卡片外，在 iPhone SE 等小螢幕上會遮擋上方金幣列或下方按鈕。
* **怎麼修**：在 `.home-screen .pet-stage` 或 `.home-pic` 補回 `position: relative; overflow: hidden;`。

---

### 2. `renderPlace` 中背景圖與舞台的高寬比嚴重錯位，導致家具飄在空中或陷進地下
* **檔案和函式**：`js/app.js`（`renderPlace`）、`css/app.css`（`.place-world`、`.place-screen .place-bg`）
* **怎麼重現**：點擊首頁大圖進入任何全螢幕房間（`data-screen="place"`）。
* **為什麼錯**：`renderPlace()` 將 `roomInner(place, "tall")` 放在 `<div class="place-world">` 內，這使得背景圖 `.place-bg` 和所有家具 `.piece` 都成為 `.place-world` 的子元素。然而 CSS 中 `.place-world` 的比例是 `aspect-ratio: 402 / 680`，`.place-screen .place-bg` 卻被設為 `aspect-ratio: 402 / 880` 且 `inset: auto 0 0`。家具的百分比定位（如 `bottom: 41%`）是以父容器高 680 計算（約 278px），而 tall 背景圖的地平線是以高 880 計算（HZ=513，距底約 367px），兩者產生近 90px 的垂直落差，所有家具無法落在畫好的地面上，全部嚴重浮空。
* **怎麼修**：將背景圖 `.place-bg` 移出 `.place-world`（作為 `.place-room` 的直接子節點），或者統一 `.place-world` 與 tall 畫布的比例（同為 402/880），使百分比座標基準一致。

---

### 3. 首頁點擊住在孵蛋房間的寵物時，直接跳轉到買蛋介面且寵物憑空消失
* **檔案和函式**：`js/app.js`（`goPlace`、`renderHome`）
* **怎麼重現**：當開放房間住滿時，新孵出的寵物會暫住在孵蛋房間（`where === "hatch"`）。回首頁時隨機輪到這隻寵物站台。小朋友看到它站在孵蛋房間，點擊大圖想去它家玩。
* **為什麼錯**：點擊大圖觸發 `data-act="see-place"`，執行 `goPlace("hatch", "來我家玩！")`。但在 `goPlace` 內有硬編碼攔截：`if (id === "hatch") { if (eggsApi.hatchOpen(S.rewards)) openHatch(); return; }`。這會直接進入照顧蛋／買蛋頁面（`data-screen="hatch"`），語音「來我家玩！」被直接 return 吞掉，且若當前沒有正在孵的蛋，畫面只會顯示「孵蛋房間沒有蛋。按金幣，買一顆蛋。」，剛剛在首頁看到的寵物完全消失，小朋友無法與該寵物互動。
* **怎麼修**：若該處有已孵化的寵物，應如同其他房間一樣進入全螢幕 `place` 視圖進行互動，而不是強制導向 `openHatch()`；或在 `openHatch` 畫面保留暫住該處的寵物站位。

---

### 4. `renderPlace` 餵食按鈕漏傳 `data-id`，導致無法正確識別要餵食的寵物
* **檔案和函式**：`js/app.js`（`renderPlace`）
* **怎麼重現**：在全螢幕房間（`data-screen="place"`）點擊右上角的蘋果按鈕餵食。
* **為什麼錯**：`renderPlace()` 裡的餵食按鈕寫為：
  `<button type="button" class="place-btn go-feed" data-act="nest" aria-label="餵${esc(who.name)}">`
  漏掉了 `data-id="${esc(who.egg)}"`！點擊時事件處理器執行 `openNest(el.dataset.id)`，傳入的是 `undefined`。當該房間有特定寵物蛋 ID 依賴時，`openNest(undefined)` 無法精準鎖定對象，與首頁的 `data-id="${esc(pet.egg)}"` 實作不一致。
* **怎麼修**：在 `renderPlace()` 的 `go-feed` 按鈕補上 `data-id="${esc(who.egg)}"`。

---

### 5. `nextSeat` 缺少防禦，在 `seats()` 為空時會觸發 `TypeError` 白屏崩潰
* **檔案和函式**：`js/app.js`（`nextSeat`）、`js/places.js`（`pickSeat`）
* **怎麼重現**：新使用者初次進入或特定資料尚未載入、`seats()` 回傳空陣列時進入首頁。
* **為什麼錯**：`placesApi.pickSeat(seats, ...)` 在傳入空陣列時明確會 `return null`。但 `nextSeat()` 沒有檢查回傳值，直接執行：
  `S.lastSeat = pick.egg;`
  `return pick.egg;`
  當 `pick` 為 `null` 時立即拋出 `TypeError: Cannot read properties of null (reading 'egg')`，導致整個首頁渲染中斷、畫面死當白屏。
* **怎麼修**：在 `nextSeat()` 中加入判斷：`if (!pick) return ""; S.lastSeat = pick.egg; return pick.egg;`。

---

### 6. iOS 15.0～15.3 Safari 不支援 `dvh` 單位，導致 `.place-screen` 寬度規則失效
* **檔案和函式**：`css/app.css`（`.place-screen`）
* **怎麼重現**：在運行 iOS 15.0 ~ 15.3 的 iPhone Safari 打開全螢幕房間。
* **為什麼錯**：`.place-screen` 使用了 `width: min(100%, 75dvh);`。Safari 直到 15.4 才支援動態視窗高度單位（`dvh`）。在 15.0～15.3 裝置上，整條 `width` 宣告會被 WebKit 判定為語法錯誤而整行丟棄，且代碼中沒有提供標準 `vh` 或百分比 fallback。
* **怎麼修**：在 `width: min(100%, 75dvh);` 上方加上向後相容宣告：`width: 100%; width: min(100%, 75vh);`。

---

### 7. iPhone SE 上全螢幕房間天空家具與頂部按鈕重疊遮擋
* **檔案和函式**：`css/app.css`（`.place-screen`、`.place-world`、`.place-btn`）
* **怎麼重現**：在 iPhone SE（高度約 548px~667px）進入全螢幕房間。
* **為什麼錯**：`.place-world` 寬 375px 時，依 `aspect-ratio: 402/680` 計算出的高度高達 634px，大於 iPhone SE Safari 的可視高度（約 548px）。因其定位為 `bottom: 0`，頂部會衝出螢幕上方約 86px。而在 `.place-world` 內部 `top: 27%` 的天空道具（sky spots）垂直位置約在 (634 * 0.27) - 86 ≈ 85px 處，正好與頂部 `top: calc(12px + env(...))` 且高 62px 的 `.place-btn`（按鈕群）重疊，導致按鈕完全遮擋家具，或造成點擊誤觸。
* **怎麼修**：在小螢幕高度媒體查詢中限制 `.place-world` 的最大高度，或調低天空道具在小螢幕時的比例，並調整按鈕邊距。

---

### 8. 無障礙：全螢幕房間打開「全部的家」浮層時，底層功能按鈕仍可被聚焦與點擊
* **檔案和函式**：`js/app.js`（`renderPlace`）
* **怎麼重現**：在全螢幕房間點擊右上角「全部的家」，浮層打開後，開啟 iOS VoiceOver 進行手勢滑動導覽。
* **為什麼錯**：`renderPlace()` 將 `.place-screen` 與 `${S.roomMap ? renderRoomMap() : ""}` 作為同級節點輸出。當浮層彈出時，背後的 `.place-screen` 及其內部按鈕（回首頁、餵食、寵物）沒有加上 `aria-hidden="true"` 或 `inert`。視障幼童使用 VoiceOver 滑動時會直接選取到底層被遮住的按鈕，造成嚴重的焦點混亂與誤觸。
* **怎麼修**：當 `S.roomMap` 為 true 時，為 `.place-screen` 加上 `aria-hidden="true"` 並設定 `pointer-events: none`。

---

### 9. 背景運動粒子與全螢幕高解析海浪動畫無限制運行，造成發熱與嚴重耗電
* **檔案和函式**：`js/places.js`（`motion`）、`css/app.css`（`.place-moves`、`.mv-foam0`、`.mv-foam1`、`.twinkle`）
* **怎麼重現**：在 iPhone 上停留於首頁或全螢幕房間（特別是海邊、雪地、太空）。
* **為什麼錯**：
  1. 海邊使用了兩張 1100px 寬的高解析度泡沫圖片（`foam0.webp`、`foam1.webp`），以 5 秒和 7 秒週期持續進行 `transform` 無限循環位移，這會在移動端引起高頻率的合成層重繪。
  2. 太空的 `.twinkle` 使用帶有 `radial-gradient` 的節點做連續縮放與透明度變化，GPU 負擔極大。
  3. 雪地同時有 12 個節點在做無限漂落動畫。幼兒 app 常被放置在一旁，這些動畫會在無操作時持續消耗電池並導致 iPhone 顯著發熱。
* **怎麼修**：減少 DOM 粒子數量（如雪地減至 5~6 個），移除 `radial-gradient` 動畫改用純色或靜態小圖，海浪泡沫應適度調慢頻率並使用 `will-change: transform` 限制重繪區域。

---

### 10. `enterPlace` 將瀏覽房間強制寫入持久化儲存，造成家庭同步衝突與首頁判定錯亂
* **檔案和函式**：`js/app.js`（`enterPlace`）
* **怎麼重現**：兩支手機在同一個家庭帳號下。手機 A 正在全螢幕看院子；手機 B 同步後開啟首頁。
* **為什麼錯**：改動後首頁顯示由隨機寵物的所在地（`pet.where`）動態決定，不再依賴固定房間。但 `enterPlace(id)` 每次進入全螢幕都會執行：
  `S.rewards = Object.assign({}, S.rewards, { room: id }); store.saveRewards(S.rewards);`
  這會將暫時點擊進去觀看的房間寫入持久化資料。當兩支手機進行家庭同步時，`rewards.room` 會被 LWW（最後寫入者勝）不斷互相覆蓋，導致依賴 `capsuleApi.currentRoom(S.rewards)` 的功能（如打開商店時預設停留的房間、餵食目標）隨機跳動。
* **怎麼修**：全螢幕瀏覽房間屬於本機介面狀態（UI State），不應直接變更並持久化儲存 `rewards.room`，應維持獨立狀態或只在明確設定寵物住所時寫入。

---

### 11. iOS Safari `<button>` 預設彈性伸縮問題導致首頁大圖寬度塌陷
* **檔案和函式**：`css/app.css`（`.home-screen .pet-stage`、`.home-pic`）
* **怎麼重現**：在 iOS 15 Safari 檢視首頁。
* **為什麼錯**：首頁大圖為 `<button class="pet-stage home-pic ...">`，其父容器為 `.pet-stage-wrap`（宣告了 `display: flex;`）。在 WebKit/Safari 中，`<button>` 元素具有特殊的使用者代理預設樣式，作為 flex item 時若未顯式宣告 `width: 100%`，其寬度不會被 `flex: 1` 正確撐開，而是會塌陷為按鈕內容的固有寬度，導致首頁大圖水平居左或寬度變形。
* **為什麼修**：在 `.home-screen .pet-stage` 或 `.home-pic` 補上 `width: 100%; box-sizing: border-box;`。

---

### 12. （不確定）`homeSeat` 在寵物未被選定時可能返回異常物件
* **檔案和函式**：`js/app.js`（`seats`）
* **怎麼重現**：使用者清除 profile 或初次進入未選擇主寵物時。
* **為什麼錯**：`seats()` 中直接取用 `first = currentPet()`，並執行：
  `const name = (eggsApi.BABIES.find((b) => b.id === first.id) || {}).name || first.blurb;`
  若在初次進入引導流程（尚未挑選主寵物）時，`currentPet()` 若回傳空或不具 `blurb` 的結構，`seats()` 將構造出殘缺的寵物站位物件（`name` 為 undefined），傳入首頁渲染時會讓 `aria-label` 輸出 `"undefined在房間，點一下進去"`。
* **怎麼修**：在 `seats()` 增加防禦預設值：`const name = (first && ((eggsApi.BABIES.find((b) => b.id === first.id) || {}).name || first.blurb)) || "好朋友";`。
