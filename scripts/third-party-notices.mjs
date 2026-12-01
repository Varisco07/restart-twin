import { readdir, readFile, writeFile } from 'node:fs/promises'
import { URL } from 'node:url'

const root = new URL('../', import.meta.url)
const { packages } = JSON.parse(await readFile(new URL('package-lock.json', root), 'utf8'))
const notices = []

for (const [path, metadata] of Object.entries(packages)) {
  if (!path || metadata.dev || path.includes('/@types/')) continue
  const directory = new URL(`${path}/`, root)
  const name = path.split('node_modules/').at(-1)
  const files = (await readdir(directory)).filter(file => /^(license|licence|notice|copying|feel-free)(?:[._-]|$)/i.test(file)).sort()
  if (!files.length) throw new Error(`Avviso di licenza mancante per ${name}.`)
  for (const file of files) {
    const body = await readFile(new URL(file, directory), 'utf8')
    notices.push(`${name}@${metadata.version} — ${file}\n\n${body.trim()}`)
  }
}

await writeFile(new URL('public/assets/third-party-notices.txt', root), [
  'Restart Twin — Avvisi delle dipendenze di produzione (incluse quelle opzionali)',
  ...notices,
].join('\n\n----------------------------------------------------------------\n\n') + '\n')
