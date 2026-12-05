/**
 * High-Resolution Procedural Celestial Texture Generator
 * Creates photorealistic procedural textures for the Sun, all 8 planets,
 * Saturn/Uranus rings, the Moon, and deep-space starfield using HTML5 Canvas.
 */

window.CelestialTextures = (function () {
  // Helper: deterministic pseudo-random generator for crisp repeatable planet features
  function mulberry32(a) {
    return function () {
      let t = a += 0x6D2B79F5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 1. Photorealistic Sun Surface Texture
  function createSunTexture(width = 1024, height = 512) {
    const rand = mulberry32(101);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#fff4cc');
    grad.addColorStop(0.5, '#ffaa00');
    grad.addColorStop(1, '#ff5500');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 4200; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = rand() * 8 + 2;
      const isSunspot = rand() < 0.014;

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);

      if (isSunspot) {
        ctx.fillStyle = 'rgba(70, 22, 0, 0.72)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(20, 5, 0, 0.9)';
        ctx.fill();
      } else {
        const heat = rand();
        ctx.fillStyle = heat > 0.6
          ? 'rgba(255, 255, 220, 0.28)'
          : 'rgba(255, 110, 0, 0.22)';
        ctx.fill();
      }
    }

    ctx.lineWidth = 1.6;
    for (let i = 0; i < 35; i++) {
      ctx.beginPath();
      let sx = rand() * width;
      let sy = rand() * height;
      ctx.moveTo(sx, sy);
      for (let j = 0; j < 5; j++) {
        sx += (rand() - 0.5) * 85;
        sy += (rand() - 0.5) * 40;
        ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = 'rgba(255, 245, 190, 0.38)';
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  // 2. Mercury Texture (Heavily Cratered Silicate Gray)
  function createMercuryTexture(width = 1024, height = 512) {
    const rand = mulberry32(202);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#8b8884';
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 12000; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const shade = Math.floor((rand() - 0.5) * 45);
      ctx.fillStyle = `rgb(${135 + shade}, ${132 + shade}, ${128 + shade})`;
      ctx.fillRect(x, y, 3, 2);
    }

    for (let i = 0; i < 420; i++) {
      const cx = rand() * width;
      const cy = rand() * height;
      const r = rand() * 14 + 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(65, 62, 60, 0.45)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(205, 200, 195, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  // 3. Venus Texture (Dense Swirling Sulfuric Acid Clouds)
  function createVenusTexture(width = 1024, height = 512) {
    const rand = mulberry32(303);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#c89b54');
    grad.addColorStop(0.25, '#e8c47a');
    grad.addColorStop(0.5, '#f2d99b');
    grad.addColorStop(0.75, '#d9aa62');
    grad.addColorStop(1, '#b88743');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 160; i++) {
      const y = rand() * height;
      const bandH = rand() * 18 + 6;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 236, 185, 0.16)' : 'rgba(155, 102, 35, 0.14)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= width; x += 64) {
        ctx.lineTo(x, y + Math.sin(x * 0.012 + i) * 14);
      }
      ctx.lineTo(width, y + bandH);
      ctx.lineTo(0, y + bandH);
      ctx.closePath();
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  // 4. High-Fidelity Earth Daytime Texture
  function createEarthDayTexture(width = 2048, height = 1024) {
    const rand = mulberry32(404);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
    oceanGrad.addColorStop(0, '#123663');
    oceanGrad.addColorStop(0.3, '#0d2b54');
    oceanGrad.addColorStop(0.5, '#072046');
    oceanGrad.addColorStop(0.7, '#0d2b54');
    oceanGrad.addColorStop(1, '#123663');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, width, height);

    const continents = [
      { x: 0.22, y: 0.30, rx: 0.12, ry: 0.14, color: '#3f6e34', desert: '#8c7b48' },
      { x: 0.31, y: 0.65, rx: 0.08, ry: 0.18, color: '#2b5d26', desert: '#666138' },
      { x: 0.65, y: 0.32, rx: 0.22, ry: 0.16, color: '#3d6832', desert: '#9a8549' },
      { x: 0.53, y: 0.55, rx: 0.11, ry: 0.20, color: '#49662a', desert: '#b59a57' },
      { x: 0.83, y: 0.70, rx: 0.07, ry: 0.08, color: '#885c2c', desert: '#a66a33' },
      { x: 0.38, y: 0.16, rx: 0.05, ry: 0.07, color: '#e8f0f8', desert: '#d5e2ec' },
      { x: 0.50, y: 0.94, rx: 0.48, ry: 0.08, color: '#ffffff', desert: '#f0f5fa' },
      { x: 0.50, y: 0.05, rx: 0.45, ry: 0.06, color: '#ffffff', desert: '#eef6fc' }
    ];

    continents.forEach(cont => {
      const cx = cont.x * width;
      const cy = cont.y * height;
      const rx = cont.rx * width;
      const ry = cont.ry * height;

      ctx.beginPath();
      const points = 36;
      for (let p = 0; p <= points; p++) {
        const angle = (p / points) * Math.PI * 2;
        const noise = 0.75 + Math.sin(angle * 7 + cont.x * 10) * 0.15 +
                             Math.cos(angle * 13 + cont.y * 10) * 0.1;
        const px = cx + Math.cos(angle) * rx * noise;
        const py = cy + Math.sin(angle) * ry * noise;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      ctx.strokeStyle = '#2b7ea6';
      ctx.lineWidth = 14;
      ctx.stroke();

      ctx.fillStyle = cont.color;
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.5, ry * 0.4, 0.2, 0, Math.PI * 2);
      ctx.fillStyle = cont.desert;
      ctx.fill();
    });

    for (let i = 0; i < 1500; i++) {
      const x = rand() * width;
      const y = rand() * height;
      if (y < height * 0.1 || y > height * 0.9) continue;
      const p = ctx.getImageData(x, y, 1, 1).data;
      if (p[1] > p[2] && p[0] > 40) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(30,50,20,0.4)' : 'rgba(180,160,110,0.3)';
        ctx.fillRect(x, y, rand() * 8 + 2, rand() * 6 + 2);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // 5. Earth Atmospheric Clouds Texture
  function createEarthCloudsTexture(width = 2048, height = 1024) {
    const rand = mulberry32(405);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);

    for (let band = 0; band < 12; band++) {
      const cy = (band / 12) * height + (rand() - 0.5) * 50;
      const cloudClusters = Math.floor(rand() * 15 + 10);

      for (let c = 0; c < cloudClusters; c++) {
        const cx = rand() * width;
        const clusterSize = rand() * 60 + 20;

        for (let puff = 0; puff < 16; puff++) {
          const px = cx + (rand() - 0.5) * clusterSize * 2.5;
          const py = cy + (rand() - 0.5) * clusterSize * 0.8;
          const r = rand() * 25 + 10;

          const grad = ctx.createRadialGradient(px, py, 2, px, py, r);
          grad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
          grad.addColorStop(0.5, 'rgba(240, 245, 255, 0.25)');
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // 6. Moon Texture
  function createMoonTexture(width = 1024, height = 512) {
    const rand = mulberry32(505);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#9fa2a6';
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 18000; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const shade = rand() > 0.5 ? 20 : -20;
      ctx.fillStyle = `rgba(${150 + shade}, ${150 + shade}, ${150 + shade}, 0.16)`;
      ctx.fillRect(x, y, 2, 2);
    }

    const maria = [
      { x: 0.35, y: 0.40, rx: 0.12, ry: 0.18, darkness: 0.38 },
      { x: 0.45, y: 0.30, rx: 0.09, ry: 0.10, darkness: 0.35 },
      { x: 0.56, y: 0.33, rx: 0.07, ry: 0.08, darkness: 0.34 },
      { x: 0.60, y: 0.44, rx: 0.08, ry: 0.08, darkness: 0.36 },
      { x: 0.72, y: 0.38, rx: 0.05, ry: 0.06, darkness: 0.33 },
      { x: 0.43, y: 0.62, rx: 0.07, ry: 0.08, darkness: 0.37 }
    ];

    maria.forEach(m => {
      const cx = m.x * width;
      const cy = m.y * height;
      const rx = m.rx * width;
      const ry = m.ry * height;

      ctx.beginPath();
      const points = 24;
      for (let p = 0; p <= points; p++) {
        const angle = (p / points) * Math.PI * 2;
        const dist = 0.85 + Math.sin(angle * 5) * 0.15;
        const px = cx + Math.cos(angle) * rx * dist;
        const py = cy + Math.sin(angle) * ry * dist;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(48, 50, 54, ${m.darkness})`;
      ctx.fill();
    });

    for (let i = 0; i < 380; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = rand() * 6 + 1.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(70, 72, 75, 0.4)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(220, 225, 230, 0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  // 7. Mars Texture (Rusty Iron Oxide + Dark Basalt + Polar Ice Caps)
  function createMarsTexture(width = 1024, height = 512) {
    const rand = mulberry32(606);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#f3f6fa');
    grad.addColorStop(0.08, '#c25732');
    grad.addColorStop(0.5, '#d46b3e');
    grad.addColorStop(0.92, '#b84f2b');
    grad.addColorStop(1, '#f3f6fa');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 18; i++) {
      const cx = rand() * width;
      const cy = height * (0.2 + rand() * 0.6);
      const rx = rand() * 90 + 30;
      const ry = rand() * 55 + 20;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(92, 36, 20, 0.35)';
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(70, 25, 15, 0.6)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(width * 0.35, height * 0.54);
    ctx.quadraticCurveTo(width * 0.45, height * 0.57, width * 0.58, height * 0.52);
    ctx.stroke();

    for (let i = 0; i < 200; i++) {
      const x = rand() * width;
      const y = height * 0.12 + rand() * height * 0.76;
      ctx.beginPath();
      ctx.arc(x, y, rand() * 5 + 1.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(110, 42, 24, 0.35)';
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  // 8. Jupiter Texture (Banded Gas Storms + Great Red Spot)
  function createJupiterTexture(width = 1024, height = 512) {
    const rand = mulberry32(707);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const bands = [
      { stop: 0.00, color: '#8f7d6a' },
      { stop: 0.12, color: '#d8c3a5' },
      { stop: 0.22, color: '#b57b52' },
      { stop: 0.34, color: '#ebdecb' },
      { stop: 0.44, color: '#c48356' },
      { stop: 0.52, color: '#f3e7d3' },
      { stop: 0.62, color: '#a86743' },
      { stop: 0.74, color: '#e3d0b5' },
      { stop: 0.86, color: '#9c785c' },
      { stop: 1.00, color: '#786858' }
    ];

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    bands.forEach(b => grad.addColorStop(b.stop, b.color));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 85; i++) {
      const y = rand() * height;
      ctx.strokeStyle = rand() > 0.5 ? 'rgba(255, 244, 225, 0.24)' : 'rgba(130, 72, 38, 0.22)';
      ctx.lineWidth = rand() * 6 + 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= width; x += 32) {
        ctx.lineTo(x, y + Math.sin(x * 0.02 + i * 0.7) * 5);
      }
      ctx.stroke();
    }

    const grsX = width * 0.62;
    const grsY = height * 0.63;
    ctx.save();
    ctx.translate(grsX, grsY);
    ctx.scale(1.5, 0.9);
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#c84a2d';
    ctx.fill();
    ctx.strokeStyle = '#f2ceb0';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  // 9. Saturn Texture & Ring Texture
  function createSaturnTexture(width = 1024, height = 512) {
    const rand = mulberry32(808);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#9e9278');
    grad.addColorStop(0.2, '#e8d7ae');
    grad.addColorStop(0.4, '#d2bd8e');
    grad.addColorStop(0.55, '#f2e3bc');
    grad.addColorStop(0.75, '#cbb382');
    grad.addColorStop(1, '#94866b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 45; i++) {
      const y = rand() * height;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 248, 220, 0.14)' : 'rgba(140, 120, 82, 0.14)';
      ctx.fillRect(0, y, width, rand() * 8 + 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  function createSaturnRingTexture(size = 512) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const c = size / 2;

    ctx.clearRect(0, 0, size, size);

    const ringBands = [
      { rIn: 0.44, rOut: 0.52, color: 'rgba(180, 165, 140, 0.25)' },
      { rIn: 0.52, rOut: 0.72, color: 'rgba(235, 218, 182, 0.88)' },
      { rIn: 0.72, rOut: 0.76, color: 'rgba(20, 20, 25, 0.05)' },
      { rIn: 0.76, rOut: 0.94, color: 'rgba(215, 198, 166, 0.72)' },
      { rIn: 0.96, rOut: 0.98, color: 'rgba(220, 208, 185, 0.45)' }
    ];

    ringBands.forEach(b => {
      const steps = 12;
      for (let s = 0; s < steps; s++) {
        const r = c * (b.rIn + (b.rOut - b.rIn) * (s / steps));
        const w = c * ((b.rOut - b.rIn) / steps) + 1;
        ctx.beginPath();
        ctx.arc(c, c, r, 0, Math.PI * 2);
        ctx.strokeStyle = b.color;
        ctx.lineWidth = w;
        ctx.stroke();
      }
    });

    return new THREE.CanvasTexture(canvas);
  }

  // 10. Uranus Texture
  function createUranusTexture(width = 512, height = 256) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#8fe3eb');
    grad.addColorStop(0.5, '#6cd4df');
    grad.addColorStop(1, '#58bec9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(220, 255, 255, 0.14)';
    ctx.fillRect(0, height * 0.25, width, height * 0.12);
    ctx.fillRect(0, height * 0.65, width, height * 0.1);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  // 11. Neptune Texture
  function createNeptuneTexture(width = 512, height = 256) {
    const rand = mulberry32(909);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#2a4cb8');
    grad.addColorStop(0.5, '#3b66e6');
    grad.addColorStop(1, '#1e3994');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 24; i++) {
      const y = rand() * height;
      ctx.fillStyle = rand() > 0.7 ? 'rgba(180, 220, 255, 0.35)' : 'rgba(20, 40, 120, 0.3)';
      ctx.fillRect(rand() * width * 0.5, y, rand() * width * 0.6, rand() * 6 + 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  // 12. Deep Space Starfield Skybox
  function createStarfieldTexture(size = 2048) {
    const rand = mulberry32(1001);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#020309';
    ctx.fillRect(0, 0, size, size);

    const nebulaGrad = ctx.createLinearGradient(0, 0, size, size);
    nebulaGrad.addColorStop(0, 'rgba(15, 25, 60, 0)');
    nebulaGrad.addColorStop(0.35, 'rgba(40, 30, 80, 0.14)');
    nebulaGrad.addColorStop(0.5, 'rgba(28, 68, 110, 0.22)');
    nebulaGrad.addColorStop(0.65, 'rgba(65, 30, 88, 0.16)');
    nebulaGrad.addColorStop(1, 'rgba(15, 25, 60, 0)');
    ctx.fillStyle = nebulaGrad;
    ctx.fillRect(0, 0, size, size);

    const starColors = ['#ffffff', '#b8d5ff', '#fff4cc', '#ffd8a8', '#ffb8b8'];

    for (let i = 0; i < 4800; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const brightness = rand();
      const color = starColors[Math.floor(rand() * starColors.length)];

      ctx.beginPath();
      if (brightness > 0.985) {
        const r = rand() * 2 + 1.8;
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y);
        ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 6);
        ctx.stroke();
      } else if (brightness > 0.8) {
        ctx.arc(x, y, rand() * 1.2 + 0.8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      } else {
        ctx.arc(x, y, rand() * 0.7 + 0.3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 210, 230, ${rand() * 0.6 + 0.2})`;
        ctx.fill();
      }
    }

    return new THREE.CanvasTexture(canvas);
  }

  // 13. Sun Corona Glow Sprite Texture
  function createSunGlowTexture(size = 512) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const center = size / 2;

    const grad = ctx.createRadialGradient(center, center, 0, center, center, center);
    grad.addColorStop(0, 'rgba(255, 255, 240, 1.0)');
    grad.addColorStop(0.15, 'rgba(255, 215, 100, 0.88)');
    grad.addColorStop(0.35, 'rgba(255, 130, 20, 0.45)');
    grad.addColorStop(0.65, 'rgba(255, 60, 0, 0.14)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    return new THREE.CanvasTexture(canvas);
  }

  return {
    createSunTexture,
    createMercuryTexture,
    createVenusTexture,
    createEarthDayTexture,
    createEarthCloudsTexture,
    createMoonTexture,
    createMarsTexture,
    createJupiterTexture,
    createSaturnTexture,
    createSaturnRingTexture,
    createUranusTexture,
    createNeptuneTexture,
    createStarfieldTexture,
    createSunGlowTexture
  };
})();
