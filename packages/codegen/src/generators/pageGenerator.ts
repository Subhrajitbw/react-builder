import type { Page, LayoutNode } from '@builder/core'
import type { ComponentRegistry } from '@builder/registry'
import { resolveStyleToClasses } from '@builder/tailwind-engine'

function toJsx(node: LayoutNode, reg: ComponentRegistry, d = 2): string {
  const m = reg.get(node.type); const tag = m?.importName ?? node.type; const pad = ' '.repeat(d)
  const classes = resolveStyleToClasses(((node.style as Record<string,Record<string,string>>)['base']) ?? {})
  const pa = Object.entries(node.props).map(([k,v]) => typeof v==='string'?`${k}="${v}"`:typeof v==='boolean'?v?k:`${k}={false}`:`${k}={${JSON.stringify(v)}}`)
  if (classes) pa.push(`className="${classes}"`)
  const ps = pa.length ? ' '+pa.join(' ') : ''
  const kids = (node.children??[]).map(c=>toJsx(c,reg,d+2)).join('\n')
  if (!m?.allowsChildren && !node.children?.length) return `${pad}<${tag}${ps} />`
  return `${pad}<${tag}${ps}>\n${kids}\n${pad}</${tag}>`
}

function collectImports(node: LayoutNode, reg: ComponentRegistry): Map<string,string> {
  const map = new Map<string,string>()
  const walk = (n: LayoutNode) => { const m = reg.get(n.type); if (m) map.set(m.importName,m.importPath); n.children?.forEach(walk) }
  walk(node); return map
}

export function generatePageFile(page: Page, reg: ComponentRegistry): string {
  const imp = collectImports(page.rootNode, reg)
  const lines = Array.from(imp.entries()).map(([n,p])=>`import ${n} from '${p}'`).join('\n')
  const jsx = (page.rootNode.children??[]).map(c=>toJsx(c,reg,4)).join('\n')
  const name = page.name.replace(/\s+/g,'')
  return `${lines}\n\nexport default function ${name}Page() {\n  return (\n    <div>\n${jsx}\n    </div>\n  )\n}\n`
}
