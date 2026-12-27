1. **連按兩下「再轉一次」造成重複扣款且轉蛋流程中斷**
- **檔案**：`js/app.js`
- **哪一段**：第 6487 行
  ```javascript
  if (act === "spin-again") { S.capsule = null; render(); spinCapsule(); return; }
  ```
- **怎麼重現**：金幣充足時轉完扭蛋，對著開獎後的「再轉一次」按鈕（`.cm-more`）快速連續點擊兩下。
- **為什麼是錯**：第一次點擊執行 `spinCapsule()` 扣了 20 枚金幣並進入 `phase = "turn"` 開始播放轉蛋動畫；但因缺乏防連按機制，第二次點擊在動畫剛開始時再次觸發 `spin-again`，無條件執行 `S.capsule = null; render(); spinCapsule();`，直接強制銷毀重置第一次的轉蛋畫面，並立即再扣除 20 枚金幣。連點兩下被重複扣兩次錢，且第一次開出的扭蛋過程被完全中斷吃掉。

2. **金幣不足時點擊「再轉一次」會直接摧毀剛抽中的獎品展示畫面**
- **檔案**：`js/app.js`（第 6487 行）與 `js/capsule-machine.js`（第 184 行）
- **哪一段**：
  `js/capsule-machine.js`：
  ```javascript
  more.push(button(`cm-more${item ? "" : " alone"}${!done && state.coins < state.cost ? " poor" : ""}`, ...));
  ```
  `js/app.js`：
  ```javascript
  if (act === "spin-again") { S.capsule = null; render(); spinCapsule(); return; }
  ```
- **怎麼重現**：只有 20 枚金幣時轉扭蛋，開獎後金幣剩 0 枚，右下角「再轉一次」按鈕變暗（class `poor`）。此時點擊「再轉一次」。
- **為什麼是錯**：`cm-more` 在金幣不足時只加了 `poor` class，未設定 `disabled` 屬性，點擊依然觸發 `spin-again`。程式尚未檢查金幣是否足夠，就先執行 `S.capsule = null; render();`，把剛開出的新物品展示畫面與「拿去玩／穿上去」按鈕瞬間銷毀清空，退回待機扭蛋機。隨後 `spinCapsule()` 檢查到金幣不足僅播放搖頭語音，但小朋友剛抽到的獎品畫面已被銷毀且無法再點擊「拿去玩」。

3. **點擊扭蛋機的「看我的玩具」按鈕無法打開玩具分頁**
- **檔案**：`js/capsule-machine.js`（第 135-136 行）與 `js/app.js`（第 6400 行左右）
- **哪一段**：
  `js/capsule-machine.js`：
  ```javascript
  const book = button("cm-book", "collection", "看我的玩具", {}, icons.svg("album"));
  book.dataset.id = "toys";
  ```
  `js/app.js`：
  ```javascript
  if (act === "collection") {
    S.route = "collection";
    render();
    speech.speak(collLine(collTab()));
    return;
  }
  ```
- **怎麼重現**：在扭蛋機待機畫面，點擊右下角書本圖示按鈕（aria-label 為「看我的玩具」）。
- **為什麼是錯**：按鈕設定了 `data-id="toys"` 意圖開啟玩具收藏，但 `js/app.js` 處理 `act === "collection"` 時，僅將路由切換為 `S.route = "collection"`，完全未讀取按鈕上的 `el.dataset.id` 來將 `S.collTab` 設為 `"toys"`。導致點擊「看我的玩具」後，收藏冊永遠停留在預設的「寵物圖鑑」，語音也播報「這是寵物圖鑑」。

4. **扭蛋尚未拆開時離開頁面再回扭蛋機，開蛋狀態被清空**
- **檔案**：`js/app.js`
- **哪一段**：第 6408 行與第 7998 行
  ```javascript
  function openGacha() {
    S.capsule = null;
    S.capSaid = {};
    S.route = "gacha";
    render();
  }
  ```
- **怎麼重現**：轉扭蛋後，當扭蛋滾落停在畫面中央（`phase: "shut"` 或 `phase: "lit"`）但尚未點開時，點擊頂部的「回首頁」按鈕回到首頁，再點擊首頁的扭蛋機圖示進入。
- **為什麼是錯**：此時金幣已扣除 20 枚，扭蛋正在等待拆開。但從首頁點擊扭蛋機時會呼叫 `openGacha()`，其第一行無條件執行 `S.capsule = null;`，將未拆開的扭蛋狀態直接抹除，畫面回到初始待機的扭蛋機，導致小朋友扣了錢卻無法體驗開蛋動畫與語音。

5. **CSS 使用 `100dvh` 導致 iOS 15.4 以前的 Safari 高度計算失效**
- **檔案**：`css/capsule.css`
- **哪一段**：第 38 行與第 97 行
  ```css
  height: calc(100dvh - 84px - env(safe-area-inset-top));
  min-height: calc(100dvh - 102px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
  ```
- **怎麼重現**：在 iOS 15.4 之前的 iPhone Safari（如 iOS 14 或 15.0～15.3）開啟扭蛋機或玩具收藏頁面。
- **為什麼是錯**：`dvh` 單位在 Safari 15.4 才開始支援，舊版 iOS Safari 會將包含 `100dvh` 的樣式宣告視為無效語法整行捨棄，且此處未提供標準 `vh` 作為 fallback，導致容器高度設定失效，扭蛋機舞台比例與內部元件尺寸崩塌。

6. **CSS 動畫使用獨立 `rotate` 屬性導致舊版 iOS Safari 無法播放搖晃動畫**
- **檔案**：`css/capsule.css`
- **哪一段**：第 47 行與第 91 行
  ```css
  @keyframes cm-no { 20%, 60% { rotate: -4deg; } 40%, 80% { rotate: 4deg; } }
  .cm-use:active, .cm-more:active, .cm-price:active, .cm-book:active { translate: 0 3px; }
  ```
- **怎麼重現**：在 iOS 14.5 以前的 iPhone Safari 上執行，當金幣不足時點擊轉蛋觸發搖頭拒絕動畫，或按壓按鈕。
- **為什麼是錯**：獨立的 `rotate` 與 `translate` 屬性在 iOS 14.5 以前完全不支援（標準寫法為 `transform: rotate(-4deg)` 與 `transform: translateY(3px)`），導致金幣不足時扭蛋機無法播放搖晃拒絕動畫，按鈕也沒有按壓反饋。
