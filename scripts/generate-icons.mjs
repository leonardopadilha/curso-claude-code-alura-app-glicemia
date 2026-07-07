// Gera os ícones do PWA (um "pingo de sangue" simples em CSS) usando o Chromium do
// Playwright como "renderizador de imagem", sem precisar de uma dependência de design/imagem.
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(__dirname, '..', 'public', 'icons')
fs.mkdirSync(outDir, { recursive: true })

function html(dropSizePercent) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><style>
  html, body { margin: 0; padding: 0; }
  body {
    width: 100vw;
    height: 100vh;
    background: #2563eb;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .drop {
    width: ${dropSizePercent}%;
    height: ${dropSizePercent}%;
    background: #ffffff;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
  }
</style></head>
<body><div class="drop"></div></body></html>`
}

const browser = await chromium.launch()
const page = await browser.newPage()

const targets = [
  { file: 'icon-192.png', size: 192, dropPercent: 55 },
  { file: 'icon-512.png', size: 512, dropPercent: 55 },
  { file: 'icon-512-maskable.png', size: 512, dropPercent: 38 },
  { file: 'apple-touch-icon.png', size: 180, dropPercent: 55 },
]

for (const target of targets) {
  await page.setViewportSize({ width: target.size, height: target.size })
  await page.setContent(html(target.dropPercent))
  await page.screenshot({ path: path.join(outDir, target.file) })
  console.log(`gerado: ${target.file}`)
}

await browser.close()
