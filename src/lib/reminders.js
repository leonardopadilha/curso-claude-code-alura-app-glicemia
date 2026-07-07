export const REMINDER_KINDS = [
  { value: 'glicemia', label: 'Medir glicemia' },
  { value: 'medicacao', label: 'Tomar medicamento' },
  { value: 'outro', label: 'Outro' },
]

export const DAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export function reminderMatchesNow(reminder, now = new Date()) {
  const [hours, minutes] = reminder.time.split(':').map(Number)
  if (now.getHours() !== hours || now.getMinutes() !== minutes) return false
  if (reminder.days === 'daily') return true
  return reminder.days.includes(now.getDay())
}

export function describeDays(days) {
  if (days === 'daily') return 'Todos os dias'
  if (days.length === 0) return 'Nenhum dia selecionado'
  return days.slice().sort().map((day) => DAY_LABELS[day]).join(', ')
}
