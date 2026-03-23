import React from 'react'
import useSpaceStore from '../store/useSpaceStore'

export default function CatalogPanel() {
  const satellites = useSpaceStore(s => s.satellites)
  const filters = useSpaceStore(s => s.filters)
  const selectedObject = useSpaceStore(s => s.selectedObject)
  const setSelectedObject = useSpaceStore(s => s.setSelectedObject)

  const [page, setPage] = React.useState(0)
  const [isOpen, setIsOpen] = React.useState(false)
  const PER_PAGE = 50

  const filtered = React.useMemo(() => {
    return satellites.filter(sat => {
      if (!filters.showActive && sat.objectType === 'PAYLOAD') return false
      if (!filters.showDebris && sat.objectType === 'DEBRIS') return false
      if (!filters.showRocketBodies && sat.objectType === 'ROCKET_BODY') return false
      if (filters.searchQuery && !sat.name.toLowerCase().includes(filters.searchQuery.toLowerCase())) return false
      return true
    })
  }, [satellites, filters])

  const pageData = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE)
  const totalPages = Math.ceil(filtered.length / PER_PAGE)

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed left-4 top-[50%] -translate-y-1/2 z-50 glass-panel-sm px-2 py-4 text-white/40 hover:text-white/80 transition-all hover:bg-white/5 cursor-pointer"
        title="Open Catalogue"
      >
        <div className="text-[9px] font-bold uppercase tracking-widest" style={{ writingMode: 'vertical-lr' }}>
          CATALOGUE ({filtered.length.toLocaleString()})
        </div>
      </button>
    )
  }

  return (
    <div className="fixed left-4 top-24 w-64 max-h-[70vh] glass-panel overflow-hidden flex flex-col z-50">
      {}
      <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center">
        <div>
          <div className="text-xs font-bold text-white uppercase tracking-wider">Object Catalogue</div>
          <div className="text-[10px] text-white/30 font-mono mt-0.5">{filtered.length.toLocaleString()} objects</div>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-white/30 hover:text-white transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {}
      <div className="overflow-y-auto flex-1 custom-scrollbar">
        {pageData.map(sat => {
          const isSelected = selectedObject?.noradId === sat.noradId
          const colorDot = sat.objectType === 'PAYLOAD' ? 'bg-green-500' : sat.objectType === 'ROCKET_BODY' ? 'bg-orange-500' : 'bg-red-500'

          return (
            <button
              key={sat.noradId}
              onClick={() => setSelectedObject(sat)}
              className={`w-full text-left px-4 py-2 flex items-center gap-2.5 border-b border-white/5 transition-all text-xs
                ${isSelected 
                  ? 'bg-purple-500/15 border-l-2 border-l-purple-500' 
                  : 'hover:bg-white/5 border-l-2 border-l-transparent'
                }`}
            >
              <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${colorDot}`}></div>
              <div className="min-w-0 flex-1">
                <div className={`font-mono truncate ${isSelected ? 'text-white' : 'text-white/60'}`}>{sat.name}</div>
              </div>
              <span className="text-[9px] text-white/20 font-mono shrink-0">{sat.noradId}</span>
            </button>
          )
        })}
      </div>

      {}
      {totalPages > 1 && (
        <div className="px-4 py-2.5 border-t border-white/10 flex justify-between items-center">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="text-[10px] text-white/40 hover:text-white disabled:opacity-20 transition-colors font-mono"
          >
            ← prev
          </button>
          <span className="text-[9px] text-white/20 font-mono">{page + 1} / {totalPages}</span>
          <button
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="text-[10px] text-white/40 hover:text-white disabled:opacity-20 transition-colors font-mono"
          >
            next →
          </button>
        </div>
      )}
    </div>
  )
}
