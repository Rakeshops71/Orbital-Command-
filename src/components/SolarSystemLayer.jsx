import { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import useSpaceStore from '../store/useSpaceStore'

const PLANETS = [
  { name: 'Sun',     realSize: 10.0, orbit: 0,   speed: 0,     hasAtmo: false, isStar: true,  texture: '/textures/8k_sun.jpg' },
  { name: 'Mercury', realSize: 0.20, orbit: 25,  speed: 0.047, hasAtmo: false, texture: '/textures/8k_mercury.jpg' },
  { name: 'Venus',   realSize: 0.48, orbit: 40,  speed: 0.035, hasAtmo: true, atmoColor: '#e8c570', texture: '/textures/8k_venus_surface.jpg' },
  { name: 'Earth',   realSize: 1.0,  orbit: 55,  speed: 0.030, hasAtmo: true, atmoColor: '#4488ff', isEarth: true },
  { name: 'Mars',    realSize: 0.27, orbit: 80,  speed: 0.024, hasAtmo: true, atmoColor: '#cc6633', texture: '/textures/8k_mars.jpg' },
  { name: 'Jupiter', realSize: 2.0,  orbit: 150, speed: 0.013, hasAtmo: true, atmoColor: '#c89050', texture: '/textures/8k_jupiter.jpg' },
  { name: 'Saturn',  realSize: 1.7,  orbit: 230, speed: 0.009, hasAtmo: true, atmoColor: '#d4c080', hasRing: true, texture: '/textures/8k_saturn.jpg' },
  { name: 'Uranus',  realSize: 0.8,  orbit: 330, speed: 0.006, hasAtmo: true, atmoColor: '#80c8d8', texture: '/textures/2k_uranus.jpg' },
  { name: 'Neptune', realSize: 0.75, orbit: 430, speed: 0.004, hasAtmo: true, atmoColor: '#4060c0', texture: '/textures/2k_neptune.jpg' },
]

const EARTH_INDEX = PLANETS.findIndex(p => p.name === 'Earth')

const MOON_CFG = { orbit: 2.8, size: 0.14, speed: 0.5 }

function TexturedPlanet({ planet, position, onClick }) {
  const meshRef = useRef()
  
  const texture = planet.texture ? useTexture(planet.texture) : null

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * (planet.isStar ? 0.02 : 0.12)
    }
  })

  
  if (planet.isEarth) return null

  return (
    <group position={position}>
      {}
      <mesh ref={meshRef} onClick={onClick}>
        <sphereGeometry args={[planet.realSize, planet.isStar ? 48 : 32, planet.isStar ? 48 : 32]} />
        <meshBasicMaterial map={texture} />
      </mesh>

      {}
      {planet.hasAtmo && (
        <mesh>
          <sphereGeometry args={[planet.realSize * 1.05, 24, 24]} />
          <meshBasicMaterial color={planet.atmoColor} transparent opacity={0.06} depthWrite={false} />
        </mesh>
      )}

      {}
      {planet.isStar && (
        <>
          <mesh><sphereGeometry args={[planet.realSize * 1.3, 32, 32]} /><meshBasicMaterial color="#ff8800" transparent opacity={0.1} depthWrite={false} /></mesh>
          <mesh><sphereGeometry args={[planet.realSize * 1.8, 24, 24]} /><meshBasicMaterial color="#ff6600" transparent opacity={0.04} depthWrite={false} /></mesh>
          <mesh><sphereGeometry args={[planet.realSize * 2.5, 16, 16]} /><meshBasicMaterial color="#ff4400" transparent opacity={0.015} depthWrite={false} /></mesh>
          <pointLight intensity={3.0} distance={2000} decay={0} color="#ffdd88" />
        </>
      )}

      {}
      {planet.hasRing && <SaturnRings size={planet.realSize} />}
    </group>
  )
}

function SaturnRings({ size }) {
  return (
    <group rotation={[0.45, 0.2, 0]}>
      <mesh><ringGeometry args={[size * 1.3, size * 1.7, 64]} /><meshBasicMaterial color="#c8b87a" transparent opacity={0.5} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh><ringGeometry args={[size * 1.15, size * 1.3, 64]} /><meshBasicMaterial color="#a09060" transparent opacity={0.3} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh><ringGeometry args={[size * 1.7, size * 2.0, 64]} /><meshBasicMaterial color="#d0c890" transparent opacity={0.15} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh position={[0, 0, 0.001]}><ringGeometry args={[size * 1.48, size * 1.52, 64]} /><meshBasicMaterial color="#000000" transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    </group>
  )
}

function TexturedMoon({ position }) {
  const moonRef = useRef()
  const texture = useTexture('/textures/8k_moon.jpg')

  useFrame((_, delta) => {
    if (moonRef.current) moonRef.current.rotation.y += delta * 0.05
  })

  return (
    <mesh ref={moonRef} position={position}>
      <sphereGeometry args={[MOON_CFG.size, 24, 24]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  )
}

export default function SolarSystemLayer() {
  const setSelectedMarker = useSpaceStore(s => s.setSelectedMarker)
  const planetAngles = useRef(PLANETS.map((_, i) => (i * 0.8) + Math.random() * 0.5))
  const moonAngle = useRef(0)
  
  const [helioPositions, setHelioPositions] = useState(PLANETS.map(() => [0, 0, 0]))
  
  const [groupOffset, setGroupOffset] = useState([0, 0, 0])
  const [moonPos, setMoonPos] = useState([MOON_CFG.orbit, 0, 0])

  
  const orbitPaths = useMemo(() => {
    return PLANETS.filter(p => p.orbit > 0).map(planet => {
      const pts = []
      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2
        pts.push(new THREE.Vector3(Math.cos(a) * planet.orbit, 0, Math.sin(a) * planet.orbit))
      }
      return { name: planet.name, geometry: new THREE.BufferGeometry().setFromPoints(pts) }
    })
  }, [])

  useFrame((state, delta) => {
    const newPositions = [...helioPositions]
    const storeState = useSpaceStore.getState()
    const selName = storeState.selectedMarker?.type === 'planet' ? storeState.selectedMarker.data.name : null
    let setDynamicCam = false

    
    PLANETS.forEach((planet, i) => {
      if (planet.orbit === 0) {
        newPositions[i] = [0, 0, 0] 
        return
      }
      planetAngles.current[i] += planet.speed * delta
      const a = planetAngles.current[i]
      newPositions[i] = [Math.cos(a) * planet.orbit, 0, Math.sin(a) * planet.orbit]
    })

    
    
    const earthHelio = newPositions[EARTH_INDEX]
    const newOffset = [-earthHelio[0], -earthHelio[1], -earthHelio[2]]
    setGroupOffset(newOffset)
    setHelioPositions(newPositions)

    
    moonAngle.current += MOON_CFG.speed * delta
    const nextMoonPos = [
      Math.cos(moonAngle.current) * MOON_CFG.orbit,
      Math.sin(moonAngle.current * 0.5) * 0.3,
      Math.sin(moonAngle.current) * MOON_CFG.orbit
    ]
    setMoonPos(nextMoonPos)

    
    PLANETS.forEach((planet, i) => {
      if (selName === planet.name) {
        const worldPos = [
          newPositions[i][0] + newOffset[0],
          newPositions[i][1] + newOffset[1],
          newPositions[i][2] + newOffset[2],
        ]
        storeState.dynamicCameraTarget = {
          position: planet.isEarth ? [0, 0, 0] : worldPos,
          zoom: planet.isStar ? 30 : Math.max(planet.realSize * 3, 2.5)
        }
        setDynamicCam = true
      }
    })

    if (selName === 'Moon') {
      storeState.dynamicCameraTarget = { position: nextMoonPos, zoom: 2.5 }
      setDynamicCam = true
    }

    if (!setDynamicCam) {
      storeState.dynamicCameraTarget = null
    }
  })

  return (
    <>
      {}
      <group onClick={(e) => {
        e.stopPropagation()
        useSpaceStore.getState().setCameraTarget({ name: 'Moon', orbit: MOON_CFG.orbit, zoom: 2.5 })
        setSelectedMarker({ type: 'planet', data: { name: 'Moon' }})
      }}>
        <TexturedMoon position={moonPos} />
      </group>

      {}
      <group position={groupOffset}>
        {PLANETS.map((planet, i) => (
          <TexturedPlanet
            key={planet.name}
            planet={planet}
            position={helioPositions[i]}
            onClick={(e) => {
               e.stopPropagation()
               const worldPos = [
                 helioPositions[i][0] + groupOffset[0],
                 helioPositions[i][1] + groupOffset[1],
                 helioPositions[i][2] + groupOffset[2],
               ]
               useSpaceStore.getState().setCameraTarget({
                  name: planet.name,
                  orbit: planet.orbit,
                  zoom: planet.isStar ? 30 : planet.name === 'Earth' ? 3 : Math.max(planet.realSize * 3, 2.5)
               })
               setSelectedMarker({ type: 'planet', data: planet })
            }}
          />
        ))}

        {}
        {orbitPaths.map(({ name, geometry }) => (
          <line key={`orbit-${name}`} geometry={geometry}>
            <lineBasicMaterial color="#ffffff" transparent opacity={0.2} />
          </line>
        ))}
      </group>
    </>
  )
}
