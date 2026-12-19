import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'

/** Bascule jour / nuit : classe `dark` sur <html>, choix mémorisé (index.html l'applique avant le rendu). */
export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try { localStorage.setItem('theme', next ? 'dark' : 'light') } catch { /* stockage indisponible */ }
    setDark(next)
  }
  return (
    <Button variant="outline" size="icon" onClick={toggle} aria-label={dark ? 'Passer en mode jour' : 'Passer en mode nuit'} title={dark ? 'Mode jour' : 'Mode nuit'}
      className="border-header-foreground/25 bg-transparent text-header-foreground hover:bg-header-foreground/10 hover:text-header-foreground dark:bg-transparent dark:hover:bg-header-foreground/10">
      {dark ? <Sun /> : <Moon />}
    </Button>
  )
}
