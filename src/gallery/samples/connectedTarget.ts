let nextTransfer = 0

// Wait for image decode and a settled layout without revealing the live target.
export function stageConnectedTarget(
  target: () => HTMLElement | null | undefined,
  isCurrent: () => boolean,
  companion?: () => HTMLElement | false | null | undefined,
  waitForImage = false,
) {
  const token = String(++nextTransfer)
  const held = new Set<HTMLElement>()
  const hold = (element: HTMLElement | false | null | undefined) => {
    if (!element || held.has(element)) return
    held.add(element)
    element.dataset.connectedStaging = token
  }

  async function ready() {
    let previous: { element: HTMLElement; bounds: DOMRect } | undefined
    const deadline = performance.now() + 950
    while (isCurrent() && performance.now() < deadline) {
      const element = target()
      hold(element)
      hold(companion?.())
      if (element?.isConnected) {
        const bounds = element.getBoundingClientRect()
        const image = element.querySelector('img')
        const decoded = !waitForImage || Boolean(image?.complete && image.naturalWidth)
        if (bounds.width > 0 && bounds.height > 0 && decoded) {
          if (previous?.element === element &&
              Math.abs(previous.bounds.left - bounds.left) < .25 &&
              Math.abs(previous.bounds.top - bounds.top) < .25 &&
              Math.abs(previous.bounds.width - bounds.width) < .25 &&
              Math.abs(previous.bounds.height - bounds.height) < .25) return element
          previous = { element, bounds }
        } else previous = undefined
      } else previous = undefined
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    }
    return null
  }

  return {
    ready,
    release() {
      for (const element of held) {
        if (element.dataset.connectedStaging === token) delete element.dataset.connectedStaging
      }
    },
  }
}
