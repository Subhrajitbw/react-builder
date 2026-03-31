'use client'

import { useEffect, useState, useMemo, useRef } from 'react'
import { useEditorStore } from '@builder/core'
import type { Project } from '@builder/core'
import type { ComponentManifest } from '@builder/plugin-sdk'
import {
  Search, ChevronDown, ChevronRight, Layers, Code2, Settings,
  Square, AlignJustify, Grid3x3, ArrowLeftRight,
  Type, Heading as HeadingIcon, MousePointerClick, Image, Link, Minus,
  Sparkles, MoveRight, ArrowDownCircle, Box, MonitorSmartphone, RotateCcw,
  Smartphone, Monitor, Tablet, Maximize, Plus, X
} from 'lucide-react'
import Script from 'next/script'
import {
  DndContext,
  useDraggable,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
  type DragMoveEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { renderNode } from '@builder/renderer'
import { CanvasNodeWrapper } from './CanvasNodeWrapper'
import { PropertiesPanel } from './PropertiesPanel'
import { DEVICES } from '@builder/core'

// Bootstrap the registry
import { globalRegistry } from '../lib/plugins/registry'

// ── Icon resolver ─────────────────────────────────────────────────────────────
const ICON_MAP: Record<string, React.ComponentType<{ size?: string | number; className?: string }>> = {
  Square, AlignJustify, Grid3x3, ArrowLeftRight,
  Type, Heading: HeadingIcon, MousePointerClick, Image, Link, Minus,
  Sparkles, MoveRight, ArrowDownCircle,
}

function ManifestIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = (name && ICON_MAP[name]) ? ICON_MAP[name]! : Box
  return <Icon size={11} className={className} />
}

// ── DraggableCard (sidebar item) ──────────────────────────────────────────────
function ComponentCard({ manifest }: { manifest: ComponentManifest }) {
  const addNode = useEditorStore((s) => s.addNode)

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `sidebar-${manifest.name}`,
    data: { manifest },
  })

  const dragStyle = transform
    ? { transform: CSS.Translate.toString(transform), touchAction: 'none' as const }
    : { touchAction: 'none' as const }

  function handleDoubleClick() {
    const defaultProps: Record<string, unknown> = {}
    for (const [key, schema] of Object.entries(manifest.props)) {
      if ('default' in schema) defaultProps[key] = schema.default
    }
    const store = useEditorStore.getState()
    const page = store.tree.pages.find((p) => p.id === store.activePageId)
    addNode(page?.rootNode.id ?? 'root', {
      id: '', type: manifest.name, props: defaultProps, style: { base: {} },
      children: manifest.allowsChildren ? [] : undefined,
    })
  }

  return (
    <div
      ref={setNodeRef}
      style={dragStyle}
      {...listeners}
      {...attributes}
      onDoubleClick={handleDoubleClick}
      className={[
        'flex items-center gap-2 px-2 py-1.5 rounded select-none transition-colors text-xs group',
        'cursor-grab active:cursor-grabbing text-neutral-300 hover:text-white hover:bg-neutral-800',
        isDragging ? 'opacity-30' : '',
      ].join(' ')}
    >
      <span className="w-5 h-5 flex items-center justify-center text-neutral-500 group-hover:text-neutral-300 shrink-0">
        <ManifestIcon name={manifest.icon} />
      </span>
      <span className="truncate">{manifest.label}</span>
    </div>
  )
}

// Floating ghost shown while dragging from sidebar
function DragGhost({ manifest }: { manifest: ComponentManifest }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-violet-600 text-white text-xs shadow-xl border border-violet-400 pointer-events-none">
      <ManifestIcon name={manifest.icon} className="text-violet-200" />
      <span className="font-medium">{manifest.label}</span>
    </div>
  )
}

// ── CategoryGroup ─────────────────────────────────────────────────────────────
function CategoryGroup({ categoryName, manifests }: { categoryName: string; manifests: ComponentManifest[] }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="mb-1">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-2 py-1.5 rounded text-[10px] font-semibold uppercase tracking-widest text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800/50 transition-colors"
      >
        <span>{categoryName}</span>
        <span className="flex items-center gap-1.5">
          <span className="text-neutral-700 font-normal normal-case tracking-normal">{manifests.length}</span>
          {open ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
        </span>
      </button>
      {open && (
        <div className="ml-1">
          {manifests.map((m) => <ComponentCard key={m.name} manifest={m} />)}
        </div>
      )}
    </div>
  )
}

// ── ComponentLibrary sidebar ──────────────────────────────────────────────────
function ComponentLibrary() {
  const [query, setQuery] = useState('')
  const byCategory = useMemo(() => globalRegistry.getByCategory(), [])

  const filtered = useMemo<Record<string, ComponentManifest[]>>(() => {
    if (!query.trim()) return byCategory
    const q = query.toLowerCase()
    const result: Record<string, ComponentManifest[]> = {}
    for (const [cat, manifests] of Object.entries(byCategory)) {
      const matched = manifests.filter(
        (m) => m.label.toLowerCase().includes(q) || m.name.toLowerCase().includes(q) ||
               m.keywords?.some((k) => k.toLowerCase().includes(q)),
      )
      if (matched.length > 0) result[cat] = matched
    }
    return result
  }, [query, byCategory])

  const totalCount = useMemo(() => Object.values(byCategory).reduce((acc, arr) => acc + arr.length, 0), [byCategory])
  const entries = Object.entries(filtered)

  return (
    <aside className="w-60 border-r border-neutral-800/80 bg-neutral-950 flex flex-col shrink-0">
      {/* Header */}
      <div className="px-3 pt-3 pb-2.5 border-b border-neutral-800/60 shrink-0">
        <div className="flex items-center justify-between mb-2.5">
          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Components</p>
          <span className="text-[9px] text-neutral-700 bg-neutral-800/60 px-1.5 py-0.5 rounded-full">{totalCount}</span>
        </div>
        <div className="relative">
          <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-600 pointer-events-none" />
          <input
            type="text"
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-7 pr-2 py-1.5 rounded-md bg-neutral-800/70 border border-neutral-700/60 text-xs text-white placeholder:text-neutral-600 outline-none focus:border-violet-500/70 focus:bg-neutral-800 transition-all"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-1.5">
        {entries.length === 0 ? (
          <p className="text-xs text-neutral-600 text-center py-8">
            {query ? `No results for "${query}"` : 'No components loaded'}
          </p>
        ) : entries.map(([cat, manifests]) => (
          <CategoryGroup key={cat} categoryName={cat} manifests={manifests} />
        ))}
      </div>
      <div className="px-3 py-2 border-t border-neutral-800/60 shrink-0">
        <p className="text-[9px] text-neutral-700 text-center">Drag to canvas · double-click to add</p>
      </div>
    </aside>
  )
}

// ── EditorShell ───────────────────────────────────────────────────────────────
interface Props { project: Project }

export function EditorShell({ project }: Props) {
  const loadTree       = useEditorStore((s) => s.loadTree)
  const addNode        = useEditorStore((s) => s.addNode)
  const moveNode       = useEditorStore((s) => s.moveNode)
  const selectNode     = useEditorStore((s) => s.selectNode)
  const activePageId   = useEditorStore((s) => s.activePageId)
  const tree           = useEditorStore((s) => s.tree)
  const activeBreakpoint = useEditorStore((s) => s.activeBreakpoint)
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const activePage     = tree.pages.find((p) => p.id === activePageId)
  const breakpoints  = useEditorStore((s) => s.breakpoints)
  const setBreakpoint = useEditorStore((s) => s.setBreakpoint)
  const addCustomBreakpoint = useEditorStore((s) => s.addCustomBreakpoint)
  const removeCustomBreakpoint = useEditorStore((s) => s.removeCustomBreakpoint)

  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const isLandscape = useEditorStore((s) => s.isLandscape)
  const setCanvasDimensions = useEditorStore((s) => s.setCanvasDimensions)
  const toggleLandscape = useEditorStore((s) => s.toggleLandscape)

  const [bottomTab, setBottomTab] = useState<'layers' | 'code'>('layers')
  const [isBreakpointModalOpen, setIsBreakpointModalOpen] = useState(false)
  const [newBpName, setNewBpName] = useState('')
  const [newBpWidth, setNewBpWidth] = useState(canvasWidth)
  const [bottomOpen, setBottomOpen]         = useState(false)
  const [draggingManifest, setDraggingManifest] = useState<ComponentManifest | null>(null)
  const [isOverCanvas, setIsOverCanvas]     = useState(false)
  const canvasAreaRef = useRef<HTMLDivElement>(null)

  const [resizing, setResizing] = useState<'w'|'h'|'both'|null>(null)

  useEffect(() => {
    if (!resizing) return
    const handleMove = (e: PointerEvent) => {
      e.preventDefault()
      const s = useEditorStore.getState()
      if (resizing === 'w' || resizing === 'both') {
        s.setCanvasDimensions(Math.max(320, s.canvasWidth + e.movementX * 2), s.canvasHeight)
      }
      if (resizing === 'h' || resizing === 'both') {
        s.setCanvasDimensions(s.canvasWidth, Math.max(320, s.canvasHeight + e.movementY))
      }
    }
    const handleUp = () => setResizing(null)
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }
  }, [resizing])

  useEffect(() => { loadTree(project.tree) }, [project._id, loadTree])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  )

  function isPointerOverCanvas(clientX: number, clientY: number) {
    if (!canvasAreaRef.current) return false
    const rect = canvasAreaRef.current.getBoundingClientRect()
    return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom
  }

  function handleDragStart(event: DragStartEvent) {
    // Only show overlay for sidebar drags (not canvas node sorting)
    const manifest = event.active.data.current?.manifest as ComponentManifest | undefined
    setDraggingManifest(manifest ?? null)
    setIsOverCanvas(false)
  }

  function handleDragMove(event: DragMoveEvent) {
    if (!draggingManifest) return // skip canvas reorder moves
    const pe = event.activatorEvent as PointerEvent
    setIsOverCanvas(isPointerOverCanvas(pe.clientX + event.delta.x, pe.clientY + event.delta.y))
  }

  function handleDragEnd(event: DragEndEvent) {
    setDraggingManifest(null)
    setIsOverCanvas(false)

    const { active, over } = event

    // ── Canvas reorder ──────────────────────────────────────────────────────
    const isCanvasNode = active.data.current?.type === 'canvas-node'
    if (isCanvasNode && over && over.id !== active.id) {
      const store = useEditorStore.getState()
      const page  = store.tree.pages.find((p) => p.id === store.activePageId)
      if (!page) return
      const children = page.rootNode.children ?? []
      const oldIdx   = children.findIndex((c) => c.id === active.id)
      const newIdx   = children.findIndex((c) => c.id === over.id)
      if (oldIdx !== -1 && newIdx !== -1) {
        const reordered = arrayMove(children, oldIdx, newIdx)
        // Use moveNode for each: simplest is to just call moveNode to target parent
        moveNode(String(active.id), page.rootNode.id, newIdx)
      }
      return
    }

    // ── Sidebar drop onto canvas ────────────────────────────────────────────
    const manifest = event.active.data.current?.manifest as ComponentManifest | undefined
    if (!manifest) return

    const pe     = event.activatorEvent as PointerEvent
    const finalX = pe.clientX + event.delta.x
    const finalY = pe.clientY + event.delta.y
    if (!isPointerOverCanvas(finalX, finalY)) return

    const defaultProps: Record<string, unknown> = {}
    for (const [key, schema] of Object.entries(manifest.props)) {
      if ('default' in schema) defaultProps[key] = schema.default
    }

    const store   = useEditorStore.getState()
    const page    = store.tree.pages.find((p) => p.id === store.activePageId)
    const parentId = page?.rootNode.id ?? 'root'

    addNode(parentId, {
      id: '', type: manifest.name, props: defaultProps,
      style: { base: {} },
      children: manifest.allowsChildren ? [] : undefined,
    })
  }

  if (!activePage) return null

  const children  = activePage.rootNode.children ?? []
  const childIds  = children.map((c) => c.id)
  const hasChildren = children.length > 0

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragMove={handleDragMove} onDragEnd={handleDragEnd}>
      <div
        className="flex flex-col h-screen bg-neutral-950 font-sans selection:bg-violet-500/30"
        onClick={() => selectNode(null)} // deselect on canvas bg click
      >
        <Script src="https://cdn.tailwindcss.com" strategy="beforeInteractive" />

        {/* ── Topbar ── */}
        <header className="h-11 border-b border-neutral-800/80 flex items-center justify-between px-4 shrink-0 bg-neutral-950">
          <div className="flex items-center gap-2.5">
            <a href="/" className="flex items-center gap-1.5 text-neutral-500 hover:text-white text-xs transition-colors group">
              <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
              Projects
            </a>
            <span className="text-neutral-800">/</span>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-violet-500" />
              <span className="text-sm font-semibold tracking-tight">{project.name}</span>
            </div>
          </div>

          {/* ── Breakpoint switcher (center) ── */}
          <div className="flex items-center gap-0.5 bg-neutral-900 border border-neutral-800 rounded-lg p-0.5">
            {breakpoints.map((bp) => (
              <div key={bp.id} className="relative group/bp flex items-center">
                <button
                  onClick={() => {
                    setBreakpoint(bp.id)
                    setCanvasDimensions(bp.width, bp.icon === 'mobile' ? 812 : bp.icon === 'tablet' ? 1024 : bp.icon === 'desktop' ? 900 : canvasHeight)
                  }}
                  className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all flex items-center gap-1.5 ${
                    activeBreakpoint === bp.id
                      ? 'bg-neutral-800 text-white shadow-sm ring-1 ring-neutral-700/50'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
                  }`}
                >
                  {bp.icon === 'mobile' && <Smartphone size={12} />}
                  {bp.icon === 'tablet' && <Tablet size={12} />}
                  {bp.icon === 'desktop' && <Monitor size={12} />}
                  {bp.icon === 'responsive' && <Maximize size={12} />}
                  {!bp.icon && <MonitorSmartphone size={12} />}
                  {bp.name}
                </button>
                {/* Delete overlay for custom breakpoints on hover */}
                {!bp.icon && (
                  <button 
                    className="absolute -top-1.5 -right-1.5 p-0.5 bg-red-500/20 text-red-500 rounded-full opacity-0 group-hover/bp:opacity-100 hover:bg-red-500 hover:text-white transition-all z-10"
                    onClick={(e) => {
                      e.stopPropagation()
                      removeCustomBreakpoint(bp.id)
                    }}
                  >
                    <X size={10} />
                  </button>
                )}
              </div>
            ))}
            
            <div className="w-px h-4 bg-neutral-800 mx-1" />
            
            <button
              onClick={() => {
                setNewBpName(`${canvasWidth}px`)
                setNewBpWidth(canvasWidth)
                setIsBreakpointModalOpen(true)
              }}
              title="Add custom Breakpoint"
              className="p-1.5 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800/50 transition-colors"
            >
              <Plus size={14} />
            </button>

            {/* ── Add Breakpoint Modal ── */}
            {isBreakpointModalOpen && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl w-80 overflow-hidden animate-in fade-in zoom-in duration-200">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800">
                    <h3 className="text-sm font-semibold text-white">Add Breakpoint</h3>
                    <button onClick={() => setIsBreakpointModalOpen(false)} className="text-neutral-500 hover:text-white transition-colors">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="p-4 flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase tracking-wider font-bold text-neutral-500">Breakpoint Name</label>
                      <input 
                        type="text" 
                        value={newBpName}
                        onChange={e => setNewBpName(e.target.value)}
                        placeholder="e.g. Ultra Wide"
                        autoFocus
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase tracking-wider font-bold text-neutral-500">Width (pixels)</label>
                      <input 
                        type="number" 
                        value={newBpWidth}
                        onChange={e => setNewBpWidth(Number(e.target.value))}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all"
                      />
                    </div>
                    <button 
                      onClick={() => {
                        if (!newBpName || !newBpWidth) return
                        const id = 'custom-' + Math.random().toString(36).substring(2, 6)
                        addCustomBreakpoint({ id, name: newBpName, width: newBpWidth })
                        setBreakpoint(id)
                        setIsBreakpointModalOpen(false)
                      }}
                      className="w-full bg-violet-600 hover:bg-violet-500 text-white py-2.5 rounded-lg text-sm font-medium shadow-lg shadow-violet-500/20 transition-all mt-2"
                    >
                      Create Breakpoint
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button className="text-[11px] px-3 py-1.5 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white border border-neutral-700/50 transition-all">Preview</button>
            <button className="text-[11px] px-3 py-1.5 rounded-md bg-violet-600 hover:bg-violet-500 text-white border border-violet-500/50 transition-all font-medium">Export</button>
          </div>
        </header>

        {/* ── Main row ── */}
        <div className="flex flex-1 overflow-hidden">

          {/* LEFT — component library */}
          <ComponentLibrary />

          {/* CENTER — canvas */}
          <main className="flex-1 flex flex-col overflow-hidden bg-neutral-950">

            {/* Device Toolbar */}
            <div className="h-10 border-b border-neutral-800/80 bg-neutral-900/50 flex items-center justify-center gap-4 shrink-0 px-4">
              <div className="flex items-center gap-2">
                <MonitorSmartphone size={14} className="text-neutral-400" />
                <select 
                  className="bg-transparent text-xs text-neutral-300 outline-none border-none cursor-pointer appearance-none hover:text-white"
                  onChange={(e) => {
                    const preset = DEVICES.find(d => d.name === e.target.value)
                    if (preset) {
                      setBreakpoint(preset.type)
                      setCanvasDimensions(preset.width, preset.height)
                    }
                  }}
                  value={DEVICES.find(d => d.width === canvasWidth && d.height === canvasHeight)?.name ?? 'Custom'}
                >
                  <option value="Custom">Custom</option>
                  {DEVICES.map(d => (
                    <option key={d.name} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div className="w-px h-4 bg-neutral-800" />

              <div className="flex items-center gap-1.5 text-xs text-neutral-400 font-mono">
                <input 
                  type="number" 
                  value={canvasWidth}
                  onChange={e => setCanvasDimensions(Number(e.target.value), canvasHeight)}
                  className="w-12 bg-transparent text-center outline-none hover:text-white focus:text-violet-400 focus:bg-neutral-900 rounded"
                />
                <span className="opacity-50">×</span>
                <input 
                  type="number" 
                  value={canvasHeight}
                  onChange={e => setCanvasDimensions(canvasWidth, Number(e.target.value))}
                  className="w-12 bg-transparent text-center outline-none hover:text-white focus:text-violet-400 focus:bg-neutral-900 rounded"
                />
              </div>

              <div className="w-px h-4 bg-neutral-800" />

              <button 
                onClick={toggleLandscape}
                className={`p-1.5 rounded transition-colors ${isLandscape ? 'bg-violet-500/20 text-violet-400' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
                title="Rotate Canvas"
              >
                <RotateCcw size={14} />
              </button>
            </div>

            {/* Canvas scroll area – hit-tested for sidebar drops */}
            <div
              ref={canvasAreaRef}
              className="flex-1 overflow-auto p-10 flex justify-center items-start"
              style={{
                backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            >
              <div
                className={[
                  'bg-neutral-900 border border-neutral-800 rounded-xl shadow-[0_8px_64px_rgba(0,0,0,0.6)] ease-out relative flex flex-col',
                  resizing ? '' : 'transition-all duration-300',
                  isOverCanvas ? 'ring-2 ring-violet-500 ring-offset-4 ring-offset-transparent' : '',
                ].join(' ')}
                style={{ 
                  width: canvasWidth,
                  minHeight: canvasHeight
                }}
                onClick={(e) => e.stopPropagation()} // don't deselect when clicking canvas bg
              >
                {/* Drag Handles (Responsive Mode Only) */}
                {activeBreakpoint === 'responsive' && (
                  <>
                    <div 
                      className="absolute right-[-6px] top-1/2 -translate-y-1/2 w-3 h-12 cursor-ew-resize opacity-0 hover:opacity-100 flex items-center justify-center z-50 group"
                      onPointerDown={() => setResizing('w')}
                    >
                      <div className="w-1 h-full bg-violet-500 rounded-full group-hover:scale-x-150 transition-transform" />
                    </div>
                    <div 
                      className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 h-3 w-12 cursor-ns-resize opacity-0 hover:opacity-100 flex items-center justify-center z-50 group"
                      onPointerDown={() => setResizing('h')}
                    >
                      <div className="h-1 w-full bg-violet-500 rounded-full group-hover:scale-y-150 transition-transform" />
                    </div>
                    <div 
                      className="absolute bottom-[-8px] right-[-8px] w-5 h-5 cursor-nwse-resize opacity-0 hover:opacity-100 flex items-end justify-end p-1 z-50"
                      onPointerDown={() => setResizing('both')}
                    >
                      <div className="w-2.5 h-2.5 bg-violet-500 rounded-br-lg" />
                    </div>
                  </>
                )}
                {/* Transparent drag-capture overlay during a sidebar drag */}
                {!!draggingManifest && (
                  <div className="absolute inset-0 z-50 rounded-lg" />
                )}

                {!hasChildren ? (
                  <div className={[
                    'flex flex-col items-center justify-center absolute inset-0 rounded-lg border-2 border-dashed transition-colors',
                    isOverCanvas ? 'border-violet-400 bg-violet-50/20 text-violet-600' : 'border-neutral-200 text-neutral-400',
                  ].join(' ')}>
                    <div className="text-4xl mb-3">{isOverCanvas ? '↓' : '⊕'}</div>
                    <p className="text-sm font-medium">{isOverCanvas ? 'Release to add' : 'Drop components here'}</p>
                    <p className="text-xs mt-1 opacity-60">{isOverCanvas ? '' : 'or double-click a component in the sidebar'}</p>
                  </div>
                ) : (
                  <div className="p-4">
                    <SortableContext items={childIds} strategy={verticalListSortingStrategy}>
                      {children.map((child) => (
                        <CanvasNodeWrapper key={child.id} node={child}>
                          {renderNode(child, globalRegistry, activeBreakpoint as never, {})}
                        </CanvasNodeWrapper>
                      ))}
                    </SortableContext>
                  </div>
                )}
              </div>
            </div>
          </main>

          {/* RIGHT — property editor */}
          <aside
            className="w-72 border-l border-neutral-800 bg-neutral-900 flex flex-col shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 py-2.5 border-b border-neutral-800 flex items-center gap-2 shrink-0">
              <Settings size={12} className="text-neutral-500" />
              <p className="text-[10px] font-semibold text-neutral-500 uppercase tracking-widest">Properties</p>
            </div>
            <PropertiesPanel />
          </aside>
        </div>

        {/* ── Bottom panel — collapsible ── */}
        <div className={`border-t border-neutral-800 bg-neutral-950 shrink-0 transition-all duration-200 ${bottomOpen ? 'h-56' : 'h-8'}`}>

          {/* Tab bar — always visible, click toggles panel open/close */}
          <div className="h-8 flex items-center border-b border-neutral-800/60 px-1 gap-0.5">
            {(['layers', 'code'] as const).map((tab) => {
              const Icon = tab === 'layers' ? Layers : Code2
              const label = tab === 'layers' ? 'Layers' : 'Code'
              const isActive = bottomTab === tab
              const isOpen = bottomOpen && isActive
              return (
                <button
                  key={tab}
                  onClick={() => {
                    if (bottomTab === tab) {
                      setBottomOpen(o => !o) // toggle same tab
                    } else {
                      setBottomTab(tab)
                      setBottomOpen(true)
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 h-full text-[10px] font-semibold uppercase tracking-widest transition-colors border-t-2 ${
                    isOpen
                      ? 'text-white border-violet-500'
                      : 'text-neutral-600 border-transparent hover:text-neutral-400'
                  }`}
                >
                  <Icon size={10} />{label}
                </button>
              )
            })}
            <div className="flex-1" />
            {/* component count badge */}
            {children.length > 0 && (
              <span className="text-[9px] text-neutral-700 px-2">{children.length} component{children.length > 1 ? 's' : ''}</span>
            )}
          </div>

          {/* Panel content */}
          {bottomOpen && (
            <div className="flex h-[calc(100%-2rem)] overflow-hidden">
              {bottomTab === 'layers' && (
                <div className="w-72 border-r border-neutral-800 overflow-y-auto">
                  <div className="p-2">
                    {children.length === 0 ? (
                      <p className="text-[11px] text-neutral-600 px-2 py-3 text-center">No components yet</p>
                    ) : children.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => selectNode(c.id)}
                        className={`w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-all ${
                          selectedNodeId === c.id
                            ? 'bg-violet-600/15 text-violet-300 border border-violet-500/20'
                            : 'text-neutral-500 hover:bg-neutral-800/60 hover:text-neutral-200 border border-transparent'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          selectedNodeId === c.id ? 'bg-violet-400' : 'bg-neutral-600'
                        }`} />
                        <span className="truncate">{c.label ?? c.type}</span>
                        <span className="ml-auto text-[9px] text-neutral-700 font-mono shrink-0">{c.type}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {bottomTab === 'code' && (
                <div className="flex-1 overflow-auto p-4">
                  <p className="text-xs text-neutral-600 font-mono">// Code preview coming soon</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Drag overlay — ghost pill following cursor (sidebar drags only) */}
      <DragOverlay dropAnimation={null}>
        {draggingManifest ? <DragGhost manifest={draggingManifest} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
