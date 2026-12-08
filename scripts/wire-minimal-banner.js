const fs = require('fs');
const indexPath = 'c:/Users/ajmal/OneDrive/Desktop/whynex/pages/index.html';
let html = fs.readFileSync(indexPath, 'utf8');

const minimalBanner = `  <section class="solutions-banner" id="whynex-showcase" aria-labelledby="solutions-banner-title">
    <div class="solutions-banner-content">
      <h2 id="solutions-banner-title" class="whynex-sr-heading">WHYNEX</h2>
      <div class="whynex-svg-wrap" aria-hidden="true">
        <svg id="whynex-title-svg" class="whynex-title-svg" viewBox="0 0 900 180" role="img" aria-label="WHYNEX">
          <defs>
            <linearGradient id="whynexOutlineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#A9DDF5" />
              <stop offset="50%" stop-color="#7490C8" />
              <stop offset="100%" stop-color="#A9DDF5" />
            </linearGradient>
            <linearGradient id="whynexFillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#D8EEFA" />
              <stop offset="45%" stop-color="#A9DDF5" />
              <stop offset="100%" stop-color="#7490C8" />
            </linearGradient>
            <linearGradient id="whynexSweepGrad" x1="-45%" y1="0%" x2="5%" y2="15%">
              <stop id="whynex-sweep-g1" offset="0%" stop-color="#ffffff" stop-opacity="0" />
              <stop offset="50%" stop-color="#E6F5FC" stop-opacity="0.72" />
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
            </linearGradient>
          </defs>

          <!-- Phase 1: Smooth outline border written like a line -->
          <text id="whynex-outline-text" class="whynex-svg-outline" x="50%" y="54%" dominant-baseline="middle" text-anchor="middle">WHYNEX</text>

          <!-- Phase 2: Letter-by-letter typing reveal in Baby Blue & Light Blue -->
          <text id="whynex-fill-text" class="whynex-svg-fill" x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="url(#whynexFillGrad)">
            <tspan class="wf-char">W</tspan><tspan class="wf-char">H</tspan><tspan class="wf-char">Y</tspan><tspan class="wf-char">N</tspan><tspan class="wf-char">E</tspan><tspan class="wf-char">X</tspan>
          </text>

          <!-- Minimal typing caret -->
          <rect id="whynex-caret" x="0" y="24" width="4" height="106" rx="1" />

          <!-- Phase 3: Subtle Baby Blue light sweep across filled text -->
          <text class="whynex-svg-sweep" x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="url(#whynexSweepGrad)">WHYNEX</text>
        </svg>
      </div>
      <p class="whynex-tagline" id="whynex-tagline">Flowing with the Future</p>
    </div>
  </section>`;

html = html.replace(
  /[ \t]*<section class="solutions-banner"[\s\S]*?<\/section>/,
  minimalBanner
);

fs.writeFileSync(indexPath, html, 'utf8');
console.log('Updated pages/index.html with minimal SVG outline + typing banner.');
