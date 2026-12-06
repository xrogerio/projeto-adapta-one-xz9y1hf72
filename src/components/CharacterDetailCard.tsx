import type { ComponentProps } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { CharacterAvatar } from '@/components/CharacterAvatar'

export interface DetailCharacter {
  name: string
  ageOrRole: string
  avatarType: ComponentProps<typeof CharacterAvatar>['type']
  accentColor: string
  image?: string
  description: string
}

interface CharacterDetailCardProps {
  character: DetailCharacter
}

/** Card de um único personagem (o selecionado no carrossel), com o mesmo visual da grade. */
export function CharacterDetailCard({ character: char }: CharacterDetailCardProps) {
  return (
    <Card className="group mx-auto w-full max-w-2xl rounded-3xl border border-slate-200/80 bg-white shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col">
      <CardContent className="p-6 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-4 mb-4">
          <CharacterAvatar
            type={char.avatarType}
            name={char.name}
            accentColor={char.accentColor}
            imageUrl={char.image}
            className="w-20 h-20 shrink-0"
          />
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
        </div>

        <h3 className="font-heading font-bold text-xl text-slate-900 mb-2 group-hover:text-sky-600 transition-colors">
          {char.name}
        </h3>

        <p className="text-slate-600 text-sm leading-relaxed flex-1">{char.description}</p>
      </CardContent>
    </Card>
  )
}
