// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { contrast, readableOnWhite, textOn } from './color'
import { emptyProfile, loadProfile, normalizeProfile, parseProfile, sampleProfile, saveProfile, TEMPLATES } from './profile'
import { renderSite, splitSkills } from './render'
import { safeEmail, safeUrl } from './url'

const dom = (html: string) => new DOMParser().parseFromString(html, 'text/html')

describe('safeUrl', () => {
  it('スキームを補う', () => {
    expect(safeUrl('github.com/me')).toBe('https://github.com/me')
    expect(safeUrl('example.com:8080/a')).toBe('https://example.com:8080/a')
  })
  it.each(['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,x', 'ただの文字', ''])(
    '%j は使わない', (v) => expect(safeUrl(v)).toBe(''),
  )
})

it('safeEmail は形の崩れたアドレスを使わない', () => {
  expect(safeEmail(' a@example.com ')).toBe('a@example.com')
  expect(safeEmail('a@example')).toBe('')
  expect(safeEmail('a@example.com?bcc=x@example.com')).toBe('')
})

it.each(['#ffffff', '#f5b400', '#000000', '#e8829b', '#767676'])('%s でも文字が読める', (c) => {
  expect(contrast(c, textOn(c))).toBeGreaterThanOrEqual(4.5)
  expect(contrast(readableOnWhite(c), '#ffffff')).toBeGreaterThanOrEqual(4.5)
})

describe('renderSite', () => {
  it('入力をHTMLとして解釈しない', () => {
    const evil = '"><img src=x onerror=alert(1)><script>alert(1)</script>'
    const d = dom(renderSite({
      ...emptyProfile(), name: evil, role: evil, bio: evil, skills: evil, photo: evil,
      career: [{ id: '1', period: evil, place: evil, detail: evil }],
      works: [{ id: '1', title: evil, url: 'javascript:alert(1)', description: evil, image: evil }],
      links: [{ id: '1', label: evil, url: 'https://example.com/"onclick="x' }],
      email: evil,
    }))
    expect(d.querySelectorAll('script:not([type="application/ld+json"]),img,[onerror],[onclick]')).toHaveLength(0)
    expect(d.querySelector('h1')?.textContent).toBe(evil)
    expect([...d.querySelectorAll('a')].every((a) => a.protocol === 'https:')).toBe(true)
  })
  it('検索エンジン向けの情報から抜け出せない', () => {
    const evil = '</script><script>alert(1)</script><!--'
    const d = dom(renderSite({ ...emptyProfile(), name: evil, bio: evil, links: [{ id: '1', label: 'a', url: 'example.com/me' }, { id: '2', label: 'b', url: 'javascript:alert(1)' }] }))
    expect(d.scripts).toHaveLength(1)
    expect(JSON.parse(d.scripts[0].text).mainEntity).toMatchObject({ name: evil, description: evil, sameAs: ['https://example.com/me'] })
  })
  it('空の項目は見出しごと出さない', () => {
    expect(dom(renderSite({ ...emptyProfile(), name: '山田' })).querySelectorAll('main,section')).toHaveLength(0)
    const blank = { ...emptyProfile(), career: [{ id: '1', period: ' ', place: '', detail: '' }], links: [{ id: '1', label: 'x', url: '' }] }
    expect(dom(renderSite(blank)).querySelector('section')).toBeNull()
  })
  it.each(TEMPLATES)('$name に全項目が出る', ({ id }) => {
    const d = dom(renderSite({ ...sampleProfile(), template: id }))
    expect(d.body.className).toBe(id)
    expect(d.querySelectorAll('section')).toHaveLength(5)
  })
})

it('splitSkills は読点・カンマ・改行で分ける', () => {
  expect(splitSkills('写真、React, 英語\n\n料理')).toEqual(['写真', 'React', '英語', '料理'])
})

describe('保存データ', () => {
  beforeEach(() => localStorage.clear())
  it('壊れたデータを受け付けない', () => {
    expect(parseProfile('{')).toBeNull()
    expect(parseProfile('[]')).toBeNull()
    expect(parseProfile('{"foo":1}')).toBeNull()
  })
  it('不正な値は既定値にする', () => {
    const p = normalizeProfile({ name: 'A', template: 'x', accent: 'red;}', photo: 'https://e.com/a.png', works: 'no', links: [null, { url: 1 }] })!
    expect(p).toMatchObject({ template: 'meishi', accent: '#f5b400', photo: '', works: [] })
    expect(p.links).toMatchObject([{ label: '', url: '' }])
  })
  it('保存して読み戻せる', () => {
    saveProfile(sampleProfile())
    expect(renderSite(loadProfile())).toBe(renderSite(sampleProfile()))
  })
  it('容量超過を伝える', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
    expect(saveProfile(emptyProfile())).toBe(false)
    spy.mockRestore()
  })
})
