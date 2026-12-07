import { useRef } from 'react'
import 'lite-youtube-embed/src/lite-yt-embed.css'
import 'lite-youtube-embed/src/lite-yt-embed.js'
import { CONTENT } from '../content'
import { useReveal, watchUrl } from './motion'

const { stories } = CONTENT

// Thumbnails first; the real YouTube player loads only on click (lite-youtube-embed).
// Two wide clips over three narrow ones on desktop, one column on phones.
export function Stories() {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  return (
    <section ref={ref} id="stories" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-24 sm:px-10">
      <h2 data-reveal className="font-serif text-[clamp(2.5rem,6vw,4.5rem)] leading-none font-medium">{stories.heading}</h2>
      <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-6">
        {stories.videos.map((v, i) => {
          const [title, sub] = v.title.split(' | ')
          return (
            <li key={v.id} data-reveal className={`story ${i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'} ${i === 4 ? 'sm:col-span-2 lg:col-span-2' : ''}`}>
              <lite-youtube videoid={v.id} playlabel={`Play: ${v.title}`} params="rel=0" />
              <h3 className="mt-4 font-serif text-2xl leading-tight font-medium">
                <a href={watchUrl(v.id)} target="_blank" rel="noopener" className="group/t inline-flex items-baseline gap-2 transition-colors hover:text-mute focus-visible:text-mute">
                  {title}
                  <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0 text-mute opacity-0 transition-opacity group-hover/t:opacity-100 group-focus-visible/t:opacity-100" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg>
                  <span className="sr-only">(opens YouTube in a new tab)</span>
                </a>
              </h3>
              {sub && <p className="mt-1 text-sm text-mute">{sub}</p>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
