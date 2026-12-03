import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import plane from '../assets/site/secret-plane.webp'
import './SecretPlane.css'

const ARCHIVE_URL = 'https://3d-portfolio-azure-gamma.vercel.app/'
const random = (min, max) => min + Math.random() * (max - min)

export default function SecretPlane() {
  const linkRef = useRef(null)
  const imageRef = useRef(null)

  useEffect(() => {
    const link = linkRef.current
    const image = imageRef.current
    const html = document.documentElement
    const root = document.getElementById('root')
    const menu = document.getElementById('nav-menu-panel')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const preview = import.meta.env.DEV && new URLSearchParams(window.location.search).has('secretPlane')
    let timer = null
    let flight = null
    let hasFlown = false
    let disposed = false
    let flightWidth = 0
    let flightHeight = 0

    const canFly = () => !disposed && !reduced.matches && !document.hidden &&
      !html.classList.contains('is-locked') && !root?.hasAttribute('inert') && !menu?.open

    function hide() {
      link.classList.remove('is-flying')
      link.tabIndex = -1
      if (document.activeElement === link) link.blur()
    }

    function cancel() {
      if (timer !== null) window.clearTimeout(timer)
      timer = null
      flight?.kill()
      flight = null
      hide()
    }

    function schedule() {
      if (!canFly() || timer !== null || flight) return
      const delay = preview ? (hasFlown ? 4 : 1) : hasFlown ? random(30, 90) : random(15, 35)
      timer = window.setTimeout(takeOff, delay * 1000)
    }

    function takeOff() {
      timer = null
      if (!canFly()) return

      const width = document.documentElement.clientWidth
      const height = window.innerHeight
      const margin = Math.ceil(link.offsetWidth) + 32
      const planeHeight = link.offsetHeight
      const minY = height * 0.18
      const maxY = Math.max(minY, height * 0.80 - planeHeight)
      const direction = Math.random() < 0.5 ? 1 : -1
      const x0 = direction === 1 ? -margin : width + margin
      const x1 = direction === 1 ? width + margin : -margin
      const span = Math.abs(x1 - x0)
      const altitudeRange = maxY - minY
      const centerY = random(minY + altitudeRange * 0.36, minY + altitudeRange * 0.64)
      const drift = random(-0.10, 0.10) * altitudeRange
      const y0 = centerY - drift / 2
      const y1 = centerY + drift / 2
      // A broad arc, randomly above or below the straight path. Limit its
      // amplitude on narrow screens so the aircraft never pitches too steeply.
      const arc = (Math.random() < 0.5 ? -1 : 1) *
        Math.min(random(0.22, 0.31) * altitudeRange, span * 0.14)
      const progress = { t: 0 }

      function drawFlight() {
        const t = progress.t
        const x = x0 + (x1 - x0) * t
        const y = y0 + (y1 - y0) * t + 4 * arc * t * (1 - t)
        const dy = y1 - y0 + 4 * arc * (1 - 2 * t)
        // Follow the tangent of the curve, accounting for the mirrored image.
        const angle = Math.atan2(dy, span) * 180 / Math.PI * direction
        gsap.set(link, { x, y, rotation: angle })
      }

      flightWidth = width
      flightHeight = height
      hasFlown = true
      gsap.set(image, { scaleX: direction })
      drawFlight()
      link.classList.add('is-flying')
      link.tabIndex = 0

      flight = gsap.to(progress, {
        t: 1,
        duration: random(8, 14),
        ease: 'none',
        onUpdate: drawFlight,
        onComplete: () => {
          flight = null
          hide()
          schedule()
        },
      })
    }

    function sync() {
      if (canFly()) schedule()
      else cancel()
    }

    function onResize() {
      // A mobile address bar moving slightly must not cancel a flight.
      if (flight && (document.documentElement.clientWidth !== flightWidth ||
        Math.abs(window.innerHeight - flightHeight) > flightHeight * 0.25)) cancel()
      sync()
    }

    function onFocus() {
      if (!flight || !link.matches(':focus-visible')) return
      // Keep the link reachable if keyboard focus arrives just outside the viewport.
      const bounds = link.getBoundingClientRect()
      if (bounds.left < 0 || bounds.right > document.documentElement.clientWidth) {
        const x = Number(gsap.getProperty(link, 'x'))
        const offset = Math.max(0, -bounds.left) - Math.max(0, bounds.right - document.documentElement.clientWidth)
        flight.pause()
        gsap.set(link, { x: x + offset })
      } else flight.pause()
    }

    function onBlur() {
      if (canFly()) flight?.resume()
    }

    // Observe the existing intro handoff and native dialog, without coupling
    // this component to either animation timeline or to React menu state.
    const observer = new MutationObserver(sync)
    observer.observe(html, { attributes: true, attributeFilter: ['class'] })
    if (root) observer.observe(root, { attributes: true, attributeFilter: ['inert'] })
    if (menu) observer.observe(menu, { attributes: true, attributeFilter: ['open'] })
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
    window.addEventListener('resize', onResize)
    link.addEventListener('focus', onFocus)
    link.addEventListener('blur', onBlur)
    sync()

    return () => {
      disposed = true
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      reduced.removeEventListener('change', sync)
      window.removeEventListener('resize', onResize)
      link.removeEventListener('focus', onFocus)
      link.removeEventListener('blur', onBlur)
      cancel()
      gsap.set(link, { clearProps: 'transform' })
      gsap.set(image, { clearProps: 'transform' })
    }
  }, [])

  return (
    <div className="secret-plane-layer">
      <a
        ref={linkRef}
        className="secret-plane"
        href={ARCHIVE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Découvrir le portfolio 3D de 2023 (nouvel onglet)"
        tabIndex={-1}
      >
        <img ref={imageRef} src={plane} alt="" draggable={false} width={320} height={121} />
      </a>
    </div>
  )
}
