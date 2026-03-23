import * as satellite from 'satellite.js'

const EARTH_RADIUS_KM = 6371
const GM = 398600.4418  

export function estimateReentryDate(satrec, currentDate) {
  const alt = getCurrentAltitude(satrec, currentDate)
  if (!alt || alt > 2000) return null  

  
  const bstar = Math.abs(satrec.bstar) || 0.00001

  
  
  const daysRemaining = Math.pow(alt, 3) / (7000 * bstar * 1000)

  const reentryDate = new Date(currentDate.getTime() + daysRemaining * 86400000)
  return { reentryDate, daysRemaining: Math.round(daysRemaining) }
}

function getCurrentAltitude(satrec, date) {
  try {
    const pv = satellite.propagate(satrec, date)
    if (!pv.position) return null
    const r = Math.sqrt(pv.position.x**2 + pv.position.y**2 + pv.position.z**2)
    return r - EARTH_RADIUS_KM
  } catch { return null }
}
