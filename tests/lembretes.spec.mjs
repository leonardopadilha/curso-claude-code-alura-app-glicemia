// Testa: criar/ativar/desativar/excluir lembretes e o disparo da notificação no horário certo.
import { chromium } from 'playwright'

const BASE_URL = 'http://localhost:5173'
const results = []
function check(name, condition) { results.push({ name, ok: !!condition }) }

const browser = await chromium.launch()
const context = await browser.newContext()
const page = await context.newPage()

// Headless Chromium keeps the real Notification permission as "denied" regardless of
// context.grantPermissions, so we stub Notification entirely to test our scheduler's
// own logic (does it call `new Notification(...)` at the right time?) independent of
// the browser's own permission plumbing, which is outside our app's control.
await page.addInitScript(() => {
  window.__notifications = []
  const OriginalNotification = window.Notification
  function FakeNotification(title, options) {
    window.__notifications.push({ title, options })
    return new OriginalNotification(title, options)
  }
  FakeNotification.permission = 'granted'
  FakeNotification.requestPermission = () => Promise.resolve('granted')
  window.Notification = FakeNotification
})

// Fake clock so we can deterministically cross the reminder's scheduled minute
const target = new Date()
target.setHours(12, 33, 40, 0)
await page.clock.install({ time: target.getTime() })

await page.goto(BASE_URL)
await page.fill('input[placeholder="Nome da pessoa"]', 'Reminder Test')
await page.click('button:has-text("Criar perfil")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('a:has-text("+ Glicemia")')

await page.click('text=Configurações')
await page.waitForSelector('h1:has-text("Configurações")')
await page.click('text=Lembretes')
await page.waitForSelector('h1:has-text("Lembretes")')

await page.fill('input[placeholder="Ex.: Medir glicemia em jejum"]', 'Medir glicemia teste')
await page.fill('input[type="time"]', '12:34')
await page.click('button:has-text("Adicionar lembrete")')

await page.waitForSelector('text=Medir glicemia teste')
const bodyAfterAdd = await page.textContent('body')
check('reminder appears in list with time and "Todos os dias"', bodyAfterAdd.includes('12:34') && bodyAfterAdd.includes('Todos os dias'))

// Advance fake time past 12:34:00 so the (also faked) scheduler interval fires
await page.clock.fastForward('00:00:40')
await page.waitForTimeout(200)

const notificationsAfterFire = await page.evaluate(() => window.__notifications)
check(
  'a Notification was constructed once the scheduled time was reached',
  notificationsAfterFire.length > 0 && notificationsAfterFire[0].title.includes('Medir glicemia teste'),
)

// Disable the reminder, advance a full day, confirm no additional notification for it fires
await page.click('text=Ativo')
await page.waitForTimeout(200)
await page.clock.fastForward('24:00:00')
await page.waitForTimeout(200)
const notificationsAfterDisable = await page.evaluate(() => window.__notifications)
check('disabling the reminder stops further notifications', notificationsAfterDisable.length === notificationsAfterFire.length)

// Delete the reminder and confirm it's gone
await page.click('button:has-text("Excluir")')
await page.waitForTimeout(200)
const bodyAfterDelete = await page.textContent('body')
check('deleted reminder no longer listed', !bodyAfterDelete.includes('Medir glicemia teste'))

await browser.close()

let allOk = true
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'} - ${r.name}`)
  if (!r.ok) allOk = false
}
process.exit(allOk ? 0 : 1)
