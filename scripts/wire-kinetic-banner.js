const fs = require('fs');

// 1. Clean old .solutions-banner::before horizontal line from css/home.css
const homeCssPath = 'c:/Users/ajmal/OneDrive/Desktop/whynex/css/home.css';
let homeCss = fs.readFileSync(homeCssPath, 'utf8');
homeCss = homeCss.replace(
  /\.solutions-banner::before\s*\{[\s\S]*?\}/,
  `.solutions-banner::before {\n      display: none !important;\n      content: none !important;\n    }`
);
fs.writeFileSync(homeCssPath, homeCss, 'utf8');

// 2. Wire css/kinetic-banner.css, kinetic HTML, and js/kinetic-banner.js into pages/index.html
const indexPath = 'c:/Users/ajmal/OneDrive/Desktop/whynex/pages/index.html';
let html = fs.readFileSync(indexPath, 'utf8');

if (!html.includes('kinetic-banner.css')) {
  html = html.replace(
    '  <link rel="stylesheet" href="../css/hero-3d.css">',
    '  <link rel="stylesheet" href="../css/hero-3d.css">\n  <link rel="stylesheet" href="../css/kinetic-banner.css">'
  );
}

const newBannerHtml = `  <section class="solutions-banner" id="whynex-showcase" aria-labelledby="solutions-banner-title">
    <div class="sb-bg" aria-hidden="true">
      <div class="sb-wave sb-wave-1"></div>
      <div class="sb-wave sb-wave-2"></div>
      <div class="sb-wave sb-wave-3"></div>
      <div class="sb-ambient-glow"></div>
      <div class="sb-float-shard sb-shard-1"></div>
      <div class="sb-float-shard sb-shard-2"></div>
      <div class="sb-float-shard sb-shard-3"></div>
      <canvas id="solutions-particles-canvas"></canvas>
    </div>

    <div class="solutions-banner-content">
      <h2 id="solutions-banner-title" class="whynex-kinetic-title" aria-label="WHYNEX">
        <span class="whynex-char-clip"><span class="whynex-char" data-letter="W">W</span></span><span class="whynex-char-clip"><span class="whynex-char" data-letter="H">H</span></span><span class="whynex-char-clip"><span class="whynex-char" data-letter="Y">Y</span></span><span class="whynex-char-clip"><span class="whynex-char" data-letter="N">N</span></span><span class="whynex-char-clip"><span class="whynex-char" data-letter="E">E</span></span><span class="whynex-char-clip"><span class="whynex-char" data-letter="X">X</span></span>
      </h2>
      <p class="whynex-tagline" id="whynex-tagline">Flowing with the Future</p>
    </div>
  </section>`;

html = html.replace(
  /[ \t]*<section class="solutions-banner"[\s\S]*?<\/section>/,
  newBannerHtml
);

if (!html.includes('kinetic-banner.js')) {
  html = html.replace(
    '  <script defer src="../js/hero-3d.js"></script>',
    '  <script defer src="../js/hero-3d.js"></script>\n  <script defer src="../js/kinetic-banner.js"></script>'
  );
}

fs.writeFileSync(indexPath, html, 'utf8');
console.log('Updated home.css and index.html successfully.');
console.log('kinetic-banner.css:', html.includes('kinetic-banner.css'));
console.log('whynex-showcase:', html.includes('whynex-showcase'));
console.log('kinetic-banner.js:', html.includes('kinetic-banner.js'));
