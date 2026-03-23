export async function fetchSpaceWeather(apiKey = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY') {
  try {
    const [kpRes, fluxRes] = await Promise.all([
      fetch('https://services.swpc.noaa.gov/json/planetary_k_index_1m.json'),
      fetch('https://services.swpc.noaa.gov/json/solar-cycle/observed-solar-cycle-indices.json').catch(() => null)
    ])
    
    let kpData = []
    let fluxData = []
    try { kpData = await kpRes.json() } catch(e){}
    try { if (fluxRes) fluxData = await fluxRes.json() } catch(e){}

    const kpIndex = kpData[kpData.length-1]?.kp_index ?? 2
    const solarFlux = fluxData[fluxData.length-1]?.f107 ?? 150

    
    const start = new Date(Date.now() - 30*86400000).toISOString().split('T')[0]
    let cmes = []
    try {
      const cmeRes = await fetch(`https://api.nasa.gov/DONKI/CME?startDate=${start}&api_key=${apiKey}`)
      const cmeRaw = await cmeRes.json()
      if (Array.isArray(cmeRaw)) {
        cmes = cmeRaw.map(c => ({
          startTime: c.startTime,
          note: c.note,
          speed: c.cmeAnalyses?.[0]?.speed ?? 0,
          type: c.cmeAnalyses?.[0]?.type ?? 'Unknown',
        })).slice(-5).reverse()
      }
    } catch (e) { console.warn("Failed DONKI CME fetch", e) }

    return { params: { kpIndex, solarFlux }, cmes }
  } catch (error) {
    console.error("Space Weather API failed", error)
    return { params: { kpIndex: 2, solarFlux: 150 }, cmes: [] }
  }
}
