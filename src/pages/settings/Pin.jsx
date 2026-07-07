import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { generateSalt, hashPin } from '../../lib/pin'
import formStyles from '../EntryForm.module.css'
import styles from './Pin.module.css'

export function Pin() {
  const { profileId } = useParams()
  const id = Number(profileId)
  const profileSettings = useLiveQuery(() => db.profileSettings.get(id), [id])

  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  if (!profileSettings) return null

  async function handleSetPin(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!/^\d{4,8}$/.test(pin)) {
      setError('Use um PIN com 4 a 8 números.')
      return
    }
    if (pin !== confirmPin) {
      setError('Os dois PINs digitados são diferentes.')
      return
    }

    const salt = generateSalt()
    const pinHash = await hashPin(pin, salt)
    await db.profileSettings.update(id, { pinEnabled: true, pinHash, pinSalt: salt })
    setPin('')
    setConfirmPin('')
    setMessage(profileSettings.pinEnabled ? 'PIN alterado.' : 'PIN ativado.')
  }

  async function handleRemovePin() {
    await db.profileSettings.update(id, { pinEnabled: false, pinHash: null, pinSalt: null })
    setMessage('PIN removido.')
  }

  return (
    <div className={formStyles.wrapper}>
      <h1>PIN de acesso</h1>
      <p className={styles.notice}>
        O PIN protege este perfil de ser aberto por outra pessoa que use o mesmo aparelho.
        Ele é uma barreira simples — <strong>não criptografa</strong> os dados guardados no dispositivo.
      </p>

      {profileSettings.pinEnabled && (
        <p className={styles.status}>PIN ativo neste perfil.</p>
      )}

      <form onSubmit={handleSetPin} className={formStyles.form}>
        <label>
          {profileSettings.pinEnabled ? 'Novo PIN (4 a 8 números)' : 'Criar PIN (4 a 8 números)'}
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(event) => setPin(event.target.value)}
            required
          />
        </label>
        <label>
          Confirmar PIN
          <input
            type="password"
            inputMode="numeric"
            value={confirmPin}
            onChange={(event) => setConfirmPin(event.target.value)}
            required
          />
        </label>

        {error && <p className={styles.error}>{error}</p>}
        {message && <p className={styles.saved}>{message}</p>}

        <div className={formStyles.actions}>
          <button type="submit" className={formStyles.primaryButton}>
            {profileSettings.pinEnabled ? 'Salvar novo PIN' : 'Ativar PIN'}
          </button>
          {profileSettings.pinEnabled && (
            <button type="button" className={formStyles.deleteButton} onClick={handleRemovePin}>
              Remover PIN
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
