'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import TemplateEditor from '@/components/templates/TemplateEditor'
import axios from '@/lib/axios'

export default function EditTemplatePage() {
  const { id } = useParams()
  const router = useRouter()
  const [template, setTemplate] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    
    axios.get(`/api/templates/${id}`)
      .then((res) => {
        const data = res.data
        if (data.error) { setError(data.error); return }
        setTemplate(data)
      })
      .catch(() => setError('Failed to load template.'))
  }, [id])

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <p className="text-zinc-700 font-medium">{error}</p>
        <button
          onClick={() => router.push('/design-templates')}
          className="text-sm text-brand-600 hover:underline font-medium"
        >
          Back to Templates
        </button>
      </div>
    )
  }

  if (!template) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 size={24} className="animate-spin text-brand-600" />
      </div>
    )
  }

  return (
    <TemplateEditor
      templateId={template.id}
      templateName={template.name}
      assetPath={template.assetPath}
      existingFields={Array.isArray(template.fields) ? template.fields : []}
    />
  )
}
