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
      <div className="mx-auto flex max-w-[96rem] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-10 sm:py-5">
        {LOGO ? <img src={LOGO} alt="" className="size-8 shrink-0 object-contain sm:size-10" /> : <span className="size-8 shrink-0 bg-primary sm:size-10" aria-hidden />}
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-tight tracking-tight">
            <a href="#/" className="rounded-sm outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-primary">{TITLE}</a>
          </h1>
          <p className="hidden text-sm text-header-foreground/60 sm:block">Before → after of the deployment, sensitive values masked</p>
        </div>
        <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
          <nav className="mr-auto flex items-center gap-2 sm:mr-0">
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
