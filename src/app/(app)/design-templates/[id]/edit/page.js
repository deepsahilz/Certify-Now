'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import TemplateEditor from '@/components/templates/TemplateEditor'
import api from '@/lib/axios'

export default function EditTemplatePage() {
  const { id } = useParams()
  const router = useRouter()
  const [template, setTemplate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    let cancelled = false

    const fetchTemplate = async () => {
      try {
        const res = await api.get(`/api/templates/${id}`)
        if (cancelled) return
        setTemplate(res.data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data?.message || 'Failed to load template.'
          setError(message)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchTemplate()
    return () => { cancelled = true }
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 size={24} className="animate-spin text-brand-600" />
      </div>
    )
  }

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

  if (!template) return null

  return (
    <TemplateEditor
      templateId={template.id}
      templateName={template.name}
      assetPath={template.assetPath}
      existingFields={Array.isArray(template.fields) ? template.fields : []}
      savedWidth={template.width}
      savedHeight={template.height}
      hasIssuedDocs={template.hasIssuedDocs}
    />
  )
}