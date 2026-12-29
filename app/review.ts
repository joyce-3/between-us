import { hasPhoto, activeDrawing } from './artwork'
import { type Card, splitParts, draftKey, localIdeas } from './model'
import { storyRecipe, blankScene } from './atelier'

export const backgroundOptions = ['不特别调整', '语气轻一点', '不追问近况']
export function changeCard(old: Card, patch: Partial<Card>): Card {
  const n = { ...old, ...patch, final: false }
  // Revoke stale approval and cached ideas whenever their source changes.
  const retyped =
    old.step === 1 &&
    (n.story !== old.story || n.extra !== old.extra || n.kind !== old.kind)
  if (retyped && !('notes' in patch)) {
    n.notes = []
    n.approved = []
    n.contextTone = backgroundOptions[0]
  }
  if (n.notes.length === n.approved.length) n.contextTone = backgroundOptions[0]
  if (old.step === 1 && (retyped || draftKey(n) !== draftKey(old))) {
    n.pinned = []
    n.ideas = []
    n.writingOptions = []
    n.idea = 0
    n.fingerprint = ''
    n.body = ''
    n.locked = n.kind === 'letter'
    if (!n.ownTitle) n.title = n.presetTitle
    if (old.approved.some((t) => !n.approved.includes(t)) || retyped) {
      if (!n.ownTitle) n.sub = ''
    }
    if (!n.keepCover) n.recipe = blankScene()
    if (
      old.approved.some((t) => !n.approved.includes(t)) &&
      old.coverFromStory
    ) {
      n.keepCover = false
      n.coverFromStory = false
      n.recipe = storyRecipe(n)
    }
  }
  if (n.photo !== old.photo || (old.consent && !n.consent)) {
    n.drawings = {}
    n.useDrawing = n.consent && !!patch.useDrawing
    n.visual = ''
    if (!n.consent) n.coverReady = false
  }
  if (n.method !== 'scene') n.coverFromStory = false
  if (n.method === 'custom' && !n.generated) n.method = 'scene'
  return n
}
export function editNote(c: Card, i: number, value?: string): Partial<Card> {
  const notes = c.notes.slice()
  if (value === undefined) notes.splice(i, 1)
  else notes[i] = value
  return {
    notes,
    story: notes.join('\n'),
    extra: '',
    approved: c.approved.filter((t) => t !== c.notes[i] && t !== value),
  }
}
export function confirmNote(c: Card, t: string, yes: boolean) {
  return Array.from(
    new Set(
      c.notes.filter(
        (x) => x.trim() && (t === x ? yes : c.approved.includes(x)),
      ),
    ),
  )
}
export function drafts(c: Card) {
  if (c.fingerprint === draftKey(c) && c.ideas.length === 3) return c.ideas
  return localIdeas(c)
}
export function cleanForShelf(c: Card) {
  const text = c.kind === 'letter' ? c.story : c.approved.join('\n')
  return {
    ...c,
    story: text,
    extra: '',
    notes: c.approved,
    photo: hasPhoto(c) ? c.photo : '',
    consent: hasPhoto(c),
    visual: '',
    writingOptions: [],
    useDrawing: !!activeDrawing(c),
    drawings:
      activeDrawing(c) && c.drawings[c.styleID]
        ? { [c.styleID]: activeDrawing(c) }
        : {},
    generated: c.method === 'custom' ? c.generated : '',
    ...(c.method === 'scene' ? {} : { recipe: storyRecipe(c) }),
  }
}
export const sensitive =
  /(失恋|分手|离婚|生病|住院|手术|去世|欠债|抑郁|失业|被裁|裁员|薪资|病情|怀孕|病历|保密|密码|验证码|住址|身份证|不想提|别写|不要提|不要写|@[\w.-]+\.|\d{7,}|1[3-9](?:[-\s]?\d){9})/
export function cautions(s: string) {
  if (sensitive.test(s)) return '可能涉及私事，建议只用来调整语气。'
  if (/好像|记不清|也许是|不确定|可能是|似乎|忘了是|记错/.test(s))
    return '这句话有些不确定，可以核实后再写。'
  return ''
}
export function conflicts(lines: string[]) {
  const text = lines.join('\n')
  const warns: string[] = []
  const events = [
    '认识',
    '相识',
    '毕业',
    '搬家',
    '第一次见面',
    '结婚',
    '出生',
    '入学',
    '初见',
    '第一次见',
    '第一次去',
    '第一次一起',
  ]
  for (const e of events) {
    const found = lines.filter((x) => x.includes(e))
    const years = new Set(
      found.flatMap((t) => t.match(/(?:19|20)\d{2}年/g) ?? []),
    )
    if (years.size > 1) warns.push('关于“' + e + '”有不同的年份，请核对。')
  }
  for (const w of [
    '下雪',
    '见过',
    '一起去过',
    '去过',
    '见面',
    '喝酒',
    '过生日',
    '毕业',
    '下雨',
    '喜欢',
    '吃过',
    '认识',
  ]) {
    const neg = new RegExp('(?:没|未|不|没有|从没|从未)(?:有)?' + w, 'g')
    if (neg.test(text) && text.replace(neg, '').includes(w))
      warns.push('“' + w + '”前后可能不一致，请核对。')
  }
  const places = lines.flatMap((t) =>
    Array.from(
      t.matchAll(
        /(?:第一次见面|初见|第一次相遇)(?:是)?在([\u4e00-\u9fa5]{2,5})/g,
      ),
      (x) => x[1],
    ),
  )
  if (new Set(places).size > 1) warns.push('初次见面的地点可能不一致。')
  return [...new Set(warns)]
}
type Check = { where: string; text: string; reason: string; index?: number }
export function issues(c: Card): Check[] {
  const source = c.kind === 'letter' ? [c.story] : c.approved
  const evidence = source.join('\n'),
    out: Check[] = []
  const privateLines = c.notes.filter(
    (x) => x.trim() && !c.approved.includes(x),
  )
  const names = [c.to, c.from]
  const clean = (s: string) => s.replace(/[，。！？、；：,?!\s]/g, '').trim()
  function check(where: string, text: string, index?: number) {
    let reason = ''
    const warn = (s: string) => {
      if (!reason.includes(s)) reason += s
    }
    const raw = text.trim()
    if (!raw) return
    const known = (t: string) => evidence.includes(t) || names.includes(t)
    if (
      privateLines.some(
        (t) => clean(t).length > 1 && clean(raw).includes(clean(t)),
      )
    )
      warn('这句话包含仅供理解的细节，建议删掉。')
    if (sensitive.test(raw))
      warn('有可能是隐私或联系方式，确认愿意让收件人看到。')
    for (const m of raw.matchAll(/[“「『"‘]([^”」』"’\n]+)[”」』"’]/g)) {
      if (!known(m[0])) warn('这句带引号的话没有对应的逐字原话。')
    }
    const unsupported = (re: RegExp) =>
      Array.from(raw.matchAll(re)).some((m) => !known(m[0]))
    if (!evidence.includes(raw) && raw !== '写给' + c.to) {
      if (
        unsupported(
          /(?:19|20)\d{2}(?:年)?|\d{1,2}月(?:\d{1,2}[日号])?|\d{1,2}日|去年|前年|昨晚|昨天|上周|上个月|那年|那晚|那天|\d+周年|[一二三四五六七八九十\d]+年前/g,
        )
      )
        warn('时间没有出现在确认的素材里。')
      if (
        unsupported(
          /北京|上海|东京|广州|巴黎|杭州|纽约|成都|深圳|南京|武汉|重庆|伦敦|香港|京都|台北|新加坡|西安|厦门|云南|大理|三亚|旧金山|[一-龥]{2,4}(?:大学|中学|车站|机场|公园|海滩|广场)|(?:去了|在|去过|到过)[一-龥]{2,4}(?=[，。！]|一起|度过|相遇)/g,
        )
      )
        warn('这里提到的地点请再核对一下。')
      if (
        unsupported(
          /小[明红王李张陈林舟宇雨雪芳安敏满强刚玲美琪菲白黑]|阿[明宁伟华丽强宝杰芳]|[A-Z][a-z]{1,18}(?=，|说|和|一起)|男友|女友|老公|老婆|爱人|前任|妹妹|哥哥|妈妈|爸爸|闺蜜|同桌|室友|大学同学/g,
        )
      )
        warn('称呼或关系没有在素材里确认。')
      if (
        !/^(等|愿|如果|希望|祝|下一次|下次|以后|哪天|找个|想和|要不要)/.test(
          raw,
        ) &&
        unsupported(
          /还记得|你说过|你曾|那次|当时|以前|那场|那场雪|那一晚|下过雪|那阵子|我们曾|你陪我|我们一起|第一次|下着雪|雪夜|毕业后/g,
        )
      )
        warn('这段回忆需要你确认，或者把它改成未来的邀请。')
    }
    if (reason) out.push({ where, text: raw, reason, index })
  }
  check('封面标题', c.title)
  check('副标题', c.sub)
  const parts = splitParts(c.body)
  parts.forEach((t, i) => check('内页', t, i))
  for (const w of conflicts(source))
    out.push({ where: '故事素材', text: '', reason: w })
  return out
}
export function changePart(
  c: Card,
  index: number,
  value: string,
): Partial<Card> | null {
  const parts = splitParts(c.body),
    old = parts[index]
  if (!old || c.locked || c.pinned.includes(old)) return null
  parts[index] = value
  const body = parts
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  if (body.length > 700 || c.pinned.some((t) => !splitParts(body).includes(t)))
    return null
  return { body }
}
export function alternatives(c: Card, index: number) {
  const raw = splitParts(c.body)[index] || ''
  const warm = /感谢|谢谢/.test(raw)
    ? '谢谢你。'
    : /见面|想你|爱你/.test(raw)
      ? '想和你见一面。'
      : '愿你每天都过得开心。'
  // Only shorten complete sentences. Never clip a subordinate clause or rewrite a quote.
  const pairs: [RegExp, string, string][] = [
    [
      /写这张卡的时候，最先想到了这件事/,
      '一提笔，就想起这件事。',
      '提笔就想起你。',
    ],
    [/有句话，还是想认真写下来/, '有句话想跟你说。', '想对你说。'],
    [
      /等下雪了，一起下楼吃碗馄饨/,
      '下雪了就约碗馄饨，好吗？',
      '等下雪，约馄饨？',
    ],
    [
      /下次见面，给彼此多留一点时间吧/,
      '下次见面，多聊一会儿吧。',
      '下次多坐会儿吧。',
    ],
    [
      /愿新的一年，有想见的人/,
      '新的一年，希望我们能常见面。',
      '愿新年常相见。',
    ],
    [
      /愿你按自己的节奏过每一天|愿你自在，慢慢来/,
      '按你喜欢的节奏，慢慢来。',
      '愿你自在。',
    ],
    [/愿今夜有暖灯，有热汤/, '愿今晚暖暖和和，睡个好觉。', '祝今夜好梦。'],
    [/一杯咖啡|喝杯咖啡/, '改天约杯咖啡吧。', '约杯咖啡？'],
    [/找个晴天，一起去看海/, '放晴了就去看海吧。', '一起看海吧？'],
    [/生日快乐/, '祝你生日快乐呀！', '生日快乐！'],
    [/有空去做几件纯粹喜欢的事/, '新的一岁，多做喜欢的事。', '愿你尽兴。'],
    [/以后|往后的日子/, '愿你慢慢享受每一天。', '愿你顺心。'],
    [/祝|希望|愿你/, '希望你过得开心，做自己喜欢的事。', '愿你安好。'],
  ]
  const protectedPart =
    /[“”「」『』"]/.test(raw) ||
    c.approved.some(
      (t) => t.replace(/[。！？]$/, '') === raw.replace(/[。！？]$/, ''),
    )
  if (protectedPart) return []
  const match = pairs.find(([re]) => re.test(raw))
  const short =
    match?.[2] ||
    raw.replace(
      /真的很|特别地|非常地|我觉得|我想说的是|我只是想说|真心地|衷心地|真心希望/g,
      '',
    )
  return [
    { label: '更像平时说话', text: match?.[1] || '有句话想亲口跟你说。' },
    { label: '少点肉麻', text: warm },
    {
      label: '再短一点',
      text: short.length < raw.length && short.length > 2 ? short : '',
    },
  ].filter((a) => a.text && a.text !== raw)
}
