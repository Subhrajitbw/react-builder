import type { Plugin } from '@builder/plugin-sdk'
export const ShadcnPlugin: Plugin = {
  id: 'plugin-shadcn', name: 'Shadcn UI', version: '1.0.0',
  description: 'Run `npx shadcn@latest add button` then add component manifests here',
  components: []
}
export default ShadcnPlugin
