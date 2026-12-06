import { useMemo } from 'react'
import { extractYoutubeId } from '@/lib/youtube'

interface HeroBackgroundVideoProps {
  /** Link ou ID do vídeo do YouTube configurado no admin (aba Início). */
  url: string
}

/**
 * Vídeo do YouTube como marca-d'água atrás do conteúdo do herói:
 * autoplay, mudo, em loop, sem controles. Não renderiza nada se não houver
 * um ID válido ou se o usuário preferir movimento reduzido.
 */
export function HeroBackgroundVideo({ url }: HeroBackgroundVideoProps) {
  const videoId = useMemo(() => extractYoutubeId(url), [url])
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!videoId || prefersReducedMotion) return null

  const src =
    `https://www.youtube-nocookie.com/embed/${videoId}` +
    `?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0` +
    `&rel=0&modestbranding=1&playsinline=1&disablekb=1&iv_load_policy=3`

  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 top-[40px] sm:top-[48px] z-0 overflow-hidden pointer-events-none"
      style={{ containerType: 'size' }}
    >
      <iframe
        src={src}
        title="Vídeo de fundo do herói"
        tabIndex={-1}
        allow="autoplay; encrypted-media"
        className="absolute left-1/2 top-0 -translate-x-1/2 border-0 opacity-30"
        style={{
          width: 'max(100cqw, 177.78cqh)',
          height: 'calc(max(100cqw, 177.78cqh) * 9 / 16)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-sky-50/60 to-white/90" />
    </div>
  )
}
