import { useEffect, useRef } from 'react'
import { LINKS, hero, page } from '../content.js'
import { startIntro } from '../intro/startIntro.js'
import './Hero.css'
import widePoster from '../assets/site/hero/desktop/poster.avif'
import wideLogo from '../assets/site/hero/desktop/poster-logo.avif'
import squarePoster from '../assets/site/hero/mobile/poster.avif'
import squareLogo from '../assets/site/hero/mobile/poster-logo.avif'
import { SQUARE_ART } from '../intro/layers.js'

function Tagline() {
  return (
    <div className="hero-tagline">
      <p className="hero-tagline-1">{hero.tagline[0]}</p>
      <p className="hero-tagline-2">{hero.tagline[1]}</p>
    </div>
  )
}

export default function Hero({ navRef }) {
  const stackRef = useRef(null)
  const posterRef = useRef(null)
  const canvasRef = useRef(null)
  const topRef = useRef(null)
  const leftRef = useRef(null)
  const buttonRef = useRef(null)
  const tagsRef = useRef(null)
  const fanMadeRef = useRef(null)
  const cueRef = useRef(null)
  const fallbackRef = useRef(null)

  useEffect(() => {
    startIntro({ stack: stackRef, poster: posterRef, canvas: canvasRef, top: topRef, left: leftRef, button: buttonRef, tags: tagsRef, fanMade: fanMadeRef, cue: cueRef, fallback: fallbackRef, nav: navRef })
    // refs are stable; the intro runs once per page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section className="hero" aria-label={page.logoAlt}>
      <div className="hero-wrap">
        <div className="hero-stack" ref={stackRef}>
          {/* Portrait phones: tagline sits above the poster (live renders it twice, one hidden per layout). */}
          <div className="hero-top" ref={topRef}>
            <Tagline />
          </div>

          <div className="hero-poster" ref={posterRef}>
            {/* Intro: the pieces fly in on this canvas, which then stays as the poster. */}
            <div className="hero-fallback" ref={fallbackRef} hidden aria-hidden="true">
              <picture>
                <source media={SQUARE_ART} srcSet={squarePoster} />
                <img src={widePoster} alt="" />
              </picture>
              <picture>
                <source media={SQUARE_ART} srcSet={squareLogo} />
                <img src={wideLogo} alt="" />
              </picture>
            </div>
            <canvas className="hero-canvas" ref={canvasRef} aria-hidden="true" />
            {/* The canvas is the poster (the intro's last frame); the heading is for assistive tech. */}
            <h1 className="sr-only">{page.logoAlt}</h1>
          </div>

          <div className="hero-row">
            <div className="hero-left" ref={leftRef}>
              <Tagline />
            </div>
            <a className="btn-pink hero-cta" href={LINKS.hire} ref={buttonRef}>
              {hero.button}
            </a>
            <ul className="hero-tags" aria-label={hero.tagsLabel} ref={tagsRef}>
              {hero.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="hero-bottom">
        <p className="hero-fanmade" ref={fanMadeRef}>
          {hero.fanMade}
        </p>
        <svg ref={cueRef} className="hero-scroll-cue" viewBox="0 0 62 24" aria-hidden="true" focusable="false">
          <path d="M4 4 L31 20 L58 4" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </section>
  )
}
