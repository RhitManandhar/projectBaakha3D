import { useCallback, useRef, useState, type CSSProperties } from 'react'
import { Hero } from './Hero'
import { CONTENT } from './content'
import { About } from './sections/About'
import { Make } from './sections/Make'
import { Featured } from './sections/Featured'
import { Stories } from './sections/Stories'
import { Releases } from './sections/Releases'
import { Follow } from './sections/Follow'
import { Footer } from './sections/Footer'
import { LampLight } from './LampLight'

export default function App() {
  const slotRef = useRef<HTMLAnchorElement>(null)
  const [logo, setLogo] = useState<{ url: string; aspect: number } | null>(null)
  const onLogo = useCallback((url: string, aspect: number) => setLogo({ url, aspect }), [])
  const [dock, setDock] = useState(0)
  const [introDone, setIntroDone] = useState(false)
  const onIntroDone = useCallback(() => setIntroDone(true), [])

  const docked = Math.min(1, Math.max(0, (dock - 0.9) / 0.1)) // header logo fades in as the 3D one arrives
  const headerOn = introDone || dock > 0

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b px-5 transition-[opacity,background-color,border-color] duration-700 sm:px-8"
        style={{
          opacity: headerOn ? 1 : 0,
          backgroundColor: `rgb(10 10 10 / ${dock})`,
          borderColor: `rgb(28 28 28 / ${dock})`,
        }}
      >
        <a ref={slotRef} href="#top" className="amber-halo block h-9" aria-label="Project Baakha, back to top" style={{ aspectRatio: String(logo?.aspect ?? 1.6), '--halo': docked } as CSSProperties}>
          {logo && <img src={logo.url} alt="" className="h-full w-full" style={{ opacity: docked }} />}
        </a>
        <nav aria-label="Main">
          <ul className="flex gap-5 text-sm text-mute sm:gap-8">
            {CONTENT.nav.map((n) => (
              <li key={n.label}>
                <a href={n.href} className="transition-colors hover:text-paper focus-visible:text-paper">{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="relative">
        <Hero slotRef={slotRef} onLogo={onLogo} onDock={setDock} onIntroDone={onIntroDone} />
        <LampLight dock={dock} />

        <div className="relative">
          <About />
          <Make />
          <Featured />
          <Stories />
          <Releases />
          <Follow />
        </div>
      </main>
      <div className="relative">
        <Footer />
      </div>
    </>
  )
}
