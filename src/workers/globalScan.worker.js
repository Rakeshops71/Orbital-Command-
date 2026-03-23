

import * as satellite from 'satellite.js'

self.onmessage = ({ data: { satellites, startTime } }) => {
  const DANGER_KM = 25       
  const STEP_SEC = 300       
  const DAYS = 3             
  const total = DAYS * 24 * 12  
  const results = []

  
  const bands = {}
  satellites.forEach((sat, idx) => {
    try {
      const pv = satellite.propagate(sat.satrec, new Date(startTime))
      if (!pv.position) return
      const alt = Math.round((Math.sqrt(pv.position.x**2+pv.position.y**2+pv.position.z**2) - 6371) / 50)
      if (!bands[alt]) bands[alt] = []
      bands[alt].push({ sat, idx })
    } catch {}
  })

  let checked = 0
  const totalBands = Object.keys(bands).length

  for (const [band, members] of Object.entries(bands)) {
    
    const adjBand1 = bands[parseInt(band)+1] ?? []
    const adjBand2 = bands[parseInt(band)-1] ?? []
    const candidates = [...members, ...adjBand1, ...adjBand2]

    for (let i = 0; i < members.length; i++) {
        
        
        const satA = members[i].sat;
        if (satA.objectType === 'DEBRIS') continue;

      for (let j = i+1; j < candidates.length; j++) {
        const satB = candidates[j].sat
        if (satA.noradId === satB.noradId) continue

        let minDist = Infinity
        let minTime = null

        for (let step = 0; step < total; step++) {
          const t = new Date(startTime + step * STEP_SEC * 1000)
          try {
            const pvA = satellite.propagate(satA.satrec, t)
            const pvB = satellite.propagate(satB.satrec, t)
            if (!pvA.position || !pvB.position) continue
            
            const dx = pvA.position.x - pvB.position.x
            const dy = pvA.position.y - pvB.position.y
            const dz = pvA.position.z - pvB.position.z
            const d = Math.sqrt(dx*dx + dy*dy + dz*dz)
            
            if (d < minDist) { minDist = d; minTime = t.getTime() }
          } catch {}
        }

        if (minDist < DANGER_KM) {
          results.push({
            objectA: satA.name, noradA: satA.noradId,
            objectB: satB.name, noradB: satB.noradId,
            distanceKm: +minDist.toFixed(2),
            tcaTime: minTime,
            severity: minDist < 5 ? 'DANGER' : 'WARNING',
          })
        }
      }
    }

    checked++
    if (checked % 5 === 0)
      self.postMessage({ type: 'PROGRESS', progress: Math.min(100, Math.round(checked/totalBands*100)) })
  }

  results.sort((a,b) => a.distanceKm - b.distanceKm)
  self.postMessage({ type: 'RESULT', conjunctions: results.slice(0, 50) })
}
