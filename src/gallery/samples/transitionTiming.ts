// Metrics measured with Windows.UI.Core.AnimationMetrics.AnimationDescription and
// the default WinRT Transition properties. Implicit transition metadata lives in
// microsoft-ui-xaml's SimplePropertiesMetadata.g.h and SharedTransitionAnimations.cpp.
export const themeMotionEase = 'cubic-bezier(.1,.9,.2,1)'
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
export function animateEntranceTheme(element: HTMLElement, delay = 0) {
  if (prefersReducedMotion()) return
  return element.animate({ opacity: [0, 1], translate: ['0px 28px', '0px 0px'] }, {
    duration: 667, delay: Math.min(delay, 333), easing: themeMotionEase, fill: 'backwards',
  })
}
