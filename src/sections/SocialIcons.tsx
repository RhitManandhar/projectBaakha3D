import { SOCIAL } from '../content'

// Line icons in the page's black and white. Each reacts on hover, tap and keyboard focus of its
// link (keyframes in styles.css): Instagram's lens blinks like a shutter, Facebook's "f" turns
// like a page, TikTok's note wobbles into white and grey echoes, YouTube's play button presses.

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export function InstagramIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`ico ico-ig ${className}`} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5.2" {...line} />
      <circle cx="12" cy="12" r="4.2" {...line} />
      <circle className="ig-iris" cx="12" cy="12" r="4.2" fill="currentColor" />
      <circle cx="17.2" cy="6.8" r="1.05" fill="currentColor" />
    </svg>
  )
}

export function FacebookIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`ico ico-fb ${className}`} aria-hidden="true">
      <circle cx="12" cy="12" r="9.2" {...line} />
      <g className="fb-f">
        <path d="M13.2 21.1V10.3c0-1.5.9-2.4 2.4-2.4h1.3" {...line} />
        <path d="M10 13.4h6" {...line} />
      </g>
    </svg>
  )
}

const NOTE = 'M14.2 3.5v11.2a3.6 3.6 0 1 1-3.6-3.6M14.2 3.5c.4 2.5 2.2 4.2 4.8 4.4'

export function TikTokIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`ico ico-tt ${className}`} aria-hidden="true">
      <path className="tt-echo tt-grey" d={NOTE} {...line} stroke="#8A8A8A" />
      <path className="tt-echo tt-white" d={NOTE} {...line} stroke="#F2F2F2" />
      <path className="tt-note" d={NOTE} {...line} />
    </svg>
  )
}

export function YouTubeIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`ico ico-yt ${className}`} aria-hidden="true">
      <rect x="2.5" y="5.2" width="19" height="13.6" rx="4" {...line} />
      <path className="yt-play" d="M10.1 9.2v5.6l4.8-2.8z" fill="currentColor" />
    </svg>
  )
}

export const SOCIAL_LINKS = [
  { name: 'Instagram', href: SOCIAL.instagram, Icon: InstagramIcon },
  { name: 'YouTube', href: SOCIAL.youtube, Icon: YouTubeIcon },
  { name: 'Facebook', href: SOCIAL.facebook, Icon: FacebookIcon },
  { name: 'TikTok', href: SOCIAL.tiktok, Icon: TikTokIcon },
]
