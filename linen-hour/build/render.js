// usage: node render.js in.html out.(pdf|png) [width height scale]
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
    await page.screenshot({ path: out, fullPage: !(+h) });
  }
  await browser.close();
})();
