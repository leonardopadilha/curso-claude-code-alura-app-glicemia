// Converte um timestamp (ms) para o valor esperado por <input type="datetime-local">
export function toDatetimeLocalValue(timestampMs) {
  const date = new Date(timestampMs)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// Converte o valor de <input type="datetime-local"> de volta para timestamp (ms)
export function fromDatetimeLocalValue(value) {
  return new Date(value).getTime()
}

export function formatDateTime(timestampMs) {
  return new Date(timestampMs).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
