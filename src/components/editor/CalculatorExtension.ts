import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import {
  evaluateMath,
  parseAllFinanceLines,
  formatAmountCompact,
} from '@/lib/calculator'

export const CalculatorExtension = Extension.create({
  name: 'calculatorExtension',

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey('smartCalculator'),
        props: {
          handleTextInput(view, from, to, text) {
            // Activar únicamente cuando se presiona "="
            if (text !== '=') return false

            const { state } = view
            const $from = state.doc.resolve(from)

            // Obtener el texto del bloque actual hasta la posición del cursor
            const textBefore = $from.parent.textBetween(
              0,
              $from.parentOffset,
              undefined,
              '\ufffc'
            )

            // 1. CASO TOTAL / BALANCE / SALDO / SUMA
            // Ej: "total", "total ", "balance", "saldo", "suma", "neto"
            const totalMatch = textBefore.match(
              /^(.*?\b(?:total|balance|saldo|suma|neto))\s*$/i
            )

            if (totalMatch) {
              // Obtener todo el texto del documento previo a este bloque
              const docTextBefore = state.doc.textBetween(0, from, '\n')
              const summary = parseAllFinanceLines(docTextBefore)

              if (summary.items.length > 0) {
                const hasTrailingSpace = textBefore.endsWith(' ')
                const resultText = formatAmountCompact(summary.balance)
                const insertion = (hasTrailingSpace ? '= ' : ' = ') + resultText

                const tr = state.tr.insertText(insertion, from, to)
                view.dispatch(tr)
                return true
              }
            }

            // 2. CASO OPERACIÓN MATEMÁTICA PURA O CON OPERADORES
            // Busca expresiones como "5+5", "240+690", "100 - 20 * 3", "(50+20)/2", "1500*0.18"
            // Debe contener al menos un operador (+, -, *, /, ^, %) y números
            const mathMatch = textBefore.match(
              /((?:[\d.,]+|\([^)]+\))\s*(?:[+\-*/÷xX^]\s*(?:[\d.,]+|\([^)]+\)|%)\s*)+)$/
            )

            if (mathMatch) {
              const expr = mathMatch[1].trim()
              const evaluated = evaluateMath(expr)

              if (evaluated !== null && !isNaN(evaluated)) {
                const hasTrailingSpace = textBefore.endsWith(' ')
                const resultText = formatAmountCompact(evaluated)
                const insertion = (hasTrailingSpace ? '= ' : '=') + resultText

                const tr = state.tr.insertText(insertion, from, to)
                view.dispatch(tr)
                return true
              }
            }

            // 3. CASO EXPRESIÓN MIXTA FINANCIERA EN UNA SOLA LÍNEA
            // Ej: "mensualidad 240 - pago 690" -> evalúa a -450
            if (
              textBefore.includes('+') ||
              textBefore.includes('-') ||
              /\d/.test(textBefore)
            ) {
              // Si la línea tiene palabras y montos
              const segments = textBefore.split(/\s*([+-])\s*/)
              if (segments.length >= 3) {
                // Reconstruir líneas simuladas para parseAllFinanceLines
                let reconstructed = ''
                let currentSign = '+'
                for (let i = 0; i < segments.length; i++) {
                  const seg = segments[i].trim()
                  if (seg === '+' || seg === '-') {
                    currentSign = seg
                  } else if (seg) {
                    reconstructed += `${currentSign === '-' ? '-' : ''}${seg}\n`
                  }
                }

                const lineSummary = parseAllFinanceLines(reconstructed)
                if (lineSummary.items.length > 1) {
                  const hasTrailingSpace = textBefore.endsWith(' ')
                  const resultText = formatAmountCompact(lineSummary.balance)
                  const insertion = (hasTrailingSpace ? '= ' : ' = ') + resultText

                  const tr = state.tr.insertText(insertion, from, to)
                  view.dispatch(tr)
                  return true
                }
              }
            }

            // Si no coincide con ninguna operación, permitir que el "=" se escriba normalmente
            return false
          },
        },
      }),
    ]
  },
})
