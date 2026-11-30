import * as THREE from 'three'
import type { Photo } from '../types'
import { CelestialScene, createStarGlow } from './CelestialScene'
import { EarthTerrain } from './EarthTerrain'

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
  private readonly deviceEuler = new THREE.Euler()
  private readonly deviceQuaternion = new THREE.Quaternion()
  private readonly deviceCorrection = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)
  private readonly screenRotation = new THREE.Quaternion()
  private readonly screenAxis = new THREE.Vector3(0, 0, 1)
  private readonly last = new THREE.Vector2()
  private readonly eyeHeight = 1.65
  private readonly photoGlowTexture: THREE.CanvasTexture
  private readonly handleResize = () => this.resize()
  private renderer: THREE.WebGLRenderer
  private celestial!: CelestialScene
  private terrain!: EarthTerrain
  private arVideo?: HTMLVideoElement
  private arStream?: MediaStream
  private arActive = false
  private dragging = false
  private moved = false
  private yaw = -0.12
  private pitch = -0.1
  private targetYaw = -0.12
  private targetPitch = -0.1
  private disposed = false
  private zoom = 55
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
    this.camera.position.set(0, this.eyeHeight, 0)
    this.camera.rotation.order = 'YXZ'

    this.celestial = new CelestialScene(this.renderer)
    this.scene.add(this.celestial.group)
    this.terrain = new EarthTerrain(
      this.scene,
      this.renderer,
      host,
      position => this.setObserverPosition(position.x, position.z)
    )
    this.photoGlowTexture = createStarGlow()

    this.createLighting()
    this.bind()
    this.resize()
    this.animate()
  }

  private createLighting() {
    this.scene.add(new THREE.AmbientLight('#bac7e0', 0.38))
    const terrainLight = new THREE.DirectionalLight('#dce7ff', 2.2)
    terrainLight.position.set(-900, 1100, 1300)
    this.scene.add(terrainLight)
  }

  private setObserverPosition(x: number, z: number) {
    const maxPosition = this.terrain.size / 2
    const boundedX = THREE.MathUtils.clamp(x, -maxPosition, maxPosition)
    const boundedZ = THREE.MathUtils.clamp(z, -maxPosition, maxPosition)
    const groundHeight = this.terrain.getHeightAt(boundedX, boundedZ)
    this.camera.position.set(boundedX, (groundHeight ?? 0) + this.eyeHeight, boundedZ)
  }

  private moveObserver(forward: number, right: number) {
    if (!this.terrain.isReady || this.arActive) return
    const step = 25
    const directionX = -Math.sin(this.yaw) * forward + Math.cos(this.yaw) * right
    const directionZ = -Math.cos(this.yaw) * forward - Math.sin(this.yaw) * right
    this.setObserverPosition(
      this.camera.position.x + directionX * step,
      this.camera.position.z + directionZ * step
    )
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
    const azimuth = Math.atan2(photo.y, photo.x)
    const radius = Math.sqrt(photo.x * photo.x + photo.y * photo.y)
    const elevation = THREE.MathUtils.clamp((radius - 80) / 380 + 0.3, -0.05, 1.15)
      + THREE.MathUtils.clamp(photo.z * 0.025, -0.15, 0.15)
    return new THREE.Vector3(
      Math.cos(elevation) * Math.sin(azimuth) * 1450,
      Math.sin(elevation) * 1450,
      Math.cos(elevation) * Math.cos(azimuth) * 1450
    )
  }

  async startAR() {
    if (this.arActive) return
    if (!window.isSecureContext) {
      throw new Error('A realidade aumentada precisa de HTTPS ou de localhost para acessar a câmera.')
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Este navegador não oferece acesso à câmera para realidade aumentada.')
    }
    if (typeof DeviceOrientationEvent === 'undefined') {
      throw new Error('Este navegador não oferece sensores de orientação para realidade aumentada.')
    }

    const orientationApi = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
      requestPermission?: () => Promise<'granted' | 'denied'>
    }
    if (orientationApi.requestPermission && await orientationApi.requestPermission() !== 'granted') {
      throw new Error('A permissão dos sensores de orientação foi negada.')
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false
    })
    const video = document.createElement('video')
    video.autoplay = true
    video.playsInline = true
    video.muted = true
    video.srcObject = stream
    Object.assign(video.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      zIndex: '0'
    })

    try {
      await video.play()
    } catch (error) {
      console.error('Falha ao iniciar o vídeo da câmera para realidade aumentada.', error)
      stream.getTracks().forEach(track => track.stop())
      video.srcObject = null
      throw new Error('Não foi possível iniciar a câmera para realidade aumentada.')
    }

    this.host.prepend(video)
    this.arVideo = video
    this.arStream = stream
    this.arActive = true
    this.scene.background = null
    this.celestial.skyDome.visible = false
    this.terrain.setVisible(false)
    this.renderer.setClearColor(0x000000, 0)
    this.camera.position.set(0, 0, 0)
    this.camera.quaternion.identity()
    window.addEventListener('deviceorientation', this.handleDeviceOrientation, true)
  }

  stopAR() {
    if (!this.arActive && !this.arVideo && !this.arStream) return
    this.arActive = false
    window.removeEventListener('deviceorientation', this.handleDeviceOrientation, true)
    this.arStream?.getTracks().forEach(track => track.stop())
    this.arVideo?.pause()
    if (this.arVideo) {
      this.arVideo.srcObject = null
      this.arVideo.remove()
    }
    this.arVideo = undefined
    this.arStream = undefined
    this.scene.background = new THREE.Color('#030810')
    this.celestial.skyDome.visible = true
    this.terrain.setVisible(true)
    this.renderer.setClearColor(0x000000, 1)
    this.setObserverPosition(this.terrain.startPosition.x, this.terrain.startPosition.z)
    this.camera.quaternion.identity()
  }

  private handleDeviceOrientation = (event: DeviceOrientationEvent) => {
    const compassHeading = (event as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading
    const alpha = THREE.MathUtils.degToRad(compassHeading === undefined ? event.alpha ?? 0 : 360 - compassHeading)
    const beta = THREE.MathUtils.degToRad(event.beta ?? 0)
    const gamma = THREE.MathUtils.degToRad(event.gamma ?? 0)
    const screenAngle = THREE.MathUtils.degToRad(window.screen.orientation?.angle ?? 0)
    this.deviceEuler.set(beta, alpha, -gamma, 'YXZ')
    this.deviceQuaternion.setFromEuler(this.deviceEuler)
    this.deviceQuaternion.multiply(this.deviceCorrection)
    this.screenRotation.setFromAxisAngle(this.screenAxis, -screenAngle)
    this.deviceQuaternion.multiply(this.screenRotation)
    this.camera.quaternion.copy(this.deviceQuaternion)
  }

  private bind() {
    const element = this.renderer.domElement
    element.tabIndex = 0
    element.setAttribute('aria-label', 'Céu e terreno 3D. Use WASD ou as setas para caminhar.')
    element.addEventListener('pointerdown', (event) => {
      element.focus({ preventScroll: true })
      this.dragging = true
      this.moved = false
      this.last.set(event.clientX, event.clientY)
      element.setPointerCapture(event.pointerId)
    })
    element.addEventListener('pointermove', (event) => {
      if (!this.dragging) {
        const bounds = element.getBoundingClientRect()
        this.pointer.set(
          ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
          -((event.clientY - bounds.top) / bounds.height) * 2 + 1
        )
        this.raycaster.setFromCamera(this.pointer, this.camera)
        const hit = this.raycaster
          .intersectObjects([...this.photoGroups.values()], true)
          .some(intersection => intersection.object.userData.photo)
        element.style.cursor = hit ? 'pointer' : 'grab'
        return
      }

      const deltaX = event.clientX - this.last.x
      const deltaY = event.clientY - this.last.y
      if (Math.abs(deltaX) + Math.abs(deltaY) > 2) this.moved = true
      this.targetYaw += deltaX * 0.003
      this.targetPitch = THREE.MathUtils.clamp(this.targetPitch - deltaY * 0.0022, -1.55, 1.55)
      this.last.set(event.clientX, event.clientY)
    })
    element.addEventListener('pointerup', (event) => {
      this.dragging = false
      if (!this.moved) this.click(event)
    })
    element.addEventListener('wheel', (event) => {
      event.preventDefault()
      this.zoomBy(event.deltaY > 0 ? 1.12 : 0.89)
    }, { passive: false })
    element.addEventListener('dblclick', () => this.zoomBy(0.55))
    element.addEventListener('keydown', (event) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
      const movement: Record<string, [number, number]> = {
        w: [1, 0],
        arrowup: [1, 0],
        s: [-1, 0],
        arrowdown: [-1, 0],
        a: [0, -1],
        arrowleft: [0, -1],
        d: [0, 1],
        arrowright: [0, 1]
      }
      const direction = movement[event.key.toLowerCase()]
      if (!direction) return
      event.preventDefault()
      this.moveObserver(direction[0], direction[1])
    })
    window.addEventListener('resize', this.handleResize)
  }

  private click(event: PointerEvent) {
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
    this.zoom = THREE.MathUtils.clamp(this.zoom * factor, 20, 100)
    this.camera.fov = this.zoom
    this.camera.updateProjectionMatrix()
  }

  centerOn(photo: Photo) {
    const azimuth = Math.atan2(photo.y, photo.x)
    const radius = Math.sqrt(photo.x * photo.x + photo.y * photo.y)
    const elevation = THREE.MathUtils.clamp((radius - 80) / 380 + 0.3, -0.05, 1.15)
      + THREE.MathUtils.clamp(photo.z * 0.025, -0.15, 0.15)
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
    if (!this.arActive) {
      this.yaw += (this.targetYaw - this.yaw) * 0.09
      this.pitch += (this.targetPitch - this.pitch) * 0.09
      this.camera.rotation.set(-this.pitch, this.yaw, 0)
    }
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
    this.stopAR()
    this.disposed = true
    cancelAnimationFrame(this.frame)
    window.removeEventListener('resize', this.handleResize)
    this.photoGroups.forEach(group => this.disposePhotoGroup(group))
    this.photoGroups.clear()
    this.photoGlowTexture.dispose()
    this.celestial.dispose()
    this.terrain.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
