import { useTexture } from '@react-three/drei'
import { useRef, useState, useEffect } from 'react'
import * as THREE from 'three'
import useSpaceStore from '../store/useSpaceStore'
import { fetchLatestEarthTexture } from '../data/fetchEPIC'

export default function EarthSphere() {
  const meshRef = useRef()
  const earthMap = useSpaceStore(s => s.earthMap)
  const [epicTexture, setEpicTexture] = useState(null)

  const [daymap, nightmap, cloudsmap, normal, specular] = useTexture([
    '/textures/8k_earth_daymap.jpg',
    '/textures/8k_earth_nightmap.jpg',
    '/textures/8k_earth_clouds.jpg',
    '/textures/8k_earth_normal_map.jpg',
    '/textures/8k_earth_specular_map.jpg'
  ])

  useEffect(() => {
    fetchLatestEarthTexture().then(result => {
      if (!result) return
      const loader = new THREE.TextureLoader()
      loader.load(result.url, tex => {
        tex.colorSpace = THREE.SRGBColorSpace
        setEpicTexture(tex)
      })
    })
  }, [])

  const currentMap = earthMap === 'epic' && epicTexture ? epicTexture :
                     earthMap === 'nightmap' ? nightmap : 
                     earthMap === 'clouds' ? cloudsmap : 
                     daymap;

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshPhongMaterial
        map={currentMap}
        normalMap={earthMap !== 'epic' ? normal : null}
        specularMap={earthMap !== 'epic' ? specular : null}
        shininess={15}
      />
    </mesh>
  )
}
