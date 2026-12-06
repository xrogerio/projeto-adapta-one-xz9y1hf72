import { useRef } from 'react'
import type { ComponentProps, CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CharacterAvatar } from '@/components/CharacterAvatar'

export interface CoverFlowCharacter {
  id: string
  name: string
  ageOrRole: string
  avatarType: ComponentProps<typeof CharacterAvatar>['type']
  accentColor: string
  image?: string
}

interface CharacterCoverFlowProps {
  characters: CoverFlowCharacter[]
  /** Id do personagem selecionado (controlado pelo pai). */
  selectedId: string | undefined
  /** Chamado quando a seleção muda por clique, arrasto, teclado, hover ou botões. */
  onSelectedChange: (id: string) => void
  /**
   * Identificador do filtro ativo (grupo ou 'all'). Mudar a chave reanima a
   * entrada em cascata dos avatares; o container em si nunca é recriado.
   */
  filterKey: string
}

/** Distância (em px) que o arrasto precisa ter para trocar de item. */
const SWIPE_THRESHOLD = 40

/** Posição, escala, rotação e opacidade de um item conforme sua distância ao centro. */
function itemStyle(offset: number): CSSProperties {
  const abs = Math.abs(offset)
  const sign = offset === 0 ? 0 : offset > 0 ? 1 : -1
  return {
    transform: `translate(-50%, -50%) translateX(${offset * 58}%) perspective(1000px) rotateY(${-sign * 38}deg) scale(${Math.max(0.45, 1 - abs * 0.16)})`,
    opacity: abs > 3 ? 0 : 1 - abs * 0.18,
    zIndex: 100 - abs,
  }
}

export function CharacterCoverFlow({
  characters,
  selectedId,
  onSelectedChange,
  filterKey,
}: CharacterCoverFlowProps) {
  const dragStartX = useRef<number | null>(null)
  const dragged = useRef(false)

  const count = characters.length
  if (count === 0) return null

  // Índice derivado da seleção do pai; cai para o primeiro se o id não estiver na lista.
  const found = characters.findIndex((char) => char.id === selectedId)
  const index = found === -1 ? 0 : found

  const select = (i: number) => {
    const char = characters[i]
    if (char) onSelectedChange(char.id)
  }

  const go = (delta: number) => {
    select(Math.min(Math.max(index + delta, 0), count - 1))
  }

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX
    dragged.current = false
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return
    if (Math.abs(e.clientX - dragStartX.current) > 8) dragged.current = true
  }

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return
    const dx = e.clientX - dragStartX.current
    dragStartX.current = null
    if (Math.abs(dx) > SWIPE_THRESHOLD) go(dx < 0 ? 1 : -1)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      go(-1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      go(1)
    }
  }

  const selected = characters[index]

  return (
    <div className="mt-16">
      {/* Mesmo elemento DOM em qualquer filtro: só o conteúdo e a chave de animação mudam. */}
      <div
        role="region"
        aria-roledescription="carrossel"
        aria-label="Personagens em destaque"
        key={filterKey}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => (dragStartX.current = null)}
        onPointerLeave={() => (dragStartX.current = null)}
        className="relative h-[260px] sm:h-[360px] select-none touch-pan-y overflow-hidden"
      >
        {characters.map((char, i) => {
          const offset = i - index
          const isSelected = i === index
          return (
            <button
              key={char.id}
              type="button"
              aria-label={char.name}
              aria-current={isSelected ? 'true' : undefined}
              tabIndex={Math.abs(offset) > 3 ? -1 : undefined}
              onMouseEnter={() => {
                if (dragStartX.current === null) select(i)
              }}
              onClick={() => {
                if (dragged.current) {
                  dragged.current = false
                  return
                }
                select(i)
              }}
              className={`absolute top-1/2 left-1/2 w-[160px] h-[210px] sm:w-[220px] sm:h-[290px] rounded-3xl bg-white border border-slate-200/80 p-2.5 sm:p-3 shadow-md cursor-pointer transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 ${
                isSelected ? 'shadow-xl ring-2 ring-sky-200' : 'hover:shadow-lg'
              } ${Math.abs(offset) > 3 ? 'invisible' : ''}`}
              style={itemStyle(offset)}
            >
              {/* O stagger anima este wrapper interno: assim ele nunca disputa o
                  transform inline do cover-flow do botão externo. */}
              <div
                className="animate-char-stagger w-full h-full rounded-2xl"
                style={{ animationDelay: `${i * 45}ms` }}
              >
                <CharacterAvatar
                  type={char.avatarType}
                  name={char.name}
                  accentColor={char.accentColor}
                  imageUrl={char.image}
                  className="w-full h-full rounded-2xl"
                />
              </div>
            </button>
          )
        })}
      </div>

      {/* Legenda e navegação: apenas visuais, não alteram o restante da página */}
      <div className="mt-6 flex items-center justify-center gap-4" aria-live="polite">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label="Personagem anterior"
          className="rounded-full bg-white border-slate-200 shadow-sm"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div className="min-w-0 text-center">
          <p className="font-heading font-bold text-xl sm:text-2xl text-slate-900 truncate">
            {selected.name}
          </p>
          <p className="text-xs sm:text-sm font-semibold text-slate-500">{selected.ageOrRole}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => go(1)}
          disabled={index === count - 1}
          aria-label="Próximo personagem"
          className="rounded-full bg-white border-slate-200 shadow-sm"
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  )
}
