/**
 * Main Application Controller
 * Coordinates 3D render loop, planet raycasting & identification, floating labels,
 * live direction radar, motion-synced audio, camera tracking, and HUD updates.
 */

window.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('canvas-container');
  const { scene, camera, renderer, controls } = CelestialEngine.init(container);

  const CAMERA_MODES = {
    FREE: 'free',
    SUN: 'sun',
    TARGET: 'target',
    MOON: 'moon',
    EARTH_SURFACE: 'earth_surface',
    ECLIPSE: 'eclipse'
  };

  let activeCameraMode = CAMERA_MODES.FREE;
  let selectedBodyId = 'earth';
  let lastEclipseType = 'NONE';
  let showLabels = true;
  const clock = new THREE.Clock();

  const targetCamPos = new THREE.Vector3();
  const targetLookAt = new THREE.Vector3();

  const ui = {
    labelsLayer: document.getElementById('planet-labels-layer'),
    dateDisplay: document.getElementById('date-display'),
    phaseName: document.getElementById('phase-name'),
    phasePercent: document.getElementById('phase-percent'),
    phaseProgress: document.getElementById('phase-progress-bar'),
    eclipseBanner: document.getElementById('eclipse-banner'),
    eclipseText: document.getElementById('eclipse-text'),
    speedSlider: document.getElementById('speed-slider'),
    speedLabel: document.getElementById('speed-label'),
    btnPlayPause: document.getElementById('btn-play-pause'),
    btnStepBack: document.getElementById('btn-step-back'),
    btnStepForward: document.getElementById('btn-step-forward'),
    btnSound: document.getElementById('btn-sound'),
    btnVoice: document.getElementById('btn-voice'),
    btnScale: document.getElementById('btn-scale'),
    btnInfo: document.getElementById('btn-info'),
    btnFullscreen: document.getElementById('btn-fullscreen'),
    infoModal: document.getElementById('info-modal'),
    modalClose: document.getElementById('modal-close'),
    cameraButtons: document.querySelectorAll('.cam-btn'),
    planetChips: document.querySelectorAll('.planet-chip'),
    presetButtons: document.querySelectorAll('.preset-btn'),
    layerToggles: document.querySelectorAll('.layer-toggle'),
    // Inspector elements
    inspIcon: document.getElementById('insp-icon'),
    inspName: document.getElementById('insp-name'),
    inspType: document.getElementById('insp-type'),
    inspMotionDir: document.getElementById('insp-motion-dir'),
    inspOrbitDir: document.getElementById('insp-orbit-dir'),
    inspSpinDir: document.getElementById('insp-spin-dir'),
    inspSpeed: document.getElementById('insp-speed'),
    inspDistTilt: document.getElementById('insp-dist-tilt'),
    inspMoons: document.getElementById('insp-moons'),
    inspFact: document.getElementById('insp-fact'),
    camHeading: document.getElementById('cam-heading'),
    radarCanvas: document.getElementById('radar-canvas'),
    audioVizCanvas: document.getElementById('audio-viz-canvas')
  };

  const radarCtx = ui.radarCanvas.getContext('2d');
  const vizCtx = ui.audioVizCanvas.getContext('2d');

  // Build floating label DOM nodes once
  const labelElements = {};
  const catalog = CelestialPhysics.getBodyCatalog();
  Object.keys(catalog).forEach(id => {
    const meta = catalog[id];
    const el = document.createElement('div');
    el.className = 'planet-label' + (id === selectedBodyId ? ' selected' : '');
    el.innerHTML = `<span>${meta.icon}</span><span>${meta.shortName}</span><span class="planet-label-dir" id="lbl-dir-${id}"></span>`;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      selectCelestialBody(id, true);
    });
    ui.labelsLayer.appendChild(el);
    labelElements[id] = el;
  });

  function selectCelestialBody(bodyId, switchFollowCam = false) {
    if (!catalog[bodyId]) return;
    selectedBodyId = bodyId;
    CelestialEngine.setSelectedBody(bodyId);

    ui.planetChips.forEach(c => {
      c.classList.toggle('active', c.dataset.body === bodyId);
    });
    Object.keys(labelElements).forEach(id => {
      labelElements[id].classList.toggle('selected', id === bodyId);
    });

    const meta = catalog[bodyId];
    const voiceSummary = `${meta.name}, ${meta.type}. ${meta.orbitDirection}. Axial spin: ${meta.spinDirection}.`;
    SpaceAudio.playPlanetSelectSound(meta.audioFreq, voiceSummary);

    if (switchFollowCam) {
      const targetBtn = document.querySelector('[data-cam="target"]');
      if (targetBtn) {
        ui.cameraButtons.forEach(b => b.classList.remove('active'));
        targetBtn.classList.add('active');
        activeCameraMode = CAMERA_MODES.TARGET;
        controls.enabled = false;
      }
    }
  }

  // 1. Core Render Loop
  function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    CelestialPhysics.update(delta);
    const scaleSettings = CelestialEngine.getCurrentScale();
    const state = CelestialPhysics.calculatePositions(scaleSettings);

    CelestialEngine.update(state);
    updateCamera(state, delta);

    if (activeCameraMode === CAMERA_MODES.FREE) {
      controls.update();
    }

    // Sync Audio Engine with current motion speed & selected planet frequency
    const targetFreq = catalog[selectedBodyId]?.audioFreq || 136.1;
    SpaceAudio.syncWithMotion(CelestialPhysics.getSpeed(), CelestialPhysics.getPaused(), targetFreq);

    updateHUD(state);
    updateFloatingLabels(state);
    drawRadar(state, scaleSettings);
    drawAudioVisualizer();

    renderer.render(scene, camera);
  }

  // 2. Camera Modes Logic
  function updateCamera(state, delta) {
    const earthPos = new THREE.Vector3(state.earth.x, state.earth.y, state.earth.z);
    const moonPos = new THREE.Vector3(state.moon.x, state.moon.y, state.moon.z);
    const sunPos = new THREE.Vector3(0, 0, 0);
    const lerpSpeed = Math.min(delta * 4.5, 0.16);

    switch (activeCameraMode) {
      case CAMERA_MODES.FREE:
        break;

      case CAMERA_MODES.SUN:
        targetCamPos.set(0, 20, 52);
        targetLookAt.copy(earthPos);
        camera.position.lerp(targetCamPos, lerpSpeed);
        controls.target.lerp(targetLookAt, lerpSpeed);
        camera.lookAt(controls.target);
        break;

      case CAMERA_MODES.TARGET: {
        const body = state[selectedBodyId] || state.earth;
        const bodyPos = new THREE.Vector3(body.x, body.y, body.z);
        const dist = Math.max(15, body.radius * (selectedBodyId === 'saturn' ? 5.2 : 4.2));
        // Compute sunlit vector (from body toward Sun, rotated ~38 deg sideways + elevated)
        let toSun = sunPos.clone().sub(bodyPos);
        if (toSun.lengthSq() < 0.01) toSun.set(0.6, 0, 0.8);
        toSun.normalize();
        toSun.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.65);
        const offset = toSun.multiplyScalar(dist).add(new THREE.Vector3(0, dist * 0.36, 0));
        targetCamPos.copy(bodyPos).add(offset);
        targetLookAt.copy(bodyPos);

        camera.position.lerp(targetCamPos, lerpSpeed);
        controls.target.lerp(targetLookAt, lerpSpeed);
        camera.lookAt(controls.target);
        break;
      }

      case CAMERA_MODES.MOON: {
        const toEarth = earthPos.clone().sub(moonPos).normalize();
        const moonBehind = moonPos.clone().sub(toEarth.clone().multiplyScalar(6.5)).add(new THREE.Vector3(0, 2.2, 0));
        camera.position.lerp(moonBehind, lerpSpeed);
        controls.target.lerp(earthPos, lerpSpeed);
        camera.lookAt(controls.target);
        break;
      }

      case CAMERA_MODES.EARTH_SURFACE: {
        const surfacePos = earthPos.clone().add(new THREE.Vector3(0, state.earth.radius * 1.08, 0));
        camera.position.lerp(surfacePos, lerpSpeed);
        const skyTarget = sunPos.clone().add(moonPos).multiplyScalar(0.5);
        controls.target.lerp(skyTarget, lerpSpeed);
        camera.lookAt(controls.target);
        break;
      }

      case CAMERA_MODES.ECLIPSE: {
        const axisVector = earthPos.clone().sub(sunPos).normalize();
        const camPos = earthPos.clone().add(axisVector.clone().multiplyScalar(40)).add(new THREE.Vector3(0, 5, 0));
        camera.position.lerp(camPos, lerpSpeed);
        controls.target.lerp(earthPos, lerpSpeed);
        camera.lookAt(controls.target);
        break;
      }
    }
  }

  // 3. Update Telemetry & Planet Identifier Inspector
  function updateHUD(state) {
    const date = CelestialPhysics.getCurrentDate();
    const dateStr = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
    ui.dateDisplay.textContent = `${dateStr} • ${timeStr} UTC`;

    // Lunar Phase
    ui.phaseName.textContent = state.phase.name;
    const illumPercent = Math.round(state.phase.illumination);
    ui.phasePercent.textContent = `${illumPercent}%`;
    ui.phaseProgress.style.width = `${illumPercent}%`;

    // Selected Body Inspector
    const meta = catalog[selectedBodyId];
    const bodyState = state[selectedBodyId];
    if (meta && bodyState) {
      ui.inspIcon.textContent = meta.icon;
      ui.inspName.textContent = meta.name;
      ui.inspType.textContent = meta.type;
      ui.inspMotionDir.textContent = selectedBodyId === 'sun'
        ? 'Galactic Core'
        : `${bodyState.compass.deg.toFixed(1)}° ${bodyState.compass.cardinal}`;
      ui.inspOrbitDir.textContent = meta.orbitDirection;
      ui.inspSpinDir.textContent = meta.spinDirection;
      ui.inspSpinDir.style.color = meta.rotationPeriodDays < 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)';
      ui.inspSpeed.textContent = meta.orbitalSpeedKmS > 0 ? `${meta.orbitalSpeedKmS} km/s` : 'Core Stationary';
      ui.inspDistTilt.textContent = `${meta.distanceAU} • ${meta.axialTiltDeg}°`;
      ui.inspMoons.textContent = `${meta.moonsCount} • ${meta.diameterKm}`;
      ui.inspFact.textContent = meta.fact;
    }

    // Camera Heading Readout
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    let camDeg = (Math.atan2(-camDir.z, camDir.x) * 180) / Math.PI;
    if (camDeg < 0) camDeg += 360;
    const cardinals = ['E', 'NE', 'N', 'NW', 'W', 'SW', 'S', 'SE'];
    const camCard = cardinals[Math.round(camDeg / 45) % 8];
    ui.camHeading.textContent = `CAM: ${Math.round(camDeg)}° ${camCard}`;

    // Eclipse Alert
    if (state.eclipse.type !== 'NONE') {
      ui.eclipseBanner.classList.remove('hidden');
      ui.eclipseBanner.className = `eclipse-banner active ${state.eclipse.type.toLowerCase()}`;
      ui.eclipseText.textContent = state.eclipse.description;
      if (lastEclipseType === 'NONE') {
        SpaceAudio.playEclipseChime(state.eclipse.type);
      }
    } else {
      ui.eclipseBanner.className = 'eclipse-banner hidden';
    }
    lastEclipseType = state.eclipse.type;
  }

  // 4. Floating 3D-Projected Planet Labels
  function updateFloatingLabels(state) {
    if (!showLabels) {
      ui.labelsLayer.style.display = 'none';
      return;
    }
    ui.labelsLayer.style.display = 'block';

    const projected = CelestialEngine.getProjectedLabels(state);
    const minX = window.innerWidth > 920 ? 260 : 20;
    const maxX = window.innerWidth > 920 ? window.innerWidth - 280 : window.innerWidth - 20;
    const minY = 74;
    const maxY = window.innerHeight - 98;

    projected.forEach(item => {
      const el = labelElements[item.id];
      if (!el) return;
      if (!item.visible || item.x < minX || item.y < minY || item.x > maxX || item.y > maxY) {
        el.style.display = 'none';
        return;
      }
      el.style.display = 'flex';
      el.style.left = `${item.x.toFixed(1)}px`;
      el.style.top = `${item.y.toFixed(1)}px`;

      const dirSpan = document.getElementById(`lbl-dir-${item.id}`);
      if (dirSpan && state[item.id]) {
        dirSpan.textContent = item.id === 'sun' ? '' : state[item.id].compass.cardinal.split(' ')[0];
      }
    });
  }

  // 5. Top-Down Solar System Direction Radar & Camera Cone
  function drawRadar(state, scaleSettings) {
    const w = ui.radarCanvas.width;
    const h = ui.radarCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.min(cx, cy) - 14;
    const maxOrbit = scaleSettings.orbits.neptune;

    radarCtx.clearRect(0, 0, w, h);

    // Compass Crosshairs
    radarCtx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    radarCtx.lineWidth = 1;
    radarCtx.beginPath();
    radarCtx.moveTo(cx, 6); radarCtx.lineTo(cx, h - 6);
    radarCtx.moveTo(6, cy); radarCtx.lineTo(w - 6, cy);
    radarCtx.stroke();

    // Cardinal Labels (N = -Z, S = +Z, E = +X, W = -X)
    radarCtx.fillStyle = 'rgba(148, 163, 184, 0.75)';
    radarCtx.font = 'bold 9px monospace';
    radarCtx.textAlign = 'center';
    radarCtx.fillText('N (-Z)', cx, 11);
    radarCtx.fillText('S (+Z)', cx, h - 4);
    radarCtx.fillText('W', 11, cy + 3);
    radarCtx.fillText('E', w - 11, cy + 3);

    // Orbit Rings & Planet Dots (logarithmic/compressed mapping so inner planets remain visible)
    const keys = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
    keys.forEach((k, idx) => {
      const rNorm = (idx + 1) / keys.length;
      const rPx = 10 + rNorm * (maxR - 10);

      radarCtx.beginPath();
      radarCtx.arc(cx, cy, rPx, 0, Math.PI * 2);
      radarCtx.strokeStyle = k === selectedBodyId ? 'rgba(56, 189, 248, 0.45)' : 'rgba(148, 163, 184, 0.14)';
      radarCtx.stroke();

      const pState = state[k];
      if (!pState) return;
      const angle = Math.atan2(pState.z, pState.x); // +Z down, +X right -> matches canvas Y down!
      const px = cx + Math.cos(angle) * rPx;
      const py = cy + Math.sin(angle) * rPx;

      radarCtx.beginPath();
      radarCtx.arc(px, py, k === selectedBodyId ? 4 : 2.6, 0, Math.PI * 2);
      radarCtx.fillStyle = catalog[k].color;
      radarCtx.fill();

      if (k === selectedBodyId) {
        radarCtx.beginPath();
        radarCtx.arc(px, py, 7, 0, Math.PI * 2);
        radarCtx.strokeStyle = '#38bdf8';
        radarCtx.lineWidth = 1.2;
        radarCtx.stroke();
      }
    });

    // Sun Center
    radarCtx.beginPath();
    radarCtx.arc(cx, cy, 4.2, 0, Math.PI * 2);
    radarCtx.fillStyle = '#facc15';
    radarCtx.fill();

    // Camera Viewing Direction Wedge from Center
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const camAngle = Math.atan2(camDir.z, camDir.x);
    radarCtx.save();
    radarCtx.translate(cx, cy);
    radarCtx.rotate(camAngle);
    radarCtx.beginPath();
    radarCtx.moveTo(0, 0);
    radarCtx.arc(0, 0, 26, -0.35, 0.35);
    radarCtx.closePath();
    radarCtx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    radarCtx.fill();
    radarCtx.restore();
  }

  // 6. Audio + Motion Spectrum Visualizer
  function drawAudioVisualizer() {
    const w = ui.audioVizCanvas.width;
    const h = ui.audioVizCanvas.height;
    const bars = SpaceAudio.getVisualizerBars(CelestialPhysics.getSpeed(), CelestialPhysics.getPaused());
    const barW = w / bars.length;

    vizCtx.clearRect(0, 0, w, h);
    bars.forEach((val, idx) => {
      const barH = Math.max(2, val * (h - 2));
      const hue = 195 + idx * 4;
      vizCtx.fillStyle = SpaceAudio.getIsMuted()
        ? `hsla(${hue}, 70%, 55%, 0.45)`
        : `hsla(${hue}, 90%, 62%, 0.95)`;
      vizCtx.fillRect(idx * barW + 1, h - barH, barW - 2, barH);
    });
  }

  // 7. User Interactions & Raycasting
  function setupEvents() {
    // 3D Click-to-Identify Raycasting (only trigger if not dragging camera)
    let pointerDownPos = { x: 0, y: 0 };
    renderer.domElement.addEventListener('pointerdown', (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    renderer.domElement.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist < 6) {
        const hitId = CelestialEngine.pickBody(e.clientX, e.clientY);
        if (hitId) {
          selectCelestialBody(hitId, false);
        }
      }
    });

    // Planet Selector Chips
    ui.planetChips.forEach(chip => {
      chip.addEventListener('click', () => {
        SpaceAudio.playUiClick();
        selectCelestialBody(chip.dataset.body, true);
      });
    });

    // Play / Pause
    ui.btnPlayPause.addEventListener('click', () => {
      SpaceAudio.playUiClick();
      const paused = !CelestialPhysics.getPaused();
      CelestialPhysics.setPaused(paused);
      ui.btnPlayPause.innerHTML = paused ? '<span>▶ Play</span>' : '<span>⏸ Pause</span>';
      ui.btnPlayPause.classList.toggle('active', !paused);
    });

    // Speed Slider
    ui.speedSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      const multiplier = val >= 1 ? Math.pow(val, 1.8) : val;
      CelestialPhysics.setSpeed(multiplier);
      ui.speedLabel.textContent = `${multiplier.toFixed(1)}x`;
    });

    ui.btnStepBack.addEventListener('click', () => {
      SpaceAudio.playUiClick();
      CelestialPhysics.setSimDays(CelestialPhysics.getSimDays() - 1);
    });
    ui.btnStepForward.addEventListener('click', () => {
      SpaceAudio.playUiClick();
      CelestialPhysics.setSimDays(CelestialPhysics.getSimDays() + 1);
    });

    // Camera Mode Buttons
    ui.cameraButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        SpaceAudio.playUiClick();
        ui.cameraButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCameraMode = btn.dataset.cam;
        controls.enabled = (activeCameraMode === CAMERA_MODES.FREE);
      });
    });

    // Event Presets
    ui.presetButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        SpaceAudio.playUiClick();
        const eventType = btn.dataset.event;
        CelestialPhysics.jumpToEvent(eventType);
        if (eventType === 'solar-eclipse' || eventType === 'lunar-eclipse') {
          selectCelestialBody('earth', false);
          document.querySelector('[data-cam="eclipse"]')?.click();
        }
      });
    });

    // Layer Checkboxes
    ui.layerToggles.forEach(toggle => {
      toggle.addEventListener('change', (e) => {
        SpaceAudio.playUiClick();
        const layer = e.target.dataset.layer;
        if (layer === 'planetLabels') {
          showLabels = e.target.checked;
        } else {
          CelestialEngine.setLayerVisibility(layer, e.target.checked);
        }
      });
    });

    // Scale Toggle
    ui.btnScale.addEventListener('click', () => {
      SpaceAudio.playUiClick();
      const isRealistic = CelestialEngine.toggleProportionalScale();
      ui.btnScale.textContent = isRealistic ? '📏 Scale: Semi-True' : '📏 Scale: Visual Edu';
      ui.btnScale.classList.toggle('active', isRealistic);
    });

    // Audio & Voice Toggles
    ui.btnSound.addEventListener('click', () => {
      const active = SpaceAudio.toggleMute();
      ui.btnSound.textContent = active ? '🔊 Audio: On' : '🔇 Audio: Muted';
      ui.btnSound.classList.toggle('active', active);
    });

    ui.btnVoice.addEventListener('click', () => {
      SpaceAudio.playUiClick();
      const active = SpaceAudio.toggleVoice();
      ui.btnVoice.textContent = active ? '🎙️ Voice: On' : '🎙️ Voice: Off';
      ui.btnVoice.classList.toggle('active', active);
    });

    // Modal Guide
    ui.btnInfo.addEventListener('click', () => {
      SpaceAudio.playUiClick();
      ui.infoModal.classList.remove('hidden');
    });
    ui.modalClose.addEventListener('click', () => {
      SpaceAudio.playUiClick();
      ui.infoModal.classList.add('hidden');
    });

    // Fullscreen
    ui.btnFullscreen.addEventListener('click', () => {
      SpaceAudio.playUiClick();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;

      switch (e.code) {
        case 'Space': e.preventDefault(); ui.btnPlayPause.click(); break;
        case 'ArrowRight': ui.btnStepForward.click(); break;
        case 'ArrowLeft': ui.btnStepBack.click(); break;
        case 'Digit1': document.querySelector('[data-cam="free"]')?.click(); break;
        case 'Digit2': document.querySelector('[data-cam="sun"]')?.click(); break;
        case 'Digit3': document.querySelector('[data-cam="target"]')?.click(); break;
        case 'Digit4': document.querySelector('[data-cam="moon"]')?.click(); break;
        case 'Digit5': document.querySelector('[data-cam="earth_surface"]')?.click(); break;
        case 'Digit6': document.querySelector('[data-cam="eclipse"]')?.click(); break;
        case 'KeyE': document.querySelector('[data-event="solar-eclipse"]')?.click(); break;
        case 'KeyL': document.querySelector('[data-event="lunar-eclipse"]')?.click(); break;
        case 'KeyM': ui.btnSound.click(); break;
        case 'KeyV': ui.btnVoice.click(); break;
        case 'KeyH': document.getElementById('hud-container').classList.toggle('hidden-hud'); break;
      }
    });
  }

  setupEvents();
  animate();
});
