import * as THREE from 'three'
import { TerrainHeightmap, TerrainSurface } from './Terrain'

type ObserverPosition = { x: number; z: number }
type StartPositionHandler = (position: ObserverPosition) => void

export class EarthTerrain {
  readonly group = new THREE.Group()
  readonly heightmap = new TerrainHeightmap(5940, 1280, 1280)
  private readonly groundTextureTileMeters = 32
  private readonly surface = new TerrainSurface(this.heightmap.size, 192)
  private readonly backdrop = new TerrainSurface(100000, 1)
  private mapTexture?: THREE.Texture
  private attribution?: HTMLElement
  private observerStart: ObserverPosition = { x: 0, z: 0 }
  private disposed = false

  constructor(
    scene: THREE.Scene,
    private readonly renderer: THREE.WebGLRenderer,
    private readonly host: HTMLElement,
    private readonly onStartPosition: StartPositionHandler
  ) {
    this.group.add(this.backdrop.mesh, this.surface.mesh)
    scene.add(this.group)
    this.loadRealMap()
  }

  get isReady() {
    return this.heightmap.isReady
  }

  get size() {
    return this.heightmap.size
  }

  get startPosition() {
    return this.observerStart
  }

  getHeightAt(x: number, z: number) {
    return this.heightmap.getHeightAt(x, z)
  }

  setVisible(visible: boolean) {
    this.group.visible = visible
    if (this.attribution) this.attribution.hidden = !visible
  }

  private loadRealMap() {
    const zoom = 15
    const latitude = -14.1685
    const longitude = -47.8133
    const worldSize = 256 * 2 ** zoom
    const centerX = ((longitude + 180) / 360) * worldSize
    const latitudeRadians = latitude * Math.PI / 180
    const centerY = (1 - Math.asinh(Math.tan(latitudeRadians)) / Math.PI) / 2 * worldSize
    const tileX = Math.floor(centerX / 256)
    const tileY = Math.floor(centerY / 256)
    const offsetX = 5 * 256 / 2 - (centerX - tileX * 256)
    const offsetY = 5 * 256 / 2 - (centerY - tileY * 256)

    new THREE.TextureLoader().load(
      '/textures/terrain/guereinsb.png',
      texture => {
        if (this.disposed) {
          texture.dispose()
          return
        }
        texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy()
        this.mapTexture = texture
        const repeat = this.heightmap.size / this.groundTextureTileMeters
        this.surface.setTexture(texture, repeat, repeat)
        this.backdrop.setTexture(
          texture,
          100000 / this.groundTextureTileMeters,
          100000 / this.groundTextureTileMeters
        )
      },
      undefined,
      error => {
        if (!this.disposed) console.error('Não foi possível carregar a textura original de chão do Stellarium.', error)
      }
    )

    this.loadRealElevation(zoom, tileX, tileY, offsetX, offsetY)
    this.createAttribution()
  }

  private loadRealElevation(zoom: number, tileX: number, tileY: number, offsetX: number, offsetY: number) {
    const canvas = document.createElement('canvas')
    canvas.width = 1280
    canvas.height = 1280
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) throw new Error('Não foi possível criar o mapa de elevação.')

    let completed = 0
    let failed = false
    const finishTile = () => {
      completed++
      if (completed < 49 || this.disposed || failed) return

      let pixels: Uint8ClampedArray
      try {
        pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
      } catch (error) {
        console.error('Não foi possível ler os dados de elevação do mapa.', error)
        return
      }

      const sampleElevation = (u: number, v: number) => {
        const x = THREE.MathUtils.clamp(Math.round(u * (canvas.width - 1)), 0, canvas.width - 1)
        const y = THREE.MathUtils.clamp(Math.round((1 - v) * (canvas.height - 1)), 0, canvas.height - 1)
        const offset = (y * canvas.width + x) * 4
        if (pixels[offset + 3] === 0) return undefined
        return pixels[offset] * 256 + pixels[offset + 1] + pixels[offset + 2] / 256 - 32768
      }

      const centerElevation = sampleElevation(0.5, 0.5)
      if (centerElevation === undefined) {
        console.error('O tile de elevação não contém dados para o ponto central do terreno.')
        return
      }

      const samples = new Float32Array(canvas.width * canvas.height)
      samples.fill(Number.NaN)
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const offset = (y * canvas.width + x) * 4
          if (pixels[offset + 3] === 0) continue
          samples[y * canvas.width + x] =
            pixels[offset] * 256 + pixels[offset + 1] + pixels[offset + 2] / 256 - 32768 - centerElevation
        }
      }

      this.heightmap.setSamples(samples)
      this.surface.applyHeightmap(this.heightmap)
      const flattestPosition = this.heightmap.findFlattestPosition()
      if (flattestPosition) {
        this.observerStart = flattestPosition
      }
      this.onStartPosition(flattestPosition ?? this.observerStart)
      this.backdrop.mesh.position.y = (this.heightmap.minimumHeight ?? 0) - 1
    }

    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const tile = new Image()
        tile.crossOrigin = 'anonymous'
        tile.onload = () => {
          if (this.disposed) return
          context.drawImage(tile, offsetX + dx * 256, offsetY + dy * 256, 256, 256)
          finishTile()
        }
        tile.onerror = () => {
          if (this.disposed) return
          failed = true
          console.error(`Não foi possível carregar o relevo do tile ${zoom}/${tileX + dx}/${tileY + dy}.`)
          finishTile()
        }
        tile.src = `https://elevation-tiles-prod.s3.amazonaws.com/terrarium/${zoom}/${tileX + dx}/${tileY + dy}.png`
      }
    }
  }

  private createAttribution() {
    const attribution = document.createElement('div')
    attribution.className = 'map-attribution'
    attribution.append('Textura de chão: ')
    this.appendCredit(attribution, 'https://github.com/Stellarium/stellarium/blob/61b5f160cc1ada854e094717fa4c8189db92bc09/landscapes/guereins/guereinsb.png', 'Stellarium · Guereins · Fabien Chéreau')
    attribution.append(' · Licença: ')
    this.appendCredit(attribution, 'https://github.com/Stellarium/stellarium/blob/61b5f160cc1ada854e094717fa4c8189db92bc09/COPYING', 'GPL-2.0-or-later')
    attribution.append(' · Relevo: Mapzen Terrain Tiles, SRTM · USGS · Astros: ')
    this.appendCredit(attribution, 'https://www.solarsystemscope.com/textures/', 'Solar System Scope')
    attribution.append(' · ')
    this.appendCredit(attribution, 'https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')
    Object.assign(attribution.style, {
      position: 'absolute',
      right: '12px',
      bottom: '8px',
      zIndex: '3',
      maxWidth: 'min(650px, calc(100vw - 24px))',
      padding: '3px 6px',
      borderRadius: '4px',
      background: 'rgba(5, 10, 16, .68)',
      color: 'rgba(225, 235, 240, .78)',
      fontSize: '9px',
      pointerEvents: 'auto'
    })
    this.attribution = attribution
    this.host.appendChild(attribution)
  }

  private appendCredit(container: HTMLElement, href: string, label: string) {
    const link = document.createElement('a')
    link.href = href
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.textContent = label
    link.style.color = '#c9d7ff'
    container.append(link)
  }

  dispose() {
    this.disposed = true
    this.mapTexture?.dispose()
    this.surface.dispose()
    this.backdrop.dispose()
    this.attribution?.remove()
    this.group.removeFromParent()
  }
}
