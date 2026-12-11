// Turns the frames from scripts/record.mjs into an MP4 (H.264), using Chrome's own encoder: no ffmpeg needed.
// The frames are replayed on a canvas at their real timings while MediaRecorder captures it.
// Usage: node scripts/encode.mjs <framesDir> <out.mp4>
import { chromium } from 'playwright-core'
import { readFileSync, openSync, writeSync, closeSync } from 'node:fs'

const [DIR, OUT] = process.argv.slice(2)
const frames = JSON.parse(readFileSync(`${DIR}/frames.json`, 'utf8'))
const t0 = frames[0].t
const list = frames.map(f => ({ f: f.f, ms: Math.round((f.t - t0) * 1000) }))

const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] })
const page = await b.newPage({ viewport: { width: 800, height: 600 } })
await page.route('http://frames.local/**', r => {
  const name = new URL(r.request().url()).pathname.slice(1)
  if (!name) return r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' })
  return r.fulfill({ contentType: 'image/jpeg', body: readFileSync(`${DIR}/${name}`) })
})
const fd = openSync(OUT, 'w')
let bytes = 0
await page.exposeFunction('chunk', b64 => { const buf = Buffer.from(b64, 'base64'); writeSync(fd, buf); bytes += buf.length })
await page.goto('http://frames.local/')

const result = await page.evaluate(async list => {
  const load = f => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = '/' + f })
  const first = await load(list[0].f)
  const c = document.createElement('canvas'); c.width = first.naturalWidth; c.height = first.naturalHeight
  const g = c.getContext('2d'); g.drawImage(first, 0, 0)
  const stream = c.captureStream(60)
  const type = 'video/mp4;codecs=avc1.640033'
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 9_000_000 })
  const pending = []
  rec.ondataavailable = e => { if (e.data.size) pending.push(e.data.arrayBuffer().then(ab => {
    let s = ''; const u = new Uint8Array(ab); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000))
    return window.chunk(btoa(s))
  })) }
  // Load ahead of the playhead so every frame is decoded before its moment.
  const cache = new Map(); let next = 1
  const fill = () => { while (next < list.length && next - [...cache.keys()].reduce((a, k) => Math.min(a, k), next) < 40) { const i = next++; cache.set(i, load(list[i].f)) } }
  fill()
  await Promise.all([...cache.values()])
  rec.start(1000)
  const start = performance.now(); let late = 0
  for (let i = 1; i < list.length; i++) {
    const img = await cache.get(i); cache.delete(i); fill()
    const due = start + list[i].ms - performance.now()
    if (due > 0) await new Promise(r => setTimeout(r, due)); else late = Math.max(late, -due)
    g.drawImage(img, 0, 0)
  }
  await new Promise(r => setTimeout(r, 1500))           // hold the last frame
  await new Promise(r => { rec.onstop = r; rec.stop() })
  await Promise.all(pending)
  return { w: c.width, h: c.height, worstLateMs: Math.round(late), seconds: (performance.now() - start) / 1000 }
}, list)

closeSync(fd)
console.log(result, `${(bytes / 1e6).toFixed(1)} MB -> ${OUT}`)
await b.close()
