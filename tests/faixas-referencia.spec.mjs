// Testa: editar as faixas de referência por perfil e a reclassificação retroativa das leituras.
import { chromium } from 'playwright'

const BASE_URL = 'http://localhost:5173'
const results = []
function check(name, condition) { results.push({ name, ok: !!condition }) }

const browser = await chromium.launch()
const context = await browser.newContext()
const page = await context.newPage()

await page.goto(BASE_URL)
await page.fill('input[placeholder="Nome da pessoa"]', 'Carlos')
await page.click('button:has-text("Criar perfil")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('a:has-text("+ Glicemia")')

// Create a reading of 90, which is "Normal" under the default range (70-180)
await page.click('a:has-text("+ Glicemia")')
await page.fill('input[type="number"]', '90')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('text=90 mg/dL')
check('90 mg/dL classified as Normal by default', (await page.textContent('body')).includes('Normal'))

// Go to settings > faixas, tighten hypoThreshold to 95 (so 90 becomes hipo)
await page.click('text=Configurações')
await page.waitForSelector('h1:has-text("Configurações")')
await page.click('text=Faixas de referência da glicemia')
await page.waitForSelector('h1:has-text("Faixas de referência")')

const inputs = page.locator('input[type="number"]')
await inputs.nth(0).fill('95')
await inputs.nth(1).fill('180')
await page.click('button:has-text("Salvar")')
await page.waitForSelector('text=Faixas salvas.')
check('restore default button appears after customizing', await page.locator('button:has-text("Restaurar padrão")').isVisible())

// Go back to dashboard, confirm reading reclassified without editing it
await page.click('text=Painel')
await page.waitForSelector('text=90 mg/dL')
const bodyAfterCustomRange = await page.textContent('body')
check('90 mg/dL reclassified as Baixa after tightening hypo threshold', bodyAfterCustomRange.includes('Baixa'))

// Restore default and confirm it goes back to Normal
await page.click('text=Configurações')
await page.click('text=Faixas de referência da glicemia')
await page.waitForSelector('h1:has-text("Faixas de referência")')
await page.click('button:has-text("Restaurar padrão")')
await page.waitForSelector('text=Faixas padrão restauradas.')

await page.click('text=Painel')
await page.waitForSelector('text=90 mg/dL')
const bodyAfterRestore = await page.textContent('body')
check('90 mg/dL reclassified back to Normal after restoring default', bodyAfterRestore.includes('Normal'))

// Reload and confirm restored default persisted
await page.reload()
await page.waitForSelector('text=90 mg/dL')
const bodyAfterReload = await page.textContent('body')
check('default range persists after reload', bodyAfterReload.includes('Normal'))

await browser.close()

let allOk = true
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'} - ${r.name}`)
  if (!r.ok) allOk = false
}
process.exit(allOk ? 0 : 1)
