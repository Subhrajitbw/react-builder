import type { ComponentManifest } from '@builder/plugin-sdk'
export class ComponentRegistry {
  private m = new Map<string, ComponentManifest>()
  register(manifest: ComponentManifest): void { this.m.set(manifest.name, manifest) }
  get(name: string): ComponentManifest | undefined { return this.m.get(name) }
  getAll(): ComponentManifest[] { return Array.from(this.m.values()) }
  getByCategory(): Record<string, ComponentManifest[]> {
    const out: Record<string, ComponentManifest[]> = {}
    for (const m of this.m.values()) { if (!out[m.category]) out[m.category] = []; out[m.category]!.push(m) }
    return out
  }
}
export const globalRegistry = new ComponentRegistry()
