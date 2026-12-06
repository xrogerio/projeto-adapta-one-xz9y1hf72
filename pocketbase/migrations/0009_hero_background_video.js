// Adiciona a coluna hero.backgroundVideoUrl (campo "Vídeo de fundo do herói"
// do formulário Início): link do YouTube exibido como marca-d'água atrás do
// conteúdo do herói. Começa vazio — sem vídeo configurado, o herói mostra o
// fundo atual. Idempotente: não altera registros que já tenham valor.
migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId('hero')
    if (!collection.fields.find((f) => f.name === 'backgroundVideoUrl')) {
      collection.fields.add(new Field({ name: 'backgroundVideoUrl', type: 'text' }))
      app.save(collection)
    }
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('hero')
    if (collection.fields.find((f) => f.name === 'backgroundVideoUrl')) {
      collection.fields.removeByName('backgroundVideoUrl')
      app.save(collection)
    }
  },
)
