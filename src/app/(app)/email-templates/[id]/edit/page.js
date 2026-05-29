'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Loader2 } from 'lucide-react'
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

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 size={28} className="animate-spin text-brand-600" />
        <p className="text-sm text-zinc-500 font-medium font-sans">Loading template details...</p>
      </div>
    )
  }

  if (error) {
    return (
      <main className="p-10 w-full max-w-7xl mx-auto space-y-4">
        <button
          onClick={() => router.push('/email-templates')}
          className="flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft size={15} />
          Back to templates
        </button>
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-sm font-semibold max-w-xl">
          {error}
        </div>
      </main>
    )
  }

  return (
    <main className="p-10 w-full max-w-7xl mx-auto">
      <div className="mb-8">
        <button
          onClick={() => router.push('/email-templates')}
          className="flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft size={15} />
          Back to templates
        </button>
        <h2 className="text-3xl font-bold text-zinc-900 tracking-tight">
          Edit Email Template
        </h2>
        <p className="text-sm text-zinc-500 mt-1.5 font-medium">
          Modify your email subject, body, or name. Changes will apply to all future certificate dispatches using this template.
        </p>
      </div>

      {template && (
        <EmailTemplateEditor
          initialData={template}
          onSave={handleSave}
          onCancel={() => router.push('/email-templates')}
          saving={saving}
        />
      )}
    </main>
  )
}
