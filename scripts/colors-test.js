const fs = require('fs');
const path = require('path');

// The Final Colour System (Dark Mode) allowed hex codes
const ALLOWED_DARK_HEX = [
    '#0B162B', // Page Background
    '#0E1A30', // Section Background
    '#14223A', // Card / Surface
    '#192A45', // Elevated Surface
    '#101D33', // Input Background
    '#30415A', // Default Border
    '#40536D', // Strong Border
    '#23344D', // Divider
    '#F5F7F6', // Primary Text
    '#B4BFBA', // Secondary Text
    '#87938E', // Tertiary / Metadata
    '#5F6A65', // Disabled Text
    '#0E9B00', // Realto Green
    '#0FB500', // Active / Hover Green
    '#0A2A07', // Green Surface
    '#EF4444', // Error
];

// Normalize allowed hexes to uppercase for easy comparison
const NORMALIZED_ALLOWED = ALLOWED_DARK_HEX.map(hex => hex.toUpperCase());

// Directories to scan
const TARGET_DIRS = [
    path.join(__dirname, '../src/components'),
    path.join(__dirname, '../src/pages')
];

let totalErrors = 0;
let totalWarnings = 0;

function scanDirectory(dir) {
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
            scanDirectory(fullPath);
        } else if (/\.(js|jsx|ts|tsx)$/.test(file)) {
            checkFile(fullPath);
        }
    }
}

function checkFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    let fileHasIssues = false;

    lines.forEach((line, index) => {
        const lineNumber = index + 1;

        // 1. Check for unauthorized hardcoded dark hex colors
        // Matches: dark:bg-[#something], dark:text-[#something], dark:border-[#something]
        const hexRegex = /dark:(?:bg|text|border)-\[#([a-fA-F0-9]+)\]/g;
        let match;
        while ((match = hexRegex.exec(line)) !== null) {
            const hexFound = `#${match[1].toUpperCase()}`;
            if (!NORMALIZED_ALLOWED.includes(hexFound)) {
                if (!fileHasIssues) {
                    console.log(`\n📄 ${path.relative(__dirname, filePath)}`);
                    fileHasIssues = true;
                }
                console.log(`  ❌ Error on line ${lineNumber}: Unauthorized dark mode hex color ${hexFound}`);
                totalErrors++;
            }
        }

        // 2. Warn about legacy Tailwind slate classes in dark mode
        // Matches: dark:bg-slate-800, dark:text-slate-400, etc.
        const slateRegex = /dark:(?:bg|text|border)-slate-\d{2,3}/g;
        while ((match = slateRegex.exec(line)) !== null) {
            if (!fileHasIssues) {
                console.log(`\n📄 ${path.relative(__dirname, filePath)}`);
                fileHasIssues = true;
            }
            console.log(`  ⚠️ Warning on line ${lineNumber}: Legacy Tailwind class "${match[0]}". Consider using var(--rt-*) tokens.`);
            totalWarnings++;
        }
    });
}

console.log('🔍 Starting Realto Dark Mode Visual Consistency Check...\n');

TARGET_DIRS.forEach(dir => {
    if (fs.existsSync(dir)) {
        scanDirectory(dir);
    }
});

console.log('\n=======================================');
console.log('📊 Scan Complete');
console.log(`❌ Total Unauthorized Colors: ${totalErrors}`);
console.log(`⚠️  Total Legacy Warnings: ${totalWarnings}`);
console.log('=======================================');

if (totalErrors > 0) {
    console.log('\n❌ Please update the unauthorized hex codes to match the Final Colour System.');
    process.exit(1);
} else {
    console.log('\n✅ All dark mode hex codes conform to the design system!');
    process.exit(0);
}
