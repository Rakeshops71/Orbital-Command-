import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import { Suspense, useRef } from 'react'
import DebrisCloud from './DebrisCloud'
import OrbitPath from './OrbitPath'
import ConjunctionLines from './ConjunctionLines'
import EarthSphere from './EarthSphere'
import AsteroidLayer from './AsteroidLayer'
import EarthquakeLayer from './EarthquakeLayer'
import ISSLayer from './ISSLayer'
import NaturalEventsLayer from './NaturalEventsLayer'
import SolarSystemLayer from './SolarSystemLayer'
import ControlsAnimator from './ControlsAnimator'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

function StarBackground() {
  const tex = useTexture('/textures/8k_stars_milky_way.jpg')
  return (
    <mesh>
      <sphereGeometry args={[800, 64, 64]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} />
    </mesh>
  )
}

export default function Globe() {
  const controlsRef = useRef()
  return (
    <Canvas
      camera={{ position: [0, 0, 3], fov: 45, near: 0.01, far: 2000 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      dpr={[1, 2]}  
    >
      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 3, 5]} intensity={2.0} />
      
      <Suspense fallback={<Stars radius={300} depth={50} count={5000} factor={4} />}>
        <StarBackground />
      </Suspense>

      <Suspense fallback={null}>
        <EarthSphere />
        <DebrisCloud />
        <AsteroidLayer />
        <EarthquakeLayer />
        <NaturalEventsLayer />
        <ISSLayer />
        <SolarSystemLayer />
        <OrbitPath />
        <ConjunctionLines />
      </Suspense>

      <ControlsAnimator controlsRef={controlsRef} />
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={1.2}
        maxDistance={600}
        rotateSpeed={0.4}
        zoomSpeed={0.8}
      />
    </Canvas>
  )
}
