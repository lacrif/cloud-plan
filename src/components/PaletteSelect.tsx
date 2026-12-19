import { useId, useState, type ReactNode } from 'react'
import { Check, ChevronDown, Palette } from 'lucide-react'
import { PALETTES, applyPalette, type PaletteId } from '@/lib/themes'

/** Entrée « Theme » du menu burger : déplie un sous-menu (jour / nuit et palettes Solarized, Dracula, Nord…) ; le choix est mémorisé (index.html l'applique avant le rendu). */
export function PaletteSelect({ itemClass, children }: { itemClass: string; children?: ReactNode }) {
  const [current, setCurrent] = useState<string>(() => document.documentElement.getAttribute('data-theme') ?? 'default')
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className={itemClass}>
        <Palette className="text-muted-foreground" />Theme
        <ChevronDown className={`ml-auto text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div id={id} role="group" aria-label="Theme" className="ml-4 mt-0.5 space-y-0.5 border-l pl-1.5">
          {children}
          <ul className="space-y-0.5">
            {PALETTES.map((p) => (
              <li key={p.id}>
                <button type="button" aria-pressed={current === p.id} className={`${itemClass} ${current === p.id ? 'bg-primary/15 font-medium' : ''}`}
                  onClick={() => { applyPalette(p.id as PaletteId); setCurrent(p.id) }}>
                  <span className="size-4 rounded-full border border-foreground/20" style={{ backgroundColor: p.color }} aria-hidden />
                  {p.label}
                  {current === p.id && <Check className="ml-auto text-primary" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
