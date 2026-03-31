import Link from 'next/link'
import { getProjects } from '@/actions/projects'
export default async function DashboardPage() {
  const projects = await getProjects()
  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8 overflow-auto">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold">React Builder</h1>
          <Link href="/new" className="px-4 py-2 rounded bg-violet-600 hover:bg-violet-500 text-sm transition-colors">
            New project
          </Link>
        </div>
        {projects.length === 0 ? (
          <div className="border border-dashed border-neutral-700 rounded-xl p-16 text-center">
            <p className="text-neutral-400 text-sm mb-4">No projects yet</p>
            <Link href="/new" className="text-violet-400 hover:text-violet-300 text-sm">Create your first project</Link>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {projects.map(p => (
              <Link key={String(p._id)} href={`/editor/${String(p._id)}`}
                className="block p-5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-600 transition-colors">
                <p className="font-medium text-sm mb-1">{p.name}</p>
                <p className="text-xs text-neutral-500">{p.description}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
