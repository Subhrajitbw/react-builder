import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { nanoid } from 'nanoid'
import type { EditorState } from '../types/EditorState'
import type { LayoutNode } from '../types/LayoutNode'
import type { Breakpoint, CustomBreakpoint } from '../types/Breakpoint'
import { BASE_BREAKPOINTS } from '../types/Breakpoint'
import type { LayoutTree, PageMeta } from '../types/LayoutTree'

const INIT: LayoutTree = {
  version: '1.0.0',
  pages: [{
    id: 'page-home', name: 'Home', path: '/', title: 'Home',
    rootNode: { id: 'root', type: 'Page', props: {}, style: {}, children: [] }
  }]
}

const find = (node: LayoutNode, id: string): LayoutNode | null => {
  if (node.id === id) return node
  for (const c of node.children ?? []) { const f = find(c, id); if (f) return f }
  return null
}

const remove = (node: LayoutNode, id: string): boolean => {
  if (!node.children) return false
  const i = node.children.findIndex(c => c.id === id)
  if (i !== -1) { node.children.splice(i, 1); return true }
  return node.children.some(c => remove(c, id))
}

const active = (s: { tree: LayoutTree; activePageId: string }) =>
  s.tree.pages.find(p => p.id === s.activePageId)

export const useEditorStore = create<EditorState>()(
  subscribeWithSelector(immer((set) => ({
    tree: { version: '1.0.0', pages: [] }, activePageId: '',
    selectedNodeId: null, hoveredNodeId: null,
    breakpoints: BASE_BREAKPOINTS, activeBreakpoint: 'desktop',
    isDragging: false, history: [INIT], historyIndex: 0,
    canvasWidth: 1440, canvasHeight: 900, isLandscape: false,

    addNode: (parentId, node, index) => set(s => {
      const p = active(s); if (!p) return
      const parent = find(p.rootNode, parentId); if (!parent) return
      if (!parent.children) parent.children = []
      const n = { ...node, id: node.id || nanoid(8) }
      index !== undefined ? parent.children.splice(index, 0, n) : parent.children.push(n)
    }),

    removeNode: (nodeId) => set(s => {
      const p = active(s); if (!p) return
      remove(p.rootNode, nodeId)
      if (s.selectedNodeId === nodeId) s.selectedNodeId = null
    }),

    moveNode: (nodeId, targetParentId, index) => set(s => {
      const p = active(s); if (!p) return
      const node = find(p.rootNode, nodeId); if (!node) return
      const clone = JSON.parse(JSON.stringify(node)) as LayoutNode
      remove(p.rootNode, nodeId)
      const target = find(p.rootNode, targetParentId); if (!target) return
      if (!target.children) target.children = []
      target.children.splice(index, 0, clone)
    }),

    updateProps: (nodeId, props) => set(s => {
      const p = active(s); if (!p) return
      const node = find(p.rootNode, nodeId)
      if (node) node.props = { ...node.props, ...props }
    }),

    updateStyle: (nodeId, style, bp: Breakpoint | 'base' = 'base') => set(s => {
      const p = active(s); if (!p) return
      const node = find(p.rootNode, nodeId); if (!node) return
      if (!(node.style as Record<string, unknown>)[bp])
        (node.style as Record<string, unknown>)[bp] = {}
      Object.assign((node.style as Record<string, unknown>)[bp] as object, style)
    }),

    updateClassName: (nodeId: string, className: string, bp: Breakpoint | 'base' = 'base') => set(s => {
      const p = active(s); if (!p) return
      const node = find(p.rootNode, nodeId); if (!node) return
      if (!node.className) node.className = {}
      node.className[bp] = className
    }),

    updateCustomCss: (nodeId: string, css: string, bp: Breakpoint | 'base' = 'base') => set(s => {
      const p = active(s); if (!p) return
      const node = find(p.rootNode, nodeId); if (!node) return
      if (!node.customCss) node.customCss = {}
      node.customCss[bp] = css
    }),

    duplicateNode: (nodeId) => set(s => {
      const p = active(s); if (!p) return
      const orig = find(p.rootNode, nodeId); if (!orig) return
      const clone = JSON.parse(JSON.stringify(orig)) as LayoutNode
      const regen = (n: LayoutNode) => { n.id = nanoid(8); n.children?.forEach(regen) }
      regen(clone)
      const fp = (node: LayoutNode, id: string): LayoutNode | null => {
        if (!node.children) return null
        if (node.children.some(c => c.id === id)) return node
        for (const c of node.children) { const r = fp(c, id); if (r) return r }
        return null
      }
      const parent = fp(p.rootNode, nodeId)
      if (!parent?.children) return
      const idx = parent.children.findIndex(c => c.id === nodeId)
      parent.children.splice(idx + 1, 0, clone)
    }),

    updateLabel: (nodeId, label) => set(s => {
      const p = active(s); if (!p) return
      const node = find(p.rootNode, nodeId); if (node) node.label = label
    }),

    selectNode: (id) => set(s => { s.selectedNodeId = id }),
    setHovered: (id) => set(s => { s.hoveredNodeId = id }),
    setDragging: (v) => set(s => { s.isDragging = v }),
    setBreakpoint: (bp) => set(s => { s.activeBreakpoint = bp }),

    addCustomBreakpoint: (bp: CustomBreakpoint) => set(s => {
      s.breakpoints.push(bp)
    }),
    removeCustomBreakpoint: (id: string) => set(s => {
      s.breakpoints = s.breakpoints.filter(b => b.id !== id)
      if (s.activeBreakpoint === id) s.activeBreakpoint = 'desktop'
    }),

    setCanvasDimensions: (width, height) => set(s => {
      s.canvasWidth = width
      s.canvasHeight = height
    }),
    toggleLandscape: () => set(s => {
      s.isLandscape = !s.isLandscape
      // immediately swap W and H
      const temp = s.canvasWidth
      s.canvasWidth = s.canvasHeight
      s.canvasHeight = temp
    }),

    addPage: (meta: PageMeta) => set(s => {
      s.tree.pages.push({ ...meta, rootNode: { id: nanoid(8), type: 'Page', props: {}, style: {}, children: [] } })
    }),
    removePage: (id) => set(s => {
      if (s.tree.pages.length <= 1) return
      s.tree.pages = s.tree.pages.filter(p => p.id !== id)
      if (s.activePageId === id) s.activePageId = s.tree.pages[0]!.id
    }),
    setActivePage: (id) => set(s => { s.activePageId = id }),

    loadTree: (tree) => set(s => {
      s.tree = tree; s.history = [tree]; s.historyIndex = 0
      s.activePageId = tree.pages[0]?.id ?? 'page-home'
    }),

    undo: () => set(s => {
      if (s.historyIndex <= 0) return
      s.historyIndex--
      s.tree = JSON.parse(JSON.stringify(s.history[s.historyIndex])) as LayoutTree
    }),
    redo: () => set(s => {
      if (s.historyIndex >= s.history.length - 1) return
      s.historyIndex++
      s.tree = JSON.parse(JSON.stringify(s.history[s.historyIndex])) as LayoutTree
    }),
  })))
)
