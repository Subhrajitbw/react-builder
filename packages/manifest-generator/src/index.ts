import * as ts from 'typescript'
import type { PropSchema } from '@builder/plugin-sdk'

// ---------------------------------------------------------------------------
// Public surface — re-exported types
// ---------------------------------------------------------------------------

export interface PackageMeta {
  name: string
  version: string
  description: string
  types?: string
}

export interface ParsedProp {
  name: string
  type: 'string' | 'number' | 'boolean' | 'enum' | 'node' | 'unknown'
  enumValues?: string[]
  jsDoc?: string
  optional: boolean
}

export interface ParsedComponent {
  name: string        // e.g. "ButtonProps" → component name "Button"
  exportName: string  // named export or "default"
  isDefault: boolean
  props: ParsedProp[]
  warnings: string[]
}

export interface GenerateManifestResult {
  packageName: string
  version: string
  components: ParsedComponent[]
  code: string
}

// ---------------------------------------------------------------------------
// Step 1 — Fetch package metadata from the npm registry
// ---------------------------------------------------------------------------

export async function fetchPackageMeta(packageName: string): Promise<PackageMeta> {
  const url = `https://registry.npmjs.org/${encodeURIComponent(packageName)}/latest`
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`npm registry returned ${res.status} for "${packageName}"`)
  }
  const data = (await res.json()) as Record<string, unknown>
  return {
    name: data['name'] as string,
    version: data['version'] as string,
    description: (data['description'] as string | undefined) ?? '',
    types: (data['types'] as string | undefined) ?? (data['typings'] as string | undefined),
  }
}

// ---------------------------------------------------------------------------
// Step 2 — Download + parse TypeScript declarations
// ---------------------------------------------------------------------------

async function fetchDts(packageName: string): Promise<string | null> {
  // Try common paths for type declaration files
  const candidates = [
    `https://unpkg.com/${packageName}/index.d.ts`,
    `https://unpkg.com/@types/${packageName.replace(/^@[^/]+\//, '')}/index.d.ts`,
    `https://unpkg.com/${packageName}/dist/index.d.ts`,
    `https://unpkg.com/${packageName}/src/index.d.ts`,
  ]

  for (const url of candidates) {
    const res = await fetch(url)
    if (res.ok) {
      const text = await res.text()
      // Simple heuristic — must contain at least one interface/type declaration
      if (text.includes('interface ') || text.includes('type ') || text.includes('export ')) {
        return text
      }
    }
  }
  return null
}

function parseDts(source: string): ParsedComponent[] {
  const sourceFile = ts.createSourceFile(
    'index.d.ts',
    source,
    ts.ScriptTarget.Latest,
    true,
  )

  const components: ParsedComponent[] = []

  function visit(node: ts.Node): void {
    // Look for exported interfaces whose names end in "Props"
    if (
      ts.isInterfaceDeclaration(node) &&
      node.name.text.endsWith('Props') &&
      node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      const componentName = node.name.text.slice(0, -5) // strip "Props"
      const parsedProps: ParsedProp[] = []
      const warnings: string[] = []

      for (const member of node.members) {
        if (!ts.isPropertySignature(member)) continue
        const propName = member.name.getText(sourceFile)
        const optional = member.questionToken !== undefined
        const jsDoc = ts
          .getJSDocCommentsAndTags(member)
          .map(tag => tag.getText(sourceFile))
          .join(' ')
          .trim()

        if (!member.type) {
          warnings.push(`Skipping "${propName}": no type annotation`)
          continue
        }

        const parsed = mapTsTypeToParsedProp(member.type, propName, optional, jsDoc, warnings, sourceFile)
        parsedProps.push(parsed)
      }

      components.push({
        name: componentName,
        exportName: componentName,
        isDefault: false,
        props: parsedProps,
        warnings,
      })
    }

    ts.forEachChild(node, visit)
  }

  ts.forEachChild(sourceFile, visit)
  return components
}

function mapTsTypeToParsedProp(
  typeNode: ts.TypeNode,
  name: string,
  optional: boolean,
  jsDoc: string,
  warnings: string[],
  sourceFile: ts.SourceFile,
): ParsedProp {
  // boolean
  if (
    typeNode.kind === ts.SyntaxKind.BooleanKeyword ||
    (ts.isTypeReferenceNode(typeNode) && typeNode.typeName.getText(sourceFile) === 'boolean')
  ) {
    return { name, type: 'boolean', optional, jsDoc }
  }

  // number
  if (typeNode.kind === ts.SyntaxKind.NumberKeyword) {
    return { name, type: 'number', optional, jsDoc }
  }

  // string
  if (typeNode.kind === ts.SyntaxKind.StringKeyword) {
    return { name, type: 'string', optional, jsDoc }
  }

  // ReactNode / JSX.Element / React.ReactNode
  if (ts.isTypeReferenceNode(typeNode)) {
    const ref = typeNode.typeName.getText(sourceFile)
    if (ref === 'ReactNode' || ref === 'React.ReactNode' || ref === 'JSX.Element') {
      return { name, type: 'node', optional, jsDoc }
    }
  }

  // Union type — check for string literals (enum)
  if (ts.isUnionTypeNode(typeNode)) {
    const literals: string[] = []
    let allStrings = true

    for (const t of typeNode.types) {
      if (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal)) {
        literals.push(t.literal.text)
      } else if (t.kind !== ts.SyntaxKind.UndefinedKeyword && t.kind !== ts.SyntaxKind.NullKeyword) {
        allStrings = false
      }
    }

    if (allStrings && literals.length > 0) {
      return { name, type: 'enum', enumValues: literals, optional, jsDoc }
    }

    // Mixed union — try to pick out the most meaningful base type
    const hasString = typeNode.types.some(t => t.kind === ts.SyntaxKind.StringKeyword)
    if (hasString) return { name, type: 'string', optional, jsDoc }

    const hasBool = typeNode.types.some(t => t.kind === ts.SyntaxKind.BooleanKeyword)
    if (hasBool) return { name, type: 'boolean', optional, jsDoc }

    const hasNumber = typeNode.types.some(t => t.kind === ts.SyntaxKind.NumberKeyword)
    if (hasNumber) return { name, type: 'number', optional, jsDoc }
  }

  warnings.push(`Skipping "${name}": complex/unknown type`)
  return { name, type: 'unknown', optional, jsDoc }
}

export async function parseTypesFromPackage(packageName: string): Promise<ParsedComponent[]> {
  const dts = await fetchDts(packageName)
  if (!dts) return []
  return parseDts(dts)
}

// ---------------------------------------------------------------------------
// Step 3 — Map ParsedProp → PropSchema
// ---------------------------------------------------------------------------

export function mapPropToSchema(prop: ParsedProp): PropSchema | null {
  switch (prop.type) {
    case 'string':
      return { type: 'string', control: 'text', label: prop.name, default: '' }
    case 'number':
      return { type: 'number', control: 'number', label: prop.name, default: 0 }
    case 'boolean':
      return { type: 'boolean', control: 'toggle', label: prop.name, default: false }
    case 'enum':
      return {
        type: 'enum',
        control: (prop.enumValues?.length ?? 0) <= 4 ? 'button' : 'select',
        label: prop.name,
        default: prop.enumValues?.[0] ?? '',
        options: prop.enumValues ?? [],
      }
    case 'node':
      return { type: 'node', control: 'slot', label: prop.name }
    default:
      return null   // unknown — skip
  }
}

// ---------------------------------------------------------------------------
// Step 4 — Generate TypeScript manifest source code
// ---------------------------------------------------------------------------

export function generateManifestCode(
  packageName: string,
  version: string,
  components: ParsedComponent[],
  category: string,
): string {
  const safeId = packageName.replace(/[^a-zA-Z0-9]/g, '-')

  const manifestComponents = components
    .filter(c => c.props.length > 0)
    .map(c => {
      const schemaEntries = c.props
        .map(p => {
          const schema = mapPropToSchema(p)
          if (!schema) return null
          const schemaStr = JSON.stringify(schema)
          return `      ${p.name}: ${schemaStr},`
        })
        .filter(Boolean)
        .join('\n')

      const importDecl = c.isDefault
        ? `import(${JSON.stringify(packageName)})`
        : `import(${JSON.stringify(packageName)}).then(m => ({ default: m.${c.exportName} }))`

      return `  {
    name: ${JSON.stringify(c.name)},
    label: ${JSON.stringify(c.name)},
    category: ${JSON.stringify(category)},
    importPath: ${JSON.stringify(packageName)},
    importName: ${JSON.stringify(c.exportName)},
    importIsDefault: ${c.isDefault},
    component: lazy(() => ${importDecl}),
    allowsChildren: ${c.props.some(p => p.name === 'children')},
    peerDependency: { name: ${JSON.stringify(packageName)}, version: ${JSON.stringify('^' + version)} },
    props: {
${schemaEntries}
    },
  },`
    })
    .join('\n')

  return `import { lazy } from 'react'
import type { Plugin } from '@builder/plugin-sdk'

const plugin: Plugin = {
  id: ${JSON.stringify(safeId)},
  name: ${JSON.stringify(packageName)},
  version: ${JSON.stringify(version)},
  description: ${JSON.stringify(`Auto-generated plugin for ${packageName}`)},
  components: [
${manifestComponents}
  ],
}

export default plugin
`
}

// ---------------------------------------------------------------------------
// Step 5 — Full pipeline (Server Action wrapper target)
// ---------------------------------------------------------------------------

/**
 * Full pipeline: fetch meta → parse types → generate manifest code.
 * This function is called from the Next.js Server Action in apps/editor.
 */
export async function runManifestPipeline(
  packageName: string,
  category = 'General',
): Promise<GenerateManifestResult> {
  const meta = await fetchPackageMeta(packageName)
  const components = await parseTypesFromPackage(packageName)
  const code = generateManifestCode(packageName, meta.version, components, category)

  return {
    packageName: meta.name,
    version: meta.version,
    components,
    code,
  }
}

/**
 * Lightweight analysis — returns component list + UI-library heuristic,
 * without generating the full manifest code. Used by analysePackage Server Action.
 */
export async function analysePackage(packageName: string): Promise<{
  components: ParsedComponent[]
  isUiLibrary: boolean
  category: string
}> {
  const components = await parseTypesFromPackage(packageName)
  const isUiLibrary = components.length > 0

  // Guess a category from the package name
  const lowerName = packageName.toLowerCase()
  let category = 'General'
  if (lowerName.includes('chart') || lowerName.includes('graph')) category = 'Data Visualization'
  else if (lowerName.includes('form') || lowerName.includes('input')) category = 'Form'
  else if (lowerName.includes('table') || lowerName.includes('grid')) category = 'Data Display'
  else if (lowerName.includes('icon')) category = 'Icons'
  else if (lowerName.includes('animation') || lowerName.includes('motion') || lowerName.includes('gsap')) category = 'Animation'
  else if (lowerName.includes('player') || lowerName.includes('video') || lowerName.includes('audio')) category = 'Media'
  else if (lowerName.includes('map')) category = 'Map'
  else if (isUiLibrary) category = 'UI'

  return { components, isUiLibrary, category }
}
