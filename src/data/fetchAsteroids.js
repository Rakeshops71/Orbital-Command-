export async function fetchAsteroids(apiKey = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY') {
  const cached = sessionStorage.getItem('asteroids')
  if (cached) return JSON.parse(cached)

  try {
    const today = new Date().toISOString().split('T')[0]
    const end   = new Date(Date.now() + 3*86400000).toISOString().split('T')[0] 
    const res   = await fetch(
      `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${end}&api_key=${apiKey}`
    )
    const data = await res.json()

    const asteroids = Object.values(data.near_earth_objects).flat().map(neo => ({
      id:                 neo.id,
      name:               neo.name,
      isHazardous:        neo.is_potentially_hazardous_asteroid,
      diameterKmMax:      neo.estimated_diameter.kilometers.estimated_diameter_max,
      missDistanceKm:     parseFloat(neo.close_approach_data[0]?.miss_distance.kilometers),
      velocityKmh:        parseFloat(neo.close_approach_data[0]?.relative_velocity.kilometers_per_hour),
    })).sort((a, b) => a.missDistanceKm - b.missDistanceKm)

    sessionStorage.setItem('asteroids', JSON.stringify(asteroids))
    return asteroids
  } catch (error) {
    console.error("Failed to fetch asteroids from NeoWs API", error);
    return []
  }
}
