# AI_LOG.md

**Tools I used:** Claude (chat) for planning, code and documents. The AI assistant inside my Antigravity IDE for one TypeScript error.

I ran every piece of code on my Android phone with Expo Go before keeping it. Entries marked **AI was wrong** are the cases where the answer failed or was not good enough.

---

### 1. Planning the assignment
- **Asked:** A step-by-step guide to finish the assignment.
- **AI gave:** A day-by-day plan, the stack (Expo, TypeScript, React Navigation, Zustand, AsyncStorage, NetInfo) and a folder structure.
- **I did:** Kept it. I followed the order: fake API, list, detail, cart, search, offline, then the documents.

### 2. Project setup (AI was wrong)
- **Asked:** How to start the Expo project inside my GitHub repo.
- **AI gave:** Create the app in a sub-folder with `create-expo-app`, then copy the files to the root.
- **What went wrong:** Expo ran `git init` inside the sub-folder, so git showed "adding embedded git repository". Some fix commands used `rm -rf`, which does not work in PowerShell.
- **I did:** Deleted the nested `.git` folders and moved the files with `robocopy`. Now I check which terminal I am in before running a command.

### 3. Fake API
- **Asked:** Code for the fake API: 300 to 1500 ms delay, 15% failures, messy data, slower search for short queries.
- **AI gave:** `simulateNetwork`, `getProducts`, `searchProducts`, and messy products (no image, null price, duplicate ids).
- **I did:** Kept the logic. I reloaded the app many times until I saw both success and error logs.

### 4. Product list, `cleanProducts`, loading and error views
- **Asked:** Infinite scroll, pull-to-refresh, loading, empty and error with retry, and handling of messy data.
- **AI gave:** `ProductListScreen`, `cleanProducts`, `StateViews`, `ProductCard`, and a `busyRef` flag that stops double requests.
- **I did:** Kept it. I tested scrolling to the end, pull-to-refresh, "No image", "Price unavailable", and the first-load error with Retry.

### 5. Red error "Element type is invalid"
- **Asked:** What the error meant.
- **AI gave:** The error points to `ProductListScreen`. The file was empty because I created it with `touch` and had not saved the pasted code. It also gave the `wc -c` check for empty files.
- **I did:** Saved the file and reloaded. This is the bug I describe in `DECISIONS.md`, question 6.

### 6. Product images and categories (AI was wrong)
- **Asked:** The images did not match the products.
- **AI gave (first version):** Random `picsum.photos` images and categories chosen by index. This was wrong: a Butter product showed a landscape photo and a "Fruits" category.
- **AI gave (fix):** An item list with its own category and an image keyword, `loremflickr` images, and a `ProductImage` component with a fallback.
- **I did:** Kept the fix. A few free images can still fail to load, and then the fallback shows "No image". I accepted this because images are not part of the grading.

### 7. Navigation, detail screen and cart
- **Asked:** A detail screen, and a cart that survives closing the app.
- **AI gave:** React Navigation stack, `ProductDetailScreen`, a Zustand `cartStore` with `persist`, a safe storage wrapper, a `merge` function that drops bad saved data, and the total calculated from the items.
- **I did:** Kept it. I tested adding the same product twice, changing quantity, and closing and reopening the app.

### 8. Viewing the app in a browser (AI was not good enough)
- **Asked:** A way to see the phone screen on the laptop.
- **AI gave:** Several options, including Expo web (`react-native-web`).
- **What went wrong:** After I installed the web packages, `npx expo start --web` crashed with `ERR_PACKAGE_PATH_NOT_EXPORTED` from Metro. Expo web also cannot test Android-only things like `ToastAndroid`.
- **I did:** Restored `package.json` and `package-lock.json` with `git checkout`, reinstalled, and ran the app without `--web`. I rejected web mode.

### 9. Search
- **Asked:** Search without a request on every key press, where results always match the text in the box.
- **AI gave:** A `useDebounce` hook (400 ms), a `cancelled` flag in the effect cleanup that ignores old responses, and `searchIsCurrent` to only show results for the current text.
- **I did:** Kept it. I tested typing "m" then quickly adding "il", and "zzz" for empty results. I removed the debug `console.log`.

### 10. Offline mode (AI was not good enough)
- **Asked:** Show the last loaded products with a clear message when offline.
- **AI gave:** A product cache, a `useOnline` hook, an `OfflineBanner`, and the point that the fake API still works without internet, so the app must check NetInfo before each request. The code was given as many small edits (a to h).
- **What went wrong:** The edit instructions were unclear. I pasted two hook lines at the top of the file, outside the component, which is not allowed for hooks. The AI then gave the whole file. My first offline test also failed because Wi-Fi was still on, so I added a `FORCE_OFFLINE` switch and a log for testing.
- **I did:** Used the full file. NetInfo's "unknown" state counts as online, so a user is not blocked at startup.

### 11. TypeScript error in `ListFooterComponent` (AI was wrong)
- **Asked (IDE assistant):** Fix the red TypeScript errors in `ProductListScreen.tsx`.
- **What happened:** The code from Claude returned `null` in `ListFooterComponent`. This caused error TS2322, because this React Native version expects `undefined`, not `null`. The IDE assistant explained the cause and changed `null` to `undefined`.
- **I did:** Kept the fix.

### 12. Part 2: debug the component
- **Asked:** Find the bugs in `OrderList` and write `BUGFIX.md`.
- **AI gave:** 8 bugs with symptom, cause and fix, and a fixed component.
- **I did:** Checked each bug against the original code. I kept the file as `OrderList.fixed.jsx`, as the assignment asks, even though my app is TypeScript. For the "fix only one" question I chose bug 5, because it silently removes the wrong order.

### 13. `DECISIONS.md` and `README.md`
- **Asked:** A draft of the answers and a professional README.
- **AI gave:** Drafts that use my real file and function names. The answer about 10,000 items is marked as an estimate.
- **I did:** Used them as drafts, checked them against my code, and filled in my own links.

### 14. APK build (AI was wrong)
- **Asked:** How to build an APK.
- **AI gave:** Run `eas build:configure`, then check `eas.json`. It also said to share the Expo build link.
- **What went wrong:** `eas.json` was not created, so I could not find the file. The Expo build link also asked for a login when I opened it in a private window, so a recruiter could not use it.
- **I did:** Created `eas.json` by hand with a `preview` profile and `"buildType": "apk"`, and added the Android package name in `app.json`. I shared the APK as a GitHub Release, which needs no login, and I tested the download in a private window.

### 15. Git problems
- **Asked:** Why `git push` was rejected after I edited the README on GitHub, and why `.vscode` was in my commit.
- **AI gave:** `git pull origin main --rebase` before pushing, and adding `.vscode/` to `.gitignore`.
- **I did:** Kept both.

---

## What I learned about working with AI
- AI code often looks right but misses real conditions: random images, an offline check that the fake API never makes, and a TypeScript type.
- I need to run and test every suggestion on the phone before trusting it.
- Small details matter: which terminal I am in, whether a file is saved, and whether a file really exists.