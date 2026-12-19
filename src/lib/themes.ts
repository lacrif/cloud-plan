/** Palettes proposées dans le menu burger (variables CSS dans index.css, sélecteur `[data-theme]`). « default » = « Orange », orange sur noir et blanc. */
export const PALETTES = [
  { id: 'default', label: 'Orange', color: '#FF7900' },
  { id: 'solarized', label: 'Solarized', color: '#268bd2' },
  { id: 'dracula', label: 'Dracula', color: '#bd93f9' },
  { id: 'nord', label: 'Nord', color: '#88c0d0' },
  { id: 'monokai', label: 'Monokai', color: '#a6e22e' },
  { id: 'github', label: 'GitHub', color: '#0969da' },
] as const

export type PaletteId = (typeof PALETTES)[number]['id']

export function applyPalette(id: PaletteId) {
  if (id === 'default') document.documentElement.removeAttribute('data-theme')
  else document.documentElement.setAttribute('data-theme', id)
  try { localStorage.setItem('palette', id) } catch { /* stockage indisponible */ }
}
