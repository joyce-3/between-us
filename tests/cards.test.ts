import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import {
  newCard,
  splitNotes,
  draftKey,
  splitParts,
  writingBrief,
  aiBrief,
  localIdeas,
  subjects,
  motifs,
} from '../app/model'
import {
  storyRecipe,
  composeScene,
  matchScene,
  sceneName,
} from '../app/atelier'
import {
  changeCard,
  editNote,
  confirmNote,
  drafts,
  cleanForShelf,
  issues,
  alternatives,
  conflicts,
  changePart,
} from '../app/review'
import { GET, POST } from '../app/api/studio/route'
const base = () => {
  const story = '我们在海边散步。\n她最近失恋了。\n她说：“再见！一路顺风。”'
  const notes = splitNotes(story)
  const c = {
    ...newCard(),
    to: '小满',
    story,
    notes,
    review: true,
    extra: '',
    contextTone: '语气轻一点',
  }
  c.approved = confirmNote(c, notes[0], true)
  c.recipe = storyRecipe(c)
  return c
}
test('a background-only detail is never included in copy, cover matching, prompt export or final storage', () => {
  const c = base()
  assert.equal(c.notes.length, 3)
  assert.equal(c.approved.length, 1)
  assert.equal(c.recipe.land, 1)
  assert.deepEqual(storyRecipe(c), storyRecipe({ ...c, story: '' }))
  const data = JSON.stringify([
    localIdeas(c),
    writingBrief(c),
    aiBrief(c),
    cleanForShelf(c),
  ])
  assert.doesNotMatch(data, /失恋|一路顺风/)
  assert.match(data, /语气轻一点/)
  assert.equal(localIdeas(c).length, 3)
  assert.ok(localIdeas(c).every((a) => a.body.includes(c.notes[0])))
  assert.equal(motifs.length, 10)
})
test('edits and revocations invalidate approval, retained text, generated layers and the draft cache', () => {
  const c = base()
  const p = {
    ...c,
    ideas: drafts(c),
    fingerprint: draftKey(c),
    title: '散步',
    body: c.notes[0],
    pinned: [c.notes[0]],
    keepCover: true,
    coverFromStory: true,
  }
  assert.equal(drafts(p), p.ideas)
  const next = changeCard(p, editNote(p, 0, '编辑后的新内容'))
  assert.equal(next.approved.length, 0)
  assert.equal(next.pinned.length, 0)
  assert.equal(next.ideas.length, 0)
  assert.equal(next.keepCover, false)
  assert.equal(next.body, '')
  assert.equal(next.title, '')
  assert.doesNotMatch(JSON.stringify(drafts(next)), /散步|新内容/)
  const removed = changeCard(p, editNote(p, 0))
  assert.doesNotMatch(JSON.stringify(removed), /散步/)
  const retyped = changeCard(p, { story: '新故事' })
  assert.equal(retyped.approved.length, 0)
  assert.equal(retyped.notes.length, 0)
})
test('invitation instead of a new past event, unknown quotes/dates/names and sensitive context flagged', () => {
  const c = {
    ...base(),
    approved: ['大学一起吃过馄饨。'],
    contextTone: '不特别调整',
  }
  const cards = localIdeas(c)
  assert.match(cards[2].body, /等下雪了/)
  for (const d of cards) {
    assert.doesNotMatch(d.body, /那场雪|雪夜|期末|你说过/)
    assert.equal(issues({ ...c, body: d.body, title: d.title }).length, 0)
  }
  const warnings = issues({
    ...c,
    title: '2018年',
    sub: '小明',
    body: '你说过“去北京吧”。她最近失恋了。',
  })
  assert.equal(warnings.length, 4)
  assert.match(warnings[2].reason, /地点/)
  assert.match(warnings[2].reason, /逐字/)
  assert.match(warnings[3].reason, /仅供理解/)
  assert.equal(
    issues({
      ...c,
      kind: 'letter',
      story: '你说过“去北京吧”。',
      body: '你说过“去北京吧”。',
    }).length,
    0,
  )
  assert.ok(conflicts(['我们2018年毕业。', '我们2020年毕业。']).length)
  assert.ok(conflicts(['没有下雪。', '那天下雪。']).length)
})
test('pinned sentences survive independent edits and newlines', () => {
  const c = base(),
    body = drafts(c)[0].body
  assert.equal(splitParts(body).join(''), body)
  const locked = { ...c, body, pinned: [c.notes[0]] }
  assert.equal(changePart(locked, 0, '删除'), null)
  const n = splitParts(body).findIndex((t) => t.includes('写这张卡'))
  const alt = alternatives(locked, n).find((a) => a.label === '再短一点')!
  assert.equal(alt.text, '提笔就想起你。')
  const updated = changePart(locked, n, alt.text)
  assert.ok(updated?.body?.includes('我们在海边散步。\n\n提笔就想起你。'))
  assert.equal(alternatives(locked, 0).length, 0)
})
test('local scene selection is deterministic, keyword matching is explicit and letter mode uses original copy', () => {
  assert.equal(
    sceneName(composeScene('海边日落和咖啡', '新年')),
    '海边 · 晴空 · 咖啡 · 杏桃',
  )
  assert.deepEqual(
    composeScene('城市烟火', '日常'),
    composeScene('城市烟火', '日常'),
  )
  assert.equal(matchScene('超出范围的内容', '日常').hits, 0)
  assert.equal(
    storyRecipe({ ...base(), kind: 'letter', story: '列车、星空与一只猫' })
      .land,
    4,
  )
  for (const occasion of subjects) {
    const c = { ...newCard(), occasion }
    const ideas = localIdeas(c)
    assert.equal(ideas.length, 3)
    assert.ok(
      ideas.every((a) => a.body.length > 0 && !a.body.includes('还记得')),
    )
  }
})
test('no provider or credentials required or used by the free edition', async () => {
  assert.equal(((await GET().json()) as { enabled: boolean }).enabled, false)
  assert.equal(POST().status, 403)
})
import { reuseCover } from '../app/model'
import {
  activeDrawing,
  attachIllustration,
  drawing,
  lake,
  photoPatch,
  selectStyle,
  proofCard,
  splitCover,
  savedIllustration,
} from '../app/artwork'
function withArtwork(style = 3) {
  const c = {
    ...base(),
    ...photoPatch('local-photo', style),
    consent: true,
    coverReady: true,
  }
  return changeCard(c, attachIllustration(c, 'my-drawing-' + style))
}
test('text, recipient, visual prompt and local print settings have independent dependencies', () => {
  const c = withArtwork()
  const prepared = {
    ...c,
    body: '手写段落',
    ideas: drafts(c),
    fingerprint: draftKey(c),
    visual: '蓝色湖面',
    title: '盛夏',
  }
  const changed = changeCard(prepared, {
    to: '小明',
    from: '小宁',
    font: 2,
    place: 2,
  })
  assert.equal(changed.body, prepared.body)
  assert.equal(drafts(changed), prepared.ideas)
  assert.equal(activeDrawing(changed), 'my-drawing-3')
  assert.equal(draftKey(changed), draftKey(prepared))
  assert.equal(aiBrief(changed), aiBrief(prepared))
  assert.match(aiBrief(changed), /蓝色湖面/)
  assert.doesNotMatch(
    aiBrief(changed),
    /失恋|手写段落|盛夏|小宁|小明|小满|海边散步|新年/,
  )
  const retone = changeCard(changed, { tone: '简短' })
  assert.notEqual(draftKey(retone), draftKey(changed))
  assert.equal(activeDrawing(retone), 'my-drawing-3')
  assert.equal(aiBrief(retone), aiBrief(prepared))
  const legacy = changeCard(
    { ...prepared, method: 'custom', generated: 'legacy' },
    { tone: '俏皮' },
  )
  assert.equal(legacy.generated, 'legacy')
  assert.equal(legacy.method, 'custom')
})
test('each motif requests a single illustration, only the lower panel for diptychs', () => {
  for (let id = 1; id <= 10; id++) {
    const c = withArtwork(id)
    assert.equal(splitCover(id), id > 5)
    const s = aiBrief(c)
    assert.match(s, id <= 5 ? /5:7/ : /3:2 横版/)
    assert.doesNotMatch(s, /新年|海边散步|失恋|上半|下半|{主体}|{比例}/)
    assert.equal(drawing(proofCard(c)), '/proofs/' + id + '.webp')
    assert.equal(proofCard(c).photo, lake)
    assert.equal(proofCard(c).title, '')
  }
})
test('style switching restores drawings, photo replacement or revocation cannot reuse them', () => {
  const c = withArtwork()
  const second = changeCard(c, selectStyle(c, 6))
  assert.equal(activeDrawing(second), '')
  const other = changeCard(second, attachIllustration(second, 'draw6'))
  const back = changeCard(other, selectStyle(other, 3))
  assert.equal(activeDrawing(back), 'my-drawing-3')
  assert.equal(activeDrawing(other), 'draw6')
  const shelf = cleanForShelf(other)
  assert.equal(shelf.photo, 'local-photo')
  assert.deepEqual(shelf.drawings, { 6: 'draw6' })
  assert.equal(savedIllustration(second, [shelf]), 'draw6')
  const removed = changeCard(other, { consent: false })
  assert.equal(savedIllustration(removed, [shelf]), '')
  assert.equal(activeDrawing(removed), '')
  assert.equal(cleanForShelf(removed).photo, '')
  assert.throws(() => attachIllustration(removed, 'not allowed'))
  const swapped = changeCard(other, photoPatch('different', 6))
  assert.deepEqual(swapped.drawings, {})
  assert.equal(savedIllustration({ ...swapped, consent: true }, [shelf]), '')
})
test('one illustration may be used for five friends without copying stories, signatures or previous names', () => {
  const old = {
    ...withArtwork(7),
    story: '私人原文',
    title: '上张卡的题头',
    sub: '过去的日子',
    visual: '不带走的提示',
    key: 'old-key',
    from: '阿宁',
    pinned: ['小满'],
    body: '原祝福',
    strokes: [{ path: [[0, 1]], color: 'red', size: 5 }],
    final: true,
  }
  for (const to of ['云', '月', '星', '雪', '晴']) {
    const c = changeCard(reuseCover(old), { to })
    assert.equal(c.key, '')
    assert.deepEqual(c.strokes, [])
    assert.equal(c.from, '')
    assert.equal(c.body, '')
    assert.equal(c.to, to)
    assert.equal(activeDrawing(c), 'my-drawing-7')
    assert.equal(c.coverReady, true)
    assert.doesNotMatch(
      JSON.stringify(c),
      /小满|阿宁|上张卡|私人原文|过去的日子|不带走|失恋|海边散步|原祝福|old-key/,
    )
  }
})
test('external writing input is opt-in and capped at three approved items, with no extra data', () => {
  const approved = ['约咖啡', '吃馄饨', '去看花', '游故宫']
  const c = { ...base(), approved }
  assert.doesNotMatch(writingBrief(c), /游故宫|失恋|小满/)
  const b = writingBrief(c, ['游故宫', '不可引用'])
  assert.match(b, /游故宫/)
  assert.doesNotMatch(b, /不可引用|咖啡|馄饨|看花/)
})

test('saved samples stay identified as samples, imported copy never travels to another recipient', () => {
  const c = {
    ...withArtwork(9),
    ownTitle: true,
    title: '湖畔',
    sub: '夏天',
    writingOptions: ['甲', '乙', '丙'],
  }
  const saved = cleanForShelf(proofCard(c))
  assert.equal(activeDrawing(saved), '/proofs/9.webp')
  assert.deepEqual(saved.drawings, {})
  assert.deepEqual(reuseCover(saved).drawings, {})
  assert.deepEqual(saved.writingOptions, [])
  assert.deepEqual(reuseCover(c).writingOptions, [])
  const retone = changeCard(c, { tone: '俏皮' })
  assert.equal(retone.title, '湖畔')
  assert.equal(retone.sub, '夏天')
  assert.deepEqual(retone.writingOptions, [])
  assert.deepEqual(
    changeCard(c, { place: 2, to: '小叶' }).writingOptions,
    c.writingOptions,
  )
})
