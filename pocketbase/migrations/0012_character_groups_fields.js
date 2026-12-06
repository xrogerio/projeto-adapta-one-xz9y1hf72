// Correção da coleção character_groups: a migração 0010 criou a coleção com
// construtores tipados dentro de new Collection({ fields: [...] }) e o
// PocketBase descartou silenciosamente os campos — a coleção ficou sem nenhum
// campo (nem name, nem sort_order, nem created/updated). Sem isso, criar um
// grupo pelo admin salva um registro vazio e listar com sort=sort_order falha
// com HTTP 400. Esta migração adiciona os campos que faltam de forma
// idempotente (guarda getByName antes de cada add).
migrate(
  (app) => {
    const groups = app.findCollectionByNameOrId('character_groups')
    let changed = false

    if (!groups.fields.getByName('name')) {
      groups.fields.add(new TextField({ name: 'name', required: true }))
      changed = true
    }
    if (!groups.fields.getByName('sort_order')) {
      groups.fields.add(new NumberField({ name: 'sort_order' }))
      changed = true
    }
    if (!groups.fields.getByName('created')) {
      groups.fields.add(new AutodateField({ name: 'created', onCreate: true, onUpdate: false }))
      changed = true
    }
    if (!groups.fields.getByName('updated')) {
      groups.fields.add(new AutodateField({ name: 'updated', onCreate: true, onUpdate: true }))
      changed = true
    }

    // Mesmo índice de ordenação usado pelas demais coleções do site.
    if (!app.tableIndexes('character_groups')['idx_character_groups_order']) {
      groups.addIndex('idx_character_groups_order', false, 'sort_order', '')
      changed = true
    }

    if (changed) {
      app.save(groups)
    }
  },
  (app) => {
    const groups = app.findCollectionByNameOrId('character_groups')
    for (const name of ['name', 'sort_order', 'created', 'updated']) {
      if (groups.fields.getByName(name)) {
        groups.fields.removeByName(name)
      }
    }
    groups.removeIndex('idx_character_groups_order')
    app.save(groups)
  },
)
