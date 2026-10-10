import { execSync } from 'node:child_process';
import fs from 'node:fs';

const patterns = [
  { name: 'Google API Key', regex: /AIza[0-9A-Za-z_-]{20,}/g },
  { name: 'Supabase JWT / Secret', regex: /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/g },
  { name: 'Meta / Instagram Token', regex: /(EAA|IGAA)[0-9A-Za-z]{20,}/g },
  { name: 'service_role reference', regex: /service_role/g },
  { name: 'Postgres Connection String with Password', regex: /postgres(?:ql)?:\/\/[^:\s]+:[^@\s]+@/g }
];

console.log('=== RELORE-WEB SECRETS PATTERN SCAN ===');

let violations = 0;
const files = execSync('git status -s', { encoding: 'utf-8' })
  .split('\n')
  .map(l => l.slice(3).trim())
  .filter(f => f && !f.startsWith('reports/') && !f.startsWith('.git/'));

for (const file of files) {
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) continue;
  if (file.startsWith('scripts/scan_') || file.includes('scan_secrets') || file.includes('relore-frontend-prd.md') || file === 'package-lock.json') continue;
  const content = fs.readFileSync(file, 'utf-8');
  for (const p of patterns) {
    p.regex.lastIndex = 0;
    let match;
    while ((match = p.regex.exec(content)) !== null) {
      console.error('[SECRET FOUND] ' + file + ': Pattern ' + p.name);
      violations++;
    }
  }
}

console.log('Total real secret violations:', violations);
if (violations > 0) {
  console.error('SCAN FAILED: Staged changes contain secrets!');
  process.exit(1);
} else {
  console.log('SCAN PASSED: 0 secrets found.');
}
