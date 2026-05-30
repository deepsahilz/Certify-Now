'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Loader2 } from 'lucide-react'
import api from '@/lib/axios'
import EmailTemplateEditor from '@/components/email-templates/EmailTemplateEditor'

export default function NewEmailTemplatePage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  const handleSave = async (formData) => {
    setSaving(true)
    try {
      await api.post('/api/email-templates', formData)
      router.push('/email-templates')
      router.refresh()
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create template')
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-zinc-100">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/email-templates')}
            className="text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-zinc-900 leading-tight">Create Email Template</h1>
            <p className="text-xs text-zinc-500 font-medium">
              Configure dynamic fields in your emails to personalize communication with certificate recipients.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            form="email-template-form"
            disabled={saving}
            className="flex items-center gap-2 bg-brand-600 text-white rounded-full px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : null}
            {saving ? 'Creating…' : 'Create Template'}
          </button>
        </div>
      </div>

      <main className="p-8 w-full max-w-7xl mx-auto flex-1">
        <EmailTemplateEditor
          onSave={handleSave}
          onCancel={() => router.push('/email-templates')}
          saving={saving}
        />
      </main>
    </div>
  )
}
