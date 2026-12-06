import { useId, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import pb from '@/lib/pocketbase/client'
import { getErrorMessage } from '@/lib/pocketbase/errors'
import { adminErrorToast, adminSuccessToast } from '@/pages/admin/adminHelpers'

/**
 * Botão "+ Adicionar novo grupo" no topo da seção: abre um campo para o nome
 * e cria o registro na coleção de relação (grupos de personagens).
 */
export function RelationCreateForm({
  collectionName,
  buttonLabel,
  fieldLabel,
  nextOrder,
  onCreated,
}: {
  collectionName: string
  buttonLabel: string
  fieldLabel: string
  nextOrder: number
  onCreated: () => void
}) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const inputId = useId()

  const close = () => {
    setOpen(false)
    setName('')
  }

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    setBusy(true)
    try {
      await pb.collection(collectionName).create({ name: trimmed, sort_order: nextOrder })
      adminSuccessToast('Grupo adicionado!')
      close()
      onCreated()
    } catch (err) {
      adminErrorToast(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!open) {
    return (
      <div className="mb-4">
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          {buttonLabel}
        </Button>
      </div>
    )
  }

  return (
    <form
      onSubmit={save}
      className="mb-4 flex flex-col sm:flex-row sm:items-end gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
    >
      <div className="flex-1 space-y-1.5">
        <Label htmlFor={inputId} className="text-xs font-bold text-slate-600">
          {fieldLabel}
        </Label>
        <Input
          id={inputId}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="off"
          autoFocus
          required
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={busy || !name.trim()}>
          Salvar grupo
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={close}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
