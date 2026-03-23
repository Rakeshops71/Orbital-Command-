import { useRef, useEffect, useState } from 'react'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import useSpaceStore from '../store/useSpaceStore'
import * as satellite from 'satellite.js'

export default function OrbitPath() {
  const { selectedObject, simulatedTime } = useSpaceStore()
  const [points, setPoints] = useState([])

  useEffect(() => {
    if (!selectedObject) {
      setPoints([])
      return
    }

    const { satrec } = selectedObject
    
    const periodMin = 2 * Math.PI / satrec.no
    const pts = []
    const EARTH_RADIUS_KM = 6371
    const steps = 120

    for (let i = 0; i <= steps; i++) {
      const t = new Date(simulatedTime.getTime() + (periodMin * 60000 * (i / steps)))
      try {
        const posVel = satellite.propagate(satrec, t)
        if (posVel.position) {
          pts.push(new THREE.Vector3(
            posVel.position.x / EARTH_RADIUS_KM,
            posVel.position.z / EARTH_RADIUS_KM, 
            -posVel.position.y / EARTH_RADIUS_KM
          ))
        }
      } catch (e) {
        
      }
    }
    setPoints(pts)
  }, [selectedObject, simulatedTime])

  if (points.length < 2) return null

  return (
    <Line
      points={points}
      color="#8b5cf6"
      lineWidth={1.5}
      transparent
      opacity={0.6}
    />
  )
}
