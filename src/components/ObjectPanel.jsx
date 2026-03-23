import { useEffect, useState } from 'react'
import useSpaceStore from '../store/useSpaceStore'
import { getAltitude } from '../lib/parseTLE'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export default function ObjectPanel() {
  const { selectedObject, simulatedTime, setConjunctions, satellites } = useSpaceStore()
  const [altHistory, setAltHistory] = useState([])
  const [conjStatus, setConjStatus] = useState('idle')

  useEffect(() => {
    if (!selectedObject) return
    const data = []
    for (let day = 0; day <= 30; day++) {
      const t = new Date(simulatedTime.getTime() + day * 86400000)
      const alt = getAltitude(selectedObject.satrec, t)
      if (alt) data.push({ day, alt: Math.round(alt) })
    }
    setAltHistory(data)
  }, [selectedObject, simulatedTime])

  const runCollisionCheck = () => {
    if (!selectedObject) return
    setConjStatus('running')
    const currentAlt = getAltitude(selectedObject.satrec, simulatedTime)
    const candidates = satellites.filter(s => {
      if (s.noradId === selectedObject.noradId) return false
      const alt = getAltitude(s.satrec, simulatedTime)
      return alt && Math.abs(alt - currentAlt) < 200
    })

    const worker = new Worker(
      new URL('../workers/collision.worker.js', import.meta.url),
      { type: 'module' }
    )
    worker.postMessage({
      target: selectedObject,
      candidates,
      startTime: simulatedTime.getTime(),
      daysAhead: 7,
    })
    worker.onmessage = (e) => {
      if (e.data.type === 'RESULT') {
        setConjunctions(e.data.conjunctions)
        setConjStatus('done')
        worker.terminate()
      }
    }
  }

  if (!selectedObject) return null

  const alt = getAltitude(selectedObject.satrec, simulatedTime)
  const typeColor = selectedObject.objectType === 'PAYLOAD' ? 'green' : selectedObject.objectType === 'ROCKET_BODY' ? 'orange' : 'red'

  return (
    <div className="fixed top-20 right-4 w-80 glass-panel overflow-hidden flex flex-col max-h-[75vh] z-50">

      {}
      <div className={`px-4 py-3 border-b border-white/10 bg-gradient-to-r from-${typeColor}-500/10 to-transparent`}>
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0">
            <div className="font-mono text-sm font-bold text-white truncate">{selectedObject.name}</div>
            <div className="text-[10px] text-white/30 font-mono mt-0.5">NORAD #{selectedObject.noradId}</div>
          </div>
          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-${typeColor}-500/20 text-${typeColor}-400 border border-${typeColor}-500/20 ml-2 shrink-0`}>
            {selectedObject.objectType.replace('_', ' ')}
          </span>
        </div>
      </div>

      {}
      <div className="overflow-y-auto flex-1 p-4 custom-scrollbar">
        
        {}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {[
            ['Altitude', alt ? `${Math.round(alt)} km` : '—', 'text-cyan-400'],
            ['Launch Year', selectedObject.launchYear || '—', 'text-white/70'],
            ['Inclination', `${(selectedObject.satrec.inclo * 180 / Math.PI).toFixed(1)}°`, 'text-purple-400'],
            ['Period', `${(2 * Math.PI / selectedObject.satrec.no / 60).toFixed(1)} min`, 'text-yellow-400'],
          ].map(([label, value, color]) => (
            <div key={label} className="stat-pill">
              <span className={`text-sm font-mono font-bold ${color}`}>{value}</span>
              <span className="text-[8px] text-white/25 uppercase tracking-wider mt-1">{label}</span>
            </div>
          ))}
        </div>

        {}
        <div className="mb-4">
          <div className="text-[10px] text-white/30 uppercase tracking-wider font-semibold mb-2">Altitude — Next 30 Days</div>
          <div className="bg-white/3 rounded-lg p-2 border border-white/5">
            <ResponsiveContainer width="100%" height={90}>
              <LineChart data={altHistory}>
                <XAxis dataKey="day" tick={{ fontSize: 8, fill: 'rgba(255,255,255,0.2)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 8, fill: 'rgba(255,255,255,0.2)' }} domain={['auto', 'auto']} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  formatter={v => [`${v} km`, 'Altitude']}
                  labelFormatter={d => `Day +${d}`}
                />
                <Line type="monotone" dataKey="alt" stroke="url(#altGradient)" strokeWidth={2} dot={false} />
                <defs>
                  <linearGradient id="altGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#00e5ff" />
                  </linearGradient>
                </defs>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {}
        <button
          onClick={runCollisionCheck}
          disabled={conjStatus === 'running'}
          className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-50 
            ${conjStatus === 'done' 
              ? 'bg-green-500/15 border border-green-500/30 text-green-400' 
              : 'bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 glow-red'
            }`}
        >
          {conjStatus === 'idle' && '⚡ Scan for conjunctions (7 days)'}
          {conjStatus === 'running' && '⏳ Scanning orbital paths...'}
          {conjStatus === 'done' && '✓ Scan complete — press J for results'}
        </button>
      </div>
    </div>
  )
}
