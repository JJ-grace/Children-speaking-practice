沒有。

- `layers()` 中 `underFood` 每次呼叫都會 `uid += 1`，`mid` 與 `nose`/`stache` 同時觸發 `eat` 遮罩時 id 不會重複，彼此也不會干擾。
- 新增的 `Object.assign(HEAD/FACE/NECK/BACK/THUMB_BACK, ...)` 無鍵名衝突、無缺漏屬性，且使用的 SVG 屬性與 JS 語法（`maskUnits="userSpaceOnUse"`、`Math.sign`、`Math.hypot`）皆相容於 iOS Safari。
