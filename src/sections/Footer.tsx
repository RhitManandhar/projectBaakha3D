import { CONTENT } from '../content'
import { SOCIAL_LINKS } from './SocialIcons'
import { asset } from './motion'

const { footer, contact } = CONTENT

export function Footer() {
  return (
    <footer id="contact" className="scroll-mt-16 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 sm:px-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <img src={asset('logo/project-baakha-logo.svg')} alt="Project Baakha" className="h-12 w-auto invert" />
          <h2 className="mt-10 text-xs tracking-[0.3em] text-mute uppercase">{contact.heading}</h2>
          <a href={`mailto:${contact.email}`} className="mt-3 inline-block font-serif text-3xl break-all transition-colors hover:text-mute focus-visible:text-mute sm:text-4xl">
            {contact.email}
          </a>
        </div>
        <ul className="flex gap-3" aria-label="Project Baakha elsewhere">
          {SOCIAL_LINKS.map(({ name, href, Icon }) => (
            <li key={name}>
              <a href={href} target="_blank" rel="noopener" className="social grid h-12 w-12 place-items-center rounded-full border border-line text-mute transition-colors hover:border-mute hover:text-paper focus-visible:border-mute focus-visible:text-paper active:text-paper" aria-label={`${name} (opens in a new tab)`}>
                <Icon className="h-6 w-6" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-line px-6 py-6 text-xs text-mute sm:flex-row sm:justify-between sm:px-10">
        <p>{footer.copyright}</p>
        <ul className="flex gap-6">
          {footer.legal.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noopener" className="hover:text-paper focus-visible:text-paper">{l.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
