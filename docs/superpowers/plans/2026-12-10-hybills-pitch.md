# HyBills pitch build: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a shareable web app at `https://ginger161.github.io/HyBills/` that shows the owner the whole HyBills product in the Deep Green direction, with seven working flows and every other feature designed and marked "Coming soon".

**Architecture:** a single-page React app. A small in-app stack navigator plus a five-tab shell, one persisted demo store (ledger and owner controls), and motion ported from the canvas prototypes. Deployed to GitHub Pages by a GitHub Actions workflow on every push to `main`. The link exists after Task 1 and improves with each task.

**Tech stack:** Node 22 LTS, Vite 6, React 19, TypeScript (strict), Zustand (with `persist`), Vitest + Testing Library, plain CSS modules. No UI or icon libraries.

**Spec:** `docs/superpowers/specs/2026-12-10-hybills-demo-design.md`. §0 governs. §§4, 6, 7 and 8 define the screens, the Soon pattern and motion. The visual reference for every screen and motion is `docs/handoff/design-source/*.dc.html`, with tokens in `docs/handoff/HYBILLS_HANDOFF.md` §4 and §6.

## Global constraints

- Tokens exactly as in the brief §4: bg `#06100C`, raised `#0C1913`, raised-2 `#13251C`, line `#1B2E24`, line-strong `#2B4A3B`, ink `#E9F1ED`, ink-2 `#94A79D`, ink-3 `#6F8378`, mint `#8AE2B9`, amber `#E6B260`, on-mint `#06100C`.
- Font: Schibsted Grotesk 400/500/600/700. `font-variant-numeric: tabular-nums` on all money.
- Radii: buttons 14, tiles 18, cards 18–22, sheets 28 (top). Touch targets ≥ 44px. Primary buttons 48–52px. Bottom nav 84px with five tabs (Home, Pay, Travel, Store, Me): the active tab is ink with an 18×2 mint bar.
- Icons: custom SVG, 24px grid, stroke 1.6, round caps and joins.
- Money is stored as integer **kobo** and displayed `₦48,250.00`.
- Easings: default `cubic-bezier(.2,.8,.2,1)`, morph `cubic-bezier(.32,.72,0,1)`, toggle overshoot `cubic-bezier(.3,1.55,.5,1)`. Interactive springs: stiffness 260, damping 21. Money springs: stiffness 300, damping 26.
- Every animation has a `prefers-reduced-motion` version (cut to end state, or fade).
- Banned: glow blobs, gradient fills outside the logo/Wave, initials avatars, pill tab bar, 3×3 icon-tile grids, fade-up stagger lists, emoji, rising-bar or line-draw chart intros, "Welcome back", "DEMO" badges. One "Preview" label beside the header mark only.
- Copy is plain, calm and specific. Names of billers and airlines are text only, with no third-party logos.
- Vite `base: '/HyBills/'`. All asset and manifest paths are relative to it.

## Review focus

1. **Saved state from an older build, or corrupt `localStorage`:** the app must start from seed, not show a blank screen. Test in Task 3.
2. **Opening from the iOS/Android home screen:** `start_url` and `scope` must be `/HyBills/`, otherwise the icon opens a 404. Test in Task 1.
3. **Amount plus fee greater than the balance:** the amount must be blocked before slide-to-pay (amber shake), never a negative balance. Test in Task 3 (ledger) and Task 6 (keypad).
4. **A double slide or double tap on a pay action:** it must charge once. Test in Task 3.
5. **Reduced motion:** the Mark and odometer must land on their end state with no animation. Test in Task 2.

---

### Task 0: Toolchain

- [ ] **Step 1:** Install Node 22 LTS to `~/.local/node` from nodejs.org's `linux-x64` tarball, verify it against `SHASUMS256.txt`, and add `~/.local/node/bin` to PATH in `~/.bashrc`.
- [ ] **Step 2:** Run `node -v && npm -v`. Expected: `v22.x` and `10.x`.

### Task 1: Scaffold, phone-frame shell, live link

**Files:** create `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/shell/Frame.tsx`, `src/shell/frame.css`, `public/manifest.webmanifest`, `public/icon-192.png`, `public/icon-512.png`, `.github/workflows/pages.yml`, `.gitignore`. Test: `src/shell/Frame.test.tsx`, `src/shell/manifest.test.ts`.

**Interfaces:** produces `<Frame console?: ReactNode>{app}</Frame>`. Below 600px viewport width it renders children full-screen (with `100dvh` and safe-area insets). From 600px up it renders a centred 390×844 phone (radius 44) with `console` docked on the right, toggled by a button.

- [ ] **Step 1:** Scaffold with `npm create vite@latest . -- --template react-ts`, then add `zustand`, `vitest`, `@testing-library/react`, `jsdom`. Set `base: '/HyBills/'` and Vitest's `environment: 'jsdom'`.
- [ ] **Step 2: Write the failing tests.** `manifest.test.ts`: parse `public/manifest.webmanifest` and expect `start_url === '/HyBills/'`, `scope === '/HyBills/'`, `display === 'standalone'`, `background_color === '#06100C'`. `Frame.test.tsx`: with `window.innerWidth = 1280`, it renders `[data-testid=phone]` and the console slot. With 390, there's no phone element.
- [ ] **Step 3:** Run `npx vitest run`. Expected: FAIL.
- [ ] **Step 4:** Implement the manifest, `Frame`, and `index.html` (theme-color `#06100C`, `apple-mobile-web-app-capable`, black-translucent status bar, Schibsted Grotesk link, viewport `viewport-fit=cover`). Generate the icons from the static Mark on bg (temporary: a mint ring on `#06100C`, until Task 2's Mark is drawn to PNG).
- [ ] **Step 5:** Run `npx vitest run && npm run build`. Expected: PASS, with `dist/` built.
- [ ] **Step 6:** Write `pages.yml`: on push to `main`, `npm ci`, `npm test -- --run`, `npm run build`, copy `dist/index.html` to `dist/404.html`, then upload-pages-artifact and deploy-pages. Enable Pages with `gh api -X POST repos/Ginger161/HyBills/pages -f build_type=workflow`.
- [ ] **Step 7:** Commit and push. Run `gh run watch` until it succeeds, then `curl -sI https://ginger161.github.io/HyBills/`. Expected: `200`.

### Task 2: Design foundation

**Files:** create `src/design/tokens.ts`, `src/design/global.css`, `src/design/icons.tsx`, `src/design/Mark.tsx`, `src/design/markGeometry.ts`, `src/ui/Odometer.tsx`, `src/ui/Button.tsx`, `src/ui/Sheet.tsx`, `src/ui/Soon.tsx`, `src/ui/ListRow.tsx`, `src/ui/Switch.tsx`, `src/lib/money.ts`, `src/motion/spring.ts`, `src/motion/reduced.ts`. Tests: `src/lib/money.test.ts`, `src/design/markGeometry.test.ts`, `src/ui/Odometer.test.tsx`.

**Interfaces (produces):**
- `formatNaira(kobo: number, opts?: { kobo?: boolean }): string`. `formatNaira(4825000)` returns `'₦48,250.00'`; with `{kobo:false}` it returns `'₦48,250'`. `splitNaira(kobo) → { whole: '₦48,250', kobo: '.00' }`.
- `planePose(p: number, dir?: 1 | -1): { x: number; y: number; angleDeg: number; front: boolean }`, the orbit maths from `Mark.dc.html`: ellipse centre (200,140), rx 175, ry 52, rotated −12°, a = −2πp.
- `<Mark mode: 'static'|'intro'|'loading'|'success'|'fail'|'refund'|'manual' width: number progress?: number token?: number />`, a port of `Mark.dc.html` including its timings. Changing `token` restarts the mode.
- `<Odometer kobo: number size: number />`: 900 ms per digit, 70 ms stagger, rightmost first. Kobo in ink-3.
- `spring(from, to, { stiffness, damping }, onFrame, onDone): cancel`.
- `prefersReducedMotion(): boolean`.
- `<Button variant: 'primary'|'secondary'|'ghost'>` (press scale .97), `<Sheet open onClose>` (M8 drag: close on velocity > 0.55 px/ms or drag > 190px, rubber-band upward), `<SoonBadge/>`, `<SoonSheet feature: string blurb: string open onClose/>` with a persisted "Notify me" switch, `<ListRow>`, `<Switch>` (overshoot knob).
- Icon set as named components: `Home, Pay, Travel, Store, Me, Bell, Eye, Plus, Phone, Wifi, Bolt, Tv, More, Bus, Plane, Train, Bed, Sim, Cart, Chat, Shield, Bank, Copy, Check, ArrowUp, Back, Search, Gift, Book, Game, Sms, Megaphone, Users, Printer, Card`. Paths are taken from the prototypes where present.

- [ ] **Step 1: Write the failing tests.**
  - `formatNaira(4825000) === '₦48,250.00'`, `formatNaira(0) === '₦0.00'`, `formatNaira(1500050) === '₦15,000.50'`.
  - `planePose(0)` gives x ≈ 371.2 and y ≈ 103.6 (±0.5). `planePose(0.25).front === false` and `planePose(0.75).front === true`.
  - Odometer with reduced motion mocked to true renders its final digits with `transition: none`.
- [ ] **Step 2:** Run `npx vitest run`. Expected: FAIL.
- [ ] **Step 3:** Implement the files. Port Mark directly from `Mark.dc.html` (requestAnimationFrame loop, same eases and durations). Tokens become CSS variables in `global.css`.
- [ ] **Step 4:** Run `npx vitest run`. Expected: PASS. Replace the icons with PNGs rendered from the static Mark.
- [ ] **Step 5:** Commit and push.

### Task 3: Demo store and ledger

**Files:** create `src/demo/types.ts`, `src/demo/seed.ts`, `src/demo/store.ts`, `src/demo/services.ts`. Test: `src/demo/store.test.ts`.

**Interfaces (produces):**
- Types: `Txn { id, kind: 'bill'|'fund'|'refund'|'flight'|'bus'|'store'|'withdraw', title, meta, amount /*kobo, signed*/, fee, status: 'success'|'failed'|'pending', at: number, ref, detail: Record<string,string> }`, `Order { id, productId, title, qty, total, buyer, city, status: 'pending'|'processing'|'fulfilled', at }`, `Product { id, vendor, title, price, stock, img, category }`, `Notif { id, title, body, at, read }`.
- State: `{ v: 1, balance, txns: Txn[], fees: { electricity, airtime, flight, storeCommissionPct, payoutFee }, nextOutcome: 'success'|'fail'|'pending', latencyMs, products, cart: {productId, qty}[], orders, vendor: { available, settlement: { bank, last4 } }, notifs, notifyMe: Record<string, boolean>, inFlight: string | null }`.
- Seed (spec §10): balance 4,825,000 kobo. Txns include Ikeja Electric −₦15,000 (ref HB-7781-ZQ4, token `4821 0937 5520 1164 0082`, 98.2 kWh), ABC Transport −₦9,500 pending, and +₦20,000 today. Fees: electricity ₦100, airtime ₦0, flight ₦1,500, storeCommissionPct 5, payoutFee ₦50. Products: 12 across 4 vendors, including "Tolu's Gadgets". Vendor: 60 days of deterministic order history (seeded PRNG, seed 7), with `available` derived as fulfilled sales × 0.95 minus paid-out amounts.
- Actions: `pay(input: { kind, title, meta, amount, detail, feeKey }) => Promise<Txn>`, `fund(amount, from) => Promise<Txn>`, `addToCart(productId)`, `checkout() => Promise<Order[]>`, `advanceOrder(id)`, `withdrawPayout() => Promise<void>`, `markRead()`, `setNotifyMe(key, on)`, plus owner actions `setBalance(kobo)`, `setFee(key, kobo)`, `setOutcome(o)`, `setLatency(ms)`, `sendTransfer(amount, from)`, `reset()`.
- `services.ts` re-exports these actions as the only API screens use.

- [ ] **Step 1: Write the failing tests in `store.test.ts`.**
  - pay success: balance 4,825,000, pay 1,500,000 electricity → balance 3,315,000 (fee 10,000). The txn status is `'success'`.
  - pay with outcome `'fail'`: the balance is unchanged at the end. Txns gain a `failed` entry, then a `refund` entry.
  - pay with outcome `'pending'`: the balance is deducted, and the txn status is `'pending'`.
  - amount + fee > balance: rejects with `'INSUFFICIENT'`, and the balance is unchanged.
  - double pay: two concurrent `pay()` calls charge once. The second rejects with `'BUSY'`.
  - checkout of 1 product from Tolu's Gadgets creates an `Order` with status `'pending'`, deducts the total, and decrements stock.
  - `withdrawPayout()` makes `vendor.available === 0` and is never negative. Payout ≤ fulfilled sales.
  - persistence: with `localStorage['hybills-demo']` set to `'{garbage'` or `{v:0}`, the store initialises to seed.
  - `reset()` restores the seed exactly (deep-equal).
- [ ] **Step 2:** Run `npx vitest run src/demo`. Expected: FAIL.
- [ ] **Step 3:** Implement with Zustand `persist` (name `hybills-demo`, `version: 1`, a `migrate` that returns the seed for any other version, and `onRehydrateStorage` falling back to the seed on a parse error). Use `latencyMs` (default 1400) as the confirm delay. Use `setTimeout` with fake timers in tests.
- [ ] **Step 4:** Run `npx vitest run src/demo`. Expected: PASS.
- [ ] **Step 5:** Commit and push.

### Task 4: Navigator and tab shell

**Files:** create `src/nav/Navigator.tsx`, `src/nav/routes.ts`, `src/nav/TabBar.tsx`, `src/nav/transitions.css`. Modify `src/App.tsx`. Test: `src/nav/Navigator.test.tsx`.

**Interfaces (produces):** `useNav(): { push(route: Route, opts?: { from?: DOMRect }): void; back(): void; tab(t: Tab): void; replace(route): void; current: Route }`. `Route = { name: string; params?: Record<string, unknown> }`. `Tab = 'home'|'pay'|'travel'|'store'|'me'`. Screens register in `routes.ts` as `name → Component`. Push slides in from the right (360ms, morph ease). Push with `from` does the tile→screen morph (M7, 500ms). Tab switches slide 18px in the direction of travel. The browser back button calls `back()` (history state). Vendor mode is a separate tab set (`overview|orders|products|payouts`) toggled by `setMode('customer'|'vendor')`.

- [ ] **Step 1: Write the failing tests.** Push then back returns to the first route. Tab from home to store sets `current` to the store's root. `setMode('vendor')` renders the vendor tab labels.
- [ ] **Step 2:** Run the test. Expected: FAIL.
- [ ] **Step 3:** Implement. Port the M7 morph from `M7-Transitions.dc.html`.
- [ ] **Step 4:** Run the test. Expected: PASS. Commit and push.

### Task 5: Launch and Home

**Files:** create `src/screens/Launch.tsx`, `src/screens/SignIn.tsx`, `src/screens/home/Home.tsx`, `src/screens/home/Notifications.tsx`, `src/screens/home/Activity.tsx`, `src/screens/Receipt.tsx`.

**Interfaces:** consumes Task 2 (`Mark`, `Odometer`, `Sheet`), Task 3 (state), Task 4 (`useNav`). Produces the `Receipt` route `{ name:'receipt', params:{ txnId } }`, used by Tasks 6–9.

- [ ] **Step 1:** Port `M1-Launch.dc.html`: the full intro on first visit (`sessionStorage` flag), the short one after. Then sign in (prefilled `0803 412 7781`, PIN pad from `M4-Pin`, any 4 digits except `0000`, which shows the wrong-PIN shake) → Home.
- [ ] **Step 2:** Port `C-Home.dc.html` with live state: greeting by hour, balance via `Odometer`, eye toggle (blur-to-dots), pull-to-refresh from `M2-Refresh` driving `Mark mode="manual"`, trip card from the next flight txn, recent activity (last 4) → Receipt. "Preview" label beside the header mark.
- [ ] **Step 3:** Notifications sheet (M8): new notifications drop in with an overshoot. Activity screen with month grouping.
- [ ] **Step 4:** Receipt: port `C-Receipt.dc.html`, varying by `Txn.kind` (token, booking ref, order). Failed receipts use `Mark mode="fail"`.
- [ ] **Step 5:** Run `npm run dev` and walk it at 390×844 and in desktop frame mode. Expected: no console errors. Commit and push.

### Task 6: Bill payment flow (electricity and airtime)

**Files:** create `src/screens/pay/BillFlow.tsx`, `src/ui/Keypad.tsx`, `src/ui/SlideToPay.tsx`, `src/ui/PinPad.tsx`. Test: `src/ui/Keypad.test.tsx`, `src/ui/SlideToPay.test.tsx`.

**Interfaces:** `<Keypad value: string onChange max: number /*kobo, incl. fee*/ onOver(): void />`. `<SlideToPay enabled onComplete />` snaps through past 82% of the track. `<PinPad onComplete(pin) error?: string />`. Route: `{ name:'bill', params:{ service:'electricity'|'airtime' } }`.

- [ ] **Step 1: Write the failing tests.**
  - Keypad with max 4,825,000 kobo: typing `5`,`0`,`0`,`0`,`0` calls `onOver` and leaves the value `'50000'` in amber.
  - SlideToPay: a pointer-up at 80% doesn't call `onComplete`. At 85% it calls it once.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement by porting `M3-Pay.dc.html` (knob spring 300/26, wave-gradient fill, shrink-to-fit amount) and `M4-Pin.dc.html`.
- [ ] **Step 4:** Build `BillFlow`:
  - Electricity: disco list (Ikeja Electric, Eko Electric, Abuja Electric) → meter number (name resolves to "TOLU ADEBAYO · 12 Allen Ave" after 600 ms) → amount → review (fee from the store) → slide → PIN → `services.pay` → Orbit → Receipt.
  - Airtime: network auto-detected from the prefix.
  - On failure: port `M5-Fail.dc.html` (amber broken ring, "Your ₦15,000.00 is safe. Nothing left your wallet.", Try again / Talk to support), then refund plays `Mark mode="refund"` and rolls the balance.
- [ ] **Step 5:** Run the tests (expected PASS) and walk success, fail (set via a devtools call of `setOutcome('fail')`) and pending. Commit and push.

### Task 7: Add money, withdraw, Pay tab and Soon screens

**Files:** create `src/screens/wallet/AddMoney.tsx`, `src/screens/wallet/Withdraw.tsx`, `src/screens/pay/PayTab.tsx`, `src/screens/pay/SoonService.tsx`, `src/screens/pay/catalog.ts`, `src/screens/pay/Assistant.tsx`.

**Interfaces:** `catalog.ts` exports `services: { key, title, icon, section: 'Bills'|'Transit'|'Lifestyle'|'Business tools', level: 1|2, route? , blurb }[]`, the single source for the Pay tab and search. `<SoonService key>` renders the designed level-2 screens from a per-key config: a header, 1–2 content blocks of real-looking sample data, and a primary action → `SoonSheet`.

- [ ] **Step 1:** Add money: the bank transfer card (Wema Bank · 7781 204 593 · Tolu Adebayo, Copy → "Copied ✓" 1.6 s). Money arrives via `services.fund(2_000_000, 'GTBank · Tolu Adebayo')` after 6 s on this screen, with a notification dropping in, Wave across the balance and the odometer rolling. Card is a level-2 form → Soon. USSD → Soon.
- [ ] **Step 2:** Withdraw: keypad → bank picker → PIN → receipt (uses `pay` with kind `'withdraw'`).
- [ ] **Step 3:** Pay tab: search at top, "Ask HyBills" row, four sections from `catalog`. Level-2 rows carry `SoonBadge`. All spec §6.4 services are listed: Data, Cable TV, Education PINs, Gaming, Gift cards and Cowry Card are level 2 in the pitch. Premium Splits, Bulk SMS, Social boosts, VTU reseller, Recharge PINs and Assistant are level 2.
- [ ] **Step 4:** Assistant: chat UI with three suggested prompts and scripted, state-aware answers (balance from the store, cheapest data plan, next trip). Free text gets "I'm launching soon. For now, try one of these."
- [ ] **Step 5:** Walk every row: no dead taps. Commit and push.

### Task 8: Travel

**Files:** create `src/screens/travel/TravelTab.tsx`, `src/screens/travel/FlightSearch.tsx`, `src/screens/travel/FlightResults.tsx`, `src/screens/travel/SeatMap.tsx`, `src/screens/travel/BookingConfirmed.tsx`, `src/screens/travel/Trip.tsx`, `src/screens/travel/flights.ts`.

**Interfaces:** `flights.ts` exports `searchFlights(from, to, date): Flight[]`, deterministic. Domestic: LOS, ABV, PHC, KAN, ENU, QOW. International destinations return `[]` with `international: true`, so the results screen shows the Soon sheet.

- [ ] **Step 1:** Travel tab: Flights and Bus as primary cards. Train, Hotels and eSIM rows with `SoonBadge` go through `SoonService` (train schedules for the three routes, hotel list for Lagos and Abuja, eSIM countries). Upcoming trips below.
- [ ] **Step 2:** Flights: search → results (3–5 fares) → seat map (14C preselectable) → review (+₦1,500 fee) → slide → PIN → `pay` kind `'flight'` → `BookingConfirmed`, porting `M6-Booking.dc.html` (the plane flies the route, pulse on the destination, details rise) → Trip with boarding pass. Bus → the Soon pattern at "Select seat".
- [ ] **Step 3:** Walk it. Commit and push.

### Task 9: Store

**Files:** create `src/screens/store/StoreTab.tsx`, `src/screens/store/Product.tsx`, `src/screens/store/Cart.tsx`, `src/screens/store/Orders.tsx`.

- [ ] **Step 1:** Store tab: a categories rail (text chips, not an icon grid), featured vendors, product list. Product images are generated SVG still-lifes in the palette (no stock photos). Search filters the list.
- [ ] **Step 2:** Product → Add to cart with the fly-to-cart arc and badge bump (from `M9-Micro.dc.html`) → Cart → checkout (address prefilled, delivery ₦1,500) → slide → PIN → `checkout()` → order confirmation → Orders, where status updates live when the vendor advances it.
- [ ] **Step 3:** Walk it. Commit and push.

### Task 10: Me and vendor portal

**Files:** create `src/screens/me/MeTab.tsx`, `src/screens/me/MeSoon.ts`, `src/screens/vendor/Overview.tsx`, `src/screens/vendor/SalesChart.tsx`, `src/screens/vendor/VendorOrders.tsx`, `src/screens/vendor/Products.tsx`, `src/screens/vendor/Payouts.tsx`. Test: `src/screens/vendor/SalesChart.test.tsx`.

**Interfaces:** `<SalesChart days: number[] /*kobo per day, 30*/ />`, chart option A ported from `Charts.dc.html` (7D/30D morph 650 ms, scrub hairline and dot, rolling header).

- [ ] **Step 1:** Me tab rows (spec §6.7). Profile, Security (biometrics switch), Notifications settings and Support (scripted chat) work. Verification, Banks, Referrals and Become a vendor are designed screens → Soon. "Switch to Tolu's Gadgets" → `setMode('vendor')` with the M7 morph.
- [ ] **Step 2: Write the failing test.** `SalesChart` with 30 values: the header shows the 7-day sum formatted with `formatNaira`, and a scrub to x=0 shows day 1's value.
- [ ] **Step 3:** Run the test. Expected: FAIL.
- [ ] **Step 4:** Implement the vendor screens, porting `M10-Vendor.dc.html` with its chart replaced by `SalesChart`:
  - Overview.
  - Orders: the status dot travels when advancing, and the customer gets a notification.
  - Products: list and stock, with add/edit → Soon.
  - Payouts: sweep to Access Bank ••• 6789, then `withdrawPayout()`.
  - "Switch to personal" in the header.
- [ ] **Step 5:** Run the tests (expected PASS) and walk it. Commit and push.

### Task 11: Owner panel

**Files:** create `src/owner/OwnerPanel.tsx`, `src/owner/BusinessOverview.tsx`. Modify `src/App.tsx` (pass it to `Frame console`, and the `#/owner` route for phones, behind PIN `2468`).

- [ ] **Step 1:** Sections:
  - Business overview: earnings per stream computed from txns and fees, using `SalesChart`.
  - Customer: balance input → `setBalance`, "Send ₦20,000 transfer" → `sendTransfer`.
  - Pricing: electricity fee, flight fee, store commission, payout fee.
  - Next payment: succeed/fail/pending segmented control, latency slider.
  - Roles: Admin and Manager cards → Soon.
  - Reset demo, with confirmation.

  Desktop styling: the same tokens, a 360px panel.
- [ ] **Step 2:** Walk it in desktop mode: change the balance and watch the phone's odometer roll, force fail, then pay and watch the failure. Commit and push.

### Task 12: Finish pass and handover

- [ ] **Step 1:** Run the `impeccable` audit and `design:accessibility-review` on the live link. Fix material findings (contrast, labels, focus order, banned tropes).
- [ ] **Step 2:** Check reduced motion (DevTools emulation): every moment cuts to its end state.
- [ ] **Step 3:** Walk every tab and row at 390×844 and 360×740, and in desktop frame mode. Expected: no dead taps, no console errors, no horizontal scroll.
- [ ] **Step 4:** Run `npx vitest run && npm run build`. Expected: PASS. Push, `gh run watch`, `curl -sI` the link. Expected: `200`.
- [ ] **Step 5:** Write `README.md`: the link, how to add it to the home screen, the owner panel and its PIN, what is live and what is Soon.
