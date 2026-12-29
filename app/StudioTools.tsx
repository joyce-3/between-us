'use client'
import {
  useState,
  useRef,
  useEffect,
  type PointerEvent,
  type ReactNode,
} from 'react'
import {
  Check,
  LockKeyhole,
  LockKeyholeOpen,
  Shuffle,
  Undo2,
  Redo2,
  RotateCcw,
  Trash2,
  PenLine,
  Lightbulb,
} from 'lucide-react'
import { type Card, splitParts } from './model'
import {
  drawLine,
  type Stroke,
  type Scene,
  lands,
  skies,
  props,
  inks,
  storyRecipe,
  matchScene,
} from './atelier'
import { heightOf } from './render'
import { changePart, alternatives, issues } from './review'
type Change = (p: Partial<Card>) => void
export function SceneForm({ card, apply }: { card: Card; apply: Change }) {
  const s = card.recipe
  const [keyword, setKeyword] = useState(''),
    [notice, setNotice] = useState('')
  const story =
    card.kind === 'letter' ? card.story.trim() : card.approved.join(' ')
  function modify(p: Partial<Scene>) {
    apply({ recipe: { ...s, ...p }, keepCover: true })
    setNotice('')
  }
  function picker(title: string, items: string[], k: 'sky' | 'prop' | 'land') {
    return (
      <fieldset className="pick">
        <legend>{title}</legend>
        <div className="options">
          {items.map((it, i) => (
            <button
              key={it}
              aria-pressed={s[k] === i}
              onClick={() => modify({ [k]: i })}
            >
              {it}
            </button>
          ))}
        </div>
      </fieldset>
    )
  }
  function pair() {
    const text = keyword.trim()
    if (!text) return
    const { hits, scene } = matchScene(text, card.occasion)
    if (!hits) {
      setNotice('暂时没有匹配到画面。试试下方的元素，或直接上传自己的照片。')
      return
    }
    apply({ recipe: scene, keepCover: true, coverFromStory: false })
    setNotice('已按关键词搭配，画面描述不会写入祝福。')
  }
  return (
    <section className="scenes">
      <p className="hint">
        <Lightbulb size={17} />
        {story
          ? card.keepCover
            ? '已保留你选的搭配。也可以按故事重新挑选。'
            : '已根据你确认的内容推荐元素，随时可以换。'
          : '选一处风景，放上你们的小物件。也可以输入关键词试一试。'}
      </p>
      <div className="pairscene">
        <input
          value={keyword}
          aria-label="封面关键词"
          placeholder="比如，海边、日落和一杯咖啡"
          maxLength={60}
          onChange={(e) => {
            setKeyword(e.target.value)
            setNotice('')
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) pair()
          }}
        />
        <button className="secondary" disabled={!keyword.trim()} onClick={pair}>
          搭配
        </button>
      </div>
      {notice && (
        <p role="status" className="muted">
          {notice}
        </p>
      )}
      {picker('风景', lands, 'land')}
      {picker('天空', skies, 'sky')}
      {picker('小物件', props, 'prop')}
      {s.prop !== 0 && (
        <div className="sliders sceneSlide">
          <label>
            位置
            <input
              type="range"
              aria-label="小物件位置"
              min={0}
              max={100}
              value={s.shift}
              onChange={(e) => modify({ shift: +e.target.value })}
            />
          </label>
          <label>
            大小
            <input
              type="range"
              aria-label="小物件大小"
              min={62}
              max={114}
              value={s.scale}
              onChange={(e) => modify({ scale: +e.target.value })}
            />
          </label>
        </div>
      )}
      <div className="rowtop tonePick">
        <b>色调</b>
        <div className="swatches">
          {inks.map((it, i) => (
            <button
              key={it.name}
              aria-label={it.name}
              title={it.name}
              aria-pressed={i === s.ink}
              style={{
                background:
                  'linear-gradient(130deg,' +
                  it.hues[0] +
                  ' 0 45%,' +
                  it.hues[1] +
                  ' 45% 69%,' +
                  it.hues[2] +
                  ' 69%)',
              }}
              onClick={() => modify({ ink: i })}
            >
              {i === s.ink && <Check size={17} />}
            </button>
          ))}
        </div>
      </div>
      <div className="actions scenehelpers">
        <button
          className="link"
          onClick={() => modify({ seed: (s.seed + 524287) >>> 0 })}
        >
          <Shuffle size={16} />
          换个构图
        </button>
        {story && (
          <button
            className="link"
            onClick={() => {
              modify(storyRecipe(card))
              setKeyword('')
              apply({ keepCover: false, coverFromStory: true })
            }}
          >
            <RotateCcw size={16} />
            按故事重配
          </button>
        )}
      </div>
    </section>
  )
}
export function Doodle({
  card,
  back,
  base,
  done,
}: {
  card: Card
  back: () => void
  base: ReactNode
  done: (strokes: Stroke[]) => void
}) {
  const [strokes, setStrokes] = useState<Stroke[]>(card.strokes),
    [future, setFuture] = useState<Stroke[]>([])
  const pad = useRef<HTMLCanvasElement>(null),
    line = useRef<Stroke | null>(null),
    id = useRef(-1)
  const [color, ink] = useState('#b62d30'),
    [size, width] = useState(10)
  const colors = [
    ['朱红', '#b62d30'],
    ['象牙白', '#fff9e2'],
    ['明黄', '#ffcb58'],
    ['松绿', '#174e43'],
    ['蓝黑', '#142131'],
    ['粉色', '#ff9ca0'],
  ]
  const redraw = () => {
    const el = pad.current!
    const g = el.getContext('2d')!
    g.clearRect(0, 0, el.width, el.height)
    for (const s of strokes) drawLine(g, s, el.width, el.height)
  }
  useEffect(redraw, [strokes])
  function point(e: PointerEvent<HTMLCanvasElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    return [
      (e.clientX - box.left) / box.width,
      (e.clientY - box.top) / box.height,
    ]
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const t = line.current
    if (!t || e.pointerId !== id.current) return
    const p = point(e),
      last = t.path.at(-1)!
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.001) return
    t.path.push(p)
    const el = pad.current!
    drawLine(
      el.getContext('2d')!,
      { ...t, path: [last, p] },
      el.width,
      el.height,
    )
  }
  function end(e: PointerEvent<HTMLCanvasElement>) {
    if (e.pointerId !== id.current || !line.current) return
    move(e)
    setStrokes([...strokes, line.current])
    setFuture([])
    line.current = null
    id.current = -1
  }
  return (
    <div className="sketch">
      <h2>画上你的记号</h2>
      <p className="muted">
        用手指或鼠标画在封面上。可以撤销，换封面也会保留笔迹。
      </p>
      <div className="drawing">
        {base}
        <canvas
          className="pad"
          aria-label="在封面上手绘"
          width="1200"
          height={heightOf(card)}
          ref={pad}
          onPointerDown={(e) => {
            if (line.current || e.button !== 0) return
            id.current = e.pointerId
            e.currentTarget.setPointerCapture(e.pointerId)
            line.current = { size, color, path: [point(e)] }
            drawLine(
              e.currentTarget.getContext('2d')!,
              line.current,
              1200,
              heightOf(card),
            )
          }}
          onPointerMove={move}
          onPointerUp={end}
          onLostPointerCapture={end}
          onPointerCancel={() => {
            line.current = null
            redraw()
          }}
        />
      </div>
      <div className="swatches">
        {colors.map(([name, hex]) => (
          <button
            key={name}
            aria-label={name}
            aria-pressed={color === hex}
            style={{
              backgroundColor: hex,
              color: hex === '#fff9e2' ? '#253841' : 'white',
            }}
            onClick={() => ink(hex)}
          >
            {color === hex && <Check size={16} />}
          </button>
        ))}
      </div>
      <div className="drawtools">
        <label>
          笔宽
          <input
            aria-label="画笔宽度"
            min={3}
            max={38}
            type="range"
            value={size}
            onChange={(e) => width(+e.target.value)}
          />
        </label>
        <button
          disabled={!strokes.length}
          className="link"
          onClick={() => {
            setFuture([...future, strokes.at(-1)!])
            setStrokes(strokes.slice(0, -1))
          }}
        >
          <Undo2 size={16} />
          撤销
        </button>
        <button
          disabled={!future.length}
          className="link"
          onClick={() => {
            setStrokes([...strokes, future.at(-1)!])
            setFuture(future.slice(0, -1))
          }}
        >
          <Redo2 size={16} />
          重做
        </button>
        <button
          disabled={!strokes.length}
          className="link"
          onClick={() => {
            setFuture(strokes.slice().reverse())
            setStrokes([])
          }}
        >
          清空
        </button>
      </div>
      <div className="rowtop">
        <button className="secondary" onClick={back}>
          取消
        </button>
        <button className="primary" onClick={() => done(strokes)}>
          保存笔迹
        </button>
      </div>
    </div>
  )
}
export function Sentences({
  card,
  done,
  initial = -1,
}: {
  card: Card
  done: (change: Partial<Card>) => void
  initial?: number
}) {
  const [work, set] = useState(card),
    [index, select] = useState(initial),
    [err, error] = useState('')
  const [draft, write] = useState(splitParts(card.body)[initial] || '')
  const parts = splitParts(work.body)
  function choose(i: number) {
    select(i)
    write(parts[i] || '')
    error('')
  }
  function replace(value: string) {
    const patch = changePart(work, index, value)
    if (!patch) {
      error('请保留锁定的句子与分隔标点，全文最多 700 字。')
      return
    }
    set({ ...work, ...patch })
    choose(-1)
  }
  const locked = work.pinned.includes(parts[index])
  const flags = issues(work)
  return (
    <div className="sentenceDesk">
      <h2>逐句修改</h2>
      {index < 0 ? (
        <>
          <p className="muted">
            点一句就能改写。锁住想保留的句子，其余文字仍能单独改。
          </p>
          <div className="sentences">
            {parts.map((t, i) => {
              if (!t.trim()) return null
              const pinned = work.pinned.includes(t)
              const flag = flags.find((x) => x.index === i)
              return (
                <div className="rowtop" key={i}>
                  <button disabled={pinned} onClick={() => choose(i)}>
                    <span>
                      {t}
                      {flag && <small>{flag.reason}</small>}
                    </span>
                    {!pinned && <PenLine size={15} />}
                  </button>
                  <button
                    className="link"
                    aria-pressed={pinned}
                    onClick={() =>
                      set({
                        ...work,
                        pinned: pinned
                          ? work.pinned.filter((x) => x !== t)
                          : [...work.pinned, t],
                      })
                    }
                  >
                    {pinned ? (
                      <>
                        <LockKeyhole size={15} />
                        已锁定
                      </>
                    ) : (
                      <>
                        <LockKeyholeOpen size={15} />
                        锁定
                      </>
                    )}
                  </button>
                </div>
              )
            })}
          </div>
          <button
            className="primary full"
            onClick={() => done({ body: work.body, pinned: work.pinned })}
          >
            保存到内页
          </button>
        </>
      ) : (
        <>
          <p className="muted">
            试一试不同说法，也可以直接改字。替换前请核对人名、时间和原话。
          </p>
          <p className="oldline">{parts[index]}</p>
          {!alternatives(work, index).length && (
            <p className="muted">
              这句含有原话或已确认的细节，你可以亲手改写。
            </p>
          )}
          <div className="options">
            {alternatives(work, index).map((a) => (
              <button
                key={a.label}
                disabled={locked}
                onClick={() => write(a.text)}
              >
                {a.label}
              </button>
            ))}
          </div>
          <textarea
            aria-label="修改这句话"
            rows={4}
            maxLength={700}
            value={draft}
            readOnly={locked}
            onChange={(e) => write(e.target.value)}
          />
          {err && <p role="alert">{err}</p>}
          <div className="actions">
            <button className="link" onClick={() => choose(-1)}>
              返回
            </button>
            <button
              className="link"
              disabled={locked}
              onClick={() => replace('')}
            >
              <Trash2 size={16} />
              删掉
            </button>
            <button
              disabled={locked || !draft.trim()}
              className="primary"
              onClick={() => replace(draft)}
            >
              替换这句
            </button>
          </div>
        </>
      )}
    </div>
  )
}
