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
      <div className="sticky top-0 z-20 bg-white border-b border-zinc-200 px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => router.push('/email-templates')}
            className="text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm  md:text-lg font-bold text-zinc-900 leading-tight truncate">Create Email Template</h1>
            <p className="text-xs text-zinc-500 font-medium hidden sm:block">
              Configure dynamic fields in your emails to personalize communication with certificate recipients.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="submit"
            form="email-template-form"
            disabled={saving}
            className="flex items-center gap-1.5 sm:gap-2 bg-brand-600 text-white rounded-full px-4 sm:px-5 py-2 text-sm font-medium hover:bg-brand-700 transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : null}
            <span className="hidden sm:inline">{saving ? 'Saving…' : 'Save Template'}</span>
            <span className="sm:hidden">{saving ? 'Saving…' : 'Save'}</span>
          </button>
        </div>
      </div>

      <main className="p-4 sm:p-8 w-full max-w-7xl mx-auto flex-1">
        <EmailTemplateEditor
          onSave={handleSave}
          onCancel={() => router.push('/email-templates')}
          saving={saving}
        />
      </main>
    </div>
  )
}
