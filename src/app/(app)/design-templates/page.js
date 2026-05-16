'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PenTool, Plus } from 'lucide-react'
import TemplateCard from '@/components/templates/TemplateCard'
import axios from '@/lib/axios'

export default function DesignTemplatesPage() {
  const router = useRouter()
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get('/api/templates')
      .then((res) => {
        const data = res.data
        setTemplates(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  function handleDelete(id) {
    setTemplates((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <main className="p-10 w-full max-w-7xl mx-auto">
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold text-zinc-900">Design Templates</h2>
          <p className="text-sm text-zinc-700 mt-2 font-medium">
            Manage your certificate designs and visual layouts.
          </p>
        </div>
        <button
          onClick={() => router.push('/design-templates/new')}
          className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20"
        >
          <Plus size={16} />
          New Design
        </button>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-zinc-200 animate-pulse">
              <div className="bg-zinc-100" style={{ aspectRatio: '1/1.4' }} />
              <div className="p-4 space-y-2">
                <div className="h-3 bg-zinc-100 rounded-full w-3/4" />
                <div className="h-2.5 bg-zinc-100 rounded-full w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : templates.length === 0 ? (
        <div className="bg-white rounded-2xl p-24 text-center border border-zinc-200 shadow-sm">
          <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <PenTool size={24} className="text-brand-600" />
          </div>
          <h4 className="text-base font-semibold text-zinc-900 mb-2">No templates yet</h4>
          <p className="text-sm text-zinc-700 font-medium mb-8 max-w-xs mx-auto">
            Upload a PDF and add dynamic fields to create your first certificate template.
          </p>
          <button
            onClick={() => router.push('/design-templates/new')}
            className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 mx-auto"
          >
            <Plus size={16} />
            Create Your First Template
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {templates.map((t) => (
            <TemplateCard key={t.id} template={t} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </main>
  )
}
