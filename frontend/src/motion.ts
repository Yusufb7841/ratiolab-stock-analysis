// "Reduce motion" in the system settings (macOS: Accessibility → Display). Where it is set, the app moves nothing.

/** True if the person asked the system for less motion. False where the browser cannot tell (e.g. in tests). */
export function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
