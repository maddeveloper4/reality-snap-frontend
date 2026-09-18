const fs = require('fs');
const path = require('path');

const dirPath = path.join(__dirname, '../src/pages');

function scan(dir) {
    fs.readdirSync(dir).forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            scan(fullPath);
        } else if (/\.(js|jsx|ts|tsx)$/.test(file)) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let orig = content;
            
            // Map dark:bg-slate-950 to dark:bg-[var(--rt-bg-page)]
            content = content.replace(/dark:bg-slate-950/g, 'dark:bg-[var(--rt-bg-page)]');

            // If the wrapper has bg-[#F4F6F9] but no dark:bg, add it
            content = content.replace(/className="([^"]*?bg-\[#F4F6F9\][^"]*?)"/g, (match, p1) => {
                if (!p1.includes('dark:bg')) {
                    return `className="${p1} dark:bg-[var(--rt-bg-page)]"`;
                }
                return match;
            });

            // If the wrapper has bg-slate-50 but no dark:bg, add it
            content = content.replace(/className="([^"]*?bg-slate-50[^"]*?)"/g, (match, p1) => {
                if (!p1.includes('dark:bg')) {
                    return `className="${p1} dark:bg-[var(--rt-bg-page)]"`;
                }
                return match;
            });
            
            if (orig !== content) {
                fs.writeFileSync(fullPath, content);
                console.log('✅ Fixed background in', path.relative(__dirname, fullPath));
            }
        }
    });
}

console.log('🔧 Fixing missing page backgrounds...');
scan(dirPath);
console.log('✅ Done!');
