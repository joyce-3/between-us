import { hasPhoto, activeDrawing, splitCover } from './artwork'
import { treatment } from './pigments'
import { drawLine, drawPoster, type Scene } from './atelier'
import { Card, piece, motifs } from './model'
export const colors = ['#a43129', '#224b3b', '#373334', '#274966', '#714963']
export const fonts = ['宋体', '黑体', '楷体']
export const heightOf = (c: Card) =>
  c.method === 'scene'
    ? 1600
    : (c.method === 'art' ? piece(c.design).style : motifs[c.styleID - 1])
          .ratio === '5:7'
      ? 1680
      : 1600
const isFullPhoto = (c: Card) =>
  c.method === 'photo' && !!c.photo && c.consent && c.original && c.photoFit
const imgMap = new Map<string, Promise<HTMLImageElement>>()
function loadImage(src: string): Promise<HTMLImageElement> {
  if (imgMap.has(src)) return imgMap.get(src)!
  const result = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => {
      imgMap.delete(src)
      reject(new Error('图片无法打开，请换一张图片再试。'))
    }
    img.src = src
  })
  if (!src.startsWith('data:')) imgMap.set(src, result)
  return result
}
function canvas(w: number, h: number) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  return a
}
export async function getPhoto(file: File) {
  if (file.size > 20 * 1024 * 1024) throw Error('请选择 20 MB 以内的照片。')
  if (!/^image\/(jpeg|png|webp)$/i.test(file.type))
    throw Error('请上传 JPG、PNG 或 WebP 图片。')
  const url = URL.createObjectURL(file)
  try {
    const im = await loadImage(url)
    const ratio = Math.min(1, 1800 / Math.max(im.width, im.height)),
      cn = canvas(
        Math.max(1, Math.round(im.width * ratio)),
        Math.max(1, Math.round(im.height * ratio)),
      )
    const ctx = cn.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, cn.width, cn.height)
    ctx.drawImage(im, 0, 0, cn.width, cn.height)
    return cn.toDataURL('image/jpeg', 0.91)
  } finally {
    imgMap.delete(url)
    URL.revokeObjectURL(url)
  }
}
type CTX = CanvasRenderingContext2D
function draw(
  ctx: CTX,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  pos = 50,
  zoom = 100,
  horizontal = 50,
) {
  const scale = (Math.max(w / img.width, h / img.height) * zoom) / 100,
    sw = w / scale,
    sh = h / scale
  ctx.drawImage(
    img,
    ((img.width - sw) * horizontal) / 100,
    ((img.height - sh) * pos) / 100,
    sw,
    sh,
    x,
    y,
    w,
    h,
  )
}
const serif = '"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif'
const family = [
  serif,
  '"PingFang SC","Microsoft YaHei",sans-serif',
  '"Kaiti SC","KaiTi","STKaiti",' + serif,
]
function lines(ctx: CTX, t: string, max: number) {
  const result: string[] = []
  for (const para of t.split('\n')) {
    let s = ''
    for (const word of Array.from(para)) {
      if (s && ctx.measureText(s + word).width > max) {
        const prev = Array.from(s)
        if (
          prev.length > 1 &&
          (/^[，。！？：；、）】》”’％…,.!?;:)]$/u.test(word) ||
            /^[（【《“‘(]$/u.test(prev.at(-1)!))
        ) {
          s = prev.pop()!
          result.push(prev.join(''))
        } else {
          result.push(s)
          s = ''
        }
      }
      s += word
    }
    result.push(s)
  }
  return result
}
function fit(ctx: CTX, t: string, size: number, font: string, max: number) {
  do {
    ctx.font = size + 'px ' + font
    size--
  } while (size > 20 && ctx.measureText(t).width > max)
}
function stylise(pic: HTMLCanvasElement, style: number) {
  const ctx = pic.getContext('2d', { willReadFrequently: true })!
  const w = pic.width,
    h = pic.height
  if (style === 9) {
    const copy = canvas(w, h)
    copy.getContext('2d')!.drawImage(pic, 0, 0)
    for (let i = 0; i < 12; i++) {
      let x = (i * 117) % w,
        y = (i * 93) % h
      ctx.drawImage(
        copy,
        x,
        y,
        w * 0.27,
        h * 0.48,
        x + Math.sin(i * 49) * 0.055 * w,
        y + Math.cos(i * 8) * 0.05 * h,
        w * 0.27,
        h * 0.48,
      )
    }
    return
  }
  if (style === 7) {
    ctx.globalAlpha = 0.065
    for (let i = 1; i <= 18; i++) ctx.drawImage(pic, i * 1.3, -i * 0.6)
    ctx.globalAlpha = 1
    return
  }
  if (style === 2) return
  const data = ctx.getImageData(0, 0, w, h),
    v = data.data,
    old = new Uint8ClampedArray(v)
  for (let j = 0; j < v.length; j += 4) {
    const delta =
      Math.abs((old[j + 4] ?? old[j]) - old[j]) +
      Math.abs((old[j + w * 4] ?? old[j]) - old[j])
    if (style === 5) {
      let l = Math.min(1, delta / 68)
      v[j] = 10 + l * 180
      v[j + 1] = 30 + l * 205
      v[j + 2] = 63 + l * 190
      continue
    }
    for (let k = 0; k < 3; k++) {
      const n = v[j + k],
        q = style === 10 ? 72 : style === 4 ? 64 : style === 6 ? 48 : 35
      let color = Math.round(n / q) * q
      if (style === 8)
        color = color * 0.75 + [65, 58, 46][k] + Math.sin(j * 867.12) * 9
      if (style === 3)
        color = 0.54 * n + 0.26 * color + 50 - 15 * (delta > 65 ? 1 : 0)
      if (style === 1 && delta > 65) color = [213, 161, 73][k]
      if (style === 6 && delta > 35) color *= 0.87
      v[j + k] = color
    }
  }
  ctx.putImageData(data, 0, 0)
}
function photo(ctx: CTX, im: HTMLImageElement, c: Card, h: number) {
  const st = c.styleID,
    dual = st > 5,
    radius = st === 1
  const y = dual ? h / 2 : 0,
    ht = dual ? h / 2 : h
  if (dual) draw(ctx, im, 0, 0, 1200, ht, c.focus, c.scale, c.photoX)
  const wash = st === 3 && c.printVersion >= 2
  const pic = canvas(
    900,
    radius
      ? 900
      : wash
        ? Math.round(
            Math.min(1150, Math.max(470, (900 * im.height) / im.width)),
          )
        : ht * 0.75,
  )
  draw(
    pic.getContext('2d', { willReadFrequently: true })!,
    im,
    0,
    0,
    pic.width,
    pic.height,
    c.focus,
    c.scale,
    c.photoX,
  )
  if (c.printVersion < 2 || !treatment(pic, st)) stylise(pic, st)
  ctx.save()
  if (radius) {
    ctx.fillStyle = '#faf1dc'
    ctx.fillRect(0, 0, 1200, h)
    ctx.beginPath()
    ctx.arc(600, 715, 491, 0, Math.PI * 2)
    ctx.strokeStyle = '#b58b4a'
    ctx.lineWidth = 28
    ctx.stroke()
    ctx.clip()
    ctx.drawImage(pic, 95, 210, 1010, 1010)
  } else if (wash) {
    ctx.fillStyle = '#fffaef'
    ctx.fillRect(0, 0, 1200, h)
    const height = (pic.height * 4) / 3
    ctx.drawImage(pic, 0, Math.max(0, (h - height) * 0.39), 1200, height)
  } else if (st === 2 || st === 10 || st === 9) {
    ctx.fillStyle = '#fcf6ea'
    ctx.fillRect(0, y, 1200, ht)
    ctx.translate(600, y + ht * 0.45)
    ctx.rotate(st === 2 ? -0.04 : 0)
    ctx.shadowColor = '#38201d32'
    ctx.shadowBlur = 19
    ctx.shadowOffsetY = 10
    ctx.drawImage(pic, -444, -ht * 0.37, 888, ht * 0.74)
  } else {
    ctx.drawImage(pic, 0, y, 1200, ht)
  }
  ctx.restore()
}
// Reuse the last background when switching sides, re-lettering and exporting.
let lastPoster: { key: string; el: HTMLCanvasElement } | undefined
function poster(s: Scene) {
  const key = JSON.stringify(s)
  if (lastPoster?.key !== key) {
    const el = canvas(1200, 1600)
    drawPoster(el.getContext('2d')!, s)
    lastPoster = { key, el }
  }
  return lastPoster.el
}
// Cache the unlettered layer only. Re-rendering a title, a stroke or an
// inner page never re-applies a filter. Share pending work across previews.
type Layer = {
  src: string
  art: string
  params: string
  result: Promise<HTMLCanvasElement>
}
let recent: Layer[] = []
export function releasePhotos() {
  recent = []
}
export function photoLayer(c: Card) {
  if (!hasPhoto(c)) throw Error('请先允许使用这张照片。')
  const art = activeDrawing(c)
  const params = JSON.stringify([
    c.printVersion,
    c.styleID,
    c.original,
    c.photoX,
    c.focus,
    c.scale,
    c.photoFit,
    c.original && c.photoFit && !!(c.title || c.sub) ? c.place : -1,
  ])
  const hit = recent.find(
    (f) => f.src === c.photo && f.art === art && f.params === params,
  )
  if (hit) return hit.result
  const result = buildLayer(c, art)
  recent = [{ src: c.photo, art, params, result }, ...recent.slice(0, 1)]
  result.catch(() => {
    recent = recent.filter((f) => f.result !== result)
  })
  return result
}
async function buildLayer(c: Card, art: string) {
  const h = heightOf(c)
  const cn = canvas(1200, h),
    g = cn.getContext('2d')!
  if (art) {
    const dual = splitCover(c.styleID)
    const illustration = await loadImage(art)
    if (dual)
      draw(
        g,
        await loadImage(c.photo),
        0,
        0,
        1200,
        800,
        c.focus,
        c.scale,
        c.photoX,
      )
    draw(g, illustration, 0, dual ? 800 : 0, 1200, dual ? 800 : h)
  } else {
    const im = await loadImage(c.photo)
    if (!c.original) photo(g, im, c, h)
    else if (c.photoFit) {
      g.fillStyle = '#fff7e9'
      g.fillRect(0, 0, 1200, h)
      const factor = Math.min(
        1140 / im.width,
        (h - (c.title || c.sub ? 352 : 60)) / im.height,
      )
      const w = im.width * factor,
        ht = im.height * factor
      g.drawImage(
        im,
        (1200 - w) / 2,
        (h - ht) / 2 +
          (c.title || c.sub
            ? c.place === 1
              ? 145
              : c.place === 0
                ? -145
                : 0
            : 0),
        w,
        ht,
      )
    } else draw(g, im, 0, 0, 1200, h, c.focus, c.scale, c.photoX)
  }
  return cn
}

// Export the single needed reference. No caption, private text or freehand ink.
export async function referencePhoto(c: Card) {
  if (!hasPhoto(c)) throw Error('请先确认使用照片。')
  const im = await loadImage(c.photo)
  const dual = splitCover(c.styleID)
  const ratio = Math.min(1, 1152 / Math.max(im.width, im.height))
  const cn = dual
    ? canvas(1152, 768)
    : canvas(
        Math.max(1, Math.round(im.width * ratio)),
        Math.max(1, Math.round(im.height * ratio)),
      )
  const g = cn.getContext('2d')!
  if (dual) draw(g, im, 0, 0, 1152, 768, c.focus, c.scale, c.photoX)
  else g.drawImage(im, 0, 0, cn.width, cn.height)
  return new Promise<Blob>((resolve, reject) =>
    cn.toBlob(
      (b) => (b ? resolve(b) : reject(Error('参考图导出失败，请重试。'))),
      'image/jpeg',
      0.9,
    ),
  )
}
export async function paint(
  c: Card,
  inside: boolean,
): Promise<HTMLCanvasElement> {
  await Promise.all([
    document.fonts.load('42px ScriptHand'),
    document.fonts.load('700 42px BookDisplay'),
  ])
  const h = heightOf(c),
    el = canvas(1200, h)
  const g = el.getContext('2d')!,
    ink = colors[c.palette],
    f = family[c.font]
  if (!inside) {
    if (c.method === 'scene') g.drawImage(poster(c.recipe), 0, 0)
    else {
      if (hasPhoto(c)) g.drawImage(await photoLayer(c), 0, 0)
      else {
        const src =
          c.method === 'custom' && c.generated
            ? c.generated
            : piece(c.design).url
        draw(g, await loadImage(src), 0, 0, 1200, h)
      }
    }
    for (const stroke of c.strokes || []) drawLine(g, stroke, 1200, h)
    if (c.title || c.sub) {
      const top = c.place === 1,
        middle = c.place === 2,
        cy = top
          ? 180
          : middle
            ? h / 2
            : c.method === 'scene'
              ? h - 148
              : h - 180
      const light =
        (c.method === 'art' && [5, 6, 11, 12, 16].includes(c.design)) ||
        (hasPhoto(c) && !c.original && c.styleID === 5)
      const fade = g.createLinearGradient(
        0,
        middle ? cy - 310 : top ? 0 : h,
        0,
        middle ? cy + 310 : top ? 490 : h - 490,
      )
      const bg = light ? '18,38,48' : '255,249,235'
      fade.addColorStop(0, 'rgba(' + bg + ',' + (middle ? 0 : 0.98) + ')')
      fade.addColorStop(0.38, 'rgba(' + bg + ',.88)')
      if (middle) fade.addColorStop(0.62, 'rgba(' + bg + ',.88)')
      fade.addColorStop(1, 'rgba(' + bg + ',0)')
      if (
        (c.method !== 'scene' || c.place !== 0) &&
        !(isFullPhoto(c) && !middle)
      ) {
        g.fillStyle = fade
        g.fillRect(0, 0, 1200, h)
      }
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = light ? '#fff5dc' : ink
      const latin = /^[\x20-\x7E’]+$/.test(c.title)
      fit(
        g,
        c.title,
        latin ? 111 : 79,
        latin
          ? c.font === 0
            ? 'ScriptHand'
            : c.font === 1
              ? 'BookDisplay'
              : f
          : f,
        1030,
      )
      g.fillText(c.title, 600, cy - (c.sub ? 25 : 0), 1040)
      if (c.sub) {
        fit(g, c.sub, 39, f, 1000)
        g.fillText(c.sub, 600, cy + (c.title ? 72 : 0), 1000)
      }
    }
    return el
  }
  g.fillStyle = '#fffaf0'
  g.fillRect(0, 0, 1200, h)
  g.strokeStyle = ink + '65'
  g.lineWidth = 2
  g.strokeRect(46, 46, 1108, h - 92)
  g.strokeStyle = ink + '46'
  g.beginPath()
  g.moveTo(120, 250)
  g.lineTo(1080, 250)
  g.stroke()
  g.fillStyle = ink
  g.font = '54px ScriptHand'
  g.fillText('Dear', 126, 186)
  fit(g, c.to, 54, f, 596)
  g.fillText(c.to, 248, 187, 596)
  g.save()
  g.translate(979, 164)
  g.rotate(0.15)
  const mini = await paint({ ...c, title: '', sub: '' }, false)
  g.drawImage(mini, -62, -79, 124, 158)
  g.strokeStyle = '#fffcf4'
  g.lineWidth = 8
  g.setLineDash([6, 6])
  g.strokeRect(-62, -79, 124, 158)
  g.restore()
  let size = 54,
    lst: string[] = []
  while (size >= 24) {
    g.font = size + 'px ' + f
    lst = lines(g, c.body, 936)
    if (lst.length * size * 1.7 <= h - 580) break
    size -= 1
  }
  if (size < 24) throw Error('内页空间不足，请减少空行或缩短正文。')
  g.fillStyle = '#343329'
  g.textAlign = 'left'
  g.textBaseline = 'top'
  lst.forEach((s, i) => g.fillText(s, 132, 335 + i * size * 1.7))
  g.fillStyle = ink
  g.textAlign = 'right'
  g.textBaseline = 'alphabetic'
  fit(g, c.from, 55, /^[\x20-\x7e]+$/.test(c.from) ? 'ScriptHand' : f, 780)
  g.fillText(c.from, 1055, h - 165, 780)
  g.translate(162, h - 175)
  g.beginPath()
  g.moveTo(0, 24)
  g.bezierCurveTo(-48, -6, -9, -33, 0, -10)
  g.bezierCurveTo(12, -35, 46, -7, 0, 24)
  g.fill()
  return el
}
function toBlob(cn: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) =>
    cn.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('导出失败，请重试。'))),
      'image/png',
    ),
  )
}
export async function exportArt(c: Card, kind: string) {
  if (kind === 'front') return toBlob(await paint(c, false))
  const inside = await paint(c, true)
  if (kind === 'inner') return toBlob(inside)
  const cover = await paint(c, false),
    h = inside.height
  if (kind === 'print') {
    const sheet = canvas(3508, 2480),
      g = sheet.getContext('2d')!
    g.fillStyle = '#fff'
    g.fillRect(0, 0, sheet.width, sheet.height)
    const H = 1748,
      W = Math.round((H * 1200) / h),
      x = 1754 - W,
      y = 366
    g.drawImage(cover, x, y, W, H)
    g.drawImage(inside, 1754, y, W, H)
    g.strokeStyle = '#888'
    g.lineWidth = 2
    g.setLineDash([9, 9])
    g.strokeRect(x, y, W * 2, H)
    g.beginPath()
    g.moveTo(1754, y - 30)
    g.lineTo(1754, y + H + 30)
    g.stroke()
    return toBlob(sheet)
  }
  const cn = canvas(1200, 2 * h),
    g = cn.getContext('2d')!
  g.drawImage(cover, 0, 0)
  g.drawImage(inside, 0, h)
  return toBlob(cn)
}
