'use client'
import { useState, useEffect, useRef, type ReactNode } from 'react'
import {
  PenLine,
  Heart,
  ChevronLeft,
  ChevronRight,
  Palette,
  Brush,
  ShieldCheck,
  CircleAlert,
  X,
  Menu,
  Plus,
  Trash2,
  Check,
  Copy,
  Printer,
  Share2,
  Download,
  FileImage,
  Image as Picture,
  Mail,
  Bookmark,
  FolderHeart,
  WandSparkles,
  LoaderCircle,
  LockKeyhole,
  ZoomIn,
  RotateCcw,
  Send,
  Images,
} from 'lucide-react'
import {
  type Card,
  example,
  piece,
  demoCard,
  art,
  tags,
  subjects,
  relations,
  prompt,
  question,
  splitNotes,
  motifs,
  draftKey,
  newCard,
  libraryAction,
  greetings,
  aiBrief,
  reuseCover,
  defaults,
  designFields,
  type Idea,
} from './model'
import {
  getPhoto,
  paint,
  exportArt,
  fonts,
  colors,
  heightOf,
  releasePhotos,
} from './render'
import {
  PhotoStudio,
  Transfer,
  PhotoShowcase,
  WritingTransfer,
  photoState,
} from './PhotoStudio'
import { hasPhoto, photoPatch, proofCard, splitCover } from './artwork'
import { storyRecipe, sceneName } from './atelier'
import { SceneForm, Doodle, Sentences } from './StudioTools'
import {
  backgroundOptions,
  cautions,
  changeCard,
  drafts,
  confirmNote,
  editNote,
  issues,
  conflicts,
  cleanForShelf,
} from './review'
function HeartLine() {
  return (
    <svg
      className="heart-line"
      viewBox="0 0 161 65"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 45C21 27 57 32 81 49C85 52 89 56 88 53C85 24 70 7 60 15C48 26 73 54 86 51C87 22 102 0 116 7C133 16 105 46 86 52C117 39 134 40 158 50"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3.2"
      />
    </svg>
  )
}
function Dialog({
  close,
  children,
  title,
  wide = false,
}: {
  close: () => void
  children: ReactNode
  title: string
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    const ov = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ov
      d.close()
    }
  }, [])
  return (
    <dialog
      className={wide ? 'wide' : ''}
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modalbody">
        <button className="circle close" aria-label="关闭" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
function Preview({ card, inside }: { card: Card; inside: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let canceled = false
    const timer = setTimeout(() => {
      paint(card, inside)
        .then((cn) => {
          if (canceled || !ref.current) return
          const el = ref.current
          el.width = cn.width
          el.height = cn.height
          el.getContext('2d')!.drawImage(cn, 0, 0)
          setErr('')
        })
        .catch((e) => {
          if (!canceled) setErr(e.message)
        })
    }, 40)
    return () => {
      canceled = true
      clearTimeout(timer)
    }
  }, [card, inside])
  return (
    <div
      className="preview"
      style={{ aspectRatio: '1200 / ' + heightOf(card) }}
    >
      {err && <span className="error">{err}</span>}
      <canvas
        ref={ref}
        width="1200"
        height={heightOf(card)}
        aria-label={inside ? '内页预览' : '封面预览'}
      />
    </div>
  )
}
function Tabs({
  items,
  value,
  on,
}: {
  items: string[]
  value: string
  on: (v: string) => void
}) {
  return (
    <div className="options">
      {items.map((t) => (
        <button key={t} aria-pressed={value === t} onClick={() => on(t)}>
          {t}
        </button>
      ))}
    </div>
  )
}
function Label({
  text,
  children,
  note,
}: {
  text: string
  children: ReactNode
  note?: string
}) {
  return (
    <div className="field">
      <div className="rowtop">
        <b>{text}</b>
        {note && <span>{note}</span>}
      </div>
      {children}
    </div>
  )
}
const steps = ['写下故事', '挑选文案', '选择画面', '编辑定稿'],
  storageName = 'between-us-favourites-v1'
const folderTabs = ['我的作品', '草稿', '收藏']
export default function Page() {
  const [screen, setScreen] = useState('home'),
    [menu, setMenu] = useState(false),
    [modal, show] = useState('')
  const [current, setCurrent] = useState(11),
    [card, set] = useState<Card>(() => newCard()),
    [inside, flip] = useState(false)
  const [filter, filterBy] = useState('全部'),
    [liked, like] = useState<number[]>([]),
    [collection, collect] = useState<Card[]>([])
  const [folder, openFolder] = useState('我的作品'),
    [pending, ask] = useState<Card | null>(null),
    [destination, target] = useState('home')
  const [toast, notify] = useState(''),
    [err, warn] = useState(''),
    [busy, working] = useState(''),
    [sentence, editSentence] = useState(-1),
    [promptStyle, choosePromptStyle] = useState(1)
  const [ink, setInk] = useState('文字'),
    [loadErr, dbError] = useState(false),
    [dirty, mark] = useState(false)
  const [scr, screenShot] = useState(''),
    [manual, setManual] = useState('')
  const rail = useRef<HTMLDivElement>(null),
    timer = useRef(0),
    upload = useRef<HTMLInputElement>(null),
    shot = useRef<HTMLInputElement>(null),
    lastScreen = useRef('home')
  const front = screen === 'home',
    writing = screen === 'write',
    gallery = screen === 'gallery'
  const change = (p: Partial<Card>) => {
    mark(true)
    warn('')
    set((old) => changeCard(old, p))
  }
  const msg = (v: string) => {
    clearTimeout(timer.current)
    notify(v)
    timer.current = window.setTimeout(() => notify(''), 3000)
  }
  const close = () => {
    if (busy) return
    show('')
    setManual('')
    screenShot('')
    warn('')
    notify('')
  }
  const navigate = (v: string, force = false) => {
    if (busy && !force) return
    setMenu(false)
    if (!force && writing && dirty) {
      target(v)
      show('leave')
      return
    }
    if (v !== 'write') {
      releasePhotos()
      lastScreen.current = v
      set(newCard())
      mark(false)
    }
    if (v === 'mine') openFolder('我的作品')
    filterBy('全部')
    setScreen(v)
    show('')
    warn('')
    notify('')
    screenShot('')
    setManual('')
    window.scrollTo(0, 0)
    if (location.hash !== '#' + v) history.pushState(null, '', '#' + v)
  }
  useEffect(() => {
    const initial = location.hash.slice(1)
    if (['gallery', 'mine'].includes(initial)) {
      setScreen(initial)
      lastScreen.current = initial
    }
    if (initial === 'write') history.replaceState(null, '', '#home')
    try {
      like(JSON.parse(localStorage.getItem(storageName) || '[]'))
    } catch {}
    libraryAction('read')
      .then(collect)
      .catch(() => dbError(true))
  }, [])
  useEffect(() => {
    const guard = (e: BeforeUnloadEvent) => {
      if (writing && dirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    const back = () => {
      const value = location.hash.slice(1),
        dest = ['gallery', 'mine'].includes(value) ? value : 'home'
      if (writing && dirty) {
        history.pushState(null, '', '#write')
        target(dest)
        show('leave')
        return
      }
      navigate(dest, true)
    }
    window.addEventListener('beforeunload', guard)
    window.addEventListener('popstate', back)
    return () => {
      window.removeEventListener('beforeunload', guard)
      window.removeEventListener('popstate', back)
    }
  }, [screen, dirty])
  function fav(n: number) {
    const arr = liked.includes(n) ? liked.filter((x) => x !== n) : [...liked, n]
    like(arr)
    try {
      localStorage.setItem(storageName, JSON.stringify(arr))
      msg(arr.includes(n) ? '已收藏到「我的贺卡」' : '已取消收藏')
    } catch {
      msg('当前浏览器无法持久保存收藏')
    }
  }
  const start = (n = 0, old?: Card) => {
    releasePhotos()
    set(old || newCard(n))
    flip(false)
    setInk('文字')
    mark(false)
    navigate('write', true)
    if (old?.final) show('download')
  }
  const coverStart = () =>
    start(0, {
      ...newCard(),
      step: 3,
      coverFirst: true,
      method: 'scene',
      recipe: storyRecipe(newCard()),
    })
  const photoStart = (styleID = 3) =>
    start(0, {
      ...newCard(),
      ...photoPatch('', styleID),
      keepCover: false,
      step: 3,
      coverFirst: true,
    })
  const again = (source: Card) => {
    start(0, reuseCover(source))
    msg('已沿用封面。称呼、故事和手绘已留在上一张卡里。')
  }
  const sampleOnly = card.method === 'photo' && !hasPhoto(card)
  const displayed = sampleOnly ? proofCard(card) : card
  const proofAvailable = sampleOnly && !card.photo
  const coverLabel =
    card.method === 'scene'
      ? sceneName(card.recipe)
      : card.method === 'photo'
        ? card.original
          ? '我的照片'
          : motifs[card.styleID - 1].name + ' · ' + photoState(card)
        : card.method === 'custom'
          ? '我的插画'
          : piece(card.design).name
  const save = async (final = false, leave = false) => {
    try {
      const keepFinished =
        !final && collection.some((c) => c.key === card.key && c.final)
      const item = {
        ...(final ? cleanForShelf(card) : card),
        final,
        updated: Date.now(),
        key: (!keepFinished && card.key) || crypto.randomUUID(),
      }
      collect(await libraryAction('write', item))
      dbError(false)
      set(item)
      mark(false)
      if (leave) navigate(destination, true)
      else if (final) show('download')
      else msg('草稿已保存在此浏览器')
    } catch {
      dbError(true)
      if (final) show('download')
      else warn('当前浏览器无法保存。请检查储存空间，或直接导出图片。')
    }
  }
  const finish = async (confirmed = false) => {
    if (!card.to.trim() || !card.body.trim()) {
      warn(!card.to.trim() ? '请填写收件人称呼。' : '请在内页写下祝福。')
      flip(true)
      setInk('文字')
      return
    }
    if (!confirmed && issues(card).length) {
      show('reviewText')
      return
    }
    try {
      working('定稿')
      if (sampleOnly) throw Error('请先确认一张照片。')
      await Promise.all([paint(card, true), paint(card, false)])
      await save(true)
    } catch (e: any) {
      warn(e.message)
      flip(true)
    } finally {
      working('')
    }
  }
  const next = (step: number, more: Partial<Card> = {}) => {
    change({ review: false, ...more, step })
    flip(false)
    setInk('文字')
    show('')
    notify('')
    window.scrollTo(0, 0)
  }
  const openSample = (n: number) => {
    setCurrent(n)
    flip(false)
    show('example')
  }
  const galleryItem = (n: number) => {
    const a = piece(n)
    return (
      <div key={n} className="thumb">
        <button
          className="artbtn"
          onClick={() => openSample(n)}
          aria-label={'查看' + a.name}
        >
          <div className="crop">
            <img loading="lazy" src={a.url} alt={a.name} />
          </div>
          <strong>{a.name}</strong>
          <span>{a.style.name}</span>
        </button>
        <button
          className="circle like"
          aria-pressed={liked.includes(n)}
          aria-label={(liked.includes(n) ? '取消收藏' : '收藏') + a.name}
          onClick={() => fav(n)}
        >
          <Heart size={18} fill={liked.includes(n) ? 'currentColor' : 'none'} />
        </button>
      </div>
    )
  }
  function scrollByPage(delta: number) {
    const r = rail.current
    if (!r) return
    const offset =
        r.children[1].getBoundingClientRect().left -
        r.children[0].getBoundingClientRect().left,
      end = r.scrollWidth - r.clientWidth
    const times = Math.max(1, Math.floor((r.clientWidth + 25) / offset))
    r.scrollTo({
      left:
        delta < 0 && r.scrollLeft < 1
          ? end
          : delta > 0 && r.scrollLeft >= end - 1
            ? 0
            : r.scrollLeft + offset * times * delta,
      behavior: 'smooth',
    })
  }
  const heading = (v: string) => (
    <h2 className="sectiontitle">
      {v}
      <svg
        width="25"
        height="25"
        viewBox="0 0 25 25"
        fill="none"
        aria-hidden="true"
      >
        <path
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.4"
          d="M4 10L6 2M11 13L19 5M14 19L23 17"
        />
      </svg>
    </h2>
  )
  const pageHome = (
    <>
      <section className="hero">
        <div className="hero-art">
          <img
            fetchPriority="high"
            src="/art/hero.webp"
            width="1536"
            height="1024"
            alt="一张画着雪中小屋的水彩贺卡，叠在红信封上"
          />
        </div>
        <div className="wrap intro">
          <h1>
            把回忆，
            <HeartLine />
            <br />
            写成一张贺卡<span>。</span>
          </h1>
          <p>
            挑一张喜欢的照片，写几句心里话。
            <br />
            把只有你们才懂的瞬间，送给在意的人。
          </p>
          <div className="actions heroactions">
            <button className="primary large" onClick={() => photoStart()}>
              <Picture />
              用照片做贺卡
            </button>
            <button className="showexample" onClick={() => start()}>
              <PenLine />
              从故事开始
            </button>
          </div>
        </div>
      </section>
      <section className="wrap discovery">
        <div className="rowtop">
          {heading('贺卡灵感')}
          <div className="tools">
            <button className="all" onClick={() => navigate('gallery')}>
              查看全部
            </button>
            <button
              className="circle"
              onClick={() => scrollByPage(-1)}
              aria-label="上一组"
            >
              <ChevronLeft />
            </button>
            <button
              className="circle"
              onClick={() => scrollByPage(1)}
              aria-label="下一组"
            >
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="rail" ref={rail}>
          {art.map((a) => galleryItem(a.id))}
        </div>
      </section>
      <PhotoShowcase start={photoStart} />
      <section className="wrap memory">
        <img src="/art/11.webp" alt="雪夜里两位朋友坐在亮灯的馄饨铺前" />
        <div>
          <span className="hand">A little story</span>
          <h2>“下楼，馄饨。”</h2>
          <p>
            大学时，每到期末，她就会发来这四个字。
            <br />
            毕业后的第一个新年，我把它写在了贺卡上。
          </p>
          <button className="secondary" onClick={() => openSample(11)}>
            <Mail />
            打开这张卡
          </button>
        </div>
      </section>
    </>
  )
  const subset = collection.filter((x) => x.final === (folder === '我的作品')),
    f = folder === '收藏'
  const pageGallery = (
    <section className="wrap subpage">
      {gallery ? (
        <>
          <div className="rowtop">
            {heading('贺卡灵感')}
            <button className="primary" onClick={() => start()}>
              <PenLine />
              开始制作
            </button>
          </div>
          <div className="customintro">
            <Palette size={21} />
            <span>还可以搭配故事场景、上传照片，或亲手画几笔。</span>
            <button className="link" onClick={coverStart}>
              定制封面
            </button>
          </div>
          <Tabs items={tags} value={filter} on={filterBy} />
          <div className="grid">
            {art
              .filter((x) => filter === '全部' || x.tags.includes(filter))
              .map((x) => galleryItem(x.id))}
          </div>
        </>
      ) : (
        <>
          <div className="rowtop">
            {heading('我的贺卡')}
            <button className="primary" onClick={() => start()}>
              <Plus />
              新建贺卡
            </button>
          </div>
          <p className="muted">
            {loadErr
              ? '本地存储不可用，建议将作品下载到设备。'
              : '作品和收藏只保存在这个浏览器中，清除网站数据前记得下载。'}
          </p>
          <Tabs items={folderTabs} value={folder} on={openFolder} />
          {!(f ? liked : subset).length ? (
            <div className="empty">
              <FolderHeart size={48} strokeWidth={1.2} />
              <h3>
                {f
                  ? '还没有收藏喜欢的画面'
                  : folder === '草稿'
                    ? '还没有保存草稿'
                    : '这里会收好你做的贺卡'}
              </h3>
              <p>
                {f
                  ? '在贺卡灵感里轻触爱心，就能在这里找到它。'
                  : folder === '草稿'
                    ? '制作时点击「存草稿」，下次就能接着写。'
                    : '完成一张贺卡，随时回来看看。'}
              </p>
              <button
                className="secondary"
                onClick={() => (f ? navigate('gallery') : start())}
              >
                {f ? '去看灵感' : '做一张贺卡'}
              </button>
            </div>
          ) : (
            <div className="grid">
              {f
                ? liked.map(galleryItem)
                : subset.map((s) => (
                    <div className="thumb" key={s.key}>
                      <button
                        className="artbtn"
                        onClick={() => start(s.design, s)}
                      >
                        <Preview card={s} inside={false} />
                        <strong>
                          {s.to ? '给' + s.to : s.title || '未命名贺卡'}
                        </strong>
                        <span>
                          {s.occasion}　
                          {new Date(s.updated).toLocaleDateString('zh-CN')}
                        </span>
                      </button>
                      {s.final && (
                        <button className="link again" onClick={() => again(s)}>
                          <Copy size={15} />
                          沿用封面
                        </button>
                      )}
                      <button
                        className="circle like"
                        aria-label="删除贺卡"
                        onClick={() => {
                          ask(s)
                          show('delete')
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
            </div>
          )}
        </>
      )}
    </section>
  )
  const copy = async (t: string) => {
    try {
      await navigator.clipboard.writeText(t)
      msg('已复制')
    } catch {
      warn('请长按文字手动复制。')
    }
  }
  const method =
    card.method === 'photo' && (!card.consent || !card.photo)
      ? 'scene'
      : card.method
  const prepareStory = () => {
    if (!card.to.trim()) {
      warn('先写下对方的称呼吧。')
      document
        .querySelector<HTMLInputElement>('input[aria-label=收件人称呼]')
        ?.focus()
      return
    }
    if (card.method === 'photo' && card.photo && !card.consent) {
      warn('要把这张照片放在卡上，请勾选允许使用，或移除照片。')
      return
    }
    if (card.kind === 'letter') {
      if (!card.story.trim()) {
        warn('请粘贴想保留的原文。')
        return
      }
      const same = card.fingerprint === draftKey(card) && card.body
      next(card.coverReady ? 4 : 3, {
        ...(!same
          ? {
              body: card.story,
              title: card.ownTitle
                ? card.title
                : card.presetTitle ||
                  greetings[subjects.indexOf(card.occasion)],
              locked: true,
              pinned: [],
            }
          : {}),
        fingerprint: draftKey(card),
        ideas: [],
        approved: [],
        method,
        recipe: card.keepCover ? card.recipe : storyRecipe(card),
        coverFromStory: card.keepCover ? card.coverFromStory : false,
      })
      return
    }
    const notes = splitNotes(card.story + '\n' + card.extra)
    next(1, {
      notes,
      review: true,
      approved: card.approved.filter((x) => notes.includes(x)),
    })
  }
  function ideaData(idea: number, ideas: Idea[]) {
    const a = ideas[idea]
    return {
      ...(!card.designChosen && method === 'art' && a.design
        ? designFields(a.design)
        : {}),
      ideas,
      idea,
      title: card.ownTitle
        ? card.title
        : card.presetTitle || a.title.slice(0, 32),
      body: a.body,
      method,
      recipe: card.keepCover ? card.recipe : storyRecipe(card),
      coverFromStory: card.keepCover
        ? card.coverFromStory
        : !!card.approved.length,
      locked: false,
      pinned: [],
      fingerprint: draftKey(card),
    }
  }
  const makeIdeas = () => {
    if (card.approved.join('').length > 550) {
      warn('请把可写入的细节精简到 550 字以内，或返回选「我写好了」保留原文。')
      return
    }
    const ideas = drafts(card)
    next(2, ideas === card.ideas ? {} : ideaData(0, ideas))
  }
  const protectDrawings = () =>
    !Object.keys(card.drawings).length ||
    window.confirm('移除或替换原照会清除这份草稿中搭配它的画稿。继续吗？')
  const handlePhoto = async (file?: File, ref = false) => {
    if (!file) return
    working('读取图片')
    warn('')
    try {
      const photo = await getPhoto(file)
      if (ref) {
        screenShot(photo)
        setManual('')
        show('screen')
      } else {
        if (photo === card.photo) {
          msg('已选中同一张照片，原有画稿已保留。')
          return
        }
        if (!protectDrawings()) return
        releasePhotos()
        change({
          ...photoPatch(photo, card.method === 'photo' ? card.styleID : 3),
          printVersion: 2,
        })
        flip(false)
      }
    } catch (e: any) {
      warn(e.message)
    } finally {
      working('')
    }
  }
  const chooseStory = (kind: string) => {
    if (kind !== card.kind)
      change({
        kind,
        story:
          card.review || card.notes.length
            ? card.approved.join('\n')
            : card.story,
        extra: '',
        approved: [],
        notes: [],
        ideas: [],
        locked: kind === 'letter',
      })
  }
  const photoFields = (
    <div className="photobox">
      {card.photo ? (
        <>
          <img src={card.photo} alt="选中的照片" />
          <div>
            <div className="actions">
              <button className="link" onClick={() => upload.current?.click()}>
                换一张
              </button>
              <button
                className="link"
                onClick={() => {
                  if (!protectDrawings()) return
                  releasePhotos()
                  change({
                    photo: '',
                    consent: false,
                    method:
                      card.step === 1
                        ? card.designChosen
                          ? 'art'
                          : 'scene'
                        : 'photo',
                    keepCover: card.designChosen,
                    coverReady: false,
                  })
                }}
              >
                移除
              </button>
            </div>
            <label className="consent">
              <input
                type="checkbox"
                checked={card.consent}
                onChange={(e) => {
                  if (!e.target.checked) {
                    if (!protectDrawings()) return
                    releasePhotos()
                  }
                  change({
                    consent: e.target.checked,
                    method: 'photo',
                    keepCover: true,
                  })
                  flip(false)
                }}
              />
              允许在这张卡上使用此照片
            </label>
          </div>
        </>
      ) : (
        <button className="upload" onClick={() => upload.current?.click()}>
          <Picture />
          选择自己的照片 <span>JPG / PNG / WebP</span>
        </button>
      )}
    </div>
  )
  const background = card.notes.filter(
    (t) => t.trim() && !card.approved.includes(t),
  )
  const warnings = conflicts(card.approved)
  const storyStep = card.review ? (
    <div className="composer compact">
      <span className="hand">Just between us</span>
      <h2>
        {card.notes.length ? '哪些细节可以写进卡片？' : '挑一种说话的语气'}
      </h2>
      {card.notes.length ? (
        <>
          <p className="muted">
            勾选「写进贺卡」的细节才会用于起草和本机配图。绘图提示词不会带上故事。修改细节后请重新确认。
          </p>
          <div className="notes">
            {card.notes.map((t, i) => {
              const yes = card.approved.includes(t)
              return (
                <div className={'noteBox' + (yes ? ' opted' : '')} key={i}>
                  <textarea
                    aria-label={'修改细节 ' + (i + 1)}
                    rows={Math.max(1, Math.min(5, Math.ceil(t.length / 25)))}
                    maxLength={550}
                    value={t}
                    onChange={(e) => change(editNote(card, i, e.target.value))}
                  />
                  {cautions(t) && (
                    <p className="caution">
                      <CircleAlert size={15} />
                      {cautions(t)}
                    </p>
                  )}
                  <div className="rowtop">
                    <div
                      className="scope"
                      role="group"
                      aria-label={'细节 ' + (i + 1) + ' 的用途'}
                    >
                      <button
                        aria-pressed={!yes}
                        onClick={() =>
                          change({ approved: confirmNote(card, t, false) })
                        }
                      >
                        {!yes && <Check size={14} />}仅供理解
                      </button>
                      <button
                        aria-pressed={yes}
                        disabled={!t.trim()}
                        onClick={() =>
                          change({ approved: confirmNote(card, t, true) })
                        }
                      >
                        {yes && <Check size={14} />}写进贺卡
                      </button>
                    </div>
                    <button
                      className="muted removeNote"
                      title="从本次编辑中移除"
                      aria-label={'删除细节 ' + (i + 1)}
                      onClick={() => change(editNote(card, i))}
                    >
                      <Trash2 size={15} />
                      删除
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="rowtop noteSummary">
            <span>
              {card.approved.length} 条可写入 · {background.length} 条仅供理解
            </span>
            <button
              className="link"
              disabled={!card.approved.length}
              onClick={() => change({ approved: [] })}
            >
              全部仅作背景
            </button>
          </div>
          {warnings.map((w) => (
            <p className="caution" key={w}>
              <CircleAlert size={17} />
              {w}
            </p>
          ))}
          {background.length > 0 && (
            <Label text="背景只用来提醒我" note="不引用背景原文">
              <Tabs
                items={backgroundOptions}
                value={card.contextTone}
                on={(contextTone) => change({ contextTone })}
              />
            </Label>
          )}
        </>
      ) : (
        <p className="none">没有故事也没关系。只写祝福，不替你编造回忆。</p>
      )}
      <Label text="希望读起来像什么？">
        <Tabs
          items={['自然', '简短', '俏皮']}
          value={card.tone}
          on={(tone) => change({ tone })}
        />
      </Label>
      <p className="muted">
        <ShieldCheck size={16} />
        本机起草，不调用 AI。
        {card.notes.length && !card.approved.length
          ? '还没有选中细节，将只写祝福。'
          : '可以返回修改，或在下一步挑一份。'}
      </p>
      <div className="actions bottom">
        <button className="secondary" onClick={() => next(1)}>
          返回
        </button>
        <button className="primary" onClick={makeIdeas}>
          查看三种写法
        </button>
      </div>
    </div>
  ) : (
    <div className="composer storyform">
      <div className="rowtop">
        <h2>这张卡，想写给谁？</h2>
        {!(card.to || card.from || card.story) && (
          <button
            className="link"
            onClick={() =>
              change(
                card.keepCover
                  ? {
                      to: example.to,
                      from: example.from,
                      story: example.story,
                      extra: example.extra,
                      kind: 'story',
                    }
                  : example,
              )
            }
          >
            试试示例
          </button>
        )}
      </div>
      <div className="pair">
        <Label text="写给">
          <input
            aria-label="收件人称呼"
            maxLength={20}
            placeholder="对方的名字或昵称"
            value={card.to}
            onChange={(e) => change({ to: e.target.value })}
          />
        </Label>
        <Label text="来自">
          <input
            aria-label="你的署名"
            placeholder="你的署名（可稍后填）"
            maxLength={24}
            value={card.from}
            onChange={(e) => change({ from: e.target.value })}
          />
        </Label>
      </div>
      <Label text="你们的关系">
        <Tabs
          items={relations}
          value={card.relation}
          on={(relation) => change({ relation })}
        />
        {card.relation === '其他' && (
          <input
            aria-label="自定义关系"
            placeholder="你们的关系，如大学室友"
            value={card.customRelation}
            maxLength={12}
            onChange={(e) => change({ customRelation: e.target.value })}
          />
        )}
      </Label>
      <Label text="为哪一天写？">
        <Tabs
          items={subjects}
          value={card.occasion}
          on={(occasion) =>
            change({
              occasion,
              ...(!card.designChosen && card.method === 'art'
                ? designFields(defaults[subjects.indexOf(occasion)])
                : {}),
            })
          }
        />
      </Label>
      <div className="mode">
        <button
          aria-pressed={card.kind === 'story'}
          onClick={() => chooseStory('story')}
        >
          讲个故事
        </button>
        <button
          aria-pressed={card.kind === 'letter'}
          onClick={() => chooseStory('letter')}
        >
          我写好了
        </button>
        <button className="link" onClick={() => show('prompt')}>
          <Copy size={15} />
          复制回忆提示词
        </button>
      </div>
      <textarea
        maxLength={700}
        aria-label="故事或原文"
        rows={4}
        placeholder={
          card.kind === 'story'
            ? '有没有一个瞬间，一想起来就会笑？比如，你们总在期末的深夜一起下楼吃馄饨……'
            : '粘贴你的信，保留原文和换行。称呼和落款可以单独填写。'
        }
        value={card.story}
        onChange={(e) =>
          change({
            story: e.target.value,
            ...(!e.target.value.trim() ? { extra: '' } : {}),
          })
        }
      />
      <div className="rowtop smallinfo">
        <button className="link" onClick={() => shot.current?.click()}>
          <FileImage size={16} />
          参考聊天截图
        </button>
        <span>{card.story.length} / 700</span>
      </div>
      {card.story.trim() && card.kind === 'story' && (
        <Label text={question(card)} note="选填">
          <input
            placeholder="再补充一句…"
            aria-label="补充细节"
            maxLength={100}
            value={card.extra}
            onChange={(e) => change({ extra: e.target.value })}
          />
        </Label>
      )}
      <div className="coverInvite">
        <div>
          <Palette size={19} />
          {card.keepCover && !sampleOnly && (
            <div className="coverMini">
              <Preview card={card} inside={false} />
            </div>
          )}
          <span>{card.keepCover ? '已选封面' : '封面可以自己做'}</span>
        </div>
        <button
          className="link"
          onClick={() =>
            next(3, {
              coverFirst: true,
              recipe: card.keepCover
                ? card.recipe
                : storyRecipe({ ...card, story: '' }),
            })
          }
        >
          {card.keepCover ? '调整封面' : '先选封面'}
        </button>
      </div>
      <p className="caption">
        {card.keepCover ? coverLabel : '可以先写故事，再搭配插画、照片或手绘。'}
      </p>
      {!card.coverReady &&
        (!card.keepCover || card.method === 'photo') &&
        photoFields}
      <div className="bottom actions">
        <span className="muted">
          <LockKeyhole size={14} />
          本机制作，免费导出
        </span>
        <button className="primary" disabled={!!busy} onClick={prepareStory}>
          {card.kind === 'letter'
            ? card.coverReady
              ? '编辑定稿'
              : '选择画面'
            : card.story.trim()
              ? '确认细节'
              : '继续'}
        </button>
      </div>
    </div>
  )
  const ideaStep = (
    <div className="composer compact">
      <span className="hand">Dear {card.to}</span>
      <h2>选一种想说的方式</h2>
      <p className="muted">
        {card.approved.length
          ? '已使用 ' + card.approved.length + ' 条确认的细节。'
          : '只写祝福，未引用故事。'}
        选择一种写法后，可以再改其中一句。
      </p>
      <div className="ideas">
        {card.ideas.map((a, i) => (
          <button
            key={i}
            className="idea"
            aria-pressed={card.idea === i}
            onClick={() => {
              if (i === card.idea) return
              if (
                card.locked ||
                card.pinned.length ||
                card.body !== card.ideas[card.idea].body
              ) {
                if (
                  !window.confirm(
                    '换一种写法会替换内页的编辑和锁定句子。要继续吗？',
                  )
                )
                  return
              }
              change(ideaData(i, card.ideas))
            }}
          >
            <span>{a.style}</span>
            <h3>{card.ownTitle ? card.title : card.presetTitle || a.title}</h3>
            <p>
              {(card.idea === i ? card.body : a.body).replace(/\n\n/g, '\n')}
            </p>
            {card.idea === i && <Check size={20} />}
          </button>
        ))}
        {
          <button
            className="link"
            onClick={() => {
              setManual('')
              show('external')
            }}
          >
            <Copy size={15} />
            {card.writingOptions.length
              ? '查看贴回的祝福与写作提示词'
              : '想用自己的 AI 写？复制写作提示词'}
          </button>
        }
      </div>
      <div className="bottom actions">
        <button className="secondary" onClick={() => next(1, { review: true })}>
          上一步
        </button>
        <button
          className="primary"
          onClick={() => next(card.coverReady ? 4 : 3)}
        >
          {card.coverReady ? '编辑定稿' : '选择画面'}
        </button>
      </div>
    </div>
  )
  const sides = (
    <div className="sides">
      <button aria-pressed={!inside} onClick={() => flip(false)}>
        封面
      </button>
      <button aria-pressed={inside} onClick={() => flip(true)}>
        内页
      </button>
    </div>
  )
  const artFields = (
    <>
      <div className="mode coverMode">
        {[
          ['photo', '照片画室'],
          ['scene', '故事封面'],
          ['art', '精选插画'],
          ...(card.generated ? [['custom', '生成图']] : []),
        ].map(([v, t]) => (
          <button
            key={v}
            aria-pressed={card.method === v}
            onClick={() => {
              change({
                method: v,
                keepCover: true,
                ...(v === 'photo' && !card.photo && card.method !== 'photo'
                  ? { styleID: 3, original: false }
                  : {}),
              })
              flip(false)
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {card.method === 'scene' ? (
        <SceneForm
          card={card}
          apply={(p) => {
            change(p)
            flip(false)
          }}
        />
      ) : card.method === 'art' ? (
        <div className="miniart">
          {art.map((a) => (
            <button
              key={a.id}
              className="mini"
              aria-pressed={card.design === a.id}
              onClick={() => {
                change({
                  design: a.id,
                  designChosen: true,
                  keepCover: true,
                  coverFromStory: false,
                })
                flip(false)
              }}
            >
              <img src={a.url} alt={a.name} />
              <span>{a.name}</span>
            </button>
          ))}
        </div>
      ) : card.method === 'photo' ? (
        <PhotoStudio
          card={card}
          apply={(p) => {
            change(p)
            flip(false)
          }}
          photoFields={photoFields}
          shelf={collection}
          showTransfer={() => show('transfer')}
        />
      ) : (
        <p>已保留最新生成的插画，也可以切回其他画面。</p>
      )}
      <div className="brushbar">
        <button
          className="link"
          disabled={card.method === 'photo' && (!card.photo || !card.consent)}
          onClick={() => {
            flip(false)
            show('sketch')
          }}
        >
          <Brush size={17} />
          {card.strokes.length ? '修改手绘' : '手绘几笔'}
        </button>
        {card.method !== 'photo' && (
          <button
            className="link"
            onClick={() => {
              choosePromptStyle(
                card.method === 'art'
                  ? +piece(card.design).style.id.slice(-2)
                  : card.styleID,
              )
              show('repaint')
            }}
          >
            <WandSparkles size={16} /> 复制绘图提示词
          </button>
        )}
      </div>
      {card.coverFirst && card.method !== 'photo' && (
        <Label text="封面标题" note="可稍后填写">
          <input
            aria-label="封面标题"
            maxLength={32}
            placeholder="如 Just for You"
            onFocus={() => flip(false)}
            value={card.presetTitle}
            onChange={(e) =>
              change({ presetTitle: e.target.value, title: e.target.value })
            }
          />
        </Label>
      )}
    </>
  )
  const checks = writing && card.step === 4 ? issues(card) : []
  const editor = (
    <div
      className={'workbench' + (card.method === 'photo' ? ' paintRoom' : '')}
    >
      <div className="stage">
        {card.method === 'photo' && !inside && (
          <div className="proofLabel" aria-live="polite">
            {photoState(card)}
            <span>·</span>
            {sampleOnly || !card.original
              ? motifs[card.styleID - 1].name
              : '原图'}
            {sampleOnly ? ' · 湖边小屋' : ''}
          </div>
        )}
        <div className="stagecard">
          <button
            className="paperbutton"
            aria-label="放大预览"
            onClick={() => show('enlarge')}
          >
            <Preview card={inside ? card : displayed} inside={inside} />
          </button>
          <button
            className="circle zoom"
            aria-label="查看大图"
            onClick={() => show('enlarge')}
          >
            <ZoomIn />
          </button>
        </div>
        {card.coverFirst && !card.body ? null : sides}
      </div>
      <div className="composer control">
        <h2>{card.step === 3 ? '挑一幅喜欢的封面' : '写下最后几笔'}</h2>
        {card.step === 4 && (
          <div className="edittabs">
            <Tabs
              items={['文字', '排版', '画面']}
              value={ink}
              on={(t) => {
                setInk(t)
                if (t === '画面') flip(false)
              }}
            />
          </div>
        )}
        {card.step === 3 || ink === '画面' ? (
          artFields
        ) : ink === '文字' ? (
          <>
            <Label text="封面标题" note="可留空">
              <input
                aria-label="封面标题"
                value={card.title}
                onFocus={() => flip(false)}
                onChange={(e) =>
                  change({
                    title: e.target.value,
                    ownTitle: true,
                    presetTitle: e.target.value,
                  })
                }
                maxLength={32}
              />
            </Label>
            <Label text="副标题" note="可选">
              <input
                aria-label="副标题"
                value={card.sub}
                placeholder="一句话，或一个日期"
                onFocus={() => flip(false)}
                onChange={(e) => change({ sub: e.target.value })}
                maxLength={45}
              />
            </Label>
            <Label text="写给">
              <input
                aria-label="写给"
                value={card.to}
                onFocus={() => flip(true)}
                onChange={(e) => change({ to: e.target.value })}
                maxLength={20}
              />
            </Label>
            <Label text="内页祝福" note={card.body.length + ' / 700'}>
              <textarea
                aria-label="内页祝福"
                readOnly={card.locked || !!card.pinned.length}
                rows={5}
                value={card.body}
                onFocus={() => flip(true)}
                onChange={(e) => change({ body: e.target.value })}
                maxLength={700}
              />
            </Label>
            <div className="smallinfo rowtop">
              <label className="consent">
                <input
                  type="checkbox"
                  checked={card.locked}
                  onChange={(e) => change({ locked: e.target.checked })}
                />
                锁定原文
              </label>
              {!card.locked && !card.pinned.length && card.ideas.length > 0 && (
                <button
                  className="link"
                  onClick={() => {
                    change({ body: card.ideas[card.idea].body })
                    flip(true)
                  }}
                >
                  <RotateCcw size={14} />
                  恢复初稿
                </button>
              )}
            </div>
            {card.writingOptions.length > 1 && (
              <button className="link" onClick={() => show('external')}>
                <Copy size={15} />
                换一版已贴回的祝福
              </button>
            )}
            {!card.locked && (
              <div className="sentenceActions">
                <button
                  className="link"
                  disabled={!card.body.trim()}
                  onClick={() => {
                    editSentence(-1)
                    show('sentences')
                  }}
                >
                  <PenLine size={16} />
                  逐句修改
                  {card.pinned.length
                    ? ' · 已锁定 ' + card.pinned.length + ' 句'
                    : '与锁定'}
                </button>
                {card.pinned.length > 0 ? (
                  <span className="caption">可进逐句修改解锁</span>
                ) : (
                  <button
                    className="link"
                    onClick={() => {
                      setInk('画面')
                      flip(false)
                    }}
                  >
                    只换画面
                  </button>
                )}
              </div>
            )}
            <Label text="署名">
              <input
                aria-label="署名"
                value={card.from}
                onFocus={() => flip(true)}
                onChange={(e) => change({ from: e.target.value })}
                maxLength={24}
              />
            </Label>
          </>
        ) : (
          <>
            <Label text="文字风格">
              <Tabs
                items={fonts}
                value={fonts[card.font]}
                on={(t) => change({ font: fonts.indexOf(t) })}
              />
            </Label>
            <Label text="标题位置">
              <Tabs
                items={['下方', '上方', '居中']}
                value={['下方', '上方', '居中'][card.place]}
                on={(t) => {
                  flip(false)
                  change({ place: ['下方', '上方', '居中'].indexOf(t) })
                }}
              />
            </Label>
            <Label text="主题墨色">
              <div className="swatches">
                {colors.map((color, i) => (
                  <button
                    key={color}
                    onClick={() => change({ palette: i })}
                    style={{ backgroundColor: color }}
                    aria-pressed={card.palette === i}
                    aria-label={['朱红', '松绿', '墨黑', '靛蓝', '葡萄紫'][i]}
                  >
                    {card.palette === i && <Check />}
                  </button>
                ))}
              </div>
            </Label>
            <p className="muted">
              主题色用于内页题头、边框与署名。深色插画的标题会自动使用浅色。
            </p>
          </>
        )}
        {card.step === 4 && (
          <button
            className={'preflight' + (checks.length ? ' flagged' : '')}
            onClick={() => show('reviewText')}
          >
            {checks.length ? (
              <CircleAlert size={17} />
            ) : (
              <ShieldCheck size={17} />
            )}
            <span>
              {checks.length
                ? checks.length + ' 处细节值得核对'
                : '核对文字与素材'}
            </span>
            <span>查看</span>
          </button>
        )}
        <div className="bottom actions">
          <button
            className="secondary"
            onClick={() => {
              if (card.coverFirst) navigate(lastScreen.current)
              else
                next(
                  card.step === 4 && !card.coverReady
                    ? 3
                    : card.kind === 'letter'
                      ? 1
                      : 2,
                )
            }}
          >
            {card.coverFirst ? '退出制作' : '上一步'}
          </button>
          <button
            className="primary"
            disabled={!!busy}
            onClick={() => {
              if (proofAvailable) {
                const useProof = photoPatch(displayed.photo, card.styleID)
                if (card.coverFirst)
                  next(1, { ...useProof, coverFirst: false, coverReady: true })
                else if (card.step === 3) next(4, useProof)
                else {
                  change(useProof)
                  setInk('文字')
                  flip(false)
                }
                return
              }
              if (card.method === 'photo' && (!card.photo || !card.consent)) {
                warn('请添加并允许使用照片，或切换到故事封面、精选插画。')
                setInk('画面')
                return
              }
              if (card.coverFirst)
                next(1, {
                  coverFirst: false,
                  keepCover: true,
                  coverReady: true,
                })
              else if (card.step === 3) next(4)
              else finish()
            }}
          >
            {proofAvailable
              ? card.coverFirst
                ? '用样片写祝福'
                : '采用样片'
              : card.coverFirst
                ? '用这张，写祝福'
                : card.step === 3
                  ? '编辑贺卡'
                  : '完成并导出'}
          </button>
        </div>
      </div>
    </div>
  )
  const pageWrite = (
    <section className="studio">
      <div className="wrap">
        {card.coverFirst ? (
          <p className="coverStep">
            先选封面，再写祝福。选画风、改字和导出都在本机完成。
          </p>
        ) : (
          <div className="progress">
            {[1, 2, 3, 4]
              .filter(
                (n) =>
                  !(n === 3 && card.coverReady) &&
                  !(n === 2 && card.kind === 'letter'),
              )
              .map((n, i) => (
                <span
                  key={n}
                  className={card.step >= n ? 'reached' : ''}
                  aria-current={card.step === n ? 'step' : undefined}
                >
                  <i>{card.step > n ? <Check size={14} /> : i + 1}</i>
                  {n === 1 && card.kind === 'letter'
                    ? '写下祝福'
                    : steps[n - 1]}
                </span>
              ))}
          </div>
        )}
        {card.step === 1 ? storyStep : card.step === 2 ? ideaStep : editor}
      </div>
      <input
        type="file"
        aria-label="选择照片"
        accept="image/png,image/jpeg,image/webp"
        ref={upload}
        hidden
        onChange={(e) => {
          handlePhoto(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <input
        type="file"
        aria-label="选择截图"
        accept="image/png,image/jpeg,image/webp"
        ref={shot}
        hidden
        onChange={(e) => {
          handlePhoto(e.target.files?.[0], true)
          e.target.value = ''
        }}
      />
    </section>
  )
  const download = async (kind: string) => {
    const type = (
      {
        share: '长图',
        front: '封面',
        inner: '内页',
        long: '长图',
        print: '打印稿',
      } as Record<string, string>
    )[kind]
    working('导出' + type)
    warn('')
    try {
      const blob = await exportArt(card, kind),
        file = new File([blob], 'Between-Us-' + type + '.png', {
          type: 'image/png',
        })
      if (kind === 'share' && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: '送你一张贺卡' })
          return
        } catch (e: any) {
          if (e?.name === 'AbortError') return
        }
      }
      const url = URL.createObjectURL(file),
        a = document.createElement('a')
      a.download = file.name
      a.href = url
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      msg(
        kind === 'share'
          ? '已改为下载长图，保存后可以自行发送'
          : '已开始下载' + type,
      )
    } catch (e: any) {
      warn(e.message)
    } finally {
      working('')
    }
  }
  const guide = (
    <>
      <span className="hand">Made with love</span>
      <h2>制作指南</h2>
      <div className="explain">
        <h3>
          <PenLine />
          写下一段故事
        </h3>
        <p>
          从一句口头禅开始。选「写进贺卡」才会引用这段故事。其他内容可删掉，或只用来提醒自己把语气放轻。已有完整的信？选「我写好了」保留原文。
        </p>
        <h3>
          <Images />
          选一幅画面
        </h3>
        <p>
          在「照片画室」用样张选画风，上传照片后可以直接用本机效果。想重新画一幅，打开「转绘提示词与画稿导入」，将参考图和提示词手动交给绘图工具，再带回画稿。双联款只需下半幅横图。也可以从故事搭配风景、配色和小物件，或挑一张精选插画。
        </p>
        <h3>
          <Send />
          把它送给对方
        </h3>
        <p>
          可以逐句修改并锁住喜欢的句子。定稿前核对人名、日期和原话。免费下载 PNG
          长图，或使用设备的分享功能。也可以下载 A4
          横版打印稿，自行打印裁切。这里暂不提供代印和邮寄。
        </p>
      </div>
      {!writing && (
        <button className="primary full" onClick={() => start()}>
          开始制作
        </button>
      )}
    </>
  )
  const sample = modal === 'example'
  const sampleView = (
    <div className="sample">
      <div className="stage">
        <button
          className="paperbutton"
          onClick={() => flip(!inside)}
          aria-label="翻面"
        >
          <Preview card={sample ? demoCard(current) : card} inside={inside} />
        </button>
        {sides}
      </div>
      {sample ? (
        <div className="sampletext">
          <span className="hand">Between Us</span>
          <h2>{piece(current).name}</h2>
          <p className="muted">{piece(current).style.name}</p>
          <p className="sampleletter">{piece(current).body}</p>
          <div className="actions">
            <button className="primary" onClick={() => start(current)}>
              <PenLine />
              用这款制作
            </button>
            <button
              className="circle"
              aria-label="收藏这款"
              aria-pressed={liked.includes(current)}
              onClick={() => fav(current)}
            >
              <Heart fill={liked.includes(current) ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      ) : (
        <div className="sampletext">
          <span className="hand">With love</span>
          <h2>贺卡做好了</h2>
          <p className="muted">
            {loadErr
              ? '本地保存失败，请先下载到设备。'
              : '已保存到此浏览器的「我的贺卡」。'}
          </p>
          <div className="exports">
            <button
              className="primary"
              disabled={!!busy}
              onClick={() => download('long')}
            >
              <Download />
              下载长图
            </button>
            <button
              disabled={!!busy}
              className="secondary"
              onClick={() => download('share')}
            >
              <Share2 />
              分享
            </button>
            <button
              disabled={!!busy}
              className="secondary"
              onClick={() => download('front')}
            >
              下载封面
            </button>
            <button
              disabled={!!busy}
              className="secondary"
              onClick={() => download('inner')}
            >
              下载内页
            </button>
          </div>
          <button
            className="link"
            disabled={!!busy}
            onClick={() => download('print')}
          >
            <Printer size={17} />
            下载 A4 打印稿
          </button>
          <p className="muted">
            横向打印后沿虚线裁切，即可得到两张单面卡。分享菜单不可用时会下载长图。
          </p>
          <div className="actions">
            <button className="link" onClick={close}>
              继续编辑
            </button>
            <button className="link" onClick={() => again(card)}>
              沿用封面写给别人
            </button>
            <button className="link" onClick={() => start()}>
              新建贺卡
            </button>
          </div>
        </div>
      )}
    </div>
  )
  function getModal() {
    switch (modal) {
      case 'sketch':
        return (
          <Doodle
            card={card}
            back={close}
            base={<Preview card={{ ...card, strokes: [] }} inside={false} />}
            done={(strokes) => {
              change({ strokes, keepCover: true })
              close()
              flip(false)
            }}
          />
        )
      case 'sentences':
        return (
          <Sentences
            card={card}
            initial={sentence}
            done={(p) => {
              change(p)
              close()
              flip(true)
            }}
          />
        )
      case 'reviewText':
        return (
          <div className="textReview">
            <h2>把故事再看一遍</h2>
            <p className="muted">
              逐字对照你确认的内容。这里只能提示部分时间、地点、称呼和引语，最后由你来确认。
            </p>
            <div className="sourceList">
              <b>{card.kind === 'letter' ? '你写的原文' : '允许写入的素材'}</b>
              {card.kind === 'letter' ? (
                <p>{card.story}</p>
              ) : card.approved.length ? (
                card.approved.map((t, i) => <p key={i}>{t}</p>)
              ) : (
                <p>没有提供回忆，只写祝福。</p>
              )}
            </div>
            {!!checks.length && <h3>有 {checks.length} 处想请你核对</h3>}
            {checks.map((w, i) => (
              <div className="reviewItem" key={i}>
                <small>{w.where}</small>
                <p>{w.text}</p>
                <b>{w.reason}</b>
                {w.index !== undefined &&
                  !card.locked &&
                  !card.pinned.includes(w.text) && (
                    <button
                      className="link"
                      onClick={() => {
                        editSentence(w.index!)
                        show('sentences')
                      }}
                    >
                      改这一句
                    </button>
                  )}
              </div>
            ))}
            <div className="sourceList compare">
              <b>封面和内页</b>
              <p>{[card.title, card.sub].filter(Boolean).join(' · ')}</p>
              <p>{card.to}</p>
              <p>{card.body}</p>
              <p>{card.from}</p>
            </div>
            <div className="actions">
              <button
                className="secondary"
                onClick={() => {
                  close()
                  setInk('文字')
                  flip(true)
                }}
              >
                返回编辑
              </button>
              <button
                className="primary"
                disabled={!!busy}
                onClick={() => {
                  show('')
                  finish(true)
                }}
              >
                确认并导出
              </button>
            </div>
          </div>
        )
      case 'guide':
        return guide
      case 'example':
      case 'download':
        return sampleView
      case 'delete':
        return (
          <>
            <h2>删除这张贺卡？</h2>
            <p>
              删除后会清除此浏览器中的这份记录，已经下载到设备的文件不受影响。
            </p>
            <div className="actions">
              <button className="secondary" onClick={close}>
                取消
              </button>
              <button
                className="primary"
                onClick={async () => {
                  try {
                    if (pending) collect(await libraryAction('delete', pending))
                    ask(null)
                    close()
                    msg('已删除')
                  } catch {
                    warn('未能删除，请重试。')
                  }
                }}
              >
                确认删除
              </button>
            </div>
          </>
        )
      case 'leave':
        return (
          <>
            <h2>离开前要保存吗？</h2>
            <p>
              草稿包含你的输入和上传的照片，仅保存在此浏览器。选择不保存会放弃本次修改。
            </p>
            <div className="actions">
              <button
                className="secondary"
                onClick={() => navigate(destination, true)}
              >
                不保存
              </button>
              <button className="primary" onClick={() => save(false, true)}>
                保存草稿并离开
              </button>
            </div>
          </>
        )
      case 'privacy':
        return (
          <>
            <h2>关于你的素材</h2>
            <p>
              未保存的编辑内容只在当前页面临时使用。选择「存草稿」或「完成并导出」时会在此浏览器保存创作内容和照片，你可以在「我的贺卡」删除。请勿在公共设备上保存私人素材。
            </p>
            <p>
              草稿在本机保留输入。定稿保存你确认的故事、当前使用的底图和画稿，不保存其他转绘版本或仅供理解的原文。删除细节只影响本次编辑，旧作品和已下载的文件不会改变。参考截图只在弹窗中使用。请先遮盖隐私，并确认你有权使用照片。
            </p>
            <p>
              照片画室的样张已提前制作。免费版本在浏览器中组合插画、起草和校对，不调用模型。提示词可手动复制，交给其他服务前请核对内容。文字核对只检查部分线索，无法验证经历是否真实。
            </p>
            <p>本站不会自动替你发送贺卡，实际分享由你确认。</p>
          </>
        )
      case 'enlarge':
        return (
          <div className="stage expanded">
            <button
              className="paperbutton"
              onClick={() => flip(!inside)}
              aria-label="翻面"
            >
              <Preview card={inside ? card : displayed} inside={inside} />
            </button>
            {sides}
          </div>
        )
      case 'external':
        return (
          <WritingTransfer
            card={card}
            copy={copy}
            choose={(v, versions) => {
              if (
                ((card.locked && !card.writingOptions.includes(card.body)) ||
                  card.pinned.length) &&
                !window.confirm('这段祝福将替换已锁定的内容。继续吗？')
              )
                return
              next(card.step === 4 || card.coverReady ? 4 : 3, {
                writingOptions: versions,
                body: v,
                locked: true,
                pinned: [],
              })
              setManual('')
            }}
          />
        )
      case 'transfer':
        return (
          <Transfer
            card={card}
            apply={change}
            copy={copy}
            done={(p) => {
              change(p)
              close()
              flip(false)
              msg(
                splitCover(card.styleID)
                  ? '已将原照与下半幅画稿合在一起。'
                  : '画稿已导入，可以继续排字。',
              )
            }}
          />
        )
      case 'prompt':
        return (
          <>
            <h2>请熟悉你的 AI 帮忙回忆</h2>
            <p>
              复制这段话到常用的 AI
              对话里，挑出你愿意使用的内容，再粘贴回故事框。
            </p>
            <textarea
              aria-label="回忆提示词"
              readOnly
              rows={6}
              value={prompt}
            />
            <button className="primary" onClick={() => copy(prompt)}>
              <Copy />
              复制提问
            </button>
          </>
        )
      case 'screen':
        return (
          <>
            <h2>对照截图，摘一句话</h2>
            <p>
              只把你愿意使用的文字放进故事里。关闭后截图即移除，不会出现在贺卡上。
            </p>
            <img className="refimg" src={scr} alt="参考聊天截图" />
            <textarea
              placeholder="摘下你们的一句对话…"
              maxLength={700}
              aria-label="摘录原文"
              rows={3}
              value={manual}
              onChange={(e) => setManual(e.target.value)}
            />
            <button
              className="primary"
              disabled={!manual.trim() || !!busy}
              onClick={() => {
                const combined = [card.story, manual].filter(Boolean).join('\n')
                if (combined.length > 700) {
                  warn('加上原有文字后超过 700 字，请先精简截图内容。')
                  return
                }
                change({ story: combined })
                close()
              }}
            >
              放入正文
            </button>
          </>
        )
      case 'repaint':
        return (
          <>
            <h2>专属画面</h2>
            <p>用这 10 种画风整理提示词。这里只复制文字，不会上传照片。</p>
            <select
              value={promptStyle}
              aria-label="选择提示词画风"
              onChange={(e) => choosePromptStyle(+e.target.value)}
            >
              {motifs.map((a, i) => (
                <option value={i + 1} key={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <textarea
              aria-label="绘图提示词"
              rows={6}
              readOnly
              value={aiBrief({ ...card, styleID: promptStyle })}
            />
            <p className="muted">
              复制到你喜欢的生图工具，生成后在「照片画室」中上传成图，选择「原照」。外部服务可能收费。
            </p>
            <button
              className="secondary"
              onClick={() => copy(aiBrief({ ...card, styleID: promptStyle }))}
            >
              <Copy />
              复制提示词
            </button>
          </>
        )
    }
  }
  const notice = err ? (
    <p className="error" role="alert">
      {err}
    </p>
  ) : busy ? (
    <p className="working">
      <LoaderCircle />
      {busy}中…
    </p>
  ) : toast ? (
    <div role="status" className="toast">
      {toast}
    </div>
  ) : null
  return (
    <>
      <header className="mast">
        <div className="wrap headrow">
          <button
            className="brand"
            aria-label="Between Us 首页"
            onClick={() => navigate('home')}
          >
            <span className="logo">
              <img src="/favicon.svg" width="46" height="39" alt="" />
              Between Us
            </span>
          </button>
          {!writing ? (
            <>
              <nav className={menu ? 'open' : ''}>
                <button
                  aria-current={front ? 'page' : undefined}
                  onClick={() => navigate('home')}
                >
                  首页
                </button>
                <button
                  aria-current={gallery ? 'page' : undefined}
                  onClick={() => navigate('gallery')}
                >
                  贺卡灵感
                </button>
                <button
                  onClick={() => {
                    setMenu(false)
                    show('guide')
                  }}
                >
                  制作指南
                </button>
              </nav>
              <div className="actions">
                <button
                  className={'mycards ' + (screen === 'mine' ? 'active' : '')}
                  onClick={() => navigate('mine')}
                >
                  <Mail size={19} />
                  我的贺卡
                </button>
                <button
                  aria-label="菜单"
                  className="menu"
                  aria-expanded={menu}
                  onClick={() => setMenu(!menu)}
                >
                  {menu ? <X /> : <Menu />}
                </button>
              </div>
            </>
          ) : (
            <div className="actions">
              <button
                className="link"
                onClick={() => navigate(lastScreen.current)}
              >
                退出
              </button>
              <button
                className="mycards"
                disabled={!!busy}
                onClick={() => save()}
              >
                <Bookmark size={17} />
                存草稿
              </button>
            </div>
          )}
        </div>
      </header>
      <main>{front ? pageHome : writing ? pageWrite : pageGallery}</main>
      <footer>
        <div className="wrap rowtop">
          <span>© Between Us</span>
          <div className="tools">
            <button onClick={() => show('guide')}>制作指南</button>
            <button onClick={() => show('privacy')}>素材与隐私</button>
          </div>
        </div>
      </footer>
      {modal ? (
        <Dialog
          key={modal}
          title={
            (
              {
                guide: '制作指南',
                sketch: '画上你的记号',
                sentences: '逐句修改',
                reviewText: '核对文字与素材',
                example: '示例贺卡',
                download: '下载贺卡',
                enlarge: '放大预览',
              } as Record<string, string>
            )[modal] || '贺卡工作室'
          }
          close={close}
          wide={sample || modal === 'download'}
        >
          {getModal()}
          {notice}
        </Dialog>
      ) : (
        notice
      )}
    </>
  )
}
