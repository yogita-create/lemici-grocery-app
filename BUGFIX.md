# BUGFIX.md

Bugs found in the `OrderList` component. The fixed version is in [OrderList.fixed.jsx](./OrderList.fixed.jsx).

---

## 1. Orders do not change when `userId` changes

**Symptom:** The user switches to another account, but the screen still shows the old user's orders.

**Why it happens:** The fetch is inside `useEffect` with an empty dependency array `[]`. It runs only once, when the screen first mounts. A new `userId` does not trigger a new fetch.

**Fix:** Add `userId` to the dependency array: `[userId]`. I also added an `AbortController`, so if `userId` changes while a request is running, the old request is cancelled and its late response cannot overwrite the new data.

---

## 2. No loading state, no error handling

**Symptom:** The screen is blank while loading. If the network fails or the server returns an error, nothing is shown, or the app crashes.

**Why it happens:** There is no `.catch()` and no `res.ok` check. If the server returns an error object instead of a list, `setOrders(data)` stores an object, and then `orders.filter(...)` crashes because an object has no `.filter`.

**Fix:** Added `loading` and `error` state, a `res.ok` check, and `Array.isArray(data)` before saving. The screen now shows a spinner while loading, and an error message with a **Retry** button if the request fails.

---

## 3. The timer is never stopped

**Symptom:** The app gets slower over time. After leaving the screen and coming back, the counter runs faster, and React warns about state updates on an unmounted component.

**Why it happens:** `setInterval` is started but never cleared. Each time the component mounts, a new timer starts, and the old one keeps running forever after the screen is closed.

**Fix:** Save the timer id and clear it in the cleanup function: `return () => clearInterval(id)`.

---

## 4. The timer gets stuck at 1 second

**Symptom:** "Open for 1s" shows and never goes higher.

**Why it happens:** The interval callback uses `seconds + 1`. The callback was created on the first render, when `seconds` was `0`, so it always calculates `0 + 1`. This is a stale closure.

**Fix:** Use the functional update: `setSeconds((s) => s + 1)`. It always uses the latest value.

---

## 5. Removing an order: UI does not update, or the wrong order is removed

**Symptom:** Tapping an order sometimes does nothing on screen. When a search filter is active, tapping an order removes a **different** order.

**Why it happens:** Two problems in `removeOrder`:
1. `orders.splice(index, 1)` changes the existing array directly, and then `setOrders(orders)` sets the **same array reference**. React sees no change, so it may skip the re-render.
2. `index` comes from the **filtered** list, but `splice` is applied to the **full** list. With a search active, index 0 in the filtered list is not index 0 in `orders`.

**Fix:** Remove by `id`, with a new array: `setOrders((prev) => prev.filter((o) => o.id !== id))`.

---

## 6. Long press adds 1 instead of 2

**Symptom:** The user long-presses an order to add 2, but the quantity goes up by only 1.

**Why it happens:** `addTwo` calls `setOrders` twice, and both calls use the same old `orders` value from this render. The second call overwrites the first, so the result is +1.

**Fix:** One update that adds 2: `qty: (o.qty ?? 0) + 2`, using the functional form `setOrders((prev) => ...)`. The `?? 0` also stops `NaN` when `qty` is missing.

---

## 7. Wrong rows after removing or searching

**Symptom:** After removing or filtering, rows show the wrong data or flicker.

**Why it happens:** `keyExtractor` uses the array `index`. When an item is removed or the list is filtered, the indexes shift, so React matches the old row to a different order and reuses the wrong row.

**Fix:** Use the order's own id: `keyExtractor={(item) => String(item.id)}`.

---

## 8. Search is case-sensitive and can crash

**Symptom:** Typing "milk" does not find "Milk". If one order has no `name`, the whole screen crashes.

**Why it happens:** `o.name.includes(query)` compares exact case, and throws an error if `name` is `undefined` or `null`.

**Fix:** `(o.name ?? '').toLowerCase().includes(query.trim().toLowerCase())`.

---


**Bug 5 (removing the wrong order).**

It is the only bug that damages the user's data: a user filters the list, taps an order, and a different order disappears. They may not notice until later. The other bugs are visible and annoying (stuck timer, blank screen), but the user can see that something is wrong. This one looks like it worked.

*(The missing error handling in bug 2 is a close second, because it can crash the app. I picked bug 5 because it can silently remove the wrong order.)*