'use client'
import { useState, useRef, useEffect, type ReactNode } from 'react'
import {
  Check,
  Copy,
  Download,
  ImagePlus,
  SlidersHorizontal,
  Palette,
  RotateCcw,
  LockKeyhole,
  FolderHeart,
} from 'lucide-react'
import { type Card, motifs, aiBrief, writingBrief } from './model'
import { referencePhoto, getPhoto } from './render'
import {
  activeDrawing,
  hasPhoto,
  lake,
  swatch,
  shortNames,
  splitCover,
  selectStyle,
  drawing,
  photoPatch,
  attachIllustration,
  savedIllustration,
} from './artwork'

type Change = (p: Partial<Card>) => void
function StyleStrip({
  style,
  pick,
  marks = {},
}: {
  style: number
  pick: (i: number) => void
  marks?: Record<number, string>
}) {
  const two = splitCover(style)
  const [pair, setPair] = useState(two ? [3, style] : [style, 6])
  function select(i: number) {
    setPair(two === splitCover(i) ? (two ? [pair[0], i] : [i, pair[1]]) : pair)
    pick(i)
  }
  return (
    <div className="styleDesk">
      <div className="rowtop">
        <div className="paperChoice" role="group" aria-label="封面构图">
          <button
            aria-pressed={!two}
            onClick={() => {
              if (two) select(pair[0])
            }}
          >
            单幅插画
          </button>
          <button
            aria-pressed={two}
            onClick={() => {
              if (!two) select(pair[1])
            }}
          >
            上下双联
          </button>
        </div>
        <span className="ratio">{two ? '3 : 4' : '5 : 7'}</span>
      </div>
      <div className="stylestrip" role="group" aria-label="画风样张">
        {Array.from({ length: 5 }, (_, j) => j + (two ? 6 : 1)).map((i) => (
          <button
            key={i}
            aria-pressed={i === style}
            onClick={() => select(i)}
            aria-label={motifs[i - 1].name}
            title={motifs[i - 1].name}
          >
            <span className={'miniProof' + (two ? ' halfview' : '')}>
              {two && <img src={lake} alt="" />}
              <img src={swatch(i)} alt="" />
              {i === style ? (
                <i>
                  <Check size={13} strokeWidth={3} />
                </i>
              ) : marks[i] ? (
                <i className="hasInk">
                  <FolderHeart size={12} />
                </i>
              ) : null}
            </span>
            {shortNames[i - 1]}
          </button>
        ))}
      </div>
    </div>
  )
}
export function PhotoShowcase({ start }: { start: (i: number) => void }) {
  const [style, setStyle] = useState(3)
  const dual = splitCover(style)
  return (
    <section className="wrap proofIntro">
      <div className="examples">
        <div className="photoprint">
          <img src={lake} loading="lazy" alt="样片原图，夕阳下的湖边小屋" />
          <span>By the lake</span>
        </div>
        <div className={'keepsake' + (dual ? ' halfview' : '')}>
          {dual && <img loading="lazy" src={lake} alt="" />}
          <img
            src={swatch(style)}
            loading="lazy"
            alt={motifs[style - 1].name + '样张'}
          />
        </div>
      </div>
      <div className="proofInfo">
        <h2>同一张照片，十种画风</h2>
        <p>用湖边小屋的样片挑一款，再换成你们的照片。</p>
        <StyleStrip style={style} pick={setStyle} />
        <button className="primary" onClick={() => start(style)}>
          <Palette size={18} />用{shortNames[style - 1]}做封面
        </button>
      </div>
    </section>
  )
}
export function photoState(c: Card) {
  if (!hasPhoto(c)) return '画风样张'
  if (c.original) return c.photo === lake ? '原始样片' : '我的原照'
  if (activeDrawing(c))
    return c.photo === lake && !c.drawings[c.styleID]
      ? '示例画稿'
      : '已导入画稿'
  return '本机效果'
}
function PhotoPosition({ card: c, apply }: { card: Card; apply: Change }) {
  return (
    <details className="cropOptions">
      <summary>
        <SlidersHorizontal size={15} />
        调整照片位置
      </summary>
      {c.original && (
        <label className="consent">
          <input
            type="checkbox"
            checked={c.photoFit}
            onChange={(e) => apply({ photoFit: e.target.checked })}
          />
          保留完整照片，空白处衬暖白纸
        </label>
      )}
      {!(c.photoFit && c.original) && (
        <div className="sliders photoSlide">
          {(['photoX', 'focus', 'scale'] as const).map((key, i) => {
            const label = ['左右', '上下', '缩放'][i]
            return (
              <label key={key}>
                {label}
                <input
                  aria-label={'照片' + label}
                  type="range"
                  min={i === 2 ? 100 : 0}
                  max={i === 2 ? 200 : 100}
                  value={c[key]}
                  onChange={(e) => apply({ [key]: +e.target.value })}
                />
              </label>
            )
          })}
          <button
            className="link"
            onClick={() => apply({ photoX: 50, focus: 50, scale: 100 })}
          >
            <RotateCcw size={14} />
            居中
          </button>
        </div>
      )}
    </details>
  )
}
export function PhotoStudio({
  card: c,
  apply,
  photoFields,
  showTransfer,
  shelf,
}: {
  card: Card
  apply: Change
  photoFields: ReactNode
  showTransfer: () => void
  shelf: Card[]
}) {
  const has = hasPhoto(c),
    two = splitCover(c.styleID)
  const old = savedIllustration(c, shelf)
  return (
    <div className="photoStudio">
      {photoFields}
      {!c.photo && (
        <div className="sampleUse">
          <span>
            <img alt="" src={lake} />
            湖边小屋
          </span>
          <button
            className="link"
            onClick={() => apply(photoPatch(lake, c.styleID))}
          >
            用样片试做
          </button>
        </div>
      )}
      <StyleStrip
        style={c.styleID}
        marks={c.drawings}
        pick={(i) => apply(selectStyle(c, i))}
      />
      <div className="styleTitle">
        <b>{motifs[c.styleID - 1].name}</b>
        <span>{two ? '上半原照，下半创作' : '整幅画面'}</span>
      </div>
      {has ? (
        <div className="editPhoto">
          <div className="photoSource" role="group" aria-label="当前使用的画面">
            <button
              aria-pressed={c.original}
              onClick={() => apply({ original: true, useDrawing: false })}
            >
              原照
            </button>
            <button
              aria-pressed={!c.original && !activeDrawing(c)}
              onClick={() =>
                apply({ original: false, useDrawing: false, printVersion: 2 })
              }
            >
              本机效果
            </button>
            {drawing(c) && (
              <button
                aria-pressed={!!activeDrawing(c)}
                onClick={() => apply({ original: false, useDrawing: true })}
              >
                {c.photo === lake && !c.drawings[c.styleID]
                  ? '示例画稿'
                  : '我的画稿'}
              </button>
            )}
          </div>
          {old && (
            <button
              className="link previousInk"
              onClick={() => apply(attachIllustration(c, old))}
            >
              <FolderHeart size={15} />
              沿用这张照片上次的{shortNames[c.styleID - 1]}画稿
            </button>
          )}
          {(!activeDrawing(c) || two) && (
            <PhotoPosition card={c} apply={apply} />
          )}
          <p className="caption">
            {activeDrawing(c)
              ? two
                ? '原照和画稿分开保存。调整原照不会重画下半幅。'
                : '底图已保留，标题、署名和手绘可以单独改。'
              : '本机效果用滤镜处理照片。想重新绘制，可以复制提示词，再导入画稿。'}
          </p>
          <button className="transferLink" onClick={showTransfer}>
            <ImagePlus size={18} />
            转绘提示词与画稿导入
          </button>
        </div>
      ) : (
        <p className="caption">
          {c.photo
            ? '勾选允许使用照片后，就能在本机试效果。'
            : '缩略图是画风样张。用自己的照片可以在本机试滤镜，或导入单独绘制的画稿。'}
        </p>
      )}
    </div>
  )
}

export function Transfer({
  card: c,
  apply,
  copy,
  done,
}: {
  card: Card
  apply: Change
  copy: (t: string) => void
  done: (p: Partial<Card>) => void
}) {
  const [error, onError] = useState(''),
    [working, setWorking] = useState(false),
    [saved, setSaved] = useState(false)
  const file = useRef<HTMLInputElement>(null),
    busy = useRef(false)
  const two = splitCover(c.styleID)
  async function importImage(image?: File) {
    if (!image || busy.current) return
    busy.current = true
    setWorking(true)
    onError('')
    try {
      const src = await getPhoto(image)
      const im = new Image()
      im.src = src
      await im.decode()
      if (two ? im.width <= im.height : im.width >= im.height) {
        onError(
          two
            ? '双联款只需要 3:2 的横版画稿。上半张原照由网页保留。'
            : '单幅款需要 5:7 的竖版插画。横版作品也可以在「上下双联」中使用。',
        )
        return
      }
      if (
        c.drawings[c.styleID] &&
        c.drawings[c.styleID] !== src &&
        !window.confirm('这款画风已经有画稿。用新画稿替换它吗？')
      )
        return
      done(attachIllustration(c, src))
    } catch (e) {
      onError(e instanceof Error ? e.message : '无法读取画稿。')
    } finally {
      busy.current = false
      setWorking(false)
    }
  }
  useEffect(() => {
    const paste = (event: ClipboardEvent) => {
      const f = event.clipboardData?.files[0]
      if (f && f.type.startsWith('image/')) {
        event.preventDefault()
        void importImage(f)
      }
    }
    window.addEventListener('paste', paste)
    return () => window.removeEventListener('paste', paste)
  })
  async function reference() {
    if (busy.current) return
    busy.current = true
    setWorking(true)
    onError('')
    try {
      const url = URL.createObjectURL(await referencePhoto(c))
      const a = document.createElement('a')
      a.download = 'Between-Us-reference.jpg'
      a.href = url
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      setSaved(true)
    } catch (e) {
      onError(e instanceof Error ? e.message : '参考图下载失败。')
    } finally {
      busy.current = false
      setWorking(false)
    }
  }
  return (
    <div className="transfer">
      <div className="briefHeading">
        <img src={swatch(c.styleID)} alt="画风样张" />
        <div>
          <h2>{motifs[c.styleID - 1].name}</h2>
          <p>
            {two
              ? '只需一张 3:2 横版画稿，上半幅沿用原照。'
              : '只需一张 5:7 竖版画稿，文字回到这里再排。'}
          </p>
        </div>
      </div>
      <p>
        把参考图和提示词一起发给你常用的绘图工具，再把结果带回来。本站不会代发，外部服务可能收费。
      </p>
      <label>
        想保留的景物 <span className="caption">选填，不用写人名或故事</span>
        <input
          value={c.visual}
          aria-label="想保留的景物"
          onChange={(e) => apply({ visual: e.target.value })}
          maxLength={60}
          placeholder="比如，山坡、森林和蓝绿色的湖面"
        />
      </label>
      <textarea readOnly aria-label="转绘提示词" value={aiBrief(c)} rows={4} />
      <div className="transferActions">
        <button className="secondary" onClick={reference} disabled={working}>
          <Download size={16} />
          {saved ? '再次下载' : '下载参考图'}
        </button>
        <button className="primary" onClick={() => copy(aiBrief(c))}>
          <Copy size={16} />
          复制提示词
        </button>
      </div>
      <input
        ref={file}
        type="file"
        aria-label="选择画稿"
        hidden
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          void importImage(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <button
        className="upload inkDrop"
        disabled={working}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          void importImage(e.dataTransfer.files[0])
        }}
        onClick={() => file.current?.click()}
      >
        <ImagePlus />
        {working ? '正在读取…' : '导入画稿'}
        <span>也可拖入或粘贴图片</span>
      </button>
      {error && (
        <p className="caution" role="alert">
          {error}
        </p>
      )}
      <p className="caption">
        <LockKeyhole size={14} />{' '}
        提示词只含画风和填入的景物。存草稿后，可以下次再回来导入。
      </p>
    </div>
  )
}

export function WritingTransfer({
  card,
  copy,
  choose,
}: {
  card: Card
  copy: (s: string) => void
  choose: (v: string, versions: string[]) => void
}) {
  const [selected, setSelected] = useState(() => card.approved.slice(0, 3))
  const [pasted, setPasted] = useState(() =>
    card.writingOptions.join('\n---\n'),
  )
  const versions = pasted
    .trim()
    .split(/\r?\n\s*---\s*\r?\n/g)
    .map((x) => x.trim())
    .filter(Boolean)
  return (
    <>
      <h2>用自己的 AI 写祝福</h2>
      <p>
        选最多三条已确认的回忆，一次写三版。已贴回的版本可以在草稿中切换，定稿只保留选中的祝福。
      </p>
      {card.approved.length > 0 && (
        <div className="shortlist">
          {card.approved.map((t) => (
            <label key={t} className="consent">
              <input
                type="checkbox"
                checked={selected.includes(t)}
                disabled={selected.length >= 3 && !selected.includes(t)}
                onChange={(e) =>
                  setSelected(
                    e.target.checked
                      ? [...selected, t]
                      : selected.filter((v) => v !== t),
                  )
                }
              />
              {t}
            </label>
          ))}
        </div>
      )}
      <textarea
        aria-label="写作提示词"
        rows={4}
        readOnly
        value={writingBrief(card, selected)}
      />
      <button
        className="secondary"
        onClick={() => copy(writingBrief(card, selected))}
      >
        <Copy />
        复制写作提示词
      </button>
      <label>
        贴回祝福，选一版放进内页
        <textarea
          aria-label="贴回内页祝福"
          rows={4}
          placeholder="可只贴一版。多版请用单独一行 --- 分隔。"
          maxLength={2400}
          value={pasted}
          onChange={(e) => setPasted(e.target.value)}
        />
      </label>
      {versions.length > 3 ? (
        <p className="caution">请保留最多三版。</p>
      ) : (
        versions.map((v, i) => (
          <button
            key={i}
            className="selectWriting"
            disabled={v.length > 700}
            onClick={() =>
              choose(
                v,
                versions.filter((x) => x.length <= 700),
              )
            }
          >
            {versions.length > 1 && <span>{v}</span>}
            <b>
              {v.length > 700
                ? '请精简到 700 字以内'
                : versions.length === 1
                  ? '使用这段祝福'
                  : '选第' + (i + 1) + '版'}
            </b>
          </button>
        ))
      )}
    </>
  )
}
