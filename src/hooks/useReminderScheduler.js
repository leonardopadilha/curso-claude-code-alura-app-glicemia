import { useEffect, useRef } from 'react'
import { reminderMatchesNow, REMINDER_KINDS } from '../lib/reminders'

const KIND_LABEL = Object.fromEntries(REMINDER_KINDS.map((kind) => [kind.value, kind.label]))

// Lembretes em primeiro plano: só disparam enquanto o app está aberto/em uso.
// Limitação aceita (ver PROJETO.md): sem confiabilidade com o app fechado, especialmente no iOS.
export function useReminderScheduler(reminders) {
  const firedKeysRef = useRef(new Set())

  useEffect(() => {
    if (!reminders || reminders.length === 0) return undefined

    const intervalId = setInterval(() => {
      const now = new Date()
      const minuteKeyBase = `${now.toDateString()}-${now.getHours()}:${now.getMinutes()}`

      for (const reminder of reminders) {
        if (!reminder.enabled) continue
        if (!reminderMatchesNow(reminder, now)) continue

        const key = `${reminder.id}-${minuteKeyBase}`
        if (firedKeysRef.current.has(key)) continue
        firedKeysRef.current.add(key)

        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          new Notification(reminder.label || KIND_LABEL[reminder.kind], {
            body: KIND_LABEL[reminder.kind],
          })
        }
      }
    }, 15000)

    return () => clearInterval(intervalId)
  }, [reminders])
}
