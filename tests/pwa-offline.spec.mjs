// Testa: service worker, manifest do PWA e o app funcionando offline (app shell + dados). Requer "npm run build" e "npm run preview" antes (porta 4173), não o "npm run dev".
import { chromium } from 'playwright'

const BASE_URL = 'http://localhost:4173'
const results = []
function check(name, condition) { results.push({ name, ok: !!condition }) }

const browser = await chromium.launch()
const context = await browser.newContext()
const page = await context.newPage()

await page.goto(BASE_URL)

// Service worker must register and become active on the production build
await page.waitForFunction(() => navigator.serviceWorker.getRegistration().then((r) => !!r?.active), { timeout: 15000 })
check('service worker registers and activates', true)

const manifestLink = await page.evaluate(() => document.querySelector('link[rel="manifest"]')?.href)
check('manifest link present in document', !!manifestLink)

const manifest = await page.evaluate(async (href) => (await fetch(href)).json(), manifestLink)
check('manifest has correct name', manifest.name === 'Acompanhamento de Glicemia')
check('manifest is standalone display', manifest.display === 'standalone')
check('manifest has a maskable icon', manifest.icons.some((icon) => icon.purpose === 'maskable'))
check('manifest has a 512x512 icon', manifest.icons.some((icon) => icon.sizes === '512x512'))

// Create a profile and a glucose reading while online, so we have something to verify after going offline
await page.fill('input[placeholder="Nome da pessoa"]', 'Offline Test')
await page.click('button:has-text("Criar perfil")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('a:has-text("+ Glicemia")')
await page.click('a:has-text("+ Glicemia")')
await page.fill('input[type="number"]', '110')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('text=110 mg/dL')

// Go offline and reload — the app shell must still load from the service worker cache,
// and IndexedDB (unaffected by the service worker) must still return the saved reading.
await context.setOffline(true)
await page.reload()
await page.waitForSelector('text=Offline Test', { timeout: 10000 })
const bodyOffline = await page.textContent('body')
check('app shell renders while offline', bodyOffline.includes('Offline Test'))

await page.goto(`${BASE_URL}/perfil/1`)
await page.waitForSelector('text=110 mg/dL', { timeout: 10000 })
check('previously saved data still readable while offline', (await page.textContent('body')).includes('110 mg/dL'))

// New glucose entry while offline must still work (IndexedDB is fully local, not network-dependent)
await page.click('a:has-text("+ Glicemia")')
await page.fill('input[type="number"]', '77')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('text=77 mg/dL', { timeout: 10000 })
check('creating a new entry works fully offline', (await page.textContent('body')).includes('77 mg/dL'))

await context.setOffline(false)
await browser.close()

let allOk = true
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'} - ${r.name}`)
  if (!r.ok) allOk = false
}
process.exit(allOk ? 0 : 1)
