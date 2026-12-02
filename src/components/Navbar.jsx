import { LINKS, nav } from '../content.js'
import './Navbar.css'

// GTD monogram, drawn from our own font. Its box matches the live logo icon (width 7u / 9u, 1.31:1).
function Monogram() {
  return (
    <svg className="nav-monogram" viewBox="0 0 100 76" aria-hidden="true" focusable="false">
      <text x="0" y="76" textLength="100" lengthAdjust="spacingAndGlyphs">
        {nav.monogram}
      </text>
    </svg>
  )
}

export default function Navbar({ ref }) {
  return (
    <nav className="nav" aria-label={nav.label} ref={ref}>
      <a className="nav-icon-btn nav-home" href={LINKS.top} aria-label={nav.homeLabel}>
        <Monogram />
      </a>
      <div className="nav-right">
        {/* Shown once the hero scrolls away (motion pass); hidden + unfocusable until then. */}
        <div className="nav-pill-wrap" data-visible="false">
          <a className="btn-pink nav-pill" href={LINKS.hire}>
            {nav.pill}
          </a>
        </div>
        <button type="button" className="nav-icon-btn nav-menu" aria-label={nav.menuLabel} aria-expanded="false">
          <span className="nav-menu-bars" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>
    </nav>
  )
}
