'use client'

import React, { useRef, useCallback, type ReactNode } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useEditorStore } from '@builder/core'
import type { LayoutNode, BreakpointStyles } from '@builder/core'
import { Trash2, Copy, GripVertical } from 'lucide-react'
type HandleType = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

const HANDLES: HandleType[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']

const handleClass: Record<HandleType, string> = {
  n:  'top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-n-resize w-2 h-2',
  s:  'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 cursor-s-resize w-2 h-2',
  e:  'right-0 top-1/2 translate-x-1/2 -translate-y-1/2 cursor-e-resize w-2 h-2',
  w:  'left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-w-resize w-2 h-2',
  ne: 'top-0 right-0 translate-x-1/2 -translate-y-1/2 cursor-ne-resize w-2.5 h-2.5',
  nw: 'top-0 left-0 -translate-x-1/2 -translate-y-1/2 cursor-nw-resize w-2.5 h-2.5',
  se: 'bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-se-resize w-2.5 h-2.5',
  sw: 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-sw-resize w-2.5 h-2.5',
}

// getEl is a callback that returns the actual wrapper DOM element at call-time
function ResizeHandle({
  nodeId,
  handle,
  getEl,
}: {
  nodeId: string
  handle: HandleType
  getEl: () => HTMLDivElement | null
}) {
  const updateStyle = useEditorStore((s) => s.updateStyle)
  const startRef = useRef<{ x: number; y: number; w: number; h: number } | null>(null)

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()

      const el = getEl()
      if (!el) return
      const rect = el.getBoundingClientRect()
      startRef.current = { x: e.clientX, y: e.clientY, w: rect.width, h: rect.height }

      function onMouseMove(ev: MouseEvent) {
        if (!startRef.current) return
        const dx = ev.clientX - startRef.current.x
        const dy = ev.clientY - startRef.current.y
        const styles: Record<string, string> = {}

        if (handle.includes('e')) styles.width  = `${Math.max(40, startRef.current.w + dx)}px`
        if (handle.includes('w')) styles.width  = `${Math.max(40, startRef.current.w - dx)}px`
        if (handle.includes('s')) styles.height = `${Math.max(20, startRef.current.h + dy)}px`
        if (handle.includes('n')) styles.height = `${Math.max(20, startRef.current.h - dy)}px`

        updateStyle(nodeId, styles, 'base')
      }

      function onMouseUp() {
        startRef.current = null
        window.removeEventListener('mousemove', onMouseMove)
        window.removeEventListener('mouseup', onMouseUp)
      }

      window.addEventListener('mousemove', onMouseMove)
      window.addEventListener('mouseup', onMouseUp)
    },
    [getEl, updateStyle, nodeId, handle],
  )

  return (
    <div
      onMouseDown={onMouseDown}
      className={`absolute rounded-sm bg-white border border-violet-500 z-20 ${handleClass[handle]}`}
    />
  )
}

// ── Main wrapper ──────────────────────────────────────────────────────────────
interface Props {
  node: LayoutNode
  children: ReactNode
}

export function CanvasNodeWrapper({ node, children }: Props) {
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const hoveredNodeId  = useEditorStore((s) => s.hoveredNodeId)
  const selectNode     = useEditorStore((s) => s.selectNode)
  const setHovered     = useEditorStore((s) => s.setHovered)
  const removeNode     = useEditorStore((s) => s.removeNode)
  const duplicateNode  = useEditorStore((s) => s.duplicateNode)

  const isSelected = selectedNodeId === node.id
  const isHovered  = hoveredNodeId  === node.id && !isSelected

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: node.id, data: { type: 'canvas-node', node } })

  // Combine useSortable's callback ref with our own ref so resize handles can
  // call getBoundingClientRect() on the actual DOM element at mousedown time.
  const elRef = useRef<HTMLDivElement | null>(null)
  const setRef = useCallback(
    (el: HTMLDivElement | null) => {
      setNodeRef(el)
      elRef.current = el
    },
    [setNodeRef],
  )
  const getEl = useCallback(() => elRef.current, [])

  const baseStyle = (node.style as BreakpointStyles).base as Record<string, string> | undefined
  const w = baseStyle?.width
  const h = baseStyle?.height

  // Forward dimensions and layout rules to the wrapper so it behaves like the element
  // (otherwise a block element's wrapper will stretch full width and ruin resize handle positioning)
  const sortStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    position: 'relative',
    width: w && w !== 'auto' ? w : 'fit-content', // shrink-wrap by default instead of full-width block
    height: h && h !== 'auto' ? h : undefined,
    display: baseStyle?.display === 'none' ? 'none' : 'block', // obey if hidden!
  }

  return (
    <div
      ref={setRef}
      style={sortStyle}
      className={[
        'group/node rounded-sm outline-1 outline-offset-1 transition-colors',
        isSelected ? 'outline outline-violet-500' :
        isHovered  ? 'outline outline-neutral-400/40' :
        'outline-transparent',
      ].join(' ')}
      onClick={(e) => { e.stopPropagation(); selectNode(node.id) }}
      onMouseEnter={() => setHovered(node.id)}
      onMouseLeave={() => setHovered(null)}
    >
      {/* Selection toolbar — shown above selected element */}
      {isSelected && (
        <div
          className="absolute -top-7 left-0 z-30 flex items-center gap-1 bg-violet-600 rounded px-1.5 py-0.5 select-none"
          onMouseDown={(e) => e.stopPropagation()} // prevent drag from toolbar
        >
          <button
            {...listeners}
            {...attributes}
            className="text-white/70 hover:text-white cursor-grab active:cursor-grabbing p-0.5"
            title="Drag to reorder"
          >
            <GripVertical size={12} />
          </button>
          <span className="text-[10px] text-white font-medium px-1 border-x border-white/20">
            {node.label ?? node.type}
          </span>
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); duplicateNode(node.id) }}
            className="text-white/70 hover:text-white p-0.5"
            title="Duplicate"
          >
            <Copy size={11} />
          </button>
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); removeNode(node.id) }}
            className="text-white/70 hover:text-red-300 p-0.5"
            title="Delete"
          >
            <Trash2 size={11} />
          </button>
        </div>
      )}

      {/* 8 resize handles — all get a stable getEl callback */}
      {isSelected && HANDLES.map((h) => (
        <ResizeHandle key={h} nodeId={node.id} handle={h} getEl={getEl} />
      ))}

      {/* Rendered component */}
      {children}
    </div>
  )
}
