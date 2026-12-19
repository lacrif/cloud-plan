import { useEffect, useRef } from 'react'
import { Search, X } from 'lucide-react'

interface Props {
  query: string
  onQuery: (q: string) => void
  className?: string
}

/** Champ de recherche du bandeau : filtre les ressources (raccourci « / », Échap pour effacer). */
export function SearchBox({ query, onQuery, className = '' }: Props) {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(t.tagName)) { e.preventDefault(); input.current?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <div role="search" className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-header-foreground/60" />
      <input ref={input} type="search" value={query} onChange={(e) => onQuery(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Escape') { onQuery(''); input.current?.blur() } }}
        placeholder="Filter resources, properties, values…  ( / )" aria-label="Filter"
        className="h-9 w-full rounded-lg border border-header-foreground/25 bg-header-foreground/10 pl-8 pr-8 text-base text-header-foreground outline-none placeholder:text-header-foreground/50 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary sm:text-sm [&::-webkit-search-cancel-button]:hidden" />
      {query && (
        <button type="button" onClick={() => { onQuery(''); input.current?.focus() }} aria-label="Clear filter"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-header-foreground/60 hover:bg-header-foreground/10 hover:text-header-foreground">
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
