import type { ReactNode } from 'react'
import { newId, TEMPLATES, type Profile } from '../lib/profile'
import { safeEmail, safeUrl } from '../lib/url'
import { ImageField, ListField, TextField } from './fields'

const COLORS = [
  ['#f5b400', '山吹'],
  ['#d9432f', '朱'],
  ['#e58fa5', '桃'],
  ['#3f7d58', '若竹'],
  ['#8cc4d6', '水'],
  ['#2b4c8c', '群青'],
  ['#3a3a40', '墨'],
] as const

const urlError = (url: string) =>
  url.trim() && !safeUrl(url) ? 'URLの形になっていません。例: https://example.com' : undefined

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="group">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

interface Props {
  profile: Profile
  update: (patch: Partial<Profile>) => void
}

export function Editor({ profile, update }: Props) {
  const customColor = !COLORS.some(([hex]) => hex === profile.accent)
  return (
    <form className="editor" onSubmit={(e) => e.preventDefault()}>
      <Section title="デザイン">
        <fieldset className="templates">
          <legend>テンプレート</legend>
          {TEMPLATES.map((t) => (
            <label key={t.id}>
              <input type="radio" name="template" checked={profile.template === t.id} onChange={() => update({ template: t.id })} />
              <span className={`thumb thumb-${t.id}`} aria-hidden="true"><i /><b /></span>
              {t.name}
            </label>
          ))}
        </fieldset>
        <fieldset className="colors">
          <legend>色</legend>
          {COLORS.map(([hex, name]) => (
            <label key={hex} title={name}>
              <input type="radio" name="color" aria-label={name} checked={profile.accent === hex} onChange={() => update({ accent: hex })} />
              <span style={{ background: hex }} />
            </label>
          ))}
          <label className={customColor ? 'custom on' : 'custom'}>
            <input type="color" value={profile.accent} onChange={(e) => update({ accent: e.target.value })} />
            好きな色
          </label>
        </fieldset>
      </Section>

      <Section title="基本">
        <TextField id="name" label="名前" value={profile.name} onChange={(name) => update({ name })} placeholder="山田 太郎" />
        <TextField label="肩書き" value={profile.role} onChange={(role) => update({ role })} placeholder="イラストレーター" />
        <ImageField label="写真" value={profile.photo} onChange={(photo) => update({ photo })} maxSize={800} />
        <TextField label="自己紹介" rows={5} value={profile.bio} onChange={(bio) => update({ bio })} placeholder="いま何をしているか、何が好きか" />
      </Section>

      <Section title="作品">
        <ListField
          itemName="作品" items={profile.works} onChange={(works) => update({ works })}
          create={() => ({ id: newId(), title: '', url: '', description: '', image: '' })}
        >
          {(w, set) => (
            <>
              <TextField label="タイトル" value={w.title} onChange={(title) => set({ title })} />
              <TextField label="説明" rows={2} value={w.description} onChange={(description) => set({ description })} />
              <TextField label="URL" type="url" value={w.url} onChange={(url) => set({ url })} error={urlError(w.url)} />
              <ImageField label="画像" value={w.image} onChange={(image) => set({ image })} maxSize={1200} />
            </>
          )}
        </ListField>
      </Section>

      <Section title="できること">
        <TextField label="スキルや得意なこと" rows={2} value={profile.skills} onChange={(skills) => update({ skills })} placeholder="写真、英語、料理" hint="読点か改行で区切ります" />
      </Section>

      <Section title="経歴">
        <ListField
          itemName="経歴" items={profile.career} onChange={(career) => update({ career })}
          create={() => ({ id: newId(), period: '', place: '', detail: '' })}
        >
          {(c, set) => (
            <>
              <TextField label="時期" value={c.period} onChange={(period) => set({ period })} placeholder="2022年〜" />
              <TextField label="会社・学校など" value={c.place} onChange={(place) => set({ place })} />
              <TextField label="内容" rows={2} value={c.detail} onChange={(detail) => set({ detail })} />
            </>
          )}
        </ListField>
      </Section>

      <Section title="連絡先">
        <TextField
          label="メールアドレス" type="email" value={profile.email} onChange={(email) => update({ email })}
          hint="サイトを見た人全員に見えます"
          error={profile.email.trim() && !safeEmail(profile.email) ? 'メールアドレスの形になっていません。例: name@example.com' : undefined}
        />
        <ListField
          itemName="リンク" items={profile.links} onChange={(links) => update({ links })}
          create={() => ({ id: newId(), label: '', url: '' })}
        >
          {(l, set) => (
            <>
              <TextField label="表示名" value={l.label} onChange={(label) => set({ label })} placeholder="Instagram" />
              <TextField label="URL" type="url" value={l.url} onChange={(url) => set({ url })} error={urlError(l.url)} />
            </>
          )}
        </ListField>
      </Section>
    </form>
  )
}
