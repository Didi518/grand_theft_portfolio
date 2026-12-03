import { LINKS, meet } from '../content.js'
import scene from '../assets/site/meet-the-developer/scene.avif'
import featuredDesktop from '../assets/site/meet-the-developer/featured-desktop.avif'
import featuredMobile from '../assets/site/meet-the-developer/featured-mobile.avif'
import project1 from '../assets/site/meet-the-developer/card-1.avif'
import project2 from '../assets/site/meet-the-developer/card-2.avif'
import project3 from '../assets/site/meet-the-developer/card-3.avif'
import './Sections.css'
import './ProjectRepositories.css'

const projects = [project1, project2, project3]

function PlayIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M8 4.5 21 12 8 19.5Z" /></svg>
}

function GitHubIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.65 7.65 0 0 1 8 3.86c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  )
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
            const repositories = LINKS.repositories?.[index] ?? []

            return (
              <article className={`project-card feature-card${href ? '' : ' project-card-pending'}${repositories.length ? ' project-card-with-repositories' : ''}`} key={project.title}>
                <img className="feature-art" src={projects[index]} alt="" decoding="async" />
                {href
                  ? <a
                      className="project-destination"
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${meet.projectOpen} : ${project.title} (${meet.projectNewTab})`}
                    >
                      <span className="play-circle project-play" aria-hidden="true"><PlayIcon /></span>
                    </a>
                  : <span className="project-status">{meet.projectPending}</span>}
                <div className="feature-copy">
                  <p className="feature-eyebrow">{project.eyebrow}</p>
                  <h3>{project.title}</h3>
                </div>
                {repositories.length > 0 && (
                  <div className="project-repositories" role="group" aria-label={`${project.title} : code source`}>
                    {repositories.map(({ label, url }) => (
                      <a
                        className="project-repository-link"
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} : ${label === 'Code source' ? label : `code source ${label}`} (${meet.projectNewTab})`}
                      >
                        <GitHubIcon />
                        {label}
                      </a>
                    ))}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
