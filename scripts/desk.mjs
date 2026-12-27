// Desktop walk: transfer in the pane, Activity search with "/", electricity in the pane.
import { chromium } from 'playwright-core';
const S = (process.env.SHOTS ?? '/tmp') + '/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
p.on('console', (m) => {
  if (m.type() === 'error' && !/vibrate/.test(m.text())) errs.push(m.text());
});
const w = (ms) => p.waitForTimeout(ms);
await p.goto('http://localhost:5179/HyBills/?start=home');
await w(900);
await p.evaluate(() => window.__demo.getState().setBalance(15_000_000));
await p
  .getByRole('region', { name: 'List' })
  .getByRole('button', { name: 'Transfer' })
  .first()
  .click();
await w(500);
const d = p.getByRole('region', { name: 'Detail' });
await d.getByLabel('Account number or name').fill('0000000018');
await w(300);
await d.getByRole('button', { name: /GTBank/ }).click();
await w(1000);
await p.screenshot({ path: S + 'd1-transfer.png' });
await d.getByRole('button', { name: 'Continue' }).click();
await w(400);
for (const k of ['2', '5', '0', '0', '0'])
  await d.getByRole('button', { name: k, exact: true }).click();
await d.getByRole('button', { name: 'Continue' }).click();
await w(500);
await p.screenshot({ path: S + 'd1b-review.png' });
await p.getByRole('navigation', { name: 'Sections' }).getByText('Activity').click();
await w(400);
await p.keyboard.press('/');
await p.keyboard.type('ada');
await w(300);
await p.getByRole('region', { name: 'List' }).getByText('Okafor').first().click();
await w(700);
await p.screenshot({ path: S + 'd2-activity.png' });
await p.keyboard.press('Escape');
await w(300);
await p.getByRole('navigation', { name: 'Sections' }).getByText('Pay bills').click();
await w(400);
await p.getByRole('region', { name: 'List' }).getByText('Electricity').first().click();
await w(800);
await p.screenshot({ path: S + 'd3-bill.png' });
console.log('hash', new URL(p.url()).hash);
console.log(errs.length ? 'errors: ' + errs.join(' ; ') : 'no console errors');
await b.close();
