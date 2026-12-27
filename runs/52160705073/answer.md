1. **動畫迴圈關不掉（`tick` / `stop`）**
`stop()` 只呼叫 `cancelAnimationFrame(frame)` 卻沒有設停止旗標，導致在 `draw()` 裡呼叫 `stop()` 後，`tick()` 回到結尾仍會無條件再排下一個 `requestAnimationFrame(tick)`。若 `on.landed()` 或 `on.sound()` 內呼叫 `stop()` 並保留同一個 `stage` 元素（例如原地重繪），舊的迴圈會永遠在背景跑。

2. **重繪時重複觸發 `on.landed()` 與開縫音效（`mount` 末尾 `if (["turn", "shut", "lit", "open"].includes(...))`）**
以 `phase` 為 `"shut"`、`"lit"` 或 `"open"` 重新 `mount` 時，程式會依序執行 `go("shut")`、`go("lit")`、`go("open")`，導致已著地或已打開的狀態又重新觸發 `on.landed()` 與 `sound("lit...")`。只要在 `lit` 或 `open` 階段因轉向或重繪重新呼叫 `mount` 就會重現（不確定外部回呼是否做防重處理）。

3. **（不確定）非待機階段呼叫 `api.turn()` 會卡住並洩漏玩具動畫（`go("turn")`）**
`go("turn")` 沒有清除上一輪的 `front`、`show`、`more`、`flash`、`toy`（未呼叫 `toy.stop()`），也沒有恢復 `machine`/`price`/`book` 的 `visibility` 與 `veil`。若外部在 `open` 階段不重新 `mount` 而直接呼叫 `api.turn(prize, now)`，新回合會被舊畫面蓋住無法操作。

4. **（不確定）`stage` 過矮時算出負數尺寸（`mount` 的 `h` 計算）**
`h = Math.min(H - 92, W * 1.17)` 沒有下限保護，扣掉 `paddingBottom` 後若 `H <= 92`，`h`、`u`、`w` 和扭蛋 `size` 都會變成 0 或負數。在極矮視窗、橫向或安全區變化瞬間呼叫 `mount` 時會發生版面異常。

5. **（不確定）所有圖片寫死 `.webp`（`img()`、`pictures()`）**
扭蛋機圖檔全部使用 `.webp`，iOS 13 及更舊版本的 Safari 不支援該格式。若目標裝置包含舊版 iPhone，開啟扭蛋機頁面會全部破圖。
