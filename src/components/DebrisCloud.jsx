import { useRef, useEffect, useState, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import useSpaceStore from '../store/useSpaceStore'

const COLORS = {
  PAYLOAD:      new THREE.Color('#00e5a0'),
  ROCKET_BODY:  new THREE.Color('#ff9933'),
  DEBRIS:       new THREE.Color('#ff4444'),
  REENTRY:      new THREE.Color('#ffee00'),
}

export default function DebrisCloud() {
  const payloadRef = useRef()
  const rocketRef = useRef()
  const debrisRef = useRef()

  const satellites = useSpaceStore(s => s.satellites)
  const selectedObject = useSpaceStore(s => s.selectedObject)
  const setSelectedObject = useSpaceStore(s => s.setSelectedObject)
  const filters = useSpaceStore(s => s.filters)
  
  const [positions, setPositions] = useState(null)
  const workerRef = useRef(null)
  
  
  const dummy = useMemo(() => new THREE.Object3D(), [])

  
  const { payloadIds, rocketIds, debrisIds } = useMemo(() => {
    const p = [], r = [], d = []
    satellites.forEach((sat, i) => {
      if (sat.objectType === 'PAYLOAD') p.push(i)
      else if (sat.objectType === 'ROCKET_BODY') r.push(i)
      else d.push(i)
    })
    return { payloadIds: p, rocketIds: r, debrisIds: d }
  }, [satellites])

  useEffect(() => {
    if (satellites.length === 0) return
    workerRef.current = new Worker(new URL('../workers/propagator.worker.js', import.meta.url), { type: 'module' })
    workerRef.current.postMessage({ type: 'INIT', payload: { satellites } })
    workerRef.current.onmessage = (e) => {
      if (e.data.type === 'POSITIONS') setPositions(e.data)
    }
    return () => workerRef.current?.terminate()
  }, [satellites])

  const simulatedTime = useSpaceStore(s => s.simulatedTime)
  const speedMultiplier = useSpaceStore(s => s.speedMultiplier)
  const isPaused = useSpaceStore(s => s.isPaused)
  
  useEffect(() => {
    workerRef.current?.postMessage({
      type: 'SET_TIME',
      payload: { time: simulatedTime.getTime(), speed: speedMultiplier, isPaused }
    })
  }, [simulatedTime, speedMultiplier, isPaused])

  useFrame(() => {
    if (!positions) return
    const { positions: pos, alive, altitudes } = positions

    const updateMesh = (ref, indices, baseColor) => {
      if (!ref.current) return
      
      for (let j = 0; j < indices.length; j++) {
        const i = indices[j]
        const sat = satellites[i]
        const alt = altitudes ? altitudes[i] : (sat.alt || 0)

        let show = alive[i]
        if (show) {
          if (!filters.showActive && sat.objectType === 'PAYLOAD') show = false
          else if (!filters.showDebris && sat.objectType === 'DEBRIS') show = false
          else if (!filters.showRocketBodies && sat.objectType === 'ROCKET_BODY') show = false
          else if (filters.searchQuery && !sat.name.toLowerCase().includes(filters.searchQuery.toLowerCase())) show = false
          else if (alt && (alt < filters.altitudeMin || alt > filters.altitudeMax)) show = false
        }

        if (!show) {
          dummy.position.set(0, 0, 0)
          dummy.scale.setScalar(0)
        } else {
          dummy.position.set(pos[i*3], pos[i*3+1], pos[i*3+2])
          
          if (sat.objectType === 'ROCKET_BODY' || sat.objectType === 'PAYLOAD') {
             dummy.lookAt(0, 0, 0) 
          }
          
          
          if (selectedObject && selectedObject.id === sat.id) {
             dummy.scale.setScalar(4) 
          } else {
             dummy.scale.setScalar(1)
          }
          
          let color = baseColor
          if (alt < 120) color = COLORS.REENTRY
          ref.current.setColorAt(j, color)
        }
        dummy.updateMatrix()
        ref.current.setMatrixAt(j, dummy.matrix)
      }
      ref.current.instanceMatrix.needsUpdate = true
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
      
      
      
      
      if (!ref.current.geometry.boundingSphere) {
         ref.current.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0,0,0), 20)
      }
    }

    updateMesh(payloadRef, payloadIds, COLORS.PAYLOAD)
    updateMesh(rocketRef, rocketIds, COLORS.ROCKET_BODY)
    updateMesh(debrisRef, debrisIds, COLORS.DEBRIS)
  })

  
  const { raycaster, gl } = useThree()
  
  useEffect(() => {
    const handleGlobalClick = (e) => {
      if (!positions || !satellites || satellites.length === 0) return
      
      const hitRay = raycaster.ray
      let closestSat = null
      let minDistanceSq = Infinity

      for (let i = 0; i < satellites.length; i++) {
        if (!positions.alive[i]) continue
        
        const sat = satellites[i]
        if (!filters.showActive && sat.objectType === 'PAYLOAD') continue
        if (!filters.showDebris && sat.objectType === 'DEBRIS') continue
        if (!filters.showRocketBodies && sat.objectType === 'ROCKET_BODY') continue
        
        const pt = new THREE.Vector3(
          positions.positions[i*3],
          positions.positions[i*3+1],
          positions.positions[i*3+2]
        )
        const distSq = hitRay.distanceSqToPoint(pt)
        
        if (distSq < minDistanceSq) {
           minDistanceSq = distSq
           closestSat = sat
        }
      }

      
      
      if (closestSat && minDistanceSq < 0.0005) {
         setSelectedObject(closestSat)
      } else {
         setSelectedObject(null)
      }
    }

    const canvas = gl.domElement
    canvas.addEventListener('dblclick', handleGlobalClick) 
    canvas.addEventListener('click', handleGlobalClick)
    
    return () => {
       canvas.removeEventListener('click', handleGlobalClick)
       canvas.removeEventListener('dblclick', handleGlobalClick)
    }
  }, [positions, satellites, filters, raycaster, setSelectedObject, gl])

  if (satellites.length === 0) return null

  return (
    <group>

      {}
      {payloadIds.length > 0 && (
        <instancedMesh ref={payloadRef} args={[null, null, payloadIds.length]} frustumCulled={false}>
          <boxGeometry args={[0.035, 0.008, 0.022]} />
          <meshStandardMaterial 
            metalness={0.95} 
            roughness={0.08} 
            envMapIntensity={1.5}
          />
        </instancedMesh>
      )}
      
      {}
      {rocketIds.length > 0 && (
        <instancedMesh ref={rocketRef} args={[null, null, rocketIds.length]} frustumCulled={false}>
          <cylinderGeometry args={[0.004, 0.01, 0.06, 6]} />
          <meshStandardMaterial 
            metalness={0.75} 
            roughness={0.3}
          />
        </instancedMesh>
      )}

      {}
      {debrisIds.length > 0 && (
        <instancedMesh ref={debrisRef} args={[null, null, debrisIds.length]} frustumCulled={false}>
          <dodecahedronGeometry args={[0.012, 0]} />
          <meshStandardMaterial 
            metalness={0.35} 
            roughness={0.95}
            emissive="#220000"
            emissiveIntensity={0.3}
          />
        </instancedMesh>
      )}
    </group>
  )
}
