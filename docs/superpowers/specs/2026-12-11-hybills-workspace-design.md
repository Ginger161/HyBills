# HyBills preview v2: big-screen workspace, transfers, search, light mode

Date: 11 Dec 2026. Builds on the live pitch preview (https://ginger161.github.io/HyBills/) described in `2026-12-10-hybills-demo-design.md` §0. Everything there still holds unless this document changes it.

## 1. Intent

The preview is going to the owner for the go-ahead on the full build. Two things should land with him:

1. **HyBills is deliberate on every screen size.** Desktop, tablet and foldables each get a layout designed for that screen, clearly different from the phone. It is not the phone app in a frame or stretched wide.
2. **Moving money feels effortless.** Sending money suggests the people you've paid before and works out the bank from the account number. Finding a past transaction is a quick search with useful filters. These small helps are what make everyday banking feel like a breeze when people want a transaction done fast.

The developer also wants a light mode, and a subtle background that makes the app feel made, not plain.

## 2. Goals, non-goals, anti-goals

**Goals**
- Three layout tiers from one codebase: phone, tablet or unfolded foldable, and desktop (§5).
- Remove the owner panel that sat beside the phone on desktop. Replace it with a separate **owner operations page** (§6).
- A new **Transfer** flow: recent and saved recipients, bank suggestions from the account number, name lookup (§7).
- **Activity search and filters** on every tier (§8).
- **Light mode** that follows the device, with a manual switch (§9).
- The **Orbit · Sweep** background (§10).

**Non-goals**
- A real backend, real bank name lookup, or real transfers. Everything stays demo data in the browser.
- Admin and manager roles. They stay "Soon".
- The Expo production build. That comes after the go-ahead.

**Anti-goals**: the build has failed even if it works when
- desktop or tablet looks like the phone app scaled up or in a frame;
- any owner control is visible inside the customer app;
- the background competes with numbers, or a line runs through text;
- light mode reads as a different brand, or fails contrast.

## 3. Constraints

- Same stack and hosting: Vite, React, TypeScript, Zustand, GitHub Pages at `/HyBills/`, Vitest. Every push to `main` deploys.
- Money stays integer kobo. Every motion has a reduced-motion version.
- WCAG AA contrast in **both** themes.
- Real Nigerian bank names may appear in the bank list. No other company's branding, colours or screens are copied. "Like OPay" describes the mechanics only.
- The phone experience under 600px keeps its current screens and navigation. It gains Transfer, search, light mode and the background, but its structure does not change.

## 4. Approaches

- **Workspace (chosen by the developer).** A sidebar, a list pane and a detail pane. Choosing something in the list opens it beside the list, and flows such as paying a bill run in the detail pane. This feels like proper web banking and lets people do two things side by side.
- **Overview board (rejected).** A dashboard of cards, with each task in a side sheet. It's more of a showcase, but you do fewer things side by side.
- **A separate desktop app (rejected).** It would duplicate every screen and drift from the phone.

The developer approved the four workspace mockups (desktop Activity, desktop Transfer, tablet and foldable, owner operations), plus light mode and the Orbit · Sweep background. They are kept in `.superpowers/brainstorm/` (`workspace.html`, `theme-bg-v2.html`, `orbit-v3.html`).

## 5. Layout tiers

| Tier | Width | Shell |
|---|---|---|
| Phone | < 600px | Today's app: bottom tabs, screens push full-screen. |
| Tablet / unfolded foldable | 600–1279px | 64px icon rail on the left, then **two panes**: list and detail. In portrait under 900px wide, the detail opens as a sheet over the list. |
| Desktop | ≥ 1280px | 220px sidebar with labels, then **list pane + detail pane**. The sidebar's foot holds a wallet card: balance and "+ Add money". |

- **Foldables.** When the browser reports two side-by-side viewport segments (`@media (horizontal-viewport-segments: 2)` with `env(viewport-segment-*)`), the list fills the left segment and the detail fills the right, so nothing sits on the hinge. Folded, it is the phone tier.
- **The phone frame is removed.** At 600px and up the app fills the window. The "Best on your phone" caption goes too.
- **Sections** in the rail and sidebar, in order: Home, Transfer, Pay bills, Activity, Travel, Store, Me. In vendor mode: Overview, Orders, Products, Payouts, plus a "Switch to personal" item at the bottom.

**What each section shows on the workspace** (list pane | detail pane):

| Section | List pane | Detail pane, default | Detail pane, on selection |
|---|---|---|---|
| Home | Balance hero with quick actions (Transfer, Add money, Withdraw, Pay bills), the upcoming-trip card, recent activity | Spending this month: a chart of money out by category, in the option-A chart style | The receipt of the chosen transaction |
| Transfer | Recent recipients (avatars), then saved beneficiaries | The transfer form, empty | The form with that person filled in |
| Pay bills | The service list (airtime, electricity, then the Soon services) | A short "pick a service" state | The bill flow for that service, run in the pane |
| Activity | Search, filters and the result list (§8) | Summary of what's shown | The receipt, with "Send again", "Share" and "Report" |
| Travel | Flights and Bus cards, Train/Hotels/eSIM rows, your trips | Flight search | The booking flow or boarding pass |
| Store | Product grid, 3–4 columns | Cart | Product detail. Checkout runs in the pane. |
| Me | The settings list | Profile | The chosen setting's screen |

- **Vendor mode** uses the same pattern (builder's call, after review):

  | Section | List pane | Detail pane |
  |---|---|---|
  | Overview | Sales chart, KPI cards, latest orders | The chosen order |
  | Orders | Orders, with To fulfil / Shipped filters | Order detail with its status track and the advance button |
  | Products | Product list | Product detail. Edit and Add product are Soon. |
  | Payouts | Payout history | Available payout card with the Pay out action and the sweep |

- **One navigation model (call).** It holds the section and that section's detail stack. All three shells render the same model, so crossing a tier mid-flow (rotate, unfold, resize) keeps the flow and its entered values.
- **Flows open in their own section (call).** Home's quick actions, the sidebar's "+ Add money", and "Send again" all switch to the owning section (Transfer, or Home for Add money and Withdraw) with values filled in. The section and the open item go in the URL hash (`#/activity/x4`, `#/transfer`), so refresh, deep links and browser back work. `#/owner` stays reserved for the ops page.
- Flows that are full-screen on the phone (bill payment, flight booking, checkout, add money, withdraw, transfer) run inside the detail pane on tablet and desktop. The PIN step shows in the pane. The success Mark and amount stay centred in the pane.
- Browser back steps back within the pane first, then between sections.
- Keyboard on desktop: `/` focuses search wherever the section has one, `Esc` closes the detail, and arrow keys move through the list.

## 6. Owner operations page

- The docked owner panel is removed. The customer app never shows owner controls.
- A separate page at **`#/owner`**, behind PIN **2468**, on every tier. It uses the workspace shell, branded "HyBills Ops".
- Sections:
  - **Overview:** KPI cards (earned in 30 days with the change, volume, success rate, refunds pending), earnings by stream, and the latest transactions.
  - **Transactions:** a table of every demo transaction, with the same search and filters as §8.
  - **Customers:** Tolu, with their balance, verification level, and recent activity.
  - **Vendors:** the four seeded shops, with sales and available payout.
  - **Pricing:** the placeholder fees, including the new transfer fee, plus the store commission.
  - **Payment testing:** next payment succeeds, fails then refunds, or stays pending. Provider response time. Set Tolu's balance. Send Tolu a ₦20,000 transfer. Reset the demo.
  - **Team:** Admins and Managers, marked Soon.
- On a phone, the ops page uses bottom tabs: Overview, Transactions, Pricing, Testing, More.
- A small "Open the app" link opens the customer app in a new tab.
- **Sync (decided by the developer, 11 Dec):** the ops page controls the app **in the same browser only**. The ops page and app run in two tabs, and every change reaches the other tab instantly through `storage` events or a BroadcastChannel, with no reload. Changes include balance, fees, next outcome, latency, the incoming transfer and reset. On a phone, the owner switches between the two tabs. Controlling the app on another device would need a server, which is out of scope. The ops page says this in one line under Payment testing.

## 7. Transfer

**Entry points:** Home quick action "Transfer" (phone and workspace), the Transfer section, "Send again" on a transfer receipt, and tapping a recent recipient.

**Account step**
- One field accepts an account number **or** a name.
- Typing letters filters recent and saved recipients by name. Typing digits filters them by account number as you go.
- At 10 digits, the app runs the **NUBAN check-digit** test against a bank list with codes. Only the banks the number is valid for are offered, usually 1–4.
- Ranking: a bank you've already sent to with this exact number comes first, tagged "You've sent here before". Then the most-used banks. An "All banks ›" link opens the full searchable list, for the rare case the check misses.
- Choosing a bank runs a simulated name lookup (about 600ms, the Mark in loading mode). It returns a deterministic name for that number and bank. Seeded recipients return their real seeded names. The name card shows the bank and a check mark.
- A number that fits no bank shows "Check the account number". All banks stays available.

**Amount step**
- The existing keypad, with the same rule as bills: amount plus fee must not be more than the balance, or it goes amber with the shake.
- An optional note ("What's it for?"), up to 60 characters.
- A "Save as beneficiary" switch for new recipients.

**Review, PIN, receipt**
- Review shows the recipient, bank, account, amount, fee and total, then slide to pay, then the PIN.
- The outcome follows the ops page's Payment testing setting, exactly like bills.
- The receipt shows the amount, recipient, bank, note, fee, reference and session ID, with "Send again" and "Share".
- **Duplicate guard:** the same recipient and amount within 2 minutes of a successful transfer gets a confirm step: "You sent ₦X to Ada 1 minute ago. Send again?"

**Data**
- A new fee, `fees.transfer`, placeholder ₦10.
- A new `Txn` kind `'transfer'`, signed like every txn: negative is sent, positive is received from a person. The "Transfers" filter shows both directions (call). Detail fields: Recipient, Bank, Account, Note and SessionID.
- New store state: `recipients[]` (name, bank code, account, `saved: boolean`, `lastSentAt`).
- Seed: Ada Okafor (OPay), Kunle Bello (Kuda), Mum (First Bank), Chidi Eze (GTBank), Mr Ajayi, landlord (Zenith). Saved beneficiaries: Mum and Mr Ajayi. The others appear only as recents (call).
- Seed transfer history: about 8 transfers over the last 60 days, so search has something to find.

**On the phone** it is the same flow, one step per screen, with suggestions directly under the field.

## 8. Activity search and filters

- **Search** matches as you type, over:
  - the counterparty or title;
  - the bank;
  - the last 4 or more digits of an account or meter;
  - the reference, the note and the category;
  - the amount, so "45000", "45,000" and "45k" all match ₦45,000.

  Matched text is highlighted. On desktop, `/` focuses the search box.
- **Filters**, all stackable:
  - Type: All, Money out, Money in, Transfers, Bills, Travel, Store.
  - Date: Any time, Today, Last 7 days, Last 30 days, This month, Last month.
  - Amount: Any, Under ₦5,000, ₦5,000–₦50,000, Over ₦50,000.
  - Status: Successful, Pending, Failed or refunded.
- **Results** are grouped by day, then by month for older items. A summary line shows "N results · ₦X out · ₦Y in".
- The empty state reads "No transactions match" with a "Clear filters" button.
- Recent searches: the last 5 are shown as chips when the search box is focused and empty.
- On a phone, filters live in a bottom sheet behind a "Filters" button, with a count badge showing how many are active.
- "Export statement" is a Soon item.
- The ops page's Transactions table uses the same search and filter logic.

## 9. Light mode

- Theme modes: **System** (the default, follows `prefers-color-scheme`), Light, and Dark. The switch lives in Me → Appearance and is saved.
- Light tokens, as mocked up:

  | Token | Value |
  |---|---|
  | bg | #F3F6F4 |
  | raised | #FFFFFF |
  | raised-2 | #E9F0EC |
  | line | #DCE5DF |
  | ink | #0B1A13 |
  | ink-2 | #4A5E53 |
  | ink-3 | #5F7368 |
  | accent as text | #17714F |
  | amber as text | dark enough for AA on white |

  Mint #8AE2B9 stays the fill of primary buttons, with dark text, in both themes.
- Every hard-coded colour in components (SVG art, the chart, the Mark, the QR code, the product art) must use theme tokens or work on both backgrounds.
- `meta theme-color` and the manifest background follow the theme.
- Both themes pass AA, checked with axe on every route.

## 10. Background: Orbit · Sweep

- Three ellipse arcs taken from the logo's orbit. Each is 0.75px, uses a stroke gradient that fades to nothing at both ends (peak about 0.2 opacity of the accent), and is tilted between −10° and −22°.
- The arcs fan out from behind the balance toward the top corners.
- One satellite dot (2.2px) travels the main arc, about 14s per loop. The arc group drifts one full turn every 60s.
- Where it shows:
  - **Workspace:** behind the list pane on Home, and faintly behind the sidebar and empty detail states. Panes and cards are solid on top of it.
  - **Phone:** Home only, behind the balance.
- Reduced motion makes it a still image. Both themes use the accent at their own strength, as in `orbit-v3.html`.

## 11. Quality

- No dead taps on any tier.
- No horizontal scroll at 360, 390, 768 (portrait tablet), 1024, 1280 and 1440px, and in a two-segment foldable emulation.
- axe-core reports zero WCAG A/AA violations on every route, in both themes.
- Tests cover:
  - the NUBAN validity filter;
  - the bank ranking;
  - the duplicate guard;
  - transfer ledger behaviour (balance, fee, refund on failure, BUSY);
  - search matching (amounts including "45k", account digits, highlights);
  - stacked filters and the summary totals;
  - the theme choice persisting and following the system setting;
  - layout tier selection by width;
  - the owner PIN gate.
- Saved state from v1 (`v: 1`) has no recipients. Loading it must start from the new seed, or migrate, and never show a blank screen.

## 12. Left to the builder

- Exact icons, copy wording, pane widths within the tiers, and the spending chart's categories.
- How the navigator is extended to hold a detail-pane stack per section.
- The bank list and codes, as long as the NUBAN check is the real algorithm and common banks and fintechs are included.
- The deterministic name generator for unknown accounts.
