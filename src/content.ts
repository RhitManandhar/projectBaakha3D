// All the words and links the landing page uses, in one place (roadmap phase 3).
// DRAFT: Rhit reviews this text in docs/CONTENT.md; once confirmed, phase 4 builds the sections
// from it. `todo` marks a value still to be confirmed by Rhit.

export const TAGLINE = 'We are the STORYTELLERS'
// Nepal Bhasa in Prachalit (Newa) script: "we are the story-tellers" (approved in docs/PLAN.md)
export const NEWA_LINE = '𑐖𑐶𑐥𑐶𑑄 𑐧𑐵𑐏𑑄 𑐎𑐣𑐷𑐥𑐶𑑄 𑐏𑑅'
// "Baakham" (story), the second word of that line (बाखं), shown large beside "What Baakha means"
export const NEWA_WORD = NEWA_LINE.split(' ')[1]

export interface Video {
  id: string // YouTube video ID
  title: string
}

export interface Release {
  title: string
  author: string
  cover: string | null // path under public/, or null until there is one
  link: string | null // "Buy on Amazon"
  note?: string
  todo?: string
}

export interface Project {
  title: string
  kind: string
  blurb: string
  video?: string // YouTube video ID
  year?: string
  todo?: string
}

export const SOCIAL = {
  instagram: 'https://www.instagram.com/projectbaakha',
  youtube: 'https://www.youtube.com/@projectbaakha',
  facebook: 'https://www.facebook.com/ProjectBaakha/',
  tiktok: 'https://www.tiktok.com/@projectbaakha',
}
export const EMAIL = 'projectbaakha@gmail.com'

export const CONTENT = {
  // The Projects and Contact pages are parked (Dec 2026): the site stays a single page, so these
  // lead to the releases and the footer.
  nav: [
    { label: 'About', href: '#about' },
    { label: 'Stories', href: '#stories' },
    { label: 'Projects', href: '#releases' },
    { label: 'Contact', href: '#contact' },
  ],

  about: {
    heading: 'What Baakha means',
    body: [
      'Baakha means story in Nepal Bhasa, the Newar language.',
      'At Project Baakha we bring the essence of storytelling to life through film, poetry, animation, books and music. ' +
        'Not every story takes the usual shape: some of our work carries a lesson, some the play of words, and some simply a feeling.',
    ],
  },

  make: {
    heading: 'What we make',
    columns: [
      { title: 'Books', body: "Books by Jenisha Manandhar: Rajmati [Reimagined], Lumanti's Memory, Moving Forward and Lost Letters." },
      { title: 'Visual', body: 'Short films, poem adaptations and city stories, shot and edited by our own team.' },
      { title: 'Audio', body: 'Audiobooks on Spotify, voiceovers and original music.' },
    ],
  },

  featured: {
    heading: 'Featured film',
    video: { id: 'cyR8eThEc1c', title: 'Reading Feels Like | Rajmati Reimagined' } as Video,
    caption: 'Reading feels different for different readers. For us, it certainly feels like love.',
    unmute: 'Unmute',
    mute: 'Mute',
  },

  stories: {
    heading: 'More stories',
    videos: [
      { id: '5uAkKTPWf-M', title: 'Yaad | Reminiscing' },
      { id: 'yP9P6jIMMwQ', title: 'Little Joys of Life | Poem Adaptation' },
      { id: 'Ftz-RH07C9w', title: 'QUARANTINE | Short Movie' },
      { id: 'sDjZf7L-qG8', title: "Kuma Sagar and The Khwopa Band's Enchanting Sydney Show" },
      { id: '8yGayO-Y1lA', title: 'Bhai Tika | Newa Baakha' },
    ] as Video[],
  },

  releases: {
    heading: 'Latest releases',
    buy: 'Buy on Amazon',
    books: [
      {
        title: 'Rajmati [Reimagined]',
        author: 'Jenisha Manandhar',
        cover: '/covers/rajmati-reimagined.jpg',
        link: 'https://www.amazon.com/dp/1763562719',
        note: 'A contemporary romance inspired by the Newar ballad Rajamati. Launched at Writing NSW, Sydney, on 3 August 2025.',
        todo: 'Confirm the Amazon link (built from the paperback ISBN 978-1763562714) and the Kindle link.',
      },
      { title: "Lumanti's Memory", author: 'Jenisha Manandhar', cover: null, link: null, todo: 'Is it on Amazon? Link and cover.' },
      { title: 'Moving Forward', author: 'Jenisha Manandhar', cover: null, link: null, todo: 'Is it on Amazon? Link and cover.' },
      { title: 'Lost Letters', author: 'Jenisha Manandhar', cover: null, link: null, todo: 'Is it on Amazon? Link and cover.' },
    ] as Release[],
  },

  follow: {
    line: 'Follow our stories',
    handle: '@projectbaakha',
    link: SOCIAL.instagram,
  },

  footer: {
    copyright: `© ${new Date().getFullYear()} Project Baakha Productions`,
    legal: [
      { label: 'Terms of use', href: 'https://www.projectbaakha.com/terms-of-use' },
      { label: 'Privacy policy', href: 'https://www.projectbaakha.com/privacy-policy' },
    ],
    todo: 'Link to the Terms and Privacy pages on projectbaakha.com, or copy them onto this site?',
  },

  projects: {
    heading: 'Projects',
    intro: 'Stories we have told in books, film and sound.',
    items: [
      {
        title: 'Rajmati [Reimagined]',
        kind: 'Book',
        blurb: 'A contemporary romance inspired by the beloved Newar ballad Rajamati, launched at Writing NSW, Sydney.',
        video: 'cyR8eThEc1c',
        year: '2025',
      },
      {
        title: 'City Baakha: Vivid Throughout The Years',
        kind: 'Film',
        blurb: "The lights of the city on dark, cold nights as winter comes in: our take on a yearly festival of light and art.",
        todo: 'Year? YouTube link?',
      },
      {
        title: 'Yaad',
        kind: 'Short film',
        blurb: "Looking back on friendships and love we may have lost along the way. Based on the poem 'Yaad' from Outbreak of Emotions.",
        video: '5uAkKTPWf-M',
        todo: 'Year?',
      },
      { title: 'Quarantine', kind: 'Short film', blurb: '', video: 'Ftz-RH07C9w', todo: 'One-line blurb and year.' },
      { title: 'Little Joys of Life', kind: 'Poem adaptation', blurb: '', video: 'yP9P6jIMMwQ', todo: 'One-line blurb and year.' },
      { title: 'Newa Baakha', kind: 'Series', blurb: '', video: '8yGayO-Y1lA', todo: 'What is Newa Baakha? One-line blurb.' },
    ] as Project[],
  },

  contact: {
    heading: 'Contact',
    intro: "Leave us a message and we'll get back to you.",
    email: EMAIL,
  },
}
