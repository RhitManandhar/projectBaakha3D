import { lazy, Suspense, useEffect, useRef, useState, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { LogoAsset } from './scene/logo'
import { S, swingLantern } from './scene/state'
import { NEWA_LINE, TAGLINE } from './content'

gsap.registerPlugin(ScrollTrigger)

const HeroCanvas = lazy(() => import('./HeroCanvas'))
// Start downloading the 3D scene and the logo as soon as this code runs, not after the first
// render; the imports below reuse these downloads.
import('./HeroCanvas')
import('./scene/logo')

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface Props {
  slotRef: RefObject<HTMLElement | null>
  onLogo: (url: string, aspect: number) => void // hands the cropped white logo to the header
  onDock: (p: number) => void
  onIntroDone: () => void
}

export function Hero({ slotRef, onLogo, onDock, onIntroDone }: Props) {
  const [art, setArt] = useState<LogoAsset | null>(null)
  const [active, setActive] = useState(true) // render loop runs only while the hero is in use
  const [introDone, setIntroDone] = useState(false)
  const [docking, setDocking] = useState(false)
  const taglineRef = useRef<HTMLDivElement>(null)
  const typedRef = useRef<HTMLSpanElement>(null)
  const newaRef = useRef<HTMLParagraphElement>(null)
  const cursorRef = useRef<HTMLSpanElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  useEffect(() => {
    // The opening plays on every visit and reload, so always start at the top.
    history.scrollRestoration = 'manual'
    window.scrollTo({ top: 0, behavior: 'instant' })
    Promise.all([import('./scene/logo'), import('./scene/layout')])
      .then(([{ loadLogo }, { PAGE_ASPECT }]) => loadLogo(PAGE_ASPECT))
      .then((a) => {
        setArt(a)
        onLogo(a.headerUrl, a.aspect)
      })
  }, [onLogo])

  // Opening sequence (~13.5 s), see docs/PLAN.md Step 2.
  useEffect(() => {
    if (!art) return
    Object.assign(S, { light: 0, radius: 3, wind: 0, sway: 0, draw: 0, pages: 0, morph: 0, lift: 0, strip: 0, settle: 0, dock: 0 })
    const typed = { n: 0 }
    const setTyped = () => {
      if (typedRef.current) typedRef.current.textContent = TAGLINE.slice(0, Math.round(typed.n))
    }
    const tl = gsap.timeline({
      delay: 0.3,
      onComplete: () => {
        setIntroDone(true)
        onIntroDone()
      },
    })
    // The candle catches, gutters in the wind for about 1.5 s, then burns bright;
    // the book's outlines trace in as its light rises.
    tl.to(S, { light: 0.65, duration: 0.3, ease: 'power2.out' }, 0)
      .to(S, { radius: 16, duration: 1.6, ease: 'sine.in' }, 0.1)
      .to(S, { draw: 1, duration: 1.2, ease: 'power1.inOut' }, 0.2)
      // The lantern sways all through the pages and the turn, its light drifting over the book,
      // then is let go and slowly comes to rest.
      .to(S, { sway: 1, duration: 1.2, ease: 'sine.inOut' }, 0.3)
      .to(S, { sway: 0, duration: 2.6, ease: 'sine.inOut' }, 9.8)
      .to(
        S,
        {
          keyframes: [
            { light: 0.25, wind: 0.9, duration: 0.25 },
            { light: 0.8, wind: 0.2, duration: 0.25 },
            { light: 0.35, wind: 1, duration: 0.2 },
            { light: 0.9, wind: 0.25, duration: 0.25 },
            { light: 0.55, wind: 0.6, duration: 0.15 },
            { light: 1, wind: 0, duration: 0.35 },
          ],
          ease: 'sine.inOut',
        },
        0.3,
      )
      // Then the wind fans the pages over to the middle spread.
      .to(S, { pages: 1, duration: 3.2, ease: 'none' }, 1.6)
      .to(
        S,
        {
          keyframes: [
            { wind: 0.75, duration: 0.35 },
            { wind: 0.35, duration: 0.6 },
            { wind: 0.7, duration: 0.5 },
            { wind: 0.3, duration: 0.6 },
            { wind: 0.6, duration: 0.5 },
            { wind: 0, duration: 0.9 },
          ],
          ease: 'sine.inOut',
        },
        1.5,
      )
      // The book turns sideways and its last pages curl up into the logo's book as the printed
      // text slowly lifts into place. Then, slowly, the left side fades part by part: the front
      // cover, then the pages in the order they turned; the last two pages turned and the unturned
      // right half hold still for a second, then fade together into the 3D logo, which settles.
      .to(S, { morph: 1, duration: 1.4, ease: 'none' }, 4.9)
      .to(S, { lift: 1, duration: 1.9, ease: 'none' }, 5.2)
      .to(S, { strip: 1, duration: 2.4, ease: 'none' }, 6.4)
      .to(S, { settle: 1, duration: 1.4, ease: 'power1.inOut' }, 9.8)
      .set(cursorRef.current, { autoAlpha: 1 }, 11.2)
      .to(typed, { n: TAGLINE.length, duration: 1.6, ease: 'none', onUpdate: setTyped }, 11.3)
      .fromTo(newaRef.current, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 13.0)
    tlRef.current = tl

    if (reducedMotion()) tl.progress(1)
    // Dev aid: ?t=4.5 freezes the opening at 4.5 s, for reviewing single frames.
    const seek = import.meta.env.DEV ? new URLSearchParams(location.search).get('t') : null
    if (seek !== null) tl.pause(Number(seek) + 0.3, false)
    const scrollTo = import.meta.env.DEV ? new URLSearchParams(location.search).get('y') : null
    if (scrollTo !== null) setTimeout(() => window.scrollTo({ top: Number(scrollTo), behavior: 'instant' }), 500)

    // Any scroll during the opening jumps to the final frame and carries on into the dock.
    const skipOnScroll = () => {
      if (window.scrollY > 0 && tl.progress() < 1) tl.progress(1)
    }
    window.addEventListener('scroll', skipOnScroll, { passive: true })

    const dock = gsap.to(S, {
      dock: 1,
      ease: 'none',
      scrollTrigger: { trigger: heroRef.current, start: 'top top', end: '+=70%', scrub: reducedMotion() ? true : 0.6 },
      onUpdate: () => {
        onDock(S.dock)
        if (taglineRef.current) taglineRef.current.style.opacity = String(1 - Math.min(1, S.dock * 2.5))
        setActive(S.dock < 0.999)
        setDocking(S.dock > 0.02)
      },
    })
    return () => {
      window.removeEventListener('scroll', skipOnScroll)
      tl.kill()
      dock.scrollTrigger?.kill()
      dock.kill()
    }
  }, [art, onDock, onIntroDone])

  return (
    <section ref={heroRef} id="top" className="relative h-screen" aria-label="Project Baakha: we are the storytellers">
      <div
        className="fixed inset-0 z-0 transition-opacity duration-700"
        style={{ opacity: art ? (active ? 1 : 0) : 0, visibility: active ? 'visible' : 'hidden' }}
        aria-hidden="true"
      >
        {art && (
          <Suspense fallback={null}>
            <HeroCanvas logo={art} active={active} slotRef={slotRef} taglineRef={taglineRef} />
          </Suspense>
        )}
      </div>

      {/* Still logo while the 3D loads */}
      {!art && (
        <img
          src={`${import.meta.env.BASE_URL}logo/project-baakha-logo.svg`}
          alt=""
          className="fixed top-1/2 left-1/2 w-72 -translate-x-1/2 -translate-y-1/2 opacity-60 invert"
        />
      )}

      <div ref={taglineRef} className="pointer-events-none fixed inset-x-0 px-6 pt-4 text-center" style={{ top: '70%' }}>
        <h1 className="font-type text-2xl text-paper sm:text-3xl">
          <span className="sr-only">{TAGLINE}</span>
          <span ref={typedRef} aria-hidden="true" />
          <span ref={cursorRef} className="cursor invisible" aria-hidden="true" />
        </h1>
        <p ref={newaRef} lang="new" className="invisible mt-3 font-newa text-base text-mute sm:text-lg">
          {NEWA_LINE}
        </p>
      </div>

      <div className="fixed right-6 bottom-6 z-20 flex gap-4 text-sm text-mute">
        <button type="button" className="sr-only focus:not-sr-only" onClick={() => swingLantern()}>
          Swing the lantern
        </button>
        {!introDone && (
          <button type="button" className="underline-offset-4 hover:text-paper hover:underline" onClick={() => tlRef.current?.progress(1)}>
            Skip
          </button>
        )}
      </div>

      <div
        className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-xs tracking-[0.3em] text-mute uppercase transition-opacity duration-700"
        style={{ opacity: introDone && !docking ? 1 : 0 }}
      >
        Scroll
      </div>
    </section>
  )
}
