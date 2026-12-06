// Permite que um personagem (card) pertença a VÁRIOS grupos ao mesmo tempo:
// o campo relação characters.group passa a aceitar múltiplos valores
// (maxSelect 10). Idempotente: quando o campo já é multi, não faz nada.
// Regras de API de character_groups (leitura pública, escrita autenticada)
// não são alteradas.
migrate(
  (app) => {
    const characters = app.findCollectionByNameOrId('characters')
    const field = characters.fields.getByName('group')
    if (!field) return

    // Já é multi-select: nada a fazer (reaplicar não deve regravar).
    if (field.maxSelect !== 1) return

    field.maxSelect = 10
    field.minSelect = 0
    app.save(characters)
  },
  (app) => {
    const characters = app.findCollectionByNameOrId('characters')
    const field = characters.fields.getByName('group')
    if (!field || field.maxSelect === 1) return

    // Volta a single: mantém só o primeiro grupo de cada personagem.
    app
      .db()
      .newQuery(
        'UPDATE characters SET group = (SELECT value FROM json_each(characters.group) LIMIT 1) WHERE group IS NOT NULL AND json_array_length(characters.group) > 1',
      )
      .execute()

    field.maxSelect = 1
    app.save(characters)
  },
)
