const BADGES = [
  ['Created', 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300', 'new in the deployment'],
  ['Modified', 'bg-primary/15 text-orange-700 border-primary/40 dark:text-primary', 'exists and will be updated'],
  ['Deleted', 'bg-red-500/15 text-red-700 border-red-500/30 dark:text-red-300', 'will be removed'],
  ['Unchanged', 'bg-muted text-muted-foreground border-border', 'no difference, or ignored by the what-if'],
] as const

const CODE = 'rounded bg-muted px-1 py-0.5 text-xs'

/** Vue d'aide (#/help) : fonctionnement du site, lecture d'une ressource, barre d'outils et chargement par lien (?url=). */
export function Help() {
  return (
    <article className="max-w-3xl space-y-4 text-sm">
      <h2 className="text-lg font-semibold">Help</h2>
      <p>
        DiffSky shows the <em>before → after</em> of an Azure deployment, read from the JSON of{' '}
        <code className="rounded bg-muted px-1 py-0.5 text-xs">az deployment group what-if -o json</code>. Sensitive values are masked.
      </p>
      <p className="text-muted-foreground">
        A <strong className="text-foreground">Terraform plan</strong> is read too, from{' '}
        <code className="rounded bg-muted px-1 py-0.5 text-xs">terraform show -json plan.tfplan</code> (or{' '}
        <code className="rounded bg-muted px-1 py-0.5 text-xs">terragrunt show -json</code>): the Terraform address is shown under the resource name,
        sensitive attributes appear as <em>(sensitive)</em>, values not yet known as <em>(known after apply)</em>, and a resource that is destroyed
        then recreated is Modified with a <em>(replacement)</em> row.
      </p>
      <section className="space-y-1">
        <h3 className="font-semibold">Views (menu ☰ at the top left)</h3>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          <li><strong className="text-foreground">Preview</strong>: one table row per resource, changed resources first.</li>
          <li><strong className="text-foreground">Raw</strong>: the full JSON of the report.</li>
          <li><strong className="text-foreground">Upload</strong>: load a what-if by pasting it, uploading a file or giving a link.</li>
              <li><strong className="text-foreground">Help</strong>: this page.</li>
        </ul>
      </section>
      <section className="space-y-1">
        <h3 className="font-semibold">Reading a resource</h3>
        <p className="text-muted-foreground">
          Expand a row to see a table of the properties, environment variables and secrets that differ, with their value before and after.
          The badge on the row is the change of the <em>resource</em>; the Type column is the change of each <em>property</em>. A modified resource can
          therefore contain only created properties (a new tag, for example).
        </p>
        <ul className="space-y-1.5 pt-1">
          {BADGES.map(([label, cls, text]) => (
            <li key={label} className="flex items-center gap-2">
              <span className={`w-20 rounded border px-1.5 py-0.5 text-center text-xs ${cls}`}>{label}</span>
              <span className="text-muted-foreground">{text}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="space-y-1">
        <h3 className="font-semibold">Toolbar</h3>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          <li><strong className="text-foreground">Filter</strong> (search box in the top bar, shortcut <kbd className="rounded border px-1 text-xs">/</kbd>, <kbd className="rounded border px-1 text-xs">Esc</kbd> to clear): searches resource names and types, property names and values.</li>
          <li><strong className="text-foreground">Modified / Created / Deleted</strong>: show only these resources; they can be combined.</li>
          <li><strong className="text-foreground">Hide unchanged properties</strong>: show or hide the rows that did not change.</li>
          <li><strong className="text-foreground">Expand all / Collapse all</strong>: acts on the resources currently shown.</li>
          <li><strong className="text-foreground">Reset</strong>: clears the filter and the type buttons.</li>
        </ul>
      </section>
      <section className="space-y-1">
        <h3 className="font-semibold">Open a report from a link</h3>
        <p className="text-muted-foreground">
          Add a <code className={CODE}>url</code> parameter to the address of the site and the file is downloaded and displayed on load:
        </p>
        <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs">{`${location.origin}${location.pathname}?url=https://example.com/plan.json`}</pre>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          <li>The file is a what-if (<code className={CODE}>az deployment group what-if -o json</code>) or a Terraform plan (<code className={CODE}>terraform show -json</code>).</li>
          <li>The server hosting the file must allow CORS: a raw GitHub file, a Gist or a public blob works, a private or authenticated URL does not (except on the GitLab this site is configured for: use <em>Sign in with GitLab</em> in the menu, then the link, including a GitLab raw-file link, is fetched with your access).</li>
          <li>If the link cannot be loaded, the error is shown with a link to the Upload view.</li>
          <li>Encode the link if it has its own parameters (<code className={CODE}>?url=https%3A%2F%2F…</code>).</li>
        </ul>
      </section>
    </article>
  )
}
