import React, { useState, useRef, useCallback } from 'react'
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Maximize2,
  Trash2,
  Columns,
  ZoomIn,
  Move,
  RotateCcw,
} from 'lucide-react'
import { useLightboxStore } from '@/stores/lightbox.store'

export function ResizableImageNode(props: NodeViewProps) {
  const { node, updateAttributes, selected, deleteNode, editor, getPos } = props
  const { openLightbox } = useLightboxStore()
  const imageRef = useRef<HTMLImageElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const [isResizing, setIsResizing] = useState(false)
  const [resizeWidth, setResizeWidth] = useState<string | null>(null)

  const [isMoving, setIsMoving] = useState(false)
  const [liveOffset, setLiveOffset] = useState<{ x: number; y: number } | null>(null)

  const width = resizeWidth || node.attrs.width || '60%'
  const alignment = node.attrs.alignment || 'center'
  const isInlineRow = node.attrs.isRowItem || false

  const offsetX = liveOffset ? liveOffset.x : Number(node.attrs.offsetX || 0)
  const offsetY = liveOffset ? liveOffset.y : Number(node.attrs.offsetY || 0)
  const hasCustomOffset = offsetX !== 0 || offsetY !== 0

  // Doble clic para abrir Lightbox
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (node.attrs.src) {
      openLightbox(node.attrs.src, node.attrs.alt)
    }
  }

  // Movimiento libre 2D con el puntero (Arrastrar a cualquier posición X, Y)
  const handleMoveStart = useCallback(
    (e: React.PointerEvent) => {
      // Ignorar clic derecho
      if (e.button !== 0) return
      // Si se hizo clic en un botón de la barra o en un tirador de esquina, no iniciar movimiento
      const target = e.target as HTMLElement
      if (target.closest('button') || target.closest('[data-resize-handle]')) {
        return
      }

      e.preventDefault()
      e.stopPropagation()

      // Seleccionar el nodo en el editor al hacer clic
      if (typeof getPos === 'function') {
        const pos = getPos()
        if (typeof pos === 'number') {
          editor.commands.setNodeSelection(pos)
        }
      }

      const startClientX = e.clientX
      const startClientY = e.clientY
      const initialX = Number(node.attrs.offsetX || 0)
      const initialY = Number(node.attrs.offsetY || 0)

      let moved = false
      let latestX = initialX
      let latestY = initialY

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const dx = moveEvent.clientX - startClientX
        const dy = moveEvent.clientY - startClientY

        // Umbral de 3px para distinguir clic simple/doble clic de arrastre
        if (!moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) {
          return
        }

        if (!moved) {
          moved = true
          setIsMoving(true)
        }

        moveEvent.preventDefault()
        latestX = Math.round(initialX + dx)
        latestY = Math.round(initialY + dy)

        setLiveOffset({ x: latestX, y: latestY })
      }

      const handlePointerUp = () => {
        window.removeEventListener('pointermove', handlePointerMove)
        window.removeEventListener('pointerup', handlePointerUp)

        if (moved) {
          setIsMoving(false)
          setLiveOffset(null)
          updateAttributes({
            offsetX: latestX,
            offsetY: latestY,
          })
        }
      }

      window.addEventListener('pointermove', handlePointerMove)
      window.addEventListener('pointerup', handlePointerUp)
    },
    [node.attrs.offsetX, node.attrs.offsetY, updateAttributes, editor, getPos]
  )

  // Redimensionamiento interactivo por esquinas (Corner handles)
  const handleResizeStart = useCallback(
    (corner: 'se' | 'sw' | 'ne' | 'nw') => (e: React.PointerEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsResizing(true)

      const startX = e.clientX
      const parentWidth = containerRef.current?.parentElement?.clientWidth || 700
      const currentWidthPx = imageRef.current?.clientWidth || 300

      let latestPct = width

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const deltaX = moveEvent.clientX - startX
        const multiplier = corner === 'se' || corner === 'ne' ? 1 : -1
        const newWidthPx = currentWidthPx + deltaX * multiplier * 2

        // Límites: mínimo 120px, máximo 100%
        const minPx = 120
        const maxPx = parentWidth
        const clampedPx = Math.min(Math.max(newWidthPx, minPx), maxPx)
        const newWidthPct = Math.round((clampedPx / parentWidth) * 100)

        latestPct = `${newWidthPct}%`
        setResizeWidth(latestPct)
      }

      const handlePointerUp = () => {
        setIsResizing(false)
        setResizeWidth(null)
        window.removeEventListener('pointermove', handlePointerMove)
        window.removeEventListener('pointerup', handlePointerUp)
        updateAttributes({ width: latestPct })
      }

      window.addEventListener('pointermove', handlePointerMove)
      window.addEventListener('pointerup', handlePointerUp)
    },
    [updateAttributes, width]
  )

  // Alineación (también limpia el desplazamiento manual para alinear limpio)
  const setAlignment = (newAlign: 'left' | 'center' | 'right' | 'full') => {
    if (newAlign === 'full') {
      updateAttributes({ alignment: 'center', width: '100%', offsetX: 0, offsetY: 0 })
    } else {
      updateAttributes({ alignment: newAlign, offsetX: 0, offsetY: 0 })
    }
  }

  // Restablecer posición libre a 0,0
  const resetFreePosition = () => {
    updateAttributes({ offsetX: 0, offsetY: 0 })
  }

  // Preset de tamaño
  const setPresetWidth = (pct: string) => {
    updateAttributes({ width: pct })
  }

  // Alternar modo fila (organizar en fila con otras imágenes adyacentes)
  const toggleRowMode = () => {
    const nextRowState = !isInlineRow
    updateAttributes({
      isRowItem: nextRowState,
      width: nextRowState ? '48%' : '60%',
      alignment: nextRowState ? 'left' : 'center',
      offsetX: 0,
      offsetY: 0,
    })
  }

  // Determinar clases de alineación del contenedor
  let alignContainerClass = 'flex justify-center'
  if (alignment === 'left') alignContainerClass = 'flex justify-start'
  if (alignment === 'right') alignContainerClass = 'flex justify-end'
  if (alignment === 'full') alignContainerClass = 'w-full'

  // Si está en modo fila, permitir que fluya inline-block
  const isRowWrapper = isInlineRow
    ? 'inline-block align-top my-2 mx-1 max-w-[49%] flex-1'
    : 'block my-3 w-full'

  return (
    <NodeViewWrapper
      ref={containerRef}
      className={`image-node-view relative ${isRowWrapper} select-none ${
        isMoving ? 'z-30' : 'z-10'
      }`}
    >
      <div className={`${alignContainerClass} relative w-full`}>
        {/* Contenedor móvil y redimensionable de la imagen */}
        <div
          data-image-movable="true"
          onPointerDown={handleMoveStart}
          onDragStart={(e) => e.preventDefault()}
          onDoubleClick={handleDoubleClick}
          style={{
            width: alignment === 'full' ? '100%' : width,
            transform: `translate3d(${offsetX}px, ${offsetY}px, 0)`,
          }}
          className={`group relative max-w-full cursor-move transition-shadow ${
            isMoving
              ? 'ring-2 ring-blue-600 shadow-2xl rounded-xl opacity-95'
              : selected || isResizing
                ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-white rounded-xl'
                : 'hover:ring-2 hover:ring-blue-400/60 rounded-xl'
          }`}
        >
          {/* Indicador flotante de movimiento / coordenadas en vivo */}
          <div
            className={`absolute top-2 left-2 z-20 flex items-center gap-1.5 rounded-lg bg-gray-900/85 px-2.5 py-1 text-white shadow-lg backdrop-blur-xs text-xs font-medium pointer-events-none transition-opacity ${
              isMoving || selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            <Move className="h-3.5 w-3.5 text-blue-400" />
            <span className="text-[11px] font-semibold tracking-wide">
              {isMoving ? `X: ${offsetX}px, Y: ${offsetY}px` : 'Arrastra para mover'}
            </span>
          </div>

          {/* Barra Contextual Flotante (Visible al seleccionar y mientras no se esté arrastrando) */}
          {selected && !isResizing && !isMoving && (
            <div
              className="absolute -top-12 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 rounded-xl border border-gray-200/90 bg-white/95 px-2 py-1 shadow-xl backdrop-blur-md text-xs animate-in fade-in zoom-in-95 duration-100 whitespace-nowrap"
              onPointerDown={(e) => e.stopPropagation()}
            >
              {/* Alineaciones */}
              <button
                type="button"
                onClick={() => setAlignment('left')}
                className={`rounded-lg p-1 transition-colors ${
                  alignment === 'left' && !hasCustomOffset
                    ? 'bg-blue-50 text-blue-600 font-bold'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                title="Alinear a la izquierda"
              >
                <AlignLeft className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setAlignment('center')}
                className={`rounded-lg p-1 transition-colors ${
                  alignment === 'center' && width !== '100%' && !hasCustomOffset
                    ? 'bg-blue-50 text-blue-600 font-bold'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                title="Centrar"
              >
                <AlignCenter className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setAlignment('right')}
                className={`rounded-lg p-1 transition-colors ${
                  alignment === 'right' && !hasCustomOffset
                    ? 'bg-blue-50 text-blue-600 font-bold'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                title="Alinear a la derecha"
              >
                <AlignRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setAlignment('full')}
                className={`rounded-lg p-1 transition-colors ${
                  width === '100%' && !isInlineRow && !hasCustomOffset
                    ? 'bg-blue-50 text-blue-600 font-bold'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                title="Ancho completo"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>

              {hasCustomOffset && (
                <button
                  type="button"
                  onClick={resetFreePosition}
                  className="flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-amber-600 bg-amber-50 hover:bg-amber-100 transition-colors font-medium"
                  title="Restablecer posición original"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span className="text-[10px]">Centrar</span>
                </button>
              )}

              <div className="h-4 w-[1px] bg-gray-200 mx-0.5" />

              {/* Botón de Modo Fila */}
              <button
                type="button"
                onClick={toggleRowMode}
                className={`flex items-center gap-1 rounded-lg px-1.5 py-0.5 transition-colors ${
                  isInlineRow ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-600 hover:bg-gray-100'
                }`}
                title={isInlineRow ? 'Separar a fila completa' : 'Colocar en fila junto a otra imagen'}
              >
                <Columns className="h-3.5 w-3.5" />
                <span className="text-[10px]">Fila</span>
              </button>

              <div className="h-4 w-[1px] bg-gray-200 mx-0.5" />

              {/* Presets de Tamaño Rápido */}
              <button
                type="button"
                onClick={() => setPresetWidth('35%')}
                className="rounded px-1.5 py-0.5 text-[11px] text-gray-600 hover:bg-gray-100"
                title="Tamaño pequeño (35%)"
              >
                35%
              </button>

              <button
                type="button"
                onClick={() => setPresetWidth('60%')}
                className="rounded px-1.5 py-0.5 text-[11px] text-gray-600 hover:bg-gray-100"
                title="Tamaño mediano (60%)"
              >
                60%
              </button>

              <button
                type="button"
                onClick={() => setPresetWidth('100%')}
                className="rounded px-1.5 py-0.5 text-[11px] text-gray-600 hover:bg-gray-100"
                title="Ancho disponible (100%)"
              >
                100%
              </button>

              <div className="h-4 w-[1px] bg-gray-200 mx-0.5" />

              {/* Vista Ampliada */}
              <button
                type="button"
                onClick={handleDoubleClick}
                className="rounded-lg p-1 text-gray-600 hover:bg-gray-100 transition-colors"
                title="Vista ampliada (Doble clic)"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>

              {/* Eliminar */}
              <button
                type="button"
                onClick={() => deleteNode()}
                className="rounded-lg p-1 text-red-500 hover:bg-red-50 transition-colors"
                title="Eliminar imagen"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Imagen real */}
          <img
            ref={imageRef}
            src={node.attrs.src}
            alt={node.attrs.alt || ''}
            title={node.attrs.title || 'Arrastra para mover libremente • Doble clic para ampliar'}
            onDoubleClick={handleDoubleClick}
            className="w-full h-auto rounded-xl object-cover shadow-sm block select-none pointer-events-none"
            loading="lazy"
            draggable={false}
          />

          {/* Indicador de doble clic para ampliar */}
          <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-80 transition-opacity bg-black/60 rounded-md p-1 text-white pointer-events-none">
            <ZoomIn className="h-3 w-3" />
          </div>

          {/* 4 Tiradores de Esquinas (Corner Handles para Redimensionamiento) */}
          {selected && (
            <>
              {/* Esquina Inferior Derecha (SE) */}
              <div
                data-resize-handle="se"
                onPointerDown={handleResizeStart('se')}
                className="absolute -bottom-2 -right-2 h-4 w-4 rounded-full bg-blue-600 border-2 border-white shadow-md cursor-nwse-resize hover:scale-125 transition-transform z-30"
                title="Arrastrar esquina para redimensionar"
              />

              {/* Esquina Inferior Izquierda (SW) */}
              <div
                data-resize-handle="sw"
                onPointerDown={handleResizeStart('sw')}
                className="absolute -bottom-2 -left-2 h-4 w-4 rounded-full bg-blue-600 border-2 border-white shadow-md cursor-nesw-resize hover:scale-125 transition-transform z-30"
                title="Arrastrar esquina para redimensionar"
              />

              {/* Esquina Superior Derecha (NE) */}
              <div
                data-resize-handle="ne"
                onPointerDown={handleResizeStart('ne')}
                className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-blue-600 border-2 border-white shadow-md cursor-nesw-resize hover:scale-125 transition-transform z-30"
                title="Arrastrar esquina para redimensionar"
              />

              {/* Esquina Superior Izquierda (NW) */}
              <div
                data-resize-handle="nw"
                onPointerDown={handleResizeStart('nw')}
                className="absolute -top-2 -left-2 h-4 w-4 rounded-full bg-blue-600 border-2 border-white shadow-md cursor-nwse-resize hover:scale-125 transition-transform z-30"
                title="Arrastrar esquina para redimensionar"
              />
            </>
          )}
        </div>
      </div>
    </NodeViewWrapper>
  )
}
