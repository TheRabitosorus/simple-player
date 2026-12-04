// Feedback form: opens from Settings, validates an empty message, kind buttons toggle, closes.
const h = require('./harness');
(async () => {
  const b = await h.launch(); const p = await h.open(b, 640, 1000); const fails = [];
  await p.click('#settingsBtn'); await p.waitForTimeout(300);
  await p.evaluate(() => document.getElementById('feedbackBtn').click()); await p.waitForTimeout(200);
  if (!(await p.$('#feedbackBox'))) fails.push('form did not open');
  await p.click('#fbSend'); await p.waitForTimeout(100);
  if (!/Write your message/.test(await p.textContent('#fbNote'))) fails.push('empty message not refused');
  await p.click('.fb-kind[data-k=problem]');
  if (!(await p.evaluate(() => document.querySelector('.fb-kind[data-k=problem]').classList.contains('on')))) fails.push('kind button did not toggle');
  await p.fill('#fbMessage', 'hello'); await p.click('#fbCancel'); await p.waitForTimeout(100);
  if (await p.$('#feedbackBox')) fails.push('form did not close');
  await b.close();
  if (fails.length) { console.log('FAIL', fails); process.exit(1); } console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
