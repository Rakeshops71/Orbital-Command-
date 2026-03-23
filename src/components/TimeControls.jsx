import useSpaceStore from '../store/useSpaceStore'
import { format } from 'date-fns'

const SPEED_PRESETS = [
  { label: '1×', value: 1 },
  { label: '1m/s', value: 60 },
  { label: '1h/s', value: 3600 },
  { label: '1d/s', value: 86400 },
  { label: '1y/s', value: 86400 * 365 },
]

export default function TimeControls() {
  const { simulatedTime, speedMultiplier, isPaused, setSpeed, togglePause, jumpToDate } = useSpaceStore()
  const store = useSpaceStore()

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
      <div className="pointer-events-auto mx-auto max-w-4xl mb-4 glass-panel px-5 py-3 flex items-center gap-3">

        {}
        <button 
          onClick={togglePause} 
          className={`icon-btn ${isPaused ? '' : 'active'}`}
          title={isPaused ? 'Play (Space)' : 'Pause (Space)'}
        >
          {isPaused ? '▶' : '⏸'}
        </button>

        {}
        <div className="flex flex-col gap-0.5 min-w-[180px]">
          <div className="text-xs font-mono text-white/90 tracking-wide">
            {format(simulatedTime, 'yyyy MMM dd')}
          </div>
          <div className="text-[10px] font-mono text-cyan-400/80 tracking-wider">
            {format(simulatedTime, 'HH:mm:ss')} UTC
          </div>
        </div>

        {}
        <div className="w-px h-7 bg-white/10"></div>

        {}
        <input
          type="datetime-local"
          className="bg-white/5 text-white/70 text-[10px] rounded-lg px-2.5 py-1.5 border border-white/10 outline-none hover:border-white/20 focus:border-purple-500/50 transition-all font-mono"
          style={{ colorScheme: 'dark' }}
          onChange={e => jumpToDate(new Date(e.target.value))}
          title="Jump to date"
        />

        {}
        <button
          onClick={() => jumpToDate(new Date())}
          className="icon-btn"
          title="Reset to now (R)"
        >
          ↻
        </button>

        {}
        <div className="w-px h-7 bg-white/10"></div>

        {}
        <div className="flex gap-1.5 ml-auto">
          {SPEED_PRESETS.map(p => (
            <button
              key={p.value}
              onClick={() => setSpeed(p.value)}
              className={`speed-chip ${speedMultiplier === p.value ? 'active' : ''}`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {}
        <div className="w-px h-7 bg-white/10"></div>

        {}
        <div className="flex gap-1.5">
          <button 
            onClick={() => store.setActivePanel(store.activePanel === 'conjunction' ? null : 'conjunction')}
            className={`icon-btn text-[10px] font-bold ${store.activePanel === 'conjunction' ? 'active' : ''}`}
            title="Conjunctions (J)"
          >J</button>
          <button 
            onClick={() => store.setActivePanel(store.activePanel === 'weather' ? null : 'weather')}
            className={`icon-btn text-[10px] font-bold ${store.activePanel === 'weather' ? 'active' : ''}`}
            title="Space Weather (W)"
          >W</button>
        </div>
      </div>
    </div>
  )
}
