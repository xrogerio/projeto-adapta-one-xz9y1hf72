const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/

/**
 * Extrai o ID de 11 caracteres de um vídeo do YouTube a partir de um link
 * (youtube.com/watch?v=, youtu.be/, /embed/, /shorts/, /live/) ou do próprio ID.
 * Retorna string vazia quando não houver um ID válido (ex.: link de canal).
 */
export function extractYoutubeId(input: string): string {
  const raw = input.trim()
  if (!raw) return ''
  if (VIDEO_ID_PATTERN.test(raw)) return raw

  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
  } catch {
    return ''
  }

  const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '')
  let candidate = ''
  if (host === 'youtu.be') {
    candidate = url.pathname.split('/')[1] ?? ''
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const parts = url.pathname.split('/').filter(Boolean)
    if (url.pathname === '/watch') {
      candidate = url.searchParams.get('v') ?? ''
    } else if (['embed', 'shorts', 'live', 'v'].includes(parts[0] ?? '')) {
      candidate = parts[1] ?? ''
    }
  }

  return VIDEO_ID_PATTERN.test(candidate) ? candidate : ''
}
