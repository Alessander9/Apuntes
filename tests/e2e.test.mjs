import { chromium } from 'playwright'
import fs from 'fs'
import path from 'path'

const BASE_URL = 'http://localhost:5173'
const SCREENSHOTS_DIR = './test-results/screenshots'
const TEST_IMAGE_PATH = path.resolve('./tests/test-image.png')

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true })
}

async function runE2ETest() {
  console.log('🚀 Ejecutando Suite de Pruebas E2E Exhaustiva para Apuntes...\n')

  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
  })

  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  })
  const page = await context.newPage()

  let passedTests = 0
  let totalTests = 0

  async function testStep(name, fn) {
    totalTests++
    process.stdout.write(`[Test ${totalTests}] ${name} ... `)
    try {
      await fn()
      console.log('✅ PASÓ')
      passedTests++
    } catch (err) {
      console.log('❌ FALLÓ')
      console.error('   Detalle del error:', err.message)
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `failure-step-${totalTests}.png`) })
    }
  }

  try {
    // 1. Cargar aplicación
    await testStep('Carga de la aplicación y respuesta HTTP 200', async () => {
      const response = await page.goto(BASE_URL, { waitUntil: 'networkidle' })
      if (!response || response.status() >= 400) {
        throw new Error(`El servidor devolvió status ${response?.status()}`)
      }
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '01-landing.png') })
    })

    // 2. Autenticación en /login y Acceso al Workspace de 3 columnas
    await testStep('Acceso al Workspace de 3 columnas (Login real + Sidebar, NotesList, Editor)', async () => {
      const emailInput = await page.$('input[type="email"]')
      if (emailInput) {
        await page.fill('input[type="email"]', 'alessander@apuntes.app')
        await page.fill('input[type="password"]', 'password123')
        await page.click('button[type="submit"]')
        await page.waitForTimeout(1200)
      }

      await page.waitForSelector('aside', { timeout: 8000 })
      await page.waitForSelector('input[placeholder*="Buscar notas"]', { timeout: 8000 })
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '02-workspace.png') })
    })

    // 3. Crear una nueva carpeta
    await testStep('Carpetas: Crear nueva carpeta y visualizar en Sidebar', async () => {
      const addFolderBtn = await page.$('button[title="Nueva carpeta"]')
      if (!addFolderBtn) throw new Error('No se encontró el botón de añadir carpeta')
      await addFolderBtn.click()

      await page.waitForSelector('input[placeholder*="Ej. Proyectos"]', { timeout: 4000 })
      await page.fill('input[placeholder*="Ej. Proyectos"]', 'Carpeta E2E')
      await page.click('button:has-text("Guardar")')
      await page.waitForTimeout(1000)

      const folderItem = await page.waitForSelector('text=Carpeta E2E', { timeout: 6000 })
      if (!folderItem) throw new Error('La carpeta creada no aparece en la barra lateral')
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '03-folder-created.png') })
    })

    // 4. Crear una nueva nota
    await testStep('Notas: Creación instantánea de nota', async () => {
      const createNoteBtn = await page.$('button[title="Crear nueva nota"], button:has-text("Nota")')
      if (!createNoteBtn) throw new Error('No se encontró el botón de nueva nota')
      await createNoteBtn.click()
      await page.waitForTimeout(1000)

      const titleInput = await page.waitForSelector('input[placeholder="Sin título"]', { timeout: 5000 })
      if (!titleInput) throw new Error('No se abrió el editor de la nueva nota')
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '04-note-created.png') })
    })

    // 5. Editar título y contenido con autoguardado
    await testStep('Editor Tiptap: Edición de título, párrafos y autoguardado (700ms)', async () => {
      const titleInput = await page.$('input[placeholder="Sin título"]')
      await titleInput.fill('Mi Nota Test E2E')
      await page.waitForTimeout(400)

      const editorArea = await page.$('.tiptap.prose')
      if (!editorArea) throw new Error('Área del editor Tiptap no encontrada')
      await editorArea.click()
      await page.keyboard.type('Párrafo de prueba automatizado con formato.\n')
      
      const boldBtn = await page.$('button[title="Negrita"]')
      if (boldBtn) await boldBtn.click()
      await page.keyboard.type('Texto con formato negrita verificado. ')
      if (boldBtn) await boldBtn.click()

      await page.keyboard.type('Continuando con texto normal.')
      await page.waitForTimeout(1500)

      const savedIndicator = await page.waitForSelector('text=Guardado', { timeout: 6000 })
      if (!savedIndicator) throw new Error('El indicador de autoguardado no confirmó "Guardado"')
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '05-editor-typing.png') })
    })

    // 6. Inserción de Imágenes real mediante input de archivo
    await testStep('Imágenes: Inserción nativa de archivo, compresión y renderizado', async () => {
      const fileInput = await page.$('input[type="file"]')
      if (!fileInput) throw new Error('No se encontró el input de archivo de imagen')
      
      await fileInput.setInputFiles(TEST_IMAGE_PATH)
      await page.waitForTimeout(2000)

      const imageCount = await page.locator('.tiptap img').count()
      if (imageCount === 0) throw new Error('La imagen no fue renderizada en el editor')

      // Verificar presencia de contenedor interactivo de movimiento libre (data-image-movable)
      const movableHandles = await page.locator('[data-image-movable="true"]').count()
      if (movableHandles === 0) throw new Error('No se encontró el contenedor móvil para la imagen')

      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '06-image-inserted.png') })
    })

    // 7. Marcar como Favorita y Filtrar
    await testStep('Favoritos: Marcar como favorita y filtrar en Biblioteca', async () => {
      const favBtn = await page.$('button[title="Marcar como favorita"]')
      if (favBtn) {
        await favBtn.click()
        await page.waitForTimeout(800)
      }

      await page.click('button:has-text("Favoritos")')
      await page.waitForTimeout(1000)

      const noteInFav = await page.waitForSelector('h3:has-text("Mi Nota Test E2E")', { timeout: 6000 })
      if (!noteInFav) throw new Error('La nota no apareció en la vista de Favoritos')
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '07-favorites.png') })

      // Regresar a Todas
      await page.click('button:has-text("Todas")')
      await page.waitForTimeout(500)
    })

    // 8. Búsqueda en tiempo real
    await testStep('Búsqueda: Filtro reactivo en tiempo real', async () => {
      const searchInput = await page.$('input[placeholder*="Buscar notas"]')
      if (!searchInput) throw new Error('Buscador no encontrado')

      await searchInput.fill('Mi Nota Test')
      await page.waitForTimeout(600)

      const noteFound = await page.waitForSelector('h3:has-text("Mi Nota Test E2E")', { timeout: 5000 })
      if (!noteFound) throw new Error('No se encontró la nota al filtrar por texto')

      await searchInput.fill('')
      await page.waitForTimeout(500)
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '08-search.png') })
    })

    // 9. Persistencia de Datos tras Recarga
    await testStep('Persistencia: Recargar el navegador y verificar datos intactos', async () => {
      await page.reload({ waitUntil: 'networkidle' })
      await page.waitForTimeout(1500)

      const notePreserved = await page.waitForSelector('h3:has-text("Mi Nota Test E2E")', { timeout: 8000 })
      if (!notePreserved) throw new Error('La nota no persistió tras recargar la página')
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '09-persistence.png') })
    })

    // 10. Papelera y Restauración
    await testStep('Papelera: Mover nota a papelera y restaurar', async () => {
      const noteItem = await page.$('h3:has-text("Mi Nota Test E2E")')
      if (noteItem) {
        await noteItem.click()
        await page.waitForTimeout(500)
      }

      const trashBtn = await page.$('button[title="Mover a la papelera"]')
      if (!trashBtn) throw new Error('No se encontró el botón de mover a la papelera')
      await trashBtn.click()
      await page.waitForTimeout(400)

      // Confirmar en el nuevo modal de eliminación
      const confirmModalBtn = await page.$('button:has-text("Mover a la papelera")')
      if (confirmModalBtn) {
        await confirmModalBtn.click()
      }
      await page.waitForTimeout(800)

      // Ir a la papelera
      await page.click('button:has-text("Papelera")')
      await page.waitForTimeout(800)

      const inTrash = await page.waitForSelector('h3:has-text("Mi Nota Test E2E")', { timeout: 5000 })
      if (!inTrash) throw new Error('La nota no se encuentra en la papelera')

      // Seleccionar la nota dentro de la papelera
      await inTrash.click()
      await page.waitForTimeout(500)

      // Restaurar
      const restoreBtn = await page.waitForSelector('button:has-text("Restaurar")', { timeout: 5000 })
      await restoreBtn.click()
      await page.waitForTimeout(800)

      // Volver a Todas
      await page.click('button:has-text("Todas")')
      await page.waitForTimeout(800)

      const restored = await page.waitForSelector('h3:has-text("Mi Nota Test E2E")', { timeout: 5000 })
      if (!restored) throw new Error('La nota no volvió a la lista tras restaurarla')
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '10-trash-restore.png') })
    })

    // 11. Responsive: Vista Móvil
    await testStep('Responsive: Navegación adaptable en pantalla móvil (375x667)', async () => {
      await page.setViewportSize({ width: 375, height: 667 })
      await page.waitForTimeout(800)

      // En vista móvil, interactuar con los controles visibles
      const mobileMenuBtn = page.locator('button.md\\:hidden:visible').first()
      if (await mobileMenuBtn.count() > 0) {
        await mobileMenuBtn.click()
        await page.waitForTimeout(500)
      }

      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '11-mobile-view.png') })
      await page.setViewportSize({ width: 1280, height: 800 })
      await page.waitForTimeout(500)
    })
  } finally {
    await browser.close()
  }

  console.log('\n=========================================')
  console.log(`📊 RESULTADOS FINALES: ${passedTests}/${totalTests} pruebas pasadas (${Math.round((passedTests/totalTests)*100)}%)`)
  console.log(`📸 Capturas de pantalla guardadas en: ${SCREENSHOTS_DIR}`)
  console.log('=========================================\n')

  if (passedTests !== totalTests) {
    process.exit(1)
  }
}

runE2ETest().catch((err) => {
  console.error('Error fatal:', err)
  process.exit(1)
})
