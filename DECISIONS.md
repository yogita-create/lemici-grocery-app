# DECISIONS.md

Short answers about my code. File and function names are from this repo.

---

## 1. What happens when the user types "mil"?

**Files:** `src/screens/ProductListScreen.tsx`, `src/hooks/useDebounce.ts`, `src/api/products.ts`

1. Each key press calls `setQuery`, so the text box always shows what the user typed. `term` is the trimmed text.
2. `useDebounce(term, 400)` only updates `debouncedTerm` after 400 ms with no typing. Typing "m", "i", "l" fast gives **one** request, not three. Every new key press clears the old timer.
3. While the user is typing, `search.query` does not match `term` yet, so `searchIsCurrent` is false and the screen shows a loading view. Old results are never shown for new text.
4. When `debouncedTerm` becomes `"mil"`, the search `useEffect` runs. It sets `status: 'loading'` and calls `searchProducts('mil')`.
5. When the response comes back, it is saved with `cleanProducts(res)`, and the list is shown.

**Where an older response could overwrite a newer one:** the fake API answers short queries more slowly (`searchProducts` in `api/products.ts`). If the user pauses after "m", then types "il", the request for "m" can finish **after** the request for "mil". Without protection, the "m" results would replace the "mil" results.

**How I prevent it (two layers):**
- **`cancelled` flag.** Each effect run has its own `let cancelled = false`. The cleanup function sets it to `true`. React runs the cleanup before the next effect run, so when "mil" starts, the "m" request is marked as cancelled. When its response arrives, `.then` checks `if (cancelled) return` and ignores it.
- **Render check.** `searchIsCurrent` is only true when `search.query === term`. Even if wrong results were in state, they are not shown for different text.

**Limit:** the old request is ignored, not stopped. The fake API cannot be aborted. With a real API I would also use `AbortController`.

---

## 2. Where does the cart state live, and what if saving fails?

**File:** `src/store/cartStore.ts`

The cart is in one global **Zustand** store, saved with the `persist` middleware to AsyncStorage. It is global because three places need it: the detail screen (add), the header (`CartButton` count), and `CartScreen` (edit). Local state or props would not reach all three.

The total is **calculated** by `selectTotal` from the items. It is never stored, so it cannot go out of sync with the items.

**If saving fails:** the storage is wrapped in `safeStorage`. Its `setItem` has a `try/catch` and only logs a warning. The app keeps working and the cart stays correct in memory. The cart would be lost when the app closes. Right now the user is not told about this. A toast would be a good addition.

**If loading fails or the saved data is bad:** `getItem` returns `null` and the cart starts empty. The `merge` function also drops saved items that have a wrong id, price or quantity, so bad data can't cause a crash or `NaN`.

---

## 3. What did I do about duplicate IDs?

**File:** `src/utils/cleanProducts.ts`

`cleanProducts` keeps a `Set` of ids it has seen. The first product with an id is kept, and later ones with the same id are dropped. It runs on the merged list (`[...prev, ...res.products]`), so duplicates across different pages are removed too. It is also used for search results and for the saved cache.

**What would break without it:**
- `FlatList` uses `keyExtractor` (the id). Duplicate keys cause a warning, and rows can be shown twice, skipped, or show the wrong item.
- The cart finds items by id. Adding product B could increase the quantity of product A, because both have the same id.

**Trade-off:** one of the two products is lost. For a real app, I would ask the backend to fix the ids.

---

## 4. Why FlatList, and which props?

`FlatList` only renders the rows near the screen. A `ScrollView` would render all items at once.

Props on the main list (`ProductListScreen.tsx`):

| Prop | What it does for my app |
|---|---|
| `data`, `renderItem` | The cleaned products, drawn by `ProductCard` |
| `keyExtractor` | Uses `String(item.id)`, so rows stay stable (ids are made unique by `cleanProducts`) |
| `onEndReached` + `onEndReachedThreshold={0.5}` | Loads the next page when the user is half a screen from the end (infinite scroll) |
| `refreshing` + `onRefresh` | Pull-to-refresh |
| `ListEmptyComponent` | Shows "No products found." |
| `ListFooterComponent` | Shows a spinner while loading more, or "Could not load more" with Retry |
| `keyboardShouldPersistTaps="handled"` | A tap on a product works while the keyboard is open |
| `initialNumToRender={10}`, `windowSize={7}` | Renders only a few rows at first and keeps few screens in memory |

`ProductCard` is wrapped in `React.memo`, so a row does not re-render if its product did not change.

---

## 5. If the list had 10,000 items, what slows down first?

This is my estimate. I did not test with 10,000 items.

`FlatList` itself should be fine because it only renders the visible rows. I think the first slowdown would be the work done on the **whole list** after each page:
- `saveProducts` runs `JSON.stringify` on the full list every time `products` changes, and writes it to AsyncStorage. AsyncStorage also has a size limit on Android.
- `cleanProducts` scans the whole list again on every page load.

**How I would find it:** turn on **Toggle performance monitor** in the Expo dev menu and watch the JS frame rate while scrolling and loading pages. Then wrap `cleanProducts` and `saveProducts` with `console.time` / `console.timeEnd` to see which is slow. The React DevTools Profiler shows which components re-render too often.

**Fixes I would try:** dedupe only the new page (keep the seen ids in a `Set` in a ref), save only the first page or two to the cache, add `getItemLayout` if the rows have a fixed height, and load search results in pages.

---

## 6. One bug I hit, and how I found it

**Bug:** The app showed a red error: *"Element type is invalid: expected a string... but got: object. Check the render method of `App`."*

**How I found the cause:** The message said to check `App`. `App` only renders `View` and `ProductListScreen`, and `View` is a built-in component, so the problem was in `ProductListScreen`. I opened that file. I had created all the files empty with `touch` and the code was not saved yet. An empty file exports no component, so React got an object instead of a component.

**Fix:** Saved the code, reloaded the app. I now check new files with `wc -c` to make sure they are not empty.

---

## 7. With one more week, what would I change first?

1. **Unit tests** for `cleanProducts` and the cart store (add, decrease to zero, total with a null price, bad saved data). This is the logic that must never give `NaN` or duplicates, and tests would protect it when I change other things.
2. **Search improvements:** abort old requests with `AbortController`, and load results page by page.
3. **Tell the user** when the cart could not be saved, and keep the cart price up to date if the product price changes.