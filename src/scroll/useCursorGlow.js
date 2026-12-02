import { useEffect } from 'react'
import { gsap } from 'gsap'
import './cursorGlow.css'

// Source: saved c10.js BackgroundProvider and live-css.txt _1637kzg7.
export function useCursorGlow(ref) {
  useEffect(() => {
    const light = ref.current
    if (!light) return
    const mm = gsap.matchMedia()
    mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      gsap.set(light, { xPercent: -50, yPercent: -50, x: 0, y: 0, opacity: .5 })
      const x = gsap.quickTo(light, 'x', { duration: .4, ease: 'none' })
      const y = gsap.quickTo(light, 'y', { duration: .4, ease: 'none' })
      const selector = 'button:not([disabled]), a[href], [data-cursor]'
      const target = node => node instanceof Element ? node.closest(selector) : null
      let active = null
      let fade
      const intensity = next => {
        if (active === next) return
        active = next
        fade?.kill()
        fade = gsap.to(light, { opacity: next ? 1 : .5, duration: .5, ease: 'sine.inOut', overwrite: 'auto' })
      }
      const move = event => {
        if (event.pointerType === 'touch') return
        x(event.clientX)
        y(event.clientY)
        intensity(target(event.target))
      }
      // Delegation covers cards added later and nested icons without flicker.
      const over = event => { if (event.pointerType !== 'touch') intensity(target(event.target)) }
      const out = event => { if (event.pointerType !== 'touch') intensity(target(event.relatedTarget)) }
      const blur = () => intensity(null)
      window.addEventListener('pointermove', move, { passive: true })
      window.addEventListener('pointerover', over, { passive: true })
      window.addEventListener('pointerout', out, { passive: true })
      window.addEventListener('blur', blur)
      return () => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerover', over)
        window.removeEventListener('pointerout', out)
        window.removeEventListener('blur', blur)
        fade?.kill()
        x.tween.kill()
        y.tween.kill()
        gsap.set(light, { clearProps: 'transform,opacity' })
      }
    })
    return () => mm.revert()
  }, [ref])
}
