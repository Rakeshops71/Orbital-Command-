import * as satellite from 'satellite.js'

export function parseTLEs(rawTLE) {
  const lines = rawTLE.split('\n').map(l => l.trim()).filter(Boolean)
  const objects = []

  for (let i = 0; i < lines.length; i++) {
    
    if (lines[i].startsWith('1 ') && i > 0 && i + 1 < lines.length && lines[i+1].startsWith('2 ')) {
      const name = lines[i - 1].replace(/^0 /, '').trim() 
      const line1 = lines[i]
      const line2 = lines[i + 1]

      try {
        
        const objectType = name.includes('DEB') ? 'DEBRIS'
          : name.includes('R/B') ? 'ROCKET_BODY'
          : 'PAYLOAD'

        const satrec = satellite.twoline2satrec(line1, line2)
        if (satrec.error !== 0) continue
        
        const noradId = parseInt(line1.substring(2, 7).trim())
        const launchYear = parseInt(line1.substring(9, 11).trim())
        const bstar = parseFloat(line1.substring(53, 61).trim()) 

        objects.push({
          id: noradId.toString(),
          name,
          line1,
          line2,
          satrec,
          noradId,
          launchYear: launchYear > 57 ? 1900 + launchYear : 2000 + launchYear,
          objectType,
          bstar
        })
      } catch (error) {
        
      }
    }
  }

  return objects
}

export function getPosition(satrec, date) {
  const posVel = satellite.propagate(satrec, date)
  if (!posVel.position) return null

  const EARTH_RADIUS_KM = 6371
  return {
    x: posVel.position.x / EARTH_RADIUS_KM,
    y: posVel.position.z / EARTH_RADIUS_KM, 
    z: -posVel.position.y / EARTH_RADIUS_KM,
  }
}

export function getAltitude(satrec, date) {
  const posVel = satellite.propagate(satrec, date)
  if (!posVel.position) return null
  const r = Math.sqrt(
    posVel.position.x ** 2 +
    posVel.position.y ** 2 +
    posVel.position.z ** 2
  )
  return r - 6371
}
