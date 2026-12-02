import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { URL, fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const git = (...args) => execFileSync('git', args, {
  cwd: fileURLToPath(root),
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'ignore'],
}).trim()

let sha = null
let dirty = null
try {
  if (git('rev-parse', '--show-prefix') === '') {
    const commit = git('rev-parse', '--verify', 'HEAD')
    dirty = Boolean(git('status', '--porcelain', '--untracked-files=normal'))
    sha = commit
  }
} catch {
  // A source archive can be built without Git metadata.
}

await writeFile(new URL('dist/version.json', root), JSON.stringify({ sha, dirty }) + '\n')
