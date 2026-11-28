import * as THREE from 'three';
import { TerrainHeightmap, TerrainSurface } from './Terrain';
export class UniverseEngine {
    constructor(host, onSelect) {
        Object.defineProperty(this, "host", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: host
        });
        Object.defineProperty(this, "scene", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new THREE.Scene()
        });
        Object.defineProperty(this, "celestialGroup", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new THREE.Group()
        });
        Object.defineProperty(this, "camera", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new THREE.PerspectiveCamera(55, 1, 0.1, 20000)
        });
        Object.defineProperty(this, "renderer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "photoGroups", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "raycaster", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new THREE.Raycaster()
        });
        Object.defineProperty(this, "pointer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new THREE.Vector2()
        });
        Object.defineProperty(this, "skyDome", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "arVideo", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "arStream", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "arActive", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "deviceEuler", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new THREE.Euler()
        });
        Object.defineProperty(this, "deviceQuaternion", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new THREE.Quaternion()
        });
        Object.defineProperty(this, "deviceCorrection", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)
        });
        Object.defineProperty(this, "screenRotation", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new THREE.Quaternion()
        });
        Object.defineProperty(this, "screenAxis", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new THREE.Vector3(0, 0, 1)
        });
        Object.defineProperty(this, "dragging", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "last", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new THREE.Vector2()
        });
        Object.defineProperty(this, "moved", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "yaw", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: -0.12
        });
        Object.defineProperty(this, "pitch", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: -0.1
        });
        Object.defineProperty(this, "targetYaw", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: -0.12
        });
        Object.defineProperty(this, "targetPitch", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: -0.1
        });
        Object.defineProperty(this, "ground", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "moon", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "terrainHeightmap", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new TerrainHeightmap(5940, 1280, 1280)
        });
        Object.defineProperty(this, "terrainSurface", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "terrainBackdrop", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "mapTexture", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "groundTextureTileMeters", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 32
        });
        Object.defineProperty(this, "observerStart", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: { x: 0, z: 0 }
        });
        Object.defineProperty(this, "bodyTextures", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "mapAttribution", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "disposed", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "eyeHeight", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 1.65
        });
        Object.defineProperty(this, "zoom", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 55
        });
        Object.defineProperty(this, "active", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "onSelect", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "frame", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "handleDeviceOrientation", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: (event) => {
                const compassHeading = event.webkitCompassHeading;
                const alpha = THREE.MathUtils.degToRad(compassHeading === undefined ? event.alpha ?? 0 : 360 - compassHeading);
                const beta = THREE.MathUtils.degToRad(event.beta ?? 0);
                const gamma = THREE.MathUtils.degToRad(event.gamma ?? 0);
                const screenAngle = THREE.MathUtils.degToRad(window.screen.orientation?.angle ?? 0);
                this.deviceEuler.set(beta, alpha, -gamma, 'YXZ');
                this.deviceQuaternion.setFromEuler(this.deviceEuler);
                this.deviceQuaternion.multiply(this.deviceCorrection);
                this.screenRotation.setFromAxisAngle(this.screenAxis, -screenAngle);
                this.deviceQuaternion.multiply(this.screenRotation);
                this.camera.quaternion.copy(this.deviceQuaternion);
            }
        });
        Object.defineProperty(this, "animate", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: () => {
                this.frame = requestAnimationFrame(this.animate);
                if (!this.arActive) {
                    this.yaw += (this.targetYaw - this.yaw) * 0.09;
                    this.pitch += (this.targetPitch - this.pitch) * 0.09;
                    this.camera.rotation.set(-this.pitch, this.yaw, 0);
                }
                this.celestialGroup.position.copy(this.camera.position);
                if (this.moon)
                    this.moon.rotation.y = performance.now() * 0.000015;
                for (const group of this.photoGroups.values()) {
                    const pulse = 0.65 + Math.sin(performance.now() * 0.002 + group.position.x) * 0.12;
                    const glow = group.children.find(child => child instanceof THREE.Sprite);
                    if (glow)
                        glow.material.opacity = pulse;
                }
                this.renderer.render(this.scene, this.camera);
            }
        });
        this.onSelect = onSelect;
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        host.appendChild(this.renderer.domElement);
        Object.assign(this.renderer.domElement.style, { position: 'absolute', inset: '0', zIndex: '1' });
        this.scene.background = new THREE.Color('#030810');
        this.scene.add(this.celestialGroup);
        this.camera.position.set(0, this.eyeHeight, 0);
        this.camera.rotation.order = 'YXZ';
        this.createSky();
        this.createEarthGround();
        this.createLighting();
        this.createStars();
        this.createMoon();
        this.createPlanets();
        this.bind();
        this.resize();
        this.animate();
    }
    createSky() {
        const geometry = new THREE.SphereGeometry(2100, 48, 32);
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
        });
        this.skyDome = new THREE.Mesh(geometry, material);
        this.celestialGroup.add(this.skyDome);
    }
    createStars() {
        let seed = 924731;
        const random = () => {
            seed = (seed * 1664525 + 1013904223) >>> 0;
            return seed / 4294967296;
        };
        const addStarLayer = (count, size, opacity, milkyWay = false) => {
            const positions = new Float32Array(count * 3);
            const colors = new Float32Array(count * 3);
            const palette = [
                new THREE.Color('#d7e4ff'),
                new THREE.Color('#fff1d2'),
                new THREE.Color('#b9d8ff'),
                new THREE.Color('#ffffff')
            ];
            for (let i = 0; i < count; i++) {
                const azimuth = random() * Math.PI * 2;
                let elevation = Math.asin(random() * 2 - 1);
                if (milkyWay)
                    elevation = 0.24 * Math.sin(azimuth * 2.1 + 0.7) + (random() - 0.5) * 0.34;
                elevation = THREE.MathUtils.clamp(elevation, -1.55, 1.55);
                const radius = 1900;
                positions[i * 3] = Math.cos(elevation) * Math.sin(azimuth) * radius;
                positions[i * 3 + 1] = Math.sin(elevation) * radius;
                positions[i * 3 + 2] = Math.cos(elevation) * Math.cos(azimuth) * radius;
                const color = palette[Math.floor(random() * palette.length)];
                const brightness = milkyWay ? 0.42 + random() * 0.38 : 0.48 + random() * 0.52;
                colors[i * 3] = color.r * brightness;
                colors[i * 3 + 1] = color.g * brightness;
                colors[i * 3 + 2] = color.b * brightness;
            }
            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            const points = new THREE.Points(geometry, new THREE.PointsMaterial({
                size,
                vertexColors: true,
                transparent: true,
                opacity,
                sizeAttenuation: true,
                depthWrite: false
            }));
            this.celestialGroup.add(points);
            return points;
        };
        addStarLayer(7200, 2.1, 0.88);
        addStarLayer(850, 3.8, 0.95);
        addStarLayer(5200, 1.25, 0.32, true);
        addStarLayer(4800, 1.05, 0.2);
    }
    createMoon() {
        this.moon = new THREE.Group();
        const surface = new THREE.MeshStandardMaterial({ color: '#b8b8b8', roughness: 1 });
        const moon = new THREE.Mesh(new THREE.SphereGeometry(58, 32, 20), surface);
        this.moon.add(moon);
        this.loadBodyTexture('moon.jpg', 'Lua', texture => {
            surface.map = texture;
            surface.color.set('#ffffff');
            surface.needsUpdate = true;
        });
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({
            map: this.createStarGlow(),
            color: '#d9e1df',
            transparent: true,
            opacity: 0.22,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        }));
        halo.scale.set(150, 150, 1);
        this.moon.add(halo);
        this.moon.position.set(-780, 610, -1180);
        this.celestialGroup.add(this.moon);
    }
    createPlanets() {
        const planets = [
            { name: 'Mercúrio', texture: 'mercury.jpg', color: '#827a71', accent: '#c4b8a8', radius: 11, azimuth: 1.1, elevation: 0.18 },
            { name: 'Vênus', texture: 'venus.jpg', color: '#d1a85d', accent: '#f1dda5', radius: 18, azimuth: -0.75, elevation: 0.27 },
            { name: 'Marte', texture: 'mars.jpg', color: '#a94d37', accent: '#e18a66', radius: 14, azimuth: 2.25, elevation: 0.36 },
            { name: 'Júpiter', texture: 'jupiter.jpg', color: '#b88e6c', accent: '#ead1a8', radius: 31, azimuth: -2.35, elevation: 0.62 },
            { name: 'Saturno', texture: 'saturn.jpg', color: '#c4a96e', accent: '#eee0b5', radius: 27, azimuth: 0.22, elevation: 0.88 },
            { name: 'Urano', texture: 'uranus.jpg', color: '#65b8b8', accent: '#b3e8df', radius: 21, azimuth: 2.85, elevation: 1.18 },
            { name: 'Netuno', texture: 'neptune.jpg', color: '#315fbd', accent: '#82b9f4', radius: 20, azimuth: -1.6, elevation: 1.32 }
        ];
        const glowTexture = this.createStarGlow();
        for (const [index, planet] of planets.entries()) {
            const body = new THREE.Group();
            const surface = new THREE.MeshStandardMaterial({
                color: planet.color,
                roughness: 0.96,
                metalness: 0
            });
            const sphere = new THREE.Mesh(new THREE.SphereGeometry(planet.radius, 32, 24), surface);
            body.add(sphere);
            this.loadBodyTexture(planet.texture, planet.name, texture => {
                surface.map = texture;
                surface.color.set('#ffffff');
                surface.needsUpdate = true;
            });
            const glow = new THREE.Sprite(new THREE.SpriteMaterial({
                map: glowTexture,
                color: planet.accent,
                transparent: true,
                opacity: 0.22,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            }));
            glow.scale.set(planet.radius * 5.2, planet.radius * 5.2, 1);
            body.add(glow);
            if (planet.name === 'Saturno') {
                const innerRadius = planet.radius * 1.35;
                const outerRadius = planet.radius * 2.15;
                const ringGeometry = new THREE.RingGeometry(innerRadius, outerRadius, 96);
                const ringPositions = ringGeometry.attributes.position;
                const ringUvs = ringGeometry.attributes.uv;
                for (let i = 0; i < ringPositions.count; i++) {
                    const radius = Math.hypot(ringPositions.getX(i), ringPositions.getY(i));
                    ringUvs.setXY(i, (radius - innerRadius) / (outerRadius - innerRadius), 0.5);
                }
                ringUvs.needsUpdate = true;
                const ringMaterial = new THREE.MeshStandardMaterial({
                    color: '#ffffff',
                    side: THREE.DoubleSide,
                    transparent: true,
                    roughness: 1,
                    depthWrite: false
                });
                const rings = new THREE.Mesh(ringGeometry, ringMaterial);
                this.loadBodyTexture('saturn-rings.png', 'anéis de Saturno', texture => {
                    ringMaterial.map = texture;
                    ringMaterial.needsUpdate = true;
                });
                rings.rotation.x = Math.PI / 2;
                rings.rotation.z = -0.2;
                body.add(rings);
            }
            const labelCanvas = document.createElement('canvas');
            labelCanvas.width = 256;
            labelCanvas.height = 64;
            const labelContext = labelCanvas.getContext('2d');
            if (!labelContext)
                throw new Error('Não foi possível criar o rótulo dos planetas.');
            labelContext.font = '600 30px sans-serif';
            labelContext.textAlign = 'center';
            labelContext.fillStyle = 'rgba(230, 238, 255, .9)';
            labelContext.shadowColor = '#101827';
            labelContext.shadowBlur = 8;
            labelContext.fillText(planet.name, 128, 42);
            const labelTexture = new THREE.CanvasTexture(labelCanvas);
            labelTexture.colorSpace = THREE.SRGBColorSpace;
            const label = new THREE.Sprite(new THREE.SpriteMaterial({
                map: labelTexture,
                transparent: true,
                depthWrite: false
            }));
            label.position.y = planet.radius + 32;
            label.scale.set(78, 20, 1);
            body.add(label);
            const elevation = planet.elevation;
            const distance = 1720 + index * 6;
            body.position.set(Math.cos(elevation) * Math.sin(planet.azimuth) * distance, Math.sin(elevation) * distance, Math.cos(elevation) * Math.cos(planet.azimuth) * distance);
            body.rotation.y = planet.azimuth + 0.5;
            this.celestialGroup.add(body);
        }
    }
    loadBodyTexture(filename, bodyName, onLoad) {
        new THREE.TextureLoader().load(`/textures/planets/${filename}`, texture => {
            if (this.disposed) {
                texture.dispose();
                return;
            }
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
            this.bodyTextures.push(texture);
            onLoad(texture);
        }, undefined, error => {
            if (!this.disposed)
                console.error(`Não foi possível carregar a textura de ${bodyName}.`, error);
        });
    }
    createEarthGround() {
        this.ground = new THREE.Group();
        this.terrainBackdrop = new TerrainSurface(100000, 1);
        this.terrainSurface = new TerrainSurface(this.terrainHeightmap.size, 192);
        this.ground.add(this.terrainBackdrop.mesh);
        this.ground.add(this.terrainSurface.mesh);
        this.loadRealMap(this.terrainSurface);
        this.scene.add(this.ground);
        this.updateObserverHeight();
    }
    createLighting() {
        this.scene.add(new THREE.AmbientLight('#bac7e0', 0.38));
        const terrainLight = new THREE.DirectionalLight('#dce7ff', 2.2);
        terrainLight.position.set(-900, 1100, 1300);
        this.scene.add(terrainLight);
    }
    loadRealMap(surface) {
        const zoom = 15;
        const latitude = -14.1685;
        const longitude = -47.8133;
        const worldSize = 256 * 2 ** zoom;
        const centerX = ((longitude + 180) / 360) * worldSize;
        const latRadians = latitude * Math.PI / 180;
        const centerY = (1 - Math.asinh(Math.tan(latRadians)) / Math.PI) / 2 * worldSize;
        const tileX = Math.floor(centerX / 256);
        const tileY = Math.floor(centerY / 256);
        const offsetX = 5 * 256 / 2 - (centerX - tileX * 256);
        const offsetY = 5 * 256 / 2 - (centerY - tileY * 256);
        new THREE.TextureLoader().load('/textures/terrain/guereinsb.png', texture => {
            if (this.disposed) {
                texture.dispose();
                return;
            }
            texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
            this.mapTexture = texture;
            const terrainTextureRepeat = this.terrainHeightmap.size / this.groundTextureTileMeters;
            surface.setTexture(texture, terrainTextureRepeat, terrainTextureRepeat);
            this.terrainBackdrop?.setTexture(texture, 100000 / this.groundTextureTileMeters, 100000 / this.groundTextureTileMeters);
        }, undefined, error => {
            if (!this.disposed)
                console.error('Não foi possível carregar a textura original de chão do Stellarium.', error);
        });
        this.loadRealElevation(this.terrainHeightmap, surface, zoom, tileX, tileY, offsetX, offsetY);
        const attribution = document.createElement('div');
        attribution.className = 'map-attribution';
        attribution.append('Textura de chão: ');
        const groundCredit = document.createElement('a');
        groundCredit.href = 'https://github.com/Stellarium/stellarium/blob/61b5f160cc1ada854e094717fa4c8189db92bc09/landscapes/guereins/guereinsb.png';
        groundCredit.target = '_blank';
        groundCredit.rel = 'noopener noreferrer';
        groundCredit.textContent = 'Stellarium · Guereins · Fabien Chéreau';
        groundCredit.style.color = '#c9d7ff';
        attribution.append(groundCredit, ' · Licença: ');
        const groundLicense = document.createElement('a');
        groundLicense.href = 'https://github.com/Stellarium/stellarium/blob/61b5f160cc1ada854e094717fa4c8189db92bc09/COPYING';
        groundLicense.target = '_blank';
        groundLicense.rel = 'noopener noreferrer';
        groundLicense.textContent = 'GPL-2.0-or-later';
        groundLicense.style.color = '#c9d7ff';
        attribution.append(groundLicense, ' · Relevo: Mapzen Terrain Tiles, SRTM · USGS · Astros: ');
        const textureCredit = document.createElement('a');
        textureCredit.href = 'https://www.solarsystemscope.com/textures/';
        textureCredit.target = '_blank';
        textureCredit.rel = 'noopener noreferrer';
        textureCredit.textContent = 'Solar System Scope';
        textureCredit.style.color = '#c9d7ff';
        attribution.append(textureCredit, ' · ');
        const licenseCredit = document.createElement('a');
        licenseCredit.href = 'https://creativecommons.org/licenses/by/4.0/';
        licenseCredit.target = '_blank';
        licenseCredit.rel = 'noopener noreferrer';
        licenseCredit.textContent = 'CC BY 4.0';
        licenseCredit.style.color = '#c9d7ff';
        attribution.append(licenseCredit);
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
        });
        this.mapAttribution = attribution;
        this.host.appendChild(attribution);
    }
    loadRealElevation(heightmap, surface, zoom, tileX, tileY, offsetX, offsetY) {
        const canvas = document.createElement('canvas');
        canvas.width = 1280;
        canvas.height = 1280;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context)
            throw new Error('Não foi possível criar o mapa de elevação.');
        let completed = 0;
        let failed = false;
        const finishTile = () => {
            completed++;
            if (completed < 49 || this.disposed || failed)
                return;
            let pixels;
            try {
                pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
            }
            catch (error) {
                console.error('Não foi possível ler os dados de elevação do mapa.', error);
                return;
            }
            const sampleElevation = (u, v) => {
                const x = THREE.MathUtils.clamp(Math.round(u * (canvas.width - 1)), 0, canvas.width - 1);
                const y = THREE.MathUtils.clamp(Math.round((1 - v) * (canvas.height - 1)), 0, canvas.height - 1);
                const offset = (y * canvas.width + x) * 4;
                if (pixels[offset + 3] === 0)
                    return undefined;
                return pixels[offset] * 256 + pixels[offset + 1] + pixels[offset + 2] / 256 - 32768;
            };
            const centerElevation = sampleElevation(0.5, 0.5);
            if (centerElevation === undefined) {
                console.error('O tile de elevação não contém dados para o ponto central do terreno.');
                return;
            }
            const samples = new Float32Array(canvas.width * canvas.height);
            samples.fill(Number.NaN);
            for (let y = 0; y < canvas.height; y++) {
                for (let x = 0; x < canvas.width; x++) {
                    const offset = (y * canvas.width + x) * 4;
                    if (pixels[offset + 3] === 0)
                        continue;
                    samples[y * canvas.width + x] =
                        pixels[offset] * 256 + pixels[offset + 1] + pixels[offset + 2] / 256 - 32768 - centerElevation;
                }
            }
            heightmap.setSamples(samples);
            surface.applyHeightmap(heightmap);
            const flattestPosition = heightmap.findFlattestPosition();
            if (flattestPosition) {
                this.observerStart = flattestPosition;
                this.setObserverPosition(flattestPosition.x, flattestPosition.z);
            }
            this.terrainBackdrop.mesh.position.y = (heightmap.minimumHeight ?? 0) - 1;
            this.updateObserverHeight();
        };
        for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
                const tile = new Image();
                tile.crossOrigin = 'anonymous';
                tile.onload = () => {
                    if (this.disposed)
                        return;
                    context.drawImage(tile, offsetX + dx * 256, offsetY + dy * 256, 256, 256);
                    finishTile();
                };
                tile.onerror = () => {
                    if (this.disposed)
                        return;
                    failed = true;
                    console.error(`Não foi possível carregar o relevo do tile ${zoom}/${tileX + dx}/${tileY + dy}.`);
                    finishTile();
                };
                tile.src = `https://elevation-tiles-prod.s3.amazonaws.com/terrarium/${zoom}/${tileX + dx}/${tileY + dy}.png`;
            }
        }
    }
    updateObserverHeight() {
        const groundHeight = this.terrainHeightmap.getHeightAt(this.camera.position.x, this.camera.position.z);
        this.camera.position.y = (groundHeight ?? 0) + this.eyeHeight;
    }
    setObserverPosition(x, z) {
        const maxPosition = this.terrainHeightmap.size / 2;
        const boundedX = THREE.MathUtils.clamp(x, -maxPosition, maxPosition);
        const boundedZ = THREE.MathUtils.clamp(z, -maxPosition, maxPosition);
        const groundHeight = this.terrainHeightmap.getHeightAt(boundedX, boundedZ);
        this.camera.position.set(boundedX, (groundHeight ?? 0) + this.eyeHeight, boundedZ);
    }
    moveObserver(forward, right) {
        if (!this.terrainHeightmap.isReady || this.arActive)
            return;
        const step = 25;
        const directionX = -Math.sin(this.yaw) * forward + Math.cos(this.yaw) * right;
        const directionZ = -Math.cos(this.yaw) * forward - Math.sin(this.yaw) * right;
        this.setObserverPosition(this.camera.position.x + directionX * step, this.camera.position.z + directionZ * step);
    }
    setPhotos(photos) {
        this.active = photos;
        const ids = new Set(photos.map(p => p.id));
        for (const [id, group] of this.photoGroups) {
            if (!ids.has(id)) {
                this.celestialGroup.remove(group);
                this.photoGroups.delete(id);
            }
        }
        for (const photo of photos) {
            if (this.photoGroups.has(photo.id))
                continue;
            const group = new THREE.Group();
            group.position.copy(this.photoPosition(photo));
            group.userData.photo = photo;
            const point = new THREE.Mesh(new THREE.SphereGeometry(3.8, 12, 12), new THREE.MeshBasicMaterial({ color: '#d9e7ff' }));
            point.userData.photo = photo;
            group.add(point);
            const glow = new THREE.Sprite(new THREE.SpriteMaterial({
                map: this.createStarGlow(),
                color: '#91b5ff',
                transparent: true,
                opacity: 0.72,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            }));
            glow.scale.set(32, 32, 1);
            glow.userData.photo = photo;
            group.add(glow);
            this.photoGroups.set(photo.id, group);
            this.celestialGroup.add(group);
        }
    }
    createStarGlow() {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const context = canvas.getContext('2d');
        if (!context)
            throw new Error('Não foi possível criar o brilho da estrela.');
        const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(0.18, 'rgba(180,210,255,.95)');
        gradient.addColorStop(0.5, 'rgba(115,160,255,.28)');
        gradient.addColorStop(1, 'rgba(115,160,255,0)');
        context.fillStyle = gradient;
        context.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(canvas);
    }
    photoPosition(photo) {
        const azimuth = Math.atan2(photo.y, photo.x);
        const radius = Math.sqrt(photo.x * photo.x + photo.y * photo.y);
        const elevation = THREE.MathUtils.clamp((radius - 80) / 380 + 0.3, -0.05, 1.15) + THREE.MathUtils.clamp(photo.z * 0.025, -0.15, 0.15);
        return new THREE.Vector3(Math.cos(elevation) * Math.sin(azimuth) * 1450, Math.sin(elevation) * 1450, Math.cos(elevation) * Math.cos(azimuth) * 1450);
    }
    async startAR() {
        if (this.arActive)
            return;
        if (!window.isSecureContext) {
            throw new Error('A realidade aumentada precisa de HTTPS ou de localhost para acessar a câmera.');
        }
        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error('Este navegador não oferece acesso à câmera para realidade aumentada.');
        }
        if (typeof DeviceOrientationEvent === 'undefined') {
            throw new Error('Este navegador não oferece sensores de orientação para realidade aumentada.');
        }
        const orientationApi = DeviceOrientationEvent;
        if (orientationApi.requestPermission && await orientationApi.requestPermission() !== 'granted') {
            throw new Error('A permissão dos sensores de orientação foi negada.');
        }
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' } },
            audio: false
        });
        const video = document.createElement('video');
        video.autoplay = true;
        video.playsInline = true;
        video.muted = true;
        video.srcObject = stream;
        Object.assign(video.style, {
            position: 'absolute',
            inset: '0',
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: '0'
        });
        try {
            await video.play();
        }
        catch (error) {
            console.error('Falha ao iniciar o vídeo da câmera para realidade aumentada.', error);
            stream.getTracks().forEach(track => track.stop());
            video.srcObject = null;
            throw new Error('Não foi possível iniciar a câmera para realidade aumentada.');
        }
        this.host.prepend(video);
        this.arVideo = video;
        this.arStream = stream;
        this.arActive = true;
        this.scene.background = null;
        if (this.skyDome)
            this.skyDome.visible = false;
        this.ground.visible = false;
        if (this.mapAttribution)
            this.mapAttribution.hidden = true;
        this.renderer.setClearColor(0x000000, 0);
        this.camera.position.set(0, 0, 0);
        this.camera.quaternion.identity();
        window.addEventListener('deviceorientation', this.handleDeviceOrientation, true);
    }
    stopAR() {
        if (!this.arActive && !this.arVideo && !this.arStream)
            return;
        this.arActive = false;
        window.removeEventListener('deviceorientation', this.handleDeviceOrientation, true);
        this.arStream?.getTracks().forEach(track => track.stop());
        this.arVideo?.pause();
        if (this.arVideo) {
            this.arVideo.srcObject = null;
            this.arVideo.remove();
        }
        this.arVideo = undefined;
        this.arStream = undefined;
        this.scene.background = new THREE.Color('#030810');
        if (this.skyDome)
            this.skyDome.visible = true;
        this.ground.visible = true;
        if (this.mapAttribution)
            this.mapAttribution.hidden = false;
        this.renderer.setClearColor(0x000000, 1);
        this.setObserverPosition(this.observerStart.x, this.observerStart.z);
        this.camera.quaternion.identity();
    }
    bind() {
        const el = this.renderer.domElement;
        el.tabIndex = 0;
        el.setAttribute('aria-label', 'Céu e terreno 3D. Use WASD ou as setas para caminhar.');
        el.addEventListener('pointerdown', (event) => {
            el.focus({ preventScroll: true });
            this.dragging = true;
            this.moved = false;
            this.last.set(event.clientX, event.clientY);
            el.setPointerCapture(event.pointerId);
        });
        el.addEventListener('pointermove', (event) => {
            if (!this.dragging) {
                const rect = el.getBoundingClientRect();
                this.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
                this.raycaster.setFromCamera(this.pointer, this.camera);
                const hit = this.raycaster.intersectObjects([...this.photoGroups.values()], true).some(item => item.object.userData.photo);
                el.style.cursor = hit ? 'pointer' : 'grab';
                return;
            }
            const dx = event.clientX - this.last.x;
            const dy = event.clientY - this.last.y;
            if (Math.abs(dx) + Math.abs(dy) > 2)
                this.moved = true;
            this.targetYaw += dx * 0.003;
            this.targetPitch = THREE.MathUtils.clamp(this.targetPitch - dy * 0.0022, -1.55, 1.55);
            this.last.set(event.clientX, event.clientY);
        });
        el.addEventListener('pointerup', (event) => {
            this.dragging = false;
            if (!this.moved)
                this.click(event);
        });
        el.addEventListener('wheel', (event) => {
            event.preventDefault();
            this.zoomBy(event.deltaY > 0 ? 1.12 : 0.89);
        }, { passive: false });
        el.addEventListener('dblclick', (event) => this.zoomBy(0.55));
        el.addEventListener('keydown', (event) => {
            if (event.repeat || event.altKey || event.ctrlKey || event.metaKey)
                return;
            const key = event.key.toLowerCase();
            const movement = {
                w: [1, 0],
                arrowup: [1, 0],
                s: [-1, 0],
                arrowdown: [-1, 0],
                a: [0, -1],
                arrowleft: [0, -1],
                d: [0, 1],
                arrowright: [0, 1]
            };
            const direction = movement[key];
            if (!direction)
                return;
            event.preventDefault();
            this.moveObserver(direction[0], direction[1]);
        });
        window.addEventListener('resize', () => this.resize());
    }
    click(event) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
        this.raycaster.setFromCamera(this.pointer, this.camera);
        const hits = this.raycaster.intersectObjects(this.scene.children, true);
        const hit = hits.find(item => item.object.userData.photo);
        if (hit)
            this.onSelect(hit.object.userData.photo);
    }
    zoomBy(factor) {
        this.zoom = THREE.MathUtils.clamp(this.zoom * factor, 20, 100);
        this.camera.fov = this.zoom;
        this.camera.updateProjectionMatrix();
    }
    centerOn(photo) {
        const azimuth = Math.atan2(photo.y, photo.x);
        const radius = Math.sqrt(photo.x * photo.x + photo.y * photo.y);
        const elevation = THREE.MathUtils.clamp((radius - 80) / 380 + 0.3, -0.05, 1.15) + THREE.MathUtils.clamp(photo.z * 0.025, -0.15, 0.15);
        this.targetYaw = -azimuth;
        this.targetPitch = THREE.MathUtils.clamp(elevation, -1.55, 1.55);
    }
    reset() {
        this.setObserverPosition(this.observerStart.x, this.observerStart.z);
        this.targetYaw = -0.12;
        this.targetPitch = -0.1;
        this.zoom = 55;
        this.camera.fov = this.zoom;
        this.camera.updateProjectionMatrix();
    }
    resize() {
        const width = this.host.clientWidth;
        const height = this.host.clientHeight;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }
    dispose() {
        this.stopAR();
        this.disposed = true;
        cancelAnimationFrame(this.frame);
        this.mapTexture?.dispose();
        this.terrainSurface?.dispose();
        this.terrainBackdrop?.dispose();
        this.bodyTextures.forEach(texture => texture.dispose());
        this.mapAttribution?.remove();
        this.renderer.dispose();
    }
}
