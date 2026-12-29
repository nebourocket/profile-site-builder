export const isHexColor = (v: unknown): v is string =>
  typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** 背景色の上で読みやすいほうの文字色 */
export const textOn = (bg: string) =>
  contrast(bg, '#ffffff') >= contrast(bg, '#1b1b1f') ? '#ffffff' : '#1b1b1f'

/** 白地の文字に使えるコントラスト(4.5:1)になるまで暗くした色 */
export function readableOnWhite(hex: string): string {
  let color = hex
  while (contrast(color, '#ffffff') < 4.5) {
    color = '#' + channels(color).map((c) => Math.floor(c * 0.94).toString(16).padStart(2, '0')).join('')
  }
  return color
}
