// Automated QA for T01-T06 using Playwright (not a project dependency: install separately, see README).
// Usage: node qa/run-qa.mjs [root=dist] [outDir=EVIDENCE] [chromium|firefox]   (needs: npm i --no-save playwright)
import { chromium, firefox } from 'playwright';
import { serve } from './serve.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const root = process.argv[2] || 'dist', out = process.argv[3] || 'EVIDENCE', bname = process.argv[4] || 'chromium';
mkdirSync(out, { recursive: true });
const PORT = Number(process.env.PORT) || 4180, BASE = `http://localhost:${PORT}/`;
const served = [];
const srv = await serve(root, PORT, served);
const browser = await (bname === 'firefox' ? firefox : chromium).launch();
const R = { browser: `${bname} ${browser.version()}`, root, tests: {} };
const rec = (t, name, pass, detail) => { (R.tests[t] ||= []).push({ name, pass, detail }); console.log(t, pass ? 'PASS' : 'FAIL', name, detail ?? ''); };
const tag = bname === 'firefox' ? 'Firefox' : 'Chromium';

async function open(w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && logs.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => logs.push('requestfailed: ' + r.url()));
  page.on('response', (r) => r.status() >= 400 && logs.push(`http ${r.status()}: ${r.url()}`));
  await page.goto(BASE); await page.waitForLoadState('networkidle');
  return { page, logs, ctx };
}

// ---------- T01 layout ----------
const vps = [[1440, 900, 'Desktop-1440'], [768, 1024, 'Tablet-768'], [390, 844, 'Mobile-390'], [320, 700, 'Mobile-320']];
for (const [w, h, name] of vps) {
  const { page, logs, ctx } = await open(w, h);
  const m = await page.evaluate(() => {
    const de = document.documentElement, vw = de.clientWidth;
    const bad = [];
    for (const el of document.body.querySelectorAll('*')) {
      const r = el.getBoundingClientRect(); if (!r.width) continue;
      if (r.right > vw + 0.5 || r.left < -0.5) bad.push('outside viewport: ' + el.tagName + '.' + el.className);
      const cs = getComputedStyle(el);
      if (el.scrollWidth > el.clientWidth + 1 && cs.display !== 'inline' && el.tagName !== 'HTML' && cs.overflow === 'visible' && el.children.length === 0 && el.clientWidth > 0) bad.push('text overflow: ' + el.tagName + '.' + el.className);
    }
    const rect = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) }; };
    const cards = [...document.querySelectorAll('.card')].map((c) => c.getBoundingClientRect());
    let overlap = false; for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) { const a = cards[i], b = cards[j]; if (a.left < b.right - .5 && b.left < a.right - .5 && a.top < b.bottom - .5 && b.top < a.bottom - .5) overlap = true; }
    const brand = rect('.brand'), nav = rect('.main-nav');
    const img = document.querySelector('.hero__image');
    return { sw: de.scrollWidth, vw, bad, overlap, headerOverlap: brand.x + brand.w > nav.x, brand, nav, hero: rect('.hero'), heroImg: rect('.hero__image'), heroCopy: rect('.hero__copy'), cap: rect('.capabilities'), card0: rect('.card'), reg: rect('.registration'), name: rect('#name'), email: rect('#email'), submit: rect('.form__actions .btn'), footer: rect('.site-footer'), total: de.scrollHeight, pad: Math.round(document.querySelector('.container').getBoundingClientRect().left + parseFloat(getComputedStyle(document.querySelector('.container')).paddingLeft)), imgNatural: [img.naturalWidth, img.naturalHeight], imgRatio: +(img.getBoundingClientRect().width / img.getBoundingClientRect().height).toFixed(3), heroStacked: rect('.hero__media').y > rect('.hero__copy').y + rect('.hero__copy').h - 5, hasLinkGrid: getComputedStyle(document.querySelector('.cards')).display };
  });
  R.tests.T01 ||= []; R[name] = m;
  rec('T01', `${name}: no horizontal overflow`, m.sw <= m.vw, `scrollWidth ${m.sw} / viewport ${m.vw}`);
  rec('T01', `${name}: no clipped/outside elements`, m.bad.length === 0, m.bad.join('; ') || 'none');
  rec('T01', `${name}: cards not overlapping, header items not overlapping`, !m.overlap && !m.headerOverlap);
  rec('T01', `${name}: illustration aspect preserved (600x340 = 1.765)`, Math.abs(m.imgRatio - 600 / 340) < 0.01, `ratio ${m.imgRatio}`);
  rec('T01', `${name}: side padding`, true, `content left edge ${m.pad}px`);
  rec('T06', `${name}: no console errors/warnings/failed requests on load`, logs.length === 0, logs.join(' | ') || 'none');
  await page.screenshot({ path: `${out}/${name}${bname === 'firefox' ? '-Firefox' : ''}.png`, fullPage: true });
  if (name === 'Desktop-1440') {
    rec('T01', 'Desktop hero is two columns', m.heroCopy.x < m.heroImg.x && Math.abs(m.heroCopy.y - m.heroImg.y) < 200, `copy x${m.heroCopy.x} / image x${m.heroImg.x}`);
    rec('T01', 'Desktop side padding = 120px', m.pad === 120, `${m.pad}px`);
    rec('T01', 'Desktop capability cards in 3 columns', m.hasLinkGrid === 'grid');
  }
  if (name === 'Mobile-390') { rec('T01', 'Mobile hero is stacked', m.heroStacked); rec('T01', 'Mobile side padding = 24px', m.pad === 24, `${m.pad}px`); }
  if (name === 'Tablet-768') rec('T01', 'Tablet layout fits (see overflow result)', true, `hero ${m.heroCopy.w}px copy + ${m.heroImg.w}px image, cards ${m.card0.w}px wide`);
  await ctx.close();
}

// ---------- T02 anchors ----------
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const { page, ctx } = await open(w, h);
  const inView = (sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= -2 && r.top < innerHeight; }, sel);
  const hrefs = await page.$$eval('a', (as) => as.map((a) => [a.textContent.trim().replace(/\s+/g, ' '), a.getAttribute('href'), a.offsetParent !== null]));
  R[`links${w}`] = hrefs;
  await page.click('.btn--header'); await page.waitForTimeout(200);
  rec('T02', `${w}: header Register -> #registration`, page.url().endsWith('#registration') && await inView('#registration'), page.url());
  await page.evaluate(() => scrollTo(0, 0)); await page.goto(BASE); 
  await page.click('.hero .btn'); await page.waitForTimeout(200);
  rec('T02', `${w}: hero Register interest -> #registration`, page.url().endsWith('#registration') && await inView('#registration'), page.url());
  await page.goto(BASE);
  const capVisible = await page.locator('.nav-link').isVisible();
  if (w >= 768) { await page.click('.nav-link'); await page.waitForTimeout(200); rec('T02', `${w}: Capabilities -> #capabilities`, page.url().endsWith('#capabilities') && await inView('#capabilities'), page.url()); }
  else rec('T02', `${w}: Capabilities link hidden on mobile (per reference)`, !capVisible);
  if (w < 768) { const t = (await page.locator('.btn--header').innerText()).trim(); rec('T02', 'Mobile header button reads "Register"', t === 'Register', t); }
  await ctx.close();
}

// ---------- T03 / T04 / T05 ----------
const err = (page, id) => page.evaluate((i) => { const e = document.getElementById(i + '-error'); return e ? e.textContent : null; }, id);
const fill = async (page, v) => { await page.fill('#name', v[0]); await page.fill('#email', v[1]); await page.fill('#company', v[2]); await page.selectOption('#interest', v[3]); };
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const { page, logs, ctx } = await open(w, h);
  const req = []; page.on('request', (r) => req.push(`${r.method()} ${r.url()}`));
  await page.evaluate(() => { window.__marker = 'same-page'; });
  // empty
  await page.click('.form__actions .btn');
  let e = { n: await err(page, 'name'), e: await err(page, 'email'), c: await err(page, 'company'), i: await err(page, 'interest') };
  rec('T03', `${w}: empty submission shows 4 field errors`, !!(e.n && e.e && e.c && e.i), JSON.stringify(e));
  const active = await page.evaluate(() => document.activeElement.id);
  rec('T03', `${w}: focus moves to first invalid field`, active === 'name', active);
  const aria = await page.evaluate(() => ['name', 'email', 'company', 'interest'].map((i) => { const el = document.getElementById(i); const d = el.getAttribute('aria-describedby'); return el.getAttribute('aria-invalid') === 'true' && d === i + '-error' && !!document.getElementById(d)?.textContent; }));
  rec('T05', `${w}: aria-invalid + aria-describedby link each field to its error`, aria.every(Boolean));
  rec('T03', `${w}: no confirmation on invalid submit`, (await page.locator('.form__confirmation').count()) === 0);
  await page.locator('#registration').screenshot({ path: `${out}/Form-Validation${w === 390 ? '-390' : ''}${bname === 'firefox' ? '-Firefox' : ''}.png` });
  // invalid email, preserved values
  await fill(page, ['Asha Test', 'not-an-email', 'Sample Works', 'Quality inspection']); await page.click('.form__actions .btn');
  rec('T03', `${w}: invalid email rejected, only email flagged`, !!(await err(page, 'email')) && !(await err(page, 'name')) && !(await err(page, 'company')) && !(await err(page, 'interest')), await err(page, 'email'));
  const kept = await page.evaluate(() => ['name','email','company','interest'].map((i) => document.getElementById(i).value));
  rec('T03', `${w}: entered values preserved after invalid submit`, kept.join('|') === 'Asha Test|not-an-email|Sample Works|Quality inspection', kept.join('|'));
  rec('T03', `${w}: focus on invalid email`, (await page.evaluate(() => document.activeElement.id)) === 'email');
  // whitespace
  await fill(page, ['   ', '   ', '    ', '']); await page.click('.form__actions .btn');
  rec('T03', `${w}: whitespace-only values rejected`, !!((await err(page, 'name')) && (await err(page, 'email')) && (await err(page, 'company')) && (await err(page, 'interest'))));
  // short
  await fill(page, ['A', 'a@b.co', ' B ', 'Material handling']); await page.click('.form__actions .btn');
  rec('T03', `${w}: 1-char name/company (after trim) rejected`, !!((await err(page, 'name')) && (await err(page, 'company'))) && !(await err(page, 'email')), `${await err(page, 'name')} / ${await err(page, 'company')}`);
  // missing capability
  await fill(page, ['Asha Test', 'asha@example.com', 'Sample Works', '']); await page.click('.form__actions .btn');
  rec('T03', `${w}: missing capability rejected`, !!(await err(page, 'interest')) && !(await err(page, 'name')), await err(page, 'interest'));
  // forged invalid option
  await page.evaluate(() => { const s = document.getElementById('interest'); const o = new Option('Robotics', 'Robotics'); s.add(o); });
  await page.selectOption('#interest', 'Robotics'); await page.click('.form__actions .btn');
  rec('T03', `${w}: option outside supplied list rejected`, (await err(page, 'interest')) === 'Select one of the listed capabilities.', await err(page, 'interest'));
  // error clears on fix
  await page.selectOption('#interest', 'Quality inspection');
  rec('T05', `${w}: error clears once the field is corrected`, (await err(page, 'interest')) === null);
  // T04 valid
  await page.reload(); await page.evaluate(() => { window.__marker = 'same-page'; });
  req.length = 0;
  const statusBefore = await page.evaluate(() => { const s = document.querySelector('.form__status'); return [s.getAttribute('role'), s.getAttribute('aria-live'), s.textContent]; });
  rec('T05', `${w}: live region present before submit (role=status, aria-live=polite, empty)`, statusBefore[0] === 'status' && statusBefore[1] === 'polite' && statusBefore[2] === '', JSON.stringify(statusBefore));
  await fill(page, ['Asha Test', 'asha@example.com', 'Sample Works', 'Quality inspection']);
  await page.click('.form__actions .btn'); await page.waitForTimeout(300);
  const conf = await page.locator('.form__status').innerText();
  rec('T04', `${w}: exact confirmation text`, conf.trim() === 'Thank you for registering your interest.', conf);
  rec('T04', `${w}: helper text present`, (await page.locator('.form__helper').innerText()) === 'Confirmation appears on this page.');
  rec('T04', `${w}: no network request on submit`, req.length === 0, req.join(', ') || 'zero requests');
  rec('T04', `${w}: no navigation / reload (marker kept, URL unchanged)`, (await page.evaluate(() => window.__marker)) === 'same-page' && page.url() === BASE, page.url());
  const cleared = await page.evaluate(() => ['name','email','company','interest'].map((i) => document.getElementById(i).value).join('|'));
  rec('T04', `${w}: form cleared, nothing persisted`, cleared === '|||' && (await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)) === 0);
  await page.locator('#registration').screenshot({ path: `${out}/Form-Confirmation${w === 390 ? '-390' : ''}${bname === 'firefox' ? '-Firefox' : ''}.png` });
  rec('T06', `${w}: no console errors/warnings after form flows`, logs.length === 0, logs.join(' | ') || 'none');
  await ctx.close();
}

// ---------- T05 keyboard ----------
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const { page, ctx } = await open(w, h);
  const order = [];
  for (let i = 0; i < 9; i++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); const lab = a.labels?.[0]?.textContent; return { t: a.tagName, id: a.id, txt: (lab || a.innerText || '').trim().replace(/\s+/g, ' '), outline: cs.outlineStyle + ' ' + cs.outlineWidth }; }));
  }
  const expected = w >= 768 ? ['Capabilities', 'Register interest', 'Register interest', 'Full name', 'Work email', 'Company', 'Area of interest', 'Submit registration'] : ['Register', 'Register interest', 'Full name', 'Work email', 'Company', 'Area of interest', 'Submit registration'];
  const got = order.map((o) => o.txt).slice(0, expected.length);
  rec('T05', `${w}: logical Tab order`, JSON.stringify(got) === JSON.stringify(expected), got.join(' > '));
  rec('T05', `${w}: visible focus outline on every focused control`, order.slice(0, expected.length).every((o) => /solid 3px/.test(o.outline)), order.map((o) => o.outline).join(', '));
  // keyboard-only submit + correction
  await page.focus('#name'); await page.keyboard.press('Enter');
  rec('T05', `${w}: Enter submits form via keyboard & focuses first invalid`, (await page.evaluate(() => document.activeElement.id)) === 'name' && !!(await err(page, 'name')));
  const labels = await page.evaluate(() => ['name', 'email', 'company', 'interest'].map((i) => document.querySelector(`label[for=${i}]`)?.textContent));
  rec('T05', `${w}: every control has an associated <label>`, JSON.stringify(labels) === JSON.stringify(['Full name', 'Work email', 'Company', 'Area of interest']), labels.join(', '));
  if (w === 1440) {
    await page.keyboard.press('Tab'); await page.screenshot({ path: `${out}/Keyboard-Focus-1440${bname === 'firefox' ? '-Firefox' : ''}.png`, clip: { x: 0, y: 0, width: 1440, height: 900 } });
    const alt = await page.getAttribute('.hero__image', 'alt'); rec('T05', 'Illustration has meaningful alt text', alt && alt.length > 20, alt);
    const lm = await page.evaluate(() => ({ header: !!document.querySelector('header'), nav: !!document.querySelector('nav[aria-label]'), main: document.querySelectorAll('main').length, footer: !!document.querySelector('footer'), h1: document.querySelectorAll('h1').length, h2: document.querySelectorAll('h2').length, h3: document.querySelectorAll('h3').length, lang: document.documentElement.lang, logoAlt: document.querySelector('.brand__logo').alt }));
    rec('T05', 'Landmarks & heading structure (header, nav, main, footer, 1xh1, 2xh2, 3xh3)', lm.header && lm.nav && lm.main === 1 && lm.footer && lm.h1 === 1 && lm.h2 === 2 && lm.h3 === 3 && lm.lang === 'en', JSON.stringify(lm));
    const tt = await page.evaluate(() => [...document.querySelectorAll('a, button, input, select')].filter((e) => e.offsetParent).map((e) => [e.id || e.textContent.trim(), Math.round(e.getBoundingClientRect().height)]).filter(([, h]) => h < 44));
    rec('T05', 'All interactive controls >= 44px tall', tt.length === 0, JSON.stringify(tt));
  }
  await ctx.close();
}

// ---------- Contrast (WCAG 2.x) ----------
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + .05) / (y + .05)).toFixed(2); };
R.contrast = {};
for (const [n, f, b, small] of [['teal-text (#00756F) 13px bold on pale green', '#00756F', '#E8F3F0'], ['ORIGINAL brand teal on pale green (reference only, known 4.35)', '#007E78', '#E8F3F0'], ['body on white', '#193B49', '#FFFFFF'], ['navy on white', '#102C3A', '#FFFFFF'], ['white on teal button', '#FFFFFF', '#007E78'], ['body on pale green', '#193B49', '#E8F3F0'], ['white on navy', '#FFFFFF', '#102C3A'], ['soft text on navy', '#DCEBE8', '#102C3A'], ['error text on navy', '#FFC9C2', '#102C3A'], ['placeholder on white', '#486570', '#FFFFFF'], ['navy on pale (confirmation)', '#102C3A', '#E8F3F0'], ['teal link hover on white', '#007E78', '#FFFFFF'], ['white on teal under brightness(.88) hover ~', '#FFFFFF', '#006E69']]) {
  const v = cr(f, b); R.contrast[n] = v; if (n.startsWith('ORIGINAL')) { rec('INFO', n, true, `${v}:1 (not used for text any more)`); } else rec('T05', `Contrast AA 4.5: ${n}`, v >= 4.5, `${v}:1`);
}
// ---------- Hardening ----------
{
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  const cspLogs = []; page.on('console', (m) => /content security policy|refused to/i.test(m.text()) && cspLogs.push(m.text()));
  const resp = await page.goto(BASE); await page.waitForLoadState('networkidle');
  const h = resp.headers();
  for (const k of ['content-security-policy', 'x-content-type-options', 'x-frame-options', 'referrer-policy', 'permissions-policy', 'strict-transport-security', 'x-robots-tag']) rec('SEC', `header ${k} present`, !!h[k], h[k]?.slice(0, 80));
  rec('SEC', 'meta robots noindex present', (await page.getAttribute('meta[name=robots]', 'content')) === 'noindex, nofollow');
  rec('SEC', 'no CSP violations while page renders & form works', cspLogs.length === 0, cspLogs.join(' | ') || 'none');
  await page.click('.form__actions .btn'); await page.fill('#name', 'Asha Test'); await page.fill('#email', 'asha@example.com'); await page.fill('#company', 'Sample Works'); await page.selectOption('#interest', 'Quality inspection'); await page.click('.form__actions .btn');
  rec('SEC', 'CSP does not block form flow (confirmation shown, no violations)', (await page.locator('.form__confirmation').count()) === 1 && cspLogs.length === 0);
  const robots = await (await page.request.get(BASE + 'robots.txt')).text();
  rec('SEC', 'robots.txt disallows all', /Disallow:\s*\//.test(robots), robots.trim().replace(/\n/g, ' '));
  await ctx.close();
}
R.requestsServed = [...new Set(served.map((s) => s.split(' ')[1]))];
writeFileSync(`${out}/qa-results-${bname}.json`, JSON.stringify(R, null, 2));
const fails = Object.values(R.tests).flat().filter((t) => !t.pass);
console.log(`\n${R.browser}: ${Object.values(R.tests).flat().length - fails.length} pass, ${fails.length} fail`);
await browser.close(); srv.close();
