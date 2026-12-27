// Emulate an unfolded foldable (1600x900, vertical hinge at x=790, 20px): the list must end before the hinge and the detail start after it.
import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
const cdp = await p.context().newCDPSession(p);
await cdp.send('Emulation.setDeviceMetricsOverride', {
  width: 1600,
  height: 900,
  deviceScaleFactor: 1,
  mobile: false,
  displayFeature: { orientation: 'vertical', offset: 790, maskLength: 20 },
});
await cdp
  .send('Emulation.setDisplayFeaturesOverride', {
    features: [{ orientation: 'vertical', offset: 790, maskLength: 20 }],
  })
  .catch(() => {});
await p.goto('http://localhost:5179/HyBills/?start=activity');
await p.waitForTimeout(1000);
const r = await p.evaluate(() => ({
  seg: matchMedia('(horizontal-viewport-segments: 2)').matches,
  cls: document.querySelector('.ws')?.className,
  list: document.querySelector('.ws-list')?.getBoundingClientRect().right,
  detail: document.querySelector('.ws-detail')?.getBoundingClientRect().left,
  hs: document.scrollingElement.scrollWidth > innerWidth,
}));
console.log(JSON.stringify(r));
if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/fold.png' });
console.log(errs.length ? 'errors: ' + errs.join(';') : 'no console errors');
await b.close();
