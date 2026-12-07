// Plain mutable state shared by the GSAP timeline (writes) and the render loop (reads).
// Keeping it outside React means no re-renders during the animation.
export const S = {
  light: 0, // candle lit, 0..1
  radius: 1, // reach of the candle light (point light distance)
  wind: 0, // gust strength, 0..1: bends the flame, turns the pages
  sway: 0, // the lantern swaying on its own through the opening, 0..1
  draw: 0, // the book's outlines trace in, 0..1
  pages: 0, // the wind fanning the pages to the middle spread, 0..1
  morph: 0, // the book turns and curls into the logo's book, 0..1
  lift: 0, // the text lifts off the page and grows into the logo, 0..1
  strip: 0, // the book fades down to its two open pages: covers first, then the rest, 0..1
  settle: 0, // those two pages fade into the 3D logo outline, and the logo settles onto the backdrop, 0..1
  dock: 0, // scroll: the logo moves to the header, 0..1
}

// Damped pendulum for the lantern (angle in radians, angular velocity in rad/s).
export const pendulum = { theta: 0, omega: 0 }

export function swingLantern(direction = Math.random() < 0.5 ? -1 : 1, strength = 2.6) {
  if (S.dock > 0.5) return
  pendulum.omega += strength * direction
}
