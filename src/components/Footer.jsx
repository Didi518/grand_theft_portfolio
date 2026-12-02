import { LINKS, page, footer } from '../content.js'
import logo from '../assets/site/footer/logo.avif'
import './Rest.css'

export default function Footer() {
  return <footer className="site-footer" id="contact" tabIndex={-1}>
    <a href={LINKS.top} className="footer-logo"><img src={logo} alt={page.logoAlt} decoding="async" /></a>
    <a href={LINKS.build} className="footer-build"><strong>{footer.build}</strong><span>{footer.invitation}</span></a>
    <div className="footer-links">
      <div className="footer-socials">{footer.socials.map((name, i) => <a key={name} href={LINKS.socials[i]}>{name}</a>)}</div>
      <div className="footer-legal">{footer.links.map((name, i) => <a key={name} href={LINKS.footer[i]}>{name}</a>)}</div>
    </div>
    <div className="footer-rating"><span className="rating-mark" aria-hidden="true">D</span><div><strong>{footer.rating}</strong><p>{footer.ratingText}</p></div></div>
    <div className="footer-disclaimer"><p>{footer.copyright}</p><p>{footer.disclaimer}</p></div>
  </footer>
}
