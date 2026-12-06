// NOT Lighthouse. Raw Chromium paint/layout metrics + payload sizes for a quick sanity check only.
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
import { gzipSync } from 'node:zlib';
import { readdirSync, readFileSync, statSync } from 'node:fs';
const root = process.argv[2] || 'dist';
const srv = await serve(root, 4180);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.addInitScript(() => { window.__m = { cls: 0, lcp: 0 }; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) __m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); new PerformanceObserver((l) => { for (const e of l.getEntries()) __m.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); });
await p.goto('http://localhost:4180/'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(500);
const m = await p.evaluate(() => ({ fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime, lcp: __m.lcp, cls: __m.cls }));
console.log('Chromium mobile-emulated (Slow-4G-like, 4x CPU) raw metrics:', JSON.stringify(m));
const files = []; const walk = (d) => readdirSync(d).forEach((f) => { const q = d + '/' + f; statSync(q).isDirectory() ? walk(q) : files.push(q); }); walk(root);
let total = 0; for (const f of files) { const raw = readFileSync(f); const gz = gzipSync(raw).length; total += gz; console.log(f.padEnd(40), String(raw.length).padStart(8), 'B raw', String(gz).padStart(8), 'B gzip'); }
console.log('total gzip bytes', total);
await b.close(); srv.close();
