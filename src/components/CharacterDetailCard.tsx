import type { ComponentProps } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import type { CharacterAvatar } from '@/components/CharacterAvatar'

export interface DetailCharacter {
  name: string
  ageOrRole: string
  avatarType: ComponentProps<typeof CharacterAvatar>['type']
  accentColor: string
  image?: string
  description: string
  /** Nomes dos grupos do personagem — um chip por grupo (vazio no modo single). */
  groupNames?: string[]
  /** Modo single: mostra apenas o personagem do carrossel, sem chips de grupo. */
  single?: boolean
}

interface CharacterDetailCardProps {
  character: DetailCharacter
}

/** Card de um único personagem: nome, etiqueta, chips de grupo e biografia, sem imagem. */
export function CharacterDetailCard({ character: char }: CharacterDetailCardProps) {
  const chips = char.single ? [] : (char.groupNames ?? [])

  return (
    <Card className="group mx-auto w-full max-w-2xl rounded-3xl border border-slate-200/80 bg-white shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col">
      <CardContent className="p-6 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <Badge
            variant="secondary"
            className="font-bold text-xs px-2.5 py-1 rounded-full whitespace-nowrap"
            style={{
              backgroundColor: `${char.accentColor}18`,
              color: char.accentColor,
              borderColor: `${char.accentColor}30`,
            }}
          >
            {char.ageOrRole}
          </Badge>
          {chips.map((name) => (
            <Badge
              key={name}
              variant="outline"
              className="font-semibold text-[11px] px-2 py-0.5 rounded-full whitespace-nowrap border-sky-200 bg-sky-50/80 text-sky-700"
            >
              {name}
            </Badge>
          ))}
        </div>

        <h3 className="font-heading font-bold text-xl text-slate-900 mb-2 group-hover:text-sky-600 transition-colors">
          {char.name}
        </h3>

        <p className="text-slate-600 text-sm leading-relaxed flex-1">{char.description}</p>
      </CardContent>
    </Card>
  )
}
