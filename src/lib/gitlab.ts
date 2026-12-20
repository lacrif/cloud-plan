// Connexion « Sign in with GitLab » (OAuth 2 code + PKCE, application non confidentielle : aucun secret dans le site).
// Active seulement si VITE_GITLAB_URL et VITE_GITLAB_CLIENT_ID sont définis au build ; sinon tout ce module est inerte.
// Le jeton (scope read_api) reste en sessionStorage et n'est envoyé qu'aux requêtes qui visent ce GitLab.

const BASE = ((import.meta.env.VITE_GITLAB_URL as string | undefined) ?? '').trim().replace(/\/+$/, '')
const CLIENT_ID = ((import.meta.env.VITE_GITLAB_CLIENT_ID as string | undefined) ?? '').trim()
const SCOPE = 'read_api'
const PENDING = 'diffsky.gitlab.pending'
const TOKEN = 'diffsky.gitlab.token'
const TRIED = 'diffsky.gitlab.tried'

/** Origine du GitLab configuré (« » si la connexion est désactivée ou mal configurée). */
export const GITLAB_ORIGIN = (() => {
  if (!BASE || !CLIENT_ID) return ''
  try { return new URL(BASE).origin } catch { return '' }
})()

export const gitlabEnabled = GITLAB_ORIGIN !== ''

/** Connexion obligatoire (VITE_GITLAB_REQUIRED=true) : le site n'affiche rien tant qu'on n'est pas connecté. */
export const gitlabRequired = gitlabEnabled && String(import.meta.env.VITE_GITLAB_REQUIRED).trim().toLowerCase() === 'true'

/** Adresse de retour enregistrée dans l'application GitLab : celle du site, sans paramètre ni fragment. */
const redirectUri = () => location.origin + location.pathname

const b64url = (b: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const random = (n: number) => b64url(crypto.getRandomValues(new Uint8Array(n)))

/** Jeton valide (non expiré) de la session, sinon undefined. */
export function gitlabToken(): string | undefined {
  try {
    const t = JSON.parse(sessionStorage.getItem(TOKEN) ?? 'null') as { token: string; exp: number } | null
    if (t && t.exp > Date.now()) return t.token
  } catch { /* valeur illisible : ignorée */ }
  sessionStorage.removeItem(TOKEN)
  return undefined
}

export const gitlabSignedIn = () => gitlabEnabled && gitlabToken() !== undefined

export function gitlabSignOut() { sessionStorage.removeItem(TOKEN) }

/** Redirige vers GitLab ; au retour, handleGitlabCallback() ramène sur la page courante (paramètre ?url= compris). */
export async function gitlabSignIn() {
  if (!gitlabEnabled) return
  sessionStorage.setItem(TRIED, '1')
  const verifier = random(48)
  const state = random(16)
  sessionStorage.setItem(PENDING, JSON.stringify({ verifier, state, back: location.href }))
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)))
  const q = new URLSearchParams({
    client_id: CLIENT_ID, redirect_uri: redirectUri(), response_type: 'code', state,
    scope: SCOPE, code_challenge: challenge, code_challenge_method: 'S256',
  })
  location.assign(`${GITLAB_ORIGIN}/oauth/authorize?${q}`)
}

/**
 * À appeler avant d'afficher l'application : si l'URL porte un retour OAuth (?code=… ou ?error=…), échange le code contre
 * un jeton puis remet l'adresse d'origine dans la barre. Renvoie un message d'erreur, ou undefined.
 */
export async function handleGitlabCallback(): Promise<string | undefined> {
  if (!gitlabEnabled) return
  const p = new URLSearchParams(location.search)
  const raw = sessionStorage.getItem(PENDING)
  const state = p.get('state')
  if (!raw || !state || !(p.has('code') || p.has('error'))) return
  const pending = JSON.parse(raw) as { verifier: string; state: string; back: string }
  if (pending.state !== state) return
  sessionStorage.removeItem(PENDING)
  sessionStorage.removeItem(TRIED)
  history.replaceState(null, '', pending.back)
  if (p.has('error')) return `GitLab sign-in failed: ${p.get('error_description') || p.get('error')}`
  try {
    const r = await fetch(`${GITLAB_ORIGIN}/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: CLIENT_ID, code: p.get('code')!, grant_type: 'authorization_code',
        redirect_uri: redirectUri(), code_verifier: pending.verifier,
      }),
    })
    if (!r.ok) return `GitLab sign-in failed (${r.status})`
    const t = await r.json() as { access_token: string; expires_in?: number }
    sessionStorage.setItem(TOKEN, JSON.stringify({ token: t.access_token, exp: Date.now() + ((t.expires_in ?? 7200) - 60) * 1000 }))
  } catch { return 'GitLab sign-in failed (network or CORS)' }
}

/**
 * Lien d'artefact servi par GitLab Pages (https://<groupe racine>.pages.<hôte GitLab>/-/<projet sans le groupe racine>/-/jobs/<id>/artifacts/<fichier>) :
 * renvoie l'appel d'API équivalent (jobs/<id>/artifacts/<fichier>, le groupe racine étant le premier libellé de l'hôte), sinon undefined. Le lien Pages lui-même exige une session
 * Pages et ne se télécharge pas depuis le navigateur ; l'API accepte le jeton et le CORS.
 */
function pagesArtifactApi(u: URL): string | undefined {
  const suffix = `.pages.${new URL(GITLAB_ORIGIN).hostname}`
  if (!gitlabEnabled || !u.hostname.endsWith(suffix)) return
  const m = /^\/-\/(.+?)\/-\/jobs\/(\d+)\/artifacts\/(.+)$/.exec(u.pathname)
  if (!m) return
  const [, project, job, file] = m
  // Le premier libellé de l'hôte est le groupe racine, absent du chemin du lien.
  const full = `${u.hostname.slice(0, -suffix.length)}/${decodeURIComponent(project)}`
  const path = decodeURIComponent(file).split('/').map(encodeURIComponent).join('/')
  return `${BASE}/api/v4/projects/${encodeURIComponent(full)}/jobs/${job}/artifacts/${path}`
}

/** Vrai si l'adresse vise le GitLab configuré (ou un artefact de ses Pages, converti en appel d'API). */
export function isGitlabUrl(url: string): boolean {
  try {
    const u = new URL(url)
    return gitlabEnabled && (u.origin === GITLAB_ORIGIN || pagesArtifactApi(u) !== undefined)
  } catch { return false }
}

/**
 * Adresse à télécharger et en-têtes à joindre. Un lien « fichier brut » de GitLab (…/-/raw/<ref>/<chemin>) passe par l'API
 * (repository/files/…/raw), qui accepte  le jeton et autorise le CORS (même sans connexion, pour un projet public) ; le jeton n'est joint qu'au GitLab configuré.
 */
export function gitlabRequest(url: string): { url: string; headers: Record<string, string> } {
  if (!isGitlabUrl(url)) return { url, headers: {} }
  const token = gitlabToken()
  const u = new URL(url)
  const artifact = pagesArtifactApi(u)
  if (artifact) return { url: artifact, headers: token ? { Authorization: `Bearer ${token}` } : {} }
  // Lien d'API dont les « %2F » ont été décodés (le paramètre ?url= les décode) : on remet le chemin du projet (et du fichier) en forme.
  const api = /^(.*?\/api\/v4\/projects\/)(.+?)\/((?:repository\/files\/)(.+)\/raw|jobs\/\d+\/artifacts\/.+|repository\/.*|jobs|pipelines.*|merge_requests.*)$/.exec(u.pathname)
  if (api && api[2].includes('/')) {
    const rest = api[4] === undefined ? api[3] : `repository/files/${encodeURIComponent(api[4])}/raw`
    return { url: `${u.origin}${api[1]}${encodeURIComponent(decodeURIComponent(api[2]))}/${rest}${u.search}`, headers: token ? { Authorization: `Bearer ${token}` } : {} }
  }
  const m = /^(.*?)\/([^/].*?)\/-\/(?:raw|blob)\/([^/]+)\/(.+)$/.exec(decodeURIComponent(u.pathname))
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {}
  if (!m) return { url, headers }
  const [, prefix, project, ref, file] = m
  return {
    url: `${u.origin}${prefix}/api/v4/projects/${encodeURIComponent(project)}/repository/files/${encodeURIComponent(file)}/raw?ref=${encodeURIComponent(ref)}`,
    headers,
  }
}

/**
 * Connexion automatique au démarrage : si la connexion est obligatoire, ou si ?url= vise le GitLab configuré, et qu'on n'est
 * pas connecté, redirige vers GitLab. Une seule tentative par onglet tant qu'elle n'a pas abouti (pas de boucle de redirections).
 * Renvoie true si une redirection est en cours.
 */
export async function autoGitlabSignIn(): Promise<boolean> {
  if (!gitlabEnabled || gitlabSignedIn() || sessionStorage.getItem(TRIED)) return false
  const u = new URLSearchParams(location.search).get('url')?.trim()
  if (!gitlabRequired && !(u && isGitlabUrl(u))) return false
  await gitlabSignIn()
  return true
}
