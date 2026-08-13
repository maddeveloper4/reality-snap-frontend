// compareApis.js – Node script to compare backend route paths with frontend API definitions
// Run with: node scripts/compareApis.js

const fs = require('fs');
const path = require('path');

// Recursively collect files with a given extension
function collectFiles(dir, ext, acc = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, ext, acc);
    } else if (entry.isFile() && full.endsWith(ext)) {
      acc.push(full);
    }
  }
  return acc;
}

// 1️⃣ Gather backend route strings (looking for quoted paths like '/users')
const backendRoot = path.resolve(__dirname, '../../backend/src/modules');
const backendFiles = collectFiles(backendRoot, '.ts');
const backendRoutes = new Set();
const routePattern = /["'](\/[^"'\s]*)["']/g; // matches '/something' inside quotes
backendFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  let m;
  while ((m = routePattern.exec(content)) !== null) {
    backendRoutes.add(m[1]);
  }
});

// 2️⃣ Gather frontend API calls (api.get/post/put/delete/patch(...))
const frontendApiFile = path.resolve(__dirname, '../src/services/api.js');
const frontendContent = fs.readFileSync(frontendApiFile, 'utf8');
const frontendRoutes = new Set();
const apiCallPattern = /api\.(?:get|post|put|delete|patch)\s*\(\s*["'](\/[^"'\s]*)["']/g;
let n;
while ((n = apiCallPattern.exec(frontendContent)) !== null) {
  frontendRoutes.add(n[1]);
}

// 3️⃣ Compare the sets
const missingInFrontend = [...backendRoutes].filter(r => !frontendRoutes.has(r));
const extraInFrontend = [...frontendRoutes].filter(r => !backendRoutes.has(r));

// 4️⃣ Pretty‑print report
function printSection(title, items) {
  console.log(`\n=== ${title} (${items.length}) ===`);
  if (items.length === 0) {
    console.log('  ✅ None');
  } else {
    items.forEach(i => console.log('  -', i));
  }
}

console.log('🔎 API Comparison Report');
printSection('Backend routes missing in frontend', missingInFrontend);
printSection('Frontend routes not present in backend', extraInFrontend);

// Exit code useful for CI pipelines
if (missingInFrontend.length || extraInFrontend.length) {
  process.exit(1);
} else {
  process.exit(0);
}
