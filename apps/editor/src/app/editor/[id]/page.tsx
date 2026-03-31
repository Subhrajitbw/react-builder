import { notFound } from 'next/navigation'
import { getProject } from '@/actions/projects'
import { EditorShell } from '@/components/EditorShell'
interface Props { params: Promise<{ id: string }> }
export default async function EditorPage({ params }: Props) {
  const { id } = await params
  const project = await getProject(id)
  if (!project) notFound()
  return <EditorShell project={project} />
}
