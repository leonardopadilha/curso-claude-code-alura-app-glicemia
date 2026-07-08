import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { PROFILE_COLORS } from '../db/defaults'
import { verifyPin } from '../lib/pin'
import styles from './ProfilePicker.module.css'

export function ProfilePicker() {
  const profiles = useLiveQuery(() => db.profiles.toArray(), [])
  const [name, setName] = useState('')
  const [color, setColor] = useState(PROFILE_COLORS[0])
  const [pinPrompt, setPinPrompt] = useState(null) // { profile, settings, pinInput, error }
  const navigate = useNavigate()

  async function handleCreate(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) return

    const id = await db.profiles.add({ name: trimmedName, color, createdAt: Date.now() })
    await db.profileSettings.add({ profileId: id, referenceRanges: null, pinEnabled: false, pinHash: null, pinSalt: null, reminders: [] })
    setName('')
    navigate(`/perfil/${id}`)
  }

  async function handleOpenProfile(profile) {
    const settings = await db.profileSettings.get(profile.id)
    if (settings?.pinEnabled) {
      setPinPrompt({ profile, settings, pinInput: '', error: '' })
    } else {
      navigate(`/perfil/${profile.id}`)
    }
  }

  async function handlePinSubmit(event) {
    event.preventDefault()
    const { profile, settings, pinInput } = pinPrompt
    const isCorrect = await verifyPin(pinInput, settings.pinSalt, settings.pinHash)
    if (isCorrect) {
      setPinPrompt(null)
      navigate(`/perfil/${profile.id}`)
    } else {
      setPinPrompt((prev) => ({ ...prev, pinInput: '', error: 'PIN incorreto.' }))
    }
  }

  if (pinPrompt) {
    return (
      <main className={styles.wrapper}>
        <h1>PIN de {pinPrompt.profile.name}</h1>
        <form onSubmit={handlePinSubmit} className={styles.form}>
          <input
            type="password"
            inputMode="numeric"
            placeholder="Digite o PIN"
            value={pinPrompt.pinInput}
            onChange={(event) => setPinPrompt((prev) => ({ ...prev, pinInput: event.target.value }))}
            autoFocus
            required
          />
          {pinPrompt.error && <p className={styles.pinError}>{pinPrompt.error}</p>}
          <button type="submit" className={styles.submitButton}>Entrar</button>
          <button type="button" className={styles.cancelButton} onClick={() => setPinPrompt(null)}>Cancelar</button>
        </form>
      </main>
    )
  }

  return (
    <main className={styles.wrapper}>
      <h1>Quem está registrando?</h1>
      <p className={styles.subtitle}>Cada pessoa tem seu próprio perfil, com dados guardados só neste dispositivo.</p>

      {profiles === undefined ? null : (
        <div className={styles.profileGrid}>
          {profiles.map((profile) => (
            <button
              key={profile.id}
              className={styles.profileCard}
              style={{ '--profile-color': profile.color }}
              onClick={() => handleOpenProfile(profile)}
            >
              <span className={styles.avatar}>{profile.name.charAt(0).toUpperCase()}</span>
              <span>{profile.name}</span>
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleCreate} className={styles.form}>
        <h2>Adicionar novo perfil</h2>
        <input
          type="text"
          placeholder="Nome da pessoa"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <div className={styles.colorRow}>
          {PROFILE_COLORS.map((swatch) => (
            <button
              type="button"
              key={swatch}
              className={styles.colorSwatch}
              style={{ background: swatch, outline: swatch === color ? '2px solid var(--color-text)' : 'none' }}
              onClick={() => setColor(swatch)}
              aria-label={`Escolher cor ${swatch}`}
            />
          ))}
        </div>
        <button type="submit" className={styles.submitButton}>Criar perfil</button>
      </form>
    </main>
  )
}
