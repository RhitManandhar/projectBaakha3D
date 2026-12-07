import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { CONTENT } from '../content'
import { reducedMotion } from './motion'

const { make } = CONTENT

// Line drawings for the three columns, drawn in as each column lights up.
const GLYPHS: Record<string, string[]> = {
  Books: ['M24 12c-5-3-11-4-18-3v26c7-1 13 0 18 3', 'M24 12c5-3 11-4 18-3v26c-7-1-13 0-18 3', 'M24 12v26'],
  Visual: ['M6 13h36v24H6z', 'M6 19h36M6 31h36', 'M12 13v6M18 13v6M24 13v6M30 13v6M36 13v6', 'M21 22.5v5l4.5-2.5z'],
  Audio: ['M6 25h4M14 18v14M20 12v26M26 20v10M32 15v20M38 22v6M42 25h0'],
}

// The three columns start dim and light up one after another as the section scrolls through.
export function Make() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 70%', end: 'bottom 80%', scrub: 0.5 } })
      el.querySelectorAll<HTMLElement>('[data-col]').forEach((col, i) => {
        const at = i * 1
        tl.fromTo(col.querySelectorAll('path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: 'none' }, at)
          .fromTo(col.querySelector('[data-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, at)
          .fromTo(col.querySelector('h3'), { color: '#8A8A8A', opacity: 0.45 }, { color: '#F2F2F2', opacity: 1, duration: 0.8 }, at + 0.2)
          .fromTo(col.querySelector('[data-body]'), { opacity: 0.25 }, { opacity: 1, duration: 0.8 }, at + 0.3)
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} id="make" className="mx-auto flex min-h-screen max-w-6xl scroll-mt-16 flex-col justify-center px-6 py-24 sm:px-10">
      <h2 className="font-serif text-[clamp(2.5rem,6vw,4.5rem)] leading-none font-medium">{make.heading}</h2>
      <div className="mt-16 grid gap-14 md:grid-cols-3 md:gap-10">
        {make.columns.map((c, i) => (
          <div key={c.title} data-col>
            <svg viewBox="0 0 48 48" className="h-14 w-14 text-paper" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {GLYPHS[c.title]?.map((d) => <path key={d} d={d} pathLength={1} strokeDasharray="1" />)}
            </svg>
            <div data-rule className="mt-6 h-px origin-left bg-paper/60" />
            <p className="mt-6 text-xs tracking-[0.3em] text-mute">0{i + 1}</p>
            <h3 className="mt-2 font-serif text-4xl font-medium">{c.title}</h3>
            <p data-body className="mt-4 max-w-xs leading-relaxed text-mute">{c.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
