import * as THREE from 'three';
export class TerrainHeightmap {
    constructor(size, columns, rows) {
        Object.defineProperty(this, "size", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: size
        });
        Object.defineProperty(this, "columns", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: columns
        });
        Object.defineProperty(this, "rows", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: rows
        });
        Object.defineProperty(this, "samples", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        if (size <= 0 || columns < 2 || rows < 2) {
            throw new RangeError('Dimensões inválidas para o mapa de elevação.');
        }
    }
    get isReady() {
        return this.samples !== undefined;
    }
    get minimumHeight() {
        if (!this.samples)
            return undefined;
        let minimum = Number.POSITIVE_INFINITY;
        for (const height of this.samples) {
            if (Number.isFinite(height))
                minimum = Math.min(minimum, height);
        }
        return Number.isFinite(minimum) ? minimum : undefined;
    }
    setSamples(samples) {
        if (samples.length !== this.columns * this.rows) {
            throw new RangeError('A quantidade de alturas não corresponde às dimensões do mapa.');
        }
        this.samples = samples;
    }
    findFlattestPosition(radiusMeters = 120) {
        if (!this.samples)
            return undefined;
        const spacing = this.size / (this.columns - 1);
        const radiusColumns = Math.max(1, Math.ceil(radiusMeters / spacing));
        const radiusRows = Math.max(1, Math.ceil(radiusMeters / (this.size / (this.rows - 1))));
        const stride = Math.max(1, Math.floor(Math.min(radiusColumns, radiusRows) / 2));
        let bestScore = Number.POSITIVE_INFINITY;
        let bestPosition;
        for (let row = radiusRows; row < this.rows - radiusRows; row += stride) {
            for (let column = radiusColumns; column < this.columns - radiusColumns; column += stride) {
                let minimum = Number.POSITIVE_INFINITY;
                let maximum = Number.NEGATIVE_INFINITY;
                let valid = true;
                for (const rowOffset of [-radiusRows, 0, radiusRows]) {
                    for (const columnOffset of [-radiusColumns, 0, radiusColumns]) {
                        const height = this.samples[(row + rowOffset) * this.columns + column + columnOffset];
                        if (!Number.isFinite(height)) {
                            valid = false;
                            break;
                        }
                        minimum = Math.min(minimum, height);
                        maximum = Math.max(maximum, height);
                    }
                    if (!valid)
                        break;
                }
                if (!valid)
                    continue;
                const x = (column / (this.columns - 1) - 0.5) * this.size;
                const z = (0.5 - row / (this.rows - 1)) * this.size;
                const distanceFromCenter = Math.hypot(x, z);
                const score = maximum - minimum + distanceFromCenter * 0.00001;
                if (score < bestScore) {
                    bestScore = score;
                    bestPosition = { x, z };
                }
            }
        }
        return bestPosition;
    }
    sampleUv(u, v) {
        if (!this.samples || u < 0 || u > 1 || v < 0 || v > 1)
            return undefined;
        const x = u * (this.columns - 1);
        const y = (1 - v) * (this.rows - 1);
        const x0 = Math.floor(x);
        const y0 = Math.floor(y);
        const x1 = Math.min(x0 + 1, this.columns - 1);
        const y1 = Math.min(y0 + 1, this.rows - 1);
        const xWeight = x - x0;
        const yWeight = y - y0;
        const candidates = [
            [x0, y0, (1 - xWeight) * (1 - yWeight)],
            [x1, y0, xWeight * (1 - yWeight)],
            [x0, y1, (1 - xWeight) * yWeight],
            [x1, y1, xWeight * yWeight]
        ];
        let weightedHeight = 0;
        let totalWeight = 0;
        for (const [column, row, weight] of candidates) {
            const height = this.samples[row * this.columns + column];
            if (!Number.isFinite(height) || weight === 0)
                continue;
            weightedHeight += height * weight;
            totalWeight += weight;
        }
        return totalWeight > 0 ? weightedHeight / totalWeight : undefined;
    }
    getHeightAt(x, z) {
        return this.sampleUv(x / this.size + 0.5, 0.5 - z / this.size);
    }
}
export class TerrainSurface {
    constructor(size, segments) {
        Object.defineProperty(this, "mesh", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
        const material = new THREE.MeshStandardMaterial({
            color: '#ffffff',
            roughness: 1,
            metalness: 0,
            alphaTest: 0.01,
            side: THREE.DoubleSide
        });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.rotation.x = -Math.PI / 2;
    }
    setTexture(texture, repeatX = 1, repeatY = 1) {
        const map = texture.clone();
        map.colorSpace = THREE.SRGBColorSpace;
        map.wrapS = repeatX === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
        map.wrapT = repeatY === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
        map.repeat.set(repeatX, repeatY);
        this.mesh.material.map?.dispose();
        this.mesh.material.map = map;
        this.mesh.material.needsUpdate = true;
    }
    applyHeightmap(heightmap) {
        const positions = this.mesh.geometry.attributes.position;
        const uvs = this.mesh.geometry.attributes.uv;
        for (let i = 0; i < positions.count; i++) {
            positions.setZ(i, heightmap.sampleUv(uvs.getX(i), uvs.getY(i)) ?? 0);
        }
        positions.needsUpdate = true;
        this.mesh.geometry.computeVertexNormals();
        this.mesh.geometry.computeBoundingSphere();
    }
    dispose() {
        this.mesh.geometry.dispose();
        this.mesh.material.map?.dispose();
        this.mesh.material.dispose();
    }
}
