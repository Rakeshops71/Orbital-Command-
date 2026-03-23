# 🛰️ Orbital Command: Space Debris & Solar System Tracker

A high-performance, real-time 3D visualization platform for tracking man-made satellites, space debris, and celestial phenomena. Built with **React**, **Three.js**, and **@react-three/fiber**.

**Live Demo:** [https://space-debris-tracker.vercel.app/](https://space-debris-tracker.vercel.app/)

![Solar System Overview](https://space-debris-tracker.vercel.app/og-image.jpg) *(Placeholder for screenshot)*

## 🌟 Key Features

### 📡 Real-Time Satellite Tracking
- **Live Data:** Fetches the latest Orbital Elements (TLEs) from **Celestrak** for 15,000+ active satellites and debris.
- **SGP4 Propagation:** High-precision orbital calculation using `satellite.js` to determine exact positions at any point in time.
- **Categorization:** Identify payloads, debris fields (Iridium 33, Cosmos 2251), and rocket bodies with color-coded markers.

### 🌌 Heliocentric Solar System
- **Accurate Model:** Fully restructured heliocentric model with the Sun at the center and planets orbiting at relative distances.
- **High-Resolution Textures:** Stunning 8k surface textures for Earth, Moon, Sun, and all major planets.
- **Interactive Navigation:** Smoothly fly between planets and focus on celestial bodies with dynamic camera controls.

### 🌍 Earth & Environmental Monitoring
- **NASA EPIC Integration:** Real-time Daily Earth Imagery directly from NASA's DSCOVR satellite.
- **Natural Events:** Visualize recent Earthquakes, Space Weather (CMEs), and and significant natural events on the globe.
- **ISS Live View:** Track the International Space Station, view current crew information, and orbital path projection.

### 🗺️ Data Visualization & Tools
- **Filter System:** Filter objects by type (Payload/Debris), altitude (LEO to GEO), or country of origin.
- **Time Controls:** Manipulate time with real-time, accelerated, or historical simulation modes.
- **Conjunction Analysis:** Detect and visualize potential close-approaches between satellites.

## 🛠️ Tech Stack

- **Framework:** React 19 (Vite)
- **3D Engine:** Three.js / @react-three/fiber
- **State Management:** Zustand
- **Physics/Math:** Satellite.js (SGP4)
- **Styling:** Tailwind CSS 4
- **Deployment:** Vercel

## 🚀 Getting Started

### Prerequisites
- Node.js 18.x or later
- npm or yarn

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Rex1671/Orbital-Command.git
   cd space-debris-tracker
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## 📊 Data Sources

- **Celestrak:** NORAD Two-Line Element (TLE) data.
- **NASA APIs:** EPIC Earth imagery, Asteroids (NEO), Space Weather Database (DONKI), and EONET Natural Events.
- **Open Notify:** ISS Location and Crew status.
- **USGS:** Latest Earthquake data.


---

## 🏷️ GitHub Topics
`#space-debris` `#satellite-tracking` `#threejs` `#orbital-mechanics` `#real-time-tracking` `#astrodynamics` `#nasa-api` `#react` `#vite` `#visualization`

---

*Developed by bbrak & Rex1671. Advancing space awareness through visualization.*
