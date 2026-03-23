
import { useEffect, useRef } from 'react'
import useSpaceStore from '../store/useSpaceStore'
import { format, formatDistanceToNow } from 'date-fns'

export default function ConjunctionPanel() {
  const {
    satellites, simulatedTime,
    conjunctions, 
    globalConjunctions, setGlobalConjunctions,
    globalScanStatus, setGlobalScanStatus, globalScanProgress,
    setActivePanel, setSelectedObject
  } = useSpaceStore()

  const scanWorkerRef = useRef(null)

  
  const runGlobalScan = () => {
    if (globalScanStatus === 'running') return
    setGlobalScanStatus('running', 0)

    scanWorkerRef.current = new Worker(
      new URL('../workers/globalScan.worker.js', import.meta.url),
      { type: 'module' }
    )
    scanWorkerRef.current.postMessage({
      satellites: satellites.map(s => ({ name: s.name, noradId: s.noradId, satrec: s.satrec, objectType: s.objectType })),
      startTime: simulatedTime.getTime(),
    })
    scanWorkerRef.current.onmessage = (e) => {
      if (e.data.type === 'PROGRESS') setGlobalScanStatus('running', e.data.progress)
      if (e.data.type === 'RESULT') {
        setGlobalConjunctions(e.data.conjunctions)
        setGlobalScanStatus('done', 100)
        scanWorkerRef.current?.terminate()
      }
    }
  }

  const allConjunctions = [...conjunctions, ...globalConjunctions]
    .filter((c, i, arr) => arr.findIndex(x => x.noradA === c.noradA && x.noradB === c.noradB) === i)
    .sort((a, b) => a.distanceKm - b.distanceKm)

  const dangers  = allConjunctions.filter(c => c.severity === 'DANGER')
  const warnings = allConjunctions.filter(c => c.severity === 'WARNING')

  return (
    <div className="fixed top-24 right-4 w-96 max-h-[85vh] bg-black/90 backdrop-blur border border-white/10 rounded-xl overflow-hidden flex flex-col z-50">

      {}
      <div className="px-4 py-3 border-b border-white/10 flex justify-between items-start">
        <div>
          <div className="text-sm font-medium text-white">Conjunction Risk Dashboard</div>
          <div className="text-xs text-white/40 mt-0.5">
            {dangers.length} danger · {warnings.length} warning
          </div>
        </div>
        <div className="flex flex-col gap-2 items-end">
          <button onClick={() => setActivePanel(null)} className="text-white/40 hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          <button
            onClick={runGlobalScan}
            disabled={globalScanStatus === 'running'}
            className="text-xs px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400 rounded-lg disabled:opacity-50"
          >
            {globalScanStatus === 'idle' && 'Scan all objects'}
            {globalScanStatus === 'running' && `Scanning ${globalScanProgress}%`}
            {globalScanStatus === 'done' && 'Re-scan'}
          </button>
        </div>
      </div>

      {}
      {globalScanStatus === 'running' && (
        <div className="h-0.5 bg-white/10">
          <div
            className="h-full bg-red-500 transition-all duration-300"
            style={{ width: `${globalScanProgress}%` }}
          />
        </div>
      )}

      {}
      {(dangers.length > 0 || warnings.length > 0) && (
        <div className="grid grid-cols-2 gap-2 p-3 border-b border-white/10">
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2 text-center">
            <div className="text-2xl font-mono font-bold text-red-400">{dangers.length}</div>
            <div className="text-xs text-red-400/70">CRITICAL (&lt;5km)</div>
          </div>
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-2 text-center">
            <div className="text-2xl font-mono font-bold text-yellow-400">{warnings.length}</div>
            <div className="text-xs text-yellow-400/70">WARNING (&lt;25km)</div>
          </div>
        </div>
      )}

      {}
      <div className="overflow-y-auto flex-1 custom-scrollbar">
        {allConjunctions.length === 0 && (
          <div className="p-8 text-center text-white/30 text-xs leading-relaxed">
            {globalScanStatus === 'idle'
              ? 'Click "Scan all objects" to find conjunction risks across the entire catalogue using background clustered computing.'
              : 'No conjunctions found within thresholds'}
          </div>
        )}

        {allConjunctions.map((c, i) => {
          const tcaDate = c.tcaTime ? new Date(c.tcaTime) : null
          const isPast = tcaDate && tcaDate < new Date()
          const isDanger = c.severity === 'DANGER'

          return (
            <div
              key={i}
              className={`p-3 border-b border-white/5 hover:bg-white/5 cursor-pointer ${
                isDanger ? 'border-l-2 border-l-red-500' : 'border-l-2 border-l-yellow-500'
              }`}
            >
              <div className="flex justify-between items-start mb-1.5">
                <span className={`text-[#9px] font-bold px-1.5 py-0.5 rounded tracking-widest uppercase ${
                  isDanger ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                } ${isDanger && !isPast ? 'animate-pulse' : ''}`}>
                  {c.severity}
                </span>
                <span className={`text-sm font-mono font-bold ${isDanger ? 'text-red-400' : 'text-yellow-400'}`}>
                  {c.distanceKm.toFixed(1)} km
                </span>
              </div>

              <div className="text-xs text-white/80 font-mono mb-0.5 truncate">{c.objectA}</div>
              <div className="text-[#10px] text-white/40 mb-1.5 truncate">↔ {c.objectB}</div>

              {tcaDate && (
                <div className="flex justify-between text-[11px]">
                  <span className="text-white/30">Closest approach</span>
                  <span className={isPast ? 'text-white/30' : 'text-white/70'}>
                    {isPast
                      ? `${formatDistanceToNow(tcaDate)} ago`
                      : `in ${formatDistanceToNow(tcaDate)}`
                    }
                  </span>
                </div>
              )}
              {tcaDate && (
                <div className="text-[10px] text-white/20 mt-0.5 font-mono">
                  {format(tcaDate, 'yyyy-MM-dd HH:mm:ss')} UTC
                </div>
              )}

              {tcaDate && !isPast && (
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      const store = useSpaceStore.getState()
                      store.jumpToDate(new Date(c.tcaTime - 3600000)) 
                      const obj = store.satellites.find(s => s.noradId === c.noradA)
                      if (obj) store.setSelectedObject(obj)
                    }}
                    className="text-[10px] px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-white/60 transition-colors"
                  >
                    Jump to -1 Hour
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      const obj = useSpaceStore.getState().satellites.find(s => s.noradId === c.noradA)
                      if (obj) useSpaceStore.getState().setSelectedObject(obj)
                    }}
                    className="text-[10px] px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-white/60 transition-colors"
                  >
                    Track Primary
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
