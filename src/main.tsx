import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { autoGitlabSignIn, handleGitlabCallback } from '@/lib/gitlab'

// Retour éventuel de GitLab (échange du code contre un jeton) avant d'afficher l'application.
const authError = await handleGitlabCallback()

// Lien vers le GitLab configuré (ou connexion obligatoire) sans être connecté : on part directement vers la page de connexion.
if (!authError && await autoGitlabSignIn()) await new Promise(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App authError={authError} />
  </StrictMode>,
)
