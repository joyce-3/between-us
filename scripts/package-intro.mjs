import { readFile, writeFile, mkdir } from 'node:fs/promises'

// Only embed artwork, fonts and icons referenced by the static introduction.
const source = new URL('../public/intro/index.html', import.meta.url)
const output = new URL('../dist/', import.meta.url)
const mime = { webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2' }
const assets = /(['"])((?:\.\.\/)?(?:fonts\/|art\/|proofs\/)?[\w.-]+\.(webp|svg|woff2))\1/g
let page = await readFile(source, 'utf8')
const bundled = new Map()
for (const [, , file, ext] of page.matchAll(assets)) {
  if (bundled.has(file)) continue
  const bytes = await readFile(new URL(file, source))
  bundled.set(file, 'data:' + mime[ext] + ';base64,' + bytes.toString('base64'))
}
page = page
  .replace(assets, (_, quote, file) => quote + bundled.get(file) + quote)
  .replace(/<a id="launch"[^>]*>[^<]*<\/a>/, '')
  .replace(/^if .*?\$\('launch'\).*$/m, '')
if (page.includes('../proofs/') || page.includes('../art/') || page.includes('../fonts/') || page.includes("'launch'")) {
  throw Error('Unresolved studio links or artwork in the offline edition.')
}
await mkdir(output, { recursive: true })
await writeFile(new URL('Between-Us.html', output), page)
console.log('dist/Between-Us.html · ' + bundled.size + ' embedded assets')
