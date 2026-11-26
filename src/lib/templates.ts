import type { JSONContent } from '@tiptap/react'

export interface NoteTemplate {
  id: string
  title: string
  name: string
  description: string
  icon: string
  color: string
  content: JSONContent
}

export const NOTE_TEMPLATES: NoteTemplate[] = [
  {
    id: 'blank',
    name: 'Nota en blanco',
    title: '',
    description: 'Comienza a escribir desde cero sin formato previo',
    icon: '📄',
    color: '#64748b',
    content: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
        },
      ],
    },
  },
  {
    id: 'finance',
    name: 'Presupuesto y Finanzas',
    title: 'Presupuesto del Mes',
    description: 'Control de ingresos, gastos fijos y variables con cálculo automático',
    icon: '💰',
    color: '#10b981',
    content: {
      type: 'doc',
      content: [
        {
          type: 'callout',
          attrs: { type: 'info', icon: '💡' },
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'Este documento calcula automáticamente tus saldos. Puedes escribir cantidades como "ingreso sueldo 2500" o "pago alquiler 600".',
                },
              ],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: '1. Ingresos Mensuales' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'ingreso sueldo principal 3200' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'ingreso proyectos freelance 850' }],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: '2. Gastos Fijos' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'alquiler de departamento 750' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'servicios de luz y agua 95' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'internet fibra optica 45' }],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: '3. Gastos Variables y Ahorro' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'compras del supermercado 380' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'transporte y gasolina 120' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'total = ' }],
        },
      ],
    },
  },
  {
    id: 'project',
    name: 'Plan de Proyecto y Tareas',
    title: 'Plan de Proyecto',
    description: 'Objetivos, hitos clave y checklist de entregables ordenados',
    icon: '🎯',
    color: '#3b82f6',
    content: {
      type: 'doc',
      content: [
        {
          type: 'callout',
          attrs: { type: 'tip', icon: '🎯' },
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'Objetivo principal: Definir claramente el alcance, responsables y fechas límite del proyecto.',
                },
              ],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Fase 1: Preparación' }],
        },
        {
          type: 'taskItem',
          attrs: { checked: true },
          content: [{ type: 'text', text: 'Reunión de alineación con el equipo' }],
        },
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'text', text: 'Definir requerimientos y presupuesto' }],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Fase 2: Ejecución' }],
        },
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'text', text: 'Diseño de prototipos de interfaz' }],
        },
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'text', text: 'Desarrollo de funcionalidades principales' }],
        },
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'text', text: 'Pruebas de calidad y corrección de errores' }],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Fase 3: Entrega y Lanzamiento' }],
        },
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'text', text: 'Despliegue a producción y feedback de usuarios' }],
        },
      ],
    },
  },
  {
    id: 'meeting',
    name: 'Minuta de Reunión',
    title: 'Minuta de Reunión',
    description: 'Registro de fecha, asistentes, temas tratados y acuerdos clave',
    icon: '📝',
    color: '#8b5cf6',
    content: {
      type: 'doc',
      content: [
        {
          type: 'callout',
          attrs: { type: 'info', icon: '📅' },
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'Fecha: Hoy • Hora: 10:00 AM • Modalidad: Remota / Presencial',
                },
              ],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Asistentes' }],
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Participante 1 (Líder)' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Participante 2' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Participante 3' }] }] },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Temas Discutidos' }],
        },
        {
          type: 'toggleBlock',
          attrs: { title: 'Ver puntos clave de la discusión...', open: true },
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '1. Revisión de avances de la semana anterior.' }],
            },
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '2. Obstáculos encontrados y soluciones propuestas.' }],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Acuerdos y Próximos Pasos' }],
        },
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'text', text: 'Enviar reporte final antes del viernes' }],
        },
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'text', text: 'Agendar siguiente reunión de seguimiento' }],
        },
      ],
    },
  },
  {
    id: 'brainstorming',
    name: 'Lluvia de Ideas',
    title: 'Lluvia de Ideas',
    description: 'Espacio creativo para preguntas disparadoras y selección de ideas',
    icon: '💡',
    color: '#f59e0b',
    content: {
      type: 'doc',
      content: [
        {
          type: 'callout',
          attrs: { type: 'tip', icon: '💡' },
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: '¿Cómo podríamos resolver este problema de forma innovadora?',
                },
              ],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Ideas Rápidas (Sin juzgar)' }],
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Primera idea: enfoque tradicional mejorado' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Segunda idea: automatización con tecnología' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Tercera idea: propuesta fuera de la caja' }] }] },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Top 3 Ideas Seleccionadas' }],
        },
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'text', text: 'Idea Ganadora #1: Investigar viabilidad técnica' }],
        },
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'text', text: 'Idea #2: Estimar costos y recursos requeridos' }],
        },
      ],
    },
  },
]
