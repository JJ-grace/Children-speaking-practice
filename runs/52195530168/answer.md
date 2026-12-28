以下是嚴格針對「真實出錯、弄丟寵物/金幣、家庭同步衝突、按鈕失效/卡住、定時器外洩、舊資料讀入毀壞」的檢查報告：

---

### 1. 家庭同步：舊版手機會永久洗掉新版手機的新夥伴（弄丟寵物）
* **哪個函式：** `js/eggs.js` 的 `hatch`、`hatchedMap` 與舊版 `js/store.js` 的 `cleanRewards`
* **怎麼一步一步重現：**
  1. 新版手機 A 孵出新圖鑑夥伴（如水桶蟹 `crab`，`baby.old === false`）。`hatch()` 將真實記錄寫入 `rewards.friends = ["egg-1:crab"]`，替身寫入 `rewards.hatched = ["egg-1:cat"]`。
  2. 透過家庭同步（`js/sync.js`），資料同步至同家庭中尚未升級的舊版手機 B。
  3. 舊版手機 B 讀入資料並存檔。由於舊版 `store.js` 的 `cleanRewards` 白名單沒有 `friends` 欄位，它會**直接將 `rewards.friends` 整體過濾並丟棄**。
  4. 舊版手機 B 再次觸發同步，將失去了 `friends` 的資料合併回雲端與手機 A。
  5. 手機 A 執行 `hatchedMap` 時，因 `rewards.friends` 已消失，只能從 `rewards.hatched` 解析，水桶蟹永久退化並顯示為替身小貓（cat），原本抽到的新寵物徹底遺失。
* **多嚴重：** **極嚴重**。家庭內只要有一台設備未更新，打開使用後就會永久洗掉所有新夥伴，無法恢復。

---

### 2. 家庭同步：兩台新版手機離線各孵一顆蛋，同步合併必定弄丟一隻寵物
* **哪個函式：** `js/eggs.js` 的 `buyEgg` 與 `hatchedMap`
* **怎麼一步一步重現：**
  1. 手機 A 與手機 B 在離線狀態下，各自在第 1 顆蛋的位置點擊購買。因雙方 `eggList` 長度均為 0，生成的蛋 ID 均為 `egg-1`。
  2. 手機 A 將蛋孵出舊夥伴（如小石虎 `leopard`，`baby.old === true`），寫入 `hatched: ["egg-1:leopard"]`。
  3. 手機 B 將蛋孵出新夥伴（如水桶蟹 `crab`，`baby.old === false`），寫入 `friends: ["egg-1:crab"]`。
  4. 兩台手機連網同步，`sync.js` 的 Set 聯集合併後，同時存在 `friends: ["egg-1:crab"]` 與 `hatched: ["egg-1:leopard"]`。
  5. `hatchedMap()` 執行時優先遍歷 `friends`，先執行 `out["egg-1"] = "crab"`；隨後遍歷 `hatched` 時，因 `!out[egg]` 判定為 false，直接跳過 `leopard`。
  6. 手機 A 孵出的小石虎從圖鑑與房間完全消失，但扣除的金幣未退還。
* **多嚴重：** **嚴重**。雙方正常遊玩且付費孵蛋，同步後固定吃掉其中一隻夥伴與金幣。

---

### 3. 計時器在離開頁面後持續運行：圖鑑寵物頁切換至房間未清除 Timer
* **哪個函式：** `js/app.js` 的 `friendDoes`
* **怎麼一步一步重現：**
  1. 點擊收藏進入圖鑑，隨意點擊一隻已遇見的夥伴進入該夥伴的展示頁（`renderFriend`）。
  2. 點擊「叫聲」或「愛吃」按鈕，觸發 `friendDoes`，啟動了 2200 毫秒的計時器：`S.guideTimer = setTimeout(...)`。
  3. 在 2.2 秒內立即點擊第三個按鈕「住哪裡」（`lives`）。
  4. `friendDoes("lives")` 第一行執行 `goPlace(...)` 跳轉到 `place` 視圖並直接 `return`，**完全沒有呼叫 `clearTimeout(S.guideTimer)`**。
  5. 頁面已切換到房間全螢幕，但 2.2 秒前的定時器依然在背景計時。若 2.2 秒內小朋友又點擊收藏進入圖鑑，定時器觸發會導致無預期的 `render()` 畫面跳動。
* **多嚴重：** **中度**。違反 SPA 生命週期，計時器在離開頁面後仍持續殘留執行。

---

### 4. 舊資料 `room` 為 `hatch` 讀入時，`renderPlace` 缺少圖片導致 Safari 破圖
* **哪個函式：** `js/app.js` 的 `renderPlace` 與 `js/places.js` 的 `src`
* **怎麼一步一步重現：**
  1. 舊版 App 玩家離開時正好處於孵蛋房間（存檔中記錄 `rewards.room === "hatch"`）。
  2. 更新本分支後讀入舊存檔，`S.rewards.room` 依然保留字串 `"hatch"`。
  3. 玩家回到場景全螢幕（例如透過某些特定返回觸發 `renderPlace()`），`here()` 回傳 `"hatch"`。
  4. `renderPlace()` 執行 `roomInner("hatch", "tall")`，內部呼叫 `placesApi.src("hatch", "tall")`。
  5. `src` 回傳路徑 `img/places/hatch-tall.webp`。但專案內根本沒有繪製也未提供該直式底圖，iPhone Safari 渲染出破圖（顯示空白或缺失標籤）。
* **多嚴重：** **中度**。舊存檔讀入後視覺損毀，且畫面上會出現不合邏輯的「在孵蛋房間餵寵物」按鈕。
