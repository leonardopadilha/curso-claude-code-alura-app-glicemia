// Testa: registro de insulina/medicamento/refeição/atividade e o histórico combinado (filtro, editar, excluir).
import { chromium } from 'playwright'

const BASE_URL = 'http://localhost:5173'
const results = []
function check(name, condition) { results.push({ name, ok: !!condition }) }

const browser = await chromium.launch()
const context = await browser.newContext()
const page = await context.newPage()

await page.goto(BASE_URL)
await page.fill('input[placeholder="Nome da pessoa"]', 'Ana')
await page.click('button:has-text("Criar perfil")')
await page.waitForURL(/\/perfil\/\d+$/)

// Quick-add buttons present for all types
await page.waitForSelector('a:has-text("+ Glicemia")')
const dashboardBody = await page.textContent('body')
check('dashboard shows quick-add for Insulina', dashboardBody.includes('Insulina'))
check('dashboard shows quick-add for Medicamento', dashboardBody.includes('Medicamento'))
check('dashboard shows quick-add for Refeição', dashboardBody.includes('Refeição'))
check('dashboard shows quick-add for Atividade', dashboardBody.includes('Atividade'))

// Create insulina
await page.click('a:has-text("+ Insulina")')
await page.waitForSelector('h1:has-text("Novo registro: Insulina")')
await page.fill('input[type="text"]', 'Rápida')
await page.fill('input[type="number"]', '4')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)

// Create medicamento
await page.click('a:has-text("+ Medicamento")')
await page.waitForSelector('h1:has-text("Novo registro: Medicamento")')
await page.fill('input[type="text"] >> nth=0', 'Metformina')
await page.fill('input[type="text"] >> nth=1', '500mg')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)

// Create refeicao
await page.click('a:has-text("+ Refeição")')
await page.waitForSelector('h1:has-text("Novo registro: Refeição")')
await page.fill('input[type="text"]', 'Arroz e feijão')
await page.fill('input[type="number"]', '60')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)

// Create atividade
await page.click('a:has-text("+ Atividade")')
await page.waitForSelector('h1:has-text("Novo registro: Atividade")')
await page.selectOption('select', 'atividade')
await page.fill('input[type="text"]', 'Caminhada')
await page.fill('input[type="number"]', '30')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)

// Go to Histórico, check combined timeline
await page.click('text=Histórico')
await page.waitForSelector('h1:has-text("Histórico")')
const historyBody = await page.textContent('body')
check('history shows insulina entry', historyBody.includes('4U Rápida'))
check('history shows medicamento entry', historyBody.includes('Metformina'))
check('history shows refeicao entry', historyBody.includes('Arroz e feijão'))
check('history shows atividade entry', historyBody.includes('Caminhada'))

// Filter by Insulina only
await page.click('button:has-text("Insulina")')
const filteredBody = await page.textContent('body')
check('filter by insulina hides other types', filteredBody.includes('Rápida') && !filteredBody.includes('Metformina') && !filteredBody.includes('Caminhada'))

// Back to Tudo, edit the medicamento entry
await page.click('button:has-text("Tudo")')
await page.click('a:has-text("Metformina")')
await page.waitForSelector('h1:has-text("Editar medicamento")')
await page.fill('input[type="text"] >> nth=0', 'Metformina XR')
await page.click('button:has-text("Salvar alterações")')
await page.waitForURL(/\/historico$/)
await page.waitForSelector('text=Metformina XR')
check('edited medicamento reflects new name in history', (await page.textContent('body')).includes('Metformina XR'))

// Delete the refeicao entry
await page.click('a:has-text("Arroz e feijão")')
await page.waitForSelector('h1:has-text("Editar refeição")')
await page.click('button:has-text("Excluir")')
await page.waitForURL(/\/historico$/)
await page.waitForSelector('text=Metformina XR')
const bodyAfterDelete = await page.textContent('body')
check('deleted refeicao entry no longer in history', !bodyAfterDelete.includes('Arroz e feijão'))
check('other entries remain after delete', bodyAfterDelete.includes('Caminhada') && bodyAfterDelete.includes('Metformina XR') && bodyAfterDelete.includes('Rápida'))

await browser.close()

let allOk = true
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'} - ${r.name}`)
  if (!r.ok) allOk = false
}
process.exit(allOk ? 0 : 1)
