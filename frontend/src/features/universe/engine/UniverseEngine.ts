import * as THREE from 'three'
import type { Photo } from '../../photos/types/photo.types'
import { getPhotoAngles } from '../utils/photoCoordinates'
import { AugmentedReality } from './AugmentedReality'
import { CameraController } from './CameraController'
import { CelestialScene, createStarGlow } from './CelestialScene'
import { EarthTerrain } from './EarthTerrain'
import { EngineInput } from './EngineInput'

type SelectHandler = (photo: Photo) => void

function isPhoto(value: unknown): value is Photo {
  return typeof value === 'object'
    && value !== null
    && 'id' in value
    && typeof value.id === 'string'
    && 'title' in value
    && typeof value.title === 'string'
}

export class UniverseEngine {
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(55, 1, 0.1, 20000)
  private readonly photoGroups = new Map<string, THREE.Group>()
  private readonly raycaster = new THREE.Raycaster()
  private readonly pointer = new THREE.Vector2()
  private readonly photoGlowTexture: THREE.CanvasTexture
  private readonly handleResize = () => this.resize()
  private readonly renderer: THREE.WebGLRenderer
  private readonly celestial: CelestialScene
  private readonly terrain: EarthTerrain
  private readonly cameraController: CameraController
  private readonly augmentedReality: AugmentedReality
  private readonly input: EngineInput
  private disposed = false
  private frame = 0

  constructor(
    private readonly host: HTMLElement,
    private readonly onSelect: SelectHandler
  ) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    host.appendChild(this.renderer.domElement)
    Object.assign(this.renderer.domElement.style, { position: 'absolute', inset: '0', zIndex: '1' })
    this.scene.background = new THREE.Color('#030810')
    this.camera.position.set(0, 1.65, 0)
    this.camera.rotation.order = 'YXZ'

    this.celestial = new CelestialScene(this.renderer)
    this.scene.add(this.celestial.group)
    this.terrain = new EarthTerrain(
      this.scene,
      this.renderer,
      host,
      position => this.cameraController.setObserverPosition(position.x, position.z)
    )
    this.cameraController = new CameraController(this.camera, this.terrain)
    this.augmentedReality = new AugmentedReality(
      host,
      this.camera,
      this.scene,
      this.renderer,
      this.celestial,
      this.terrain
    )
    this.photoGlowTexture = createStarGlow()
    this.input = new EngineInput(this.renderer.domElement, {
      onClick: event => this.selectPhoto(event),
      onHover: (clientX, clientY) => this.updatePointerCursor(clientX, clientY),
      onRotate: (deltaX, deltaY) => this.cameraController.rotate(deltaX, deltaY),
      onZoom: factor => this.cameraController.zoomBy(factor),
      onMove: (forward, right) => this.cameraController.moveObserver(
        forward,
        right,
        this.augmentedReality.isActive
      )
    })

    this.createLighting()
    window.addEventListener('resize', this.handleResize)
    this.resize()
    this.animate()
  }

  private createLighting() {
    this.scene.add(new THREE.AmbientLight('#bac7e0', 0.38))
    const terrainLight = new THREE.DirectionalLight('#dce7ff', 2.2)
    terrainLight.position.set(-900, 1100, 1300)
    this.scene.add(terrainLight)
  }

  setPhotos(photos: Photo[]) {
    const photoIds = new Set(photos.map(photo => photo.id))
    for (const [id, group] of this.photoGroups) {
      if (photoIds.has(id)) continue
      this.celestial.group.remove(group)
      this.disposePhotoGroup(group)
      this.photoGroups.delete(id)
    }

    for (const photo of photos) {
      const existingGroup = this.photoGroups.get(photo.id)
      if (existingGroup) {
        existingGroup.userData.photo = photo
        existingGroup.children.forEach(child => { child.userData.photo = photo })
        continue
      }

      const group = new THREE.Group()
      group.position.copy(this.photoPosition(photo))
      group.userData.photo = photo
      const point = new THREE.Mesh(
        new THREE.SphereGeometry(3.8, 12, 12),
        new THREE.MeshBasicMaterial({ color: '#d9e7ff' })
      )
      point.userData.photo = photo
      group.add(point)

      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this.photoGlowTexture,
        color: '#91b5ff',
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }))
      glow.scale.set(32, 32, 1)
      glow.userData.photo = photo
      group.add(glow)

      this.photoGroups.set(photo.id, group)
      this.celestial.group.add(group)
    }
  }

  private disposePhotoGroup(group: THREE.Group) {
    for (const child of group.children) {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose()
        child.material.dispose()
      } else if (child instanceof THREE.Sprite) {
        child.material.dispose()
      }
    }
  }

  private photoPosition(photo: Photo) {
    const { azimuth, elevation } = getPhotoAngles(photo)
    return new THREE.Vector3(
      Math.cos(elevation) * Math.sin(azimuth) * 1450,
      Math.sin(elevation) * 1450,
      Math.cos(elevation) * Math.cos(azimuth) * 1450
    )
  }

  private updatePointerCursor(clientX: number, clientY: number) {
    const element = this.renderer.domElement
    const bounds = element.getBoundingClientRect()
    this.pointer.set(
      ((clientX - bounds.left) / bounds.width) * 2 - 1,
      -((clientY - bounds.top) / bounds.height) * 2 + 1
    )
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hit = this.raycaster
      .intersectObjects([...this.photoGroups.values()], true)
      .some(intersection => intersection.object.userData.photo)
    element.style.cursor = hit ? 'pointer' : 'grab'
  }

  private selectPhoto(event: PointerEvent) {
    const bounds = this.renderer.domElement.getBoundingClientRect()
    this.pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1
    )
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hit = this.raycaster.intersectObjects(this.scene.children, true)
      .find(intersection => isPhoto(intersection.object.userData.photo))
    const photo: unknown = hit?.object.userData.photo
    if (isPhoto(photo)) this.onSelect(photo)
  }

  zoomBy(factor: number) {
    this.cameraController.zoomBy(factor)
  }

  centerOn(photo: Photo) {
    this.cameraController.centerOn(photo)
  }

  reset() {
    this.cameraController.reset()
  }

  startAR() {
    return this.augmentedReality.start()
  }

  stopAR() {
    this.augmentedReality.stop()
  }

  private resize() {
    const width = Math.max(1, this.host.clientWidth)
    const height = Math.max(1, this.host.clientHeight)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height)
  }

  private animate = () => {
    if (this.disposed) return
    this.frame = requestAnimationFrame(this.animate)
    this.cameraController.update(this.augmentedReality.isActive)
    this.celestial.group.position.copy(this.camera.position)
    this.celestial.moon.rotation.y = performance.now() * 0.000015
    for (const group of this.photoGroups.values()) {
      const pulse = 0.65 + Math.sin(performance.now() * 0.002 + group.position.x) * 0.12
      const glow = group.children.find(child => child instanceof THREE.Sprite)
      if (glow instanceof THREE.Sprite) glow.material.opacity = pulse
    }
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    cancelAnimationFrame(this.frame)
    window.removeEventListener('resize', this.handleResize)
    this.input.dispose()
    this.augmentedReality.dispose()
    this.photoGroups.forEach(group => this.disposePhotoGroup(group))
    this.photoGroups.clear()
    this.photoGlowTexture.dispose()
    this.celestial.dispose()
    this.terrain.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
