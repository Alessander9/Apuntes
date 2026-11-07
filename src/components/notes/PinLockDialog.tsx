import { useState } from 'react'
import { Lock, Unlock, X } from 'lucide-react'
import { usePinDialogStore } from '@/stores/pinDialog.store'
import { useWorkspaceStore } from '@/stores/workspace.store'
import type { Note } from '@/types/note.types'

function PinLockForm({ note, onClose }: { note: Note; onClose: () => void }) {
  const { setNoteLockPin } = useWorkspaceStore()
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const hasExistingPin = Boolean(note.lock_pin)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (hasExistingPin) {
      if (pin !== note.lock_pin) {
        setError('El PIN actual no coincide')
        return
      }
      await setNoteLockPin(note.id, null)
      onClose()
    } else {
      if (pin.trim().length < 4) {
        setError('Ingresa un PIN de al menos 4 dígitos o caracteres')
        return
      }
      await setNoteLockPin(note.id, pin.trim())
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-[115] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-slate-100">
            {hasExistingPin ? (
              <Unlock className="h-4 w-4 text-amber-500" />
            ) : (
              <Lock className="h-4 w-4 text-blue-600" />
            )}
            <span>{hasExistingPin ? 'Quitar bloqueo PIN' : 'Proteger nota con PIN'}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <p className="text-xs text-gray-500 dark:text-slate-400 leading-relaxed">
            {hasExistingPin
              ? 'Introduce el PIN actual de esta nota para desactivar la protección.'
              : 'Establece un código PIN para ocultar la vista previa y bloquear el acceso a esta nota.'}
          </p>

          <div>
            <input
              type="password"
              autoFocus
              maxLength={12}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value)
                setError(null)
              }}
              placeholder={hasExistingPin ? 'Ingresa el PIN actual...' : 'Ej. 1234'}
              className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-3.5 py-2 text-center text-base tracking-widest font-semibold text-gray-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
            />
            {error && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 text-center">{error}</p>}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-3.5 py-1.5 text-xs font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors ${
                hasExistingPin ? 'bg-amber-600 hover:bg-amber-700' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {hasExistingPin ? 'Quitar PIN' : 'Bloquear Nota'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function PinLockDialog() {
  const { targetNote, closePinDialog } = usePinDialogStore()
  if (!targetNote) return null
  return <PinLockForm key={targetNote.id} note={targetNote} onClose={closePinDialog} />
}

