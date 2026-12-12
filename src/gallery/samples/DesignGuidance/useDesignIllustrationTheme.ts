import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

export function useDesignIllustrationTheme(previewTheme: Ref<'light' | 'dark' | 'system'>) {
  const dark = ref(false)
  let root: HTMLElement | null = null
  let observer: MutationObserver | null = null
  const system = typeof window === 'undefined' ? null : window.matchMedia('(prefers-color-scheme: dark)')
  function sync() {
    if (previewTheme.value !== 'system') { dark.value = previewTheme.value === 'dark'; return }
    for (let element = root; element; element = element.parentElement) {
      const theme = element.dataset.theme?.toLowerCase()
      if (theme === 'light' || theme === 'dark') { dark.value = theme === 'dark'; return }
      if (element.classList.contains('theme-light')) { dark.value = false; return }
      if (element.classList.contains('theme-dark')) { dark.value = true; return }
    }
    dark.value = system?.matches ?? false
  }
  function registerRoot(component: unknown) {
    const candidate = component as { $el?: unknown } | null
    const element = candidate?.$el instanceof HTMLElement ? candidate.$el : null
    if (root === element) return
    root = element
    observer?.disconnect()
    if (root) {
      observer ??= new MutationObserver(sync)
      for (let node: HTMLElement | null = root; node; node = node.parentElement) {
        observer.observe(node, { attributes: true, attributeFilter: ['class', 'data-theme'] })
      }
      sync()
    }
  }
  watch(previewTheme, sync)
  onMounted(() => { system?.addEventListener('change', sync); sync() })
  onBeforeUnmount(() => { observer?.disconnect(); system?.removeEventListener('change', sync) })
  return { dark, registerRoot }
}
