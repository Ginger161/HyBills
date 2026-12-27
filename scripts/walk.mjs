// Drive the dev app in headless Chrome and save screenshots. usage: node scripts/walk.mjs <scenario>
import { chromium } from 'playwright-core';
const OUT = process.env.SHOTS ?? '/tmp/hybills-shots';
const base = 'http://localhost:5179/HyBills/';
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
const shot = async (n) => {
  await page.screenshot({ path: `${OUT}/${n}.png` });
  console.log(`${OUT}/${n}.png`);
};
const wait = (ms) => page.waitForTimeout(ms);
const click = async (sel) => {
  await page.locator(sel).first().click();
};
const slide = async () => {
  const s = page.locator('[role="slider"]').last();
  const b = await s.boundingBox();
  await page.mouse.move(b.x + 28, b.y + b.height / 2);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++)
    await page.mouse.move(b.x + 28 + ((b.width - 40) * i) / 12, b.y + b.height / 2);
  await page.mouse.up();
};
const pin = async () => {
  for (const d of ['1', '2', '3', '4'])
    await page.getByRole('button', { name: d, exact: true }).last().click();
};
const scenarios = {
  async electricity(fail) {
    await page.goto(base + '?start=home');
    await wait(800);
    if (fail) await page.evaluate(() => window.__demo.getState().setOutcome('fail'));
    await page.getByRole('button', { name: 'Power' }).click();
    await wait(700);
    await shot('e1-pick');
    await page
      .getByRole('button', { name: /Ikeja Electric/ })
      .last()
      .click();
    await wait(400);
    await page.getByRole('button', { name: /Home · Ikeja/ }).click();
    await wait(900);
    await shot('e2-details');
    await page.getByRole('button', { name: 'Continue' }).last().click();
    await wait(400);
    for (const d of ['1', '5', '0', '0', '0'])
      await page.getByRole('button', { name: d, exact: true }).last().click();
    await wait(300);
    await shot('e3-amount');
    await page.getByRole('button', { name: 'Continue' }).last().click();
    await wait(500);
    await shot('e4-review');
    await slide();
    await wait(700);
    await shot('e5-pin');
    await pin();
    await wait(900);
    await shot('e6-waiting');
    await wait(2600);
    await shot('e7-result');
    if (fail) {
      await wait(2600);
      await shot('e8-refunded');
    }
  },
  async efail() {
    await scenarios.electricity(true);
  },
  async travel() {
    await page.goto(base + '?start=travel');
    await wait(800);
    await page.evaluate(() => window.__demo.getState().setBalance(15_000_000));
    await shot('t1-tab');
    await page
      .getByRole('button', { name: /Flights/ })
      .last()
      .click();
    await wait(800);
    await shot('t2-search');
    await page.getByRole('button', { name: 'Search flights' }).last().click();
    await wait(600);
    await shot('t3-results');
    await page.locator('button.card.rise-sm').first().click();
    await wait(500);
    await page.getByRole('button', { name: 'Continue' }).last().click();
    await wait(500);
    await shot('t4-seat');
    await page
      .getByRole('button', { name: /Continue with seat/ })
      .last()
      .click();
    await wait(500);
    await shot('t5-review');
    await slide();
    await wait(700);
    await pin();
    await wait(2200);
    await shot('t6-flying');
    await wait(2600);
    await shot('t7-booked');
    await page.getByRole('button', { name: 'View trip' }).last().click();
    await wait(800);
    await shot('t8-trip');
  },
  async store() {
    await page.goto(base + '?start=store');
    await wait(800);
    await shot('s1-tab');
    await page
      .getByRole('button', { name: /Power bank/ })
      .last()
      .click();
    await wait(700);
    await shot('s2-product');
    await page.getByRole('button', { name: 'Add to cart' }).last().click();
    await wait(350);
    await shot('s3-flying');
    await wait(700);
    await page.getByRole('button', { name: /^Cart/ }).last().click();
    await wait(700);
    await shot('s4-cart');
    await slide();
    await wait(700);
    await pin();
    await wait(2600);
    await shot('s5-placed');
    await page.getByRole('button', { name: 'Track order' }).last().click();
    await wait(700);
    await shot('s6-orders');
  },
  async me() {
    await page.goto(base + '?start=me');
    await wait(800);
    await shot('m1-me');
    await page
      .getByRole('button', { name: /Help and support/ })
      .last()
      .click();
    await wait(700);
    await page.getByRole('button', { name: 'A payment failed' }).last().click();
    await wait(2200);
    await shot('m2-support');
    await page.goto(base + '?start=me');
    await wait(800);
    await page
      .getByRole('button', { name: /Switch to Tolu/ })
      .last()
      .click();
    await wait(1200);
    await shot('m3-vendor');
    await page.getByRole('button', { name: '30D' }).last().click();
    await wait(900);
    await shot('m4-30d');
    await page.getByRole('tab', { name: 'Orders' }).click();
    await wait(800);
    await page.getByRole('button', { name: 'Start packing' }).first().click();
    await wait(900);
    await shot('m5-orders');
    await page.getByRole('tab', { name: 'Payouts' }).click();
    await wait(800);
    await shot('m6-payouts');
    await page
      .getByRole('button', { name: /^Pay out/ })
      .last()
      .click();
    await wait(500);
    await shot('m7-sending');
    await wait(1600);
    await shot('m8-sent');
  },
  async owner() {
    await page.setViewportSize({ width: 1440, height: 940 });
    await page.goto(base + '?start=home');
    await wait(1000);
    await shot('o1-desk');
    const bal = page.getByLabel('Balance', { exact: true });
    await bal.fill('250000');
    await bal.press('Enter');
    await wait(500);
    await shot('o2-rolling');
    await wait(900);
    await page.getByRole('radio', { name: /Fails/ }).click();
    await page.mouse.wheel(0, 1400);
    await wait(400);
    await shot('o3-lower');
    await page.mouse.wheel(0, -3000);
    await page.getByRole('button', { name: 'Power' }).click();
    await wait(700);
    await page
      .getByRole('button', { name: /Ikeja Electric/ })
      .last()
      .click();
    await wait(400);
    await page.getByRole('button', { name: /Home · Ikeja/ }).click();
    await wait(900);
    await page.getByRole('button', { name: 'Continue' }).last().click();
    await wait(400);
    for (const d of ['5', '0', '0', '0'])
      await page.getByRole('button', { name: d, exact: true }).last().click();
    await page.getByRole('button', { name: 'Continue' }).last().click();
    await wait(500);
    await slide();
    await wait(700);
    await pin();
    await wait(2600);
    await shot('o4-failed');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + '#/owner');
    await wait(800);
    await shot('o5-phone-gate');
    for (const d of ['2', '4', '6', '8'])
      await page.getByRole('button', { name: d, exact: true }).last().click();
    await wait(900);
    await shot('o6-phone-panel');
  },
  async transfer() {
    await page.goto(base + '?start=home');
    await wait(800);
    await page.evaluate(() => window.__demo.getState().setBalance(15_000_000));
    await page.getByRole('button', { name: 'Transfer' }).first().click();
    await wait(700);
    await shot('tr1-start');
    await page.getByLabel('Account number or name').last().fill('ad');
    await wait(300);
    await shot('tr2-name');
    await page.getByLabel('Account number or name').last().fill('0000000018');
    await wait(400);
    await shot('tr3-banks');
    await page
      .getByRole('button', { name: /^G\s*GTBank|GTBank/ })
      .last()
      .click();
    await wait(1000);
    await shot('tr4-name');
    await page.getByRole('button', { name: 'Continue' }).last().click();
    await wait(500);
    for (const d of ['2', '5', '0', '0', '0'])
      await page.getByRole('button', { name: d, exact: true }).last().click();
    await page.getByLabel("What's it for? (optional)").last().fill('Laptop repair');
    await shot('tr5-amount');
    await page.getByRole('button', { name: 'Continue' }).last().click();
    await wait(500);
    await shot('tr6-review');
    await slide();
    await wait(700);
    await pin();
    await wait(4400);
    await shot('tr7-done');
    await page.getByRole('button', { name: 'Send again' }).last().click();
    await wait(600);
    await shot('tr7b-again');
    for (const d of ['2', '5', '0', '0', '0'])
      await page.getByRole('button', { name: d, exact: true }).last().click();
    await page.getByRole('button', { name: 'Continue' }).last().click();
    await wait(400);
    await slide();
    await wait(700);
    await shot('tr8-dup');
  },
  async search() {
    await page.goto(base + '?start=activity');
    await wait(800);
    await shot('a1-all');
    await page.getByLabel('Search activity').fill('ada');
    await wait(400);
    await shot('a2-ada');
    await page.getByRole('button', { name: 'Money out' }).click();
    await wait(300);
    await shot('a3-out');
    await page.getByRole('button', { name: /^Filters/ }).click();
    await wait(600);
    await page.getByRole('button', { name: 'Last 7 days' }).click();
    await wait(300);
    await shot('a4-sheet');
    await page.getByRole('button', { name: /^Show/ }).click();
    await wait(600);
    await page.getByLabel('Search activity').fill('zzzz');
    await wait(300);
    await shot('a5-empty');
  },
  async pay() {
    await page.goto(base + '?start=pay');
    await wait(800);
    await shot('p1-paytab');
    await page
      .getByRole('button', { name: /Premium Splits/ })
      .last()
      .click();
    await wait(700);
    await shot('p2-splits');
    await page.getByRole('button', { name: 'Join this plan' }).last().click();
    await wait(900);
    await shot('p3-soon');
    await page.goto(base + '?start=add-money');
    await wait(7600);
    await shot('p4-addmoney');
    await page.goto(base + '?start=assistant');
    await wait(600);
    await page.getByRole('button', { name: 'Cheapest 10 GB data?' }).click();
    await wait(1600);
    await shot('p5-assistant');
  },
};
await scenarios[process.argv[2]]();
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no console errors');
await browser.close();
