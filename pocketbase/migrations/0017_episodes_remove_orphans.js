// Migração 0017: remove registros órfãos da coleção `episodes`.
//
// Complemento da 0016: o registro antigo e corrompido ("O Resgate no
// Farol" com number = '0', criado fora do seed) continuava na base junto
// do conjunto canônico realinhado, duplicando o título e empatando em
// sort_order com o Episódio 1 — o que deixaria a ordem do site e do admin
// ambígua. Remove qualquer episódio cujo number não esteja no conjunto
// canônico (01..10), preservando youtube_url transferido pela 0016.
// Idempotente: em uma base já limpa (ou vazia, como nas cópias do projeto)
// é um no-op.

migrate(
  (app) => {
    const CANON = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10']
    let all = []
    try {
      all = app.findRecordsByFilter('episodes', 'id != ""', 'created', 500, 0)
    } catch (_) {}
    for (const r of all) {
      if (CANON.indexOf(r.getString('number')) === -1) {
        app.delete(r)
      }
    }
  },
  (app) => {
    // Down: nada a desfazer (o registro órfão era dado corrompido).
  },
)
