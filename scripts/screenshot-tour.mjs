import { chromium } from 'playwright'

const BASE_URL = 'http://localhost:5173'
const browser = await chromium.launch()
const context = await browser.newContext()
const page = await context.newPage()

await page.setViewportSize({ width: 390, height: 844 })
await page.goto(BASE_URL)
await page.fill('input[placeholder="Nome da pessoa"]', 'Maria')
await page.click('button:has-text("Criar perfil")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('a:has-text("+ Glicemia")')

await page.click('a:has-text("+ Glicemia")')
await page.fill('input[type="number"]', '95')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('text=95 mg/dL')

// seed a few more readings for the chart
await page.evaluate(async () => {
  const req = indexedDB.open('glicemia-app')
  await new Promise((resolve) => { req.onsuccess = resolve })
  const dbHandle = req.result
  const now = Date.now()
  const values = [65, 90, 150, 200, 110]
  await Promise.all(values.map((value, i) => new Promise((resolve, reject) => {
    const tx = dbHandle.transaction('glucoseReadings', 'readwrite')
    tx.objectStore('glucoseReadings').add({ profileId: 1, timestampMs: now - (values.length - i) * 3600000, value, context: null, note: null, createdAt: now })
    tx.oncomplete = resolve
    tx.onerror = reject
  })))
})

await page.reload()
await page.waitForSelector('a:has-text("+ Glicemia")')
await page.screenshot({ path: 'scripts/shot-dashboard-mobile.png' })

await page.click('text=Gráficos')
await page.waitForSelector('[data-testid="glucose-chart"] svg')
await page.waitForTimeout(300)
await page.screenshot({ path: 'scripts/shot-charts-mobile.png' })

await page.click('text=Histórico')
await page.waitForSelector('h1:has-text("Histórico")')
await page.screenshot({ path: 'scripts/shot-history-mobile.png' })

await page.setViewportSize({ width: 1280, height: 800 })
await page.click('text=Painel')
await page.waitForSelector('a:has-text("+ Glicemia")')
await page.screenshot({ path: 'scripts/shot-dashboard-desktop.png' })

await browser.close()
console.log('screenshots saved')
