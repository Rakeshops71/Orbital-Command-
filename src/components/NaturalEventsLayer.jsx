import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import useSpaceStore from '../store/useSpaceStore'

const CATEGORY_STYLE = {
  'Wildfires': { color: '#ff6600', emoji: '🔥' },
  'Volcanoes': { color: '#ff0000', emoji: '🌋' },
  'Severe Storms': { color: '#6666ff', emoji: '🌀' },
  'Sea and Lake Ice': { color: '#88ddff', emoji: '🧊' },
  'Floods': { color: '#0088ff', emoji: '🌊' },
  'Landslides': { color: '#996633', emoji: '⛰️' },
  'Drought': { color: '#cc9900', emoji: '☀️' },
  'Earthquakes': { color: '#ff4400', emoji: '🌍' },
  'default': { color: '#ffaa00', emoji: '⚠️' }
}

export default function NaturalEventsLayer() {
  const naturalEvents = useSpaceStore(s => s.naturalEvents)
  const setSelectedMarker = useSpaceStore(s => s.setSelectedMarker)
  const groupRef = useRef()
  const { gl, raycaster } = useThree()

  const eventData = useMemo(() => {
    if (!naturalEvents) return []
    return naturalEvents.map(ev => {
      const phi = (90 - ev.lat) * (Math.PI / 180)
      const theta = (ev.lng + 180) * (Math.PI / 180)
      const r = 1.004
      const x = -(r * Math.sin(phi) * Math.cos(theta))
      const y = r * Math.cos(phi)
      const z = r * Math.sin(phi) * Math.sin(theta)
      const style = CATEGORY_STYLE[ev.category] || CATEGORY_STYLE.default
      return { ...ev, x, y, z, style, randomPhase: Math.random() * 10 }
    })
  }, [naturalEvents])

  
  useEffect(() => {
    if (!eventData.length) return
    const positions = eventData.map(e => new THREE.Vector3(e.x, e.y, e.z))
    const handleClick = () => {
      let closest = null, minDist = 0.002
      eventData.forEach((ev, i) => {
        const d = raycaster.ray.distanceSqToPoint(positions[i])
        if (d < minDist) { minDist = d; closest = ev }
      })
      if (closest) setSelectedMarker({ type: 'natural_event', data: closest })
    }
    gl.domElement.addEventListener('click', handleClick)
    return () => gl.domElement.removeEventListener('click', handleClick)
  }, [eventData, raycaster, gl, setSelectedMarker])

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    const t = clock.elapsedTime
    groupRef.current.children.forEach((child, i) => {
      const data = eventData[i]
      if (!data) return
      const pulse = 1 + 0.4 * Math.sin(t * 3 + data.randomPhase)
      const s = 0.008 * pulse
      child.scale.set(s, s, s)
      child.lookAt(0, 0, 0)
    })
  })

  if (!eventData.length) return null

  return (
    <group ref={groupRef}>
      {eventData.map(ev => (
        <mesh key={ev.id} position={[ev.x, ev.y, ev.z]}>
          <circleGeometry args={[1, 12]} />
          <meshBasicMaterial 
            color={ev.style.color} 
            transparent 
            opacity={0.8} 
            side={THREE.DoubleSide} 
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}
