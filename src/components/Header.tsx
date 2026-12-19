import { buttonVariants } from '@/components/ui/button'
import { RAW, UPLOAD, href, useRoute } from '@/lib/route'
import { InfoDialog } from '@/components/InfoDialog'
import { ThemeToggle } from '@/components/ThemeToggle'

// Aperçu (composants, par app), JSON complet, chargement. L'aperçu est la racine : #/ ou #/<app>.
const VIEWS: [string, string][] = [['Preview', ''], ['Raw', RAW], ['Upload', UPLOAD]]

// Titre et logo configurables au build (variables VITE_APP_TITLE et VITE_APP_LOGO, voir README) ; par défaut « Cloud Plan » et un carré de la couleur principale.
const TITLE = import.meta.env.VITE_APP_TITLE || 'Cloud Plan'
const LOGO = import.meta.env.VITE_APP_LOGO as string | undefined

/** Bandeau noir façon présentation : repère orange, titre, bascule jour / nuit. */
export function Header() {
  const [route] = useRoute()
  return (
    <header className="border-b-4 border-primary bg-header text-header-foreground">
      <div className="mx-auto flex max-w-[96rem] items-center gap-4 px-10 py-5">
        {LOGO ? <img src={LOGO} alt="" className="size-10 shrink-0 object-contain" /> : <span className="size-10 shrink-0 bg-primary" aria-hidden />}
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-tight tracking-tight">
            <a href="#/" className="rounded-sm outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-primary">{TITLE}</a>
          </h1>
          <p className="text-sm text-header-foreground/60">Before → after of the deployment, sensitive values masked</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <nav className="flex items-center gap-2">
            {VIEWS.map(([label, target]) => {
              const active = (route === RAW ? RAW : route === UPLOAD ? UPLOAD : '') === target
              return (
                <a key={label} href={href(target)} aria-current={active ? 'page' : undefined}
                  className={buttonVariants({ variant: active ? 'default' : 'ghost', className: active ? 'border-primary' : 'border-header-foreground/25 text-header-foreground hover:bg-header-foreground/10 hover:text-header-foreground' })}>{label}</a>
              )
            })}
          </nav>
          <InfoDialog />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
