import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webRoot = path.resolve(__dirname, '..');
const reportsDir = path.join(webRoot, 'reports/phase2');
const screensDir = path.join(reportsDir, 'screens');

if (!fs.existsSync(screensDir)) {
  fs.mkdirSync(screensDir, { recursive: true });
}

async function runGate() {
  console.log('1. Starting Vite development server...');
  const server = await createServer({
    root: webRoot,
    server: { port: 5173 },
  });
  await server.listen();
  const address = server.httpServer.address();
  const port = address.port;
  const baseUrl = `http://localhost:${port}/dev/components`;
  console.log(`Vite server running at ${baseUrl}`);

  console.log('2. Launching headless Chromium...');
  const browser = await chromium.launch();

  const viewports = [
    { name: 'mobile_360', width: 360, height: 740 },
    { name: 'tablet_768', width: 768, height: 1024 },
    { name: 'desktop_1440', width: 1440, height: 900 },
  ];

  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    console.log(`Navigating to gallery at viewport ${vp.name} (${vp.width}x${vp.height})...`);
    await page.goto(baseUrl, { waitUntil: 'networkidle' });

    const screenPath = path.join(screensDir, `gallery_${vp.name}.png`);
    await page.screenshot({ path: screenPath, fullPage: true });
    console.log(`Saved screenshot: ${screenPath}`);
    await context.close();
  }

  console.log('3. Running Axe Accessibility Audit on Desktop 1440...');
  const auditContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const auditPage = await auditContext.newPage();
  await auditPage.goto(baseUrl, { waitUntil: 'networkidle' });

  // Run AxeBuilder with WCAG tags
  const axeResults = await new AxeBuilder({ page: auditPage })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  const violations = axeResults.violations;
  console.log(`Axe Audit completed. Violations count: ${violations.length}`);

  fs.writeFileSync(
    path.join(reportsDir, 'axe_audit.json'),
    JSON.stringify(axeResults, null, 2),
    'utf8'
  );

  let reportText = `Axe Accessibility Audit Report\nTimestamp: ${new Date().toISOString()}\nTarget URL: ${baseUrl}\nTotal Violations: ${violations.length}\nPasses: ${axeResults.passes.length}\nInapplicable: ${axeResults.inapplicable.length}\n\n`;

  if (violations.length > 0) {
    reportText += 'VIOLATIONS:\n';
    for (const v of violations) {
      reportText += `\n- [${v.impact}] ${v.id}: ${v.help} (${v.helpUrl})\n  Nodes affected: ${v.nodes.length}\n`;
      for (const node of v.nodes) {
        reportText += `    * ${node.html}\n      Failure: ${node.failureSummary}\n`;
      }
    }
  } else {
    reportText += 'STATUS: ZERO VIOLATIONS. WCAG 2.2 AA PASSED CLEANLY.\n';
  }

  fs.writeFileSync(path.join(reportsDir, 'axe_report.txt'), reportText, 'utf8');
  console.log('Saved reports/phase2/axe_report.txt');

  await auditContext.close();
  await browser.close();
  await server.close();

  if (violations.length > 0) {
    console.error(`FAILED: Found ${violations.length} accessibility violations.`);
    process.exit(1);
  } else {
    console.log('SUCCESS: Phase 2 Gate visual capture and Axe a11y audit passed cleanly.');
  }
}

runGate().catch((err) => {
  console.error('Fatal error during gate run:', err);
  process.exit(1);
});
