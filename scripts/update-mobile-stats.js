const fs = require('fs');
const p = 'c:/Users/ajmal/OneDrive/Desktop/whynex/css/responsive-fixes.css';
let txt = fs.readFileSync(p, 'utf8');

txt = txt.replace(
  '.stats-grid { grid-template-columns: 1fr; }',
  '.stats-grid:not(#stats .stats-grid) { grid-template-columns: 1fr; }'
);

const mobileStatsRules = `  /* Statistics section mobile 2x2 equal square grid */
  #stats {
    padding: 48px 0;
  }
  #stats .stats-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    border: 1px solid rgba(255, 255, 255, 0.22);
    border-radius: 10px;
    overflow: hidden;
    background: #0B0F15;
  }
  #stats .stat-item {
    min-width: 0;
    aspect-ratio: 1 / 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px 12px;
    text-align: center;
    border-top: none !important;
    border-bottom: none !important;
  }
  #stats .stat-item:nth-child(odd) {
    border-right: 1px solid rgba(255, 255, 255, 0.22) !important;
  }
  #stats .stat-item:nth-child(even) {
    border-right: none !important;
  }
  #stats .stat-item:nth-child(-n+2) {
    border-bottom: 1px solid rgba(255, 255, 255, 0.22) !important;
  }
  #stats .stat-number {
    font-size: clamp(2rem, 9.5vw, 3rem);
    margin-bottom: 10px;
  }
  #stats .stat-label {
    padding-bottom: 0;
    border-bottom: none;
    font-size: clamp(0.82rem, 3.6vw, 1rem);
    line-height: 1.35;
  }
}`;

txt = txt.replace(
  '  .faq-q { font-size: 1rem; padding: 20px 0; }\r\n}',
  '  .faq-q { font-size: 1rem; padding: 20px 0; }\r\n' + mobileStatsRules.replace(/\n/g, '\r\n')
);

fs.writeFileSync(p, txt, 'utf8');
console.log('Updated responsive-fixes.css successfully.');
console.log('Contains #stats .stats-grid:', txt.includes('#stats .stats-grid'));
