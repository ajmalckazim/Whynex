const fs = require('fs');
const p = 'c:/Users/ajmal/OneDrive/Desktop/whynex/pages/index.html';
let txt = fs.readFileSync(p, 'utf8');

if (!txt.includes('hero-3d.css')) {
  txt = txt.replace(
    '  <link rel="stylesheet" href="../css/premium.css">',
    '  <link rel="stylesheet" href="../css/premium.css">\n  <link rel="stylesheet" href="../css/hero-3d.css">'
  );
}

if (!txt.includes('hero-3d-canvas')) {
  txt = txt.replace(
    /(<div class="hero-right"[^>]*>[\r\n]+\s*)(<img[^>]*hero-static-image[^>]*>)/,
    '$1<div class="hero-3d-glow" aria-hidden="true"></div>\n          <canvas id="hero-3d-canvas" aria-hidden="true"></canvas>\n          $2'
  );
}

if (!txt.includes('hero-3d.js')) {
  txt = txt.replace(
    '  <script defer src="../js/premium.js"></script>',
    '  <script defer src="../js/premium.js"></script>\n  <script defer src="../js/vendor/three.min.js"></script>\n  <script defer src="../js/vendor/gsap.min.js"></script>\n  <script defer src="../js/vendor/ScrollTrigger.min.js"></script>\n  <script defer src="../js/hero-3d.js"></script>'
  );
}

fs.writeFileSync(p, txt, 'utf8');
console.log('hero-3d.css:', txt.includes('hero-3d.css'));
console.log('hero-3d-canvas:', txt.includes('hero-3d-canvas'));
console.log('hero-3d.js:', txt.includes('hero-3d.js'));
