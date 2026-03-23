import { create } from 'zustand'

const useSpaceStore = create((set, get) => ({
  
  satellites: [],           
  setSatellites: (sats) => set({ satellites: sats }),

  
  simulatedTime: new Date(),           
  speedMultiplier: 1,                  
  isPaused: false,
  setSimulatedTime: (t) => set({ simulatedTime: t }),
  setSpeed: (s) => set({ speedMultiplier: s }),
  togglePause: () => set(s => ({ isPaused: !s.isPaused })),
  jumpToDate: (date) => set({ simulatedTime: new Date(date) }),

  
  selectedObject: null,     
  setSelectedObject: (obj) => set({ selectedObject: obj }),
  
  
  earthMap: 'daymap',
  setEarthMap: (map) => set({ earthMap: map }),

  
  launches: [],
  setLaunches: (l) => set({ launches: l }),
  asteroids: [],
  setAsteroids: (a) => set({ asteroids: a }),
  
  spaceWeather: null,
  setSpaceWeather: (sw) => set({ spaceWeather: sw }),
  cmeEvents: [],
  setCmeEvents: (cme) => set({ cmeEvents: cme }),
  earthquakes: [],
  setEarthquakes: (eq) => set({ earthquakes: eq }),
  naturalEvents: [],
  setNaturalEvents: (ne) => set({ naturalEvents: ne }),
  issData: null,
  setIssData: (iss) => set({ issData: iss }),
  issCrew: [],
  setIssCrew: (crew) => set({ issCrew: crew }),

  
  selectedMarker: null,  
  setSelectedMarker: (m) => set({ selectedMarker: m }),

  
  conjunctions: [],         
  setConjunctions: (c) => set({ conjunctions: c }),
  globalConjunctions: [],
  setGlobalConjunctions: (c) => set({ globalConjunctions: c }),

  
  activePanel: null,        
  setActivePanel: (p) => set({ activePanel: p }),

  
  cameraTarget: null,  
  setCameraTarget: (t) => set({ cameraTarget: t }),
  
  globalScanStatus: 'idle', 
  globalScanProgress: 0,
  setGlobalScanStatus: (s, p = 0) => set({ globalScanStatus: s, globalScanProgress: p }),

  
  filters: {
    showActive: true,
    showDebris: true,
    showRocketBodies: true,
    countries: [],           
    altitudeMin: 200,        
    altitudeMax: 40000,      
    searchQuery: '',
  },
  setFilter: (key, val) => set(s => ({
    filters: { ...s.filters, [key]: val }
  })),

  
  isLoading: true,
  loadingProgress: 0,        
  setLoading: (loading, progress = 0) => set({ isLoading: loading, loadingProgress: progress }),
}))

export default useSpaceStore
