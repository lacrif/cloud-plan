import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'

/** Bascule jour / nuit, entrée du menu du bandeau : classe `dark` sur <html>, choix mémorisé (index.html l'applique avant le rendu). */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try { localStorage.setItem('theme', next ? 'dark' : 'light') } catch { /* stockage indisponible */ }
    setDark(next)
  }
  return (
    <button type="button" onClick={toggle} className={className}>
      {dark ? <Sun className="text-muted-foreground" /> : <Moon className="text-muted-foreground" />}
      {dark ? 'Light mode' : 'Dark mode'}
    </button>
  )
}
