# 🪐 3D Solar-Lunar Celestial Orrery & Eclipse Simulator

An interactive, scientifically accurate 3D planetarium and celestial mechanics simulator featuring the Sun-Earth-Moon system. Built with Three.js, WebGL, and Web Audio API with zero external dependencies.

---

## 🌟 Key Features

### 1. Accurate Astronomical Physics & Celestial Mechanics
- **Earth Axial Tilt (23.44°)**: Earth's rotational axis maintains fixed spatial orientation pointing towards Polaris, properly demonstrating the cause of solstices, equinoxes, and seasons.
- **Lunar Orbital Inclination (5.145°)**: The Moon's orbital plane is tilted by 5.145° relative to the ecliptic, correctly explaining why solar and lunar eclipses do not occur every month.
- **Tidal Locking (Synchronous Rotation)**: The Moon rotates on its axis at the exact same rate as its orbital period (~27.3 days), keeping the same near side facing Earth.
- **Solar & Lunar Eclipse Detection**: Real-time geometric intersection calculations detect total and partial solar eclipses, as well as umbral and penumbral lunar eclipses ("Blood Moon" copper-red atmospheric refraction).

### 2. High-Fidelity 3D Visuals & Shaders
- **Procedural Canvas Textures**: 100% offline, self-contained textures generated dynamically via HTML5 Canvas (Sun granulation & corona flare, Earth daytime topography, nighttime city light clusters, swirling cloud layers, and lunar maria/craters).
- **Umbra & Penumbra Shadow Cones**: Toggleable 3D visual shadow cones projecting from Earth and Moon into deep space.
- **Atmospheric Rayleigh Scattering**: Atmospheric rim glow around Earth's limb.

### 3. Multiple Camera Perspectives
- 🛸 **Free Orbit**: Smooth 360° pan, tilt, and zoom around the entire cosmic system.
- ☀️ **Heliocentric**: View the solar system from the Sun's vantage point.
- 🌍 **Geocentric Track**: Smooth orbital camera following Earth around the Sun.
- 🌕 **Moon Earthrise**: Stand on the Moon looking back at Earth and the Sun.
- 🔭 **Earth Sky View**: Stand on Earth looking up at the sky to see eclipses from an observer's perspective.
- 🎯 **Eclipse Chaser**: Locked onto the Sun-Moon-Earth alignment axis.

### 4. Interactive Planetarium HUD & Soundscapes
- Real-time calendar date and UTC clock.
- Lunar phase readout (e.g. "Waxing Gibbous 78% Illum").
- Eclipse alert banners with automatic audio chimes.
- Synthesized ambient space drone and UI sound effects using the Web Audio API.
- Warp speed slider (0.1x to 100x), step forward/backwards, and instant preset jumps.

---

## 🚀 Quick Start

### Method 1: One-Click Launch (Windows)
Double-click `start.bat` in this folder. It will start the local server and automatically open your browser to `http://localhost:3000`.

### Method 2: Command Line (Node.js)
```bash
npm start
```
Or:
```bash
node server.js
```
Then navigate to `http://localhost:3000` in any web browser.

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Pause / Resume simulation |
| `←` / `→` | Step backwards / forwards 1 day |
| `1` - `6` | Switch Camera perspectives (Free, Sun, Earth, Moon, Sky, Eclipse) |
| `E` | Jump to next Solar Eclipse |
| `L` | Jump to next Lunar Eclipse (Blood Moon) |
| `M` | Toggle Ambient Soundscape (Mute / Unmute) |
| `H` | Toggle HUD visibility for clean cinematic screenshots |

---

## 📁 Project Architecture

```
solar-lunar-orrery/
├── index.html            # Planetarium UI & WebGL canvas viewport
├── style.css             # Glassmorphic HUD styling & responsive layouts
├── server.js             # Zero-dependency local Node.js static server
├── start.bat             # Windows one-click launcher
├── package.json          # Project metadata and start script
├── libs/
│   ├── three.min.js      # Three.js 3D library
│   └── OrbitControls.js  # Smooth orbital navigation controls
└── js/
    ├── textures.js       # Procedural canvas texture generators
    ├── physics.js        # Celestial math, axial tilt, phases & eclipse detector
    ├── celestial.js      # 3D meshes, hierarchy, shadow cones & orbits
    ├── audio.js          # Web Audio API cosmic drone & harmonic chimes
    └── app.js            # Main loop, camera transitions & HUD binding
```
