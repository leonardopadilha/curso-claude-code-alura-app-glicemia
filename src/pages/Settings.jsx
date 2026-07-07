import { Link, useParams } from 'react-router-dom'
import styles from './Settings.module.css'

const LINKS = [
  { to: 'faixas', label: 'Faixas de referência da glicemia', description: 'Ajustar o que é considerado baixo, normal e alto' },
  { to: 'lembretes', label: 'Lembretes', description: 'Configurar horários de aviso' },
  { to: 'pin', label: 'PIN de acesso', description: 'Proteger este perfil com uma senha' },
  { to: 'privacidade', label: 'Privacidade e dados', description: 'Aviso de privacidade e exclusão de dados' },
]

export function Settings() {
  const { profileId } = useParams()

  return (
    <div className={styles.wrapper}>
      <h1>Configurações</h1>
      <div className={styles.list}>
        {LINKS.map((link) => (
          <Link key={link.to} to={`/perfil/${profileId}/configuracoes/${link.to}`} className={styles.item}>
            <span className={styles.label}>{link.label}</span>
            <span className={styles.description}>{link.description}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
