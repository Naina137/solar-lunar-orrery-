/**
 * Astronomy Physics Engine & Full Solar-Lunar Celestial Mechanics
 * Calculates accurate orbital periods, axial tilts, retrograde spin (Venus),
 * sideways roll (Uranus), lunar orbital inclination (5.145°), tidal locking,
 * lunar phases, velocity direction vectors, and real-time eclipse detection.
 */

window.CelestialPhysics = (function () {
  const CONSTANTS = {
    EARTH_ORBIT_PERIOD: 365.25636,
    EARTH_ROTATION_PERIOD: 1.0,
    MOON_ORBIT_PERIOD: 27.32166,
    MOON_SYNODIC_PERIOD: 29.53059,
    SUN_ROTATION_PERIOD: 25.05,
    EARTH_AXIAL_TILT: 23.439 * (Math.PI / 180),
    MOON_INCLINATION: 5.145 * (Math.PI / 180),
    MOON_NODAL_PRECESION: 6798
  };

  // Complete Catalog of Celestial Bodies (Real Astronomical Telemetry + Simulation Params)
  const BODIES = {
    sun: {
      id: 'sun',
      name: 'Sun (Sol)',
      shortName: 'Sun',
      icon: '☀️',
      type: 'G-Type Main-Sequence Star',
      color: '#ffaa00',
      orbitPeriodDays: 0,
      rotationPeriodDays: 25.05,
      axialTiltDeg: 7.25,
      spinDirection: 'Prograde ↺ (CCW)',
      orbitDirection: 'Galactic Center (~230 km/s)',
      distanceAU: '0.00 AU (System Core)',
      orbitalSpeedKmS: 0,
      diameterKm: '1,392,700 km',
      moonsCount: '8 Planets',
      audioFreq: 110.0, // A2
      fact: 'Contains 99.86% of the entire Solar System mass; surface plasma churns at 5,778 K.'
    },
    mercury: {
      id: 'mercury',
      name: 'Mercury',
      shortName: 'Mercury',
      icon: '☿️',
      type: 'Terrestrial Planet',
      color: '#a8a29e',
      orbitPeriodDays: 87.97,
      rotationPeriodDays: 58.65,
      axialTiltDeg: 0.03,
      inclinationDeg: 7.0,
      startPhase: 0.8,
      spinDirection: 'Prograde ↺ (3:2 Resonance)',
      orbitDirection: 'Prograde ↺ (CCW)',
      distanceAU: '0.39 AU',
      orbitalSpeedKmS: 47.36,
      diameterKm: '4,879 km',
      moonsCount: '0',
      audioFreq: 293.66, // D4
      fact: 'Fastest planet in the Solar System, orbiting the Sun in just 88 Earth days.'
    },
    venus: {
      id: 'venus',
      name: 'Venus',
      shortName: 'Venus',
      icon: '♀️',
      type: 'Terrestrial Planet',
      color: '#eab308',
      orbitPeriodDays: 224.70,
      rotationPeriodDays: -243.02, // Negative = Retrograde Spin!
      axialTiltDeg: 177.36,
      inclinationDeg: 3.39,
      startPhase: 2.3,
      spinDirection: 'RETROGRADE ↻ (Clockwise!)',
      orbitDirection: 'Prograde ↺ (CCW)',
      distanceAU: '0.72 AU',
      orbitalSpeedKmS: 35.02,
      diameterKm: '12,104 km',
      moonsCount: '0',
      audioFreq: 220.0, // A3
      fact: 'Spins backwards (retrograde) so the Sun rises in the West and sets in the East!'
    },
    earth: {
      id: 'earth',
      name: 'Earth',
      shortName: 'Earth',
      icon: '🌍',
      type: 'Terrestrial Planet',
      color: '#38bdf8',
      orbitPeriodDays: 365.256,
      rotationPeriodDays: 1.0,
      axialTiltDeg: 23.44,
      inclinationDeg: 0.0,
      startPhase: 0.0,
      spinDirection: 'Prograde ↺ (23.44° Tilt)',
      orbitDirection: 'Prograde ↺ (CCW)',
      distanceAU: '1.00 AU',
      orbitalSpeedKmS: 29.78,
      diameterKm: '12,742 km',
      moonsCount: '1 (Moon)',
      audioFreq: 136.1, // Om / Earth-Year harmonic
      fact: 'Its 23.44° axial tilt toward Polaris creates our four seasons as it orbits the Sun.'
    },
    moon: {
      id: 'moon',
      name: 'Moon (Luna)',
      shortName: 'Moon',
      icon: '🌕',
      type: 'Natural Satellite',
      color: '#e2e8f0',
      orbitPeriodDays: 27.322,
      rotationPeriodDays: 27.322,
      axialTiltDeg: 6.68,
      inclinationDeg: 5.145,
      spinDirection: 'Tidally Locked 1:1',
      orbitDirection: 'Prograde ↺ (5.145° Inclined)',
      distanceAU: '384,400 km from Earth',
      orbitalSpeedKmS: 1.02,
      diameterKm: '3,474 km',
      moonsCount: 'Satellite of Earth',
      audioFreq: 210.42, // Synodic Moon tone
      fact: 'Its 5.145° tilted orbit explains why solar and lunar eclipses only happen at orbital nodes.'
    },
    mars: {
      id: 'mars',
      name: 'Mars',
      shortName: 'Mars',
      icon: '♂️',
      type: 'Terrestrial Planet',
      color: '#ef4444',
      orbitPeriodDays: 686.98,
      rotationPeriodDays: 1.026,
      axialTiltDeg: 25.19,
      inclinationDeg: 1.85,
      startPhase: 4.1,
      spinDirection: 'Prograde ↺ (25.19° Tilt)',
      orbitDirection: 'Prograde ↺ (CCW)',
      distanceAU: '1.52 AU',
      orbitalSpeedKmS: 24.07,
      diameterKm: '6,779 km',
      moonsCount: '2 (Phobos, Deimos)',
      audioFreq: 144.72, // Mars harmonic
      fact: 'Home to Olympus Mons, the tallest volcano in the Solar System (21.9 km high).'
    },
    jupiter: {
      id: 'jupiter',
      name: 'Jupiter',
      shortName: 'Jupiter',
      icon: '♃',
      type: 'Gas Giant',
      color: '#f59e0b',
      orbitPeriodDays: 4332.59,
      rotationPeriodDays: 0.413, // Fastest spin (~10 hrs)
      axialTiltDeg: 3.13,
      inclinationDeg: 1.31,
      startPhase: 1.15,
      spinDirection: 'Prograde ↺ (Fastest: 9.9h)',
      orbitDirection: 'Prograde ↺ (CCW)',
      distanceAU: '5.20 AU',
      orbitalSpeedKmS: 13.07,
      diameterKm: '139,820 km',
      moonsCount: '95 Confirmed',
      audioFreq: 183.58, // Jupiter harmonic
      fact: 'Spins once every 9.9 hours and hosts the Great Red Spot, a storm wider than Earth.'
    },
    saturn: {
      id: 'saturn',
      name: 'Saturn',
      shortName: 'Saturn',
      icon: '🪐',
      type: 'Gas Giant',
      color: '#fde047',
      orbitPeriodDays: 10759.22,
      rotationPeriodDays: 0.444,
      axialTiltDeg: 26.73,
      inclinationDeg: 2.49,
      startPhase: 5.2,
      spinDirection: 'Prograde ↺ (26.73° Tilt)',
      orbitDirection: 'Prograde ↺ (CCW)',
      distanceAU: '9.58 AU',
      orbitalSpeedKmS: 9.68,
      diameterKm: '116,460 km',
      moonsCount: '146 Confirmed',
      audioFreq: 147.85, // Saturn harmonic
      fact: 'Surrounded by an expansive icy ring system spanning 282,000 km yet only ~10 m thick.'
    },
    uranus: {
      id: 'uranus',
      name: 'Uranus',
      shortName: 'Uranus',
      icon: '♅',
      type: 'Ice Giant',
      color: '#67e8f9',
      orbitPeriodDays: 30688.5,
      rotationPeriodDays: -0.718, // Retrograde sideways roll
      axialTiltDeg: 97.77,
      inclinationDeg: 0.77,
      startPhase: 3.35,
      spinDirection: 'SIDEWAYS ROLL ↻ (97.77° Tilt)',
      orbitDirection: 'Prograde ↺ (CCW)',
      distanceAU: '19.22 AU',
      orbitalSpeedKmS: 6.80,
      diameterKm: '50,724 km',
      moonsCount: '28 Confirmed',
      audioFreq: 207.36, // Uranus harmonic
      fact: 'Tilted 97.77° on its side, causing it to essentially roll along its orbital path.'
    },
    neptune: {
      id: 'neptune',
      name: 'Neptune',
      shortName: 'Neptune',
      icon: '♆',
      type: 'Ice Giant',
      color: '#60a5fa',
      orbitPeriodDays: 60182.0,
      rotationPeriodDays: 0.671,
      axialTiltDeg: 28.32,
      inclinationDeg: 1.77,
      startPhase: 0.35,
      spinDirection: 'Prograde ↺ (28.32° Tilt)',
      orbitDirection: 'Prograde ↺ (CCW)',
      distanceAU: '30.05 AU',
      orbitalSpeedKmS: 5.43,
      diameterKm: '49,244 km',
      moonsCount: '16 Confirmed',
      audioFreq: 211.44, // Neptune harmonic
      fact: 'Driven by supersonic winds exceeding 2,100 km/h—the fastest winds in the Solar System.'
    }
  };

  let simDays = 0;
  let speedMultiplier = 1.0;
  let isPaused = false;
  const epochDate = new Date(2026, 5, 21, 12, 0, 0);

  function setPaused(val) { isPaused = val; }
  function getPaused() { return isPaused; }
  function setSpeed(mult) { speedMultiplier = mult; }
  function getSpeed() { return speedMultiplier; }
  function getSimDays() { return simDays; }
  function setSimDays(days) { simDays = days; }
  function getBodyCatalog() { return BODIES; }

  function update(deltaSeconds) {
    if (isPaused) return;
    simDays += deltaSeconds * speedMultiplier;
  }

  function getCurrentDate() {
    return new Date(epochDate.getTime() + simDays * 86400000);
  }

  // Convert XZ velocity vector into 0-360° Cosmic Compass Bearing + Cardinal Name
  function vectorToCompass(vx, vz) {
    // 0° = +X (Vernal Equinox / East), 90° = -Z (North / 12 o'clock), 180° = -X (West), 270° = +Z (South)
    let deg = (Math.atan2(-vz, vx) * 180) / Math.PI;
    if (deg < 0) deg += 360;
    const dirs = ['E (+X)', 'NE', 'N (-Z)', 'NW', 'W (-X)', 'SW', 'S (+Z)', 'SE'];
    const idx = Math.round(deg / 45) % 8;
    return {
      deg: deg,
      cardinal: dirs[idx]
    };
  }

  /**
   * Calculate orbital positions, velocities, compass bearings, and eclipse state
   */
  function calculatePositions(scaleSettings) {
    const sunRotationAngle = (simDays / CONSTANTS.SUN_ROTATION_PERIOD) * Math.PI * 2;

    // Helper for standard planet orbit around Sun (Prograde CCW: x = cos, z = -sin)
    function computePlanetState(key, orbitRadius) {
      const meta = BODIES[key];
      const orbitAngle = (meta.startPhase || 0) + (simDays / meta.orbitPeriodDays) * Math.PI * 2;
      const inc = (meta.inclinationDeg || 0) * (Math.PI / 180);

      const x = Math.cos(orbitAngle) * orbitRadius;
      const zFlat = -Math.sin(orbitAngle) * orbitRadius;
      const y = Math.sin(orbitAngle) * orbitRadius * Math.sin(inc);
      const z = zFlat * Math.cos(inc);

      // Instantaneous tangent velocity unit vector (derivative of cos, -sin)
      const vx = -Math.sin(orbitAngle);
      const vz = -Math.cos(orbitAngle) * Math.cos(inc);
      const vy = Math.cos(orbitAngle) * Math.sin(inc);
      const vLen = Math.hypot(vx, vy, vz) || 1;

      const rotationAngle = (simDays / meta.rotationPeriodDays) * Math.PI * 2;
      const compass = vectorToCompass(vx, vz);

      return {
        id: key,
        x, y, z,
        vx: vx / vLen,
        vy: vy / vLen,
        vz: vz / vLen,
        orbitAngle,
        rotation: rotationAngle,
        axialTilt: meta.axialTiltDeg * (Math.PI / 180),
        inclination: inc,
        orbitRadius,
        compass,
        radius: scaleSettings.radii[key]
      };
    }

    const mercury = computePlanetState('mercury', scaleSettings.orbits.mercury);
    const venus = computePlanetState('venus', scaleSettings.orbits.venus);
    const earth = computePlanetState('earth', scaleSettings.orbits.earth);
    const mars = computePlanetState('mars', scaleSettings.orbits.mars);
    const jupiter = computePlanetState('jupiter', scaleSettings.orbits.jupiter);
    const saturn = computePlanetState('saturn', scaleSettings.orbits.saturn);
    const uranus = computePlanetState('uranus', scaleSettings.orbits.uranus);
    const neptune = computePlanetState('neptune', scaleSettings.orbits.neptune);

    // Moon around Earth (5.145 deg inclined, nodal precession, tidally locked)
    const moonOrbitRadius = scaleSettings.moonOrbitRadius;
    const nodeAngle = -(simDays / CONSTANTS.MOON_NODAL_PRECESION) * Math.PI * 2;
    const moonOrbitAngle = (simDays / CONSTANTS.MOON_ORBIT_PERIOD) * Math.PI * 2;

    const mx0 = Math.cos(moonOrbitAngle) * moonOrbitRadius;
    const mz0 = -Math.sin(moonOrbitAngle) * moonOrbitRadius;

    const cosInc = Math.cos(CONSTANTS.MOON_INCLINATION);
    const sinInc = Math.sin(CONSTANTS.MOON_INCLINATION);
    const cosNode = Math.cos(nodeAngle);
    const sinNode = Math.sin(nodeAngle);

    const xNode = mx0 * cosNode - mz0 * sinNode;
    const zNode = mx0 * sinNode + mz0 * cosNode;

    const moonRelX = xNode;
    const moonRelY = -zNode * sinInc;
    const moonRelZ = zNode * cosInc;

    const moonX = earth.x + moonRelX;
    const moonY = earth.y + moonRelY;
    const moonZ = earth.z + moonRelZ;

    // Moon tangent velocity around Earth
    const mvx0 = -Math.sin(moonOrbitAngle);
    const mvz0 = -Math.cos(moonOrbitAngle);
    const mvxNode = mvx0 * cosNode - mvz0 * sinNode;
    const mvzNode = mvx0 * sinNode + mvz0 * cosNode;
    const moonVx = mvxNode;
    const moonVy = -mvzNode * sinInc;
    const moonVz = mvzNode * cosInc;
    const moonCompass = vectorToCompass(moonVx, moonVz);

    // Tidally locked rotation facing Earth
    const moonRotationAngle = Math.atan2(-moonRelZ, moonRelX) + Math.PI;

    // Lunar Phases & Eclipse Geometry
    const sunToEarth = new THREE.Vector3(earth.x, earth.y, earth.z).normalize();
    const earthToMoon = new THREE.Vector3(moonRelX, moonRelY, moonRelZ).normalize();
    const dotSE_EM = sunToEarth.dot(earthToMoon);
    const illumination = 0.5 * (1 - dotSE_EM);

    const crossY = sunToEarth.x * earthToMoon.z - sunToEarth.z * earthToMoon.x;
    const isWaxing = crossY > 0;

    let phaseName = 'New Moon 🌑';
    if (illumination < 0.03) {
      phaseName = 'New Moon 🌑';
    } else if (illumination < 0.45) {
      phaseName = isWaxing ? 'Waxing Crescent 🌒' : 'Waning Crescent 🌘';
    } else if (illumination <= 0.55) {
      phaseName = isWaxing ? 'First Quarter 🌓' : 'Third Quarter 🌗';
    } else if (illumination < 0.97) {
      phaseName = isWaxing ? 'Waxing Gibbous 🌔' : 'Waning Gibbous 🌖';
    } else {
      phaseName = 'Full Moon 🌕';
    }

    // Eclipse Detection
    let eclipseType = 'NONE';
    let eclipseTotality = 0;
    let eclipseDescription = 'Normal orbital path (no eclipse alignment)';

    const earthToSun = sunToEarth.clone().negate();
    const solarAlignmentAngle = earthToSun.angleTo(earthToMoon);
    const angularThresholdSolar = 0.045;

    if (solarAlignmentAngle < angularThresholdSolar) {
      eclipseTotality = Math.max(0, 1 - (solarAlignmentAngle / angularThresholdSolar));
      if (eclipseTotality > 0.85) {
        eclipseType = 'TOTAL_SOLAR';
        eclipseDescription = 'TOTAL SOLAR ECLIPSE! Moon covers the Sun, revealing the solar corona.';
      } else {
        eclipseType = 'PARTIAL_SOLAR';
        eclipseDescription = `PARTIAL SOLAR ECLIPSE (${Math.round(eclipseTotality * 100)}% coverage). Moon casts penumbra on Earth.`;
      }
    }

    const lunarAlignmentAngle = sunToEarth.angleTo(earthToMoon);
    const angularThresholdLunar = 0.048;

    if (lunarAlignmentAngle < angularThresholdLunar) {
      eclipseTotality = Math.max(0, 1 - (lunarAlignmentAngle / angularThresholdLunar));
      if (eclipseTotality > 0.82) {
        eclipseType = 'TOTAL_LUNAR';
        eclipseDescription = 'TOTAL LUNAR ECLIPSE ("BLOOD MOON")! Earth casts umbral shadow turning Moon copper-red.';
      } else {
        eclipseType = 'PARTIAL_LUNAR';
        eclipseDescription = `PARTIAL LUNAR ECLIPSE (${Math.round(eclipseTotality * 100)}% shadow). Moon enters Earth\'s shadow.`;
      }
    }

    return {
      sun: {
        id: 'sun',
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        rotation: sunRotationAngle,
        radius: scaleSettings.radii.sun,
        compass: { deg: 0, cardinal: 'Origin (0,0,0)' }
      },
      mercury,
      venus,
      earth,
      mars,
      jupiter,
      saturn,
      uranus,
      neptune,
      moon: {
        id: 'moon',
        x: moonX, y: moonY, z: moonZ,
        relX: moonRelX, relY: moonRelY, relZ: moonRelZ,
        vx: moonVx, vy: moonVy, vz: moonVz,
        rotation: moonRotationAngle,
        orbitAngle: moonOrbitAngle,
        nodeAngle: nodeAngle,
        inclination: CONSTANTS.MOON_INCLINATION,
        radius: scaleSettings.radii.moon,
        compass: moonCompass
      },
      phase: {
        name: phaseName,
        illumination: illumination * 100,
        isWaxing
      },
      eclipse: {
        type: eclipseType,
        totality: eclipseTotality,
        description: eclipseDescription
      }
    };
  }

  function jumpToEvent(eventType) {
    const current = simDays;
    const synodic = CONSTANTS.MOON_SYNODIC_PERIOD;
    const sidereal = CONSTANTS.EARTH_ORBIT_PERIOD;

    if (eventType === 'solar-eclipse') {
      for (let test = current + 0.1; test < current + 400; test += 0.05) {
        const earthAngle = (test / sidereal) * Math.PI * 2;
        const moonAngle = (test / CONSTANTS.MOON_ORBIT_PERIOD) * Math.PI * 2;
        const nodeAngle = -(test / CONSTANTS.MOON_NODAL_PRECESION) * Math.PI * 2;
        const distFromNode = Math.abs(Math.sin(moonAngle - nodeAngle));
        const diff = Math.abs(((earthAngle - moonAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        if (diff < 0.03 && distFromNode < 0.04) {
          simDays = test;
          return;
        }
      }
      simDays = current + synodic * 0.5;
    } else if (eventType === 'lunar-eclipse') {
      for (let test = current + 0.1; test < current + 400; test += 0.05) {
        const earthAngle = (test / sidereal) * Math.PI * 2;
        const moonAngle = (test / CONSTANTS.MOON_ORBIT_PERIOD) * Math.PI * 2;
        const nodeAngle = -(test / CONSTANTS.MOON_NODAL_PRECESION) * Math.PI * 2;
        const distFromNode = Math.abs(Math.sin(moonAngle - nodeAngle));
        const diff = Math.abs(((earthAngle - moonAngle + Math.PI * 2) % (Math.PI * 2)));
        if (diff < 0.03 && distFromNode < 0.04) {
          simDays = test;
          return;
        }
      }
      simDays = current + synodic;
    } else if (eventType === 'full-moon') {
      for (let test = current + 0.1; test < current + synodic * 1.5; test += 0.05) {
        const earthAngle = (test / sidereal) * Math.PI * 2;
        const moonAngle = (test / CONSTANTS.MOON_ORBIT_PERIOD) * Math.PI * 2;
        const diff = Math.abs(((earthAngle - moonAngle + Math.PI * 2) % (Math.PI * 2)));
        if (diff < 0.04) {
          simDays = test;
          return;
        }
      }
    } else if (eventType === 'new-moon') {
      for (let test = current + 0.1; test < current + synodic * 1.5; test += 0.05) {
        const earthAngle = (test / sidereal) * Math.PI * 2;
        const moonAngle = (test / CONSTANTS.MOON_ORBIT_PERIOD) * Math.PI * 2;
        const diff = Math.abs(((earthAngle - moonAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        if (diff < 0.04) {
          simDays = test;
          return;
        }
      }
    } else if (eventType === 'summer-solstice') {
      const year = Math.floor(simDays / sidereal);
      simDays = year * sidereal;
    } else if (eventType === 'winter-solstice') {
      const year = Math.floor(simDays / sidereal);
      simDays = year * sidereal + (sidereal / 2);
    }
  }

  return {
    CONSTANTS,
    BODIES,
    getBodyCatalog,
    update,
    calculatePositions,
    setPaused,
    getPaused,
    setSpeed,
    getSpeed,
    getSimDays,
    setSimDays,
    getCurrentDate,
    jumpToEvent
  };
})();
