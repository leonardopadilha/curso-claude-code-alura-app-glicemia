// Testa: PIN de acesso por perfil (ativar, PIN errado/certo) e a exclusão de dados (perfil único e tudo).
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE_URL = 'http://localhost:5173'
const results = []
function check(name, condition) { results.push({ name, ok: !!condition }) }

const browser = await chromium.launch()
const context = await browser.newContext()
const page = await context.newPage()

await page.goto(BASE_URL)
await page.fill('input[placeholder="Nome da pessoa"]', 'Segura')
await page.click('button:has-text("Criar perfil")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('a:has-text("+ Glicemia")')

// Set a PIN
await page.click('text=Configurações')
await page.waitForSelector('h1:has-text("Configurações")')
await page.click('text=PIN de acesso')
await page.waitForSelector('h1:has-text("PIN de acesso")')

const pinInputs = page.locator('input[type="password"]')
await pinInputs.nth(0).fill('1234')
await pinInputs.nth(1).fill('1234')
await page.click('button:has-text("Ativar PIN")')
await page.waitForSelector('text=PIN ativo neste perfil.')
check('PIN activation confirmed in settings', true)

// Go back to profile picker, opening the profile should now prompt for PIN
await page.goto(BASE_URL)
await page.waitForSelector('text=Segura')
await page.click('text=Segura')
await page.waitForSelector('h1:has-text("PIN de Segura")')
check('PIN prompt appears when opening a protected profile', true)

// Wrong PIN is rejected
await page.fill('input[type="password"]', '0000')
await page.click('button:has-text("Entrar")')
await page.waitForSelector('text=PIN incorreto.')
check('wrong PIN is rejected with an error message', true)
check('wrong PIN does not navigate into the profile', page.url() === BASE_URL + '/' || new URL(page.url()).pathname === '/')

// Correct PIN grants access
await page.fill('input[type="password"]', '1234')
await page.click('button:has-text("Entrar")')
await page.waitForURL(/\/perfil\/\d+$/)
check('correct PIN grants access to the profile', true)

// Privacy page: remove this profile's data
await page.click('text=Configurações')
await page.click('text=Privacidade e dados')
await page.waitForSelector('h1:has-text("Privacidade e dados")')
const bodyPrivacy = await page.textContent('body')
check('privacy notice explains local-only storage', bodyPrivacy.includes('somente neste dispositivo'))
check('privacy notice is honest about PIN not being encryption', bodyPrivacy.includes('não é uma criptografia'))

await page.click('button:has-text("Excluir este perfil")')
await page.waitForSelector('text=Sim, excluir este perfil')
await page.click('text=Sim, excluir este perfil')
await page.waitForURL(BASE_URL + '/')
await page.waitForTimeout(300)
const bodyAfterProfileDelete = await page.textContent('body')
check('deleted profile no longer appears in profile picker', !bodyAfterProfileDelete.includes('Segura'))

// Create two fresh profiles, then wipe everything
await page.fill('input[placeholder="Nome da pessoa"]', 'Perfil A')
await page.click('button:has-text("Criar perfil")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.goto(BASE_URL)
await page.fill('input[placeholder="Nome da pessoa"]', 'Perfil B')
await page.click('button:has-text("Criar perfil")')
await page.waitForURL(/\/perfil\/\d+$/)

await page.click('text=Configurações')
await page.click('text=Privacidade e dados')
await page.waitForSelector('h1:has-text("Privacidade e dados")')
await page.click('button:has-text("Apagar tudo")')
await page.waitForSelector('text=Sim, apagar tudo')
await page.click('text=Sim, apagar tudo')
await page.waitForURL(BASE_URL + '/')
await page.waitForTimeout(300)
const bodyAfterWipeAll = await page.textContent('body')
check('wiping everything removes all profiles', !bodyAfterWipeAll.includes('Perfil A') && !bodyAfterWipeAll.includes('Perfil B'))

await browser.close()

// No analytics/tracking packages present
const packageJson = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf-8'))
const allDeps = Object.keys({ ...packageJson.dependencies, ...packageJson.devDependencies })
const analyticsPattern = /analytics|gtag|google-analytics|mixpanel|amplitude|segment|sentry|posthog|hotjar/i
check('no analytics/tracking packages in package.json', !allDeps.some((dep) => analyticsPattern.test(dep)))

let allOk = true
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'} - ${r.name}`)
  if (!r.ok) allOk = false
}
process.exit(allOk ? 0 : 1)
