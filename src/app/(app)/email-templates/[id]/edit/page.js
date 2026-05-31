'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ChevronLeft, Loader2 } from 'lucide-react'
import api from '@/lib/axios'
import EmailTemplateEditor from '@/components/email-templates/EmailTemplateEditor'

export default function EditEmailTemplatePage() {
  const { id } = useParams()
  const router = useRouter()

  const [template, setTemplate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (id) {
      api.get(`/api/email-templates/${id}`)
        .then((res) => {
          setTemplate(res.data)
          setLoading(false)
        })
        .catch((err) => {
          setError(err.response?.data?.error || 'Failed to load email template')
          setLoading(false)
        })
    }
  }, [id])

  const handleSave = async (formData) => {
    setSaving(true)
    try {
      await api.patch(`/api/email-templates/${id}`, formData)
      router.push('/email-templates')
      router.refresh()
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save template')
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-100">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => router.push('/email-templates')}
            className="text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm md:text-lg font-bold text-zinc-900 leading-tight truncate">Edit Email Template</h1>
            <p className="text-xs text-zinc-500 font-medium hidden sm:block">
              Modify your email subject, body, or name. Changes will apply to all future certificate dispatches.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="submit"
            form="email-template-form"
            disabled={saving || loading || !!error}
            className="flex items-center gap-1.5 sm:gap-2 bg-brand-600 text-white rounded-full px-4 sm:px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : null}
            <span className="hidden sm:inline">{saving ? 'Saving…' : 'Save Changes'}</span>
            <span className="sm:hidden">{saving ? 'Saving…' : 'Save'}</span>
          </button>
        </div>
      </div>

      <main className="p-4 sm:p-8 w-full max-w-7xl mx-auto flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
            <Loader2 size={28} className="animate-spin text-brand-600" />
            <p className="text-sm text-zinc-500 font-medium font-sans">Loading template details...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-sm font-semibold max-w-xl">
            {error}
          </div>
        ) : (
          template && (
            <EmailTemplateEditor
              initialData={template}
              onSave={handleSave}
              onCancel={() => router.push('/email-templates')}
              saving={saving}
            />
          )
        )}
      </main>
    </div>
  )
}
