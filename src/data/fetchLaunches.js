export async function fetchUpcomingLaunches() {
  const cached = localStorage.getItem('launches_cache')
  const cachedTime = localStorage.getItem('launches_cache_time')
  if (cached && Date.now() - parseInt(cachedTime) < 3600000) return JSON.parse(cached)

  try {
    const res = await fetch('https://ll.thespacedevs.com/2.2.0/launch/upcoming/?format=json&limit=10')
    const data = await res.json()
    const launches = data.results.map(l => ({
      id:           l.id,
      name:         l.name,
      status:       l.status.name,
      net:          l.net,
      provider:     l.launch_service_provider?.name,
      rocketName:   l.rocket?.configuration?.name,
      padLat:       parseFloat(l.pad?.latitude),
      padLng:       parseFloat(l.pad?.longitude),
      padCountry:   l.pad?.country_code,
    }))

    localStorage.setItem('launches_cache', JSON.stringify(launches))
    localStorage.setItem('launches_cache_time', Date.now().toString())
    return launches
  } catch (error) {
    console.error("Failed to fetch launches from LL2", error);
    return []
  }
}
