import { readableOnWhite, textOn } from './color'
import { safeImage, type Profile, type TemplateId } from './profile'
import { BASE_CSS, FONT_URLS, TEMPLATE_CSS } from './templates'
import { safeEmail, safeUrl } from './url'

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ENTITIES[c])

const e = (s: string) => escapeHtml(s.trim())
const p = (text: string, cls = '') => (text.trim() ? `<p${cls && ` class="${cls}"`}>${e(text)}</p>` : '')
const link = (href: string, text: string) =>
  `<a href="${escapeHtml(href)}" target="_blank" rel="noopener">${e(text)}</a>`
const section = (cls: string, title: string, body: string) =>
  body && `<section class="${cls}"><h2>${title}</h2><div class="body">${body}</div></section>`
const wrap = (tag: string, items: string[]) => (items.length ? `<${tag}>${items.join('')}</${tag}>` : '')

/** 名前を何文字分の幅で組むか。半角はおよそ0.6文字 */
const nameWidth = (name: string) =>
  Math.max(2, [...name].reduce((n, c) => n + (/[\u0000-\u00ff]/.test(c) ? 0.6 : 1), 0))

export const splitSkills = (s: string) => s.split(/[、,\n]/).map((x) => x.trim()).filter(Boolean)

/** プロフィールから、単体で動く1枚のHTMLを作る */
export function renderSite(profile: Profile): string {
  const name = profile.name.trim() || 'あなたの名前'
  const photo = safeImage(profile.photo)
  const email = safeEmail(profile.email)
  const template: TemplateId = profile.template

  const career = profile.career
    .filter((c) => (c.period + c.place + c.detail).trim())
    .map((c) => `<li>${p(c.period, 'period')}<div>${c.place.trim() && `<h3>${e(c.place)}</h3>`}${p(c.detail)}</div></li>`)

  const works = profile.works
    .filter((w) => w.title.trim() || w.description.trim() || w.image)
    .map((w) => {
      const url = safeUrl(w.url)
      const title = w.title.trim() || (url ? '作品を見る' : '')
      const image = safeImage(w.image)
      return `<li>${image && `<img src="${image}" alt="">`}${title && `<h3>${url ? link(url, title) : e(title)}</h3>`}${p(w.description)}</li>`
    })

  const links = profile.links.flatMap((l) => {
    const url = safeUrl(l.url)
    return url ? [`<li>${link(url, l.label.trim() || new URL(url).hostname)}</li>`] : []
  })

  const contact =
    (email && `<p class="email"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>`) + wrap('ul', links)

  const main = [
    section('about', '自己紹介', p(profile.bio)),
    section('works', '作品', wrap('ul', works)),
    section('skills', 'できること', wrap('ul', splitSkills(profile.skills).map((s) => `<li>${e(s)}</li>`))),
    section('career', '経歴', wrap('ol', career)),
    section('contact', '連絡先', contact),
  ].filter(Boolean).join('\n')

  const title = [name, profile.role.trim()].filter(Boolean).join(' | ')
  const description = (profile.bio.trim() || title).replace(/\s+/g, ' ').slice(0, 120)

  // 検索エンジンに、誰のページかを伝える。< を置き換えて </script> で抜け出せないようにする
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name,
      jobTitle: profile.role.trim() || undefined,
      description: profile.bio.trim() || undefined,
      sameAs: profile.links.map((l) => safeUrl(l.url)).filter(Boolean),
    },
  }).replace(/</g, '\\u003c')

  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:type" content="profile">
<meta name="twitter:card" content="summary">
<script type="application/ld+json">${jsonLd}</script>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${escapeHtml(FONT_URLS[template])}">
<style>
:root{--accent:${profile.accent};--on-accent:${textOn(profile.accent)};--accent-text:${readableOnWhite(profile.accent)};--name-width:${nameWidth(name).toFixed(1)}}
${BASE_CSS}${TEMPLATE_CSS[template]}</style>
</head>
<body class="${template}">
<header class="hero"><div class="card">
<div class="id"><h1>${e(name)}</h1>${p(profile.role, 'role')}</div>
${photo && `<img class="photo" src="${photo}" alt="${e(name)}">`}
</div></header>
${main && `<main>\n${main}\n</main>`}
</body>
</html>
`
}
