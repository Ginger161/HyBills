# HyBills: full-scope interactive demo, design

Date: 10 Dec 2026
Status: approved (10 Dec 2026). §0 governs the pitch build; §§1–13 describe the full product build that follows the owner's go-ahead.
Inputs: `docs/handoff/HYBILLS_HANDOFF.md` (the design brief from the claude.ai brainstorm), `docs/handoff/design-source/*.dc.html` (prototypes of every screen and motion), and decisions made in the Claude Code session "Branded app brainstorming".

---

## 0. Pitch build (decided 10 Dec 2026, needed within hours)

**Why it changed:** the owner doesn't see work in progress. The developer sends one link to show the creative direction and how the app looks and feels in users' hands, to get the go-ahead for the full build. Speed and fidelity to the canvas matter more than the production architecture for this build.

**Approaches considered:** (A) a web pitch built directly from the canvas prototypes; (B) Expo web as planned; (C) a clickable canvas tour. **Chosen: A.** B can't match the prototypes' motion in a few hours, and C doesn't feel like an app in his hands. The Expo production build (§§1–13) follows the go-ahead. It reuses this build's tokens, logo geometry, motion timings and screen designs, not its code.

**Stack:** Vite + React + TypeScript, deployed as a static site to GitHub Pages at `ginger161.github.io/HyBills` through a GitHub Actions workflow on push to `main`. Motion is ported from the prototypes (requestAnimationFrame, CSS transitions, pointer events). It has a small in-app stack navigator so screen transitions (slide, tile-to-screen morph) are fully controlled. State is held in one store persisted to `localStorage`. It includes a web manifest for Add to Home Screen. On desktop it shows a phone frame, with the owner panel beside it.

**Fully working flows:**
1. Launch → home (M1). Refresh (M2), hide balance, notifications sheet (M8).
2. Bill payment (electricity and airtime on one shared flow): amount keypad and slide to pay (M3) → PIN (M4) → Orbit → receipt (C-Receipt), or failure → refund (M5), as set in the owner panel.
3. Add money by bank transfer: account details and Copy → the money arrives (Wave + odometer).
4. Flight booking: search → results → seat → pay → booking confirmed with the plane flying the route (M6) → trip.
5. Store: product → add to cart (fly-to-cart) → checkout from the wallet → order placed and shown in vendor orders.
6. Vendor: overview with chart A, orders moving through their stages (M10), payout sweep.
7. Owner panel: set balance, set the electricity fee, outcome of the next payment, send an incoming transfer, reset.

**Everything else in §6** is a designed, populated screen reachable from the right place, with the "Coming soon" pattern (§7) at its final action. Every tab is populated, and no tap is dead. Sign-up, the Me sub-screens, and the other bills and travel services are designed screens with the Soon pattern, where they aren't in the list above.

**Placeholders:** fees and commissions are believable placeholders, editable in the owner panel, until the owner's real rates are known.

## 1. Intent

The developer is building HyBills for the business owner. HyBills is a Nigerian wallet-first super-app: one wallet, spent on bills, transit, travel and a vendor marketplace. Before production work, the owner needs to **see the entire scope of the product, with the developer's design decisions, and feel how it looks and works**. He'll open it on his phone, and on a laptop, walk every part of it, and change figures to watch the app respond.

The demo is not throwaway. It is the first version of the production app: the same codebase, with every data source behind a service interface that is mocked today and wired to real providers later, without rewriting any screen.

**Success:** the owner moves through the whole app without hitting a dead end, sees every product pillar, recognises the quality bar ("pristine and immaculate", "nothing that can be seen as vibe-coded or stock AI"), and comes away knowing what is ready and what is next.

## 2. Goals, non-goals, anti-goals

**Goals**
- Every feature in the brief is visible somewhere in the app (section 6).
- The core money flows work end to end, with real state: balances move, receipts are created, vendor orders appear when a customer buys, and the owner's changes show up live.
- Features that aren't built yet are fully designed screens with an honest, well-designed "Coming soon" treatment (section 7).
- The motion system from the brief is implemented faithfully, at an Arc/Linear feel.
- It runs as a web app first: shared by link, can be added to the home screen, and later becomes the Android/iOS app from the same code.
- The code lives on GitHub (`Ginger161/HyBills`), and each push to `main` updates the shared link.

**Non-goals**
- Real payments, real provider integrations, real authentication, real KYC. All are mocked behind interfaces.
- A backend. All demo state lives on the device.
- Admin/manager role design (deferred by the developer; shown as "Coming soon").
- App store release.

**Anti-goals** (failure even if it technically works)
- Looking unfinished or "AI-made": glow blobs, gradient fills, initials avatars, pill tab bars, 3×3 icon-tile grids, fade-up stagger lists, emoji, rising bar animations, line-draw chart intros, "Welcome back" (the brief's full banned list).
- Dead buttons, broken links, empty lists, placeholder lorem text, or figures that contradict each other (for example, payout larger than sales, as in the old demo).
- The redundancies the old demo had: each feature lives in exactly one place, with one shortcut at most.
- "DEMO" badges on every row. There is one "Preview" mark only.
- Motion that slows the user down or plays for no reason.

## 3. Constraints

- **Look:** "Deep Green", locked. The tokens in brief §4 are canonical (colours, Schibsted Grotesk, radii, sizes, 24px/1.6px-stroke icon set).
- **Motion:** brief §6 is canonical (tiers, easings, Orbit, Wave and Rise, the ten prototyped moments, reduce-motion versions).
- **Logo:** the traced rebuild (brief §5) is used until the owner provides the original vector. It's isolated in one component so the swap is one file.
- **Web first:** the main target is mobile browsers (iOS Safari, Android Chrome) and desktop Chrome/Safari. That rules out anything web-hostile (see §4).
- **Money:** amounts are stored as integer kobo, formatted `₦48,250.00` with tabular numbers.
- **Names:** biller, airline and operator names are placeholders, shown as text only. No third-party logos.

## 4. Approaches

The stack is decided (Expo React Native). The open choice was how to make it web first without losing the motion.

| Approach | What it means | Trade-off |
|---|---|---|
| **A. Expo Router + React Native Web, SVG for the mark and charts (chosen)** | One Expo app. Web is the first build target. The logo, orbit and charts are drawn with `react-native-svg`, motion uses Reanimated 3 and Gesture Handler. | Same code becomes Android/iOS. SVG is light on the web, so the launch animation isn't held up by a download. Small web-specific care is needed (hover, scroll, safe areas). |
| B. Expo + React Native Skia for drawing | As A, but drawing with Skia. | Best native drawing performance, but Skia on the web needs a ~3 MB WebAssembly download before the first frame, which breaks the launch moment on mobile data. |
| C. Separate web build now (Next.js), React Native later | Build the demo as a website, rewrite for native later. | Fastest web polish, but it breaks the "demo becomes production" rule. |

**Chosen: A.** B can be revisited for native-only screens later if profiling demands it.

## 5. Architecture

```
app/                     Expo Router routes (file-based)
  (auth)/                welcome, sign-in, sign-up
  (customer)/(tabs)/     home, pay, travel, store, me
  (customer)/...         flows pushed over the tabs
  (vendor)/(tabs)/       overview, orders, products, payouts
  owner/                 owner console (full-screen route)
src/
  design/                tokens.ts, type.ts, icons/ (custom set), Mark/ (logo + modes)
  motion/                springs.ts, easings.ts, hooks (useOdometer, useShake, useWave...), haptics.ts
  components/            Button, Tile, Card, Sheet, SlideToPay, Keypad, PinPad, Odometer,
                         ListRow, Field, BankPicker, Switch, Toast/Notification, Skeleton,
                         Chart (option A), SoonBadge, SoonSheet, EmptyState, ...
  services/              one interface per domain + mock implementation
    wallet, bills, transit, travel, store, vendor, payouts, kyc, assistant, notifications
  demo/                  demo state store, seed data, outcome control, reset
  shell/                 web frame (phone frame on desktop + owner side panel), PWA bits
```

- **Language and tooling:** TypeScript (strict), the latest Expo SDK, Expo Router, ESLint and Prettier.
- **State:** a single demo store (Zustand), persisted to `localStorage` on the web and AsyncStorage on native. The mock services read and write it. Screens talk to the **services only**, never to the store, so swapping a mock for a real provider never touches UI code.
- **Service contract:** each call is async and returns `Result<T, ServiceError>`. Mocks add realistic latency (400–1200 ms, configurable) so the loading motion is seen. Before resolving, every money-moving call checks the owner's **outcome control** (success / fail / pending).
- **Cross-surface consistency:** a customer store purchase creates a vendor order. A vendor payout reduces the vendor's balance and creates a bank transfer record. A failure refunds the wallet. One ledger, so figures always agree.
- **Fonts and icons:** Schibsted Grotesk via `expo-font`. The icon set is custom SVG components on the 24px grid. No icon library.
- **Haptics:** `expo-haptics` on native. On the web, haptic moments rely on their visual signature (the brief's motion already reads clearly without them). `navigator.vibrate` is used on Android Chrome where available.

## 6. Screen inventory

Level 1 = works end to end. Level 2 = designed screens, clickable to the final action, then the "Coming soon" sheet (§7). Each feature lives in exactly one place. Home has shortcuts only.

### 6.1 Entry
| Screen | Level | Notes |
|---|---|---|
| Launch | 1 | Full logo intro (M1) on first open, short version after. |
| Welcome | 1 | "Create account" / "Sign in". No role picker; vendor mode is reached from Me. |
| Sign in | 1 | Phone number prefilled with the demo account, then PIN (M4). |
| Sign up | 1 | Phone → OTP (auto-fills after 2s) → name → create PIN → lands on Home with ₦0 and a "Add money to get started" state. Demo accounts can be reset by the owner. |

### 6.2 Customer: Home tab
| Screen | Level | Notes |
|---|---|---|
| Home | 1 | As `C-Home`: greeting by time of day, balance (hide/show, tap or pull to refresh, M2), Add money / Withdraw, five quick-pay shortcuts (Airtime, Data, Power, TV, More → Pay tab), the next trip card, recent activity. |
| Notifications | 1 | Sheet (M8). Incoming money, payment results, order updates, trip reminders. |
| Activity (all transactions) | 1 | Filter by type and month. Pull to refresh. |
| Receipt | 1 | As `C-Receipt`, per transaction type (token, booking ref, order). Share uses the Web Share API, Copy gives "Copied ✓". |

### 6.3 Customer: wallet
| Screen | Level | Notes |
|---|---|---|
| Add money: bank transfer | 1 | Dedicated account number + Copy. "Simulate transfer" is not shown to the customer; money arrives when the owner sends it, or after 6 s automatically in the demo (Wave + odometer). |
| Add money: card | 1 | Card form with formatting/validation, PIN/OTP step, success. |
| Add money: USSD | 2 | Bank list and code shown; final step is Coming soon. |
| Withdraw | 1 | Amount (M3 keypad), saved bank or new bank (bank picker + NUBAN → account name resolves), PIN, receipt. |

### 6.4 Customer: Pay tab
Sections in order: Bills · Transit · Lifestyle · Business tools. A search field at the top filters across all of them. "Ask HyBills" (assistant) sits below the search.

| Service | Level | Notes |
|---|---|---|
| Airtime | 1 | Network auto-detected from the number, contacts/beneficiaries, amount chips. |
| Data | 1 | Network → bundle list → number. |
| Electricity | 1 | Disco → prepaid/postpaid → meter number (name resolves) → amount → token receipt. |
| Cable TV | 1 | Provider → smartcard (name resolves) → package. |
| Education PINs | 1 | Exam body → quantity → PINs on receipt. |
| Gaming / betting top-up | 1 | Platform → user ID (name resolves) → amount. |
| Gift cards | 1 | Brand → value → code on receipt. |
| Cowry Card (transit) | 1 | Card number → amount → "Tap your card at any validator to load it" receipt. |
| Premium Splits | 2 | Browse shared plans, a plan's details with seats filled, "Join" → Coming soon. |
| Bulk SMS | 2 | Compose, recipients, cost estimate → "Send" → Coming soon. |
| Social media boosts | 2 | Platform → service → link → quantity → price → "Order" → Coming soon. |
| VTU reseller | 2 | Reseller dashboard preview (discount tiers, sales) → "Become a reseller" → Coming soon. |
| Recharge PIN printing | 2 | Network → denomination → quantity → print preview → "Generate" → Coming soon. |
| HyBills Assistant | 2 | Chat screen with suggested prompts. Three scripted answers that act (check balance, find the cheapest data plan, show the next trip); anything else replies that the assistant is launching soon. |

Every Level 1 payment follows one flow: details → amount → review (fee shown) → slide to pay (M3) → PIN (M4) → Orbit while the provider confirms → receipt, or failure → refund (M5).

### 6.5 Customer: Travel tab
| Service | Level | Notes |
|---|---|---|
| Flights | 1 | Domestic search (from/to/date/passengers) → results → fare → passenger details → seat map → review → pay → booking confirmed (M6, the plane flies the route) → trip. International routes are listed but return "Coming soon" at search. |
| Bus | 1 | Route/date → operators → seat map → passenger → pay → ticket. |
| Train | 2 | Lagos–Ibadan, Abuja–Kaduna, Warri–Itakpe schedules and class → "Book" → Coming soon. |
| Hotels | 2 | City → list → hotel detail with rooms → "Reserve" → Coming soon. |
| Travel eSIM | 2 | Country → plans → "Buy" → Coming soon. |
| Trips | 1 | Upcoming and past. Trip detail with boarding pass / ticket and its QR. |

### 6.6 Customer: Store tab
| Screen | Level | Notes |
|---|---|---|
| Store home | 1 | Categories (as a list or horizontal rail, not an icon grid), featured vendors, products. |
| Search, category | 1 | |
| Product | 1 | Images, vendor, stock, delivery estimate, add to cart (fly-to-cart, M9). |
| Cart and checkout | 1 | Address, delivery option, pay from wallet. |
| Orders and order detail | 1 | Status follows the vendor's moves live (Pending → Processing → Fulfilled). |

### 6.7 Customer: Me tab
| Screen | Level | Notes |
|---|---|---|
| Profile | 1 | Name, phone, email, edit. |
| Verification level | 1 | Tiers with limits. Upgrade to tier 2 (BVN/NIN entry → verified after a short check). Tier 3 → Coming soon. |
| Bank accounts and cards | 1 | Add/remove. |
| Security | 1 | Change PIN, biometrics switch, signed-in devices. |
| Notifications settings | 1 | Switches persist. |
| Help and support | 1 | FAQ, support chat (scripted replies, then "An agent will reply shortly"). |
| Referrals | 2 | Code, share, rewards → Coming soon. |
| Become a vendor | 1 | Leads into vendor onboarding (6.8). |
| Switch to vendor | 1 | Once onboarded. A short shared-element transition into the vendor app. |
| Legal, sign out | 1 | |

### 6.8 Vendor portal
Its own tab bar: Overview · Orders · Products · Payouts. Settings in the header.

| Screen | Level | Notes |
|---|---|---|
| Onboarding and KYC | 1 | Business name, category, state, settlement bank (the **same bank picker** as Withdraw), NUBAN → name resolves, ID upload (mock), review → "Under review" → approved. |
| Overview | 1 | Available payout, gross sales, orders today, chart option A (still chart: 7D/30D morph, scrub, rolling total), recent orders. Figures derive from the shared ledger, so payout ≤ sales net of commission. |
| Orders and order detail | 1 | Filter by status. Moving status animates the status dot (M10) and notifies the customer. |
| Products | 1 | List, add/edit (name, price, stock, images, category), stock adjust, publish/unpublish. Published products appear in the customer Store. |
| Payouts | 1 | Balance → withdraw to settlement bank (M10 payout sweep). History. |
| Store settings | 1 | Store name, description, opening hours. |
| Promotions, analytics export | 2 | Designed → Coming soon. |

### 6.9 Owner console
Reached from a full-screen route (`/owner`) with an owner PIN. On a desktop browser it's also docked beside the phone frame (§9).

| Section | Level | Notes |
|---|---|---|
| Business overview | 1 | Totals computed from the ledger: wallet funding, volume per service, HyBills earnings per stream (bill commissions, travel fees, marketplace commission, payout fees). Shows the business model working. |
| Customers | 1 | The demo customers. Set any balance (the app's balance odometer rolls to it). Send an incoming transfer (notification drops in, Wave + roll). |
| Pricing and fees | 1 | Fee per service, commission rates, data/TV package prices, product prices. Changes show at the next screen the customer opens. |
| Outcome control | 1 | The next payment: succeed / fail / stay pending. Latency slider. Per service or all. |
| Vendors | 1 | Approve onboarding, view sales. |
| Roles: Admin, Manager | 2 | A card each, describing what the role will manage → Coming soon. |
| Reset demo | 1 | Back to seed data, with confirmation. |

## 7. "Coming soon" pattern

- **On entry points:** a small amber `Soon` label (12px, weight 600, amber on raised-2, radius 6) at the tile/row's trailing edge. The tile isn't greyed out and still opens.
- **Inside the feature:** the screens are real and use real-looking sample data, so the owner sees how it works.
- **At the final action:** the primary button keeps its normal look. Pressing it opens the **Soon sheet**: the feature name, one sentence on what it will do, an optional quarter if the owner sets one in the console, and a "Notify me" switch that persists. No dead taps.
- **One "Preview" mark** for the whole app, a small ink-3 label beside the header mark. No other demo badges.
- Copy is plain and specific ("Hotels open in Q2. We'll tell you the day they do."), never "Feature not available".

## 8. Design system and motion

The tokens, type, sizes and icon rules are those in brief §4. They become `src/design/tokens.ts`. Components are built once and used everywhere, and the prototypes in `docs/handoff/design-source/` are the visual reference for each.

The motion system is brief §6, with one calibration from the developer: **Arc/Linear feel**, which is playful but controlled.
- Interactive elements (toggles, sheets, tab changes, chips, cards being dragged): springs of stiffness ~260 with **damping ~20–22**, slightly more visible spring than the brief's 24–26.
- Money moments (balance odometer, slide-to-pay snap, PIN result, payout sweep) keep **damping 26**, calm and exact.
- Everything else follows the brief: tiers, easings, the three verbs (Orbit for waiting and results, Wave for money arriving, Rise after launch), interruptible gestures, reduce-motion versions of every moment.

Charts use option A everywhere (vendor overview, owner overview): still on open, line morph on range change, scrub hairline and dot, rolling header figure. No plane on charts.

## 9. Web shell and sharing

- **Phone (the main way the owner sees it):** full-screen. A web app manifest and icons let "Add to Home Screen" open it full-screen with the HyBills icon and a Deep Green splash. Safe areas are respected. Text inputs are 16px or larger so iOS doesn't zoom on focus.
- **Desktop:** the app renders inside a 390×844 phone frame, centred, with the owner console docked on the right. That way the owner can change a figure and watch the phone react. A small control toggles the console.
- **Hosting:** Vercel, connected to `github.com/Ginger161/HyBills`. Each push to `main` builds (`npx expo export -p web`) and updates one fixed URL. Single-page output with a rewrite to `index.html`. The developer creates the free Vercel account and links the repo, a one-time step.
- **Native later:** the same code builds an Android APK through EAS for a direct install link, then the stores.

## 10. Seed data

Brief §9 is the starting point (Tolu Adebayo, ₦48,250.00, Ikeja Electric ₦15,000 token, Air Peace P4 7122 LOS→ABV, ABC Transport Lagos→Ibadan ₦9,500 pending, vendor "HyBills Demo Merchant").

**Accounts and vendors (builder's call):** the demo supports several customer accounts, each with its own ledger. Sign-in prefills Tolu's number, and the owner console lists every account. Tolu is seeded as both a customer and a vendor ("Tolu's Gadgets", 60 days of history), so the cross-surface journey (buy → fulfil → customer sees it) runs on one phone. Three more seeded vendors stock the Store, and Tolu can buy from them. A new sign-up starts as a plain customer. Vendor onboarding is approved automatically after 5 s, or straight away from the owner console.

Fixes the old demo's contradiction: the vendor's available payout is derived from fulfilled sales minus commission. About 60 days of history is generated deterministically (seeded random) so charts and activity look lived-in, and identical on every reset.

## 11. Quality

- **Accessibility:** touch targets ≥ 44px, contrast checked against the tokens (ink-3 on bg is for non-essential text only), labels on every icon button, screen-reader order on custom components, keyboard use on desktop, reduce-motion honoured.
- **Tests:** unit tests for money formatting and kobo arithmetic, the ledger, fees, and each mock service's outcomes. Component tests for the keypad, PIN pad and slide-to-pay logic. A Playwright smoke test that walks the main web flows (sign in → pay electricity → receipt; buy in store → vendor fulfils → customer sees it).
- **Performance:** first meaningful paint on a mid-range Android over 4G is under 3 s. Animations run on the UI thread (Reanimated worklets). No layout jank on list screens.
- **Reviews:** design passes with the impeccable and design-critique skills on each area before it's called done.

## 12. Left to the builder

- Exact copy for each screen, within the voice of the prototypes: plain, calm, specific.
- Component boundaries and file layout below the top level in §5.
- Choice of Zustand middleware, form library (or none), test runners.
- The order of build within milestones, as long as the shared components and services come first.
- Placement details on screens not prototyped, following the prototypes' patterns.

## 13. Open items (not blocking)

- The owner's original logo vector (swap `src/design/Mark`).
- Admin and manager roles: to be designed once the build shows what each should control.
- Real provider choices, licensing and KYC partners: the owner's side.
