const { chromium } = require('@playwright/test');
const path = require('path');

async function exportReportToPdf() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  // Load report from running show-report server or fallback to local file
  try {
    await page.goto('http://localhost:9323', { waitUntil: 'networkidle', timeout: 10000 });
  } catch (e) {
    const reportPath = 'file://' + path.resolve(__dirname, 'playwright-report', 'index.html').replace(/\\/g, '/');
    await page.goto(reportPath, { waitUntil: 'networkidle', timeout: 15000 });
  }

  // Wait for the report UI to fully populate
  await page.waitForSelector('text=passed', { timeout: 15000 });
  await page.waitForTimeout(2000); // Allow all charts/badges to render

  const outputPath = path.resolve(__dirname, 'playwright-report.pdf');
  await page.pdf({
    path: outputPath,
    format: 'A4',
    printBackground: true,
    margin: {
      top: '15mm',
      bottom: '15mm',
      left: '10mm',
      right: '10mm'
    }
  });

  console.log('PDF successfully generated at:', outputPath);
  await browser.close();
}

exportReportToPdf().catch((err) => {
  console.error('Error generating PDF:', err);
  process.exit(1);
});
