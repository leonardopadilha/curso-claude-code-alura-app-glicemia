import { DEFAULT_REFERENCE_RANGES } from '../db/defaults'

export function effectiveRange(profileSettings) {
  return profileSettings?.referenceRanges ?? DEFAULT_REFERENCE_RANGES
}

// Retorna 'hipo' | 'normal' | 'hiper' para um valor de glicemia em mg/dL.
export function classify(value, profileSettings) {
  const { hypoThreshold, hyperThreshold } = effectiveRange(profileSettings)
  if (value < hypoThreshold) return 'hipo'
  if (value > hyperThreshold) return 'hiper'
  return 'normal'
}

export const CLASSIFICATION_LABELS = {
  hipo: 'Baixa',
  normal: 'Normal',
  hiper: 'Alta',
}

export const CLASSIFICATION_COLORS = {
  hipo: '#dc2626',
  normal: '#059669',
  hiper: '#d97706',
}
