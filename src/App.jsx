import { useRef } from 'react'
import Hero from './components/Hero.jsx'
import Navbar from './components/Navbar.jsx'
import MeetTheDeveloper from './components/MeetTheDeveloper.jsx'
import Services from './components/Services.jsx'
import Miami from './components/Miami.jsx'
import { Clients, Blog } from './components/Collections.jsx'
import Footer from './components/Footer.jsx'
import SecretPlane from './components/SecretPlane.jsx'
import { usePageScroll } from './scroll/usePageScroll.js'
import { useCursorGlow } from './scroll/useCursorGlow.js'

export default function App() {
  const navRef = useRef(null)
  const mainRef = useRef(null)
  const glowRef = useRef(null)
  useCursorGlow(glowRef)
  usePageScroll(mainRef, navRef)
  return (
    <>
      <div className="cursor-glow-layer" aria-hidden="true"><div className="cursor-glow" ref={glowRef} /></div>
      <Navbar ref={navRef} />
      <main ref={mainRef}>
        <Hero navRef={navRef} />
        <MeetTheDeveloper />
        <Services />
        <Miami />
        <Clients />
        <Blog />
      </main>
      <Footer />
      <SecretPlane />
    </>
  )
}
