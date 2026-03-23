import useSpaceStore from '../store/useSpaceStore'

export default function SpaceWeatherPanel() {
  const { spaceWeather, cmeEvents, setActivePanel } = useSpaceStore()

  if (!spaceWeather) return null

  const isStorm = spaceWeather.kpIndex >= 5

  return (
    <div className="fixed top-24 left-4 w-80 bg-black/90 backdrop-blur border border-white/10 rounded-xl overflow-hidden flex flex-col z-50 shadow-2xl transition-all">
      <div className="px-4 py-3 border-b border-white/10 flex justify-between items-start bg-gradient-to-r from-red-500/10 to-transparent">
        <div>
          <div className="text-sm font-bold text-white uppercase tracking-wider">Space Weather</div>
          <div className="text-[10px] text-white/50 mt-0.5 uppercase tracking-widest">NOAA SWPC & NASA DONKI Events</div>
        </div>
        <button onClick={() => setActivePanel(null)} className="text-white/40 hover:text-white transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <div className="p-4 grid grid-cols-2 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-lg p-3 relative overflow-hidden">
          <div className="text-[10px] text-white/50 mb-1 font-semibold uppercase tracking-widest">Kp Index</div>
          <div className={`text-4xl font-mono font-bold ${isStorm ? 'text-red-500 animate-pulse' : 'text-green-400'}`}>
            {spaceWeather.kpIndex}
          </div>
          <div className="text-[9px] text-white/40 mt-1 uppercase">{isStorm ? 'GEOMAGNETIC STORM' : 'Geomagnetic Quiet'}</div>
          {isStorm && <div className="absolute inset-0 bg-red-500/10 animate-pulse pointer-events-none"></div>}
        </div>
        <div className="bg-white/5 border border-white/10 rounded-lg p-3">
          <div className="text-[10px] text-white/50 mb-1 font-semibold uppercase tracking-widest">Solar Flux</div>
          <div className="text-4xl font-mono font-bold text-yellow-400">
            {spaceWeather.solarFlux}
          </div>
          <div className="text-[9px] text-white/40 mt-1 uppercase">F10.7 (sfu) Density</div>
        </div>
      </div>

      <div className="border-t border-white/10 p-4 pt-3">
        <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
            <div className="text-[10px] text-white/70 font-semibold uppercase tracking-wider">Recent DONKI CMEs</div>
        </div>
        
        <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
          {cmeEvents.length === 0 ? (
            <div className="text-xs text-white/30 text-center italic py-2">No active CMEs detected inbound</div>
          ) : cmeEvents.map((cme, i) => (
            <div key={i} className="bg-black/60 rounded p-2.5 border border-white/10 relative overflow-hidden shadow-inner flex flex-col gap-1">
               <div className="flex justify-between items-center relative z-10">
                 <span className="text-[9px] font-mono text-white/50">{cme.startTime.replace('Z','').replace('T',' ')}</span>
                 <span className="text-[9px] px-1.5 py-0.5 bg-orange-500/20 text-orange-400 border border-orange-500/20 rounded font-bold uppercase tracking-wider">
                   {cme.type.includes('C') ? 'HALO' : `TYPE ${cme.type}`}
                 </span>
               </div>
               <div className="flex items-end gap-1 relative z-10">
                 <span className="text-lg font-mono font-bold text-white/90">{cme.speed}</span>
                 <span className="text-[10px] text-white/40 pb-0.5">km/s vel</span>
               </div>
               
               {cme.note && <div className="text-[9px] text-white/40 line-clamp-2 leading-relaxed relative z-10 italic border-l border-white/10 pl-2 mt-1">{cme.note.substring(0, 100)}...</div>}
               <div className="absolute top-0 right-0 w-16 h-full bg-gradient-to-l from-orange-500/10 to-transparent pointer-events-none z-0"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
