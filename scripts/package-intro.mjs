import { readFile, writeFile, mkdir } from 'node:fs/promises'

// Only embed artwork, fonts and icons referenced by the static introduction.
const source = new URL('../public/intro/index.html', import.meta.url)
const output = new URL('../docs/', import.meta.url)
const mime = { webp: 'image/webp', svg: 'image/svg+xml', woff: 'font/woff', woff2: 'font/woff2' }
const assets = /(['"])((?:\.\.\/)?(?:fonts\/|art\/|proofs\/)?[\w.-]+\.(webp|svg|woff2?))\1/g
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
// Keep the shared SIL Open Font License and credits with the offline subsets.
const license = await readFile(new URL('../fonts/playfair.txt', source), 'utf8')
const credits = [
  'Winter Song is a subset of Noto Serif CJK SC © 2017-2024 Adobe (http://www.adobe.com/).',
  'Winter Sans is a subset of Noto Sans CJK SC © 2014-2021 Adobe (http://www.adobe.com/).',
  'Winter Letter is a subset of Playfair Display.',
  license
].join('\n')
page = page.replace('</body>', () => '<script type="text/plain" id="font-licenses">\n' + credits + '</script>\n</body>')
await mkdir(output, { recursive: true })
await writeFile(new URL('Between-Us.html', output), page)
console.log('docs/Between-Us.html · ' + bundled.size + ' embedded assets')
