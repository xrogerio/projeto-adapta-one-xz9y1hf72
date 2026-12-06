// Ajusta as regras de API da coleção character_groups: leitura pública
// (list/view) e escrita para qualquer usuário autenticado (create/update/delete).
// A coleção pode ter sido criada antes da migração 0010 sem regras (null =
// somente superusers), o que causava HTTP 403 no botão '+ Adicionar novo grupo'
// do admin. Idempotente: só altera regras que não estejam já corretas.
migrate(
  (app) => {
    const desired = {
      listRule: '',
      viewRule: '',
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
    }

    const groups = app.findCollectionByNameOrId('character_groups')
    let changed = false
    for (const [rule, value] of Object.entries(desired)) {
      if (groups[rule] !== value) {
        groups[rule] = value
        changed = true
      }
    }
    if (changed) {
      app.save(groups)
    }
  },
  (app) => {
    // Volta às regras originais (somente superusers) conforme a 0010 criou
    // para coleções criadas do zero por ela.
    const groups = app.findCollectionByNameOrId('character_groups')
    let changed = false
    const original = {
      listRule: null,
      viewRule: null,
      createRule: null,
      updateRule: null,
      deleteRule: null,
    }
    for (const [rule, value] of Object.entries(original)) {
      if (groups[rule] !== value) {
        groups[rule] = value
        changed = true
      }
    }
    if (changed) {
      app.save(groups)
    }
  },
)
