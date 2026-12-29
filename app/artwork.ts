import type { Card } from './model'
import styles from './styles.json'

// A photo belongs to one draft. Each style has its own unlettered illustration.
// Sources are compared by value, never by the file name or by a person's name.
export const lake = '/proofs/lake.webp'
export const swatch = (style: number) => '/proofs/' + style + '.webp'
export const shortNames = [
  '珐琅',
  '微缩',
  '水彩',
  '抽象',
  '线框',
  '剪纸',
  '光影',
  '绘本',
  '解构',
  '丙烯',
]
export const splitCover = (id: number) =>
  styles[id - 1].requires_original_photo_display
export const hasPhoto = (c: Card) =>
  c.method === 'photo' && c.consent && !!c.photo
export function drawing(c: Card, style = c.styleID) {
  if (!hasPhoto(c)) return ''
  return c.drawings?.[style] || (c.photo === lake ? swatch(style) : '')
}
export function activeDrawing(c: Card) {
  return !c.original && c.useDrawing ? drawing(c) : ''
}
export function selectStyle(c: Card, styleID: number) {
  return {
    styleID,
    original: false,
    useDrawing: !!drawing(c, styleID),
    keepCover: true,
    coverFromStory: false,
  }
}
export function photoPatch(photo: string, styleID = 3): Partial<Card> {
  return {
    photo,
    styleID,
    focus: 50,
    scale: 100,
    photoX: 50,
    photoFit: false,
    consent: photo === lake,
    useDrawing: photo === lake,
    original: false,
    method: 'photo',
    keepCover: true,
    coverFromStory: false,
    drawings: {},
    visual: '',
  }
}
export function attachIllustration(c: Card, src: string): Partial<Card> {
  if (!hasPhoto(c) || !src) throw Error('请先选择并确认一张原照。')
  return {
    drawings: { ...c.drawings, [c.styleID]: src },
    original: false,
    useDrawing: true,
    keepCover: true,
    coverFromStory: false,
  }
}
export function savedIllustration(card: Card, shelf: Card[]) {
  if (!hasPhoto(card) || card.photo === lake || drawing(card)) return ''
  return (
    shelf.find(
      (c) => c.consent && c.photo === card.photo && c.drawings?.[card.styleID],
    )?.drawings[card.styleID] || ''
  )
}
export function proofCard(c: Card): Card {
  return {
    ...c,
    ...photoPatch(lake, c.styleID),
    title: '',
    sub: '',
    strokes: [],
  }
}

// For a diptych the printer already has the upper photo. Only the lower
// landscape painting is requested. Never pass Card, its title or its story on.
const lowerBriefs = [
  '将主体和环境重构成手工层叠剪纸。沿用照片配色，暖象牙色哑光卡纸，显出纸纤维、干净切边和柔和层间阴影，大面积留白。避免塑料感、霓虹色和复杂渐变。',
  '保留主体轮廓，以印象派柔焦和长曝光表现动态。让发丝、衣摆或环境色顺风斜向延展，点缀散落光斑，四周晕入浅白。避免生硬边框和脏暗色调。',
  '在暖米纹理纸上画复古儿童绘本。打破写实比例和光影，原有人物或宠物画成豆豆眼、圆腮红的扁平手绘造型。环境拆成独立小图案，用孔版印刷颗粒与细彩铅上色，一侧留白。避免描图和厚涂。',
  '延续背景底色，以不规则矩形切片、错位块面和纤细线条局部重构主体。保留可辨识轮廓，碎片疏密有致，四周留白。避免规则网格、马赛克或夸张立体效果。',
  '在暖白纹理纸上居中画极简手工丙烯插画。主体占画幅约65%，删减杂乱背景，四周留白。取原图最多四色，用平涂色块、干湿笔触表现纸纤维。避免卡通、水彩、3D和光滑数码感。',
]
export function photoBrief(style: number, visual: string) {
  const subject = visual.trim().slice(0, 60) || '照片中的主要景物或人物'
  if (!splitCover(style))
    return styles[style - 1].card_template
      .replace('{比例}', '5:7')
      .replace('{主体}', () => subject)
  return (
    '参考照片，只画一张 3:2 横版插画，不拼接原照，不分栏。保留「' +
    subject +
    '」和原图构图。' +
    lowerBriefs[style - 6] +
    '底部预留题字空间。画面不加文字、数字、标志或水印。'
  )
}
