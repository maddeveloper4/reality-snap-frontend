const fs = require('fs');
const path = require('path');

const TARGET_DIRS = [
    path.join(__dirname, '../src/components'),
    path.join(__dirname, '../src/pages')
];

// Mapping of legacy unauthorized hex codes to the new Final Colour System tokens
const HEX_REPLACEMENTS = {
    // Backgrounds
    '#112240': '#14223A', // Legacy Card -> New Card
    '#0D1931': '#101D33', // Legacy Input -> New Input
    '#152747': '#192A45', // Legacy Elevated -> New Elevated
    '#0B1120': '#0B162B', // Legacy Dark -> New Page Background
    
    // Text
    '#B8CDF4': '#B4BFBA', // Legacy Secondary Text -> New Secondary Text
    
    // Brand Colors
    '#10B981': '#0E9B00', // Legacy Emerald Green -> Realto Green
};

let filesModified = 0;
let replacementsMade = 0;

function scanDirectory(dir) {
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
            scanDirectory(fullPath);
        } else if (/\.(js|jsx|ts|tsx)$/.test(file)) {
            processFile(fullPath);
        }
    }
}

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;
    
    // Replace legacy dark mode hex codes
    for (const [legacy, current] of Object.entries(HEX_REPLACEMENTS)) {
        // We look for the legacy hex, case-insensitively, inside a dark: class.
        // We match dark:bg-[#112240], dark:text-[#b8cdf4], etc.
        const regex = new RegExp(`(dark:(?:bg|text|border|fill|stroke)-\\[)${legacy}(\\])`, 'gi');
        content = content.replace(regex, `$1${current}$2`);
    }

    if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✅ Fixed colors in ${path.relative(__dirname, filePath)}`);
        filesModified++;
    }
}

console.log('🔧 Starting Global Color Fixer...\n');

TARGET_DIRS.forEach(dir => {
    if (fs.existsSync(dir)) {
        scanDirectory(dir);
    }
});

console.log('\n=======================================');
console.log('✅ Fix Complete');
console.log(`📁 Files modified: ${filesModified}`);
console.log('=======================================');
