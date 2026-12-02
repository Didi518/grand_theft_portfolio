import { useRef, useEffect, useState } from 'react'
import { LINKS, clients, blog, carousel } from '../content.js'
import clientArt from '../assets/site/clients/clients.avif'
import reviewArt from '../assets/site/clients/testimonial.avif'
import post1 from '../assets/site/blog/post-1.avif'
import post2 from '../assets/site/blog/post-2.avif'
import post3 from '../assets/site/blog/post-3.avif'
import './Sections.css'
import './Rest.css'

const clientImages = [clientArt, reviewArt]
const postImages = [post1, post2, post3]

// Existing project-grid and feature-card styles are the base. The saved project
// grid did not have an interactive carousel; extend it only for new collections.
function CardCarousel({ id, title, children, columns }) {
  const ref = useRef(null)
  const [edges, setEdges] = useState({ prev: false, next: false })
  useEffect(() => {
    const track = ref.current
    const update = () => {
      const next = { prev: track.scrollLeft > 1, next: track.scrollLeft + track.clientWidth < track.scrollWidth - 1 }
      setEdges(previous => previous.prev === next.prev && previous.next === next.next ? previous : next)
    }
    const ro = new ResizeObserver(update)
    ro.observe(track)
    track.addEventListener('scroll', update, { passive: true })
    update()
    return () => { ro.disconnect(); track.removeEventListener('scroll', update) }
  }, [])
  const move = (direction) => {
    const track = ref.current
    const items = [...track.children]
    const positions = items.map(item => item.offsetLeft - items[0].offsetLeft)
    const current = track.scrollLeft
    const target = direction > 0 ? positions.find(x => x > current + 2) : positions.findLast(x => x < current - 2)
    track.scrollTo({ left: target ?? (direction > 0 ? track.scrollWidth : 0), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
  return <div className="collection-carousel" aria-label={title}>
    <div className={`project-grid collection-track collection-${columns}`} id={id} ref={ref} data-lenis-prevent-horizontal="">{children}</div>
    {(edges.prev || edges.next) && <div className="collection-controls">
      <button type="button" aria-label={`${carousel.previous} : ${title}`} aria-controls={id} disabled={!edges.prev} onClick={() => move(-1)}>‹</button>
      <button type="button" aria-label={`${carousel.next} : ${title}`} aria-controls={id} disabled={!edges.next} onClick={() => move(1)}>›</button>
    </div>}
  </div>
}
function CollectionHeading({ id, title, all, link }) {
  return <div className="collection-heading"><h2 id={id}>{title}</h2><a href={link}>{all} <span aria-hidden="true">→</span></a></div>
}
export function Clients() {
  return <section className="collection clients" id="clients" tabIndex={-1} aria-labelledby="clients-title">
    <CollectionHeading id="clients-title" title={clients.title} all={clients.all} link={LINKS.allClients} />
    <CardCarousel id="client-cards" title={clients.title} columns={2}>
      {clients.cards.map((card, index) => <a className="feature-card project-card client-card" key={card.title} href={LINKS.clients[index]}>
        <img className="feature-art" src={clientImages[index]} alt="" decoding="async" />
        <div className="feature-copy"><p className="feature-eyebrow">{card.eyebrow}</p><h3>{card.title}</h3><span className="feature-pill">{card.button}</span></div>
      </a>)}
    </CardCarousel>
  </section>
}
export function Blog() {
  return <section className="collection blog" id="blog" tabIndex={-1} aria-labelledby="blog-title">
    <CollectionHeading id="blog-title" title={blog.title} all={blog.all} link={LINKS.allPosts} />
    <CardCarousel id="blog-cards" title={blog.title} columns={3}>
      {blog.posts.map((post, index) => <a className="blog-card" href={LINKS.blog[index]} key={post.title}>
        <div className="blog-art"><img src={postImages[index]} alt="" decoding="async" /></div>
        <div className="blog-copy"><h3>{post.title}</h3><time dateTime={post.iso}>{post.date}</time></div>
      </a>)}
    </CardCarousel>
  </section>
}
