import type { LayoutNode } from './LayoutNode'
export interface PageMeta { id: string; name: string; path: string; title: string }
export interface Page extends PageMeta { rootNode: LayoutNode }
export interface LayoutTree { version: string; pages: Page[] }
