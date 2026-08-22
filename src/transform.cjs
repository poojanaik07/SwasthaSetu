const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const generate = require('@babel/generator').default;
const t = require('@babel/types');

const emojiMap = {
    '🏠': 'Home', '🤒': 'Thermometer', '💬': 'MessageCircle', '💊': 'Pill', '🏥': 'Hospital', '📊': 'BarChart2',
    '👤': 'User', '👩‍⚕️': 'Activity', '👨‍⚕️': 'Stethoscope', '⚙️': 'Settings', '📋': 'ClipboardList', '📥': 'Inbox',
    '✍️': 'PenTool', '📦': 'Package', '🚨': 'AlertTriangle', '🔬': 'FlaskConical', '🩺': 'Stethoscope', '🎤': 'Mic',
    '📴': 'WifiOff', '🗺️': 'Map', '👋': 'Hand', '🔑': 'Key', '📱': 'Smartphone', '🔒': 'Lock', '🛡️': 'Shield',
    '✅': 'CheckCircle', '⚠️': 'AlertTriangle', '🔄': 'RefreshCw', '👥': 'Users', '📈': 'TrendingUp', '🙏': 'HeartHandshake',
    '🏘️': 'Home', '🔐': 'Unlock', '🔴': 'AlertCircle', '🟡': 'AlertCircle', '🟢': 'CheckCircle2', '⛺': 'Tent',
    '📂': 'Folder', '📁': 'Folder', '📷': 'Camera', '⬜': 'Square', '💡': 'Lightbulb', '🔹': 'Sparkles', '🤖': 'Bot',
    '🆘': 'LifeBuoy', '📭': 'Mail', '🚀': 'Rocket', '📏': 'Ruler', '🟠': 'Circle', '📸': 'Camera', '❌': 'XCircle', '⏳': 'Clock',
    '🛰️': 'Satellite', 'ℹ️': 'Info', '📛': 'Badge', '🆔': 'Fingerprint', '🏛️': 'Building2', '🎂': 'Cake', '📎': 'Paperclip', '👁️': 'Eye', '🙈': 'EyeOff'
};

const emojiRegex = new RegExp(`(${Object.keys(emojiMap).join('|')})`, 'g');

function createIconElement(iconName) {
    return t.jsxElement(
        t.jsxOpeningElement(t.jsxIdentifier(iconName), [
            t.jsxAttribute(t.jsxIdentifier('size'), t.jsxExpressionContainer(t.numericLiteral(20))),
            t.jsxAttribute(t.jsxIdentifier('className'), t.stringLiteral('inline-icon'))
        ], true),
        null,
        [],
        true
    );
}

function processFile(filePath) {
    const code = fs.readFileSync(filePath, 'utf8');
    if (!emojiRegex.test(code)) return;
    emojiRegex.lastIndex = 0;

    const ast = parser.parse(code, {
        sourceType: "module",
        plugins: ["jsx"]
    });

    let usedIcons = new Set();
    let modified = false;

    traverse(ast, {
        // Replace Emojis in JSX Text
        JSXText(path) {
            if (emojiRegex.test(path.node.value)) {
                const parts = path.node.value.split(new RegExp(`(${Object.keys(emojiMap).join('|')})`));
                const newNodes = [];
                parts.forEach(part => {
                    if (emojiMap[part]) {
                        newNodes.push(createIconElement(emojiMap[part]));
                        usedIcons.add(emojiMap[part]);
                        modified = true;
                    } else if (part) {
                        newNodes.push(t.jsxText(part));
                    }
                });
                if (newNodes.length) {
                    path.replaceWithMultiple(newNodes);
                }
            }
        },
        // Replace Emojis in Strings
        StringLiteral(path) {
            // Check if it's an attribute that requires a string (like placeholder, etc.)
            const parentIsAttribute = t.isJSXAttribute(path.parent);
            if (parentIsAttribute && path.parent.name.name !== 'emoji' && path.parent.name.name !== 'icon') {
                // If it's something like placeholder="...", just strip emojis or leave it. We'll strip them.
                if (emojiRegex.test(path.node.value)) {
                    path.node.value = path.node.value.replace(emojiRegex, '');
                    modified = true;
                }
                return;
            }

            if (emojiRegex.test(path.node.value)) {
                const parts = path.node.value.split(new RegExp(`(${Object.keys(emojiMap).join('|')})`));

                // If string contains only one emoji and no text
                if (parts.length === 3 && parts[0] === '' && parts[2] === '' && emojiMap[parts[1]]) {
                    path.replaceWith(createIconElement(emojiMap[parts[1]]));
                    usedIcons.add(emojiMap[parts[1]]);
                    modified = true;
                    return;
                }

                // If it's a mixed string, turn it into a Fragment
                const newNodes = [];
                parts.forEach(part => {
                    if (emojiMap[part]) {
                        newNodes.push(createIconElement(emojiMap[part]));
                        usedIcons.add(emojiMap[part]);
                        modified = true;
                    } else if (part) {
                        newNodes.push(t.jsxText(part)); // we can use JSXText inside a Fragment
                    }
                });
                if (newNodes.length > 0) {
                    const fragment = t.jsxFragment(t.jsxOpeningFragment(), t.jsxClosingFragment(), newNodes);
                    path.replaceWith(fragment);
                    modified = true;
                }
            }
        }
    });

    if (modified) {
        let output = generate(ast, {}, code).code;

        // Add imports
        if (usedIcons.size > 0) {
            const match = output.match(/import\s+{([^}]+)}\s+from\s+['"]lucide-react['"];?/);
            if (match) {
                let existingImports = match[1].split(',').map(s => s.trim()).filter(s => s);
                for (let icon of usedIcons) {
                    if (!existingImports.includes(icon)) {
                        existingImports.push(icon);
                    }
                }
                output = output.replace(match[0], `import { ${existingImports.join(', ')} } from 'lucide-react';`);
            } else {
                const newImport = `import { ${Array.from(usedIcons).join(', ')} } from 'lucide-react';\n`;
                output = newImport + output;
            }
        }

        fs.writeFileSync(filePath, output, 'utf8');
        console.log(`Updated ${filePath}`);
    }
}

function scan(dir) {
    fs.readdirSync(dir).forEach(f => {
        const full = path.join(dir, f);
        if (fs.statSync(full).isDirectory()) scan(full);
        else if (full.endsWith('.jsx')) {
            processFile(full);
        }
    });
}

scan(__dirname);
