import type { Plugin } from './types/Plugin'
import type { ComponentManifest } from './types/ComponentManifest'
type CB = (m: ComponentManifest) => void
export class PluginLoader {
  private loaded = new Map<string, Plugin>()
  constructor(private onRegister: CB) {}
  load(plugin: Plugin): void {
    if (this.loaded.has(plugin.id)) return
    this.loaded.set(plugin.id, plugin)
    plugin.components.forEach(m => this.onRegister(m))
    console.log(`[PluginLoader] ${plugin.name} v${plugin.version}`)
  }
  loadMany(plugins: Plugin[]): void { plugins.forEach(p => this.load(p)) }
  getLoaded(): Plugin[] { return Array.from(this.loaded.values()) }
}
