I found two real data-loss faults (both involving clock skew / wrong clocks around `all|<date>` keys) and one minor server-side rolling lag when interoperating with older app versions. I did not find a double-counting bug, repeated-rolling bug, or Taipei/Monday week-boundary bug in `plus`/`monday`/`cut`/`report` under consistent clocks.

---

### 1. `merge` drops `all|<date>` totals from **both** docs and overwrites the server

- **File / function:** `js/sync.js`, `merge()` (lines using `scoreApi.ahead`) and `syncOne()` (`serverText` calculation)
- **Trigger (two cases):**

  **Case A — normal few-minute clock skew across Monday 00:00 Taipei, wiping history from both sides:**
  1. Real time is Monday `2026-12-28 00:05` Taipei (`cut = "2026-12-20"`). Phone A has rolled its history into:
     ```json
     { "score:since|2026-12-01": {"A":[1,0]}, "score:all|2026-12-20|math|1|n": {"A":[50,0]} }
     ```
     and pushed it to the server.
  2. Phone B has already pulled that doc (or just joined), so Phone B's local `doc` has the exact same two keys.
  3. Phone B's clock is 10 minutes slow: Sunday `2026-12-27 23:55` Taipei (`cut = "2026-12-13"`).
  4. Phone B calls `merge(x = docB, y = docA, nowMs)`:
     - `scoreApi.ahead(scoreOf(one.c), "2026-12-27")` returns `["all|2026-12-20|math|1|n"]`.
     - For `[x, y]`: `y` has `2` keys and `1` ahead key → `2 > 1` is **true** (because `since|2026-12-01` is counted as a non-ahead key). Deletes `score:all|2026-12-20|math|1|n` from `x`.
     - For `[y, x]`: `x` now has `1` key (`since|2026-12-01`) and `0` ahead keys → `1 > 0` is **true**. Deletes `score:all|2026-12-20|math|1|n` from `y`.
  5. In `syncOne()`, `serverText = hash(canon(finalize(kind, remote, nowMs)))` does **not** strip `ahead` keys, so `text !== serverText`. Phone B saves `{ "score:since|2026-12-01": {"A":[1,0]} }`, overwrites its `plain.score`, and pushes the wiped doc to the server.

  **Case B — one phone's clock is ahead (e.g., `2027-01-28`, `cut = "2027-01-17"`), syncing with a phone whose clock is right (`2026-12-28`, `cut = "2026-12-20"`):**
  1. Phone A has:
     ```json
     {
       "score:since|2026-12-01": {"A":[1,0]},
       "score:all|2027-01-17|math|1|n": {"A":[50,0]},
       "score:2027-01-28|math|1|n": {"A":[3,0]}
     }
     ```
  2. Phone B has `{ "score:since|2026-12-01": {"B":[1,0]}, "score:2026-12-28|math|1|n": {"B":[2,0]} }`.
  3. On merge, Phone B deletes `score:all|2027-01-17|math|1|n` completely (losing all 50 rolled answers from Phone A, not just overlapping days) and pushes the doc without it to the server. Note that `score:2027-01-28|math|1|n` is not caught by `ahead()` (it only matches `all|`), so it survives on B and makes `Object.keys(scoreOf(other.c)).length > ahead(...).length` true on A's side too when `all|2027-01-17` exists on both phones.
  4. The next time Phone A syncs, it re-rolls B's `2026-12-28` into `all|2027-01-17` and pushes it back; Phone B deletes it again on every sync (ping-pong).

- **What goes wrong:** `scoreApi.ahead()` treats every `all|D` with `D > cut(today)` as removable whenever `other` has *any* non-`ahead` key—including `since|...` (always present after the first answer) or a future day key. This deletes legitimate historical totals (including older weeks that were already rolled into `all|D`), can delete `all|D` from **both** operands of `merge()`, and immediately pushes the truncated doc over the server.
- **Confidence:** High. Every step follows directly from `merge()`, `scoreApi.ahead()`, and `syncOne()` in the provided code.

---

### 2. Answers added on a day `<= D` when an `all|D` key already exists are silently lost on roll

- **File / function:** `js/score.js`, `roll()` (used by `rolled()` in `add()`, `report()`, and `sync.js` `absorb()`, and by `rollScore()` in `sync.js` `merge()`)
- **Trigger:**
  1. Phone A has `plain.score = { "since|2026-12-01": 1, "all|2026-12-13|math|1|n": 5 }` (from itself, or received on join from Phone B where `doc.c` has `{"B":[5,0]}`).
  2. Phone A's clock is set back to `2026-12-10` (`cut = "2026-11-29"`). The child answers 2 math questions on Phone A.
     - `add(box, "2026-12-10", ["math|1|n"])` calls `rolled(box, "2026-12-10")`, which keeps `all|2026-12-13|math|1|n = 5` (since `"2026-12-13" > "2026-11-29"`) and adds `"2026-12-10|math|1|n": 2`.
  3. Phone A's clock is restored to `2026-12-21` (`cut = "2026-12-13"`) **before** syncing with Phone B.
  4. Calling `add()`, `report()`, or `absorb()` runs `rolled(plain.score, "2026-12-21")` using `NUMBERS`:
     - `all = [["2026-12-13", 5]]`, `days = [["2026-12-10", 2]]`.
     - `after("2026-12-13")` is `[]` (strict `day > from`), so `known = [5, 2]`.
     - `Math.max(5, 2) = 5`.
  5. In `absorb()`, `current` also has `all|2026-12-13|math|1|n = 5`, so `diff = 5 - 5 = 0`.
  (If the 5 came from Phone A itself before clock rollback, `roll()` with `DEVICES` in `merge()` likewise computes `Math.max(5, 2) = 5` for device A.)
- **What goes wrong:** The 2 answers recorded on `2026-12-10` are silently dropped instead of counted. Even when the `5` came from Phone B and the `2` came from Phone A (different devices, so no overlap exists), `absorb()` collapses `plain.score` with `NUMBERS` before diffing against `doc`, discarding Phone A's 2 answers before they ever enter per-device buckets.
- **Confidence:** High.

---

### 3. Unrolled day keys from older app versions are not pushed back rolled when `text === serverText`

- **File / function:** `js/sync.js`, `syncOne()`
- **Trigger:**
  1. On `2026-12-21` (`cut = "2026-12-13"`), the server holds an unrolled doc from an older app version containing `score:2026-12-12|math|1|n = {"B":[3,0]}` (no `all|`).
  2. New-app Phone A has no other local changes and pulls it:
     - `doc = merge("rewards", doc, remote, nowMs)` rolls `doc` to `score:all|2026-12-13|math|1|n = {"B":[3,0]}`.
     - `serverText = hash(canon(finalize("rewards", remote, nowMs)))` rolls `remote` to the exact same value.
     - Because `text === serverText`, the `family_push` loop is skipped.
  3. On `2026-12-28` (16 days after `2026-12-12`), the older-app Phone B prunes `score:2026-12-12|math|1|n` and pushes without it.
- **What goes wrong:** The server stays unrolled even after a new-app phone synced it, widening the window where an older app can prune day keys older than 15 days. Phone A still keeps `all|2026-12-13` locally and will re-push it on its next sync, so data is only permanently lost if Phone A is cleared/lost before then (or another phone joins during that gap).
- **Confidence:** High for the behavior; low impact unless Phone A is lost before syncing again.

---

### Note on `playKeep` vs. `taipeiDay`
In `js/sync.js`, `playKeep()` compares against UTC (`new Date(nowMs - PLAY_DAYS * 86400000).toISOString().slice(0, 10)`) instead of `taipeiDay(nowMs)`. Because `DAYS = 15` gives at least 2 days of margin over last week's Monday even at Sunday `23:59` Taipei, this only retains up to one extra day of `playTime` between 00:00 and 08:00 Taipei rather than dropping last week's data.
