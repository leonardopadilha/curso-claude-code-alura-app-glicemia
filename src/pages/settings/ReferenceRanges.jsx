import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { DEFAULT_REFERENCE_RANGES } from '../../db/defaults'
import formStyles from '../EntryForm.module.css'
import styles from './ReferenceRanges.module.css'

export function ReferenceRanges() {
  const { profileId } = useParams()
  const id = Number(profileId)
  const profileSettings = useLiveQuery(() => db.profileSettings.get(id), [id])

  const [hypoThreshold, setHypoThreshold] = useState('')
  const [hyperThreshold, setHyperThreshold] = useState('')
  const [error, setError] = useState('')
  const [savedMessage, setSavedMessage] = useState('')

  const isCustomized = !!profileSettings?.referenceRanges

  useEffect(() => {
    if (!profileSettings) return
    const range = profileSettings.referenceRanges ?? DEFAULT_REFERENCE_RANGES
    setHypoThreshold(String(range.hypoThreshold))
    setHyperThreshold(String(range.hyperThreshold))
  }, [profileSettings])

  if (!profileSettings) return null

  async function handleSubmit(event) {
    event.preventDefault()
    setSavedMessage('')
    const hypo = Number(hypoThreshold)
    const hyper = Number(hyperThreshold)

    if (!hypo || !hyper || hypo <= 0 || hyper <= 0) {
      setError('Informe valores válidos maiores que zero.')
      return
    }
    if (hypo >= hyper) {
      setError('O valor de hipoglicemia precisa ser menor que o de hiperglicemia.')
      return
    }

    setError('')
    await db.profileSettings.update(id, { referenceRanges: { hypoThreshold: hypo, hyperThreshold: hyper } })
    setSavedMessage('Faixas salvas.')
  }

  async function handleRestoreDefault() {
    await db.profileSettings.update(id, { referenceRanges: null })
    setError('')
    setSavedMessage('Faixas padrão restauradas.')
  }

  return (
    <div className={formStyles.wrapper}>
      <h1>Faixas de referência da glicemia</h1>
      <p className={styles.disclaimer}>
        Esses valores servem para colorir e classificar suas leituras (baixa/normal/alta) dentro do app.
        Eles <strong>não são orientação médica</strong> — ajuste conforme a orientação do seu médico.
      </p>

      <form onSubmit={handleSubmit} className={formStyles.form}>
        <label>
          Hipoglicemia (abaixo de, em mg/dL)
          <input
            type="number"
            value={hypoThreshold}
            onChange={(event) => setHypoThreshold(event.target.value)}
            required
          />
        </label>
        <label>
          Hiperglicemia (acima de, em mg/dL)
          <input
            type="number"
            value={hyperThreshold}
            onChange={(event) => setHyperThreshold(event.target.value)}
            required
          />
        </label>

        {error && <p className={styles.error}>{error}</p>}
        {savedMessage && <p className={styles.saved}>{savedMessage}</p>}

        <div className={formStyles.actions}>
          <button type="submit" className={formStyles.primaryButton}>Salvar</button>
          {isCustomized && (
            <button type="button" className={formStyles.deleteButton} onClick={handleRestoreDefault}>
              Restaurar padrão
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
