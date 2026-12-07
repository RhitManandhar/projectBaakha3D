import { useRef, type PointerEvent } from 'react'
import { CONTENT, type Release } from '../content'
import { asset, reducedMotion, useReveal } from './motion'

const { releases } = CONTENT

// A cover that tilts toward the pointer, with a soft sheen where the light would catch it.
function Cover({ book, big }: { book: Release; big?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const move = (e: PointerEvent) => {
    const el = ref.current
    if (!el || e.pointerType !== 'mouse' || reducedMotion()) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`)
    el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`)
    el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`)
    el.style.setProperty('--sheen', '1')
  }
  const leave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--sheen', '0')
  }
  return (
    <div className="[perspective:1000px]" onPointerMove={move} onPointerLeave={leave}>
      <div ref={ref} className="tilt relative aspect-[5/8] w-full">
        {book.cover ? (
          <img src={asset(book.cover)} alt={`Cover of ${book.title} by ${book.author}`} className="h-full w-full object-cover shadow-[0_30px_60px_-20px_rgb(0_0_0/0.9)]" loading="lazy" />
        ) : (
          // Plain typographic cover until the real one arrives.
          <div className="flex h-full w-full flex-col justify-between border border-mute/30 bg-line p-[9%]">
            <p className="text-[0.65rem] tracking-[0.3em] text-mute uppercase">{book.author}</p>
            <p className={`font-serif leading-[1.05] font-medium ${big ? 'text-5xl' : 'text-3xl'}`}>{book.title}</p>
            <img src={asset('logo/project-baakha-logo.svg')} alt="" className="w-1/3 opacity-50 invert" />
          </div>
        )}
        <div className="tilt-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
      </div>
    </div>
  )
}

function Buy({ book }: { book: Release }) {
  if (!book.link) return null
  return (
    <a href={book.link} target="_blank" rel="noopener" className="buy mt-6 inline-flex items-center gap-3 border border-paper px-5 py-3 text-sm tracking-wide transition-colors hover:bg-paper hover:text-ink focus-visible:bg-paper focus-visible:text-ink">
      {releases.buy}
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg>
      <span className="sr-only">(opens Amazon in a new tab)</span>
    </a>
  )
}

// The newest book first and large, with its note; the others below it.
export function Releases() {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  const [lead, ...rest] = releases.books
  return (
    <section ref={ref} id="releases" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-24 sm:px-10">
      <h2 data-reveal className="font-serif text-[clamp(2.5rem,6vw,4.5rem)] leading-none font-medium">{releases.heading}</h2>

      <article data-reveal className="mt-14 grid items-center gap-10 md:grid-cols-[minmax(0,5fr)_7fr] md:gap-16">
        <div className="mx-auto w-full max-w-sm md:max-w-none">
          <Cover book={lead} big />
        </div>
        <div>
          <h3 className="font-serif text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] font-medium">{lead.title}</h3>
          <p className="mt-3 text-sm tracking-[0.2em] text-mute uppercase">{lead.author}</p>
          {lead.note && <p className="mt-6 max-w-lg text-lg leading-relaxed text-mute">{lead.note}</p>}
          <Buy book={lead} />
        </div>
      </article>

      <ul className="mt-20 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 sm:gap-x-10">
        {rest.map((b) => (
          <li key={b.title} data-reveal className={rest.length === 3 ? 'last:col-span-2 last:mx-auto last:w-1/2 last:px-3 sm:last:col-span-1 sm:last:w-full sm:last:px-0' : ''}>
            <Cover book={b} />
            <h3 className="mt-5 font-serif text-2xl leading-tight font-medium">{b.title}</h3>
            <p className="mt-1 text-sm text-mute">{b.author}</p>
            <Buy book={b} />
          </li>
        ))}
      </ul>
    </section>
  )
}
