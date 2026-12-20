import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { handleGitlabCallback } from '@/lib/gitlab'

// Retour éventuel de GitLab (échange du code contre un jeton) avant d'afficher l'application.
const authError = await handleGitlabCallback()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App authError={authError} />
  </StrictMode>,
)
