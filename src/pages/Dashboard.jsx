import { Link, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { classify, CLASSIFICATION_LABELS, CLASSIFICATION_COLORS } from '../lib/classification'
import { formatDateTime } from '../lib/datetime'
import { ENTRY_TYPES } from '../lib/entryTypes'
import styles from './Dashboard.module.css'

export function Dashboard() {
  const { profileId } = useParams()
  const id = Number(profileId)

  const profile = useLiveQuery(() => db.profiles.get(id), [id])
  const profileSettings = useLiveQuery(() => db.profileSettings.get(id), [id])
  const recentReadings = useLiveQuery(
    () => db.glucoseReadings.where('profileId').equals(id).reverse().sortBy('timestampMs'),
    [id],
  )

  if (!profile || !recentReadings) return null

  const latest = recentReadings[0]

  return (
    <div className={styles.wrapper}>
      <h1>Olá, {profile.name}</h1>

      {latest ? (
        <div
          className={styles.latestCard}
          style={{ '--classification-color': CLASSIFICATION_COLORS[classify(latest.value, profileSettings)] }}
        >
          <span className={styles.latestValue}>{latest.value} mg/dL</span>
          <span className={styles.latestLabel}>{CLASSIFICATION_LABELS[classify(latest.value, profileSettings)]}</span>
          <span className={styles.latestTime}>{formatDateTime(latest.timestampMs)}</span>
        </div>
      ) : (
        <p>Nenhum registro de glicemia ainda.</p>
      )}

      <div className={styles.quickAddRow}>
        <Link to={`/perfil/${profileId}/nova-glicemia`} className={styles.addButton}>
          + Glicemia
        </Link>
        {Object.entries(ENTRY_TYPES).map(([kind, config]) => (
          <Link key={kind} to={`/perfil/${profileId}/registro/${kind}/novo`} className={styles.addButtonSecondary}>
            + {config.label}
          </Link>
        ))}
      </div>

      {recentReadings.length > 0 && (
        <div className={styles.list}>
          <h2>Últimos registros</h2>
          {recentReadings.slice(0, 5).map((reading) => (
            <Link
              key={reading.id}
              to={`/perfil/${profileId}/glicemia/${reading.id}/editar`}
              className={styles.listItem}
            >
              <span
                className={styles.dot}
                style={{ background: CLASSIFICATION_COLORS[classify(reading.value, profileSettings)] }}
              />
              <span className={styles.listValue}>{reading.value} mg/dL</span>
              <span className={styles.listTime}>{formatDateTime(reading.timestampMs)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
