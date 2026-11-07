# Apuntes — Aplicación Minimalista de Notas

Aplicación de notas rápida, minimalista y responsive inspirada en Simplenote y UpNote, construida con **React 19 + Vite + TypeScript + Tailwind CSS + Tiptap + Zustand + Supabase**.

---

## 🚀 Inicio Rápido

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   - Copia `.env.example` a `.env`:
     ```bash
     cp .env.example .env
     ```
   - Configura tus claves en `.env` (el archivo `.env` está protegido en `.gitignore`):
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
     - `VITE_CLOUDINARY_CLOUD_NAME`
     - `VITE_CLOUDINARY_UPLOAD_PRESET`
   - Ejecuta el esquema SQL en el **SQL Editor** de Supabase:
     [`supabase_schema.sql`](./supabase_schema.sql)

3. **Iniciar servidor de desarrollo:**
   ```bash
   npm run dev
   ```

4. **Ejecutar Suite de Pruebas E2E (Playwright):**
   ```bash
   npm run test:e2e
   ```

5. **Compilar para producción:**
   ```bash
   npm run build
   ```

---

## ✨ Características Principales

### 1. Motor de Escritura y Autoguardado (Estilo Simplenote)
- **Fuente de verdad en vivo:** Escritura instantánea en memoria con **0 ms de latencia**, sin bloqueos ni reseteos de cursor mientras redactas.
- **Autoguardado por inactividad:** Sincronización silenciosa en segundo plano tras una pausa de 1.000 ms, con vaciado inmediato (*flush*) al cambiar de nota.

### 2. Carpetas con Iconos y Colores Personalizados
- **16 iconos temáticos** (Trabajo, Estudio, Código, Personal, Ideas, Tareas, Viajes, Música, Fotos, etc.) y **11 colores modernos**.
- Vista previa en tiempo real al crear o editar carpetas.
- Sincronización visual en el Sidebar, cabecera de lista de notas y selector de carpeta del editor.

### 3. Sistema Avanzado de Imágenes en Tiptap
- **Inserción múltiple:** Selector de archivos, arrastrar y soltar (*drag & drop*) desde el escritorio y pegar desde el portapapeles (`Ctrl+V`).
- **Compresión en el cliente:** Optimización automática antes de subir mediante Web Workers (`browser-image-compression`).
- **Redimensionamiento interactivo:** 4 tiradores en las esquinas (*corner handles*) manteniendo la proporción original y presets rápidos (`35%`, `60%`, `100%`).
- **Arrastre y reordenamiento libre:** Asa flotante **"Mover"** y botón **"Arrastrar"** con soporte de `Dropcursor` para colocar imágenes entre cualesquiera párrafos o bloques.
- **Imágenes en fila:** Modo responsivo para organizar dos o más imágenes lado a lado en la misma fila.
- **Alineación y Barra Contextual:** Alineación a la izquierda, centro, derecha y ancho completo.
- **Vista ampliada (Lightbox):** Modal centrado al hacer doble clic sobre cualquier imagen (cerrar con `Escape` o clic fuera).

### 4. Organización y Seguridad
- **Búsqueda en tiempo real:** Filtrado instantáneo por título y contenido del documento.
- **Favoritos y Papelera:** Gestión de notas destacadas, borrado lógico (*soft-delete*) y restauración con un clic.
- **Seguridad:** Row Level Security (RLS) en Supabase y protección estricta de credenciales en variables de entorno.
