import useSpaceStore from '../store/useSpaceStore'

export default function LoadingOverlay() {
  const { isLoading, loadingProgress } = useSpaceStore()

  if (!isLoading) return null

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black">
      {}
      <div className="flex flex-col items-center gap-6">
        
        {}
        <div className="relative w-20 h-20">
          <div className="w-20 h-20 rounded-full border-2 border-cyan-500/30 animate-spin" style={{ animationDuration: '3s' }}></div>
          <div className="absolute inset-2 rounded-full border-2 border-purple-500/40 animate-spin" style={{ animationDuration: '2s', animationDirection: 'reverse' }}></div>
          <div className="absolute inset-4 rounded-full border-2 border-blue-400/50 animate-spin" style={{ animationDuration: '1.5s' }}></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse"></div>
          </div>
        </div>

        {}
        <div className="text-center">
          <div className="text-2xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
            ORBITAL COMMAND
          </div>
          <div className="text-xs text-white/30 mt-1.5 uppercase tracking-[0.3em] font-medium">
            Space Debris Tracker
          </div>
        </div>

        {}
        <div className="w-64">
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-500 ease-out relative shimmer" 
              style={{ 
                width: `${loadingProgress}%`,
                background: 'linear-gradient(90deg, #00e5ff, #a855f7, #3b82f6)'
              }}
            />
          </div>
          <div className="flex justify-between mt-2.5">
            <span className="text-[10px] text-white/25 font-mono">{loadingProgress}%</span>
            <span className="text-[10px] text-white/25 font-mono">
              {loadingProgress < 50 ? 'Fetching orbital data...' : loadingProgress < 80 ? 'Parsing TLE elements...' : 'Initializing WebGL...'}
            </span>
          </div>
        </div>
      </div>

      {}
      <div className="absolute bottom-6 text-[10px] text-white/15 tracking-widest uppercase">
        Powered by Celestrak · NASA · NOAA
      </div>
    </div>
  )
}
