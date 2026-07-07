// Testa: geração do relatório em PDF, incluindo tabelas por tipo de registro e acentuação em português.
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { PDFParse } = require('pdf-parse')

const BASE_URL = 'http://localhost:5173'
const results = []
function check(name, condition) { results.push({ name, ok: !!condition }) }

const browser = await chromium.launch()
const context = await browser.newContext()
const page = await context.newPage()

await page.goto(BASE_URL)
await page.fill('input[placeholder="Nome da pessoa"]', 'José Conceição')
await page.click('button:has-text("Criar perfil")')
await page.waitForURL(/\/perfil\/\d+$/)
await page.waitForSelector('a:has-text("+ Glicemia")')

// One glucose reading with a note containing Portuguese accents
await page.click('a:has-text("+ Glicemia")')
await page.fill('input[type="number"]', '95')
await page.fill('textarea', 'Sensação de tontura após a refeição, atenção à hipoglicemia')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)

// One entry of each other type
await page.click('a:has-text("+ Insulina")')
await page.fill('input[type="text"]', 'Regular')
await page.fill('input[type="number"]', '6')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)

await page.click('a:has-text("+ Medicamento")')
await page.fill('input[type="text"] >> nth=0', 'Metformina')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)

await page.click('a:has-text("+ Refeição")')
await page.fill('input[type="text"]', 'Pão com manteiga')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)

await page.click('a:has-text("+ Atividade")')
await page.fill('input[type="text"]', 'Caminhada à tarde')
await page.click('button:has-text("Registrar")')
await page.waitForURL(/\/perfil\/\d+$/)

// Go to Relatório and generate the PDF
await page.click('text=Relatório')
await page.waitForSelector('h1:has-text("Relatório")')

const [download] = await Promise.all([
  page.waitForEvent('download'),
  page.click('button:has-text("Gerar PDF")'),
])

const savePath = path.join(process.cwd(), 'tests', 'tmp-relatorio.pdf')
await download.saveAs(savePath)
const stat = fs.statSync(savePath)
check('PDF file was downloaded and is non-empty', stat.size > 1000)

const pdfBuffer = fs.readFileSync(savePath)
const parser = new PDFParse({ data: pdfBuffer })
const parsed = await parser.getText()
const text = parsed.text
await parser.destroy()

check('PDF contains profile name', text.includes('José Conceição'))
check('PDF contains privacy disclaimer', text.includes('armazenados localmente'))
check('PDF contains glucose reading value', text.includes('95'))
check('PDF contains accented note text intact', text.includes('Sensação de tontura') && text.includes('hipoglicemia'))
check('PDF contains insulina entry', text.includes('Regular'))
check('PDF contains medicamento entry', text.includes('Metformina'))
check('PDF contains refeição entry with accent', text.includes('Pão com manteiga'))
check('PDF contains atividade entry with accent', text.includes('Caminhada à tarde'))

fs.unlinkSync(savePath)
await browser.close()

let allOk = true
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'} - ${r.name}`)
  if (!r.ok) allOk = false
}
process.exit(allOk ? 0 : 1)
