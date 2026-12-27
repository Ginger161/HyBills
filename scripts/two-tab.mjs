// Two tabs, one browser: the ops page sets "Fails, then refunds"; the app tab pays electricity and sees it fail and refund, no reload.
import { chromium } from 'playwright-core';
const S = (process.env.SHOTS ?? '/tmp') + '/';
const base = 'http://localhost:5179/HyBills/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
const errs = [];
const A = await ctx.newPage(),
  B = await ctx.newPage();
for (const p of [A, B]) {
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error' && !/vibrate/.test(m.text())) errs.push(m.text());
  });
}
const w = (p, ms) => p.waitForTimeout(ms);
await B.goto(base + '?start=home');
await w(B, 900);
await A.goto(base + '#/owner');
await w(A, 600);
for (const d of '2468') await A.getByRole('button', { name: d, exact: true }).click();
await w(A, 900);
await A.getByRole('tab', { name: 'Testing' }).click();
await w(A, 300);
await A.getByRole('radio', { name: 'Fails, then refunds' }).click();
await w(A, 300);
await A.screenshot({ path: S + 'tt-ops.png' });
const before = await B.evaluate(() => window.__demo.getState().nextOutcome);
await B.getByRole('button', { name: 'Power' }).click();
await w(B, 700);
await B.getByRole('button', { name: /Ikeja Electric/ })
  .last()
  .click();
await w(B, 400);
await B.getByRole('button', { name: /Home · Ikeja/ }).click();
await w(B, 900);
await B.getByRole('button', { name: 'Continue' }).last().click();
await w(B, 400);
for (const d of ['1', '5', '0', '0', '0'])
  await B.getByRole('button', { name: d, exact: true }).last().click();
await B.getByRole('button', { name: 'Continue' }).last().click();
await w(B, 500);
const s = B.locator('[role="slider"]').last();
const bb = await s.boundingBox();
await B.mouse.move(bb.x + 28, bb.y + bb.height / 2);
await B.mouse.down();
for (let i = 1; i <= 12; i++)
  await B.mouse.move(bb.x + 28 + ((bb.width - 40) * i) / 12, bb.y + bb.height / 2);
await B.mouse.up();
await w(B, 700);
for (const d of '1234') await B.getByRole('button', { name: d, exact: true }).last().click();
await w(B, 7000);
await B.screenshot({ path: S + 'tt-app.png' });
const text = await B.locator('body').innerText();
console.log('app saw outcome before paying:', before);
console.log(
  'failed shown:',
  /didn’t go through|did not go through|failed/i.test(text),
  '| refunded shown:',
  /refunded|Back in your wallet/i.test(text),
);
console.log(errs.length ? 'errors: ' + errs.join(' ; ') : 'no console errors');
await b.close();
