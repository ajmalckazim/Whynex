/**
 * WHYNEX — Minimal Outline Draw + Letter-by-Letter Typing Animation
 * Clean SVG stroke drawing followed by sequential Baby Blue / Light Blue fill
 * and a subtle blue light sweep across the text.
 */
(function () {
  'use strict';

  const banner = document.getElementById('whynex-showcase');
  if (!banner) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const svg = document.getElementById('whynex-title-svg');
  const outlineText = document.getElementById('whynex-outline-text');
  const fillText = document.getElementById('whynex-fill-text');
  const fillChars = Array.from(banner.querySelectorAll('.wf-char'));
  const caret = document.getElementById('whynex-caret');
  const sweepGrad = document.getElementById('whynexSweepGrad');
  const tagline = document.getElementById('whynex-tagline');

  if (!svg || !outlineText || !fillChars.length) return;

  if (prefersReducedMotion) {
    outlineText.style.strokeDashoffset = '0';
    fillChars.forEach((ch) => (ch.style.fillOpacity = '1'));
    if (tagline) {
      tagline.style.opacity = '1';
      tagline.style.transform = 'none';
    }
    return;
  }

  function startSequence() {
    if (typeof window.gsap === 'undefined') {
      outlineText.style.transition = 'stroke-dashoffset 1.3s ease-in-out';
      outlineText.style.strokeDashoffset = '0';
      setTimeout(() => {
        fillChars.forEach((ch, idx) => {
          setTimeout(() => {
            ch.style.fillOpacity = '1';
          }, idx * 120);
        });
        setTimeout(() => {
          svg.classList.add('is-glowing');
          if (tagline) {
            tagline.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
            tagline.style.opacity = '1';
            tagline.style.transform = 'translateY(0)';
          }
        }, fillChars.length * 120 + 150);
      }, 1350);
      return;
    }

    const gsap = window.gsap;
    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    const tlConfig =
      typeof window.ScrollTrigger !== 'undefined'
        ? {
            scrollTrigger: {
              trigger: banner,
              start: 'top 84%',
              once: true
            }
          }
        : {};

    const tl = gsap.timeline(tlConfig);

    // Phase 1: Draw only the outline border smoothly like a line being written
    tl.fromTo(
      outlineText,
      { strokeDashoffset: 640 },
      { strokeDashoffset: 0, duration: 1.15, ease: 'power2.inOut' }
    );

    // Phase 2: Reveal the text letter by letter, like someone typing
    if (caret && fillText && typeof fillText.getExtentOfChar === 'function') {
      tl.call(() => {
        try {
          const firstBox = fillText.getExtentOfChar(0);
          caret.setAttribute('x', String(firstBox.x - 6));
          caret.setAttribute('y', String(firstBox.y + 8));
          caret.setAttribute('height', String(Math.max(firstBox.height - 14, 70)));
        } catch (e) {}
      });
      tl.to(caret, { opacity: 0.9, duration: 0.08 });
    }

    fillChars.forEach((ch, idx) => {
      const stepTime = idx === 0 ? '+=0.05' : '+=0.095';
      tl.to(
        ch,
        {
          fillOpacity: 1,
          duration: 0.1,
          ease: 'power1.out',
          onStart: () => {
            if (caret && fillText && typeof fillText.getExtentOfChar === 'function') {
              try {
                const box = fillText.getExtentOfChar(idx);
                caret.setAttribute('x', String(box.x + box.width + 6));
                caret.setAttribute('y', String(box.y + 8));
                caret.setAttribute('height', String(Math.max(box.height - 14, 70)));
              } catch (e) {}
            }
          }
        },
        stepTime
      );
    });

    // Fade out typing caret & soften outline border into a delicate light-blue edge
    if (caret) {
      tl.to(caret, { opacity: 0, duration: 0.2, ease: 'power2.out' }, '+=0.08');
    }

    tl.to(
      outlineText,
      { strokeOpacity: 0.3, duration: 0.45, ease: 'power2.out' },
      '-=0.15'
    );

    // Phase 3: Subtle Baby Blue / Light Blue light sweep & glow
    tl.call(() => {
      svg.classList.add('is-glowing');
      if (sweepGrad) {
        gsap.fromTo(
          sweepGrad,
          { attr: { x1: '-45%', x2: '5%' } },
          {
            attr: { x1: '100%', x2: '150%' },
            duration: 2.6,
            ease: 'power2.inOut',
            repeat: -1,
            repeatDelay: 2.0
          }
        );
      }
    }, null, '-=0.25');

    // Phase 4: Reveal tagline "Flowing with the Future" underneath
    if (tagline) {
      tl.to(
        tagline,
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out'
        },
        '-=0.35'
      );
    }
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startSequence);
  } else {
    startSequence();
  }
})();
