const fs = require('fs');
const files = [
  'c:/Users/shett/Documents/reality_snap/frontend/src/pages/builders/[id].js',
  'c:/Users/shett/Documents/reality_snap/frontend/src/pages/brokers/[id].js'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');
  let orig = content;

  // fix builders/[id].js background
  if (file.includes('builders')) {
    content = content.replace(/className="bg-\[#FFFFFF\] min-h-screen pb-16"/g, 'className="bg-[#FFFFFF] dark:bg-[var(--rt-bg-page)] min-h-screen pb-16"');
  }

  // fix bg-[#ECFCE6] pills in general (make them dark green in dark mode)
  content = content.replace(/bg-\[#ECFCE6\](?!\s+dark:bg)/g, 'bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)]');

  // fix bg-white pill in brokers (Verified pill is bg-white text-[#1D293D] in brokers/[id].js)
  // Let's replace the whole verified pill line in brokers/[id].js to make it bg-[#ECFCE6] to match builders/[id].js
  if (file.includes('brokers')) {
      content = content.replace(/bg-white rounded-full text-\[13px\] font-semibold text-\[#1D293D\]/g, 'bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] rounded-full text-[13px] font-semibold text-[#0E9B00] border border-transparent dark:border-white/5');
      // Also fix the check circle color inside the verified pill
      content = content.replace(/FiCheckCircle className="text-\[#0E9B00\] fill-white"/g, 'FiCheckCircle className="text-[#0E9B00] fill-[#ECFCE6] dark:fill-[var(--rt-green-surface)]"');
  }

  if (orig !== content) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Fixed styling in ' + file);
  }
});
