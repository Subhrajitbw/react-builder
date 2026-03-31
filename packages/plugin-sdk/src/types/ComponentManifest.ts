import type { ComponentType, LazyExoticComponent } from 'react'
import type { PropSchemaMap } from './PropSchema'
export interface PeerDependency { name: string; version: string }
export interface ComponentManifest {
  name: string; label: string; category: string; icon?: string
  importPath: string; importName: string; importIsDefault: boolean
  component: ComponentType<Record<string,unknown>> | LazyExoticComponent<ComponentType<Record<string,unknown>>>
  props: PropSchemaMap; allowsChildren: boolean
  peerDependency?: PeerDependency; keywords?: string[]
}
