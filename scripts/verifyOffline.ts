import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'

import { tools } from '../shared/tools.ts'

const directory = '.cloudflare/output/v1/workers/default/assets/offline'
const files = (await readdir(directory)).filter((file) => file.endsWith('.html'))
assert.deepEqual(files.toSorted(), tools.map(({ id }) => `${id}.html`).toSorted())

const license = await readFile('LICENSE', 'utf8')
for (const { id, name } of tools) {
  const path = `${directory}/${id}.html`
  const file = await readFile(path, 'utf8')
  assert.ok(file.includes(`<title>${name} · 心理课工具箱</title>`))
  assert.equal(file.match(/<\/script>/gi)?.length, 1)
  const notices = file.match(/<template id="licenses">([\s\S]*?)<\/template>/)?.[1] ?? ''
  assert.ok(
    notices
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&amp;', '&')
      .includes(license),
  )
  assert.ok(notices.includes('SIL OPEN FONT LICENSE') && notices.includes('Lucide React'))
  assert.doesNotMatch(file, /\.jsxDEV\b|\/Users\/|localhost:\d+/)
  assert.doesNotMatch(file, /<(?:script|img|iframe|source|link)\b[^>]*(?:src|href)\s*=/i)
  const css = file.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? ''
  assert.match(css, /data:font\/woff2;base64,/)
  for (const url of css.matchAll(/url\(\s*["']?([^'")]+)/g)) assert.ok(url[1].startsWith('data:'))
  if (id !== 'occupation') assert.ok(!file.includes('工程心理学家'))
  if (id !== 'values') assert.ok(!file.includes('审美主义'))
  console.log(`✓ ${name} (${Math.ceil(Buffer.byteLength(file) / 1024)} KiB)`)
}
