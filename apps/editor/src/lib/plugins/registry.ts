'use client'

/**
 * Registry initializer — runs once on the client when the editor boots.
 *
 * Loads all known plugins into globalRegistry via PluginLoader.
 * Import this module at the top of EditorShell.tsx to ensure the registry
 * is populated before any component renders.
 *
 * New plugins: add them to the `ALL_PLUGINS` array below.
 */

import { globalRegistry } from '@builder/registry'
import { PluginLoader } from '@builder/plugin-sdk'
import BuiltinPlugin from './builtin'
import MuiPlugin from '@builder/plugin-mui'
import GsapPlugin from '@builder/plugin-gsap'

const loader = new PluginLoader((manifest) => globalRegistry.register(manifest))

loader.loadMany([
  BuiltinPlugin,
  MuiPlugin,
  GsapPlugin,
])

export { globalRegistry }
