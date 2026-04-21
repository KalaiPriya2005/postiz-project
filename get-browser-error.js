const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('BROWSER CONSOLE ERROR:', msg.text());
    }
  });

  page.on('pageerror', err => {
    console.log('BROWSER PAGE ERROR:', err.toString());
  });

  try {
    await page.goto('http://localhost:4200/launches', { waitUntil: 'networkidle0', timeout: 15000 });
    
    // Check if error overlay exists
    const nextjsError = await page.evaluate(() => {
      const errorOverlay = document.querySelector('nextjs-portal');
      if (errorOverlay && errorOverlay.shadowRoot) {
        return errorOverlay.shadowRoot.innerHTML;
      }
      return null;
    });

    if (nextjsError) {
      console.log('NEXT.JS ERROR OVERLAY FOUND');
      // We can extract text or just let the pageerror/console catch it.
    }

    console.log('Page loaded');
  } catch (error) {
    console.log('PUPPETEER ERROR:', error);
  } finally {
    await browser.close();
  }
})();
