# DzStore Mobile

A **React Native (Expo) mobile version** of the DzStore e-commerce app. It is the
lab deliverable for **ENSTA – module WAMD, TD-TP 5 (Dr. S. SENHADJI)**. The mobile
app is a client of the **existing** DzStore backend (Node.js + Express + MongoDB).
**No new backend or database is created** — this project only contains the mobile app.

---

## Student

**Student name:** `TALAHOUBRI YOUCEF`

**Module:** WAMD — TD-TP 5 · **School:** ENSTA

---

## Application description

DzStore Mobile lets a shopper browse a catalog of electronics, fashion, home and
beauty products, view product details, add items to a cart and place a
cash-on-delivery order, all against the DzStore REST API built in the previous
labs. Users can register, log in (JWT), see their order history and edit their
profile. Images, prices and stock come from MongoDB through the API.

---

## Technologies used

| Technology | Purpose (one line) |
| --- | --- |
| **React Native (Expo SDK 58)** | Build the mobile UI in JavaScript and run it in Expo Go / emulator. |
| **JavaScript (not TypeScript)** | Single language for the whole lab, matching the web app. |
| **React Navigation** (native stack + bottom tabs) | Screen navigation with a Shop stack and a 4-tab bar. |
| **Axios** | HTTP client with a request interceptor (JWT) and a response interceptor (error normalization + retry). |
| **React Context + useReducer** | Simple, readable global state for auth and cart (no Redux). |
| **expo-secure-store** | Store the JWT securely (encrypted) on the device. |
| **@react-native-async-storage/async-storage** | Persist the cart and a cached user between app launches. |
| **@react-native-community/netinfo** | Detect offline state for the global banner. |
| **@expo/vector-icons** | Icon set (Ionicons) bundled with Expo, no extra fonts to manage. |
| **expo-constants** | Read the configured API URL from the app config. |

> Every package was installed with `npx expo install` so versions match SDK 58.

---

## API used

- **Backend repo:** `dzstore` (folder `server/`) — Node.js, Express 4, JWT, bcryptjs, MongoDB via Mongoose.
- **Base URL variable:** `EXPO_PUBLIC_API_URL` (must end with `/api`), e.g.
  `http://192.168.1.20:4000/api` (LAN) or `https://your-service.onrender.com/api` (Render).
- **Responses:** success `{ success: true, ... }`; errors `{ success: false, message, errors: [] }`.
- **Ids** are strings.

| Method | Endpoint | Auth required | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Check the API + database are up. |
| POST | `/api/auth/register` | No | Create an account, returns `{ token, user }`. |
| POST | `/api/auth/login` | No | Sign in, returns `{ token, user }`. |
| GET | `/api/auth/me` | **Bearer** | Load the current user (session hydration). |
| PATCH | `/api/auth/me` | **Bearer** | Update profile (name/phone/address/city/country). |
| GET | `/api/products` | No | List products with `search, category, minPrice, maxPrice, sort, page, limit` (+ `featured`, `inStock`). |
| GET | `/api/products/:id` | No | Product details. |
| GET | `/api/products/:id/related` | No | Related products (same category). |
| POST | `/api/orders` | **Bearer** | Create a cash-on-delivery order (server recomputes totals). |
| GET | `/api/orders` | **Bearer** | List the current user's orders (optional `status`, `page`, `limit`). |
| GET | `/api/orders/:id` | **Bearer** | Order details (owner only). |

A ready-to-import **Postman collection** is in `docs/DzStore.postman_collection.json`.

---

## Main features

**Priority 1 (mandatory):**
- **Login** with validation, loading state, server error message, show/hide password, "Use demo account", link to Register.
- **Register** with validation, error handling and auto-login (the API returns a token on signup).
- **Products** — 2-column `FlatList` from `GET /api/products`: image, name, price + old price/sale badge, rating, stock state; pull-to-refresh; infinite scroll pagination; debounced search; category chips (All, Electronics, Fashion, Home, Beauty); sort (newest, price ↑/↓, top rated, name A–Z); skeleton/spinner on first load; footer loader while paging; empty state; error state with Retry.
- **Product details** — large image, name, category, price + savings, rating, stock pill (in/ low / out), description, quantity stepper clamped to stock, **Add to cart** with a toast, **Buy now**, related products. Loading + error states.
- **Cart** — items from the cart context (persisted in AsyncStorage), quantity stepper, remove, subtotal, delivery (free ≥ 75, else 6.99), total, free-shipping progress, empty state, Checkout button. The Cart tab shows a badge with the item count.
- **Auth integration** — session hydrates from SecureStore on start and verifies with `/auth/me`; invalid/expired tokens log the user out; the Axios interceptor attaches `Authorization: Bearer`; logout clears token + user (cart is kept so users keep their cart, and orders are always scoped per user by the server).
- **Error handling** — one normalized error format: no internet, timeout and a sleeping Render server ("The server is waking up, please wait..." + one automatic retry), 4xx `message` + `errors[]`, 5xx friendly message. No raw errors or stack traces on screen.

**Priority 2 (extra):**
- **Checkout** — delivery form, cash-on-delivery card, summary, `POST /api/orders`, clears cart, success screen with order reference.
- **Orders + Order details** — status filter chips, pull-to-refresh, detail with status timeline, items, address, totals.
- **Profile** — user info, edit (PATCH), sign out.
- **Offline banner** — global indicator via NetInfo.

---

## Project structure

```
dzstore-mobile/
  App.js                     # root: providers + offline banner + navigator
  app.config.js              # Expo config, reads EXPO_PUBLIC_API_URL, indigo theme
  index.js                   # Expo entry (registerRootComponent)
  .env.example               # EXPO_PUBLIC_API_URL example
  scripts/api-check.mjs      # dependency-free API checker (PASS/FAIL)
  docs/
    DzStore.postman_collection.json
    DEMO.md
    screenshots/README.md
  src/
    api/
      config.js              # API base URL + origin (for images)
      client.js              # axios instance, JWT interceptor, error normalization, 401, retry
      auth.js  products.js  orders.js
    storage/session.js       # SecureStore (token) + AsyncStorage (user, cart)
    context/
      AuthContext.js         # auth state (Context + useReducer)
      CartContext.js         # cart state (Context + useReducer) + persistence
    navigation/
      RootNavigator.js  AuthStack.js  MainTabs.js
    screens/
      LoginScreen  RegisterScreen  ProductsScreen  ProductDetailsScreen
      CartScreen  CheckoutScreen  OrdersScreen  OrderDetailsScreen
      ProfileScreen  ConfigErrorScreen
    components/
      ProductCard  QuantityStepper  Rating  LoadingView  ErrorView
      EmptyState  PrimaryButton  Input  Price  Toast  OfflineBanner
    theme/ colors.js  spacing.js  typography.js
    utils/ format.js  image.js  validation.js
```

---

## Prerequisites

- **Node.js 20+** (Expo SDK 58 requires Node 22.13+ on the 22 line, or 24.3+ on the 24 line).
- **npm** (comes with Node).
- **Expo Go** app from the Google Play Store on your Android phone (latest version, which supports SDK 58).
- The **DzStore backend** running (on your PC over Wi-Fi, or on Render).
- Optionally: **Android Studio** with an emulator.
- Phone and PC on the **same Wi-Fi** for the LAN mode.

---

## Instructions for running the application (Windows)

### 1. Start the backend first

The backend is the existing DzStore project (folder `server/`), **not** part of this repo.

```powershell
cd C:\Users\hp\Desktop\Study\WAMD\dzstore
npm --prefix server install
# Make sure server\.env has MONGODB_URI (MongoDB Atlas or local mongod) and SEED_DEMO=true the first time
npm run seed
npm run start        # serves http://<pc-ip>:4000  and /api
```

> The server already listens on `0.0.0.0:4000`. Allow it through the Windows
> Firewall (see Troubleshooting) so the phone can reach it.

### 2. Create the mobile `.env`

```powershell
cd C:\Users\hp\Desktop\Study\WAMD\dzstore-mobile
Copy-Item .env.example .env
```

Edit `.env` and set the URL your **phone** can reach:

```env
# LAN — use your PC IPv4 (find it with  ipconfig), never "localhost"
EXPO_PUBLIC_API_URL=http://192.168.1.20:4000/api

# OR Render
# EXPO_PUBLIC_API_URL=https://your-service.onrender.com/api
```

### 3. Install and start Expo

```powershell
npm install
npx expo start
```

If you changed `.env`, restart with a clean cache:

```powershell
npx expo start -c
```

### 4. Open on your Android phone with Expo Go

- Scan the **QR code** shown in the terminal with the **Expo Go** app (Android: open Expo Go → "Scan QR code").
- The phone must be on the **same Wi-Fi** as the PC.
- If the QR code does not connect, use tunnel mode:

```powershell
npx expo start --tunnel
```

### Android emulator option

```powershell
# With an AVD running (Android Studio > Device Manager)
npx expo start --android
```

`adb reverse tcp:4000 tcp:4000` is not needed if you use the LAN IP; for the
emulator you can also use `http://10.0.2.2:4000/api` (the host loopback inside the
Android emulator) in `.env`.

### Check the API without the app (optional)

```powershell
npm run api-check                       # uses EXPO_PUBLIC_API_URL from .env
node scripts/api-check.mjs http://192.168.1.20:4000/api
```

Prints PASS/FAIL for health, products, product details, login, /auth/me and /orders.

---

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Customer | `yasmine@example.com` | `Customer@123` |

The admin account is not needed on mobile.

---

## Testing checklist

Maps one-to-one to the teacher's verification list.

| # | What to check | How |
| --- | --- | --- |
| 1 | **Products loaded from the API** | Open the Shop tab → the 2-column grid fills from `GET /api/products`. |
| 2 | **Product information displayed correctly** | Each card shows image, name, price (+ old price / sale badge), rating, stock state. |
| 3 | **Product selection works** | Tap a card → Product details opens with that product's data. |
| 4 | **Navigation works** | Switch the Shop/Cart/Orders/Profile tabs; Product details back button; Android hardware back. |
| 5 | **Loading state displayed** | First open shows a spinner/skeleton; pull-to-refresh shows its spinner; footer loader while paging. |
| 6 | **API errors handled** | Stop the backend or enable airplane mode → friendly message + Retry; wrong password → server message; open an invalid product id → error view. |
| 7 | **Usable on a mobile screen** | No horizontal overflow at 360 px; touch targets ≥ 44 px; forms scroll; keyboard does not cover inputs. |

---

## Screenshots

Add your screenshots to `docs/screenshots/` with the names below (see
`docs/screenshots/README.md`).

| Login | Products | Product details | Cart |
| --- | --- | --- | --- |
| ![Login](docs/screenshots/01-login.png) | ![Products](docs/screenshots/02-products.png) | ![Details](docs/screenshots/03-product-details.png) | ![Cart](docs/screenshots/04-cart.png) |

| Checkout | Orders | Order details | Profile |
| --- | --- | --- | --- |
| ![Checkout](docs/screenshots/05-checkout.png) | ![Orders](docs/screenshots/06-orders.png) | ![Order details](docs/screenshots/07-order-details.png) | ![Profile](docs/screenshots/08-profile.png) |

> If an image is missing, GitHub shows a broken link — just drop the PNG in.

---

## Known limitations

- **No offline mode**: data requires a network connection; the app shows an offline banner and friendly errors instead of caching.
- **Render free plan**: the backend sleeps after inactivity; the first request can take up to ~60 s (the app shows "The server is waking up, please wait..." and retries once).
- **Android focused**: iOS runs in Expo Go but was not part of this lab.
- **JWT in SecureStore**: tokens are cleared on logout/expiry, but there is no refresh token (re-login is required after expiry — the server default is 7 days).
- **Images**: relative `/products/...` paths are resolved against the API origin; if the backend does not serve `/products` statically (it does when the web build exists in `dist/`), images fall back to a placeholder.

---

## Troubleshooting

**QR code does not connect**
- Phone and PC must be on the **same Wi-Fi**; disable VPN on the phone.
- Use tunnel mode: `npx expo start --tunnel`.
- On the phone, in Expo Go, use "Enter URL manually" with `exp://<pc-ip>:8081`.

**"Network request failed" / "Cannot reach the server"**
- Check the backend is running: open `http://<pc-ip>:4000/api/health` in the phone's browser.
- Make sure `EXPO_PUBLIC_API_URL` ends with `/api` and uses the **PC IPv4**, not `localhost`.
- Restart Expo after changing `.env`: `npx expo start -c`.

**Windows Firewall blocks the phone**
- Allow Node.js on private networks, or add a rule for port 4000:
  ```powershell
  New-NetFirewallRule -DisplayName "DzStore API 4000" -Direction Inbound -Protocol TCP -LocalPort 4000 -Action Allow
  ```

**Wrong PC IP**
- Run `ipconfig`, use the "IPv4 Address" of the Wi-Fi adapter (e.g. `192.168.1.20`). Do not use the `vEthernet`/WSL addresses.

**Sleeping Render server**
- The first request after idle can take ~60 s; wait and tap Retry. Open the Render URL in a browser first to wake it.

**Invalid demo credentials / account exists**
- Run `npm run seed` in the backend to restore the demo data (`yasmine@example.com / Customer@123`).

---

## Scripts

| Command | What it does |
| --- | --- |
| `npx expo start` | Start the dev server (scan the QR with Expo Go). |
| `npx expo start -c` | Same, clearing the cache (use after changing `.env`). |
| `npx expo start --tunnel` | Tunnel mode when LAN does not connect. |
| `npx expo start --android` | Open on a running Android emulator. |
| `npm run api-check` | Check the backend endpoints (PASS/FAIL). |
| `npm run doctor` | Run `expo-doctor` (20 checks). |
| `npx expo export --platform android` | Verify the app bundles for Android. |

---

## Push this repo to GitHub (Windows)

```powershell
cd C:\Users\hp\Desktop\Study\WAMD\dzstore-mobile
git init
git add .
git commit -m "DzStore mobile: React Native Expo app"
# Create an empty repo on github.com first, then:
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

Never commit `.env`, keystores or `node_modules` (already ignored).
