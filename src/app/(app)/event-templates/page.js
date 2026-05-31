'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Library, Plus, Loader2 } from 'lucide-react'
import DocTemplateCard from '@/components/doc-templates/DocTemplateCard'
import api from '@/lib/axios'

export default function DocTemplatesPage() {
  const router = useRouter()
  const [docTemplates, setDocTemplates] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/doc-templates')
      .then((res) => {
        const data = res.data
        setDocTemplates(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  function handleDelete(id) {
    setDocTemplates((prev) => prev.filter((dt) => dt.id !== id))
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-100">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-sm md:  text-lg font-bold text-zinc-900 leading-tight">Event Templates</h1>
          <p className="text-xs text-zinc-500 font-medium hidden sm:block">
            Configure events by mapping certificate design and email invitation templates.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => router.push('/event-templates/new')}
            className="flex items-center gap-1.5 sm:gap-2 bg-brand-600 text-white rounded-full px-4 sm:px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all shadow-sm cursor-pointer shrink-0"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">New Event Template</span>
            <span className="sm:hidden">New Template</span>
          </button>
        </div>
      </div>

      <main className="p-4 sm:p-8 w-full max-w-7xl mx-auto flex-1">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-zinc-200 animate-pulse">
                <div className="bg-zinc-100 h-44 rounded-t-2xl" />
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-zinc-100 rounded-full w-3/4" />
                  <div className="h-2.5 bg-zinc-100 rounded-full w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : docTemplates.length === 0 ? (
          <div className="bg-white rounded-2xl py-16 px-6 sm:p-24 text-center border border-zinc-200 shadow-sm">
            <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Library size={24} className="text-brand-600" />
            </div>
            <h4 className="text-base font-semibold text-zinc-900 mb-2">No event templates yet</h4>
            <p className="text-sm text-zinc-700 font-medium mb-8 max-w-xs mx-auto">
              Create an event template to bundle a design and email layout into a reusable blueprint.
            </p>
            <button
              onClick={() => router.push('/event-templates/new')}
              className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 mx-auto cursor-pointer"
            >
              <Plus size={16} />
              Create Your First Event Template
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-5">
            {docTemplates.map((dt) => (
              <DocTemplateCard key={dt.id} docTemplate={dt} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
