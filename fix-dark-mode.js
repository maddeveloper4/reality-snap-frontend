const fs = require('fs');
const path = require('path');

const DIR = './src';

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Backgrounds
  content = content.replace(/dark:bg-slate-900\/[0-9]+/g, 'dark:bg-[#0D1931]');
  content = content.replace(/dark:bg-slate-900(?![/\-])/g, 'dark:bg-[#112240]');
  content = content.replace(/dark:bg-ink-900(?![/\-])/g, 'dark:bg-[#112240]');
  content = content.replace(/dark:bg-slate-800(?![/\-])/g, 'dark:bg-[#112240]');
  content = content.replace(/dark:bg-slate-800\/[0-9]+/g, 'dark:bg-[#112240]/50');
  content = content.replace(/dark:bg-ink-900\/[0-9]+/g, 'dark:bg-[#112240]/50');

  // Text
  content = content.replace(/dark:text-slate-400/g, 'dark:text-[#B8CDF4]');
  content = content.replace(/dark:text-slate-300/g, 'dark:text-[#B8CDF4]');
  content = content.replace(/dark:text-slate-200/g, 'dark:text-white');
  
  // Borders
  content = content.replace(/dark:border-slate-800\/[0-9]+/g, 'dark:border-white/5');
  content = content.replace(/dark:border-slate-800(?![/\-])/g, 'dark:border-white/5');
  content = content.replace(/dark:border-slate-700/g, 'dark:border-white/5');

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${filePath}`);
  }
}

function walk(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.js') || fullPath.endsWith('.jsx')) {
      replaceInFile(fullPath);
    }
  }
}

walk(DIR);
console.log("Global dark theme replacement done!");
