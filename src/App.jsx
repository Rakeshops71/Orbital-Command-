import { useEffect } from 'react'
import Globe from './components/Globe'
import TimeControls from './components/TimeControls'
import ObjectPanel from './components/ObjectPanel'
import FilterBar from './components/FilterBar'
import CatalogPanel from './components/CatalogPanel'
import ConjunctionPanel from './components/ConjunctionPanel'
import SpaceWeatherPanel from './components/SpaceWeatherPanel'
import LaunchCountdown from './components/LaunchCountdown'
import MarkerDetailPanel from './components/MarkerDetailPanel'
import PlanetNavigator from './components/PlanetNavigator'
import LoadingOverlay from './components/LoadingOverlay'
import useSpaceStore from './store/useSpaceStore'

export default function App() {
  const { setSatellites, setLoading, isLoading, activePanel } = useSpaceStore()

  useEffect(() => {
    async function loadData() {
      setLoading(true, 0)

      
      const cached = localStorage.getItem('tle_cache_v6')
      const cachedTime = localStorage.getItem('tle_cache_time_v6')
      const cacheAge = cachedTime ? Date.now() - parseInt(cachedTime) : Infinity
      const SIX_HOURS = 6 * 60 * 60 * 1000

      let rawTLE
      if (cached && cacheAge < SIX_HOURS) {
        rawTLE = cached
        setLoading(true, 50)
      } else {
        try {
          
          const responses = await Promise.all([
            fetch('/api/celestrak/NORAD/elements/gp.php?GROUP=active&FORMAT=tle'),
            fetch('/api/celestrak/NORAD/elements/gp.php?GROUP=iridium-33-debris&FORMAT=tle'),
            fetch('/api/celestrak/NORAD/elements/gp.php?GROUP=cosmos-2251-debris&FORMAT=tle')
          ])

          for (const res of responses) {
            if (!res.ok) {
              throw new Error(`Satellite API returned status ${res.status} for ${res.url}`)
            }
          }
          
          const tles = await Promise.all(responses.map(res => res.text()))
          rawTLE = tles.join('\n')
        } catch (error) {
          console.error("Failed to fetch TLE data", error)
          setLoading(false, 0)
          return
        }
      }

      setLoading(true, 70)
      const { fetchUpcomingLaunches } = await import('./data/fetchLaunches')
      const { fetchAsteroids } = await import('./data/fetchAsteroids')
      const { fetchSpaceWeather } = await import('./data/fetchSpaceWeather')
      const { fetchEarthquakes } = await import('./data/fetchEarthquakes')
      const { fetchNaturalEvents } = await import('./data/fetchNaturalEvents')
      const { fetchISS } = await import('./data/fetchISS')
      const { parseTLEs } = await import('./lib/parseTLE')
      
      const [satellites, launches, asteroids, spaceWeather, earthquakes, naturalEvents, iss] = await Promise.all([
         parseTLEs(rawTLE),
         fetchUpcomingLaunches(),
         fetchAsteroids(),
         fetchSpaceWeather(),
         fetchEarthquakes(),
         fetchNaturalEvents(),
         fetchISS()
      ])

      if (satellites.length > 0) {
        
        if (!cached || cacheAge >= SIX_HOURS) {
            try {
              
              for (let i = 1; i <= 5; i++) {
                localStorage.removeItem(`tle_cache_v${i}`)
                localStorage.removeItem(`tle_cache_time_v${i}`)
              }
              localStorage.removeItem('tle_cache')
              localStorage.removeItem('tle_cache_time')

              localStorage.setItem('tle_cache_v6', rawTLE)
              localStorage.setItem('tle_cache_time_v6', Date.now().toString())
            } catch (storageError) {
              console.warn("Storage quota exceeded, skipping local cache.")
            }
        }
        setSatellites(satellites)
        
        const store = useSpaceStore.getState();
        store.setLaunches(launches)
        store.setAsteroids(asteroids)
        store.setSpaceWeather(spaceWeather.params)
        store.setCmeEvents(spaceWeather.cmes)
        store.setEarthquakes(earthquakes)
        store.setNaturalEvents(naturalEvents)
        store.setIssData(iss.stats)
        store.setIssCrew(iss.crew)
      } else {
        localStorage.removeItem('tle_cache_v6')
        console.error("No valid satellites found in data.")
      }
      
      setLoading(false, 100)
    }

    loadData()
  }, [])

  
  useEffect(() => {
    const handleKeyDown = (e) => {
      
      if (document.activeElement?.tagName === 'INPUT') return

      const store = useSpaceStore.getState()
      const key = e.key.toLowerCase()

      if (key === 'j') {
        store.setActivePanel(store.activePanel === 'conjunction' ? null : 'conjunction')
      }
      if (key === 'w') {
        store.setActivePanel(store.activePanel === 'weather' ? null : 'weather')
      }
      if (key === 'escape') {
        store.setSelectedObject(null)
        store.setActivePanel(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="w-screen h-screen bg-black overflow-hidden relative">
      {isLoading && <LoadingOverlay />}
      <Globe />
      <LaunchCountdown />
      <FilterBar />
      <CatalogPanel />
      {activePanel === 'conjunction' && <ConjunctionPanel />}
      {activePanel === 'weather' && <SpaceWeatherPanel />}
      <MarkerDetailPanel />
      <PlanetNavigator />
      <ObjectPanel />
      <TimeControls />
    </div>
  )
}
