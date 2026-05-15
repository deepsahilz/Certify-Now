'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, FileText, X } from 'lucide-react'

const MAX_SIZE = 2 * 1024 * 1024 // 2MB

export default function NewTemplatePage() {
  const router = useRouter()
  const fileInputRef = useRef(null)

  const [name, setName] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)

  function handleFile(f) {
    setError('')
    if (!f) return
    if (f.type !== 'application/pdf') { setError('Only PDF files are allowed.'); return }
    if (f.size > MAX_SIZE) { setError('File is too large. Maximum size is 2MB.'); return }
    setFile(f)
    if (!name) setName(f.name.replace(/\.pdf$/i, ''))
  }

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }, [name])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!file) { setError('Please select a PDF file.'); return }
    if (!name.trim()) { setError('Please provide a template name.'); return }

    setLoading(true)
    setError('')

    try {
      const templateId = crypto.randomUUID()

      // 1. Upload the PDF asset
      const assetForm = new FormData()
      assetForm.append('file', file)
      assetForm.append('templateId', templateId)
      assetForm.append('type', 'asset')

      const assetRes = await fetch('/api/templates/upload', { method: 'POST', body: assetForm })
      const assetData = await assetRes.json()
      if (!assetRes.ok) throw new Error(assetData.error)

      // 2. Create DB record immediately (no fields yet, no preview yet)
      //    We send a placeholder previewPath — it will be overwritten on first save
      const createRes = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: templateId,
          name: name.trim(),
          assetPath: assetData.path,
          previewPath: `template-previews/pending/${templateId}.png`, // placeholder
          fields: [],
          width: 0,  // will be updated on first canvas save
          height: 0,
        }),
      })
      const created = await createRes.json()
      if (!createRes.ok) throw new Error(created.error)

      // 3. Clean redirect — just the ID
      router.push(`/design-templates/${created.id}/edit`)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <main className="p-10 w-full max-w-2xl mx-auto">
      <header className="mb-10">
        <button
          onClick={() => router.back()}
          className="text-sm text-zinc-600 hover:text-zinc-900 font-medium mb-6 flex items-center gap-2 transition-colors"
        >
          ← Back
        </button>
        <h2 className="text-4xl font-bold text-zinc-900">New Template</h2>
        <p className="text-sm text-zinc-700 mt-2 font-medium">
          Upload a PDF to use as your certificate background.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
            Template Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Course Completion Certificate"
            className="w-full border border-zinc-200 rounded-lg px-4 h-11 text-sm text-zinc-900 outline-none focus:border-zinc-900 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
            PDF Background
          </label>

          {!file ? (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-16 flex flex-col items-center justify-center text-center transition-colors ${
                dragging ? 'border-brand-400 bg-brand-50' : 'border-zinc-200 hover:border-zinc-400 bg-zinc-50'
              }`}
            >
              <Upload size={32} className="text-zinc-400 mb-4" />
              <p className="text-sm font-semibold text-zinc-700 mb-1">Drop your PDF here or click to browse</p>
              <p className="text-xs text-zinc-500">PDF only · Max 2MB</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>
          ) : (
            <div className="flex items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                <FileText size={22} className="text-brand-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-zinc-900 truncate">{file.name}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{(file.size / 1024).toFixed(1)} KB · PDF</p>
              </div>
              <button type="button" onClick={() => setFile(null)} className="text-zinc-400 hover:text-zinc-700 transition-colors">
                <X size={18} />
              </button>
            </div>
          )}
        </div>

        {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

        <button
          type="submit"
          disabled={loading || !file}
          className="w-full py-3 bg-brand-600 text-white rounded-full text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating template…' : 'Continue to Editor →'}
        </button>
      </form>
    </main>
  )
}
