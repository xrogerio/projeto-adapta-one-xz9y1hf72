import { useCallback, useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'
import { getErrorMessage } from '@/lib/pocketbase/errors'
import type { RelationOption } from '@/pages/admin/RecordList'

/**
 * Carrega as opções de uma coleção de relação (ex.: grupos de personagens)
 * para o seletor de campo relação. Sem coleção, não faz nada.
 */
export function useRelationOptions(collectionName?: string, sort = 'sort_order') {
  const [options, setOptions] = useState<RelationOption[]>([])
  const [loadError, setLoadError] = useState('')

  const reload = useCallback(async () => {
    if (!collectionName) return
    try {
      const list = await pb.collection(collectionName).getFullList({ sort })
      setOptions(
        list.map((r) => ({
          value: r.id,
          label: typeof r.name === 'string' && r.name ? r.name : r.id,
        })),
      )
      setLoadError('')
    } catch (err) {
      setLoadError(getErrorMessage(err))
    }
  }, [collectionName, sort])

  useEffect(() => {
    reload()
  }, [reload])

  return { options, loadError, reload }
}
