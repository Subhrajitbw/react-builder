import type { ComponentManifest } from './ComponentManifest'
export interface Plugin {
  id: string; name: string; version: string
  description?: string; author?: string; components: ComponentManifest[]
}
