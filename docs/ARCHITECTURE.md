# Arquitectura del Sistema — Apuntes

Este documento detalla la arquitectura de software, patrones de diseño y flujo de datos de **Apuntes**, fundamentado en la metodología de diseño de módulos profundos (*deep modules*) de **Matt Pocock** (`codebase-design`).

---

## 🏛️ Vista General de Arquitectura

```mermaid
flowchart TD
  subgraph Presentation["Capa de Presentación (React 19 + Tailwind)"]
    AL[AppLayout]
    SB[Sidebar & Palettes]
    NL[NotesList: Kanban / Cards / List]
    EP[EditorPanel & TipTap]
    CP[CommandPalette Ctrl+K]
  end

  subgraph State["Capa de Estado (Zustand Facade Pattern)"]
    WS[useWorkspaceStore Facade]
    S1[session.slice.ts]
    S2[folders.slice.ts]
    S3[notes.slice.ts]
    S4[presence.slice.ts]
    TS[useThemeStore: 4 Paletas & Tokens]
  end

  subgraph Domain["Motores de Dominio (Pure Engines)"]
    Calc[Calculator & Finance Engine<br/>Tokenizer + LRU Cache]
    Hist[History Engine / Time Machine]
    Comp[Image Compression Worker]
  end

  subgraph Persistence["Capa de Persistencia (DataStore Seam)"]
    Seam["DataStore<T> Interface"]
    SupabaseAdapter[Supabase PostgreSQL + RLS]
    LocalAdapter[LocalStorage + Compression]
  end

  Presentation --> State
  State --> Domain
  State --> Persistence
  Persistence --> Seam
  Seam -.-> SupabaseAdapter
  Seam -.-> LocalAdapter
```

---

## 🧩 Principios de Diseño Clave

### 1. Seam Atómico de Mutación (`mutateNote`)
En lugar de exponer acciones dispersas para cada propiedad de nota (`setNoteColor`, `setNoteCover`, `setNoteTags`, `setNoteLockPin`, etc.), el sistema centraliza la mutación en un único método:
```typescript
mutateNote: (id: string, patch: Partial<Note>) => Promise<void>
```
- **0 ms de latencia (Optimistic UI):** La mutación se aplica inmediatamente en el estado local.
- **Rollback atómico:** Si la persistencia remota o la red falla, el estado anterior se restaura de inmediato.
- **Resistencia a *Shotgun Surgery*:** Incorporar nuevos metadatos a las notas no requiere modificar múltiples componentes ni crear nuevos endpoints.

### 2. Desacoplamiento de Estado con Slices de Zustand
Para prevenir el *Divergent Change*, el estado global de espacio de trabajo se desacopló en 4 slices independientes:
- `session.slice.ts`: Maneja filtros (`all`, `favorites`, `shared`, `trash`, `folder`), consultas de búsqueda, ordenamiento, vista activa (`list`, `cards`, `compact`, `kanban`) y desbloqueo por PIN de sesión.
- `folders.slice.ts`: CRUD de carpetas, asignación de 52 iconos vectoriales, 24 colores, GIFs animados y ordenamiento por Drag & Drop.
- `notes.slice.ts`: Gestión de notas, debounce de guardado (1000ms estilo Simplenote), sincronización y papelera.
- `presence.slice.ts`: Presencia de usuarios en tiempo real, canales broadcast y configuración de colaboración (`ShareConfig`).

### 3. Motor Financiero y de Expresiones Local (Zero-Leak)
El motor [calculator.ts](../src/lib/calculator.ts) opera de forma 100% determinista y client-side:
- **Tokenizer lexicográfico:** Analiza líneas en vivo buscando patrones de ingresos/egresos (`mensualidad 240`, `pago de hosting 690`) o expresiones matemáticas (`5+5=10`).
- **Caché LRU:** Evita re-parseos innecesarios entre el editor TipTap, la barra de resumen financiero y el modal de gráficos interactivos Recharts.
- **Sin telemetría de datos:** La información financiera nunca abandona el navegador del usuario hacia servicios de IA externos.

### 4. Sistema de Temas Semántico ("El Tema")
La interfaz utiliza tokens CSS universales (`--surface-app`, `--surface-sidebar`, `--surface-card`, `--surface-card-hover`, `--surface-input`, `--border-subtle`, `--text-primary`, `--text-secondary`), soportando 4 paletas completas sin clases hex hardcodeadas:
1. **Midnight Navy:** Azul nocturno moderno por defecto.
2. **Obsidian OLED:** Negro puro para paneles OLED y contraste absoluto.
3. **Warm Sepia:** Lectura y redacción editorial en papel suave.
4. **Paper Clean Light:** Blanco minimalista estilo Apple Notes.
