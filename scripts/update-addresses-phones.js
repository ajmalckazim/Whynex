const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const pagesDir = path.join(rootDir, 'pages');

function getHtmlFiles(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(getHtmlFiles(full));
    else if (entry.name.endsWith('.html')) results.push(full);
  }
  return results;
}

const newFooterLocations = `          <div class="footer-locations">
            <div class="footer-country">
              <div class="footer-country-title">Qatar</div>
              <p>2nd Floor, The Square Mall, Izghawa, Qatar</p>
              <a href="tel:+97455981036">+974&nbsp;55981036</a>
              <a href="mailto:contact@whynex.com">contact@whynex.com</a>
            </div>
            <div class="footer-country">
              <div class="footer-country-title">India</div>
              <p>#V1/458L-21, 1st Floor, Aishwarya Mall, Sulthan Bathery, Wayanad-92, Kerala, India</p>
              <a href="tel:+917907749138">+91&nbsp;7907749138</a>
              <a href="mailto:sales@whynex.com">sales@whynex.com</a>
            </div>
          </div>`;

const footerLocationsRegex = /[ \t]*<div class="footer-locations">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/;

const files = getHtmlFiles(pagesDir);
let footerUpdated = 0;
let waUpdated = 0;

for (const filePath of files) {
  let content = fs.readFileSync(filePath, 'utf8');
  const orig = content;

  // 1. Update footer-locations in all 66 pages
  if (footerLocationsRegex.test(content)) {
    content = content.replace(footerLocationsRegex, newFooterLocations);
    footerUpdated++;
  } else {
    console.warn('Warning: footer-locations not matched in', filePath);
  }

  // 2. Update old WhatsApp number 97430234954 -> 97455981036 in mega menu
  if (content.includes('97430234954')) {
    content = content.replace(/97430234954/g, '97455981036');
    waUpdated++;
  }

  if (content !== orig) {
    fs.writeFileSync(filePath, content, 'utf8');
  }
}

// 3. Update pages/index.html specific sections
const indexPath = path.join(pagesDir, 'index.html');
let indexContent = fs.readFileSync(indexPath, 'utf8');

indexContent = indexContent.replace(
  'WHYNEX is a leading web and mobile app development company in Dubai, UAE and Calicut, India',
  'WHYNEX is a leading web and mobile app development company in Izghawa, Qatar and Wayanad, Kerala, India'
);

indexContent = indexContent.replace(
  /IFZA Business Park, Dubai Silicon Oasis, Dubai, UAE and 2nd Floor, Sahya Building, Govt\. Cyberpark, Kozhikode, Kerala, India/g,
  '2nd Floor, The Square Mall, Izghawa, Qatar and #V1/458L-21, 1st Floor, Aishwarya Mall, Sulthan Bathery, Wayanad-92, Kerala, India'
);

indexContent = indexContent.replace(
  'With operational headquarters in Dubai Silicon Oasis (UAE) and Govt. Cyberpark, Kozhikode (India)',
  'With operational headquarters in Izghawa (Qatar) and Sulthan Bathery, Wayanad (Kerala, India)'
);

indexContent = indexContent.replace(
  /<div class="office-country">[^<]*UAE Office<\/div>\s*<div class="office-details">[\s\S]*?<\/div>/,
  `<div class="office-country">🇶🇦 Qatar Office</div>
                <div class="office-details">
                  WHYNEX<br>
                  2nd Floor, The Square Mall, Izghawa, Qatar<br>
                  +974 55981036<br>
                  contact@whynex.com
                </div>`
);

indexContent = indexContent.replace(
  /<div class="office-country">[^<]*India Office<\/div>\s*<div class="office-details">[\s\S]*?<\/div>/,
  `<div class="office-country">🇮🇳 India Office</div>
                <div class="office-details">
                  WHYNEX<br>
                  #V1/458L-21, 1st Floor, Aishwarya Mall,<br>
                  Sulthan Bathery, Wayanad-92, Kerala, India<br>
                  +91 7907749138<br>
                  contact@whynex.com
                </div>`
);

indexContent = indexContent.replace(/https:\/\/wa\.me\/971585752242/g, 'https://wa.me/97455981036');
indexContent = indexContent.replace(/Chat on WhatsApp \(\+971 58 575 2242\)/g, 'Chat on WhatsApp (+974 55981036)');

fs.writeFileSync(indexPath, indexContent, 'utf8');

// 4. Update pages/contact.html specific sections
const contactPath = path.join(pagesDir, 'contact.html');
let contactContent = fs.readFileSync(contactPath, 'utf8');

contactContent = contactContent.replace(
  /Can we schedule an in-person meeting at your Dubai or India studios\?/g,
  'Can we schedule an in-person meeting at your Qatar or India studios?'
);
contactContent = contactContent.replace(
  /Dubai Silicon Oasis, UAE and Govt\. Cyberpark, Kozhikode, India/g,
  '2nd Floor, The Square Mall, Izghawa, Qatar and #V1/458L-21, 1st Floor, Aishwarya Mall, Sulthan Bathery, Wayanad-92, Kerala, India'
);
contactContent = contactContent.replace(
  '<a href="tel:+971585752242">+971 58 575 2242</a>',
  '<a href="tel:+97455981036">+974 55981036</a>'
);

contactContent = contactContent.replace(
  /<div class="contact-office-grid">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>/,
  `<div class="contact-office-grid">
          <article class="contact-office" style="background:#111; border:1px solid rgba(255,255,255,0.08); padding:36px; border-radius:12px;">
            <p class="contact-office-region" style="color:var(--baby-blue); font-weight:700;">QATAR</p>
            <h3 style="color:#fff; margin:8px 0 12px;">Izghawa</h3>
            <p style="color:rgba(255,255,255,0.7); line-height:1.6; margin-bottom:16px;">2nd Floor, The Square Mall, Izghawa, Qatar</p>
            <div class="contact-office-links" style="display:flex; flex-direction:column; gap:8px;">
              <a href="tel:+97455981036" style="color:#fff; text-decoration:none;">+974 55981036</a>
              <a href="mailto:contact@whynex.com" style="color:var(--baby-blue); text-decoration:none;">contact@whynex.com</a>
              <a href="https://maps.google.com/?q=The+Square+Mall+Izghawa+Qatar" target="_blank" rel="noopener noreferrer" style="color:var(--baby-blue); text-decoration:none; margin-top:8px;">Open in Google Maps &rarr;</a>
            </div>
          </article>
          <article class="contact-office" style="background:#111; border:1px solid rgba(255,255,255,0.08); padding:36px; border-radius:12px;">
            <p class="contact-office-region" style="color:var(--baby-blue); font-weight:700;">INDIA</p>
            <h3 style="color:#fff; margin:8px 0 12px;">Wayanad</h3>
            <p style="color:rgba(255,255,255,0.7); line-height:1.6; margin-bottom:16px;">#V1/458L-21, 1st Floor, Aishwarya Mall, Sulthan Bathery, Wayanad-92, Kerala, India</p>
            <div class="contact-office-links" style="display:flex; flex-direction:column; gap:8px;">
              <a href="tel:+917907749138" style="color:#fff; text-decoration:none;">+91 7907749138</a>
              <a href="mailto:sales@whynex.com" style="color:var(--baby-blue); text-decoration:none;">sales@whynex.com</a>
              <a href="https://maps.google.com/?q=Aishwarya+Mall+Sulthan+Bathery+Wayanad+Kerala" target="_blank" rel="noopener noreferrer" style="color:var(--baby-blue); text-decoration:none; margin-top:8px;">Open in Google Maps &rarr;</a>
            </div>
          </article>
        </div>
      </div>
    </section>`
);

fs.writeFileSync(contactPath, contactContent, 'utf8');

// 5. Update pages/company/about-us.html specific sections
const aboutPath = path.join(pagesDir, 'company', 'about-us.html');
let aboutContent = fs.readFileSync(aboutPath, 'utf8');

aboutContent = aboutContent.replace(
  /<div class="about-location-grid">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>/,
  `<div class="about-location-grid">
          <article class="about-location reveal" style="background:#111; border:1px solid rgba(255,255,255,0.08); padding:32px; border-radius:12px;">
            <p class="about-location-region" style="color:var(--baby-blue); font-weight:700;">QATAR</p>
            <h3 style="color:#fff; margin:8px 0 12px;">Izghawa</h3>
            <p style="color:rgba(255,255,255,0.7); line-height:1.6; margin-bottom:16px;">2nd Floor, The Square Mall, Izghawa, Qatar</p>
            <p style="color:rgba(255,255,255,0.6); font-size:14px; margin-bottom:16px;">Tel: <a href="tel:+97455981036" style="color:#fff; text-decoration:none;">+974 55981036</a></p>
            <a href="https://maps.google.com/?q=The+Square+Mall+Izghawa+Qatar" target="_blank" rel="noopener noreferrer" style="color:var(--baby-blue); text-decoration:none; font-weight:600;">Get directions <span aria-hidden="true">&rarr;</span></a>
          </article>
          <article class="about-location reveal reveal-delay-1" style="background:#111; border:1px solid rgba(255,255,255,0.08); padding:32px; border-radius:12px;">
            <p class="about-location-region" style="color:var(--baby-blue); font-weight:700;">INDIA</p>
            <h3 style="color:#fff; margin:8px 0 12px;">Wayanad</h3>
            <p style="color:rgba(255,255,255,0.7); line-height:1.6; margin-bottom:16px;">#V1/458L-21, 1st Floor, Aishwarya Mall, Sulthan Bathery, Wayanad-92, Kerala, India</p>
            <p style="color:rgba(255,255,255,0.6); font-size:14px; margin-bottom:16px;">Tel: <a href="tel:+917907749138" style="color:#fff; text-decoration:none;">+91 7907749138</a></p>
            <a href="https://maps.google.com/?q=Aishwarya+Mall+Sulthan+Bathery+Wayanad+Kerala" target="_blank" rel="noopener noreferrer" style="color:var(--baby-blue); text-decoration:none; font-weight:600;">Get directions <span aria-hidden="true">&rarr;</span></a>
          </article>
        </div>
      </div>
    </section>`
);

fs.writeFileSync(aboutPath, aboutContent, 'utf8');

// 6. Update pages/company/careers.html specific FAQ
const careersPath = path.join(pagesDir, 'company', 'careers.html');
let careersContent = fs.readFileSync(careersPath, 'utf8');
careersContent = careersContent.replace(
  /at our Dubai and Kozhikode studios/g,
  'at our Qatar and Wayanad, Kerala studios'
);
fs.writeFileSync(careersPath, careersContent, 'utf8');

// 7. Update llms.txt
const llmsPath = path.join(rootDir, 'llms.txt');
if (fs.existsSync(llmsPath)) {
  let llms = fs.readFileSync(llmsPath, 'utf8');
  llms = llms.replace(/\+97430234954/g, '+97455981036');
  fs.writeFileSync(llmsPath, llms, 'utf8');
}

console.log(`Updated footer-locations in ${footerUpdated}/${files.length} pages.`);
console.log(`Updated WhatsApp number in ${waUpdated}/${files.length} pages.`);
console.log('Updated index.html, contact.html, about-us.html, careers.html, and llms.txt.');
