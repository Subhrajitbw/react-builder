'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createProject } from '@/actions/projects'
export default function NewProjectPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [loading, setLoading] = useState(false)
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true)
    const id = await createProject({ name, description: desc })
    router.push(`/editor/${id}`)
  }
  return (
    <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-8">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4">
        <h1 className="text-xl font-semibold mb-6">New project</h1>
        <input type="text" placeholder="Project name" value={name} onChange={e=>setName(e.target.value)} required
          className="w-full px-3 py-2 rounded bg-neutral-800 border border-neutral-700 text-sm outline-none focus:border-violet-500" />
        <textarea placeholder="Description (optional)" value={desc} onChange={e=>setDesc(e.target.value)} rows={3}
          className="w-full px-3 py-2 rounded bg-neutral-800 border border-neutral-700 text-sm outline-none focus:border-violet-500 resize-none" />
        <button type="submit" disabled={loading||!name}
          className="w-full py-2 rounded bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-sm transition-colors">
          {loading ? 'Creating...' : 'Create project'}
        </button>
      </form>
    </div>
  )
}
