import React from 'react'
import type { LayoutNode, Breakpoint, StyleMap, NodeBinding } from '@builder/core'
import type { ComponentRegistry } from '@builder/registry'

// ---------------------------------------------------------------------------
// Binding resolution
// ---------------------------------------------------------------------------

/**
 * Extracts and concatenates string values for active breakpoints from a styling record.
 */
function resolveBreakpointRecord(record: Record<string, string> | undefined, breakpoint: Breakpoint): string {
  if (!record) return ''
  const base = record.base ?? ''
  const active = record[breakpoint] ?? ''
  return `${base} ${active}`.trim()
}

/**
 * Traverses an object following a dot/bracket notation jsonPath string.
 * e.g. "data[0].name" on { data: [{ name: "Headphones" }] } → "Headphones"
 */
function resolveJsonPath(data: unknown, path: string): unknown {
  if (data === null || data === undefined) return undefined

  // normalise bracket notation: "data[0].name" → "data.0.name"
  const normalised = path.replace(/\[(\d+)\]/g, '.$1')
  return normalised.split('.').reduce<unknown>((acc, key) => {
    if (acc !== null && acc !== undefined && typeof acc === 'object') {
      return (acc as Record<string, unknown>)[key]
    }
    return undefined
  }, data)
}

// ---------------------------------------------------------------------------
// Style resolution
// ---------------------------------------------------------------------------

/**
 * Merges base styles with active-breakpoint overrides.
 */
function resolveStyles(
  style: LayoutNode['style'],
  breakpoint: Breakpoint,
): StyleMap {
  return {
    ...(style.base ?? {}),
    ...(style[breakpoint] ?? {}),
  }
}

// ---------------------------------------------------------------------------
// Core render function
// ---------------------------------------------------------------------------

/**
 * Converts a LayoutNode into a live React element tree.
 *
 * @param node         - The LayoutNode to render
 * @param registry     - The global ComponentRegistry instance
 * @param breakpoint   - Currently active breakpoint
 * @param apiResponses - Map of apiId → fetched response data
 * @param depth        - Internal recursion depth (used for key uniqueness)
 */
export function renderNode(
  node: LayoutNode,
  registry: ComponentRegistry,
  breakpoint: Breakpoint,
  apiResponses: Record<string, unknown>,
  depth = 0,
): React.ReactElement | null {
  // Skip hidden nodes
  if (node.hidden) return null

  const manifest = registry.get(node.type)

  // If no manifest found, render a placeholder so the canvas doesn't break
  if (!manifest) {
    return React.createElement(
      'div',
      {
        key: node.id,
        style: {
          border: '1px dashed #ef4444',
          padding: '8px',
          color: '#ef4444',
          fontSize: '12px',
        },
      },
      `Unknown component: "${node.type}"`,
    )
  }

  // 1. Resolve inline styles from breakpoint
  const resolvedStyle = resolveStyles(node.style, breakpoint)

  // 2. Start with declared props
  let resolvedProps: Record<string, unknown> = { ...node.props }

  // 3. Apply API/store bindings — bound prop values override declared props
  for (const binding of (node.bindings ?? []) as NodeBinding[]) {
    const sourceData = apiResponses[binding.apiId]
    if (sourceData !== undefined) {
      const value = resolveJsonPath(sourceData, binding.jsonPath)
      if (value !== undefined) {
        resolvedProps = { ...resolvedProps, [binding.propKey]: value }
      }
    }
  }

  // 4. Merge style onto resolved props (inline style wins)
  if (Object.keys(resolvedStyle).length > 0) {
    resolvedProps = { ...resolvedProps, style: resolvedStyle }
  }

  // 5. Apply Tailwind classes from breakpoints
  const tailwindClasses = resolveBreakpointRecord(node.className, breakpoint)
  if (tailwindClasses) {
    resolvedProps.className = tailwindClasses
  }

  // 6. Recursively render children
  let childElements: Array<React.ReactElement | null> | undefined
  if (node.children && node.children.length > 0) {
    childElements = node.children.map((child, i) =>
      renderNode(child, registry, breakpoint, apiResponses, depth + i + 1),
    )
  }

  // 7. Render the registered component
  const NodeElement = React.createElement(
    manifest.component as React.ElementType,
    { key: node.id, 'data-node-id': node.id, ...resolvedProps },
    childElements,
  )

  // 8. Inject scoped custom raw CSS if present
  const rawCss = resolveBreakpointRecord(node.customCss, breakpoint)
  if (rawCss) {
    return React.createElement(
      React.Fragment,
      { key: `${node.id}-fragment` },
      NodeElement,
      React.createElement('style', null, `[data-node-id="${node.id}"] { ${rawCss} }`),
    )
  }

  return NodeElement
}

// ---------------------------------------------------------------------------
// Tree-level render helper
// ---------------------------------------------------------------------------

/**
 * Renders all nodes starting from a root LayoutNode.
 * Convenience wrapper around renderNode for use in Canvas / preview contexts.
 */
export function renderTree(
  rootNode: LayoutNode,
  registry: ComponentRegistry,
  breakpoint: Breakpoint,
  apiResponses: Record<string, unknown>,
): React.ReactElement | null {
  return renderNode(rootNode, registry, breakpoint, apiResponses)
}
