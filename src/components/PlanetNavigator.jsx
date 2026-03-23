import useSpaceStore from '../store/useSpaceStore'

const BODIES = [
  { name: 'Sun',     emoji: '☀️', orbit: 0,   color: '#FDB813', size: 10.0 },
  { name: 'Mercury', emoji: '☿️', orbit: 25,  color: '#8c7e6f', size: 0.20 },
  { name: 'Venus',   emoji: '♀️', orbit: 40,  color: '#c9a96e', size: 0.48 },
  { name: 'Earth',   emoji: '🌍', orbit: 55,  color: '#3b82f6', size: 1.0 },
  { name: 'Moon',    emoji: '🌙', orbit: 2.8, color: '#9ca3af', size: 0.14 },
  { name: 'Mars',    emoji: '♂️', orbit: 80,  color: '#c1440e', size: 0.27 },
  { name: 'Jupiter', emoji: '♃',  orbit: 150, color: '#c88b3a', size: 2.0 },
  { name: 'Saturn',  emoji: '🪐', orbit: 230, color: '#e3ce8a', size: 1.7 },
  { name: 'Uranus',  emoji: '⛢',  orbit: 330, color: '#73c3d5', size: 0.8 },
  { name: 'Neptune', emoji: '♆',  orbit: 430, color: '#3f54ba', size: 0.75 },
]

export default function PlanetNavigator() {
  const { setSelectedMarker, setCameraTarget } = useSpaceStore()

  const flyTo = (body) => {
    
    
    const store = useSpaceStore.getState()
    store.setCameraTarget({
      name: body.name,
      orbit: body.orbit,
      zoom: body.name === 'Sun' ? 30 : body.name === 'Earth' ? 3 : Math.max(body.size * 3, 2.5)
    })
    setSelectedMarker({ 
      type: 'planet', 
      data: { name: body.name, color: body.color }
    })
  }

  return (
    <div className="fixed right-4 top-1/2 -translate-y-1/2 z-50 pointer-events-auto">
      <div className="glass-panel py-3 px-1.5 flex flex-col gap-0.5 items-center">
        <div className="text-[8px] text-white/20 uppercase tracking-widest font-bold mb-1 px-1" 
             style={{ writingMode: 'vertical-lr' }}>
        </div>
        {BODIES.map(body => (
          <button
            key={body.name}
            onClick={() => flyTo(body)}
            className="group relative w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/10 transition-all"
            title={body.name}
          >
            <span className="text-base">{body.emoji}</span>
            
            {}
            <div className="absolute right-full mr-2 px-2.5 py-1 glass-panel-sm text-[10px] text-white font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              {body.name}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
