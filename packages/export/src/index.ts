import JSZip from 'jszip'
import { generateProject } from '@builder/codegen'
import type { LayoutTree } from '@builder/core'
import type { ComponentRegistry } from '@builder/registry'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ExportedFile {
  path: string
  content: string
}

// ---------------------------------------------------------------------------
// exportProject — client-side zip export
// ---------------------------------------------------------------------------

/**
 * Generates a complete standalone React project from the current LayoutTree,
 * packages all files into a zip archive, and triggers a browser download.
 *
 * Runs entirely client-side — no server required.
 *
 * @param tree        - The current project LayoutTree
 * @param registry    - The global ComponentRegistry (for import resolution)
 * @param projectName - Filename stem for the downloaded zip
 */
export async function exportProject(
  tree: LayoutTree,
  registry: ComponentRegistry,
  projectName: string,
): Promise<void> {
  // 1. Generate all file contents via codegen
  const files: ExportedFile[] = generateProject(tree, registry, projectName)

  // 2. Bundle into a zip
  const zip = new JSZip()
  const folder = zip.folder(projectName)

  if (!folder) {
    throw new Error('Failed to create zip folder')
  }

  for (const file of files) {
    folder.file(file.path, file.content)
  }

  // 3. Generate blob and trigger browser download
  const blob = await zip.generateAsync({ type: 'blob' })
  const url = URL.createObjectURL(blob)

  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${projectName}.zip`
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)

  // Clean up the object URL after download starts
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/**
 * Generates project files without downloading — useful for previewing
 * what would be exported before committing to a download.
 */
export function generateProjectFiles(
  tree: LayoutTree,
  registry: ComponentRegistry,
  projectName: string,
): ExportedFile[] {
  return generateProject(tree, registry, projectName)
}
