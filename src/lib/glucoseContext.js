export const CONTEXT_OPTIONS = [
  { value: '', label: 'Não informado' },
  { value: 'jejum', label: 'Em jejum' },
  { value: 'antes_refeicao', label: 'Antes da refeição' },
  { value: 'depois_refeicao', label: 'Depois da refeição' },
  { value: 'antes_dormir', label: 'Antes de dormir' },
  { value: 'outro', label: 'Outro' },
]

export const CONTEXT_LABELS = Object.fromEntries(CONTEXT_OPTIONS.map((option) => [option.value || null, option.label]))
