// Screenshots of Home (phone, desktop) and Pay's empty detail in both themes, motion paused for a still.
import { chromium } from 'playwright-core';
const S = (process.env.SHOTS ?? '/tmp') + '/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
for (const theme of ['dark', 'light'])
  for (const [w, h, sec] of [
    [390, 844, 'home'],
    [1440, 900, 'home'],
    [1440, 900, 'pay'],
  ]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.addInitScript((t) => localStorage.setItem('hb-theme', t), theme);
    await p.goto(`http://localhost:5179/HyBills/?start=${sec}`);
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${S}orbit-${theme}-${w}-${sec}.png` });
    await p.close();
  }
await b.close();
