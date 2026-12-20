// usage: node render.js in.html out.(pdf|png|jpg) [width height scale]
const { chromium } = require('playwright');
(async () => {
  const [, , inp, out, w, h, s] = process.argv;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +(w || 816), height: (+h || 1056) }, deviceScaleFactor: +(s || 1) });
  await page.goto('file://' + require('path').resolve(inp), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  if (out.endsWith('.pdf')) {
    await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
  } else {
    const opts = { path: out, fullPage: !(+h) };
    if (out.endsWith('.jpg')) { opts.type = 'jpeg'; opts.quality = 90; }
    await page.screenshot(opts);
  }
  await browser.close();
})();
