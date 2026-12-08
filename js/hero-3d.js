/**
 * WHYNEX — Premium 3D Interactive Hero Section
 * Real-time Three.js 3D Character + Layered Depth + GSAP ScrollTrigger + Mouse Parallax
 */
(function () {
  'use strict';

  const heroSection = document.getElementById('hero');
  const heroRight = heroSection ? heroSection.querySelector('.hero-right') : null;
  if (!heroSection || !heroRight) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer =
    window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  function hasWebGL() {
    try {
      const testCanvas = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
      );
    } catch (e) {
      return false;
    }
  }

  // Graceful fallback to static image if reduced motion or WebGL unavailable
  if (prefersReducedMotion || !hasWebGL() || typeof window.THREE === 'undefined') {
    return;
  }

  const THREE = window.THREE;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== 'undefined';

  if (hasGSAP && hasScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  // Ensure glow + canvas container exist inside .hero-right
  let glowEl = heroRight.querySelector('.hero-3d-glow');
  if (!glowEl) {
    glowEl = document.createElement('div');
    glowEl.className = 'hero-3d-glow';
    glowEl.setAttribute('aria-hidden', 'true');
    heroRight.prepend(glowEl);
  }

  let canvas = document.getElementById('hero-3d-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'hero-3d-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    heroRight.prepend(canvas);
  }

  // ── 1. RENDERER, SCENE, CAMERA ───────────────────────────────────────────────
  const scene = new THREE.Scene();

  const getBounds = () => {
    const rect = heroRight.getBoundingClientRect();
    return {
      width: Math.max(rect.width || heroRight.clientWidth || 520, 260),
      height: Math.max(rect.height || heroRight.clientHeight || 520, 260)
    };
  };

  let { width, height } = getBounds();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  camera.position.set(0, 0.08, 9.6);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    return;
  }

  const isMobileViewport = () => window.innerWidth <= 768;
  const maxDPR = isMobileViewport() ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDPR));
  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;

  // ── 2. LIGHTING (Soft Ambient + Key + Futuristic Blue Rim) ───────────────────
  const ambientLight = new THREE.AmbientLight(0xb8ccef, 0.42);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xdbe8ff, 0x09111f, 0.45);
  hemiLight.position.set(0, 5, 2);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.12);
  keyLight.position.set(-3.8, 4.8, 5.8);
  scene.add(keyLight);

  const rimLightBlue = new THREE.DirectionalLight(0x7896cc, 1.45);
  rimLightBlue.position.set(4.5, 2.0, -3.2);
  scene.add(rimLightBlue);

  const bottomBounce = new THREE.DirectionalLight(0x284b7e, 0.45);
  bottomBounce.position.set(0, -4.5, 3.0);
  scene.add(bottomBounce);

  const interactiveLight = new THREE.PointLight(0x7896cc, 0.95, 13);
  interactiveLight.position.set(0.8, 0.2, 4.5);
  scene.add(interactiveLight);

  // ── 3. MATERIALS ─────────────────────────────────────────────────────────────
  const matSilverSkin = new THREE.MeshStandardMaterial({
    color: 0x87a0b7,
    roughness: 0.44,
    metalness: 0.14
  });

  const matSilverMetal = new THREE.MeshPhysicalMaterial({
    color: 0xaec1d4,
    roughness: 0.28,
    metalness: 0.46,
    clearcoat: 0.45,
    clearcoatRoughness: 0.22
  });

  const matDeepNavy = new THREE.MeshPhysicalMaterial({
    color: 0x132b54,
    roughness: 0.26,
    metalness: 0.12,
    clearcoat: 0.95,
    clearcoatRoughness: 0.14
  });

  const matPeriwinkle = new THREE.MeshPhysicalMaterial({
    color: 0x6280be,
    roughness: 0.34,
    metalness: 0.12,
    clearcoat: 0.65,
    clearcoatRoughness: 0.22
  });

  const matObsidian = new THREE.MeshStandardMaterial({
    color: 0x070b12,
    roughness: 0.48,
    metalness: 0.18
  });

  const matCardWhite = new THREE.MeshPhysicalMaterial({
    color: 0xf4f7fb,
    roughness: 0.38,
    metalness: 0.04,
    clearcoat: 0.25,
    clearcoatRoughness: 0.3
  });

  const matEyeWhite = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.12,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });

  const matPupil = new THREE.MeshPhysicalMaterial({
    color: 0x0a0e16,
    roughness: 0.1,
    metalness: 0.1,
    clearcoat: 1.0
  });

  const matHighlight = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xdce8ff,
    emissiveIntensity: 0.35,
    roughness: 0.15
  });

  const matBrushTip = new THREE.MeshStandardMaterial({
    color: 0xf6e2a4,
    emissive: 0xf6e2a4,
    emissiveIntensity: 0.22,
    roughness: 0.35,
    metalness: 0.05
  });

  const matRobotGlow = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x9ec0ff,
    emissiveIntensity: 0.75,
    roughness: 0.15
  });

  // ── 4. HELPER GEOMETRY BUILDERS ──────────────────────────────────────────────
  function createRoundedRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function createPortalCardShape(w, h, rBig) {
    // Matches the signature architectural card: sharp top-left & bottom-right, curved top-right & bottom-left
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x, y + h); // top-left (sharp)
    s.lineTo(x + w - rBig, y + h);
    s.quadraticCurveTo(x + w, y + h, x + w, y + h - rBig); // top-right (curved)
    s.lineTo(x + w, y); // bottom-right (sharp)
    s.lineTo(x + rBig, y);
    s.quadraticCurveTo(x, y, x, y + rBig); // bottom-left (curved)
    s.lineTo(x, y + h);
    return s;
  }

  function createSparkleMesh(size, colorHex) {
    const s = new THREE.Shape();
    const rOuter = size;
    const rInner = size * 0.24;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? rOuter : rInner;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) s.moveTo(px, py);
      else s.lineTo(px, py);
    }
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: size * 0.22,
      bevelEnabled: true,
      bevelThickness: size * 0.08,
      bevelSize: size * 0.06,
      bevelSegments: 2
    });
    geo.center();
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.3
    });
    return new THREE.Mesh(geo, mat);
  }

  function createCodeBadgeTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 160;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#B8CAD9';
    ctx.fillRect(0, 0, 256, 160);

    // Subtle inset border
    ctx.strokeStyle = '#19396C';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 236, 140);

    // Crisp </> symbol
    ctx.fillStyle = '#0F1E36';
    ctx.font = 'bold 82px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('</>', 128, 84);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // ── 5. BUILD LAYERED 3D CHARACTER SCENE ──────────────────────────────────────
  const worldRoot = new THREE.Group();
  scene.add(worldRoot);

  // Scroll + Idle controlled master container
  const scrollStage = new THREE.Group();
  worldRoot.add(scrollStage);

  const heroRig = new THREE.Group();
  scrollStage.add(heroRig);

  // ─── LAYER A: ARCHITECTURAL PORTAL & WAVES (BACK DEPTH) ──────────────────────
  const portalGroup = new THREE.Group();
  portalGroup.position.set(-0.22, 0.05, -0.72);
  heroRig.add(portalGroup);

  const portalShape = createPortalCardShape(2.95, 3.85, 0.85);
  const portalGeo = new THREE.ExtrudeGeometry(portalShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 3
  });
  portalGeo.center();
  const portalMesh = new THREE.Mesh(portalGeo, matCardWhite);
  portalGroup.add(portalMesh);

  // Dark metallic outline frame around portal card
  const portalBorderPts = portalShape.getPoints(48).map((p) => new THREE.Vector3(p.x, p.y, 0.08));
  const portalBorderCurve = new THREE.CatmullRomCurve3(portalBorderPts, true);
  const portalBorderGeo = new THREE.TubeGeometry(portalBorderCurve, 96, 0.02, 8, true);
  const portalBorder = new THREE.Mesh(portalBorderGeo, matObsidian);
  portalGroup.add(portalBorder);

  // 10 Sculpted 3D Wave Ribbons on left of portal
  const wavesGroup = new THREE.Group();
  wavesGroup.position.set(-0.78, 0.42, 0.12);
  portalGroup.add(wavesGroup);
  for (let row = 0; row < 10; row++) {
    const pts = [];
    const yBase = (4.5 - row) * 0.12;
    for (let s = 0; s <= 24; s++) {
      const t = s / 24;
      const wx = -0.68 + t * 1.36;
      const wy = yBase + Math.sin(t * Math.PI * 5.2) * 0.048;
      pts.push(new THREE.Vector3(wx, wy, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const waveGeo = new THREE.TubeGeometry(curve, 32, 0.014, 6, false);
    const waveMesh = new THREE.Mesh(waveGeo, matObsidian);
    wavesGroup.add(waveMesh);
  }

  // Deep Navy Sculpted Palette Sphere-Disc
  const paletteDiscGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.22, 48);
  paletteDiscGeo.rotateX(Math.PI / 2);
  const paletteDisc = new THREE.Mesh(paletteDiscGeo, matDeepNavy);
  paletteDisc.position.set(-0.74, 0.0, 0.34);
  portalGroup.add(paletteDisc);

  // Lower-left Periwinkle Blue Organic Accent Slab
  const blueSlabShape = createRoundedRectShape(1.55, 1.35, 0.45);
  const blueSlabGeo = new THREE.ExtrudeGeometry(blueSlabShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 3
  });
  blueSlabGeo.center();
  const blueSlab = new THREE.Mesh(blueSlabGeo, matPeriwinkle);
  blueSlab.position.set(-0.18, -0.96, 0.26);
  blueSlab.rotation.z = -0.18;
  portalGroup.add(blueSlab);

  // ─── LAYER B: MAIN CUBIST ARTIST HEAD & FEATURES (MID-FRONT DEPTH) ──────────
  const headGroup = new THREE.Group();
  headGroup.position.set(0.42, 0.18, 0.05);
  heroRig.add(headGroup);

  // Sculpted Face Block
  const faceShape = createRoundedRectShape(1.72, 2.08, 0.24);
  const faceGeo = new THREE.ExtrudeGeometry(faceShape, {
    depth: 0.72,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.09,
    bevelSegments: 4
  });
  faceGeo.center();
  const faceMesh = new THREE.Mesh(faceGeo, matSilverSkin);
  headGroup.add(faceMesh);

  // Sculpted Protruding Nose Bridge (distinct 3D profile)
  const noseShape = new THREE.Shape();
  noseShape.moveTo(0.18, 0.65);
  noseShape.lineTo(-0.46, -0.32);
  noseShape.quadraticCurveTo(-0.48, -0.44, -0.22, -0.44);
  noseShape.lineTo(0.24, -0.44);
  noseShape.closePath();

  const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.05,
    bevelSegments: 3
  });
  noseGeo.center();
  const noseMesh = new THREE.Mesh(noseGeo, matSilverSkin);
  noseMesh.position.set(-0.72, 0.02, 0.34);
  headGroup.add(noseMesh);

  // Sculpted Right Ear
  const earGroup = new THREE.Group();
  earGroup.position.set(0.95, -0.12, 0.05);
  headGroup.add(earGroup);
  const earOuter = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 24, 24),
    matSilverSkin
  );
  earOuter.scale.set(0.75, 1.15, 0.55);
  earGroup.add(earOuter);
  const earInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.025, 12, 24, Math.PI * 1.4),
    matObsidian
  );
  earInner.position.set(-0.02, 0, 0.11);
  earInner.rotation.z = -0.7;
  earGroup.add(earInner);

  // Cheek Blush / Accent Layered Ellipses
  const cheekBlue = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 24), matPeriwinkle);
  cheekBlue.scale.set(1.5, 0.68, 0.22);
  cheekBlue.position.set(0.32, -0.42, 0.45);
  headGroup.add(cheekBlue);

  const cheekNavy = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 24), matDeepNavy);
  cheekNavy.scale.set(1.35, 0.62, 0.2);
  cheekNavy.position.set(0.24, -0.4, 0.49);
  headGroup.add(cheekNavy);

  // Glossy Sculpted Beret
  const beretGroup = new THREE.Group();
  beretGroup.position.set(-0.02, 1.24, 0.08);
  beretGroup.rotation.z = 0.08;
  headGroup.add(beretGroup);

  const beretMain = new THREE.Mesh(new THREE.SphereGeometry(0.92, 36, 28), matDeepNavy);
  beretMain.scale.set(1.06, 0.36, 0.72);
  beretMain.position.set(-0.08, 0.02, 0);
  beretGroup.add(beretMain);

  const beretCrown = new THREE.Mesh(new THREE.SphereGeometry(0.58, 32, 24), matDeepNavy);
  beretCrown.scale.set(1.0, 0.48, 0.68);
  beretCrown.position.set(0.42, 0.16, -0.02);
  beretGroup.add(beretCrown);

  // Specular pill shine on beret
  const beretShine = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.26, 8, 16), matHighlight);
  beretShine.rotation.z = Math.PI / 2 - 0.1;
  beretShine.position.set(-0.34, 0.17, 0.46);
  beretGroup.add(beretShine);

  const beretDot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 16), matHighlight);
  beretDot.position.set(-0.02, 0.14, 0.52);
  beretGroup.add(beretDot);

  // 5 Flowing Wavy Hair Locks
  const hairGroup = new THREE.Group();
  hairGroup.position.set(0.35, 0.96, 0.16);
  headGroup.add(hairGroup);

  const hairStrands = [];
  for (let h = 0; h < 5; h++) {
    const pts = [];
    const offsetX = h * 0.18;
    const offsetY = -h * 0.04;
    for (let s = 0; s <= 20; s++) {
      const t = s / 20;
      const hx = offsetX + t * 0.68;
      const hy = offsetY - t * 0.75 + Math.sin(t * Math.PI * 3.4 + h * 0.4) * 0.075;
      const hz = Math.cos(t * Math.PI * 2 + h) * 0.08 + h * 0.03;
      pts.push(new THREE.Vector3(hx, hy, hz));
    }
    const hCurve = new THREE.CatmullRomCurve3(pts);
    const hGeo = new THREE.TubeGeometry(hCurve, 28, 0.046, 10, false);
    const hMesh = new THREE.Mesh(hGeo, matObsidian);
    hairGroup.add(hMesh);
    hairStrands.push(hMesh);
  }

  // ── Multi-layered 3D Eyes (Eyeball + Tracking Pupil + Blinking Periwinkle Eyelid) ──
  function createExpressiveEye(x, y, z, scale, hasLashes) {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(x, y, z);
    eyeGrp.scale.setScalar(scale);

    // Outer dark rim ring
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 12, 36), matObsidian);
    eyeGrp.add(rim);

    // White 3D Eyeball sphere
    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.31, 32, 24), matEyeWhite);
    eyeball.scale.set(1, 1, 0.62);
    eyeGrp.add(eyeball);

    // Pupil pivot (follows mouse slightly)
    const pupilPivot = new THREE.Group();
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.145, 24, 24), matPupil);
    pupil.scale.set(1, 1, 0.45);
    pupil.position.set(0, -0.02, 0.17);
    pupilPivot.add(pupil);

    // Specular eye glint
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), matHighlight);
    glint.position.set(0.055, 0.045, 0.22);
    pupilPivot.add(glint);
    eyeGrp.add(pupilPivot);

    // Sculpted Periwinkle Blue Upper Eyelid Dome (hemisphere that scales Y to blink)
    const lidGroup = new THREE.Group();
    const lidGeo = new THREE.SphereGeometry(0.328, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.48);
    const lidMesh = new THREE.Mesh(lidGeo, matPeriwinkle);
    lidMesh.scale.set(1, 1, 0.68);
    lidGroup.add(lidMesh);

    const lidRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.328, 0.328, 0.02, 32),
      matObsidian
    );
    lidRim.scale.set(1, 1, 0.68);
    lidGroup.add(lidRim);
    eyeGrp.add(lidGroup);

    // Radiating Eyelashes (for the front eye)
    if (hasLashes) {
      const lashCount = 9;
      for (let i = 0; i < lashCount; i++) {
        const ang = -Math.PI * 0.85 + (i / (lashCount - 1)) * (Math.PI * 0.7);
        const lashLen = 0.2 + Math.sin((i / (lashCount - 1)) * Math.PI) * 0.08;
        const lash = new THREE.Mesh(
          new THREE.CylinderGeometry(0.008, 0.004, lashLen, 6),
          matObsidian
        );
        const rStart = 0.36 + lashLen * 0.5;
        lash.position.set(Math.cos(ang) * rStart, Math.sin(ang) * rStart, 0.06);
        lash.rotation.z = ang - Math.PI / 2;
        eyeGrp.add(lash);
      }
    }

    headGroup.add(eyeGrp);
    return { eyeGrp, pupilPivot, lidGroup };
  }

  const leftEye = createExpressiveEye(-0.62, 0.78, 0.48, 0.96, false);
  const rightEye = createExpressiveEye(0.36, 0.34, 0.54, 1.02, true);

  // Sculpted 3D Glossy Lips
  const lipsGroup = new THREE.Group();
  lipsGroup.position.set(-0.08, -0.82, 0.52);
  headGroup.add(lipsGroup);

  const upperLipPts = [
    new THREE.Vector3(-0.36, 0.0, 0.02),
    new THREE.Vector3(-0.15, 0.14, 0.1),
    new THREE.Vector3(0.0, 0.08, 0.12),
    new THREE.Vector3(0.15, 0.14, 0.1),
    new THREE.Vector3(0.36, 0.0, 0.02)
  ];
  const upperLipGeo = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(upperLipPts),
    24,
    0.075,
    12,
    false
  );
  lipsGroup.add(new THREE.Mesh(upperLipGeo, matDeepNavy));

  const lowerLipPts = [
    new THREE.Vector3(-0.34, -0.02, 0.02),
    new THREE.Vector3(-0.14, -0.14, 0.11),
    new THREE.Vector3(0.0, -0.16, 0.13),
    new THREE.Vector3(0.14, -0.14, 0.11),
    new THREE.Vector3(0.34, -0.02, 0.02)
  ];
  const lowerLipGeo = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(lowerLipPts),
    24,
    0.085,
    12,
    false
  );
  lipsGroup.add(new THREE.Mesh(lowerLipGeo, matDeepNavy));

  const lipShine = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.12, 6, 12), matHighlight);
  lipShine.rotation.z = Math.PI / 2;
  lipShine.position.set(0.14, 0.08, 0.18);
  lipsGroup.add(lipShine);

  // ─── LAYER C: TOP-RIGHT HAND RESTING BY BERET ───────────────────────────────
  const topHandGroup = new THREE.Group();
  topHandGroup.position.set(1.38, 1.38, 0.48);
  topHandGroup.rotation.z = 0.05;
  heroRig.add(topHandGroup);

  const topPalm = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), matSilverSkin);
  topPalm.scale.set(1.15, 0.85, 0.55);
  topHandGroup.add(topPalm);

  // Thumb up
  const topThumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.24, 8, 12), matSilverSkin);
  topThumb.position.set(-0.08, 0.22, 0.04);
  topThumb.rotation.z = 0.45;
  topHandGroup.add(topThumb);

  // Fingers reaching left onto beret
  for (let f = 0; f < 3; f++) {
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.28, 8, 12), matSilverSkin);
    finger.rotation.z = Math.PI / 2 - (f - 1) * 0.12;
    finger.position.set(-0.26, 0.08 - f * 0.12, 0.05 + f * 0.02);
    topHandGroup.add(finger);
  }

  // ─── LAYER D: CURVED LEFT ARM, HAND & ARTIST PAINTBRUSH ──────────────────────
  const armBrushGroup = new THREE.Group();
  armBrushGroup.position.set(0, 0, 0.22);
  heroRig.add(armBrushGroup);

  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.38, -2.05, -0.05),
    new THREE.Vector3(-0.35, -1.65, 0.15),
    new THREE.Vector3(-1.22, -1.05, 0.32),
    new THREE.Vector3(-1.12, -0.25, 0.42)
  ]);
  const armGeo = new THREE.TubeGeometry(armCurve, 40, 0.22, 16, false);
  armBrushGroup.add(new THREE.Mesh(armGeo, matSilverSkin));

  // Hand holding paintbrush
  const brushHand = new THREE.Group();
  brushHand.position.set(-1.05, -0.14, 0.48);
  armBrushGroup.add(brushHand);

  const brushPalm = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), matSilverSkin);
  brushPalm.scale.set(0.95, 1.05, 0.65);
  brushHand.add(brushPalm);

  for (let f = 0; f < 4; f++) {
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.22, 8, 12), matSilverSkin);
    finger.position.set(-0.2 + f * 0.12, 0.18 + Math.sin(f) * 0.06, 0.12);
    finger.rotation.z = 0.25 - f * 0.22;
    finger.rotation.x = 0.35;
    brushHand.add(finger);
  }

  // 3D Lathe Paintbrush
  const brushObj = new THREE.Group();
  brushObj.position.set(0.06, 0.18, 0.16);
  brushObj.rotation.z = -0.22;
  brushHand.add(brushObj);

  const handlePoints = [
    new THREE.Vector2(0.015, -0.52),
    new THREE.Vector2(0.065, -0.25),
    new THREE.Vector2(0.088, 0.05),
    new THREE.Vector2(0.072, 0.26)
  ];
  const handleMesh = new THREE.Mesh(new THREE.LatheGeometry(handlePoints, 20), matCardWhite);
  brushObj.add(handleMesh);

  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.072, 0.16, 20),
    matSilverMetal
  );
  ferrule.position.y = 0.34;
  brushObj.add(ferrule);

  const bristlePoints = [
    new THREE.Vector2(0.08, 0.42),
    new THREE.Vector2(0.11, 0.56),
    new THREE.Vector2(0.065, 0.72),
    new THREE.Vector2(0.0, 0.8)
  ];
  const bristles = new THREE.Mesh(new THREE.LatheGeometry(bristlePoints, 20), matBrushTip);
  brushObj.add(bristles);

  // ─── LAYER E: MINI ROBOT COMPANION </> (FOREGROUND DEPTH) ────────────────────
  const robotGroup = new THREE.Group();
  robotGroup.position.set(1.08, -1.52, 0.88);
  heroRig.add(robotGroup);

  const robotHeadGroup = new THREE.Group();
  robotHeadGroup.position.set(0, 0.36, 0.04);
  robotGroup.add(robotHeadGroup);

  // Beveled Silver Monitor Casing
  const rHeadShape = createRoundedRectShape(0.96, 0.82, 0.18);
  const rHeadGeo = new THREE.ExtrudeGeometry(rHeadShape, {
    depth: 0.48,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.07,
    bevelSegments: 4
  });
  rHeadGeo.center();
  robotHeadGroup.add(new THREE.Mesh(rHeadGeo, matSilverMetal));

  // Recessed Glossy Navy Screen
  const rScreenShape = createRoundedRectShape(0.76, 0.62, 0.1);
  const rScreenGeo = new THREE.ExtrudeGeometry(rScreenShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2
  });
  rScreenGeo.center();
  const rScreen = new THREE.Mesh(rScreenGeo, matDeepNavy);
  rScreen.position.set(0, 0, 0.3);
  robotHeadGroup.add(rScreen);

  // Robot Glowing Vertical Eyes (blink independently)
  const robotEyeL = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.028, 0.14, 6, 12),
    matRobotGlow
  );
  robotEyeL.position.set(-0.18, 0.05, 0.35);
  robotHeadGroup.add(robotEyeL);

  const robotEyeR = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.028, 0.14, 6, 12),
    matRobotGlow
  );
  robotEyeR.position.set(0.18, 0.05, 0.35);
  robotHeadGroup.add(robotEyeR);

  // Robot Smile Curve
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, -0.07, 0.35),
    new THREE.Vector3(0.0, -0.13, 0.36),
    new THREE.Vector3(0.08, -0.07, 0.35)
  ]);
  const robotSmile = new THREE.Mesh(
    new THREE.TubeGeometry(smileCurve, 16, 0.018, 8, false),
    matPeriwinkle
  );
  robotHeadGroup.add(robotSmile);

  // Robot Neck + Torso + Arms + </> Badge
  const robotNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.14, 0.2, 16),
    matDeepNavy
  );
  robotNeck.position.set(0, -0.1, 0);
  robotGroup.add(robotNeck);

  const torsoShape = createRoundedRectShape(0.74, 0.56, 0.14);
  const torsoGeo = new THREE.ExtrudeGeometry(torsoShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 3
  });
  torsoGeo.center();
  const robotTorso = new THREE.Mesh(torsoGeo, matSilverMetal);
  robotTorso.position.set(0, -0.45, 0);
  robotGroup.add(robotTorso);

  // </> Chest Plate
  const badgeMat = new THREE.MeshStandardMaterial({
    map: createCodeBadgeTexture(),
    roughness: 0.28,
    metalness: 0.25
  });
  const badgeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.05), badgeMat);
  badgeMesh.position.set(0, -0.44, 0.22);
  robotGroup.add(badgeMesh);

  // Robot Navy Arms
  const robotArmL = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.095, 0.34, 8, 12),
    matDeepNavy
  );
  robotArmL.position.set(-0.46, -0.46, 0);
  robotArmL.rotation.z = -0.18;
  robotGroup.add(robotArmL);

  const robotArmR = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.095, 0.34, 8, 12),
    matDeepNavy
  );
  robotArmR.position.set(0.46, -0.46, 0);
  robotArmR.rotation.z = 0.18;
  robotGroup.add(robotArmR);

  // ─── LAYER F: 3D FLOATING STAR SPARKLES & AMBIENT PARTICLES ───────────────────
  const sparkles = [
    { mesh: createSparkleMesh(0.13, 0xffffff), pos: [-1.45, -1.68, 0.52], speed: 1.4 },
    { mesh: createSparkleMesh(0.16, 0x7896cc), pos: [-0.72, -1.18, 0.65], speed: 1.8 },
    { mesh: createSparkleMesh(0.12, 0xffffff), pos: [1.62, -0.58, 0.38], speed: 1.2 },
    { mesh: createSparkleMesh(0.11, 0x7896cc), pos: [-1.52, 0.92, 0.15], speed: 1.6 }
  ];
  sparkles.forEach((sp) => {
    sp.mesh.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
    heroRig.add(sp.mesh);
  });

  // 3D Starfield / Glowing Blue Dust Particles behind & around character
  const particleCount = isMobileViewport() ? 55 : 130;
  const pPositions = new Float32Array(particleCount * 3);
  const pColors = new Float32Array(particleCount * 3);
  const cBlue = new THREE.Color(0x7896cc);
  const cWhite = new THREE.Color(0xdbe8ff);

  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 9.5;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 7.2;
    pPositions[i * 3 + 2] = -3.8 + Math.random() * 5.0;

    const col = Math.random() > 0.3 ? cBlue : cWhite;
    pColors[i * 3] = col.r;
    pColors[i * 3 + 1] = col.g;
    pColors[i * 3 + 2] = col.b;
  }

  function createParticleSprite() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(120,150,204,0.85)');
    g.addColorStop(1, 'rgba(120,150,204,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 0.14,
    map: createParticleSprite(),
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const particleCloud = new THREE.Points(particleGeo, particleMat);
  worldRoot.add(particleCloud);

  // ── 6. RESPONSIVE SCALING & RESIZE HANDLING ──────────────────────────────────
  function applyResponsiveFraming() {
    const b = getBounds();
    width = b.width;
    height = b.height;

    const aspect = width / height;
    camera.aspect = aspect;

    // Auto-adjust FOV and stage scale so character fits crisply on Desktop, Tablet & Mobile
    if (aspect < 0.85) {
      camera.fov = 40;
      worldRoot.scale.setScalar(0.92);
    } else if (width <= 1024) {
      camera.fov = 37;
      worldRoot.scale.setScalar(0.98);
    } else {
      camera.fov = 33;
      worldRoot.scale.setScalar(1.06);
    }

    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileViewport() ? 1.5 : 2));
    renderer.setSize(width, height, false);
  }

  applyResponsiveFraming();

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => applyResponsiveFraming());
    ro.observe(heroRight);
  } else {
    window.addEventListener('resize', applyResponsiveFraming, { passive: true });
  }

  // ── 7. MOUSE & DRAG INTERACTION (Smooth Damped 3D Tilt & Eye Tracking) ───────
  const mouse = { targetX: 0, targetY: 0, x: 0, y: 0 };
  const drag = { active: false, startX: 0, startY: 0, targetRotY: 0, targetRotX: 0, rotY: 0, rotX: 0 };

  if (!isCoarsePointer) {
    heroSection.addEventListener(
      'mousemove',
      (e) => {
        const rect = heroSection.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        mouse.targetX = Math.max(-1, Math.min(1, nx));
        mouse.targetY = Math.max(-1, Math.min(1, ny));

        if (drag.active) {
          const dx = (e.clientX - drag.startX) / Math.max(rect.width, 300);
          const dy = (e.clientY - drag.startY) / Math.max(rect.height, 300);
          drag.targetRotY = Math.max(-0.55, Math.min(0.55, dx * 2.2));
          drag.targetRotX = Math.max(-0.28, Math.min(0.28, dy * 1.4));
        }
      },
      { passive: true }
    );

    canvas.addEventListener('mousedown', (e) => {
      drag.active = true;
      drag.startX = e.clientX;
      drag.startY = e.clientY;
    });

    window.addEventListener('mouseup', () => {
      drag.active = false;
      drag.targetRotY = 0;
      drag.targetRotX = 0;
    });

    heroSection.addEventListener(
      'mouseleave',
      () => {
        mouse.targetX = 0;
        mouse.targetY = 0;
        drag.active = false;
        drag.targetRotY = 0;
        drag.targetRotX = 0;
      },
      { passive: true }
    );
  }

  // ── 8. GSAP ENTRANCE & SCROLLTRIGGER CHOREOGRAPHY ────────────────────────────
  function initHeroAnimations() {
    if (!hasGSAP) return;
    const gsap = window.gsap;

    const entranceState = { posY: 0, posZ: 0, rotY: 0 };
    const scrollState = { posY: 0, posZ: 0, rotY: 0, rotX: 0, scale: 1 };

    function applyStageTransform() {
      scrollStage.position.y = entranceState.posY + scrollState.posY;
      scrollStage.position.z = entranceState.posZ + scrollState.posZ;
      scrollStage.rotation.y = entranceState.rotY + scrollState.rotY;
      scrollStage.rotation.x = scrollState.rotX;
      scrollStage.scale.setScalar(scrollState.scale);

      // Foreground robot shifts faster for rich 3D depth separation
      robotGroup.position.z = 0.88 + scrollState.posZ * 0.45;
    }

    // 1. Subtle entrance reveal synced cleanly after preloader begins clearing
    const runEntrance = () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        heroSection.querySelector('.hero-trust'),
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, clearProps: 'transform,opacity' }
      )
        .fromTo(
          heroSection.querySelector('.hero-h1'),
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, clearProps: 'transform,opacity' },
          '-=0.45'
        )
        .fromTo(
          heroSection.querySelector('.hero-sub'),
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, clearProps: 'transform,opacity' },
          '-=0.55'
        )
        .fromTo(
          heroSection.querySelectorAll('.hero-ctas .btn'),
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, clearProps: 'transform,opacity' },
          '-=0.5'
        );

      if (window.scrollY < 60) {
        gsap.fromTo(
          entranceState,
          { posY: -0.55, posZ: -1.2, rotY: -0.4 },
          {
            posY: 0,
            posZ: 0,
            rotY: 0,
            duration: 1.3,
            ease: 'power3.out',
            onUpdate: applyStageTransform
          }
        );
      }
    };

    const preloader = document.getElementById('px-preloader');
    if (preloader && !preloader.classList.contains('loaded')) {
      let triggered = false;
      const fire = () => {
        if (triggered) return;
        triggered = true;
        runEntrance();
      };
      const obs = new MutationObserver(() => {
        if (preloader.classList.contains('loaded')) {
          obs.disconnect();
          setTimeout(fire, 150);
        }
      });
      obs.observe(preloader, { attributes: true, attributeFilter: ['class'] });
      setTimeout(() => {
        obs.disconnect();
        fire();
      }, 1300);
    } else {
      runEntrance();
    }

    // 2. Periodic realistic blinking for Cubist Artist & Robot Companion
    const blinkLoop = () => {
      const blinkTl = gsap.timeline({
        onComplete: () => gsap.delayedCall(2.6 + Math.random() * 2.8, blinkLoop)
      });
      blinkTl
        .to([leftEye.lidGroup.scale, rightEye.lidGroup.scale], {
          y: 1.85,
          duration: 0.08,
          ease: 'power2.in'
        })
        .to([leftEye.lidGroup.scale, rightEye.lidGroup.scale], {
          y: 1.0,
          duration: 0.12,
          ease: 'power2.out'
        })
        .to(
          [robotEyeL.scale, robotEyeR.scale],
          { y: 0.12, duration: 0.07, ease: 'power2.in' },
          '+=0.35'
        )
        .to([robotEyeL.scale, robotEyeR.scale], {
          y: 1.0,
          duration: 0.1,
          ease: 'power2.out'
        });
    };
    gsap.delayedCall(1.8, blinkLoop);

    // 3. GSAP ScrollTrigger — Smooth 3D Character & Parallax Scroll Choreography
    if (hasScrollTrigger) {
      const stTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.15
        }
      });

      // Gradually zoom in slightly mid-scroll, rotate smoothly on Y, move upward & toward camera
      stTl
        .to(
          scrollState,
          {
            posY: 0.42,
            posZ: 0.65,
            rotY: 0.34,
            rotX: -0.08,
            scale: 1.07,
            duration: 0.5,
            ease: 'none',
            onUpdate: applyStageTransform
          },
          0
        )
        .to(
          scrollState,
          {
            posY: 1.15,
            posZ: 0.25,
            rotY: 0.58,
            rotX: -0.14,
            scale: 0.96,
            duration: 0.5,
            ease: 'none',
            onUpdate: applyStageTransform
          },
          0.5
        );

      // Multi-speed background blobs & particle parallax
      const blob1 = heroSection.querySelector('.blob-1');
      const blob2 = heroSection.querySelector('.blob-2');
      if (blob1) {
        gsap.to(blob1, {
          y: -90,
          scrollTrigger: { trigger: heroSection, start: 'top top', end: 'bottom top', scrub: 1.3 }
        });
      }
      if (blob2) {
        gsap.to(blob2, {
          y: -50,
          scrollTrigger: { trigger: heroSection, start: 'top top', end: 'bottom top', scrub: 1.6 }
        });
      }
      gsap.to(particleCloud.position, {
        y: 1.4,
        z: 0.8,
        scrollTrigger: { trigger: heroSection, start: 'top top', end: 'bottom top', scrub: 1.4 }
      });
    }
  }

  // ── 9. VISIBILITY / PERFORMANCE PAUSING + ANIMATION LOOP ─────────────────────
  let isHeroVisible = true;
  let isTabVisible = !document.hidden;
  let rafId = null;
  let hasSignaledReady = false;
  const clock = new THREE.Clock();

  if ('IntersectionObserver' in window) {
    const heroIO = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0].isIntersecting;
        updateLoopState();
      },
      { threshold: 0.02 }
    );
    heroIO.observe(heroSection);
  }

  document.addEventListener('visibilitychange', () => {
    isTabVisible = !document.hidden;
    if (isTabVisible) {
      clock.getDelta(); // avoid large delta jump
    }
    updateLoopState();
  });

  function updateLoopState() {
    const shouldRun = isHeroVisible && isTabVisible;
    if (shouldRun && !rafId) {
      rafId = requestAnimationFrame(animate);
    } else if (!shouldRun && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function animate() {
    if (!isHeroVisible || !isTabVisible) {
      rafId = null;
      return;
    }

    const t = clock.getElapsedTime();

    // Smooth mouse & drag damping
    mouse.x += (mouse.targetX - mouse.x) * 0.065;
    mouse.y += (mouse.targetY - mouse.y) * 0.065;
    drag.rotY += (drag.targetRotY - drag.rotY) * 0.08;
    drag.rotX += (drag.targetRotX - drag.rotX) * 0.08;

    // 1. Continuous floating & breathing animation on character rig
    const floatY = Math.sin(t * 1.15) * 0.11;
    const breathScale = 1 + Math.sin(t * 1.6) * 0.014;
    heroRig.position.y = floatY;
    heroRig.scale.setScalar(breathScale);
    heroRig.rotation.y = mouse.x * 0.22 + drag.rotY + Math.sin(t * 0.65) * 0.05;
    heroRig.rotation.x = -mouse.y * 0.14 + drag.rotX + Math.cos(t * 0.8) * 0.025;

    // 2. Layered parallax depth: head & eyes track mouse closer
    headGroup.rotation.y = mouse.x * 0.18;
    headGroup.rotation.x = -mouse.y * 0.12;
    leftEye.pupilPivot.position.set(mouse.x * 0.045, mouse.y * 0.035, 0);
    rightEye.pupilPivot.position.set(mouse.x * 0.045, mouse.y * 0.035, 0);

    // 3. Portal backdrop subtle inverse parallax
    portalGroup.position.x = -0.22 - mouse.x * 0.08;
    portalGroup.position.y = 0.05 - mouse.y * 0.06;

    // 4. Independent subtle robot float & curious head sway
    robotGroup.position.y = -1.52 + Math.sin(t * 1.7 + 1.1) * 0.085;
    robotGroup.position.x = 1.08 + mouse.x * 0.12;
    robotHeadGroup.rotation.y = mouse.x * 0.24 + Math.sin(t * 1.1) * 0.08;
    robotHeadGroup.rotation.z = Math.sin(t * 0.9 + 0.5) * 0.045;
    robotArmL.rotation.z = -0.18 + Math.sin(t * 1.8) * 0.08;
    robotArmR.rotation.z = 0.18 - Math.sin(t * 1.8) * 0.08;

    // 5. Hand & Paintbrush gentle motion
    armBrushGroup.rotation.z = Math.sin(t * 1.3 + 0.6) * 0.03;
    topHandGroup.position.y = 1.38 + Math.sin(t * 1.45 + 0.4) * 0.045;

    // 6. Hair strands micro sway
    hairStrands.forEach((strand, idx) => {
      strand.rotation.z = Math.sin(t * 1.6 + idx * 0.45) * 0.035;
    });

    // 7. Sparkles pulse & spin
    sparkles.forEach((sp, idx) => {
      sp.mesh.rotation.z = t * 0.6 * sp.speed + idx;
      const s = 0.85 + Math.sin(t * 2.4 * sp.speed + idx) * 0.22;
      sp.mesh.scale.setScalar(s);
    });

    // 8. Background starfield & volumetric glow mouse parallax
    particleCloud.rotation.y = mouse.x * 0.08 + t * 0.018;
    particleCloud.rotation.x = -mouse.y * 0.05;
    interactiveLight.position.x = 0.8 + mouse.x * 2.2;
    interactiveLight.position.y = 0.2 + mouse.y * 1.8;

    glowEl.style.transform = `translate(calc(-50% + ${mouse.x * 18}px), calc(-50% + ${-mouse.y * 14}px))`;

    renderer.render(scene, camera);

    if (!hasSignaledReady) {
      hasSignaledReady = true;
      heroRight.classList.add('is-3d-ready');
    }

    rafId = requestAnimationFrame(animate);
  }

  // Start rendering immediately so 3D scene is primed before preloader reveals
  animate();
  initHeroAnimations();
})();
