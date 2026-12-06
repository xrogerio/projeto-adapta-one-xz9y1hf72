// Cria a coleção character_groups (grupos da seção Personagens) e o campo
// relação characters.group. Idempotente: não recria a coleção nem o campo se
// já existirem. Personagens existentes ficam sem grupo (campo vazio).
migrate(
  (app) => {
    let groups
    try {
      groups = app.findCollectionByNameOrId('character_groups')
    } catch (_) {
      groups = new Collection({
        type: 'base',
        name: 'character_groups',
        listRule: '',
        viewRule: '',
        createRule: "@request.auth.id != ''",
        updateRule: "@request.auth.id != ''",
        deleteRule: "@request.auth.id != ''",
        fields: [
          new TextField({ name: 'name', required: true }),
          new NumberField({ name: 'sort_order' }),
        ],
        indexes: [],
      })
      app.save(groups)
    }

    const characters = app.findCollectionByNameOrId('characters')
    if (!characters.fields.find((f) => f.name === 'group')) {
      characters.fields.add(
        new RelationField({
          name: 'group',
          collectionId: groups.id,
          maxSelect: 1,
          cascadeDelete: false,
        }),
      )
      app.save(characters)
    }
  },
  (app) => {
    const characters = app.findCollectionByNameOrId('characters')
    if (characters.fields.find((f) => f.name === 'group')) {
      characters.fields.removeByName('group')
      app.save(characters)
    }
    try {
      const groups = app.findCollectionByNameOrId('character_groups')
      app.delete(groups)
    } catch (_) {}
  },
)
