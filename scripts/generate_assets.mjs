import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../public');

// 1. Write public/favicon.svg
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none">
  <rect x="4" y="4" width="56" height="56" rx="16" fill="#FBF5E9" stroke="#2A2623" stroke-width="3" />
  <path d="M32 14c1 9 7 15 16 16-9 1-15 7-16 16-1-9-7-15-16-16 9-1 15-7 16-16z" fill="#F26B21" stroke="#2A2623" stroke-width="2" stroke-linejoin="round" />
</svg>`;

fs.writeFileSync(path.join(publicDir, 'favicon.svg'), faviconSvg.trim() + '\n', 'utf8');
console.log('Saved public/favicon.svg');

// 2. Launch headless Chromium to render raster assets
async function generateRasters() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Helper to render HTML to image
  async function renderHtml(html, width, height, outputPath) {
    await page.setViewportSize({ width, height });
    await page.setContent(html, { waitUntil: 'load' });
    await page.screenshot({ path: outputPath, type: 'png' });
    console.log(`Generated ${path.basename(outputPath)} (${width}x${height})`);
  }

  // 180x180 apple-touch-icon
  const appleTouchHtml = `<!DOCTYPE html>
<html>
<body style="margin:0;width:180px;height:180px;background:#FBF5E9;display:flex;align-items:center;justify-content:center;box-sizing:border-box;border:6px solid #2A2623;border-radius:36px;font-family:sans-serif;">
  <svg viewBox="0 0 64 64" width="110" height="110" fill="none">
    <path d="M32 12c1.5 11 9 18.5 20 20-11 1.5-18.5 9-20 20-1.5-11-9-18.5-20-20 11-1.5 18.5-9 20-20z" fill="#F26B21" stroke="#2A2623" stroke-width="3" stroke-linejoin="round" />
  </svg>
</body>
</html>`;
  await renderHtml(appleTouchHtml, 180, 180, path.join(publicDir, 'apple-touch-icon.png'));

  // 192x192 PWA Icon
  const pwa192Html = `<!DOCTYPE html>
<html>
<body style="margin:0;width:192px;height:192px;background:#FBF5E9;display:flex;align-items:center;justify-content:center;box-sizing:border-box;border:8px solid #2A2623;border-radius:44px;">
  <svg viewBox="0 0 64 64" width="120" height="120" fill="none">
    <path d="M32 12c1.5 11 9 18.5 20 20-11 1.5-18.5 9-20 20-1.5-11-9-18.5-20-20 11-1.5 18.5-9 20-20z" fill="#F26B21" stroke="#2A2623" stroke-width="3" stroke-linejoin="round" />
  </svg>
</body>
</html>`;
  await renderHtml(pwa192Html, 192, 192, path.join(publicDir, 'pwa-192.png'));

  // 512x512 PWA Icon
  const pwa512Html = `<!DOCTYPE html>
<html>
<body style="margin:0;width:512px;height:512px;background:#FBF5E9;display:flex;align-items:center;justify-content:center;box-sizing:border-box;border:18px solid #2A2623;border-radius:110px;">
  <svg viewBox="0 0 64 64" width="320" height="320" fill="none">
    <path d="M32 10c2 13 11 22 24 24-13 2-22 11-24 24-2-13-11-22-24-24 13-2 22-11 24-24z" fill="#F26B21" stroke="#2A2623" stroke-width="3.5" stroke-linejoin="round" />
  </svg>
</body>
</html>`;
  await renderHtml(pwa512Html, 512, 512, path.join(publicDir, 'pwa-512.png'));

  // 512x512 Maskable Icon (safe zone is inner 80%)
  const maskable512Html = `<!DOCTYPE html>
<html>
<body style="margin:0;width:512px;height:512px;background:#FBF5E9;display:flex;align-items:center;justify-content:center;box-sizing:border-box;">
  <div style="width:360px;height:360px;border:14px solid #2A2623;border-radius:80px;background:#FFFFFF;display:flex;align-items:center;justify-content:center;box-shadow:8px 8px 0px #2A2623;">
    <svg viewBox="0 0 64 64" width="220" height="220" fill="none">
      <path d="M32 10c2 13 11 22 24 24-13 2-22 11-24 24-2-13-11-22-24-24 13-2 22-11 24-24z" fill="#F26B21" stroke="#2A2623" stroke-width="3.5" stroke-linejoin="round" />
    </svg>
  </div>
</body>
</html>`;
  await renderHtml(maskable512Html, 512, 512, path.join(publicDir, 'maskable-512.png'));

  // 1200x630 OpenGraph Preview
  const ogHtml = `<!DOCTYPE html>
<html>
<head>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@700&family=DM+Sans:wght@500;700&display=swap');
  </style>
</head>
<body style="margin:0;width:1200px;height:630px;background:#FBF5E9;font-family:'DM Sans',sans-serif;color:#2A2623;box-sizing:border-box;padding:60px 80px;display:flex;flex-direction:column;justify-content:space-between;border:16px solid #2A2623;">
  <div>
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:30px;">
      <span style="font-family:'Fraunces',serif;font-size:56px;font-weight:700;letter-spacing:-0.02em;">relore</span>
      <span style="font-size:48px;color:#F26B21;">✦</span>
    </div>
    <div style="font-family:'Fraunces',serif;font-size:64px;font-weight:700;line-height:1.15;max-width:850px;letter-spacing:-0.02em;">
      Your saved reels, organized & searchable.
    </div>
    <div style="font-size:26px;color:#665E57;margin-top:20px;max-width:700px;line-height:1.4;">
      DM any reel to @relore.ai on Instagram. Find recipes, workouts, haircuts, and watchlists with smart search & routines.
    </div>
  </div>
  <div style="display:flex;gap:20px;align-items:center;">
    <div style="background:#FFEAA7;border:3px solid #2A2623;border-radius:16px;padding:14px 28px;font-size:22px;font-weight:700;box-shadow:4px 4px 0px #2A2623;">
      🍳 Food & Recipes
    </div>
    <div style="background:#F2A093;border:3px solid #2A2623;border-radius:16px;padding:14px 28px;font-size:22px;font-weight:700;box-shadow:4px 4px 0px #2A2623;">
      ✂️ Hair & Grooming
    </div>
    <div style="background:#C9B6E4;border:3px solid #2A2623;border-radius:16px;padding:14px 28px;font-size:22px;font-weight:700;box-shadow:4px 4px 0px #2A2623;">
      🎬 Movies & Shows
    </div>
    <div style="background:#A9D5B5;border:3px solid #2A2623;border-radius:16px;padding:14px 28px;font-size:22px;font-weight:700;box-shadow:4px 4px 0px #2A2623;">
      💪 Fitness & Gym
    </div>
  </div>
</body>
</html>`;
  await renderHtml(ogHtml, 1200, 630, path.join(publicDir, 'og-image.png'));

  await browser.close();
  console.log('Finished generating raster assets.');
}

generateRasters().catch(err => {
  console.error('Error generating assets:', err);
  process.exit(1);
});
