'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, FileText, X, Loader2 } from 'lucide-react'
import api from '@/lib/axios'
import Modal from '@/components/Modal'

const MAX_SIZE = 2 * 1024 * 1024 // 2MB

export default function NewTemplateModal({ isOpen, onClose }) {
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

      const assetRes = await api.post('/api/templates/upload', assetForm)
      const assetData = assetRes.data

      // 2. Create DB record immediately
      const createRes = await api.post('/api/templates', {
        id: templateId,
        name: name.trim(),
        assetPath: assetData.path,
        previewPath: `template-previews/pending/${templateId}.png`, // placeholder
        fields: [],
        width: 0,
        height: 0,
      })
      const created = createRes.data

      // Reset modal state
      setName('')
      setFile(null)
      onClose()

      // 3. Redirect to Editor
      router.push(`/design-templates/${created.id}/edit`)
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="New Template"
      subtitle="Upload a PDF background to start designing."
      padding={false}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-5">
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
            required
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
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 sm:p-10 flex flex-col items-center justify-center text-center transition-colors ${
                dragging ? 'border-brand-400 bg-brand-50' : 'border-zinc-200 hover:border-zinc-400 bg-zinc-50'
              }`}
            >
              <Upload size={28} className="text-zinc-400 mb-3" />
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
            <div className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center flex-shrink-0">
                <FileText size={20} className="text-brand-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-zinc-900 truncate">{file.name}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{(file.size / 1024).toFixed(1)} KB · PDF</p>
              </div>
              <button 
                type="button" 
                onClick={() => setFile(null)} 
                className="text-zinc-400 hover:text-zinc-700 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
          )}
        </div>

        {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

        <div className="flex gap-3 justify-end pt-3 border-t border-zinc-100">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2.5 rounded-full text-sm font-medium text-zinc-600 hover:bg-zinc-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !file || !name.trim()}
            className="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 bg-brand-600 text-white rounded-full text-xs sm:text-sm font-medium hover:bg-brand-700 transition-all shadow-md shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            {loading ? 'Creating…' : (
              <>
                <span className="hidden sm:inline">Continue to Editor →</span>
                <span className="sm:hidden">Continue</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}
