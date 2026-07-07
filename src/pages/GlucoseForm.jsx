import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { db } from '../db/db'
import { toDatetimeLocalValue, fromDatetimeLocalValue } from '../lib/datetime'
import { CONTEXT_OPTIONS } from '../lib/glucoseContext'
import styles from './EntryForm.module.css'

export function GlucoseForm() {
  const { profileId, readingId } = useParams()
  const navigate = useNavigate()
  const isEditing = readingId !== undefined

  const [value, setValue] = useState('')
  const [dateTime, setDateTime] = useState(() => toDatetimeLocalValue(Date.now()))
  const [context, setContext] = useState('')
  const [note, setNote] = useState('')
  const [loaded, setLoaded] = useState(!isEditing)

  useEffect(() => {
    if (!isEditing) return
    db.glucoseReadings.get(Number(readingId)).then((reading) => {
      if (!reading) return
      setValue(String(reading.value))
      setDateTime(toDatetimeLocalValue(reading.timestampMs))
      setContext(reading.context ?? '')
      setNote(reading.note ?? '')
      setLoaded(true)
    })
  }, [isEditing, readingId])

  async function handleSubmit(event) {
    event.preventDefault()
    const numericValue = Number(value)
    if (!numericValue || numericValue <= 0) return

    const payload = {
      profileId: Number(profileId),
      timestampMs: fromDatetimeLocalValue(dateTime),
      value: numericValue,
      context: context || null,
      note: note.trim() || null,
    }

    if (isEditing) {
      await db.glucoseReadings.update(Number(readingId), payload)
    } else {
      await db.glucoseReadings.add({ ...payload, createdAt: Date.now() })
    }
    navigate(`/perfil/${profileId}`)
  }

  async function handleDelete() {
    await db.glucoseReadings.delete(Number(readingId))
    navigate(`/perfil/${profileId}`)
  }

  if (!loaded) return null

  return (
    <div className={styles.wrapper}>
      <h1>{isEditing ? 'Editar leitura de glicemia' : 'Nova leitura de glicemia'}</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        <label>
          Valor (mg/dL)
          <input
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            required
            autoFocus
          />
        </label>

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
          Momento
          <select value={context} onChange={(event) => setContext(event.target.value)}>
            {CONTEXT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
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
