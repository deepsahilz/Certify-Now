'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PenTool, Plus, AlertTriangle } from 'lucide-react'
import TemplateCard from '@/components/templates/TemplateCard'
import NewTemplateModal from '@/components/templates/NewTemplateModal'
import ConfirmModal from '@/components/ConfirmModal'
import api from '@/lib/axios'

export default function DesignTemplatesPage() {
  const router = useRouter()
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingTemplate, setEditingTemplate] = useState(null)
  const [showWarningModal, setShowWarningModal] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)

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
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-100">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-lg font-bold text-zinc-900 leading-tight">Design Templates</h1>
          <p className="text-xs text-zinc-500 font-medium hidden sm:block">
            Manage your certificate designs and visual layouts.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 sm:gap-2 bg-brand-600 text-white rounded-full px-4 sm:px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all shadow-sm cursor-pointer shrink-0"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">New Design</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>
      </div>

      <main className="p-4 sm:p-8 w-full max-w-7xl mx-auto flex-1">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.06)] animate-pulse">
                <div className="bg-zinc-200 aspect-video w-full" />
                <div className="px-4 py-2 md:py-2.5 flex items-center justify-between gap-3">
                  <div className="flex-1 flex items-center gap-2 min-w-0">
                    <div className="w-5 h-5 bg-zinc-200 rounded-md shrink-0" />
                    <div className="flex-1 space-y-2 py-1 min-w-0">
                      <div className="h-3 bg-zinc-200 rounded-full w-3/4" />
                      <div className="h-2.5 bg-zinc-200 rounded-full w-1/2" />
                    </div>
                  </div>
                  <div className="w-6 h-5 bg-zinc-200 rounded-lg shrink-0" />
                </div>
              </div>
            ))}
          </div>
        ) : templates.length === 0 ? (
          <div className="bg-white rounded-2xl py-16 px-6 sm:p-24 text-center border border-zinc-200 shadow-sm">
            <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <PenTool size={24} className="text-brand-600" />
            </div>
            <h4 className="text-base font-semibold text-zinc-900 mb-2">No templates yet</h4>
            <p className="text-sm text-zinc-700 font-medium mb-8 max-w-xs mx-auto">
              Upload a PDF and add dynamic fields to create your first certificate template.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-6 py-2.5 text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 mx-auto cursor-pointer"
            >
              <Plus size={16} />
              Create Your First Template
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-5">
            {templates.map((t) => (
              <TemplateCard key={t.id} template={t} onDelete={handleDelete} onEdit={handleEditClick} />
            ))}
          </div>
        )}

        {/* Warning Modal */}
        <ConfirmModal
          isOpen={showWarningModal && !!editingTemplate}
          onClose={() => {
            setShowWarningModal(false)
            setEditingTemplate(null)
          }}
          onConfirm={() => router.push(`/design-templates/${editingTemplate.id}/edit`)}
          title="Active Template Warning"
          message={`Certificates have already been issued using "${editingTemplate?.name}". Editing this will permanently alter the appearance of all previously issued certificates if they are downloaded again. We highly recommend duplicating this template instead.`}
          confirmText="Edit Anyway"
          variant="warning"
        />
      </main>

      {/* New Design Template Modal */}
      <NewTemplateModal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} />
    </div>
  )
}
