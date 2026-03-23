import { useState, useEffect } from 'react'
import useSpaceStore from '../store/useSpaceStore'
import { formatDistanceToNow } from 'date-fns'

const AGENCY_COLOR = { NASA: '#0076d1', ESA: '#003399', ROSCOSMOS: '#cc0000', JAXA: '#bc002d' }

function useCountdown(targetDate) {
  const [remaining, setRemaining] = useState(null)
  useEffect(() => {
    if (!targetDate) return
    const tick = () => {
      const diff = new Date(targetDate).getTime() - Date.now()
      if (diff <= 0) { setRemaining('T-0 LIFTOFF'); return }
      const d = Math.floor(diff / 86400000)
      const h = Math.floor((diff % 86400000) / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setRemaining(`T- ${d > 0 ? d + 'd ' : ''}${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [targetDate])
  return remaining
}

function ISSPanel({ data }) {
  const { issData, issCrew } = data
  const [refreshed, setRefreshed] = useState(false)
  const setIssData = useSpaceStore(s => s.setIssData)

  const refresh = async () => {
    const res = await fetch('https://api.wheretheiss.at/v1/satellites/25544')
    const iss = await res.json()
    setIssData(iss)
    setRefreshed(true)
    setTimeout(() => setRefreshed(false), 2000)
  }

  return (
    <div>
      {}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse"></div>
        <span className="text-[10px] text-cyan-400/80 uppercase tracking-widest font-bold">International Space Station</span>
      </div>

      {}
      {issData && (
        <div className="grid grid-cols-2 gap-2 mb-4">
          {[
            ['Altitude', `${issData.altitude?.toFixed(1)} km`],
            ['Velocity', `${(issData.velocity / 1).toFixed(0)} km/h`],
            ['Latitude', `${issData.latitude?.toFixed(2)}°`],
            ['Longitude', `${issData.longitude?.toFixed(2)}°`],
            ['Visibility', issData.visibility ?? 'N/A'],
            ['Footprint', `${issData.footprint?.toFixed(0)} km`],
          ].map(([label, val]) => (
            <div key={label} className="bg-white/5 border border-white/10 rounded-lg p-2">
              <div className="text-[9px] text-white/40 uppercase tracking-wider mb-0.5">{label}</div>
              <div className="text-xs font-mono font-bold text-white/80">{val}</div>
            </div>
          ))}
        </div>
      )}

      {}
      <div className="mb-4">
        <div className="text-[10px] text-white/50 uppercase font-semibold mb-2 tracking-wider">
          👨‍🚀 Current ISS Crew ({issCrew.length} aboard)
        </div>
        <div className="space-y-1.5">
          {issCrew.map((p, i) => (
            <div key={i} className="flex items-center gap-2 bg-white/5 rounded px-2 py-1.5 text-xs text-white/80">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400/60"></div>
              {p.name}
            </div>
          ))}
        </div>
      </div>

      {}
      <button
        onClick={refresh}
        className="w-full py-2 rounded bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-xs font-medium hover:bg-cyan-500/30 transition-colors"
      >
        {refreshed ? '✓ Position updated!' : '↻  Refresh live position'}
      </button>

      {}
      <div className="mt-3 flex gap-2">
        <a href="https://www.youtube.com/watch?v=86YLFOog4GM" target="_blank" rel="noreferrer"
          className="flex-1 text-center text-[10px] py-1.5 bg-red-500/20 border border-red-500/30 text-red-400 rounded hover:bg-red-500/30 transition-colors">
          📺 ISS Live Feed
        </a>
        <a href="https://www.nasa.gov/international-space-station/" target="_blank" rel="noreferrer"
          className="flex-1 text-center text-[10px] py-1.5 bg-white/10 border border-white/20 text-white/60 rounded hover:bg-white/20 transition-colors">
          🔗 NASA ISS Page
        </a>
      </div>
    </div>
  )
}

function EarthquakePanel({ data: eq }) {
  const timeAgo = eq.time ? formatDistanceToNow(new Date(eq.time), { addSuffix: true }) : 'N/A'
  const isMajor = eq.mag >= 5.5

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-3 h-3 rounded-full ${isMajor ? 'bg-red-500 animate-pulse' : 'bg-orange-400'}`}></div>
        <span className="text-[10px] text-orange-400/80 uppercase tracking-widest font-bold">USGS Seismic Event</span>
      </div>

      <div className="text-sm font-medium text-white mb-1">{eq.place}</div>
      <div className="text-[10px] text-white/40 mb-4">{timeAgo}</div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        {[
          ['Magnitude', eq.mag?.toFixed(1)],
          ['Depth', `${eq.depth?.toFixed(1)} km`],
          ['Latitude', `${eq.lat?.toFixed(3)}°`],
          ['Longitude', `${eq.lng?.toFixed(3)}°`],
        ].map(([label, val]) => (
          <div key={label} className="bg-white/5 border border-white/10 rounded-lg p-2">
            <div className="text-[9px] text-white/40 uppercase tracking-wider mb-0.5">{label}</div>
            <div className={`text-lg font-mono font-bold ${label === 'Magnitude' ? (isMajor ? 'text-red-400' : 'text-orange-400') : 'text-white/70'}`}>{val}</div>
          </div>
        ))}
      </div>

      {}
      <div className={`text-xs text-center py-2 rounded border font-bold uppercase tracking-wider ${isMajor ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-orange-500/10 border-orange-500/30 text-orange-400'}`}>
        {eq.mag >= 7 ? '⚠️ Major Earthquake' : eq.mag >= 5.5 ? '⚠️ Strong Earthquake' : 'Moderate Earthquake'}
      </div>

      <a
        href={`https://earthquake.usgs.gov/earthquakes/eventpage/${eq.id}`}
        target="_blank" rel="noreferrer"
        className="block mt-3 text-center text-[10px] py-1.5 bg-white/10 border border-white/20 text-white/60 rounded hover:bg-white/20 transition-colors"
      >
        🔗 View on USGS
      </a>
    </div>
  )
}

function LaunchPanel({ data: launch }) {
  const countdown = useCountdown(launch.net)
  const isLive = launch.livestream && new Date(launch.net).getTime() - Date.now() < 3600000

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>
        <span className="text-[10px] text-green-400/80 uppercase tracking-widest font-bold">Upcoming Launch</span>
      </div>

      <div className="text-sm font-medium text-white mb-1 leading-snug">{launch.name}</div>
      <div className="text-[10px] text-white/40 mb-3">{launch.status}</div>

      {}
      <div className="text-center bg-black/60 border border-green-500/30 rounded-xl py-3 mb-4">
        <div className="text-[10px] text-white/40 mb-0.5 uppercase tracking-widest">Liftoff in</div>
        <div className={`text-2xl font-mono font-bold ${countdown === 'T-0 LIFTOFF' ? 'text-red-400 animate-pulse' : 'text-green-400'}`}>
          {countdown ?? 'SYNCING...'}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        {[
          ['Rocket', launch.rocketName ?? 'N/A'],
          ['Provider', launch.provider ?? 'N/A'],
          ['Pad Country', launch.padCountry ?? 'N/A'],
        ].map(([label, val]) => (
          <div key={label} className="bg-white/5 border border-white/10 rounded-lg p-2 col-span-1">
            <div className="text-[9px] text-white/40 uppercase tracking-wider mb-0.5">{label}</div>
            <div className="text-xs font-mono font-bold text-white/70 truncate">{val}</div>
          </div>
        ))}
      </div>

      {}
      {isLive && launch.livestream && (
        <div className="mb-3 rounded-lg overflow-hidden border border-red-500/30">
          <div className="text-[10px] text-red-400 bg-red-500/10 px-2 py-1 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div> LIVE NOW
          </div>
          <iframe
            src={launch.livestream.replace('watch?v=', 'embed/')}
            className="w-full aspect-video"
            allow="autoplay; encrypted-media"
            allowFullScreen
            title="Launch Livestream"
          />
        </div>
      )}

      {}
      <div className="flex gap-2">
        {launch.livestream && (
          <a href={launch.livestream} target="_blank" rel="noreferrer"
            className="flex-1 text-center text-[10px] py-1.5 bg-red-500/20 border border-red-500/30 text-red-400 rounded hover:bg-red-500/30 transition-colors">
            📺 Watch Live
          </a>
        )}
        <a href="https://www.thespacedevs.com" target="_blank" rel="noreferrer"
          className="flex-1 text-center text-[10px] py-1.5 bg-white/10 border border-white/20 text-white/60 rounded hover:bg-white/20 transition-colors">
          🚀 More Info
        </a>
      </div>
    </div>
  )
}

function AsteroidPanel({ data: ast }) {
  const missLunar = (ast.missDistanceKm / 384400).toFixed(2)
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-3 h-3 rounded-full ${ast.isHazardous ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`}></div>
        <span className="text-[10px] text-white/60 uppercase tracking-widest font-bold">Near-Earth Asteroid</span>
      </div>
      <div className="text-sm font-medium text-white mb-1">{ast.name}</div>
      {ast.isHazardous && (
        <div className="text-[10px] bg-red-500/15 border border-red-500/30 text-red-400 rounded px-2 py-1 mb-3 font-bold uppercase tracking-wider">⚠️ Potentially Hazardous Object</div>
      )}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {[
          ['Diameter', `${(ast.diameterKmMax * 1000).toFixed(0)} m`],
          ['Miss Distance', `${(ast.missDistanceKm / 1e6).toFixed(2)}M km`],
          ['Lunar Distance', `${missLunar} LD`],
          ['Velocity', `${(ast.velocityKmh / 1000).toFixed(1)}k km/h`],
        ].map(([label, val]) => (
          <div key={label} className="stat-pill">
            <span className="text-sm font-mono font-bold text-white/80">{val}</span>
            <span className="text-[8px] text-white/25 uppercase tracking-wider mt-1">{label}</span>
          </div>
        ))}
      </div>
      <a href={`https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(ast.name)}`}
        target="_blank" rel="noreferrer"
        className="block text-center text-[10px] py-1.5 bg-white/10 border border-white/20 text-white/60 rounded hover:bg-white/20 transition-colors">
        🔗 View on NASA JPL
      </a>
    </div>
  )
}

function NaturalEventPanel({ data: ev }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-3 h-3 rounded-full animate-pulse" style={{background: ev.style?.color || '#ffaa00'}}></div>
        <span className="text-[10px] text-white/60 uppercase tracking-widest font-bold">{ev.category}</span>
      </div>
      <div className="text-sm font-medium text-white mb-1 leading-snug">{ev.title}</div>
      <div className="text-[10px] text-white/40 mb-4">{ev.date?.replace('T', ' ').split('Z')[0]} UTC</div>
      <div className="grid grid-cols-2 gap-2 mb-4">
        {[
          ['Latitude', `${ev.lat?.toFixed(3)}°`],
          ['Longitude', `${ev.lng?.toFixed(3)}°`],
        ].map(([label, val]) => (
          <div key={label} className="stat-pill">
            <span className="text-sm font-mono font-bold text-white/80">{val}</span>
            <span className="text-[8px] text-white/25 uppercase tracking-wider mt-1">{label}</span>
          </div>
        ))}
      </div>
      {ev.source && (
        <a href={ev.source} target="_blank" rel="noreferrer"
          className="block text-center text-[10px] py-1.5 bg-white/10 border border-white/20 text-white/60 rounded hover:bg-white/20 transition-colors">
          🔗 View Source Report
        </a>
      )}
    </div>
  )
}

const PLANET_INFO = {
  Sun:     { type: 'Star',   mass: '1.989 × 10³⁰ kg', temp: '5,778 K', diameter: '1.39M km', fact: 'Contains 99.86% of all mass in the Solar System' },
  Mercury: { type: 'Planet', mass: '3.285 × 10²³ kg', temp: '167 °C avg', diameter: '4,879 km', fact: 'Orbits the Sun in just 88 Earth days' },
  Venus:   { type: 'Planet', mass: '4.867 × 10²⁴ kg', temp: '464 °C avg', diameter: '12,104 km', fact: 'Hottest planet — hotter than Mercury despite being farther from the Sun' },
  Mars:    { type: 'Planet', mass: '6.39 × 10²³ kg', temp: '-65 °C avg', diameter: '6,779 km', fact: 'Home to Olympus Mons, the tallest mountain in the Solar System (21.9 km)' },
  Jupiter: { type: 'Gas Giant', mass: '1.898 × 10²⁷ kg', temp: '-110 °C', diameter: '139,820 km', fact: 'Has at least 95 moons including the four large Galilean moons' },
  Saturn:  { type: 'Gas Giant', mass: '5.683 × 10²⁶ kg', temp: '-140 °C', diameter: '116,460 km', fact: 'Its rings span up to 282,000 km but are only 10 meters thick' },
  Uranus:  { type: 'Ice Giant', mass: '8.681 × 10²⁵ kg', temp: '-195 °C', diameter: '50,724 km', fact: 'Rotates on its side with an axial tilt of 98°' },
  Neptune: { type: 'Ice Giant', mass: '1.024 × 10²⁶ kg', temp: '-200 °C', diameter: '49,244 km', fact: 'Has the strongest winds in the Solar System — up to 2,100 km/h' },
}

function PlanetPanel({ data: planet }) {
  const info = PLANET_INFO[planet.name] || {}
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-4 h-4 rounded-full" style={{background: planet.color}}></div>
        <div>
          <span className="text-sm font-bold text-white">{planet.name}</span>
          <span className="text-[10px] text-white/30 ml-2">{info.type}</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 mb-4">
        {[
          ['Diameter', info.diameter],
          ['Mass', info.mass],
          ['Temperature', info.temp],
        ].filter(([,v]) => v).map(([label, val]) => (
          <div key={label} className="stat-pill">
            <span className="text-xs font-mono font-bold text-white/80">{val}</span>
            <span className="text-[8px] text-white/25 uppercase tracking-wider mt-1">{label}</span>
          </div>
        ))}
      </div>
      {info.fact && (
        <div className="text-[11px] text-white/50 bg-white/5 border border-white/10 rounded-lg p-3 italic leading-relaxed">
          💡 {info.fact}
        </div>
      )}
    </div>
  )
}

const TYPE_CONFIG = {
  iss:            { icon: '🛰', label: 'ISS Details',    gradient: 'from-cyan-500/15' },
  earthquake:     { icon: '🌍', label: 'Seismic Event',  gradient: 'from-orange-500/15' },
  launch:         { icon: '🚀', label: 'Launch Details', gradient: 'from-green-500/15' },
  asteroid:       { icon: '☄️', label: 'Asteroid Data',  gradient: 'from-gray-500/15' },
  natural_event:  { icon: '⚠️', label: 'Natural Event',  gradient: 'from-yellow-500/15' },
  planet:         { icon: '🪐', label: 'Celestial Body', gradient: 'from-purple-500/15' },
}

export default function MarkerDetailPanel() {
  const { selectedMarker, setSelectedMarker } = useSpaceStore()

  if (!selectedMarker) return null

  const { type, data } = selectedMarker
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.launch

  return (
    <div className="fixed bottom-24 left-4 w-80 max-h-[75vh] glass-panel overflow-hidden flex flex-col z-50">
      {}
      <div className={`px-4 py-2.5 border-b border-white/10 flex justify-between items-center bg-gradient-to-r ${config.gradient} to-transparent`}>
        <div className="text-xs font-bold text-white uppercase tracking-wider">
          {config.icon}  {config.label}
        </div>
        <button onClick={() => setSelectedMarker(null)} className="text-white/40 hover:text-white transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {}
      <div className="overflow-y-auto flex-1 p-4 custom-scrollbar">
        {type === 'iss' && <ISSPanel data={data} />}
        {type === 'earthquake' && <EarthquakePanel data={data} />}
        {type === 'launch' && <LaunchPanel data={data} />}
        {type === 'asteroid' && <AsteroidPanel data={data} />}
        {type === 'natural_event' && <NaturalEventPanel data={data} />}
        {type === 'planet' && <PlanetPanel data={data} />}
      </div>
    </div>
  )
}
