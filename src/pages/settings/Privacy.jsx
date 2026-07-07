import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { db } from '../../db/db'
import { ENTRY_TYPES } from '../../lib/entryTypes'
import formStyles from '../EntryForm.module.css'
import styles from './Privacy.module.css'

export function Privacy() {
  const { profileId } = useParams()
  const id = Number(profileId)
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(null) // 'profile' | 'all' | null

  async function deleteThisProfile() {
    await db.transaction(
      'rw',
      [db.profiles, db.profileSettings, db.glucoseReadings, ...Object.values(ENTRY_TYPES).map((cfg) => db[cfg.table])],
      async () => {
        await db.glucoseReadings.where('profileId').equals(id).delete()
        for (const config of Object.values(ENTRY_TYPES)) {
          await db[config.table].where('profileId').equals(id).delete()
        }
        await db.profileSettings.delete(id)
        await db.profiles.delete(id)
      },
    )
    navigate('/')
  }

  async function deleteEverything() {
    await db.transaction(
      'rw',
      [db.profiles, db.profileSettings, db.glucoseReadings, ...Object.values(ENTRY_TYPES).map((cfg) => db[cfg.table])],
      async () => {
        await db.profiles.clear()
        await db.profileSettings.clear()
        await db.glucoseReadings.clear()
        for (const config of Object.values(ENTRY_TYPES)) {
          await db[config.table].clear()
        }
      },
    )
    navigate('/')
  }

  return (
    <div className={formStyles.wrapper}>
      <h1>Privacidade e dados</h1>

      <div className={styles.notice}>
        <p>Todos os dados deste app ficam guardados <strong>somente neste dispositivo</strong>, dentro do próprio navegador. Nada é enviado para nenhum servidor.</p>
        <p>O app não usa nenhum tipo de rastreador ou ferramenta de analytics sobre os dados de saúde.</p>
        <p>Se este perfil tiver um PIN ativado, ele serve apenas para dificultar que outra pessoa que use o mesmo aparelho abra seus dados — não é uma criptografia, então alguém com acesso técnico avançado ao aparelho ainda poderia lê-los.</p>
        <p>Você pode excluir os dados a qualquer momento, abaixo.</p>
      </div>

      <div className={styles.dangerZone}>
        <h2>Excluir dados</h2>

        <div className={styles.dangerItem}>
          <div>
            <strong>Excluir apenas este perfil</strong>
            <p>Remove permanentemente todos os registros e configurações desta pessoa.</p>
          </div>
          {confirming === 'profile' ? (
            <div className={styles.confirmRow}>
              <span>Tem certeza? Não é possível desfazer.</span>
              <button className={formStyles.deleteButton} onClick={deleteThisProfile}>Sim, excluir este perfil</button>
              <button className={formStyles.primaryButton} onClick={() => setConfirming(null)}>Cancelar</button>
            </div>
          ) : (
            <button className={formStyles.deleteButton} onClick={() => setConfirming('profile')}>Excluir este perfil</button>
          )}
        </div>

        <div className={styles.dangerItem}>
          <div>
            <strong>Apagar tudo (todos os perfis)</strong>
            <p>Remove permanentemente todos os perfis e todos os dados guardados neste dispositivo.</p>
          </div>
          {confirming === 'all' ? (
            <div className={styles.confirmRow}>
              <span>Tem certeza? Não é possível desfazer.</span>
              <button className={formStyles.deleteButton} onClick={deleteEverything}>Sim, apagar tudo</button>
              <button className={formStyles.primaryButton} onClick={() => setConfirming(null)}>Cancelar</button>
            </div>
          ) : (
            <button className={formStyles.deleteButton} onClick={() => setConfirming('all')}>Apagar tudo</button>
          )}
        </div>
      </div>
    </div>
  )
}
