const fs = require('fs');
const path = require('path');
const dir = 'src/pages/dashboard';
fs.readdirSync(dir).forEach(file => {
  if (!file.endsWith('.js')) return;
  const p = path.join(dir, file);
  let cnt = fs.readFileSync(p, 'utf8');
  let mod = false;
  if (cnt.includes('<div className="flex flex-col lg:flex-row gap-8">')) {
    cnt = cnt.replace('<div className="flex flex-col lg:flex-row gap-8">', '<div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">');
    mod = true;
  }
  const re1 = /<div className="flex">\s*<DashboardSidebar \/>/g;
  if (re1.test(cnt)) {
    cnt = cnt.replace(re1, '<div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">\n        <DashboardSidebar />');
    mod = true;
  }
  if (mod) {
    fs.writeFileSync(p, cnt);
    console.log('Updated ' + file);
  }
});
