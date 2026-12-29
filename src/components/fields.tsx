import { useId, useState, type ReactNode } from 'react'
import { fileToDataUrl } from '../lib/photo'

interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  hint?: string
  error?: string
  rows?: number
  type?: 'text' | 'email' | 'url'
  id?: string
}

export function TextField({ label, value, onChange, placeholder, hint, error, rows, type = 'text', id }: TextFieldProps) {
  const auto = useId()
  const inputId = id ?? auto
  const note = error || hint
  const shared = {
    id: inputId,
    value,
    placeholder,
    'aria-describedby': note ? `${inputId}-note` : undefined,
    'aria-invalid': error ? true : undefined,
  }
  return (
    <div className="field">
      <label htmlFor={inputId}>{label}</label>
      {rows ? (
        <textarea {...shared} rows={rows} onChange={(e) => onChange(e.target.value)} />
      ) : (
        // type="url" だと https:// の省略がブラウザに弾かれるため、inputMode だけ指定する
        <input {...shared} type="text" inputMode={type} autoCapitalize={type === 'text' ? undefined : 'none'} onChange={(e) => onChange(e.target.value)} />
      )}
      {note && <p id={`${inputId}-note`} className={error ? 'note error' : 'note'}>{note}</p>}
    </div>
  )
}

interface ImageFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  maxSize: number
}

export function ImageField({ label, value, onChange, maxSize }: ImageFieldProps) {
  const id = useId()
  const [error, setError] = useState('')

  async function pick(file: File | undefined) {
    if (!file) return
    try {
      onChange(await fileToDataUrl(file, maxSize))
      setError('')
    } catch {
      setError('この画像は読み込めません。JPEG・PNG・WebPの画像を選んでください。')
    }
  }

  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className="image-row">
        {value && <img src={value} alt="" />}
        <input
          id={id} type="file" accept="image/*" className="visually-hidden"
          onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = '' }}
        />
        <label htmlFor={id} className="button">{label}を{value ? '変える' : '選ぶ'}</label>
        {value && <button type="button" className="quiet" onClick={() => onChange('')}>外す</button>}
      </div>
      {error && <p className="note error" role="alert">{error}</p>}
    </div>
  )
}

interface ListFieldProps<T extends { id: string }> {
  items: T[]
  onChange: (items: T[]) => void
  create: () => T
  itemName: string
  children: (item: T, update: (patch: Partial<T>) => void) => ReactNode
}

export function ListField<T extends { id: string }>({ items, onChange, create, itemName, children }: ListFieldProps<T>) {
  const moveUp = (i: number) => {
    const next = [...items]
    ;[next[i - 1], next[i]] = [next[i], next[i - 1]]
    onChange(next)
  }
  return (
    <>
      {items.length > 0 && (
        <ul className="items">
          {items.map((item, i) => (
            <li key={item.id}>
              {children(item, (patch) => onChange(items.map((x) => (x.id === item.id ? { ...x, ...patch } : x))))}
              <div className="item-actions">
                {i > 0 && (
                  <button type="button" className="quiet" aria-label={`${i + 1}番目の${itemName}を上へ`} onClick={() => moveUp(i)}>上へ</button>
                )}
                <button type="button" className="quiet" aria-label={`${i + 1}番目の${itemName}を削除`} onClick={() => onChange(items.filter((x) => x.id !== item.id))}>削除</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="button" onClick={() => onChange([...items, create()])}>{itemName}を追加</button>
    </>
  )
}
