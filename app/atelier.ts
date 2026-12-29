// The scene is a recipe. Text, personal photos and pen strokes stay in separate layers.
export const lands = ['雪松小屋', '海边', '城市', '花田', '列车', '群山']
export const props = [
  '留空',
  '两碗馄饨',
  '咖啡',
  '蛋糕',
  '猫咪',
  '花束',
  '信封',
]
export const skies = ['晴空', '星光', '雪花', '烟火', '花瓣']
export const inks = [
  {
    name: '夜蓝',
    hues: [
      '#142846',
      '#285277',
      '#ffb092',
      '#996582',
      '#4c6680',
      '#21445c',
      '#112940',
      '#e84d39',
      '#ffd083',
      '#fff0ce',
    ],
  },
  {
    name: '杏桃',
    hues: [
      '#e98575',
      '#ffb489',
      '#fce5bd',
      '#d67a63',
      '#7e8e8a',
      '#326367',
      '#173d48',
      '#dc382d',
      '#ffc258',
      '#fff6db',
    ],
  },
  {
    name: '湖绿',
    hues: [
      '#287f83',
      '#81b9a5',
      '#ffe5ac',
      '#8ca782',
      '#547f62',
      '#205651',
      '#153833',
      '#ef5c3f',
      '#ffcb77',
      '#fff9d8',
    ],
  },
  {
    name: '莓果',
    hues: [
      '#771e41',
      '#cd4050',
      '#ffa275',
      '#aa3246',
      '#984a55',
      '#6d2541',
      '#3b1c32',
      '#ef5d4b',
      '#ffca65',
      '#ffefcb',
    ],
  },
  {
    name: '藤紫',
    hues: [
      '#514788',
      '#ac89be',
      '#f9c6bc',
      '#ac708f',
      '#6b5882',
      '#41375f',
      '#262040',
      '#ef7268',
      '#ffbe76',
      '#fff3dc',
    ],
  },
]
export type Scene = {
  land: number
  sky: number
  prop: number
  ink: number
  seed: number
  shift: number
  scale: number
}
export type Stroke = { color: string; size: number; path: number[][] }
export const blankScene = (): Scene => ({
  land: 0,
  sky: 2,
  prop: 0,
  ink: 0,
  seed: 17,
  shift: 50,
  scale: 100,
})
export const sceneName = (s: Scene) =>
  [lands[s.land], skies[s.sky], s.prop ? props[s.prop] : '', inks[s.ink].name]
    .filter(Boolean)
    .join(' · ')
function seedFrom(text: string) {
  let h = 5381
  for (const ch of text) h = (Math.imul(h, 33) + ch.charCodeAt(0)) >>> 0
  return h
}
export function matchScene(s: string, occasion: string) {
  let hits = 0
  const find = (keys: RegExp[], fallback: number) => {
    const i = keys.findIndex((x) => x.test(s))
    if (i >= 0) hits++
    return i < 0 ? fallback : i
  }
  const is = (o: string) => occasion === o
  const land = find(
    [
      /木屋|小屋|松林|森林/,
      /海[风浪边岛岸湾滩鸥面水]|大海|沙滩|看海|帆船|灯塔|beach|ocean/i,
      /城市|街道|高楼|街头|天台|校园|大学|宿舍|学校|下楼|馄饨|北京|上海|纽约|咖啡馆|city/i,
      /花田|花海|草地|公园|花园|郁金香|玫瑰|春天|樱花|garden/i,
      /火车|列车|高铁|车站|铁轨|铁路|地铁|train/i,
      /山顶|爬山|雪山|群山|徒步|山谷|山脉|露营|mountain/i,
    ],
    is('圣诞') ? 0 : is('新年') ? 2 : is('生日') || is('感谢') ? 3 : 1,
  )
  const sky = find(
    [
      /晴空|晴朗|晴天|蓝天|阳光|日落|夕阳|晚霞|sunset/i,
      /星[辰空星光]|夜[空景晚]|月亮|月光|流星|starry/i,
      /雪|寒冬|冬天|snow/i,
      /烟花|烟火|焰火|跨年|fireworks/i,
      /花瓣|落花|樱花/,
    ],
    s.trim()
      ? land === 0
        ? 2
        : land === 2
          ? 1
          : 0
      : is('新年')
        ? 3
        : is('圣诞')
          ? 2
          : is('生日')
            ? 4
            : 0,
  )
  const prop = find(
    [
      /留空|无装饰/,
      /馄饨|云吞|饺子|抄手|wonton/i,
      /咖啡|热茶|拿铁|美式|热巧|奶茶|coffee|latte/i,
      /生日蛋糕|蛋糕|蜡烛|cake/i,
      /小猫|猫咪|猫猫|橘猫|猫儿|猫|kitten|cat\b/i,
      /鲜花|花束|送花|玫瑰|郁金香|bouquet/i,
      /信封|信件|写信|情书|明信片|来信/,
    ],
    is('生日') ? 3 : is('感谢') ? 5 : 0,
  )
  const ink = find(
    [
      /夜蓝|深蓝|蓝色/,
      /杏桃|粉色|橘色|日落|夕阳|晚霞/,
      /湖绿|绿色|青色/,
      /莓果|红色/,
      /藤紫|紫色/,
    ],
    sky === 1 || sky === 2 || sky === 3 ? 0 : land === 3 ? 2 : 1,
  )
  return {
    hits,
    scene: {
      land,
      sky,
      prop,
      ink,
      seed: seedFrom(s.trim() || occasion),
      shift: 50,
      scale: 100,
    },
  }
}
export function composeScene(s: string, occasion: string): Scene {
  return matchScene(s, occasion).scene
}
export function storyRecipe(c: {
  kind: string
  story: string
  approved: string[]
  occasion: string
}) {
  return composeScene(
    c.kind === 'letter' ? c.story : c.approved.join(' '),
    c.occasion,
  )
}
type CTX = CanvasRenderingContext2D
function randomStream(value: number) {
  let state = value >>> 0
  return () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
}
let grain: HTMLCanvasElement | undefined
function addPaper(g: CTX) {
  if (!grain) {
    grain = document.createElement('canvas')
    grain.width = grain.height = 320
    const q = grain.getContext('2d')!,
      bytes = q.createImageData(320, 320),
      r = randomStream(27)
    for (let k = 0; k < bytes.data.length; k += 4) {
      const n = r() > 0.48 ? 255 : 0
      bytes.data[k] = n
      bytes.data[k + 1] = n
      bytes.data[k + 2] = n
      bytes.data[k + 3] = r() * 29
    }
    q.putImageData(bytes, 0, 0)
  }
  g.save()
  g.fillStyle = g.createPattern(grain, 'repeat')!
  g.fillRect(0, 0, 1200, 1680)
  g.restore()
}
export function drawPoster(g: CTX, s: Scene) {
  const { land, sky, prop, seed, shift, scale } = s
  const [top, mid, btm, far, ridge, green, dark, red, gold, milk] =
    inks[s.ink].hues
  const paper = '#fff6df',
    white = '#fff9e9',
    PI = Math.PI
  let r = randomStream(seed)
  function box(x: number, y: number, w: number, h: number, fill: string) {
    g.fillStyle = fill
    g.fillRect(x, y, w, h)
  }
  function oval(
    x: number,
    y: number,
    rx: number,
    ry: number,
    fill: string,
    rot = 0,
  ) {
    g.beginPath()
    g.ellipse(x, y, rx, ry, rot, 0, PI * 2)
    g.fillStyle = fill
    g.fill()
  }
  function dot(x: number, y: number, rad: number, color: string) {
    oval(x, y, rad, rad, color)
  }
  function path(coords: number[], color: string, width = 0) {
    g.beginPath()
    g.moveTo(coords[0], coords[1])
    for (let i = 2; i < coords.length; i += 2)
      g.lineTo(coords[i], coords[i + 1])
    if (width) {
      g.strokeStyle = color
      g.lineWidth = width
      g.stroke()
    } else {
      g.closePath()
      g.fillStyle = color
      g.fill()
    }
  }
  function curve(d: string, color: string, width = 0) {
    const p = new Path2D(d)
    if (width) {
      g.strokeStyle = color
      g.lineWidth = width
      g.stroke(p)
    } else {
      g.fillStyle = color
      g.fill(p)
    }
  }
  function local(
    x: number,
    y: number,
    k: number,
    fn: () => void,
    rotation = 0,
  ) {
    g.save()
    g.translate(x, y)
    g.rotate(rotation)
    g.scale(k, k)
    fn()
    g.restore()
  }
  function star(x: number, y: number, size: number, color: string) {
    local(x, y, size / 12, () =>
      curve('M0 -15 Q2 -2 12 0 Q2 2 0 15 Q-2 2 -12 0 Q-2 -2 0 -15', color),
    )
  }
  function hill(y: number, amp: number, color: string, n: number) {
    const v = r() * 7,
      z = r() * 6,
      a: number[] = []
    for (let x = 0; x <= 1200; x += 8)
      a.push(
        x,
        y +
          amp * (Math.cos((x * n) / 1200 + v) + 0.3 * Math.sin(x * 0.015 + z)) +
          (r() - 0.5) * 4,
      )
    path([...a, 1200, 1500, 0, 1500], color)
  }
  function pine(x: number, y: number, h: number, color: string, snow = false) {
    local(x, y, h / 100, () => {
      box(-1.3, -58, 2.6, 58, color)
      const lean = r() * 5 - 2.5
      for (let j = 0; j < 6; j++) {
        const w = 8 + j * 2.9,
          yy = -100 + 11 * j
        path(
          [
            lean,
            yy,
            -w * 0.58,
            yy + 17,
            -w,
            yy + 30,
            -w * 0.24,
            yy + 27,
            0,
            yy + 29,
            w,
            yy + 27,
            w * 0.52,
            yy + 17,
          ],
          color,
        )
        if (snow)
          path(
            [
              lean,
              yy,
              -w * 0.61,
              yy + 17,
              -w * 0.23,
              yy + 15,
              -w * 0.27,
              yy + 20,
              0,
              yy + 10,
              w * 0.31,
              yy + 14,
            ],
            milk,
          )
      }
    })
  }
  function bloom(x: number, y: number, h: number, c: string) {
    local(
      x,
      y,
      h / 100,
      () => {
        curve('M0 10 Q-5 -35 0 -85', green, 3)
        oval(-7, -31, 5, 15, green, -0.5)
        oval(7, -48, 5, 16, green, 0.61)
        for (let k = 0; k < 6; k++) {
          const a = (k * PI) / 3
          oval(12 * Math.cos(a), -85 + 12 * Math.sin(a), 11, 7, c, a)
        }
        dot(0, -85, 6, gold)
      },
      (r() - 0.5) * 0.75,
    )
  }
  function fireworks(x: number, y: number, size: number, color: string) {
    for (let i = 0; i < 50; i++) {
      const a = (i * PI) / 25,
        dy = Math.sin(a),
        dx = Math.cos(a),
        l = (0.62 + r() * 0.39) * size
      path(
        [
          x + dx * l * 0.14,
          y + dy * l * 0.14,
          x + dx * l * 0.7,
          y + dy * l * 0.7 + 4,
          x + dx * l * 0.89,
          y + dy * l * 0.89 + 13,
        ],
        color,
        1.6 + r() * 2,
      )
      dot(x + dx * l, y + dy * l + 22, 2 + r() * 3, color)
      if (i % 3 === 0)
        star(x + dx * l * 1.14, y + dy * l * 1.14 + 35, 4 + r() * 5, milk)
    }
    dot(x, y, 8, milk)
  }
  function bowl(x: number, y: number, c: string) {
    local(x, y, 1, () => {
      oval(0, 93, 142, 16, dark + '65')
      box(-44, 74, 88, 17, milk)
      curve('M-130 0 Q-113 94 0 85 Q108 90 130 0Z', c)
      curve('M-120 28 Q-29 73 120 28', paper, 6)
      for (let j = -4; j <= 4; j++) dot(j * 21, 65 - j * j * 1.22, 3.2, milk)
      oval(0, 0, 131, 41, paper)
      oval(0, 2, 117, 32, '#cd7d37')
      for (let j = 0; j < 7; j++) {
        local(
          ((j % 4) - 1.5) * 49 + (j >= 4 ? 22 : 0),
          j >= 4 ? 15 : -8,
          0.9,
          () => {
            curve(
              'M-24 -12 Q-9 -5 0 -17 Q10 -25 26 -2 Q17 14 -5 11 Q-22 15 -24 -12',
              milk,
            )
            curve('M-19 -9 Q-1 2 10 -5', gold, 3)
          },
          j * 0.4,
        )
      }
      for (let j = 0; j < 22; j++)
        box(r() * 150 - 75, r() * 34 - 16, 8, 5, green)
      for (let j = -1; j <= 1; j++)
        local(j * 46, -55, 1, () =>
          curve('M0 0 C-38 -47 43 -45 -5 -103', white + 'c5', 6),
        )
    })
  }
  g.save()
  g.lineJoin = 'round'
  g.lineCap = 'round'
  box(0, 0, 1200, 1600, paper)
  // Arch-cut window and individually coloured print layers.
  const win = new Path2D('M62 1276 L62 586 A538 514 0 0 1 1138 586 L1138 1276Z')
  g.save()
  g.clip(win)
  const wash = g.createLinearGradient(0, 40, 0, 880)
  wash.addColorStop(0, top)
  wash.addColorStop(0.59, mid)
  wash.addColorStop(1, btm)
  g.fillStyle = wash
  g.fillRect(0, 0, 1200, 1450)
  const sunX = seed % 2 === 0 ? 360 + r() * 100 : 738 + r() * 105,
    sunY = 382 + r() * 119
  if (sky !== 3) {
    dot(sunX, sunY, sky === 0 ? 136 : 91, milk + '21')
    dot(sunX, sunY, sky === 0 ? 119 : 75, milk)
    if (sky === 1) {
      local(sunX, sunY, 1, () => {
        for (let j = 0; j < 15; j++) {
          const x = r() * 90 - 45
          dot(x, r() * 87 - 44, 2 + r() * 6, gold + '55')
        }
      })
    }
  }
  if (sky === 1 || sky === 2 || sky === 3)
    for (let i = 0; i < 121; i++) {
      const x = 75 + r() * 1060,
        y = 80 + r() * 610
      if (Math.hypot(x - sunX, y - sunY) < 90) continue
      if (i % 6) dot(x, y, 1 + r() * 2.1, milk)
      else star(x, y, 5 + r() * 9, gold)
    }
  if (sky === 3) {
    fireworks(sunX, 404, 207, gold)
    fireworks(1200 - sunX, 495, 133, milk)
    fireworks(605, 228, 83, '#ffa291')
  } else {
    for (let i = 0; i < 11; i++) {
      const x = r() * 1120,
        y = 340 + r() * 352,
        k = r() * 0.73 + 0.51
      local(x, y, k, () => {
        curve(
          'M-270 0 Q-210 -14 -115 -13 Q-95 -34 -40 -24 Q-1 -77 60 -25 Q120 -32 139 -14 L276 0 Z',
          white + (i % 3 ? '38' : '54'),
        )
        oval(-95, 10, 124, 2.5, white + '62')
      })
    }
    if (sky === 0 || sky === 4)
      for (let j = 0; j < 5; j++) {
        local(
          1200 - sunX + j * 41 - 60,
          360 + Math.sin(j * 1.3) * 38 + r() * 20,
          0.7 + r() * 0.7,
          () => curve('M-24 -9 Q-9 -9 0 4 Q7 -10 22 -8', dark, 4),
          -0.16,
        )
      }
  }
  r = randomStream(seed + 19)
  hill(716, 64, far, 5)
  hill(786, 49, ridge, 7)
  if (land === 1) {
    box(0, 794, 1200, 610, green)
    for (let i = 0; i < 650; i++) {
      const x = r() * 1200,
        y = 796 + r() * 488
      oval(
        x,
        y,
        5 + r() * 68,
        1 + r() * 3,
        Math.abs(x - sunX) < r() * (y - 610) * 0.58
          ? gold + 'c0'
          : i % 2
            ? mid + 'a8'
            : milk + '59',
      )
    }
    path([0, 685, 150, 757, 220, 792, 260, 790, 420, 839, 0, 846], dark)
    local(195, 759, 0.84, () => {
      path([-33, 0, -19, -155, 19, -155, 33, 0], paper)
      box(-28, -106, 56, 32, red)
      box(-25, -175, 50, 27, dark)
      box(-13, -171, 26, 18, gold)
      path([-36, -175, 0, -203, 36, -175], red)
      box(-5, -56, 10, 21, dark)
    })
    local(650 + r() * 190, 920, 1, () => {
      path([-112, -9, 106, -9, 72, 18, -83, 18], red)
      path([-5, -201, -5, -21, -101, -21], milk)
      path([6, -159, 83, -21, 6, -21], gold)
      path([0, -209, 0, -6], dark, 4)
      for (let i = 0; i < 8; i++)
        oval(r() * 50 - 20, 23 + 8 * i, r() * 56 + 22, 2.4, i % 2 ? milk : red)
    })
    curve('M0 965 Q250 986 460 1113 Q746 1253 1200 1190 L1200 1360 H0Z', milk)
    curve('M0 982 Q250 1004 460 1132 Q746 1272 1200 1214 L1200 1360 H0Z', gold)
  } else if (land === 2) {
    for (let row = 0; row < 3; row++) {
      const color = [ridge, green, dark][row]
      for (let x = 0; x < 1200; ) {
        const w = 60 + r() * 114,
          y = 580 + row * 154 + r() * 239
        box(x, y, w + 3, 1300 - y, color)
        if (r() > 0.47) {
          box(x + w * 0.2, y - 24, w * 0.6, 24, color)
          box(x + w * 0.4, y - 88, 4, 65, color)
        }
        for (let i = x + 13; i < x + w - 12; i += 24)
          for (let j = y + 24; j < 1260; j += 39) {
            if (r() > 0.37) box(i, j, 11, 19, r() > 0.5 ? gold : milk + 'a9')
          }
        x += w
      }
    }
    local(537 + r() * 166, 1080, 0.95, () => {
      box(-24, -393, 48, 600, dark)
      path([-54, -365, 0, -603, 54, -365], dark)
      box(-5, -657, 10, 164, dark)
      dot(0, -660, 9, red)
      for (let j = 0; j < 4; j++)
        box(-30 - j * 7, -449 + j * 28, 60 + j * 14, 10, gold)
    })
    curve('M0 590 Q464 1010 1220 545', dark, 5)
    for (let i = 0; i < 16; i++) {
      const t = i / 15
      const x = 928 * t + 292 * t * t,
        y = 590 + 840 * t - 885 * t * t
      box(x - 3, y, 6, 19, dark)
      dot(x, y + 28, 19, gold + '44')
      dot(x, y + 28, 10, milk)
    }
  } else if (land === 3) {
    hill(829, 54, green, 6)
    hill(936, 69, ridge, 5)
    curve(
      'M782 792 C372 910 995 946 123 1290 H583 C1038 907 531 940 817 792Z',
      gold,
    )
    for (let j = 0; j < 360; j++) {
      const x = r() * 1200,
        y = 940 + r() * 400
      if (x < 490 - (y - 940) * 0.8 || x > 777 - (y - 940) * 0.17)
        bloom(
          x,
          y,
          20 + (y - 914) * (0.11 + r() * 0.28),
          [red, milk, gold, '#ff9281'][j % 4],
        )
    }
  } else {
    if (land === 5 || land === 4) {
      for (let i = 0; i < 4; i++) {
        const x = i * 325 + r() * 120,
          y = 458 + r() * 236
        path(
          [
            x - 414,
            951,
            x - 140,
            y + 157,
            x,
            y,
            x + 182,
            y + 195,
            x + 384,
            951,
          ],
          i % 2 ? green : ridge,
        )
        path(
          [
            x,
            y,
            x - 38,
            y + 134,
            x + 47,
            y + 233,
            x + 27,
            y + 277,
            x + 221,
            951,
            x + 390,
            951,
          ],
          dark + '70',
        )
        path(
          [
            x - 140,
            y + 157,
            x,
            y,
            x + 143,
            y + 153,
            x + 58,
            y + 117,
            x + 69,
            y + 155,
            x + 4,
            y + 89,
            x - 29,
            y + 140,
            x - 46,
            y + 100,
          ],
          milk,
        )
      }
    }
    for (let j = 0; j < 83; j++)
      pine(r() * 1200, 906 + r() * 37, 62 + r() * 178, green)
    const snow = land === 0 || sky === 2
    hill(944, 65, snow ? milk : ridge, 6)
    hill(1112, 63, snow ? '#c0d5da' : green, 6)
    if (land === 0) {
      const x = 408 + r() * 356
      curve(
        'M' +
          x +
          ' 977 C640 1080 158 1048 724 1370 L964 1304 C160 997 967 1144 ' +
          (x + 30) +
          ' 972Z',
        paper,
      )
      local(x, 963, 1.13, () => {
        box(-155, -120, 163, 120, red)
        path([0, 0, 0, -127, 73, -212, 157, -118, 157, 0], dark)
        box(-91, -223, 30, 92, green)
        box(-95, -224, 38, 14, milk)
        path([-183, -115, -90, -226, 74, -226, -5, -115], green)
        path(
          [
            -185, -120, -96, -234, 80, -234, 175, -118, 157, -112, 71, -213, -2,
            -109,
          ],
          paper,
        )
        box(52, -78, 46, 78, red)
        box(61, -66, 28, 33, gold)
        dot(76, -142, 18, gold)
        for (let i = 0; i < 2; i++) {
          const x = -141 + i * 72
          box(x, -86, 44, 51, gold)
          box(x + 19, -86, 5, 52, red)
          box(x, -65, 45, 4, red)
        }
        curve('M-76 -236 C-153 -292 21 -304 -66 -381', milk + 'a8', 14)
      })
    }
    if (land === 4) {
      local(600, 950, 1, () => {
        box(-660, 0, 1320, 48, dark)
        box(-610, 3, 1220, 8, gold)
        for (let i = 0; i < 8; i++) box(-546 + i * 164, 24, 33, 426, dark)
        for (let j = -2; j <= 1; j++) {
          const x = j * 331 + 42 + (seed % 63)
          box(x, -124, 322, 109, red)
          box(x, -128, 322, 16, paper)
          box(x, -42, 322, 9, gold)
          for (let k = 0; k < 7; k++)
            box(x + 12 + k * 44, -101, 32, 46, k % 3 ? milk : mid)
          dot(x + 39, -13, 17, dark)
          dot(x + 278, -13, 17, dark)
        }
      })
    }
    for (let j = 0; j < 29; j++) {
      const x = j % 2 ? r() * 217 : 1200 - r() * 217
      pine(x, 1070 + r() * 370, 90 + r() * 370, dark, snow)
    }
    if (land === 5)
      for (let j = 0; j < 27; j++)
        pine(r() * 1200, 1210 + r() * 138, 80 + r() * 169, dark, snow)
  }
  if (sky === 2 || sky === 4) {
    for (let j = 0; j < 209; j++) {
      const x = r() * 1200,
        y = r() * 1260
      if (sky === 2) {
        dot(x, y, r() ** 3 * 6 + 2, white + (j % 3 ? 'cf' : '91'))
        if (j % 17 === 0) star(x, y, 14, white)
      } else
        oval(
          x,
          y,
          3 + r() * 5,
          8 + r() * 10,
          j % 3 ? '#ffc3bc' : '#ffe3cc',
          r() * PI,
        )
    }
  }
  g.restore()
  g.strokeStyle = dark + '70'
  g.lineWidth = 2
  g.stroke(win)
  g.strokeStyle = far + '80'
  g.stroke(new Path2D('M46 1277 L46 586 A554 530 0 0 1 1154 586 L1154 1277'))
  for (const x of [139, 1061]) {
    star(x, 167, 26, red)
    star(x - 42, 129, 11, gold)
    star(x + 40, 211, 12, ridge)
  }
  if (prop) {
    g.save()
    g.clip(win)
    box(0, 1132, 1200, 204, dark)
    box(0, 1132, 1200, 10, far)
    for (let j = 0; j < 30; j++)
      oval(r() * 1200, 1147 + r() * 123, 74 + r() * 70, 1, mid + '61')
    local(600 + (shift - 50) * 3.1, 1195, scale / 100, () => {
      if (prop === 1) {
        local(-151, -57, 1.11, () => bowl(0, 0, red), -0.05)
        local(135, -21, 0.98, () => bowl(0, 0, mid), 0.06)
        path([-180, 16, -321, -207], gold, 9)
        path([-199, 25, -337, -189], gold, 9)
      }
      if (prop === 2) {
        oval(0, 4, 190, 33, paper)
        oval(6, 0, 146, 24, far)
        curve('M96 -123 C205 -152 216 -24 85 -38', milk, 28)
        curve('M-125 -148 Q-119 -4 -58 0 H55 Q121 -5 125 -148', red)
        oval(0, -148, 125, 36, milk)
        oval(0, -148, 113, 27, '#603729')
        curve('M0 -134 C-132 -160 0 -176 0 -151 C13 -176 123 -159 0 -134', milk)
        star(0, -66, 33, gold)
        star(43, -88, 10, milk)
        for (const j of [-1, 0, 1])
          local(j * 42, -198, 1, () =>
            curve('M0 0 C-63 -63 55 -80 0 -141', white + 'b0', 9),
          )
      }
      if (prop === 3) {
        oval(0, 0, 226, 29, gold)
        box(-171, -134, 342, 134, '#ffad82')
        oval(0, 0, 171, 24, '#ffad82')
        box(-171, -72, 342, 16, paper)
        for (let i = -5; i <= 5; i++)
          oval(i * 31, -127, 17, 25 + r() * 26, milk)
        oval(0, -145, 175, 43, milk)
        for (let i = -3; i <= 3; i++) dot(i * 44, -132 + i * i * -1.5, 14, red)
        for (let i = -1; i < 2; i++) {
          box(i * 79 - 10, -258, 20, 91, i ? red : green)
          box(i * 79 - 2, -275, 4, 17, dark)
          oval(i * 79, -287, 12, 24, gold, 0.27)
          oval(i * 79, -281, 6, 16, milk)
        }
      }
      if (prop === 4) {
        curve('M-74 -33 C-270 -152 -322 32 -123 1', gold, 38)
        oval(-22, -100, 125, 126, gold)
        path(
          [-131, -228, -133, -345, -41, -293, 37, -294, 114, -352, 116, -213],
          gold,
        )
        oval(-6, -234, 128, 91, gold)
        oval(-2, -66, 67, 90, milk)
        for (let j of [-1, 1]) {
          const x = 51 * j
          dot(x, -241, 12, dark)
          dot(x - 3, -244, 3, white)
          oval(x * 1.26, -214, 16, 8, red + 'a6')
          for (let u = 0; u < 3; u++)
            path([j * 89, -229 + 12 * u, j * 159, -246 + 24 * u], dark, 3)
          oval(x, -1, 30, 19, paper)
        }
        path([-11, -224, 8, -224, -2, -213], red)
        curve('M-27 -202 Q-14 -189 -2 -210 Q9 -189 23 -202', dark, 5)
      }
      if (prop === 5) {
        for (let i = 0; i < 19; i++)
          bloom(
            r() * 102 - 51,
            -59,
            188 + r() * 158,
            [red, paper, gold, '#ff9484'][i % 4],
          )
        curve(
          'M-87 -162 H87 Q72 -139 94 -53 Q93 14 57 15 H-54 Q-102 14 -91 -50 Q-75 -139 -87 -162',
          milk,
        )
        box(-84, -130, 168, 10, red)
        star(0, -57, 31, red)
      }
      if (prop === 6) {
        local(
          0,
          -90,
          1,
          () => {
            box(-185, -107, 370, 224, red)
            path([-185, -107, 0, 26, 185, -107], far)
            path([-185, 117, -10, -10, 185, 117], red)
            path([-181, 111, 0, -18, 181, 111], gold, 3)
            curve('M0 36 C-77 -3 -25 -39 0 -11 C26 -41 79 -4 0 36', paper)
          },
          -0.09,
        )
      }
    })
    g.restore()
  }
  star(600, 1318, 9, red)
  path([489, 1318, 571, 1318], far, 2)
  path([629, 1318, 711, 1318], far, 2)
  addPaper(g)
  g.restore()
}
export function drawLine(g: CTX, s: Stroke, w = 1200, h = 1600) {
  if (!s.path.length) return
  g.save()
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.fillStyle = g.strokeStyle = s.color
  g.lineWidth = (s.size * w) / 1200
  const [a, b] = s.path[0]
  g.beginPath()
  g.arc(a * w, b * h, g.lineWidth / 2, 0, Math.PI * 2)
  g.fill()
  g.beginPath()
  g.moveTo(a * w, b * h)
  for (const [x, y] of s.path.slice(1)) g.lineTo(x * w, y * h)
  g.stroke()
  g.restore()
}
