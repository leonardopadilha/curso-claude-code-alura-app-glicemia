import { NavLink, Outlet, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useReminderScheduler } from '../../hooks/useReminderScheduler'
import { db } from '../../db/db'
import styles from './AppShell.module.css'

const NAV_ITEMS = [
  { to: '', label: 'Painel', end: true },
  { to: 'historico', label: 'Histórico' },
  { to: 'graficos', label: 'Gráficos' },
  { to: 'relatorio', label: 'Relatório' },
  { to: 'configuracoes', label: 'Configurações' },
]

export function AppShell() {
  const { profileId } = useParams()
  const isWideScreen = useMediaQuery('(min-width: 768px)')
  const profileSettings = useLiveQuery(() => db.profileSettings.get(Number(profileId)), [profileId])
  useReminderScheduler(profileSettings?.reminders)

  const links = NAV_ITEMS.map((item) => (
    <NavLink
      key={item.label}
      to={`/perfil/${profileId}/${item.to}`}
      end={item.end}
      className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
    >
      {item.label}
    </NavLink>
  ))

  return (
    <div className={`${styles.shell} ${isWideScreen ? styles.withSidebar : ''}`}>
      {isWideScreen && <nav className={styles.sidebar}>{links}</nav>}
      <main className={styles.content}>
        <Outlet />
      </main>
      {!isWideScreen && <nav className={styles.bottomNav}>{links}</nav>}
    </div>
  )
}
