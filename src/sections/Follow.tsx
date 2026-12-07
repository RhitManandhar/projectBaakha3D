import { useRef } from 'react'
import { CONTENT } from '../content'
import { InstagramIcon } from './SocialIcons'
import { useReveal } from './motion'

const { follow } = CONTENT

export function Follow() {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  return (
    <section ref={ref} id="follow" className="mx-auto flex min-h-[70vh] max-w-6xl flex-col items-center justify-center px-6 py-24 text-center sm:px-10">
      <p data-reveal className="text-xs tracking-[0.3em] text-mute uppercase">{follow.line}</p>
      <a data-reveal href={follow.link} target="_blank" rel="noopener" className="social group mt-8 inline-flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
        <InstagramIcon className="h-16 w-16 sm:h-24 sm:w-24" />
        <span className="font-serif text-[clamp(2.5rem,8vw,6.5rem)] leading-none font-medium">
          <span className="text-mute transition-colors group-hover:text-paper group-focus-visible:text-paper">Follow </span>
          <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 group-hover:bg-[length:100%_1px] group-focus-visible:bg-[length:100%_1px]">
            {follow.handle}
          </span>
        </span>
        <span className="sr-only">on Instagram (opens in a new tab)</span>
      </a>
    </section>
  )
}
