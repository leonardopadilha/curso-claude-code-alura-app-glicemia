import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { ENTRY_TYPES } from '../lib/entryTypes'
import { toDatetimeLocalValue, fromDatetimeLocalValue } from '../lib/datetime'
import styles from './EntryForm.module.css'

export function RecordForm() {
  const { profileId, type, entryId } = useParams()
  const navigate = useNavigate()
  const config = ENTRY_TYPES[type]
  const table = db[config.table]
  const isEditing = entryId !== undefined

  const initialFieldValues = useMemo(
    () => Object.fromEntries(config.fields.map((field) => [field.name, field.type === 'select' ? field.options[0].value : ''])),
    [config],
  )

  const [values, setValues] = useState(initialFieldValues)
  const [dateTime, setDateTime] = useState(() => toDatetimeLocalValue(Date.now()))
  const [note, setNote] = useState('')
  const [loaded, setLoaded] = useState(!isEditing)

  const autocompleteField = config.fields.find((field) => field.autocomplete)
  const suggestions = useLiveQuery(async () => {
    if (!autocompleteField) return []
    const rows = await table.where('profileId').equals(Number(profileId)).toArray()
    return [...new Set(rows.map((row) => row[autocompleteField.name]).filter(Boolean))]
  }, [autocompleteField, profileId, type])

  useEffect(() => {
    if (!isEditing) return
    table.get(Number(entryId)).then((entry) => {
      if (!entry) return
      setValues(Object.fromEntries(config.fields.map((field) => [field.name, entry[field.name] ?? ''])))
      setDateTime(toDatetimeLocalValue(entry.timestampMs))
      setNote(entry.note ?? '')
      setLoaded(true)
    })
  }, [isEditing, entryId, config, table])

  function setFieldValue(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const payload = {
      profileId: Number(profileId),
      timestampMs: fromDatetimeLocalValue(dateTime),
      note: note.trim() || null,
    }
    for (const field of config.fields) {
      const raw = values[field.name]
      payload[field.name] = field.type === 'number' ? (raw === '' ? null : Number(raw)) : (raw || null)
    }

    if (isEditing) {
      await table.update(Number(entryId), payload)
      navigate(`/perfil/${profileId}/historico`)
    } else {
      await table.add({ ...payload, createdAt: Date.now() })
      navigate(`/perfil/${profileId}`)
    }
  }

  async function handleDelete() {
    await table.delete(Number(entryId))
    navigate(`/perfil/${profileId}/historico`)
  }

  if (!loaded) return null

  return (
    <div className={styles.wrapper}>
      <h1>{isEditing ? `Editar ${config.label.toLowerCase()}` : `Novo registro: ${config.label}`}</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        {config.fields.map((field) => (
          <label key={field.name}>
            {field.label}
            {field.type === 'select' ? (
              <select value={values[field.name]} onChange={(event) => setFieldValue(field.name, event.target.value)}>
                {field.options.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            ) : (
              <>
                <input
                  type={field.type}
                  value={values[field.name]}
                  onChange={(event) => setFieldValue(field.name, event.target.value)}
                  required={field.required}
                  list={field.autocomplete ? `suggestions-${field.name}` : undefined}
                />
                {field.autocomplete && (
                  <datalist id={`suggestions-${field.name}`}>
                    {(suggestions ?? []).map((suggestion) => <option key={suggestion} value={suggestion} />)}
                  </datalist>
                )}
              </>
            )}
          </label>
        ))}

        <label>
          Data e hora
          <input
            type="datetime-local"
            value={dateTime}
            onChange={(event) => setDateTime(event.target.value)}
            required
          />
        </label>

        <label>
          Observação (opcional)
          <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={2} />
        </label>

        <div className={styles.actions}>
          <button type="submit" className={styles.primaryButton}>
            {isEditing ? 'Salvar alterações' : 'Registrar'}
          </button>
          {isEditing && (
            <button type="button" className={styles.deleteButton} onClick={handleDelete}>
              Excluir
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
