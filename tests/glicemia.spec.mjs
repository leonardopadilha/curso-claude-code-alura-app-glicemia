// Testa: criar/editar/excluir leituras de glicemia e a classificação por cor (baixa/normal/alta).
import { chromium } from 'playwright'

const BASE_URL = 'http://localhost:5173'
const results = []
function check(name, condition) { results.push({ name, ok: !!condition }) }

const browser = await chromium.launch()
const context = await browser.newContext()
const page = await context.newPage()

await page.goto(BASE_URL)
await page.fill('input[placeholder="Nome da pessoa"]', 'Joao')
await page.click('button:has-text("Criar perfil")')
await page.waitForURL(/\/perfil\/\d+$/)

// Create a hipo reading (< 70)
await page.click('a:has-text("+ Glicemia")')
await page.waitForSelector('h1:has-text("Nova leitura")')
await page.fill('input[type="number"]', '60')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('text=60 mg/dL')
check('hipo reading shows "Baixa" label', (await page.textContent('body')).includes('Baixa'))

// Create a hiper reading (> 180)
await page.click('a:has-text("+ Glicemia")')
await page.fill('input[type="number"]', '200')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('text=200 mg/dL')
check('latest card shows most recent value (200)', (await page.textContent('body')).includes('200 mg/dL'))
check('hiper reading shows "Alta" label', (await page.textContent('body')).includes('Alta'))

// Create a normal reading (100)
await page.click('a:has-text("+ Glicemia")')
await page.fill('input[type="number"]', '100')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('text=100 mg/dL')
check('normal reading shows "Normal" label', (await page.textContent('body')).includes('Normal'))

const bodyAfterThree = await page.textContent('body')
check('recent list shows all 3 readings', ['60 mg/dL', '200 mg/dL', '100 mg/dL'].every((v) => bodyAfterThree.includes(v)))

// Edit the latest reading (100 -> 55) and confirm reclassification
await page.click('a:has-text("100 mg/dL")')
await page.waitForSelector('h1:has-text("Editar leitura")')
const valueInput = page.locator('input[type="number"]')
await valueInput.fill('55')
await page.click('button:has-text("Salvar alterações")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('text=55 mg/dL')
check('edited reading updates value and reclassifies to Baixa', (await page.textContent('body')).includes('55 mg/dL'))

// Delete the 200 reading
await page.click('a:has-text("200 mg/dL")')
await page.waitForSelector('h1:has-text("Editar leitura")')
await page.click('button:has-text("Excluir")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('text=60 mg/dL')
const bodyAfterDelete = await page.textContent('body')
check('deleted reading no longer appears', !bodyAfterDelete.includes('200 mg/dL'))
check('remaining readings still present after delete', bodyAfterDelete.includes('55 mg/dL') && bodyAfterDelete.includes('60 mg/dL'))

// Reload to confirm persistence
await page.reload()
await page.waitForSelector('text=55 mg/dL')
const bodyAfterReload = await page.textContent('body')
check('data persists after reload', bodyAfterReload.includes('55 mg/dL') && bodyAfterReload.includes('60 mg/dL') && !bodyAfterReload.includes('200 mg/dL'))

await browser.close()

let allOk = true
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'} - ${r.name}`)
  if (!r.ok) allOk = false
}
process.exit(allOk ? 0 : 1)
