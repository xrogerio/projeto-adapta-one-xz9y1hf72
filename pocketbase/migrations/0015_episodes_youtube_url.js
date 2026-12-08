// Adiciona a coluna episodes.youtube_url (texto opcional): link do vídeo do
// episódio no YouTube, colado no painel admin (aba Episódios). O site extrai
// o ID do vídeo para exibir thumbnail e player incorporado. Sem link, o card
// do episódio segue como antes. Idempotente: não recria o campo se já existir.
migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId('episodes')
    if (!collection.fields.find((f) => f.name === 'youtube_url')) {
      collection.fields.add(new TextField({ name: 'youtube_url' }))
      app.save(collection)
    }
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('episodes')
    if (collection.fields.find((f) => f.name === 'youtube_url')) {
      collection.fields.removeByName('youtube_url')
      app.save(collection)
    }
  },
)
