// Migração 0016: realinhamento dos episódios da 1ª temporada.
//
// Situação encontrada: a coleção `episodes` tinha um ÚNICO registro
// ("O Resgate no Farol") com number = '0', badge = 'Ep. 3' e o link do
// YouTube (GHYz7uSt-xM) que o administrador salvou no episódio 1
// ("A Ficha Caiu"). Como o site substitui a lista inteira quando existe
// pelo menos um registro, o Guia de Episódios mostrava um único card com
// o thumbnail no episódio errado.
//
// Esta migração (idempotente):
//   1. Realoja o link salvo para o episódio certo ("A Ficha Caiu", Ep. 1).
//   2. Realinha number/badge/sort_order aos títulos canônicos.
//   3. Recria os episódios canônicos ausentes (sem tocar em youtube_url
//      de quem já tem link) e remove duplicatas de mesmo número.

migrate(
  (app) => {
    // Ordem canônica: título ⇒ number/badge/sort_order corretos.
    const CANON = [
      {
        number: '01',
        title: 'A Ficha Caiu',
        synopsis: 'Os pais viajam e as crianças descobrem que estão sozinhas.',
        badge: 'Ep. 1',
      },
      {
        number: '02',
        title: 'A Velha da Caneca',
        synopsis: 'Barulhos no segundo andar despertam a curiosidade da Lolla.',
        badge: 'Ep. 2',
      },
      {
        number: '03',
        title: 'O Resgate no Farol',
        synopsis: 'Uma missão de resgate pelo céu com a ajuda do Albatroz Hugo.',
        badge: 'Ep. 3',
      },
      {
        number: '04',
        title: 'Aulas de Ciência e Exploração com o Professor Kiko · parte 1',
        synopsis: 'Aprendendo sobre gelo, correntes e vida marinha.',
        badge: 'Ep. 4',
      },
      {
        number: '05',
        title: 'Aulas de Ciência e Exploração com o Professor Kiko · parte 2',
        synopsis: 'Experimentos divertidos na beira da baía.',
        badge: 'Ep. 5',
      },
      {
        number: '06',
        title: 'Aulas de Ciência e Exploração com o Professor Kiko · parte 3',
        synopsis: 'Como a neve se forma e por que ela é tão bonita.',
        badge: 'Ep. 6',
      },
      {
        number: '07',
        title: 'Aulas de Ciência e Exploração com o Professor Kiko · parte 4',
        synopsis: 'Plantas, luz e o sol que nunca se põe em certas épocas.',
        badge: 'Ep. 7',
      },
      {
        number: '08',
        title: 'Aulas de Ciência e Exploração com o Professor Kiko · parte 5',
        synopsis: 'Observando estrelas com o Comandante Atlas.',
        badge: 'Ep. 8',
      },
      {
        number: '09',
        title: 'Aulas de Ciência e Exploração com o Professor Kiko · parte 6',
        synopsis: 'Uma grande expedição para explorar a península.',
        badge: 'Ep. 9',
      },
      {
        number: '10',
        title: 'O Retorno de Atlas e Amélia',
        synopsis: 'Os pais voltam e a Baía Quente nunca mais será a mesma.',
        badge: 'Ep. 10',
      },
    ]

    // 1. Remove duplicatas de mesmo number, mantendo o mais antigo.
    for (const c of CANON) {
      try {
        const dups = app.findRecordsByFilter(
          'episodes',
          'number = "' + c.number + '"',
          'created',
          500,
          0,
        )
        for (let i = 1; i < dups.length; i++) app.delete(dups[i])
      } catch (_) {}
    }

    // 2. Recria os episódios canônicos ausentes e realinha os existentes.
    let order = 0
    for (const c of CANON) {
      let rec = null
      try {
        rec = app.findFirstRecordByFilter('episodes', 'number = "' + c.number + '"')
      } catch (_) {}
      if (!rec) {
        rec = new Record(app.findCollectionByNameOrId('episodes'))
        rec.set('number', c.number)
        rec.set('title', c.title)
        rec.set('synopsis', c.synopsis)
        rec.set('badge', c.badge)
        rec.set('sort_order', order)
        app.save(rec)
      } else {
        // Realinha aos valores canônicos SEM tocar em youtube_url.
        rec.set('number', c.number)
        rec.set('title', c.title)
        rec.set('badge', c.badge)
        rec.set('sort_order', order)
        app.save(rec)
      }
      order++
    }

    // 3. Realoja o link salvo: se "A Ficha Caiu" (Ep. 1) não tem link e
    // outro episódio o tem, transfere (é lá que o administrador salvou).
    let ep1 = null
    try {
      ep1 = app.findFirstRecordByFilter('episodes', 'number = "01"')
    } catch (_) {}
    if (ep1 && ep1.getString('youtube_url').trim() === '') {
      const all = app.findRecordsByFilter('episodes', 'id != ""', 'sort_order', 500, 0)
      for (const r of all) {
        if (r.id === ep1.id) continue
        if (r.getString('youtube_url').trim() !== '') {
          ep1.set('youtube_url', r.getString('youtube_url'))
          app.save(ep1)
          r.set('youtube_url', '')
          app.save(r)
          break
        }
      }
    }
  },
  (app) => {
    // Down: nada a desfazer em dados (a estrutura não mudou).
  },
)
