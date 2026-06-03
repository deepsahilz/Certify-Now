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
import Modal from '@/components/Modal'

export default function EmailTemplatesPage() {
  const router = useRouter()
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Preview Modal state
  const [previewTemplate, setPreviewTemplate] = useState(null)
  const [smtpSettings, setSmtpSettings] = useState(null)

  useEffect(() => {
    fetchTemplates()
    api.get('/api/settings/email')
      .then((res) => {
        if (res.data && res.data.fromEmail) {
          setSmtpSettings(res.data)
        }
      })
      .catch((err) => console.error(err))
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

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-100">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-sm md:text-lg font-bold text-zinc-900 leading-tight">Email Templates</h1>
          <p className="text-xs text-zinc-500 font-medium hidden sm:block">
            Customize the email invitations sent to your certificate recipients.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => router.push('/email-templates/new')}
            className="flex items-center gap-1.5 sm:gap-2 bg-brand-600 text-white rounded-full px-4 sm:px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all shadow-sm shrink-0 cursor-pointer"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">New Email Template</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>
      </div>

      <main className="p-4 sm:p-8 w-full max-w-7xl mx-auto flex-1">
        {loading && templates.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] animate-pulse flex flex-col justify-between"
              >
                <div className="flex items-start gap-4">
                  {/* Icon Placeholder */}
                  <div className="w-10 h-10 rounded-xl bg-zinc-200 shrink-0" />
                  
                  {/* Text Details Placeholder */}
                  <div className="min-w-0 flex-1 space-y-2.5 py-1">
                    <div className="flex items-center justify-between gap-4">
                      <div className="h-3.5 bg-zinc-200 rounded-full w-2/3" />
                      <div className="h-5 bg-zinc-200 rounded-full w-14 shrink-0" />
                    </div>
                    <div className="h-3 bg-zinc-200 rounded-full w-1/2" />
                  </div>
                </div>

                {/* Footer Placeholder */}
                <div className="border-t border-zinc-100 pt-3.5 mt-4 flex items-center justify-between">
                  <div className="h-3 bg-zinc-200 rounded-full w-24" />
                  <div className="flex items-center gap-1">
                    <div className="w-7 h-7 bg-zinc-200 rounded-lg" />
                    <div className="w-7 h-7 bg-zinc-200 rounded-lg" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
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
                    className={`bg-white rounded-2xl border border-zinc-200 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] hover:shadow-md transition-all duration-200 flex flex-col justify-between relative group ${isSystemDefault ? 'border-brand-200 bg-gradient-to-tr from-white to-brand-50/10' : ''
                      }`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${isSystemDefault
                          ? 'bg-brand-50 border-brand-200 text-brand-600'
                          : 'bg-zinc-50 border-zinc-200 text-zinc-600'
                        }`}>
                        <Mail size={18} />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-semibold text-zinc-900 truncate">
                            {template.name}
                          </h4>
                          {isSystemDefault ? (
                            <span className="bg-brand-50 text-brand-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-brand-100 flex items-center gap-0.5 shrink-0">
                              <Lock size={8} />
                              Default
                            </span>
                          ) : (
                            <span className="bg-zinc-50 text-zinc-600 text-[10px] font-medium px-2 py-0.5 rounded-full border border-zinc-200 shrink-0">
                              Custom
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 font-medium truncate">
                          {isSystemDefault ? 'Built-in email delivery template' : 'Custom user template'}
                        </p>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="border-t border-zinc-100 pt-3.5 mt-4 flex items-center justify-between">
                      {/* View Preview (Always visible) */}
                      <button
                        onClick={() => setPreviewTemplate(template)}
                        className="text-xs text-zinc-500 hover:text-zinc-900 font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Eye size={13} />
                        Preview Template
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
        )}

        {/* ── PREVIEW MODAL OVERLAY ── */}
        <Modal
          isOpen={!!previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          title="Email Template Preview"
          subtitle={previewTemplate ? `Template Name: ${previewTemplate.name}` : undefined}
          maxWidth="max-w-2xl"
          padding={false}
        >
          {previewTemplate && (
            <div className="flex flex-col max-h-[75vh]">
              {/* Email Client Layout inside modal */}
              <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
                <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 space-y-1.5">
                  <div className="grid grid-cols-12 text-xs">
                    <span className="col-span-3 sm:col-span-2 text-zinc-400 font-semibold">From:</span>
                    <span className="col-span-9 sm:col-span-10 text-zinc-700 font-semibold truncate">
                      {smtpSettings?.fromEmail ? (
                        `${smtpSettings.fromName} <${smtpSettings.fromEmail}>`
                      ) : (
                        "CertifyNow Team <no-reply@certifynow.com>"
                      )}
                    </span>
                  </div>
                  <div className="grid grid-cols-12 text-xs">
                    <span className="col-span-3 sm:col-span-2 text-zinc-400 font-semibold">To:</span>
                    <span className="col-span-9 sm:col-span-10 text-zinc-700 truncate">john.doe@example.com</span>
                  </div>
                  <div className="grid grid-cols-12 text-xs border-t border-zinc-100 pt-2 mt-2">
                    <span className="col-span-3 sm:col-span-2 text-zinc-400 font-semibold">Subject:</span>
                    <span className="col-span-9 sm:col-span-10 text-zinc-900 font-bold truncate">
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
              <div className="px-4 sm:px-6 py-3 sm:py-4 bg-zinc-50 border-t border-zinc-200 flex justify-end">
                <button
                  onClick={() => setPreviewTemplate(null)}
                  className="bg-zinc-900 text-white rounded-full px-5 py-2 text-xs font-semibold hover:bg-zinc-800 transition-colors shadow-sm cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
            </div>
          )}
        </Modal>
      </main>
    </div>
  )
}
