'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Mail, 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  Loader2, 
  Lock 
} from 'lucide-react'
import api from '@/lib/axios'

export default function EmailTemplatesPage() {
  const router = useRouter()
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Preview Modal state
  const [previewTemplate, setPreviewTemplate] = useState(null)

  useEffect(() => {
    fetchTemplates()
  }, [])

  async function fetchTemplates() {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/api/email-templates')
      setTemplates(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      console.error(err)
      setError('Failed to load email templates. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Are you sure you want to delete the email template "${name}"?`)) return
    
    try {
      await api.delete(`/api/email-templates/${id}`)
      setTemplates(templates.filter(t => t.id !== id))
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete template')
    }
  }

  // Helper to render body with resolved placeholders for modal preview
  const resolvePlaceholders = (text) => {
    if (!text) return ''
    return text
      .replaceAll('[recipient_name]', 'John Doe')
      .replaceAll('[recipient_email]', 'john.doe@example.com')
      .replaceAll('[event_name]', 'React Summit 2026')
  }

  if (loading && templates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 size={28} className="animate-spin text-brand-600" />
        <p className="text-sm text-zinc-500 font-medium">Loading templates...</p>
      </div>
    )
  }

  return (
    <main className="p-10 w-full max-w-7xl mx-auto">
      {/* ── HEADER ── */}
      <header className="mb-12 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h2 className="text-4xl font-bold text-zinc-900 tracking-tight">Email Templates</h2>
          <p className="text-sm text-zinc-500 mt-2 font-medium">Customize the email invitations sent to your certificate recipients.</p>
        </div>
        <button 
          onClick={() => router.push('/email-templates/new')}
          className="flex items-center gap-2 bg-zinc-900 text-white rounded-full px-5 py-2.5 text-sm font-medium hover:bg-zinc-800 transition-all shadow-md shrink-0 cursor-pointer"
        >
          <Plus size={16} />
          New Email
        </button>
      </header>

      {/* ── TEMPLATES GRID ── */}
      <div className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => {
            const isSystemDefault = template.id === 'default'
            
            return (
              <div 
                key={template.id} 
                className={`bg-white rounded-2xl border border-zinc-200 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] hover:shadow-lg transition-all duration-200 flex flex-col justify-between relative group ${
                  isSystemDefault ? 'border-brand-200 bg-gradient-to-tr from-white to-brand-50/10' : ''
                }`}
              >
                {/* Card content */}
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${
                      isSystemDefault 
                        ? 'bg-brand-50 border-brand-200 text-brand-600' 
                        : 'bg-zinc-50 border-zinc-200 text-zinc-600'
                    }`}>
                      <Mail size={18} />
                    </div>

                    {/* Default Badge */}
                    {isSystemDefault ? (
                      <span className="bg-brand-100 text-brand-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-brand-200 shadow-sm flex items-center gap-1">
                        <Lock size={10} />
                        System Default
                      </span>
                    ) : (
                      <span className="bg-zinc-100 text-zinc-600 text-[10px] font-medium px-2.5 py-0.5 rounded-full border border-zinc-200">
                        Custom
                      </span>
                    )}
                  </div>

                  {/* Meta info */}
                  <div className="space-y-1.5">
                    <h4 className="text-base font-semibold text-zinc-900 truncate">
                      {template.name}
                    </h4>
                    <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                      Subject
                    </p>
                    <p className="text-xs text-zinc-800 font-medium truncate bg-zinc-50 p-2 rounded-lg border border-zinc-100">
                      {template.subject}
                    </p>
                  </div>

                  {/* Snippet */}
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                      Body Preview
                    </p>
                    <p className="text-xs text-zinc-500 line-clamp-3 leading-relaxed whitespace-pre-line">
                      {template.body}
                    </p>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="border-t border-zinc-100 pt-4 mt-5 flex items-center justify-between">
                  {/* View Preview (Always visible) */}
                  <button
                    onClick={() => setPreviewTemplate(template)}
                    className="text-xs text-zinc-500 hover:text-zinc-900 font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Eye size={13} />
                    Preview
                  </button>

                  {/* Edit/Delete (Custom templates only) */}
                  {!isSystemDefault && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => router.push(`/email-templates/${template.id}/edit`)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-500 hover:text-brand-600 hover:bg-brand-50 transition-colors cursor-pointer"
                        title="Edit template"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(template.id, template.name)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete template"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── PREVIEW MODAL OVERLAY ── */}
      {previewTemplate && (
        <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-2xl max-w-2xl w-full flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 flex items-center gap-1.5">
                  <Eye size={15} className="text-brand-600" />
                  Email Template Preview
                </h3>
                <p className="text-[10px] text-zinc-500 font-medium mt-0.5">Template Name: {previewTemplate.name}</p>
              </div>
              <button 
                onClick={() => setPreviewTemplate(null)}
                className="text-xs text-zinc-400 hover:text-zinc-900 border border-zinc-200 bg-white rounded-full w-7 h-7 flex items-center justify-center font-medium shadow-sm transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Email Client Layout inside modal */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 space-y-1.5">
                <div className="grid grid-cols-12 text-xs">
                  <span className="col-span-2 text-zinc-400 font-semibold">From:</span>
                  <span className="col-span-10 text-zinc-700 font-semibold">
                    CertifyNow Team &lt;no-reply@certifynow.com&gt;
                  </span>
                </div>
                <div className="grid grid-cols-12 text-xs">
                  <span className="col-span-2 text-zinc-400 font-semibold">To:</span>
                  <span className="col-span-10 text-zinc-700">john.doe@example.com</span>
                </div>
                <div className="grid grid-cols-12 text-xs border-t border-zinc-100 pt-2 mt-2">
                  <span className="col-span-2 text-zinc-400 font-semibold">Subject:</span>
                  <span className="col-span-10 text-zinc-900 font-bold">
                    {resolvePlaceholders(previewTemplate.subject)}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="p-2 text-sm text-zinc-800 whitespace-pre-line leading-relaxed min-h-[150px]">
                {resolvePlaceholders(previewTemplate.body)}
              </div>

              {/* Attachment */}
              <div className="border border-zinc-200 rounded-xl p-3 flex items-center justify-between bg-zinc-50/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-brand-50 border border-brand-100 rounded-lg flex items-center justify-center text-brand-600 shrink-0">
                    <Mail size={14} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-zinc-900">certificate.pdf</p>
                    <p className="text-[10px] text-zinc-400">1.2 MB</p>
                  </div>
                </div>
                <span className="text-[10px] bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded-full font-medium">
                  Attachment
                </span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end">
              <button
                onClick={() => setPreviewTemplate(null)}
                className="bg-zinc-900 text-white rounded-full px-5 py-2 text-xs font-semibold hover:bg-zinc-800 transition-colors shadow-sm cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
