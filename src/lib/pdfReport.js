import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { effectiveRange, classify, CLASSIFICATION_LABELS } from './classification'
import { formatDateTime } from './datetime'
import { CONTEXT_LABELS } from './glucoseContext'
import { ENTRY_TYPES } from './entryTypes'

const PAGE_BOTTOM_LIMIT = 275

function ensureSpace(doc, cursorY, needed = 20) {
  if (cursorY + needed > PAGE_BOTTOM_LIMIT) {
    doc.addPage()
    return 20
  }
  return cursorY
}

function drawGlucoseChart(doc, box, readings, range) {
  const { x, y, width, height } = box
  if (readings.length === 0) {
    doc.setFontSize(9)
    doc.setTextColor(140)
    doc.text('Sem leituras de glicemia no período selecionado.', x, y + height / 2)
    doc.setTextColor(0)
    return
  }

  const values = readings.map((reading) => reading.value)
  const minValue = Math.min(...values, range.hypoThreshold) - 10
  const maxValue = Math.max(...values, range.hyperThreshold) + 10
  const minTime = readings[0].timestampMs
  const maxTime = readings[readings.length - 1].timestampMs

  const toX = (t) => x + (maxTime === minTime ? width / 2 : ((t - minTime) / (maxTime - minTime)) * width)
  const toY = (v) => y + height - ((v - minValue) / (maxValue - minValue)) * height

  doc.setDrawColor(210, 210, 210)
  doc.setLineWidth(0.2)
  doc.rect(x, y, width, height)

  doc.setLineDashPattern([1, 1], 0)
  doc.setDrawColor(220, 38, 38)
  const hipoY = toY(range.hypoThreshold)
  doc.line(x, hipoY, x + width, hipoY)
  doc.setDrawColor(217, 119, 6)
  const hiperY = toY(range.hyperThreshold)
  doc.line(x, hiperY, x + width, hiperY)
  doc.setLineDashPattern([], 0)

  doc.setDrawColor(37, 99, 235)
  doc.setLineWidth(0.4)
  for (let i = 0; i < readings.length - 1; i++) {
    const p1 = readings[i]
    const p2 = readings[i + 1]
    doc.line(toX(p1.timestampMs), toY(p1.value), toX(p2.timestampMs), toY(p2.value))
  }

  doc.setFillColor(37, 99, 235)
  readings.forEach((reading) => {
    doc.circle(toX(reading.timestampMs), toY(reading.value), 0.7, 'F')
  })

  doc.setFontSize(7)
  doc.setTextColor(120)
  doc.text(String(Math.round(maxValue)), x - 2, y + 2, { align: 'right' })
  doc.text(String(Math.round(minValue)), x - 2, y + height, { align: 'right' })
  doc.text(new Date(minTime).toLocaleDateString('pt-BR'), x, y + height + 5)
  doc.text(new Date(maxTime).toLocaleDateString('pt-BR'), x + width, y + height + 5, { align: 'right' })
  doc.setTextColor(0)
}

function addEntryTypeTable(doc, cursorY, kind, config, entries) {
  if (entries.length === 0) return cursorY
  cursorY = ensureSpace(doc, cursorY, 25)
  doc.setFontSize(11)
  doc.text(config.label, 14, cursorY)

  autoTable(doc, {
    startY: cursorY + 3,
    head: [['Data/hora', ...config.fields.map((field) => field.label), 'Observação']],
    body: entries.map((entry) => [
      formatDateTime(entry.timestampMs),
      ...config.fields.map((field) => {
        const raw = entry[field.name]
        if (field.type === 'select') {
          return field.options.find((option) => option.value === raw)?.label ?? '-'
        }
        return raw === null || raw === undefined || raw === '' ? '-' : String(raw)
      }),
      entry.note ?? '-',
    ]),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [37, 99, 235] },
  })

  return doc.lastAutoTable.finalY + 10
}

export function generateReportPdf({ profile, profileSettings, dateRange, readings, entriesByKind }) {
  const doc = new jsPDF()
  const range = effectiveRange(profileSettings)

  doc.setFontSize(16)
  doc.text(`Relatório de acompanhamento — ${profile.name}`, 14, 16)

  doc.setFontSize(9)
  doc.setTextColor(120)
  doc.text('Dados gerados e armazenados localmente neste dispositivo. Não substitui orientação médica.', 14, 22)
  doc.setTextColor(0)

  doc.setFontSize(10)
  doc.text(`Período: ${formatDateTime(dateRange.from)} até ${formatDateTime(dateRange.to)}`, 14, 30)

  const values = readings.map((reading) => reading.value)
  const average = values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null
  const hipoCount = readings.filter((reading) => classify(reading.value, profileSettings) === 'hipo').length
  const hiperCount = readings.filter((reading) => classify(reading.value, profileSettings) === 'hiper').length

  doc.text(
    `Média de glicemia: ${average ?? '-'} mg/dL   |   Leituras: ${readings.length}   |   Baixas: ${hipoCount}   |   Altas: ${hiperCount}`,
    14,
    37,
  )

  doc.setFontSize(11)
  doc.text('Evolução da glicemia', 14, 47)
  drawGlucoseChart(doc, { x: 14, y: 52, width: 180, height: 50 }, readings, range)

  let cursorY = 52 + 50 + 12

  if (readings.length) {
    cursorY = ensureSpace(doc, cursorY, 25)
    doc.setFontSize(11)
    doc.text('Leituras de glicemia', 14, cursorY)
    autoTable(doc, {
      startY: cursorY + 3,
      head: [['Data/hora', 'Valor (mg/dL)', 'Classificação', 'Momento', 'Observação']],
      body: readings.map((reading) => [
        formatDateTime(reading.timestampMs),
        String(reading.value),
        CLASSIFICATION_LABELS[classify(reading.value, profileSettings)],
        CONTEXT_LABELS[reading.context] ?? '-',
        reading.note ?? '-',
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [37, 99, 235] },
    })
    cursorY = doc.lastAutoTable.finalY + 10
  }

  for (const [kind, config] of Object.entries(ENTRY_TYPES)) {
    cursorY = addEntryTypeTable(doc, cursorY, kind, config, entriesByKind[kind] ?? [])
  }

  return doc
}
