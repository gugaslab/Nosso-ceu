import * as THREE from 'three'

export function createStarGlow() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Não foi possível criar o brilho da estrela.')
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.18, 'rgba(180,210,255,.95)')
  gradient.addColorStop(0.5, 'rgba(115,160,255,.28)')
  gradient.addColorStop(1, 'rgba(115,160,255,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(canvas)
}

export class CelestialScene {
  readonly group = new THREE.Group()
  readonly skyDome: THREE.Mesh
  readonly moon: THREE.Group
  private readonly textures: THREE.Texture[] = []
  private readonly glowTexture = createStarGlow()
  private disposed = false

  constructor(private readonly renderer: THREE.WebGLRenderer) {
    this.skyDome = this.createSky()
    this.createStars()
    this.moon = this.createMoon()
    this.createPlanets()
  }

  private createSky() {
    const geometry = new THREE.SphereGeometry(2100, 48, 32)
    const material = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {},
      vertexShader: 'varying vec3 vDirection; void main(){ vDirection = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec3 vDirection;
        void main(){
          vec3 direction = normalize(vDirection);
          float elevation = direction.y;
          float azimuth = atan(direction.x, direction.z);
          vec3 zenith = vec3(0.003, 0.008, 0.026);
          vec3 horizon = vec3(0.018, 0.043, 0.078);
          vec3 color = mix(horizon, zenith, smoothstep(-0.02, 0.82, elevation));

          float horizonScatter = exp(-abs(elevation) * 13.0);
          color += vec3(0.018, 0.035, 0.052) * horizonScatter;

          float galacticLatitude = abs(elevation - 0.2 * sin(azimuth * 2.1 + 0.7));
          float cloudPattern = 0.56
            + 0.24 * sin(azimuth * 18.0 + elevation * 23.0)
            + 0.2 * sin(azimuth * 41.0 - elevation * 29.0);
          float milkyWay = exp(-galacticLatitude * 5.4) * clamp(cloudPattern, 0.0, 1.0);
          color += vec3(0.075, 0.09, 0.15) * milkyWay * 0.58;

          gl_FragColor = vec4(color, 1.0);
        }`
    })
    const sky = new THREE.Mesh(geometry, material)
    this.group.add(sky)
    return sky
  }

  private createStars() {
    let seed = 924731
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }

    const addStarLayer = (count: number, size: number, opacity: number, milkyWay = false) => {
      const positions = new Float32Array(count * 3)
      const colors = new Float32Array(count * 3)
      const palette = [
        new THREE.Color('#d7e4ff'),
        new THREE.Color('#fff1d2'),
        new THREE.Color('#b9d8ff'),
        new THREE.Color('#ffffff')
      ]
      for (let index = 0; index < count; index++) {
        const azimuth = random() * Math.PI * 2
        let elevation = Math.asin(random() * 2 - 1)
        if (milkyWay) elevation = 0.24 * Math.sin(azimuth * 2.1 + 0.7) + (random() - 0.5) * 0.34
        elevation = THREE.MathUtils.clamp(elevation, -1.55, 1.55)
        const radius = 1900
        positions[index * 3] = Math.cos(elevation) * Math.sin(azimuth) * radius
        positions[index * 3 + 1] = Math.sin(elevation) * radius
        positions[index * 3 + 2] = Math.cos(elevation) * Math.cos(azimuth) * radius

        const color = palette[Math.floor(random() * palette.length)]
        const brightness = milkyWay ? 0.42 + random() * 0.38 : 0.48 + random() * 0.52
        colors[index * 3] = color.r * brightness
        colors[index * 3 + 1] = color.g * brightness
        colors[index * 3 + 2] = color.b * brightness
      }

      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
      this.group.add(new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
          size,
          vertexColors: true,
          transparent: true,
          opacity,
          sizeAttenuation: true,
          depthWrite: false
        })
      ))
    }

    addStarLayer(7200, 2.1, 0.88)
    addStarLayer(850, 3.8, 0.95)
    addStarLayer(5200, 1.25, 0.32, true)
    addStarLayer(4800, 1.05, 0.2)
  }

  private createMoon() {
    const moonGroup = new THREE.Group()
    const surface = new THREE.MeshStandardMaterial({ color: '#b8b8b8', roughness: 1 })
    moonGroup.add(new THREE.Mesh(new THREE.SphereGeometry(58, 32, 20), surface))
    this.loadBodyTexture('moon.jpg', 'Lua', texture => {
      surface.map = texture
      surface.color.set('#ffffff')
      surface.needsUpdate = true
    })

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.glowTexture,
      color: '#d9e1df',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }))
    halo.scale.set(150, 150, 1)
    moonGroup.add(halo)
    moonGroup.position.set(-780, 610, -1180)
    this.group.add(moonGroup)
    return moonGroup
  }

  private createPlanets() {
    const planets = [
      { name: 'Mercúrio', texture: 'mercury.jpg', color: '#827a71', accent: '#c4b8a8', radius: 11, azimuth: 1.1, elevation: 0.18 },
      { name: 'Vênus', texture: 'venus.jpg', color: '#d1a85d', accent: '#f1dda5', radius: 18, azimuth: -0.75, elevation: 0.27 },
      { name: 'Marte', texture: 'mars.jpg', color: '#a94d37', accent: '#e18a66', radius: 14, azimuth: 2.25, elevation: 0.36 },
      { name: 'Júpiter', texture: 'jupiter.jpg', color: '#b88e6c', accent: '#ead1a8', radius: 31, azimuth: -2.35, elevation: 0.62 },
      { name: 'Saturno', texture: 'saturn.jpg', color: '#c4a96e', accent: '#eee0b5', radius: 27, azimuth: 0.22, elevation: 0.88 },
      { name: 'Urano', texture: 'uranus.jpg', color: '#65b8b8', accent: '#b3e8df', radius: 21, azimuth: 2.85, elevation: 1.18 },
      { name: 'Netuno', texture: 'neptune.jpg', color: '#315fbd', accent: '#82b9f4', radius: 20, azimuth: -1.6, elevation: 1.32 }
    ] as const

    for (const [index, planet] of planets.entries()) {
      const body = new THREE.Group()
      const surface = new THREE.MeshStandardMaterial({
        color: planet.color,
        roughness: 0.96,
        metalness: 0
      })
      body.add(new THREE.Mesh(new THREE.SphereGeometry(planet.radius, 32, 24), surface))
      this.loadBodyTexture(planet.texture, planet.name, texture => {
        surface.map = texture
        surface.color.set('#ffffff')
        surface.needsUpdate = true
      })

      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this.glowTexture,
        color: planet.accent,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }))
      glow.scale.set(planet.radius * 5.2, planet.radius * 5.2, 1)
      body.add(glow)

      if (planet.name === 'Saturno') this.addSaturnRings(body, planet.radius)
      body.add(this.createPlanetLabel(planet.name, planet.radius))

      const distance = 1720 + index * 6
      body.position.set(
        Math.cos(planet.elevation) * Math.sin(planet.azimuth) * distance,
        Math.sin(planet.elevation) * distance,
        Math.cos(planet.elevation) * Math.cos(planet.azimuth) * distance
      )
      body.rotation.y = planet.azimuth + 0.5
      this.group.add(body)
    }
  }

  private addSaturnRings(body: THREE.Group, radius: number) {
    const innerRadius = radius * 1.35
    const outerRadius = radius * 2.15
    const geometry = new THREE.RingGeometry(innerRadius, outerRadius, 96)
    const positions = geometry.attributes.position
    const uvs = geometry.attributes.uv
    for (let index = 0; index < positions.count; index++) {
      const ringRadius = Math.hypot(positions.getX(index), positions.getY(index))
      uvs.setXY(index, (ringRadius - innerRadius) / (outerRadius - innerRadius), 0.5)
    }
    uvs.needsUpdate = true

    const material = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      side: THREE.DoubleSide,
      transparent: true,
      roughness: 1,
      depthWrite: false
    })
    const rings = new THREE.Mesh(geometry, material)
    this.loadBodyTexture('saturn-rings.png', 'anéis de Saturno', texture => {
      material.map = texture
      material.needsUpdate = true
    })
    rings.rotation.x = Math.PI / 2
    rings.rotation.z = -0.2
    body.add(rings)
  }

  private createPlanetLabel(name: string, radius: number) {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 64
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Não foi possível criar o rótulo dos planetas.')
    context.font = '600 30px sans-serif'
    context.textAlign = 'center'
    context.fillStyle = 'rgba(230, 238, 255, .9)'
    context.shadowColor = '#101827'
    context.shadowBlur = 8
    context.fillText(name, 128, 42)

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    this.textures.push(texture)
    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false
    }))
    label.position.y = radius + 32
    label.scale.set(78, 20, 1)
    return label
  }

  private loadBodyTexture(filename: string, bodyName: string, onLoad: (texture: THREE.Texture) => void) {
    new THREE.TextureLoader().load(
      `/textures/planets/${filename}`,
      texture => {
        if (this.disposed) {
          texture.dispose()
          return
        }
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy()
        this.textures.push(texture)
        onLoad(texture)
      },
      undefined,
      error => {
        if (!this.disposed) console.error(`Não foi possível carregar a textura de ${bodyName}.`, error)
      }
    )
  }

  dispose() {
    this.disposed = true
    this.textures.forEach(texture => texture.dispose())
    this.glowTexture.dispose()
    this.group.traverse(object => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
        object.geometry.dispose()
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        materials.forEach(material => material.dispose())
      } else if (object instanceof THREE.Sprite) {
        object.material.dispose()
      }
    })
  }
}
