import type { LayoutTree } from './LayoutTree'
export interface Project {
  _id?: string; name: string; description: string
  tree: LayoutTree; createdAt: Date; updatedAt: Date
}
