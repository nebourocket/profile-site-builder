import { isHexColor } from './color'

export const TEMPLATES = [
  { id: 'meishi', name: '名刺' },
  { id: 'tategaki', name: '縦組み' },
  { id: 'poster', name: 'ポスター' },
] as const
export type TemplateId = (typeof TEMPLATES)[number]['id']

export interface Career { id: string; period: string; place: string; detail: string }
export interface Work { id: string; title: string; url: string; description: string; image: string }
export interface Link { id: string; label: string; url: string }

export interface Profile {
  template: TemplateId
  accent: string
  name: string
  role: string
  photo: string
  bio: string
  skills: string
  career: Career[]
  works: Work[]
  links: Link[]
  email: string
}

export const newId = () => Math.random().toString(36).slice(2, 10)

export const emptyProfile = (): Profile => ({
  template: 'meishi',
  accent: '#f5b400',
  name: '',
  role: '',
  photo: '',
  bio: '',
  skills: '',
  career: [],
  works: [],
  links: [],
  email: '',
})

export const sampleProfile = (): Profile => ({
  ...emptyProfile(),
  name: '見本 花子',
  role: '木工作家・家具デザイナー',
  bio: '長野の小さな工房で、椅子とスツールを作っています。\n使う人の背丈や部屋の広さを聞いてから、図面を引きはじめます。',
  skills: '椅子の設計、木工旋盤、漆塗り、家具の修理',
  career: [
    { id: newId(), period: '2021年〜', place: '見本木工所', detail: '独立し、注文家具の製作を始める' },
    { id: newId(), period: '2015〜2021年', place: '例示家具製作所', detail: '椅子部門で設計と試作を担当' },
  ],
  works: [
    { id: newId(), title: '三本脚のスツール', url: 'https://example.com/stool', description: '床が平らでない古い家でもがたつかない、栗の木のスツール。', image: '' },
    { id: newId(), title: '図書館の閲覧椅子', url: '', description: '長く座っても疲れにくいよう、背板の角度を7回作り直しました。', image: '' },
  ],
  links: [{ id: newId(), label: 'Instagram', url: 'https://example.com/instagram' }],
  email: 'hanako@example.com',
})

export function hasContent(p: Profile): boolean {
  return Boolean(
    p.name || p.role || p.photo || p.bio || p.skills || p.email ||
      p.career.length || p.works.length || p.links.length,
  )
}

const str = (v: unknown) => (typeof v === 'string' ? v : '')
const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const list = (v: unknown) => (Array.isArray(v) ? v.filter(isRecord) : [])

/** 画像は、このアプリが作る形式のデータURLだけを受け付ける */
export const safeImage = (v: unknown) =>
  /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(str(v)) ? str(v) : ''

/** 保存データや読み込んだファイルなど、信用できない値を Profile に整える */
export function normalizeProfile(value: unknown): Profile | null {
  if (!isRecord(value) || typeof value.name !== 'string') return null
  const base = emptyProfile()
  return {
    template: TEMPLATES.find((t) => t.id === value.template)?.id ?? base.template,
    accent: isHexColor(value.accent) ? value.accent : base.accent,
    name: value.name,
    role: str(value.role),
    photo: safeImage(value.photo),
    bio: str(value.bio),
    skills: str(value.skills),
    career: list(value.career).map((c) => ({
      id: newId(), period: str(c.period), place: str(c.place), detail: str(c.detail),
    })),
    works: list(value.works).map((w) => ({
      id: newId(), title: str(w.title), url: str(w.url), description: str(w.description), image: safeImage(w.image),
    })),
    links: list(value.links).map((l) => ({ id: newId(), label: str(l.label), url: str(l.url) })),
    email: str(value.email),
  }
}

export function parseProfile(json: string): Profile | null {
  try {
    return normalizeProfile(JSON.parse(json))
  } catch {
    return null
  }
}

const KEY = 'profile-site-builder:v1'

export function loadProfile(): Profile {
  try {
    return parseProfile(localStorage.getItem(KEY) ?? '') ?? emptyProfile()
  } catch {
    return emptyProfile()
  }
}

/** 保存できたら true。容量超過やブラウザの設定で失敗したら false */
export function saveProfile(p: Profile): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
    return true
  } catch {
    return false
  }
}
