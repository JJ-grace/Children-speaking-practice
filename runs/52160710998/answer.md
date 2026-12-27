1. **`js/toy-play.js` `mount()` 的 `tick` 檢查 `el.isConnected` 而非 `box.isConnected`（rAF 沒收掉）**：若沒先呼叫舊的 `stop()` 就對同一個 `el` 再次呼叫 `mount()`，`el.textContent = ""` 會拆掉舊 `box`，但 `el.isConnected` 仍是 `true`，舊的 `requestAnimationFrame` 會永久空轉。重現方式：對已在頁面上的同一個 `el` 連續呼叫兩次 `mount(el, "tramp", friends)` 且不呼叫前次的 `stop()`，舊玩具的 `draw` 仍會每幀執行。

2. **`js/toy-play.js` `mount()` 在 `el` 尚未掛進 DOM 時呼叫會卡住（不確定）**：`tick` 開頭遇到 `!el.isConnected` 就直接 `return` 結束迴圈，若呼叫端在插入頁面之前就呼叫 `mount()`，動畫會在第一幀後永遠停掉。重現方式：建立還沒 `append` 的 `el` 並呼叫 `mount(el, "bubble", friends)`，隔超過一幀再放進頁面，玩具會停在 `t = 0` 不動。

3. **`js/toy-play.js` `PLAY[art]` / `pet()` 未防護空的 `friends`（不確定）**：`PLAY[art](box, friends)` 直接解構 `[me]` 並交給 `pet()` 讀取 `friend.id`，沒有檢查空陣列或 `undefined`。重現方式：呼叫 `mount(el, "tramp", [])` 會直接丟出 `TypeError`。

（`js/toys.js` 沒有發現程式錯誤；兩個檔案也未見現行 iOS Safari 不支援的語法。）
