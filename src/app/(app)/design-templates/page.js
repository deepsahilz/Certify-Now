'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PenTool, Plus, AlertTriangle } from 'lucide-react'
import TemplateCard from '@/components/templates/TemplateCard'
import api from '@/lib/axios'

export default function DesignTemplatesPage() {
  const router = useRouter()
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingTemplate, setEditingTemplate] = useState(null)
  const [showWarningModal, setShowWarningModal] = useState(false)

  useEffect(() => {
    api.get('/api/templates')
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

  function handleEditClick(template) {
    if (template.hasIssuedDocs) {
      setEditingTemplate(template)
      setShowWarningModal(true)
    } else {
      router.push(`/design-templates/${template.id}/edit`)
    }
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
              <div className="bg-zinc-100 h-50" />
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
            <TemplateCard key={t.id} template={t} onDelete={handleDelete} onEdit={handleEditClick} />
          ))}
        </div>
      )}

      {/* Warning Modal */}
      {showWarningModal && editingTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/70 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6">
              <div className='flex items-center gap-3'>

                <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mb-5">
                  <AlertTriangle className="text-amber-600" size={20} />
                </div>
                <h3 className="text-xl font-bold -mt-2 text-zinc-900 mb-2">Active Template Warning</h3>
              </div>
              <p className="text-zinc-600 text-sm mb-6 leading-relaxed">
                Certificates have already been issued using <span className="font-semibold text-zinc-800">"{editingTemplate.name}"</span>.
                Editing this will permanently alter the appearance of all previously issued certificates if they are downloaded again.
                We highly recommend duplicating this template instead.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setShowWarningModal(false)
                    setEditingTemplate(null)
                  }}
                  className="px-5 py-2.5 rounded-full text-sm font-medium text-zinc-600 hover:bg-zinc-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => router.push(`/design-templates/${editingTemplate.id}/edit`)}
                  className="px-5 py-2.5 rounded-full text-sm font-medium bg-amber-500 text-white hover:bg-amber-600 transition-colors shadow-sm"
                >
                  Edit Anyway
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
