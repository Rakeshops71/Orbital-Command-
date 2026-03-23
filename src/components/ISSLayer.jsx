import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import useSpaceStore from '../store/useSpaceStore'

export default function ISSLayer() {
  const { issData, issCrew, setSelectedMarker } = useSpaceStore()
  const groupRef = useRef()
  const { gl, raycaster } = useThree()

  const pos = useMemo(() => {
    if (!issData) return null
    const phi = (90 - issData.latitude) * (Math.PI / 180)
    const theta = (issData.longitude + 180) * (Math.PI / 180)
    const r = 1 + (issData.altitude / 6371)
    return {
      x: -(r * Math.sin(phi) * Math.cos(theta)),
      y: r * Math.cos(phi),
      z: r * Math.sin(phi) * Math.sin(theta),
    }
  }, [issData])

  
  useEffect(() => {
    if (!pos) return
    const issPos = new THREE.Vector3(pos.x, pos.y, pos.z)

    const handleClick = () => {
      const distSq = raycaster.ray.distanceSqToPoint(issPos)
      if (distSq < 0.002) { 
        setSelectedMarker({ type: 'iss', data: { issData, issCrew } })
      }
    }
    gl.domElement.addEventListener('click', handleClick)
    return () => gl.domElement.removeEventListener('click', handleClick)
  }, [pos, issData, issCrew, raycaster, gl, setSelectedMarker])

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    const t = clock.elapsedTime
    const scale = 1 + 0.2 * Math.sin(t * 3)
    groupRef.current.children[0].scale.set(scale, scale, scale)
  })

  if (!pos) return null

  return (
    <group position={[pos.x, pos.y, pos.z]} ref={groupRef}>
      <mesh>
        <octahedronGeometry args={[0.015, 0]} />
        <meshBasicMaterial color="#00ffff" wireframe={true} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.008, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.1} depthWrite={false} />
      </mesh>
    </group>
  )
}
