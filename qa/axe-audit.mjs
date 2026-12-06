// axe-core audit. Windows setup (does not alter package.json/lockfile):
//   npm i --no-save playwright axe-core ; npx playwright install chromium firefox
//   npm run build ; node qa/axe-audit.mjs dist EVIDENCE chromium   (then: ... firefox)
import { chromium, firefox } from 'playwright';
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { serve } from './serve.mjs';
const root = process.argv[2] || 'dist', out = process.argv[3] || 'EVIDENCE', bname = process.argv[4] || 'chromium';
mkdirSync(out, { recursive: true });
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const srv = await serve(root, 4181);
const browser = await (bname === 'firefox' ? firefox : chromium).launch();
const report = { browser: `${bname} ${browser.version()}`, axeCore: createRequire(import.meta.url)('axe-core/package.json').version, results: [] };
let total = 0;
for (const [w, h] of [[320, 700], [390, 844], [768, 1024], [1440, 900]]) {
  for (const state of ['initial', 'errors', 'confirmed']) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto('http://localhost:4181/'); await page.waitForLoadState('networkidle');
    if (state !== 'initial') await page.click('.form__actions .btn');
    if (state === 'confirmed') { await page.fill('#name', 'Asha Test'); await page.fill('#email', 'asha@example.com'); await page.fill('#company', 'Sample Works'); await page.selectOption('#interest', 'Quality inspection'); await page.click('.form__actions .btn'); }
    await page.addScriptTag({ path: axePath });
    const r = await page.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }));
    total += r.violations.length;
    report.results.push({ viewport: w, state, violations: r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target.join(' ')) })), passes: r.passes.length, incomplete: r.incomplete.map((i) => i.id) });
    console.log(`${w}px ${state}: ${r.violations.length} violations, ${r.passes.length} passes, incomplete: ${r.incomplete.map((i) => i.id).join(',') || 'none'}`);
    await page.close();
  }
}
writeFileSync(`${out}/axe-report-${bname}.json`, JSON.stringify(report, null, 2));
console.log('TOTAL violations:', total);
await browser.close(); srv.close();
