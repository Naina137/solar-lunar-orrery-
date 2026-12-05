/**
 * 3D Celestial Meshes, Full Solar System Hierarchy, Direction Vectors,
 * Asteroid Belt, Saturn Rings, Shadow Cones, and Raycasting Selector.
 */

window.CelestialEngine = (function () {
  let scene, camera, renderer, controls;

  // Balanced Educational vs Semi-Realistic Scale Settings
  const SCALE_EDUCATIONAL = {
    radii: {
      sun: 22,
      mercury: 2.2,
      venus: 4.2,
      earth: 5.0,
      moon: 1.65,
      mars: 3.2,
      jupiter: 11.5,
      saturn: 9.8,
      uranus: 6.4,
      neptune: 6.1
    },
    orbits: {
      mercury: 46,
      venus: 72,
      earth: 115,
      mars: 162,
      jupiter: 245,
      saturn: 335,
      uranus: 425,
      neptune: 505
    },
    moonOrbitRadius: 17.5
  };

  const SCALE_REALISTIC = {
    radii: {
      sun: 26,
      mercury: 1.3,
      venus: 2.8,
      earth: 3.1,
      moon: 0.9,
      mars: 1.9,
      jupiter: 8.5,
      saturn: 7.2,
      uranus: 4.5,
      neptune: 4.3
    },
    orbits: {
      mercury: 58,
      venus: 96,
      earth: 145,
      mars: 210,
      jupiter: 350,
      saturn: 495,
      uranus: 650,
      neptune: 800
    },
    moonOrbitRadius: 18
  };

  let currentScale = JSON.parse(JSON.stringify(SCALE_EDUCATIONAL));
  let isProportionalMode = false;

  // 3D Objects
  let sunGroup, sunMesh, sunCoronaSprite;
  const planetNodes = {}; // { id: { orbitGroup, tiltGroup, mesh, cloudsMesh, atmosphereMesh, orbitLine, dirArrow, axisLine, extra } }
  let moonOrbitGroup, moonMesh, moonOrbitLine, moonDirArrow;
  let earthShadowCone, moonShadowCone;
  let asteroidBeltPoints, eclipticGrid, compassGroup, selectionRing;
  let pointLight, ambientLight;

  const clickableMeshes = [];
  const raycaster = new THREE.Raycaster();
  let selectedBodyId = 'earth';

  const layers = {
    orbitLines: true,
    shadowCones: true,
    axialLines: true,
    clouds: true,
    eclipticGrid: true,
    directionVectors: true,
    planetLabels: true,
    compassRing: true
  };

  function init(container) {
    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.5,
      6500
    );
    camera.position.set(0, 175, 310);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxDistance = 2400;
    controls.minDistance = 8;

    buildStarfield();
    buildLighting();
    buildSun();
    buildAllPlanets();
    buildMoonSystem();
    buildAsteroidBelt();
    buildShadowCones();
    buildCompassAndGrid();
    buildSelectionRing();

    window.addEventListener('resize', () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });

    return { scene, camera, renderer, controls };
  }

  function buildStarfield() {
    const starGeo = new THREE.SphereGeometry(2800, 36, 36);
    const starTex = CelestialTextures.createStarfieldTexture();
    const starMat = new THREE.MeshBasicMaterial({ map: starTex, side: THREE.BackSide });
    scene.add(new THREE.Mesh(starGeo, starMat));
  }

  function buildLighting() {
    ambientLight = new THREE.AmbientLight(0x283552, 0.72);
    scene.add(ambientLight);

    pointLight = new THREE.PointLight(0xfff8e6, 2.35, 4000, 0.04);
    pointLight.position.set(0, 0, 0);
    pointLight.castShadow = true;
    pointLight.shadow.mapSize.width = 2048;
    pointLight.shadow.mapSize.height = 2048;
    pointLight.shadow.bias = -0.0001;
    scene.add(pointLight);
  }

  function buildSun() {
    sunGroup = new THREE.Group();
    const r = currentScale.radii.sun;

    const sunGeo = new THREE.SphereGeometry(r, 48, 48);
    const sunMat = new THREE.MeshBasicMaterial({ map: CelestialTextures.createSunTexture() });
    sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.userData.bodyId = 'sun';
    clickableMeshes.push(sunMesh);
    sunGroup.add(sunMesh);

    const coronaMat = new THREE.SpriteMaterial({
      map: CelestialTextures.createSunGlowTexture(),
      blending: THREE.AdditiveBlending,
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      depthWrite: false
    });
    sunCoronaSprite = new THREE.Sprite(coronaMat);
    sunCoronaSprite.scale.set(r * 4.3, r * 4.3, 1.0);
    sunGroup.add(sunCoronaSprite);

    // Sun Polar Axis
    const axisPts = [new THREE.Vector3(0, -r * 1.45, 0), new THREE.Vector3(0, r * 1.45, 0)];
    const axisLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(axisPts),
      new THREE.LineBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.55 })
    );
    sunGroup.add(axisLine);

    planetNodes.sun = { mesh: sunMesh, axisLine };
    scene.add(sunGroup);
  }

  function createOrbitLine(radius, colorHex, inclinationRad = 0, opacity = 0.42) {
    const pts = [];
    const segments = 144;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(theta) * radius, 0, -Math.sin(theta) * radius));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity });
    const line = new THREE.Line(geo, mat);
    line.rotation.x = inclinationRad;
    return line;
  }

  function createDirectionArrow(colorHex, length = 14) {
    const dir = new THREE.Vector3(0, 0, -1);
    const origin = new THREE.Vector3(0, 0, 0);
    return new THREE.ArrowHelper(dir, origin, length, colorHex, length * 0.34, length * 0.22);
  }

  function buildAllPlanets() {
    const catalog = CelestialPhysics.getBodyCatalog();
    const planetSpecs = [
      { id: 'mercury', texFn: CelestialTextures.createMercuryTexture, roughness: 0.9, orbitColor: 0xa8a29e },
      { id: 'venus',   texFn: CelestialTextures.createVenusTexture,   roughness: 0.75, orbitColor: 0xfbbf24 },
      { id: 'earth',   texFn: CelestialTextures.createEarthDayTexture, roughness: 0.62, orbitColor: 0x38bdf8 },
      { id: 'mars',    texFn: CelestialTextures.createMarsTexture,    roughness: 0.85, orbitColor: 0xf87171 },
      { id: 'jupiter', texFn: CelestialTextures.createJupiterTexture, roughness: 0.72, orbitColor: 0xfb923c },
      { id: 'saturn',  texFn: CelestialTextures.createSaturnTexture,  roughness: 0.72, orbitColor: 0xfde047 },
      { id: 'uranus',  texFn: CelestialTextures.createUranusTexture,  roughness: 0.65, orbitColor: 0x67e8f9 },
      { id: 'neptune', texFn: CelestialTextures.createNeptuneTexture, roughness: 0.65, orbitColor: 0x60a5fa }
    ];

    planetSpecs.forEach(spec => {
      const meta = catalog[spec.id];
      const r = currentScale.radii[spec.id];
      const orbitR = currentScale.orbits[spec.id];
      const incRad = (meta.inclinationDeg || 0) * (Math.PI / 180);

      const orbitGroup = new THREE.Group();
      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.z = meta.axialTiltDeg * (Math.PI / 180);
      orbitGroup.add(tiltGroup);

      const geo = new THREE.SphereGeometry(r, spec.id === 'earth' ? 48 : 36, spec.id === 'earth' ? 48 : 36);
      const mat = new THREE.MeshStandardMaterial({
        map: spec.texFn(),
        roughness: spec.roughness,
        metalness: 0.08
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.bodyId = spec.id;
      clickableMeshes.push(mesh);
      tiltGroup.add(mesh);

      // Axis Line
      const axisPts = [new THREE.Vector3(0, -r * 1.85, 0), new THREE.Vector3(0, r * 1.85, 0)];
      const axisColor = spec.id === 'venus' ? 0xf43f5e : (spec.id === 'uranus' ? 0x22d3ee : 0xef4444);
      const axisLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(axisPts),
        new THREE.LineBasicMaterial({ color: axisColor, transparent: true, opacity: 0.85 })
      );
      tiltGroup.add(axisLine);

      // Velocity / Orbital Direction Arrow
      const dirArrow = createDirectionArrow(spec.orbitColor, Math.max(10, r * 2.5));
      orbitGroup.add(dirArrow);

      // Orbit Ring
      const orbitLine = createOrbitLine(orbitR, spec.orbitColor, incRad, spec.id === 'earth' ? 0.55 : 0.34);
      scene.add(orbitLine);

      let cloudsMesh = null;
      let atmosphereMesh = null;
      let extra = {};

      // Earth Special Layers: Clouds + Rayleigh Atmosphere
      if (spec.id === 'earth') {
        cloudsMesh = new THREE.Mesh(
          new THREE.SphereGeometry(r * 1.022, 40, 40),
          new THREE.MeshStandardMaterial({
            map: CelestialTextures.createEarthCloudsTexture(),
            transparent: true,
            opacity: 0.78,
            roughness: 1.0
          })
        );
        tiltGroup.add(cloudsMesh);

        atmosphereMesh = new THREE.Mesh(
          new THREE.SphereGeometry(r * 1.065, 36, 36),
          new THREE.ShaderMaterial({
            uniforms: { glowColor: { value: new THREE.Color(0x55b3ff) } },
            vertexShader: `
              varying vec3 vNormal;
              void main() {
                vNormal = normalize(normalMatrix * normal);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `,
            fragmentShader: `
              varying vec3 vNormal;
              uniform vec3 glowColor;
              void main() {
                float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.2);
                gl_FragColor = vec4(glowColor, intensity * 0.52);
              }
            `,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide,
            transparent: true,
            depthWrite: false
          })
        );
        tiltGroup.add(atmosphereMesh);
      }

      // Saturn Rings
      if (spec.id === 'saturn') {
        const ringGeo = new THREE.RingGeometry(r * 1.32, r * 2.45, 72);
        // Map UVs radially so circular canvas texture maps cleanly
        const pos = ringGeo.attributes.position;
        const uv = ringGeo.attributes.uv;
        const v3 = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v3.fromBufferAttribute(pos, i);
          const u = (v3.x / (r * 2.45)) * 0.5 + 0.5;
          const v = (v3.y / (r * 2.45)) * 0.5 + 0.5;
          uv.setXY(i, u, v);
        }
        const ringMat = new THREE.MeshStandardMaterial({
          map: CelestialTextures.createSaturnRingTexture(),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.92,
          roughness: 0.8
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.receiveShadow = true;
        tiltGroup.add(ringMesh);
        extra.ringMesh = ringMesh;
      }

      // Uranus Faint Vertical Ring
      if (spec.id === 'uranus') {
        const uRingGeo = new THREE.RingGeometry(r * 1.45, r * 1.72, 64);
        const uRingMat = new THREE.MeshBasicMaterial({
          color: 0x99f6e4,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.25
        });
        const uRingMesh = new THREE.Mesh(uRingGeo, uRingMat);
        uRingMesh.rotation.x = Math.PI / 2;
        tiltGroup.add(uRingMesh);
        extra.ringMesh = uRingMesh;
      }

      // Jupiter Galilean Moonlets (Io & Europa visual companions)
      if (spec.id === 'jupiter') {
        const io = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.8 })
        );
        const europa = new THREE.Mesh(
          new THREE.SphereGeometry(0.85, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
        );
        orbitGroup.add(io);
        orbitGroup.add(europa);
        extra.io = io;
        extra.europa = europa;
      }

      scene.add(orbitGroup);

      planetNodes[spec.id] = {
        orbitGroup,
        tiltGroup,
        mesh,
        cloudsMesh,
        atmosphereMesh,
        orbitLine,
        dirArrow,
        axisLine,
        extra
      };
    });
  }

  function buildMoonSystem() {
    const earthNode = planetNodes.earth;
    moonOrbitGroup = new THREE.Group();
    earthNode.orbitGroup.add(moonOrbitGroup);

    const moonGeo = new THREE.SphereGeometry(currentScale.radii.moon, 36, 36);
    const moonMat = new THREE.MeshStandardMaterial({
      map: CelestialTextures.createMoonTexture(),
      roughness: 0.9,
      metalness: 0.05
    });
    moonMesh = new THREE.Mesh(moonGeo, moonMat);
    moonMesh.castShadow = true;
    moonMesh.receiveShadow = true;
    moonMesh.userData.bodyId = 'moon';
    clickableMeshes.push(moonMesh);
    moonOrbitGroup.add(moonMesh);

    moonOrbitLine = createOrbitLine(
      currentScale.moonOrbitRadius,
      0xfacc15,
      CelestialPhysics.CONSTANTS.MOON_INCLINATION,
      0.7
    );
    moonOrbitGroup.add(moonOrbitLine);

    moonDirArrow = createDirectionArrow(0xfacc15, 7.5);
    moonOrbitGroup.add(moonDirArrow);

    planetNodes.moon = { mesh: moonMesh, orbitLine: moonOrbitLine, dirArrow: moonDirArrow };
  }

  function buildAsteroidBelt() {
    const count = 1600;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 192 + Math.random() * 28; // Between Mars (162) and Jupiter (245)
      const y = (Math.random() - 0.5) * 8;
      positions[i * 3] = Math.cos(angle) * dist;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = -Math.sin(angle) * dist;

      const shade = 0.45 + Math.random() * 0.4;
      colors[i * 3] = shade;
      colors[i * 3 + 1] = shade * 0.92;
      colors[i * 3 + 2] = shade * 0.85;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 1.4,
      vertexColors: true,
      transparent: true,
      opacity: 0.78
    });

    asteroidBeltPoints = new THREE.Points(geo, mat);
    scene.add(asteroidBeltPoints);
  }

  function buildShadowCones() {
    const earthNode = planetNodes.earth;
    const coneLen = 58;
    const earthConeGeo = new THREE.ConeGeometry(currentScale.radii.earth * 1.05, coneLen, 24, 1, true);
    earthConeGeo.rotateX(-Math.PI / 2);
    earthConeGeo.translate(0, 0, coneLen / 2);

    earthShadowCone = new THREE.Mesh(
      earthConeGeo,
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    earthNode.orbitGroup.add(earthShadowCone);

    const moonConeLen = 28;
    const moonConeGeo = new THREE.ConeGeometry(currentScale.radii.moon * 0.95, moonConeLen, 20, 1, true);
    moonConeGeo.rotateX(-Math.PI / 2);
    moonConeGeo.translate(0, 0, moonConeLen / 2);

    moonShadowCone = new THREE.Mesh(
      moonConeGeo,
      new THREE.MeshBasicMaterial({
        color: 0x0b0f1d,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    moonOrbitGroup.add(moonShadowCone);
  }

  function buildCompassAndGrid() {
    eclipticGrid = new THREE.GridHelper(1100, 44, 0x1e3a5f, 0x0d1a2e);
    eclipticGrid.position.y = -0.5;
    scene.add(eclipticGrid);

    // Outer Ecliptic Cardinal Compass Ring (at R = 540)
    compassGroup = new THREE.Group();
    const ringR = 545;
    compassGroup.add(createOrbitLine(ringR, 0x38bdf8, 0, 0.25));

    const markers = [
      { angle: 0, text: '0° E (+X Vernal)', color: '#38bdf8' },
      { angle: Math.PI / 2, text: '90° N (-Z)', color: '#34d399' },
      { angle: Math.PI, text: '180° W (-X)', color: '#38bdf8' },
      { angle: (3 * Math.PI) / 2, text: '270° S (+Z)', color: '#fbbf24' }
    ];

    markers.forEach(m => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 64;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'rgba(10, 16, 31, 0.8)';
      ctx.strokeStyle = m.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(8, 8, 240, 48, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m.text, 128, 33);

      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(c),
        transparent: true,
        depthWrite: false
      }));
      sprite.position.set(Math.cos(m.angle) * ringR, 6, -Math.sin(m.angle) * ringR);
      sprite.scale.set(48, 12, 1);
      compassGroup.add(sprite);
    });

    scene.add(compassGroup);
  }

  function buildSelectionRing() {
    const geo = new THREE.RingGeometry(1.52, 1.62, 64);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });
    selectionRing = new THREE.Mesh(geo, mat);
    selectionRing.rotation.x = Math.PI / 2;
    scene.add(selectionRing);
  }

  function update(state) {
    // 1. Sun
    sunMesh.rotation.y = state.sun.rotation;
    const pulse = 1.0 + Math.sin(Date.now() * 0.0025) * 0.045;
    const sunR = currentScale.radii.sun;
    sunCoronaSprite.scale.set(sunR * 4.3 * pulse, sunR * 4.3 * pulse, 1.0);

    // 2. Asteroid Belt slow prograde rotation
    if (asteroidBeltPoints) {
      asteroidBeltPoints.rotation.y = CelestialPhysics.getSimDays() * 0.0012;
    }

    // 3. All Planets
    const planetKeys = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
    planetKeys.forEach(key => {
      const pState = state[key];
      const node = planetNodes[key];
      if (!pState || !node) return;

      node.orbitGroup.position.set(pState.x, pState.y, pState.z);
      node.mesh.rotation.y = pState.rotation;

      if (key === 'earth' && node.cloudsMesh) {
        node.cloudsMesh.rotation.y = pState.rotation * 1.06;
      }

      // Galilean moons around Jupiter
      if (key === 'jupiter' && node.extra.io) {
        const t = CelestialPhysics.getSimDays();
        const ioAngle = (t / 1.77) * Math.PI * 2;
        const euAngle = (t / 3.55) * Math.PI * 2;
        const rBase = currentScale.radii.jupiter;
        node.extra.io.position.set(Math.cos(ioAngle) * rBase * 1.55, 0, -Math.sin(ioAngle) * rBase * 1.55);
        node.extra.europa.position.set(Math.cos(euAngle) * rBase * 2.05, 0, -Math.sin(euAngle) * rBase * 2.05);
      }

      // Direction Vector Arrow pointing along instantaneous velocity
      const vDir = new THREE.Vector3(pState.vx, pState.vy, pState.vz).normalize();
      node.dirArrow.setDirection(vDir);
      node.dirArrow.position.copy(vDir.clone().multiplyScalar(pState.radius * 1.35));
    });

    // 4. Moon
    moonMesh.position.set(state.moon.relX, state.moon.relY, state.moon.relZ);
    moonMesh.rotation.y = state.moon.rotation;

    const mDir = new THREE.Vector3(state.moon.vx, state.moon.vy, state.moon.vz).normalize();
    moonDirArrow.setDirection(mDir);
    moonDirArrow.position.set(
      state.moon.relX + mDir.x * state.moon.radius * 1.4,
      state.moon.relY + mDir.y * state.moon.radius * 1.4,
      state.moon.relZ + mDir.z * state.moon.radius * 1.4
    );

    // 5. Shadow Cones
    const earthPos = new THREE.Vector3(state.earth.x, state.earth.y, state.earth.z);
    earthShadowCone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), earthPos.clone().normalize());

    const moonPos = new THREE.Vector3(state.moon.x, state.moon.y, state.moon.z);
    moonShadowCone.position.set(state.moon.relX, state.moon.relY, state.moon.relZ);
    moonShadowCone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), moonPos.clone().normalize());

    // Blood Moon Eclipse Tint
    if (state.eclipse.type === 'TOTAL_LUNAR') {
      moonMesh.material.color.setHex(0xb83a22);
      moonMesh.material.emissive.setHex(0x3d0d05);
    } else if (state.eclipse.type === 'PARTIAL_LUNAR') {
      moonMesh.material.color.setHex(0xc48574);
      moonMesh.material.emissive.setHex(0x100502);
    } else {
      moonMesh.material.color.setHex(0xffffff);
      moonMesh.material.emissive.setHex(0x000000);
    }

    // 6. Target Selection Halo Ring
    const targetState = state[selectedBodyId] || state.earth;
    if (targetState && selectionRing) {
      const ringMultiplier = selectedBodyId === 'saturn' ? 1.72 : 1.0;
      selectionRing.position.set(targetState.x, targetState.y - targetState.radius * 0.65, targetState.z);
      const pulseScale = targetState.radius * ringMultiplier * (1.0 + Math.sin(Date.now() * 0.006) * 0.04);
      selectionRing.scale.setScalar(pulseScale);
      selectionRing.rotation.z += 0.015;
    }
  }

  function setSelectedBody(bodyId) {
    selectedBodyId = bodyId;
  }

  function getSelectedBody() {
    return selectedBodyId;
  }

  // Raycast click in 3D space to identify & select any planet, Moon, or Sun
  function pickBody(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    if (hits.length > 0) {
      return hits[0].object.userData.bodyId || null;
    }
    return null;
  }

  // Project 3D celestial positions to 2D screen coordinates for floating HUD labels
  function getProjectedLabels(state) {
    const width = renderer.domElement.clientWidth;
    const height = renderer.domElement.clientHeight;
    const ids = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
    const result = [];
    const v = new THREE.Vector3();

    ids.forEach(id => {
      const bodyState = state[id];
      if (!bodyState) return;
      v.set(bodyState.x, bodyState.y + bodyState.radius * 1.45, bodyState.z);
      v.project(camera);

      // Check if in front of camera
      const visible = v.z < 1 && v.z > -1;
      const x = (v.x * 0.5 + 0.5) * width;
      const y = (-(v.y * 0.5) + 0.5) * height;
      result.push({ id, x, y, visible });
    });

    return result;
  }

  function setLayerVisibility(layerName, visible) {
    if (!layers.hasOwnProperty(layerName)) return;
    layers[layerName] = visible;

    const planetKeys = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
    switch (layerName) {
      case 'orbitLines':
        planetKeys.forEach(k => { if (planetNodes[k]?.orbitLine) planetNodes[k].orbitLine.visible = visible; });
        moonOrbitLine.visible = visible;
        break;
      case 'shadowCones':
        earthShadowCone.visible = visible;
        moonShadowCone.visible = visible;
        break;
      case 'axialLines':
        planetKeys.forEach(k => { if (planetNodes[k]?.axisLine) planetNodes[k].axisLine.visible = visible; });
        if (planetNodes.sun?.axisLine) planetNodes.sun.axisLine.visible = visible;
        break;
      case 'clouds':
        if (planetNodes.earth?.cloudsMesh) planetNodes.earth.cloudsMesh.visible = visible;
        if (planetNodes.earth?.atmosphereMesh) planetNodes.earth.atmosphereMesh.visible = visible;
        break;
      case 'eclipticGrid':
        eclipticGrid.visible = visible;
        break;
      case 'directionVectors':
        planetKeys.forEach(k => { if (planetNodes[k]?.dirArrow) planetNodes[k].dirArrow.visible = visible; });
        moonDirArrow.visible = visible;
        break;
      case 'compassRing':
        compassGroup.visible = visible;
        break;
    }
  }

  function getLayerVisibility(layerName) {
    return layers[layerName];
  }

  function getCurrentScale() {
    return currentScale;
  }

  function toggleProportionalScale() {
    isProportionalMode = !isProportionalMode;
    const target = isProportionalMode ? SCALE_REALISTIC : SCALE_EDUCATIONAL;
    currentScale = JSON.parse(JSON.stringify(target));

    const base = SCALE_EDUCATIONAL;
    const keys = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
    keys.forEach(k => {
      const node = planetNodes[k];
      if (!node) return;
      const ratio = currentScale.radii[k] / base.radii[k];
      node.mesh.scale.setScalar(ratio);
      if (node.cloudsMesh) node.cloudsMesh.scale.setScalar(ratio);
      if (node.atmosphereMesh) node.atmosphereMesh.scale.setScalar(ratio);
      if (node.extra?.ringMesh) node.extra.ringMesh.scale.setScalar(ratio);
      if (node.orbitLine) {
        const orbitRatio = currentScale.orbits[k] / base.orbits[k];
        node.orbitLine.scale.setScalar(orbitRatio);
      }
    });

    const moonRatio = currentScale.radii.moon / base.radii.moon;
    moonMesh.scale.setScalar(moonRatio);

    return isProportionalMode;
  }

  return {
    init,
    update,
    setLayerVisibility,
    getLayerVisibility,
    getCurrentScale,
    toggleProportionalScale,
    setSelectedBody,
    getSelectedBody,
    pickBody,
    getProjectedLabels,
    getObjects: () => ({
      scene,
      camera,
      renderer,
      controls,
      sunGroup,
      earthOrbitGroup: planetNodes.earth.orbitGroup,
      moonMesh
    })
  };
})();
