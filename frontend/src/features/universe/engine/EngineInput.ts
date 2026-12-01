type EngineInputHandlers = {
  onClick: (event: PointerEvent) => void
  onHover: (clientX: number, clientY: number) => void
  onRotate: (deltaX: number, deltaY: number) => void
  onZoom: (factor: number) => void
  onMove: (forward: number, right: number) => void
}

export class EngineInput {
  private dragging = false
  private moved = false
  private lastX = 0
  private lastY = 0

  constructor(
    private readonly element: HTMLCanvasElement,
    private readonly handlers: EngineInputHandlers
  ) {
    element.tabIndex = 0
    element.setAttribute('aria-label', 'Céu e terreno 3D. Use WASD ou as setas para caminhar.')
    element.addEventListener('pointerdown', this.handlePointerDown)
    element.addEventListener('pointermove', this.handlePointerMove)
    element.addEventListener('pointerup', this.handlePointerUp)
    element.addEventListener('pointercancel', this.handlePointerCancel)
    element.addEventListener('wheel', this.handleWheel, { passive: false })
    element.addEventListener('dblclick', this.handleDoubleClick)
    element.addEventListener('keydown', this.handleKeyDown)
  }

  private handlePointerDown = (event: PointerEvent) => {
    this.element.focus({ preventScroll: true })
    this.dragging = true
    this.moved = false
    this.lastX = event.clientX
    this.lastY = event.clientY
    this.element.setPointerCapture(event.pointerId)
  }

  private handlePointerMove = (event: PointerEvent) => {
    if (!this.dragging) {
      this.handlers.onHover(event.clientX, event.clientY)
      return
    }

    const deltaX = event.clientX - this.lastX
    const deltaY = event.clientY - this.lastY
    if (Math.abs(deltaX) + Math.abs(deltaY) > 2) this.moved = true
    this.handlers.onRotate(deltaX, deltaY)
    this.lastX = event.clientX
    this.lastY = event.clientY
  }

  private handlePointerUp = (event: PointerEvent) => {
    this.dragging = false
    if (!this.moved) this.handlers.onClick(event)
  }

  private handlePointerCancel = () => {
    this.dragging = false
  }

  private handleWheel = (event: WheelEvent) => {
    event.preventDefault()
    this.handlers.onZoom(event.deltaY > 0 ? 1.12 : 0.89)
  }

  private handleDoubleClick = () => this.handlers.onZoom(0.55)

  private handleKeyDown = (event: KeyboardEvent) => {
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
    this.handlers.onMove(direction[0], direction[1])
  }

  dispose() {
    this.element.removeEventListener('pointerdown', this.handlePointerDown)
    this.element.removeEventListener('pointermove', this.handlePointerMove)
    this.element.removeEventListener('pointerup', this.handlePointerUp)
    this.element.removeEventListener('pointercancel', this.handlePointerCancel)
    this.element.removeEventListener('wheel', this.handleWheel)
    this.element.removeEventListener('dblclick', this.handleDoubleClick)
    this.element.removeEventListener('keydown', this.handleKeyDown)
  }
}
