// Adiciona a coluna about.image (imagem da seção "Sobre a série"): arquivo de
// imagem único e opcional, enviado pelo painel admin (aba Sobre a série).
// Sem imagem, a seção segue como antes. Idempotente: não recria o campo se já existir.
migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId('about')
    if (!collection.fields.find((f) => f.name === 'image')) {
      collection.fields.add(
        new Field({
          name: 'image',
          type: 'file',
          maxSelect: 1,
          maxSize: 10485760,
          mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
        }),
      )
      app.save(collection)
    }
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('about')
    if (collection.fields.find((f) => f.name === 'image')) {
      collection.fields.removeByName('image')
      app.save(collection)
    }
  },
)
