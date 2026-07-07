import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { db } from '../db/db'
import { generateReportPdf } from '../lib/pdfReport'
import { ENTRY_TYPES } from '../lib/entryTypes'
import formStyles from './EntryForm.module.css'

function toDateInputValue(timestampMs) {
  return new Date(timestampMs).toISOString().slice(0, 10)
}

export function Report() {
  const { profileId } = useParams()
  const id = Number(profileId)

  const [from, setFrom] = useState(() => toDateInputValue(Date.now() - 30 * 24 * 60 * 60 * 1000))
  const [to, setTo] = useState(() => toDateInputValue(Date.now()))
  const [generating, setGenerating] = useState(false)

  async function handleGenerate(event) {
    event.preventDefault()
    setGenerating(true)
    try {
      const fromMs = new Date(`${from}T00:00:00`).getTime()
      const toMs = new Date(`${to}T23:59:59`).getTime()

      const profile = await db.profiles.get(id)
      const profileSettings = await db.profileSettings.get(id)

      const inRange = (row) => row.timestampMs >= fromMs && row.timestampMs <= toMs

      const readings = (await db.glucoseReadings.where('profileId').equals(id).sortBy('timestampMs')).filter(inRange)

      const entriesByKind = {}
      for (const kind of Object.keys(ENTRY_TYPES)) {
        const table = db[ENTRY_TYPES[kind].table]
        entriesByKind[kind] = (await table.where('profileId').equals(id).sortBy('timestampMs')).filter(inRange)
      }

      const doc = generateReportPdf({
        profile,
        profileSettings,
        dateRange: { from: fromMs, to: toMs },
        readings,
        entriesByKind,
      })

      doc.save(`relatorio-${profile.name.replace(/\s+/g, '-').toLowerCase()}-${from}-a-${to}.pdf`)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className={formStyles.wrapper}>
      <h1>Relatório</h1>
      <p>Gere um PDF com o resumo do período escolhido, para levar ao médico.</p>

      <form onSubmit={handleGenerate} className={formStyles.form}>
        <label>
          De
          <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} required />
        </label>
        <label>
          Até
          <input type="date" value={to} onChange={(event) => setTo(event.target.value)} required />
        </label>
        <div className={formStyles.actions}>
          <button type="submit" className={formStyles.primaryButton} disabled={generating}>
            {generating ? 'Gerando...' : 'Gerar PDF'}
          </button>
        </div>
      </form>
    </div>
  )
}
