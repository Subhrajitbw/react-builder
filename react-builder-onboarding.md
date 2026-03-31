# React-Builder — Engineer Onboarding Reference

> **Production monorepo.** A visual drag-and-drop React UI builder for React developers.  
> Stack: Next.js 15 · TypeScript 5 · Zustand 4 + Immer · dnd-kit · MongoDB · Turborepo · pnpm

---

## Table of Contents

1. [What the Product Does](#1-what-the-product-does)
2. [Monorepo Structure](#2-monorepo-structure)
3. [Core Data Model](#3-core-data-model)
4. [Zustand Store — `packages/core`](#4-zustand-store--packagescore)
5. [Plugin System — `packages/plugin-sdk`](#5-plugin-system--packagesplugin-sdk)
6. [Manifest Auto-Generator — `packages/manifest-generator`](#6-manifest-auto-generator--packagesmanifest-generator)
7. [Component Registry — `packages/registry`](#7-component-registry--packagesregistry)
8. [Renderer — `packages/renderer`](#8-renderer--packagesrenderer)
9. [Tailwind Engine — `packages/tailwind-engine`](#9-tailwind-engine--packagestailwind-engine)
10. [Code Generator — `packages/codegen`](#10-code-generator--packagescodegen)
11. [Database Layer — `packages/db`](#11-database-layer--packagesdb)
12. [Server Actions — `apps/editor/src/actions/`](#12-server-actions--appseditorrcactions)
13. [Editor UI](#13-editor-ui)
14. [Drag-and-Drop System](#14-drag-and-drop-system)
15. [Breakpoints](#15-breakpoints)
16. [Export System — `packages/export`](#16-export-system--packagesexport)
17. [Data Flow End-to-End](#17-data-flow-end-to-end)
18. [npm Package → Draggable Component](#18-npm-package--draggable-component)
19. [Coding Rules (Non-Negotiable)](#19-coding-rules-non-negotiable)

---

## 1. What the Product Does

React-builder is a browser-based, visual drag-and-drop UI builder aimed at React developers. Users assemble pages from components drawn from any npm package, configure props visually, bind them to external APIs, and arrange them responsively across multiple breakpoints. The end result is exportable as a clean, standalone Vite + React + TypeScript project with zero dependency on the builder itself — code that looks hand-written and can be handed off to any developer.

---

## 2. Monorepo Structure

```
react-builder/                        ← pnpm workspaces + turborepo
├── apps/
│   └── editor/                       ← Next.js 15 App Router (main app)
│       └── src/
│           ├── app/
│           │   ├── layout.tsx
│           │   ├── globals.css
│           │   ├── page.tsx                  ← dashboard (Server Component)
│           │   ├── new/page.tsx              ← create project (Client)
│           │   └── editor/[id]/page.tsx      ← editor page (Server)
│           ├── actions/
│           │   ├── projects.ts               ← project CRUD Server Actions
│           │   ├── apis.ts                   ← API definition Server Actions
│           │   └── manifestGenerator.ts      ← auto manifest Server Action
│           ├── components/
│           │   ├── EditorShell.tsx           ← main editor layout (Client)
│           │   ├── canvas/
│           │   │   ├── Canvas.tsx            ← dnd-kit DndContext root
│           │   │   ├── CanvasFrame.tsx        ← breakpoint width wrapper
│           │   │   ├── CanvasNode.tsx         ← draggable + droppable node
│           │   │   ├── DropZone.tsx           ← droppable region
│           │   │   └── DropIndicator.tsx      ← blue insertion line
│           │   ├── panels/
│           │   │   ├── ComponentLibrary.tsx   ← left sidebar
│           │   │   ├── PropertyEditor.tsx     ← right sidebar
│           │   │   ├── LayerPanel.tsx         ← bottom left
│           │   │   ├── CodePreview.tsx        ← bottom right (Monaco)
│           │   │   └── ApiManager.tsx         ← API definitions panel
│           │   └── ui/
│           │       ├── controls/             ← TextControl, SelectControl etc
│           │       └── BindingControl.tsx    ← prop → API binding UI
│           └── lib/
│               └── utils.ts
├── packages/
│   ├── core/           ← Zustand store + all TypeScript types
│   ├── db/             ← MongoDB client singleton
│   ├── plugin-sdk/     ← Plugin API + ComponentManifest types
│   ├── registry/       ← ComponentRegistry class + singleton
│   ├── renderer/       ← LayoutTree JSON → live React preview
│   ├── tailwind-engine/← style object → Tailwind class resolver
│   ├── codegen/        ← LayoutTree JSON → JSX file generator
│   ├── manifest-generator/ ← npm package → manifest auto-generator
│   └── export/         ← zip project for download
└── plugins/
    ├── plugin-mui/
    ├── plugin-shadcn/
    ├── plugin-chakra/
    └── plugin-gsap/
```

### Package Responsibilities

| Package | Responsibility |
|---|---|
| `apps/editor` | Next.js app shell, editor UI, all panels, canvas, server actions |
| `packages/core` | Zustand store + Immer, all shared TypeScript types, undo/redo |
| `packages/db` | `MongoClient` singleton, hot-reload safe, `getDb()` + `projectsCollection()` |
| `packages/plugin-sdk` | `ComponentManifest`, `PropSchema`, `Plugin`, `PluginLoader` types & class |
| `packages/registry` | `ComponentRegistry` singleton; drives sidebar, property editor, codegen |
| `packages/renderer` | `renderNode()` — JSON tree → live React preview; resolves bindings & breakpoints |
| `packages/tailwind-engine` | `resolveStyleToClasses()` — style object → merged Tailwind class string |
| `packages/codegen` | `generatePageFile()` / `generateProject()` — tree → clean TSX output |
| `packages/manifest-generator` | Parses npm `.d.ts` types; generates manifest code; installs packages |
| `packages/export` | `exportProject()` → zips codegen output into downloadable archive (client-side) |
| `plugins/plugin-*` | Concrete component manifests wrapping MUI, Shadcn, Chakra, GSAP |

---

## 3. Core Data Model

### `LayoutNode`

```typescript
interface LayoutNode {
  id:          string                    // nanoid(8)
  type:        string                    // matches ComponentManifest.name
  label?:      string                    // user-editable display name
  props:       Record<string, unknown>
  style:       BreakpointStyles
  classNames?: string
  bindings?:   NodeBinding[]
  events?:     NodeEvent[]
  children?:   LayoutNode[]
  locked?:     boolean
  hidden?:     boolean
}

interface BreakpointStyles {
  base?:    Record<string, string>
  mobile?:  Record<string, string>
  tablet?:  Record<string, string>
  laptop?:  Record<string, string>
  desktop?: Record<string, string>
  wide?:    Record<string, string>
}
```

### `NodeBinding` & `NodeEvent`

```typescript
interface NodeBinding {
  propKey:  string           // e.g. "children"
  source:   'api' | 'store'
  apiId:    string
  jsonPath: string           // e.g. "data.items[0].title"
}

interface NodeEvent {
  type:    'onClick' | 'onChange' | 'onHover'
  action:  'navigate' | 'fetchApi' | 'setState' | 'custom'
  payload: Record<string, unknown>
}
```

### `Page`, `LayoutTree`, `Project`

```typescript
interface PageMeta { id: string; name: string; path: string; title: string }
interface Page extends PageMeta { rootNode: LayoutNode }
interface LayoutTree { version: string; pages: Page[] }

interface Project {
  _id?:        string          // ObjectId as string on client
  name:        string
  description: string
  tree:        LayoutTree
  apis:        ApiDefinition[]
  createdAt:   Date
  updatedAt:   Date
}
```

### `ApiDefinition`

```typescript
type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface ApiDefinition {
  id:       string
  name:     string
  url:      string
  method:   HttpMethod
  headers?: Record<string, string>
  body?:    string              // JSON string for POST/PUT
}
```

---

## 4. Zustand Store — `packages/core`

Import: `useEditorStore` from `@builder/core`. **Always use selectors.**

```typescript
// ✅ Correct
const tree = useEditorStore(s => s.tree)

// ❌ Wrong
const { tree } = useEditorStore()
```

### State Shape

| Key | Type | Description |
|---|---|---|
| `tree` | `LayoutTree` | Single source of truth |
| `activePageId` | `string` | Currently viewed page |
| `selectedNodeId` | `string \| null` | Node selected in editor |
| `hoveredNodeId` | `string \| null` | Node under cursor |
| `activeBreakpoint` | `Breakpoint` | Current canvas width mode |
| `isDragging` | `boolean` | DnD in progress |
| `history` | `LayoutTree[]` | Undo stack (max 50) |
| `historyIndex` | `number` | Current history position |
| `apis` | `ApiDefinition[]` | All API endpoints |
| `apiResponses` | `Record<string, unknown>` | `apiId → fetched data` |

### Actions Summary

**Tree:** `addNode` · `removeNode` · `moveNode` · `updateProps` · `updateStyle` · `duplicateNode` · `updateLabel`

**Binding:** `bindProp` · `unbindProp`

**Selection:** `selectNode` · `setHovered` · `setDragging` · `setBreakpoint`

**Page:** `addPage` · `removePage` · `setActivePage`

**API:** `addApi` · `removeApi` · `updateApi` · `fetchApi` · `fetchAllApis`

**History:** `loadTree` · `undo` · `redo`

> **Auto-save rule:** Call `saveTree()` server action **2 seconds after** any tree mutation (debounced).  
> **History rule:** Push entry on **every** tree mutation. Cap at **50** entries.

---

## 5. Plugin System — `packages/plugin-sdk`

### `ComponentManifest`

```typescript
interface ComponentManifest {
  name:            string
  label:           string
  category:        string
  icon?:           string
  importPath:      string
  importName:      string
  importIsDefault: boolean
  component:       ComponentType | LazyExoticComponent
  props:           PropSchemaMap
  allowsChildren:  boolean
  peerDependency?: { name: string; version: string }
  keywords?:       string[]
}
```

### `PropSchema` Union

| type | control options | use case |
|---|---|---|
| `string` | `text` · `textarea` | Labels, URLs, text content |
| `number` | `number` · `slider` | Sizes, opacity, duration |
| `boolean` | `toggle` | Flags, show/hide |
| `enum` | `select` · `radio` · `button` | Variants, colors |
| `color` | `color` | Hex color picker |
| `node` | `slot` | `children` / named slots |

### `Plugin` & `PluginLoader`

```typescript
interface Plugin {
  id: string; name: string; version: string; description?: string
  components: ComponentManifest[]
}

class PluginLoader {
  load(plugin: Plugin): void
  loadMany(plugins: Plugin[]): void
  getLoaded(): Plugin[]
}
```

> Always use `React.lazy()` for `component` imports in manifests.

---

## 6. Manifest Auto-Generator — `packages/manifest-generator`

Pipeline triggered by `installAndGenerateManifest(packageName)`:

```
1. fetchPackageMeta(name)         → npmjs.org registry API
2. parseTypesFromPackage(name)    → downloads .d.ts from unpkg, parses with TS Compiler API
3. mapPropToSchema(parsedProp)    → maps TS types to PropSchema controls
4. generateManifestCode(...)      → emits valid TypeScript manifest string
5. pnpm add                       → installs the package
```

**Returns:** `{ components: ParsedComponent[], code: string, packageName, version }` for user review.

**Edge cases handled:**
- Skips props with complex/unknown types (shows warning)
- Detects non-UI packages (GSAP, lodash) → offers wrapper scaffolding
- Handles default + named exports
- Handles compound components (`Select` + `Select.Item`)

---

## 7. Component Registry — `packages/registry`

```typescript
const globalRegistry = new ComponentRegistry()

registry.register(manifest)
registry.get(name)            → ComponentManifest | undefined
registry.getAll()             → ComponentManifest[]
registry.getByCategory()      → Record<string, ComponentManifest[]>
```

The registry automatically drives:
1. **Component Library sidebar** — grouped + searchable
2. **Property Editor** — auto-generates prop controls from `PropSchemaMap`
3. **Code Generator** — correct import statements in output files

---

## 8. Renderer — `packages/renderer`

`renderNode(node, registry, breakpoint, apiResponses)` — converts `LayoutTree` to live React preview:

1. Look up manifest from registry
2. Resolve styles: `{ ...node.style.base, ...node.style[activeBreakpoint] }`
3. Resolve bindings: replace bound props with `apiResponses[apiId][jsonPath]`
4. Render `<Component {...resolvedProps} style={resolvedStyle}>`
5. Recursively render children

**Binding resolution example:**
```
apiResponses["api-products"] = { data: [{ name: "Headphones" }] }
jsonPath = "data[0].name"
→ resolved prop = "Headphones"
```

---

## 9. Tailwind Engine — `packages/tailwind-engine`

`resolveStyleToClasses(styleObject)` → `string` of Tailwind classes (run through `tailwind-merge`).

| Style value | Tailwind class |
|---|---|
| `display: flex` | `flex` |
| `flexDirection: column` | `flex-col` |
| `alignItems: center` | `items-center` |
| `padding: 16px` | `p-4` |
| `gap: 16px` | `gap-4` |
| `fontSize: 24px` | `text-2xl` |
| `fontWeight: 700` | `font-bold` |
| `width: 100%` | `w-full` |
| `borderRadius: 8px` | `rounded-lg` |

---

## 10. Code Generator — `packages/codegen`

```typescript
generatePageFile(page, registry)                → string   // clean TSX file
generateProject(tree, registry, projectName)    → ExportedFile[]
```

**Output file tree:**
```
src/pages/{PageName}.tsx     ← one per page, clean JSX
src/App.tsx                  ← React Router routes
src/main.tsx                 ← ReactDOM.createRoot
src/index.css                ← @tailwind directives
src/hooks/useApi.ts          ← generated fetch hooks for bound APIs
package.json                 ← includes peer deps from installed plugins
index.html · vite.config.ts · tsconfig.json · tailwind.config.ts
```

> **Critical:** Generated files must have **zero** `react-builder` imports.

---

## 11. Database Layer — `packages/db`

- `MongoClient` singleton stored in `globalThis._mongoClient` (hot-reload safe)
- URI from `process.env.MONGODB_URI`
- Collections: `projects` (stores entire `Project` document including `tree` + `apis`)
- `getDb()` → `Db` · `projectsCollection()` → `Collection<Project>`

> **Rule:** All DB access only via **Server Actions**. Never from Client Components.  
> **Rule:** Always convert `ObjectId` → `string` before passing to client.

---

## 12. Server Actions — `apps/editor/src/actions/`

### `projects.ts`

```typescript
'use server'
getProjects()                          → Project[]
getProject(id)                         → Project | null
createProject({ name, description })   → string   // id
saveTree(id, tree)                     → void
deleteProject(id)                      → void
```

### `apis.ts`

```typescript
'use server'
getApis(projectId)                     → ApiDefinition[]
saveApi(projectId, api)                → string   // id
updateApi(projectId, apiId, partial)   → void
deleteApi(projectId, apiId)            → void
testApi(api)                           → { data: unknown; status: number }
```

### `manifestGenerator.ts`

```typescript
'use server'
installAndGenerateManifest(packageName)
  → { components: ParsedComponent[], code: string, packageName, version }

analysePackage(packageName)
  → { components: ParsedComponent[], isUiLibrary: boolean, category: string }
```

---

## 13. Editor UI

### Layout

```
┌──────────────────────────────────────────────────────────────────┐
│ Topbar h-12: ← Projects / Name  [Undo][Redo][Preview][Export]   │
├─────────────┬────────────────────────────────────┬──────────────┤
│ Component   │  Breakpoint bar                     │  Property   │
│ Library     │  ┌──────────────────────────────┐  │  Editor     │
│ w-64        │  │  Canvas (bg-white)            │  │  w-72       │
│             │  │  CanvasNode (drag+drop)       │  │             │
│             │  │  DropZone indicators          │  │  Auto-gen   │
│             │  │  Selection handles            │  │  controls   │
│             │  └──────────────────────────────┘  │  + Binding  │
├─────────────┴────────────────────────────────────┴──────────────┤
│ h-48: [Layers | Code] tabs │ Code Preview (Monaco)               │
└──────────────────────────────────────────────────────────────────┘
```

> All panels are resizable via `react-resizable-panels`.

### Color Tokens (Dark Theme)

| Role | Value |
|---|---|
| Page background | `#0a0a0a` |
| Panel background | `#171717` |
| Input background | `#262626` |
| Hover background | `#1f1f1f` |
| Border default | `#262626` |
| Border hover | `#404040` |
| Text primary | `#ffffff` |
| Text secondary | `#a3a3a3` |
| Text muted | `#737373` |
| Accent (violet) | `#7c3aed` |
| Accent hover | `#6d28d9` |
| Accent light | `#a78bfa` |
| Canvas interior | `#ffffff` |
| Success | `#22c55e` |
| Error | `#ef4444` |
| Warning | `#f59e0b` |

### Panel Behaviours

| Panel | Key behaviour |
|---|---|
| **ComponentLibrary** | Search + collapsible categories; drag data `{ type: 'new-component', componentName }` |
| **PropertyEditor** | Auto-renders controls from `PropSchemaMap`; binding icon (⛓) opens `BindingControl` |
| **LayerPanel** | Indented tree; right-click context menu; inline rename; drag to reorder |
| **CodePreview** | Monaco editor (read-only); tabs: JSX / CSS / package.json; auto-updates on tree change |
| **ApiManager** | CRUD for `ApiDefinition[]`; Test button; shows which nodes are bound to each API |

---

## 14. Drag-and-Drop System

Library: `@dnd-kit/core` + `@dnd-kit/sortable`

### Drag Data Types

```typescript
// From sidebar
{ type: 'new-component', componentName: string }

// From canvas or layer panel
{ type: 'move-node', nodeId: string }
```

### Drop Data

```typescript
{ nodeId: string, position: 'before' | 'after' | 'inside' }
```

### Lifecycle

| Event | Action |
|---|---|
| `onDragStart` | `setDragging(true)`, show drag overlay |
| `onDragOver` | Show `DropIndicator` (blue line) |
| `onDragEnd` (new-component) | `addNode(targetId, newNode, index)` |
| `onDragEnd` (move-node) | `moveNode(nodeId, targetId, index)` |
| `onDragEnd` | `setDragging(false)` |

**Collision algorithm:** Custom depth-first — deepest droppable container wins over parent containers.

---

## 15. Breakpoints

```typescript
type Breakpoint = 'mobile' | 'tablet' | 'laptop' | 'desktop' | 'wide'
```

| Breakpoint | Canvas width | Tailwind prefix |
|---|---|---|
| `mobile` | 375px | *(base — no prefix)* |
| `tablet` | 768px | `sm:` |
| `laptop` | 1024px | `md:` |
| `desktop` | 1440px | `lg:` |
| `wide` | 1920px | `xl:` |

**Style resolution (Renderer):** `{ ...node.style.base, ...node.style[activeBreakpoint] }`

---

## 16. Export System — `packages/export`

```typescript
exportProject(tree, registry, name) → ExportedFile[]
// ExportedFile: { path: string, content: string }
```

- Runs **entirely client-side** — no server needed
- Uses `jszip` to bundle `ExportedFile[]` into a downloadable `.zip`
- Generated project has **zero** dependency on react-builder
- Runs immediately after download: `npm install && npm run dev`

---

## 17. Data Flow End-to-End

```
User action (drag / prop edit / API bind)
    ↓
Zustand action (e.g. updateProps, moveNode)
    ↓
Immer produces new LayoutTree (immutable)
    ↓
History stack updated (push, cap at 50)
    ↓
packages/renderer re-renders canvas live
    ↓ (debounced 2s)
saveTree() Server Action
    ↓
MongoDB projects collection updated
```

---

## 18. npm Package → Draggable Component

```
1. User enters package name in Plugin Manager UI
       ↓
2. installAndGenerateManifest(packageName) [Server Action]
       ↓
3. Fetch meta from registry.npmjs.org
       ↓
4. Download + parse .d.ts via TypeScript Compiler API
       ↓
5. Map parsed props → PropSchema controls
       ↓
6. Generate TypeScript manifest file string
       ↓
7. Write to plugins/plugin-{name}/src/index.ts
       ↓
8. pnpm add {packageName}
       ↓
9. User reviews manifest in UI → confirms
       ↓
10. PluginLoader.load(plugin) → registry.register(manifest)
       ↓
11. Component appears in sidebar → draggable onto canvas
```

---

## 19. Coding Rules (Non-Negotiable)

| # | Rule |
|---|---|
| 1 | **TypeScript strict.** Never `any`. Use `unknown` + type guards. |
| 2 | **Workspace aliases** for all internal imports: `@builder/core`, `@builder/db`, `@builder/plugin-sdk`, `@builder/registry`, `@builder/renderer`, `@builder/tailwind-engine`, `@builder/codegen`, `@builder/manifest-generator`, `@builder/export` |
| 3 | Server Actions → `'use server'` · Client Components → `'use client'` · Server Components → no directive |
| 4 | MongoDB `ObjectId` **must** be converted to `string` before passing to any Client Component |
| 5 | Zustand: always use selectors (`useEditorStore(s => s.tree)`) |
| 6 | New plugin: always `React.lazy()` for `component` in manifests |
| 7 | `LayoutTree` is the **single source of truth** — never duplicate in local component state |
| 8 | Generated code has **zero** dependency on react-builder |
| 9 | All editor UI uses dark color tokens; canvas interior is `#ffffff` |
| 10 | Internal deps use pnpm workspace protocol: `"workspace:*"` |
| 11 | All MongoDB access through **Server Actions only** |
| 12 | Auto-save: call `saveTree()` **2 seconds** after any tree mutation (debounced) |
| 13 | Undo/redo: push to history on every tree mutation; max **50** entries |
| 14 | All panels are resizable via `react-resizable-panels` |
| 15 | Export zip runs **client-side** with `jszip` — no server needed |

---

*Last updated: 2026-03-17*
