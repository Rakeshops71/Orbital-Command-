import { useFrame } from '@react-three/fiber'
import useSpaceStore from '../store/useSpaceStore'
import { getPosition } from '../lib/parseTLE'
import * as THREE from 'three'
import { useMemo, useRef } from 'react'

export default function ControlsAnimator({ controlsRef }) {
  const selectedObject = useSpaceStore(s => s.selectedObject)
  const simulatedTime = useSpaceStore(s => s.simulatedTime)
  const cameraTarget = useSpaceStore(s => s.cameraTarget)
  const targetVec = useMemo(() => new THREE.Vector3(), [])
  const camVec = useMemo(() => new THREE.Vector3(), [])
  const flyInComplete = useRef(false)
  const lastTargetName = useRef(null)
  
  useFrame(({ camera }) => {
    if (!controlsRef.current) return

    
    const currentName = cameraTarget?.name || null
    if (currentName !== lastTargetName.current) {
      flyInComplete.current = false
      lastTargetName.current = currentName
    }
    
    if (selectedObject) {
      
      const pos = getPosition(selectedObject.satrec, simulatedTime)
      if (pos) {
         targetVec.set(pos.x, pos.y, pos.z)
         controlsRef.current.target.lerp(targetVec, 0.08)
         controlsRef.current.update()
      }
    } else if (cameraTarget || useSpaceStore.getState().selectedMarker?.type === 'planet') {
      
      let desiredDist = 3;
      
      const dynamicCam = useSpaceStore.getState().dynamicCameraTarget;
      if (dynamicCam) {
        targetVec.set(dynamicCam.position[0], dynamicCam.position[1], dynamicCam.position[2])
        desiredDist = dynamicCam.zoom;
      } else if (cameraTarget) {
        if (cameraTarget.orbit === 0) {
          targetVec.set(0, 0, 0)
        } else {
          targetVec.set(cameraTarget.orbit, 0, 0)
        }
        desiredDist = cameraTarget.zoom || desiredDist;
      }
      
      
      controlsRef.current.target.lerp(targetVec, 0.04)
      
      
      if (!flyInComplete.current) {
        const currentDist = camera.position.distanceTo(controlsRef.current.target)
        if (Math.abs(currentDist - desiredDist) > 0.5) {
          const dir = camVec.copy(camera.position).sub(targetVec).normalize()
          if (dir.lengthSq() < 0.1) dir.set(0, 0, 1)
          const idealCamPos = targetVec.clone().add(dir.multiplyScalar(desiredDist))
          camera.position.lerp(idealCamPos, 0.04)
        } else {
          
          flyInComplete.current = true
        }
      }
      
      controlsRef.current.update()
    } else {
      
      targetVec.set(0, 0, 0)
      controlsRef.current.target.lerp(targetVec, 0.05)
      controlsRef.current.update()
    }
  })
  
  return null
}

