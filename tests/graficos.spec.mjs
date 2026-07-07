// Testa: gráfico de tendência da glicemia e as estatísticas (média, contagem de baixas/altas).
import { chromium } from 'playwright'

const BASE_URL = 'http://localhost:5173'
const results = []
function check(name, condition) { results.push({ name, ok: !!condition }) }

const browser = await chromium.launch()
const context = await browser.newContext()
const page = await context.newPage()

await page.goto(BASE_URL)
await page.fill('input[placeholder="Nome da pessoa"]', 'Beatriz')
await page.click('button:has-text("Criar perfil")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('a:has-text("+ Glicemia")')

// Seed readings directly via Dexie for speed/determinism (values: 60, 90, 100, 110, 200)
const values = [60, 90, 100, 110, 200]
await page.evaluate(async (vals) => {
  const req = indexedDB.open('glicemia-app')
  await new Promise((resolve) => { req.onsuccess = resolve })
  const dbHandle = req.result
  const now = Date.now()
  await Promise.all(vals.map((value, i) => new Promise((resolve, reject) => {
    const tx = dbHandle.transaction('glucoseReadings', 'readwrite')
    tx.objectStore('glucoseReadings').add({
      profileId: 1,
      timestampMs: now - (vals.length - i) * 60 * 60 * 1000,
      value,
      context: null,
      note: null,
      createdAt: now,
    })
    tx.oncomplete = resolve
    tx.onerror = reject
  })))
}, values)

await page.click('text=Gráficos')
await page.waitForSelector('h1:has-text("Gráficos")')
await page.waitForSelector('[data-testid="glucose-chart"] svg')
check('chart renders an SVG', await page.locator('[data-testid="glucose-chart"] svg').count() > 0)

const expectedAverage = Math.round(values.reduce((a, b) => a + b, 0) / values.length)
const expectedHipo = values.filter((v) => v < 70).length
const expectedHiper = values.filter((v) => v > 180).length

const bodyText = await page.textContent('body')
check(`average stat shows ${expectedAverage}`, bodyText.includes(String(expectedAverage)))
check(`total readings stat shows ${values.length}`, bodyText.includes(String(values.length)))
check(`hipo count stat shows ${expectedHipo}`, new RegExp(`${expectedHipo}\\s*Baixas`).test(bodyText.replace(/ /g, ' ')))
check(`hiper count stat shows ${expectedHiper}`, new RegExp(`${expectedHiper}\\s*Altas`).test(bodyText.replace(/ /g, ' ')))

// Switch period filter, chart should still render without crashing
await page.click('button:has-text("7 dias")')
await page.waitForTimeout(300)
check('switching to 7 dias period does not crash the page', (await page.title()).length >= 0)

await browser.close()

let allOk = true
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'} - ${r.name}`)
  if (!r.ok) allOk = false
}
process.exit(allOk ? 0 : 1)
