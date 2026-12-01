import * as THREE from 'three'
import type { Photo } from '../../photos/types/photo.types'
import { getPhotoAngles } from '../utils/photoCoordinates'
import type { EarthTerrain } from './EarthTerrain'

export class CameraController {
  private readonly eyeHeight = 1.65
  private yaw = -0.12
  private pitch = -0.1
  private targetYaw = -0.12
  private targetPitch = -0.1
  private zoom = 55

  constructor(
    private readonly camera: THREE.PerspectiveCamera,
    private readonly terrain: EarthTerrain
  ) {}

  setObserverPosition(x: number, z: number) {
    const maxPosition = this.terrain.size / 2
    const boundedX = THREE.MathUtils.clamp(x, -maxPosition, maxPosition)
    const boundedZ = THREE.MathUtils.clamp(z, -maxPosition, maxPosition)
    const groundHeight = this.terrain.getHeightAt(boundedX, boundedZ)
    this.camera.position.set(boundedX, (groundHeight ?? 0) + this.eyeHeight, boundedZ)
  }

  moveObserver(forward: number, right: number, arActive: boolean) {
    if (!this.terrain.isReady || arActive) return
    const step = 25
    const directionX = -Math.sin(this.yaw) * forward + Math.cos(this.yaw) * right
    const directionZ = -Math.cos(this.yaw) * forward - Math.sin(this.yaw) * right
    this.setObserverPosition(
      this.camera.position.x + directionX * step,
      this.camera.position.z + directionZ * step
    )
  }

  rotate(deltaX: number, deltaY: number) {
    this.targetYaw += deltaX * 0.003
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch - deltaY * 0.0022, -1.55, 1.55)
  }

  update(arActive: boolean) {
    if (arActive) return
    this.yaw += (this.targetYaw - this.yaw) * 0.09
    this.pitch += (this.targetPitch - this.pitch) * 0.09
    this.camera.rotation.set(-this.pitch, this.yaw, 0)
  }

  zoomBy(factor: number) {
    this.zoom = THREE.MathUtils.clamp(this.zoom * factor, 20, 100)
    this.camera.fov = this.zoom
    this.camera.updateProjectionMatrix()
  }

  centerOn(photo: Photo) {
    const { azimuth, elevation } = getPhotoAngles(photo)
    this.targetYaw = -azimuth
    this.targetPitch = THREE.MathUtils.clamp(elevation, -1.55, 1.55)
  }

  reset() {
    this.setObserverPosition(this.terrain.startPosition.x, this.terrain.startPosition.z)
    this.targetYaw = -0.12
    this.targetPitch = -0.1
    this.zoom = 55
    this.camera.fov = this.zoom
    this.camera.updateProjectionMatrix()
  }
}
