'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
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
          Create Email Template
        </h2>
        <p className="text-sm text-zinc-500 mt-1.5 font-medium">
          Configure dynamic fields in your emails to personalize communication with certificate recipients.
        </p>
      </div>

      <EmailTemplateEditor
        onSave={handleSave}
        onCancel={() => router.push('/email-templates')}
        saving={saving}
      />
    </main>
  )
}
