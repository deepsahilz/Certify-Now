'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import TemplateEditor from '@/components/templates/TemplateEditor'

function EditorLoader() {
  const params = useSearchParams()
  const name = params.get('name') || 'Untitled Template'
  const assetPath = params.get('assetPath')
  const templateId = params.get('templateId')

  if (!assetPath || !templateId) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-zinc-600">Invalid editor state. Please go back and try again.</p>
      </div>
    )
  }

  return (
    <TemplateEditor
      templateId={templateId}
      templateName={name}
      assetPath={assetPath}
      isNew={true}
    />
  )
}

export default function EditorPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-screen">
        <p className="text-zinc-500 text-sm">Loading editor…</p>
      </div>
    }>
      <EditorLoader />
    </Suspense>
  )
}
