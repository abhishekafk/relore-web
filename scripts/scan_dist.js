import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');

console.log('=== RELORE-WEB PRODUCTION DIST SCAN ===');

if (!fs.existsSync(distDir)) {
  console.error('ERROR: dist directory does not exist! Run npm run build first.');
  process.exit(1);
}

const secretPatterns = [
  { name: 'Google API Key', regex: /AIza[0-9A-Za-z_-]{20,}/g },
  { name: 'Supabase service_role reference', regex: /service_role/g },
  { name: 'Meta / Instagram Token', regex: /(EAA|IGAA)[0-9A-Za-z]{20,}/g },
  { name: 'Postgres Connection String with Password', regex: /postgres(?:ql)?:\/\/[^:\s]+:[^@\s]+@/g },
];

let violations = 0;
let filesScanned = 0;

function scanDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(fullPath);
    } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.html') || entry.name.endsWith('.css'))) {
      filesScanned++;
      const content = fs.readFileSync(fullPath, 'utf-8');
      for (const p of secretPatterns) {
        p.regex.lastIndex = 0;
        let match;
        while ((match = p.regex.exec(content)) !== null) {
          console.error(`[SECRET FOUND in dist] ${entry.name}: Pattern ${p.name}`);
          violations++;
        }
      }
    }
  }
}

scanDir(distDir);

console.log(`Files scanned in dist: ${filesScanned}`);
console.log(`Total real secret violations in dist: ${violations}`);

if (violations > 0) {
  console.error('DIST SCAN FAILED: Production build contains secrets!');
  process.exit(1);
} else {
  console.log('DIST SCAN PASSED: 0 secrets in production build.');
}
