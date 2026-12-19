import { useMemo } from 'react'

// Chaîne (clé si suivie de « : »), nombre, booléen / null, ponctuation.
const TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false|null)\b|([{}[\],:])/g

const COLOR = {
  key: 'text-sky-700 dark:text-sky-300',
  string: 'text-emerald-700 dark:text-emerald-300',
  masked: 'font-semibold text-primary',
  number: 'text-orange-700 dark:text-orange-300',
  literal: 'text-violet-700 dark:text-violet-300',
  punct: 'text-muted-foreground',
} as const

function highlight(line: string) {
  const out: React.ReactNode[] = []
  let last = 0
  for (const m of line.matchAll(TOKEN)) {
    const at = m.index ?? 0
    if (at > last) out.push(line.slice(last, at))
    const [text, str, colon, num, lit] = m
    if (str !== undefined && colon) {
      out.push(<span key={at} className={COLOR.key}>{str}</span>, <span key={`${at}:`} className={COLOR.punct}>{colon}</span>)
    } else {
      const cls = str !== undefined ? (/^"masked/.test(str) ? COLOR.masked : COLOR.string) : num !== undefined ? COLOR.number : lit !== undefined ? COLOR.literal : COLOR.punct
      out.push(<span key={at} className={cls}>{text}</span>)
    }
    last = at + text.length
  }
  if (last < line.length) out.push(line.slice(last))
  return out
}

/** JSON indenté, coloré, avec numéros de ligne (colonne fixe lors du défilement horizontal). */
export function JsonView({ value, className = '' }: { value: unknown; className?: string }) {
  const lines = useMemo(() => JSON.stringify(value, null, 2).split('\n'), [value])
  const width = `${String(lines.length).length + 1}ch`
  return (
    <div className={`overflow-auto rounded-lg border bg-card py-3 font-mono text-xs leading-5 ${className}`}>
      <code className="block w-max min-w-full">
        {lines.map((line, i) => (
          <div key={i} className="flex hover:bg-muted/60">
            <span style={{ width }} className="sticky left-0 box-content shrink-0 select-none bg-card px-3 text-right text-muted-foreground/60">{i + 1}</span>
            <span className="whitespace-pre pr-4">{highlight(line)}</span>
          </div>
        ))}
      </code>
    </div>
  )
}
