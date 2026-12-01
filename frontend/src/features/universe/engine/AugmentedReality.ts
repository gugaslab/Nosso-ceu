import * as THREE from 'three'
import type { CelestialScene } from './CelestialScene'
import type { EarthTerrain } from './EarthTerrain'

export class AugmentedReality {
  private video?: HTMLVideoElement
  private stream?: MediaStream
  private active = false
  private disposed = false
  private startAttempt?: Promise<void>
  private readonly deviceEuler = new THREE.Euler()
  private readonly deviceQuaternion = new THREE.Quaternion()
  private readonly deviceCorrection = new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)
  private readonly screenRotation = new THREE.Quaternion()
  private readonly screenAxis = new THREE.Vector3(0, 0, 1)
  private readonly handleDeviceOrientation = (event: DeviceOrientationEvent) => {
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

  constructor(
    private readonly host: HTMLElement,
    private readonly camera: THREE.PerspectiveCamera,
    private readonly scene: THREE.Scene,
    private readonly renderer: THREE.WebGLRenderer,
    private readonly celestial: CelestialScene,
    private readonly terrain: EarthTerrain
  ) {}

  get isActive() {
    return this.active
  }

  async start() {
    if (this.active || this.disposed) return
    if (this.startAttempt) return this.startAttempt

    const attempt = this.startInternal()
    this.startAttempt = attempt
    try {
      await attempt
    } finally {
      if (this.startAttempt === attempt) this.startAttempt = undefined
    }
  }

  private async startInternal() {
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
    if (this.disposed) return

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false
    })
    if (this.disposed) {
      stream.getTracks().forEach(track => track.stop())
      return
    }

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

    if (this.disposed) {
      stream.getTracks().forEach(track => track.stop())
      video.pause()
      video.srcObject = null
      return
    }

    this.host.prepend(video)
    this.video = video
    this.stream = stream
    this.active = true
    this.scene.background = null
    this.celestial.skyDome.visible = false
    this.terrain.setVisible(false)
    this.renderer.setClearColor(0x000000, 0)
    this.camera.position.set(0, 0, 0)
    this.camera.quaternion.identity()
    window.addEventListener('deviceorientation', this.handleDeviceOrientation, true)
  }

  stop() {
    if (!this.active && !this.video && !this.stream) return
    this.active = false
    window.removeEventListener('deviceorientation', this.handleDeviceOrientation, true)
    this.stream?.getTracks().forEach(track => track.stop())
    this.video?.pause()
    if (this.video) {
      this.video.srcObject = null
      this.video.remove()
    }
    this.video = undefined
    this.stream = undefined
    this.scene.background = new THREE.Color('#030810')
    this.celestial.skyDome.visible = true
    this.terrain.setVisible(true)
    this.renderer.setClearColor(0x000000, 1)
    this.camera.position.set(
      this.terrain.startPosition.x,
      (this.terrain.getHeightAt(this.terrain.startPosition.x, this.terrain.startPosition.z) ?? 0) + 1.65,
      this.terrain.startPosition.z
    )
    this.camera.quaternion.identity()
  }

  dispose() {
    this.disposed = true
    this.stop()
  }
}
