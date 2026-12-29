// Deterministic photo treatments for the local path. No inference, remote calls
// or random changes between preview, export and print.
type Ctx = CanvasRenderingContext2D
const limit = (value: number) => Math.min(1, Math.max(0, value))
function randomGenerator() {
  let seed = 81737
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
function surface(w: number, h: number) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  return el
}
function softened(pic: HTMLCanvasElement, w: number, h: number) {
  const small = surface(w, h)
  const g = small.getContext('2d', { willReadFrequently: true })!
  g.drawImage(pic, 0, 0, w, h)
  return small
}
function grain(target: Ctx, w: number, h: number, depth: number) {
  const next = randomGenerator()
  const img = target.getImageData(0, 0, w, h)
  const a = img.data
  for (let i = 0; i < a.length; i += 4) {
    const delta = (next() + next() - 1) * depth
    for (let k = 0; k < 3; k++) a[i + k] += delta
  }
  target.putImageData(img, 0, 0)
}
function wash(pic: HTMLCanvasElement, ctx: Ctx, w: number, h: number) {
  const source = ctx.getImageData(0, 0, w, h)
  const data = source.data,
    next = randomGenerator()
  const level = (scale: number) => {
    const s = softened(
      pic,
      Math.max(1, Math.round(w / scale)),
      Math.max(1, Math.round(h / scale)),
    )
    const large = softened(s, w, h)
    return large.getContext('2d')!.getImageData(0, 0, w, h).data
  }
  const fine = level(3),
    coarse = level(13)
  const paper = [255, 250, 239]
  // Rough paper edge follows the wet pigment in three scales.
  for (let y = 0; y < h; y++) {
    const dy =
      6 * Math.sin(y * 0.043) +
      3 * Math.sin(y * 0.13) +
      10 * Math.sin(y * 0.017)
    for (let x = 0; x < w; x++) {
      const index = 4 * (y * w + x)
      const rand = next() - 0.5
      const ox = Math.min(
        w - 1,
        Math.max(
          0,
          x +
            Math.round(2.1 * rand + 1.5 * Math.sin(y / 9) + Math.sin(x * 0.33)),
        ),
      )
      const oy = Math.min(
        h - 1,
        Math.max(
          0,
          y + Math.round((next() - 0.5) * 2.2 + 1.15 * Math.sin(x * 0.069)),
        ),
      )
      const j = (oy * w + ox) * 4
      const edge = Math.min(x, w - 1 - x, y, h - 1 - y)
      const d =
        edge + dy + 8 * Math.sin(x * 0.04) + 5 * Math.sin(x * 0.17) + rand * 15
      const wet = limit((d - 9) / 20) * 0.54 + limit((d - 24) / 45) * 0.46
      const pigment = limit(edge / 10) * wet
      const luma = fine[j] * 0.3 + fine[j + 1] * 0.6 + fine[j + 2] * 0.1
      const stroke = Math.min(23, Math.abs(fine[j + 1] - coarse[j + 1]) * 0.27)
      const fiber = 8 * (rand + next() - 0.5) + 2 * Math.sin(y * 1.7 + x * 0.3)
      for (let k = 0; k < 3; k++) {
        const tone =
          data[index + k] * 0.24 + fine[j + k] * 0.62 + coarse[j + k] * 0.14
        const color =
          tone +
          (tone - luma) * 0.21 -
          stroke +
          4 * Math.sin(coarse[j + k] * 0.24)
        data[index + k] = paper[k] + (color - paper[k]) * pigment * 0.88 + fiber
      }
    }
  }
  ctx.putImageData(source, 0, 0)
}
function geometry(
  pic: HTMLCanvasElement,
  g: Ctx,
  w: number,
  h: number,
  mesh: boolean,
) {
  const columns = mesh ? 38 : 15,
    rows = Math.round((columns * h) / w)
  const cells = softened(pic, columns + 1, rows + 1)
    .getContext('2d')!
    .getImageData(0, 0, columns + 1, rows + 1).data
  const next = randomGenerator()
  g.fillStyle = mesh ? '#061734' : '#fff7e8'
  g.fillRect(0, 0, w, h)
  const points = Array.from({ length: (rows + 1) * (columns + 1) }, (_, i) => {
    const x = i % (columns + 1),
      y = Math.floor(i / (columns + 1))
    const rgb = [cells[4 * i], cells[4 * i + 1], cells[4 * i + 2]]
    const strength = (rgb[0] * 0.3 + rgb[1] * 0.6 + rgb[2] * 0.1) / 255
    return {
      x:
        ((x + (x === 0 || x === columns ? 0 : (next() - 0.5) * 0.72)) * w) /
        columns,
      y:
        ((y +
          (y === 0 || y === rows
            ? 0
            : (next() - 0.5) * 0.55 - (strength - 0.5) * 0.46)) *
          h) /
        rows,
      rgb,
      strength,
    }
  })
  type Point = (typeof points)[number]
  function triangle(a: Point, b: Point, c: Point) {
    g.beginPath()
    g.moveTo(a.x, a.y)
    g.lineTo(b.x, b.y)
    g.lineTo(c.x, c.y)
    g.closePath()
    if (mesh) {
      const contrast =
        Math.abs(a.strength - b.strength) + Math.abs(b.strength - c.strength)
      const value = Math.min(0.88, 0.04 + 0.75 * contrast + (0.15 * a.y) / h)
      g.strokeStyle = 'rgba(117,220,255,' + value + ')'
      g.lineWidth = 0.68 + (0.8 * a.y) / h
      g.stroke()
    } else {
      const colors = a.rgb.map((v, k) =>
        Math.round(((v * 4 + b.rgb[k] + c.rgb[k]) / 6) * 0.94 + 7),
      )
      g.fillStyle = g.strokeStyle = 'rgb(' + colors.join(',') + ')'
      g.lineWidth = 1.1
      g.fill()
      g.stroke()
    }
  }
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < columns; x++) {
      const i = y * (columns + 1) + x
      const a = points[i],
        b = points[i + 1],
        c = points[i + columns + 1],
        d = points[i + columns + 2]
      if (next() > 0.5) {
        triangle(a, b, c)
        triangle(d, b, c)
      } else {
        triangle(b, a, d)
        triangle(c, a, d)
      }
    }
  if (!mesh) grain(g, w, h, 8)
}
function slices(pic: HTMLCanvasElement, g: Ctx, w: number, h: number) {
  const cp = softened(pic, w, h)
  const next = randomGenerator()
  g.fillStyle = '#fff7e7'
  g.fillRect(0, 0, w, h)
  let y = 0
  while (y < h) {
    const depth = Math.min(h - y, Math.round((0.03 + next() * 0.16) * h))
    const dx = Math.round(w * (next() - 0.5) * 0.145)
    const x = Math.round(w * next() * 0.088 + Math.max(0, -dx))
    const size = w - x - Math.round(w * next() * 0.09 + Math.max(0, dx))
    g.drawImage(cp, x, y, size, depth, x + dx, y, size, Math.max(1, depth - 1))
    y += depth
  }
  g.fillStyle = '#b1342b'
  g.fillRect(0.095 * w, 0, 1.8, h * 0.34)
  g.fillRect(0.72 * w, h * 0.84, 0.28 * w, 1.8)
}
export function treatment(pic: HTMLCanvasElement, style: number) {
  const g = pic.getContext('2d', { willReadFrequently: true })!,
    w = pic.width,
    h = pic.height
  if (style === 3) {
    wash(pic, g, w, h)
    return true
  }
  if (style === 9) {
    slices(pic, g, w, h)
    return true
  }
  if (style === 4) {
    geometry(pic, g, w, h, false)
    return true
  }
  if (style === 5) {
    const src = g.getImageData(0, 0, w, h)
    geometry(pic, g, w, h, true)
    const target = g.getImageData(0, 0, w, h)
    const a = src.data,
      b = target.data
    for (let j = 0; j < b.length - 4 * w; j += 4) {
      const edge = limit(
        (Math.abs(a[j + 4] - a[j]) +
          Math.abs(a[j + w * 4] - a[j]) +
          Math.abs(a[j + 1] - a[j + 5])) /
          95,
      )
      b[j] += 150 * edge
      b[j + 1] += 194 * edge
      b[j + 2] += 205 * edge
    }
    g.putImageData(target, 0, 0)
    return true
  }
  if (style === 7) {
    const cp = softened(pic, w, h)
    for (let i = 1; i <= 24; i++) {
      g.globalAlpha = 0.045
      g.drawImage(cp, i * 2.5, -i * 1.45)
    }
    g.globalAlpha = 1
    const next = randomGenerator()
    for (let i = 0; i < 42; i++) {
      g.fillStyle = 'rgba(255,238,185,' + next() * 0.17 + ')'
      g.beginPath()
      g.arc(next() * w, next() * h, next() * 16 + 1, 0, Math.PI * 2)
      g.fill()
    }
    grain(g, w, h, 12)
    return true
  }
  if ([1, 6, 8, 10].includes(style)) {
    const cp = softened(pic, Math.round(w / 5), Math.round(h / 5))
    g.drawImage(cp, 0, 0, w, h)
    const im = g.getImageData(0, 0, w, h)
    const a = im.data,
      orig = new Uint8ClampedArray(a)
    const next = randomGenerator()
    const q = style === 10 ? 64 : style === 8 ? 42 : style === 6 ? 47 : 31
    const quant = (j: number) => Math.round(orig[j] / q) * q
    for (let i = 0; i < a.length; i += 4) {
      const rough = next() - 0.5
      const delta =
        Math.abs(orig[i] - orig[i + 4]) + Math.abs(orig[i] - orig[i + w * 4])
      const shade =
        i >= w * 16 + 8 ? Math.abs(quant(i) - quant(i - w * 16 - 8)) : 0
      for (let k = 0; k < 3; k++) {
        let value = quant(i + k)
        if (style === 1)
          value = delta > 18 ? [224, 175, 83][k] : value * 0.92 + 5
        if (style === 6)
          value = value * 0.92 + 19 - Math.min(33, shade * 0.38) + rough * 14
        if (style === 8) value = value * 0.77 + [58, 49, 36][k] + rough * 34
        if (style === 10)
          value = value * 0.84 + 34 + rough * 28 + (rough > 0.47 ? 90 : 0)
        a[i + k] = value
      }
    }
    g.putImageData(im, 0, 0)
    return true
  }
  return false
}
