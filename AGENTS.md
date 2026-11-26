# Guía para Agentes de Código e IA — Apuntes

Este archivo contiene el contexto, normas arquitectónicas y comandos indispensables para agentes de IA (Antigravity, Claude Code, Cursor, Copilot) que colaboren en este repositorio.

---

## 🛠️ Stack Tecnológico
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS.
- **Editor:** Tiptap v2 (con extensiones custom: `CalculatorExtension`, `CalloutExtension`, `ToggleExtension`, `ResizableImageNode`, `CustomTaskExtension`).
- **Estado Global:** Zustand con arquitectura de slices modulares (`src/stores/slices/`).
- **Persistencia:** Capa desacoplada `DataStore<T>` con adaptadores para Supabase (PostgreSQL + RLS) y LocalStorage offline.
- **Gráficos y Visualización:** Recharts (Donut, Pie y Bar charts interactivos).
- **Linter y Formato:** `oxlint` (ultrarrápido) y TypeScript compiler (`tsc -b`).

---

## 📐 Reglas Arquitectónicas Obligatorias

1. **Seam de Mutación Atómica (`mutateNote`):**
   - Siempre que se modifiquen propiedades de una nota (`cover_url`, `color`, `tags`, `is_pinned`, etc.), utiliza `mutateNote(id, patch)`.
   - No crees métodos dispersos en el store para campos individuales (*evitar Shotgun Surgery*).

2. **Modularidad en Zustand (Slice Pattern):**
   - La lógica de estado no se agrega a `workspace.store.ts` directamente. Añade la acción al slice de dominio correspondiente (`notes.slice.ts`, `folders.slice.ts`, `session.slice.ts`, `presence.slice.ts`).

3. **Sistema de Temas ("El Tema"):**
   - Utiliza exclusivamente clases y tokens semánticos: `bg-surface-app`, `bg-surface-sidebar`, `bg-surface-card`, `bg-surface-hover`, `border-border`, `text-foreground`, `text-muted-foreground`.
   - **Prohibido** utilizar colores hexadecimales rígidos (ej. `bg-[#0f172a]`) en nuevos componentes.

4. **Zero-Leak en Cálculos:**
   - Todo análisis de expresiones o balances financieros debe permanecer dentro de `src/lib/calculator.ts` usando la caché memoizada. Nunca envíes texto de notas a APIs de LLMs externas.

---

## ⚡ Comandos Rápidos para Agentes

```bash
# Verificación de sintaxis y linter rápido (0 warnings requerido)
npx oxlint

# Verificación de tipos estricta
npx tsc --noEmit

# Compilación de producción
npm run build

# Pruebas End-to-End con Playwright
npm run test:e2e
```
