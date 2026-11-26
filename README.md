# Apuntes 📝

> Aplicación de notas ultrarrápida, offline-first y colaborativa con motor de cálculo financiero inteligente y diseño adaptativo en 4 paletas temáticas.

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)](https://apuntes-three.vercel.app)
[![React 19](https://img.shields.io/badge/React-19.0-61dafb.svg?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6.svg?logo=typescript)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6.x-646cff.svg?logo=vite)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38b2ac.svg?logo=tailwind-css)](https://tailwindcss.com)
[![PWA Ready](https://img.shields.io/badge/PWA-v2.0-ff69b4.svg)](https://apuntes-three.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Deploy](https://img.shields.io/badge/Deploy-Vercel-black.svg?logo=vercel)](https://apuntes-three.vercel.app)

**Demo en vivo:** [https://apuntes-three.vercel.app](https://apuntes-three.vercel.app)

---

## 📑 Tabla de Contenidos

- [¿Qué es Apuntes?](#-qué-es-apuntes)
- [Demostración Visual](#-demostración-visual)
- [Características Principales](#-características-principales)
- [Arquitectura de Software](#-arquitectura-de-software)
- [Ingeniería de IA y Agentes (2027)](#-ingeniería-de-ia-y-agentes-2027)
- [Inicio Rápido](#-inicio-rápido)
- [Variables de Entorno](#-variables-de-entorno)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Pruebas y Calidad de Código](#-pruebas-y-calidad-de-código)
- [Documentación Complementaria](#-documentación-complementaria)
- [Licencia y Contacto](#-licencia-y-contacto)

---

## 💡 ¿Qué es Apuntes?

**Apuntes** resuelve el problema de la lentitud y sobrecarga en las aplicaciones de notas modernas. Diseñada con la agilidad de *Simplenote* y la riqueza visual de *Apple Notes* y *Notion*, combina una **fuente de verdad en memoria con 0 ms de latencia**, soporte offline total como **PWA instalable**, sincronización opcional con **PostgreSQL/Supabase**, y un **motor de cálculo matemático y financiero local** que suma y resta automáticamente tus presupuestos mientras escribes.

---

## 🖼️ Demostración Visual

| Vista Tablero Kanban | Vista Galería de Tarjetas |
|:---:|:---:|
| Flujo de notas agrupadas y arrastrables | Vista rica con portadas, GIFs y miniaturas |

| Editor Zen y Fórmulas | Selector de 4 Paletas Temáticas |
|:---:|:---:|
| Modo sin distracciones y cálculo en vivo | Midnight Navy, Obsidian OLED, Warm Sepia y Paper Light |

---

## ✨ Características Principales

### 1. 🧮 Motor de Cálculo Matemático y Finanzas en Vivo
- **Evaluación matemática instantánea:** Escribe `5+5=` y la app completará automáticamente `10`.
- **Detección inteligente de ingresos y egresos:**
  ```text
  mensualidad de consultoria 1200
  pago de servidor web 150
  compra de teclado 85
  ```
- **Balance dinámico y gráficos interactivos:** Barra inferior contextual con desglose de *Total Ingresos*, *Total Egresos*, *Saldo Neto* y gráficos interactivos (Donut / Barras) mediante Recharts.
- **Privacidad absoluta (Zero-Leak):** El análisis se realiza 100% en el cliente mediante un tokenizer y parser determinista con caché LRU. Cero datos bancarios enviados a servidores externos.

### 2. 🎨 4 Paletas Visuales y Tokens Semánticos ("El Tema")
- **Midnight Navy:** El azul nocturno elegante por defecto.
- **Obsidian OLED:** Negro puro (`#000000`) para pantallas OLED y contraste de alta visibilidad.
- **Warm Sepia (Editorial):** Fondo crema cálido inspirado en iA Writer para largas sesiones de redacción.
- **Paper Clean Light:** Blanco minimalista y nítido.
- **Tipografías configurables por nota:** Inter (Sans), Merriweather (Serif) y JetBrains Mono (Monoespaciada).

### 3. 🗂️ Vistas Alternativas y Drag & Drop
- **Conmutador de vistas:** Alterna instantáneamente entre **Lista**, **Tarjetas / Galería (Masonry)**, **Tablero Kanban** y **Vista Compacta**.
- **Arrastre nativo:** Mueve notas directamente arrastrándolas hacia cualquier carpeta de la barra lateral, o reordena carpetas entre sí.
- **Sidebar regulable:** Ajusta el ancho de la barra lateral arrastrando su divisor vertical (180px - 480px) con persistencia en localStorage.

### 4. ✍️ Editor Enriquecido TipTap y Productividad
- **Bloques destacados (Callouts):** Cajas de aviso con iconos y estilos configurables (💡 Info, ⚠️ Alerta, ✅ Éxito, 📌 Nota).
- **Listas desplegables (Toggles):** Oculta o despliega secciones extensas para mantener el documento limpio.
- **Imágenes avanzadas y GIFs:** Inserción desde portapapeles (`Ctrl+V`), URLs o integración con GIPHY; redimensionamiento con esquinas interactivas, modo en fila y visor Lightbox a pantalla completa.
- **Modo Enfoque (Zen):** Atajo `F11` o `Ctrl+Shift+F` para ocultar paneles y centrarse en la escritura.
- **Plantillas rápidas:** Presupuestos, planes de proyecto, minutas de reunión y lluvias de ideas con un clic.
- **Historial de versiones (Time Machine):** Instantáneas automáticas para comparar y restaurar versiones previas de cualquier nota.
- **Exportación multiformato:** Exporta notas a PDF optimizado para impresión, Markdown crudo (`.md`) o HTML autónomo interactivo.

---

## 🏛️ Arquitectura de Software

El proyecto aplica los principios de diseño de módulos profundos (*Deep Modules*) y costuras (*Seams*) de **Matt Pocock**:

```
src/
├── stores/
│   ├── workspace.store.ts      <-- Facade unificado (100% retrocompatible)
│   ├── theme.store.ts          <-- Gestión de las 4 paletas y tipografías
│   └── slices/                 <-- Desacoplamiento contra Divergent Change
│       ├── notes.slice.ts      <-- mutateNote Seam, CRUD y guardado debounced
│       ├── folders.slice.ts    <-- Jerarquías, iconos y drag-and-drop
│       ├── session.slice.ts    <-- Filtros, búsqueda, orden y desbloqueo PIN
│       └── presence.slice.ts   <-- Peers online y colaboración (ShareConfig)
├── services/
│   ├── dataStore.interface.ts  <-- Contrato Seam (Supabase vs LocalStorage)
│   ├── notes.service.ts        <-- Adaptador de persistencia de notas
│   ├── folders.service.ts      <-- Adaptador de carpetas
│   └── collaboration.service.ts<-- Canales de tiempo real broadcast
└── lib/
    ├── calculator.ts           <-- Tokenizer matemático/financiero + Caché LRU
    └── templates.ts            <-- Catálogo de plantillas preconfiguradas
```

Más detalles y diagramas en [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) y [docs/ADR/0001-store-slices-and-datastore-seam.md](./docs/ADR/0001-store-slices-and-datastore-seam.md).

---

## 🤖 Ingeniería de IA y Agentes (2027)

### Agentes de Código y Registro de Skills
Este repositorio está preparado para ser navegado y mejorado por agentes autónomos de IA:
- **`AGENTS.md`:** Instrucciones de arquitectura, convenciones y directivas obligatorias para agentes.
- **Registro de 145 Skills Activas:** Integración del catálogo de ingeniería de Matt Pocock (`codebase-design`, `improve-codebase-architecture`, `code-review`, `grilling`), accesible para auditorías continuas en `.atl/skill-registry.md`.
- **Auditoría en 2 Ejes:** Validación constante bajo el eje de *Standards* (Fowler Code Smells) y el eje de *Spec Alignment* (fidelidad de requisitos).

### Gobernanza y Seguridad de Datos (Zero-Leak)
- **Procesamiento de Lenguaje y Fórmulas 100% en Cliente:** Las notas nunca se transmiten a modelos LLM para inferencia.
- **Cero Telemetría Confidencial:** Las operaciones financieras, presupuestos y claves maestras permanecen bajo control exclusivo del usuario.
- **Row Level Security (RLS):** Cada fila en PostgreSQL/Supabase está aislada por el UUID del usuario autenticado.

### Costos y Rendimiento
- **Costo de inferencia y cálculo:** **$0.00** (procesado íntegramente en JavaScript en el navegador).
- **Latencia de escritura:** **0 ms** gracias a la arquitectura optimista en memoria local.
- **Compresión de imágenes en el cliente:** Web Workers reducen el consumo de ancho de banda y almacenamiento antes de subir a la nube.

---

## 🚀 Inicio Rápido

### Requisitos Previos
- **Node.js** >= 20.0.0
- **npm** >= 10.0.0 o **pnpm** >= 9.0.0

### Instalación y Ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/apuntes.git
cd apuntes

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env

# 4. Iniciar servidor de desarrollo en http://localhost:5173
npm run dev
```

---

## ⚙️ Variables de Entorno

Configura en tu archivo `.env` (ignorado en el control de versiones por seguridad):

```env
# Conexión opcional a Supabase (PostgreSQL + RLS + Realtime)
# Si no se configuran, la app funciona de forma 100% autónoma en LocalStorage
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-anonima-publica

# Almacenamiento opcional de imágenes en Cloudinary
VITE_CLOUDINARY_CLOUD_NAME=tu_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=tu_upload_preset
VITE_CLOUDINARY_API_KEY=tu_api_key

# Integración con GIPHY para GIFs animados
GIPHY_API_KEY=tu_giphy_api_key
```

---

## 🧪 Pruebas y Calidad de Código

El repositorio cuenta con validación estricta de sintaxis, tipado estático y pruebas E2E:

```bash
# Linter ultrarrápido con 0 advertencias requeridas
npx oxlint

# Verificación de tipos TypeScript estricta
npx tsc --noEmit

# Compilación para producción (PWA Service Worker + Chunks)
npm run build

# Ejecutar suite de pruebas End-to-End con Playwright
npm run test:e2e
```

---

## 📚 Documentación Complementaria

Para profundizar en las decisiones técnicas y políticas del proyecto:

| Documento | Descripción |
|---|---|
| [📖 `docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) | Diagramas detallados, flujo de datos y diseño de módulos profundos |
| [📋 `docs/ADR/0001-store-slices-and-datastore-seam.md`](./docs/ADR/0001-store-slices-and-datastore-seam.md) | Registro de decisión arquitectónica sobre slices y persistencia |
| [🛡️ `docs/SECURITY.md`](./docs/SECURITY.md) | Modelo de amenazas, directiva Zero-Leak y políticas RLS |
| [🤖 `AGENTS.md`](./AGENTS.md) | Reglas y convenciones para agentes de IA que colaboren en el repo |

---

## 📄 Licencia y Contacto

Distribuido bajo la Licencia **MIT**. Consulta el archivo `LICENSE` para más información.

Desarrollado con pasión por **Alessander** &bull; [apuntes-three.vercel.app](https://apuntes-three.vercel.app)
