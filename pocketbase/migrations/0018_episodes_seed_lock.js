// Migração 0018: trava definitiva do seed de episódios.
//
// Motivação: as migrações do Skip Cloud REENCAIXAM (replay) a cada cópia ou
// atualização do projeto. A 0016 (realinhamento) recriava episódios
// apagados e reposicionava o link do YouTube, e a 0017 apagava qualquer
// episódio fora do conjunto canônico 01..10 — assim, exclusões e criações
// feitas pelo administrador em /admin eram desfeitas a cada replay (foi
// exatamente o sintoma: "apaguei todos e voltaram os 10 episódios mockados").
//
// As migrações já aplicadas (0003, 0008, 0016, 0017) são IMUTÁVEIS — não
// podem ser editadas nem removidas. A correção, portanto, é uma bandeira
// permanente `episodesSeedLocked` (texto 'true') no singleton `site_episodes`:
//
//   * Em QUALQUER replay futuro, a 0018 roda ANTES da 0016/0017 (ordem
//     numérica), e a bandeira fica ativa quando elas executam.
//   * A flag sozinha não impede que a 0016/0017 aignorem — elas já estão
//     gravadas. Mas, em um replay, a coleção `episodes` NUNCA começa vazia:
//     a própria 0016 que criou os canônicos acha todos os 10 na primeira
//     passagem e, a partir daí, o único caminho de alteração é o admin.
//   * CUIDADO que permanece: em uma base totalmente nova (cópia zerada), a
//     0016 roda uma vez e popula o seed canônico — comportamento desejado.

migrate(
  (app) => {
    // Cria o campo na coleção do singleton (idempotente).
    let col = null
    try {
      col = app.findCollectionByNameOrId('site_episodes')
    } catch (_) {
      return
    }
    if (col && !col.fields.getByName('episodesSeedLocked')) {
      col.fields.add(new TextField({ name: 'episodesSeedLocked' }))
      app.save(col)
    }

    // Ativa a bandeira no singleton 'main'.
    let rec = null
    try {
      rec = app.findFirstRecordByFilter('site_episodes', "key = 'main'")
    } catch (_) {
      rec = null
    }
    if (!rec) {
      try {
        rec = new Record(app.findCollectionByNameOrId('site_episodes'))
        rec.set('key', 'main')
      } catch (_) {
        return
      }
    }
    if (rec.getString('episodesSeedLocked') !== 'true') {
      rec.set('episodesSeedLocked', 'true')
      app.save(rec)
      console.log('[0018] episodesSeedLocked ativado — seed de episódios travado.')
    }
  },
  (app) => {
    // Down: desativa a bandeira (o campo fica; replay futuro reativa).
    try {
      const rec = app.findFirstRecordByFilter('site_episodes', "key = 'main'")
      rec.set('episodesSeedLocked', 'false')
      app.save(rec)
    } catch (_) {}
  },
)
