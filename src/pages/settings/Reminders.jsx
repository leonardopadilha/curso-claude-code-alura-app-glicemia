import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { REMINDER_KINDS, DAY_LABELS, describeDays } from '../../lib/reminders'
import formStyles from '../EntryForm.module.css'
import styles from './Reminders.module.css'

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]

export function Reminders() {
  const { profileId } = useParams()
  const id = Number(profileId)
  const profileSettings = useLiveQuery(() => db.profileSettings.get(id), [id])

  const [label, setLabel] = useState('')
  const [time, setTime] = useState('08:00')
  const [kind, setKind] = useState(REMINDER_KINDS[0].value)
  const [everyDay, setEveryDay] = useState(true)
  const [selectedDays, setSelectedDays] = useState(ALL_DAYS)

  if (!profileSettings) return null

  const reminders = profileSettings.reminders ?? []

  function toggleDay(day) {
    setSelectedDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()))
  }

  async function ensureNotificationPermission() {
    if (typeof Notification === 'undefined') return
    if (Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }

  async function handleAdd(event) {
    event.preventDefault()
    if (!everyDay && selectedDays.length === 0) return

    await ensureNotificationPermission()

    const newReminder = {
      id: Date.now(),
      label: label.trim() || REMINDER_KINDS.find((k) => k.value === kind).label,
      time,
      kind,
      days: everyDay ? 'daily' : selectedDays,
      enabled: true,
    }

    await db.profileSettings.update(id, { reminders: [...reminders, newReminder] })
    setLabel('')
    setTime('08:00')
    setEveryDay(true)
    setSelectedDays(ALL_DAYS)
  }

  async function handleToggle(reminderId) {
    const updated = reminders.map((r) => (r.id === reminderId ? { ...r, enabled: !r.enabled } : r))
    if (updated.find((r) => r.id === reminderId)?.enabled) {
      await ensureNotificationPermission()
    }
    await db.profileSettings.update(id, { reminders: updated })
  }

  async function handleDelete(reminderId) {
    await db.profileSettings.update(id, { reminders: reminders.filter((r) => r.id !== reminderId) })
  }

  return (
    <div className={formStyles.wrapper}>
      <h1>Lembretes</h1>
      <p className={styles.notice}>
        Os lembretes disparam enquanto o app estiver aberto ou tiver sido usado recentemente. Com o app fechado por muito
        tempo, especialmente no iPhone, o aviso pode não chegar — limitação do próprio navegador.
      </p>

      {reminders.length > 0 && (
        <div className={styles.list}>
          {reminders.map((reminder) => (
            <div key={reminder.id} className={styles.item}>
              <div className={styles.itemInfo}>
                <span className={styles.itemLabel}>{reminder.label}</span>
                <span className={styles.itemDetails}>
                  {reminder.time} · {describeDays(reminder.days)}
                </span>
              </div>
              <div className={styles.itemActions}>
                <label className={styles.switch}>
                  <input type="checkbox" checked={reminder.enabled} onChange={() => handleToggle(reminder.id)} />
                  Ativo
                </label>
                <button type="button" className={formStyles.deleteButton} onClick={() => handleDelete(reminder.id)}>
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2>Novo lembrete</h2>
      <form onSubmit={handleAdd} className={formStyles.form}>
        <label>
          Nome do lembrete
          <input type="text" value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Ex.: Medir glicemia em jejum" />
        </label>

        <label>
          Tipo
          <select value={kind} onChange={(event) => setKind(event.target.value)}>
            {REMINDER_KINDS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>

        <label>
          Horário
          <input type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
        </label>

        <label className={styles.switch}>
          <input type="checkbox" checked={everyDay} onChange={(event) => setEveryDay(event.target.checked)} />
          Todos os dias
        </label>

        {!everyDay && (
          <div className={styles.dayRow}>
            {DAY_LABELS.map((dayLabel, day) => (
              <button
                type="button"
                key={dayLabel}
                className={selectedDays.includes(day) ? styles.dayActive : styles.day}
                onClick={() => toggleDay(day)}
              >
                {dayLabel}
              </button>
            ))}
          </div>
        )}

        <div className={formStyles.actions}>
          <button type="submit" className={formStyles.primaryButton}>Adicionar lembrete</button>
        </div>
      </form>
    </div>
  )
}
