import { useEffect, useId, useRef, useState } from 'react'
import { Braces, Eye, Info, LogIn, LogOut, Menu, Search, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { HELP, RAW, UPLOAD, href, useRoute } from '@/lib/route'
import { SearchBox } from '@/components/SearchBox'
import { PaletteSelect } from '@/components/PaletteSelect'
import { gitlabEnabled, gitlabSignIn, gitlabSignOut, gitlabSignedIn } from '@/lib/gitlab'
import { ThemeToggle } from '@/components/ThemeToggle'

// Aperçu (composants, par app), JSON complet, chargement. L'aperçu est la racine : #/ ou #/<app>.
const VIEWS = [['Preview', '', Eye], ['Raw', RAW, Braces], ['Upload', UPLOAD, Upload], ['Help', HELP, Info]] as const

// Titre et logo configurables au build (variables VITE_APP_TITLE et VITE_APP_LOGO, voir README) ; par défaut « DiffSky » et un carré de la couleur principale.
const TITLE = import.meta.env.VITE_APP_TITLE || 'DiffSky'
const LOGO = import.meta.env.VITE_APP_LOGO as string | undefined

const REPO = 'https://github.com/lacrif/diffsky'

/** Logo GitHub (lucide n'a plus d'icônes de marques). */
const GithubMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className={className}>
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
  </svg>
)

const HEADER_BUTTON = 'border-header-foreground/25 bg-transparent text-header-foreground hover:bg-header-foreground/10 hover:text-header-foreground aria-expanded:bg-header-foreground/10 aria-expanded:text-header-foreground dark:bg-transparent dark:hover:bg-header-foreground/10'
const ITEM = 'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4 [&_svg]:shrink-0'

/** Menu burger à gauche du bandeau : vues (Preview, Raw, Upload, Help), bascule jour / nuit, sous-menu Theme (palettes). */
function BurgerMenu() {
  const [route] = useRoute()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()
  const current = route === RAW || route === UPLOAD || route === HELP ? route : ''

  // Fermeture au clic en dehors, à Échap (le focus revient sur le bouton) et au changement de vue.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus() } }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    root.current?.querySelector<HTMLElement>('[aria-current="page"], a')?.focus()
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])
  const [lastRoute, setLastRoute] = useState(route)
  if (lastRoute !== route) { setLastRoute(route); setOpen(false) }

  return (
    <div ref={root} className="relative">
      <Button ref={button} variant="outline" size="icon-lg" aria-label="Menu" title="Menu" aria-expanded={open} aria-controls={id}
        onClick={() => setOpen((o) => !o)} className={HEADER_BUTTON}>
        {open ? <X /> : <Menu />}
      </Button>
      {open && (
        <nav id={id} aria-label="Views"
          className="absolute left-0 top-full z-30 mt-2 w-56 rounded-xl border bg-card p-1.5 text-card-foreground shadow-xl">
          <ul className="space-y-0.5">
            {VIEWS.map(([label, target, Icon]) => {
              const active = current === target
              return (
                <li key={label}>
                  <a href={href(target)} aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)}
                    className={`${ITEM} ${active ? 'bg-primary/15 font-medium text-foreground' : ''}`}>
                    <Icon className={active ? 'text-primary' : 'text-muted-foreground'} />{label}
                  </a>
                </li>
              )
            })}
          </ul>
          <div className="my-1.5 h-px bg-border" role="separator" />
          <ThemeToggle className={ITEM} />
          <PaletteSelect itemClass={ITEM} />
          {gitlabEnabled && (
            <>
              <div className="my-1.5 h-px bg-border" role="separator" />
              {gitlabSignedIn()
                ? <button type="button" className={ITEM} onClick={() => { gitlabSignOut(); location.reload() }}><LogOut className="text-muted-foreground" />Sign out of GitLab</button>
                : <button type="button" className={ITEM} onClick={() => void gitlabSignIn()}><LogIn className="text-muted-foreground" />Sign in with GitLab</button>}
            </>
          )}
          <div className="my-1.5 h-px bg-border" role="separator" />
          <a href={REPO} target="_blank" rel="noopener noreferrer" className={ITEM}>
            <GithubMark className="text-muted-foreground" />Source code on GitHub
          </a>
        </nav>
      )}
    </div>
  )
}

interface Props {
  /** Recherche affichée dans le bandeau (aperçu seulement). */
  search?: { query: string; onQuery: (q: string) => void }
}

/** Bandeau noir façon présentation : menu, repère orange, titre, recherche. */
export function Header({ search }: Props) {
  const bar = useRef<HTMLDivElement>(null)
  // Sur mobile (< sm), la recherche est réduite à une icône qui déplie le champ sur une 2e ligne ; sur ordinateur, le champ est toujours visible.
  const [searchOpen, setSearchOpen] = useState(false)
  const toggleSearch = () => {
    const next = !searchOpen
    setSearchOpen(next)
    if (next) requestAnimationFrame(() => bar.current?.querySelector('input')?.focus())
  }
  return (
    <header className="border-b-4 border-primary bg-header text-header-foreground">
      <div className="mx-auto flex max-w-[96rem] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:flex-nowrap sm:px-10 sm:py-5">
        <BurgerMenu />
        {LOGO ? <img src={LOGO} alt="" className="size-8 shrink-0 object-contain sm:size-10" /> : <span className="size-8 shrink-0 bg-primary sm:size-10" aria-hidden />}
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-tight tracking-tight">
            <a href="#/" className="rounded-sm outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-primary">{TITLE}</a>
          </h1>
          <p className="hidden text-sm text-header-foreground/60 lg:block">Before → after of the deployment, sensitive values masked</p>
        </div>
        {search && (
          <Button variant="outline" size="icon-lg" aria-label={searchOpen ? 'Close search' : 'Search'} title="Search" aria-expanded={searchOpen}
            onClick={toggleSearch} className={`relative ml-auto sm:hidden ${HEADER_BUTTON}`}>
            {searchOpen ? <X /> : <Search />}
            {!searchOpen && search.query && <span className="absolute right-1 top-1 size-2 rounded-full bg-primary" aria-hidden />}
          </Button>
        )}
        {search && (
          <div ref={bar} className={`order-last basis-full sm:order-none sm:ml-auto sm:block sm:max-w-xl sm:flex-1 sm:basis-auto ${searchOpen ? '' : 'max-sm:hidden'}`}>
            <SearchBox {...search} />
          </div>
        )}
      </div>
    </header>
  )
}
