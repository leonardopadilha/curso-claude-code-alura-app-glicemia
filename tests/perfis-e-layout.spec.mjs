// Testa: criar perfil, layout responsivo (barra inferior no celular / barra lateral no desktop) e persistência local após recarregar.
import { chromium } from 'playwright'

const BASE_URL = 'http://localhost:5173'
const results = []

function check(name, condition) {
  results.push({ name, ok: !!condition })
}

const browser = await chromium.launch()
const context = await browser.newContext()

// 1. Phone width: bottom nav visible, sidebar not visible
const phonePage = await context.newPage()
await phonePage.setViewportSize({ width: 375, height: 700 })
await phonePage.goto(BASE_URL)
await phonePage.fill('input[placeholder="Nome da pessoa"]', 'Maria')
await phonePage.click('button:has-text("Criar perfil")')
await phonePage.waitForURL(/\/perfil\/\d+$/)
await phonePage.waitForSelector('h1:has-text("Maria")')
check('phone: dashboard shows profile name', (await phonePage.textContent('h1'))?.includes('Maria'))
check('phone: bottom nav visible', await phonePage.locator('nav >> text=Histórico').isVisible())
const sidebarCountPhone = await phonePage.locator('[class*="sidebar"]').count()
check('phone: no sidebar element rendered', sidebarCountPhone === 0)

// navigate via bottom nav to Gráficos
await phonePage.click('nav >> text=Gráficos')
await phonePage.waitForSelector('h1:has-text("Gráficos")')
check('phone: nav link navigates to Gráficos stub', true)

const profileUrl = phonePage.url().replace(/\/graficos$/, '')
await phonePage.close()

// 2. Desktop width: sidebar visible, no bottom tab bar (same context = same stored profile)
const desktopPage = await context.newPage()
await desktopPage.setViewportSize({ width: 1280, height: 800 })
await desktopPage.goto(profileUrl)
await desktopPage.waitForSelector('h1:has-text("Maria")')
check('desktop: dashboard loads with sidebar', await desktopPage.locator('[class*="sidebar"]').isVisible())
const bottomNavVisible = await desktopPage.locator('[class*="bottomNav"]').count()
check('desktop: bottom nav absent', bottomNavVisible === 0)
await desktopPage.close()

// 3. Persistence after reload/new page in same context (same IndexedDB)
const reloadPage = await context.newPage()
await reloadPage.goto(BASE_URL)
await reloadPage.waitForSelector('text=Maria')
const profileCardText = await reloadPage.textContent('body')
check('reload: profile "Maria" persisted in picker', profileCardText.includes('Maria'))
await reloadPage.close()

await browser.close()

let allOk = true
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'} - ${r.name}`)
  if (!r.ok) allOk = false
}
process.exit(allOk ? 0 : 1)
