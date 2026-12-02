import { useEffect, useRef, useState } from 'react'
import { LINKS, nav, hero, page } from '../content.js'
import menuLogo from '../assets/site/footer/logo.avif'
import './Navbar.css'

function Monogram() {
  return (
    <svg className="nav-monogram" viewBox="0 0 100 76" aria-hidden="true" focusable="false">
      <text x="0" y="76" textLength="100" lengthAdjust="spacingAndGlyphs">{nav.monogram}</text>
    </svg>
  )
}

export default function Navbar({ ref }) {
  const dialogRef = useRef(null)
  const buttonRef = useRef(null)
  const closeRef = useRef(null)
  const timer = useRef(null)
  const closing = useRef(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  function openMenu() {
    if (document.documentElement.classList.contains('is-locked') || dialogRef.current.open) return
    let index = 0
    LINKS.navigation.forEach((href, i) => {
      if (href !== '#' && document.getElementById(href.slice(1))?.getBoundingClientRect().top <= window.innerHeight * .35) index = i
    })
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) index = LINKS.navigation.length - 1
    setActive(index)
    dialogRef.current.showModal()
    setMenuOpen(true)
    closeRef.current.focus({ preventScroll: true })
  }

  function closeMenu(destination) {
    const dialog = dialogRef.current
    if (!dialog?.open || closing.current) return
    closing.current = true
    dialog.dataset.closing = 'true'
    const finish = () => {
      dialog.close()
      delete dialog.dataset.closing
      closing.current = false
      setMenuOpen(false)
      buttonRef.current?.focus({ preventScroll: true })
      if (destination) {
        if (destination.startsWith('#')) {
          const target = destination === '#' ? null : document.getElementById(destination.slice(1))
          if (window.location.hash !== destination) window.history.pushState(null, '', destination)
          if (target) {
            target.focus({ preventScroll: true })
            target.scrollIntoView({ block: 'start', behavior: 'instant' })
          } else window.scrollTo({ top: 0, behavior: 'instant' })
        } else window.location.assign(destination)
      }
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish()
    else timer.current = window.setTimeout(finish, 500)
  }

  function navigate(event, href) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    closeMenu(href)
  }

  return (
    <nav className="nav" aria-label={nav.label} ref={ref}>
      <a className="nav-icon-btn nav-home" href={LINKS.top} aria-label={nav.homeLabel}><Monogram /></a>
      <div className="nav-right">
        <div className="nav-pill-wrap" data-visible="false">
          <a className="btn-pink nav-pill" href={LINKS.hire}>{nav.pill}</a>
        </div>
        <button type="button" className="nav-icon-btn nav-menu" ref={buttonRef} aria-label={nav.menuLabel}
          aria-expanded={menuOpen} aria-controls="nav-menu-panel" aria-haspopup="dialog" onClick={openMenu}>
          <span className="nav-menu-bars" aria-hidden="true"><span /><span /></span>
        </button>
      </div>
      <dialog id="nav-menu-panel" className="nav-drawer" ref={dialogRef} aria-label={nav.label} data-lenis-prevent=""
        onCancel={(event) => { event.preventDefault(); closeMenu() }}
        onClick={(event) => { if (event.target === event.currentTarget) closeMenu() }}>
        <div className="nav-drawer-stage">
          <img className="nav-drawer-logo" src={menuLogo} alt="" />
          <div className="nav-drawer-stage-footer">
            <div className="nav-drawer-tagline"><strong>{hero.tagline[0]}</strong><span>{hero.tagline[1]}</span></div>
            <a className="btn-pink nav-pill" href={LINKS.hire === '#' ? '#contact' : LINKS.hire} onClick={(event) => navigate(event, LINKS.hire === '#' ? '#contact' : LINKS.hire)}>{nav.pill}</a>
            <div className="nav-drawer-stack">{hero.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          </div>
        </div>
        <div className="nav-drawer-panel">
          <header className="nav-drawer-header">
            <a className="nav-drawer-brand" href={LINKS.top} onClick={(event) => navigate(event, LINKS.top)}><Monogram /><span>{page.logoAlt}</span></a>
            <button type="button" className="nav-icon-btn nav-drawer-close" aria-label={nav.closeMenuLabel} ref={closeRef} onClick={() => closeMenu()}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 18 18 M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3.5" /></svg>
            </button>
          </header>
          <ul className="nav-drawer-links">
            {nav.items.map((label, index) => <li key={label}>
              <a href={LINKS.navigation[index]} aria-current={active === index ? 'location' : undefined} onClick={(event) => navigate(event, LINKS.navigation[index])}>{label}</a>
            </li>)}
          </ul>
          <div className="nav-drawer-footer">
            <span>{nav.language}</span>
            <a href="#contact" onClick={(event) => navigate(event, '#contact')}>{nav.pill}</a>
          </div>
        </div>
      </dialog>
    </nav>
  )
}
