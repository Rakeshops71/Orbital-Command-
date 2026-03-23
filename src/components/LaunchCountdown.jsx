import { useState, useEffect } from 'react'
import useSpaceStore from '../store/useSpaceStore'

function useCountdown(targetDate) {
  const [remaining, setRemaining] = useState(null)

  useEffect(() => {
    if (!targetDate) return
    const target = new Date(targetDate).getTime()

    const tick = () => {
      const diff = target - Date.now()
      if (diff <= 0) { setRemaining('LIFTOFF'); return }
      
      const d = Math.floor(diff / 86400000)
      const h = Math.floor((diff % 86400000) / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      
      let str = `T- `
      if (d > 0) str += `${d}d `
      str += `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
      setRemaining(str)
    }

    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [targetDate])

  return remaining
}

export default function LaunchCountdown() {
  const launches = useSpaceStore(s => s.launches)
  const setSelectedMarker = useSpaceStore(s => s.setSelectedMarker)
  const next = launches[0]
  const countdown = useCountdown(next?.net)

  if (!next) return null

  const isLiftoff = countdown === 'LIFTOFF'

  return (
    <div
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 pointer-events-auto cursor-pointer"
      onClick={() => setSelectedMarker({ type: 'launch', data: next })}
    >
      <div className={`glass-panel px-6 py-3 text-center transition-all hover:scale-[1.02] ${isLiftoff ? 'glow-red' : 'glow-green'}`}>
        {}
        <div className="flex items-center gap-3">
          <div className="text-xl">🚀</div>
          <div className="text-left">
            <div className="text-[9px] text-white/40 uppercase tracking-[0.2em] font-bold mb-0.5">
              {next.rocketName} · {next.padCountry ?? 'ORBITAL'}
            </div>
            <div className="text-xs text-white font-medium truncate max-w-56">{next.name}</div>
          </div>
        </div>
        
        {}
        <div className={`text-xl font-mono font-bold mt-2 ${isLiftoff ? 'text-red-400 animate-pulse' : 'text-green-400'}`}>
          {countdown ?? 'SYNCING...'}
        </div>
        
        <div className="text-[9px] text-white/20 mt-1 uppercase tracking-widest">Click for details</div>
      </div>
    </div>
  )
}
