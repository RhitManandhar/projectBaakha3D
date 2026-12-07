import { useRef } from 'react'
import { CONTENT, NEWA_WORD } from '../content'
import { useReveal } from './motion'

const { about } = CONTENT

export function About() {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  return (
    <section ref={ref} id="about" className="mx-auto grid min-h-screen max-w-6xl scroll-mt-16 items-center gap-10 px-6 py-24 sm:px-10 md:grid-cols-[2fr_3fr] md:gap-16">
      <p data-reveal lang="new" aria-hidden="true" className="font-newa text-[clamp(5rem,16vw,12rem)] leading-none text-line select-none md:text-right">
        {NEWA_WORD}
      </p>
      <div>
        <h2 data-reveal className="font-serif text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.05] font-medium">
          {about.heading}
        </h2>
        <p data-reveal className="mt-8 font-serif text-2xl leading-snug text-paper sm:text-3xl">
          {about.body[0]}
        </p>
        {about.body.slice(1).map((p) => (
          <p key={p} data-reveal className="mt-6 max-w-xl text-base leading-relaxed text-mute sm:text-lg">
            {p}
          </p>
        ))}
      </div>
    </section>
  )
}
