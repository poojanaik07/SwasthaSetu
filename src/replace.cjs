const fs = require('fs');
const path = require('path');

const emojiMap = {
  '🏠': 'Home',
  '🤒': 'Thermometer',
  '💬': 'MessageCircle',
  '💊': 'Pill',
  '🏥': 'Hospital',
  '📊': 'BarChart2',
  '👤': 'User',
  '👩‍⚕️': 'Activity',
  '👨‍⚕️': 'Stethoscope',
  '⚙️': 'Settings',
  '📋': 'ClipboardList',
  '📥': 'Inbox',
  '✍️': 'PenTool',
  '📦': 'Package',
  '🚨': 'AlertTriangle',
  '🔬': 'TestTube',
  '🩺': 'Stethoscope',
  '🎤': 'Mic',
  '📴': 'WifiOff',
  '🗺️': 'Map',
  '👋': 'Hand',
  '🔑': 'Key',
  '📱': 'Smartphone',
  '🔒': 'Lock',
  '🛡️': 'Shield',
  '✅': 'CheckCircle',
  '⚠️': 'AlertTriangle',
  '🔄': 'RefreshCw',
  '👥': 'Users',
  '📈': 'TrendingUp',
  '🙏': 'HeartHandshake',
  '🏘️': 'Home',
  '🔐': 'Unlock',
  '🔴': 'AlertCircle',
  '🟡': 'AlertCircle',
  '🟢': 'CheckCircle2',
  '⛺': 'Tent',
  '📂': 'Folder',
  '📁': 'Folder',
  '📷': 'Camera',
  '⬜': 'Square',
  '💡': 'Lightbulb',
  '🔹': 'Sparkles',
  '🤖': 'Bot',
  '🆘': 'LifeBuoy',
  '📭': 'Mail',
  '🚀': 'Rocket',
  '📏': 'Ruler',
  '🟠': 'Circle',
  '📸': 'Camera'
};

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;
  let usedIcons = new Set();

  for (const [emoji, icon] of Object.entries(emojiMap)) {
    // We will match the emoji, possibly surrounded by quotes (single, double, or backticks).
    // It could be standalone -> `<Icon className="inline-icon" />`
    // Or inside text -> `<Icon className="inline-icon" />`
    // If it was in quotes e.g. '🏠', it will be replaced by <Home ... /> without quotes.
    const regex = new RegExp(`['"\`]?${emoji}['"\`]?`, 'g');
    
    if (regex.test(content)) {
      usedIcons.add(icon);
      // Replace with JSX component
      // We use size={18} to keep it roughly proportional to typical text.
      // Emojis without quotes could be next to words like `Home 🏠`. We want `Home <Home size={18} />`.
      content = content.replace(regex, `<${icon} size={20} className="inline-icon" />`);
    }
  }

  if (usedIcons.size > 0 && content !== originalContent) {
    // Needs lucide-react import
    // Let's see if lucide-react is already imported
    const importRegex = /import\s+{([^}]+)}\s+from\s+['"]lucide-react['"];?/;
    const match = content.match(importRegex);
    
    if (match) {
      // Existing import
      let existingImports = match[1].split(',').map(s => s.trim()).filter(s => s);
      for (let icon of usedIcons) {
        if (!existingImports.includes(icon)) {
          existingImports.push(icon);
        }
      }
      content = content.replace(match[0], `import { ${existingImports.join(', ')} } from 'lucide-react';`);
    } else {
      // Add new import after the first import (usually react)
      const newImport = `import { ${Array.from(usedIcons).join(', ')} } from 'lucide-react';\n`;
      // Find where to insert (after first line or after last import)
      let lines = content.split('\n');
      let lastImportIdx = -1;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].startsWith('import ')) {
          lastImportIdx = i;
        }
      }
      if (lastImportIdx !== -1) {
        lines.splice(lastImportIdx + 1, 0, newImport);
      } else {
        lines.unshift(newImport);
      }
      content = lines.join('\n');
    }

    fs.writeFileSync(filePath, content, 'utf8');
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
console.log('Done mapping emojis to Lucide icons.');
