import { blankScene, sceneName, type Stroke } from './atelier'
import library from './styles.json'
import { hasPhoto, photoBrief, activeDrawing } from './artwork'
export const motifs = library
export const subjects = ['新年', '圣诞', '生日', '纪念日', '感谢', '日常']
export const relations = ['朋友', '恋人', '家人', '同事', '自己', '其他']
export const tags = [
  '全部',
  '圣诞',
  '新年',
  '生日',
  '旅行',
  '爱情',
  '家人',
  '友谊',
  '感谢',
]
export const greetings = [
  'Happy New Year',
  'Merry Christmas',
  'Happy Birthday',
  'Our Day',
  'Thank You',
  'Just for You',
]
const occasions = [
  '新年快乐',
  '圣诞快乐',
  '生日快乐',
  '纪念日快乐',
  '谢谢你',
  '见字如面',
]
export const defaults = [12, 8, 14, 7, 13, 4]
export const art = [
  [
    8,
    '小熊的圣诞礼物',
    '圣诞 友谊',
    'Merry Christmas',
    '谢谢你把我随口说过的话，都悄悄记在心上。\n\n今年也想把第一份礼物留给你。圣诞快乐！',
  ],
  [
    12,
    '一起看烟火',
    '新年 爱情 友谊',
    'Happy New Year',
    '今年最后十秒，我们在电话两头一起倒数。\n\n明年，想和你站在同一片烟花下面。新年快乐！',
  ],
  [
    13,
    '把春天送给你',
    '生日 感谢 爱情',
    'For You',
    '记得吗？你说郁金香开的时候，春天就到啦。\n\n今天把第一束春天送给你。',
  ],
  [
    6,
    '开往冬天的列车',
    '旅行 圣诞 新年 家人',
    'A Winter Journey',
    '每次都说不用来接，出站的时候，还是一眼就能看见你。\n\n今年不说那句话了。爸，老地方见！',
  ],
  [
    4,
    '海边的夏天',
    '旅行 友谊',
    'Under the Sun',
    '今年最喜欢的蓝色，是我们坐在海边分一颗橘子时，看见的那片海。',
  ],
  [
    11,
    '下楼，吃馄饨',
    '新年 友谊',
    '下楼，馄饨',
    '毕业后，最想收到的还是你那句“下楼，馄饨”。\n\n以前总是你喊我。今年换我来问，等下雪了，要不要一起下楼吃碗馄饨？\n\n新年快乐，下一碗我请。',
  ],
  [
    14,
    '今天你许愿',
    '生日 友谊',
    'Happy Birthday',
    '你许愿，我守着蜡烛。蛋糕上最大的那颗草莓，照旧归你。\n\n生日快乐！',
  ],
  [
    7,
    '风经过花田',
    '爱情 感谢',
    'A Day to Remember',
    '风把你的草帽吹到花丛里的那一刻，我们笑得连照片都拍糊了。\n\n可那是我最喜欢的一张。',
  ],
  [
    3,
    '雪落小屋',
    '圣诞 新年 家人',
    'Merry Christmas',
    '从前每次晚归，远远看见厨房的灯亮着，就知道你还在等我。\n\n今年圣诞你来我这里吧。换我给你留灯。',
  ],
  [
    2,
    '樱花开时再见',
    '旅行 爱情 友谊',
    'See You in Spring',
    '还记得我们在巷口躲过的那场雨吗？\n\n等花再开，一起回去看看吧。',
  ],
  [
    10,
    '花开在路上',
    '感谢 生日',
    'Just for You',
    '谢谢你陪我骑过那段上坡路。\n\n下一段路，换我在前面等你。',
  ],
  [
    1,
    '乘风远行',
    '生日 旅行 家人',
    'Bon Voyage',
    '愿你飞到想去的地方，也一直知道回家的路。\n\n等你回来，再讲给我听。',
  ],
  [
    5,
    '山海之间',
    '新年 友谊 旅行',
    'Across the Miles',
    '隔着一座山，也可以看同一场流星雨。\n\n下一次，希望你就在我身边。',
  ],
  [
    9,
    '巴黎的来信',
    '旅行 爱情',
    'From Paris',
    '写给那个和我一起在巴黎迷路的人。\n\n下次也别急着看地图。',
  ],
  [
    15,
    '夜宵的暗号',
    '新年 友谊',
    '下楼，馄饨',
    '你每次只发四个字，我就知道今晚有宵夜了。\n\n新年快乐，下一碗我请。',
  ],
  [
    16,
    '下一场雪',
    '新年 友谊',
    '等下雪了，再见吧',
    '等下雪了，再一起吃碗馄饨吧？\n\n这一次，换我发那四个字给你。\n\n新年快乐。',
  ],
].map(([id, name, tags, label, body]) => ({
  id: +id,
  name: String(name),
  tags: String(tags),
  label: String(label),
  body: String(body),
  style: library[[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 3, 4, 3, 8, 3, 6][+id] - 1],
  url: '/art/' + id + '.webp',
}))
export const piece = (id: number) => art.find((a) => a.id === id) || art[0]
export const designFields = (id: number) => ({
  design: id,
  styleID: +piece(id).style.id.slice(-2),
})
export type Idea = {
  title: string
  body: string
  scene: string
  style: string
  design?: number
}
export function newCard(id = 0) {
  const a = piece(id || 12)
  const occ = id
    ? ['圣诞', '新年', '生日', '感谢', '爱情'].find((k) =>
        a.tags.includes(k),
      ) || '日常'
    : '新年'
  return {
    key: '',
    updated: 0,
    step: 1,
    to: '',
    from: '',
    occasion: occ === '爱情' ? '纪念日' : occ,
    relation: a.tags.includes('家人')
      ? '家人'
      : id && a.tags.includes('爱情') && !a.tags.includes('友谊')
        ? '恋人'
        : '朋友',
    story: '',
    extra: '',
    kind: 'story',
    notes: [] as string[],
    review: false,
    approved: [] as string[],
    tone: '自然',
    ideas: [] as Idea[],
    idea: 0,
    ...designFields(id || 12),
    designChosen: !!id,
    original: true,
    customRelation: '',
    method: id ? 'art' : 'scene',
    recipe: blankScene(),
    presetTitle: '',
    ownTitle: false,
    writingOptions: [] as string[],
    coverFirst: false,
    keepCover: !!id,
    coverFromStory: false,
    photoFit: false,
    printVersion: 2,
    strokes: [] as Stroke[],
    pinned: [] as string[],
    contextTone: '不特别调整',
    fingerprint: '',
    photoX: 50,
    photo: '',
    visual: '',
    drawings: {} as Record<number, string>,
    useDrawing: false,
    coverReady: false,
    consent: false,
    focus: 50,
    scale: 100,
    generated: '',
    title: '',
    body: '',
    font: 0,
    palette: 0,
    place: 0,
    locked: false,
    sub: '',
    final: false,
  }
}
export type Card = ReturnType<typeof newCard>
export const demoCard = (n: number) => ({
  ...newCard(n),
  to:
    n === 3
      ? '妈妈'
      : n === 6
        ? '爸爸'
        : n === 1
          ? '小妹'
          : [2, 7, 9, 12].includes(n)
            ? '小舟'
            : '小满',
  from: '阿宁',
  title: piece(n).label,
  body: piece(n).body,
})
export const example = {
  ...newCard(11),
  designChosen: false,
  method: 'scene',
  keepCover: false,
  to: '小满',
  from: '阿宁',
  story: '大学那几年，每到期末，我们俩就一起下楼吃馄饨。今年毕业了。',
  extra: '她总发来四个字：“下楼，馄饨”。',
}
export const prompt =
  '我想写一张贺卡。请先问我写给谁、过什么节。再从我曾经告诉你的内容中，选出最多三件我们一起经历的小事、能确认的原话和我平时说话的语气。每条单独一行，不包含第三方隐私，不确定的地方请留空。请只整理能写进卡片的事实，先别写祝福。'
export const splitNotes = (s: string) =>
  Array.from(
    new Set(
      splitParts(s)
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  )
export function question(c: Card) {
  if (/失恋|分手|失业|住院|去世|不要提|保密/.test(c.story))
    return '有什么想送给对方的祝愿？私事可留在背景里。'
  if (/叫|常说|暗号|口头禅/.test(c.story)) return '听到这句话时，你最想回什么？'
  if (/吃|餐|饭|馄饨|火锅|咖啡/.test(c.story))
    return '那时候，你们是怎么约对方出门的？'
  if (/旅行|海边|去过|一起去|坐车/.test(c.story))
    return '这趟旅程中，哪个画面最让你舍不得忘记？'
  if (/帮|感谢|谢谢|陪我/.test(c.story))
    return '那天对方说了哪句话，或者做了哪件小事？'
  if (c.occasion === '生日') return '对方今年最期待实现的愿望是什么？'
  return '有没有一句只有你们才懂的话？'
}
export function splitParts(s: string) {
  // Keep quoted speech, line breaks and punctuation verbatim for sentence editing.
  const result: string[] = []
  let part = '',
    closer = ''
  const close: Record<string, string> = {
    '“': '”',
    '「': '」',
    '『': '』',
    '"': '"',
    '‘': '’',
  }
  for (const ch of s) {
    if (ch === '\n') {
      if (part) result.push(part)
      result.push('\n')
      part = ''
      closer = ''
      continue
    }
    part += ch
    if (closer) {
      if (ch === closer) closer = ''
      continue
    }
    if (close[ch]) {
      closer = close[ch]
      continue
    }
    if (/[。！？!?]/.test(ch)) {
      result.push(part)
      part = ''
    }
  }
  if (part) result.push(part)
  return result
}
export function draftKey(c: Card) {
  return JSON.stringify([
    c.kind,
    c.kind === 'letter' ? c.story : c.approved,
    c.occasion,
    c.relation,
    c.relation === '其他' ? c.customRelation : '',
    c.tone,
    c.contextTone,
  ])
}
export function localIdeas(c: Card): Idea[] {
  const i = Math.max(subjects.indexOf(c.occasion), 0),
    wish = occasions[i],
    m = c.approved.join(' ')
  const short = c.tone === '简短' || c.contextTone === '不追问近况',
    soft = c.contextTone === '语气轻一点',
    fun = c.tone === '俏皮' && !soft
  const quote = m.match(/[“「『"]([^”」』"]{2,14})[”」』"]/u)?.[1]
  const stem = c.approved
    .map((x) => x.trim())
    .filter(Boolean)
    .map((t) => (/[。！？!…?～」”』"~]$/.test(t) ? t : t + '。'))
    .join('')
  const opening = stem ? stem + '\n\n' : ''
  const intimate = c.relation === '恋人',
    self = c.relation === '自己'
  const signature = self ? '给未来的我' : '写给你'
  const name = quote || signature
  const tail = [
    '愿新的一年，有想见的人，也有见面的时间。',
    '愿今夜有暖灯，有热汤，还有好梦。',
    '新的一岁，愿你有空去做几件纯粹喜欢的事。',
    '希望往后的日子，还有好多值得记下来的小事。',
    '愿这份小小的心意，给你今天添一点甜。',
    '愿你今天过得轻松一点，晚上睡得香一点。',
  ][i]
  const next = self
    ? '给自己留一个不用赶时间的下午吧。'
    : soft || short
      ? '愿你自在，慢慢来。'
      : /馄饨/.test(m)
        ? '等下雪了，一起下楼吃碗馄饨吧？'
        : /咖啡/.test(m)
          ? '哪天有空，一起喝杯咖啡吧？'
          : /海边|看海/.test(m)
            ? '找个晴天，一起去看海吧？'
            : /日落|晚霞/.test(m)
              ? '哪天一起去等一次日落吧？'
              : /花开|樱花/.test(m)
                ? '等花开了，一起去走一走吧？'
                : c.relation === '同事'
                  ? '愿我们都有时间做喜欢的事。'
                  : intimate
                    ? '想和你慢慢过好每个平常的日子。'
                    : c.relation === '家人'
                      ? '找个时间，一起好好吃顿饭吧。'
                      : '下次见面，给彼此多留一点时间吧。'
  const warm = soft
    ? '愿你按自己的节奏过每一天。'
    : fun
      ? '请查收这一小份快乐！'
      : tail
  const ending = wish + (fun ? '！' : '。')
  const out = [
    {
      style: stem ? '从回忆写起' : '认真说句话',
      title: name,
      body:
        opening +
        (short
          ? ''
          : (stem
              ? '写这张卡的时候，最先想到了这件事。'
              : '有句话，还是想认真写下来。') + '\n') +
        ending,
    },
    {
      style: '祝福放在前面',
      title: greetings[i],
      body: ending + '\n\n' + opening + warm,
    },
    {
      style: short || soft || self ? '给未来的祝愿' : '留一个约定',
      title: self
        ? '给未来的我'
        : /馄饨/.test(m) && !short && !soft
          ? '等下雪了'
          : short || soft
            ? '愿你自在'
            : '写给明天',
      body: next + '\n\n' + opening + ending,
    },
  ]
  const keys: [RegExp, number][] = [
    [/馄饨/, 11],
    [/火车|列车|车站/, 6],
    [/海边|看海|帆船/, 4],
    [/生日|蜡烛|蛋糕/, 14],
    [/烟花|烟火|跨年/, 12],
    [/樱花/, 2],
    [/巴黎/, 9],
    [/自行车|骑车|骑行/, 10],
    [/圣诞/, 8],
    [/雪|冬天/, 3],
    [/郁金香|鲜花|花束/, 13],
    [/山顶|山脉|爬山/, 5],
  ]
  const first = keys.find(([re]) => re.test(m))?.[1] || defaults[i]
  const choices = [
    ...new Set([
      first,
      [6, 3, 13, 12, 10, 7][i],
      [5, 6, 1, 2, 7, 10][i],
      2,
      4,
      13,
    ]),
  ]
  return out.map((a, k) => {
    const design = c.designChosen ? c.design : choices[k]
    return { ...a, design, scene: piece(design).name }
  })
}
export function aiBrief(c: Card) {
  if (hasPhoto(c)) return photoBrief(c.styleID, c.visual)
  const subject =
    c.visual?.trim().slice(0, 60) ||
    (c.method === 'scene'
      ? sceneName(c.recipe)
      : c.method === 'art'
        ? piece(c.design).name
        : '一处宁静的风景')
  const motif = motifs[c.styleID - 1]
  const style = [
    '立体金边与珐琅釉面，暖米白纸，主体独立成章。',
    '纸艺等距微缩场景，浅色方形基座，柔光落影。',
    '透明水彩，远景湿笔晕染，细腻暖白纸纹。',
    '三到五种代表色，极简几何插画，象牙白留边。',
    '青白色数字线框与深蓝留白，近粗远细。',
    '层叠剪纸，哑光卡纸纤维，干净切边和淡淡的层间阴影。',
    '印象派色彩与柔焦光斑，斜向流动的拖影融入暖白纸面。',
    '复古儿童绘本，扁平手绘造型，彩铅和孔版印刷颗粒。',
    '以不规则矩形切片和纤细线条重构主体，保留辨识度与留白。',
    '暖白纸上用不超过四色手绘丙烯，保留干湿笔触。',
  ][c.styleID - 1]
  return (
    '请创作一张' +
    motif.ratio +
    ' 竖版贺卡插画。画面主题为「' +
    subject.slice(0, 160) +
    '」。' +
    style +
    '下方预留干净区域。只输出插画，不出现文字、数字、标志、水印或样机。'
  )
}
// Explicit allow-list. A new recipient starts with no private material,
// freehand signatures, names, old copy, imported context or writing history.
export function reuseCover(c: Card): Card {
  const photo = hasPhoto(c)
  const illustration = activeDrawing(c)
  return {
    ...newCard(),
    method: c.method === 'photo' && !photo ? 'scene' : c.method,
    keepCover: true,
    coverReady: true,
    design: c.design,
    designChosen: c.method === 'art',
    styleID: c.styleID,
    recipe: c.method === 'scene' ? { ...c.recipe } : blankScene(),
    generated: c.method === 'custom' ? c.generated : '',
    printVersion: c.printVersion,
    photo: photo ? c.photo : '',
    consent: photo,
    photoFit: c.photoFit,
    photoX: c.photoX,
    focus: c.focus,
    scale: c.scale,
    original: c.original,
    drawings:
      illustration && c.drawings[c.styleID]
        ? { [c.styleID]: illustration }
        : {},
    useDrawing: !!illustration,
    place: c.place,
    font: c.font,
    palette: c.palette,
    occasion: c.occasion,
  }
}
export const writingBrief = (c: Card, lines = c.approved.slice(0, 3)) =>
  [
    '我想给' +
      (c.relation === '其他' ? c.customRelation || '其他' : c.relation) +
      '写一张' +
      c.occasion +
      '贺卡，请用' +
      c.tone +
      '的口吻一次写三版中文祝福，分别从回忆、祝愿、邀请切入。没提供经历就改写祝愿。',
    '每版 40 到 80 字，第一人称，每两版之间用单独一行 --- 分隔。不要称呼、署名、序号、标题或解释。',
    '只使用下方已确认的经历，原话照抄，不添加新的人名、地点、对话、具体日期或经历。没有事实就只写祝愿，把未来的想象写成邀请。',
    ...(c.contextTone && c.contextTone !== '不特别调整'
      ? [c.contextTone + '。不提原因，不暗示对方的近况。']
      : []),
    '引号仅可用于下文有引号的逐字原话。不确定的内容请省略。',
    '可以使用的细节',
    ...lines
      .filter((a) => c.approved.includes(a))
      .slice(0, 3)
      .map((a) => '· ' + a),
  ].join('\n')
export async function libraryAction(
  action: 'read' | 'write' | 'delete',
  card?: Card,
): Promise<Card[]> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('between-us-local', 1)
    req.onupgradeneeded = () =>
      req.result.createObjectStore('cards', { keyPath: 'key' })
    req.onerror = () => reject(req.error)
    req.onsuccess = () => {
      const db = req.result,
        tx = db.transaction(
          'cards',
          action === 'read' ? 'readonly' : 'readwrite',
        ),
        store = tx.objectStore('cards')
      if (action === 'write' && card) store.put(card)
      if (action === 'delete' && card) store.delete(card.key)
      const all = store.getAll()
      tx.oncomplete = () => {
        resolve(
          (all.result as Card[])
            .map((c) => ({
              ...newCard(),
              ...c,
              keepCover: c.keepCover ?? true,
              printVersion: c.printVersion ?? 1,
            }))
            .sort((a, b) => b.updated - a.updated),
        )
        db.close()
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}
