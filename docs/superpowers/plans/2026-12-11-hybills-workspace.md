# HyBills v2 (Workspace, Transfers, Search, Light Mode) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the live HyBills preview into a deliberate phone, tablet, foldable and desktop app. Add transfers with bank suggestions, Activity search and filters, light mode and the Orbit background. Replace the docked owner panel with a separate, synced ops page.

**Architecture:**
- A single navigation model (a Zustand store: mode, section, a route stack per section) replaces the Navigator's private state.
- Three shells render that model:
  - **PhoneShell:** today's Navigator UI.
  - **TabletShell:** a rail and two panes.
  - **DesktopShell:** a sidebar and two panes.
- `useTier()` picks the shell by width.
- Existing screens are reused. A screen pushed on the workspace renders in the detail pane.
- Demo state moves to `v: 2`, with recipients and transfers, and syncs between tabs through `storage` events.

**Tech Stack:** Vite 8, React 19, TypeScript 7, Zustand, Vitest with jsdom and Testing Library, playwright-core with the system Chrome, axe-core.

**Spec:** `docs/superpowers/specs/2026-12-11-hybills-workspace-design.md`. It builds on `docs/superpowers/specs/2026-12-10-hybills-demo-design.md` §0.

## Global Constraints

**Layout and look**
- Tiers: phone < 600px; tablet/foldable 600–1279px (64px rail, list + detail; portrait under 900px wide opens detail as a sheet); desktop ≥ 1280px (220px sidebar with a wallet card at its foot, list + detail).
- Foldable: `@media (horizontal-viewport-segments: 2)` puts the list in the left segment and the detail in the right. Nothing sits on the hinge.
- The phone frame and its "Best on your phone" caption are removed. At 600px and up the app fills the window.
- Under 600px the phone screens and navigation keep their structure.
- Light tokens: bg #F3F6F4, raised #FFFFFF, raised-2 #E9F0EC, line #DCE5DF, ink #0B1A13, ink-2 #4A5E53, ink-3 #5F7368, accent-as-text #17714F. Mint #8AE2B9 stays the primary button fill with dark text in both themes.
- Theme modes System (default), Light and Dark, saved. `meta theme-color` follows the theme. The PWA manifest background stays dark (manifests are static; ruling).
- WCAG AA in both themes. axe reports 0 A/AA violations on every route.
- Orbit · Sweep background:
  - three ellipse arcs, 0.75px, gradient-faded at both ends, peak opacity about 0.2;
  - tilted between −10° and −22°;
  - one 2.2px satellite at 14s per loop, and the group drifts one turn every 60s;
  - shown on phone Home behind the balance, and on workspace Home behind the list pane;
  - a still image under reduced motion.

**Money and transfers**
- Money is integer kobo. Every motion has a reduced-motion version.
- Transfer fee `fees.transfer` is a placeholder ₦10 (1,000 kobo).
- Duplicate guard: same recipient and amount within 2 minutes of a successful transfer.
- Transfer note up to 60 characters.
- Name lookup takes about 600ms.
- Seed recipients: Ada Okafor (OPay), Kunle Bello (Kuda), Mum (First Bank), Chidi Eze (GTBank), Mr Ajayi (Zenith). Only Mum and Mr Ajayi are `saved`.
- About 8 seeded transfers over 60 days.

**Activity search and filters**
- Filters, all stackable:
  - Type: All, Money out, Money in, Transfers, Bills, Travel, Store.
  - Date: Any time, Today, Last 7 days, Last 30 days, This month, Last month.
  - Amount: Any, Under ₦5,000, ₦5,000–₦50,000, Over ₦50,000.
  - Status: Successful, Pending, Failed or refunded.
- Recent searches keep the last 5.

**Owner ops page**
- `#/owner`, PIN 2468, branded "HyBills Ops".
- Sections: Overview, Transactions, Customers, Vendors, Pricing, Payment testing, Team (Soon).
- On a phone it uses bottom tabs: Overview, Transactions, Pricing, Testing, More.
- Sync is same-browser only, with no reload. One line under Payment testing says so.

**Copy and process**
- No other company's branding. Real bank names are allowed in the bank list.
- Commits use Co-Authored-By "Claude Opus 5.5 <noreply@anthropic.com>". Push to `main` after each task (it deploys).
- **Plan ruling on spec §5 "crossing a tier keeps the flow and its entered values":** the route stack and section always survive. Entered values survive for Transfer, which uses a draft store, and for Activity search and filters, which use a store. Bill, flight and checkout flows reopen at their current route but at their first step. Cost: a mid-flight bill restarts its steps on rotate.

## Review Focus

1. **Saved v1 state** (`v: 1`, no recipients) must migrate to v2: keep balance and txns, add the seed recipients, `fees.transfer`. Never a blank screen. Test in Task 2.
2. **The ops tab writes while the app tab has a payment in flight:** the sync must not overwrite the app tab's `inFlight` or roll back its held balance mid-payment. Test in Task 2.
3. **A pasted account number with spaces or dashes**, like "0123 456-789" + "8", must be normalised to digits before the NUBAN check. Test in Task 3.
4. **Choosing Light while the system is dark, then reloading** must stay Light. Choosing System must follow later system changes live. Test in Task 1.
5. **Resizing across 600 or 1280px in the middle of a transfer** must keep the recipient and amount. Test in Task 6 (model survives) and Task 4 (draft store).

---

### Task 1: Theme (light mode) and Appearance

**Files:**
- Create: `src/design/theme.ts`, `src/design/theme.test.ts`, `src/screens/me/Appearance.tsx`.
- Modify:
  - `src/design/global.css`: tokens under `:root[data-theme=dark]` and `:root[data-theme=light]`, plus new tokens `--accent-ink`, `--amber-ink`, `--deco`.
  - `src/design/tokens.ts`.
  - `src/main.tsx`.
  - `src/screens/me/MeTab.tsx`: add the row "Appearance".
  - `src/nav/registry.ts`: route `appearance`.
  - Every component with a hard-coded hex color: SalesChart, RouteArc, Trip QR, ProductArt bg, Mark text, Odometer, receipt and status colours. `grep -rn "#[0-9A-Fa-f]\{6\}" src --include=*.tsx`.

**Interfaces:**
- Produces:
  - `type ThemePref = 'system' | 'light' | 'dark'`
  - `resolveTheme(pref: ThemePref, systemDark: boolean): 'light' | 'dark'`
  - `useTheme(): { pref: ThemePref; resolved: 'light' | 'dark'; setPref(p: ThemePref): void }`, saved under localStorage `hb-theme`. It sets `document.documentElement.dataset.theme` and `meta[name=theme-color]`.
  - CSS vars used by later tasks: `--accent-ink`, `--deco`.

- [ ] **Step 1: Write failing tests** in `theme.test.ts`:
  ```ts
  expect(resolveTheme('system', true)).toBe('dark'); expect(resolveTheme('system', false)).toBe('light')
  expect(resolveTheme('light', true)).toBe('light')
  // persistence: render a probe, setPref('light'), unmount, re-render → pref === 'light' and documentElement.dataset.theme === 'light'
  // live system: pref 'system', fire the mocked matchMedia change to dark → dataset.theme === 'dark'
  ```
- [ ] **Step 2:** Run `npx vitest run src/design/theme.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement `theme.ts`, the light tokens and the Appearance screen (a three-way segmented control: System · Light · Dark). Replace hard-coded colours with tokens.
- [ ] **Step 4:** Run `npx vitest run`. Expected: all pass. Run `node scripts/sweep.mjs 390x844 axe` with the theme forced light (add an optional 3rd argument `light` that sets `localStorage['hb-theme']`). Expected: `{}`, for both themes.
- [ ] **Step 5:** Commit "Light mode with system default and Appearance setting", then push.

### Task 2: Demo state v2: transfers, recipients, migration, cross-tab sync

**Files:**
- Modify:
  - `src/demo/types.ts`: `v: 2`; `TxnKind` adds `'transfer'`; `FeeKey` adds `'transfer'`; `Fees.transfer`; `Recipient`; `DemoData.recipients`.
  - `src/demo/seed.ts`: recipients and about 8 transfer txns, including one incoming from Ada for ₦15,000.
  - `src/demo/store.ts`.
- Test: `src/demo/store.test.ts` (extend).

**Interfaces:**
- Produces:
  - `interface Recipient { id: string; name: string; bankCode: string; account: string; saved: boolean; lastSentAt?: number }`
  - `sendMoney(input: { recipient: Omit<Recipient,'id'|'lastSentAt'>; amount: number; note?: string; save?: boolean }): Promise<Txn>`. It reuses `pay` with kind `'transfer'` and feeKey `'transfer'`. Detail is `{ Recipient, Bank, Account, Note, SessionID }`. It then upserts the recipient (keyed by bankCode+account) with `lastSentAt = now`, and sets `saved` when `save`.
  - `isDuplicate(txns: Txn[], account: string, amount: number, now: number): Txn | undefined`. It returns a successful transfer to that account for that amount within 120,000 ms.
  - `migrate(raw: unknown): DemoData`. Used by `loadInitial`: v2 passes through, v1 is upgraded, anything else gets seed.
  - `startSync(): () => void`. It listens for `storage` events on `STORAGE_KEY` and applies the incoming data **except** `inFlight`, and except `balance` and `txns` while this tab has `inFlight` set (those apply when it clears).

- [ ] **Step 1: Write failing tests:**
  - `migrate` of a v1 object `{v:1, balance: 100_000, txns:[x]}` gives `v===2`, `balance===100_000`, txns containing x, `recipients.length===5`, `fees.transfer===1_000`.
  - `migrate('garbage')` gives the seed.
  - `sendMoney` of ₦45,000 to Ada: balance drops by 4_501_000; txn kind `'transfer'`, amount −4_500_000, fee 1_000; recipient `lastSentAt` set.
  - With outcome `'fail'`, the balance is restored after the refund timer.
  - A second concurrent `sendMoney` rejects `'BUSY'`.
  - `isDuplicate` finds a transfer made 60,000 ms earlier, and returns undefined at 121,000 ms.
  - Sync: set `inFlight` in this tab, dispatch a `StorageEvent` with a different balance and `nextOutcome:'fail'`. `nextOutcome` updates and balance does not. After `inFlight` clears, the balance applies.
- [ ] **Step 2:** Run `npx vitest run src/demo`. Expected: FAIL.
- [ ] **Step 3:** Implement. Call `startSync()` once in `main.tsx`.
- [ ] **Step 4:** Run `npx vitest run`. Expected: all pass.
- [ ] **Step 5:** Commit "Demo state v2: transfers, recipients, migration, tab sync", then push.

### Task 3: Banks, NUBAN suggestions, name lookup

**Files:**
- Create: `src/lib/banks.ts`, `src/lib/banks.test.ts`.

**Interfaces:**
- Produces:
  - `interface Bank { code: string; name: string; short: string; popular: number }`. `code` is the 3-digit CBN code, or the 6-digit code for fintechs and MFBs.
  - `BANKS: Bank[]`. At least: Access 044, GTBank 058, Zenith 057, First Bank 011, UBA 033, Fidelity 070, FCMB 214, Union 032, Sterling 232, Wema 035, Stanbic 221, Ecobank 050, Polaris 076, Keystone 082, plus OPay, PalmPay, Kuda and Moniepoint with their 6-digit codes.
  - `digitsOnly(s: string): string`
  - `nubanValid(account: string, code: string): boolean`
  - `banksFor(account: string): Bank[]`, valid banks only.
  - `rankBanks(account: string, recipients: Recipient[]): { bank: Bank; sentBefore: boolean }[]`. Sent-before comes first, then `popular` descending.
  - `lookupName(account: string, code: string, recipients: Recipient[]): Promise<string>`. It waits about 600ms. A seeded recipient returns their name. Otherwise it returns a deterministic UPPERCASE name from a fixed first/last list, seeded by account+code.
- Algorithm (CBN NUBAN):
  - Join the bank code and the first 9 digits of the account. A 3-digit code is padded on the left to "000"+code+serial, giving 15 digits. A 6-digit code is used as is: code+serial, also 15 digits.
  - Weight the 15 digits by repeating `[3,7,3]`, sum them, and the check digit = `(10 − sum % 10) % 10`.
  - The account is valid if its 10th digit equals the check digit.

- [ ] **Step 1: Write failing tests:**
  ```ts
  expect(digitsOnly('0123 456-789 8')).toBe('01234567898')
  expect(nubanValid('0000000018', '058')).toBe(true)   // 000058 + 000000001: weights 3,7,3,… → check 8
  expect(nubanValid('0000000017', '058')).toBe(false)
  expect(banksFor('0000000018').map(b => b.code)).toContain('058')
  expect(banksFor('12345')).toEqual([])
  // rankBanks: with a recipient {bankCode:'058', account:'0000000018'}, first item is GTBank with sentBefore true
  // lookupName: same account+code twice → same name; seeded Ada's account+code → 'ADA OKAFOR'
  ```
  First confirm the pinned `0000000018` by hand against the rule above. If the arithmetic disagrees, fix the test value and ledger a ruling.
- [ ] **Step 2:** Run `npx vitest run src/lib/banks.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. Make the seed recipients' accounts valid for their banks: generate them in the seed with a `makeNuban(code, serial)` helper exported from `banks.ts`.
- [ ] **Step 4:** Run `npx vitest run`. Expected: all pass, including a test that every seed recipient passes `nubanValid`.
- [ ] **Step 5:** Commit "Bank list, NUBAN bank suggestions, name lookup", then push.

### Task 4: Transfer flow (phone first)

**Files:**
- Create:
  - `src/screens/transfer/Transfer.tsx`: steps account → amount → review → pin → result.
  - `src/screens/transfer/draft.ts`: a Zustand draft store.
  - `src/screens/transfer/match.ts`, `src/screens/transfer/match.test.ts`.
- Modify:
  - `src/screens/home/Home.tsx`: quick action "Transfer" first.
  - `src/nav/registry.ts`: route `transfer`, params `{ recipientId?: string; amount?: number }`.
  - `src/screens/ReceiptView.tsx`: transfer receipts get "Send again", which pushes `transfer` with recipient and amount.
  - `src/screens/home/Activity.tsx` and `txnIcon`: an initials avatar for transfers.

**Interfaces:**
- Consumes: `sendMoney`, `isDuplicate`, `Recipient` (Task 2); `digitsOnly`, `rankBanks`, `lookupName`, `BANKS` (Task 3); `Keypad`, `SlideToPay`, `PinPad`, `ReceiptView`, `Mark`.
- Produces:
  - `matchRecipients(query: string, recipients: Recipient[]): Recipient[]`. Letters match the name case-insensitively. Digits match accounts containing the typed digits. Results are ordered saved first, then `lastSentAt` descending.
  - `useTransferDraft`: `{ account, bankCode, name, amount, note, save, step, set(p), clear() }`.

- [ ] **Step 1: Write failing tests** in `match.test.ts`:
  - `matchRecipients('ad', R)` gives `[Ada]`.
  - `matchRecipients('4821', R)` includes the recipient whose account contains 4821.
  - `matchRecipients('', R)` gives all, with saved first.
  - Draft test: set amount 2_500_000, then re-import the store, and `getState().amount === 2_500_000`.
- [ ] **Step 2:** Run `npx vitest run src/screens/transfer`. Expected: FAIL.
- [ ] **Step 3:** Implement the flow to spec §7:
  - recents row and saved list;
  - one field for name or number, with live suggestions under it;
  - at 10 digits, the ranked banks with the "You've sent here before" tag, and an "All banks ›" sheet with search;
  - lookup with the Mark loading, then the name card with a check;
  - "Check the account number" when no bank fits;
  - the amount keypad with the balance+fee rule;
  - a note (max 60) and the Save switch for new recipients;
  - the duplicate confirm step;
  - review, slide, PIN, and a result through `ReceiptView` with the refund watch as in BillFlow;
  - `clear()` the draft on Done.
- [ ] **Step 4:** Run `npx vitest run`. Add a `transfer` scenario to `scripts/walk.mjs`: open from Home, type `0000000018`, see GTBank, see the name, enter ₦25,000, slide, PIN, receipt, then Send again. Expected: "no console errors". Look at the screenshots.
- [ ] **Step 5:** Commit "Transfers: recent recipients, bank suggestions from the account number, name lookup", then push.

### Task 5: Activity search and filters

**Files:**
- Create:
  - `src/lib/search.ts`, `src/lib/search.test.ts`.
  - `src/screens/home/ActivityFilters.tsx`: phone bottom sheet; reused inline on the workspace.
  - `src/screens/home/activityState.ts`: a Zustand store for the query, filters and recent searches. Recents are saved under `hb-recent-searches`.
- Modify: `src/screens/home/Activity.tsx`.

**Interfaces:**
- Produces:
  - `type TxnFilters = { type: 'all'|'out'|'in'|'transfer'|'bills'|'travel'|'store'; date: 'any'|'today'|'7d'|'30d'|'month'|'lastMonth'; amount: 'any'|'lt5k'|'5to50k'|'gt50k'; status: 'any'|'success'|'pending'|'failed' }`
  - `parseAmountQuery(q: string): number | null` (kobo). "45000", "45,000", "₦45,000" and "45k" all give 4_500_000.
  - `searchTxns(txns: Txn[], query: string, f: TxnFilters, now: number): { results: Txn[]; out: number; in: number }`
  - `highlight(text: string, query: string): { text: string; hit: boolean }[]`
- Search fields: title, meta, detail values (Recipient, Bank, Account, Meter, Note, Booking), ref, kind label. An amount query matches `|amount| === n`.
- "failed" status includes refunded pairs: a failed txn and its refund.

- [ ] **Step 1: Write failing tests:**
  - `parseAmountQuery('45k')` gives 4_500_000; `'abc'` gives null.
  - `searchTxns(seedTxns, 'ada', ANY, now)` returns only Ada's transfers; `out` and `in` equal their sums.
  - Account digits '4821' find Ada.
  - `type:'in'` with `date:'7d'` stacks correctly.
  - `status:'failed'` returns failed ones.
  - `highlight('Ada Okafor','ada')` gives `[{text:'Ada',hit:true},{text:' Okafor',hit:false}]`.
- [ ] **Step 2:** Run `npx vitest run src/lib/search.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement and wire Activity:
  - a search field at the top;
  - type chips inline;
  - Date, Amount and Status behind a "Filters" button with a count badge, opening a bottom sheet;
  - groups by day, then month;
  - the summary line "N results · ₦X out · ₦Y in";
  - the empty state "No transactions match" with "Clear filters";
  - recent-search chips when the field is focused and empty;
  - "Export statement" opens a SoonSheet.
- [ ] **Step 4:** Run `npx vitest run`. Walk: search "ada", then apply filter Money out. Expected: no console errors. Check the screenshot.
- [ ] **Step 5:** Commit "Activity: search across names, accounts and amounts, stackable filters", then push.

### Task 6: One navigation model, tiers, URL hash

**Files:**
- Create:
  - `src/nav/model.ts`, `src/nav/model.test.ts`.
  - `src/nav/tier.ts`, `src/nav/tier.test.ts`.
  - `src/nav/sections.ts`: section lists and the route→section map.
- Modify:
  - `src/nav/Navigator.tsx`: becomes PhoneShell, reading and writing `model.ts` instead of local state; its animations stay.
  - `src/App.tsx`: picks the shell by tier.
  - `src/shell/Frame.tsx` and `frame.css`: remove the phone mock and caption; the app fills the window.
  - `src/nav/Navigator.test.tsx`: must still pass.

**Interfaces:**
- Produces:
  - `type Section = 'home'|'transfer'|'pay'|'activity'|'travel'|'store'|'me'|'v-overview'|'v-orders'|'v-products'|'v-payouts'`
  - `ROUTE_SECTION: Partial<Record<string, Section>>`: transfer→transfer, bill/service/assistant→pay, flights/trip→travel, product/cart/orders→store, add-money/withdraw→home, receipt→(stay), profile/security/notif-settings/support/legal/appearance→me.
  - `useNavModel`: `{ mode, section, stacks: Record<Section, Route[]>, push(r, opts?: { wide: boolean }), back(), replace(r), popTo(name), go(section), setMode(m) }`.
    - `push` with `wide: true` switches section when `ROUTE_SECTION[r.name]` differs. The target section's stack becomes `[r]`.
    - With `wide: false` (phone), it pushes onto the current tab's stack.
  - Phone mapping: sections `transfer` and `activity` show as the Home tab with that route pushed. `phoneTabOf(section): Tab`.
  - `toHash(model) / fromHash(hash)`: `#/activity`, `#/activity/receipt?p=<json>`, `#/v-orders`. `#/owner` is ignored here. The model writes the hash with `history.pushState` on push and section change, and `popstate` runs `back()` or restores from the hash.
  - `useNav()` keeps its existing API (`current, push, replace, back, popTo, tab, setMode, mode, activeTab`) as a thin adapter over the model, so screens don't change.
  - `type Tier = 'phone'|'tablet'|'desktop'`
  - `tierFor(width: number): Tier`: < 600 phone, < 1280 tablet, else desktop.
  - `useTier(): { tier: Tier; sheetDetail: boolean /* tablet && width < 900 */; segments: boolean /* horizontal-viewport-segments: 2 */ }`.

- [ ] **Step 1: Write failing tests:**
  - `tierFor(599)` is `'phone'`, `tierFor(600)` is `'tablet'`, `tierFor(1279)` is `'tablet'`, `tierFor(1280)` is `'desktop'`.
  - Model: `push({name:'transfer'}, {wide:true})` from section home gives section `'transfer'` and `stacks.transfer` of length 1.
  - `push({name:'receipt'}, {wide:true})` in activity stays in activity, with stack length 1.
  - `back()` pops.
  - `fromHash(toHash(state))` round-trips section and top route.
  - Survives a tier change: render PhoneShell, push transfer, unmount, render a stub workspace reading the model. `stacks.transfer[0].name === 'transfer'`.
- [ ] **Step 2:** Run `npx vitest run src/nav`. Expected: new tests FAIL; old Navigator tests still pass.
- [ ] **Step 3:** Implement. Until Task 7 lands, tablet and desktop temporarily render PhoneShell centred at max-width 480px.
- [ ] **Step 4:** Run `npx vitest run`, then `node scripts/sweep.mjs 390x844` and `node scripts/walk.mjs electricity`. Expected: no errors; phone behaviour unchanged.
- [ ] **Step 5:** Commit "One navigation model for every screen size; section links in the URL", then push.

### Task 7: Workspace shells (tablet, foldable, desktop) and vendor workspace

**Files:**
- Create:
  - `src/shell/workspace/Workspace.tsx`: the shared layout, parameterised by the `nav` slot.
  - `src/shell/workspace/Sidebar.tsx`: desktop, with the wallet card.
  - `src/shell/workspace/Rail.tsx`: tablet.
  - `src/shell/workspace/panes.tsx`: ListPane, DetailPane, DetailSheet.
  - `src/shell/workspace/defaults.tsx`: the default detail per section.
  - `src/shell/workspace/workspace.css`.
  - `src/shell/workspace/Workspace.test.tsx`.
  - `src/screens/home/Spending.tsx`.
- Modify:
  - `src/screens/common.tsx`: `Screen` inside a DetailPane hides its close/back at stack depth 1 and uses the pane's height.
  - `src/App.tsx`.

**Interfaces:**
- Consumes: `useNavModel`, `useTier`, `ROUTE_SECTION`, `toHash` (Task 6); `searchTxns` (Task 5); `SalesChart`.
- Produces: `<Workspace variant="desktop"|"tablet" />`, and `PaneCtx` (`{ inPane: boolean; depth: number }`) read by `Screen`.
- List pane per section (spec §5 tables):
  - home → Home in workspace mode: balance hero, quick actions, trip card, recent activity;
  - transfer → recipients list;
  - pay → PayTab;
  - activity → Activity with filters inline;
  - travel → TravelTab;
  - store → StoreTab with a 3–4 column grid;
  - me → MeTab;
  - vendor sections → their existing screens.
- Default details when the stack is empty:
  - home → `Spending`: money out this month by category, in the SalesChart style;
  - transfer → Transfer at its account step;
  - pay → "Pick a service" empty state;
  - activity → the summary of the current results;
  - travel → FlightFlow at search;
  - store → Cart;
  - me → Profile;
  - v-overview → the latest order;
  - v-orders → "Choose an order";
  - v-products → "Choose a product";
  - v-payouts → the payout card.
- Keyboard: `/` focuses the section's search input (`[data-search]`), `Esc` runs `back()` while the detail stack is non-empty, and ArrowUp/ArrowDown move focus through `[data-row]` items in the list pane.
- Foldable: when `segments` is true, the grid columns are `env(viewport-segment-width 0 0)` and `env(viewport-segment-width 1 0)`, with a gap of `env(viewport-segment-left 1 0) − env(viewport-segment-right 0 0)`.
- Selected list row: background tint `var(--raised-2)`, no side bar. Panes are flat (no nested cards). Labels are at least 11px.

- [ ] **Step 1: Write failing tests** in `Workspace.test.tsx`:
  - At width 1440, the sidebar nav lists the 7 customer sections and both panes render.
  - Clicking an Activity row puts its receipt in the detail pane, and the list is still present.
  - `Esc` closes it.
  - At 800 there is a rail (`nav[aria-label="Sections"]` with icon buttons) and two panes.
  - At 700 with `sheetDetail`, the detail renders as a dialog over the list.
  - In vendor mode, the sidebar lists Overview, Orders, Products, Payouts and "Switch to personal".
- [ ] **Step 2:** Run `npx vitest run src/shell/workspace`. Expected: FAIL.
- [ ] **Step 3:** Implement. On the workspace, flows run in the detail pane. The success Mark and amount are centred in the pane.
- [ ] **Step 4:** Run `npx vitest run`. Extend `scripts/sweep.mjs` with a size argument list and a `?section=` dev param. Sweep at 768x1024, 1024x768, 1280x800 and 1440x900. Expected: no page horizontal scroll and no errors. Walk on desktop: transfer, Activity search, then electricity in the pane. Check the screenshots for anything phone-like or stretched.
- [ ] **Step 5:** Commit "Workspace layouts for desktop, tablet and foldables", then push.

### Task 8: Orbit · Sweep background

**Files:**
- Create: `src/design/OrbitBg.tsx`, `src/design/OrbitBg.test.tsx`.
- Modify: `src/screens/home/Home.tsx` (phone: behind the balance), `src/shell/workspace/panes.tsx` (behind the list pane on Home only).

**Interfaces:**
- Produces: `<OrbitBg />`, an absolutely positioned `aria-hidden` SVG using `var(--deco)` with `pointer-events: none`.

- [ ] **Step 1: Write failing tests:** with reduced motion mocked true, render `OrbitBg`. Expect no `animateMotion` elements and no element with a CSS animation class. With it false, expect one `animateMotion` with `dur="14s"`. The root has `aria-hidden="true"`.
- [ ] **Step 2:** Run `npx vitest run src/design/OrbitBg.test.tsx`. Expected: FAIL.
- [ ] **Step 3:** Implement to the Global Constraints values. Cards and lists render above it with solid backgrounds.
- [ ] **Step 4:** Run `npx vitest run`. Screenshot phone Home and desktop Home in both themes. Check the arcs are visible but faint, and no arc runs through text.
- [ ] **Step 5:** Commit "Orbit background", then push.

### Task 9: Owner ops page; remove the docked panel

**Files:**
- Create:
  - `src/owner/ops/Ops.tsx`: the shell. It uses `Workspace` styling with its own sections, and bottom tabs on a phone.
  - `src/owner/ops/OpsOverview.tsx`, `OpsTransactions.tsx`, `OpsCustomers.tsx`, `OpsVendors.tsx`, `OpsPricing.tsx`, `OpsTesting.tsx`, `OpsTeam.tsx`.
  - `src/owner/ops/Ops.test.tsx`.
- Modify:
  - `src/App.tsx`: `#/owner` renders Ops on every tier; it never passes a console slot.
  - `src/shell/Frame.tsx`: delete the console slot.
- Delete: `src/owner/OwnerPanel.tsx`, `src/owner/OwnerPage.tsx`. Move the reusable parts (NairaField, BusinessOverview) into `ops/`.

**Interfaces:**
- Consumes: `searchTxns`, `TxnFilters` (Task 5); `startSync` (Task 2); store setters; `Workspace` CSS (Task 7).
- Behaviour:
  - Overview: KPI cards for earned in 30 days with the change on the prior 30, volume, success rate, refunds pending; earnings by stream; the latest 8 transactions.
  - Pricing: every fee in `Fees`, including `transfer`, plus the commission percentage.
  - Testing: next outcome, latency, set balance, "Send Tolu a ₦20,000 transfer", which creates an **incoming `'transfer'`** from "Tolu Adebayo · GTBank". Reset needs a confirm.
  - The sync line under Testing: "Changes reach HyBills open in this browser instantly. To test on a phone, open both on that phone."
  - "Open the app" opens `./` in a new tab.

- [ ] **Step 1: Write failing tests:**
  - Rendering App with no hash has no element labelled "Owner panel" or "HyBills Ops".
  - With `#/owner` it shows the PIN pad. Entering 2468 shows the "HyBills Ops" heading. 1111 does not.
  - Pricing: changing the transfer fee to 2500 (₦25) sets `fees.transfer === 2_500`.
  - Testing: "Send Tolu a ₦20,000 transfer" raises the balance by 2_000_000 and adds a txn with kind `'transfer'` and amount +2_000_000.
- [ ] **Step 2:** Run `npx vitest run src/owner`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npx vitest run`. Two-tab walk in one browser context: page A at `#/owner` sets "Fails, then refunds"; page B pays electricity. Expected: B shows the failure and refund with no reload, and no console errors.
- [ ] **Step 5:** Commit "Owner operations page; side panel removed", then push.

### Task 10: Finish pass

- [ ] **Step 1:** Sweep every route at 360x740, 390x844, 768x1024, 1024x768, 1280x800 and 1440x900, in **both themes**, with axe. Also emulate a two-segment foldable at 1600x900: set the CDP `Emulation.setDisplayFeaturesOverride` to a vertical fold at x=790, width 20. Expected: axe `{}`, no page horizontal scroll, and no console errors.
- [ ] **Step 2:** Check with reduced motion: Orbit is still, pane transitions are instant, and the Mark, odometer and route arc show their end states.
- [ ] **Step 3:** Run the impeccable detector over `src`. Fix material findings (tiny text, nested cards, side-tab borders).
- [ ] **Step 4:** Update `README.md`:
  - the layouts per device;
  - light mode;
  - Transfer and search;
  - the ops page at `#/owner` with PIN 2468, and the same-browser rule;
  - the live and Soon table.

  Remove all mention of the side panel.
- [ ] **Step 5:** Run `npx vitest run && npm run build`. Expected: PASS. Push, then `gh run watch`, then `curl -sI` the link. Expected: `200`, and the live asset hash equals the local `dist` hash.
