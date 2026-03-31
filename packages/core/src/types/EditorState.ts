import type { LayoutTree, PageMeta } from './LayoutTree'
import type { LayoutNode } from './LayoutNode'
import type { Breakpoint, CustomBreakpoint } from './Breakpoint'
export interface EditorState {
  tree: LayoutTree; activePageId: string
  selectedNodeId: string | null; hoveredNodeId: string | null
  breakpoints: CustomBreakpoint[]; activeBreakpoint: Breakpoint; isDragging: boolean
  history: LayoutTree[]; historyIndex: number

  canvasWidth: number; canvasHeight: number; isLandscape: boolean

  addNode(parentId: string, node: LayoutNode, index?: number): void
  removeNode(nodeId: string): void
  moveNode(nodeId: string, targetParentId: string, index: number): void
  updateProps: (nodeId: string, props: Record<string, unknown>) => void
  updateStyle: (nodeId: string, style: Record<string, unknown>, breakpoint?: Breakpoint | 'base') => void
  updateClassName: (nodeId: string, className: string, breakpoint?: Breakpoint | 'base') => void
  updateCustomCss: (nodeId: string, css: string, breakpoint?: Breakpoint | 'base') => void
  duplicateNode: (nodeId: string) => void
  updateLabel(nodeId: string, label: string): void
  selectNode(id: string | null): void
  setHovered(id: string | null): void
  setDragging(val: boolean): void
  setBreakpoint(bp: Breakpoint): void
  addCustomBreakpoint(bp: CustomBreakpoint): void
  removeCustomBreakpoint(id: string): void
  setCanvasDimensions(width: number, height: number): void
  toggleLandscape(): void
  addPage(page: PageMeta): void
  removePage(pageId: string): void
  setActivePage(pageId: string): void
  loadTree(tree: LayoutTree): void
  undo(): void
  redo(): void
}
