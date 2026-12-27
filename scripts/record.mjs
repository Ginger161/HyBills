// Screen-records a hands-on walkthrough of the app on a phone (390x844 at 2x), as a person would use it.
// Step 1 captures frames from Chrome's screencast; step 2 (scripts/encode.mjs) turns them into an MP4.
// Usage: node scripts/record.mjs [url] [framesDir]
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';

const URL = process.argv[2] ?? 'https://ginger161.github.io/HyBills/';
const DIR = process.argv[3] ?? '/tmp/hb-frames';
rmSync(DIR, { recursive: true, force: true });
mkdirSync(DIR, { recursive: true });

// Forcing the scale at launch is what makes the screencast send sharp frames; the GPU is what keeps them coming
// at ~50 fps (software rendering at this size drops to ~15 fps and the video looks choppy).
const SCALE = 1.5;
const GPU_ARGS = [
  `--force-device-scale-factor=${SCALE}`,
  '--enable-gpu',
  '--ignore-gpu-blocklist',
  '--use-angle=gl',
];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: GPU_ARGS });
const ctx = await b.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: SCALE,
  hasTouch: true,
  colorScheme: 'dark',
  locale: 'en-NG',
  timezoneId: 'Africa/Lagos',
});
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));

// A soft fingertip that shows each touch, like "show touches" on a phone.
await page.addInitScript(() => {
  const css =
    '#tt{position:fixed;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(255,255,255,.28);box-shadow:0 0 0 1.5px rgba(255,255,255,.55),0 2px 10px rgba(0,0,0,.25);pointer-events:none;z-index:2147483647;opacity:0;transform:scale(.6);transition:opacity .18s,transform .18s}#tt.on{opacity:1;transform:scale(1)}';
  addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style');
    s.textContent = css;
    document.head.append(s);
    const d = document.createElement('div');
    d.id = 'tt';
    document.body.append(d);
    const at = (e) => {
      d.style.left = e.clientX + 'px';
      d.style.top = e.clientY + 'px';
    };
    addEventListener(
      'pointerdown',
      (e) => {
        at(e);
        d.classList.add('on');
      },
      true,
    );
    addEventListener(
      'pointermove',
      (e) => {
        if (d.classList.contains('on')) at(e);
      },
      true,
    );
    addEventListener('pointerup', () => setTimeout(() => d.classList.remove('on'), 90), true);
    addEventListener('pointercancel', () => d.classList.remove('on'), true);
  });
});

const cdp = await ctx.newCDPSession(page);
const frames = [];
cdp.on('Page.screencastFrame', async (f) => {
  const n = frames.length;
  writeFileSync(`${DIR}/${String(n).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64'));
  frames.push({ f: `${String(n).padStart(5, '0')}.jpg`, t: f.metadata.timestamp });
  try {
    await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId });
  } catch {
    /* closing */
  }
});

// PACE shortens every pause: a confident user, not a slow demo.
const PACE = 0.7;
const wait = (ms) => page.waitForTimeout(Math.round(ms * PACE));
// hold: waits on the app itself (money arriving, a payment finishing, the plane landing): never shortened.
const hold = (ms) => page.waitForTimeout(ms);
const last = (l) => l.last();
const tap = async (l, pause = 500) => {
  await last(l).scrollIntoViewIfNeeded();
  await wait(pause);
  await last(l).tap();
};
const btn = (name, exact) => page.getByRole('button', { name, exact });
const keys = async (digits) => {
  for (const d of digits) {
    await tap(btn(d, true), 0);
    await wait(240);
  }
};
const pin = async () => {
  await wait(500);
  await keys('2580');
};
const typeIn = async (l, text) => {
  await tap(l);
  await wait(250);
  await page.keyboard.type(text, { delay: 75 });
};
const touchDrag = async (x0, y0, x1, y1, steps = 18, ms = 16) => {
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: x0, y: y0 }],
  });
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x0 + ((x1 - x0) * i) / steps, y: y0 + ((y1 - y0) * i) / steps }],
    });
    await wait(ms);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const slide = async () => {
  const s = page.locator('[role="slider"]').last();
  await s.scrollIntoViewIfNeeded();
  await wait(700);
  const r = await s.boundingBox();
  await touchDrag(r.x + 28, r.y + r.height / 2, r.x + r.width - 12, r.y + r.height / 2, 22, 22);
};
const swipeUp = async (dist = 420) => {
  await touchDrag(200, 640, 200, 640 - dist, 16, 18);
  await wait(700);
};
const swipeDown = async (dist = 420) => {
  await touchDrag(200, 220, 200, 220 + dist, 16, 18);
  await wait(700);
};
const toTabs = async () => {
  for (let i = 0; i < 6; i++) {
    const back = page.getByRole('button', { name: /^(Back|Close)$/ }).last();
    if (await back.isVisible().catch(() => false)) await tap(back, 300);
    else break;
    await wait(600);
  }
};
const tab = async (name) => {
  await toTabs();
  await tap(page.locator('nav.tabbar').getByRole('tab', { name }), 300);
  await wait(900);
};
const step = async (label, fn) => {
  const t0 = Date.now();
  await fn();
  console.log(`${label.padEnd(22)} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
};

await cdp.send('Page.startScreencast', {
  format: 'jpeg',
  quality: 85,
  maxWidth: 390 * SCALE,
  maxHeight: 844 * SCALE,
  everyNthFrame: 1,
});
await page.goto(URL);

await step('launch + sign in', async () => {
  await wait(3600);
  await pin();
  await wait(2200);
});
await step('home', async () => {
  await swipeDown(260);
  await wait(1600); // pull to refresh
  await swipeUp(380);
  await wait(900);
  await swipeUp(-380);
  await wait(600);
  await tap(btn(/^Notifications/));
  await wait(2200);
  {
    const h = await page.locator('.sheet-handle').last().boundingBox(); // swipe the sheet away by its handle
    if (h) await touchDrag(195, h.y + 4, 195, h.y + 520, 14, 16);
    await wait(900);
  }
  if (
    await page
      .getByRole('dialog')
      .isVisible()
      .catch(() => false)
  ) {
    await page.touchscreen.tap(195, 60);
    await wait(800);
  }
});
await step('add money', async () => {
  await tap(btn('Add money', true).first());
  await wait(1200);
  await tap(btn(/^Copy/));
  await hold(5200); // the transfer lands live
  await toTabs();
  await wait(1600); // balance rolls up
});
await step('transfer', async () => {
  await tap(btn('Transfer', true).first());
  await wait(1100);
  const f = page.getByLabel('Account number or name');
  await typeIn(f, 'ad');
  await wait(1300); // people you've paid
  await f.last().fill('');
  await wait(400);
  await page.keyboard.type('0000000018', { delay: 80 });
  await wait(1300); // banks that fit the number
  await tap(btn(/GTBank/));
  await wait(1700); // name check
  await tap(btn('Continue'));
  await wait(900);
  await keys('5000');
  await wait(500);
  await typeIn(page.getByLabel("What's it for? (optional)"), 'Laptop repair');
  await page.keyboard.press('Enter').catch(() => {});
  await wait(600);
  await tap(btn('Continue'));
  await wait(1600);
  await slide();
  await wait(900);
  await pin();
  await hold(5200); // sending → sent, balance rolls
  await tap(btn('Done'));
  await wait(1000);
});
await step('activity search', async () => {
  await swipeUp(360);
  await tap(btn('See all'));
  await wait(1100);
  await typeIn(page.getByLabel('Search activity'), 'ada');
  await wait(1300);
  await tap(btn('Money out', true));
  await wait(1200);
  await tap(
    page
      .locator('.layer')
      .last()
      .getByRole('button', { name: /To Ada Okafor/ })
      .first(),
  );
  await wait(2200);
  await toTabs();
  await wait(600);
});
await step('electricity', async () => {
  await swipeUp(-500);
  await tap(btn('Power'));
  await wait(1000);
  await tap(btn(/Ikeja Electric/));
  await wait(700);
  await tap(btn(/Home · Ikeja/));
  await wait(1400);
  await tap(btn('Continue'));
  await wait(800);
  await keys('3000');
  await wait(500);
  await tap(btn('Continue'));
  await wait(1300);
  await slide();
  await wait(900);
  await pin();
  await hold(5600); // token arrives
  await swipeUp(300);
  await wait(800);
  await tap(btn('Done'));
  await wait(900);
});
await step('flight', async () => {
  await tab('Travel');
  await tap(btn(/Flights/));
  await wait(1200);
  await tap(btn('Search flights'));
  await wait(1500);
  await swipeUp(250);
  await wait(500);
  await tap(page.locator('button.card.rise-sm').first());
  await wait(900);
  await tap(btn('Continue'));
  await wait(1300);
  await tap(btn(/Continue with seat/));
  await wait(1300);
  await slide();
  await wait(900);
  await pin();
  await hold(6200); // the plane flies the route
  await tap(btn('View trip'));
  await wait(2600);
  await swipeUp(320);
  await wait(1000);
});
await step('store', async () => {
  await tab('Store');
  await swipeUp(320);
  await wait(500);
  await tap(btn(/Adire tote bag/));
  await wait(1300);
  await tap(btn('Add to cart'));
  await wait(1600); // flies into the cart
  await tap(btn(/^Cart/));
  await wait(1300);
  await slide();
  await wait(900);
  await pin();
  await hold(4200);
  await tap(btn('Track order'));
  await wait(2400);
});
await step('light mode', async () => {
  await tab('Me');
  await tap(btn(/Appearance/));
  await wait(900);
  await tap(page.getByRole('radio', { name: /Light/ }));
  await wait(1400);
  await tab('Home');
  await wait(1200);
  await swipeUp(380);
  await wait(700);
  await swipeUp(-380);
});
await step('shop owner side', async () => {
  await tab('Me');
  await tap(btn(/Switch to Tolu/));
  await wait(1800);
  await tap(btn('30D'));
  await wait(1500);
  await tab('Orders');
  await tap(btn('Start packing').first());
  await wait(1300);
  await tab('Payouts');
  await tap(btn(/^Pay out/));
  await wait(2800);
  await tap(btn(/Personal/));
  await wait(1600);
});
await step('outro', async () => {
  await tab('Home');
  await wait(2600);
});

await cdp.send('Page.stopScreencast');
await wait(300);
writeFileSync(`${DIR}/frames.json`, JSON.stringify(frames));
console.log(
  `${frames.length} frames, ${(frames.at(-1).t - frames[0].t).toFixed(1)}s`,
  errs.length ? 'page errors: ' + errs.join(' ; ') : 'no page errors',
);
await b.close();
