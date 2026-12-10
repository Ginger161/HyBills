# HyBills: handoff brief for Claude Code

Read this file first. It carries the full context of the design brainstorm held in Claude chat on 10 Dec 2026. Continue the brainstorm from "Open decisions" below, then write the design doc, then the build plan. Do not start building product code until the design doc is approved.

Live design canvas (two pages, "Directions" and "Motion"): https://claude.ai/artifact/AHWjt3RaHihPv7YPzxXJdx
The source of every artboard on that canvas is in `design-source/` next to this file. Each `.dc.html` file is a self-contained prototype (HTML + inline styles + a small JS class). Read them for exact colours, sizes, timings and motion logic.

---

## 1. Who and what

- **The developer (you're working with them):** builds the app for the business owner. Licensing, CBN approvals, KYC partners and provider contracts are the owner's job, not the developer's. Don't raise them again unless they block a build decision.
- **The business:** HyBills, a Nigerian wallet-first super-app. Tagline on the old demo: "More Than Just Bills". Pillars: Payments · Travel · Transit · Commerce.
- **What exists:** a demo built by a different developer (web app served over a dev tunnel), with dark navy/teal styling, demo badges everywhere, and a generic "AI-built" look. It's a scope reference only. No code from it is kept.
- **The goal right now:** deliver a **complete, high-quality interactive demo of the whole product** to the owner so he can see and feel it, with **figures he can manipulate**, before production work. The demo must be built so it **becomes** production. All data sits behind service interfaces (adapters): mock implementations now, real provider integrations later, with no UI rewrite.
- **Quality bar (the developer's words):** "pristine and immaculate UI/UX", "stand out in their space", "nothing that can be seen as vibe-coded or stock AI stuff", "looking like a professional job", motion that is "subtle but purposeful", "sleek and smooth", "remove redundancies", "flawless and clean".

## 2. Business model (as understood)

The customer funds one wallet and spends it across services. HyBills earns from:

- bill and airtime aggregator commissions
- travel booking fees
- marketplace commission on vendor sales, plus payout fees
- later: reseller margins (VTU reseller, recharge PIN printing, bulk SMS)

### Product surfaces

1. **Customer app:**
   - Wallet: fund and withdraw.
   - Bills: airtime, data, electricity, cable TV, education PINs, gaming, gift cards.
   - Cowry Card (Lagos transit) top-up.
   - Travel: flights (Air Peace, Ibom Air, international), intercity bus, train (Lagos–Ibadan, Abuja–Kaduna, Warri–Itakpe), hotels, travel eSIM.
   - Store: products published by vendors.
   - Premium Splits (shared digital subscriptions), Bulk SMS, social media boosts, VTU reseller, recharge PINs.
   - HyBills AI assistant.
2. **Vendor / merchant portal:** publish products, manage stock, move orders through Pending → Processing → Fulfilled, payouts to a settlement bank, onboarding and KYC (business name, category, state, bank, NUBAN).
3. **Owner / admin / manager console:** confirmed as needed. Its access model, roles and operations are **deliberately deferred**. The developer said they will be brainstormed later. In the demo it's also where the owner "manipulates figures" (balances, fees, prices, forced failures, and so on).

### Redundancies found in the old demo (to remove)

- Cowry Card, Flights/Bus/Train and Hotels each appear 3–4 times (home card, Travel chips, Services list, Travel tab).
- A header profile icon duplicates the Account tab, and a header search duplicates Services search.
- The Canvas / Visual / Reset dev toolbar shows on every screen. Move it to a hidden demo panel.
- A splash screen, then a role picker: two steps before the app.
- "DEMO" badges on every row. One demo indicator is enough.
- The vendor overview is four oversized stat cards with decorative triangles.
- Old-demo inconsistencies:
  - Payout ₦124,500 is greater than gross sales ₦18,500.
  - Hotels and Train are marked "Not connected" / "pending sign-off" in Services but "Open" in Travel.
  - Truncated labels.
  - The settlement bank is a dropdown on Payouts but free text on Onboarding.

## 3. Locked decisions

- **Visual direction: "Deep Green". Locked.** Dark, premium, one accent, depth from light and shadow rather than glass or gradients. Boarding Pass and Quiet Ledger were rejected (still on the canvas's Directions page for reference).
- **No stock or AI tropes.** Removed and banned:
  - glow blobs
  - lime accent
  - initials-avatar bubble
  - pill tab bar
  - icon-tile 3×3 grids
  - generic fade-up stagger lists
  - pop/ripple ticks
  - generic "Welcome back"
  - emoji
  - rising bar-chart animations
  - line-draw chart intros
- **Motion is derived from the logo.** Three verbs:
  - **Orbit:** the plane on the ring. Used for waiting, confirming, success and failure.
  - **Wave:** a left-to-right sweep, from the logo's swoosh. Used for money or data arriving.
  - **Rise:** a short vertical settle. Used for things appearing after launch.
- **The developer wants rich, smooth motion.** An earlier pass that stripped motion out was rejected ("you removed the motion"). Motion should be plentiful, but every piece must have a reason.
- **No plane on charts.** Rejected explicitly.

## 4. Design tokens (from the prototypes)

| Token | Value | Use |
|---|---|---|
| bg | `#06100C` | app ground |
| raised | `#0C1913` | cards, tiles, inputs |
| raised-2 | `#13251C` | secondary buttons, icon wells, pressed |
| line | `#1B2E24` | borders, dividers |
| line-strong | `#2B4A3B` | handles, inactive rings, dashed routes |
| ink | `#E9F1ED` | primary text |
| ink-2 | `#94A79D` | secondary text |
| ink-3 | `#6F8378` | tertiary text, inactive tabs |
| mint (accent) | `#8AE2B9` | primary buttons, active states, ring, positive amounts. Taken from the logo ring. |
| amber | `#E6B260` | pending, warnings, failure state |
| on-mint text | `#06100C` | text on mint |
| logo stems | `#8BE6BC → #168A61` vertical gradient | |
| logo wave | `#1B4A3B → #2F7560 → #4E9E82`, under-ribbon `#12352B`, outline `#0A2A20` | |

- **Type:** Schibsted Grotesk (400/500/600/700) with `font-variant-numeric: tabular-nums` everywhere money appears.
  - Balance: 40px, weight 600, letter-spacing −1.2px. Kobo is in ink-3.
  - Screen titles: 22px, weight 600. Body: 15px. Meta: 12–13px.
- **Radii:** buttons 14, tiles 18, cards 18–22, sheets 28 (top), switch and pills fully round.
- **Sizing:**
  - Touch targets ≥ 44px. Primary buttons 48–52px tall.
  - Pay tiles 56px square with 12px labels.
  - Bottom nav 84px including the safe area, with 5 tabs (Home, Pay, Travel, Store, Me). The active tab is ink plus an 18×2 mint bar on top.
- **Icons:** one custom set on a 24px grid, 1.6px stroke, round caps and joins.

## 5. The logo, as built for animation

A rebuild **traced from a screenshot**, so it's approximate. **Get the original vector file (SVG/AI/Figma) from the owner before production.**

- **ViewBox:** 400×260.
- **Left stem:** `M170 40 L170 222 C146 222 128 192 128 131 C128 70 146 40 170 40 Z` (curved left edge).
- **Right stem:** rect x192 y40 w38 h182.
- **Stems are cut by a mask band** along the wave.
- **Wave ribbon:** `M112 206 C150 162 190 150 215 140 C240 130 258 108 276 88 C266 122 244 144 220 156 C190 170 152 178 112 206 Z`. Under-ribbon: `M128 194 C162 172 198 162 224 150 C246 140 262 124 270 108 C262 132 242 150 224 160 C198 172 162 180 128 194 Z`.
- **Orbit:** ellipse centre (200,140), rx 175, ry 52, rotated −12°.
  - The back half (upper) is drawn behind the stems and the front half (lower) in front, so the plane passes behind and in front of the H.
- **Plane:** points along +x, drawn with `M15 0 C15 -2.4 10 -3.2 -10 -2.4 L-14 0 L-10 2.4 C10 3.2 15 2.4 15 0 Z M3 -2 L-4 -14 L-8 -14 L-4 -2 Z M3 2 L-4 14 L-8 14 L-4 2 Z M-9 -2 L-13 -7 L-16 -7 L-13 -1 Z M-9 2 L-13 7 L-16 7 L-13 1 Z` plus a mint stripe.
  - It flies with angle a = −2πp (counter-clockwise on screen) and rests at the right end of the orbit.
  - Its heading comes from the ellipse tangent.
- **The ring is the plane's trail:** a dash with pathLength=1 that exists only where the plane has flown.
- **Reusable component** `design-source/Mark.dc.html`, with modes:
  - `static`
  - `intro`: stems rise 550ms, then the wave sweeps 650ms, then one lap and land (~2.3s total).
  - `loading`: a 1.5s lap with a 0.28 trail and a faint full ring.
  - `success`: continues from the current position, finishes the lap, the ring fills solid, then glows once.
  - `fail`: decelerates and stops, the ring turns amber and opens a gap at the plane.
  - `refund`: flies the reverse direction, drawing the ring.
  - `manual`: position driven by a progress prop, used by pull-to-refresh.

## 6. Motion system

### Tiers

- **Signature:** 800–1600ms, at most one per flow.
- **Navigation:** 300–500ms.
- **Data:** 200–450ms, odometers up to 900ms.
- **Micro:** 100–200ms.

### Physics and rules

- Springs: stiffness 220–300, damping 24–26.
- Default ease-out `cubic-bezier(.2,.8,.2,1)`. Morphs `cubic-bezier(.32,.72,0,1)`. Overshoot for toggles `cubic-bezier(.3,1.55,.5,1)`.
- Everything is interruptible and follows the finger.
- Nothing animates just because a screen opened, except after launch.
- Haptics fire on every signature moment.
- Every motion has a reduce-motion version (cut to the end state, or a fade).

### Moments, all prototyped on the Motion page of the canvas

1. **Launch → home:** the logo intro plays, then the mark flies (750ms) into the header slot, then the home sections rise in (16px, 550ms, 60ms apart). After the first launch, use a short version.
2. **Pull to refresh:**
   - Dragging pulls the plane around the orbit in proportion to the finger, with rubber-banding.
   - Release past the threshold: it holds, the plane circles, then succeeds.
   - The list springs back and the new item expands in at the top with a one-time mint wash.
3. **Pay:**
   - Keypad digits slide up in. The amount shrinks to fit as it grows.
   - Entering more than the balance gives an amber damped shake.
   - Slide to pay: the knob follows the finger and the track fills with the wave gradient. Past 82% it snaps through.
   - The plane confirms the payment, then the new balance **odometer-rolls** digit by digit (900ms, 70ms stagger, rightmost first).
4. **PIN:**
   - Each dot fills with an overshoot spring.
   - A wrong PIN gives an amber damped shake, then the dots clear and "N attempts left" shows.
   - The right PIN gives a mint wave across the dots.
5. **Failure → refund:**
   - Failure: the ring breaks amber, with calm copy ("Your ₦15,000.00 is safe. Nothing left your wallet."), plus Try again and Talk to support.
   - Refund: the plane flies backward and the balance rolls up.
6. **Booking confirmed:** the plane flies the route arc from origin to destination, drawing its trail, then lands with a pulse on the destination dot. The trip details rise in.
7. **Shared-element tile → screen:**
   - A pay tile grows into its full screen (500ms morph), and its icon becomes the screen's header icon. Back reverses it.
   - Tab switches slide 18px in the direction of travel.
8. **Bottom sheet:** a velocity-aware spring. Flicking down (>0.55px/ms) or dragging past 190px closes it, and dragging up rubber-bands. Notifications drop in with an overshoot and swipe up to dismiss.
9. **Micro-interactions:**
   - The balance hides by blurring into dots.
   - The switch knob springs.
   - Copy changes to "Copied ✓" for 1.6s.
   - Add to cart flies the product image in an arc to the cart, then the badge bumps.
   - Skeletons shimmer with a slow left-to-right wave.
   - Buttons press to scale .96–.98.
10. **Vendor:**
    - The order status dot travels Pending → Processing → Fulfilled.
    - A payout dot sweeps from the balance to the bank row while the balance rolls down.
    - Charts: see the open decision below.

## 7. Recommended build approach (not yet confirmed by the developer)

- **React Native with Expo** (one codebase for iOS and Android), using:
  - Reanimated 3 and Gesture Handler for springs and gestures.
  - React Native Skia (or react-native-svg) for the mark, the orbit and charts.
  - expo-haptics.
- Share demo builds with the owner through Expo/EAS, no app store needed.
- **Alternatives discussed:** Flutter (equally capable; different language) and a PWA (fastest to share, least native feel).
- **Architecture:** a service-interface (adapter) layer per provider domain (wallet, bills, travel, transit, store, vendor, payouts). The demo uses mock adapters backed by an editable demo state that the owner console can change.

## 8. Open decisions (continue the brainstorm here)

1. **Chart style.** Three options are on the canvas (`design-source/Charts.dc.html`):
   - **A.** A still chart. Motion only when used: a 7D↔30D line morph, a scrub hairline and dot, and a rolling header figure. **Recommended.**
   - **B.** Layered ribbons (this week over last week, like the logo's two wave layers) with one diagonal sweep-in.
   - **C.** Tally columns: each tick is ₦2,000, and ticks switch on and off from the bottom when changing weeks.

   The developer hasn't picked yet. After they pick, replace the chart in `M10-Vendor.dc.html`.
2. **Stack choice.** The developer is to confirm (Expo recommended) and say whether there is any existing codebase.
3. **Motion tuning.** Ask which app's feel the developer has in mind for "sleek and smooth", to calibrate spring stiffness and bounce.
4. **Owner/admin console.** Roles, access and operations, plus exactly which figures the owner can manipulate in the demo. Deferred by the developer.
5. **Logo source file** from the owner.
6. **Screen inventory and feature scope** for the full demo: every customer, vendor and owner screen.

**Next steps after these:**

1. Write the full design doc in `docs/superpowers/specs/` (the superpowers brainstorming skill was in use).
2. Have the developer approve the doc.
3. Run the writing-plans skill.

## 9. Sample data used in mockups (placeholders only)

- **Customer:** Tolu Adebayo. Balance ₦48,250.00, "₦20,000 added today".
- **Electricity payment:** Ikeja Electric ₦15,000, token 4821 0937 5520 1164 0082, 98.2 kWh, fee ₦100, ref HB-7781-ZQ4.
- **Trip:** Air Peace P4 7122, LOS 07:15 → ABV 08:20, Fri 12 Dec, seat 14C.
- **Pending booking:** ABC Transport Lagos → Ibadan ₦9,500.
- **Vendor:** payout ₦124,500, order ORD-101.

Biller and airline names are placeholders, not partnerships.

## 10. Skills to have loaded in Claude Code

Run `/plugin` and check the Installed tab. Plugins turned on for the developer's claude.ai account sync automatically and show as `<name>@synced`. Install any that are missing:

- **superpowers** (brainstorming, writing-plans, TDD, debugging, code review). Use it for the rest of this process: `/plugin install superpowers@claude-plugins-official`
- **frontend-design** (distinctive UI, avoids generic AI looks): `/plugin install frontend-design@claude-plugins-official`
- **design** plugin (design-critique, design-system, ux-copy, accessibility-review, design-handoff). It's in Anthropic's knowledge-work-plugins marketplace:
  1. Run `/plugin marketplace add anthropics/knowledge-work-plugins`.
  2. Install `design` with the marketplace name Claude Code prints.
- **Taste Engine** is a claude.ai connector (MCP), used for real-world design references. Check `/mcp` to see whether it's available.

Then run `/reload-plugins`.

## 11. Files in this pack

- **`HYBILLS_HANDOFF.md`:** this brief.
- **`design-source/canvas.json`:** the canvas index (board names, pages, positions).
- **Directions page:**
  - Boarding Pass: `Main.dc.html`, `A-Receipt.dc.html` (rejected).
  - Quiet Ledger: `B-Home.dc.html`, `B-Receipt.dc.html` (rejected).
  - Deep Green: `C-Home.dc.html`, `C-Receipt.dc.html` (chosen; current reference screens).
  - `Logo.dc.html`: the logo breakdown and animation.
- **Motion page:**
  - `Mark.dc.html`: the reusable mark and its modes.
  - `M1-Launch`, `M2-Refresh`, `M3-Pay`, `M4-Pin`, `M5-Fail`, `M6-Booking`, `M7-Transitions`, `M8-Sheet`, `M9-Micro`, `M10-Vendor`.
  - `Charts.dc.html`: the chart options.
- **Not included:** an artboard the developer added by hand on the Motion page, `Artboard-tzlr.dc.html`. Open the canvas link to see it.
