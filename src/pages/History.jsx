import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { ENTRY_TYPES } from '../lib/entryTypes'
import { classify, CLASSIFICATION_LABELS, CLASSIFICATION_COLORS } from '../lib/classification'
import { formatDateTime } from '../lib/datetime'
import styles from './History.module.css'

const KIND_LABELS = { glicemia: 'Glicemia', ...Object.fromEntries(Object.entries(ENTRY_TYPES).map(([key, cfg]) => [key, cfg.label])) }

export function History() {
  const { profileId } = useParams()
  const id = Number(profileId)
  const [filter, setFilter] = useState('all')

  const profileSettings = useLiveQuery(() => db.profileSettings.get(id), [id])

  const items = useLiveQuery(async () => {
    const [glicemia, insulina, medicamento, refeicao, atividade] = await Promise.all([
      db.glucoseReadings.where('profileId').equals(id).toArray(),
      db.insulinDoses.where('profileId').equals(id).toArray(),
      db.oralMedications.where('profileId').equals(id).toArray(),
      db.meals.where('profileId').equals(id).toArray(),
      db.activityLog.where('profileId').equals(id).toArray(),
    ])

    const all = [
      ...glicemia.map((entry) => ({ kind: 'glicemia', entry })),
      ...insulina.map((entry) => ({ kind: 'insulina', entry })),
      ...medicamento.map((entry) => ({ kind: 'medicamento', entry })),
      ...refeicao.map((entry) => ({ kind: 'refeicao', entry })),
      ...atividade.map((entry) => ({ kind: 'atividade', entry })),
    ]
    all.sort((a, b) => b.entry.timestampMs - a.entry.timestampMs)
    return all
  }, [id])

  if (!items) return null

  const filteredItems = filter === 'all' ? items : items.filter((item) => item.kind === filter)

  function editHref({ kind, entry }) {
    return kind === 'glicemia'
      ? `/perfil/${profileId}/glicemia/${entry.id}/editar`
      : `/perfil/${profileId}/registro/${kind}/${entry.id}/editar`
  }

  function summaryFor({ kind, entry }) {
    if (kind === 'glicemia') {
      const label = CLASSIFICATION_LABELS[classify(entry.value, profileSettings)]
      return `${entry.value} mg/dL (${label})`
    }
    return ENTRY_TYPES[kind].summary(entry)
  }

  return (
    <div className={styles.wrapper}>
      <h1>Histórico</h1>

      <div className={styles.filters}>
        <button className={filter === 'all' ? styles.activeFilter : ''} onClick={() => setFilter('all')}>Tudo</button>
        {Object.entries(KIND_LABELS).map(([kind, label]) => (
          <button key={kind} className={filter === kind ? styles.activeFilter : ''} onClick={() => setFilter(kind)}>
            {label}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <p>Nenhum registro nessa categoria ainda.</p>
      ) : (
        <div className={styles.list}>
          {filteredItems.map((item) => (
            <Link key={`${item.kind}-${item.entry.id}`} to={editHref(item)} className={styles.item}>
              <span
                className={styles.dot}
                style={{ background: item.kind === 'glicemia' ? CLASSIFICATION_COLORS[classify(item.entry.value, profileSettings)] : 'var(--color-accent)' }}
              />
              <span className={styles.kind}>{KIND_LABELS[item.kind]}</span>
              <span className={styles.summary}>{summaryFor(item)}</span>
              <span className={styles.time}>{formatDateTime(item.entry.timestampMs)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
