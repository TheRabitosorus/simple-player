// Welcome tour: shows on a fresh install only, can be skipped, replayed from Settings, images load (CSP).
const h = require('./harness');
(async () => {
  const b = await h.launch(); const fails = [];
  const ctx = await b.newContext({ viewport: { width: 640, height: 1000 } });
  const p = await ctx.newPage(); const msgs = [];
  p.on('console', m => { if (m.type() === 'error') msgs.push(m.text()); }); p.on('pageerror', e => msgs.push(String(e)));
  await p.route(/fonts\.g/, r => r.abort());
  await p.goto(h.FILE); await p.waitForTimeout(1400);
  if (!(await p.$('#tour.show'))) fails.push('tour not shown on fresh install');
  const n = await p.evaluate(() => window.SimpleTour.slides.length);
  for (let i = 0; i < n; i++) {
    await p.waitForTimeout(350);
    const st = await p.evaluate(() => { const im = document.querySelector('#tour .tour-img'); return { ok: im.complete && im.naturalWidth > 0, title: document.querySelector('#tour .tour-title').textContent, next: document.querySelector('#tour .tour-next').textContent }; });
    if (!st.ok) fails.push('image not loaded on slide ' + i + ' ' + st.title);
    if (i === 4 || i === 0 || i === n - 1) await p.screenshot({ path: `/tmp/tour/t_${i}.png` });
    if (i < n - 1) await p.click('#tour .tour-next');
  }
  await p.click('#tour .tour-next'); await p.waitForTimeout(500);
  if (await p.$('#tour')) fails.push('tour still there after Get started');
  await p.reload(); await p.waitForTimeout(1400);
  if (await p.$('#tour')) fails.push('tour shown again after finishing');
  // replay from Settings, then skip
  await p.click('#settingsBtn'); await p.waitForTimeout(300);
  await p.evaluate(() => document.getElementById('showTourBtn').click()); await p.waitForTimeout(500);
  if (!(await p.$('#tour.show'))) fails.push('replay from settings failed');
  await p.click('#tour .tour-skip'); await p.waitForTimeout(500);
  if (await p.$('#tour')) fails.push('skip did not close');
  // existing install: some data already stored, no tour key -> never shown
  const ctx2 = await b.newContext({ viewport: { width: 640, height: 1000 } }); const q = await ctx2.newPage();
  await q.route(/fonts\.g/, r => r.abort());
  await q.addInitScript(() => { try { if (!localStorage.getItem('sp_settings')) localStorage.setItem('sp_settings', '{}'); } catch (e) {} });
  await q.goto(h.FILE); await q.waitForTimeout(1400);
  if (await q.$('#tour')) fails.push('tour shown to an existing install');
  if (msgs.length) fails.push('console errors: ' + msgs.join(' | '));
  await b.close();
  if (fails.length) { console.log('FAIL', fails); process.exit(1); } console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
