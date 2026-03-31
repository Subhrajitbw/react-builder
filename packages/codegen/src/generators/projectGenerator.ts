import type { LayoutTree } from '@builder/core'
import type { ComponentRegistry } from '@builder/registry'
import { generatePageFile } from './pageGenerator'
export interface ExportedFile { path: string; content: string }
export function generateProject(tree: LayoutTree, reg: ComponentRegistry, name = 'my-app'): ExportedFile[] {
  const files: ExportedFile[] = []
  for (const page of tree.pages)
    files.push({ path: `src/pages/${page.name.replace(/\s+/g,'')}.tsx`, content: generatePageFile(page, reg) })
  const slug = name.toLowerCase().replace(/\s+/g,'-')
  const imp = tree.pages.map(p=>`import ${p.name.replace(/\s+/g,'')}Page from './pages/${p.name.replace(/\s+/g,'')}'`).join('\n')
  const routes = tree.pages.map(p=>`      <Route path="${p.path}" element={<${p.name.replace(/\s+/g,'')}Page />} />`).join('\n')
  files.push({ path: 'src/App.tsx', content: `import { BrowserRouter, Routes, Route } from 'react-router-dom'\n${imp}\nexport default function App() { return (<BrowserRouter><Routes>\n${routes}\n</Routes></BrowserRouter>) }\n` })
  files.push({ path: 'src/main.tsx', content: `import React from 'react'\nimport ReactDOM from 'react-dom/client'\nimport App from './App'\nimport './index.css'\nReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)\n` })
  files.push({ path: 'src/index.css', content: '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n' })
  const deps: Record<string,string> = { react:'^18.3.0','react-dom':'^18.3.0','react-router-dom':'^6.24.0' }
  for (const m of reg.getAll()) if (m.peerDependency) deps[m.peerDependency.name] = m.peerDependency.version
  files.push({ path: 'package.json', content: JSON.stringify({ name: slug, version: '0.0.1', type: 'module', scripts: { dev:'vite', build:'tsc && vite build', preview:'vite preview' }, dependencies: deps, devDependencies: { '@types/react':'^18.3.0','@types/react-dom':'^18.3.0','@vitejs/plugin-react':'^4.3.0', autoprefixer:'^10.4.19', postcss:'^8.4.39', tailwindcss:'^3.4.0', typescript:'^5.5.0', vite:'^5.3.0' } }, null, 2) })
  files.push({ path: 'index.html', content: `<!DOCTYPE html>\n<html lang="en">\n  <head><meta charset="UTF-8" /><title>${name}</title></head>\n  <body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body>\n</html>\n` })
  return files
}
