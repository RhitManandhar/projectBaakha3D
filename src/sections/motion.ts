import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Path under public/, honouring Vite's `base` (GitHub Pages serves from a sub-folder).
export const asset = (p: string) => `${import.meta.env.BASE_URL}${p.replace(/^\//, '')}`

export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`

// Children marked data-reveal slide up and fade in, one after another, as the section comes on
// screen. With reduced motion they are simply there.
export function useReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll('[data-reveal]'), {
        y: 28,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power2.out',
        stagger: 0.14,
        scrollTrigger: { trigger: el, start: 'top 78%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [ref])
}
