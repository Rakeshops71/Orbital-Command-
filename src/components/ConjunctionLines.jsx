import { useMemo } from 'react'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import useSpaceStore from '../store/useSpaceStore'
import * as satellite from 'satellite.js'

export default function ConjunctionLines() {
  const { conjunctions, satellites, simulatedTime } = useSpaceStore()

  const lines = useMemo(() => {
    if (!conjunctions || conjunctions.length === 0) return []

    const EARTH_RADIUS_KM = 6371
    const currentLines = []

    conjunctions.forEach(c => {
      
      const objA = satellites.find(s => s.name === c.objectA)
      const objB = satellites.find(s => s.noradId === c.noradB)

      if (objA && objB) {
        try {
          const posA = satellite.propagate(objA.satrec, simulatedTime)
          const posB = satellite.propagate(objB.satrec, simulatedTime)

          if (posA.position && posB.position) {
            currentLines.push({
              points: [
                new THREE.Vector3(
                  posA.position.x / EARTH_RADIUS_KM,
                  posA.position.z / EARTH_RADIUS_KM,
                  -posA.position.y / EARTH_RADIUS_KM
                ),
                new THREE.Vector3(
                  posB.position.x / EARTH_RADIUS_KM,
                  posB.position.z / EARTH_RADIUS_KM,
                  -posB.position.y / EARTH_RADIUS_KM
                )
              ],
              color: c.severity === 'DANGER' ? '#ff3333' : '#ffff00'
            })
          }
        } catch (e) {
          
        }
      }
    })

    return currentLines
  }, [conjunctions, satellites, simulatedTime])

  return (
    <group>
      {lines.map((line, i) => (
        <Line 
          key={i} 
          points={line.points} 
          color={line.color} 
          lineWidth={2} 
        />
      ))}
    </group>
  )
}
