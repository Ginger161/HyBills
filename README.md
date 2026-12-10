# HyBills: preview

A clickable preview of HyBills, the wallet-first app for bills, travel and shopping in Nigeria. It shows the creative direction: how the app looks, moves and feels in a customer's hands. It runs entirely in the browser with made-up data. No real money moves.

**Open it:** https://ginger161.github.io/HyBills/

## On a phone (best)

1. Open the link in Chrome (Android) or Safari (iPhone).
2. Add it to your home screen: Chrome menu ⋮ → **Add to Home screen**, or Safari share button → **Add to Home Screen**.
3. Open it from the icon. It runs full-screen like an installed app.
4. Any 4-digit PIN works (except 0000, which shows the wrong-PIN state).

## On a laptop

The link shows the app in a phone frame, with the **owner panel** beside it.

## Owner panel

Use it to steer the preview while you tap through:

- See what HyBills earns, by stream (bills, travel, store commission, withdrawals).
- Set Tolu's wallet balance, or send a ₦20,000 transfer and watch it arrive.
- Change fees and the store commission. These are **placeholder rates**.
- Choose what the next payment does: succeed, fail and refund, or stay pending. Set how slowly providers respond.
- Reset the preview.

On a phone, open **https://ginger161.github.io/HyBills/#/owner** and enter PIN **2468**.

## What you can try

| Area | Works in the preview | Marked "Soon" |
|---|---|---|
| Home | Balance, add money by bank transfer, withdraw, activity, receipts, notifications | Card and USSD top-up |
| Pay | Electricity (with token), airtime, the HyBills assistant | Data, TV, education, gaming, gift cards and more (screens designed, tagged Soon) |
| Travel | Domestic flights: search, seats, booking, boarding pass | International flights, bus, train, hotels, eSIM |
| Store | Browse shops, product pages, cart, checkout, order tracking | |
| Me | Profile, security, notification settings, support chat | Verification upgrades, banks and cards, referrals |
| Vendor (Me → Switch to Tolu's Gadgets) | Sales chart, orders to pack and ship, products, payouts | Adding and editing products |
| Owner | Everything listed above | Admin and Manager roles |

## Run it locally

```bash
npm ci
npm run dev        # http://localhost:5173/HyBills/
npx vitest run     # tests
npm run build
```

Every push to `main` deploys to GitHub Pages.
