const fs = require('fs');
const path = require('path');

function walk(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir)) {
    if (e === '.git' || e === 'node_modules') continue;
    const p = path.join(dir, e);
    if (fs.statSync(p).isDirectory()) out = out.concat(walk(p));
    else if (/\.(html|txt|xml)$/i.test(e)) out.push(p);
  }
  return out;
}

const files = walk('c:/Users/ajmal/OneDrive/Desktop/whynex');
const telRegex = /(\+?971[\s\d-]{6,}|\+?91[\s\d-]{8,}|\+?974[\s\d-]{6,}|tel:[^\s"'>]+)/gi;
const foundNums = new Map();

for (const f of files) {
  const rel = path.relative('c:/Users/ajmal/OneDrive/Desktop/whynex', f);
  const txt = fs.readFileSync(f, 'utf8');
  const matches = txt.match(telRegex) || [];
  for (const m of matches) {
    const clean = m.trim();
    if (!foundNums.has(clean)) foundNums.set(clean, new Set());
    foundNums.get(clean).add(rel);
  }
}

for (const [num, fileSet] of foundNums.entries()) {
  console.log(`${num} -> ${fileSet.size} files (sample: ${Array.from(fileSet).slice(0, 3).join(', ')})`);
}
