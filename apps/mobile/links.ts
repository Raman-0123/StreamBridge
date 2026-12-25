export function addressOf(raw: string) {
  const value = raw.trim()
  const match = /^(\d{1,3}(?:\.\d{1,3}){3}):(\d{1,5})$/.exec(value)
  if (!match || match[1].split('.').some(n => Number(n) > 255 || String(Number(n)) !== n)) return ''
  return Number(match[2]) > 0 && Number(match[2]) <= 65535 ? value : ''
}

export function videoLink(raw: string, web: boolean) {
  let value = raw.trim()
  if (web && value.startsWith('<')) {
    const frame = /^<iframe\s+src=(["'])([^"'<>]+)\1\s*><\/iframe>$/i.exec(value)
    if (!frame) return ''
    value = frame[2]
  }
  if (value.length > 8192 || /[\s\\#<>"\x00-\x1f]/.test(value)) return ''
  const url = /^https:\/\/([a-z0-9.-]+)(?::(\d{1,5}))?(\/[^?]*)?(?:\?.*)?$/i.exec(value)
  if (!url || url[2] && (!Number(url[2]) || Number(url[2]) > 65535)) return ''
  if (!web && !/\.(mp4|m3u8)$/i.test(url[3] || '')) return ''
  return value
}
