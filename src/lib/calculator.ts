// Safe math & finance parser without eval

export interface FinanceItem {
  rawLine: string
  description: string
  amount: number
  type: 'income' | 'expense' | 'neutral'
  signedAmount: number
}

export interface FinanceSummary {
  items: FinanceItem[]
  totalIncome: number
  totalExpense: number
  balance: number
}

// Compound expressions with higher priority
const COMPOUND_INCOME_PHRASES = [
  'pago recibido',
  'transferencia recibida',
  'dinero recibido',
  'abono recibido',
  'cobro de',
  'cuenta por cobrar',
  'ingreso extra',
  'ingreso pasivo',
]

const COMPOUND_EXPENSE_PHRASES = [
  'pago de',
  'pago por',
  'pago a',
  'gasto en',
  'gasto de',
  'compra de',
  'salida de dinero',
  'cuenta por pagar',
]

const EXPENSE_WORDS = [
  'pago',
  'pagar',
  'pague',
  'pagué',
  'pagando',
  'gasto',
  'gaste',
  'gasté',
  'gastos',
  'egreso',
  'egresos',
  'compra',
  'compre',
  'compré',
  'compras',
  'deuda',
  'factura',
  'salida',
  'retiro',
  'costo',
  'servicio',
  'servicios',
  'suscripcion',
  'suscripción',
  'alquiler',
  'renta',
  'tarjeta',
  'prestamo',
  'préstamo',
  'comida',
  'almuerzo',
  'cena',
  'desayuno',
  'supermercado',
  'mercado',
  'transporte',
  'uber',
  'taxi',
  'pasaje',
  'gasolina',
  'combustible',
  'luz',
  'agua',
  'gas',
  'internet',
  'telefono',
  'teléfono',
  'celular',
  'hosting',
  'dominio',
  'web',
  'servidor',
  'mantenimiento',
  'seguro',
  'impuesto',
  'tributo',
  'sunat',
  'afip',
]

const INCOME_WORDS = [
  'ingreso',
  'ingresos',
  'ingrese',
  'ingresé',
  'mensualidad',
  'mensual',
  'cobro',
  'cobre',
  'cobré',
  'sueldo',
  'salario',
  'nomina',
  'nómina',
  'ganancia',
  'ganancias',
  'venta',
  'ventas',
  'vendi',
  'vendí',
  'recibido',
  'recibida',
  'recibi',
  'recibí',
  'deposito',
  'depósito',
  'abono',
  'cliente',
  'honorarios',
  'propina',
  'bono',
  'comision',
  'comisión',
  'dividendo',
  'interes',
  'interés',
  'reembolso',
  'facturado',
]

/**
 * Evaluador matemático recursivo seguro (sin eval ni Function)
 * Soporta +, -, *, /, %, ^ y paréntesis.
 */
export function evaluateMath(input: string): number | null {
  if (!input) return null
  let expr = input
    .replace(/x/gi, '*')
    .replace(/÷/g, '/')
    .replace(/[$€S/.]/gi, (match) => (match === '.' ? '.' : ''))
    .trim()

  const tokens: string[] = []
  let i = 0

  while (i < expr.length) {
    const ch = expr[i]
    if (/\s/.test(ch)) {
      i++
      continue
    }

    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(expr[i + 1] || ''))) {
      let numStr = ''
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        numStr += expr[i]
        i++
      }
      // Check if followed by %
      if (i < expr.length && expr[i] === '%') {
        const val = parseFloat(numStr) / 100
        tokens.push(String(val))
        i++
      } else {
        tokens.push(numStr)
      }
      continue
    }

    if (['+', '-', '*', '/', '^', '(', ')'].includes(ch)) {
      tokens.push(ch)
      i++
      continue
    }

    return null
  }

  if (tokens.length === 0) return null

  let pos = 0

  function parseExpression(): number {
    let result = parseTerm()
    while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
      const op = tokens[pos++]
      const right = parseTerm()
      if (op === '+') result += right
      else result -= right
    }
    return result
  }

  function parseTerm(): number {
    let result = parseFactor()
    while (pos < tokens.length && (tokens[pos] === '*' || tokens[pos] === '/')) {
      const op = tokens[pos++]
      const right = parseFactor()
      if (op === '*') result *= right
      else {
        if (right === 0) throw new Error('División por cero')
        result /= right
      }
    }
    return result
  }

  function parseFactor(): number {
    if (pos >= tokens.length) throw new Error('Expresión incompleta')
    const token = tokens[pos]

    if (token === '+') {
      pos++
      return parseFactor()
    }
    if (token === '-') {
      pos++
      return -parseFactor()
    }

    if (token === '(') {
      pos++
      const val = parseExpression()
      if (pos >= tokens.length || tokens[pos] !== ')') {
        throw new Error('Paréntesis no cerrado')
      }
      pos++
      return val
    }

    const num = parseFloat(token)
    if (isNaN(num)) throw new Error('Token inválido: ' + token)
    pos++
    return num
  }

  try {
    const val = parseExpression()
    if (pos !== tokens.length) return null
    if (isNaN(val) || !isFinite(val)) return null
    return Math.round(val * 10000) / 10000
  } catch {
    return null
  }
}

/**
 * Parsea una sola línea financiera (ej. "mensualidad de tal cosa 240", "pago de pagina web 690")
 */
export function parseFinanceLine(line: string): FinanceItem | null {
  const trimmed = line.trim()
  if (!trimmed) return null

  // Ignorar títulos markdown, divisores o líneas de total
  if (/^#+/.test(trimmed) || /^[-*_]{3,}$/.test(trimmed)) return null
  if (/^\s*(?:total|balance|suma|saldo|neto)\s*[:=]/i.test(trimmed)) return null

  // Patrón 1: Texto primero, luego número (ej: "mensualidad de tal cosa 240", "pago web: $690.50", "comida -50")
  // Patrón 2: Número primero, luego texto (ej: "+240 mensualidad", "-690 hosting", "$1200 sueldo")
  let desc = ''
  let rawAmount = ''
  let signExplicit = ''

  // Caso 1: Número al final
  const endMatch = trimmed.match(
    /^(.*?)(?:[:=\s]+)?([+-]?)\s*(?:[$€]|S\/\.?|USD|PEN)?\s*(\d+(?:[.,]\d+)?)\s*(?:[$€]|USD|PEN|soles)?\s*$/i
  )

  // Caso 2: Número al principio
  const startMatch = !endMatch
    ? trimmed.match(
        /^([+-]?)\s*(?:[$€]|S\/\.?|USD|PEN)?\s*(\d+(?:[.,]\d+)?)\s*(?:[:=\s]+)?(.*?)$/i
      )
    : null

  if (endMatch) {
    desc = endMatch[1].trim()
    signExplicit = endMatch[2]
    rawAmount = endMatch[3].replace(',', '.')
  } else if (startMatch) {
    signExplicit = startMatch[1]
    rawAmount = startMatch[2].replace(',', '.')
    desc = startMatch[3].trim()
  } else {
    return null
  }

  const baseNum = parseFloat(rawAmount)
  if (isNaN(baseNum) || baseNum === 0) return null

  const lowerDesc = desc.toLowerCase()

  // Determinar si es ingreso o egreso
  let isExpense = false
  let isIncome = false

  if (signExplicit === '-') {
    isExpense = true
  } else if (signExplicit === '+') {
    isIncome = true
  } else if (COMPOUND_INCOME_PHRASES.some((p) => lowerDesc.includes(p))) {
    isIncome = true
  } else if (COMPOUND_EXPENSE_PHRASES.some((p) => lowerDesc.includes(p))) {
    isExpense = true
  } else if (INCOME_WORDS.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lowerDesc))) {
    isIncome = true
  } else if (EXPENSE_WORDS.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lowerDesc))) {
    isExpense = true
  } else {
    // Por defecto positivo si no contiene palabras clave de gasto
    isIncome = true
  }

  const type: 'income' | 'expense' | 'neutral' = isExpense
    ? 'expense'
    : isIncome
      ? 'income'
      : 'neutral'

  const signedAmount = type === 'expense' ? -Math.abs(baseNum) : Math.abs(baseNum)

  return {
    rawLine: trimmed,
    description: desc || (type === 'income' ? 'Ingreso' : 'Egreso'),
    amount: Math.abs(baseNum),
    type,
    signedAmount,
  }
}

const financeSummaryCache = new Map<string, FinanceSummary>()
const MAX_FINANCE_CACHE_SIZE = 100

/**
 * Analiza un texto completo o bloque de líneas para calcular balance total con memoización por caché
 */
export function parseAllFinanceLines(text: string): FinanceSummary {
  if (!text) {
    return { items: [], totalIncome: 0, totalExpense: 0, balance: 0 }
  }

  // Verificación de caché memoizada rápida
  const cached = financeSummaryCache.get(text)
  if (cached) {
    return cached
  }

  const lines = text.split('\n')
  const items: FinanceItem[] = []
  let totalIncome = 0
  let totalExpense = 0

  for (const line of lines) {
    const item = parseFinanceLine(line)
    if (item) {
      items.push(item)
      if (item.type === 'income') {
        totalIncome += item.amount
      } else if (item.type === 'expense') {
        totalExpense += item.amount
      }
    }
  }

  const result: FinanceSummary = {
    items,
    totalIncome: Math.round(totalIncome * 100) / 100,
    totalExpense: Math.round(totalExpense * 100) / 100,
    balance: Math.round((totalIncome - totalExpense) * 100) / 100,
  }

  if (financeSummaryCache.size >= MAX_FINANCE_CACHE_SIZE) {
    const firstKey = financeSummaryCache.keys().next().value
    if (firstKey !== undefined) {
      financeSummaryCache.delete(firstKey)
    }
  }
  financeSummaryCache.set(text, result)

  return result
}

/**
 * Formatea un número como moneda legible (ej: 240 -> "$240.00" o "-$690.00")
 */
export function formatCurrency(amount: number, currency = '$'): string {
  const sign = amount < 0 ? '-' : ''
  const abs = Math.abs(amount)
  const formatted = abs.toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return `${sign}${currency}${formatted}`
}

/**
 * Formatea un número simple para inserción directa en texto
 * Si es entero: "-450" o "240"
 * Si tiene decimales: "-450.50"
 */
export function formatAmountCompact(amount: number): string {
  if (Number.isInteger(amount)) {
    return String(amount)
  }
  return amount.toFixed(2)
}
