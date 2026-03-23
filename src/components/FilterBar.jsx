import React from 'react'
import useSpaceStore from '../store/useSpaceStore'

export default function FilterBar() {
  const { satellites, earthMap, setEarthMap, filters, setFilter, launches, asteroids, earthquakes, naturalEvents, spaceWeather } = useSpaceStore()

  const visibleCount = React.useMemo(() => {
    if (!satellites) return 0
    return satellites.filter(sat => {
      if (!filters.showActive && sat.objectType === 'PAYLOAD') return false
      if (!filters.showDebris && sat.objectType === 'DEBRIS') return false
      if (!filters.showRocketBodies && sat.objectType === 'ROCKET_BODY') return false
      if (filters.searchQuery && !sat.name.toLowerCase().includes(filters.searchQuery.toLowerCase())) return false
      return true
    }).length
  }, [satellites, filters])

  const payloads = satellites.filter(s => s.objectType === 'PAYLOAD').length
  const debris = satellites.filter(s => s.objectType === 'DEBRIS').length
  const rockets = satellites.filter(s => s.objectType === 'ROCKET_BODY').length

  return (
    <div className="fixed top-0 left-0 right-0 p-4 flex justify-between items-start pointer-events-none z-40">
      {}
      <div className="pointer-events-auto glass-panel px-5 py-4 max-w-md">
        
        {}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse relative animate-pulse-ring" style={{color: '#22c55e'}}></div>
          <span className="text-sm font-bold tracking-tight text-white">ORBITAL COMMAND</span>
          <span className="text-[9px] text-white/20 font-mono ml-auto">v2.0</span>
        </div>

        {}
        <div className="grid grid-cols-4 gap-2 mb-3">
          <div className="stat-pill">
            <span className="text-lg font-mono font-bold text-white">{visibleCount.toLocaleString()}</span>
            <span className="text-[8px] text-white/30 uppercase tracking-wider mt-0.5">Tracked</span>
          </div>
          <div className="stat-pill">
            <span className="text-lg font-mono font-bold text-green-400">{payloads.toLocaleString()}</span>
            <span className="text-[8px] text-white/30 uppercase tracking-wider mt-0.5">Payloads</span>
          </div>
          <div className="stat-pill">
            <span className="text-lg font-mono font-bold text-red-400">{debris.toLocaleString()}</span>
            <span className="text-[8px] text-white/30 uppercase tracking-wider mt-0.5">Debris</span>
          </div>
          <div className="stat-pill">
            <span className="text-lg font-mono font-bold text-orange-400">{rockets.toLocaleString()}</span>
            <span className="text-[8px] text-white/30 uppercase tracking-wider mt-0.5">Rockets</span>
          </div>
        </div>

        {}
        <div className="flex flex-wrap items-center gap-3">
          <input 
            type="text" 
            placeholder="🔍 Search objects..." 
            value={filters.searchQuery}
            onChange={(e) => setFilter('searchQuery', e.target.value)}
            className="bg-white/5 text-white text-xs px-3 py-1.5 rounded-lg border border-white/10 outline-none w-36 focus:border-cyan-500/40 focus:bg-white/8 transition-all placeholder:text-white/20"
          />
          
          {[
            { key: 'showActive', label: 'Payloads', color: 'green', checked: filters.showActive },
            { key: 'showDebris', label: 'Debris', color: 'red', checked: filters.showDebris },
            { key: 'showRocketBodies', label: 'Rockets', color: 'orange', checked: filters.showRocketBodies }
          ].map(f => (
            <label key={f.key} className="flex items-center gap-1.5 text-[11px] cursor-pointer group">
              <input 
                type="checkbox" 
                checked={f.checked} 
                onChange={(e) => setFilter(f.key, e.target.checked)} 
                className={`accent-${f.color}-500 w-3 h-3`}
              />
              <span className={`text-${f.color}-400/80 group-hover:text-${f.color}-400 transition-colors font-medium`}>{f.label}</span>
            </label>
          ))}
        </div>
      </div>

      {}
      <div className="pointer-events-auto flex flex-col gap-3 items-end">
        {}
        <div className="glass-panel-sm flex items-center gap-1.5 px-2 py-1.5">
          {['daymap', 'nightmap', 'clouds', 'epic'].map(map => (
            <button
              key={map}
              onClick={() => setEarthMap(map)}
              className={`px-3 py-1 rounded-lg text-[10px] font-semibold transition-all uppercase tracking-wider
                ${earthMap === map
                  ? 'bg-gradient-to-r from-purple-500/40 to-cyan-500/30 text-white border border-purple-500/30 glow-purple'
                  : 'text-white/40 hover:text-white/70 hover:bg-white/5'
                }`}
            >
              {map === 'daymap' ? 'Day' : map === 'nightmap' ? 'Night' : map === 'clouds' ? 'Clouds' : 'NASA'}
            </button>
          ))}
        </div>

        {}
        <div className="flex flex-col gap-1.5">
          {spaceWeather && (
            <div className={`glass-panel-sm px-3 py-1.5 flex items-center gap-2 text-[10px] ${spaceWeather.kpIndex >= 5 ? 'glow-red' : ''}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${spaceWeather.kpIndex >= 5 ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></span>
              <span className="text-white/50">Kp</span>
              <span className={`font-mono font-bold ${spaceWeather.kpIndex >= 5 ? 'text-red-400' : 'text-green-400'}`}>{spaceWeather.kpIndex}</span>
              <span className="text-white/20">|</span>
              <span className="text-white/50">F10.7</span>
              <span className="font-mono font-bold text-yellow-400">{spaceWeather.solarFlux}</span>
            </div>
          )}

          {earthquakes.length > 0 && (
            <div className="glass-panel-sm px-3 py-1.5 flex items-center gap-2 text-[10px]">
              <span className="text-orange-400">🌍</span>
              <span className="text-white/50">{earthquakes.length} seismic events</span>
            </div>
          )}

          {asteroids.length > 0 && (
            <div className="glass-panel-sm px-3 py-1.5 flex items-center gap-2 text-[10px]">
              <span className="text-white/60">☄️</span>
              <span className="text-white/50">{asteroids.length} NEOs this week</span>
            </div>
          )}

          {naturalEvents && naturalEvents.length > 0 && (
            <div className="glass-panel-sm px-3 py-1.5 flex items-center gap-2 text-[10px]">
              <span className="text-orange-400">🔥</span>
              <span className="text-white/50">{naturalEvents.length} active events</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
