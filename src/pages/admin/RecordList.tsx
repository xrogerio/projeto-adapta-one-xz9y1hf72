import { useCallback, useRef, useState } from 'react'
import { CheckCircle2, ImagePlus, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react'
import pb from '@/lib/pocketbase/client'
import { getErrorMessage } from '@/lib/pocketbase/errors'
import { adminSuccessToast, adminErrorToast } from '@/pages/admin/adminHelpers'
import { extractYoutubeId } from '@/lib/youtube'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

/** Mensagem de validação do campo de link do YouTube. */
const YOUTUBE_HINT =
  'Cole um link do YouTube (youtube.com/watch?v=…, youtu.be/…, /shorts/… ou /embed/…) ou o ID do vídeo.'

/** Normaliza "youtube.com/…" para "https://youtube.com/…" e valida o link. */
function normalizeYoutubeUrl(value: string): string | null {
  const raw = value.trim()
  if (!raw) return ''
  if (extractYoutubeId(raw)) {
    return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  }
  return null
}

/** Marcados do campo no rascunho (ids separados por vírgula). */
function selectedIds(value: string): string[] {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '')
}

/** Liga/desliga um id na seleção múltipla do rascunho. */
function toggleId(value: string, id: string): string {
  const ids = selectedIds(value)
  return (ids.includes(id) ? ids.filter((v) => v !== id) : [...ids, id]).join(',')
}

/** Campo de texto do editor de registro. */
function ItemField({
  label,
  value,
  onChange,
  textarea = false,
  placeholder,
  options,
  multi = false,
  youtubeLink = false,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  textarea?: boolean
  placeholder?: string
  /** Opções de uma relação (ex.: grupos); quando presente, vira seleção. */
  options?: RelationOption[]
  /** Seleção múltipla (checkboxes) — salva um array de ids no registro. */
  multi?: boolean
  /** Campo de link do YouTube: mostra dica e marca valor inválido. */
  youtubeLink?: boolean
}) {
  const invalidYoutube = youtubeLink && value.trim() !== '' && normalizeYoutubeUrl(value) === null
  const id = `item-${label.replace(/\s+/g, '-').toLowerCase()}`
  return (
    <div className="space-y-1.5">
      <Label htmlFor={multi ? undefined : id} className="text-xs font-bold text-slate-600">
        {label}
      </Label>
      {options && multi ? (
        <div
          role="group"
          aria-label={label}
          className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-3"
        >
          {options.length === 0 && (
            <p className="text-xs text-slate-400 italic">Nenhuma opção cadastrada ainda.</p>
          )}
          {options.map((o) => {
            const checked = selectedIds(value).includes(o.value)
            return (
              <label
                key={o.value}
                className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                  checked
                    ? 'border-sky-500 bg-sky-50 text-sky-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onChange(toggleId(value, o.value))}
                  className="h-3.5 w-3.5 accent-sky-600"
                />
                {o.label}
              </label>
            )
          })}
        </div>
      ) : options ? (
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <option value="">{placeholder ?? 'Nenhum'}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : textarea ? (
        <Textarea
          id={id}
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="rounded-xl bg-white border-slate-200 focus-visible:ring-sky-400"
        />
      ) : youtubeLink ? (
        <div className="space-y-1">
          <Input
            id={id}
            type="url"
            inputMode="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder ?? 'https://www.youtube.com/watch?v=…'}
            aria-invalid={invalidYoutube || undefined}
            className={`rounded-xl h-10 bg-white border-slate-200 focus-visible:ring-sky-400 ${
              invalidYoutube ? 'border-red-400 focus-visible:ring-red-400' : ''
            }`}
          />
          {invalidYoutube ? (
            <p className="text-xs font-semibold text-red-600">
              Link não reconhecido. {YOUTUBE_HINT}
            </p>
          ) : (
            <p className="text-xs text-slate-400">{YOUTUBE_HINT}</p>
          )}
        </div>
      ) : (
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="rounded-xl h-10 bg-white border-slate-200 focus-visible:ring-sky-400"
        />
      )}
    </div>
  )
}

/** Opção de uma relação (id do registro e rótulo exibido). */
export interface RelationOption {
  value: string
  label: string
}

/**
 * Lista CRUD de uma coleção de múltiplos registros (Personagens, Episódios):
 * lista ordenável visualmente, adicionar, editar inline e excluir.
 */
export function RecordList({
  collectionName,
  records,
  loading,
  error,
  reload,
  sortField,
  emptyLabel,
  fields,
  renderAvatar,
  fileField,
  relationOptions,
}: {
  collectionName: string
  records: Array<Record<string, unknown> & { id: string }>
  loading: boolean
  error: string
  reload: () => void
  sortField: string
  emptyLabel: string
  fields: Array<{
    name: string
    label: string
    textarea?: boolean
    placeholder?: string
    /** Relação multi (ex.: grupos do personagem): checkboxes, salva array. */
    multi?: boolean
    /** Campo de link do YouTube: valida watch/youtu.be/shorts/embed antes de salvar. */
    youtubeLink?: boolean
  }>
  /** Preview opcional do campo de arquivo (Personagens). */
  renderAvatar?: (rec: Record<string, unknown> & { id: string }) => React.ReactNode
  /** Campo file para upload direto na lista (ex.: image dos personagens). */
  fileField?: string
  /** Opções dos campos de relação, por nome do campo (ex.: grupo do personagem). */
  relationOptions?: Record<string, RelationOption[]>
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const uploadTargetRef = useRef<string | null>(null)

  const startEdit = useCallback(
    (rec: Record<string, unknown> & { id: string }) => {
      const next: Record<string, string> = {}
      for (const f of fields) {
        const raw = rec[f.name]
        if (f.multi) {
          // Relação multi: o registro guarda um array de ids (ou id único legado).
          next[f.name] = (Array.isArray(raw) ? raw : raw ? [raw] : []).join(',')
        } else {
          next[f.name] = typeof raw === 'string' ? raw : raw == null ? '' : String(raw)
        }
      }
      setDraft(next)
      setEditingId(rec.id)
    },
    [fields],
  )

  const saveEdit = useCallback(async () => {
    if (!editingId) return
    if (error) {
      adminErrorToast('Não foi possível carregar os dados atuais — recarregue antes de salvar.')
      return
    }
    setBusy(true)
    try {
      const currentRec = records.find((r) => r.id === editingId)
      // Blindagem genérica: omite campos vazios/nulos quando a coluna já possui valor
      const payload: Record<string, unknown> = {}
      for (const [key, newVal] of Object.entries(draft)) {
        const fieldDef = fields.find((f) => f.name === key)
        if (currentRec) {
          const currentVal = currentRec[key]
          const isCurrentFilled =
            currentVal !== undefined &&
            currentVal !== null &&
            currentVal !== '' &&
            !(Array.isArray(currentVal) && currentVal.length === 0)

          const isNewEmpty =
            newVal === undefined ||
            newVal === null ||
            (typeof newVal === 'string' && newVal.trim() === '') ||
            (Array.isArray(newVal) && newVal.length === 0)

          // Campos de relação e de link do YouTube podem ser limpos: não aplicam a blindagem
          if (isCurrentFilled && isNewEmpty && !relationOptions?.[key] && !fieldDef?.youtubeLink) {
            continue
          }
        }
        // Relação multi (grupos): rascunho "id1,id2" vira array de ids.
        // Link do YouTube: valida e normaliza (aceita sem https://); bloqueia link inválido.
        if (fieldDef?.youtubeLink) {
          const normalized = normalizeYoutubeUrl(String(newVal))
          if (normalized === null) {
            adminErrorToast(
              'Link do YouTube não reconhecido. Use watch, youtu.be, shorts ou embed.',
            )
            return
          }
          payload[key] = normalized
          continue
        }
        payload[key] = fieldDef?.multi ? selectedIds(String(newVal)) : newVal
      }

      if (Object.keys(payload).length > 0) {
        await pb.collection(collectionName).update(editingId, payload)
      }
      adminSuccessToast('Item atualizado!')
      setEditingId(null)
      reload()
    } catch (err) {
      adminErrorToast(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }, [collectionName, editingId, draft, records, error, reload, relationOptions, fields])

  const addItem = useCallback(async () => {
    if (error) {
      adminErrorToast('Não foi possível carregar os dados atuais — recarregue antes de adicionar.')
      return
    }
    setBusy(true)
    try {
      // Novo item vai para o fim da lista.
      const nextOrder = records.reduce((max, r) => Math.max(max, Number(r[sortField] ?? 0)), -1) + 1
      const payload: Record<string, unknown> = { ...draft }
      // Link do YouTube: valida e normaliza; bloqueia link inválido.
      for (const key of Object.keys(payload)) {
        const fieldDef = fields.find((f) => f.name === key)
        if (!fieldDef?.youtubeLink) continue
        const normalized = normalizeYoutubeUrl(String(payload[key] ?? ''))
        if (normalized === null) {
          adminErrorToast('Link do YouTube não reconhecido. Use watch, youtu.be, shorts ou embed.')
          setBusy(false)
          return
        }
        if (normalized === '') {
          delete payload[key]
        } else {
          payload[key] = normalized
        }
      }
      // Relação vazia no novo item não é enviada (fica sem grupo)
      for (const key of Object.keys(relationOptions ?? {})) {
        const fieldDef = fields.find((f) => f.name === key)
        if (fieldDef?.multi) {
          // Multi: rascunho "id1,id2" vira array de ids.
          const ids = selectedIds(String(payload[key] ?? ''))
          if (ids.length > 0) payload[key] = ids
          else delete payload[key]
        } else if (!payload[key]) {
          delete payload[key]
        }
      }
      payload[sortField] = nextOrder
      await pb.collection(collectionName).create(payload)
      adminSuccessToast('Item adicionado!')
      setDraft({})
      reload()
    } catch (err) {
      adminErrorToast(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }, [collectionName, draft, records, sortField, error, reload, relationOptions, fields])

  const removeItem = useCallback(
    async (id: string) => {
      if (!window.confirm('Excluir este item? A ação não pode ser desfeita.')) return
      setBusy(true)
      try {
        await pb.collection(collectionName).delete(id)
        adminSuccessToast('Item excluído.')
        reload()
      } catch (err) {
        adminErrorToast(getErrorMessage(err))
      } finally {
        setBusy(false)
      }
    },
    [collectionName, reload],
  )

  const uploadFile = useCallback(
    async (file: File) => {
      const target = uploadTargetRef.current
      if (!target) return
      setBusy(true)
      try {
        const fd = new FormData()
        fd.append(fileField ?? 'image', file)
        await pb.collection(collectionName).update(target, fd)
        adminSuccessToast('Imagem enviada!')
        reload()
      } catch (err) {
        adminErrorToast(getErrorMessage(err))
      } finally {
        setBusy(false)
        uploadTargetRef.current = null
      }
    },
    [collectionName, fileField, reload],
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10 text-sky-700">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
        {error}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) uploadFile(file)
          e.target.value = ''
        }}
      />

      {/* Formulário de novo item */}
      <details className="rounded-2xl border border-dashed border-sky-300 bg-sky-50/50 p-4">
        <summary className="cursor-pointer text-sm font-bold text-sky-800 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Adicionar novo item
        </summary>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
          {fields.map((f) => (
            <div key={f.name} className={f.textarea ? 'md:col-span-2' : ''}>
              <ItemField
                label={f.label}
                value={draft[f.name] ?? ''}
                onChange={(v) => setDraft((p) => ({ ...p, [f.name]: v }))}
                textarea={f.textarea}
                placeholder={f.placeholder}
                options={relationOptions?.[f.name]}
                multi={f.multi}
                youtubeLink={f.youtubeLink}
              />
            </div>
          ))}
        </div>
        <Button
          type="button"
          size="sm"
          disabled={busy}
          onClick={addItem}
          className="mt-3 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold gap-1.5"
        >
          <CheckCircle2 className="w-4 h-4" /> Salvar novo item
        </Button>
      </details>

      {/* Lista de itens */}
      {records.length === 0 && (
        <p className="text-sm text-slate-500 italic py-4 text-center">{emptyLabel}</p>
      )}
      {records.map((rec) => {
        const isEditing = editingId === rec.id
        return (
          <div key={rec.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            {isEditing ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {fields.map((f) => (
                    <div key={f.name} className={f.textarea ? 'md:col-span-2' : ''}>
                      <ItemField
                        label={f.label}
                        value={draft[f.name] ?? ''}
                        onChange={(v) => setDraft((p) => ({ ...p, [f.name]: v }))}
                        textarea={f.textarea}
                        placeholder={f.placeholder}
                        options={relationOptions?.[f.name]}
                        multi={f.multi}
                        youtubeLink={f.youtubeLink}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={busy}
                    onClick={saveEdit}
                    className="rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold"
                  >
                    Salvar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingId(null)}
                    className="rounded-lg gap-1 font-bold"
                  >
                    <X className="w-3.5 h-3.5" /> Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                {renderAvatar?.(rec)}
                <div className="flex-1 min-w-0">
                  <p className="font-heading font-bold text-sm text-slate-900 truncate">
                    {String(rec[fields[0]?.name ?? 'name'] ?? '')}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                    {String(rec[fields[1]?.name ?? ''] ?? '')}
                  </p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => startEdit(rec)}
                    className="rounded-lg gap-1 h-8 text-xs font-bold"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Editar
                  </Button>
                  {fileField && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        uploadTargetRef.current = rec.id
                        fileInputRef.current?.click()
                      }}
                      className="rounded-lg gap-1 h-8 text-xs font-bold border-sky-200 text-sky-700"
                    >
                      <ImagePlus className="w-3.5 h-3.5" /> Imagem
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => removeItem(rec.id)}
                    className="rounded-lg gap-1 h-8 text-xs font-bold border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
