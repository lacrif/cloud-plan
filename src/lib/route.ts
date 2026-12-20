import { useCallback, useSyncExternalStore } from 'react'

// Routage par fragment (#/raw, #/upload ; toute autre valeur affiche l'aperçu) : le site est servi sous un préfixe
// variable et sans règle de réécriture, un chemin classique n'y survivrait pas à un rechargement.
const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/')[0]

const subscribe = (cb: () => void) => {
  addEventListener('hashchange', cb)
  return () => removeEventListener('hashchange', cb)
}

/** Segment courant de l'URL (« » à la racine) et fonction de navigation. */
export function useRoute(): [string, (route: string) => void] {
  const route = useSyncExternalStore(subscribe, read)
  const go = useCallback((r: string) => { location.hash = `/${encodeURIComponent(r)}` }, [])
  return [route, go]
}

export const href = (route: string) => `#/${encodeURIComponent(route)}`

/** Vues de la barre de navigation hors aperçu : JSON complet (#/raw), chargement (#/upload) et aide (#/help). */
export const RAW = 'raw'
export const UPLOAD = 'upload'
export const HELP = 'help'
