import { useEffect, useState } from 'react'
import { LINKS, services } from '../content.js'
import { servicesMedia } from '../scroll/videoMedia.js'
import tallDesktop from '../assets/site/services/card-tall-desktop.avif'
import tallMobile from '../assets/site/services/card-tall-mobile.avif'
import short from '../assets/site/services/card-short.avif'
import './Sections.css'

const portraitQuery = '(orientation: portrait)'

function ServicesBackdrop() {
  const [portrait, setPortrait] = useState(() => window.matchMedia(portraitQuery).matches)
  useEffect(() => {
    const mq = window.matchMedia(portraitQuery)
    const update = () => setPortrait(mq.matches)
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  const { video, poster, source } = servicesMedia(portrait)
  return (
    <div className="services-scene" aria-hidden="true">
      <div className="services-visual">
        <img className="services-poster" src={poster} alt="" decoding="async" onError={(event) => { event.currentTarget.hidden = true }} />
        <BackdropVideo key={video} video={video} source={source} poster={poster} />
      </div>
    </div>
  )
}

// If Cloudinary rejects an on-demand rendition, keep the actual supplied video
// usable without the optimized keyframe/crop settings; otherwise keep the poster.
function BackdropVideo({ video, source, poster }) {
  const [original, setOriginal] = useState(false)
  const src = original ? source : video
  return <video className="services-video" key={src} src={src} poster={poster} preload="auto" muted playsInline disablePictureInPicture onError={(event) => {
    if (!original && source !== video) setOriginal(true)
    else event.currentTarget.dataset.failed = ''
  }} />
}

export default function Services() {
  return (
    <section className="services" aria-label={services.label}>
      <ServicesBackdrop />
      <div className="section-cards services-cards" id="services" tabIndex={-1}>
        {services.cards.map((card, index) => (
          <a key={card.title} className={`feature-card service-card service-card-${index + 1}`} href={LINKS.services[index]}>
            <picture className="feature-art">
              {index === 0 && <source media="(max-width: 767.98px) and (orientation: portrait)" srcSet={tallMobile} />}
              <img src={index === 0 ? tallDesktop : short} alt="" decoding="async" />
            </picture>
            <div className="feature-copy">
              {card.eyebrow && <p className="feature-eyebrow">{card.eyebrow}</p>}
              <h2>{card.title}</h2>
              <p className="feature-description">{card.text}</p>
              <span className="feature-pill">{card.button}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
