// Visit every route at a given size with reduced motion; report horizontal overflow and console errors.
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const AXE = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const axeHits = {};
const OUT = process.env.SHOTS ?? '/tmp/hb-sweep';
const SIZES = (process.argv[2] ?? '360x740').split(',').map((z) => z.split('x').map(Number));
const [w, h] = SIZES[0];
import { mkdirSync } from 'node:fs';
const base = 'http://localhost:5179/HyBills/';
const R = [
  ['home'],
  ['activity'],
  ['transfer'],
  ['notifications'],
  ['receipt', { txnId: 'x1' }],
  ['bill', { service: 'electricity' }],
  ['bill', { service: 'airtime' }],
  ['service', { key: 'data' }],
  ['service', { key: 'tv' }],
  ['service', { key: 'splits' }],
  ['assistant'],
  ['add-money'],
  ['withdraw'],
  ['pay'],
  ['travel'],
  ['flights'],
  ['trip', { txnId: 'x4' }],
  ['store'],
  ['product', { id: 'p5' }],
  ['cart'],
  ['orders'],
  ['me'],
  ['profile'],
  ['security'],
  ['notif-settings'],
  ['support'],
  ['legal'],
  ['v-overview'],
  ['v-orders'],
  ['v-products'],
  ['v-payouts'],
];
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
if (process.argv[4])
  await page.addInitScript((t) => localStorage.setItem('hb-theme', t), process.argv[4]);
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
for (const [w, h] of SIZES) {
  await page.setViewportSize({ width: w, height: h });
  const dir = SIZES.length > 1 ? `${OUT}/${w}x${h}` : OUT;
  mkdirSync(dir, { recursive: true });
  for (const [name, p] of R) {
    const before = errors.length;
    await page.goto(
      base + `?start=${name}` + (p ? `&p=${encodeURIComponent(JSON.stringify(p))}` : ''),
    );
    await page.waitForTimeout(500);
    const over = await page.evaluate(
      (vw) =>
        [...document.querySelectorAll('body *')]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.width > 0 &&
              r.right > vw + 1 &&
              getComputedStyle(el).position !== 'fixed' &&
              !el.closest('[style*="overflow-x: auto"],[style*="overflow: hidden"]')
            );
          })
          .slice(0, 3)
          .map(
            (el) =>
              `${el.tagName.toLowerCase()}.${el.className}:${Math.round(el.getBoundingClientRect().right)} "${(el.textContent || '').slice(0, 30)}"`,
          ),
      w,
    );
    if (process.argv[3] === 'axe') {
      await page.addScriptTag({ content: AXE });
      const v = await page.evaluate(async () =>
        (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map(
          (x) => ({
            id: x.id,
            n: x.nodes.length,
            t: x.nodes
              .slice(0, 2)
              .map(
                (n) =>
                  n.target.join(' ') +
                  ' :: ' +
                  (n.any[0]?.message ?? n.failureSummary ?? '').slice(0, 110),
              ),
          }),
        ),
      );
      for (const x of v) {
        axeHits[x.id] ??= { routes: [], eg: x.t };
        axeHits[x.id].routes.push(name);
      }
    }
    const hs = await page.evaluate(() => document.scrollingElement.scrollWidth > innerWidth);
    await page.screenshot({ path: `${dir}/${name}${p ? '-' + Object.values(p)[0] : ''}.png` });
    if (over.length || hs || errors.length > before)
      console.log(
        w + 'x' + h,
        name,
        JSON.stringify(p ?? ''),
        hs ? 'PAGE-HSCROLL' : '',
        over.join(' | '),
        errors.slice(before).join(' ; '),
      );
  }
}
console.log(JSON.stringify(axeHits, null, 1));
console.log('swept', R.length, 'routes at', SIZES.map((z) => z.join('x')).join(', '));
await browser.close();
