import { LINKS, meet } from '../content.js'
import scene from '../assets/site/meet-the-developer/scene.avif'
import featuredDesktop from '../assets/site/meet-the-developer/featured-desktop.avif'
import featuredMobile from '../assets/site/meet-the-developer/featured-mobile.avif'
import project1 from '../assets/site/meet-the-developer/card-1.avif'
import project2 from '../assets/site/meet-the-developer/card-2.avif'
import project3 from '../assets/site/meet-the-developer/card-3.avif'
import './Sections.css'

const projects = [project1, project2, project3]

function PlayIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M8 4.5 21 12 8 19.5Z" /></svg>
}

export default function MeetTheDeveloper() {
  return (
    <section className="meet" aria-labelledby="meet-title">
      <div className="meet-scene">
        <div className="meet-scene-visual">
          <img className="meet-scene-image" src={scene} alt="" decoding="async" />
        </div>
        <div className="meet-scene-content">
          <div className="meet-scene-title">
            <p>{meet.eyebrow}</p>
            <h2 id="meet-title">{meet.title}</h2>
          </div>
          <a className="play-circle meet-play" href={LINKS.meet} aria-label={`${meet.play}: ${meet.title}`}><PlayIcon /></a>
        </div>
      </div>
      <div className="section-cards meet-cards">
        <a className="feature-card ride-card" href={LINKS.ride}>
          <picture className="feature-art">
            <source media="(max-width: 767.98px) and (orientation: portrait)" srcSet={featuredMobile} />
            <img src={featuredDesktop} alt="" decoding="async" />
          </picture>
          <div className="feature-copy">
            <p className="feature-eyebrow">{meet.featured.eyebrow}</p>
            <h3>{meet.featured.title}</h3>
            <span className="feature-pill"><PlayIcon />{meet.featured.button}</span>
          </div>
        </a>
        <div className="project-grid" id="projets" tabIndex={-1}>
          {meet.projects.map((project, index) => {
            const href = LINKS.projects[index]
            const Card = href ? 'a' : 'article'
            const linkProps = href ? {
              href,
              target: '_blank',
              rel: 'noopener noreferrer',
              'aria-label': `${meet.projectOpen} : ${project.title} (${meet.projectNewTab})`,
            } : {}

            return (
              <Card className={`project-card feature-card${href ? '' : ' project-card-pending'}`} key={project.title} {...linkProps}>
                <img className="feature-art" src={projects[index]} alt="" decoding="async" />
                {href
                  ? <span className="play-circle project-play" aria-hidden="true"><PlayIcon /></span>
                  : <span className="project-status">{meet.projectPending}</span>}
                <div className="feature-copy">
                  <p className="feature-eyebrow">{project.eyebrow}</p>
                  <h3>{project.title}</h3>
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
