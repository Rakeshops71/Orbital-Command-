export async function fetchNaturalEvents() {
  try {
    const res = await fetch('https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=30')
    
    if (!res.ok) {
      console.warn(`NASA EONET returned ${res.status}`)
      return []
    }
    
    const data = await res.json()
    
    return data.events.map(ev => {
      
      const geo = ev.geometry[ev.geometry.length - 1]
      const coords = geo.coordinates 
      
      return {
        id: ev.id,
        title: ev.title,
        category: ev.categories[0]?.title ?? 'Unknown',
        categoryId: ev.categories[0]?.id ?? '',
        date: geo.date,
        lng: coords[0],
        lat: coords[1],
        link: ev.link,
        source: ev.sources?.[0]?.url ?? null
      }
    }).filter(e => e.lat && e.lng) 
  } catch (err) {
    console.error("NASA EONET fetch failed", err)
    return []
  }
}
