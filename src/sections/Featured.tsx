import { useEffect, useRef, useState } from 'react'
import { CONTENT } from '../content'
import { reducedMotion, useReveal, watchUrl } from './motion'

const { featured } = CONTENT
const ID = featured.video.id

// Browsers allow autoplay only when muted, so the film starts muted and loops, with an Unmute
// button. It plays only while on screen. The player is created as it nears the screen, so it
// costs nothing during the opening. With reduced motion it waits for a click instead.
export function Featured() {
  const ref = useRef<HTMLElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [load, setLoad] = useState(false)
  const [auto] = useState(() => !reducedMotion())
  const [muted, setMuted] = useState(true)
  const [paused, setPaused] = useState(false)
  const userPaused = useRef(false)
  useReveal(ref)

  const command = (func: string) =>
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*')

  useEffect(() => {
    const el = ref.current
    if (!el || !auto) return
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setLoad(true), { rootMargin: '400px 0px' })
    near.observe(el)
    return () => near.disconnect()
  }, [auto])

  // Pause when scrolled away; carry on when back, unless the visitor paused it.
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) command('pauseVideo')
        else if (!userPaused.current) command('playVideo')
      },
      { threshold: 0.25 },
    )
    seen.observe(el)
    return () => seen.disconnect()
  }, [load])

  const params = new URLSearchParams({
    autoplay: '1',
    mute: auto ? '1' : '0',
    loop: '1',
    playlist: ID,
    controls: auto ? '0' : '1',
    playsinline: '1',
    enablejsapi: '1',
    rel: '0',
    iv_load_policy: '3',
    cc_load_policy: '0',
    origin: location.origin,
  })

  const toggleMute = () => {
    command(muted ? 'unMute' : 'mute')
    setMuted(!muted)
  }
  const togglePause = () => {
    userPaused.current = !paused
    command(paused ? 'playVideo' : 'pauseVideo')
    setPaused(!paused)
  }

  return (
    <section ref={ref} id="featured" aria-labelledby="featured-h" className="mx-auto flex min-h-screen max-w-6xl scroll-mt-16 flex-col justify-center px-6 py-24 sm:px-10">
      <p id="featured-h" data-reveal className="text-xs tracking-[0.3em] text-mute uppercase">{featured.heading}</p>
      <h2 data-reveal className="mt-4 font-serif text-[clamp(2rem,5vw,3.75rem)] leading-tight font-medium">
        {featured.video.title.split(' | ').map((part, i) => (
          <span key={part} className={i ? 'block text-mute italic' : 'block'}>{part}</span>
        ))}
      </h2>

      <div data-reveal data-film className="relative z-[21] mt-10 aspect-video w-full overflow-hidden bg-line">
        <img src={`https://i.ytimg.com/vi/${ID}/hqdefault.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60 grayscale" loading="lazy" />
        {load ? (
          <iframe
            ref={frame}
            src={`https://www.youtube-nocookie.com/embed/${ID}?${params}`}
            title={featured.video.title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          !auto && (
            <button type="button" onClick={() => setLoad(true)} className="group absolute inset-0 grid place-items-center" aria-label={`Play ${featured.video.title}`}>
              <span className="grid h-20 w-20 place-items-center rounded-full border border-paper/70 bg-ink/60 transition-colors group-hover:bg-paper group-hover:text-ink group-focus-visible:bg-paper group-focus-visible:text-ink">
                <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" /></svg>
              </span>
            </button>
          )
        )}
        {load && auto && (
          // Over the player: keeps YouTube's hover chrome away, and a click pauses or plays.
          <div className="absolute inset-0" onClick={togglePause} aria-hidden="true" />
        )}
      </div>

      <div data-reveal className="mt-6 flex flex-col-reverse gap-6 sm:flex-row sm:items-start sm:justify-between">
        <p className="max-w-2xl font-serif text-xl leading-snug text-mute italic sm:text-2xl">{featured.caption}</p>
        <div className="flex shrink-0 flex-wrap gap-2">
          {load && auto && (
            <>
              <button type="button" onClick={togglePause} className="film-btn">
                {paused ? 'Play' : 'Pause'}
              </button>
              <button type="button" onClick={toggleMute} className="film-btn" aria-pressed={!muted}>
                {muted ? featured.unmute : featured.mute}
              </button>
            </>
          )}
          {/* For browsers that block YouTube inside the page (some in-app and editor browsers). */}
          <a href={watchUrl(ID)} target="_blank" rel="noopener" className="film-btn inline-flex items-center gap-2">
            Watch on YouTube
            <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  )
}
