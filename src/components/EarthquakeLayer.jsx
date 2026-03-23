import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import useSpaceStore from '../store/useSpaceStore'

export default function EarthquakeLayer() {
  const earthquakes = useSpaceStore(s => s.earthquakes)
  const setSelectedMarker = useSpaceStore(s => s.setSelectedMarker)
  const groupRef = useRef()
  const { gl, raycaster } = useThree()

  const eqData = useMemo(() => {
    return earthquakes.map(eq => {
      const phi = (90 - eq.lat) * (Math.PI / 180)
      const theta = (eq.lng + 180) * (Math.PI / 180)
      const r = 1.003
      const x = -(r * Math.sin(phi) * Math.cos(theta))
      const y = r * Math.cos(phi)
      const z = r * Math.sin(phi) * Math.sin(theta)
      const isMajor = eq.mag >= 5.5
      const baseScale = Math.max(0.005, Math.pow(eq.mag - 3, 2) * 0.0015)
      return { ...eq, x, y, z, baseScale, isMajor, randomPhase: Math.random() * 10 }
    })
  }, [earthquakes])

  
  useEffect(() => {
    if (!eqData.length) return
    const positions = eqData.map(eq => new THREE.Vector3(eq.x, eq.y, eq.z))

    const handleClick = () => {
      let closest = null, minDist = 0.002
      eqData.forEach((eq, i) => {
        const d = raycaster.ray.distanceSqToPoint(positions[i])
        if (d < minDist) { minDist = d; closest = eq }
      })
      if (closest) setSelectedMarker({ type: 'earthquake', data: closest })
    }
    gl.domElement.addEventListener('click', handleClick)
    return () => gl.domElement.removeEventListener('click', handleClick)
  }, [eqData, raycaster, gl, setSelectedMarker])

  useFrame((state) => {
    if (!groupRef.current) return
    const time = state.clock.elapsedTime
    groupRef.current.children.forEach((child, i) => {
      const data = eqData[i]
      if (!data) return
      const pulse = 1 + 0.3 * Math.sin(time * 4 + data.randomPhase)
      const s = data.baseScale * pulse
      child.scale.set(s, s, s)
      child.lookAt(0, 0, 0)
    })
  })

  if (!eqData.length) return null

  return (
    <group ref={groupRef}>
      {eqData.map(eq => (
        <mesh key={eq.id} position={[eq.x, eq.y, eq.z]}>
          <circleGeometry args={[1, 16]} />
          <meshBasicMaterial
            color={eq.isMajor ? '#ff1111' : '#ff9900'}
            transparent
            opacity={eq.isMajor ? 0.9 : 0.6}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}
