const fs = require('fs');
const path = require('path');

function walk(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir)) {
    if (e === '.git' || e === 'node_modules') continue;
    const p = path.join(dir, e);
    if (fs.statSync(p).isDirectory()) out = out.concat(walk(p));
    else if (/\.(html|txt)$/i.test(e)) out.push(p);
  }
  return out;
}

const files = walk('c:/Users/ajmal/OneDrive/Desktop/whynex');
const re = /(IFZA|575\s*2242|585752242|Sahya|Cyberpark|7560\s*933\s*933|7560933933|Kozhikode|Calicut|Dubai Silicon Oasis|sales@whynex|contact@whynex|55981036|7907749138|Izghawa|Wayanad|footer-locations)/i;

for (const f of files) {
  const rel = path.relative('c:/Users/ajmal/OneDrive/Desktop/whynex', f);
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  const matches = [];
  lines.forEach((l, i) => {
    if (re.test(l)) matches.push(`${i + 1}: ${l.trim()}`);
  });
  if (matches.length && (rel === 'pages\\index.html' || rel === 'pages\\contact.html' || rel === 'pages\\company\\about-us.html' || rel === 'llms.txt' || !rel.startsWith('pages\\'))) {
    console.log(`\n=== ${rel} ===`);
    matches.forEach(m => console.log(m));
  }
}

// Check if all other 63 pages ONLY match in the footer or also elsewhere (e.g. FAQ, JSON-LD, etc.)
console.log('\n=== NON-FOOTER MATCHES IN OTHER PAGES ===');
for (const f of files) {
  const rel = path.relative('c:/Users/ajmal/OneDrive/Desktop/whynex', f);
  if (!rel.startsWith('pages\\') || rel === 'pages\\index.html' || rel === 'pages\\contact.html' || rel === 'pages\\company\\about-us.html') continue;
  const txt = fs.readFileSync(f, 'utf8');
  const footerIdx = txt.indexOf('<footer');
  const beforeFooter = footerIdx !== -1 ? txt.slice(0, footerIdx) : txt;
  const lines = beforeFooter.split(/\r?\n/);
  const hits = [];
  lines.forEach((l, i) => {
    if (re.test(l)) hits.push(`${i + 1}: ${l.trim()}`);
  });
  if (hits.length) {
    console.log(`${rel}:`);
    hits.forEach(h => console.log('  ' + h));
  }
}
