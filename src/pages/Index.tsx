import React, { useState } from 'react'
import {
  Play,
  Music2,
  Sparkles,
  Heart,
  Youtube,
  Instagram,
  Facebook,
  ExternalLink,
  Mail,
  Smile,
  ShieldCheck,
  Disc,
  Clock,
  Tv,
  Users,
  Compass,
  CheckCircle2,
  ChevronRight,
  Headphones,
  Award,
  Layers,
  Baby,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { CharacterAvatar } from '@/components/CharacterAvatar'
import { HeroBackgroundVideo } from '@/components/HeroBackgroundVideo'
import { CharacterCoverFlow } from '@/components/CharacterCoverFlow'
import { CharacterDetailCard } from '@/components/CharacterDetailCard'
import { EpisodeVideo } from '@/components/EpisodeVideo'
import { useSiteData } from '@/hooks/useSiteData'

export default function Index() {
  const data = useSiteData()
  // null = "Todos" (sem grupo): o card mostra o personagem do carrossel.
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null)
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | undefined>(undefined)

  const allCharacters = data.characters
  const groups = data.characterGroups

  // Filtro ÚNICO para carrossel e cards: com grupo ativo, só os membros dele;
  // em "Todos", a lista completa (inclusive personagens sem grupo).
  const filteredCharacters = activeGroupId
    ? allCharacters.filter((char) => char.groupIds.includes(activeGroupId))
    : allCharacters

  // Nome do grupo ativo (para o chip e o subtítulo de contagem).
  const activeGroup = groups.find((g) => g.id === activeGroupId)

  // Personagem do carrossel: o selecionado, se estiver na lista filtrada; senão o primeiro dela.
  const activeCharacter =
    filteredCharacters.find((char) => char.id === selectedCharacterId) ?? filteredCharacters[0]

  // Nome de cada grupo de um personagem, para os chips do card.
  const groupNamesOf = (char: (typeof allCharacters)[number]) =>
    char.groupIds
      .map((id) => groups.find((g) => g.id === id)?.name)
      .filter((name): name is string => !!name)

  // Subtítulo com a contagem do filtro ativo.
  const filterCount = filteredCharacters.length
  const filterSubtitle = activeGroupId
    ? `${filterCount} ${filterCount === 1 ? 'personagem' : 'personagens'} em ${activeGroup?.name ?? 'grupo'}`
    : `${filterCount} ${filterCount === 1 ? 'personagem' : 'personagens'}`

  // Trocar de grupo move o carrossel para o primeiro membro dele, salvo se o
  // avatar atual já pertencer ao grupo (então ele fica onde está).
  const selectGroup = (groupId: string | null) => {
    setActiveGroupId(groupId)
    if (groupId === null || activeCharacter?.groupIds.includes(groupId)) return
    const first = allCharacters.find((char) => char.groupIds.includes(groupId))
    if (first) setSelectedCharacterId(first.id)
  }

  const heroYoutubeUrl =
    data.hero.youtubeChannelUrl || data.hero.primaryCtaUrl || 'https://www.youtube.com'
  const heroPrimaryLabel = data.hero.primaryCtaLabel || 'Assistir no YouTube'
  const heroSecondaryLabel = data.hero.secondaryCtaLabel || 'Ouvir as músicas'
  const heroSecondaryHref = data.hero.secondaryCtaHref || '#musicas'

  const ctaEmail = data.market.ctaEmail
    ? data.market.ctaEmail.startsWith('mailto:')
      ? data.market.ctaEmail
      : `mailto:${data.market.ctaEmail}`
    : 'mailto:lacerdarogerio1@gmail.com'

  const rawEmailDisplay = data.market.ctaEmail
    ? data.market.ctaEmail.replace(/^mailto:/, '')
    : 'lacerdarogerio1@gmail.com'

  return (
    <div className="w-full overflow-hidden">
      {/* =========================================================
          HERO SECTION
          ========================================================= */}
      <section
        id="inicio"
        className="relative min-h-[92vh] flex items-start justify-center pt-[48px] sm:pt-[56px] pb-20 px-4 sm:px-6 lg:px-8 bg-antarctica-gradient"
      >
        {/* Vídeo do YouTube como marca-d'água atrás do conteúdo (configurado no admin) */}
        <HeroBackgroundVideo url={data.hero.backgroundVideoUrl} />

        {/* Decorative Floating Snowflakes / Ice Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-12 left-10 text-sky-200/60 text-4xl animate-float-slow select-none">
            ❄
          </div>
          <div className="absolute top-28 right-16 text-sky-300/40 text-6xl animate-float-reverse select-none">
            ❅
          </div>
          <div className="absolute bottom-24 left-1/4 text-sky-200/50 text-3xl animate-float-slow select-none">
            ❆
          </div>
          <div className="absolute top-1/2 right-8 text-amber-200/60 text-5xl animate-float-reverse select-none">
            ☀️
          </div>
          <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[1200px] h-[300px] bg-gradient-to-t from-white to-transparent pointer-events-none" />
        </div>

        <div className="max-w-6xl mx-auto w-full relative z-10 text-center">
          {/* Top Badge */}
          {data.hero.badge && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-100/90 text-sky-800 border border-sky-200 text-xs sm:text-sm font-bold tracking-wide uppercase mb-6 shadow-sm animate-fade-in-down">
              <span className="text-amber-500">✨</span>
              <span>{data.hero.badge}</span>
              <span className="text-amber-500">✨</span>
            </div>
          )}

          {/* Main Title: imagem do herói (admin) substitui título e subtítulo; sem imagem, texto */}
          {data.hero.image ? (
            <img
              src={data.hero.image}
              alt={[data.hero.titleMain, data.hero.titleSub].filter(Boolean).join(' ')}
              className="block mx-auto w-auto h-auto max-w-[min(100%,336px)] sm:max-w-[min(100%,432px)] mb-6 bg-transparent border-0 shadow-none rounded-none"
            />
          ) : (
            <>
              <h1 className="font-heading font-extrabold text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight text-slate-900 leading-[1.08] mb-4">
                {data.hero.titleMain.includes('&') ? (
                  <>
                    {data.hero.titleMain.split('&')[0]}
                    <span className="text-orange-500">&</span>
                    {data.hero.titleMain.split('&').slice(1).join('&')}
                  </>
                ) : (
                  data.hero.titleMain
                )}
              </h1>
              {data.hero.titleSub && (
                <div className="font-heading font-bold text-2xl sm:text-3xl md:text-4xl text-sky-700 tracking-tight mb-6">
                  {data.hero.titleSub}
                </div>
              )}
            </>
          )}

          {/* Tagline Callout */}
          {data.hero.tagline && (
            <div className="inline-block max-w-3xl mx-auto px-6 py-2.5 rounded-2xl bg-gradient-to-r from-sky-50 via-amber-50 to-orange-50 border border-amber-200/80 shadow-sm mb-6">
              <p className="font-heading font-bold text-lg sm:text-xl md:text-2xl text-slate-800">
                “{data.hero.tagline}”
              </p>
            </div>
          )}

          {/* Short Description */}
          {data.hero.description && (
            <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto font-medium leading-relaxed mb-8">
              {data.hero.description}
            </p>
          )}

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-8">
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto bg-gradient-to-r from-red-600 via-red-500 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold text-base rounded-full shadow-lg hover:shadow-xl transition-all px-8 py-6 gap-2"
            >
              <a href={heroYoutubeUrl} target="_blank" rel="noopener noreferrer">
                <Play className="w-5 h-5 fill-white" />
                {heroPrimaryLabel}
              </a>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full sm:w-auto bg-white/90 hover:bg-sky-50 text-sky-800 border-2 border-sky-300 font-bold text-base rounded-full shadow-sm hover:shadow-md transition-all px-8 py-6 gap-2"
            >
              <a href={heroSecondaryHref} target="_blank" rel="noopener noreferrer">
                <Music2 className="w-5 h-5 text-sky-600" />
                {heroSecondaryLabel}
              </a>
            </Button>
          </div>

          {/* Hero Metadata Pill */}
          {data.hero.meta && (
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-500 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-200 shadow-sm">
              <Clock className="w-4 h-4 text-sky-500" />
              <span>{data.hero.meta}</span>
            </div>
          )}

          {/* Quick Mascot Preview Row */}
          <div className="mt-12 flex items-center justify-center -space-x-4 sm:-space-x-[50px]">
            {allCharacters.slice(0, 5).map((char) => (
              <div
                key={char.id}
                className="w-14 h-14 sm:w-[196px] sm:h-[196px] rounded-[16px] sm:rounded-[56px] bg-white p-0 shadow-md sm:shadow-xl border-[3px] sm:border-[10px] border-white hover:scale-110 hover:z-20 transition-all cursor-pointer"
                title={`${char.name} (${char.ageOrRole})`}
              >
                <CharacterAvatar
                  type={char.avatarType}
                  name={char.name}
                  accentColor={char.accentColor}
                  imageUrl={char.image}
                  className="w-full h-full rounded-[13px] sm:rounded-[46px]"
                />
              </div>
            ))}
          </div>
       </div>
                </section>

     {/* =========================================================
         SOBRE A SÉRIE
         ========================================================= */}
     <section id="sobre" className="py-20 px-4 sm:px-6 lg:px-8 bg-white relative">
        <div className="max-w-6xl mx-auto">
          {/* Eyebrow & Title */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
              {data.about.sectionEyebrow}
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl md:text-5xl text-slate-900 mt-3 mb-4">
              {data.about.sectionTitle}
            </h2>
            <p className="text-base sm:text-lg text-slate-600">{data.about.sectionSubtitle}</p>
          </div>

          {/* Premise Quote Card (com imagem opcional ao lado em telas grandes) */}
          <div
            className={
              data.about.image ? 'grid gap-8 lg:grid-cols-2 lg:items-center mb-12' : undefined
            }
          >
            {data.about.image && (
              <img
                src={data.about.image}
                alt={data.about.sectionTitle}
                width={1200}
                height={900}
                loading="lazy"
                decoding="async"
                className="w-full h-auto aspect-[4/3] object-cover rounded-3xl shadow-lg border border-sky-100"
              />
            )}
            <div
              className={`relative rounded-3xl bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 border-2 border-sky-100 p-8 sm:p-10 lg:p-12 shadow-sm ${data.about.image ? '' : 'mb-12'}`}
            >
              <div className="absolute top-6 left-6 text-sky-200 text-6xl font-serif select-none pointer-events-none">
                “
              </div>
              <div className="relative z-10 max-w-4xl mx-auto text-center">
                <blockquote className="font-heading font-semibold text-lg sm:text-xl md:text-2xl text-slate-800 leading-relaxed mb-6 italic">
                  {data.about.quote}
                </blockquote>
                <div className="w-16 h-1 bg-gradient-to-r from-sky-400 to-orange-400 rounded-full mx-auto mb-6" />
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed text-justify sm:text-center">
                  {data.about.fullText}
                </p>
              </div>
            </div>
          </div>

          {/* Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-14">
            {data.about.chips.map((chip, idx) => (
              <span
                key={idx}
                className="px-4 py-2 rounded-2xl bg-slate-100 text-slate-800 font-bold text-xs sm:text-sm border border-slate-200/80 shadow-xs flex items-center gap-1.5"
              >
                <span className="w-2 h-2 rounded-full bg-sky-500" />
                {chip}
              </span>
            ))}
          </div>

          {/* Three Feature Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {data.about.features.map((feature, idx) => (
              <Card
                key={idx}
                className="rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-b from-white to-slate-50/50"
              >
                <CardContent className="p-6 sm:p-8">
                  <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center font-bold text-xl mb-5">
                    {idx === 0 && '🤹'}
                    {idx === 1 && '☕'}
                    {idx === 2 && '🌟'}
                  </div>
                  <h3 className="font-heading font-bold text-xl text-slate-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          PERSONAGENS
          ========================================================= */}
      <section id="personagens" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-100">
              {data.charactersSection.sectionEyebrow}
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl md:text-5xl text-slate-900 mt-3 mb-4">
              {data.charactersSection.sectionTitle}
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              {data.charactersSection.sectionSubtitle}
            </p>
          </div>

          {/* Filtro por grupo: "Todos" mostra o personagem do carrossel; cada grupo mostra todos os seus cards */}
          <div
            role="group"
            aria-label="Filtrar personagens por grupo"
            className="flex flex-wrap items-center justify-center gap-2 mb-10"
          >
            {(
              [
                { id: null, label: data.charactersSection.tabs.all },
                ...groups.map((g) => ({ id: g.id as string | null, label: g.name })),
              ] as { id: string | null; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id ?? 'all'}
                type="button"
                aria-pressed={activeGroupId === tab.id}
                onClick={() => selectGroup(tab.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                  activeGroupId === tab.id
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Subtítulo com a contagem do filtro ativo (anunciado a leitores de tela) */}
          <p
            aria-live="polite"
            className="text-center text-sm sm:text-base font-semibold text-slate-500 -mt-6 mb-4"
          >
            {filterSubtitle}
          </p>

          {/* Carrossel ÚNICO e fixo (mesma posição/tamanho em qualquer grupo):
              seu conteúdo segue sempre o mesmo filtro dos cards. */}
          <CharacterCoverFlow
            characters={filteredCharacters}
            selectedId={activeCharacter?.id}
            onSelectedChange={setSelectedCharacterId}
            filterKey={activeGroupId ?? 'all'}
          />

          {/* Cards: também seguem o filtro (membros do grupo ativo ou, em
              "Todos", apenas o personagem do carrossel). */}
          {activeGroupId && filteredCharacters.length === 0 ? (
            <p className="mt-10 text-center text-slate-600">
              Este grupo ainda não tem personagens.
            </p>
          ) : activeGroupId ? (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredCharacters.map((char) => (
                <div
                  key={char.id}
                  className="animate-char-stagger"
                  style={{ animationDelay: `${filteredCharacters.indexOf(char) * 70}ms` }}
                >
                  <CharacterDetailCard
                    character={{
                      ...char,
                      groupNames: groupNamesOf(char),
                      single: false,
                    }}
                  />
                </div>
              ))}
            </div>
          ) : (
            activeCharacter && (
              <div className="mt-10">
                <div className="animate-char-stagger">
                  <CharacterDetailCard character={{ ...activeCharacter, single: true }} />
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* =========================================================
          EPISÓDIOS & VÍDEOS
          ========================================================= */}
      <section id="episodios" className="py-20 px-4 sm:px-6 lg:px-8 bg-white relative">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
              {data.episodesSection.sectionEyebrow}
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl md:text-5xl text-slate-900 mt-3 mb-4">
              {data.episodesSection.sectionTitle}
            </h2>
            <p className="text-base sm:text-lg text-slate-600 mb-6">
              {data.episodesSection.sectionSubtitle}
            </p>

            {/* Badges metadata */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {data.episodesSection.meta.map((item, idx) => (
                <span
                  key={idx}
                  className="px-3.5 py-1.5 rounded-full bg-sky-50 text-sky-800 font-bold text-xs sm:text-sm border border-sky-100 flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Videos Highlights Row */}
          <div className="mb-16">
            <h3 className="font-heading font-bold text-xl sm:text-2xl text-slate-900 mb-6 flex items-center gap-2">
              <span className="text-red-500">▶</span>{' '}
              {data.episodesSection.videosHeading || 'Vídeos em Destaque'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {data.videos.map((video) => (
                <Card
                  key={video.id}
                  className="rounded-3xl border-2 border-sky-100 bg-gradient-to-br from-slate-900 to-sky-950 text-white shadow-md overflow-hidden group"
                >
                  <CardContent className="p-6 sm:p-8 flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <Badge className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-full px-3 py-1">
                          {video.tag}
                        </Badge>
                        <span className="text-xs text-sky-300 font-semibold">
                          {video.thumbnailHint}
                        </span>
                      </div>
                      <h4 className="font-heading font-bold text-2xl text-white mb-2 group-hover:text-amber-300 transition-colors">
                        {video.title}
                      </h4>
                      <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                        {video.description}
                      </p>
                    </div>

                    <Button
                      asChild
                      className="w-full sm:w-auto self-start bg-white text-slate-900 hover:bg-amber-300 font-bold rounded-full gap-2 px-6 shadow-md transition-all"
                    >
                      <a href={video.url} target="_blank" rel="noopener noreferrer">
                        <Play className="w-4 h-4 fill-slate-900" />
                        Assistir no YouTube
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Direct Channel CTA */}
            <div className="text-center">
              <a
                href={heroYoutubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-red-600 hover:text-red-700 underline underline-offset-4"
              >
                <span>
                  {data.episodesSection.videosLinkLabel || 'Ver todos os vídeos no canal oficial'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* 10 Episodes List Grid */}
          <div>
            <h3 className="font-heading font-bold text-xl sm:text-2xl text-slate-900 mb-6 flex items-center gap-2">
              <Tv className="w-5 h-5 text-sky-600" />{' '}
              {data.episodesSection.guideHeading || 'Guia de Episódios (Temporada 1)'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.episodes.map((ep) => (
                <div
                  key={ep.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-sky-300 hover:shadow-md transition-all"
                >
                  {ep.youtubeId && <EpisodeVideo videoId={ep.youtubeId} title={ep.title} />}
                 <div className={ep.youtubeId ? 'flex items-start gap-4 pt-4' : 'flex items-start gap-4'}>
                   <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 font-heading font-extrabold text-base flex items-center justify-center shrink-0 border border-sky-200">
                     {ep.number}
                   </div>
                   <div className="flex-1 min-w-0">
                     <div className="flex items-center justify-between gap-2 mb-1">
                       <h4 className="font-heading font-bold text-base sm:text-lg text-slate-900 truncate">
                         {ep.title}
                       </h4>
                       <Badge
                         variant="outline"
                         className="text-[10px] font-bold text-sky-700 border-sky-200 shrink-0"
                       >
                         {ep.badge}
                       </Badge>
                     </div>
                     <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                       {ep.synopsis}
                     </p>
                   </div>
                 className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-sky-300 hover:shadow-md transition-all"
               >
                 {ep.youtubeId && <EpisodeVideo videoId={ep.youtubeId} title={ep.title} />}
                 <div className={ep.youtubeId ? 'flex items-start gap-4 pt-4' : 'flex items-start gap-4'}>
                   <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 font-heading font-extrabold text-base flex items-center justify-center shrink-0 border border-sky-200">
                     {ep.number}
                   </div>
                   <div className="flex-1 min-w-0">
                     <div className="flex items-center justify-between gap-2 mb-1">
                       <h4 className="font-heading font-bold text-base sm:text-lg text-slate-900 truncate">
                         {ep.title}
                       </h4>
                       <Badge
                         variant="outline"
                         className="text-[10px] font-bold text-sky-700 border-sky-200 shrink-0"
                       >
                         {ep.badge}
                       </Badge>
                     </div>
                     <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                       {ep.synopsis}
                     </p>
                   </div>
                 </div>
               </div>
             ))}
           </div>
         </div>
       </div>
     </section>

      {/* =========================================================
          TRILHA SONORA
          ========================================================= */}
=======
             ))}
            </div>
          </div>
        </div>
      </div>
    </section>

      {/* =========================================================
=======
                 className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-sky-300 hover:shadow-md transition-all"
               >
                 {ep.youtubeId && <EpisodeVideo videoId={ep.youtubeId} title={ep.title} />}
                 <div className={ep.youtubeId ? 'flex items-start gap-4 pt-4' : 'flex items-start gap-4'}>
                   <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 font-heading font-extrabold text-base flex items-center justify-center shrink-0 border border-sky-200">
                     {ep.number}
                   </div>
                   <div className="flex-1 min-w-0">
                     <div className="flex items-center justify-between gap-2 mb-1">
                       <h4 className="font-heading font-bold text-base sm:text-lg text-slate-900 truncate">
                         {ep.title}
                       </h4>
                       <Badge
                         variant="outline"
                         className="text-[10px] font-bold text-sky-700 border-sky-200 shrink-0"
                       >
                         {ep.badge}
                       </Badge>
                     </div>
                     <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                       {ep.synopsis}
                     </p>
                   </div>
                 </div>
               </div>
             ))}
           </div>
         </div>
       </div>
     </section>

      {/* =========================================================
          TRILHA SONORA
          ========================================================= */}
      <section
=======
                </div>
              </div>
            ))}
            </div>
          </div>
        </div>
      </div>
    </section>

      {/* =========================================================
          TRILHA SONORA
          ========================================================= */}
      <section
=======
                 className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-sky-300 hover:shadow-md transition-all"
               >
                 {ep.youtubeId && <EpisodeVideo videoId={ep.youtubeId} title={ep.title} />}
                 <div className={ep.youtubeId ? 'flex items-start gap-4 pt-4' : 'flex items-start gap-4'}>
                   <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 font-heading font-extrabold text-base flex items-center justify-center shrink-0 border border-sky-200">
                     {ep.number}
                   </div>
                   <div className="flex-1 min-w-0">
                     <div className="flex items-center justify-between gap-2 mb-1">
                       <h4 className="font-heading font-bold text-base sm:text-lg text-slate-900 truncate">
                         {ep.title}
                       </h4>
                       <Badge
                         variant="outline"
                         className="text-[10px] font-bold text-sky-700 border-sky-200 shrink-0"
                       >
                         {ep.badge}
                       </Badge>
                     </div>
                     <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                       {ep.synopsis}
                     </p>
                   </div>
                 </div>
               </div>
             ))}
           </div>
         </div>
       </div>
     </section>

      {/* =========================================================
          TRILHA SONORA
          ========================================================= */}
=======
             ))}
            </div>
          </div>
        </div>
      </div>
    </section>

      {/* =========================================================
          TRILHA SONORA
          ========================================================= */}
=======
               </div>
             ))}
            </div>
          </div>
        </div>
      </div>
    </section>

      {/* =========================================================
=======
                 className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-sky-300 hover:shadow-md transition-all"
               >
                 {ep.youtubeId && <EpisodeVideo videoId={ep.youtubeId} title={ep.title} />}
                 <div className={ep.youtubeId ? 'flex items-start gap-4 pt-4' : 'flex items-start gap-4'}>
                   <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 font-heading font-extrabold text-base flex items-center justify-center shrink-0 border border-sky-200">
                     {ep.number}
                   </div>
                   <div className="flex-1 min-w-0">
                     <div className="flex items-center justify-between gap-2 mb-1">
                       <h4 className="font-heading font-bold text-base sm:text-lg text-slate-900 truncate">
                         {ep.title}
                       </h4>
                       <Badge
                         variant="outline"
                         className="text-[10px] font-bold text-sky-700 border-sky-200 shrink-0"
                       >
                         {ep.badge}
                       </Badge>
                     </div>
                     <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                       {ep.synopsis}
                     </p>
                   </div>
                 </div>
               </div>
             ))}
           </div>
         </div>
       </div>
     </section>

      {/* =========================================================
          TRILHA SONORA
          ========================================================= */}
      <section
        id="musicas"
        className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-sky-900 via-sky-950 to-slate-950 text-white relative"
      >
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-300 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
              {data.soundtrack.sectionEyebrow}
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl md:text-5xl text-white mt-3 mb-4">
              {data.soundtrack.sectionTitle}
            </h2>
            <p className="text-base sm:text-lg text-sky-200">{data.soundtrack.sectionSubtitle}</p>
          </div>

          {/* Quote Block */}
          <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-8 sm:p-10 text-center max-w-3xl mx-auto mb-12 shadow-xl">
            <Music2 className="w-10 h-10 text-amber-300 mx-auto mb-4" />
            <blockquote className="font-heading font-bold text-xl sm:text-2xl text-amber-200 leading-relaxed mb-3">
              {data.soundtrack.quote}
            </blockquote>
            <p className="text-sky-300 text-xs sm:text-sm font-medium tracking-wide">
              — {data.soundtrack.quoteAuthor}
            </p>
          </div>

          {/* Description & Platform Chips */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sky-100 text-base sm:text-lg leading-relaxed mb-6">
              {data.soundtrack.description}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm font-semibold text-sky-200">
              {data.soundtrack.platforms.map((platform, idx) => (
                <span
                  key={idx}
                  className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-xs"
                >
                  {platform}
                </span>
              ))}
            </div>
          </div>

          {/* 3 Soundtrack Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.soundtrack.cards.map((card, idx) => (
              <Card
                key={idx}
                className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 text-white hover:bg-white/15 transition-all shadow-lg"
              >
                <CardContent className="p-6 sm:p-8 flex flex-col justify-between h-full">
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-amber-400/20 text-amber-300 flex items-center justify-center mb-4">
                      {card.icon === 'music' && <Music2 className="w-6 h-6" />}
                      {card.icon === 'laugh' && <Smile className="w-6 h-6" />}
                      {card.icon === 'disc' && <Disc className="w-6 h-6" />}
                    </div>
                    <Badge className="bg-sky-400/20 text-sky-200 hover:bg-sky-400/30 text-xs font-bold rounded-full mb-3">
                      {card.type}
                    </Badge>
                    <h3 className="font-heading font-bold text-2xl text-white mb-2">
                      {card.title}
                    </h3>
                    <p className="text-sky-200 text-sm sm:text-base leading-relaxed">
                      {card.subtitle}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-sky-300 font-semibold">
                    <span>{data.soundtrack.cardFooterNote || 'Disponível nos streamings'}</span>
                    <span>♪</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          SIGA A SÉRIE
          ========================================================= */}
      <section id="redes" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-pink-600 bg-pink-50 px-3 py-1 rounded-full border border-pink-100">
              {data.social.sectionEyebrow}
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl md:text-5xl text-slate-900 mt-3 mb-4">
              {data.social.sectionTitle}
            </h2>
            <p className="text-base sm:text-lg text-slate-600">{data.social.sectionSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.socialLinks.map((link) => {
              const isYoutube = link.platform === 'YouTube'
              const isInstagram = link.platform === 'Instagram'
              const isFacebook = link.platform === 'Facebook'

              return (
                <a
                  key={link.id || link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-6 shadow-md transition-transform group-hover:scale-110"
                      style={{ backgroundColor: link.color }}
                    >
                      {isYoutube && <Youtube className="w-7 h-7 fill-current" />}
                      {isInstagram && <Instagram className="w-7 h-7" />}
                      {isFacebook && <Facebook className="w-7 h-7 fill-current" />}
                    </div>

                    <div className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-1">
                      {link.platform}
                    </div>
                    <h3 className="font-heading font-bold text-2xl text-slate-900 mb-2 group-hover:text-sky-600 transition-colors">
                      {link.handle}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6">{link.label}</p>
                  </div>

                  <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800 group-hover:text-sky-600">
                    <span>{data.social.cardCtaLabel || 'Acessar perfil'}</span>
                    <ExternalLink className="w-4 h-4" />
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          PARA O MERCADO AUDIOVISUAL
          ========================================================= */}
      <section id="mercado" className="py-20 px-4 sm:px-6 lg:px-8 bg-white relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
              {data.market.sectionEyebrow}
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl md:text-5xl text-slate-900 mt-3 mb-4">
              {data.market.sectionTitle}
            </h2>
          </div>

          {/* Legal / IP Paragraph Card */}
          <div className="rounded-3xl bg-slate-900 text-slate-100 p-8 sm:p-10 mb-12 shadow-xl border border-slate-800">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-xl text-white mb-2">
                  {data.market.ipTitle || 'Propriedade Intelectual 100% Original e Registrada'}
                </h3>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  {data.market.mainText}
                </p>
              </div>
            </div>
          </div>

          {/* Two Columns: Package & References */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Column 1: Evaluation Package */}
            <Card className="rounded-3xl border border-slate-200 bg-slate-50/50 p-6 sm:p-8">
              <CardContent className="p-0">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
                    📦
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-xl text-slate-900">
                      {data.market.packageTitle}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">{data.market.packageNote}</p>
                  </div>
                </div>

                <ul className="space-y-3 mt-6">
                  {data.market.packageItems.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm sm:text-base text-slate-700 font-semibold"
                    >
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Column 2: Style References */}
            <Card className="rounded-3xl border border-slate-200 bg-slate-50/50 p-6 sm:p-8">
              <CardContent className="p-0">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                    🎬
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-xl text-slate-900">
                      {data.market.referencesTitle}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {data.market.referencesSubtitle}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 mt-6">
                  {data.market.referenceTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-4 py-2 rounded-2xl bg-white border border-slate-200 shadow-xs text-slate-800 font-heading font-bold text-sm flex items-center gap-1.5"
                    >
                      <span className="text-orange-500">★</span>
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-slate-500 mt-6 leading-relaxed">
                  {data.market.referencesNote ||
                    'Narrativa focada em co-viewing familiar, lições orgânicas de cooperação, empatia e ciência natural para crianças em idade pré-escolar e fundamental inicial.'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Big CTA to Request Series Bible */}
          <div className="rounded-3xl bg-gradient-to-r from-sky-600 via-sky-500 to-indigo-600 text-white p-8 sm:p-12 text-center shadow-xl">
            <h3 className="font-heading font-extrabold text-2xl sm:text-3xl md:text-4xl text-white mb-4">
              {data.market.ctaTitle || 'Interessado em levar a Baía Quente para sua plataforma?'}
            </h3>
            <p className="text-sky-100 max-w-2xl mx-auto text-base sm:text-lg mb-8 leading-relaxed">
              {data.market.ctaText ||
                'Solicite a bíblia completa de produção, roteiros e materiais musicais diretamente com a equipe criativa.'}
            </p>

            <Button
              asChild
              size="lg"
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-heading font-extrabold text-base sm:text-lg rounded-full px-8 py-6 shadow-lg hover:shadow-xl transition-all gap-2"
            >
              <a href={ctaEmail}>
                <Mail className="w-5 h-5 text-slate-950" />
                {data.market.ctaLabel}
              </a>
            </Button>
            <div className="mt-4 text-xs text-sky-200">Email direto: {rawEmailDisplay}</div>
          </div>
        </div>
      </section>
    </div>
  )
}
