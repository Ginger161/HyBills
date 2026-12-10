// Drive the dev app in headless Chrome and save screenshots. usage: node scripts/walk.mjs <scenario>
import { chromium } from 'playwright-core'
const OUT = '/tmp/claude-1000/-home-ginger/9f9cd358-7183-484f-bab8-66c4276e06ea/scratchpad/shots'
const base = 'http://localhost:5179/HyBills/'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
const errors = []
page.on('pageerror', e => errors.push(String(e)))
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
const shot = async n => { await page.screenshot({ path: `${OUT}/${n}.png` }); console.log(`${OUT}/${n}.png`) }
const wait = ms => page.waitForTimeout(ms)
const click = async (sel) => { await page.locator(sel).first().click(); }
const slide = async () => {
  const s = page.getByRole('slider'); const b = await s.boundingBox()
  await page.mouse.move(b.x + 28, b.y + b.height / 2); await page.mouse.down()
  for (let i = 1; i <= 12; i++) await page.mouse.move(b.x + 28 + (b.width - 40) * i / 12, b.y + b.height / 2)
  await page.mouse.up()
}
const pin = async () => { for (const d of ['1', '2', '3', '4']) await page.getByRole('button', { name: d, exact: true }).last().click() }
const scenarios = {
  async electricity(fail) {
    await page.goto(base + '?start=home'); await wait(800)
    if (fail) await page.evaluate(() => window.__demo.getState().setOutcome('fail'))
    await page.getByRole('button', { name: 'Power' }).click(); await wait(700); await shot('e1-pick')
    await page.getByRole('button', { name: /Ikeja Electric/ }).last().click(); await wait(400)
    await page.getByRole('button', { name: /Home · Ikeja/ }).click(); await wait(900); await shot('e2-details')
    await page.getByRole('button', { name: 'Continue' }).last().click(); await wait(400)
    for (const d of ['1', '5', '0', '0', '0']) await page.getByRole('button', { name: d, exact: true }).last().click()
    await wait(300); await shot('e3-amount')
    await page.getByRole('button', { name: 'Continue' }).last().click(); await wait(500); await shot('e4-review')
    await slide(); await wait(700); await shot('e5-pin')
    await pin(); await wait(900); await shot('e6-waiting')
    await wait(2600); await shot('e7-result')
    if (fail) { await wait(2600); await shot('e8-refunded') }
  },
  async efail() { await scenarios.electricity(true) },
  async pay() {
    await page.goto(base + '?start=pay'); await wait(800); await shot('p1-paytab')
    await page.getByRole('button', { name: /Premium Splits/ }).last().click(); await wait(700); await shot('p2-splits')
    await page.getByRole('button', { name: 'Join this plan' }).last().click(); await wait(900); await shot('p3-soon')
    await page.goto(base + '?start=add-money'); await wait(7600); await shot('p4-addmoney')
    await page.goto(base + '?start=assistant'); await wait(600)
    await page.getByRole('button', { name: 'Cheapest 10 GB data?' }).click(); await wait(1600); await shot('p5-assistant')
  },
}
await scenarios[process.argv[2]]()
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no console errors')
await browser.close()
