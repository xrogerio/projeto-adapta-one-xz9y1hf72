import { useState } from 'react'
import { Play } from 'lucide-react'

/**
 * Mídia do card de episódio com vídeo do YouTube: thumbnail do vídeo com um
 * botão de play que, ao clicar, troca pelo player incorporado (iframe do
 * youtube-nocookie) com os controles nativos do YouTube — play, volume,
 * progresso e tela cheia (allowFullScreen). O ID do vídeo já vem validado
 * (11 caracteres [A-Za-z0-9_-]) pela extração em siteData.
 */
export function EpisodeVideo({ videoId, title }: { videoId: string; title: string }) {
  const [playing, setPlaying] = useState(false)

  return (
    <div className="relative aspect-video w-full bg-slate-950">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={`Player do episódio ${title}`}
          className="absolute inset-0 h-full w-full"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Assistir o episódio ${title}`}
          className="group absolute inset-0 block h-full w-full cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-inset"
        >
          <img
            src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt={`Thumbnail do episódio ${title}`}
            width={480}
            height={360}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-slate-950/20 transition-colors group-hover:bg-slate-950/10" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform duration-300 motion-safe:group-hover:scale-110">
              <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
            </span>
          </span>
        </button>
      )}
    </div>
  )
}
