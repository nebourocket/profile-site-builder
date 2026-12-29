/** http(s) のURLだけを返す。スキームがなければ https を補い、使えない値は空文字にする */
export function safeUrl(input: string): string {
  const value = input.trim()
  if (!value) return ''
  const withScheme = /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(value) ? value : `https://${value}`
  try {
    const url = new URL(withScheme)
    const ok = (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.includes('.')
    return ok ? url.href : ''
  } catch {
    return ''
  }
}

export const safeEmail = (input: string) => {
  const value = input.trim()
  return /^[^\s@<>"?&]+@[^\s@<>"?&]+\.[^\s@<>"?&]+$/.test(value) ? value : ''
}
