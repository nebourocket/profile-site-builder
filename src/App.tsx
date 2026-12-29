import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Editor } from './components/Editor'
import { Preview } from './components/Preview'
import { textOn } from './lib/color'
import { emptyProfile, hasContent, loadProfile, parseProfile, sampleProfile, saveProfile, type Profile } from './lib/profile'
import { renderSite } from './lib/render'

function download(name: string, type: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export default function App() {
  const [profile, setProfile] = useState(loadProfile)
  const [tab, setTab] = useState<'edit' | 'preview'>('edit')
  const [saved, setSaved] = useState(true)
  const [message, setMessage] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const deferred = useDeferredValue(profile)
  const html = useMemo(() => renderSite(deferred), [deferred])
  const filled = hasContent(profile)

  useEffect(() => setSaved(saveProfile(profile)), [profile])

  const update = (patch: Partial<Profile>) => {
    setMessage('')
    setProfile((p) => ({ ...p, ...patch }))
  }

  function replaceWith(next: Profile, question: string) {
    if (filled && !confirm(question)) return
    setMessage('')
    setProfile(next)
  }

  function exportSite() {
    if (!profile.name.trim()) {
      setTab('edit')
      setMessage('名前を入れると、サイトを書き出せます。')
      // タブの切り替えで入力欄が表示されてから移動する
      requestAnimationFrame(() => document.getElementById('name')?.focus())
      return
    }
    setMessage('')
    download('index.html', 'text/html', renderSite(profile))
    dialog.current?.showModal()
  }

  async function importData(file: File | undefined) {
    if (!file) return
    const next = parseProfile(await file.text())
    if (!next) {
      setMessage('このファイルは読み込めません。「データを保存」で作った profile.json を選んでください。')
      return
    }
    replaceWith(next, 'いまの入力内容を、読み込んだデータに置き換えますか?')
  }

  return (
    <div className="app" data-tab={tab} style={{ '--accent': profile.accent, '--on-accent': textOn(profile.accent) } as React.CSSProperties}>
      <main className="panel">
        <header className="top">
          <h1>はじめまして</h1>
          <p>入力した内容が、そのままプロフィールサイトになります。</p>
          <div className="tools">
            {filled ? (
              <button type="button" className="quiet" onClick={() => download('profile.json', 'application/json', JSON.stringify(profile, null, 2))}>データを保存</button>
            ) : (
              <button type="button" className="quiet" onClick={() => replaceWith(sampleProfile(), '')}>見本を入れる</button>
            )}
            <input id="import" type="file" accept=".json,application/json" className="visually-hidden" onChange={(e) => { void importData(e.target.files?.[0]); e.target.value = '' }} />
            <label htmlFor="import" className="quiet">データを読み込む</label>
            {filled && <button type="button" className="quiet" onClick={() => replaceWith(emptyProfile(), '入力した内容をすべて消しますか? 元には戻せません。')}>すべて消す</button>}
            <a href="./guide/" className="quiet">作り方と公開方法</a>
          </div>
        </header>
        <Editor profile={profile} update={update} />
      </main>

      <section className="stage" aria-label="プレビュー">
        <Preview html={html} />
      </section>

      <footer className="bar">
        <div className="tabs">
          <button type="button" aria-pressed={tab === 'edit'} onClick={() => setTab('edit')}>編集</button>
          <button type="button" aria-pressed={tab === 'preview'} onClick={() => { setTab('preview'); setMessage('') }}>プレビュー</button>
        </div>
        <p className={saved && !message ? 'status' : 'status error'} role="status">
          {message || (saved ? 'このブラウザに自動保存しています' : '自動保存できません。画像を減らすか「データを保存」でファイルに残してください。')}
        </p>
        <button type="button" className="primary" onClick={exportSite}>サイトを書き出す</button>
      </footer>

      <dialog ref={dialog} aria-labelledby="done-title">
        <h2 id="done-title">index.html を書き出しました</h2>
        <p>ダブルクリックするとブラウザで開けます。インターネットに公開するには、次のどちらかが手軽です。</p>
        <ul>
          <li><strong>Netlify Drop</strong>: index.html をフォルダに入れ、<a href="https://app.netlify.com/drop" target="_blank" rel="noopener">Netlify Dropのページ</a>にフォルダごとドラッグします。</li>
          <li><strong>GitHub Pages</strong>: 公開レポジトリに index.html を置き、Settings の Pages で公開するブランチを選びます。</li>
        </ul>
        <p>内容を直したら、もう一度書き出して置き換えてください。Google検索に載せる手順は<a href="./guide/" target="_blank">作り方と公開方法</a>にあります。</p>
        <form method="dialog"><button className="primary">閉じる</button></form>
      </dialog>
    </div>
  )
}
