import * as satellite from 'satellite.js'

self.onmessage = async (e) => {
  const { target, candidates, startTime, daysAhead } = e.data
  const EARTH_RADIUS_KM = 6371
  const STEP_SECONDS = 60          
  const REFINE_STEP = 1            
  const WARNING_KM = 25
  const DANGER_KM = 5

  const conjunctions = []
  const totalSteps = daysAhead * 24 * 60

  
  for (let step = 0; step < totalSteps; step++) {
    const t = new Date(startTime + step * STEP_SECONDS * 1000)
    const tNext = new Date(startTime + (step + 1) * STEP_SECONDS * 1000)

    const posA = propagate(target.satrec, t, EARTH_RADIUS_KM)
    const posANext = propagate(target.satrec, tNext, EARTH_RADIUS_KM)
    if (!posA || !posANext) continue

    for (const cand of candidates) {
      const posB = propagate(cand.satrec, t, EARTH_RADIUS_KM)
      const posBNext = propagate(cand.satrec, tNext, EARTH_RADIUS_KM)
      if (!posB || !posBNext) continue

      const dist = distance(posA, posB)
      const distNext = distance(posANext, posBNext)

      
      if (dist < distNext && dist < WARNING_KM) {
        const tca = refineConjunction(
          target.satrec, cand.satrec,
          t.getTime(), tNext.getTime(),
          EARTH_RADIUS_KM, REFINE_STEP
        )
        if (tca && tca.distance < WARNING_KM) {
          conjunctions.push({
            objectA: target.name,
            objectB: cand.name,
            noradB: cand.noradId,
            tcaTime: tca.time,
            distanceKm: tca.distance,
            severity: tca.distance < DANGER_KM ? 'DANGER' : 'WARNING',
          })
        }
      }
    }

    
    if (step % Math.floor(totalSteps / 20) === 0) {
      self.postMessage({ type: 'PROGRESS', progress: Math.round(step / totalSteps * 100) })
    }
  }

  self.postMessage({ type: 'RESULT', conjunctions })
}

function propagate(satrec, date, earthRadius) {
  try {
    const pv = satellite.propagate(satrec, date)
    if (!pv.position) return null
    return {
      x: pv.position.x / earthRadius,
      y: pv.position.z / earthRadius,
      z: -pv.position.y / earthRadius,
    }
  } catch { return null }
}

function distance(a, b) {
  
  return Math.sqrt(
    (a.x-b.x)**2 + (a.y-b.y)**2 + (a.z-b.z)**2
  ) * 6371
}

function refineConjunction(satrecA, satrecB, t1, t2, earthRadius, stepSec) {
  let best = { time: t1, distance: Infinity }
  for (let t = t1; t <= t2; t += stepSec * 1000) {
    const date = new Date(t)
    const a = propagate(satrecA, date, earthRadius)
    const b = propagate(satrecB, date, earthRadius)
    if (!a || !b) continue
    const d = distance(a, b)
    if (d < best.distance) best = { time: t, distance: d }
  }
  return best.distance < Infinity ? best : null
}
