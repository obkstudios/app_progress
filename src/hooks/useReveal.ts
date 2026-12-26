import { useLayoutEffect, type RefObject } from "react"

// Makes blocks fade in as they scroll into view.
//
// How it works:
// 1. Before the page is painted, every block matching `selector` inside
//    `root` gets data-reveal="hidden" (index.css makes those invisible).
// 2. The browser's IntersectionObserver tells us when a block enters the
//    screen. We switch it to data-reveal="shown" and index.css animates it in.
// 3. Each block is shown once and then left alone.
//
// Blocks that appear together get a small extra delay each (--reveal-delay),
// so they come in one after another instead of all at once.
//
// If the user's device asks for reduced motion, nothing is hidden at all.
export function useReveal(root: RefObject<HTMLElement | null>, selector: string, deps: unknown[]) {
  useLayoutEffect(() => {
    const container = root.current
    if (!container) return
    if (!("IntersectionObserver" in window)) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const items = Array.from(container.querySelectorAll<HTMLElement>(selector))
    for (const item of items) item.dataset.reveal = "hidden"

    const observer = new IntersectionObserver(
      (entries) => {
        let batch = 0
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const item = entry.target as HTMLElement
          item.style.setProperty("--reveal-delay", `${Math.min(batch, 6) * 80}ms`)
          item.dataset.reveal = "shown"
          observer.unobserve(item)
          batch++
        }
      },
      // Trigger a little before the block reaches the bottom edge of the screen.
      { rootMargin: "0px 0px -8% 0px" },
    )
    for (const item of items) observer.observe(item)

    return () => {
      observer.disconnect()
      for (const item of items) delete item.dataset.reveal
    }
    // The caller decides when to re-run (for example, when new notes load).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
