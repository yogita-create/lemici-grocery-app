# Grocery Ordering App
 
A small Android grocery app built with **React Native (Expo) and TypeScript**. It has a product list, live search, product detail and a cart that is saved on the device.
 
The app runs against a **fake API** that behaves like a real, messy one: random delays, random failures and bad data. Most of the work in this project is making the app stay stable in those conditions.
 
Built as part of the Lemici React Native Intern Assignment.
 
| | |
|---|---|
| **APK / Expo link** | https://expo.dev/accounts/yogu07/projects/app/builds/dbf9a528-d41a-43ef-878c-d4ff877231ce |
| **Walkthrough video** | https://drive.google.com/drive/folders/1MucsSWyLbwg8nQTNVpn6cMPUiLsfawnk?usp=sharing |


### Install the APK

1. Open the APK link above on an Android phone.
2. Under **Assets**, tap the `.apk` file to download it.
3. Open the file. If Android asks, allow "Install unknown apps" for your browser.
 
 
## Features
 
- **Product list:** infinite scroll (20 per page) and pull-to-refresh
- **Search:** results update as you type, with debounce. Old responses can never overwrite newer ones
- **Product detail:** a separate screen opened by tapping a product
- **Cart:** add, remove, change quantity, live total. The cart is saved and survives closing the app
- **All states handled:** loading, empty, error with Retry, and messy data
- **Offline mode:** shows the last loaded products with a clear message
- **No crashes and no `NaN`:** prices and images are checked before they are shown
---
 
## Tech Stack
 
| Purpose | Tool |
|---|---|
| Framework | React Native with Expo |
| Language | TypeScript |
| Navigation | React Navigation (native stack) |
| Cart state | Zustand with `persist` middleware |
| Storage | AsyncStorage |
| Network status | NetInfo |
 
---
 
## Getting Started
 
### Requirements
- Node.js 18 or higher
- Expo Go app on an Android phone (or an Android emulator)
### Run the app
```bash
git clone https://github.com/yogita-create/lemici-grocery-app.git
cd lemici-grocery-app
npm install
npx expo start
```
Then scan the QR code with **Expo Go**. Your phone and laptop must be on the same Wi-Fi.
 
### Build an APK
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
 
---
 
## The Fake API
 
Located in `src/api/products.ts`. It serves 200 generated products and behaves like a slow, unreliable server.
 
| Behavior | Details |
|---|---|
| Response time | Random 300 to 1500 ms on every call |
| Failures | About 15% of calls throw an error |
| `getProducts(page)` | Returns 20 products per page and a `hasMore` flag |
| `searchProducts(query)` | Returns matching products. Shorter queries respond slower |
| Messy data | A few products have no image, a null price, or a duplicate id |
 
Short queries are slower on purpose. Typing "m", "mi", "mil" can make the response for "m" arrive after the one for "mil". The search code is built to handle this.
 
---
 
## How Messy Data Is Handled
 
All cleaning happens in one place: `src/utils/cleanProducts.ts`.
 
| Problem | What the app does |
|---|---|
| Duplicate id | Keeps the first product, drops the rest |
| Null price | Shows "Price unavailable" and disables Add to cart |
| Missing image | Shows a "No image" placeholder |
| Image fails to load | Falls back to the same placeholder |
| Bad saved cart data | Ignored on startup, so it cannot cause a crash or `NaN` |
 
---
 
## Project Structure
 
```
src/
  api/
    products.ts            Fake API (delay, failures, messy data)
  components/
    ProductCard.tsx        One row in the list
    ProductImage.tsx       Image with a safe fallback
    CartButton.tsx         Header cart icon with item count
    StateViews.tsx         Loading, empty and error screens
  hooks/
    useDebounce.ts         Debounce for search input
  screens/
    ProductListScreen.tsx  List, infinite scroll, search, refresh
    ProductDetailScreen.tsx
    CartScreen.tsx
  store/
    cartStore.ts           Cart state, saved to storage
  types/
    product.ts             Product type
    navigation.ts          Navigation types
  utils/
    cleanProducts.ts       Dedupe and price formatting
App.tsx                    Navigation setup
```
 
---
 
## Key Design Decisions
 
- **Search:** input is debounced, and each request gets an id. Only the latest request is allowed to update the screen, so a slow old response is ignored.
- **Cart:** lives in one global Zustand store because the detail screen, the header and the cart screen all need it. The total is calculated from the items and never stored, so it cannot go out of sync.
- **Storage errors:** if saving the cart fails, the app keeps working in memory and does not crash.
- **List loading:** a `busy` flag stops `onEndReached` from loading the same page twice.
- **Product data:** the detail screen receives the product from the list, so opening it does not need another API call that could fail.
The full explanation is in [DECISIONS.md](./DECISIONS.md).
 
---
 
## Assignment Documents
 
| File | What it contains |
|---|---|
| [BUGFIX.md](./BUGFIX.md) | Bugs found in the `OrderList` component: symptom, cause and fix |
| [OrderList.fixed.jsx](./OrderList.fixed.jsx) | The fixed component |
| [DECISIONS.md](./DECISIONS.md) | Answers about search, cart, duplicate ids, FlatList and more |
| [AI_LOG.md](./AI_LOG.md) | Where AI tools helped and where they were wrong |
 
---
 
## Author
 
**Yogita**
GitHub: [@yogita-create](https://github.com/yogita-create)
