import type { Collection } from 'mongodb'
import type { Project } from '@builder/core'
import { getDb } from './client'
export async function projectsCollection(): Promise<Collection<Project>> {
  return (await getDb()).collection<Project>('projects')
}
