# HyBills: preview

A clickable preview of HyBills, the wallet-first app for transfers, bills, travel and shopping in Nigeria. It shows the creative direction: how the app looks, moves and feels. It runs entirely in the browser with made-up data. No real money moves.

**Open it:** https://ginger161.github.io/HyBills/

Any 4-digit PIN works, except 0000, which shows the wrong-PIN state.

## Layouts by device

| Screen                                     | What you get                                                                                                                                                                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Phone (under 600px wide)                   | The mobile app: bottom tabs, screens slide in full-screen. Add it to your home screen (Chrome menu ⋮ → **Add to Home screen**, or Safari share → **Add to Home Screen**) and it opens full-screen like an installed app. |
| Tablet and unfolded foldables (600–1279px) | An icon rail, a list on the left and the detail beside it. In portrait under 900px the detail slides up as a sheet. On a foldable the list and detail sit on either side of the hinge.                                   |
| Laptop and desktop (1280px and up)         | A sidebar with your wallet, the list pane and the detail pane. Payments, bookings and checkout run inside the detail pane, next to the list.                                                                             |

On wide screens: **/** jumps to search, **Esc** closes the detail, and the arrow keys move through the list. Links keep their place, so refresh, back and shared links open the same screen.

## Light and dark

**Me → Appearance**: System, Light or Dark. System follows your device and changes with it.

## Transfers and search

- **Transfer**: start typing a name or an account number. People you've paid show up straight away. At 10 digits HyBills works out which banks the number can belong to and puts the ones you've used first. It then confirms the account name before you send. Sending the same amount to the same person twice within two minutes asks first.
- **Activity**: search names, account numbers, amounts ("45k", "₦45,000") and references, with filters for type, date, amount and status. The summary line totals money in and out for whatever is shown.

## Owner operations page

Open **https://ginger161.github.io/HyBills/#/owner** and enter PIN **2468**. It is separate from the customer app, which never shows owner controls.

- **Overview**: earnings over 30 days, volume, success rate, refunds pending, earnings by stream and the latest transactions.
- **Transactions**: every payment, with the same search and filters customers get.
- **Customers** and **Vendors**: Tolu's account and the four shops.
- **Pricing**: every fee, including transfers, plus the store commission. These are **placeholder rates**.
- **Payment testing**: make the next payment succeed, fail then refund, or stay pending; set how slowly providers respond; set Tolu's balance; send Tolu a ₦20,000 transfer; reset the preview.
- **Team**: Admins and Managers (Soon).

**Same browser only.** Changes reach the app instantly when it's open in another tab of the same browser. To test on a phone, open both the app and `#/owner` on that phone and switch between the tabs.

## What you can try

| Area                                   | Works in the preview                                                                                         | Marked "Soon"                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Home                                   | Balance, transfer, add money by bank transfer, withdraw, spending, receipts, notifications                   | Card and USSD top-up                                                             |
| Transfer                               | Recent and saved people, bank suggestions from the account number, name check, duplicate warning, Send again |                                                                                  |
| Activity                               | Search, filters, totals                                                                                      | Statements                                                                       |
| Pay                                    | Electricity (with token), airtime, the HyBills assistant                                                     | Data, TV, education, gaming, gift cards and more (screens designed, tagged Soon) |
| Travel                                 | Domestic flights: search, seats, booking, boarding pass                                                      | International flights, bus, train, hotels, eSIM                                  |
| Store                                  | Browse shops, product pages, cart, checkout, order tracking                                                  |                                                                                  |
| Me                                     | Profile, appearance, security, notification settings, support chat                                           | Verification upgrades, banks and cards, referrals                                |
| Vendor (Me → Switch to Tolu's Gadgets) | Sales chart, orders to pack and ship, products, payouts                                                      | Adding and editing products                                                      |
| Owner (`#/owner`)                      | Everything listed above                                                                                      | Admin and Manager roles                                                          |

## Run it locally

```bash
npm ci
npm run dev        # http://localhost:5173/HyBills/
npx vitest run     # tests
npm run build
```

Every push to `main` deploys to GitHub Pages.

## Walkthrough video

`node scripts/record.mjs [url] [framesDir]` drives the live app on a phone-sized screen (taps and swipes shown as a fingertip) and saves frames; `node scripts/encode.mjs <framesDir> <out.mp4>` turns them into an MP4 using Chrome's own encoder, so no ffmpeg is needed. Re-record after changes; the steps are labelled in record.mjs.
