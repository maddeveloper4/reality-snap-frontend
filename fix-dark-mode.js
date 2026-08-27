const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src', 'components', 'home');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Backgrounds
  content = content.replace(/bg-white(?!\/)/g, 'bg-white dark:bg-ink-900');
  content = content.replace(/bg-slate-50(?!\/)/g, 'bg-slate-50 dark:bg-ink-900/40');
  content = content.replace(/bg-slate-100(?!\/)/g, 'bg-slate-100 dark:bg-white/5');
  
  // Borders
  content = content.replace(/border-slate-200/g, 'border-slate-200 dark:border-white/10');
  content = content.replace(/border-slate-100/g, 'border-slate-100 dark:border-white/5');

  // Text colors
  content = content.replace(/text-slate-900/g, 'text-slate-900 dark:text-white');
  content = content.replace(/text-slate-800/g, 'text-slate-800 dark:text-slate-200');
  content = content.replace(/text-slate-600/g, 'text-slate-600 dark:text-slate-300');
  content = content.replace(/text-slate-500/g, 'text-slate-500 dark:text-slate-400');

  // Clean up any double classes if they already existed (e.g. from previous manual edits)
  content = content.replace(/(dark:bg-ink-900)\s+dark:bg-ink-900/g, '$1');
  content = content.replace(/(dark:bg-ink-900\/40)\s+dark:bg-ink-900\/40/g, '$1');
  content = content.replace(/(dark:bg-white\/5)\s+dark:bg-white\/5/g, '$1');
  content = content.replace(/(dark:text-white)\s+dark:text-white/g, '$1');

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Updated', path.basename(filePath));
  }
}

fs.readdirSync(dir).forEach(file => {
  if (file.endsWith('.js')) {
    processFile(path.join(dir, file));
  }
});
