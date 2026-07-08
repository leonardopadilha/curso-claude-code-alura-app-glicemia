// Testa: varre as telas principais do app com axe-core em busca de violações
// de acessibilidade (contraste, labels, aria, semântica, etc.).
// Requer `npm run dev` rodando em http://localhost:5173.
// Uso: node tests/acessibilidade.spec.mjs [filtro]
//   sem filtro       -> varre todas as telas
//   com filtro       -> varre só as telas cujo nome contém o filtro (ex: "graficos", "pin")
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'

const BASE_URL = 'http://localhost:5173'
const axeSource = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8')

function normalize(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

const filter = process.argv[2] ? normalize(process.argv[2]) : null
function matchesFilter(name) {
  return !filter || normalize(name).includes(filter)
}

const results = []
function check(name, condition) {
  results.push({ name, ok: !!condition })
}

async function scan(page, screenName) {
  await page.addScriptTag({ content: axeSource })
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run()
    return result.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.length,
    }))
  })

  for (const v of violations) {
    console.log(`  [${v.impact}] ${v.id} - ${v.help} (${v.nodes} elemento(s))`)
  }
  const blocking = violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
  check(`${screenName}: sem violações critical/serious`, blocking.length === 0)
}

const browser = await chromium.launch()
const page = await browser.newPage()

// Cria um perfil para poder navegar às telas internas.
await page.goto(BASE_URL)
if (matchesFilter('seleção de perfil')) {
  console.log('Tela: Seleção de perfil')
  await scan(page, 'seleção de perfil')
}

await page.fill('input[placeholder="Nome da pessoa"]', 'Acessibilidade')
await page.click('button:has-text("Criar perfil")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('h1')
const profileUrl = page.url()

const screens = [
  ['dashboard', profileUrl],
  ['nova glicemia', `${profileUrl}/nova-glicemia`],
  ['novo registro: insulina', `${profileUrl}/registro/insulina/novo`],
  ['histórico', `${profileUrl}/historico`],
  ['gráficos', `${profileUrl}/graficos`],
  ['configurações', `${profileUrl}/configuracoes`],
  ['configurações: faixas de referência', `${profileUrl}/configuracoes/faixas`],
  ['configurações: lembretes', `${profileUrl}/configuracoes/lembretes`],
  ['configurações: pin', `${profileUrl}/configuracoes/pin`],
  ['configurações: privacidade', `${profileUrl}/configuracoes/privacidade`],
].filter(([name]) => matchesFilter(name))

if (filter && screens.length === 0) {
  console.log(`Nenhuma tela encontrada para o filtro "${process.argv[2]}".`)
}

for (const [name, url] of screens) {
  await page.goto(url)
  await page.waitForLoadState('networkidle')
  console.log(`Tela: ${name}`)
  await scan(page, name)
}

await browser.close()

let allOk = true
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'} - ${r.name}`)
  if (!r.ok) allOk = false
}
process.exit(allOk ? 0 : 1)
