// Configuração compartilhada dos tipos de registro (além da glicemia, que tem tela própria
// por causa da classificação hipo/normal/hiper). Usada pelo formulário genérico e pelo histórico.

export const ENTRY_TYPES = {
  insulina: {
    table: 'insulinDoses',
    label: 'Insulina',
    fields: [
      { name: 'insulinType', label: 'Tipo de insulina', type: 'text', required: true },
      { name: 'doseUnits', label: 'Dose (unidades)', type: 'number', required: true },
    ],
    summary: (entry) => `${entry.doseUnits}U ${entry.insulinType}`,
  },
  medicamento: {
    table: 'oralMedications',
    label: 'Medicamento',
    fields: [
      { name: 'medicationName', label: 'Nome do medicamento', type: 'text', required: true, autocomplete: true },
      { name: 'dosage', label: 'Dosagem (opcional)', type: 'text', required: false },
    ],
    summary: (entry) => [entry.medicationName, entry.dosage].filter(Boolean).join(' — '),
  },
  refeicao: {
    table: 'meals',
    label: 'Refeição',
    fields: [
      { name: 'description', label: 'O que foi comido', type: 'text', required: true },
      { name: 'carbsGrams', label: 'Carboidratos, em gramas (opcional)', type: 'number', required: false },
    ],
    summary: (entry) => entry.carbsGrams ? `${entry.description} (${entry.carbsGrams}g carb.)` : entry.description,
  },
  atividade: {
    table: 'activityLog',
    label: 'Atividade / Nota',
    fields: [
      {
        name: 'type',
        label: 'Tipo',
        type: 'select',
        required: true,
        options: [
          { value: 'atividade', label: 'Atividade física' },
          { value: 'nota', label: 'Nota / sintoma' },
        ],
      },
      { name: 'description', label: 'Descrição', type: 'text', required: true },
      { name: 'durationMinutes', label: 'Duração em minutos (se atividade)', type: 'number', required: false },
    ],
    summary: (entry) => entry.type === 'atividade' && entry.durationMinutes
      ? `${entry.description} (${entry.durationMinutes} min)`
      : entry.description,
  },
}
