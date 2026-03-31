'use server'
import { ObjectId } from 'mongodb'
import { projectsCollection } from '@builder/db'
import type { Project, LayoutTree } from '@builder/core'

const DEFAULT_TREE: LayoutTree = {
  version: '1.0.0',
  pages: [{ id: 'page-home', name: 'Home', path: '/', title: 'Home',
    rootNode: { id: 'root', type: 'Page', props: {}, style: {}, children: [] } }]
}

export async function getProjects(): Promise<Project[]> {
  const col = await projectsCollection()
  const docs = await col.find({}).sort({ updatedAt: -1 }).limit(50).toArray()
  return docs.map(d => ({ ...d, _id: String(d._id) })) as Project[]
}

export async function getProject(id: string): Promise<Project | null> {
  try {
    const col = await projectsCollection()
    const doc = await col.findOne({ _id: new ObjectId(id) })
    if (!doc) return null
    return { ...doc, _id: String(doc._id) } as Project
  } catch { return null }
}

export async function createProject(input: { name: string; description: string }): Promise<string> {
  const col = await projectsCollection()
  const now = new Date()
  const result = await col.insertOne({ name: input.name, description: input.description, tree: DEFAULT_TREE, createdAt: now, updatedAt: now } as Project)
  return String(result.insertedId)
}

export async function saveTree(id: string, tree: LayoutTree): Promise<void> {
  const col = await projectsCollection()
  await col.updateOne({ _id: new ObjectId(id) }, { $set: { tree, updatedAt: new Date() } })
}

export async function deleteProject(id: string): Promise<void> {
  const col = await projectsCollection()
  await col.deleteOne({ _id: new ObjectId(id) })
}
