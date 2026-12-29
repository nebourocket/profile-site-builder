import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

const WIDTHS = { pc: 1180, phone: 390 } as const
type Device = keyof typeof WIDTHS

export function Preview({ html }: { html: string }) {
  const [device, setDevice] = useState<Device>(() => (window.innerWidth < 900 ? 'phone' : 'pc'))
  const [box, setBox] = useState({ width: 0, height: 0 })
  const area = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const head = useRef('')

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setBox({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(area.current!)
    return () => observer.disconnect()
  }, [])

  // srcDoc を毎回差し替えるとスクロール位置が失われるので、中身だけ入れ替える
  const draw = useCallback(() => {
    const doc = frame.current?.contentDocument
    if (!doc?.body) return
    const next = new DOMParser().parseFromString(html, 'text/html')
    if (head.current !== next.head.innerHTML || !doc.head.childElementCount) {
      head.current = next.head.innerHTML
      doc.head.innerHTML = next.head.innerHTML
    }
    doc.body.className = next.body.className
    doc.body.innerHTML = next.body.innerHTML
  }, [html])
  useEffect(draw, [draw])

  const width = WIDTHS[device]
  const scale = Math.min(1, box.width / width)
  return (
    <div className="preview">
      <fieldset className="device">
        <legend className="visually-hidden">プレビューの画面幅</legend>
        {(['pc', 'phone'] as const).map((d) => (
          <label key={d}>
            <input type="radio" name="device" className="visually-hidden" checked={device === d} onChange={() => setDevice(d)} />
            <span>{d === 'pc' ? 'パソコン' : 'スマホ'}</span>
          </label>
        ))}
      </fieldset>
      <div className="preview-area" ref={area}>
        {/* allow-scripts を付けないので、プレビュー内でスクリプトは動かない */}
        <iframe
          ref={frame} title="サイトのプレビュー" sandbox="allow-same-origin allow-popups"
          srcDoc="<!doctype html><html lang='ja'><head></head><body></body></html>" onLoad={draw}
          style={{ width, height: scale ? box.height / scale : 0, transform: `scale(${scale})`, left: (box.width - width * scale) / 2 }}
        />
      </div>
    </div>
  )
}
