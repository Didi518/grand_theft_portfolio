import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { createVideoScrubber } from './useVideoScrub.js'
import './scroll.css'

gsap.registerPlugin(ScrollTrigger)

// The existing intro owns all DOM properties until it removes is-locked.
// ScrollTrigger is created only after that handoff; GSAP matchMedia reverts on mode changes.
export function usePageScroll(mainRef, navRef) {
  useEffect(() => {
    const html = document.documentElement
    const main = mainRef.current
    const nav = navRef.current
    let mm
    let observer
    function start() {
      if (html.classList.contains('is-locked') || mm) return
      observer?.disconnect()
      mm = gsap.matchMedia()
      mm.add({ motion: '(prefers-reduced-motion: no-preference)', reduced: '(prefers-reduced-motion: reduce)', mobile: '(max-width: 767.98px)' }, ({ conditions }) => {
        const hero = main.querySelector('.hero')
        const wrap = hero.querySelector('.hero-wrap')
        const canvas = hero.querySelector('.hero-canvas')
        const fallback = hero.querySelector('.hero-fallback')
        const fallbackPoster = fallback.querySelector('picture:first-child img')
        const fallbackLogo = fallback.querySelector('picture:last-child img')
        const outerUI = [...hero.querySelectorAll('.hero-row,.hero-top .hero-tagline')]
        const cue = hero.querySelector('.hero-scroll-cue')
        const ui = [...hero.querySelectorAll('.hero-top,.hero-left,.hero-cta,.hero-tags,.hero-fanmade')]
        const cta = hero.querySelector('.hero-cta')
        const pill = nav.querySelector('.nav-pill-wrap')
        const meet = main.querySelector('.meet-scene')
        const meetVisual = meet.querySelector('.meet-scene-visual')
        const meetImage = meet.querySelector('.meet-scene-image')
        const meetContent = meet.querySelector('.meet-scene-content')
        const meetTitle = meet.querySelector('.meet-scene-title')
        const meetPlay = meet.querySelector('.meet-play')
        const meetCards = main.querySelector('.meet-cards')
        const services = main.querySelector('.services-scene')
        const servicesVisual = services.querySelector('.services-visual')
        const servicesCards = main.querySelector('.services-cards')
        const setPill = (visible) => {
          pill.dataset.visible = String(visible)
          pill.inert = !visible
          nav.dataset.scrolled = String(visible)
        }
        const reset = () => {
          setPill(false)
          cta.inert = false
          meetPlay.inert = false
          canvas.dispatchEvent(new CustomEvent('hero:scroll-opacity', { detail: { poster: 1, logo: 1 } }))
          delete canvas.dataset.posterOpacity
          delete canvas.dataset.logoOpacity
          fallback.style.removeProperty('background-color')
          fallbackPoster.style.removeProperty('opacity')
          fallbackLogo.style.removeProperty('opacity')
          outerUI.forEach((el) => el.style.removeProperty('opacity'))
          html.classList.remove('gtd-scroll-motion')
        }
        if (conditions.reduced) {
          // Static readable sections, native scroll, no video seeking or pinning.
          const update = () => setPill(window.scrollY >= hero.offsetHeight * .4)
          window.addEventListener('scroll', update, { passive: true })
          update()
          return () => { window.removeEventListener('scroll', update); reset() }
        }

        html.classList.add('gtd-scroll-motion')
        const lenis = new Lenis({ autoRaf: false, smoothWheel: true })
        const tick = (time) => lenis.raf(time * 1000)
        lenis.on('scroll', ScrollTrigger.update)
        gsap.ticker.add(tick)
        const fade = { poster: 1, logo: 1 }
        const fadeUpdate = () => {
          canvas.dataset.posterOpacity = String(fade.poster)
          canvas.dataset.logoOpacity = String(fade.logo)
          canvas.dispatchEvent(new CustomEvent('hero:scroll-opacity', { detail: { ...fade } }))
          // Fallback poster is opaque; fade its image separately from its logo.
          fallback.style.backgroundColor = 'transparent'
          fallbackPoster.style.opacity = String(fade.poster)
          fallbackLogo.style.opacity = String(fade.logo)
          // Preserve the former wrapper fade on UI without hiding the canvas.
          outerUI.forEach((el) => { el.style.opacity = String(fade.poster) })
        }
        // Preserve the original 180-unit exit, even though the logo now reaches
        // zero when the existing Meet reveal ends (.65 of the Hero height).
        const exitLength = 180
        const meetRevealEnd = .65
        const exit = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: fadeUpdate, scrollTrigger: {
          trigger: hero, pin: true, pinSpacing: false, start: 'top top', end: 'bottom top', scrub: true,
          onUpdate: ({ progress }) => { cta.inert = progress >= 50 / exitLength },
        } })
        exit.to({ progress: 0 }, { progress: 1, duration: exitLength }, 0)
        exit.fromTo(wrap, { scale: 1 }, { scale: conditions.mobile ? .85 : .9, duration: 100 }, 0)
        exit.fromTo(cue, { autoAlpha: 1 }, { autoAlpha: 0, duration: 40, ease: 'circ.out' }, 0)
        exit.fromTo(ui, { autoAlpha: 1 }, { autoAlpha: 0, duration: 70, ease: 'power3.out' }, 50)
        exit.to(fade, { poster: 0, duration: 70, ease: 'power3.out' }, 50)
        // The logo is a separate translucent watermark over the scene. Hold
        // 25% while the collage disappears, then fade it by the Meet handoff.
        exit.to(fade, { logo: .25, duration: 25, ease: 'power3.out' }, 50)
        exit.to(fade, { logo: 0, duration: exitLength * meetRevealEnd - 90, ease: 'sine.inOut' }, 90)
        fadeUpdate()

        const pillTween = gsap.fromTo(pill, { autoAlpha: 0 }, { autoAlpha: 1, paused: true, duration: .3, ease: 'power2.inOut', onReverseComplete: () => setPill(false) })
        const pillTrigger = ScrollTrigger.create({ start: () => hero.offsetHeight * .4, end: 'max', onEnter: () => { setPill(true); pillTween.play() }, onLeaveBack: () => { pill.inert = true; nav.dataset.scrolled = 'false'; pillTween.reverse() } })
        if (window.scrollY >= pillTrigger.start) { setPill(true); pillTween.progress(1) }

        // Meet scene: original scale 1.2 -> 1; content 1.05 -> .9; pin until cards reach top.
        const meetPin = gsap.timeline({ defaults: { duration: 100, ease: 'none' }, scrollTrigger: { trigger: meet, pin: true, pinSpacing: false, start: 'top top', endTrigger: meetCards, end: 'top top', scrub: true } })
        meetPin.fromTo(meetImage, { scale: 1.2 }, { scale: 1 }, 0)
        meetPin.fromTo(meetContent, { scale: 1.05 }, { scale: .9 }, 0)
        // Our scene is behind the hero. Start its reveal during the overlapping approach;
        // source ease and brightness retained, trigger adapted to this DOM's overlap.
        const meetIn = gsap.timeline({ defaults: { duration: 100, ease: 'none' }, scrollTrigger: { start: 0, end: () => hero.offsetHeight * meetRevealEnd, scrub: true } })
        meetIn.fromTo(meetVisual, { autoAlpha: 0, filter: 'brightness(.2)' }, { autoAlpha: 1, ease: 'power3.in' }, 0)
        meetIn.to(meetVisual, { filter: 'brightness(1)', duration: 61, ease: 'power1.in' }, 0)
        meetIn.fromTo(meetTitle, { autoAlpha: 0 }, { autoAlpha: 1, duration: 70, ease: 'power3.in' }, 30)
        meetIn.fromTo(meetPlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 40, ease: 'sine.in' }, 70)
        const meetOut = gsap.timeline({ defaults: { duration: 100, ease: 'none' }, scrollTrigger: { trigger: meetCards, start: 'top bottom', end: 'top top', scrub: true } })
        meetOut.to(meetPlay, { autoAlpha: 0, duration: 60, ease: 'sine.out' }, 10)
        meetOut.to(meetVisual, { autoAlpha: 0, duration: 80 }, 0)
        meetOut.to(meetTitle, { autoAlpha: 0 }, 0)
        // Pin the video scene independently from the two cards. No autoplay.
        const scrubber = createVideoScrubber(services)
        const servicesPin = gsap.fromTo(servicesVisual, { scale: 1 }, { scale: 1.1, ease: 'none', scrollTrigger: { trigger: services, pin: true, pinSpacing: false, start: 'top top', endTrigger: servicesCards, end: 'top top', scrub: true } })
        ScrollTrigger.create({ trigger: services, start: 'top top+=25%', endTrigger: servicesCards, end: 'top top', scrub: true, onUpdate: ({ progress }) => {
          // Source has only ~34 frames: hold the endpoints for the first/last quarter.
          scrubber.set((progress - .25) / .5)
        } })
        const servicesIn = gsap.timeline({ defaults: { duration: 100, ease: 'none' }, scrollTrigger: { trigger: services, start: 'top bottom', end: 'top top', scrub: true } })
        servicesIn.fromTo(servicesVisual, { autoAlpha: 0, filter: 'brightness(.2)' }, { autoAlpha: 1, ease: 'power3.in' }, 0)
        servicesIn.to(servicesVisual, { filter: 'brightness(1)', duration: 61, ease: 'power1.in' }, 0)
        // A short landscape viewport may put the cards' entrance before the scene is
        // fully revealed. Use the saved fade range but never start before the scene pin.
        gsap.fromTo(servicesVisual, { opacity: 1 }, { opacity: 0, immediateRender: false, ease: 'none', scrollTrigger: {
          trigger: servicesCards,
          start: () => Math.max(servicesPin.scrollTrigger.start + services.offsetHeight * .1, servicesPin.scrollTrigger.end - innerHeight * (conditions.mobile ? .6 : .8)),
          end: 'top top', scrub: true,
        } })
        // Miami uses the saved c49 BackOfBox range (250lvh in CSS), scale and
        // gradient endpoints. Our section is in normal flow after Services,
        // so the entry/exit fades are adapted to avoid a blank pinned interval.
        const city = main.querySelector('.city-stage')
        const cityScene = city.querySelector('.city-scene')
        const cityVisual = city.querySelector('.city-visual')
        const bio = main.querySelector('.miami-bio')
        const cityScrubber = createVideoScrubber(cityScene)
        gsap.fromTo(cityVisual, { scale: 1 }, { scale: 1.1, ease: 'none', scrollTrigger: {
          trigger: city, pin: cityScene, pinSpacing: false, start: 'top top', endTrigger: bio, end: 'top top', scrub: true,
        } })
        ScrollTrigger.create({ trigger: city, start: 'top top', endTrigger: bio, end: 'top top', scrub: true, onUpdate: ({ progress }) => cityScrubber.set(progress) })
        gsap.fromTo(cityVisual, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'power3.in', scrollTrigger: {
          trigger: city, start: 'top bottom', end: 'top top', scrub: true,
        } })
        gsap.fromTo(cityVisual, { opacity: 1 }, { opacity: 0, immediateRender: false, ease: 'power1.out', scrollTrigger: {
          trigger: bio, start: 'top bottom', end: 'top top', scrub: true,
        } })
        const bioColor = gsap.timeline({ defaults: { duration: 50, ease: 'none' }, scrollTrigger: {
          trigger: bio, start: 'top bottom', end: 'bottom top', scrub: true,
        } })
        bioColor.fromTo(bio, { backgroundImage: 'linear-gradient(0deg,#99743d -10%,#ad4556 90%)' }, { backgroundImage: 'linear-gradient(0deg,#fec497 10%,#e9639b 100%)' }, 0)
        bioColor.to(bio, { backgroundImage: 'linear-gradient(0deg,#99c7fe 30%,#d263e9 110%)' }, 50)
        // Keep invisible scene controls out of keyboard navigation.
        const visibility = () => { meetPlay.inert = getComputedStyle(meetPlay).visibility === 'hidden' || Number(getComputedStyle(meetPlay).opacity) < .1 }
        ScrollTrigger.addEventListener('refresh', visibility)
        lenis.on('scroll', visibility)
        const refresh = () => { lenis.resize(); ScrollTrigger.refresh(); visibility() }
        const refreshFrame = requestAnimationFrame(refresh)
        return () => {
          cancelAnimationFrame(refreshFrame)
          ScrollTrigger.removeEventListener('refresh', visibility)
          gsap.ticker.remove(tick)
          lenis.destroy()
          scrubber.destroy()
          cityScrubber.destroy()
          reset()
        }
      })
    }
    observer = new MutationObserver(start)
    observer.observe(html, { attributes: true, attributeFilter: ['class'] })
    start()
    return () => { observer.disconnect(); mm?.revert() }
  }, [mainRef, navRef])
}
