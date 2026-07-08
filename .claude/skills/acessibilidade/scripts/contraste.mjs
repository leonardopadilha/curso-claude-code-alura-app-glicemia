// Lê as variáveis de cor em src/index.css (tema claro e escuro) e calcula a
// razão de contraste WCAG para os pares texto/fundo usados no app.
// Não depende de navegador: só parseia o CSS e faz a conta de luminância.
// Uso: node contraste.mjs [filtro]
//   sem filtro -> checa todos os pares
//   com filtro -> checa só os pares em que o filtro aparece no nome da variável (ex: "hiper", "accent")
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const cssPath = path.resolve(__dirname, '../../../../src/index.css')
const css = readFileSync(cssPath, 'utf8')

function parseVarBlock(block) {
  const vars = {}
  for (const match of block.matchAll(/--([\w-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\s*;/g)) {
    vars[match[1]] = match[2]
  }
  return vars
}

const rootMatch = css.match(/:root\s*\{([^}]*)\}/)
const lightVars = rootMatch ? parseVarBlock(rootMatch[1]) : {}

const darkBlockMatch = css.match(/@media[^{]*prefers-color-scheme:\s*dark[^{]*\{\s*:root\s*\{([^}]*)\}/)
const darkVars = darkBlockMatch ? { ...lightVars, ...parseVarBlock(darkBlockMatch[1]) } : lightVars

function hexToRgb(hex) {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const num = parseInt(h.slice(0, 6), 16)
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 }
}

function channelLuminance(c) {
  const v = c / 255
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex)
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b)
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA)
  const l2 = relativeLuminance(hexB)
  const [lighter, darker] = l1 > l2 ? [l1, l2] : [l2, l1]
  return (lighter + 0.05) / (darker + 0.05)
}

// Pares texto/fundo relevantes no app (nome da variável, não o hex, para
// acompanhar mudanças futuras no index.css automaticamente).
const PAIRS = [
  ['color-text', 'color-bg', 4.5],
  ['color-text', 'color-surface', 4.5],
  ['color-text-muted', 'color-bg', 4.5],
  ['color-text-muted', 'color-surface', 4.5],
  ['color-accent', 'color-bg', 3], // usado como texto de link/ação e em ícones (UI component / large text)
  ['color-accent', 'color-surface', 3],
  ['color-accent-active', 'color-accent-soft', 4.5], // texto do link de navegação ativo (16px normal/bold, não conta como "large text")
  ['color-hipo', 'color-bg', 4.5],
  ['color-hipo', 'color-surface', 4.5],
  ['color-normal', 'color-bg', 4.5],
  ['color-normal', 'color-surface', 4.5],
  ['color-hiper', 'color-bg', 4.5],
  ['color-hiper', 'color-surface', 4.5],
]

const filter = process.argv[2]?.toLowerCase() ?? null
const pairsToCheck = filter
  ? PAIRS.filter(([fgName, bgName]) => fgName.includes(filter) || bgName.includes(filter))
  : PAIRS

function runTheme(themeName, vars) {
  console.log(`\n== Tema ${themeName} ==`)
  if (pairsToCheck.length === 0) {
    console.log(`Nenhum par encontrado para o filtro "${filter}".`)
    return true
  }
  let allOk = true
  for (const [fgName, bgName, minRatio] of pairsToCheck) {
    const fg = vars[fgName]
    const bg = vars[bgName]
    if (!fg || !bg) {
      console.log(`SKIP - --${fgName} sobre --${bgName} (variável não encontrada)`)
      continue
    }
    const ratio = contrastRatio(fg, bg)
    const ok = ratio >= minRatio
    if (!ok) allOk = false
    console.log(
      `${ok ? 'PASS' : 'FAIL'} - --${fgName} (${fg}) sobre --${bgName} (${bg}): ${ratio.toFixed(2)}:1 (mínimo ${minRatio}:1)`
    )
  }
  return allOk
}

const lightOk = runTheme('claro', lightVars)
const darkOk = runTheme('escuro', darkVars)

process.exit(lightOk && darkOk ? 0 : 1)
