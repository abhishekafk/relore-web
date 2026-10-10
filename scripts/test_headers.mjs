import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webRoot = path.resolve(__dirname, '..');
const headersPath = path.join(webRoot, 'public/_headers');
const redirectsPath = path.join(webRoot, 'public/_redirects');
const reportsDir = path.join(webRoot, 'reports/phase8');

if (!fs.existsSync(reportsDir)) {
  fs.mkdirSync(reportsDir, { recursive: true });
}

console.log('=== RELORE-WEB SECURITY HEADERS AUDIT ===');
const headersContent = fs.readFileSync(headersPath, 'utf8');
const redirectsContent = fs.readFileSync(redirectsPath, 'utf8');

const checks = [
  { header: 'X-Frame-Options', required: 'DENY' },
  { header: 'X-Content-Type-Options', required: 'nosniff' },
  { header: 'Referrer-Policy', required: 'strict-origin-when-cross-origin' },
  { header: 'Permissions-Policy', required: 'camera=(), microphone=(), geolocation=()' },
  { header: 'Content-Security-Policy', required: "default-src 'self'" },
  { header: 'frame-ancestors', required: "'none'" },
];

let allPassed = true;
const results = [];

checks.forEach((c) => {
  const matches = headersContent.includes(c.header) && headersContent.includes(c.required);
  console.log(`[HEADER CHECK] ${c.header}: ${matches ? 'PASS' : 'FAIL'}`);
  results.push(`${c.header}: ${matches ? 'PASS' : 'FAIL'} (contains ${c.required})`);
  if (!matches) allPassed = false;
});

const redirectsPass = redirectsContent.includes('/*') && redirectsContent.includes('/index.html');
console.log(`[REDIRECTS CHECK] SPA wildcard fallback: ${redirectsPass ? 'PASS' : 'FAIL'}`);
results.push(`SPA Redirects Fallback: ${redirectsPass ? 'PASS' : 'FAIL'}`);

const logOutput = `================================================================================
RELORE SECURITY HEADERS & REDIRECTS AUDIT (PRD Section 9 & Phase 8 Gate)
Audit Timestamp: ${new Date().toISOString()}
================================================================================

1. HEADERS VERIFICATION:
${results.join('\n')}

2. _HEADERS FILE CONTENT:
${headersContent}

3. _REDIRECTS FILE CONTENT:
${redirectsContent}

OVERALL HEADERS AUDIT: ${allPassed && redirectsPass ? 'PASSED' : 'FAILED'}
`;

fs.writeFileSync(path.join(reportsDir, 'headers_test.txt'), logOutput);
console.log('Saved headers_test.txt');

if (!allPassed || !redirectsPass) {
  process.exit(1);
}
