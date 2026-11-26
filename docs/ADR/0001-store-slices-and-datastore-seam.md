# ADR 0001: Desacoplamiento de WorkspaceStore en Slices y Formalización de DataStore

- **Estado:** Aceptado e Implementado
- **Fecha:** 2026-11-26
- **Contexto:** Auditoría de arquitectura basada en las skills de Matt Pocock (`improve-codebase-architecture`, `codebase-design`).

---

## 1. Contexto y Problema
El archivo original `workspace.store.ts` superaba las 635 líneas y exponía más de 40 métodos y propiedades en un único estado monolítico. Esto generaba los siguientes problemas:
1. **Divergent Change (Cambio Divergente):** El store cambiaba constantemente por causas no relacionadas (mensajes de presencia de red, cambios de filtro visual, reordenamiento de carpetas o mutaciones de notas).
2. **Shotgun Surgery (Cirugía de Escopeta):** Cada propiedad nueva añadida a una nota (`cover_url`, `lock_pin`, `tags`) obligaba a crear métodos dedicados en el store, tipos, servicios y componentes.
3. **Acoplamiento de Persistencia:** Los servicios `notes.service` y `folders.service` duplicaban la bifurcación condicional `isSupabaseConfigured() ? ... : ...` en cada llamada.

---

## 2. Decisión

### A. Descomposición en Slices de Zustand con Facade
Se dividió el estado en 4 slices aislados bajo `src/stores/slices/`:
- `session.slice.ts`
- `folders.slice.ts`
- `notes.slice.ts`
- `presence.slice.ts`

`workspace.store.ts` conserva la interfaz `useWorkspaceStore` ensamblando los slices como un *Facade*.

### B. Creación del Seam Atómico `mutateNote`
Se unificaron los métodos `setNoteColor`, `setNoteCover`, `setNoteTags`, `setNoteLockPin`, `togglePin` y `toggleFavorite` en una única función atómica:
```typescript
mutateNote(id: string, patch: Partial<Note>): Promise<void>
```
La función implementa actualización optimista inmediata en memoria local y rollback automático si la red falla.

### C. Seam de Persistencia `DataStore<T>`
Siguiendo la regla de Matt Pocock (*"Dos adaptadores = un seam real"*), se formalizó la interfaz `DataStore<T>` en `dataStore.interface.ts` para abstraer los adaptadores de Supabase y LocalStorage.

---

## 3. Consecuencias
- **Positivas:**
  - Reducción drástica del acoplamiento entre componentes y estado.
  - Cero re-renders cruzados entre carpetas y notas.
  - Pruebas unitarias directas por slice.
  - Rollback optimista garantizado en 1 solo punto de mutación.
- **Negativas / Mitigación:**
  - Mayor número de archivos en `src/stores/slices/` (mitigado por una jerarquía modular clara y tipado estricto en TypeScript).
