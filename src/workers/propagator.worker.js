import * as satellite from 'satellite.js'

let satellites = []
let simulatedTime = new Date()
let speedMultiplier = 1
let isPaused = false
let lastTick = Date.now()

self.onmessage = (e) => {
  const { type, payload } = e.data

  if (type === 'INIT') {
    satellites = payload.satellites
  }
  if (type === 'SET_TIME') {
    simulatedTime = new Date(payload.time)
    speedMultiplier = payload.speed
    isPaused = payload.isPaused
  }
}

setInterval(() => {
  if (isPaused || satellites.length === 0) return

  
  const now = Date.now()
  const realDelta = now - lastTick
  lastTick = now
  simulatedTime = new Date(simulatedTime.getTime() + realDelta * speedMultiplier)

  
  const EARTH_RADIUS_KM = 6371
  const positions = new Float32Array(satellites.length * 3)
  const altitudes = new Float32Array(satellites.length)
  const alive = new Uint8Array(satellites.length)

  satellites.forEach((sat, i) => {
    try {
      const posVel = satellite.propagate(sat.satrec, simulatedTime)
      if (!posVel.position) { alive[i] = 0; return }

      const { x, y, z } = posVel.position
      const r = Math.sqrt(x*x + y*y + z*z)
      const alt = r - EARTH_RADIUS_KM

      
      if (alt < 80) { alive[i] = 0; return }

      positions[i * 3]     = x / EARTH_RADIUS_KM
      positions[i * 3 + 1] = z / EARTH_RADIUS_KM  
      positions[i * 3 + 2] = -y / EARTH_RADIUS_KM
      altitudes[i] = alt
      alive[i] = 1
    } catch {
      alive[i] = 0
    }
  })

  
  self.postMessage(
    { type: 'POSITIONS', positions, altitudes, alive, simulatedTime: simulatedTime.getTime() },
    [positions.buffer, altitudes.buffer, alive.buffer]
  )
}, 100)
