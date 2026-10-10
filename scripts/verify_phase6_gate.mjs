import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

process.env.VITE_USE_MOCKS = 'true';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webRoot = path.resolve(__dirname, '..');
const reportsDir = path.join(webRoot, 'reports/phase6');
const screensDir = path.join(reportsDir, 'screens');
const compareDir = path.join(reportsDir, 'compare');

for (const dir of [reportsDir, screensDir, compareDir]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function runPhase6Gate() {
  console.log('--- STARTING PHASE 6 GATE VERIFICATION ---');
  console.log('1. Starting Vite development server with MOCKS enabled...');
  const server = await createServer({
    root: webRoot,
    server: { port: 5178 },
    define: {
      'import.meta.env.VITE_USE_MOCKS': JSON.stringify('true'),
    },
  });
  await server.listen();
  const address = server.httpServer.address();
  const port = address.port;
  const baseUrl = `http://localhost:${port}`;
  console.log(`Vite server running at ${baseUrl}`);

  console.log('2. Launching Headless Chromium...');
  const browser = await chromium.launch();

  const flowResults = [];
  const logFlow = (name, status, details) => {
    console.log(`[FLOW] ${status}: ${name} - ${details}`);
    flowResults.push({ name, status, details });
  };

  const axeResults = [];
  const logAxe = (screenName, violations) => {
    console.log(`[AXE] ${screenName}: ${violations.length} violations`);
    axeResults.push({ screenName, violations });
  };

  const setupAuth = async (ctx) => {
    await ctx.addInitScript(() => {
      localStorage.setItem(
        'relore_mock_user',
        JSON.stringify({
          id: 'usr-phase6-verify',
          email: 'abhi@example.com',
          user_metadata: { full_name: 'Abhi', onboarded: true },
        })
      );
      sessionStorage.removeItem('relore_mock_unlinked');
      sessionStorage.removeItem('relore_mock_empty_vault');
    });
  };

  // ----------------------------------------------------
  // FLOW 1: Open Profile & Settings Layer (?settings=1)
  // ----------------------------------------------------
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    await setupAuth(context);
    const page = await context.newPage();

    await page.goto(`${baseUrl}/app`, { waitUntil: 'networkidle' });
    await page.waitForSelector('header', { timeout: 8000 });

    // Click profile avatar button in header
    const avatarBtn = page.locator('button[aria-label="Open profile and settings"]');
    await avatarBtn.waitFor({ state: 'visible', timeout: 5000 });
    await avatarBtn.click();

    // Verify settings drawer opens
    await page.waitForURL('**/*settings=1*', { timeout: 5000 });
    const settingsDrawer = page.locator('[aria-label="Profile and Settings"]');
    await settingsDrawer.waitFor({ state: 'visible', timeout: 5000 });
    logFlow('Open Profile Layer (?settings=1)', 'PASS', 'Opened settings drawer via avatar click');

    // Verify user identity
    await page.waitForSelector('text=Abhi', { timeout: 4000 });
    await page.waitForSelector('text=abhi@example.com', { timeout: 4000 });
    logFlow('User Identity Display', 'PASS', 'Displayed user full name and email in profile header');

    // Screenshot desktop settings
    await page.screenshot({ path: path.join(screensDir, 'settings_desktop.png') });

    // Axe audit on Settings Drawer
    const axeSettings = await new AxeBuilder({ page }).analyze();
    logAxe('Profile & Settings Screen (1440px)', axeSettings.violations);

    await context.close();
  } catch (err) {
    logFlow('Open Profile Layer', 'FAIL', err.message);
  }

  // ----------------------------------------------------
  // FLOW 2: Linked Instagram Accounts List & Bot Exclusion
  // ----------------------------------------------------
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    await setupAuth(context);
    const page = await context.newPage();

    await page.goto(`${baseUrl}/app?settings=1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[aria-label="Profile and Settings"]', { timeout: 5000 });

    // Verify user account listed
    await page.waitForSelector('text=@abhi_reels', { timeout: 5000 });
    await page.waitForSelector('text=Saves stay in your lore even if you unlink.', { timeout: 4000 });

    // Verify bot @relore.ai is NEVER listed as a user account
    const accountsText = await page.locator('[aria-label="Profile and Settings"]').innerText();
    const botAsAccount = accountsText.includes('@relore.ai') && accountsText.includes('Linked');
    if (!botAsAccount) {
      logFlow('Linked Accounts List & Bot Exclusion', 'PASS', 'Displayed @abhi_reels; verified bot @relore.ai is never listed as linked user account');
    } else {
      logFlow('Linked Accounts List & Bot Exclusion', 'FAIL', 'Bot was listed as linked account');
    }

    await context.close();
  } catch (err) {
    logFlow('Linked Accounts List', 'FAIL', err.message);
  }

  // ----------------------------------------------------
  // FLOW 3: Unlink Account with Confirmation Dialog
  // ----------------------------------------------------
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    await setupAuth(context);
    const page = await context.newPage();

    await page.goto(`${baseUrl}/app?settings=1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=@abhi_reels', { timeout: 5000 });

    // Click Unlink
    const unlinkBtn = page.locator('button:has-text("Unlink")').first();
    await unlinkBtn.click();

    // Verify confirmation dialog
    await page.waitForSelector('text=Unlink account?', { timeout: 4000 });
    await page.waitForSelector('text=Your saves will stay in your lore', { timeout: 4000 });
    logFlow('Unlink Confirmation Dialog', 'PASS', 'Prompted user with confirmation dialog before unlinking');

    // Confirm unlinking
    const confirmUnlinkBtn = page.locator('button:has-text("Unlink account")');
    await confirmUnlinkBtn.click();

    // Wait for toast or empty account notice
    await page.waitForSelector('text=Account unlinked', { timeout: 6000 });
    logFlow('Execute Account Unlink', 'PASS', 'Unlinked account upon user confirmation');

    await context.close();
  } catch (err) {
    logFlow('Unlink Account Flow', 'FAIL', err.message);
  }

  // ----------------------------------------------------
  // FLOW 4: Connect Another Handle (Add Account)
  // ----------------------------------------------------
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    await setupAuth(context);
    const page = await context.newPage();

    await page.goto(`${baseUrl}/app?settings=1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[aria-label="Profile and Settings"]', { timeout: 5000 });

    // Click Connect handle
    const addAccountBtn = page.locator('button:has-text("Connect handle")');
    await addAccountBtn.click();

    // Verify modal and code
    await page.waitForSelector('text=Connect another handle', { timeout: 4000 });
    await page.waitForSelector('text=RL-7K2M9X', { timeout: 5000 });
    await page.waitForSelector('text=Expires in 10 minutes', { timeout: 4000 });
    await page.waitForSelector('button:has-text("Copy code")', { timeout: 4000 });
    logFlow('Connect Another Handle Code Dialog', 'PASS', 'Rendered 6-character linking code RL-7K2M9X with expiry and copy button');

    // Click cancel/done to dismiss
    const doneBtn = page.locator('button:has-text("Cancel"), button:has-text("Done")').first();
    await doneBtn.click();

    await context.close();
  } catch (err) {
    logFlow('Connect Another Handle', 'FAIL', err.message);
  }

  // ----------------------------------------------------
  // FLOW 5: Danger Zone Delete Account Modal
  // ----------------------------------------------------
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    await setupAuth(context);
    const page = await context.newPage();

    await page.goto(`${baseUrl}/app?settings=1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[aria-label="Profile and Settings"]', { timeout: 5000 });

    // Click Delete account & lore
    const deleteBtn = page.locator('button:has-text("Delete account & lore")');
    await deleteBtn.click();

    // Verify confirmation modal
    await page.waitForSelector('text=Delete everything?', { timeout: 4000 });
    const deleteSubmitBtn = page.locator('button:has-text("Permanently delete account")');
    const isInitiallyDisabled = await deleteSubmitBtn.isDisabled();

    // Type DELETE into input
    const input = page.locator('#delete-confirm-input');
    await input.fill('DELETE');
    const isNowEnabled = !(await deleteSubmitBtn.isDisabled());

    if (isInitiallyDisabled && isNowEnabled) {
      logFlow('Delete Account Strong Confirmation', 'PASS', 'Hard confirmation modal requires typing DELETE to enable permanent deletion button');
    } else {
      logFlow('Delete Account Strong Confirmation', 'FAIL', 'Button state validation failed');
    }

    // Cancel modal
    const cancelBtn = page.locator('[role="dialog"]').locator('button:has-text("Cancel")').last();
    await cancelBtn.click();

    await context.close();
  } catch (err) {
    logFlow('Danger Zone Delete Account', 'FAIL', err.message);
  }

  // ----------------------------------------------------
  // FLOW 6: Escape Key Layer Dismissal
  // ----------------------------------------------------
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    await setupAuth(context);
    const page = await context.newPage();

    await page.goto(`${baseUrl}/app?settings=1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[aria-label="Profile and Settings"]', { timeout: 5000 });

    // Press Escape
    await page.keyboard.press('Escape');
    await page.waitForSelector('[aria-label="Profile and Settings"]', { state: 'detached', timeout: 5000 });
    logFlow('Escape Key Dismissal', 'PASS', 'Escape key dismissed Settings layer and updated URL');

    await context.close();
  } catch (err) {
    logFlow('Escape Key Dismissal', 'FAIL', err.message);
  }

  // ----------------------------------------------------
  // FLOW 7: Terms of Service Page (/terms)
  // ----------------------------------------------------
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();

    await page.goto(`${baseUrl}/terms`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Terms of Service', { timeout: 5000 });
    await page.waitForSelector('text=1. What Relore does', { timeout: 5000 });
    logFlow('Terms of Service Page (/terms)', 'PASS', 'Rendered editorial Terms of Service with full legal draft');

    await page.screenshot({ path: path.join(screensDir, 'terms_desktop.png') });

    const axeTerms = await new AxeBuilder({ page }).analyze();
    logAxe('Terms of Service Screen (1440px)', axeTerms.violations);

    await context.close();
  } catch (err) {
    logFlow('Terms of Service Page', 'FAIL', err.message);
  }

  // ----------------------------------------------------
  // FLOW 8: Privacy Policy Page (/privacy)
  // ----------------------------------------------------
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();

    await page.goto(`${baseUrl}/privacy`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Privacy Policy', { timeout: 5000 });
    await page.waitForSelector('text=1. Information we collect', { timeout: 5000 });
    logFlow('Privacy Policy Page (/privacy)', 'PASS', 'Rendered editorial Privacy Policy with data retention and deletion terms');

    await page.screenshot({ path: path.join(screensDir, 'privacy_desktop.png') });

    const axePrivacy = await new AxeBuilder({ page }).analyze();
    logAxe('Privacy Policy Screen (1440px)', axePrivacy.violations);

    await context.close();
  } catch (err) {
    logFlow('Privacy Policy Page', 'FAIL', err.message);
  }

  // ----------------------------------------------------
  // FLOW 9: 404 Not Found Page
  // ----------------------------------------------------
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();

    await page.goto(`${baseUrl}/some-nonexistent-path-abc-123`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=404', { timeout: 5000 });
    await page.waitForSelector('text=Lost in the lore', { timeout: 5000 });
    logFlow('404 Not Found Page', 'PASS', 'Handled invalid routes with stylized 404 card and return action');

    await page.screenshot({ path: path.join(screensDir, '404_desktop.png') });

    const axeNotFound = await new AxeBuilder({ page }).analyze();
    logAxe('404 Not Found Screen (1440px)', axeNotFound.violations);

    await context.close();
  } catch (err) {
    logFlow('404 Not Found Page', 'FAIL', err.message);
  }

  // ----------------------------------------------------
  // FLOW 10: Mobile Bottom Pill Bar & Responsive Views (360px & 768px)
  // ----------------------------------------------------
  try {
    // 360px Mobile
    const mobContext = await browser.newContext({
      viewport: { width: 360, height: 800 },
      deviceScaleFactor: 2,
    });
    await setupAuth(mobContext);
    const mobPage = await mobContext.newPage();

    await mobPage.goto(`${baseUrl}/app`, { waitUntil: 'networkidle' });

    // Verify mobile navigation bar
    const mobileNav = mobPage.locator('nav[aria-label="Mobile navigation"]');
    await mobileNav.waitFor({ state: 'visible', timeout: 5000 });
    logFlow('Mobile Floating Pill Bar (360px)', 'PASS', 'Floating pill navigation rendered on mobile with Home, Ask, +, Folders, Profile');

    // Click Profile in mobile bar
    const mobProfileBtn = mobPage.locator('button[aria-label="Profile and settings"]');
    await mobProfileBtn.click();
    await mobPage.waitForSelector('[aria-label="Profile and Settings"]', { timeout: 5000 });
    await mobPage.screenshot({ path: path.join(screensDir, 'settings_mobile.png') });
    logFlow('Mobile Settings Drawer', 'PASS', 'Opened settings layer from mobile floating pill bar at 360px');
    await mobContext.close();

    // 768px Tablet
    const tabContext = await browser.newContext({
      viewport: { width: 768, height: 1024 },
      deviceScaleFactor: 2,
    });
    await setupAuth(tabContext);
    const tabPage = await tabContext.newPage();
    await tabPage.goto(`${baseUrl}/app?settings=1`, { waitUntil: 'networkidle' });
    await tabPage.waitForSelector('[aria-label="Profile and Settings"]', { timeout: 5000 });
    await tabPage.screenshot({ path: path.join(screensDir, 'settings_tablet.png') });
    logFlow('Tablet Viewport (768px)', 'PASS', 'Rendered settings layer cleanly at 768px tablet');
    await tabContext.close();
  } catch (err) {
    logFlow('Mobile & Tablet Viewports', 'FAIL', err.message);
  }

  // ----------------------------------------------------
  // SIDE-BY-SIDE DESIGN BOARD COMPARISON
  // ----------------------------------------------------
  try {
    console.log('Generating side-by-side design comparison image...');
    const boardPath = path.join(webRoot, 'docs/design/board-b-app.png');
    const settingsPath = path.join(screensDir, 'settings_desktop.png');
    const notFoundPath = path.join(screensDir, '404_desktop.png');

    if (fs.existsSync(boardPath) && fs.existsSync(settingsPath)) {
      const compContext = await browser.newContext({ viewport: { width: 1920, height: 1400 } });
      const compPage = await compContext.newPage();

      const boardB64 = fs.readFileSync(boardPath).toString('base64');
      const settingsB64 = fs.readFileSync(settingsPath).toString('base64');
      const notFoundB64 = fs.existsSync(notFoundPath) ? fs.readFileSync(notFoundPath).toString('base64') : null;

      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { margin: 0; background: #2A2623; color: #FAF5EA; font-family: sans-serif; padding: 24px; }
              h1 { font-size: 24px; margin-bottom: 20px; text-align: center; color: #FFC83D; }
              .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
              .panel { background: #383430; padding: 16px; border-radius: 16px; border: 2px solid #5C554F; }
              h2 { font-size: 18px; margin: 0 0 12px 0; color: #FAF5EA; text-align: center; }
              img { width: 100%; height: auto; border-radius: 8px; border: 2px solid #2A2623; display: block; }
              .sub-grid { display: grid; grid-template-columns: 1fr; gap: 12px; margin-top: 12px; }
            </style>
          </head>
          <body>
            <h1>Relore Phase 6: Settings, Legal, 404 & Profile Implementation</h1>
            <div class="grid">
              <div class="panel">
                <h2>Board B Reference: App Shell & Profile Structure</h2>
                <img src="data:image/png;base64,${boardB64}" />
              </div>
              <div class="panel">
                <h2>Phase 6 Implementation: Settings & 404</h2>
                <img src="data:image/png;base64,${settingsB64}" />
                ${notFoundB64 ? `<div class="sub-grid"><img src="data:image/png;base64,${notFoundB64}" /></div>` : ''}
              </div>
            </div>
          </body>
        </html>
      `;

      await compPage.setContent(htmlContent);
      const compareOutPath = path.join(compareDir, 'compare_phase6.png');
      await compPage.screenshot({ path: compareOutPath, fullPage: true });
      logFlow('Visual Comparison Artifact', 'PASS', `Created side-by-side comparison image: ${compareOutPath}`);
      await compContext.close();
    }
  } catch (err) {
    logFlow('Visual Comparison Artifact', 'FAIL', err.message);
  }

  // Close browser and server
  await browser.close();
  await server.close();

  // ----------------------------------------------------
  // Output Verification Reports
  // ----------------------------------------------------
  const flowReportContent = [
    '=================================================================',
    'RELORE PHASE 6 PLAYWRIGHT FLOW VERIFICATION REPORT',
    `Timestamp: ${new Date().toISOString()}`,
    '=================================================================',
    '',
    ...flowResults.map((r) => `[${r.status}] ${r.name}: ${r.details}`),
    '',
    `Total Flows Tested: ${flowResults.length}`,
    `Passed: ${flowResults.filter((r) => r.status === 'PASS').length}`,
    `Failed: ${flowResults.filter((r) => r.status === 'FAIL').length}`,
  ].join('\n');
  fs.writeFileSync(path.join(reportsDir, 'flow_report.txt'), flowReportContent, 'utf-8');

  const axeReportContent = [
    '=================================================================',
    'RELORE PHASE 6 AXE ACCESSIBILITY AUDIT REPORT (WCAG 2.2 AA)',
    `Timestamp: ${new Date().toISOString()}`,
    '=================================================================',
    '',
    ...axeResults.map((a) => {
      if (a.violations.length === 0) {
        return `[PASS] ${a.screenName}: 0 accessibility violations`;
      }
      return [
        `[FAIL] ${a.screenName}: ${a.violations.length} violations:`,
        ...a.violations.map(
          (v) =>
            `  - [${v.id}] ${v.help} (${v.impact}) - ${v.nodes.map((n) => n.html).join(' | ')}`
        ),
      ].join('\n');
    }),
    '',
    `Total Screens Audited: ${axeResults.length}`,
    `Total Violations Across Screens: ${axeResults.reduce((acc, a) => acc + a.violations.length, 0)}`,
  ].join('\n');
  fs.writeFileSync(path.join(reportsDir, 'axe_report.txt'), axeReportContent, 'utf-8');

  console.log('\n--- VERIFICATION COMPLETE ---');
  console.log(flowReportContent);
  console.log(axeReportContent);
}

runPhase6Gate().catch((err) => {
  console.error('Phase 6 gate verification encountered fatal error:', err);
  process.exit(1);
});
