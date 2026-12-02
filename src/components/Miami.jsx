import { useEffect, useState } from 'react'
import { LINKS, miami, highlights } from '../content.js'
import { cityMedia } from '../scroll/videoMedia.js'
import openToWork from '../assets/site/highlights/open-to-work.avif'
import afterHours from '../assets/site/highlights/after-hours.avif'
import heist from '../assets/site/highlights/the-heist.avif'
import './Sections.css'
import './Rest.css'

const art = [openToWork, afterHours, heist]
const portraitQuery = '(orientation: portrait)'
function CityVideo({ media }) {
  const [original, setOriginal] = useState(false)
  const source = original ? media.source : media.video
  return <video key={source} className="city-video services-video" src={source} poster={media.poster} preload="auto" muted playsInline disablePictureInPicture onError={(event) => {
    if (!original && media.source !== media.video) setOriginal(true)
    else event.currentTarget.dataset.failed = ''
  }} />
}
function CityBackdrop() {
  const [portrait, setPortrait] = useState(() => window.matchMedia(portraitQuery).matches)
  useEffect(() => {
    const mq = window.matchMedia(portraitQuery)
    const update = () => setPortrait(mq.matches)
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  const media = cityMedia(portrait)
  return <div className="city-scene" aria-hidden="true">
    <div className="city-visual">
      <img className="services-poster" src={media.poster} alt="" decoding="async" onError={(event) => { event.currentTarget.hidden = true }} />
      <CityVideo key={media.video} media={media} />
    </div>
  </div>
}

export default function Miami() {
  return <section className="miami" aria-labelledby="miami-title">
    <div className="city-stage"><CityBackdrop /></div>
    <div className="miami-bio" id="a-propos" tabIndex={-1}>
      <h2 id="miami-title">{miami.title}</h2>
      <p>{miami.bio}</p>
    </div>
    <div className="section-cards highlights">
      {highlights.map((card, index) => <a className={`feature-card highlight-card ${index % 2 ? 'highlight-right' : 'highlight-left'}`} key={card.title} href={LINKS.highlights[index]} style={index === 1 ? { '--highlight-art': `url("${art[index]}")` } : undefined}>
        <img className="feature-art" src={art[index]} alt="" decoding="async" />
        <div className="feature-copy">
          <p className="feature-eyebrow">{card.eyebrow}</p>
          <h3>{card.title}</h3>
          <p className="feature-description">{card.text}</p>
          <span className="feature-pill">{card.button}</span>
        </div>
      </a>)}
    </div>
  </section>
}
