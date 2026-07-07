import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { db } from '../db/db'
import { effectiveRange, classify } from '../lib/classification'
import { formatDateTime } from '../lib/datetime'
import styles from './Charts.module.css'

const PERIODS = [
  { key: '7d', label: '7 dias', days: 7 },
  { key: '30d', label: '30 dias', days: 30 },
  { key: '90d', label: '90 dias', days: 90 },
  { key: 'all', label: 'Tudo', days: null },
]

export function Charts() {
  const { profileId } = useParams()
  const id = Number(profileId)
  const [period, setPeriod] = useState('30d')

  const profileSettings = useLiveQuery(() => db.profileSettings.get(id), [id])
  const allReadings = useLiveQuery(
    () => db.glucoseReadings.where('profileId').equals(id).sortBy('timestampMs'),
    [id],
  )

  const selectedPeriod = PERIODS.find((p) => p.key === period)
  const readings = useMemo(() => {
    if (!allReadings) return []
    if (!selectedPeriod.days) return allReadings
    const cutoff = Date.now() - selectedPeriod.days * 24 * 60 * 60 * 1000
    return allReadings.filter((reading) => reading.timestampMs >= cutoff)
  }, [allReadings, selectedPeriod])

  const stats = useMemo(() => {
    if (readings.length === 0 || !profileSettings) return null
    const values = readings.map((reading) => reading.value)
    const average = Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)
    const hipoCount = readings.filter((reading) => classify(reading.value, profileSettings) === 'hipo').length
    const hiperCount = readings.filter((reading) => classify(reading.value, profileSettings) === 'hiper').length
    return { average, hipoCount, hiperCount, total: readings.length }
  }, [readings, profileSettings])

  if (allReadings === undefined || profileSettings === undefined) return null

  const range = effectiveRange(profileSettings)

  return (
    <div className={styles.wrapper}>
      <h1>Gráficos</h1>

      <div className={styles.periodRow}>
        {PERIODS.map((p) => (
          <button
            key={p.key}
            className={period === p.key ? styles.activePeriod : ''}
            onClick={() => setPeriod(p.key)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {readings.length === 0 ? (
        <p>Nenhuma leitura de glicemia nesse período.</p>
      ) : (
        <>
          <div className={styles.chartContainer} data-testid="glucose-chart">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={readings.map((reading) => ({ timestampMs: reading.timestampMs, value: reading.value }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  dataKey="timestampMs"
                  type="number"
                  domain={['dataMin', 'dataMax']}
                  tickFormatter={(ms) => new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                  stroke="var(--color-text-muted)"
                />
                <YAxis stroke="var(--color-text-muted)" />
                <Tooltip
                  labelFormatter={(ms) => formatDateTime(ms)}
                  formatter={(value) => [`${value} mg/dL`, 'Glicemia']}
                />
                <ReferenceLine
                  y={range.hypoThreshold}
                  stroke="var(--color-hipo)"
                  strokeDasharray="4 4"
                  label={{ value: 'Hipo', position: 'insideTopLeft', fill: 'var(--color-hipo)', fontSize: 12 }}
                />
                <ReferenceLine
                  y={range.hyperThreshold}
                  stroke="var(--color-hiper)"
                  strokeDasharray="4 4"
                  label={{ value: 'Hiper', position: 'insideTopLeft', fill: 'var(--color-hiper)', fontSize: 12 }}
                />
                <Line type="monotone" dataKey="value" stroke="var(--color-accent)" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className={styles.statsRow}>
            <div className={styles.statCard}>
              <span className={styles.statValue}>{stats.average}</span>
              <span className={styles.statLabel}>Média (mg/dL)</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statValue}>{stats.total}</span>
              <span className={styles.statLabel}>Leituras</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statValue} style={{ color: 'var(--color-hipo)' }}>{stats.hipoCount}</span>
              <span className={styles.statLabel}>Baixas</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statValue} style={{ color: 'var(--color-hiper)' }}>{stats.hiperCount}</span>
              <span className={styles.statLabel}>Altas</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
