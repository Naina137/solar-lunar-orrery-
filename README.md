<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:030611,35:0f295c,70:38bdf8,100:facc15&height=210&section=header&text=🪐%20Cosmic%20Orrery%203D&fontSize=56&fontColor=ffffff&fontAlignY=38&desc=Interactive%20Solar%20System,%20Lunar%20Eclipse%20%26%20Motion-Audio%20Simulator&descAlignY=62&descSize=17&descColor=e0f2fe&animation=twinkling" alt="Cosmic Orrery 3D Header" />

<br/>

[![Typing SVG](https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=21&duration=2600&pause=800&color=38BDF8&center=true&vCenter=true&width=780&lines=☀️+8+Planets+%2B+Moon+%2B+1%2C600-Asteroid+Belt+in+Real-Time+3D;🧭+Live+Direction+Radar%2C+3D+Velocity+Vectors+%26+Planet+ID;🌑+True+23.44°+Earth+Tilt+%26+5.145°+Lunar+Eclipse+Mechanics;🔊+Motion-Synced+Web+Audio+Synth+%2B+Voice+Telemetry+Guide)](https://git.io/typing-svg)

<br/>

<a href="https://solar-lunar-orrery-u2sq.onrender.com/"><img src="https://img.shields.io/badge/🚀_LIVE_DEMO-Launch_3D_Orrery-38BDF8?style=for-the-badge&logo=render&logoColor=white" alt="Live Demo" /></a>
&nbsp;
<a href="https://www.linkedin.com/in/naina-kumari-06373132b"><img src="https://img.shields.io/badge/LinkedIn-Naina_Kumari-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
&nbsp;
<a href="https://github.com/Naina137/solar-lunar-orrery-/stargazers"><img src="https://img.shields.io/github/stars/Naina137/solar-lunar-orrery-?color=FACC15&style=for-the-badge&logo=github&label=Stars" alt="GitHub Stars" /></a>
&nbsp;
<a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge" alt="MIT License" /></a>

<br/><br/>

<img src="https://img.shields.io/badge/Three.js-r128-000000?style=flat-square&logo=threedotjs&logoColor=white" />
<img src="https://img.shields.io/badge/WebGL-Hardware_Accelerated-990000?style=flat-square&logo=webgl&logoColor=white" />
<img src="https://img.shields.io/badge/HTML5_Canvas-Procedural_Textures-E34F26?style=flat-square&logo=html5&logoColor=white" />
<img src="https://img.shields.io/badge/Web_Audio_API-Motion_Synced_DSP-F59E0B?style=flat-square" />
<img src="https://img.shields.io/badge/Web_Speech_API-Voice_Guide-8B5CF6?style=flat-square" />
<img src="https://img.shields.io/badge/Node.js-Zero_External_Deps-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
<img src="https://img.shields.io/badge/Render-Static_CDN_Live-46E3B7?style=flat-square&logo=render&logoColor=black" />

</div>

---

## 🌐 Live Simulation

👉 **Launch Live App:** **[https://solar-lunar-orrery-u2sq.onrender.com/](https://solar-lunar-orrery-u2sq.onrender.com/)**

> Runs 100% client-side in your browser with procedural HTML5 Canvas textures, real-time WebGL shading, Web Audio API synthesis, and zero external API keys required.

---

## ✨ Key Capabilities

| Module | What It Does |
|---|---|
| **🌌 Full 3D Solar-Lunar System** | Renders the **Sun**, all **8 planets** (Mercury → Neptune), **Earth's Moon**, Jupiter's **Io & Europa** moons, Saturn's Cassini-division rings, Uranus's sideways ring, and a **1,600-particle Asteroid Belt**. |
| **🪐 Click-to-Identify Raycasting** | Click any planet directly in 3D space, click its floating **Planet ID Badge**, or pick from the **Identify & Lock Planet** grid to view live classification, speed (`km/s`), AU distance, tilt, moons, and key facts. |
| **🧭 3D Direction Vectors & Radar** | Colored tangent **3D velocity arrows** show orbital motion (`Prograde ↺ CCW`), alongside an outer **Ecliptic Compass Ring** (`0° E`, `90° N`, `180° W`, `270° S`) and a live **2D Direction Radar** tracking your camera heading. |
| **🌑 Eclipse & Lunar Phase Engine** | Accurate **23.44°** Earth axial tilt (seasons/solstices), **5.145°** lunar orbital inclination (nodal intersections), **1:1 tidal locking**, 3D **Umbra Shadow Cones**, and real-time **Solar** & **Blood Moon Lunar** eclipse detection. |
| **🔊 Motion-Synced Spatial Audio** | Web Audio API harmonic synthesizer tuned to each planet's frequency (`110 Hz – 293.66 Hz`) whose filter cutoff and LFO pulse dynamically respond to **Warp Speed**, **Play/Pause**, and **Eclipses** — paired with a live 16-bar spectrum visualizer & optional **Voice Guide (`V`)**. |

---

## 🔭 Astronomical Accuracy Built Into `physics.js`

| Celestial Body | Orbital Period | Axial Tilt | Spin Direction | Orbital Speed |
|---|---:|---:|---|---:|
| ☀️ **Sun** | System Core | `7.25°` | Prograde ↺ (`25.05d`) | — |
| ☿️ **Mercury** | `87.97 d` | `0.03°` | Prograde ↺ (`3:2` resonance) | `47.36 km/s` |
| ♀️ **Venus** | `224.70 d` | `177.36°` | **RETROGRADE ↻** (`-243.02d`) | `35.02 km/s` |
| 🌍 **Earth** | `365.256 d` | `23.44°` | Prograde ↺ (`1.0d` / Polaris) | `29.78 km/s` |
| 🌕 **Moon** | `27.322 d` | `6.68°` (`5.145°` orbit) | **Tidally Locked `1:1`** | `1.02 km/s` |
| ♂️ **Mars** | `686.98 d` | `25.19°` | Prograde ↺ (`1.026d`) | `24.07 km/s` |
| ♃ **Jupiter** | `4,332.59 d` | `3.13°` | Fastest Prograde ↺ (`9.9h`) | `13.07 km/s` |
| 🪐 **Saturn** | `10,759.22 d` | `26.73°` | Prograde ↺ (`0.444d`) | `9.68 km/s` |
| ♅ **Uranus** | `30,688.5 d` | `97.77°` | **Sideways Roll ↻** (`-0.718d`) | `6.80 km/s` |
| ♆ **Neptune** | `60,182.0 d` | `28.32°` | Prograde ↺ (`0.671d`) | `5.43 km/s` |

---

## ⌨️ Interactive Controls & Shortcuts

| Control / Key | Action |
|---|---|
| **Click Planet / Label** | Identify planet, show direction telemetry & lock selection halo |
| **`1` – `6`** | Switch Camera (`Free Orbit`, `Heliocentric`, `Follow Selected`, `Moon Earthrise`, `Earth Sky`, `Eclipse Chaser`) |
| **`Space`** | Play / Pause orbital simulation |
| **`←` / `→`** | Step backwards / forwards by `1` simulated day |
| **`E` / `L`** | Instant alignment jump to next **Solar Eclipse** / **Lunar Eclipse (Blood Moon)** |
| **`M`** | Toggle Motion-Synced Web Audio Synth |
| **`V`** | Toggle Spoken Voice Telemetry Guide |
| **`H`** | Toggle HUD visibility for clean space screenshots |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    T["textures.js\nProcedural Canvas Maps"] --> C["celestial.js\nThree.js Meshes, Rings & Arrows"]
    P["physics.js\nOrbits, Tilts, Phases & Eclipses"] --> C
    P --> A["app.js\nRaycasting, Cameras, Radar & HUD"]
    C --> A
    S["audio.js\nMotion Synth, FFT & Speech"] <--> A
```

```text
solar-lunar-orrery/
├── index.html            # Planetarium HUD, Guide modal & WebGL viewport
├── style.css             # Glassmorphic space UI, floating badges & responsive layout
├── server.js             # Zero-dependency Node.js local static server
├── build-dist.js         # Static bundler generating ./dist for Render CDN
├── render.yaml           # Render Static Site Blueprint configuration
├── start.bat             # Windows one-click launcher
├── package.json          # Project metadata & build/start scripts
├── LICENSE               # MIT License
├── libs/
│   ├── three.min.js      # Three.js r128 WebGL engine
│   └── OrbitControls.js  # Damped 3D orbital camera navigation
└── js/
    ├── textures.js       # Offline procedural planet, ring, cloud & starfield textures
    ├── physics.js        # Keplerian periods, tilts, velocity vectors & eclipse detector
    ├── celestial.js      # 3D planets, asteroid belt, shadow cones, arrows & raycasting
    ├── audio.js          # Motion-reactive Web Audio synth, FFT spectrum & voice guide
    └── app.js            # Render loop, sunlit target camera, Direction Radar & HUD
```

---

## 🚀 Run Locally or Deploy

### Local Run (Windows / Node.js)
```bash
git clone https://github.com/Naina137/solar-lunar-orrery-.git
cd solar-lunar-orrery-
npm start
```
Then open **`http://localhost:3000`** *(or double-click `start.bat` on Windows)*.

### Static Build (Render / CDN)
```bash
node build-dist.js
```
Outputs production-ready static assets into `./dist` (auto-run during `postinstall` and configured in `render.yaml`).

---

## 👩‍💻 Author

<div align="center">

### **Naina Kumari**
*Full-Stack & Interactive Web Developer*

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Naina_Kumari-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/naina-kumari-06373132b)
&nbsp;
[![GitHub](https://img.shields.io/badge/GitHub-Naina137-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Naina137)
&nbsp;
[![Gmail](https://img.shields.io/badge/Email-nainaguptaias407@gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:nainaguptaias407@gmail.com)

<br/>

![License](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)
&nbsp;
![Live on Render](https://img.shields.io/badge/Deployed_on-Render-46E3B7?style=flat-square&logo=render&logoColor=black)

</div>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:030611,35:0f295c,70:38bdf8,100:facc15&height=110&section=footer" width="100%" />
