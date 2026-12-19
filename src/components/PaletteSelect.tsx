import { useState, type ReactNode } from 'react'
import { Check, Palette } from 'lucide-react'
import { PALETTES, applyPalette, type PaletteId } from '@/lib/themes'

/** Choix de la palette de couleurs (Solarized, Dracula, Nord…), entrée du menu burger ; le choix est mémorisé (index.html l'applique avant le rendu). */
export function PaletteSelect({ itemClass, children }: { itemClass: string; children?: ReactNode }) {
  const [current, setCurrent] = useState<string>(() => document.documentElement.getAttribute('data-theme') ?? 'default')
  return (
    <div role="group" aria-labelledby="palette-label">
      <p id="palette-label" className="flex items-center gap-2.5 px-2.5 pb-1 pt-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        <Palette className="size-4" />Theme
      </p>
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
  )
}
