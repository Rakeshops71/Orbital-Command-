import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import useSpaceStore from '../store/useSpaceStore'

export default function AsteroidLayer() {
  const asteroids = useSpaceStore(s => s.asteroids)
  const setSelectedMarker = useSpaceStore(s => s.setSelectedMarker)
  const groupRef = useRef()
  const { gl, raycaster } = useThree()

  const astroData = useMemo(() => {
    return asteroids.map((ast, i) => {
       
       const normalizedDist = Math.min(ast.missDistanceKm / 10000000, 1) 
       const radius = 5 + normalizedDist * 40
       const speed = (0.005 + Math.random() * 0.015) * (ast.velocityKmh > 50000 ? 1.5 : 1)
       const angle = (i / asteroids.length) * Math.PI * 2 + Math.random() * 0.5
       const inclination = (Math.random() - 0.5) * 0.6 
       const height = Math.sin(inclination) * radius * 0.3
       const size = ast.isHazardous ? 0.3 : 0.12 + ast.diameterKmMax * 50
       return { ...ast, radius, speed, angle, height, size: Math.min(size, 0.5), inclination }
    })
  }, [asteroids])

  
  useEffect(() => {
    if (!astroData.length || !groupRef.current) return

    const handleClick = () => {
      let closest = null, minDist = 0.5
      const children = groupRef.current.children
      children.forEach((child, i) => {
        const worldPos = new THREE.Vector3()
        child.getWorldPosition(worldPos)
        const d = raycaster.ray.distanceSqToPoint(worldPos)
        if (d < minDist) { minDist = d; closest = astroData[i] }
      })
      if (closest) {
        setSelectedMarker({ type: 'asteroid', data: closest })
      }
    }
    gl.domElement.addEventListener('click', handleClick)
    return () => gl.domElement.removeEventListener('click', handleClick)
  }, [astroData, raycaster, gl, setSelectedMarker])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    groupRef.current.children.forEach((child, i) => {
       const data = astroData[i]
       data.angle += data.speed * delta
       child.position.x = Math.cos(data.angle) * data.radius
       child.position.z = Math.sin(data.angle) * data.radius
       child.position.y = data.height + Math.sin(data.angle * 2) * 2
       child.rotation.x += delta * 0.5
       child.rotation.y += delta * 0.3
    })
  })

  if (!asteroids || asteroids.length === 0) return null

  return (
    <group ref={groupRef}>
      {astroData.map(ast => (
        <mesh key={ast.id}>
          <dodecahedronGeometry args={[ast.size, 1]} />
          <meshStandardMaterial 
            color={ast.isHazardous ? '#ff2222' : '#888888'} 
            emissive={ast.isHazardous ? '#660000' : '#111111'}
            roughness={0.8} 
            metalness={0.3}
          />
        </mesh>
      ))}
    </group>
  )
}
